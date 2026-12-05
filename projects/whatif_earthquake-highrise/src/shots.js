import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, elev, noSign, smoke, walkPose, sign } from './fire.js';
import { blink, idle, indoor, plight, fl, door, liveSign, label, tick, cross, sprinkHead, waterSpray, tower, desk, chair, skylineWall, stairs, kneel, crackTex } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function office(makeStage, { quake = 1, withDesk = true, hemi = 1.15 } = {}) {
  const scene = indoor(makeStage, { sky: 0x6f8fb8, hemi, sun: 1.6 });
  scene.add(room({ x0: -2.2, x1: 2.2, z0: -3, z1: 3, h: 2.6, B: false, wallC: 0xf0ece4, floorC: 0x8a96a6, ceilC: 0xf8f4ec, trim: 0x6f9bd6 }));
  scene.add(skylineWall(-3));
  plight(scene, 0xffffff, 4, 9, [0, 2.3, 0.5]);
  const d = desk(1.0, 1.7, 0.9); d.position.set(0.0, 0, -1.4); if (withDesk) scene.add(d);
  return { scene, desk: d };
}
const camQ = (c, pos, look, t, amp, seed = 1) => { const sh = shake(t, amp, seed); place(c, [pos[0] + sh[0] * 3, pos[1] + sh[1] * 3, pos[2] + sh[2] * 3], look); };
const PIPQ = (pip, t, a = 1) => { };

// 1. ECU hook: face shaking
function s1({ makeStage }) {
  const O = office(makeStage, { withDesk: false }); const pip = makePip(PIP); pip.position.set(0, 0, -0.6); O.scene.add(pip);
  const c = cam(30);
  return { scene: O.scene, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, Math.sin(t * 30) * 0.03], head: [0.03, Math.sin(t * 25) * 0.06, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    pip.face({ eye: 1.5, mouth: 0.5 + Math.sin(t * 20) * 0.1, brow: 1, smile: -0.6, blink: 0, look: [Math.sin(t * 9) * 0.6, 0.2] });
    camQ(c, [0, 1.22, 1.15], [0, 1.2, -0.6], t, 8, 2);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}
// 2. the 25th floor: chairs rolling, skyline swaying
function s2({ makeStage }) {
  const O = office(makeStage); const ch = [chair(0x4f74d6), chair(0xe8553d)]; ch.forEach(c => O.scene.add(c));
  const lab = label('FLOOR 25', 1.3, 0.38, { fs: 70, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 2.1, -2.8); O.scene.add(lab);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    ch[0].position.set(-1.0 + Math.sin(t * 6) * 0.35 + t * 0.2, 0, -0.6); ch[0].rotation.y = Math.sin(t * 5) * 0.4; ch[1].position.set(1.0 - Math.sin(t * 5 + 1) * 0.3 - t * 0.2, 0, -1.2); ch[1].rotation.y = -Math.sin(t * 4) * 0.5;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.45)));
    camQ(c, [0, 1.5, 4.0], [0, 1.3, -1.5], t, 6, 3);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3. do you run for the stairs? Pip at the stairwell door
