import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { walkPose } from './fire.js';
import { blink, idle, label, tick, cross, tree } from './x.js';

const PIP = { shirt: 0xe8553d, pants: 0x3a3f52 };
const OFF = { coat: 0xe0b431, pants: 0x3a3f52, shoes: 0x2a2a2a, hair: 0x2a1a14 };
const cs = (c, pos, look, t, amp = 0, seed = 1) => { const sh = shake(t, amp, seed); const k = 1.25; place(c, [look[0] + (pos[0] - look[0]) * k + sh[0] * 3, look[1] + (pos[1] - look[1]) * k + sh[1] * 3, look[2] + (pos[2] - look[2]) * k], look); };
// beach: sand, sea with a movable edge (edgeZ), palm, siren pole
function beach(makeStage, { sea = -1.5 } = {}) {
  const scene = makeStage({ shadowSize: 8 });
  scene.add(at(rbox(20, 0.4, 14, mat(0xf0d9a0, 0.95), 0.1), 0, -0.2, 3));
  const wm = new THREE.MeshStandardMaterial({ color: 0x3aa0f0, roughness: 0.2, transparent: true, opacity: 0.9 });
  const water = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 14), wm); water.position.set(0, 0.0, 0); scene.add(water);
  const foam = new THREE.Mesh(new THREE.BoxGeometry(20, 0.06, 0.25), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); foam.position.y = 0.27; scene.add(foam);
  const wet = new THREE.Mesh(new THREE.BoxGeometry(20, 0.02, 1), new THREE.MeshStandardMaterial({ color: 0xb89c62, roughness: 0.6 })); wet.position.y = 0.01; scene.add(wet);
  const hut = at(rbox(1.2, 0.9, 1.0, mat(0xe8553d, 0.8), 0.06), -3.8, 0.45, 2.4); scene.add(hut); scene.add(at(rbox(1.5, 0.12, 1.3, mat(0x8a6a4a, 0.8), 0.04), -3.8, 1.0, 2.4));
  const palm = tree(2.6, 0x2fb85a); palm.position.set(-2.6, 0, 1.4); scene.add(palm);
  const sp = new THREE.Group(); sp.add(at(rbox(0.1, 2.2, 0.1, mat(0x6a7585, 0.5), 0.03), 0, 1.1, 0)); const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 14), mat(0xd9604f, 0.5)); horn.rotation.z = -Math.PI / 2; horn.position.set(0.2, 2.2, 0); sp.add(horn); sp.position.set(2.6, 0, 0.8); scene.add(sp);
  return { scene, palm, siren: sp, horn, setSea(z) { water.position.z = z - 7; foam.position.z = z; wet.scale.z = Math.max(0.01, (-0.4 - z) * 1.0 + 0.01); wet.position.z = (z + -0.4) / 2; } , _z: sea };
}
const cam54 = () => cam(54);
// 1. frame 1: strong shaking, the sea draws back fast
function s1({ makeStage }) {
  const B = beach(makeStage); const pip = makePip(PIP); pip.position.set(0.2, 0, 2.0); pip.rotation.y = Math.PI; B.scene.add(pip); const c = cam54();
  return { scene: B.scene, camera: c, update(t) {
    B.setSea(lerp(-0.4, -4.6, easeOut(range(t, 0, 1.2)))); B.palm.rotation.z = Math.sin(t * 25) * 0.08;
    pip.pose({ torso: [0.03, 0, Math.sin(t * 30) * 0.04], lSh: [0, 0, 0.7], rSh: [0, 0, -0.7], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] }); pip.face({ eye: 1.4, mouth: 0.4, brow: 1, smile: -0.5, blink: 0 });
    cs(c, [0.2, 2.6, 5.4], [0, 0.2, -1.0], t, 7, 2);
    return { exposure: 1.2, bloom: 0.25 };
  } };
}
// 2. the siren stays silent
function s2({ makeStage }) {
  const B = beach(makeStage); B.setSea(-3); const pip = makePip(PIP); pip.position.set(0.4, 0, 1.6); pip.rotation.y = -0.2; B.scene.add(pip);
  const q = label('?', 0.6, 0.6, { fs: 150, bg: '#fff8c4', fg: '#b36b00' }); q.position.set(2.0, 2.8, 0.8); B.scene.add(q); const c = cam54();
  return { scene: B.scene, camera: c, update(t) {
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [-0.2, -0.6, 0], lSh: [0, 0, 0.12], rSh: [-0.3, 0, -0.5], rEl: [-1.2, 0, 0] }); pip.face({ eye: 1.15, mouth: 0, brow: 0.5, smile: -0.2, blink: blink(t, 0.3), look: [0.9, 0.6] });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8))); cs(c, [lerp(0.4, 1.4, easeInOut(range(t, 0, 1.9))), 2.2, 5.2], [1.4, 0.9, 0.8], t, 1.5, 3);
    return { exposure: 1.2, bloom: 0.2 };
  } };
}
// 3. most people wait for the official alert
function s3({ makeStage }) {
  const B = beach(makeStage); B.setSea(-3); const pip = makePip(PIP); pip.position.set(0.0, 0, 1.6); B.scene.add(pip); const lab = label('WAIT FOR ALERT', 1.7, 0.4, { fs: 56, bg: '#fff0c8', fg: '#7a4a00' }); lab.position.set(0.2, 2.6, 1.2); B.scene.add(lab); const c = cam54();
  return { scene: B.scene, camera: c, update(t) {
    pip.pose({ torso: [0.02 + idle(t), 0, 0], lSh: [-0.6, 0, 0.5], rSh: [-0.6, 0, -0.5], lEl: [-1.9, 0, 0], rEl: [-1.9, 0, 0], rKn: [Math.max(0, Math.sin(t * 5)) * 0.3, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.2, blink: blink(t, 0.4), look: [0.6, 0.3] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8))); cs(c, [lerp(-0.6, 0.6, easeInOut(range(t, 0, 3.8))), 2.2, 5.2], [0.3, 0.9, 1.2], t, 0, 4);
    return { exposure: 1.2, bloom: 0.2 };
  } };
}
// 4a. Ready.gov says
function s4a({ makeStage }) {
  const B = beach(makeStage); B.setSea(-3); const pip = makePip(PIP); pip.position.set(0.0, 0, 1.6); B.scene.add(pip); const lab = label('READY.GOV SAYS', 1.8, 0.4, { fs: 56, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0.0, 2.6, 1.2); B.scene.add(lab); const c = cam54();
  return { scene: B.scene, camera: c, update(t) {
    const st = smooth(range(t, 0.4, 0.7)); pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.6 * st, 0, -0.1], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.1, mouth: 0.15, brow: -0.4, smile: -0.1, blink: blink(t, 0.5) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); cs(c, [lerp(0.6, 0.0, easeInOut(range(t, 0, 2.2))), 2.2, 4.8], [0, 0.9, 1.2], t, 0);
    return { exposure: 1.2, bloom: 0.2 };
  } };
}
// 4b. don't wait: siren crossed out
function s4b({ makeStage }) {
  const B = beach(makeStage); B.setSea(-3); const x = cross(0xff3b3b, 1.6); x.position.set(2.6, 2.0, 1.3); B.scene.add(x); const lab = label("DON'T WAIT", 1.3, 0.36, { fs: 66, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(2.3, 3.4, 1.3); B.scene.add(lab); const c = cam54();
  return { scene: B.scene, camera: c, update(t) {
    x.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.75)) * 1.6); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); cs(c, [lerp(1.0, 2.0, easeInOut(range(t, 0, 2.5))), 1.9, 5.4], [2.0, 1.6, 0.8], t, 0);
    return { exposure: 1.2, bloom: 0.2 };
  } };
}
// 5. the natural warnings: shaking / roar / sea pulls back
function sign5(makeStage, kind, txt) {
  const B = beach(makeStage); const lab = label(txt, 1.7, 0.42, { fs: 62, bg: '#ffe14d', fg: '#7a4a00' }); lab.position.set(0.0, 2.8, 1.0); B.scene.add(lab); const pip = makePip(PIP); pip.position.set(1.2, 0, 2.2); pip.rotation.y = Math.PI; B.scene.add(pip);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide, toneMapped: false })); r.position.set(0, 0.9, -2); B.scene.add(r); return r; });
  const c = cam54();
  return { scene: B.scene, camera: c, update(t) {
    B.setSea(kind === 2 ? lerp(-0.6, -4.8, easeInOut(range(t, 0.1, 1.2))) : -1.0); B.palm.rotation.z = kind === 0 ? Math.sin(t * 25) * 0.1 : 0;
    rings.forEach((r, i) => { const k = ((t * 1.0 + i / 3) % 1); r.visible = kind === 1; r.scale.setScalar(0.3 + k * 2.2); r.material.opacity = (1 - k) * 0.9; });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.05, 0.3))); pip.pose({ torso: [0.02, 0, 0], lSh: [0, 0, 0.6], rSh: [0, 0, -0.6] }); pip.face({ eye: 1.3, mouth: 0.3, brow: 0.9, smile: -0.4, blink: 0 });
    cs(c, [0.2, 2.6, 5.4], [0, 0.6, 0.0], t, kind === 0 ? 7 : 0.5, 5 + kind);
    return { exposure: 1.2, bloom: 0.2 };
  } };
}
const s5a = (o) => sign5(o.makeStage, 0, 'STRONG SHAKING'), s5b = (o) => sign5(o.makeStage, 1, 'A ROAR'), s5c = (o) => sign5(o.makeStage, 2, 'SEA PULLS BACK');
// slope scene: beach on the left, hill rising to the right
function slope(makeStage) {
  const scene = makeStage({ shadowSize: 9 }); scene.add(at(rbox(8, 0.4, 6, mat(0xf0d9a0, 0.95), 0.1), -4, -0.2, 0));
  const hill = at(rbox(9, 0.5, 6, mat(0x7fc86a, 0.9), 0.1), 3.3, 1.3, 0); hill.rotation.z = 0.42; scene.add(hill);
  const water = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 6), new THREE.MeshStandardMaterial({ color: 0x3aa0f0, roughness: 0.2, transparent: true, opacity: 0.9 })); water.position.set(-9, 0, 0); scene.add(water);
  const sg = new THREE.Group(); sg.add(at(rbox(0.08, 1.4, 0.08, mat(0x6a7585, 0.5), 0.02), 0, 0.7, 0)); const pl = at(rbox(0.9, 0.9, 0.05, mat(0x1d6fd6, 0.5), 0.03), 0, 1.5, 0.05); sg.add(pl); const ar = at(rbox(0.5, 0.1, 0.03, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 0.01), 0.05, 1.35, 0.1); ar.rotation.z = 0.5; sg.add(ar); const wv = at(rbox(0.5, 0.1, 0.03, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 0.01), 0, 1.65, 0.1); sg.add(wv);
  const sx = 1.0; sg.position.set(sx, 0.5 * 0.9, 1.0); scene.add(sg);
  return { scene, water, slopeY: (x) => Math.max(0, (x - 0.2) * Math.tan(0.42) + 0.1) };
}
// 6a. shaking stops: Pip gets up and goes
function s6a({ makeStage }) {
  const S = slope(makeStage); const pip = makePip(PIP); S.scene.add(pip); const c = cam54();
  return { scene: S.scene, camera: c, update(t) {
    const up = smooth(range(t, 0.3, 0.9)); pip.position.set(-2.4 + easeIn(range(t, 0.9, 1.8)) * 1.0, 0, 0.5); pip.rotation.y = Math.PI / 2;
    pip.pose({ torso: [0.2 * (1 - up), 0, 0], drop: -0.3 * (1 - up), lHip: [-1.2 * (1 - up), 0, 0], rHip: [-1.2 * (1 - up), 0, 0], lKn: [1.6 * (1 - up), 0, 0], rKn: [1.6 * (1 - up), 0, 0] }); pip.face({ eye: 1.2, mouth: 0.2, brow: 0.7, smile: -0.3, blink: blink(t, 0.4), look: [0.9, 0.2] });
    cs(c, [-1.2, 1.6, 6.0], [-1.0, 1.0, 0], t, 3 * (1 - up), 7); return { exposure: 1.2, bloom: 0.2 };
  } };
}
// 6b. run up to high ground, inland
function s6b({ makeStage }) {
  const S = slope(makeStage); const pip = makePip(PIP); S.scene.add(pip); const l1 = label('HIGH GROUND', 1.7, 0.38, { fs: 56, bg: '#d3f3e2', fg: '#146c43' }); S.scene.add(l1); const l2 = label('INLAND', 1.0, 0.34, { fs: 64, bg: '#fff', fg: '#1d1a24' }); S.scene.add(l2); const c = cam54();
  return { scene: S.scene, camera: c, update(t) {
    const k = easeInOut(range(t, 0, 4.0)); const x = lerp(-1.8, 3.4, k); pip.position.set(x, S.slopeY(x), 0.5); pip.rotation.y = Math.PI / 2; const ph = t * 12;
    pip.pose({ ...walkPose(ph, 0.9, 0.9), torso: [0.2, 0, 0], lSh: [-0.6 + Math.sin(ph) * 0.7, 0, 0.3], rSh: [-0.6 - Math.sin(ph) * 0.7, 0, -0.3] }); pip.face({ eye: 1.2, mouth: 0.4, brow: 0.7, smile: -0.2 });
    l1.position.set(x - 0.1, S.slopeY(x) + 2.2, 0.5); l2.position.set(x - 0.1, S.slopeY(x) + 2.7, 0.5); l1.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); l2.scale.setScalar(0.001 + easeOut(range(t, 1.4, 1.7)));
    cs(c, [x - 0.6, S.slopeY(x) + 1.3, 6.2], [x + 0.4, S.slopeY(x) + 0.9, 0.5], t, 0); return { exposure: 1.2, bloom: 0.2 };
  } };
}
// waves: a row of crests coming in, growing; the second is the biggest
function waveRow(makeStage, sizes, lbls) {
  const scene = makeStage({ shadowSize: 8 }); scene.add(at(rbox(20, 0.4, 14, mat(0xf0d9a0, 0.95), 0.1), 0, -0.2, 3)); scene.add(at(rbox(20, 0.2, 10, new THREE.MeshStandardMaterial({ color: 0x3aa0f0, roughness: 0.2 }), 0.02), 0, 0.05, -9));
  const ws = sizes.map((h, i) => { const g = new THREE.Group(); const b = rbox(12, 1, 0.9, new THREE.MeshStandardMaterial({ color: 0x2f8fe0, roughness: 0.2 }), 0.15); b.position.y = 0.5; g.add(b); const f = rbox(12, 0.12, 1.0, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 0.05); f.position.y = 1.0; g.add(f); g.userData.h = h; scene.add(g); return g; });
  const ls = lbls.map((t, i) => { const l = label(t, 0.6, 0.6, { fs: 120, bg: '#ffd23f', fg: '#1d1a24' }); scene.add(l); return l; });
  return { scene, ws, ls };
}
function s7a({ makeStage }) {
  const W = waveRow(makeStage, [0.8, 1.6, 1.2], []); const lab = label('FOR HOURS', 1.5, 0.4, { fs: 62, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 3.6, 1.0); W.scene.add(lab); const c = cam54();
  return { scene: W.scene, camera: c, update(t) {
    W.ws.forEach((g, i) => { const k = range(t, i * 0.7, i * 0.7 + 1.9); g.position.set(0, 0, lerp(-6, 2.2, k)); g.scale.y = g.userData.h; g.visible = k > 0 && k < 1; });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); cs(c, [0.2, 1.4, 6.0], [0, 1.0, -0.5], t, 0.5); return { exposure: 1.2, bloom: 0.25 };
  } };
}
function s7b({ makeStage }) {
  const W = waveRow(makeStage, [0.8, 1.9], ['1', '2']); const c = cam54();
  return { scene: W.scene, camera: c, update(t) {
    W.ws.forEach((g, i) => { const k = range(t, i * 1.1, i * 1.1 + 1.5); g.position.set(0, 0, lerp(-6, 2.6, k)); g.scale.y = g.userData.h; g.visible = k > 0 && k < 1; W.ls[i].position.set(i ? 0.8 : -0.8, g.userData.h + 1.3, 0.5); W.ls[i].visible = g.visible; W.ls[i].scale.setScalar(g.visible ? 1 : 0.001); });
    cs(c, [0.2, 1.6, 6.2], [0, 1.1, -0.5], t, 0.3); return { exposure: 1.2, bloom: 0.25 };
  } };
}
// 8. stay away until officials say it's safe
function s8({ makeStage }) {
  const S = slope(makeStage); const pip = makePip(PIP), of = makePip(OFF); pip.position.set(2.6, S.slopeY(2.6), 0.5); of.position.set(3.4, S.slopeY(3.4), 0.5); pip.rotation.y = 1.0; of.rotation.y = -1.0; S.scene.add(pip, of);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd93a2b, 0.45)); hat.scale.set(1, 0.85, 1.05); hat.position.set(0, 0.45, 0); of.j.head.add(hat);
  const lab = label('UNTIL OFFICIALS SAY', 2.0, 0.38, { fs: 50, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(3.0, S.slopeY(3.0) + 2.7, 0.5); S.scene.add(lab); const ck = tick(0x2fcf6a, 0.9); ck.position.set(3.4, S.slopeY(3.4) + 2.0, 0.5); S.scene.add(ck); const c = cam54();
  return { scene: S.scene, camera: c, update(t) {
    const th = smooth(range(t, 0.8, 1.3)); pip.pose({ torso: [0.02 + idle(t), 0, 0], lSh: [0, 0, 0.12], rSh: [0, 0, -0.12] }); pip.face({ eye: 1.05, mouth: 0, brow: 0.2, smile: 0.3, blink: blink(t, 0.3) });
    of.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.6 * th, 0, -0.3], rEl: [-1.2 * th, 0, 0], lSh: [0, 0, 0.12] }); of.face({ eye: 1.1, mouth: 0, brow: 0, smile: 0.5 + 0.4 * th, blink: blink(t, 0.6) });
    ck.scale.setScalar(0.001 + easeOut(range(t, 1.3, 1.7)) * 0.9); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    cs(c, [lerp(1.6, 2.6, easeInOut(range(t, 0, 2.9))), S.slopeY(3) + 1.6, 6.0], [3.0, S.slopeY(3) + 1.2, 0.5], t, 0); return { exposure: 1.2, bloom: 0.2 };
  } };
}

