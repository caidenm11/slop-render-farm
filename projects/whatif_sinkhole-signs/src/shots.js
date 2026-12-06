import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { smoke } from './fire.js';
import { blink, idle, label, tick, cross, tower, lawn, crackLines, crackTex, phoneCell } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function yard(makeStage, { bld = true } = {}) {
  const scene = makeStage({ shadowSize: 8 }); const lw = lawn(12, 56); scene.add(lw);
  const cr = crackLines(7, 1.8, 5); cr.position.set(0, 0.02, 0); scene.add(cr);
  let b = null; if (bld) { b = tower({ floors: 4, cols: 3, w: 3.4 }); b.position.set(0, 0, -4.2); scene.add(b); }
  return { scene, lw, cr, b };
}
const cs = (c, pos, look, t, amp = 0, seed = 1) => { const sh = shake(t, amp, seed); place(c, [pos[0] + sh[0] * 3, pos[1] + sh[1] * 3, pos[2]], look); };
// 1. frame 1: the lawn is already sagging and cracks spread
function s1({ makeStage }) {
  const Y = yard(makeStage); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    Y.lw.set(0.45 + 0.4 * smooth(range(t, 0, 1.6)), 2.5, 0.3 * smooth(range(t, 0.2, 1.6)), 0, 0.5); Y.cr.position.set(0, 0.0, 0.5); Y.cr.set(0.35 + 0.65 * easeOut(range(t, 0, 1.2)));
    cs(c, [lerp(1.4, 0.0, easeInOut(range(t, 0, 1.9))), 0.9, 4.6], [0, -0.1, 0.2], t, 2.5, 3);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 2. no warning? Pip looks at the dip, label
function s2({ makeStage }) {
  const Y = yard(makeStage); const pip = makePip(PIP); pip.position.set(1.8, 0, 1.2); pip.rotation.y = -0.6; Y.scene.add(pip);
  const lab = label('NO WARNING?', 1.3, 0.36, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0.5, 2.3, 1.0); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    Y.lw.set(0.5, 2.3, 0, 0, 0.5); Y.cr.position.set(0, 0, 0.5); Y.cr.set(1); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0.1, -0.5, 0], lSh: [-0.2, 0, 0.7], rSh: [-0.2, 0, -0.7], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0] }); pip.face({ eye: 1.15, mouth: 0.1, brow: 0.6, smile: -0.3, blink: blink(t, 0.3), look: [-0.8, -0.5] });
    cs(c, [lerp(-0.5, 0.4, easeInOut(range(t, 0, 1.9))), 1.9, 6.0], [0.4, 0.8, 0.6], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 3. not always: tick on the cracks
function s3({ makeStage }) {
  const Y = yard(makeStage); const lab = label('NOT ALWAYS', 1.5, 0.4, { fs: 70, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0, 2.2, 1.0); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    Y.lw.set(0.5, 2.3, 0, 0, 0.5); Y.cr.position.set(0, 0, 0.5); Y.cr.set(1); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    cs(c, [0, 1.8, lerp(6.4, 5.4, easeInOut(range(t, 0, 1.2)))], [0, 0.8, 0.5], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 4. slowly, over years: calendar flips while the dip deepens a little
function s4({ makeStage }) {
  const Y = yard(makeStage); const lab = label('YEAR 1', 1.2, 0.4, { fs: 80, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 2.4, 1.0); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    const k = smooth(range(t, 0.2, 2.6)); Y.lw.set(0.05 + 0.4 * k, 2.3, 0, 0, 0.5); Y.cr.position.set(0, 0, 0.5); Y.cr.set(0.1 + 0.5 * k);
    lab.set('YEAR ' + (1 + Math.floor(k * 4.99))); cs(c, [0.5, 1.8, 5.8], [0, 0.6, 0.5], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 5a. sudden collapse with dust
function s5a({ makeStage }) {
  const Y = yard(makeStage); const dust = smoke(14, [-1, 1, 0.2, 1.2, 0, 1.4], 6, { op: 0.5, r: [0.2, 0.4], cols: [0xb8a07a, 0x9a8460] }); Y.scene.add(dust); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    const k = easeIn(range(t, 0.3, 0.55)); Y.lw.set(0.4 + 0.9 * k, 2.2, k, 0, 0.5); Y.cr.set(1); Y.cr.position.set(0, 0, 0.5);
    dust.visible = t > 0.5; dust.update(t, 1.4); dust.position.y = (t - 0.5) * 0.3;
    cs(c, [0.6, 1.7, 5.6], [0, 0.4, 0.5], t, t > 0.3 && t < 1.6 ? 6 : 0.5, 4);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 5b. the hole keeps growing: clock
function s5b({ makeStage }) {
  const Y = yard(makeStage); const lab = label('HOURS... DAYS', 2.0, 0.4, { fs: 56, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 2.5, 1.0); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    const k = easeInOut(range(t, 0, 2.9)); Y.lw.set(1.3 + 0.5 * k, 2.2 + 1.1 * k, 1, 0, 0.5); Y.cr.set(1); Y.cr.position.set(0, 0, 0.5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    cs(c, [lerp(1.0, -0.4, k), 3.6, 6.0], [0, 0.2, 0.5], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 6a. walls cracking
function s6a({ makeStage }) {
  const Y = yard(makeStage); Y.cr.visible = false; Y.lw.set(0.8, 2.6, 1, 2.0, -3.0);
  const cks = [[-0.8, 1.2], [0.7, 1.0], [0.0, 2.0]].map(([x, y]) => { const m = at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, toneMapped: false })), x, y, -3.55); Y.scene.add(m); return m; });
  const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    cks.forEach((m, i) => { m.material.opacity = easeOut(range(t, 0.2 + i * 0.5, 0.5 + i * 0.5)); m.scale.setScalar(1.4); });
    Y.b.rotation.z = -0.03 * smooth(range(t, 0.3, 2.0)); Y.b.position.y = -0.04 * smooth(range(t, 0.3, 2.0));
    cs(c, [0.3, 1.6, 2.4], [0, 1.4, -4.0], t, 1.5, 6);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 6b. stay out
function s6b({ makeStage }) {
  const Y = yard(makeStage); Y.cr.visible = false; Y.lw.set(0.6, 2.6, 0.5, 2.0, -3.0); const pip = makePip(PIP); pip.position.set(0.0, 0, -1.4); Y.scene.add(pip);
  const lab = label('STAY OUT', 1.5, 0.45, { fs: 80, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0, 2.2, -0.9); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); const st = smooth(range(t, 0.2, 0.5));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.6 * st, 0, -0.1], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.1, mouth: 0.15, brow: -0.4, smile: -0.2, blink: blink(t, 0.5) });
    cs(c, [lerp(0.6, 0, easeInOut(range(t, 0, 2.1))), 1.5, 3.2], [0, 1.2, -1.4], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 7. tape off the hole; kids and a dog stay back
function s7({ makeStage }) {
  const Y = yard(makeStage, { bld: false }); Y.lw.set(1.2, 2.0, 1, 0, 0); Y.cr.set(1); Y.cr.position.set(0, 0, 0);
  const tm = new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false }); const posts = [[-2.0, -2.0], [2.0, -2.0], [2.0, 2.0], [-2.0, 2.0]];
  posts.forEach(([x, z], i) => { const p = rbox(0.08, 0.7, 0.08, mat(0x333842, 0.6), 0.02); p.position.set(x, 0.35, z); Y.scene.add(p); const [x2, z2] = posts[(i + 1) % 4]; const L = Math.hypot(x2 - x, z2 - z); const t = rbox(L, 0.1, 0.02, tm, 0.01); t.position.set((x + x2) / 2, 0.6, (z + z2) / 2); t.rotation.y = -Math.atan2(z2 - z, x2 - x); Y.scene.add(t); });
  const kids = [0, 1].map(i => { const k = makePip({ shirt: [0xe8553d, 0x35c46b][i], pants: 0x3a3f52 }); k.scale.setScalar(0.6); k.position.set(-1.0 + i * 1.0, 0, 3.4); Y.scene.add(k); return k; });
  const dog = new THREE.Group(); dog.add(at(rbox(0.5, 0.25, 0.22, mat(0xb08a5a, 0.8), 0.08), 0, 0.3, 0), at(rbox(0.2, 0.2, 0.2, mat(0xb08a5a, 0.8), 0.07), 0.32, 0.42, 0), at(rbox(0.07, 0.25, 0.07, mat(0xb08a5a, 0.8), 0.03), -0.2, 0.12, 0.08), at(rbox(0.07, 0.25, 0.07, mat(0xb08a5a, 0.8), 0.03), 0.2, 0.12, 0.08)); dog.position.set(1.8, 0, 3.4); Y.scene.add(dog);
  const lab = label('KEEP BACK', 1.5, 0.38, { fs: 66, bg: '#ffd23f', fg: '#1d1a24' }); lab.position.set(0, 2.2, 2.6); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    kids.forEach((k, i) => { k.rotation.y = Math.PI; k.pose({ lSh: [-0.2, 0, 0.5], rSh: [-0.2, 0, -0.5] }); k.face({ eye: 1.2, mouth: 0.1, brow: 0.5, smile: 0 }); }); dog.position.y = Math.abs(Math.sin(t * 5)) * 0.04; dog.rotation.y = Math.PI;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    cs(c, [lerp(1.0, 0, easeInOut(range(t, 0, 2.9))), 3.3, 9.0], [0, 0.4, 1.0], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 8. never pour water in
function s8({ makeStage }) {
  const Y = yard(makeStage, { bld: false }); Y.lw.set(1.2, 2.0, 1, 0, 0); Y.cr.set(1); Y.cr.position.set(0, 0, 0);
  const bk = new THREE.Group(); bk.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.42, 20), mat(0x4aa8ff, 0.5)), 0, 0.21, 0)); Y.scene.add(bk);
  const dr = [...Array(14)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0x7fc4ff, emissive: 0x2a6fd0, emissiveIntensity: 0.5 })); Y.scene.add(d); return d; });
  const x = cross(0xff3b3b, 1.6); x.position.set(0, 1.4, 0.9); Y.scene.add(x); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    bk.position.set(1.3, 1.5, 0); bk.rotation.z = 0.9 * smooth(range(t, 0.1, 0.5)) * -1; dr.forEach((d, i) => { const k = ((t - 0.5) * 1.5 + i / 14) % 1; d.visible = t > 0.5; d.position.set(0.9 - k * 0.5, 1.2 - k * 1.2, 0); });
    x.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.15)) * 1.6);
    cs(c, [0.3, 2.4, 5.4], [0.2, 0.7, 0], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 9. call 911
function s9({ makeStage }) {
  const Y = yard(makeStage); Y.lw.set(0.9, 2.2, 1, 0, 0.5); Y.cr.set(1); Y.cr.position.set(0, 0, 0.5); const pip = makePip(PIP); pip.position.set(1.9, 0, 2.2); pip.rotation.y = -0.3; Y.scene.add(pip);
  const lab = label('911', 0.9, 0.42, { fs: 90, bg: '#d93a2b', fg: '#fff' }); lab.position.set(1.0, 2.3, 2.2); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-2.6, 0, -0.5], rEl: [-1.9, 0, 0], lSh: [0, 0, 0.12], head: [0, 0.1, -0.1] }); pip.face({ eye: 1.05, mouth: 0.2 + Math.sin(t * 10) * 0.1, brow: 0.3, smile: 0.1, blink: blink(t, 0.3) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    cs(c, [lerp(0.4, 1.2, easeInOut(range(t, 0, 3.7))), 1.7, 6.2], [1.0, 1.0, 1.6], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 10a. not every dip is a sinkhole: a leaky pipe under a dip
function s10a({ makeStage }) {
  const Y = yard(makeStage, { bld: false }); Y.lw.set(0.35, 1.8, 0, 0, 0); Y.cr.visible = false;
  const pipe = at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.4, 14), mat(0xb8bcc8, 0.4, { metalness: 0.5 })), 0, -0.45, 0); pipe.rotation.z = Math.PI / 2; Y.scene.add(pipe);
  const dr = [...Array(10)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x4aa8ff, emissive: 0x2a6fd0, emissiveIntensity: 0.5 })); Y.scene.add(d); return d; });
  const lab = label('NOT EVERY DIP', 1.7, 0.4, { fs: 62, bg: '#fff0c8', fg: '#7a4a00' }); lab.position.set(0, 1.2, 0.5); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    dr.forEach((d, i) => { const k = (t * 1.2 + i / 10) % 1; d.position.set(0.1 + (i % 3 - 1) * 0.08, -0.5 - k * 0.5, 0); });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    cs(c, [0.2, 1.0, 5.0], [0, -0.1, 0], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 10b. the licensed geologist decides (loops to the sagging lawn)
function s10b({ makeStage }) {
  const Y = yard(makeStage); Y.lw.set(0.4, 2.0, 0, 0, 0.5); Y.cr.set(0.6); Y.cr.position.set(0, 0, 0.5);
  const gp = makePip({ shirt: 0xe0b431, pants: 0x3a3f52, hair: 0x2a1a14 }); gp.position.set(1.6, 0, 1.6); gp.rotation.y = -0.7; Y.scene.add(gp);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffd23f, 0.45)); hat.scale.set(1, 0.85, 1.05); hat.position.set(0, 0.45, 0); gp.j.head.add(hat);
  const brim = rbox(0.62, 0.05, 0.62, mat(0xffd23f, 0.45), 0.02); brim.position.set(0, 0.46, 0); brim.scale.z = 0.8; gp.j.head.add(brim);
  const ck = tick(0x2fcf6a, 1.2); ck.position.set(1.6, 2.3, 1.6); Y.scene.add(ck); const lab = label('LICENSED GEOLOGIST', 2.2, 0.38, { fs: 50, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0.8, 2.9, 1.0); Y.scene.add(lab); const c = cam(54);
  return { scene: Y.scene, camera: c, update(t) {
    gp.pose({ torso: [0.25, 0, 0], head: [0.2, 0, 0], rSh: [-1.0, 0, -0.1], rEl: [-0.8, 0, 0], lSh: [-0.8, 0, 0.2], lEl: [-1.2, 0, 0] }); gp.face({ eye: 1.05, mouth: 0, brow: 0, smile: 0.4, blink: blink(t, 0.4), look: [-0.5, -0.8] });
    ck.scale.setScalar(0.001 + easeOut(range(t, 1.6, 2.0)) * 1.2); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    cs(c, [lerp(0.2, 0.8, easeInOut(range(t, 0, 3.0))), 1.9, 6.2], [0.8, 1.2, 1.2], t, 0);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}

export const CAPTIONS = [
  [0.00, 'Most people think'],
  [0.80, 'sinkholes always open'],
  [2.32, 'with no warning'],
  [3.76, 'Not always'],
  [4.96, 'Some form slowly'],
  [6.60, 'over years'],
  [7.76, 'Others collapse suddenly'],
  [9.32, 'and the hole'],
  [9.84, 'can keep growing'],
  [10.76, 'for hours or days'],
  [12.72, 'If walls are'],
  [13.40, 'sinking'],
  [14.20, 'sagging'],
  [14.75, 'or cracking'],
  [15.84, 'stay out'],
  [16.96, 'Keep kids and pets'],
  [17.84, 'back'],
  [18.36, 'and mark off'],
  [19.04, 'the hole'],
  [19.92, 'Never pour water'],
  [21.12, 'in'],
  [21.84, 'If life or property'],
  [22.92, 'is in danger'],
  [23.96, 'call nine one'],
  [24.80, 'one'],
  [25.52, 'And not every'],
  [26.24, 'dip in the ground'],
  [26.92, 'is a sinkhole'],
  [28.00, 'so let a licensed'],
  [29.12, 'geologist decide', 30.62],
];
export const DURATION = 30.82;
export const FADES = [[3.6, 3.8, 3.86, 4.06]];
export const SHOTS = [
  { start: 0, end: 1.9, build: s1 },
  { start: 1.9, end: 3.8, build: s2 },
  { start: 3.8, end: 5.0, build: s3 },
  { start: 5.0, end: 7.8, build: s4 },
  { start: 7.8, end: 9.8, build: s5a },
  { start: 9.8, end: 12.7, build: s5b },
  { start: 12.7, end: 14.9, build: s6a },
  { start: 14.9, end: 17.0, build: s6b },
  { start: 17.0, end: 19.9, build: s7 },
  { start: 19.9, end: 21.8, build: s8 },
  { start: 21.8, end: 25.5, build: s9 },
  { start: 25.5, end: 27.8, build: s10a },
  { start: 27.8, end: 30.82, build: s10b },
];
