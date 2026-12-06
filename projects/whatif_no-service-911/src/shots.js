import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';

export const CAPTIONS = [
  [0.00, 'Your phone says'],
  [1.20, 'No Service'],
  [2.40, 'Can you still'],
  [2.96, 'call 911?'],
  [4.48, 'Most people think'],
  [5.44, 'no bars means'],
  [6.56, 'no calls'],
  [7.76, 'They\'re wrong'],
  [8.96, 'FCC rules require'],
  [10.40, 'wireless carriers to pass'],
  [11.92, '911 calls along'],
  [13.80, 'even from phones'],
  [14.56, 'without service'],
  [15.84, 'But the dispatcher'],
  [16.80, 'may not get'],
  [17.36, 'your location'],
  [18.20, 'and can\'t call'],
  [18.88, 'you back'],
  [19.84, 'So try 911'],
  [20.80, 'anyway'],
  [22.08, 'say where you'],
  [22.64, 'are'],
  [23.16, 'and call again'],
  [23.92, 'if it drops'],
  [25.12, 'Texting 911 isn\'t'],
  [26.64, 'available everywhere'],
  [28.08, 'so call if'],
  [28.76, 'you can'],
  [29.60, 'text if you'],
  [30.16, 'can\'t', 30.94],
];
export const DURATION = 31.14;
export const FADES = [[7.55, 7.7, 7.8, 8.05]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0x9fb8d8, floor: 0x7aa86a, wallOn: false, ...o });
// phone with a drawable screen. screen(x,w,h,state)
function bigPhone2(draw) {
  const g = new THREE.Group(); g.add(rbox(0.62, 1.16, 0.06, mat(0x23262f, 0.4), 0.08));
  const s = dynSign(0.54, 1.06, 270, draw, '#0f1218'); s.children.forEach(c => { if (c.geometry && c.geometry.type === 'BoxGeometry') c.visible = false; }); s.userData.guard = false; s.position.z = 0.03; g.add(s); g.scr = s; return g;
}
const callScreen = (x, w, h, st_ = 0, ph = 0) => {
  x.fillStyle = '#0f1218'; x.fillRect(0, 0, w, h); x.fillStyle = '#9fb0d0'; x.font = 'bold 24px sans-serif'; x.textAlign = 'center'; x.fillText('No Service', w / 2, 48);
  x.fillStyle = '#39404f'; for (let i = 0; i < 4; i++) x.fillRect(w / 2 - 50 + i * 26, 74 - i * 7, 14, 10 + i * 7);
  x.strokeStyle = '#e8553d'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2 - 54, 78); x.lineTo(w / 2 + 54, 20 + 40); x.stroke();
  if (st_ >= 1) { x.fillStyle = st_ >= 2 ? '#2b9a4a' : '#d93a2b'; x.fillRect(30, 200, w - 60, 90); x.fillStyle = '#fff'; x.font = 'bold 48px sans-serif'; x.fillText(st_ >= 2 ? 'CONNECTED' : '911', w / 2, 262); x.font = 'bold 22px sans-serif'; if (st_ === 1) x.fillText('calling' + '.'.repeat(1 + (ph % 3)), w / 2, 330); }
};

// 1. FRAME 1: giant phone ECU, "No Service", the 911 call dialling (dots animate)
function shot1({ makeStage }) {
  const sc = st(makeStage, { sky: 0x2a2f45, floor: 0x2a3a30 }); plight(sc, 0xaac4ff, 4, 8, [0, 1, 3]);
  const ph = bigPhone2((x, w, h, s_ = 1, p_ = 0) => callScreen(x, w, h, s_, p_)); ph.position.set(0, 1.5, 0.8); ph.scale.setScalar(1.55); sc.add(ph);
  const pip = makePip(PIP); pip.position.set(0, 0, -0.8); sc.add(pip);
  let last = -1; const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    const p = Math.floor(t * 4); if (p !== last) { ph.scr.redraw(1, p); last = p; }
    ph.rotation.y = Math.sin(t * 2) * 0.04; ph.rotation.z = Math.sin(t * 20) * 0.01;
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0, 0], lSh: [-0.5, 0, 0.5], rSh: [-0.5, 0, -0.5] }); pip.face({ eye: 1.4, mouth: 0.3, brow: 1, smile: -0.5, look: [0, -0.3], blink: 0 });
    place(c, [0.0, 1.5, lerp(5.8, 5.0, easeOut(range(t, 0, 2.0)))], [0.0, 1.5, 0.6]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}
