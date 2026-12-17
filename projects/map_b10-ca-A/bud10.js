// "What $X a month gets you": 5 cities x (RENT | OWN). One budget drives all 10 maps; each zooms out from downtown as it rises.
import { W, H, loadFonts, makeCanvas, clamp, easeOutCubic, easeInOut, fade, projector, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const Q = new URLSearchParams(location.search);
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const ALT = Q.get('alt') || D.alt || 'A', DUR = D.dur || 20, BG = '#06080c', CYAN = '#2ee6ff', PINK = '#ff3d9a';
const C = Object.fromEntries(D.cities.map(c => [c.city, c]));
const SLOT0 = 304, SLOT = 177, NAMEH = 24, MW = 343, MH = SLOT - NAMEH - 8, GX = [10, 367];
const T0 = .9, T1 = 1.3, T_DONE = 11.5, CTA = 13.6;
const HB = D.hookBudget, B0 = D.budget[0], B1 = D.budget[1];
function budget(t) {
  if (t < T0) return HB - 150 + 150 * easeOutCubic(t / T0);
  if (t < T1) return HB + (B0 - HB) * easeInOut((t - T0) / (T1 - T0));
  return B0 + (B1 - B0) * easeInOut((t - T1) / (T_DONE - T1));
}
const STOPS = [[0, [46, 230, 255]], [.5, [155, 123, 255]], [1, [255, 61, 154]]];
function bcol(u) { u = clamp(u); const i = u < .5 ? 0 : 1, k = (u - STOPS[i][0]) / .5, a = STOPS[i][1], b = STOPS[i + 1][1];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',')})`; }
const count = (arr, b) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= b) lo = m + 1; else hi = m; } return lo; };
const pct = (arr, b) => Math.round(100 * count(arr, b) / arr.length);
const half = arr => arr.length % 2 ? arr[(arr.length - 1) / 2] : (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2;
const cur = c => c.cur || '$';

function makeMap(c, row, side) {
  const x0 = GX[side], y0 = SLOT0 + row * SLOT + NAMEH, pr = projector(c.bbox, { x: 0, y: 0, w: MW, h: MH }, 2);
  const S = 2; // supersample so the zoom stays crisp
  const pts = c.dots.filter(d => d[2]).map(([x, y, r, o]) => [pr.x(x) * S, pr.y(y) * S, side ? o : r]);
  const dim = makeCanvas(MW * S, MH * S); { const g = dim.getContext('2d'); g.fillStyle = 'rgba(120,150,190,.22)';
    for (const [x, y] of c.dots) g.fillRect(pr.x(x) * S - 1.5, pr.y(y) * S - 1.5, 3, 3); }
  const raw = makeCanvas(MW * S, MH * S), glow = makeCanvas(MW * S, MH * S);
  return { c, side, x0, y0, pr, S, pts, dim, raw, glow, lastB: -1, arr: side ? c.owns : c.rents, half: half(side ? c.owns : c.rents) };
}
function lit(m, b) {
  if (Math.abs(m.lastB - b) < 1) return m.glow; m.lastB = b;
  const r = m.raw.getContext('2d'); r.clearRect(0, 0, m.raw.width, m.raw.height); r.globalCompositeOperation = 'lighter'; r.globalAlpha = .5;
  r.fillStyle = m.side ? PINK : CYAN; for (const [x, y, v] of m.pts) if (v <= b) r.fillRect(x - 2.4, y - 2.4, 4.8, 4.8);
  const g = m.glow.getContext('2d'); g.clearRect(0, 0, m.glow.width, m.glow.height); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .9; g.drawImage(m.raw, 0, 0); g.filter = 'blur(18px)'; g.globalAlpha = .4; g.drawImage(m.raw, 0, 0);
  g.filter = 'none'; g.globalAlpha = 1; g.drawImage(m.raw, 0, 0); return m.glow;
}
function pill(s, x, y, col, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '14px RCBold'; const w = ctx.measureText(s).width + 16;
  ctx.fillStyle = 'rgba(6,8,12,.88)'; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 17, w, 23, 11); ctx.fill(); ctx.stroke(); ctx.restore();
  text(ctx, s, x, y, { font: 'RCBold', size: 14, align: 'center', color: '#fff', alpha: a });
}
function drawMap(m, b, t, z) {
  const c = m.c, cx = m.pr.x(c.centre[0]), cy = m.pr.y(c.centre[1]);
  ctx.save(); ctx.beginPath(); ctx.roundRect(m.x0, m.y0, MW, MH, 8); ctx.fillStyle = '#0b1322'; ctx.fill(); ctx.clip();
  const w = clamp(z - 1), ax = m.x0 + cx + (MW / 2 - cx) * w, ay = m.y0 + cy + (MH / 2 - cy) * w;
  ctx.translate(ax, ay); ctx.scale(z / m.S, z / m.S); ctx.translate(-cx * m.S, -cy * m.S);
  ctx.drawImage(m.dim, 0, 0); ctx.drawImage(lit(m, b), 0, 0); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(m.x0, m.y0, MW, MH, 8); ctx.clip();
  for (const [name, x, y] of c.labels.slice(0, 3)) {
    const lx = ax + (m.pr.x(x) - cx) * z, ly = ay + (m.pr.y(y) - cy) * z;
    text(ctx, name.toUpperCase(), lx, ly, { font: 'RCBold', size: 11, color: 'rgba(255,255,255,.75)', align: 'center', shadow: 6, spacing: 1 });
  }
  ctx.restore();
  const p = pct(m.arr, b), col = m.side ? PINK : CYAN, ka = fade(t, .8, 1.0);
  text(ctx, p + '%', m.x0 + 10, m.y0 + MH - 10, { size: 30, color: col, shadow: 10, alpha: ka });
  const crossT = b >= m.half, pa = ka * (crossT ? 1 : 0);
  pill(`HALF ${m.side ? 'OWNABLE' : 'RENTABLE'}: ${cur(c)}${fmtInt(m.half)}`, m.x0 + MW - 92, m.y0 + 24, col, pa);
}
const MAPS = D.order.map((id, row) => [makeMap(C[id], row, 0), makeMap(C[id], row, 1)]);
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const b = budget(t), z = 1 + (D.zoom0 || 2.6) * (1 - easeOutCubic(clamp((t - .0) / T_DONE))) , u = (b - B0) / (B1 - B0);
  D.order.forEach((id, row) => {
    const c = C[id], y = SLOT0 + row * SLOT;
    text(ctx, c.name + (D.mixed ? (cur(c) === '$' ? '  · CAD' : '  · USD') : ''), 14, y + 18, { size: 19, spacing: 1 });
    for (const m of MAPS[row]) drawMap(m, b, t, z);
  });
  const ca = fade(t, .8, 1.1);
  text(ctx, 'RENT', GX[0] + MW / 2, SLOT0 - 24, { size: 24, color: CYAN, align: 'center', spacing: 3, alpha: ca });
  text(ctx, 'OWN', GX[1] + MW / 2, SLOT0 - 24, { size: 24, color: PINK, align: 'center', spacing: 3, alpha: ca });
  text(ctx, 'monthly mortgage + costs · ' + D.ownNote, GX[1] + MW / 2, SLOT0 - 7, { font: 'RCBold', size: 12, color: '#ffb3d4', align: 'center', alpha: ca, maxW: MW });
  text(ctx, 'monthly rent, 1-2 bed', GX[0] + MW / 2, SLOT0 - 7, { font: 'RCBold', size: 12, color: '#a8f3ff', align: 'center', alpha: ca });
  const hk = D.hooks[ALT] || D.hooks.A, ho = fade(t, .75, .95), cta = fade(t, CTA, CTA + .4), bo = fade(t, CTA - .3, CTA);
  if (ho < 1) { text(ctx, hk[0], W / 2, 190, { size: 50, align: 'center', alpha: 1 - ho, maxW: 690 });
    text(ctx, hk[1], W / 2, 244, { size: 50, align: 'center', alpha: 1 - ho, maxW: 690, color: PINK }); }
  const ba = ho * (1 - bo);
  text(ctx, D.budgetLabel, W / 2, 128, { font: 'RCBold', size: 17, color: '#c9d3e3', align: 'center', spacing: 2, alpha: ba });
  text(ctx, '$' + fmtInt(Math.round(b / 10) * 10), W / 2, 200, { size: 74, align: 'center', alpha: ba, color: bcol(u), shadow: 16 });
  text(ctx, D.assumptionLines[0], W / 2, 232, { font: 'RCBold', size: 14, color: '#c9d3e3', align: 'center', maxW: 690, alpha: ho });
  if (D.assumptionLines[1]) text(ctx, D.assumptionLines[1], W / 2, 250, { font: 'RCBold', size: 14, color: '#c9d3e3', align: 'center', maxW: 690, alpha: ho });
  text(ctx, D.endLines[0], W / 2, 150, { size: 34, align: 'center', alpha: cta, maxW: 680 });
  text(ctx, 'Which would you pick?', W / 2, 200, { size: 44, align: 'center', alpha: cta, maxW: 680, color: PINK });
  text(ctx, '% = share of neighbourhoods where a typical 1-2 bed rent / home is within budget', W / 2, SLOT0 + 5 * SLOT + 6, { font: 'RCBold', size: 12, color: '#8f9bb0', align: 'center', maxW: 690 });
  text(ctx, D.source, W / 2, 1228, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, D.source2, W / 2, 1244, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, 'rentcloser.com', W / 2, 1266, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
  const k = fade(t, DUR - .3, DUR); if (k > 0) { ctx.fillStyle = `rgba(6,8,12,${k * .8})`; ctx.fillRect(0, 0, W, H); }
}
boot(DUR, draw);
