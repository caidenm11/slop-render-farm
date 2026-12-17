// "The 50% line" split-screen reel. All content comes from data.json (built by tools/build_divide.py from a spec).
import { W, H, loadFonts, makeCanvas, clamp, easeOutCubic, fade, projector, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const QH = new URLSearchParams(location.search).get('hook'); if (QH) D.hook = QH;
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const DUR = D.duration || 16, T_STOP = D.t_stop || 8.2, T_END = T_STOP + 0.5, T_CTA = T_STOP + 2.3;
const TITLE_Y = 170, PANEL0 = 252, PANEL_H = 404, HEAD_H = 74, GAP = 58;
const money = v => v == null ? '–' : '$' + fmtInt(Math.round(v / 25) * 25);

const panels = D.panels.map((p, i) => {
  const top = PANEL0 + i * (PANEL_H + GAP);
  const rect = { x: 10, y: top + HEAD_H, w: W - 20, h: PANEL_H - HEAD_H + (i === D.panels.length - 1 ? 120 : 0) };
  const pr = projector(p.bbox, rect, 10);
  // pre-render the dots twice: once per side colour, so each frame is two clipped blits
  const layer = col => {
    const c = makeCanvas(), g = c.getContext('2d'); g.globalCompositeOperation = 'lighter';
    const r = p.dotR || 1.1; g.fillStyle = col; g.globalAlpha = p.dotA || 0.3;
    for (const [x, y] of p.dots) { g.beginPath(); g.arc(pr.x(x), pr.y(y), r, 0, 7); g.fill(); }
    const glow = makeCanvas(), gg = glow.getContext('2d'); gg.filter = 'blur(6px)'; gg.globalAlpha = .7; gg.drawImage(c, 0, 0);
    gg.filter = 'none'; gg.globalAlpha = 1; gg.globalCompositeOperation = 'lighter'; gg.drawImage(c, 0, 0); return glow;
  };
  const dim = makeCanvas(); { const g = dim.getContext('2d'); g.globalAlpha = .16; g.drawImage(layer('#8fa3c0'), 0, 0); }
  return { ...p, top, rect, pr, A: layer(p.colorA), B: layer(p.colorB), dim };
});

function lookup(p, f) { // f in [0,1] along the sweep; table rows are evenly spaced
  const n = p.table.length - 1, k = clamp(f) * n, i = Math.min(n - 1, Math.floor(k)), u = k - i;
  const r0 = p.table[i], r1 = p.table[i + 1];
  return { pos: r0.pos + (r1.pos - r0.pos) * u, a: r0.a + (r1.a - r0.a) * u, b: r0.b + (r1.b - r0.b) * u, ma: u < .5 ? r0.ma : r1.ma, mb: u < .5 ? r0.mb : r1.mb };
}
function halfF(p) { const t = p.table, lo = t[0].pos, hi = t[t.length - 1].pos; return (p.half - lo) / (hi - lo); }

function drawPanel(p, t) {
  const fEnd = halfF(p), f0 = p.f0 ?? 0.12;
  const e = easeOutCubic(t / T_STOP);
  const f = t >= T_STOP ? fEnd : f0 + (fEnd - f0) * e;
  const L = t >= T_STOP ? { ...lookup(p, f), ...p.end } : lookup(p, f), tot = L.a + L.b, pa = 100 * L.a / tot, pb = 100 - pa;
  const r = p.rect, pr = p.pr, horiz = p.axis === 'y';
  const lp = horiz ? pr.y(L.pos) : pr.x(L.pos);
  // map: side A (already swept) in colour A, rest in colour B
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  ctx.drawImage(p.dim, 0, 0);
  const clipA = horiz ? (p.from === 'N' ? [0, 0, W, lp] : [0, lp, W, H]) : (p.from === 'W' ? [0, 0, lp, H] : [lp, 0, W, H]);
  const clipB = horiz ? (p.from === 'N' ? [0, lp, W, H] : [0, 0, W, lp]) : (p.from === 'W' ? [lp, 0, W, H] : [0, 0, lp, H]);
  for (const [c, cl] of [[p.A, clipA], [p.B, clipB]]) { ctx.save(); ctx.beginPath(); ctx.rect(...cl); ctx.clip(); ctx.drawImage(c, 0, 0); ctx.restore(); }
  // labels
  for (const [name, x, y] of p.labels || []) {
    text(ctx, name, pr.x(x), pr.y(y), { font: 'RCBold', size: 15, color: 'rgba(255,255,255,.82)', align: 'center', shadow: 6 });
  }
  // the line
  const pulse = t > T_STOP ? 0.5 + 0.5 * Math.sin((t - T_STOP) * 5) : 0;
  ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 10 + 10 * pulse; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); if (horiz) { ctx.moveTo(r.x, lp); ctx.lineTo(r.x + r.w, lp); } else { ctx.moveTo(lp, r.y); ctx.lineTo(lp, r.y + r.h); } ctx.stroke(); ctx.restore();
  // coordinate tag on the line
  const deg = Math.abs(L.pos).toFixed(2) + (horiz ? (L.pos > 0 ? '° N' : '° S') : (L.pos < 0 ? '° W' : '° E'));
  const tag = t > T_END && p.lineLabel ? `${deg} · ${p.lineLabel}` : deg;
  ctx.font = '17px RCBold'; const tw = ctx.measureText(tag).width + 18;
  let tx = horiz ? r.x + r.w - tw - 8 : clamp(lp - tw / 2, r.x + 4, r.x + r.w - tw - 4), ty = horiz ? lp - 32 : r.y + 66;
  if (horiz && p.from === 'S') ty = lp + 6;
  ctx.fillStyle = 'rgba(6,8,12,.85)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(tx, ty, tw, 26, 7); ctx.fill(); ctx.stroke();
  text(ctx, tag, tx + tw / 2, ty + 19, { font: 'RCBold', size: 17, align: 'center' });
  ctx.restore();
  // city name
  text(ctx, p.name, r.x + 10, r.y + 26, { size: 26, color: '#fff', shadow: 8, spacing: 1 });
  if (p.note) text(ctx, p.note, r.x + 10, r.y + 54, { font: 'RCBold', size: 21, color: '#ffffff', alpha: fade(t, T_END, T_END + .5), shadow: 8 });
  // counters
  const y0 = p.top;
  text(ctx, p.sideA + ' OF THE LINE', 22, y0 + 16, { font: 'RCBold', size: 15, color: p.colorA, spacing: 1 });
  text(ctx, p.sideB + ' OF THE LINE', W - 22, y0 + 16, { font: 'RCBold', size: 15, color: p.colorB, align: 'right', spacing: 1 });
  text(ctx, pa.toFixed(1) + '%', 20, y0 + 58, { size: 44, color: p.colorA });
  text(ctx, pb.toFixed(1) + '%', W - 20, y0 + 58, { size: 44, color: p.colorB, align: 'right' });
  const subA = p.kind === 'listings' ? 'median ' + money(L.ma) : fmtInt(L.a);
  const subB = p.kind === 'listings' ? 'median ' + money(L.mb) : fmtInt(L.b);
  text(ctx, subA, 200, y0 + 56, { font: 'RCBold', size: 20, color: '#fff' });
  text(ctx, subB, W - 200, y0 + 56, { font: 'RCBold', size: 20, color: '#fff', align: 'right' });
}

