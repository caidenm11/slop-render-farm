import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { landlord, paper, moneyBag } from './props_dep.js';
import { doorFrame } from './props_eq.js';
import { stopHand } from './props_co.js';

export const CAPTIONS = [
  [0.00, 'Your landlord taped'],
  [1.00, 'a note to your door'],
  [2.48, 'out in three days'],
  [4.16, 'Do you have'],
  [4.52, 'to leave?'],
  [5.84, 'Most people think'],
  [6.48, 'a note is enough'],
  [8.00, 'They\'re wrong'],
  [9.20, 'In Washington State'],
  [10.40, 'a landlord can\'t'],
  [11.76, 'remove or lock'],
  [12.48, 'out a tenant'],
  [13.28, 'without a court'],
  [14.00, 'order'],
  [14.56, 'If they do'],
  [15.68, 'you may be'],
  [16.16, 'able to get'],
  [16.72, 'back in and recover'],
  [17.76, 'damages'],
  [18.80, 'A note isn\'t'],
  [19.68, 'a court order'],
  [20.88, 'Keep it'],
  [21.52, 'photograph it'],
  [22.32, 'and get local'],
  [23.12, 'tenant advice fast'],
  [24.64, 'because rules vary'],
  [26.00, 'This is not'],
  [26.88, 'legal advice', 27.98],
];
export const DURATION = 28.18;
export const FADES = [[7.85, 8.0, 8.1, 8.35]];

const BLUE = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0xd9d2e4, floor: 0xb59673, wall: 0xe4dcc6, ...o });
const hall = (sc) => { const df = doorFrame({ withWall: false }); df.position.set(0, 0, -3.0); df.door.rotation.y = 0; df.scale.setScalar(1.25); sc.add(df); return df; };
const note = (t3 = 'OUT IN 3 DAYS') => dynSign(1.0, 1.1, 400, (x, w, h) => { x.fillStyle = '#fff6b0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1a24'; x.font = 'bold 76px sans-serif'; x.textAlign = 'center'; x.fillText('OUT IN', w / 2, 140); x.font = 'bold 150px sans-serif'; x.fillStyle = '#e8553d'; x.fillText('3', w / 2, 290); x.fillStyle = '#1d1a24'; x.font = 'bold 76px sans-serif'; x.fillText('DAYS', w / 2, 380); }, '#fff6b0');

