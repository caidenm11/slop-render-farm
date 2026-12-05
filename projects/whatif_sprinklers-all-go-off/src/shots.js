import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, sideDoors, flame, smoke, walkPose } from './fire.js';
import { blink, idle, indoor, plight, fl, door, liveSign, label, tick, cross, sprinkHead, waterSpray, ceilGrid, helmetHead } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function hall(makeStage, { z0 = -6, z1 = 3, sky = 0x2a2630, hemi = 0.95 } = {}) {
  const scene = indoor(makeStage, { sky, hemi });
  const r = room({ x0: -1.6, x1: 1.6, z0, z1, h: 2.6, floorC: 0x7a86a6 }); scene.add(r); sideDoors(r, -1, [-2, -4.5], 1.6); sideDoors(r, 1, [-3, -5], 1.6);
  return scene;
}

// 1. hook: ECU, fire glow flickering behind him
function s1({ makeStage }) {
  const scene = hall(makeStage, { z0: -8 });
  const fire = flame(1.6); fire.position.set(0.1, 0, -5.5); scene.add(fire);
  const gs = glowSprite(0xff7a30, 4.5); gs.position.set(0.1, 1.1, -5.1); scene.add(gs);
  const sm = smoke(26, [-1.4, 1.4, 1.5, 2.5, -7, -2.5], 4, { op: 0.45, r: [0.3, 0.6] }); scene.add(sm);
  const fL = plight(scene, 0xff6a20, 14, 14, [0.1, 1.2, -4.6]); plight(scene, 0xffe6c4, 3, 8, [0, 2.2, 1]);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.2); scene.add(pip);
  const c = cam(30);
  return { scene, camera: c, update(t) {
    fire.update(t); sm.update(t); fL.intensity = 14 * fl(t, 1.2);
    pip.pose({ torso: [0.04, 0, 0], head: [0.03, Math.sin(t * 5) * 0.05, 0], lSh: [-0.4, 0, 1.0], rSh: [-0.4, 0, -1.0], lEl: [-0.8, 0, 0], rEl: [-0.8, 0, 0] });
    pip.face({ eye: 1.5, mouth: 0.5 + Math.sin(t * 20) * 0.1, brow: 1, smile: -0.6, blink: 0, look: [Math.sin(t * 4) * 0.5, 0.3] });
    const sh = shake(t, 3, 2);
    place(c, [sh[0] * 3, 1.22 + sh[1] * 3, lerp(1.9, 1.5, easeOut(range(t, 0, 2.4)))], [0, 1.2, 0.2]);
    return { exposure: 1.1, bloom: 0.5 };
  } };
}
// 2. "would every sprinkler go off?": look up at a grid of heads
function s2({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.1 }); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0]);
  const hs = ceilGrid(scene, 4, 5, 0.7, 0.9, 2.6, 0, -0.8);
  const q = label('EVERY ONE?', 1.6, 0.42, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); q.position.set(0, 1.55, -0.6); scene.add(q);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    hs.forEach((h, i) => h.head.heat(0.15 + 0.1 * Math.sin(t * 4 + i)));
    q.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.2)));
    const k = easeInOut(range(t, 0, 2.1));
    place(c, [0, lerp(1.2, 1.5, k), lerp(2.4, 1.6, k)], [0, lerp(2.3, 2.4, k), -1.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3a. Pip pictures the ceiling raining
function s3a({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.1 }); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0]);
  const pip = makePip(PIP); pip.position.set(0, 0, -0.5); scene.add(pip);
  const bub = at(rbox(1.5, 1.2, 0.06, mat(0xbfdcff, 0.5), 0.2), 0.7, 2.1, -0.4); scene.add(bub);
  const mini = ceilGrid(bub, 3, 1, 0.4, 0.3, 0.45, 0, 0.1); mini.forEach(m => { m.head.scale.setScalar(0.9); m.spray.scale.setScalar(0.35); });
  const c = cam(54);
  return { scene, camera: c, update(t) {
    mini.forEach(m => { m.head.pop(true); m.spray.update(t, 1); });
    bub.position.y = 1.95 + 0.05 * Math.sin(t * 2); bub.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.5)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [-0.15, 0.1, 0], lSh: [-0.1, 0, 0.12], rSh: [-1.2, 0, -0.1], rEl: [-1.7, 0, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0.3, smile: 0.3, blink: blink(t), look: [0.6, 1] });
    place(c, [0.3, 1.4, 3.2], [0.3, 1.4, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3b. "like in the movies": every head sprays, everything drenched
function s3b({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.05 }); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0]);
  const hs = ceilGrid(scene, 4, 5, 0.7, 0.9, 2.6, 0, -0.8);
  const lab = label('THE MOVIES', 1.8, 0.4, { fs: 70, bg: '#1d1a24', fg: '#ffd23f' }); lab.position.set(0, 0.35, 0.2); scene.add(lab);
  const pip = makePip(PIP); pip.position.set(0, 0, -0.9); scene.add(pip);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    hs.forEach(h => { h.head.pop(true); h.spray.update(t + h.c * 0.2, 1); });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8)));
    pip.pose({ torso: [0.0, 0, 0], head: [0.1, 0, 0], lSh: [-0.2, 0, 0.9], rSh: [-0.2, 0, -0.9], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0] });
    pip.face({ eye: 1.3, mouth: 0.5, brow: 0.9, smile: -0.5, blink: 0, look: [0, 1] });
    place(c, [0, 1.4, 2.3], [0, 1.3, -0.9]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4a. macro: one head, glass bulb
function s4a({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.1 }); plight(scene, 0xffe6c4, 4, 6, [0, 2.2, 0.6]);
  const h = sprinkHead(); h.position.set(0, 2.6, -0.6); h.scale.setScalar(1); scene.add(h);
  const lab = label('OWN GLASS BULB', 1.5, 0.34, { fs: 56, bg: '#fff', fg: '#1d1a24' }); lab.position.set(0.55, 2.15, -0.1); scene.add(lab);
  const c = cam(40);
  return { scene, camera: c, update(t) {
    h.heat(0.1);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.0)));
    place(c, [lerp(0.5, 0.15, easeInOut(range(t, 0, 2.3))), lerp(2.0, 2.3, easeInOut(range(t, 0, 2.3))), lerp(1.2, 0.8, easeInOut(range(t, 0, 2.3)))], [0, 2.35, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 4b. only when the heat reaches it: bulb glows and pops, neighbours stay dry
function s4b({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.0 }); plight(scene, 0xffe6c4, 4, 6, [0, 2.2, 0.6]);
  const hs = [-0.45, 0, 0.45].map((x, i) => { const h = sprinkHead(); h.position.set(x, 2.6, -0.6); scene.add(h); const sp = waterSpray(); sp.position.set(x, 2.22, -0.6); scene.add(sp); return { h, sp }; });
  const fire = flame(0.5); fire.position.set(0, 1.5, -0.6); scene.add(fire); const fL = plight(scene, 0xff6a20, 4, 5, [0, 1.8, -0.2]);
  const c = cam(44);
  return { scene, camera: c, update(t) {
    fire.update(t); fL.intensity = 4 * fl(t);
    const k = range(t, 0.2, 1.8); const pop = t > 1.9;
    hs.forEach(({ h, sp }, i) => { if (i === 1) { h.heat(k); h.pop(pop); sp.update(Math.max(0, t - 1.9), pop ? 1 : 0); } else { h.heat(0.1); h.pop(false); sp.update(0, 0); } });
    place(c, [0, 1.95, 1.9], [0, 2.1, -0.6]);
    return { exposure: 1.1, bloom: 0.6 };
  } };
}
// 5. fire on the floor under one corner: only the closest heads open
function s5({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.0 }); plight(scene, 0xffe6c4, 4, 9, [0, 2.2, 0]);
  const hs = ceilGrid(scene, 4, 5, 0.7, 0.9, 2.6, 0, -0.8);
  const fx = 0.35, fz = -1.7; const fire = flame(1.1); fire.position.set(fx, 0, fz); scene.add(fire); const gs = glowSprite(0xff7a30, 3); gs.position.set(fx, 0.8, fz + 0.3); scene.add(gs);
  const fL = plight(scene, 0xff6a20, 10, 9, [fx, 1.2, fz + 0.5]);
  const d = hs.map(h => Math.hypot(h.x - fx, h.z - fz)); const order = d.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const sm = smoke(12, [fx - 0.5, fx + 0.5, 1.6, 2.4, fz - 0.4, fz + 0.4], 6, { op: 0.35, r: [0.15, 0.3] }); scene.add(sm);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    fire.update(t); sm.update(t); fL.intensity = 10 * fl(t);
    hs.forEach((h, i) => { const rank = order.findIndex(o => o[1] === i); const tp = rank === 0 ? 0.9 : rank === 1 ? 1.5 : 1e9; const on = t > tp; h.head.heat(on ? 1 : rank < 2 ? range(t, 0.2, tp) : 0.1); h.head.pop(on); h.spray.update(Math.max(0, t - tp), on ? 1 : 0); });
    fire.scale.setScalar(1.1 * (1 - 0.5 * smooth(range(t, 1.2, 3.2))));
    const k = easeInOut(range(t, 0, 3.4));
    place(c, [lerp(-0.7, 0.4, k), 1.2, lerp(2.7, 1.7, k)], [0.2, 1.7, -1.5]);
    return { exposure: 1.1, bloom: 0.5 };
  } };
}
// pictogram: 20 fires, 17 controlled by 1 sprinkler
function pictogram(makeStage, { label1, label2, tickAt = 0.8 }) {
  const scene = makeStage({ shadowSize: 3 });
  scene.add(at(rbox(3.4, 4.0, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.9, -0.6));
  const items = []; for (let i = 0; i < 20; i++) { const r = Math.floor(i / 4), cc = i % 4; const f = flame(0.42); f.position.set((cc - 1.5) * 0.62, 3.0 - r * 0.62 - 0.35 - 0.0, 0); scene.add(f); const ck = tick(0x2fcf6a, 0.7); ck.position.set(f.position.x, f.position.y + 0.18, 0.05); ck.visible = false; scene.add(ck); items.push({ f, ck, i }); }
  const t1 = label(label1, 2.4, 0.5, { fs: 70, bg: '#1d3d6b', fg: '#fff' }); t1.position.set(0, 4.05, 0.05); scene.add(t1);
  const big = label(label2, 1.7, 0.7, { fs: 100, bg: '#2fcf6a', fg: '#fff' }); big.position.set(0, 4.7, 0.3); scene.add(big);
  return { scene, items, t1, big };
}
function s6a({ makeStage }) {
  const P = pictogram(makeStage, { label1: 'U.S. FIRE DATA', label2: '85%' });
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.items.forEach(({ f }) => f.update(t));
    P.t1.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); P.big.scale.setScalar(0.001 + easeOut(range(t, 1.4, 1.8)));
    place(c, [0, 2.4, lerp(7.8, 7.0, easeInOut(range(t, 0, 2.5)))], [0, 2.4, 0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
function s6b({ makeStage }) {
  const P = pictogram(makeStage, { label1: 'FIRES', label2: '1 SPRINKLER' });
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.items.forEach(({ f, ck, i }) => { const done = i < 17 && t > 0.3 + i * 0.1; f.visible = !done; ck.visible = done; ck.scale.setScalar(0.7 * easeOut(range(t, 0.3 + i * 0.1, 0.5 + i * 0.1))); f.update(t); });
    P.t1.scale.setScalar(1); P.t1.set('FIRES CONTROLLED'); P.big.scale.setScalar(1.15); P.big.set('1 SPRINKLER', { fs: 60 });
    place(c, [0, 2.4, 7.0], [0, 2.4, 0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 7. not a flood: one small spray, Pip is dry
function s7({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.1 }); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0]);
  const hs = ceilGrid(scene, 4, 3, 0.8, 0.9, 2.6, 0, -1.2);
  const fire = flame(0.7); fire.position.set(0.4, 0, -1.9); scene.add(fire);
  const pip = makePip(PIP); pip.position.set(-0.7, 0, -0.2); scene.add(pip);
  const c = cam(54);
  return { scene, camera: c, update(t) {
    fire.update(t); fire.scale.setScalar(0.7 * (1 - 0.6 * smooth(range(t, 0.2, 1.6))));
    hs.forEach(h => { const on = h.c === 2 && h.r === 1; h.head.pop(on); h.head.heat(on ? 1 : 0.05); h.spray.update(t, on ? 1 : 0); });
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-0.1, 0, -0.9], lSh: [-0.1, 0, 0.12], rEl: [-0.6, 0, 0], head: [0, -0.2, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.7, blink: blink(t, 0.5), look: [0.4, 0.5] });
    place(c, [lerp(-0.6, 0.2, easeInOut(range(t, 0, 1.6))), 1.3, 3.0], [0, 1.2, -1.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. tiny firefighter right over the flames
function s8({ makeStage }) {
  const scene = hall(makeStage, { hemi: 1.1 }); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0.5]);
  const hh = helmetHead(); hh.scale.setScalar(3.2); hh.position.set(0, 2.62, -1.2); scene.add(hh);
  const sp = waterSpray(60, 0.8, 0.04); sp.position.set(0, 1.55, -1.2); scene.add(sp);
  const crate = at(rbox(0.8, 0.45, 0.8, mat(0x8a6a4a, 0.8), 0.05), 0, 0.22, -1.2); scene.add(crate);
  const fire = flame(1.0); fire.position.set(0, 0.45, -1.2); scene.add(fire); const fL = plight(scene, 0xff6a20, 6, 6, [0, 1.0, -0.6]);
  const c = cam(52);
  return { scene, camera: c, update(t) {
    fire.update(t); fL.intensity = 6 * fl(t); fire.scale.setScalar(1.0 * (1 - 0.7 * smooth(range(t, 0.8, 2.6))));
    hh.head.pop(true); sp.update(t, 1);
    hh.eyes.forEach((e, i) => { e.scale.y = 1 - 0.9 * blink(t, 0.4); });
    hh.rotation.z = Math.sin(t * 3) * 0.04;
    place(c, [lerp(0.5, -0.2, easeInOut(range(t, 0, 3.3))), 1.5, 3.9], [0, 1.5, -1.2]);
    return { exposure: 1.1, bloom: 0.5 };
  } };
}
// 9a. leave the building
function s9a({ makeStage }) {
  const scene = hall(makeStage, { z0: -4, hemi: 1.1 }); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0]);
  const hs = ceilGrid(scene, 2, 4, 1.0, 1.1, 2.6, 0, -0.6); hs.forEach((h, i) => { const on = h.r === 0 && h.c === 1; h.head.pop(on); h.spray.update(0, on ? 1 : 0); });
  const ex = label('EXIT', 0.9, 0.34, { fs: 80, bg: '#1faa59', fg: '#fff' }); ex.position.set(0, 2.2, -3.95); scene.add(ex);
  const pip = makePip(PIP); scene.add(pip);
  const c = cam(54);
  return { scene, camera: c, update(t) {
    hs.forEach(h => { const on = h.r === 0 && h.c === 1; h.spray.update(t, on ? 1 : 0); });
    const z = lerp(2.0, -2.8, easeInOut(range(t, 0, 2.0))); pip.position.set(0, 0, z); pip.rotation.y = Math.PI;
    const w = walkPose(t * 11, 0.8, 0.9); pip.pose({ ...w, torso: [0.2, 0, 0] });
    pip.face({ eye: 1.2, mouth: 0.3, brow: 0.7, smile: -0.2 });
    place(c, [0.9, 1.5, z + 2.8], [0, 1.1, z - 0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 9b. outside: call 911
function s9b({ makeStage }) {
  const scene = makeStage({ shadowSize: 4 });
  scene.add(at(rbox(14, 0.4, 14, mat(0x8fd694, 0.9), 0.1), 0, -0.2, 0));
  const walk = at(rbox(14, 0.04, 2.5, mat(0xcfd6de, 0.9), 0.02), 0, 0.01, 1.2); scene.add(walk);
  const bld = new THREE.Group(); bld.add(at(rbox(4.2, 5.0, 2.2, mat(0xe8d8c3, 0.9), 0.08), 0, 2.5, 0));
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) bld.add(at(rbox(0.6, 0.6, 0.06, new THREE.MeshStandardMaterial({ color: 0x9cc3e8, roughness: 0.3 }), 0.04), (k - 1.5) * 0.95, 0.9 + f * 0.75, 1.12));
  bld.position.set(0, 0, -2.5); scene.add(bld);
  const sm = smoke(8, [0.2, 1.2, 4.6, 5.8, -1.5, -1.3], 3, { op: 0.4, r: [0.3, 0.5] }); scene.add(sm);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.7); scene.add(pip);
  const phone = rbox(0.06, 0.2, 0.03, mat(0x1d1a24, 0.4), 0.015); scene.add(phone);
  const lab = label('911', 0.9, 0.42, { fs: 100, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0.55, 1.95, 0.7); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    sm.update(t, 1.2);
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-2.6, 0, -0.5], rEl: [-1.9, 0, 0], lSh: [0, 0, 0.12], head: [0, 0.1, -0.1] });
    pip.face({ eye: 1.05, mouth: 0.25 + Math.sin(t * 12) * 0.1, brow: 0.2, smile: 0.3, blink: blink(t, 0.3), look: [0, 0] });
    phone.position.set(-0.3, 1.22, 0.78); phone.rotation.set(0, 0.2, 0.15);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.55)) * (1 + 0.04 * Math.sin(t * 8)));
    place(c, [lerp(1.8, 0.5, easeInOut(range(t, 0, 3.2))), 1.5, lerp(5.0, 3.9, easeInOut(range(t, 0, 3.2)))], [0.2, 1.7, 0.0]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const CAPTIONS = [
  [0.00, 'Fire in your'],
  [0.72, 'apartment building'],
  [1.60, 'right now'],
  [2.64, 'Would every sprinkler'],
  [3.68, 'go off?'],
  [4.72, 'Most people picture'],
  [5.60, 'the whole ceiling'],
  [6.64, 'raining'],
  [7.36, 'like in the movies'],
  [8.72, 'But each sprinkler'],
  [9.64, 'head opens on its'],
  [10.52, 'own'],
  [11.04, 'only when the heat'],
  [11.84, 'around it gets'],
  [12.64, 'hot enough'],
  [13.68, 'Usually'],
  [14.40, 'only the ones'],
  [15.04, 'closest to the fire'],
  [16.00, 'go off'],
  [17.12, 'In U.S'],
  [17.60, 'fire data'],
  [18.64, 'eighty-five percent'],
  [19.68, 'of fires were'],
  [20.48, 'controlled by a single'],
  [21.52, 'sprinkler'],
  [22.72, 'So it\'s not'],
  [23.44, 'a flood'],
  [24.36, 'It\'s a tiny'],
  [25.20, 'firefighter'],
  [26.16, 'right over the flames'],
  [27.68, 'If one goes'],
  [28.24, 'off'],
  [28.88, 'leave the building'],
  [29.76, 'and call nine'],
  [30.60, 'one one', 31.50],
];
export const DURATION = 31.70;
export const FADES = [[8.4, 8.6, 8.66, 8.86]];
export const SHOTS = [
  { start: 0, end: 2.64, build: s1 },
  { start: 2.64, end: 4.72, build: s2 },
  { start: 4.72, end: 6.7, build: s3a },
  { start: 6.7, end: 8.72, build: s3b },
  { start: 8.72, end: 11.0, build: s4a },
  { start: 11.0, end: 13.68, build: s4b },
  { start: 13.68, end: 17.1, build: s5 },
  { start: 17.1, end: 19.7, build: s6a },
  { start: 19.7, end: 22.7, build: s6b },
  { start: 22.7, end: 24.36, build: s7 },
  { start: 24.36, end: 27.68, build: s8 },
  { start: 27.68, end: 29.7, build: s9a },
  { start: 29.7, end: 31.7, build: s9b },
];
