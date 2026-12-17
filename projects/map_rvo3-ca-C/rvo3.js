// "What $X a month gets you": budget rolls up; a cell lights cyan when budget >= its median rent, pink when >= its monthly own cost.
import { W, H, loadFonts, makeCanvas, clamp, easeOutCubic, easeInOut, fade, projector, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const Q = new URLSearchParams(location.search);
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const ALT = Q.get('alt') || D.alt || 'A', DUR = D.dur || 20, BG = '#06080c';
const CYAN = '#2ee6ff', PINK = '#ff3d9a', C = Object.fromEntries(D.cities.map(c => [c.city, c]));
const SLOT0 = 300, SLOT = 178, HEADH = 38;
const T0 = .9, T1 = 1.3, T_DONE = 8.3, RS0 = 9.2, RS1 = 10.4, CTA = 12.2;
const HB = D.hookBudget, B0 = D.budget[0], B1 = D.budget[1];
function budget(t) {
  if (t < T0) return HB - 150 + 150 * easeOutCubic(t / T0);
  if (t < T1) return HB + (B0 - HB) * easeInOut((t - T0) / (T1 - T0));
  return B0 + (B1 - B0) * easeInOut((t - T1) / (T_DONE - T1));
}
const count = (arr, b) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= b) lo = m + 1; else hi = m; } return lo; };
const pct = (arr, b) => Math.round(100 * count(arr, b) / arr.length);
const half = arr => arr.length % 2 ? arr[(arr.length - 1) / 2] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2;
const cur = c => c.cur || '$';

