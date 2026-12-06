import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { coin, tower } from './props_b3.js';
import { speedGauge, slab, pot, glasses, star } from './props_pen.js';

export const CAPTIONS = [
  [0.00, 'Could a penny'],
  [0.72, 'dropped off a skyscraper'],
  [2.16, 'hurt you?'],
  [3.20, 'Most people think'],
  [3.88, 'it would hit'],
  [4.40, 'like a bullet'],
  [5.60, 'But air resistance'],
  [6.64, 'caps a penny\'s'],
  [7.44, 'speed at about'],
  [8.32, 'twenty five miles'],
  [9.20, 'an hour'],
  [9.92, 'after roughly fifty'],
  [10.88, 'feet'],
  [11.76, 'A physicist who'],
  [12.76, 'tested it said'],
  [13.52, 'it would feel'],
  [14.16, 'like a flick'],
  [15.40, 'It might sting'],
  [16.60, 'but it won\'t'],
  [17.28, 'seriously hurt you'],
  [18.80, 'A heavier object'],
  [19.84, 'is another story'],
  [21.28, 'So never drop'],
  [22.52, 'or throw anything'],
  [23.68, 'off a balcony'],
  [24.64, 'and keep objects'],
  [25.44, 'away from railings', 27.02],
];
export const DURATION = 27.22;
export const FADES = [[5.35, 5.5, 5.6, 5.85]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0xa9cdf1, floor: 0xb9b2a0, wallOn: false, ...o });

// 1. ECU face looking up at a glint far above
function shot1({ makeStage }) {
  const sc = st(makeStage); const tw = tower(2.4, 18); tw.position.set(0, 0, -6); sc.add(tw);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip);
  const gl = glowSprite(0xffffff, 0.8); gl.position.set(0.5, 2.6, 1.0); sc.add(gl);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, 0], head: [-0.35, 0, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.4, mouth: 0.2, brow: 0.9, smile: -0.3, look: [0.4, 1.0], blink: blink(t, 0.5) });
    gl.material.opacity = 0.5 + 0.5 * Math.abs(Math.sin(t * 5));
    place(c, [0.0, 1.28, lerp(3.3, 2.7, easeOut(range(t, 0, 1.2)))], [0.0, 1.4, 0.4]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}
