import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, smoke, walkPose } from './fire.js';
import { blink, idle, indoor, plight, fl, door, liveSign, label, tick, cross, sun, fan, curtain, windowFrame, tower, thermo } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const GRAN = { shirt: 0xd98c9c, pants: 0x6a5a7a, hair: 0xd8d8d8, skin: 0xf0c4a0 };
// hot living room: back wall window with sun glare. warm = 0..1 (1 = hot orange, 0 = calm cool)
function flat(makeStage, { warm = 1 } = {}) {
  const scene = indoor(makeStage, { sky: 0x6a5a48, hemi: 0.9 });
  scene.add(room({ x0: -2, x1: 2, z0: -3, z1: 2.8, h: 2.6, wallC: 0xf6ead0, floorC: 0xb09a80, trim: 0xe0a060 }));
  const win = windowFrame(1.6, 1.3, 0xffe9a0); win.position.set(0, 1.5, -2.97); scene.add(win);
  const sn = sun(0.28); sn.position.set(0.3, 1.8, -2.94); scene.add(sn);
  const gl = glowSprite(0xffc040, 4.0); gl.position.set(0.3, 1.8, -2.5); scene.add(gl);
  const L = plight(scene, 0xffa040, 8 * warm, 9, [0, 1.8, -1.6]);
  const sofa = new THREE.Group(); sofa.add(at(rbox(1.6, 0.4, 0.8, mat(0x8a6aa8, 0.9), 0.1), 0, 0.2, 0), at(rbox(1.6, 0.6, 0.2, mat(0x8a6aa8, 0.9), 0.08), 0, 0.6, -0.34)); sofa.position.set(-1.1, 0, -2.4); scene.add(sofa);
  return { scene, win, sun: sn, glare: gl, light: L, set(w) { L.intensity = 8 * w; gl.material.opacity = 0.2 + 0.7 * w; sn.visible = w > 0.2; } };
}
const sweat = (scene, n = 5) => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x7fc4ff, emissive: 0x3a8ae0, emissiveIntensity: 0.5, roughness: 0.2 }); const it = []; for (let i = 0; i < n; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), m); d.scale.y = 1.4; g.add(d); it.push(d); } g.update = (t) => it.forEach((d, i) => { const k = (t * 0.9 + i / n) % 1; d.position.set((i % 2 ? 1 : -1) * (0.22 + 0.03 * i), 0.2 - k * 0.5, 0); d.scale.setScalar(clamp(k * 6) * (1 - k * 0.6)); d.scale.y *= 1.4; }); return g; };

