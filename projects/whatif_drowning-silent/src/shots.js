import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign } from './fire.js';
import { shield, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { pool, beachBall, floatRing, WY } from './props_pool.js';

export const CAPTIONS = [
  [0.00, 'Someone is drowning'],
  [1.20, 'ten feet from'],
  [2.08, 'you'],
  [2.64, 'Would you hear'],
  [3.20, 'it?'],
  [4.00, 'Most people think'],
  [4.68, 'a drowning person'],
  [5.68, 'yells and waves'],
  [7.36, 'They\'re wrong'],
  [8.48, 'Drowning is usually'],
  [9.76, 'silent'],
  [10.80, 'They can\'t call'],
  [11.44, 'for help'],
  [12.00, 'because breathing comes'],
  [13.12, 'first'],
  [14.08, 'They press their'],
  [14.72, 'arms down'],
  [15.60, 'stay upright'],
  [16.60, 'and may struggle'],
  [17.36, 'only twenty to sixty'],
  [18.64, 'seconds'],
  [19.92, 'Look for a head'],
  [20.80, 'low in the water'],
  [21.60, 'and a glassy'],
  [22.40, 'stare'],
  [23.60, 'Ask'],
  [24.08, 'are you all'],
  [24.64, 'right?'],
  [25.44, 'A blank stare'],
  [26.48, 'means act now'],
  [28.56, 'Reach or throw'],
  [29.36, 'something that floats'],
  [30.24, 'and call for help', 31.58],
];
export const DURATION = 31.78;
export const FADES = [[7.15, 7.3, 7.4, 7.65]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function scene_(makeStage, o = {}) {
  const sc = makeStage({ shadowSize: 8, sunDir: [-3, 9, 5], sun: 1.6 }); sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; u.top.value.set(0x2f7fd0); u.mid.value.set(0x6fb0e8); u.horizon.value.set(0xbfe0f8); u.floorC.value.set(0x1f9bd8);
  const P = pool(); sc.add(P); plight(sc, 0xfff2d6, 5, 16, [0, 3, 3]); return { sc, P };
}
const quietPose = (p, t) => { p.pose({ torso: [0, 0, 0], head: [0.05, 0, 0], lSh: [0, 0, 1.15], rSh: [0, 0, -1.15] }); p.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0, look: [0, 0.6], pupil: 0.45, blink: 0 }); };
function swimmer(sc, x, z) { const p = makePip(PIP); p.position.set(x, 0, z); sc.add(p); return p; }

