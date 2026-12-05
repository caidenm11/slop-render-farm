import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, flame, smoke } from './fire.js';
import { blink, idle, indoor, plight, fl, door, bed, lamp, nightstand, thermo, liveSign, label, windowFrame, tick, cross } from './x.js';

// bedroom with a door in the back wall (hinge at x=-0.45, z=-3) and a hallway with the fire behind it
function bedroom(makeStage, { sky = 0x2a2630, hemi = 0.95, sun = 1.2, withBed = true } = {}) {
  const scene = indoor(makeStage, { sky, hemi, sun });
  scene.add(room({ x0: -1.6, x1: 1.6, z0: -3, z1: 2.6, h: 2.6, B: false, floorC: 0x8a96b8 }));
  const wm = mat(0xf3e6d0, 0.9);
  scene.add(at(rbox(1.3, 2.6, 0.2, wm, 0.03), -1.15, 1.3, -3.1), at(rbox(1.3, 2.6, 0.2, wm, 0.03), 1.15, 1.3, -3.1), at(rbox(1.0, 0.6, 0.2, wm, 0.03), 0, 2.3, -3.1));
  scene.add(at(rbox(3.4, 0.16, 0.05, mat(0x5b4a40, 0.8), 0.02), 0, 0.1, -2.98));
  const hall = room({ x0: -1.3, x1: 1.3, z0: -6.4, z1: -3, h: 2.6 }); scene.add(hall);
  const d = door({ dark: false }); d.position.set(-0.45, 0, -3.0); scene.add(d);
  const fire = flame(1.5); fire.position.set(0.1, 0, -4.7); scene.add(fire);
  const glowS = glowSprite(0xff7a30, 4.2); glowS.position.set(0.1, 1.1, -4.3); scene.add(glowS);
  const sm = smoke(28, [-1.1, 1.1, 1.4, 2.5, -6, -3.3], 5, { op: 0.5, r: [0.3, 0.6] }); scene.add(sm);
  const fireL = plight(scene, 0xff6a20, 14, 12, [0.1, 1.2, -3.8]);
  const lampL = plight(scene, 0xffe6c4, 3.5, 8, [0, 2.2, 0.5]);
  const bd = bed(); bd.position.set(-0.85, 0, -1.55); if (withBed) scene.add(bd);
  const ns = nightstand(); ns.position.set(0.1, 0, -2.6); if (withBed) scene.add(ns);
  const leak = at(rbox(0.9, 0.02, 0.03, new THREE.MeshBasicMaterial({ color: 0xff8a3a, toneMapped: false }), 0.005), 0, 0.03, -2.96); scene.add(leak);
  const o = { scene, door: d, fire, glowS, sm, fireL, lampL, bed: bd, leak,
    up(t, { open = 0, fireK = 1, light = 1, smk = 1 } = {}) {
      d.setOpen(open); fire.update(t); fire.scale.setScalar(1.5 * fireK); fire.visible = fireK > 0.02;
      glowS.material.opacity = (0.75 + 0.2 * Math.sin(t * 9)) * Math.min(1, light + 0.15); glowS.scale.setScalar(4.2 * fireK);
      sm.update(t); sm.visible = smk > 0.02;
      fireL.intensity = 14 * fl(t, 1.2) * light; leak.visible = open < 0.05 && light > 0.2;
    } };
  return o;
}
const pipSleep = (p, t, { x = -0.85, z = 0.55 } = {}) => {
  p.position.set(x, 0.58, z); p.rotation.set(-Math.PI / 2, 0, 0);
  p.pose({ torso: [0, 0, 0], head: [0, 0, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
  p.face({ eye: 1, blink: 1, mouth: 0, smile: 0.6 });
};
const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };

// 1. hook: face ECU, asleep then eyes snap open, fire in the doorway behind
function s1({ makeStage }) {
  const B = bedroom(makeStage, { withBed: false }); const pip = makePip(PIP); pip.position.set(0, 0, 0.3); B.scene.add(pip);
  const c = cam(30);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 1.6, light: 1 });
    const wake = smooth(range(t, 1.0, 1.25));
    pip.pose({ torso: [0.03, 0, 0], head: [0.04 - 0.05 * wake, Math.sin(t * 2) * 0.03 * (1 - wake), 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    pip.face({ eye: lerp(1, 1.6, wake), blink: t < 1.0 ? 1 : 0, mouth: wake * 0.4, brow: wake, smile: lerp(0.6, -0.5, wake), look: [0, 0] });
    const sh = shake(t, wake * 3, 1);
    place(c, [sh[0] * 3, 1.22 + sh[1] * 3, lerp(1.9, 1.5, easeOut(range(t, 0, 1.8)))], [0, 1.2, 0.3]);
    return { exposure: 1.05, bloom: 0.45 };
  } };
}
// 2. "does shutting your bedroom door matter?": Pip pushes the door shut
function s2({ makeStage }) {
  const B = bedroom(makeStage, { withBed: false }); const pip = makePip(PIP); pip.position.set(0.55, 0, -2.2); pip.rotation.y = Math.PI * 0.95; B.scene.add(pip);
  const c = cam(58);
  return { scene: B.scene, camera: c, update(t) {
    const k = easeInOut(range(t, 1.2, 2.3));
    B.up(t, { open: lerp(1.6, 0, k), light: lerp(1, 0.25, k), fireK: lerp(1, 0.85, k) });
    const push = smooth(range(t, 0.8, 1.4)) * (1 - smooth(range(t, 2.3, 2.8)));
    pip.pose({ torso: [0.1 * push, 0, 0], rSh: [-1.5 * push, 0, -0.1], rEl: [-0.1, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.1, mouth: 0, brow: 0.4, smile: 0.3, blink: blink(t) });
    const kk = easeInOut(range(t, 0, 3.2));
    place(c, [lerp(1.3, 0.3, kk), lerp(1.7, 1.45, kk), lerp(1.2, 0.2, kk)], [0.1, 1.1, -3]);
    return { exposure: 1.05, bloom: 0.4 };
  } };
}
// 3. "most people think it's just privacy"
function s3({ makeStage }) {
  const B = bedroom(makeStage, { sky: 0x3a3340, hemi: 1.1 }); const pip = makePip(PIP); pip.position.set(0, 0, -1.3); B.scene.add(pip);
  const lab = label('PRIVACY?', 1.3, 0.42, { fs: 74 }); lab.position.set(0, 1.95, -1.3); B.scene.add(lab);
  const c = cam(56);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 0, light: 0.1, fireK: 0.6 });
    const pop = easeOut(range(t, 0.25, 0.6)); lab.scale.setScalar(0.001 + pop * (1 + 0.03 * Math.sin(t * 6)));
    const sr = smooth(range(t, 0.2, 0.6));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0, Math.sin(t * 3) * 0.1 * sr, 0.1 * sr], lSh: [-0.2 * sr, 0, 0.7 + 0.2 * sr], rSh: [-0.2 * sr, 0, -0.7 - 0.2 * sr], lEl: [-0.8 * sr, 0, 0], rEl: [-0.8 * sr, 0, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0.5, smile: -0.1, blink: blink(t, 0.4), look: [0.2, 0.3] });
    place(c, [lerp(0.3, 0, easeInOut(range(t, 0, 2.1))), 1.35, lerp(1.9, 1.3, easeInOut(range(t, 0, 2.1)))], [0, 1.2, -1.3]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 4. closed door: lab thermometer stays low
function s4({ makeStage }) {
  const B = bedroom(makeStage, { sky: 0x2e3350, hemi: 1.0 });
  const th = thermo(); th.position.set(1.05, 0, -2.45); th.scale.setScalar(1.15); B.scene.add(th);
  const card = liveSign(1.3, 0.5, { fs: 76 }); card.position.set(0.75, 2.15, -2.4); B.scene.add(card);
  const lab = label('LAB TEST', 1.3, 0.42, { fs: 76 }); lab.position.set(-0.6, 2.0, -2.5); B.scene.add(lab);
  const c = cam(58);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 0, light: 0.35, fireK: 1 });
    th.set(0.06 + 0.04 * smooth(range(t, 1.0, 4)) + Math.sin(t * 9) * 0.004);
    const popL = easeOut(range(t, 0.3, 0.6)) * (1 - smooth(range(t, 1.6, 1.9))); lab.scale.setScalar(0.001 + popL);
    const popC = easeOut(range(t, 3.1, 3.4)); card.scale.setScalar(0.001 + popC); card.set('UNDER 100°F', { fg: '#8de0ff' });
    const k = easeInOut(range(t, 0, 4.9));
    place(c, [lerp(-0.4, 0.4, k), 1.45, lerp(2.5, 1.5, k)], [lerp(0.1, 0.5, k), 1.15, -2.6]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}