function s3({ makeStage }) {
  const O = office(makeStage, { withDesk: false }); const pip = makePip(PIP); pip.position.set(-0.7, 0, -0.9); pip.rotation.y = 0.4; O.scene.add(pip);
  const d = door({ w: 0.9, col: 0x2fa86a }); d.position.set(1.0, 0, -2.88); O.scene.add(d);
  const st = label('STAIRS', 1.0, 0.34, { fs: 70, bg: '#2fa86a', fg: '#fff' }); st.position.set(1.2, 2.4, -2.8); O.scene.add(st);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    pip.pose({ torso: [0.05, 0, 0], head: [0, -0.3, 0], rSh: [-0.2, 0, -0.1], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.2, mouth: 0.2, brow: 0.7, smile: -0.2, blink: blink(t, 0.3), look: [0.8, 0.2] });
    st.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    camQ(c, [lerp(-0.4, 0.2, easeInOut(range(t, 0, 1.9))), 1.5, 3.4], [0.4, 1.3, -1.5], t, 3, 4);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 4. most people run: Pip dashes, a thought bubble shows a toppling tower
function s4({ makeStage }) {
  const O = office(makeStage, { withDesk: false }); const pip = makePip(PIP); O.scene.add(pip);
  const bub = at(rbox(1.5, 1.4, 0.06, mat(0xe9f1ff, 0.5), 0.2), -0.2, 2.1, -1.8); O.scene.add(bub);
  const tw = tower({ floors: 4, cols: 2, w: 0.5 }); tw.scale.setScalar(0.45); tw.position.set(-0.2, 1.5, -1.7); O.scene.add(tw);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    const x = lerp(-1.4, 1.2, easeInOut(range(t, 0, 3.0))); pip.position.set(x, 0, -0.6); pip.rotation.y = Math.PI / 2;
    pip.pose({ ...walkPose(t * 14, 0.9, 0.9), lSh: [-0.6 + Math.sin(t * 14) * 0.6, 0, 0.7], rSh: [-0.6 - Math.sin(t * 14) * 0.6, 0, -0.7], torso: [0.25, 0, 0] });
    pip.face({ eye: 1.3, mouth: 0.6, brow: 1, smile: -0.7 });
    tw.rotation.z = -easeIn(range(t, 0.4, 2.8)) * 0.9; bub.position.x = x - 0.2; tw.position.x = x - 0.2;
    camQ(c, [0, 1.5, 3.8], [0, 1.2, -1.2], t, 5, 5);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5a. USGS says: Pip holds up a stop hand
function s5a({ makeStage }) {
  const O = office(makeStage, { quake: 0.4, withDesk: false }); const pip = makePip(PIP); pip.position.set(0, 0, -1.0); O.scene.add(pip);
  const card = label('USGS SAYS', 1.6, 0.42, { fs: 70, bg: '#1d3d6b', fg: '#fff' }); card.position.set(0, 2.15, -0.8); O.scene.add(card);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    const st = smooth(range(t, 0.3, 0.6));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.6 * st, 0, -0.1], rEl: [0, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.1, mouth: 0.15, brow: -0.5 * st, smile: -0.1, blink: blink(t, 0.5) });
    card.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    camQ(c, [lerp(0.5, 0, easeInOut(range(t, 0, 2.1))), 1.4, 3.0], [0, 1.3, -1.0], t, 2.5, 6);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5b. stairwell: don't run downstairs
function s5b({ makeStage }) {
  const scene = indoor(makeStage, { sky: 0x4a5668, hemi: 1.0 });
  scene.add(room({ x0: -1.4, x1: 1.4, z0: -1.2, z1: 3.4, h: 2.8, wallC: 0xd8dce6, floorC: 0x9aa6b8 }));
  const st = stairs(8); st.position.set(0, 0, 0.6); scene.add(st);
  scene.add(at(rbox(1.5, 0.1, 1.2, mat(0x9aa6b8, 0.8), 0.03), 0, -0.05, 0));
  const pip = makePip(PIP); pip.position.set(0, 0, 0.0); scene.add(pip);
  const x = cross(0xff3b3b, 1.0); x.position.set(0.55, 1.2, 1.4); scene.add(x);
  plight(scene, 0xffffff, 4, 8, [0, 2.4, 1]);
  const c = cam(54);
  return { scene, camera: c, update(t) {
    pip.pose({ torso: [0.0, 0, 0], head: [0, Math.sin(t * 8) * 0.25 * (1 - smooth(range(t, 1.5, 1.9))), 0], lSh: [-0.2, 0, 0.8], rSh: [-0.2, 0, -0.8] });
    pip.face({ eye: 1.2, mouth: 0.2, brow: 0.9, smile: -0.4, blink: blink(t, 0.5), look: [0, -0.5] });
    x.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.85)) * 1.0);
    camQ(c, [0.4, 1.9, -0.1 + 3.3 - 0.0], [0, 0.8, 1.5], t, 5, 7);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6a. falling objects off a shelf
function s6a({ makeStage }) {
  const O = office(makeStage); const sh = at(rbox(1.8, 0.06, 0.4, mat(0x8a6a4a, 0.8), 0.02), 0, 1.8, -2.6); O.scene.add(sh);
  const cols = [0xe8553d, 0x4f74d6, 0xffb02e, 0x35c46b, 0x8e5bd6, 0xe86aa5]; const it = [];
  for (let i = 0; i < 8; i++) { const b = rbox(0.18 + (i % 3) * 0.05, 0.22 + (i % 2) * 0.1, 0.16, mat(cols[i % 6], 0.7), 0.03); b.position.set(-0.75 + i * 0.22, 1.95, -2.55); O.scene.add(b); it.push(b); }
  const mon = rbox(0.5, 0.35, 0.05, mat(0x22262f, 0.5), 0.02); mon.position.set(0.5, 2.05, -2.55); O.scene.add(mon);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    it.forEach((b, i) => { const t0 = 0.2 + i * 0.1; const k = Math.max(0, t - t0); b.position.y = Math.max(0.09, 1.95 - 0.5 * 9 * k * k * 0.6); b.position.x = -0.75 + i * 0.22 + (i % 2 ? 1 : -1) * k * 0.3; b.rotation.z = k * (i % 2 ? 3 : -3); b.rotation.x = k * 1.5; });
    const k = Math.max(0, t - 0.5); mon.position.y = Math.max(0.2, 2.05 - 2.7 * k * k); mon.rotation.x = Math.min(1.4, k * 2);
    camQ(c, [0, 1.3, 3.2], [0, 1.1, -2.2], t, 7, 8);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6b. window glass cracks, shards fall
function s6b({ makeStage }) {
  const O = office(makeStage, { withDesk: false });
  const gl = at(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, toneMapped: false })), 0, 1.5, -2.85); O.scene.add(gl);
  const sp = sparks(50, { speed: 0.8, spread: 1.0, gravity: -5, life: 0.9, size: 0.07, seed: 12, color: [0.8, 0.9, 1], dir: V(0, -0.4, 1) }); sp.position.set(0, 1.5, -2.8); O.scene.add(sp);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    gl.material.opacity = easeOut(range(t, 0.2, 0.5)); sp.update(Math.max(0, t - 0.45) % 1.0);
    camQ(c, [0, 1.5, 2.6], [0, 1.5, -2.8], t, 6, 9);
    return { exposure: 1.15, bloom: 0.4 };
  } };
}
// 7. drop / cover / hold on (phase 0,1,2)
function dch(makeStage, phase, lbl, lcol) {
  const O = office(makeStage); const pip = makePip(PIP); O.scene.add(pip);
  const lab = label(lbl, 1.5, 0.45, { fs: 80, bg: lcol, fg: '#fff' }); lab.position.set(0, 2.15, -0.4); O.scene.add(lab);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    const k = phase === 0 ? easeOut(range(t, 0.2, 0.8)) : 1; const cv = phase >= 1 ? smooth(range(t, 0.1, 0.5)) : 0;
    const inUnder = phase === 2 ? smooth(range(t, 0.0, 0.7)) : 0;
    pip.position.set(0.0, 0, lerp(-0.2, -1.4, inUnder)); pip.rotation.y = 0;
    pip.pose({ ...kneel(k), torso: [0.25 * k + 0.2 * inUnder, 0, 0], lSh: [-2.7 * cv - 0.5 * (phase === 2 ? 1 : 0), 0, 0.4 * (1 - cv)], rSh: [-2.7 * cv - 0.5 * (phase === 2 ? 1 : 0), 0, -0.4 * (1 - cv)], lEl: [-1.6 * cv, 0, 0], rEl: [-1.6 * cv, 0, 0], head: [0.3 * k, 0, 0] });
    pip.face({ eye: 1.2, mouth: 0.1, brow: 0.8, smile: -0.3, blink: 0, look: [0, -0.3] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.15, 0.45)));
    camQ(c, [lerp(0.7, 0.2, easeInOut(range(t, 0, 2.0))), 1.3, 3.5], [0, 0.9, -1.0], t, 4, 10 + phase);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