// 1. FRAME 1: a pool party, a quiet upright swimmer, mouth at the waterline, ripples; nobody reacts
function shot1({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, 0, -3.0); const bb = beachBall(false); bb.position.set(-1.8, WY + 0.3, -2.2); sc.add(bb);
  const ps = makePip({ shirt: 0xe8553d, pants: 0x3a3f52 }); ps.position.set(2.2, 1.1, 2.6); ps.rotation.y = Math.PI * 0.9; sc.add(ps);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -3.0); quietPose(sw, t); sw.position.y = Math.sin(t * 2) * 0.01; bb.position.y = WY + 0.3 + Math.sin(t * 3) * 0.05; bb.rotation.y = t;
    ps.pose({ torso: [idle(t), 0, 0], rSh: [-2.6 + Math.sin(t * 8) * 0.3, 0, -0.3], lSh: [-0.3, 0, 0.3] }); ps.face({ eye: 1.0, mouth: 0.3, brow: -0.3, smile: 0.9, look: [-0.5, 0.2], blink: blink(t) });
    place(c, [0.0, 1.35, lerp(2.4, 1.7, easeOut(range(t, 0, 2.2)))], [0.0, 1.1, -3.0]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 2. would you hear it? silence
function shot2({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, 0.4, -3.4);
  const q = sign('...', 0.9, 0.5, { bg: '#1c2230', fg: '#9fb0d0', fs: 110 }); q.position.set(-0.4, 2.9, -2.8); q.scale.setScalar(0.001); sc.add(q);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0.4, -3.4); quietPose(sw, t); q.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)) * 0.8);
    place(c, [0.2, 1.8, 5.0], [0.1, 1.5, -3.2]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 3. most people think a drowning person yells and waves (cartoon ball, shown as the myth)
function shot3({ makeStage }) {
  const { sc, P } = scene_(makeStage); const b = beachBall(true); sc.add(b);
  const bar = [-1, 1].map(s => { const a = at(rbox(0.08, 0.5, 0.08, mat(0xe8553d, 0.6), 0.03), s * 0.55, 0, 0); sc.add(a); return a; });
  const yell = sign('HELP!', 1.0, 0.4, { bg: '#e8553d', fg: '#fff', fs: 60 }); yell.position.set(0, 2.5, -2.4); sc.add(yell);
  const lab = sign('MOVIE VERSION', 1.5, 0.3, { bg: '#1c2230', fg: '#ffd028', fs: 26 }); lab.position.set(0, 3.2, -2.4); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -2.6); b.position.set(0, WY + 0.25 + Math.sin(t * 6) * 0.1, -2.6); b.mouth.scale.y = 1.2 + Math.sin(t * 12) * 0.4;
    bar.forEach((a, i) => { a.position.set((i ? 1 : -1) * 0.5, WY + 0.9 + Math.sin(t * 9 + i) * 0.15, -2.6); a.rotation.z = (i ? -1 : 1) * (0.5 + Math.sin(t * 9 + i) * 0.4); });
    yell.scale.setScalar(1 + Math.sin(t * 10) * 0.05);
    place(c, [0.0, 1.9, 5.2], [0.0, 1.7, -2.6]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 4. drowning is usually silent: speaker with a cross, quiet water
function shot4({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, 0, -3.0);
  const sp = new THREE.Group(); sp.add(at(rbox(0.3, 0.3, 0.2, mat(0x39404f, 0.6), 0.04), 0, 0, 0)); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 4), mat(0x39404f, 0.6)); cone.rotation.z = Math.PI / 2; cone.position.x = 0.3; sp.add(cone); sp.position.set(0, 2.7, -2.4); sc.add(sp);
  const ns = noSign(); ns.position.set(0.1, 2.7, -2.2); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const lab = sign('USUALLY SILENT', 1.7, 0.3, { bg: '#1c2230', fg: '#fff', fs: 24 }); lab.position.set(0, 3.5, -2.4); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -3.0); quietPose(sw, t); ns.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 0.55); lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.85);
    place(c, [0.0, 2.0, 5.8], [0.0, 2.0, -3.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5. they can't call for help, because breathing comes first
function shot5({ makeStage }) {
  const { sc, P } = scene_(makeStage, {});
  const card = dynSign(2.0, 1.1, 640, (x, w, h, k = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.font = 'bold 56px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#3dbb5e'; x.fillText('1. BREATHE', w / 2, 110); x.fillStyle = k ? '#5a6272' : '#fff'; x.fillText('2. CALL FOR HELP', w / 2, 210); if (k) { x.strokeStyle = '#e8553d'; x.lineWidth = 8; x.beginPath(); x.moveTo(110, 190); x.lineTo(540, 190); x.stroke(); } }, '#20232e');
  card.position.set(0, 2.3, -2.4); sc.add(card); const sw = swimmer(sc, 0, -3.2); let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -3.2); quietPose(sw, t); const k = t > 1.0 ? 1 : 0; if (k !== last) { card.redraw(k); last = k; }
    place(c, [0.0, 1.9, 6.4], [0.0, 1.9, -3.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. arms press down, upright, only 20 to 60 seconds
function shot6({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, 0, -2.8);
  const tm = dynSign(1.7, 0.9, 512, (x, w, h, s = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 36px sans-serif'; x.textAlign = 'center'; x.fillText('ONLY 20 TO 60 SECONDS', w / 2, 52); x.fillStyle = '#ffd028'; x.font = 'bold 110px sans-serif'; x.fillText(String(s) + ' s', w / 2, 180); x.fillStyle = '#39404f'; x.fillRect(50, 215, w - 100, 24); x.fillStyle = '#e8553d'; x.fillRect(50, 215, (w - 100) * Math.min(1, s / 60), 24); }, '#20232e');
  tm.position.set(0, 3.0, -2.4); sc.add(tm); let last = -1; const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -2.8); quietPose(sw, t); sw.pose({ torso: [0, 0, 0], head: [0.05, 0, 0], lSh: [0, 0, 0.95 + Math.sin(t * 4) * 0.08], rSh: [0, 0, -0.95 - Math.sin(t * 4) * 0.08] });
    const s = Math.round(60 * easeInOut(range(t, 0.3, 4.4))); if (s !== last) { tm.redraw(s); last = s; }
    place(c, [0.0, 2.1, 6.4], [0.0, 2.1, -2.8]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. head low in the water, glassy stare (ECU)
function shot7({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, 0, -2.2);
  const l1 = sign('HEAD LOW', 1.1, 0.3, { bg: '#2b6fd0', fg: '#fff', fs: 34 }); l1.position.set(-0.55, 2.5, -1.8); l1.scale.setScalar(0.001); sc.add(l1);
  const l2 = sign('GLASSY STARE', 1.4, 0.3, { bg: '#2b6fd0', fg: '#fff', fs: 26 }); l2.position.set(0.0, 3.0, -1.8); l2.scale.setScalar(0.001); sc.add(l2);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -2.2); quietPose(sw, t); l1.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.7); l2.scale.setScalar(0.001 + easeOut(range(t, 1.6, 2.0)) * 0.6);
    place(c, [0.0, 1.45, lerp(1.6, 0.9, easeInOut(range(t, 0, 3.6)))], [0.0, 1.35, -2.2]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 8. ask "are you all right?"; a blank stare means act now
function shot8({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, -0.6, -2.4); const rs = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52, hair: 0x2a1a14 }); rs.position.set(0.9, 1.1, 1.8); rs.rotation.y = Math.PI * 0.95; sc.add(rs);
  const q = sign('ARE YOU ALL RIGHT?', 2.0, 0.32, { bg: '#fff', fg: '#1d1a24', fs: 19 }); q.position.set(0.0, 3.0, 1.0); q.scale.setScalar(0.001); sc.add(q);
  const ac = sign('ACT NOW', 1.2, 0.34, { bg: '#e8553d', fg: '#fff', fs: 40 }); ac.position.set(-0.6, 3.2, -1.4); ac.scale.setScalar(0.001); sc.add(ac);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, -0.6, -2.4); quietPose(sw, t);
    rs.pose({ torso: [idle(t) + 0.1, 0, 0], rSh: [-1.6, 0.3, -0.3], lSh: [-0.3, 0, 0.3], head: [0, 0.2, 0] }); rs.face({ eye: 1.1, mouth: Math.max(0, Math.sin(t * 8)) * 0.2 * (t < 1.6 ? 1 : 0), brow: 0.4, smile: 0, look: [-0.7, -0.2], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)) * 0.55); q.visible = t < 2.6; ac.scale.setScalar(0.001 + easeOut(range(t, 2.4, 2.8)) * 0.7);
    place(c, [0.3, 2.2, 6.6], [0.0, 1.4, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 9. reach or throw something that floats; call for help
function shot9({ makeStage }) {
  const { sc, P } = scene_(makeStage); const sw = swimmer(sc, 0, -2.6); const rs = makePip({ shirt: 0x2b9a4a, pants: 0x3a3f52, hair: 0x2a1a14 }); rs.position.set(0.0, 1.1, 1.6); rs.rotation.y = Math.PI; sc.add(rs);
  const rg = floatRing(); sc.add(rg); const ph = phone(); ph.position.set(0, -0.3, 0.06); ph.rotation.set(0, 0.2, 0.15); rs.j.lEl.add(ph);
  const lab = sign('REACH OR THROW', 1.6, 0.3, { bg: '#2b9a4a', fg: '#fff', fs: 24 }); lab.position.set(0.0, 3.6, 0.2); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    P.ripple(t, 0, -2.6); quietPose(sw, t);
    const th = easeOut(range(t, 0.8, 1.9)); const hold = range(t, 0, 0.8);
    rs.pose({ torso: [idle(t), 0, 0], rSh: [-1.2 - th * 0.8, 0, -0.3], rEl: [-0.4, 0, 0], lSh: [-1.6 * smooth(range(t, 2.0, 2.5)), 0, 0.3], lEl: [-2.0 * smooth(range(t, 2.0, 2.5)), 0, 0] }); rs.face({ eye: 1.1, mouth: 0, brow: 0.3, smile: 0, look: [0, 0.1], blink: blink(t) });
    rg.position.set(lerp(0.4, 0.0, th), lerp(2.0, WY + 0.15, th) + Math.sin(th * Math.PI) * 0.8, lerp(1.2, -2.2, th)); rg.rotation.x = Math.PI / 2;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.8);
    place(c, [-0.3, 2.4, 6.8], [0.0, 1.4, -0.6]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.64, build: shot1 },
  { start: 2.64, end: 4.0, build: shot2 },
  { start: 4.0, end: 7.36, build: shot3 },
  { start: 7.36, end: 11.92, build: shot4 },
  { start: 11.92, end: 14.08, build: shot5 },
  { start: 14.08, end: 19.92, build: shot6 },
  { start: 19.92, end: 23.6, build: shot7 },
  { start: 23.6, end: 28.56, build: shot8 },
  { start: 28.56, end: 31.78, build: shot9 },
];
