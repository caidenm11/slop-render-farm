import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { smoke } from './fire.js';
import { blink, idle, label, liveSign, tick, cross, thermo, sun, tree, phoneCell, plant } from './x.js';

const PIP = { shirt: 0xe8553d, pants: 0x3a3f52 };
const cs = (c, pos, look, t, amp = 0, seed = 1) => { const sh = shake(t, amp, seed); const k = 1.2; place(c, [look[0] + (pos[0] - look[0]) * k + sh[0] * 3, look[1] + (pos[1] - look[1]) * k + sh[1] * 3, look[2] + (pos[2] - look[2]) * k], look); };
function stageBg(makeStage, col = 0xe9f1ff) { const scene = makeStage({ shadowSize: 6 }); scene.add(at(rbox(4.6, 5.4, 0.1, mat(col, 0.9), 0.05), 0, 2.4, -0.8)); return scene; }
function outdoors(makeStage) { const scene = makeStage({ shadowSize: 7 }); scene.add(at(rbox(16, 0.4, 14, mat(0xcfe3a0, 0.95), 0.1), 0, -0.2, 0)); return scene; }
function haze(scene, n = 30, seed = 3) { const g = new THREE.Group(); const it = []; let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); const m = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x5aa8e8, emissiveIntensity: 0.5, roughness: 0.2, transparent: true, opacity: 0.85 }); for (let i = 0; i < n; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.04, 8, 6), m); d.scale.y = 1.3; g.add(d); it.push([d, r() * 3 - 1.5, r() * 3.2, r() * 1.6 - 0.2, r()]); } scene.add(g); g.update = (t, on = 1) => it.forEach(([d, x, y, z, ph]) => { d.position.set(x + Math.sin(t * 0.8 + ph * 6) * 0.1, y + Math.sin(t * 0.6 + ph * 7) * 0.08, z); d.visible = on > 0; d.scale.setScalar(on); d.scale.y = 1.3 * on; }); return g; }
// 1. frame 1: two thermometers shoot up, 100 vs 96
function s1({ makeStage }) {
  const sc = stageBg(makeStage); const t1 = thermo(), t2 = thermo(); t1.scale.setScalar(1.9); t2.scale.setScalar(1.9); t1.position.set(-0.9, 0, 0); t2.position.set(0.9, 0, 0); sc.add(t1, t2);
  const r1 = liveSign(1.0, 0.45, { fs: 100 }), r2 = liveSign(1.0, 0.45, { fs: 100 }); r1.position.set(-0.9, 4.2, 0.2); r2.position.set(0.9, 4.2, 0.2); sc.add(r1, r2); const lab = label('WHICH IS WORSE?', 2.2, 0.42, { fs: 58, bg: '#1d1a24', fg: '#ffd23f' }); lab.position.set(0, 4.95, 0.2); sc.add(lab); const c = cam(54);
  return { scene: sc, camera: c, update(t) {
    const k = easeOut(range(t, 0, 0.9)); t1.set(0.95 * k); t2.set(0.82 * k); r1.set(Math.round(60 + 40 * k) + '°F', { fg: '#ff6a4a' }); r2.set(Math.round(60 + 36 * k) + '°F', { fg: '#ff9a6a' }); lab.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.3)));
    cs(c, [0, 2.6, 8.4], [0, 2.4, 0], t, 0); return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. higher = worse? crossed out
