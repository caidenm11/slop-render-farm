import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
const [proj, out, fpsS = '30', ciS = '0', cnS = '1'] = process.argv.slice(2);
const ROOT = path.resolve(proj), NM = path.resolve('node_modules');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.m4a': 'audio/mp4', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = u.startsWith('/node_modules/') ? path.join(NM, u.slice(14)) : path.join(ROOT, u);
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const port = server.address().port;
const GL = process.env.GL === 'gpu' ? ['--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args: [...GL, '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/index.html?render=1`);
await page.waitForFunction(() => window.renderAt && window.ready);
await page.evaluate(() => window.ready);
const fps = Number(fpsS), ci = Number(ciS), cn = Number(cnS);
const total = Math.floor((await page.evaluate(() => window.DURATION)) * fps);
const n0 = Math.floor(ci * total / cn), n1 = Math.floor((ci + 1) * total / cn);
console.log(`chunk ${ci}/${cn}: frames ${n0}..${n1 - 1} of ${total}`);
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-', '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const T0 = Date.now();
for (let n = n0; n < n1; n++) {
  await page.evaluate(t => window.renderAt(t), n / fps);
  const buf = await page.screenshot({ clip: { x: 0, y: 0, width: 720, height: 1280 }, type: 'png' });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((n - n0) % 30 === 0) console.log(`frame ${n} ${((Date.now() - T0) / (n - n0 + 1)).toFixed(0)} ms/frame`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await browser.close(); server.close();
