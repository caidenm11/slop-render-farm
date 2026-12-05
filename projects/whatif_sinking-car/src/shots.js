import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { smoke } from './fire.js';
import { blink, idle, indoor, plight, fl, label, tick, cross, crackTex } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const sit = (p, ex = {}) => { p.rotation.y = Math.PI / 2; p.position.y = -0.04; p.pose({ lHip: [-1.5, 0, 0.05], rHip: [-1.5, 0, -0.05], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], torso: [0, 0, 0], ...ex }); };
// side-cutaway car sitting in a pond. window pane on the near side slides down: setWin(0..1)
function pond(makeStage, { wl = 0.2, sky = true } = {}) {
  const scene = makeStage({ shadowSize: 5 });
  const car = new THREE.Group(); scene.add(car);
  const body = mat(0xe8553d, 0.5), glassM = new THREE.MeshStandardMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.28, roughness: 0.1, depthWrite: false });
  car.add(at(rbox(3.6, 0.35, 1.6, body, 0.1), 0, 0.2, 0));                                  // chassis
  car.add(at(rbox(3.6, 0.5, 0.08, body, 0.04), 0, 0.5, 0.76), at(rbox(3.6, 0.5, 0.08, body, 0.04), 0, 0.5, -0.76)); // door panels (lower)
  car.add(at(rbox(1.0, 0.5, 1.5, body, 0.08), 1.4, 0.75, 0), at(rbox(0.5, 0.5, 1.5, body, 0.08), -1.55, 0.75, 0)); // hood, trunk
  car.add(at(rbox(2.2, 0.08, 1.6, body, 0.04), -0.1, 1.75, 0));                              // roof
  for (const [x, z] of [[-0.9, 0.7], [-0.9, -0.7], [0.9, 0.7], [0.9, -0.7]]) car.add(at(rbox(0.1, 0.4, 0.1, body, 0.02), x * 1.0 + 0.0, 1.55, z * 1.05 + (z > 0 ? 0.0 : 0)).translateY(-0.0)); // pillars (thin)
  const win = at(new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.8), glassM), -0.1, 1.35, 0.8); car.add(win);
  const fwin = at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), glassM), 1.0, 1.35, 0.0); fwin.rotation.y = Math.PI / 2 - 0.3; car.add(fwin);
  // interior: seat, wheel, dash
  car.add(at(rbox(0.6, 0.18, 0.7, mat(0x3a3f52, 0.8), 0.06), 0.1, 0.5, 0), at(rbox(0.14, 0.7, 0.7, mat(0x3a3f52, 0.8), 0.06), -0.25, 0.9, 0), at(rbox(0.6, 0.18, 0.7, mat(0x3a3f52, 0.8), 0.06), -1.1, 0.5, 0), at(rbox(0.14, 0.7, 0.7, mat(0x3a3f52, 0.8), 0.06), -1.45, 0.9, 0));
  car.add(at(rbox(0.5, 0.4, 1.3, mat(0x2a2c34, 0.7), 0.08), 1.15, 0.65, 0));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 20), mat(0x1d1a24, 0.6)); wheel.position.set(0.85, 1.0, 0); wheel.rotation.y = Math.PI / 2 - 0.5; car.add(wheel);
  for (const [x, z] of [[-1.0, 0.82], [1.0, 0.82]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 18), mat(0x24262e, 0.8)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); w.castShadow = true; car.add(w); }
  car.position.y = 0.0;
  // water
  const wg = new THREE.PlaneGeometry(14, 1); wg.translate(0, 0.5, 0);
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x3aa0f0, transparent: true, opacity: 0.38, roughness: 0.15, depthWrite: false })); water.position.z = 1.0; water.renderOrder = 3; scene.add(water);
  const surf = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 0.04), new THREE.MeshBasicMaterial({ color: 0xcfeaff, toneMapped: false })); surf.position.z = 1.0; scene.add(surf);
  const base = at(rbox(14, 0.4, 14, mat(0x6fb78a, 0.9), 0.1), 0, -1.4, 0); scene.add(base);
  const sunl = scene.userData.key; 
  const o = { scene, car, win, water, setWater(l) { water.position.y = -1.0; water.scale.y = l + 1.0; surf.position.y = l; }, setWin(k) { win.position.y = 1.35 - 0.8 * clamp(k); win.scale.y = 1 - 0.0; win.visible = k < 0.98; } };
  o.setWater(wl); return o;
}
const camS = (c, pos, look, t, amp = 0) => { const sh = shake(t, amp, 3); place(c, [pos[0] + sh[0] * 2, pos[1] + sh[1] * 2, pos[2]], look); };
// 1. ECU hook: Pip's face inside the car, water line behind
function s1({ makeStage }) {
  const P = pond(makeStage, { wl: 0.6 }); const pip = makePip(PIP); P.car.add(pip); const c = cam(30);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(0.5 + t * 0.2); P.setWin(1); P.car.children.forEach(o => { if (o.geometry && o.geometry.type === "PlaneGeometry") o.visible = false; }); sit(pip);
    pip.face({ eye: 1.5, mouth: 0.5 + Math.sin(t * 18) * 0.1, brow: 1, smile: -0.6, blink: 0, look: [Math.sin(t * 6) * 0.5, -0.4] });
    const sh = shake(t, 3, 2);
    place(c, [0.8 + sh[0] * 3, 1.15 + sh[1] * 3, lerp(1.7, 1.3, easeOut(range(t, 0, 2.2)))], [0.1, 1.12, 0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 2. wide: water creeping up the car
function s2({ makeStage }) {
  const P = pond(makeStage); const pip = makePip(PIP); P.car.add(pip); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(0.7 + t * 0.15); P.setWin(0); sit(pip, { head: [0, -0.4, 0] }); pip.face({ eye: 1.3, mouth: 0.3, brow: 0.9, smile: -0.4, blink: blink(t, 0.3), look: [0, -0.8] });
    P.car.rotation.z = Math.sin(t * 1.5) * 0.02; P.car.position.y = -t * 0.05;
    camS(c, [lerp(-0.4, 0.4, easeInOut(range(t, 0, 2.4))), 1.5, 4.0], [0, 1.0, 0], t, 0.5);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 3a. thought: wait for the pressure to equalize (two equal columns)
function s3a({ makeStage }) {
  const P = pond(makeStage, { wl: 0.9 }); const pip = makePip(PIP); P.car.add(pip);
  const bub = at(rbox(1.7, 1.4, 0.06, mat(0xe9f1ff, 0.5), 0.2), 0.2, 3.0, 0.3); P.scene.add(bub);
  const cA = at(rbox(0.4, 0.9, 0.1, new THREE.MeshStandardMaterial({ color: 0x3aa0f0 }), 0.04), -0.2, 2.8, 0.38), cB = at(rbox(0.4, 0.9, 0.1, new THREE.MeshStandardMaterial({ color: 0x3aa0f0 }), 0.04), 0.6, 2.8, 0.38); P.scene.add(cA, cB);
  const eq = label('=', 0.34, 0.34, { fs: 100, bg: '#ffffff', fg: '#1d1a24' }); eq.position.set(0.2, 3.35, 0.4); P.scene.add(eq);
  const c = cam(54);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(0.9 + t * 0.05); P.setWin(0); sit(pip, { rSh: [-1.2, 0, -0.1], rEl: [-1.9, 0, 0], head: [0, 0, 0.1] }); pip.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: 0, blink: blink(t, 0.5), look: [0, 1] });
    const k = smooth(range(t, 0.4, 2.0)); cA.scale.y = lerp(0.3, 1, k); cA.position.y = 2.8 - (1 - cA.scale.y) * 0.45; cB.scale.y = 1; bub.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.5)));
    cA.visible = cB.visible = eq.visible = t > 0.3; 
    camS(c, [0.2, 1.9, 5.2], [0.2, 1.9, 0], t, 0.3);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 3b. hand on the door handle