function s2({ makeStage }) {
  const sc = stageBg(makeStage); const lab = label('HIGHER = WORSE?', 2.2, 0.5, { fs: 66, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 2.6, 0.2); sc.add(lab); const x = cross(0xff3b3b, 2.6); x.position.set(0, 2.6, 0.5); sc.add(x); const c = cam(54);
  return { scene: sc, camera: c, update(t) { lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); x.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.05)) * 2.6); cs(c, [0, 2.6, lerp(8.4, 7.4, easeInOut(range(t, 0, 2.0)))], [0, 2.6, 0], t, t > 0.7 && t < 1.0 ? 2 : 0); return { exposure: 1.1, bloom: 0.2 }; } };
}
// 3. 96 degrees with 65% humidity
function s3({ makeStage }) {
  const sc = stageBg(makeStage); const t1 = thermo(); t1.scale.setScalar(1.9); t1.position.set(-0.9, 0, 0); sc.add(t1); t1.set(0.8); const hz = haze(sc, 36); hz.position.x = 0.8;
  const r1 = label('96°F', 1.0, 0.45, { fs: 100, bg: '#fff0c8', fg: '#b3261e' }); r1.position.set(-0.9, 4.2, 0.2); sc.add(r1); const r2 = label('65% HUMID', 1.7, 0.42, { fs: 60, bg: '#d6ecff', fg: '#1d4e8f' }); r2.position.set(0.9, 4.3, 0.3); sc.add(r2); const c = cam(54);
  return { scene: sc, camera: c, update(t) { hz.update(t, easeOut(range(t, 0.5, 1.0))); r1.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); r2.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.2))); cs(c, [0, 2.6, 8.4], [0, 2.4, 0], t, 0); return { exposure: 1.1, bloom: 0.25 }; } };
}
// 4. feels like 121: the reading shoots past
function s4({ makeStage }) {
  const sc = stageBg(makeStage, 0xffeadf); const t1 = thermo(); t1.scale.setScalar(2.0); t1.position.set(0, 0, 0); sc.add(t1); const rd = liveSign(1.4, 0.55, { fs: 100 }); rd.position.set(0, 4.7, 0.3); sc.add(rd); const fl2 = label('FEELS LIKE', 1.7, 0.4, { fs: 66, bg: '#d93a2b', fg: '#fff' }); fl2.position.set(0, 5.3, 0.3); sc.add(fl2); const c = cam(54);
  return { scene: sc, camera: c, update(t) {
    const k = easeInOut(range(t, 0.3, 1.8)); t1.set(0.8 + 0.2 * k); rd.set(Math.round(96 + 25 * k) + '°F', { fg: k > 0.5 ? '#ff4a3a' : '#ff9a6a' }); fl2.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    cs(c, [0, 2.8, 8.8], [0, 2.8, 0], t, 2 * smooth(range(t, 1.2, 1.9)), 4); return { exposure: 1.15, bloom: 0.45 };
  } };
}
// 5. says the NWS: a plain card with the numbers
function s5({ makeStage }) {
  const sc = stageBg(makeStage); const card = label('NATIONAL WEATHER SERVICE', 2.8, 0.5, { fs: 52, bg: '#1d3d6b', fg: '#fff' }); card.position.set(0, 4.0, 0.2); sc.add(card);
  const rows = [['96°F', '#fff0c8', '#b3261e'], ['65% HUMIDITY', '#d6ecff', '#1d4e8f'], ['FEELS LIKE 121°F', '#ffe0d6', '#b3261e']].map(([txt, bg, fg], i) => { const l = label(txt, 2.4, 0.46, { fs: 60, bg, fg }); l.position.set(0, 3.0 - i * 0.75, 0.2); sc.add(l); return l; }); const c = cam(54);
  return { scene: sc, camera: c, update(t) { card.scale.setScalar(0.001 + easeOut(range(t, 0.05, 0.3))); rows.forEach((l, i) => l.scale.setScalar(0.001 + easeOut(range(t, 0.4 + i * 0.4, 0.65 + i * 0.4)))); cs(c, [0, 2.9, 7.8], [0, 2.9, 0], t, 0); return { exposure: 1.1, bloom: 0.2 }; } };
}
// 6. that's the heat index
function s6({ makeStage }) {
  const sc = stageBg(makeStage, 0xffeadf); const t1 = thermo(); t1.scale.setScalar(2.0); sc.add(t1); t1.set(1.0); const lab = label('HEAT INDEX', 2.2, 0.55, { fs: 72, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0, 4.7, 0.3); sc.add(lab); const c = cam(54);
  return { scene: sc, camera: c, update(t) { lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)) * (1 + 0.03 * Math.sin(t * 6))); cs(c, [0, 2.8, lerp(8.8, 7.8, easeInOut(range(t, 0, 1.7)))], [0, 2.8, 0], t, 0); return { exposure: 1.15, bloom: 0.35 }; } };
}
// 7a. humid air: the sweat stays on
function s7a({ makeStage }) {
  const sc = stageBg(makeStage, 0xdff0ff); const pip = makePip(PIP); pip.position.set(0, 0, 0.6); sc.add(pip); const hz = haze(sc, 44, 5); hz.position.z = 0.3;
  const sw = [...Array(7)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: 0x7fc4ff, emissive: 0x3a8ae0, emissiveIntensity: 0.5 })); d.scale.y = 1.4; sc.add(d); return d; });
  const lab = label('SWEAT STAYS PUT', 1.5, 0.34, { fs: 56, bg: '#d6ecff', fg: '#1d4e8f' }); lab.position.set(0, 3.0, 1.0); sc.add(lab); const c = cam(54);
  return { scene: sc, camera: c, update(t) {
    hz.update(t, 1); sw.forEach((d, i) => { const k = ((t * 0.5 + i / 7) % 1); d.position.set(((i % 3) - 1) * 0.16 + (i > 3 ? 0.05 : 0), 1.45 - k * 0.3, 0.88); });
    pip.pose({ torso: [0.03 + idle(t), 0, 0], lSh: [-0.2, 0, 0.9], rSh: [-0.2, 0, -0.9], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0] }); pip.face({ eye: 1.0, mouth: 0.2, brow: 0.6, smile: -0.4, blink: blink(t, 0.4), look: [0, 0.3] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8))); cs(c, [0, 1.8, 4.6], [0, 1.3, 0.6], t, 0); return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7b. the body's heat can't escape
