import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { car, stormClouds, waterPlane, rulerPole } from './props_b3.js';
import { houseFront } from './props_co.js';

export const CAPTIONS = [
  [0.00, 'A Category 1'],
  [1.04, 'hurricane is coming'],
  [2.48, 'Is it safe'],
  [3.04, 'to stay?'],
  [4.48, 'Most people think'],
  [5.12, 'it\'s only a Category 1'],
  [6.88, 'so it\'s just'],
  [7.52, 'a bad storm'],
  [8.88, 'But the category'],
  [9.84, 'rates wind'],
  [10.96, 'not water'],
  [12.08, 'In 2008'],
  [13.28, 'Hurricane Ike was'],
  [14.32, 'only a Category 2'],
  [15.76, 'and it pushed'],
  [16.32, 'more than twenty'],
  [17.20, 'feet of water'],
  [18.00, 'onto Galveston'],
  [19.60, 'Historically'],
  [20.56, 'storm surge has'],
  [21.20, 'been the leading'],
  [22.00, 'cause of hurricane'],
  [22.80, 'deaths in the United'],
  [24.00, 'States'],
  [24.64, 'If officials tell'],
  [25.44, 'you to evacuate'],
  [26.72, 'do it immediately'],
  [28.40, 'whatever the category', 29.74],
];
export const DURATION = 29.94;
export const FADES = [[8.65, 8.8, 8.9, 9.15]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0x5a6674, floor: 0xd9c08a, wallOn: false, ...o });
const sea = (sc, y = 0.1) => { const w = waterPlane(80, 0.75, 0x3d78b0); w.position.set(0, y, -42); sc.add(w); return w; };
const palm = () => { const g = new THREE.Group(); const tr = new THREE.Group(); g.add(tr); tr.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.4, 8), mat(0x8a6a44, 0.9)), 0, 1.2, 0)); for (let i = 0; i < 6; i++) { const l = rbox(0.9, 0.04, 0.22, mat(0x4fb25a, 0.8), 0.02); const p = new THREE.Group(); p.position.set(0, 2.4, 0); p.rotation.y = i * Math.PI / 3; l.position.set(0.45, -0.08, 0); p.add(l); tr.add(p); } g.tr = tr; return g; };
const rain = (sc) => { const g = new THREE.Group(); const dm = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.7, toneMapped: false }); const ds = []; for (let i = 0; i < 70; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.25, 0.012), dm); d.userData = { x: -6 + (i * 0.71) % 12, z: -3 + (i * 0.37) % 6, ph: (i * 0.173) % 1 }; g.add(d); ds.push(d); } sc.add(g); g.update = (t) => ds.forEach(d => { const f = (t * 2.2 + d.userData.ph) % 1; d.position.set(d.userData.x + f * 0.6, 5 - f * 5, d.userData.z); }); return g; };

