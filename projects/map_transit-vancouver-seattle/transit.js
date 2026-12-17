// "Everything within 10 minutes of a train" split-screen reel. Data from tools/build_transit.py.
import { W, H, loadFonts, makeCanvas, clamp, easeOutCubic, fade, projector, text, fmtInt, boot } from './stage.js';
const D = await (await fetch('data.json')).json();
const QH = new URLSearchParams(location.search).get('hook'); if (QH) D.hook = QH;
await loadFonts();
const cv = makeCanvas(); document.body.appendChild(cv); const ctx = cv.getContext('2d');
const DUR = D.duration || 16, T_STOP = D.t_stop || 8.2, T_END = T_STOP + 0.5, T_CTA = T_STOP + 2.3, RMAX = D.radius || 800;
const TITLE_Y = 170, PANEL0 = 252, PANEL_H = 404, HEAD_H = 74, GAP = 58;
const money = v => v == null ? '–' : '$' + fmtInt(Math.round(v / 25) * 25);

const panels = D.panels.map((p, i) => {
  const top = PANEL0 + i * (PANEL_H + GAP);
  const rect = { x: 10, y: top + HEAD_H, w: W - 20, h: PANEL_H - HEAD_H + (i === D.panels.length - 1 ? 120 : 0) };
  const pr = projector(p.bbox, rect, 8);
  const base = makeCanvas(), g = base.getContext('2d');
  for (const l of p.lines) { g.strokeStyle = l.color || '#ccc'; g.globalAlpha = .9; g.lineWidth = 2.2; g.lineJoin = 'round';
    for (const path of l.paths) { g.beginPath(); path.forEach(([x, y], k) => k ? g.lineTo(pr.x(x), pr.y(y)) : g.moveTo(pr.x(x), pr.y(y))); g.stroke(); } }
  g.globalAlpha = 1; g.fillStyle = '#fff'; for (const s of p.stations) { g.beginPath(); g.arc(pr.x(s.x), pr.y(s.y), 2.6, 0, 7); g.fill(); }
  const mpp = 1 / (pr.s / 111320); // metres per pixel (x scale)
  return { ...p, top, rect, pr, base, mpp, circ: makeCanvas() };
});
const lookup = (p, r) => { const k = Math.min(p.table.length - 1, Math.max(0, Math.round(r / 10))); return p.table[k]; };

function drawPanel(p, t) {
  const r = t >= T_STOP ? RMAX : RMAX * (0.06 + 0.94 * easeOutCubic(t / T_STOP));
  const row = lookup(p, r), S = p.summary, R = p.rect, pr = p.pr, rpx = r / p.mpp;
  ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
  // catchment union: draw opaque into offscreen, then blit with alpha (no overlap stacking)
  const c = p.circ.getContext('2d'); c.clearRect(0, 0, W, H); c.fillStyle = p.accent;
  for (const s of p.stations) { c.beginPath(); c.arc(pr.x(s.x), pr.y(s.y), rpx, 0, 7); c.fill(); }
  ctx.globalAlpha = .3; ctx.drawImage(p.circ, 0, 0); ctx.globalAlpha = 1;
  // apartments: dim outside, bright inside
  for (const [x, y, d] of p.dots) {
    const inn = d <= r; ctx.fillStyle = inn ? p.accent : 'rgba(150,165,190,.28)';
    const s = inn ? 2.4 : 1.6; ctx.fillRect(pr.x(x) - s / 2, pr.y(y) - s / 2, s, s);
  }
  ctx.drawImage(p.base, 0, 0);
  for (const [x, y, d] of p.gro) if (d <= r) { ctx.fillStyle = '#7dff9a'; ctx.beginPath(); ctx.arc(pr.x(x), pr.y(y), 3, 0, 7); ctx.fill(); }
  ctx.restore();
  text(ctx, p.name, R.x + 10, R.y + 26, { size: 26, shadow: 8, spacing: 1 });
  text(ctx, p.lineNote, R.x + 10, R.y + 50, { font: 'RCBold', size: 16, color: '#cfd8e6', shadow: 6 });
  const e = fade(t, T_END, T_END + .5);
  if (e > 0) {
    const prem = S.one_in - S.one_out, pct = Math.round(100 * prem / S.one_out);
    text(ctx, `1-bed near a train: ${prem >= 0 ? '+' : '-'}${money(Math.abs(prem))}/mo (${prem >= 0 ? '+' : ''}${pct}%)`, R.x + 10, R.y + 78, { font: 'RCBold', size: 20, alpha: e, shadow: 8 });
    text(ctx, `${money(S.one_in)} vs ${money(S.one_out)} ${p.cur}, median asking`, R.x + 10, R.y + 100, { font: 'RCBold', size: 15, color: '#cfd8e6', alpha: e, shadow: 6 });
  }
  // counters
  const y0 = p.top, pct = 100 * row.n / S.n;
  text(ctx, 'APARTMENTS IN REACH', 22, y0 + 16, { font: 'RCBold', size: 15, color: p.accent, spacing: 1 });
  text(ctx, (t >= T_STOP ? S.pct : pct).toFixed(1) + '%', 20, y0 + 58, { size: 44, color: p.accent });
  text(ctx, fmtInt(row.n) + ' of ' + fmtInt(S.n), 180, y0 + 56, { font: 'RCBold', size: 18 });
  text(ctx, 'GROCERIES', W - 22, y0 + 16, { font: 'RCBold', size: 15, color: '#7dff9a', align: 'right', spacing: 1 });
  text(ctx, fmtInt(row.g), W - 20, y0 + 58, { size: 44, color: '#7dff9a', align: 'right' });
  text(ctx, Math.min(10, r / 80).toFixed(1) + ' min walk', W - 110, y0 + 56, { font: 'RCBold', size: 18, align: 'right' });
}

function draw(t) {
  ctx.fillStyle = '#06080c'; ctx.fillRect(0, 0, W, H);
  for (const p of panels) drawPanel(p, t);
  const e = fade(t, T_END, T_END + .4);
  text(ctx, D.hook, W / 2, TITLE_Y + 30, { size: 60, align: 'center', alpha: 1 - e, maxW: 690 });
  if (e > 0) { const [l1, l2] = D.endLines; text(ctx, l1, W / 2, TITLE_Y + 16, { size: 38, align: 'center', alpha: e, maxW: 690 }); text(ctx, l2, W / 2, TITLE_Y + 58, { size: 38, align: 'center', alpha: e, maxW: 690 }); }
  const c = fade(t, T_CTA, T_CTA + .4), gy = PANEL0 + PANEL_H + GAP / 2;
  text(ctx, D.unitLine || '', W / 2, gy + 6, { font: 'RCBold', size: 17, color: '#8f9bb0', align: 'center', alpha: 1 - c });
  if (c > 0) text(ctx, D.cta, W / 2, gy + 15, { size: 40, align: 'center', alpha: c, maxW: 680 });
  text(ctx, D.source, W / 2, 1236, { font: 'RCBold', size: 12, color: '#7d889c', align: 'center', maxW: 700 });
  text(ctx, 'rentcloser.com', W / 2, 1258, { font: 'RCBold', size: 15, color: '#c9d3e3', align: 'center' });
}
boot(DUR, draw);