function s7b({ makeStage }) {
  const sc = stageBg(makeStage, 0xdff0ff); const pip = makePip(PIP); pip.position.set(0, 0, 0.6); sc.add(pip); const th = thermo(); th.position.set(1.7, 0, 0.6); th.scale.setScalar(1.0); sc.add(th);
  const waves = [0, 1, 2, 3].map(i => { const m = new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, toneMapped: false }); const w = rbox(0.1, 0.5, 0.04, m, 0.03); w.castShadow = false; sc.add(w); return [w, m, i]; });
  const lab = label('HEAT STAYS IN', 1.3, 0.32, { fs: 56, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0.3, 3.0, 1.0); sc.add(lab); const c = cam(54);
  return { scene: sc, camera: c, update(t) {
    th.set(0.4 + 0.5 * smooth(range(t, 0.2, 2.8))); waves.forEach(([w, m, i]) => { const k = ((t * 0.9 + i / 4) % 1); const out = k < 0.5 ? k * 2 : 1 - (k - 0.5) * 2; w.position.set(-0.7 + i * 0.47, 1.2 + out * 0.5, 0.5); m.opacity = 0.9 * (k < 0.5 ? 1 : 0.7); w.rotation.z = Math.sin(t * 4 + i) * 0.2; });
    pip.pose({ torso: [0.03 + idle(t), 0, 0], lSh: [-0.2, 0, 0.9], rSh: [-0.2, 0, -0.9], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0] }); pip.face({ eye: 1.0, mouth: 0.1, brow: 0.7, smile: -0.5, blink: blink(t, 0.4) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [0.4, 1.8, 5.0], [0.4, 1.3, 0.6], t, 0); return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. check the heat index, not just the thermometer: a phone screen
function s8({ makeStage }) {
  const sc = stageBg(makeStage); const ph = new THREE.Group(); ph.add(rbox(1.6, 3.0, 0.12, mat(0x1d1a24, 0.4), 0.1)); ph.add(at(rbox(1.4, 2.7, 0.02, new THREE.MeshBasicMaterial({ color: 0x1d3d6b, toneMapped: false }), 0.03), 0, 0, 0.07)); ph.position.set(0, 2.4, 0); sc.add(ph);
  const big = label('FEELS LIKE 121°', 1.3, 0.5, { fs: 60, bg: '#d93a2b', fg: '#fff' }); big.position.set(0, 2.9, 0.15); sc.add(big); const sm = label('96°F', 0.9, 0.34, { fs: 80, bg: '#4a6a9a', fg: '#fff' }); sm.position.set(0, 1.7, 0.15); sc.add(sm); const c = cam(54);
  return { scene: sc, camera: c, update(t) { big.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7))); sm.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); ph.rotation.y = Math.sin(t * 1.2) * 0.12; big.position.x = sm.position.x = 0; cs(c, [0, 2.4, 6.6], [0, 2.4, 0], t, 0); return { exposure: 1.1, bloom: 0.2 }; } };
}
// 9. water and shade
function s9({ makeStage }) {
  const sc = outdoors(makeStage); const tr = tree(3.0, 0x2fb85a); tr.position.set(-0.8, 0, -0.4); tr.scale.setScalar(1.5); sc.add(tr); const sh = at(new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: 0x4a6a4a, transparent: true, opacity: 0.35 })), -0.4, 0.02, 0.6); sh.rotation.x = -Math.PI / 2; sc.add(sh);
  const sn = sun(0.6); sn.position.set(2.4, 5.2, -2); sc.add(sn); const pip = makePip(PIP); pip.position.set(-0.4, 0, 0.8); sc.add(pip); const bt = rbox(0.12, 0.3, 0.12, mat(0x4aa8ff, 0.4), 0.04); sc.add(bt);
  const lab = label('WATER + SHADE', 1.7, 0.4, { fs: 58, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0.0, 3.4, 1.0); sc.add(lab); const c = cam(54);
  return { scene: sc, camera: c, update(t) { sn.update(t); const dr = smooth(range(t, 0.3, 0.9)); pip.pose({ torso: [-0.1 * dr, 0, 0], head: [-0.3 * dr, 0, 0], rSh: [-2.1 * dr, 0, -0.3], rEl: [-1.8 * dr, 0, 0], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.5 + 0.3 * dr, blink: blink(t, 0.4), look: [0, 0.8] }); bt.position.set(-0.55, 1.32 + 0.08 * dr, 1.0); bt.rotation.z = 0.6 * dr; lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [lerp(0.8, 0.0, easeInOut(range(t, 0, 2.6))), 1.9, 6.2], [-0.4, 1.5, 0.6], t, 0); return { exposure: 1.2, bloom: 0.3 }; } };
}
// 10. air conditioning or a cooling center (loops back to the thermometers)
function s10({ makeStage }) {
  const sc = outdoors(makeStage); const bld = new THREE.Group(); bld.add(at(rbox(4.0, 2.8, 2.2, mat(0xcfe8f5, 0.8), 0.08), 0, 1.4, 0), at(rbox(1.0, 1.7, 0.12, mat(0x4aa8ff, 0.5), 0.05), 0, 0.85, 1.12));
  for (const s of [-1, 1]) bld.add(at(rbox(0.9, 0.8, 0.08, new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x7fc4ff, emissiveIntensity: 0.4 }), 0.04), s * 1.3, 1.5, 1.12)); bld.position.set(0, 0, -1.6); sc.add(bld);
  const sign = label('COOLING CENTER', 2.6, 0.5, { fs: 60, bg: '#1d6fd6', fg: '#fff' }); sign.position.set(0, 3.3, -0.4); sc.add(sign); const fk = new THREE.Group(); const fm = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, toneMapped: false }); for (let i = 0; i < 3; i++) { const b = rbox(0.1, 0.6, 0.05, fm, 0.03); b.rotation.z = i * 1.0472; fk.add(b); } fk.position.set(0, 4.2, -0.4); sc.add(fk);
  const pip = makePip(PIP); sc.add(pip); const c = cam(54);
  return { scene: sc, camera: c, update(t) { fk.rotation.z = t * 0.8; const z = lerp(2.6, -0.3, easeInOut(range(t, 0, 1.8))); pip.position.set(0, 0, z); pip.rotation.y = Math.PI; const w = Math.sin(t * 9); pip.pose({ lHip: [-w * 0.6, 0, 0], rHip: [w * 0.6, 0, 0], lKn: [Math.max(0, w) * 0.8, 0, 0], rKn: [Math.max(0, -w) * 0.8, 0, 0], lSh: [w * 0.5, 0, 0.1], rSh: [-w * 0.5, 0, -0.1] }); pip.face({ eye: 1.0, brow: 0, smile: 0.7 }); cs(c, [lerp(1.2, 0.2, easeInOut(range(t, 0, 2.7))), 1.9, 7.0], [0, 1.9, -0.6], t, 0); return { exposure: 1.2, bloom: 0.3 }; } };
}

