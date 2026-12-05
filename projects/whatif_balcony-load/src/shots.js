import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, laptop, envelope, emailTex, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { balcony, beam, hardHat, clipboard, probe, building } from './props_balc.js';

export const CAPTIONS = [
  [0.00, 'How many people'],
  [0.72, 'can your balcony'],
  [1.52, 'hold at the'],
  [2.10, 'party?'],
  [3.28, 'Most people think'],
  [3.92, 'a balcony is just'],
  [4.96, 'an outdoor floor'],
  [6.48, 'But weather can'],
  [7.52, 'quietly rot the wood'],
  [8.88, 'and rust the metal'],
  [10.24, 'inside'],
  [10.56, 'where you can\'t'],
  [11.12, 'see it'],
  [12.00, 'That\'s why California'],
  [13.36, 'requires inspections'],
  [14.16, 'of balconies'],
  [14.96, 'on buildings'],
  [15.68, 'with three or more'],
  [16.96, 'units'],
  [17.84, 'Inspectors look'],
  [18.52, 'for decay'],
  [19.36, 'corrosion and hidden'],
  [20.72, 'water damage'],
  [21.92, 'So don\'t crowd'],
  [22.80, 'it'],
  [23.52, 'Watch for soft'],
  [24.48, 'wood'],
  [25.28, 'rust'],
  [25.60, 'or a wobbly'],
  [26.48, 'rail'],
  [26.96, 'and report problems'],
  [27.84, 'to your landlord'],
  [28.72, 'in writing', 29.74],
];
export const DURATION = 29.94;
export const FADES = [[6.2, 6.35, 6.45, 6.7]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o) => studio(m, { sky: 0xbfd6f2, floor: 0x7aa86a, wall: 0xe6dcc8, wallOn: false, ...o });
function partyHat(p, col = 0xe8553d) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.4, 14), mat(col, 0.6)); h.position.set(0, 0.62, 0); p.j.head.add(h); }
const balloon = (col) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat(col, 0.4)); b.scale.y = 1.2; b.position.y = 0.4; g.add(b); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.9, 4), mat(0xffffff, 0.5)), 0, -0.2, 0)); return g; };

// 1. ECU party face, balloons behind
function shot1({ makeStage }) {
  const sc = st(makeStage, { wallOn: true, wall: 0xe8d8f0 });
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip); partyHat(pip);
  const bl = [0xe8553d, 0xffd028, 0x3d8bff].map((c, i) => { const b = balloon(c); b.position.set(-0.7 + i * 0.7, 1.4 + i * 0.2, -1.4); sc.add(b); return b; });
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    bl.forEach((b, i) => { b.position.y = 1.4 + i * 0.2 + Math.sin(t * 1.5 + i) * 0.08; });
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0, Math.sin(t * 3) * 0.04], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.3, mouth: 0.2, brow: 0.5, smile: 0.8, look: [0.5, 0.3], blink: blink(t, 0.5) });
    place(c, [0.0 + shake(t, 1.2, 2)[0], 1.3, lerp(3.4, 2.8, easeOut(range(t, 0, 1.2)))], [0.0, 1.3, 0.4]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}
