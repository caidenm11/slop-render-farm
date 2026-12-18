// "Same home, rent vs own, as you move out from downtown": 5 rows x (RENT | OWN), each map scopes out from downtown.
import { W, H, loadFonts, makeCanvas, clamp, easeOutCubic, easeInOut, fade, projector, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const Q = new URLSearchParams(location.search);
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const ALT = Q.get('alt') || D.alt || 'A', DUR = D.dur || 20, BG = '#06080c', CYAN = '#2ee6ff', PINK = '#ff3d9a';
const SLOT0 = 304, SLOT = 177, NAMEH = 24, MW = 343, MH = SLOT - NAMEH - 8, GX = [10, 367];
const T1 = 1.0, T_DONE = 11.5, END = 12.3, CTA = 15.6, RMAX = Math.max(...D.cities.map(c => c.R));
const radius = t => 1.5 + (RMAX - 1.5) * (t < T1 ? .004 * t / T1 : .004 + .996 * easeInOut((t - T1) / (T_DONE - T1)));
const STOPS = [[0, [46, 230, 255]], [.5, [155, 123, 255]], [1, [255, 61, 154]]];
function col(u, a = 1) { u = clamp(u); const i = u < .5 ? 0 : 1, k = (u - STOPS[i][0]) / .5, p = STOPS[i][1], q = STOPS[i + 1][1];
  return `rgba(${p.map((v, j) => Math.round(v + (q[j] - v) * k)).join(',')},${a})`; }
const cur = c => c.cur || '$', money = (c, v) => cur(c) + fmtInt(v);
function look(c, r) { const t = c.table; let i = t.length - 1; while (i > 0 && t[i][0] > r) i--; return t[i]; }

function makeMap(c, side) {
  const pr = projector(c.bbox, { x: 0, y: 0, w: MW, h: MH }, 2), kk = Math.cos(c.centre[1] * Math.PI / 180);
  const sc = D.scale[side ? 'own' : 'rent'];
  const pts = c.dots.map(([x, y, r, o, km]) => [pr.x(x), pr.y(y), km, r ? clamp(((side ? o : r) - sc[0]) / (sc[1] - sc[0])) : -1]);
  const land = new Path2D(); for (const ring of c.land) { ring.forEach(([x, y], i) => i ? land.lineTo(pr.x(x), pr.y(y)) : land.moveTo(pr.x(x), pr.y(y))); land.closePath(); }
  const pxPerKm = pr.s / kk / 111.3;
  const layer = makeCanvas(MW, MH), raw = makeCanvas(MW, MH);
  return { c, side, pr, pts, land, pxPerKm, layer, raw };
}
function drawMap(m, x0, y0, r, t) {
  const z = clamp((MH / 2 - 6) / (Math.max(r, 1.5) * m.pxPerKm), 1, 14);
  const c = m.c, cx = m.pr.x(c.centre[0]), cy = m.pr.y(c.centre[1]), w = clamp((z - 1) / 2);
  const ax = cx + (MW / 2 - cx) * w, ay = cy + (MH / 2 - cy) * w, P = (x, y) => [ax + (x - cx) * z, ay + (y - cy) * z];
  const g = m.layer.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#050a14'; g.fillRect(0, 0, MW, MH);                     // water
  g.setTransform(z, 0, 0, z, ax - cx * z, ay - cy * z); g.fillStyle = '#0e1828'; g.fill(m.land); g.setTransform(1, 0, 0, 1, 0, 0);
  const rr = m.raw.getContext('2d'); rr.clearRect(0, 0, MW, MH); rr.globalCompositeOperation = 'lighter';
  const ds = clamp(1.1 + .25 * (z - 1), 1.1, 1.8) * 0 + 1.4;              // constant small dots, no blow-out at high zoom
  g.fillStyle = 'rgba(130,155,195,.20)';
  for (const [x, y, km, u] of m.pts) { const [sx, sy] = P(x, y); if (sx < -2 || sy < -2 || sx > MW + 2 || sy > MH + 2) continue;
    if (u >= 0 && km <= r) { rr.fillStyle = col(u, .55); rr.fillRect(sx - ds / 2, sy - ds / 2, ds, ds); } else g.fillRect(sx - .6, sy - .6, 1.2, 1.2); }
  g.globalCompositeOperation = 'lighter'; g.filter = 'blur(4px)'; g.globalAlpha = .8; g.drawImage(m.raw, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(m.raw, 0, 0);
  // scope ring
  g.globalCompositeOperation = 'source-over'; const rp = Math.min(r, c.R) * m.pxPerKm * z;
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([4, 4]); g.lineWidth = 1; g.beginPath(); g.arc(ax, ay, rp, 0, 7); g.stroke(); g.setLineDash([]);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, MW, MH, 8); ctx.clip(); ctx.drawImage(m.layer, x0, y0);
  for (const [name, lx, ly] of c.labels.slice(0, 3)) { const [sx, sy] = P(m.pr.x(lx), m.pr.y(ly));
    text(ctx, name.toUpperCase(), x0 + sx, y0 + sy, { font: 'RCBold', size: 11, color: 'rgba(255,255,255,.7)', align: 'center', shadow: 6, spacing: 1 }); }
  ctx.restore();
}
const ROWS = D.order.map(id => { const c = D.cities.find(x => x.city === id); return { c, L: makeMap(c, 0), R: makeMap(c, 1) }; });
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const rG = radius(t), ka = fade(t, .8, 1.0), ea = fade(t, END, END + .5);
  ROWS.forEach((row, i) => {
    const c = row.c, y = SLOT0 + i * SLOT, r = Math.min(rG, c.R);
    drawMap(row.L, GX[0], y + NAMEH, r, t); drawMap(row.R, GX[1], y + NAMEH, r, t);
    const L = look(c, r), gap = L[2] - L[1];
    text(ctx, c.name, 14, y + 18, { size: 19, spacing: 1 });
    text(ctx, `OWN COSTS ${gap >= 0 ? '+' : '−'}${money(c, Math.abs(gap))}/MO MORE`, 610, y + 18, { font: 'RCBold', size: 15, color: '#fff', align: 'right', alpha: ka * (1 - ea) });
    text(ctx, `DOWNTOWN ${money(c, c.down[1])} vs ${money(c, c.down[0])} · METRO ${money(c, c.metro[1])} vs ${money(c, c.metro[0])}`, 610, y + 18, { font: 'RCBold', size: 13, color: '#fff', align: 'right', alpha: ea, maxW: 420 });
    text(ctx, money(c, L[1]), GX[0] + 10, y + NAMEH + MH - 10, { size: 28, color: CYAN, shadow: 10, alpha: ka });
    text(ctx, money(c, L[2]), GX[1] + 10, y + NAMEH + MH - 10, { size: 28, color: PINK, shadow: 10, alpha: ka });
    text(ctx, r >= c.R - .01 ? 'whole metro' : `${r.toFixed(0)} km`, GX[1] + MW - 10, y + NAMEH + MH - 10, { font: 'RCBold', size: 13, color: '#c9d3e3', align: 'right', alpha: ka, shadow: 6 });
  });
  const ca = fade(t, .8, 1.1);
  text(ctx, 'RENT', GX[0] + MW / 2, SLOT0 - 24, { size: 24, color: CYAN, align: 'center', spacing: 3, alpha: ca });
  text(ctx, 'monthly rent, 1-2 bed (median in view)', GX[0] + MW / 2, SLOT0 - 7, { font: 'RCBold', size: 12, color: '#a8f3ff', align: 'center', alpha: ca });
  text(ctx, 'OWN', GX[1] + MW / 2, SLOT0 - 24, { size: 24, color: PINK, align: 'center', spacing: 3, alpha: ca });
  text(ctx, 'monthly mortgage + costs, ' + D.ownNote, GX[1] + MW / 2, SLOT0 - 7, { font: 'RCBold', size: 12, color: '#ffb3d4', align: 'center', alpha: ca, maxW: MW });
  const hk = D.hooks[ALT] || D.hooks.A, ho = fade(t, .75, .95), cta = fade(t, CTA, CTA + .4), mo = fade(t, END - .3, END);
  if (ho < 1) { text(ctx, hk[0], W / 2, 190, { size: 48, align: 'center', alpha: 1 - ho, maxW: 690 });
    text(ctx, hk[1], W / 2, 244, { size: 48, align: 'center', alpha: 1 - ho, maxW: 690, color: PINK }); }
  const ma = ho * (1 - mo);
  text(ctx, 'SAME HOME, RENT VS OWN', W / 2, 128, { font: 'RCBold', size: 17, color: '#c9d3e3', align: 'center', spacing: 2, alpha: ma });
  text(ctx, rG >= RMAX - .05 ? 'WHOLE METRO' : `${rG.toFixed(0)} KM FROM DOWNTOWN`, W / 2, 196, { size: 52, align: 'center', alpha: ma, shadow: 14 });
  const e2 = ea * (1 - cta);
  text(ctx, D.endLines[0], W / 2, 168, { size: 36, align: 'center', alpha: e2, maxW: 680 });
  text(ctx, D.endLines[1], W / 2, 212, { size: 36, align: 'center', alpha: e2, maxW: 680, color: PINK });
  text(ctx, 'Which would you pick?', W / 2, 196, { size: 48, align: 'center', alpha: cta, maxW: 680 });
  text(ctx, D.assumptionLines[0], W / 2, 240, { font: 'RCBold', size: 14, color: '#c9d3e3', align: 'center', maxW: 690, alpha: ho });
  text(ctx, 'Downtown = cells within 2 km of the centre. Colours: cyan = cheaper, pink = pricier, per side.', W / 2, SLOT0 + 5 * SLOT + 6, { font: 'RCBold', size: 12, color: '#8f9bb0', align: 'center', maxW: 690 });
  text(ctx, D.source, W / 2, 1228, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, D.source2, W / 2, 1244, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, 'rentcloser.com', W / 2, 1266, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
  const k = fade(t, DUR - .3, DUR); if (k > 0) { ctx.fillStyle = `rgba(6,8,12,${k * .8})`; ctx.fillRect(0, 0, W, H); }
}
boot(DUR, draw);