function makePanel(city, slot, note) {
  const c = C[city], top = SLOT0 + slot * SLOT, rect = { x: 10, y: top + HEADH, w: W - 20, h: SLOT - HEADH - 4 };
  const pr = projector(c.bbox, { x: 0, y: 0, w: rect.w, h: rect.h }, 4);
  const pts = c.dots.filter(d => d[2]).map(([x, y, r, o]) => [pr.x(x), pr.y(y), r, o]);
  const dim = makeCanvas(rect.w, rect.h); { const g = dim.getContext('2d'); g.fillStyle = 'rgba(143,163,192,.16)';
    for (const [x, y] of c.dots) g.fillRect(pr.x(x) - 1, pr.y(y) - 1, 2, 2); }
  const raw = makeCanvas(rect.w, rect.h), glow = makeCanvas(rect.w, rect.h);
  return { c, slot, top, rect, pr, pts, dim, raw, glow, note, lastB: -1, half: half(c.owns), halfR: half(c.rents) };
}
function lightLayer(p, b) {
  if (Math.abs(p.lastB - b) < 1) return p.glow; p.lastB = b;
  const r = p.raw.getContext('2d'); r.clearRect(0, 0, p.raw.width, p.raw.height); r.globalCompositeOperation = 'lighter';
  r.globalAlpha = .42;
  r.fillStyle = CYAN; for (const [x, y, re, o] of p.pts) if (re <= b && o > b) r.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
  r.fillStyle = PINK; for (const [x, y, re, o] of p.pts) if (o <= b) r.fillRect(x - 1.3, y - 1.3, 2.6, 2.6);
  const g = p.glow.getContext('2d'); g.clearRect(0, 0, p.glow.width, p.glow.height); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(4px)'; g.globalAlpha = .9; g.drawImage(p.raw, 0, 0); g.filter = 'blur(10px)'; g.globalAlpha = .45; g.drawImage(p.raw, 0, 0);
  g.filter = 'none'; g.globalAlpha = 1; g.drawImage(p.raw, 0, 0); return p.glow;
}
function drawPanel(p, b, z, dy, t, rank) {
  const c = p.c, r = p.rect, cx = p.pr.x(c.centre[0]), cy = p.pr.y(c.centre[1]);
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y + dy, r.w, r.h); ctx.clip();
  ctx.translate(r.x + cx, r.y + dy + cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  ctx.drawImage(p.dim, 0, 0); ctx.drawImage(lightLayer(p, b), 0, 0); ctx.restore();
  for (const [name, x, y] of c.labels.slice(0, 3)) text(ctx, name, r.x + cx + (p.pr.x(x) - cx) * z, r.y + dy + cy + (p.pr.y(y) - cy) * z, { font: 'RCBold', size: 13, color: 'rgba(255,255,255,.8)', align: 'center', shadow: 6 });
  const y0 = p.top + dy, ra = fade(t, RS0 + .6, RS1), ka = fade(t, .8, 1.0), sw = fade(t, RS0, RS0 + .4);
  if (ra > 0) text(ctx, '#' + rank, 22, y0 + 30, { size: 26, color: PINK, alpha: ra });
  text(ctx, c.name, 22 + 48 * easeOutCubic(ra), y0 + 30, { size: 26, spacing: 1, shadow: 8, maxW: 250 - 48 * easeOutCubic(ra) });
  if (D.mixed) text(ctx, cur(c) === '$' ? 'CAD' : 'USD', 22 + 48 * easeOutCubic(ra), y0 + 47, { font: 'RCBold', size: 12, color: '#8f9bb0', spacing: 1 });
  // live counters -> end values (budget to own / rent half the city)
  const a1 = ka * (1 - sw), a2 = sw;
  text(ctx, pct(c.rents, b) + '%', 360, y0 + 32, { size: 34, color: CYAN, align: 'right', shadow: 8, alpha: a1 });
  text(ctx, pct(c.owns, b) + '%', 600, y0 + 32, { size: 34, color: PINK, align: 'right', shadow: 8, alpha: a1 });
  text(ctx, cur(c) + fmtInt(p.halfR), 360, y0 + 32, { size: 30, color: CYAN, align: 'right', shadow: 8, alpha: a2 });
  text(ctx, cur(c) + fmtInt(p.half), 600, y0 + 32, { size: 34, color: PINK, align: 'right', shadow: 8, alpha: a2 });
  if (p.note) text(ctx, p.note, r.x + 12, r.y + dy + r.h - 8, { font: 'RCBold', size: 16, color: '#fff', alpha: fade(t, T_DONE - .8, T_DONE - .4) * (1 - ra), shadow: 10 });
}
const P = D.order.map((c, i) => makePanel(c, i, (D.notes || {})[c]));
const RANKED = P.slice().sort((a, b) => b.half - a.half);
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const b = budget(t), z = 1 + .25 * (1 - easeOutCubic(t / 1.3)), mv = easeInOut(fade(t, RS0, RS1));
  for (const p of P) { const rk = RANKED.indexOf(p); drawPanel(p, b, z, (rk - p.slot) * SLOT * mv, t, rk + 1); }
  const ca = fade(t, .8, 1.1), sw = fade(t, RS0, RS0 + .4);
  text(ctx, 'CAN RENT', 360, SLOT0 - 6, { font: 'RCBold', size: 14, color: CYAN, spacing: 1, align: 'right', alpha: ca * (1 - sw) });
  text(ctx, 'CAN OWN', 600, SLOT0 - 6, { font: 'RCBold', size: 14, color: PINK, spacing: 1, align: 'right', alpha: ca * (1 - sw) });
  text(ctx, 'mortgage + costs / mo', 600, SLOT0 - 24, { font: 'RCBold', size: 12, color: '#ffb3d4', align: 'right', alpha: ca });
  text(ctx, 'RENT HALF AT', 360, SLOT0 - 6, { font: 'RCBold', size: 14, color: CYAN, spacing: 1, align: 'right', alpha: sw });
  text(ctx, 'OWN HALF AT', 600, SLOT0 - 6, { font: 'RCBold', size: 14, color: PINK, spacing: 1, align: 'right', alpha: sw });
  // top: hook -> budget counter -> payoff -> CTA
  const hk = D.hooks[ALT] || D.hooks.A, ho = fade(t, .75, .95), bo = fade(t, RS0 - .3, RS0), end = fade(t, RS0, RS0 + .4), cta = fade(t, CTA, CTA + .4);
  if (ho < 1) { text(ctx, hk[0], W / 2, 198, { size: 50, align: 'center', alpha: 1 - ho, maxW: 690 });
    text(ctx, hk[1], W / 2, 252, { size: 50, align: 'center', alpha: 1 - ho, maxW: 690, color: PINK }); }
  const ba = ho * (1 - bo);
  text(ctx, D.budgetLabel, W / 2, 140, { font: 'RCBold', size: 17, color: '#8f9bb0', align: 'center', spacing: 2, alpha: ba });
  text(ctx, '$' + fmtInt(Math.round(b / 10) * 10), W / 2, 214, { size: 76, align: 'center', alpha: ba, shadow: 14 });
  const e2 = end * (1 - cta);
  text(ctx, D.endLines[0], W / 2, 170, { size: 36, align: 'center', alpha: e2, maxW: 680 });
  text(ctx, D.endLines[1], W / 2, 214, { size: 36, align: 'center', alpha: e2, maxW: 680, color: PINK });
  text(ctx, 'Which would you pick?', W / 2, 196, { size: 48, align: 'center', alpha: cta, maxW: 680 });
  D.assumptionLines.forEach((s, i) => text(ctx, s, W / 2, (D.assumptionLines.length > 1 ? 246 : 256) + i * 18, { font: 'RCBold', size: 14, color: '#c9d3e3', align: 'center', maxW: 690, alpha: ho }));
  // legend (always on) + sources
  const ly = SLOT0 + 5 * SLOT + 14;
  ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = CYAN; ctx.fillStyle = CYAN; ctx.beginPath(); ctx.arc(200, ly - 5, 6, 0, 7); ctx.fill();
  ctx.shadowColor = PINK; ctx.fillStyle = PINK; ctx.beginPath(); ctx.arc(400, ly - 5, 6, 0, 7); ctx.fill(); ctx.restore();
  text(ctx, 'can rent', 214, ly, { font: 'RCBold', size: 17, color: CYAN });
  text(ctx, 'can own', 414, ly, { font: 'RCBold', size: 17, color: PINK });
  text(ctx, D.source, W / 2, 1228, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, D.source2, W / 2, 1244, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, 'rentcloser.com', W / 2, 1266, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
  const k = fade(t, DUR - .3, DUR); if (k > 0) { ctx.fillStyle = `rgba(6,8,12,${k * .8})`; ctx.fillRect(0, 0, W, H); }
}
boot(DUR, draw);
