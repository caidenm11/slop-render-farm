import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign, smoke } from './fire.js';
import { blink, idle, plight, living, windowFrame, studio, guard, dynSign } from './kit2.js';
import { funnel, windLines, board, bedHigh, cutaway } from './props_tor.js';
import { houseFront } from './props_co.js';

export const CAPTIONS = [
  [0.00, 'Tornado warning'],
  [1.36, 'Do you open'],
  [1.88, 'the windows to equalize'],
  [3.12, 'the pressure?'],
  [4.16, 'Most people think'],
  [4.96, 'that stops the house'],
  [5.92, 'from exploding'],
  [7.28, 'But NOAA says'],
  [8.24, 'opening a window'],
  [9.04, 'does nothing to'],
  [9.84, 'reduce'],
  [10.40, 'damage'],
  [11.36, 'Homes are destroyed'],
  [12.32, 'by extreme wind'],
  [13.48, 'and flying debris'],
  [14.88, 'not pressure'],
  [16.08, 'So leave the windows'],
  [17.20, 'alone'],
  [17.88, 'because the tornado'],
  [18.72, 'will open them'],
  [19.36, 'for you'],
  [20.24, 'Go to the innermost'],
  [21.28, 'room on the lowest'],
  [22.32, 'floor'],
  [23.04, 'away from windows'],
  [24.00, 'and outside walls'],
  [25.44, 'If you can\'t'],
  [25.92, 'get down there'],
  [26.88, 'get under something'],
  [27.60, 'sturdy'],
  [28.32, 'like a bed', 29.42],
];
export const DURATION = 29.62;
export const FADES = [[7.0, 7.15, 7.25, 7.5]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const STORM = 0x56606e;
function room_(makeStage, o = {}) { const A = living(makeStage, { sky: STORM, furniture: false, ...o }); const w = windowFrame(); A.scene.add(w); A.win = w; return A; }
function outsideTornado(A, x = -0.6) { const f = funnel(4.5); f.position.set(x, 0, -9); A.scene.add(f); const sm = smoke(10, [-4, 3, 3, 6, -12, -8], 4, { op: 0.6, r: [1.2, 2.2], cols: [0x3a3f46, 0x4a5058] }); A.scene.add(sm); return { f, sm }; }
const mkTor = (sc, x, z, h = 3.2) => { const f = funnel(h); f.position.set(x, 0, z); sc.add(f); return f; };

// 1. ECU face, siren red light flashing
function shot1({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(1); const T = outsideTornado(A);
  const red = plight(A.scene, 0xff2a2a, 0, 8, [0, 1.8, 1.5]);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); A.scene.add(pip);
  const c = cam(34);
  return { scene: A.scene, camera: c, update(t) {
    T.f.update(t); T.sm.update(t, 1); red.intensity = Math.sin(t * 10) > 0 ? 8 : 1;
    pip.pose({ torso: [0.03, 0, 0], head: [-0.08, 0.1, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.5, mouth: 0.4, brow: 1, smile: -0.6, look: [-0.8, 0.6], blink: 0 });
    place(c, [0.0 + shake(t, 2, 1)[0], 1.28, lerp(3.2, 2.6, easeOut(range(t, 0, 1.0)))], [0.0, 1.28, 0.4]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 2. do you open the windows? pip at the window, tornado outside
function shot2({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(1); const T = outsideTornado(A);
  const pip = makePip(PIP); pip.position.set(-0.4, 0, -2.6); A.scene.add(pip);
  const q = sign('?', 0.4, 0.4, { bg: '#ffd028', fg: '#1d1a24', fs: 90 }); q.position.set(-0.4, 2.55, -2.4); A.scene.add(q);
  const c = cam(38);
  return { scene: A.scene, camera: c, update(t) {
    T.f.update(t); T.sm.update(t, 1);
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-1.6, 0, 0.2], rSh: [-0.2, 0, -0.3], head: [0, 0.0, 0.1] }); pip.face({ eye: 1.2, mouth: 0.1, brow: 0.8, smile: -0.3, look: [0, 0.3], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0))); q.position.y = 2.55 + Math.sin(t * 4) * 0.03;
    place(c, [0.0, 1.5, lerp(3.4, 2.8, easeInOut(range(t, 0, 2.8)))], [-0.4, 1.5, -3.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 3. the misconception: pressure would blow the house up like a balloon
function shot3({ makeStage }) {
  const sc = studio(makeStage, { sky: STORM, floor: 0x5f7a52, wallOn: false });
  const hs = houseFront(); hs.position.set(0, 0, 0); hs.setDoor(0); sc.add(hs);
  const arrows = [[-1, 0], [1, 0], [0, 1]].map(([dx, dy], i) => { const a = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 3), new THREE.MeshBasicMaterial({ color: 0xff3b3b, toneMapped: false })); a.rotation.z = dx ? -dx * Math.PI / 2 : 0; sc.add(a); return [a, dx, dy]; });
  const bm = sign('BOOM?', 1.0, 0.35, { bg: '#e8553d', fg: '#fff', fs: 56 }); bm.position.set(0, 5.9, 0.5); sc.add(bm);
  const pip = makePip(PIP); pip.position.set(-1.6, 0, 2.2); pip.rotation.y = 0.4; sc.add(pip);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const p = Math.sin(t * 5) * 0.03 + smooth(range(t, 0.3, 2.5)) * 0.12; hs.scale.set(1 + p, 1 + p, 1 + p);
    arrows.forEach(([a, dx, dy]) => { const k = smooth(range(t, 0.3, 2.5)); a.position.set(dx * (2.9 + k * 0.5), dy ? 4.0 + k * 0.4 : 1.5, 0.3); a.rotation.z = dx ? -dx * Math.PI / 2 : 0; });
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: 0.6, look: [0.9, 0.5], blink: blink(t) });
    place(c, [0.0, 2.6, 15.5], [0.0, 2.3, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 4. but opening a window does nothing to reduce damage: two houses get the same hit
function shot4({ makeStage }) {
  const sc = studio(makeStage, { sky: STORM, floor: 0x5f7a52, wallOn: false });
  const h1 = houseFront(); h1.position.set(-1.8, 0, 0); h1.scale.setScalar(0.5); h1.setDoor(0); sc.add(h1);
  const h2 = houseFront(); h2.position.set(1.8, 0, 0); h2.scale.setScalar(0.5); h2.setDoor(0); sc.add(h2);
  const op = sign('WINDOW OPEN', 1.2, 0.3, { bg: '#2b6fd0', fg: '#fff', fs: 24 }); op.position.set(-1.7, 3.0, 0.3); sc.add(op);
  const cl = sign('WINDOW SHUT', 1.2, 0.3, { bg: '#5a6272', fg: '#fff', fs: 24 }); cl.position.set(1.7, 3.0, 0.3); sc.add(cl);
  const eq = sign('SAME DAMAGE', 2.0, 0.35, { bg: '#e8553d', fg: '#fff', fs: 34 }); eq.position.set(0, 4.3, 0.5); eq.scale.setScalar(0.001); sc.add(eq);
  const wl = windLines(16); sc.add(wl);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    wl.update(t * 1.4, -5, 5);
    const hit = smooth(range(t, 1.0, 1.6)); [h1, h2].forEach((h, i) => { h.rotation.z = Math.sin(t * 30 + i) * 0.03 * hit; h.position.y = Math.abs(Math.sin(t * 22 + i)) * 0.04 * hit; });
    eq.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)) * 0.9);
    place(c, [0.0, 2.2, 13.5], [0.0, 1.9, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 5. wind and flying debris
function shot5({ makeStage }) {
  const sc = studio(makeStage, { sky: STORM, floor: 0x5f7a52, wallOn: false });
  const hs = houseFront(); hs.position.set(0.5, 0, -1.0); hs.scale.setScalar(0.6); hs.setDoor(0); sc.add(hs);
  const tor = mkTor(sc, -3.4, -4.0, 3.6);
  const wl = windLines(18); sc.add(wl);
  const deb = Array.from({ length: 10 }, (_, i) => { const b = board(i % 2 ? 0x9a7a52 : 0xc0583f); sc.add(b); return b; });
  const lab = sign('WIND + DEBRIS', 1.8, 0.35, { bg: '#1c2230', fg: '#ffd028', fs: 26 }); lab.position.set(0.3, 4.2, 0.5); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    tor.update(t); wl.update(t * 1.8, -5, 5);
    deb.forEach((b, i) => { const f = (t * 0.45 + i * 0.1) % 1; b.position.set(lerp(-3.6, 3.6, f), 0.6 + (i % 5) * 0.55 + Math.sin(f * 6 + i) * 0.3, lerp(-1.0, 0.9, (i % 3) / 2)); b.rotation.set(t * 5 + i, t * 3, t * 4); });
    place(c, [0.0, 2.3, 12.5], [0.0, 1.9, 0.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 6. leave the windows alone: the tornado opens them for you
function shot6({ makeStage }) {
  const A = room_(makeStage); const T = outsideTornado(A, -0.4);
  const pip = makePip(PIP); pip.position.set(0.6, 0, -2.0); pip.rotation.y = -0.4; A.scene.add(pip);
  const wl = windLines(10); wl.position.set(0, 0.2, -3.8); A.scene.add(wl);
  const c = cam(38);
  return { scene: A.scene, camera: c, update(t) {
    T.f.update(t); T.sm.update(t, 1);
    const o = easeOut(range(t, 2.0, 2.6)); A.win.setClosed(1 - o); A.win.sash.position.x = Math.sin(t * 40) * 0.01 * (1 - o);
    wl.visible = o > 0.1; wl.update(t * 2, -1.5, 1.5);
    const w = Math.sin(t * 8) * 0.25;
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-1.0, 0, 0.9 + w], rSh: [-1.0, 0, -0.2], lEl: [-0.6, 0, 0], head: [0, -0.2, 0] }); pip.face({ eye: 1.2, mouth: 0.2, brow: 0.6, smile: -0.3, look: [-0.8, 0.2], blink: blink(t) });
    place(c, [0.1, 1.5, lerp(4.0, 3.4, easeInOut(range(t, 0, 4.0)))], [-0.1, 1.5, -3.0]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 7. innermost room on the lowest floor, away from windows and outside walls
function shot7({ makeStage }) {
  const sc = studio(makeStage, { sky: STORM, floor: 0x5f7a52, wallOn: false });
  const cu = cutaway(); cu.position.set(0, 0.1, 0); sc.add(cu);
  const pip = makePip(PIP); pip.scale.setScalar(1.25); sc.add(pip);
  const lab = dynSign(2.2, 0.8, 640, (x, w, h) => { x.fillStyle = '#2b9a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 70px sans-serif'; x.textAlign = 'center'; x.fillText('INNERMOST ROOM', w / 2, 100); x.fillText('LOWEST FLOOR', w / 2, 190); }, '#2b9a4a'); lab.position.set(0, 6.4, 0.9); lab.scale.setScalar(0.001); sc.add(lab);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const m = easeInOut(range(t, 0.5, 3.2));
    pip.position.set(lerp(-1.2, 0.0, m), lerp(2.55, 0.22, m), lerp(0.4, -0.3, m)); pip.rotation.y = 0; pip.pose({ ...walkPose(t * 8, 0.4 * (1 - range(t, 3.0, 3.3)), 0.3) }); pip.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: 0.2, look: [0, 0], blink: blink(t) });
    cu.wins.forEach(w => { w.material.opacity = 0.55 * smooth(range(t, 1.2, 1.8)) * (0.6 + 0.4 * Math.sin(t * 8)); });
    cu.room.material.opacity = 0.35 * smooth(range(t, 3.0, 3.6));
    lab.scale.setScalar(0.001 + easeOut(range(t, 3.4, 3.8)));
    place(c, [0.0, 3.2, 11.5], [0.0, 3.0, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. can't get down? get under something sturdy, like a bed
function shot8({ makeStage }) {
  const A = living(makeStage, { sky: STORM, furniture: false, win: false });
  const bd = bedHigh(); bd.position.set(0.0, 0, -1.2); A.scene.add(bd);
  const pip = makePip(PIP); A.scene.add(pip);
  const wl = windLines(10); wl.position.set(0, 0, -1); A.scene.add(wl);
  const c = cam(40);
  return { scene: A.scene, camera: c, update(t) {
    const u = easeInOut(range(t, 0.2, 1.3)); pip.position.set(lerp(-1.6, 0.0, u), 0, lerp(0.8, -1.2, u)); pip.rotation.y = lerp(0.9, 0.0, u);
    pip.pose({ drop: -0.22, body: [1.35, 0, 0], head: [-1.15, 0, 0], lHip: [-1.35, 0, 0.06], rHip: [-1.35, 0, -0.06], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lSh: [-1.35, 0, 0.1], rSh: [-1.35, 0, -0.1] });
    pip.face({ eye: 1.2, mouth: 0.1, brow: 0.7, smile: -0.2, look: [0, 0.2], blink: blink(t) });
    wl.update(t * 1.6, -3, 3);
    place(c, [0.0, 1.0, 4.4], [0.0, 0.5, -1.2]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 1.36, build: shot1 },
  { start: 1.36, end: 4.16, build: shot2 },
  { start: 4.16, end: 7.28, build: shot3 },
  { start: 7.28, end: 11.36, build: shot4 },
  { start: 11.36, end: 16.08, build: shot5 },
  { start: 16.08, end: 20.24, build: shot6 },
  { start: 20.24, end: 25.44, build: shot7 },
  { start: 25.44, end: 29.62, build: shot8 },
];