function s3b({ makeStage }) {
  const P = pond(makeStage, { wl: 1.1 }); const pip = makePip(PIP); P.car.add(pip); const c = cam(44);
  const hd = at(rbox(0.18, 0.06, 0.06, mat(0xc9d2dc, 0.3, { metalness: 0.6 }), 0.02), 0.2, 1.0, 0.86); P.car.add(hd);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(1.1); P.setWin(0); sit(pip, { lSh: [-1.0, 0, 0.35], lEl: [-0.6, 0, 0], torso: [0.05, 0.3, 0], head: [0, 0.6, 0] }); pip.face({ eye: 1.1, mouth: 0.1, brow: 0.4, smile: -0.1, blink: blink(t, 0.5), look: [0, -0.5] });
    camS(c, [lerp(0.0, 0.6, easeInOut(range(t, 0, 1.4))), 1.1, 3.0], [0.2, 0.95, 0], t, 0.5);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 4. but that's the old advice: stamp
function s4({ makeStage }) {
  const P = pond(makeStage, { wl: 1.15 }); const pip = makePip(PIP); P.car.add(pip);
  const st = label('OLD ADVICE', 1.5, 0.45, { fs: 80, bg: '#d93a2b', fg: '#fff' }); st.position.set(0, 2.45, -0.5); st.rotation.z = 0.12; P.scene.add(st);
  const x = cross(0xff3b3b, 1.6); x.position.set(0, 1.0, 1.3); P.scene.add(x);
  const c = cam(54);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(1.15 + t * 0.04); P.setWin(0); sit(pip, { lSh: [0, 0, 0.5], rSh: [0, 0, -0.5], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0] }); pip.face({ eye: 1.05, mouth: 0, brow: -0.3, smile: -0.2, blink: blink(t, 0.2) });
    st.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7))); x.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.25)) * 1.6);
    camS(c, [0, 1.6, 4.6], [0, 1.4, 0], t, 0.4);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 5. don't open the door: water rushes in
