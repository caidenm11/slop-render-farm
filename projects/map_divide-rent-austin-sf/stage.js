// Shared stage for RentCloser map reels. Contract with slop-render-farm/render.mjs:
// window.DURATION (s), window.ready (true once drawn), window.renderAt(t) draws frame at time t.
export const W = 720, H = 1280;
export async function loadFonts() {
  for (const [fam, file] of [['RCBlack', 'RentCloserSans-Black.ttf'], ['RCBold', 'RentCloserSans-Bold.ttf']]) {
    const f = new FontFace(fam, await (await fetch(file)).arrayBuffer()); await f.load(); document.fonts.add(f);
  }
}
export function makeCanvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const easeOutCubic = x => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const fade = (t, a, b) => clamp((t - a) / (b - a));
// Equirectangular fit of a lon/lat bbox into a pixel rect, north up.
export function projector(bb, rect, pad = 14) {
  const lat0 = (bb[1] + bb[3]) / 2, k = Math.cos(lat0 * Math.PI / 180);
  const gw = (bb[2] - bb[0]) * k, gh = bb[3] - bb[1];
  const s = Math.min((rect.w - 2 * pad) / gw, (rect.h - 2 * pad) / gh);
  const ox = rect.x + (rect.w - gw * s) / 2, oy = rect.y + (rect.h - gh * s) / 2;
  return { x: lon => ox + (lon - bb[0]) * k * s, y: lat => oy + (bb[3] - lat) * s, s: s * k, box: { x: ox, y: oy, w: gw * s, h: gh * s } };
}
export function text(ctx, s, x, y, { font = 'RCBlack', size = 40, color = '#fff', align = 'left', base = 'alphabetic', alpha = 1, maxW = 0, spacing = 0, shadow = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; let sz = size;
  ctx.font = `${sz}px ${font}`; if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  if (maxW) while (ctx.measureText(s).width > maxW && sz > 8) { sz -= 1; ctx.font = `${sz}px ${font}`; }
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = shadow; }
  ctx.fillText(s, x, y); ctx.restore(); return sz;
}
export const fmtInt = n => Math.round(n).toLocaleString('en-US');
export function boot(DURATION, draw) {
  window.DURATION = DURATION; window.renderAt = t => draw(t);
  const render = new URLSearchParams(location.search).has('render');
  const t0 = parseFloat(new URLSearchParams(location.search).get('t') || 'NaN');
  draw(isNaN(t0) ? 0 : t0); window.ready = true;
  if (!render && isNaN(t0)) { const st = performance.now(); const loop = () => { draw(((performance.now() - st) / 1000) % DURATION); requestAnimationFrame(loop); }; loop(); }
}