function draw(t) {
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#06080c'; ctx.fillRect(0, 0, W, H);
  for (const p of panels) drawPanel(p, t);
  // title -> ending line
  const e = fade(t, T_END, T_END + .4);
  text(ctx, D.hook, W / 2, TITLE_Y + 30, { size: 60, align: 'center', alpha: 1 - e, maxW: 680 });
  if (e > 0) {
    const [l1, l2] = D.endLines || [D.end, ''];
    text(ctx, l1, W / 2, TITLE_Y + 16, { size: 38, align: 'center', alpha: e, maxW: 690 });
    if (l2) text(ctx, l2, W / 2, TITLE_Y + 58, { size: 38, align: 'center', alpha: e, maxW: 690 });
  }
  const c = fade(t, T_CTA, T_CTA + .4), gy = PANEL0 + PANEL_H + GAP / 2;
  text(ctx, D.unitLine || '', W / 2, gy + 6, { font: 'RCBold', size: 17, color: '#8f9bb0', align: 'center', alpha: 1 - c });
  if (c > 0) text(ctx, D.cta, W / 2, gy + 15, { size: 40, align: 'center', alpha: c, maxW: 680 });
  text(ctx, D.source, W / 2, 1236, { font: 'RCBold', size: 13, color: '#7d889c', align: 'center', maxW: 690 });
  text(ctx, 'rentcloser.com', W / 2, 1258, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
}
boot(DUR, draw);