const s7a = (o) => dch(o.makeStage, 0, 'DROP', '#d93a2b'), s7b = (o) => dch(o.makeStage, 1, 'COVER', '#e8890e'), s7c = (o) => dch(o.makeStage, 2, 'HOLD ON', '#2a8a4a');
// 8. no elevators
function s8({ makeStage }) {
  const scene = indoor(makeStage, { sky: 0x4a5668, hemi: 1.0 }); scene.add(room({ x0: -1.5, x1: 1.5, z0: -4, z1: 3, h: 2.8 }));
  const e = elev({ label: '25' }); e.position.set(0, 0, -3.93); scene.add(e); const ns = noSign(); ns.position.set(0, 1.4, -3.5); ns.scale.setScalar(0.001); scene.add(ns); plight(scene, 0xffe6c4, 6, 9, [0, 2.3, 0]);
  const c = cam(54);
  return { scene, camera: c, update(t) {
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.55)) * 1.1);
    camQ(c, [0, 1.5, lerp(1.3, 0.3, easeInOut(range(t, 0, 1.7))) ], [0, 1.4, -3.9], t, 3, 14);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9a. fire alarm sounding
function s9a({ makeStage }) {
  const scene = indoor(makeStage, { sky: 0x2e3350, hemi: 0.5, sun: 0.5 }); scene.add(room({ x0: -2, x1: 2, z0: -3, z1: 2.6, h: 2.6 }));
  const al = new THREE.Group(); al.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 28), mat(0xfafafa, 0.5)));
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2020, toneMapped: false })); led.position.set(0.1, -0.04, 0); al.add(led); al.position.set(0, 2.57, -0.5); scene.add(al);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 36), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, toneMapped: false })); r.rotation.x = Math.PI / 2; r.position.set(0, 2.5, -0.5); scene.add(r); return r; });
  plight(scene, 0xffe6c4, 6, 9, [0, 2.0, 0.5]);
  const c = cam(56);
  return { scene, camera: c, update(t) {
    led.visible = Math.sin(t * 14) > -0.2; rings.forEach((r, i) => { const k = ((t * 1.3 + i / 3) % 1); r.scale.setScalar(0.25 + k * 0.9); r.material.opacity = (1 - k) * 0.9; });
    camQ(c, [0.4, 1.3, 1.3], [0, 2.3, -0.5], t, 2, 15);
    return { exposure: 0.8, bloom: 0.3 };
  } };
}
// 9b. sprinkler goes off; Pip stays under the desk
function s9b({ makeStage }) {
  const O = office(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, -1.4); O.scene.add(pip);
  const h = sprinkHead(); h.position.set(0.0, 2.6, -0.9); O.scene.add(h); h.pop(true); const sp = waterSpray(50, 0.8); sp.position.set(0, 2.22, -0.9); O.scene.add(sp);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    sp.update(t, 1);
    pip.pose({ ...kneel(1), torso: [0.45, 0, 0], lSh: [-1.2, 0, 0.1], rSh: [-1.2, 0, -0.1], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0.2, smile: 0.1, blink: blink(t, 0.4), look: [0, 1] });
    camQ(c, [0.3, 1.4, 3.3], [0, 1.2, -1.2], t, 3, 16);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 10. shaking stops: calm, Pip crawls out, thumbs up
function s10({ makeStage }) {
  const O = office(makeStage); const pip = makePip(PIP); O.scene.add(pip);
  const ck = tick(0x2fcf6a, 1.2); ck.position.set(0.9, 2.1, -0.8); O.scene.add(ck);
  const c = cam(54);
  return { scene: O.scene, camera: c, update(t) {
    const k = easeInOut(range(t, 0.2, 2.2)); const up = smooth(range(t, 1.8, 2.8));
    pip.position.set(0, 0, lerp(-1.4, -0.3, k)); pip.rotation.y = 0;
    pip.pose({ ...kneel(1 - up), torso: [0.3 * (1 - up), 0, 0], rSh: [-1.6 * up, 0, -0.3], rEl: [-1.2 * up, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.1, mouth: 0, brow: 0, smile: 0.4 + 0.6 * up, blink: blink(t, 0.3) });
    ck.scale.setScalar(0.001 + easeOut(range(t, 2.3, 2.7)) * 1.2);
    camQ(c, [lerp(0.6, 0.0, easeInOut(range(t, 0, 3.0))), 1.4, 3.6], [0, 1.0, -1.0], t, 3 * (1 - easeOut(range(t, 0, 1.5))), 17);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}

export const CAPTIONS = [
  [0.00, 'An earthquake hits'],
  [1.12, 'while you\'re on the'],
  [1.72, 'twenty-fifth floor'],
  [3.04, 'Do you run'],
  [3.52, 'for the stairs?'],
  [4.88, 'Most people think'],
  [6.16, 'get out before'],
  [6.92, 'it falls'],
  [8.00, 'But U.S.G.S'],
  [8.88, 'guidance says'],
  [10.08, 'don\'t run downstairs'],
  [11.36, 'while the building'],
  [11.92, 'is shaking'],
  [13.04, 'Many injuries come'],
  [14.08, 'from falling objects'],
  [15.28, 'and glass'],
  [16.40, 'So drop'],
  [17.84, 'cover'],
  [18.48, 'and hold on where'],
  [19.36, 'you are'],
  [20.20, 'under a sturdy'],
  [20.88, 'desk'],
  [21.68, 'away from windows'],
  [23.12, 'Don\'t use elevators'],
  [24.80, 'And don\'t be'],
  [25.28, 'surprised if sprinklers'],
  [26.56, 'or fire alarms'],
  [27.36, 'go off'],
  [28.40, 'Wait until the shaking'],
  [29.52, 'stops'],
  [30.16, 'then follow your'],
  [31.12, 'building\'s plan', 32.30],
];
export const DURATION = 32.50;
export const FADES = [[7.6, 7.8, 7.86, 8.06]];
export const SHOTS = [
  { start: 0, end: 1.6, build: s1 },
  { start: 1.6, end: 3.0, build: s2 },
  { start: 3.0, end: 4.9, build: s3 },
  { start: 4.9, end: 8.0, build: s4 },
  { start: 8.0, end: 10.1, build: s5a },
  { start: 10.1, end: 13.0, build: s5b },
  { start: 13.0, end: 14.9, build: s6a },
  { start: 14.9, end: 16.4, build: s6b },
  { start: 16.4, end: 18.5, build: s7a },
  { start: 18.5, end: 20.2, build: s7b },
  { start: 20.2, end: 23.1, build: s7c },
  { start: 23.1, end: 24.8, build: s8 },
  { start: 24.8, end: 26.6, build: s9a },
  { start: 26.6, end: 28.4, build: s9b },
  { start: 28.4, end: 32.5, build: s10 },
];