// 1. FRAME 1: the landlord slaps a big "OUT IN 3 DAYS" note on the door; it bangs, the door shakes, he stalks off
function shot1({ makeStage }) {
  const sc = st(makeStage); const df = hall(sc); const nt = note(); nt.scale.setScalar(1.0); sc.add(nt);
  const ll = landlord(); sc.add(ll); const me = makePip(BLUE); me.position.set(1.6, 0, 1.2); me.rotation.y = -0.6; sc.add(me);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const s = easeIn(range(t, 0.0, 0.3)); nt.position.set(lerp(-1.0, 0.0, s), lerp(2.6, 1.8, s), lerp(2.6, -2.7, s)); nt.rotation.z = lerp(0.6, -0.03, s);
    const hit = range(t, 0.3, 0.6); const thud = Math.sin(hit * Math.PI) * (1 - hit); df.position.x = Math.sin(t * 60) * 0.03 * thud * 3; df.door.rotation.y = 0;
    ll.position.set(lerp(-0.9, -3.0, easeIn(range(t, 0.5, 1.6))), 0, 1.2); ll.rotation.y = lerp(0.3, 1.5, smooth(range(t, 0.4, 0.8)));
    ll.pose({ ...walkPose(t * 9, 0.5 * smooth(range(t, 0.7, 0.9)), 0.4), rSh: [-1.6 * (1 - smooth(range(t, 0.35, 0.6))), 0, -0.2] }); ll.face({ eye: 0.9, mouth: 0, brow: -0.8, smile: -0.4, look: [-0.6, 0], blink: 0 });
    me.pose({ torso: [idle(t), 0, 0], lSh: [-0.5, 0, 0.6], rSh: [-0.5, 0, -0.6] }); me.face({ eye: 1.5, mouth: 0.4, brow: 1, smile: -0.5, look: [-0.8, 0.3], blink: 0 });
    place(c, [0.3 + shake(t, 3, 1)[0] * thud * 5, 1.9, lerp(7.2, 6.0, easeOut(range(t, 0, 2.5)))], [0.0, 1.8, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. do you have to leave? pip reads the note
function shot2({ makeStage }) {
  const sc = st(makeStage); const df = hall(sc); const nt = note(); nt.position.set(0, 1.8, -2.7); nt.scale.setScalar(0.8); sc.add(nt);
  const me = makePip(BLUE); me.position.set(0.0, 0, 0.6); me.rotation.y = Math.PI; sc.add(me);
  const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(0.7, 2.3, -1.5); q.scale.setScalar(0.001); sc.add(q);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], head: [-0.15, 0, 0.1], lSh: [-0.3, 0, 0.35], rSh: [-0.3, 0, -0.35] }); me.face({ eye: 1.2, mouth: 0, brow: 0.8, smile: -0.3, look: [0, 0.5], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)) * 0.45);
    place(c, [0.0, 1.8, 5.2], [0.0, 1.6, -1.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. most people think a note is enough: pip meekly packs a box
function shot3({ makeStage }) {
  const sc = st(makeStage); const me = makePip(BLUE); me.position.set(0, 0, 0.6); sc.add(me);
  const bx = at(rbox(0.7, 0.5, 0.5, mat(0xc9a46c, 0.8), 0.05), 0.9, 0.25, 0.6); sc.add(bx);
  const lab = sign('A NOTE IS ENOUGH?', 1.9, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 20 }); lab.position.set(0.0, 2.3, 0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [0.2, 0, 0], head: [0.2, 0.3, 0], rSh: [-1.3 + Math.sin(t * 5) * 0.15, 0, -0.2], lSh: [-1.0, 0, 0.2] }); me.face({ eye: 1.0, mouth: 0, brow: 0.5, smile: -0.4, look: [0.9, -0.7], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.6);
    place(c, [0.0, 1.5, 7.2], [0.3, 1.1, 0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. but in Washington State a landlord needs a court order: the key stops at a stop hand; a COURT ORDER paper stands in front
function shot4({ makeStage }) {
  const sc = st(makeStage); const df = hall(sc); const ll = landlord(); ll.position.set(-1.3, 0, 0.8); ll.rotation.y = 0.5; sc.add(ll);
  const sh = stopHand(); sh.position.set(0.5, 1.7, -2.6); sh.scale.setScalar(0.9); sc.add(sh);
  const co = dynSign(1.0, 1.3, 400, (x, w, h) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1a24'; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.fillText('COURT', w / 2, 90); x.fillText('ORDER', w / 2, 150); x.fillStyle = '#c9ced8'; for (let i = 0; i < 5; i++) x.fillRect(50, 200 + i * 40, w - 100, 10); x.fillStyle = '#2b6fd0'; x.beginPath(); x.arc(300, 430, 44, 0, 7); x.fill(); }, '#fffdf2');
  co.position.set(0.9, 1.5, 0.4); co.scale.setScalar(0.5); sc.add(co);
  const wa = sign('WASHINGTON STATE', 1.9, 0.32, { bg: '#1c2230', fg: '#ffd028', fs: 20 }); wa.position.set(0.0, 3.4, -1.0); wa.scale.setScalar(0.001); sc.add(wa);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const k = smooth(range(t, 0.6, 1.2)); ll.pose({ torso: [idle(t), 0, 0], rSh: [-1.5, 0, -0.2], lSh: [-0.2, 0, 0.3] }); ll.face({ eye: 1.0, mouth: 0, brow: -0.7, smile: -0.3, look: [0.8, 0.1], blink: blink(t) });
    sh.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)) * 0.9); wa.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.8); co.scale.setScalar(0.001 + k * 0.5);
    place(c, [0.0, 2.0, 8.2], [0.0, 1.9, -0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5. if they do, you may be able to get back in and recover damages
function shot5({ makeStage }) {
  const sc = st(makeStage); const df = hall(sc); df.door.rotation.y = -1.6; const me = makePip(BLUE); sc.add(me); const ll = landlord(); ll.position.set(1.6, 0, 1.0); ll.rotation.y = -0.6; sc.add(ll);
  const bag = moneyBag(); sc.add(bag); const lab = sign('BACK IN + DAMAGES', 1.9, 0.32, { bg: '#2b9a4a', fg: '#fff', fs: 20 }); lab.position.set(0.0, 3.4, -1.0); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const u = easeInOut(range(t, 0.2, 1.8)); me.position.set(lerp(-1.6, 0.0, u), 0, lerp(1.4, -2.0, u)); me.rotation.y = lerp(0.0, Math.PI, 0.0) + (u > 0.7 ? 0 : 0); me.pose({ ...walkPose(t * 8, 0.45 * (1 - range(t, 1.6, 1.8)), 0.3) }); me.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.8, look: [0, 0], blink: blink(t) });
    ll.pose({ torso: [idle(t), 0, 0], rSh: [-1.0, 0, -0.5], lSh: [-0.2, 0, 0.3] }); ll.face({ eye: 1.0, mouth: 0.1, brow: 0.5, smile: -0.4, look: [-0.6, 0], blink: blink(t) });
    const f = easeInOut(range(t, 2.0, 3.2)); bag.position.set(lerp(1.3, 0.2, f), 0.8 + Math.sin(f * Math.PI) * 0.5, lerp(1.0, 0.7, f)); bag.scale.setScalar(0.7);
    lab.scale.setScalar(0.001 + easeOut(range(t, 2.2, 2.6)) * 0.8);
    place(c, [0.0, 2.0, 8.2], [0.0, 1.8, -0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. a note isn't a court order: NOTE (X) beside COURT ORDER (check)
function shot6({ makeStage }) {
  const sc = st(makeStage); const n1 = note(); n1.position.set(-0.6, 1.9, 0); n1.scale.setScalar(0.55); sc.add(n1);
  const co = dynSign(1.0, 1.3, 400, (x, w, h) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1a24'; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.fillText('COURT', w / 2, 90); x.fillText('ORDER', w / 2, 150); x.fillStyle = '#c9ced8'; for (let i = 0; i < 5; i++) x.fillRect(50, 200 + i * 40, w - 100, 10); }, '#fffdf2');
  co.position.set(0.6, 1.9, 0); co.scale.setScalar(0.55); sc.add(co);
  const ns = noSign(); ns.position.set(-0.6, 1.9, 0.4); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no'); const ck = shield(0x2b9a4a); ck.position.set(0.6, 1.9, 0.5); ck.scale.setScalar(0.001); sc.add(ck); guard(ck, 'ck');
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.3); ck.scale.setScalar(0.001 + easeOut(range(t, 1.2, 1.6)) * 0.25);
    place(c, [0.0, 1.9, 6.8], [0.0, 1.9, 0.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. keep it, photograph it, get local tenant advice
function shot7({ makeStage }) {
  const sc = st(makeStage); const df = hall(sc); const nt = note(); nt.position.set(0, 1.8, -2.7); nt.scale.setScalar(0.8); sc.add(nt);
  const me = makePip(BLUE); me.position.set(-0.8, 0, 0.8); me.rotation.y = 0.4; sc.add(me); const ph = phone(); ph.position.set(0, -0.3, 0.1); ph.rotation.set(Math.PI / 2, 0, 0); me.j.rEl.add(ph);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false })); fl.position.set(0, 1.8, -2.55); sc.add(fl);
  const adv = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52, hair: 0x2a1a14 }); adv.position.set(1.6, 0, 0.8); adv.rotation.y = -0.4; sc.add(adv);
  const lab = sign('TENANT ADVICE', 1.5, 0.32, { bg: '#2b6fd0', fg: '#fff', fs: 24 }); lab.position.set(0.9, 2.4, 0.8); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], rSh: [-1.5, 0.3, -0.2], rEl: [-0.3, 0, 0], lSh: [-0.3, 0, 0.3] }); me.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.5, look: [0.9, 0.3], blink: blink(t) });
    const f = [0.6, 1.4].reduce((m, s) => Math.max(m, t > s && t < s + 0.2 ? 1 - (t - s) / 0.2 : 0), 0); fl.material.opacity = f * 0.9;
    adv.pose({ torso: [idle(t), 0, 0], rSh: [-1.3, 0, -0.4], lSh: [-0.3, 0, 0.3] }); adv.face({ eye: 1.0, mouth: 0.1, brow: -0.2, smile: 0.7, look: [-0.5, 0], blink: blink(t, 1) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)) * 0.6);
    place(c, [0.3, 1.8, 8.0], [0.2, 1.5, -0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. rules vary; not legal advice
function shot8({ makeStage }) {
  const sc = st(makeStage); const me = makePip(BLUE); me.position.set(0, 0, 0.8); sc.add(me);
  const l1 = sign('RULES VARY BY STATE', 2.0, 0.32, { bg: '#2b6fd0', fg: '#fff', fs: 19 }); l1.position.set(0.0, 2.7, 0.4); l1.scale.setScalar(0.001); sc.add(l1);
  const l2 = sign('NOT LEGAL ADVICE', 1.9, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 22 }); l2.position.set(0.0, 2.2, 0.4); l2.scale.setScalar(0.001); sc.add(l2);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    me.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] }); me.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.6, look: [0, 0.3], blink: blink(t) });
    l1.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)) * 0.8); l2.scale.setScalar(0.001 + easeOut(range(t, 1.5, 1.9)) * 0.8);
    place(c, [0.0, 1.6, 7.0], [0.0, 1.5, 0.8]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 4.16, build: shot1 },
  { start: 4.16, end: 5.84, build: shot2 },
  { start: 5.84, end: 9.2, build: shot3 },
  { start: 9.2, end: 14.56, build: shot4 },
  { start: 14.56, end: 18.8, build: shot5 },
  { start: 18.8, end: 20.88, build: shot6 },
  { start: 20.88, end: 24.64, build: shot7 },
  { start: 24.64, end: 28.18, build: shot8 },
];