// 1. ECU face, storm closing in
function shot1({ makeStage }) {
  const sc = st(makeStage); sea(sc); const cl = stormClouds(10, 5, [-6, 6, 3.5, 6, -8, -4]); sc.add(cl); const R = rain(sc);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    cl.update(t); R.update(t);
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] }); pip.face({ eye: 1.3, mouth: 0.15, brow: 0.8, smile: -0.2, look: [0.6, 0.4], blink: blink(t, 0.4) });
    place(c, [0.0 + shake(t, 1.6, 2)[0], 1.28, lerp(3.3, 2.7, easeOut(range(t, 0, 1.0)))], [0.0, 1.28, 0.4]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 2. is it safe to stay? coastal house, CAT 1 sign
function shot2({ makeStage }) {
  const sc = st(makeStage); sea(sc); const hs = houseFront(); hs.scale.setScalar(0.6); hs.position.set(0, 0, 0); hs.setDoor(0); sc.add(hs);
  const lab = sign('CATEGORY 1', 1.7, 0.34, { bg: '#e9b83a', fg: '#1d1a24', fs: 28 }); lab.position.set(0.0, 3.9, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(0.0, 2.9, 0.6); q.scale.setScalar(0.001); sc.add(q);
  const R = rain(sc); const cl = stormClouds(8, 4); sc.add(cl);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    R.update(t); cl.update(t); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)) * 1.0); q.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 0.8);
    place(c, [0.0, 2.2, 11.5], [0.0, 2.0, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 3. "it's only a Category 1": palm bends a little, pip shrugs it off
function shot3({ makeStage }) {
  const sc = st(makeStage); sea(sc); const pl = palm(); pl.position.set(1.4, 0, 0); sc.add(pl);
  const pip = makePip(PIP); pip.position.set(-0.6, 0, 0.8); pip.rotation.y = 0.4; sc.add(pip);
  const lab = sign('JUST A BAD STORM', 1.9, 0.34, { bg: '#5a6272', fg: '#fff', fs: 22 }); lab.position.set(0.2, 3.1, 0.4); lab.scale.setScalar(0.001); sc.add(lab);
  const R = rain(sc); const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    R.update(t); pl.tr.rotation.z = -0.1 - Math.sin(t * 3) * 0.04;
    const sg = smooth(range(t, 1.2, 1.7)); pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.35 + sg * 0.8], rSh: [-0.3, 0, -0.35 - sg * 0.8], lEl: [-0.4 - sg * 0.7, 0, 0], rEl: [-0.4 - sg * 0.7, 0, 0], head: [0, 0.2, sg * 0.15] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.5, look: [0.4, 0.3], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.9, 2.3)));
    place(c, [0.0, 1.6, 7.0], [0.2, 1.2, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 4. but the category rates wind, not water
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x4a5a70 });
  const scale = dynSign(2.0, 1.1, 640, (x, w, h, hl = 0) => {
    x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 36px sans-serif'; x.textAlign = 'center'; x.fillText('CATEGORY = WIND SCALE', w / 2, 52);
    for (let i = 0; i < 5; i++) { x.fillStyle = i < hl ? '#e8553d' : '#39404f'; x.fillRect(40 + i * 112, 110, 100, 120); x.fillStyle = '#fff'; x.font = 'bold 64px sans-serif'; x.fillText(String(i + 1), 90 + i * 112, 190); }
    x.fillStyle = '#9fb0d0'; x.font = 'bold 30px sans-serif'; x.fillText('measures wind, not water', w / 2, 290);
  }, '#20232e');
  scale.position.set(0, 2.9, 0); sc.add(scale);
  const wv = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: 0x3d78b0, transparent: true, opacity: 0.85 }); for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 8, 20, Math.PI), wm); w.position.set(-0.6 + i * 0.6, 0, 0); wv.add(w); } wv.position.set(0, 1.1, 0.3); sc.add(wv);
  const nx = noSign(); nx.position.set(0, 1.2, 0.5); nx.scale.setScalar(0.001); sc.add(nx); guard(nx, 'no');
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const h = t < 0.5 ? 0 : 1; if (h !== last) { scale.redraw(h); last = h; }
    wv.position.y = 1.1 + Math.sin(t * 3) * 0.05; nx.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)) * 1.0);
    place(c, [0.0, 2.2, 7.8], [0.0, 2.0, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 5. Ike, 2008: only Category 2, 20+ feet of water onto Galveston
function shot5({ makeStage }) {
  const sc = st(makeStage, { sky: 0x4a5668 }); [-1.4, 1.6].forEach(x => { const h = houseFront(); h.scale.setScalar(0.5); h.position.set(x, 0, 0); h.setDoor(0); sc.add(h); });
  const w = new THREE.Mesh(new THREE.BoxGeometry(14, 1, 2.5), new THREE.MeshStandardMaterial({ color: 0x3d78b0, transparent: true, opacity: 0.55, depthWrite: false })); w.position.set(0, 0.5, 1.4); sc.add(w);
  const rl = rulerPole(6.1); rl.position.set(-2.5, 0, 0.8); sc.add(rl);
  const lab = dynSign(2.6, 0.8, 640, (x, w, h) => { x.fillStyle = '#e8553d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 48px sans-serif'; x.textAlign = 'center'; x.fillText('IKE 2008: CATEGORY 2', w / 2, 90); x.font = 'bold 42px sans-serif'; x.fillText('20+ FEET OF WATER', w / 2, 160); }, '#e8553d');
  lab.position.set(0.3, 7.2, 0.5); lab.scale.setScalar(0.001); sc.add(lab);
  const tick = sign('20 FT', 0.9, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 40 }); tick.position.set(-1.9, 6.1, 0.8); tick.scale.setScalar(0.8); sc.add(tick);
  const c = cam(50);
  return { scene: sc, camera: c, update(t) {
    { const hh = 0.2 + easeInOut(range(t, 1.2, 6.5)) * 6.0; w.scale.y = hh; w.position.y = hh / 2; }
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.9)) * 1.0);
    place(c, [0.0, 3.8, lerp(12.5, 11.5, easeInOut(range(t, 0, 7.5)))], [0.0, 3.6, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 6. historically, storm surge is the leading cause of hurricane deaths in the US (sign only, no imagery)
function shot6({ makeStage }) {
  const sc = st(makeStage, { sky: 0x4a5668 }); sea(sc);
  const lab = dynSign(2.4, 1.2, 640, (x, w, h) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fb0d0'; x.font = 'bold 32px sans-serif'; x.textAlign = 'center'; x.fillText('HISTORICALLY, THE LEADING CAUSE', w / 2, 60); x.fillText('OF U.S. HURRICANE DEATHS', w / 2, 108); x.fillStyle = '#4aa8ff'; x.font = 'bold 82px sans-serif'; x.fillText('STORM SURGE', w / 2, 230); }, '#20232e');
  lab.position.set(0, 3.2, 0); sc.add(lab);
  const wv = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: 0x3d78b0, transparent: true, opacity: 0.85 }); for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.14, 8, 20, Math.PI), wm); w.position.set(-2.0 + i * 0.8, 0, 0); wv.add(w); } wv.position.set(0, 0.7, 0.8); sc.add(wv);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    wv.children.forEach((w, i) => { w.position.y = Math.sin(t * 3 + i) * 0.12; });
    lab.scale.setScalar(0.85 + Math.sin(t * 2) * 0.01);
    place(c, [0.0, 2.6, 9.0], [0.0, 2.2, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 7. if officials tell you to evacuate, do it immediately
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0xb9c9d8, floor: 0x6f8a60 }); const cr = car({ col: 0x3d8bff }); sc.add(cr);
  const pip = makePip(PIP); sc.add(pip); const lab = sign('EVACUATE', 1.4, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 34 }); lab.position.set(1.4, 2.5, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const rd = range(t, 1.0, 3.4); cr.position.set(lerp(0.0, 6.0, easeIn(rd)), 0, 0); cr.wheels.forEach(wh => { wh.rotation.z = -t * 10 * rd; });
    pip.visible = rd < 0.02 && t < 1.0 ? true : false; pip.position.set(-1.4 + Math.min(1, t) * 1.2, 0, 0.9); pip.rotation.y = 0.9; pip.pose({ ...walkPose(t * 9, 0.4 * (1 - range(t, 0.8, 1.0)), 0.3) }); pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.4, look: [0.8, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)));
    place(c, [1.5, 1.6, 8.0], [1.4, 1.0, 0.0]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.48, build: shot1 },
  { start: 2.48, end: 4.48, build: shot2 },
  { start: 4.48, end: 8.88, build: shot3 },
  { start: 8.88, end: 12.08, build: shot4 },
  { start: 12.08, end: 19.6, build: shot5 },
  { start: 19.6, end: 24.64, build: shot6 },
  { start: 24.64, end: 29.94, build: shot7 },
];