function s5({ makeStage }) {
  const P = pond(makeStage, { wl: 1.2 }); const pip = makePip(PIP); P.car.add(pip);
  const arrows = [0, 1, 2].map(i => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0x1d6fd6, toneMapped: false }); g.add(at(rbox(0.16, 0.5, 0.1, m, 0.05), 0, 0.4, 0)); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 4), m); cone.position.set(0, 0.0, 0); cone.rotation.z = Math.PI; g.add(cone); g.rotation.x = -Math.PI / 2; g.position.set(-0.6 + i * 0.6, 0.9, 1.9); P.scene.add(g); return g; });
  const x = cross(0xff3b3b, 1.2); x.position.set(0.1, 1.0, 1.1); P.scene.add(x);
  const c = cam(54);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(1.2 + t * 0.05); P.setWin(0); sit(pip, { lSh: [-0.8, 0, 0.35], lEl: [-0.8, 0, 0], head: [0, 0.4, 0] }); pip.face({ eye: 1.3, mouth: 0.4, brow: 0.9, smile: -0.5, blink: 0 });
    arrows.forEach((a, i) => { const k = (t * 1.3 + i / 3) % 1; a.position.z = 2.2 - k * 1.0; a.children.forEach(ch => { }); });
    x.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.05)) * 1.2);
    camS(c, [lerp(0.8, 0.0, easeInOut(range(t, 0, 3.0))), 1.2, 4.6], [0.2, 0.9, 0.5], t, 0.5);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6a. stopwatch: seconds
