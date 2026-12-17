// "Rent vs own" scroll-out reel: per city the camera starts on the centre and zooms out to the metro,
// hex cells appear ring by ring coloured by which costs less per month. Ends on a ranked card.
// All content comes from data.json (tools/build_rentown.py). Diverging palette validated with the dataviz skill
// on #06080c: rent pole #3a8ee8, own pole #e8742a, midpoint #383838.
import { W, H, loadFonts, makeCanvas, clamp, easeInOut, easeOutCubic, fade, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const QH = new URLSearchParams(location.search).get('hook'); if (QH) D.hook = QH;
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const SEG = D.seg || 5.4, T_HOOK = D.hook_s || 0.9, N = D.cities.length, T_SUM = N * SEG, DUR = T_SUM + (D.sum_s || 5);
const SCX = 334; // centre of the IG safe column (60 px left, 140 px right at 1080)
const MAP = { x: 0, y: 352, w: W, h: 576 }, CX = W / 2, CY = MAP.y + MAP.h / 2;
const POLE_R = [58, 142, 232], POLE_O = [232, 116, 42], MID = [56, 56, 56], HI_R = [156, 200, 245];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function colour(ratio) { // ratio = own / rent; >1 renting cheaper
  if (ratio >= 1) { const t = Math.log(ratio) / Math.log(2); return t <= 1 ? mix(MID, POLE_R, t) : mix(POLE_R, HI_R, clamp((t - 1) / 0.8)); }
  return mix(MID, POLE_O, clamp(-Math.log(ratio) / Math.log(1.4)));
}
const money = v => '$' + fmtInt(Math.round(v / 10) * 10);
const sign = v => (v >= 0 ? '+' : '−') + money(Math.abs(v));
function median(a) { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
const R0 = 2.2;
// end view fits the cells: half-extent in km on each axis, padded by one hex
for (const c of D.cities) { const k = Math.cos(c.centre[1] * Math.PI / 180); const q = (a, f) => { a = [...a].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(f * a.length))] || 3; };
  const ex = Math.max(3, q(c.cells.map(h => Math.abs(h.x - c.centre[0]) * 111.32 * k), 0.93) + c.hex_km), ey = Math.max(3, q(c.cells.map(h => Math.abs(h.y - c.centre[1]) * 110.57), 0.93) + c.hex_km);
  c.rend = Math.max(ex, ey * (MAP.w / MAP.h)); }
