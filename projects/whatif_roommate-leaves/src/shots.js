import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, couch, lamp, plant, tv } from './water.js';
import { blink, idle, plight, studio, guard, dynSign, living } from './kit2.js';
import { landlord, paper, desk } from './props_dep.js';
import { doorFrame } from './props_eq.js';

export const CAPTIONS = [
  [0.00, 'Your roommate moves'],
  [0.96, 'out and stops'],
  [1.76, 'paying'],
  [2.64, 'Do you only'],
  [3.28, 'owe your half?'],
  [4.72, 'Most people think'],
  [5.52, 'you only owe'],
  [6.24, 'your share'],
  [7.36, 'They\'re wrong'],
  [8.48, 'If everyone signed'],
  [9.40, 'the lease'],
  [10.16, 'each person can'],
  [11.00, 'be responsible for the'],
  [12.08, 'full rent'],
  [13.12, 'The landlord can'],
  [13.92, 'ask whichever roommate'],
  [15.12, 'stays'],
  [16.00, 'You can try'],
  [16.52, 'to get the money'],
  [17.12, 'back later'],
  [18.12, 'but the landlord'],
  [18.88, 'can still demand'],
  [19.76, 'it now'],
  [20.72, 'So talk to your'],
  [21.80, 'landlord first'],
  [22.80, 'and get any'],
  [23.68, 'replacement in writing'],
  [25.08, 'This is not'],
  [25.84, 'legal advice', 27.18],
];
export const DURATION = 27.38;
export const FADES = [[7.15, 7.3, 7.4, 7.65]];

const BLUE = { shirt: 0x4f74d6, pants: 0x3a3f52 }, GREEN = { shirt: 0x2b9a4a, pants: 0x2a2d3a, hair: 0x2a1a14 }, PINK = { shirt: 0xe87a9a, pants: 0x3a3f52, hair: 0xc99a52 };
const st = (m, o = {}) => studio(m, { sky: 0xbfd6f2, floor: 0xc7a47c, wall: 0xe9e1f0, ...o });
const bill = (txt = '$2,000') => dynSign(1.3, 0.8, 480, (x, w, h, k = 0) => { x.fillStyle = '#fff6d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8553d'; x.fillRect(0, 0, w, 70); x.fillStyle = '#fff'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.fillText('RENT DUE', w / 2, 52); x.fillStyle = '#1d1a24'; x.font = 'bold 120px sans-serif'; x.fillText(txt, w / 2, 210); if (k) { x.setLineDash([14, 10]); x.strokeStyle = '#e8553d'; x.lineWidth = 8; x.beginPath(); x.moveTo(w / 2, 80); x.lineTo(w / 2, h - 10); x.stroke(); } }, '#fff6d6');
const box = () => { const g = new THREE.Group(); g.add(at(rbox(0.6, 0.5, 0.5, mat(0xc9a46c, 0.8), 0.04), 0, 0.25, 0)); g.add(at(rbox(0.62, 0.05, 0.12, mat(0xe9d8b0, 0.7), 0.01), 0, 0.5, 0)); return g; };

