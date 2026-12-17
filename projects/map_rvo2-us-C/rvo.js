// Rent vs own, Canada, in the divide-reel style. Dots = DA centroids coloured by owning cost / rent of their 1.1 km cell.
import { W, H, loadFonts, makeCanvas, clamp, easeOutCubic, easeInOut, fade, projector, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const Q = new URLSearchParams(location.search);
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const ALT = Q.get('alt') || D.alt || 'A', DUR = D.dur || 20;
const C = Object.fromEntries(D.cities.map(c => [c.city, c]));
const BG = '#06080c';
// colour scale: 1x cyan -> 2x violet -> 3x+ pink
const STOPS = [[1, [46, 230, 255]], [2, [155, 123, 255]], [3, [255, 61, 154]]];
function mcol(m, a = 1) {
  m = clamp(m, 1, 3); const i = m < 2 ? 0 : 1, u = m - STOPS[i][0], c0 = STOPS[i][1], c1 = STOPS[i + 1][1];
  return `rgba(${c0.map((v, j) => Math.round(v + (c1[j] - v) * u)).join(',')},${a})`;
}
const money = (v, cur = '$') => (v < 0 ? '−' : '+') + cur + fmtInt(Math.abs(v));
const mult = v => v.toFixed(1) + '×';

const SLOT0 = 262, SLOT = 186, HEADH = 40;
function makePanel(city, slot, opts = {}) {
  const c = C[city], top = SLOT0 + slot * SLOT, rect = { x: 10, y: top + HEADH, w: W - 20, h: SLOT - HEADH - 6 };
  const pr = projector(c.bbox, rect, 4);
  const lit = makeCanvas(), dim = makeCanvas();
  { const g = lit.getContext('2d'); g.globalCompositeOperation = 'lighter';
    const raw = makeCanvas(), r = raw.getContext('2d'); r.globalCompositeOperation = 'lighter';
    for (const [x, y, m] of c.dots) if (m) { r.fillStyle = mcol(m, .34); r.beginPath(); r.arc(pr.x(x), pr.y(y), 1.25, 0, 7); r.fill(); }
    g.filter = 'blur(5px)'; g.globalAlpha = 1; g.drawImage(raw, 0, 0); g.filter = 'blur(12px)'; g.globalAlpha = .4; g.drawImage(raw, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(raw, 0, 0); }
  { const g = dim.getContext('2d'); g.fillStyle = 'rgba(143,163,192,.11)';
    for (const [x, y] of c.dots) { g.beginPath(); g.arc(pr.x(x), pr.y(y), 1, 0, 7); g.fill(); } }
  return { c, slot, top, rect, pr, lit, dim, ...opts };
}
const look = (c, f) => c.table[Math.round(clamp(f) * (c.table.length - 1))];
const T_DONE = 7.2, RS0 = 8.6, RS1 = 9.8;

function drawPanel(p, f, z, dy, t, rank) {
  const c = p.c, r = p.rect, cx = p.pr.x(c.centre[0]), cy = p.pr.y(c.centre[1]);
  const tab = c.table, lo = tab[tab.length - 1].pos, hi = tab[0].pos, pos = hi - (hi - lo) * f;
  const lp = cy + (p.pr.y(pos) - cy) * z + dy;
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y + dy, r.w, r.h); ctx.clip();
  ctx.translate(cx, cy + dy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  ctx.drawImage(p.dim, 0, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, p.pr.y(pos)); ctx.clip(); ctx.drawImage(p.lit, 0, 0); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const [name, x, y] of c.labels.slice(0, 3)) text(ctx, name, cx + (p.pr.x(x) - cx) * z, cy + (p.pr.y(y) - cy) * z + dy, { font: 'RCBold', size: 13, color: 'rgba(255,255,255,.8)', align: 'center', shadow: 6 });
  const la = 1 - fade(t, T_DONE, T_DONE + .5);
  if (la > 0) { ctx.save(); ctx.globalAlpha = la; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(r.x, lp); ctx.lineTo(r.x + r.w, lp); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  const L = look(c, f), done = f >= 1, m = done ? c.ratio : (L.m ?? 1), g = done ? c.gap : (L.g ?? 0), y0 = p.top + dy;
  const ra = fade(t, RS0 + .6, RS1);
  if (ra > 0) text(ctx, '#' + rank, 22, y0 + 32, { size: 28, color: mcol(c.ratio), alpha: ra });
  text(ctx, c.name, 22 + 50 * easeOutCubic(ra), y0 + 32, { size: 28, spacing: 1, shadow: 8, maxW: 290 - 50 * easeOutCubic(ra) });
  const ka = fade(t, .8, 1.0); text(ctx, mult(m), 330, y0 + 34, { size: 38, color: mcol(m), shadow: 8, alpha: ka });
  text(ctx, money(g, c.cur), 600, y0 + 34, { size: 30, align: 'right', shadow: 8, alpha: ka });
  if (p.note) text(ctx, p.note, r.x + 12, r.y + dy + r.h - 10, { font: 'RCBold', size: 17, color: '#fff', alpha: fade(t, T_DONE + .1, T_DONE + .5) * (1 - ra), shadow: 10 });
}

const HOOKS = D.hooks;
const P = D.order.map((c, i) => makePanel(c, i, { note: (D.notes || {})[c] }));
const RANKED = P.slice().sort((a, b) => b.c.ratio - a.c.ratio);
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const z = 1 + .35 * (1 - easeOutCubic(t / 1.4)), f = t >= T_DONE ? 1 : .32 + .68 * easeOutCubic(t / T_DONE), mv = easeInOut(fade(t, RS0, RS1));
  for (const p of P) { const rk = RANKED.indexOf(p); drawPanel(p, f, z, (rk - p.slot) * SLOT * mv, t, rk + 1); }
  const ca = fade(t, .8, 1.1);
  text(ctx, 'OWNING COSTS', 330, SLOT0 - 4, { font: 'RCBold', size: 14, color: '#8f9bb0', spacing: 1, alpha: ca });
  text(ctx, 'EXTRA / MO', 600, SLOT0 - 4, { font: 'RCBold', size: 14, color: '#8f9bb0', spacing: 1, align: 'right', alpha: ca });
  const hk = HOOKS[ALT] || HOOKS.A, ho = fade(t, .75, .95), end = fade(t, T_DONE + .1, T_DONE + .5), cta = fade(t, RS1 + .3, RS1 + .6);
  if (ho < 1) { text(ctx, hk[0], W / 2, 198, { size: 52, align: 'center', alpha: 1 - ho, maxW: 690, color: mcol(3) });
    text(ctx, hk[1], W / 2, 252, { size: 52, align: 'center', alpha: 1 - ho, maxW: 690, color: mcol(2.2) }); }
  text(ctx, D.title, W / 2, 160, { size: 38, align: 'center', alpha: ho * (1 - fade(t, T_DONE - .3, T_DONE)), maxW: 680 });
  const e2 = end * (1 - fade(t, RS1, RS1 + .3));
  text(ctx, D.endLines[0], W / 2, 152, { size: 40, align: 'center', alpha: e2, maxW: 680 });
  text(ctx, D.endLines[1], W / 2, 196, { size: 40, align: 'center', alpha: e2, color: mcol(3), maxW: 680 });
  text(ctx, 'Which would you pick?', W / 2, 172, { size: 48, align: 'center', alpha: cta, maxW: 680 });
  const al = D.assumptionLines;
  al.forEach((s, i) => text(ctx, s, W / 2, (al.length > 1 ? 218 : 230) + i * 20, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center', maxW: 690, alpha: ho }));
  const ly = SLOT0 + 5 * SLOT + 6, x0 = 170, w = 380, gr = ctx.createLinearGradient(x0, 0, x0 + w, 0);
  gr.addColorStop(0, mcol(1)); gr.addColorStop(.5, mcol(2)); gr.addColorStop(1, mcol(3));
  ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(x0, ly, w, 7, 4); ctx.fill();
  text(ctx, 'own = 1× rent', x0 - 10, ly + 8, { font: 'RCBold', size: 14, color: mcol(1), align: 'right' });
  text(ctx, '3×+', x0 + w + 10, ly + 8, { font: 'RCBold', size: 14, color: mcol(3) });
  text(ctx, D.source, W / 2, 1222, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, D.source2, W / 2, 1239, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, 'rentcloser.com', W / 2, 1263, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
  const k = fade(t, DUR - .3, DUR); if (k > 0) { ctx.fillStyle = `rgba(6,8,12,${k * .8})`; ctx.fillRect(0, 0, W, H); }
}
boot(DUR, draw);