// exponential zoom (constant perceived speed), done at 80% of the segment
function cam(c, u) { const v = clamp(u / 0.8), e = 1 - (1 - v) * (1 - v); return R0 * Math.pow(c.rend / R0, e); }
function drawCity(c, tl, alpha) {
  const rv = cam(c, tl / SEG), s = (MAP.w * 0.5 - 14) / rv, k = Math.cos(c.centre[1] * Math.PI / 180);
  const px = x => CX + (x - c.centre[0]) * 111.32 * k * s, py = y => CY - (y - c.centre[1]) * 110.57 * s;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.rect(MAP.x, MAP.y, MAP.w, MAP.h); ctx.clip();
  ctx.fillStyle = 'rgba(150,165,190,.22)'; const dr = clamp(0.6 + s / 60, 0.6, 2.2);
  for (const [x, y] of c.base) { const X = px(x), Y = py(y); if (X > -5 && X < W + 5 && Y > MAP.y - 45 && Y < MAP.y + MAP.h + 45) ctx.fillRect(X - dr / 2, Y - dr / 2, dr, dr); }
  const hr = c.hex_km * s * 0.94, reveal = rv * 1.25; const shown = [];
  for (const h of c.cells) {
    if (h.km > reveal) break;
    const a = clamp((reveal - h.km) / 0.9); shown.push(h);
    const [r, g, b] = colour(h.own / h.rent), X = px(h.x), Y = py(h.y);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 6 + i * Math.PI / 3, rr = hr * (0.6 + 0.4 * easeOutCubic(a)); ctx.lineTo(X + rr * Math.cos(an), Y + rr * Math.sin(an)); }
    ctx.closePath(); ctx.fillStyle = `rgba(${r},${g},${b},${0.92 * a})`; ctx.fill();
  }
  for (const [name, x, y] of c.labels || []) {
    const X = px(x), Y = py(y); if (X < 60 || X > W - 130 || Y < MAP.y + 10 || Y > MAP.y + MAP.h - 10) continue;
    text(ctx, name, X, Y, { font: 'RCBold', size: 17, color: '#fff', align: 'center', shadow: 8, alpha: 0.9 });
  }
  // scale ring hint: the reveal edge
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.arc(CX, CY, Math.min(reveal * s, 2000), 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  return { shown, rv };
}
function header(c, shown, alpha, tl) {
  ctx.save(); ctx.globalAlpha = alpha;
  const nr = shown.filter(h => h.own > h.rent).length, pct = shown.length ? 100 * nr / shown.length : 100;
  text(ctx, c.name, 50, 190, { size: 50, spacing: 1, maxW: 420 });
  text(ctx, `${(tl / SEG * 0 + D.cities.indexOf(c) + 1)} / ${N}`, W - 100, 190, { font: 'RCBold', size: 22, color: '#8f9bb0', align: 'right' });
  text(ctx, Math.round(pct) + '%', 50, 272, { size: 72, color: '#fff' });
  ctx.font = '72px RCBlack'; const pw = ctx.measureText(Math.round(pct) + '%').width + 66;
  text(ctx, 'of neighbourhoods:', pw, 236, { font: 'RCBold', size: 22, color: '#c9d3e3' });
  text(ctx, 'renting is cheaper', pw, 266, { font: 'RCBold', size: 30, color: '#fff' });
  const g = median(shown.map(h => h.own - h.rent)), ratio = median(shown.map(h => h.own / h.rent));
  if (shown.length) text(ctx, `Owning: ${sign(g)}/mo vs rent  (${ratio.toFixed(1)}x)`, 50, 312, { font: 'RCBold', size: 25, color: '#c9d3e3', maxW: 580 });
  if (c.note) text(ctx, c.note, 50, 344, { font: 'RCBold', size: 25, color: '#8cc0f5', maxW: 580, alpha: fade(tl, 2.5, 3) });
  ctx.restore();
}
function legend(alpha) {
  ctx.save(); ctx.globalAlpha = alpha; const y = 958, x0 = 110, w = 500;
  for (let i = 0; i < w; i++) { const f = i / w, ratio = Math.exp((f - 0.3) / 0.7 * Math.log(3.2) * (f < 0.3 ? 0.43 : 1)); ctx.fillStyle = `rgb(${colour(ratio).join(',')})`; ctx.fillRect(x0 + i, y, 1, 14); }
  const mx = x0 + 0.3 * w; ctx.fillStyle = '#fff'; ctx.fillRect(mx - 1, y - 4, 2, 22);
  text(ctx, 'OWNING CHEAPER', x0, y + 40, { font: 'RCBold', size: 17, color: '#f0a070' });
  text(ctx, 'RENTING CHEAPER', x0 + w, y + 40, { font: 'RCBold', size: 17, color: '#8cc0f5', align: 'right' });
  text(ctx, 'same', mx, y - 10, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
  ctx.restore();
}
function summary(t) {
  const a = fade(t, T_SUM, T_SUM + 0.4); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#06080c'; ctx.fillRect(0, 0, W, H);
  text(ctx, D.sumTitle[0], SCX, 210, { size: 44, align: 'center', maxW: 560 });
  text(ctx, D.sumTitle[1], SCX, 252, { font: 'RCBold', size: 26, color: '#c9d3e3', align: 'center', maxW: 560 });
  const rk = [...D.cities].sort((x, y) => y.ratio - x.ratio), top = 290, rowH = 104, maxR = rk[0].ratio;
  rk.forEach((c, i) => {
    const y = top + i * rowH, e = easeOutCubic(fade(t, T_SUM + 0.3 + i * 0.18, T_SUM + 1.1 + i * 0.18));
    text(ctx, `${i + 1}`, 48, y + 44, { size: 34, color: '#8f9bb0' });
    text(ctx, c.name, 80, y + 30, { size: 30, maxW: 330 });
    const bw = (W - 330) * c.ratio / maxR * e, [r, g, b] = colour(c.ratio);
    ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.beginPath(); ctx.roundRect(80, y + 46, Math.max(6, bw), 22, 4); ctx.fill();
    text(ctx, `${c.ratio.toFixed(1)}x`, 90 + Math.max(6, bw), y + 65, { font: 'RCBold', size: 24, alpha: e });
    text(ctx, `${Math.round(c.pct_rent)}% rent wins`, W - 100, y + 30, { font: 'RCBold', size: 21, color: '#c9d3e3', align: 'right' });
  });
  text(ctx, D.sumNote, SCX, top + N * rowH + 20, { font: 'RCBold', size: 21, color: '#8f9bb0', align: 'center', maxW: 560 });
  text(ctx, D.cta, SCX, top + N * rowH + 84, { size: 46, align: 'center', alpha: fade(t, T_SUM + 1.6, T_SUM + 2.0), maxW: 560 });
  ctx.restore();
}
function draw(t) {
  ctx.fillStyle = '#06080c'; ctx.fillRect(0, 0, W, H);
  const i = Math.min(N - 1, Math.floor(t / SEG)), tl = t - i * SEG, c = D.cities[i];
  const aIn = i === 0 ? 1 : fade(tl, 0, 0.25), aOut = i === N - 1 ? 1 : 1 - fade(tl, SEG - 0.25, SEG);
  const { shown } = drawCity(c, tl, aIn * aOut);
  const hookA = i === 0 ? fade(tl, T_HOOK, T_HOOK + 0.12) : 1;
  header(c, shown, aIn * aOut * hookA, tl);
  legend(1);
  if (i === 0 && tl < T_HOOK + 0.12) { // hook over a moving map
    const a = 1 - fade(tl, T_HOOK, T_HOOK + 0.12);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(6,8,12,.55)'; ctx.fillRect(0, 330, W, 230); ctx.restore();
    D.hookLines.forEach((l, j) => text(ctx, l, SCX, 425 + j * 82, { size: 70, align: 'center', alpha: a, maxW: 560, shadow: 10 }));
  }
  if (c.adj) text(ctx, c.adj, W / 2, 1204, { font: 'RCBold', size: 15, color: '#8f9bb0', align: 'center', maxW: 690, alpha: aIn * aOut });
  summary(t);
  text(ctx, D.source, W / 2, 1222, { font: 'RCBold', size: 13, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, D.source2 || '', W / 2, 1240, { font: 'RCBold', size: 13, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, 'rentcloser.com', W / 2, 1262, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
}
window.TICKS = []; // filled for audio: times where revealed-cell count crosses each eighth
for (let i = 0; i < N; i++) { const c = D.cities[i], step = Math.max(1, Math.ceil(c.cells.length / 8)); let last = 0;
  for (let f = 0; f < SEG * 30; f++) { const rv = cam(c, f / 30 / SEG) * 1.25, n = c.cells.filter(h => h.km <= rv).length; if (Math.floor(n / step) > Math.floor(last / step)) window.TICKS.push(+(i * SEG + f / 30).toFixed(3)); last = n; } }
boot(DUR, draw);