// 1. FRAME 1: the roommate carries a box out the door while the rent bill slams down in front of the one who stays
function shot1({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const df = doorFrame({ withWall: false }); df.position.set(1.2, 0, -3.3); df.door.rotation.y = -1.9; sc.add(df);
  const rm = makePip(GREEN); sc.add(rm); const bx = box(); rm.j.lEl.add(bx); bx.position.set(0, -0.3, 0.3); bx.scale.setScalar(0.8);
  const me = makePip(BLUE); me.position.set(-0.7, 0, 0.2); sc.add(me); const bl = bill(); bl.position.set(0, 4, 0.8); sc.add(bl);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const u = easeInOut(range(t, 0.0, 2.3)); rm.position.set(lerp(-0.2, 1.2, u), 0, lerp(-1.0, -3.0, u)); rm.rotation.y = lerp(1.2, Math.PI, u);
    rm.pose({ ...walkPose(t * 8, 0.45, 0.1), lSh: [-1.3, 0, 0.2], rSh: [-1.3, 0, -0.2] }); rm.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.6, look: [0.5, 0], blink: blink(t) });
    const d = easeIn(range(t, 0.1, 0.55)); bl.position.y = lerp(3.3, 1.9, d); bl.rotation.z = lerp(0.3, 0.0, d); bl.scale.setScalar(1.0 + Math.sin(range(t, 0.55, 0.8) * Math.PI) * 0.08);
    me.pose({ torso: [idle(t), 0, 0], head: [0, 0.4, 0], lSh: [-0.5, 0, 0.5], rSh: [-0.5, 0, -0.5] }); me.face({ eye: 1.5, mouth: 0.4, brow: 1, smile: -0.5, look: [0.9, 0.5], blink: 0 });
    place(c, [0.0, 1.8, lerp(7.6, 6.8, easeOut(range(t, 0, 2.0)))], [0.2, 1.7, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. do you only owe your half? the bill is split down the middle with a question mark
function shot2({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const bl = bill(); bl.position.set(0, 2.1, 0.4); bl.scale.setScalar(1.0); sc.add(bl); const me = makePip(BLUE); me.position.set(0, 0, 1.0); sc.add(me);
  const hf = sign('1/2 ?', 0.9, 0.4, { bg: '#ffd028', fg: '#1d1a24', fs: 70 }); hf.position.set(0.0, 3.2, 0.5); hf.scale.setScalar(0.001); sc.add(hf);
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const k = t > 0.5 ? 1 : 0; if (k !== last) { bl.redraw(k); last = k; }
    me.pose({ torso: [idle(t), 0, 0], head: [0, 0, 0.1], lSh: [-0.3, 0, 0.35], rSh: [-1.0, 0, -0.5], rEl: [-1.0, 0, 0] }); me.face({ eye: 1.2, mouth: 0, brow: 0.7, smile: -0.2, look: [0, 0.8], blink: blink(t) });
    hf.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 0.8);
    place(c, [0.0, 1.9, 6.4], [0.0, 1.8, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. most people think you only owe your share (smug, holding half a bill)
function shot3({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const me = makePip(BLUE); me.position.set(0, 0, 0.8); sc.add(me); const half = bill('$1,000'); half.scale.setScalar(0.55); sc.add(half);
  const ck = shield(0x2b9a4a); ck.position.set(0.5, 2.1, 0.5); ck.scale.setScalar(0.001); sc.add(ck); guard(ck, 'check');
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], rSh: [-1.3, 0, -0.2], rEl: [-0.5, 0, 0], lSh: [-0.3, 0, 0.35] }); me.face({ eye: 1.0, mouth: 0, brow: -0.4, smile: 0.9, look: [0.4, 0.2], blink: blink(t) });
    half.position.set(-0.25, 1.2, 1.2); half.rotation.y = 0.3;
    ck.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)) * 0.25);
    place(c, [0.0, 1.5, 5.6], [0.0, 1.2, 0.8]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. but if everyone signed the lease: a lease with two signatures
function shot4({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const ls = dynSign(1.6, 2.0, 480, (x, w, h, k = 0) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1a24'; x.font = 'bold 56px sans-serif'; x.textAlign = 'center'; x.fillText('LEASE', w / 2, 84); x.fillStyle = '#c9ced8'; for (let i = 0; i < 7; i++) x.fillRect(50, 130 + i * 38, w - 100, 10); x.fillStyle = '#2b6fd0'; x.font = 'italic bold 52px cursive'; if (k >= 1) x.fillText('You', 130, 470); x.fillStyle = '#2b9a4a'; if (k >= 2) x.fillText('Roommate', 340, 470); x.fillStyle = '#1d1a24'; x.fillRect(70, 478, 160, 4); x.fillRect(260, 478, 160, 4); }, '#fffdf2');
  ls.position.set(0, 2.2, 0.2); sc.add(ls); let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const k = t > 1.7 ? 2 : t > 0.6 ? 1 : 0; if (k !== last) { ls.redraw(k); last = k; }
    ls.rotation.z = Math.sin(t * 1.5) * 0.01;
    place(c, [0.0, 2.2, 6.6], [0.0, 2.2, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5. each person can be responsible for the full rent: both names point at the full bill
function shot5({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const bl = bill(); bl.position.set(0, 2.6, 0.3); bl.scale.setScalar(1.0); sc.add(bl);
  const me = makePip(BLUE); me.position.set(-1.0, 0, 1.2); me.rotation.y = 0.3; sc.add(me); const rm = makePip(GREEN); rm.position.set(1.0, 0, 1.2); rm.rotation.y = -0.3; sc.add(rm);
  const fl = sign('FULL RENT', 1.3, 0.34, { bg: '#e8553d', fg: '#fff', fs: 40 }); fl.position.set(0.0, 3.8, 0.4); fl.scale.setScalar(0.001); sc.add(fl);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], rSh: [-2.5, 0, -0.5], lSh: [-0.3, 0, 0.3] }); me.face({ eye: 1.2, mouth: 0, brow: 0.5, smile: -0.2, look: [0.3, 0.9], blink: blink(t) });
    rm.pose({ torso: [idle(t), 0, 0], lSh: [-2.5, 0, 0.5], rSh: [-0.3, 0, -0.3] }); rm.face({ eye: 1.2, mouth: 0, brow: 0.5, smile: -0.2, look: [-0.3, 0.9], blink: blink(t, 1) });
    fl.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)) * 0.8);
    place(c, [0.0, 2.2, 7.4], [0.0, 2.0, 0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. the landlord can ask whichever roommate stays
function shot6({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const ll = landlord(); ll.position.set(1.0, 0, 0.8); ll.rotation.y = -0.6; sc.add(ll); const me = makePip(BLUE); me.position.set(-1.0, 0, 0.8); me.rotation.y = 0.5; sc.add(me);
  const lab = sign('PAY THE FULL RENT', 2.0, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 20 }); lab.position.set(0.0, 2.6, 0.5); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    ll.pose({ torso: [idle(t), 0, 0], rSh: [-1.5, 0, -0.1], lSh: [-0.2, 0, 0.3] }); ll.face({ eye: 1.0, mouth: 0.1, brow: -0.6, smile: -0.2, look: [-0.8, 0], blink: blink(t) });
    me.pose({ torso: [idle(t), 0, 0], lSh: [-0.6, 0, 0.5], rSh: [-0.6, 0, -0.5], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0] }); me.face({ eye: 1.3, mouth: 0.2, brow: 0.9, smile: -0.5, look: [0.8, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.2)) * 0.75);
    place(c, [0.0, 1.6, 6.8], [0.0, 1.4, 0.8]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. recover it from the roommate later, but the landlord can still demand it now
function shot7({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const me = makePip(BLUE); me.position.set(0, 0, 1.0); sc.add(me);
  const now = sign('LANDLORD: NOW', 1.6, 0.34, { bg: '#e8553d', fg: '#fff', fs: 24 }); now.position.set(-0.3, 2.2, 0.5); now.scale.setScalar(0.001); sc.add(now);
  const later = sign('ROOMMATE: LATER', 1.8, 0.34, { bg: '#5a6272', fg: '#fff', fs: 22 }); later.position.set(0.3, 2.9, 0.5); later.scale.setScalar(0.001); sc.add(later);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], lSh: [-1.4 * smooth(range(t, 0.3, 0.7)), 0, 0.9], rSh: [-1.4 * smooth(range(t, 2.4, 2.8)), 0, -0.9] }); me.face({ eye: 1.1, mouth: 0, brow: 0.5, smile: -0.1, look: [Math.sin(t * 1.5) * 0.8, 0.3], blink: blink(t) });
    now.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.6); later.scale.setScalar(0.001 + easeOut(range(t, 2.2, 2.6)) * 0.6);
    place(c, [0.0, 1.8, 7.4], [0.0, 1.8, 0.8]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. talk to the landlord first; get any replacement in writing (three people sign one paper)
function shot8({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const dk = desk(); dk.position.set(0, 0, -0.4); sc.add(dk);
  const pp = paper(); pp.position.set(0.0, 0.82, -0.4); pp.rotation.x = -Math.PI / 2; pp.scale.setScalar(1.4); sc.add(pp);
  const ps = [[-1.6, GREEN], [-0.4, PINK], [0.8, BLUE]].map(([x, o], i) => { const p = makePip(o); p.position.set(x, 0, 0.9); p.rotation.y = x < -1 ? 0.4 : x > 0 ? -0.2 : 0.1; sc.add(p); return p; });
  const ll = landlord(); ll.position.set(1.7, 0, 0.0); ll.rotation.y = -0.5; sc.add(ll);
  const lab = sign('IN WRITING', 1.3, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 36 }); lab.position.set(0.0, 2.9, -0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    ps.forEach((p, i) => { const w = Math.sin(t * 10 + i) * 0.1; p.pose({ torso: [0.1, 0, 0], rSh: [-0.9 + w, 0, -0.2], rEl: [-0.5, 0, 0], lSh: [-0.3, 0, 0.3] }); p.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.7, look: [0, -0.5], blink: blink(t, i) }); });
    ll.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); ll.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.5, look: [0, -0.4], blink: blink(t, 2) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.2)) * 0.8);
    place(c, [0.0, 2.0, 7.4], [0.0, 1.2, -0.2]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 9. this is not legal advice
function shot9({ makeStage }) {
  const sc = st(makeStage, { wallOn: true }); const me = makePip(BLUE); me.position.set(0, 0, 0.8); sc.add(me);
  const lab = sign('NOT LEGAL ADVICE', 1.9, 0.36, { bg: '#1c2230', fg: '#ffd028', fs: 22 }); lab.position.set(0.0, 2.6, 0.4); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] }); me.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.8, look: [0, 0.2], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.5)) * 0.8);
    place(c, [0.0, 1.6, 6.6], [0.0, 1.5, 0.8]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.64, build: shot1 },
  { start: 2.64, end: 4.72, build: shot2 },
  { start: 4.72, end: 7.36, build: shot3 },
  { start: 7.36, end: 10.16, build: shot4 },
  { start: 10.16, end: 13.12, build: shot5 },
  { start: 13.12, end: 16.0, build: shot6 },
  { start: 16.0, end: 20.72, build: shot7 },
  { start: 20.72, end: 25.08, build: shot8 },
  { start: 25.08, end: 27.38, build: shot9 },
];
