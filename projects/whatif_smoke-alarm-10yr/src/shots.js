import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign, flame, smoke } from './fire.js';
import { shield, laptop, envelope, emailTex } from './water.js';
import { blink, idle, plight, studio, guard, dynSign, living } from './kit2.js';
import { coAlarm } from './props_co.js';
import { landlord } from './props_dep.js';

export const CAPTIONS = [
  [0.00, 'Your smoke alarm'],
  [0.88, 'still works at twelve'],
  [2.16, 'years old'],
  [3.12, 'Would it save'],
  [3.76, 'you?'],
  [4.48, 'Most people think'],
  [5.44, 'if it beeps'],
  [6.44, 'it\'s fine'],
  [7.52, 'They\'re wrong'],
  [8.72, 'The NFPA says'],
  [9.84, 'smoke alarms should'],
  [10.76, 'be replaced about'],
  [11.76, 'every ten years'],
  [13.48, 'Check the manufacture'],
  [14.40, 'date printed on the'],
  [15.20, 'back'],
  [16.00, 'Test your alarms'],
  [17.08, 'once a month'],
  [18.24, 'About three in five'],
  [19.48, 'home fire deaths'],
  [20.40, 'happen in homes'],
  [21.20, 'without working smoke'],
  [22.44, 'alarms'],
  [23.32, 'In a rental'],
  [24.36, 'ask your landlord'],
  [25.16, 'to replace an old'],
  [26.08, 'alarm'],
  [26.80, 'in writing', 28.06],
];
export const DURATION = 28.26;
export const FADES = [[7.3, 7.45, 7.55, 7.8]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o = {}) => studio(m, { sky: 0xe9e1f0, floor: 0xc7a47c, wall: 0xe9e1f0, wallOn: true, ...o });
const oldAlarm = (lab = 'SMOKE') => { const a = coAlarm(lab); a.scale.setScalar(1.0); a.body = a; return a; };
const tag = (txt, col = '#e8553d') => sign(txt, 1.0, 0.3, { bg: col, fg: '#fff', fs: 30 });