export const CAPTIONS = [
  [0.00, 'Most people think'],
  [0.76, 'a higher temperature'],
  [1.84, 'always means worse'],
  [3.04, 'heat'],
  [3.84, 'They\'re wrong'],
  [4.96, 'A ninety-six degree'],
  [6.08, 'day with sixty-five'],
  [7.28, 'percent humidity feels'],
  [8.72, 'like a hundred'],
  [9.36, 'and twenty-one'],
  [10.48, 'says the National'],
  [11.12, 'Weather Service'],
  [12.32, 'That\'s the heat'],
  [13.04, 'index'],
  [14.00, 'When it\'s humid'],
  [15.12, 'sweat doesn\'t evaporate'],
  [16.32, 'as quickly'],
  [17.12, 'so your body'],
  [17.76, 'can\'t shed heat'],
  [18.56, 'as fast'],
  [19.60, 'So check the heat'],
  [20.48, 'index'],
  [21.28, 'not just the thermometer'],
  [23.00, 'Drink water'],
  [24.00, 'take breaks in the'],
  [24.80, 'shade'],
  [25.36, 'and find air'],
  [26.00, 'conditioning or a cooling'],
  [27.28, 'center', 28.06],
];
export const DURATION = 28.26;
export const FADES = [[3.7, 3.9, 3.96, 4.16]];
export const SHOTS = [
  { start: 0, end: 3.0, build: s1 },
  { start: 3.0, end: 5.0, build: s2 },
  { start: 5.0, end: 7.4, build: s3 },
  { start: 7.4, end: 10.4, build: s4 },
  { start: 10.4, end: 12.3, build: s5 },
  { start: 12.3, end: 14.0, build: s6 },
  { start: 14.0, end: 16.7, build: s7a },
  { start: 16.7, end: 19.6, build: s7b },
  { start: 19.6, end: 23.0, build: s8 },
  { start: 23.0, end: 25.6, build: s9 },
  { start: 25.6, end: 28.26, build: s10 },
];