// 5. open door: thermometer shoots up, flames in the doorway
function s5({ makeStage }) {
  const B = bedroom(makeStage, { sky: 0x3a2a2a, hemi: 0.9 });
  const th = thermo(); th.position.set(1.05, 0, -2.45); th.scale.setScalar(1.15); B.scene.add(th);
  const card = liveSign(1.3, 0.5, { fs: 76 }); card.position.set(0.75, 2.15, -2.4); B.scene.add(card);
  const c = cam(58);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 1.7, light: 1.2, fireK: 1.2 });
    th.set(0.15 + 0.85 * easeIn(range(t, 0.2, 1.9)));
    const pop = easeOut(range(t, 1.7, 2.0)); card.scale.setScalar(0.001 + pop); card.set('1000°F+', { fg: '#ff6a4a' });
    const k = easeInOut(range(t, 0, 3.0)); const sh = shake(t, 2, 4);
    place(c, [lerp(0.4, 0.1, k) + sh[0] * 2, 1.4 + sh[1] * 2, lerp(1.9, 1.1, k)], [lerp(0.5, 0.4, k), 1.2, -2.8]);
    return { exposure: 1.1, bloom: 0.7 };
  } };
}
// 6. starves the fire of air: the flame behind the closed door shrinks
function s6({ makeStage }) {
  const scene = indoor(makeStage, { hemi: 0.9 });
  scene.add(room({ x0: -1.6, x1: 1.6, z0: -3.2, z1: 3, h: 2.6 }));
  const d = door({ w: 1.1 }); d.position.set(-0.55, 0, -3.1); scene.add(d); d.setOpen(0);
  const fire = flame(1.4); fire.position.set(0.9, 0, -1.4); scene.add(fire);
  const gl = glowSprite(0xff7a30, 3.5); gl.position.set(0.9, 0.9, -1.0); scene.add(gl);
  const fl2 = plight(scene, 0xff6a20, 9, 9, [0.9, 1.0, -0.6]);
  const sm = smoke(10, [0.3, 1.3, 1.6, 2.3, -2, -0.8], 8, { op: 0.4, r: [0.2, 0.4] }); scene.add(sm);
  const ar = label('AIR', 0.7, 0.34, { fs: 80, bg: '#d6ecff' });
  const x = cross(0xff3b3b, 0.9); x.position.set(0, 1.2, -2.95); scene.add(x);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    const k = easeInOut(range(t, 0.2, 2.2));
    fire.update(t); fire.scale.setScalar(lerp(1.5, 0.35, k)); gl.scale.setScalar(lerp(3.5, 1.0, k)); fl2.intensity = lerp(9, 1.5, k) * fl(t, 1.1); sm.update(t);
    const pop = easeOut(range(t, 0.8, 1.1)); x.scale.setScalar(0.001 + pop * 0.9);
    place(c, [lerp(0.2, -0.1, k), 1.3, lerp(2.3, 1.7, k)], [0.1, 1.0, -1.8]);
    return { exposure: 1.1, bloom: 0.55 };
  } };
}
// 7. carbon monoxide bars
function s7({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  const bg = at(rbox(3.2, 3.0, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.5, -0.7); scene.add(bg);
  const mk = (x, col) => { const b = rbox(0.7, 1, 0.7, mat(col, 0.7), 0.06); b.position.set(x, 0, 0); scene.add(b); return b; };
  const bo = mk(-0.7, 0x3a3742), bc = mk(0.7, 0x4fb28a);
  const lo = label('10,000 ppm', 1.2, 0.36, { fs: 60 }), lc = label('~100 ppm', 1.2, 0.36, { fs: 60 });
  const t1 = label('DOOR OPEN', 1.2, 0.34, { fs: 62, bg: '#ffd9cf' }), t2 = label('DOOR CLOSED', 1.3, 0.34, { fs: 52, bg: '#d3f3e2' });
  const ttl = label('CARBON MONOXIDE', 2.2, 0.4, { fs: 62, bg: '#1d1a24', fg: '#ffffff' }); ttl.position.set(0, 3.0, 0.1); scene.add(ttl);
  [lo, lc, t1, t2].forEach(o => scene.add(o)); t1.position.set(-0.7, 0.2, 0.42); t2.position.set(0.7, 0.2, 0.42);
  const sm = smoke(12, [-1.0, -0.4, 0.1, 1.6, -0.2, 0.2], 3, { op: 0.45, r: [0.12, 0.22] }); scene.add(sm);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    const ho = 0.08 + 1.65 * easeOut(range(t, 0.5, 1.9)); bo.scale.y = ho; bo.position.y = ho / 2 + 0.38;
    const hc = 0.08 + 0.06 * smooth(range(t, 0.5, 1.9)); bc.scale.y = hc; bc.position.y = hc / 2 + 0.38;
    lo.position.set(-0.7, ho + 0.78, 0.3); lc.position.set(0.7, hc + 0.78, 0.3);
    lo.scale.setScalar(0.001 + easeOut(range(t, 1.7, 2.0))); lc.scale.setScalar(0.001 + easeOut(range(t, 2.5, 2.8)));
    sm.update(t, 1.2); sm.position.y = ho - 1.0;
    place(c, [0, 1.1, lerp(6.4, 5.4, easeInOut(range(t, 0, 3.6)))], [0, 0.85, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 8. sleep with your door closed
function s8({ makeStage }) {
  const B = bedroom(makeStage, { sky: 0x1f2a4a, hemi: 0.8 }); const pip = makePip(PIP); B.scene.add(pip);
  const z = label('Zzz', 0.55, 0.28, { fs: 70, bg: '#bcd4ff' }); z.position.set(-0.85, 1.45, -0.9); B.scene.add(z);
  const ck = tick(0x2fcf6a, 1.1); ck.position.set(0.0, 1.2, -2.9); B.scene.add(ck);
  const c = cam(58);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 0, light: 0.15, fireK: 0.6, smk: 0 });
    pipSleep(pip, t); pip.face({ blink: 1, smile: 0.8 });
    z.position.y = 1.45 + Math.sin(t * 2) * 0.05; z.scale.setScalar(0.9 + 0.1 * Math.sin(t * 2));
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 1.1);
    const k = easeInOut(range(t, 0, 2.2));
    place(c, [lerp(1.7, 1.2, k), lerp(1.7, 1.5, k), lerp(2.2, 1.6, k)], [lerp(-0.4, -0.2, k), 0.8, -1.4]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9a. smoke alarm on the ceiling
function s9a({ makeStage }) {
  const scene = indoor(makeStage, { sky: 0x2e3350, hemi: 0.5, sun: 0.5 });
  scene.add(room({ x0: -1.6, x1: 1.6, z0: -3, z1: 2.6, h: 2.6 }));
  const al = new THREE.Group(); al.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 28), mat(0xfafafa, 0.5)));
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2020, toneMapped: false })); led.position.set(0.1, -0.04, 0.0); al.add(led);
  al.position.set(0, 2.57, -0.5); scene.add(al);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 36), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, toneMapped: false })); r.rotation.x = Math.PI / 2; r.position.set(0, 2.5, -0.5); scene.add(r); return r; });
  plight(scene, 0xffe6c4, 6, 9, [0, 2.0, 0.5]);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    led.visible = Math.sin(t * 14) > -0.2; al.position.x = Math.sin(t * 40) * 0.004;
    rings.forEach((r, i) => { const k = ((t * 1.3 + i / 3) % 1); r.scale.setScalar(0.25 + k * 0.9); r.material.opacity = (1 - k) * 0.9; });
    place(c, [0.4, 1.3, 1.3], [0, lerp(2.3, 2.5, easeInOut(range(t, 0, 1.4))), -0.5]);
    return { exposure: 0.75, bloom: 0.3 };
  } };
}
// 9b. two ways out: the door and the window
function s9b({ makeStage }) {
  const B = bedroom(makeStage, { sky: 0x2e3350, hemi: 1.05 });
  const w = windowFrame(0.9, 0.9); w.position.set(1.15, 1.45, -2.97); B.scene.add(w);
  const mkA = (x, y, col) => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); g.add(at(rbox(0.16, 0.34, 0.1, m, 0.05), 0, 0.2, 0)); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 4), m); cone.rotation.x = Math.PI; cone.position.y = -0.05; g.add(cone); g.position.set(x, y, -2.8); B.scene.add(g); return g; };
  const a1 = mkA(0, 2.45, 0x2fcf6a), a2 = mkA(1.15, 2.2, 0x2fcf6a);
  const n1 = label('1', 0.4, 0.4, { fs: 90, bg: '#2fcf6a', fg: '#fff' }), n2 = label('2', 0.4, 0.4, { fs: 90, bg: '#2fcf6a', fg: '#fff' });
  n1.position.set(0, 2.95 - 0.05, -2.7); n2.position.set(1.15, 2.65, -2.7);
  const c = cam(58);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 0, light: 0.1, fireK: 0.5, smk: 0 });
    const p1 = easeOut(range(t, 0.1, 0.45)), p2 = easeOut(range(t, 0.9, 1.25));
    a1.scale.setScalar(0.001 + p1); a2.scale.setScalar(0.001 + p2);
    a1.position.y = 2.1 + Math.sin(t * 6) * 0.05; a2.position.y = 2.1 + Math.sin(t * 6 + 1) * 0.05;
    place(c, [lerp(0.2, 0.5, easeInOut(range(t, 0, 1.9))), 1.5, lerp(2.4, 1.6, easeInOut(range(t, 0, 1.9)))], [0.3, 1.2, -3]);
    return { exposure: 1.1, bloom: 0.2 };
  } };
}
// 10. payoff: Pip sleeping soundly (loop back to the frame-1 face)
function s10({ makeStage }) {
  const B = bedroom(makeStage, { sky: 0x1f2a4a, hemi: 0.9 }); const pip = makePip(PIP); B.scene.add(pip);
  const z = label('Zzz', 0.55, 0.28, { fs: 70, bg: '#bcd4ff' }); B.scene.add(z);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.up(t, { open: 0, light: 0.1, fireK: 0.4, smk: 0 });
    pipSleep(pip, t); pip.face({ blink: 1, smile: 0.9 }); pip.pose({ head: [0, 0.35, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    z.position.set(-0.7, 1.3 + Math.sin(t * 2) * 0.05, -0.7); z.scale.setScalar(0.9 + 0.1 * Math.sin(t * 2));
    const k = easeInOut(range(t, 0, 2.7));
    place(c, [lerp(0.6, -0.1, k), lerp(1.3, 1.1, k), lerp(1.9, 1.0, k)], [-0.85, lerp(0.7, 0.75, k), -0.6]);
    return { exposure: 1.05, bloom: 0.25 };
  } };
}

export const CAPTIONS = [
  [0.00, 'A fire starts'],
  [0.88, 'while you sleep'],
  [1.84, 'Does shutting your'],
  [2.84, 'bedroom door actually'],
  [4.08, 'matter?'],
  [5.04, 'Most people think'],
  [5.64, 'it\'s just privacy'],
  [7.12, 'But in lab'],
  [7.68, 'fire tests'],
  [8.64, 'a closed door'],
  [9.52, 'kept a bedroom'],
  [10.36, 'under a hundred'],
  [11.04, 'degrees'],
  [12.00, 'while rooms with open'],
  [13.16, 'doors passed a thousand'],
  [15.04, 'The closed door'],
  [16.00, 'starves the fire'],
  [16.88, 'of air'],
  [17.49, 'and the deadly'],
  [18.24, 'carbon monoxide stays'],
  [19.60, 'far lower'],
  [21.00, 'So sleep with your'],
  [21.96, 'door closed'],
  [23.16, 'Keep working smoke'],
  [24.04, 'alarms'],
  [24.59, 'and know two'],
  [25.40, 'ways out'],
  [26.52, 'One closed door'],
  [27.52, 'buys you time', 28.94],
];
export const DURATION = 29.14;
export const FADES = [[6.8, 7.0, 7.06, 7.26]];
export const SHOTS = [
  { start: 0, end: 1.84, build: s1 },
  { start: 1.84, end: 5.04, build: s2 },
  { start: 5.04, end: 7.1, build: s3 },
  { start: 7.1, end: 12.0, build: s4 },
  { start: 12.0, end: 15.0, build: s5 },
  { start: 15.0, end: 17.4, build: s6 },
  { start: 17.4, end: 21.0, build: s7 },
  { start: 21.0, end: 23.2, build: s8 },
  { start: 23.2, end: 24.6, build: s9a },
  { start: 24.6, end: 26.5, build: s9b },
  { start: 26.5, end: 29.14, build: s10 },
];