export const CAPTIONS = [
  [0.00, 'If you feel'],
  [0.48, 'strong shaking at the'],
  [1.76, 'beach right now'],
  [2.88, 'should you wait'],
  [3.52, 'for the siren?'],
  [4.80, 'Most people think'],
  [6.08, 'wait for the official'],
  [7.04, 'alert'],
  [7.92, 'But Ready dot'],
  [8.64, 'gov says don\'t'],
  [9.84, 'wait for warnings'],
  [10.80, 'or evacuation orders'],
  [12.56, 'Strong shaking'],
  [13.80, 'a roar'],
  [14.68, 'or the sea'],
  [15.28, 'pulling back is the'],
  [16.64, 'warning'],
  [17.60, 'Once the shaking'],
  [18.32, 'stops'],
  [19.04, 'move immediately'],
  [20.44, 'to high ground'],
  [21.44, 'as far inland'],
  [22.32, 'as you can'],
  [23.52, 'NOAA says waves'],
  [24.56, 'can keep coming'],
  [25.28, 'for hours'],
  [26.28, 'and the first'],
  [26.96, 'may not be'],
  [27.52, 'the biggest'],
  [28.56, 'Stay away until'],
  [29.72, 'officials say it\'s'],
  [30.60, 'safe', 31.34],
];
export const DURATION = 31.54;
export const FADES = [[7.7, 7.9, 7.96, 8.16]];
export const SHOTS = [
  { start: 0, end: 2.2, build: s1 },
  { start: 2.2, end: 4.1, build: s2 },
  { start: 4.1, end: 7.9, build: s3 },
  { start: 7.9, end: 10.1, build: s4a },
  { start: 10.1, end: 12.6, build: s4b },
  { start: 12.6, end: 14.6, build: s5a },
  { start: 14.6, end: 16.4, build: s5b },
  { start: 16.4, end: 17.6, build: s5c },
  { start: 17.6, end: 19.4, build: s6a },
  { start: 19.4, end: 23.5, build: s6b },
  { start: 23.5, end: 26.0, build: s7a },
  { start: 26.0, end: 28.6, build: s7b },
  { start: 28.6, end: 31.54, build: s8 },
];