// 2. a balcony is just an outdoor floor: pip strolls from the room onto the balcony
function shot2({ makeStage }) {
  const sc = st(makeStage);
  const fl = at(rbox(3.6, 0.14, 2.6, mat(0xc7a47c, 0.8), 0.03), -1.8, -0.07, 0.6); sc.add(fl);
  const wallM = mat(0xe6dcc8, 0.9); sc.add(at(rbox(0.2, 2.6, 2.6, wallM, 0.03), 0.0, 1.3, 0.6)); // dividing wall w/ door gap handled by gap below
  sc.remove(sc.children[sc.children.length - 1]);
  sc.add(at(rbox(0.2, 0.5, 1.2, wallM, 0.03), 0, 2.35, 0.6), at(rbox(0.2, 2.6, 0.7, wallM, 0.03), 0, 1.3, -0.35), at(rbox(0.2, 2.6, 0.7, wallM, 0.03), 0, 1.3, 1.55));
  const bc = balcony(); bc.rotation.y = -Math.PI / 2; bc.position.set(0.1, 0, 0); sc.add(bc);
  const lab = sign('= FLOOR?', 1.3, 0.35, { bg: '#ffd028', fg: '#1d1a24', fs: 46 }); lab.position.set(0.3, 2.5, 0.8); lab.scale.setScalar(0.001); sc.add(lab);
  const pip = makePip(PIP); sc.add(pip);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const u = range(t, 0.3, 2.6); pip.position.set(lerp(-1.4, 1.3, easeInOut(u)), 0, 0.6); pip.rotation.y = Math.PI / 2;
    pip.pose({ ...walkPose(t * 7, 0.4 * (1 - range(t, 2.4, 2.7)), 0.3) }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.7, look: [0.5, 0], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.2)) * 0.8); lab.position.y = 2.5 + Math.sin(t * 3) * 0.03;
    place(c, [0.0, 2.2, 7.4], [0.0, 1.0, 0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. but weather quietly rots the wood and rusts the metal inside, where you can't see it
function shot3({ makeStage }) {
  const sc = st(makeStage, { sky: 0x7f8fa8, wallOn: true, wall: 0x9aa3b8 });
  const bm = beam(); bm.position.set(0, 1.5, 0); bm.rotation.y = -0.35; bm.scale.setScalar(0.62); sc.add(bm); guard(bm, 'beam');
  const rain = new THREE.Group(); const dm = new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.8, toneMapped: false });
  const ds = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.2, 0.015), dm); d.userData = { x: -1.3 + (i * 0.37) % 2.6, z: -0.5 + (i * 0.23) % 1.0, ph: (i * 0.173) % 1 }; rain.add(d); ds.push(d); } sc.add(rain);
  const hid = sign('HIDDEN', 1.2, 0.35, { bg: '#e8553d', fg: '#fff', fs: 56 }); hid.position.set(0.0, 2.7, 0.5); hid.scale.setScalar(0.001); sc.add(hid);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    ds.forEach(d => { const f = (t * 1.6 + d.userData.ph) % 1; d.position.set(d.userData.x, 3.0 - f * 1.4, d.userData.z); });
    bm.set(smooth(range(t, 1.6, 2.8)), smooth(range(t, 2.4, 5.2)));
    hid.scale.setScalar(0.001 + easeOut(range(t, 4.2, 4.6))); bm.rotation.y = -0.35 + Math.sin(t * 0.5) * 0.1;
    place(c, [0.0, 1.8, lerp(6.2, 5.2, easeInOut(range(t, 0, 5.5)))], [0.0, 1.5, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 4. California requires inspections on buildings with three or more units
function shot4({ makeStage }) {
  const sc = st(makeStage);
  const bd = building(3); bd.position.set(0, 0, -1.0); sc.add(bd);
  const ins = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52 }); hardHat(ins); ins.position.set(-0.4, 0, 2.2); sc.add(ins);
  const cb = clipboard(); cb.position.set(0, -0.3, 0.12); ins.j.lEl.add(cb);
  const ca = sign('CALIFORNIA', 1.5, 0.32, { bg: '#1c2230', fg: '#ffd028', fs: 36 }); ca.position.set(0, 9.4, 0.0); ca.scale.setScalar(1.8); sc.add(ca);
  const u3 = sign('3+ UNITS', 1.3, 0.32, { bg: '#2b6fd0', fg: '#fff', fs: 40 }); u3.position.set(0, 8.5, 0.0); u3.scale.setScalar(0.001); sc.add(u3);
  const cks = bd.balc.map((b, i) => { const k = shield(0x2b9a4a); k.position.set(b.position.x, b.position.y + 1.0, 0.4); k.scale.setScalar(0.001); sc.add(k); return k; });
  const c = cam(46);
  return { scene: sc, camera: c, update(t) {
    ins.pose({ torso: [idle(t), 0, 0], lSh: [-1.2, 0, 0.2], lEl: [-1.0, 0, 0], rSh: [-1.9, 0, -0.2] }); ins.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.5, look: [0.2, 0.9], blink: blink(t) });
    u3.scale.setScalar(0.001 + easeOut(range(t, 3.2, 3.6)) * 1.8);
    cks.forEach((k, i) => k.scale.setScalar(0.001 + easeOut(range(t, 1.0 + i * 0.7, 1.4 + i * 0.7)) * 0.4));
    place(c, [0.0, 4.8, 17.5], [0.0, 4.3, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5. inspectors look for decay, corrosion and hidden water damage
function shot5({ makeStage }) {
  const sc = st(makeStage, { wallOn: true, wall: 0x9aa3b8 });
  const bm = beam(); bm.position.set(0, 1.5, 0); bm.scale.setScalar(0.62); bm.set(0.9, 1.0); sc.add(bm); guard(bm, 'beam');
  const pb = probe(); sc.add(pb);
  const mg = new THREE.Group(); mg.add(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 8, 24), mat(0x39404f, 0.5))); mg.add(new THREE.Mesh(new THREE.CircleGeometry(0.23, 24), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, toneMapped: false }))); sc.add(mg);
  const tags = [['DECAY', -0.7, '#7a4a24'], ['CORROSION', 0.0, '#c0583f'], ['WATER DAMAGE', 0.7, '#2b6fd0']].map(([tx, x, col], i) => { const s = sign(tx, tx.length > 9 ? 1.6 : 1.1, 0.3, { bg: col, fg: '#fff', fs: tx.length > 9 ? 26 : 34 }); s.position.set(0, 2.9 - i * 0.0, 0.3); s.userData.i = i; s.scale.setScalar(0.001); sc.add(s); return s; });
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const phase = t < 1.5 ? 0 : t < 3.0 ? 1 : 2; const tx = [-0.6, 0.0, 0.6][phase];
    mg.position.set(lerp(mg.position.x, tx, 0.1), 1.9, 0.5); pb.position.set(-0.4 + (phase === 0 ? 0 : 0), 1.2 + Math.sin(t * 8) * 0.02 * (phase === 0 ? 1 : 0), 0.4); pb.rotation.z = 0.3;
    tags.forEach((s, i) => { const on = t > i * 1.5 + 0.2; s.scale.setScalar(on ? 0.001 + easeOut(range(t, i * 1.5 + 0.2, i * 1.5 + 0.55)) : 0.001); s.position.y = 2.9 + (i === phase ? 0 : -0.0); s.visible = i === phase; });
    place(c, [0.0, 1.7, 6.0], [0.0, 1.6, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6. so don't crowd it
function shot6({ makeStage }) {
  const sc = st(makeStage, { wallOn: true, wall: 0xe6dcc8 });
  const bc = balcony(); bc.position.set(0, 0.0, -1.0); sc.add(bc);
  const cols = [0x4f74d6, 0xe8553d, 0xffb02e, 0x4fb25a, 0xb86ad9, 0x35c3a8, 0xff7aa8, 0x6f9bd6];
  const crowd = cols.map((cl, i) => { const p = makePip({ shirt: cl, pants: 0x3a3f52 }); p.position.set(-0.9 + (i % 4) * 0.6, 0, -0.7 + Math.floor(i / 4) * 0.5); p.scale.setScalar(0.8); sc.add(p); return p; });
  const ns = noSign(); ns.position.set(0, 2.5, 0.2); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    crowd.forEach((p, i) => { p.pose({ torso: [idle(t + i), 0, 0], lSh: [-0.4, 0, 0.3 + Math.sin(t * 4 + i) * 0.5], rSh: [-0.4, 0, -0.3 - Math.sin(t * 4 + i) * 0.5] }); p.face({ eye: 1.0, mouth: 0.2, smile: 0.8, blink: blink(t, i) }); p.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.04; });
    bc.position.y = Math.sin(t * 12) * 0.01 * smooth(range(t, 0.4, 1.0));
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.1)) * 0.8);
    place(c, [0.0, 1.8, 6.8], [0.0, 1.2, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 7. watch for soft wood, rust, or a wobbly rail
function shot7({ makeStage }) {
  const sc = st(makeStage, { wallOn: true, wall: 0xe6dcc8 });
  const bc = balcony(); bc.position.set(0, 0.0, -1.2); sc.add(bc);
  const pip = makePip(PIP); pip.position.set(0.5, 0, -0.5); pip.rotation.y = -0.6; sc.add(pip);
  const mk = (tx, col, fs = 34) => { const s = sign(tx, tx.length > 8 ? 1.5 : 1.1, 0.3, { bg: col, fg: '#fff', fs }); s.position.set(0, 2.6, 0.2); s.scale.setScalar(0.001); sc.add(s); return s; };
  const s1 = mk('SOFT WOOD', '#7a4a24', 26), s2 = mk('RUST', '#c0583f', 44), s3 = mk('WOBBLY RAIL', '#2b6fd0', 24);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const ph = t < 1.75 ? 0 : t < 2.08 ? 1 : 2;
    [s1, s2, s3].forEach((s, i) => { s.visible = i === ph; s.scale.setScalar(i === ph ? 0.001 + easeOut(range(t, [0.2, 1.75, 2.08][i], [0.5, 2.0, 2.4][i])) : 0.001); });
    bc.rail.rotation.z = ph === 2 ? Math.sin(t * 30) * 0.03 : 0; bc.rail.position.y = 0;
    const pr = smooth(range(t, 2.0, 2.4));
    pip.pose({ torso: [idle(t) + 0.15, 0, 0], rSh: [-1.0 - pr * 0.4, 0, -0.1], rEl: [-0.4, 0, 0], lSh: [-0.3, 0, 0.3], head: [0.15, 0, 0] }); pip.face({ eye: 1.1, mouth: 0, brow: 0.5, smile: -0.1, look: [-0.4, -0.3], blink: blink(t) });
    place(c, [0.0, 1.9, 6.0], [0.0, 1.3, -0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. report problems to your landlord in writing
function shot8({ makeStage }) {
  const sc = st(makeStage, { wallOn: true, wall: 0xe8d8f0 });
  const tb = new THREE.Group(); tb.add(at(rbox(1.3, 0.06, 0.8, mat(0x9a7a52, 0.8), 0.02), 0, 0.72, 0)); [[-0.58, -0.33], [0.58, -0.33], [-0.58, 0.33], [0.58, 0.33]].forEach(([x, z]) => tb.add(at(rbox(0.06, 0.7, 0.06, mat(0x7a5a38, 0.8), 0.02), x, 0.35, z))); sc.add(tb);
  const lap = laptop(); lap.position.set(0, 0.75, 0.0); lap.scale.setScalar(1.6); tb.add(lap);
  const et = emailTex(); lap.screenMat.map = et; lap.screenMat.color.setHex(0xffffff); lap.lid.rotation.x = -0.15;
  const env = envelope(); env.visible = false; sc.add(env);
  const ck = shield(0x2b9a4a); ck.position.set(0.25, 1.9, 0.2); ck.scale.setScalar(0.001); sc.add(ck); guard(ck, 'check');
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    const p = range(t, 0.2, 1.4), sent = t > 1.5 ? 1 : 0; et.draw(p, sent);
    const f = range(t, 1.5, 2.3); env.visible = f > 0 && f < 1; env.position.set(lerp(0, 0.3, f), lerp(1.15, 2.4, easeIn(f)), lerp(0.1, 1.2, easeIn(f))); env.scale.setScalar(lerp(0.7, 1.1, f)); env.rotation.set(-0.2, 0, lerp(0, 0.3, f));
    ck.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)) * 0.28);
    place(c, [0.0, 1.4, lerp(3.6, 3.1, easeInOut(range(t, 0, 2.5)))], [0.0, 1.0, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.28, build: shot1 },
  { start: 3.28, end: 6.48, build: shot2 },
  { start: 6.48, end: 12.0, build: shot3 },
  { start: 12.0, end: 17.84, build: shot4 },
  { start: 17.84, end: 21.92, build: shot5 },
  { start: 21.92, end: 23.52, build: shot6 },
  { start: 23.52, end: 26.96, build: shot7 },
  { start: 26.96, end: 29.94, build: shot8 },
];