// 1. FRAME 1: flames lick up the room under a 12-year-old alarm whose LED just keeps blinking green
function shot1({ makeStage }) {
  const A = living(makeStage, { sky: 0xe9e1f0, furniture: true, win: false, light: 3 }); const sc = A.scene; plight(sc, 0xff6a2a, 8, 12, [0, 0.8, -1.0]);
  const fl = [-0.6, 0.3, 1.0].map((x, i) => { const f = flame(1.4 - i * 0.2); f.position.set(x, 0, -1.4 + i * 0.3); sc.add(f); return f; });
  const sm = smoke(10, [-1.5, 1.5, 1.4, 2.5, -2, 0], 5, { op: 0.45, cols: [0x3a3742, 0x55515e], r: [0.35, 0.6] }); sc.add(sm);
  const al = oldAlarm(); al.position.set(0.0, 2.55, -0.6); al.rotation.x = Math.PI / 2; al.scale.setScalar(1.6); sc.add(al); al.led.material.color.setHex(0x41e07a);
  const yr = tag('12 YEARS OLD', '#5a6272'); yr.position.set(0.5, 2.0, -0.2); yr.scale.setScalar(0.7); sc.add(yr);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    fl.forEach((f, i) => f.update(t + i)); sm.update(t, 1.4); al.led.material.color.setHex(Math.sin(t * 8) > 0 ? 0x41e07a : 0x0f3a1c); al.rings.forEach(r => { r.material.opacity = 0; });
    place(c, [0.0, 1.3, lerp(5.6, 4.8, easeOut(range(t, 0, 3.0)))], [0.2, 2.0, -0.8]);
    return { exposure: 1.0, bloom: 0.55 };
  } };
}
// 2. would it save you? alarm ECU
function shot2({ makeStage }) {
  const sc = st(makeStage); const al = oldAlarm(); al.position.set(0, 2.4, -3.2); al.scale.setScalar(2.5); sc.add(al);
  const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(0.4, 3.5, -3.0); q.scale.setScalar(0.001); sc.add(q); const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    al.led.material.color.setHex(Math.sin(t * 8) > 0 ? 0x41e07a : 0x0f3a1c); q.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 0.5);
    place(c, [0.0, 2.4, 2.2], [0.0, 2.4, -3.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3. most people: if it beeps, it's fine
function shot3({ makeStage }) {
  const sc = st(makeStage); const al = oldAlarm(); al.position.set(0, 2.5, -3.2); al.scale.setScalar(1.8); sc.add(al); const pip = makePip(PIP); pip.position.set(0, 0, 0.6); sc.add(pip);
  const lab = sign('BEEPS = FINE?', 1.6, 0.34, { bg: '#1c2230', fg: '#ffd028', fs: 26 }); lab.position.set(0.0, 3.3, -3.0); lab.scale.setScalar(0.001); sc.add(lab); const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    al.ring(t, 1); const th = smooth(range(t, 1.0, 1.4)); pip.pose({ torso: [idle(t), 0, 0], head: [-0.3, 0, 0], rSh: [-0.5 * th, 0, -0.2 - th * 0.2], rEl: [-1.3 * th, 0, 0], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0, 0.8], blink: blink(t) });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.8);
    place(c, [0.0, 1.8, 6.4], [0.0, 1.9, -1.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 4. the NFPA says replace about every ten years: ten year strip fills, REPLACE lights up
function shot4({ makeStage }) {
  const sc = st(makeStage); const tl = dynSign(2.4, 1.3, 640, (x, w, h, y = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('SMOKE ALARM AGE', w / 2, 54); for (let i = 0; i < 10; i++) { x.fillStyle = i < y ? (y >= 10 ? '#e8553d' : '#3dbb5e') : '#39404f'; x.fillRect(30 + i * 58, 90, 52, 90); } x.fillStyle = '#ffd028'; x.font = 'bold 56px sans-serif'; x.fillText(y >= 10 ? 'REPLACE ABOUT EVERY 10 YEARS' : y + ' YEARS', w / 2, 255); }, '#20232e');
  tl.position.set(0, 2.4, 0); tl.scale.setScalar(1.0); sc.add(tl); const al = oldAlarm(); al.position.set(0.0, 0.9, 0.6); al.scale.setScalar(1.6); sc.add(al); let last = -1; const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const y = Math.min(10, Math.floor(range(t, 0.3, 4.0) * 11)); if (y !== last) { tl.redraw(y); last = y; }
    al.led.material.color.setHex(y >= 10 ? 0xe8553d : 0x41e07a); al.position.y = 0.9 + Math.sin(t * 2) * 0.03;
    place(c, [0.0, 1.8, 7.8], [0.0, 1.7, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 5. check the manufacture date printed on the back
function shot5({ makeStage }) {
  const sc = st(makeStage); const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 32), mat(0xf4f4f0, 0.5))); g.children[0].rotation.x = Math.PI / 2; const back = dynSign(1.3, 0.8, 480, (x, w, h) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1a24'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('SMOKE ALARM', w / 2, 60); x.fillStyle = '#e8553d'; x.font = 'bold 54px sans-serif'; x.fillText('DATE MADE', w / 2, 140); x.fillStyle = '#1d1a24'; x.font = 'bold 70px sans-serif'; x.fillText('MM / YYYY', w / 2, 220); }, '#f4f4f0'); back.userData.guard = false; back.position.z = -0.17; back.rotation.y = Math.PI; g.add(back);
  g.position.set(0, 2.0, 0); sc.add(g); const lab = sign('CHECK THE BACK', 1.6, 0.34, { bg: '#2b6fd0', fg: '#fff', fs: 24 }); lab.position.set(0.0, 3.5, 0.4); lab.scale.setScalar(0.001); sc.add(lab); const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    g.rotation.y = smooth(range(t, 0.3, 1.2)) * Math.PI; lab.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 0.8);
    place(c, [0.0, 2.2, 6.2], [0.0, 2.0, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6. test once a month: calendar flips, button press
function shot6({ makeStage }) {
  const sc = st(makeStage); const al = oldAlarm(); al.position.set(0, 2.3, -3.0); al.scale.setScalar(1.8); sc.add(al);
  const cal = dynSign(1.4, 1.0, 420, (x, w, h, m = 1) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8553d'; x.fillRect(0, 0, w, 80); x.fillStyle = '#fff'; x.font = 'bold 50px sans-serif'; x.textAlign = 'center'; x.fillText('EVERY MONTH', w / 2, 58); x.fillStyle = '#1d1a24'; x.font = 'bold 130px sans-serif'; x.fillText('TEST', w / 2, 220); x.fillStyle = '#5a6272'; x.font = 'bold 40px sans-serif'; x.fillText('x' + m, w / 2, 290); }, '#fff');
  cal.position.set(0.5, 1.3, -2.8); cal.scale.setScalar(0.8); sc.add(cal); let last = -1; const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const m = 1 + Math.floor(range(t, 0.2, 2.0) * 3); if (m !== last) { cal.redraw(m); last = m; } al.ring(t, 1);
    place(c, [0.0, 2.0, 6.0], [0.0, 1.8, -2.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 7. about three in five home fire deaths happen in homes without working alarms
function shot7({ makeStage }) {
  const sc = st(makeStage, { sky: 0x3a4152, wall: 0x4c5278 }); const pie = dynSign(2.2, 2.2, 512, (x, w, h, k = 0) => { x.fillStyle = '#20232e'; x.fillRect(0, 0, w, h); x.fillStyle = '#39404f'; x.beginPath(); x.arc(w / 2, h * 0.5 - 20, 160, 0, 7); x.fill(); x.fillStyle = '#e8553d'; x.beginPath(); x.moveTo(w / 2, h * 0.5 - 20); x.arc(w / 2, h * 0.5 - 20, 160, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2 * 0.6); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('HOME FIRE DEATHS', w / 2, 44); x.font = 'bold 24px sans-serif'; x.fillText('3 IN 5: NO WORKING SMOKE ALARM', w / 2, h - 28); }, '#20232e');
  pie.position.set(0, 2.2, 0); pie.scale.setScalar(1.1); sc.add(pie); let last = -1; const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const k = Math.round(100 * easeOut(range(t, 0.3, 2.2))) / 100; if (k !== last) { pie.redraw(k); last = k; }
    place(c, [0.0, 2.2, 8.0], [0.0, 2.2, 0.0]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 8. in a rental, ask the landlord in writing to replace an old alarm
function shot8({ makeStage }) {
  const sc = st(makeStage); const me = makePip(PIP); me.position.set(-1.2, 0, 0.8); me.rotation.y = 0.5; sc.add(me); const ll = landlord(); ll.position.set(1.3, 0, 0.8); ll.rotation.y = -0.5; sc.add(ll);
  const en = envelope(); sc.add(en); const al = oldAlarm(); al.position.set(1.3, 3.0, -1.0); al.scale.setScalar(1.0); sc.add(al);
  const lab = sign('ASK IN WRITING', 1.5, 0.34, { bg: '#2b9a4a', fg: '#fff', fs: 24 }); lab.position.set(0.0, 3.5, 0.4); lab.scale.setScalar(0.001); sc.add(lab); const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const f = easeInOut(range(t, 0.6, 1.9)); en.position.set(lerp(-1.0, 1.0, f), lerp(1.4, 1.6, f) + Math.sin(f * Math.PI) * 0.5, 0.9); en.scale.setScalar(0.7); en.rotation.z = lerp(0.2, -0.1, f);
    me.pose({ torso: [idle(t), 0, 0], rSh: [-1.2, 0, -0.2], lSh: [-0.3, 0, 0.3] }); me.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.7, look: [0.8, 0.3], blink: blink(t) });
    ll.pose({ torso: [idle(t), 0, 0], lSh: [-1.0 * smooth(range(t, 2.2, 2.8)), 0, 0.3], rSh: [-0.3, 0, -0.3] }); ll.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.6, look: [-0.5, 0.5], blink: blink(t, 1) });
    al.led.material.color.setHex(t > 2.8 ? 0x41e07a : 0xe8553d); lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 0.8);
    place(c, [0.0, 2.0, 7.4], [0.0, 1.6, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.12, build: shot1 },
  { start: 3.12, end: 4.48, build: shot2 },
  { start: 4.48, end: 7.52, build: shot3 },
  { start: 7.52, end: 13.48, build: shot4 },
  { start: 13.48, end: 16.0, build: shot5 },
  { start: 16.0, end: 18.24, build: shot6 },
  { start: 18.24, end: 23.32, build: shot7 },
  { start: 23.32, end: 28.26, build: shot8 },
];