// 1. ECU hook: sweaty face, sun glare behind
function s1({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, -0.5); F.scene.add(pip);
  const sw = sweat(); sw.position.set(0, 1.35, 0.2); sw.scale.setScalar(1.3); F.scene.add(sw);
  const c = cam(30);
  return { scene: F.scene, camera: c, update(t) {
    F.set(1); F.sun.update(t); sw.update(t);
    pip.pose({ torso: [0.03, 0, 0], head: [0.02, Math.sin(t * 2) * 0.05, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    pip.face({ eye: 1.0, mouth: 0.15, brow: 0.3, smile: 0.2, blink: blink(t, 1.2), look: [0.2, 0.2] });
    place(c, [0, 1.22, lerp(1.6, 1.3, easeOut(range(t, 0, 2.0)))], [0, 1.2, -0.5]);
    return { exposure: 1.15, bloom: 0.5 };
  } };
}
// 2. top-floor flat from outside, a fan inside, "feels fine"
function s2({ makeStage }) {
  const scene = makeStage({ shadowSize: 6 });
  scene.add(at(rbox(14, 0.4, 14, mat(0xe6c88a, 0.9), 0.1), 0, -0.2, 0));
  const tw = tower({ floors: 9, cols: 4, w: 3.0 }); scene.add(tw);
  tw.wins.forEach(w => { if (w.userData.f === 8) w.userData.m.color.set(0xffd27a); });
  const sn = sun(0.7); sn.position.set(2.1, 6.0, 1.5); scene.add(sn);
  const lab = label('TOP FLOOR', 1.4, 0.36, { fs: 64, bg: '#fff0c8', fg: '#7a4a00' }); lab.position.set(0, 4.95, 1.0); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    sn.update(t); lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8)));
    place(c, [lerp(1.6, -0.2, easeInOut(range(t, 0, 1.9))), lerp(2.5, 3.6, easeInOut(range(t, 0, 1.9))), lerp(9.5, 7.2, easeInOut(range(t, 0, 1.9)))], [0, 3.8, 0]);
    return { exposure: 1.2, bloom: 0.5 };
  } };
}
// 3. "Is it?": raised brow, question mark
function s3({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, -0.6); F.scene.add(pip);
  const q = label('?', 0.55, 0.55, { fs: 160, bg: '#fff8c4', fg: '#b36b00' }); q.position.set(0.55, 1.85, -0.4); F.scene.add(q);
  const sw = sweat(3); sw.position.set(0, 1.25, -0.2); F.scene.add(sw);
  const c = cam(50);
  return { scene: F.scene, camera: c, update(t) {
    F.set(1); sw.update(t);
    q.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.45)) * (1 + 0.05 * Math.sin(t * 8)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0, 0, 0.12], lSh: [0, 0, 0.12], rSh: [-0.9, 0, -0.1], rEl: [-1.6, 0, 0] });
    pip.face({ eye: 1.1, mouth: 0, brow: 0.9, browY: 0.02, smile: -0.2, blink: 0, look: [0.4, 0.4] });
    place(c, [0.1, 1.35, lerp(2.2, 1.8, easeOut(range(t, 0, 1.1)))], [0.1, 1.3, -0.6]);
    return { exposure: 1.15, bloom: 0.4 };
  } };
}
// 4. most people think inside is the safe place
function s4({ makeStage }) {
  const F = flat(makeStage, { warm: 0.6 }); const pip = makePip(PIP); pip.position.set(0.9, 0, -0.8); pip.rotation.y = -0.3; F.scene.add(pip);
  const lab = label('SAFE?', 1.2, 0.5, { fs: 100, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0.3, 2.15, -1.0); F.scene.add(lab);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    F.set(0.8); F.sun.update(t);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.1)));
    pip.pose({ torso: [0.0 + idle(t), 0, 0], head: [0, 0.2, 0], lSh: [0, 0, 0.12], rSh: [-0.9, 0, -0.8], rEl: [-0.6, 0, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.8, blink: blink(t, 0.4), look: [-0.4, 0] });
    place(c, [lerp(-0.6, 0.2, easeInOut(range(t, 0, 2.8))), 1.4, 3.3], [0.2, 1.2, -1.0]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}
// 5a. 2021 B.C. heat dome: a giant sun over the tower, thermometer high
function s5a({ makeStage }) {
  const scene = makeStage({ shadowSize: 6 });
  scene.add(at(rbox(14, 0.4, 14, mat(0xe6c88a, 0.9), 0.1), 0, -0.2, 0));
  const tw = tower({ floors: 7, cols: 3, w: 2.2 }); tw.position.set(-1.1, 0, 0); scene.add(tw);
  const sn = sun(1.0); sn.position.set(1.2, 4.4, 0.5); scene.add(sn);
  const th = thermo(); th.position.set(1.6, 0, 1.0); th.scale.setScalar(1.7); scene.add(th);
  const lab = label('B.C. HEAT DOME 2021', 2.5, 0.45, { fs: 58, bg: '#1d1a24', fg: '#ffd23f' }); lab.position.set(0, 5.5, 0.5); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    sn.update(t); sn.scale.setScalar(1 + 0.04 * Math.sin(t * 3)); th.set(0.3 + 0.7 * easeOut(range(t, 0.2, 2.0)));
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [lerp(0.2, 0.0, easeInOut(range(t, 0, 2.7))), 3.0, lerp(10.0, 8.6, easeInOut(range(t, 0, 2.7)))], [0, 3.1, 0]);
    return { exposure: 1.2, bloom: 0.6 };
  } };
}
// dots grid: 100 dots on a board
function dotsBoard(makeStage, colA, colB) {
  const scene = makeStage({ shadowSize: 3 });
  scene.add(at(rbox(3.4, 4.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 2.0, -0.6));
  const ms = [mat(colA, 0.5), mat(colB, 0.5)];
  const dots = []; for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), cc = i % 10; const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), ms[1]); d.position.set((cc - 4.5) * 0.29, 3.3 - r * 0.29 - 0.0, 0); d.castShadow = true; scene.add(d); dots.push(d); }
  return { scene, dots, ms };
}
// 5b. 98 of 100 indoors
function s5b({ makeStage }) {
  const B = dotsBoard(makeStage, 0xe0412f, 0xb9c3cf);
  const t1 = label('HEAT DEATHS', 2.2, 0.45, { fs: 62, bg: '#1d3d6b', fg: '#fff' }); t1.position.set(0, 4.6, 0.05); B.scene.add(t1);
  const big = label('98% INDOORS', 2.6, 0.62, { fs: 80, bg: '#e0412f', fg: '#fff' }); big.position.set(0, 5.3, 0.3); B.scene.add(big);
  const order = [...Array(100).keys()]; const c = cam(50);
  return { scene: B.scene, camera: c, update(t) {
    B.dots.forEach((d, i) => { const on = i < 98 ? t > 0.2 + i * 0.012 : false; d.material = on ? B.ms[0] : B.ms[1]; });
    t1.scale.setScalar(0.001 + easeOut(range(t, 0.05, 0.35))); big.scale.setScalar(0.001 + easeOut(range(t, 1.5, 1.9)));
    place(c, [0, 2.7, 8.0], [0, 2.7, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 6a. 56 of 100 lived alone
function s6a({ makeStage }) {
  const B = dotsBoard(makeStage, 0x7a4ad6, 0xb9c3cf);
  const t1 = label('WHO DIED', 2.2, 0.45, { fs: 62, bg: '#1d3d6b', fg: '#fff' }); t1.position.set(0, 4.6, 0.05); B.scene.add(t1);
  const big = label('56% LIVED ALONE', 2.8, 0.62, { fs: 70, bg: '#7a4ad6', fg: '#fff' }); big.position.set(0, 5.3, 0.3); B.scene.add(big);
  const c = cam(50);
  return { scene: B.scene, camera: c, update(t) {
    B.dots.forEach((d, i) => { const on = i < 56 && t > 0.2 + i * 0.016; d.material = on ? B.ms[0] : B.ms[1]; });
    t1.scale.setScalar(1); big.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)));
    place(c, [0, 2.7, 8.0], [0, 2.7, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 6b. one person alone in a window of the tower
function s6b({ makeStage }) {
  const scene = makeStage({ shadowSize: 6 });
  scene.add(at(rbox(14, 0.4, 14, mat(0xe6c88a, 0.9), 0.1), 0, -0.2, 0));
  const tw = tower({ floors: 8, cols: 4, w: 3.2 }); scene.add(tw);
  tw.wins.forEach(w => { const { f, c } = w.userData; if (!(f === 5 && c === 1)) { /* dark windows */ } if (f === 5 && c === 1) w.userData.m.color.set(0xffe9a0); });
  const lab = label('ALONE', 1.3, 0.42, { fs: 80, bg: '#7a4ad6', fg: '#fff' }); scene.add(lab);
  const pip = makePip(PIP); pip.scale.setScalar(0.42); pip.position.set(-0.4 * 1.0 + 0.0, 5 * 0.5 + 0.1, 0.35); scene.add(pip);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    const w = tw.wins.find(w => w.userData.f === 5 && w.userData.c === 1); pip.position.set(w.position.x, 5 * 0.5 + 0.2, 0.5);
    pip.pose({ torso: [0.03 + idle(t), 0, 0], head: [0.1, 0, 0], lSh: [0, 0, 0.12], rSh: [0, 0, -0.12] }); pip.face({ eye: 1.0, mouth: 0, brow: 0.5, smile: -0.1, blink: blink(t, 0.4) });
    lab.position.set(w.position.x, 3.5, 1.0); lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7)));
    place(c, [lerp(0.8, w.position.x + 0.2, easeInOut(range(t, 0, 1.6))), lerp(3.2, 3.0, easeInOut(range(t, 0, 1.6))), lerp(8.0, 5.2, easeInOut(range(t, 0, 1.6)))], [w.position.x, 3.0, 0]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}
// 7. don't wait until you feel it
function s7({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, -0.6); F.scene.add(pip);
  const lab = label("DON'T WAIT", 1.1, 0.32, { fs: 74, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 2.2, -0.2); F.scene.add(lab);
  const c = cam(50);
  return { scene: F.scene, camera: c, update(t) {
    F.set(0.9);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    const pt = smooth(range(t, 0.1, 0.5));
    pip.pose({ torso: [0.05 + idle(t), 0, 0], head: [0.05, 0, 0], rSh: [-1.55 * pt, 0, -0.2], rEl: [-0.1, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.15, mouth: 0.2, brow: 0.3, smile: 0.1, blink: blink(t, 1), look: [0, 0] });
    place(c, [0.5, 1.4, lerp(2.4, 1.9, easeInOut(range(t, 0, 2.2)))], [0.2, 1.3, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. close the curtains: room cools down
function s8({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(1.4, 0, -2.2); F.scene.add(pip);
  const cu = curtain(1.7, 1.5, 0xe86a5a); cu.position.set(0, 1.5, -2.9); F.scene.add(cu);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    const k = easeInOut(range(t, 0.5, 1.8)); cu.set(k); F.set(1 - k * 0.9); F.sun.update(t);
    pip.pose({ torso: [0.03, 0, 0], rSh: [-1.6 * smooth(range(t, 0.2, 0.5)), 0, -0.9 + 0.2 * k], rEl: [-0.3, 0, 0], lSh: [0, 0, 0.12], head: [0, -0.4, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0, smile: 0.2 + 0.6 * k, blink: blink(t, 0.5), look: [-0.7, 0.2] });
    place(c, [lerp(0.4, 0.2, easeInOut(range(t, 0, 2.5))), 1.5, 3.2], [0.4, 1.3, -2.0]);
    return { exposure: lerp(1.15, 0.95, k), bloom: lerp(0.5, 0.2, k) };
  } };
}
function ac() { const g = new THREE.Group(); g.add(at(rbox(1.0, 0.55, 0.4, mat(0xe9eef2, 0.5), 0.07), 0, 0, 0)); for (let i = 0; i < 4; i++) g.add(at(rbox(0.8, 0.02, 0.02, mat(0x8a95a6, 0.5), 0.005), 0, -0.1 - i * 0.04, 0.21)); g.add(at(rbox(0.12, 0.06, 0.02, mat(0x4aa8ff, 0.4), 0.01), 0.35, 0.15, 0.21)); return g; }
// 9a. no air conditioning?
function s9a({ makeStage }) {
  const F = flat(makeStage); const a = ac(); a.scale.setScalar(1.3); a.position.set(0, 1.6, -2.7); F.scene.add(a);
  const x = cross(0xff3b3b, 1.5); x.position.set(0, 1.6, -2.3); F.scene.add(x);
  const lab = label('NO AC?', 1.1, 0.42, { fs: 90, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 2.5, -2.2); F.scene.add(lab);
  const pip = makePip(PIP); pip.position.set(0.0, 0, -0.6); F.scene.add(pip);
  const sw = sweat(); sw.position.set(0, 1.2, -0.2); F.scene.add(sw);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    F.set(1); sw.update(t); x.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)) * 1.5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    pip.pose({ torso: [0.03 + idle(t), 0, 0], lSh: [-0.2, 0, 0.5], rSh: [-0.2, 0, -0.5], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] }); pip.face({ eye: 1.0, mouth: 0.2, brow: 0.8, smile: -0.5, blink: blink(t, 0.5) });
    place(c, [0, 1.45, lerp(3.0, 2.3, easeInOut(range(t, 0, 1.2)))], [0, 1.5, -1.5]);
    return { exposure: 1.15, bloom: 0.4 };
  } };
}
// 9b. cooling center
function s9b({ makeStage }) {
  const scene = makeStage({ shadowSize: 5 });
  scene.add(at(rbox(14, 0.4, 14, mat(0x8fd694, 0.9), 0.1), 0, -0.2, 0)); scene.add(at(rbox(14, 0.04, 2.5, mat(0xcfd6de, 0.9), 0.02), 0, 0.01, 1.4));
  const bld = new THREE.Group(); bld.add(at(rbox(4.0, 2.8, 2.2, mat(0xcfe8f5, 0.8), 0.08), 0, 1.4, 0), at(rbox(1.0, 1.7, 0.12, mat(0x4aa8ff, 0.5), 0.05), 0, 0.85, 1.12));
  for (const s of [-1, 1]) bld.add(at(rbox(0.9, 0.8, 0.08, new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x7fc4ff, emissiveIntensity: 0.4 }), 0.04), s * 1.3, 1.5, 1.12));
  bld.position.set(0, 0, -1.6); scene.add(bld);
  const sign = label('COOLING CENTER', 2.6, 0.5, { fs: 60, bg: '#1d6fd6', fg: '#fff' }); sign.position.set(0, 3.1, -0.4); scene.add(sign);
  const flake = new THREE.Group(); const fm = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, toneMapped: false }); for (let i = 0; i < 3; i++) { const b = rbox(0.1, 0.6, 0.05, fm, 0.03); b.rotation.z = i * 1.0472; flake.add(b); } flake.position.set(0, 4.0, -0.4); scene.add(flake);
  const pip = makePip(PIP); scene.add(pip);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    flake.rotation.z = t * 0.8;
    const z = lerp(2.6, -0.3, easeInOut(range(t, 0, 1.5))); pip.position.set(0, 0, z); pip.rotation.y = Math.PI;
    pip.pose({ ...walkPose(t * 9, 0.6, 0.6) }); pip.face({ eye: 1.0, brow: 0, smile: 0.6 });
    place(c, [lerp(1.8, 0.6, easeInOut(range(t, 0, 1.5))), 1.8, 6.6], [0, 1.9, -0.6]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}
// 10a. knocking on a neighbour's door with a cold drink
function hallDoor(makeStage) {
  const scene = indoor(makeStage, { sky: 0x5a5448, hemi: 1.0 });
  scene.add(room({ x0: -2, x1: 2, z0: -3, z1: 2.8, h: 2.6, wallC: 0xf6ead0, floorC: 0xa8b4c8 }));
  const d = door({ w: 0.9, col: 0xb06aa0, dark: true }); d.position.set(-0.45, 0, -2.99); scene.add(d); plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0.5]);
  return { scene, door: d };
}
function glass() { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.6, roughness: 0.1 })), 0, 0, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.05, 0.14, 14), mat(0x7fc4ff, 0.2)), 0, -0.03, 0)); return g; }
function s10a({ makeStage }) {
  const H = hallDoor(makeStage); const pip = makePip(PIP); pip.position.set(0.0, 0, -1.9); pip.rotation.y = Math.PI * 0.92; H.scene.add(pip);
  const gl = glass(); H.scene.add(gl);
  const lab = label('KNOCK KNOCK', 1.2, 0.3, { fs: 60, bg: '#fff', fg: '#1d1a24' }); lab.position.set(0.3, 2.35, -2.7); H.scene.add(lab);
  const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    const kn = Math.max(0, Math.sin(t * 11)) * smooth(range(t, 0.3, 0.5)) * (1 - smooth(range(t, 1.3, 1.5)));
    pip.pose({ torso: [0.03, 0, 0], rSh: [-1.5 - 0.15 * kn, 0, -0.2], rEl: [-0.5, 0, 0], lSh: [-1.0, 0, 0.3], lEl: [-1.1, 0, 0] });
    gl.position.set(0.28, 1.0, -2.2);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7)));
    place(c, [lerp(1.2, 0.4, easeInOut(range(t, 0, 2.5))), 1.45, 1.0], [-0.2, 1.2, -2.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 10b. payoff: neighbour opens up, smiles, heart; loops back to the sweaty ECU
function s10b({ makeStage }) {
  const H = hallDoor(makeStage); H.door.setOpen(1.4);
  const behind = at(rbox(0.9, 2.0, 0.05, new THREE.MeshBasicMaterial({ color: 0xffe9b8, toneMapped: false }), 0.01), 0, 1.0, -3.4); H.scene.add(behind);
  const pip = makePip(PIP); pip.position.set(1.0, 0, -1.4); pip.rotation.y = -0.6; H.scene.add(pip);
  const gr = makePip(GRAN); gr.position.set(0, 0, -2.3); H.scene.add(gr);
  const gl = glass(); gl.position.set(0.55, 1.0, -1.5); H.scene.add(gl);
  const hr = new THREE.Group(); const hm = new THREE.MeshBasicMaterial({ color: 0xff4a7a, toneMapped: false }); for (const s of [-1, 1]) { const b = rbox(0.2, 0.34, 0.08, hm, 0.08); b.position.set(s * 0.09, 0.08, 0); b.rotation.z = -s * 0.5; hr.add(b); } const tip = rbox(0.24, 0.24, 0.08, hm, 0.05); tip.rotation.z = 0.785; tip.position.set(0, -0.06, 0); hr.add(tip); hr.position.set(0.2, 2.2, -2.0); H.scene.add(hr);
  const c = cam(54);
  return { scene: H.scene, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, 0], rSh: [-1.3, 0, -0.2], rEl: [-0.4, 0, 0], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.05, smile: 0.9, blink: blink(t, 0.3) });
    gr.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.0 * smooth(range(t, 0.4, 0.9)), 0, 0.0], lSh: [0, 0, 0.12] }); gr.face({ eye: 1.1, mouth: 0, brow: 0.2, smile: 1, blink: blink(t, 0.7) });
    hr.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * (1 + 0.06 * Math.sin(t * 6))); hr.position.y = 2.1 + 0.05 * Math.sin(t * 3);
    place(c, [lerp(1.1, 0.3, easeInOut(range(t, 0, 3.0))), 1.4, lerp(1.4, 0.8, easeInOut(range(t, 0, 3.0)))], [0.3, 1.2, -2.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}

export const CAPTIONS = [
  [0.00, 'A heat wave'],
  [0.72, 'hits'],
  [1.32, 'and your top-floor'],
  [2.08, 'apartment feels fine'],
  [3.92, 'Is it?'],
  [4.96, 'Most people think'],
  [5.76, 'inside is the safe'],
  [6.96, 'place'],
  [7.84, 'But in the twenty'],
  [8.48, 'twenty-one B.C'],
  [9.52, 'heat dome'],
  [10.56, 'ninety-eight percent'],
  [11.40, 'of heat deaths'],
  [12.13, 'happened indoors'],
  [13.60, 'And more than'],
  [14.20, 'half of the people'],
  [14.96, 'who died lived'],
  [15.76, 'alone'],
  [16.80, 'So don\'t wait'],
  [17.64, 'until you feel'],
  [18.32, 'it'],
  [18.88, 'Cover your windows'],
  [19.68, 'with drapes or shades'],
  [21.36, 'No air conditioning?'],
  [22.64, 'Find a cooling'],
  [23.28, 'center'],
  [24.08, 'And check on your'],
  [24.92, 'neighbors and older'],
  [25.60, 'adults'],
  [26.60, 'especially anyone living'],
  [27.88, 'alone', 28.62],
];
export const DURATION = 28.82;
export const FADES = [[7.5, 7.7, 7.76, 7.96]];
export const SHOTS = [
  { start: 0, end: 2.0, build: s1 },
  { start: 2.0, end: 3.9, build: s2 },
  { start: 3.9, end: 5.0, build: s3 },
  { start: 5.0, end: 7.8, build: s4 },
  { start: 7.8, end: 10.5, build: s5a },
  { start: 10.5, end: 13.6, build: s5b },
  { start: 13.6, end: 15.4, build: s6a },
  { start: 15.4, end: 16.8, build: s6b },
  { start: 16.8, end: 18.9, build: s7 },
  { start: 18.9, end: 21.4, build: s8 },
  { start: 21.4, end: 22.6, build: s9a },
  { start: 22.6, end: 24.1, build: s9b },
  { start: 24.1, end: 26.4, build: s10a },
  { start: 26.4, end: 28.82, build: s10b },
];