// 2. most people: it would hit like a bullet
function shot2({ makeStage }) {
  const sc = st(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0); pip.rotation.y = 0.3; sc.add(pip);
  const cn = coin(); sc.add(cn); const lines = Array.from({ length: 5 }, (_, i) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.9, 0.02), new THREE.MeshBasicMaterial({ color: 0xff4a3a, toneMapped: false })); l.position.set(-0.25 + i * 0.12, 0, 0); sc.add(l); return l; });
  const lab = sign('BULLET?', 1.2, 0.34, { bg: '#e8553d', fg: '#fff', fs: 44 }); lab.position.set(0.0, 3.3, 0.5); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const f = easeIn(range(t, 0.2, 1.6)); cn.position.set(0.1, lerp(4.8, 1.6, f), 0.1); cn.rotation.z = t * 20;
    lines.forEach((l, i) => { l.position.y = cn.position.y + 0.8 + i * 0.05; l.visible = f > 0.05 && f < 1.0; });
    const cow = smooth(range(t, 1.0, 1.6)); pip.pose({ torso: [0.2 * cow, 0, 0], head: [0.3 * cow, 0, 0], lSh: [-1.8 * cow, 0, 0.8], rSh: [-1.8 * cow, 0, -0.8] }); pip.face({ eye: 1.4, mouth: 0.5, brow: 1, smile: -0.7, look: [0, 0.8], blink: 0 });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)));
    place(c, [0.0, 2.0, 7.0], [0.0, 2.1, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3. but air resistance caps its speed at about 25 mph
function shot3({ makeStage }) {
  const sc = st(makeStage, { sky: 0x7f93b8 }); const g = speedGauge(); g.position.set(0, 3.0, 0); sc.add(g);
  const cn = coin(); cn.scale.setScalar(1.6); sc.add(cn);
  const ups = [-0.5, 0, 0.5].map(x => { const a = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 3), new THREE.MeshBasicMaterial({ color: 0x9fd0ff, toneMapped: false })); a.position.set(x, 0, 0.1); sc.add(a); return a; });
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const v = 25 * easeOut(range(t, 0.3, 2.6)); const r = Math.round(v); if (r !== last) { g.redraw(r); last = r; }
    cn.position.set(0, 1.4 + Math.sin(t * 3) * 0.04, 0.2); cn.rotation.z = t * 6;
    ups.forEach((a, i) => { a.position.y = 0.6 + ((t * 1.2 + i * 0.3) % 1) * 1.6; a.visible = t > 1.4; });
    place(c, [0.0, 2.4, 7.4], [0.0, 2.2, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 4. after roughly fifty feet: a tall ruler with the speed capped
function shot4({ makeStage }) {
  const sc = st(makeStage); const rl = at(rbox(0.16, 5.0, 0.06, mat(0xf2f2ee, 0.6), 0.01), -1.2, 2.5, 0); sc.add(rl);
  for (let i = 0; i <= 10; i++) sc.add(at(rbox(i % 5 ? 0.22 : 0.34, 0.03, 0.07, mat(0xe8553d, 0.6), 0.005), -1.2, i * 0.5, 0.01));
  const lab = sign('~50 FEET', 1.2, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 36 }); lab.position.set(0.5, 4.0, 0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const cn = coin(); cn.scale.setScalar(1.6); sc.add(cn);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const f = range(t, 0.1, 1.6); cn.position.set(-0.7, lerp(5.0, 0.4, easeIn(f) * 0.6 + f * 0.4), 0.1); cn.rotation.z = t * 10;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)));
    place(c, [0.0, 2.6, 8.4], [0.0, 2.5, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5. a physicist tested it: feels like a flick
function shot5({ makeStage }) {
  const sc = st(makeStage); const pip = makePip(PIP); pip.position.set(0.5, 0, 0.5); pip.rotation.y = -0.4; sc.add(pip);
  const ph = makePip({ coat: 0xf2f2ee, pants: 0x3a3f52, hair: 0x9aa3b3 }); ph.position.set(-1.0, 0, 0.3); ph.rotation.y = 0.6; glasses(ph); sc.add(ph);
  const cn = coin(); cn.scale.setScalar(1.4); sc.add(cn);
  const lab = sign('FLICK', 0.9, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 56 }); lab.position.set(0.0, 2.3, 0.4); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const f = easeIn(range(t, 0.4, 1.4)); cn.position.set(0.5, lerp(2.6, 1.55, f), 0.5); cn.rotation.z = t * 12; cn.visible = f < 1.0;
    const hit = range(t, 1.4, 1.8); pip.pose({ torso: [idle(t) + hit * 0.05, 0, 0], head: [hit * 0.15, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.2 - hit * 0.1, mouth: hit * 0.2, brow: 0.2, smile: 0.1, look: [0, 0.8], blink: hit > 0.2 ? 0.7 : 0 });
    ph.pose({ torso: [idle(t), 0, 0], rSh: [-1.2, 0, -0.3], rEl: [-0.5, 0, 0], lSh: [-0.3, 0, 0.3] }); ph.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.7, look: [0.9, 0.5], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.5, 1.9)));
    place(c, [0.0, 1.5, 6.0], [0.0, 1.2, 0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. it might sting, but won't seriously hurt you
function shot6({ makeStage }) {
  const sc = st(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.5); sc.add(pip);
  const sr = star(); sr.position.set(0.1, 1.9, 0.3); sc.add(sr);
  const lab = sign('JUST A STING', 1.6, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 30 }); lab.position.set(0.0, 2.5, 0.4); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const rub = smooth(range(t, 0.2, 0.5)); pip.pose({ torso: [idle(t), 0, 0], head: [0.1, 0, 0], rSh: [-2.6 * rub, 0, -0.3], rEl: [-0.6 * rub, 0, 0], lSh: [-0.3, 0, 0.3] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: lerp(-0.2, 0.9, smooth(range(t, 1.2, 1.8))), look: [0, 0.3], blink: blink(t, 0.5) });
    sr.scale.setScalar(0.5 + Math.abs(Math.sin(t * 8)) * 0.3) ; sr.rotation.z = t * 3; sr.visible = t < 1.3;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)));
    place(c, [0.0, 1.5, 5.6], [0.0, 1.4, 0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. a heavier object is another story
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0x7f93b8 }); const pip = makePip(PIP); pip.position.set(0, 0, 0.5); sc.add(pip);
  const p = pot(); p.scale.setScalar(1.6); sc.add(p);
  const ex = sign('!', 0.5, 0.5, { bg: '#e8553d', fg: '#fff', fs: 130 }); ex.position.set(0.9, 2.6, 0.4); ex.scale.setScalar(0.001); sc.add(ex);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    p.position.set(0, lerp(4.2, 3.4, easeInOut(range(t, 0, 2.2))) + Math.sin(t * 2) * 0.05, 0.4);
    pip.pose({ torso: [idle(t), 0, 0], head: [-0.4, 0, 0], lSh: [-0.5, 0, 0.7], rSh: [-0.5, 0, -0.7] }); pip.face({ eye: 1.4, mouth: 0.3, brow: 1, smile: -0.6, look: [0, 1.0], blink: 0 });
    ex.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)) * 0.6);
    place(c, [0.0, 2.2, 7.0], [0.0, 2.0, 0.0]);
    return { exposure: 1.0, bloom: 0.25 };
  } };
}
// 8. never drop or throw anything off a balcony; keep objects away from railings (side view, no rail between camera and pip)
function shot8({ makeStage }) {
  const sc = st(makeStage); const sl = slab(); sl.position.set(0, 3.0, -1.0); sc.add(sl);
  const pt = pot(); sc.add(pt); const pip = makePip(PIP); sc.add(pip);
  const ns = noSign(); ns.position.set(0.0, 5.1, 0.6); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const lab = sign('KEEP AWAY FROM RAIL', 2.0, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 19 }); lab.position.set(0.0, 4.5, 0.6); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const m = easeInOut(range(t, 1.2, 2.6));
    pt.position.set(lerp(0.0, -0.6, 0.0), 3.0, lerp(0.38, -0.6, m)); pt.position.z = -1.0 + lerp(1.28, 0.35, m);
    pip.position.set(0.7, 3.0, -1.0 + lerp(0.3, 0.5, m)); pip.rotation.y = -Math.PI / 2 + 0.3;
    pip.pose({ ...walkPose(t * 0, 0, 0), torso: [0.1, 0, 0], rSh: [-1.0, 0, -0.3], lSh: [-1.0, 0, 0.3], rEl: [-0.3, 0, 0], lEl: [-0.3, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.7, look: [-0.9, -0.3], blink: blink(t) });
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.7); lab.scale.setScalar(0.001 + easeOut(range(t, 3.0, 3.4)) * 0.9);
    place(c, [6.5, 4.6, 3.2], [-0.3, 3.7, -0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.2, build: shot1 },
  { start: 3.2, end: 5.6, build: shot2 },
  { start: 5.6, end: 9.76, build: shot3 },
  { start: 9.76, end: 11.76, build: shot4 },
  { start: 11.76, end: 15.4, build: shot5 },
  { start: 15.4, end: 18.8, build: shot6 },
  { start: 18.8, end: 21.28, build: shot7 },
  { start: 21.28, end: 27.22, build: shot8 },
];