function s6a({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.4, 0.1, mat(0xe9f1ff, 0.9), 0.05), 0, 1.6, -1.0));
  const sw = new THREE.Group(); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 40), mat(0xffffff, 0.4)); face.rotation.x = Math.PI / 2; sw.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 10, 40), mat(0xd93a2b, 0.4)); sw.add(rim); sw.add(at(rbox(0.2, 0.22, 0.2, mat(0xd93a2b, 0.4), 0.05), 0, 1.05, 0));
  const hand = new THREE.Group(); hand.add(at(rbox(0.07, 0.75, 0.04, mat(0x1d1a24, 0.4), 0.02), 0, 0.37, 0.12)); sw.add(hand); sw.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0x1d1a24, 0.4)), 0, 0, 0.12));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; sw.add(at(rbox(0.05, i % 3 === 0 ? 0.16 : 0.09, 0.03, mat(0x444, 0.4), 0.01), Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0.11)).rotation.z = -a; }
  sw.position.set(0, 1.7, 0); scene.add(sw);
  const lab = label('SECONDS', 1.5, 0.42, { fs: 80, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 3.2, 0.3); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    hand.rotation.z = -t * 2.8; sw.rotation.z = Math.sin(t * 20) * 0.01; lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [0, 1.9, lerp(7.2, 6.4, easeInOut(range(t, 0, 2.2)))], [0, 1.9, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 6b. power window slides down
function s6b({ makeStage }) {
  const P = pond(makeStage, { wl: 0.95 }); const pip = makePip(PIP); P.car.add(pip);
  const btn = at(rbox(0.12, 0.05, 0.06, new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0xffa030, emissiveIntensity: 1.2 }), 0.02), 0.5, 1.0, 0.76); P.car.add(btn);
  const lab = label('POWER WINDOW', 1.4, 0.34, { fs: 58, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0, 2.5, 0.0); P.scene.add(lab);
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(0.95 + t * 0.03); P.setWin(easeInOut(range(t, 0.7, 2.0)));
    sit(pip, { lSh: [-1.2 + 0.0, 0, 0.45], lEl: [-0.5, 0, 0], head: [0, 0.5, 0], torso: [0.05, 0.3, 0] }); pip.face({ eye: 1.15, mouth: 0.1, brow: 0.3, smile: 0.2, blink: blink(t, 0.4), look: [0.3, -0.4] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    camS(c, [lerp(0.4, 0.0, easeInOut(range(t, 0, 2.5))), 1.5, 5.0], [0, 1.2, 0], t, 0.4);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 7a. unbuckle
function s7a({ makeStage }) {
  const P = pond(makeStage, { wl: 1.0 }); const pip = makePip(PIP); P.car.add(pip);
  const belt = at(rbox(0.07, 0.75, 0.05, mat(0x22262f, 0.6), 0.02), 0, 1.0, 0.0); P.car.add(belt);
  const lab = label('UNBUCKLE', 1.0, 0.3, { fs: 68, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0.15, 1.95, 0.0); P.scene.add(lab);
  const c = cam(44);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(1.0 + t * 0.04); P.setWin(0); sit(pip, { lSh: [-0.7 + 0.0, 0, 0.1], lEl: [-1.6, 0, 0], torso: [0.02, 0.4, 0] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.3, smile: 0, blink: blink(t, 0.5), look: [0, -0.6] });
    const k = smooth(range(t, 0.5, 0.9)); belt.position.set(0.12 + 0.0, 1.0 - k * 0.2, 0.34 + k * 0.1); belt.rotation.z = -0.5 + k * 0.7; belt.rotation.y = 0.0;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    camS(c, [0.5, 1.4, 3.6], [0.1, 1.0, 0], t, 0.3);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 7b. out the open window
function s7b({ makeStage }) {
  const P = pond(makeStage, { wl: 1.1 }); const pip = makePip(PIP); P.scene.add(pip); const c = cam(54);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(1.1 + t * 0.04); P.setWin(1);
    const k = easeInOut(range(t, 0.2, 2.1)); pip.rotation.y = lerp(Math.PI / 2, 0.0, k);
    pip.position.set(lerp(0.0, 0.2, k), lerp(0.8, 1.9, k), lerp(0.1, 0.4, k)); pip.scale.setScalar(1);
    pip.pose({ lSh: [-2.6 * k, 0, 0.3], rSh: [-2.6 * k, 0, -0.3], torso: [0, 0, 0] }); pip.face({ eye: 1.2, mouth: 0.3, brow: 0.4, smile: 0.2 + 0.6 * k });
    camS(c, [0.3, 1.8, 5.0], [0, 1.6, 0.2], t, 0.3);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 8. children first, oldest to youngest
function s8({ makeStage }) {
  const P = pond(makeStage, { wl: 1.2 }); P.setWin(1); const adult = makePip(PIP); P.car.add(adult);
  const k1 = makePip({ shirt: 0xe8553d, pants: 0x3a3f52, hair: 0x2a1a14 }), k2 = makePip({ shirt: 0x35c46b, pants: 0x3a3f52, hair: 0xd9a441 }); k1.scale.setScalar(0.75); k2.scale.setScalar(0.55); P.scene.add(k1, k2);
  const l1 = label('1', 0.4, 0.4, { fs: 100, bg: '#ffd23f', fg: '#1d1a24' }), l2 = label('2', 0.4, 0.4, { fs: 100, bg: '#ffd23f', fg: '#1d1a24' }); P.scene.add(l1, l2);
  const c = cam(54);
  return { scene: P.scene, camera: c, update(t) {
    P.setWater(1.2 + t * 0.03); sit(adult, { lSh: [-1.0, 0, 0.1], rSh: [-1.0, 0, -0.1] }); adult.face({ eye: 1.0, brow: 0.2, smile: 0.4, blink: blink(t, 0.3) });
    const mv = (kid, a, b, lab, off) => { const k = easeInOut(range(t, a, b)); kid.position.set(lerp(-0.5 + off, -0.3 + off, k), lerp(0.7, 1.95, k), lerp(0.1, 0.1, k)); kid.rotation.y = 0; kid.pose({ lSh: [-2.4 * k, 0, 0.2], rSh: [-2.4 * k, 0, -0.2] }); kid.face({ eye: 1.2, mouth: 0.2, brow: 0.3, smile: 0.5 }); lab.position.set(kid.position.x, kid.position.y + 0.9, 0.5); lab.scale.setScalar(0.001 + easeOut(range(t, a - 0.1, a + 0.2))); };
    mv(k1, 0.1, 1.0, l1, 0.0); mv(k2, 1.0, 1.9, l2, 0.7);
    camS(c, [0.2, 2.0, 6.0], [0.2, 1.5, 0], t, 0.3);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 9a. escape tool breaks the window corner
function s9a({ makeStage }) {
  const P = pond(makeStage, { wl: 0.6 }); P.setWin(0); const c = cam(46);
  const crack = at(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, toneMapped: false })), 0.9, 1.4, 0.82); P.scene.add(crack);
  const tool = new THREE.Group(); tool.add(at(rbox(0.07, 0.4, 0.07, mat(0xd93a2b, 0.4), 0.03), 0, 0.2, 0), at(rbox(0.05, 0.1, 0.05, mat(0xc9d2dc, 0.2, { metalness: 0.8 }), 0.01), 0, 0.45, 0)); P.scene.add(tool);
  const sp = sparks(40, { speed: 0.8, spread: 1, gravity: -4, life: 0.8, size: 0.06, seed: 8, color: [0.8, 0.9, 1], dir: V(0, -0.3, 1) }); sp.position.set(0.9, 1.4, 0.9); P.scene.add(sp);
  const lab = label('ESCAPE TOOL', 0.95, 0.28, { fs: 58, bg: '#fff', fg: '#b3261e' }); lab.position.set(0.45, 1.95, -0.3); P.scene.add(lab);
  return { scene: P.scene, camera: c, update(t) {
    const sw = Math.max(0, Math.sin(range(t, 0.3, 0.8) * 1.57)); const hit = t > 0.8;
    tool.position.set(lerp(0.0, 0.9, easeOut(range(t, 0.2, 0.8))), lerp(2.3, 1.5, easeOut(range(t, 0.2, 0.8))), 1.0); tool.rotation.z = lerp(0.8, 2.6, easeOut(range(t, 0.2, 0.8)));
    crack.visible = hit; sp.visible = hit; sp.update(Math.max(0, t - 0.8)); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    camS(c, [0.5, 1.6, 3.4], [0.4, 1.4, 0.4], t, hit ? 2 : 0.3);
    return { exposure: 1.0, bloom: 0.4 };
  } };
}
// 9b. keys with the escape tool; loops back to the ECU
function s9b({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.4, 0.1, mat(0xe9f1ff, 0.9), 0.05), 0, 1.6, -1.0));
  const kr = new THREE.Group(); kr.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 28), mat(0xc9d2dc, 0.3, { metalness: 0.7 })));
  const key = new THREE.Group(); key.add(at(rbox(0.2, 0.26, 0.04, mat(0xe9c46a, 0.3, { metalness: 0.6 }), 0.02), 0, -0.5, 0), at(rbox(0.07, 0.4, 0.03, mat(0xe9c46a, 0.3, { metalness: 0.6 }), 0.01), 0, -0.8, 0)); kr.add(key);
  const tl = new THREE.Group(); tl.add(at(rbox(0.22, 0.7, 0.14, mat(0xd93a2b, 0.4), 0.05), 0, -0.55, 0), at(rbox(0.1, 0.16, 0.1, mat(0xc9d2dc, 0.2, { metalness: 0.8 }), 0.02), 0, -0.98, 0)); tl.position.x = 0.4; tl.rotation.z = 0.2; kr.add(tl);
  kr.position.set(0, 2.8, 0); scene.add(kr); const gl = glowSprite(0xff6a4a, 2.4); gl.position.set(0.5, 2.2, 0.2); scene.add(gl);
  const lab = label('ON YOUR KEYS', 1.7, 0.4, { fs: 62, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 1.15, 0.3); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    kr.rotation.z = Math.sin(t * 2) * 0.08; gl.material.opacity = 0.5 + 0.3 * Math.sin(t * 5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [0, 2.0, lerp(7.0, 6.2, easeInOut(range(t, 0, 2.8)))], [0, 2.0, 0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

export const CAPTIONS = [
  [0.00, 'Your car is sinking'],
  [1.36, 'right now'],
  [2.24, 'Do you wait'],
  [2.72, 'for it to fill'],
  [3.28, 'with water?'],
  [4.64, 'Most people think'],
  [5.92, 'wait for the pressure'],
  [6.64, 'to equalize'],
  [7.76, 'then open the door'],
  [9.20, 'But experts call'],
  [10.24, 'that the old'],
  [10.96, 'advice'],
  [12.00, 'Don\'t open the door'],
  [13.28, 'because water rushes'],
  [14.48, 'in'],
  [15.12, 'You have seconds'],
  [16.40, 'maybe a minute'],
  [17.28, 'while power windows'],
  [18.40, 'usually still work'],
  [19.76, 'So unbuckle'],
  [21.04, 'open the window'],
  [21.84, 'and get out'],
  [23.28, 'Children first'],
  [24.24, 'oldest to youngest'],
  [25.84, 'If the window'],
  [26.48, 'won\'t open'],
  [27.60, 'break it with an'],
  [28.32, 'escape tool'],
  [28.96, 'and keep one'],
  [29.52, 'on your keys', 30.70],
];
export const DURATION = 30.90;
export const FADES = [[8.8, 9.0, 9.06, 9.26]];
export const SHOTS = [
  { start: 0, end: 2.2, build: s1 },
  { start: 2.2, end: 4.6, build: s2 },
  { start: 4.6, end: 7.8, build: s3a },
  { start: 7.8, end: 9.2, build: s3b },
  { start: 9.2, end: 12.0, build: s4 },
  { start: 12.0, end: 15.1, build: s5 },
  { start: 15.1, end: 17.3, build: s6a },
  { start: 17.3, end: 19.8, build: s6b },
  { start: 19.8, end: 21.0, build: s7a },
  { start: 21.0, end: 23.3, build: s7b },
  { start: 23.3, end: 25.8, build: s8 },
  { start: 25.8, end: 28.0, build: s9a },
  { start: 28.0, end: 30.9, build: s9b },
];