// 2. can you still call 911? pip holds the phone up in an open field
function shot2({ makeStage }) {
  const sc = st(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip);
  const q = sign('911?', 1.0, 0.4, { bg: '#d93a2b', fg: '#fff', fs: 70 }); q.position.set(0.2, 2.5, 0.4); q.scale.setScalar(0.001); sc.add(q);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [idle(t), 0, 0], head: [-0.3, 0, 0], rSh: [-2.7, 0, -0.2], rEl: [-0.2, 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.3, mouth: 0.1, brow: 0.8, smile: -0.2, look: [0.3, 0.9], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.6);
    place(c, [0.0, 1.5, 6.0], [0.1, 1.3, 0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. no bars means no calls
function shot3({ makeStage }) {
  const sc = st(makeStage, { sky: 0x4a5a70 }); const ph = bigPhone2((x, w, h) => callScreen(x, w, h, 0)); ph.position.set(0, 1.5, 0); ph.scale.setScalar(1.5); sc.add(ph);
  const ns = noSign(); ns.position.set(0.8, 3.0, 0.3); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const lab = sign('NO BARS = NO CALLS?', 2.0, 0.32, { bg: '#1c2230', fg: '#ffd028', fs: 18 }); lab.position.set(0, 3.6, 0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    ph.rotation.y = Math.sin(t * 1.5) * 0.15; ns.scale.setScalar(0.001 + easeOut(range(t, 1.4, 1.8)) * 0.35); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.9);
    place(c, [0.0, 2.0, 7.0], [0.0, 2.0, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 4. but FCC rules require carriers to pass 911 calls along (towers of any carrier)
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x7fa0c8 }); const ph = bigPhone2((x, w, h) => callScreen(x, w, h, 1, 0)); ph.position.set(0, 1.0, 0.6); ph.scale.setScalar(0.9); sc.add(ph);
  const mkT = (x, col, lb) => { const g = new THREE.Group(); g.add(at(rbox(0.12, 3.0, 0.12, mat(0x8a95a6, 0.5), 0.02), 0, 1.5, 0)); g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.5, 4), mat(col, 0.5)), 0, 3.25, 0)); g.position.set(x, 0, -2.0); sc.add(g); return g; };
  mkT(-2.0, 0xe8553d); mkT(0.0, 0x3d8bff); mkT(2.0, 0x2b9a4a);
  const dots = Array.from({ length: 14 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffd028, toneMapped: false })); sc.add(d); return d; });
  const lab = sign('911 PASSES THROUGH', 2.0, 0.32, { bg: '#d93a2b', fg: '#fff', fs: 20 }); lab.position.set(0, 4.4, 0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    dots.forEach((d, i) => { const f = ((t * 0.6 + i / 14) % 1); d.position.set(lerp(0.0, 0.0, f), lerp(1.4, 3.4, f), lerp(0.6, -2.0, f)); d.position.x = Math.sin(f * 6 + i) * 0.1; });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.9);
    place(c, [0.0, 2.4, 9.0], [0.0, 2.3, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 5. even from phones without service: it connects
function shot5({ makeStage }) {
  const sc = st(makeStage, { sky: 0x7fa0c8 }); const ph = bigPhone2((x, w, h, s_ = 1) => callScreen(x, w, h, s_, 0)); ph.position.set(0, 1.5, 0); ph.scale.setScalar(1.5); sc.add(ph);
  const ck = shield(0x2b9a4a); ck.position.set(0.9, 3.0, 0.3); ck.scale.setScalar(0.001); sc.add(ck); guard(ck, 'check');
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const s_ = t > 1.2 ? 2 : 1; if (s_ !== last) { ph.scr.redraw(s_, 0); last = s_; }
    ph.rotation.y = Math.sin(t * 1.5) * 0.12; ck.scale.setScalar(0.001 + easeOut(range(t, 1.3, 1.7)) * 0.3);
    place(c, [0.0, 2.0, 7.4], [0.0, 2.0, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6. the dispatcher may not get your location, and can't call you back
function shot6({ makeStage }) {
  const sc = st(makeStage, { sky: 0xc9d4e4, floor: 0xb9b2a0, wallOn: true, wall: 0xe4dcc6 });
  const dp = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52, hair: 0x2a1a14 }); dp.position.set(-0.8, 0, 0.5); dp.rotation.y = 0.4; sc.add(dp);
  const hs = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 16, Math.PI), mat(0x23262f, 0.5)); hs.position.set(0, 0.28, 0); dp.j.head.add(hs);
  const mp = dynSign(1.5, 1.1, 450, (x, w, h) => { x.fillStyle = '#e6edf5'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9d4e4'; for (let i = 0; i < 6; i++) { x.fillRect(i * 80, 0, 8, h); x.fillRect(0, i * 80, w, 8); } x.fillStyle = '#e8553d'; x.font = 'bold 150px sans-serif'; x.textAlign = 'center'; x.fillText('?', w / 2, h * 0.7); x.fillStyle = '#1d1a24'; x.font = 'bold 30px sans-serif'; x.fillText('LOCATION', w / 2, 60); }, '#e6edf5');
  mp.position.set(0.5, 1.9, 0.4); mp.scale.setScalar(0.8); sc.add(mp);
  const ns = noSign(); ns.position.set(0.4, 0.9, 0.6); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const lab = sign('NO CALLBACK', 1.6, 0.32, { bg: '#e8553d', fg: '#fff', fs: 26 }); lab.position.set(0.0, 3.3, 0.3); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    dp.pose({ torso: [idle(t), 0, 0], rSh: [-1.4, 0, -0.3], rEl: [-1.0, 0, 0], lSh: [-0.3, 0, 0.3] }); dp.face({ eye: 1.0, mouth: 0.1, brow: 0.6, smile: -0.2, look: [0.9, 0.3], blink: blink(t) });
    ns.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)) * 0.3); lab.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)) * 0.8);
    place(c, [0.0, 1.8, 7.4], [0.0, 1.7, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. try anyway, say where you are, call again if it drops
function shot7({ makeStage }) {
  const sc = st(makeStage); const pip = makePip(PIP); pip.position.set(-0.3, 0, 0.6); sc.add(pip); const ph = phone(); ph.position.set(0.0, -0.3, 0.06); ph.rotation.set(0, 0.2, 0.15); pip.j.rEl.add(ph);
  const lab = sign('SAY WHERE YOU ARE', 2.0, 0.32, { bg: '#2b6fd0', fg: '#fff', fs: 20 }); lab.position.set(0.0, 2.7, 0.4); lab.scale.setScalar(0.001); sc.add(lab);
  const rd = sign('CALL AGAIN', 1.4, 0.3, { bg: '#d9a21a', fg: '#1d1a24', fs: 28 }); rd.position.set(0.0, 2.4, 0.4); rd.scale.setScalar(0.001); sc.add(rd);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const up = smooth(range(t, 0.0, 0.4)); pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.1, 0.1], rSh: [-1.1 * up, -0.2, -1.0 * up], rEl: [-2.1 * up, 0, 0], lSh: [-0.1, 0, 0.2] }); pip.face({ eye: 1.1, mouth: 0.1 + Math.max(0, Math.sin(t * 9)) * 0.25, brow: 0.5, smile: 0, look: [0, 0.1], blink: blink(t, 0.2) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 0.65); lab.visible = t < 2.2; rd.scale.setScalar(0.001 + easeOut(range(t, 2.4, 2.8)) * 0.9);
    place(c, [0.0, 1.5, 5.8], [0.0, 1.3, 0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. texting 911 isn't available everywhere: call if you can, text if you can't
function shot8({ makeStage }) {
  const sc = st(makeStage, { sky: 0xc9d4e4, floor: 0xb9b2a0, wallOn: true, wall: 0xe8d8f0 });
  const card = dynSign(2.2, 1.3, 640, (x, w, h, k = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 48px sans-serif'; x.textAlign = 'center'; x.fillText('TEXT TO 911', w / 2, 70); x.font = 'bold 32px sans-serif'; x.fillStyle = '#9fb0d0'; x.fillText('NOT AVAILABLE EVERYWHERE', w / 2, 118); x.fillStyle = k >= 1 ? '#2b9a4a' : '#39404f'; x.fillRect(40, 160, 255, 90); x.fillStyle = k >= 2 ? '#d9a21a' : '#39404f'; x.fillRect(345, 160, 255, 90); x.fillStyle = '#fff'; x.font = 'bold 25px sans-serif'; x.fillText('CALL IF YOU CAN', 168, 215); x.fillText("TEXT IF YOU CAN'T", 472, 215); }, '#20232e');
  card.position.set(0, 2.3, 0); card.scale.setScalar(0.85); sc.add(card);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.8); sc.add(pip); let last = -1; const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const k = t > 3.0 ? 2 : t > 1.2 ? 1 : 0; if (k !== last) { card.redraw(k); last = k; }
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.8, look: [0, 0.8], blink: blink(t) });
    place(c, [0.0, 1.9, 7.4], [0.0, 1.7, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.4, build: shot1 },
  { start: 2.4, end: 4.48, build: shot2 },
  { start: 4.48, end: 7.76, build: shot3 },
  { start: 7.76, end: 13.8, build: shot4 },
  { start: 13.8, end: 15.84, build: shot5 },
  { start: 15.84, end: 19.84, build: shot6 },
  { start: 19.84, end: 25.12, build: shot7 },
  { start: 25.12, end: 31.14, build: shot8 },
];
