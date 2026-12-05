import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, smoke } from './fire.js';
import { blink, idle, indoor, plight, fl, label, tick, cross, showerHead, tank, pipeRun, plant, thermo, paper } from './x.js';

const ROBE = { coat: 0xf4f1ea, pants: 0xf4f1ea, shirt: 0xf4f1ea, shoes: 0xd8d0c0 };
function bathroom(makeStage) {
  const scene = indoor(makeStage, { sky: 0x4a5668, hemi: 1.1 });
  scene.add(room({ x0: -2, x1: 2, z0: -2.6, z1: 2.8, h: 2.6, wallC: 0xdcecef, floorC: 0x9db4c8, ceilC: 0xfff6e6, trim: 0x6fb8c8 }));
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#9fb7bf'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = '#f4fbfb'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
  const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(4, 2.4);
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.4 })), 0, 1.2, -2.49));
  const sh = showerHead(); sh.position.set(0.8, 2.0, -2.3); scene.add(sh); scene.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), mat(0xb8bcc8, 0.4, { metalness: 0.5 })), 0.8, 2.5, -2.4));
  plight(scene, 0xffe6c4, 4, 9, [0, 2.2, 0.8]);
  const drops = [...Array(30)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x5aa8e8, emissiveIntensity: 0.6 })); scene.add(d); d.visible = false; return d; });
  return { scene, drops, spray(t, on, col = 0xbfe6ff) { drops.forEach((d, i) => { const k = (t * 1.5 + i / 30) % 1; d.visible = on; d.material.color.set(col); d.material.emissive.set(col); d.position.set(0.85 + Math.cos(i) * 0.12 * k, 1.95 - k * 1.9, -2.2 + Math.sin(i) * 0.1 * k); }); } };
}
// 1. ECU: Pip tests the water, shivers
function s1({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(0.4, 0, -1.0); B.scene.add(pip); const c = cam(30);
  return { scene: B.scene, camera: c, update(t) {
    B.spray(t, true, 0x9fd0ff); pip.pose({ torso: [0.03, 0, Math.sin(t * 40) * 0.02], head: [0.03, Math.sin(t * 30) * 0.03, 0], rSh: [-0.4, 0, -0.9], lSh: [0, 0, 0.1] });
    pip.face({ eye: 0.9, mouth: 0.3 + Math.sin(t * 30) * 0.1, brow: 0.9, smile: -0.5, blink: 0.6 + 0.3 * Math.sin(t * 25), look: [0.4, -0.2] });
    place(c, [0.4, 1.22, lerp(0.9, 0.6, easeOut(range(t, 0, 1.4)))], [0.4, 1.22, -1.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. waiting two minutes: wall clock
function s2({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(-0.4, 0, -0.8); B.scene.add(pip);
  const clk = new THREE.Group(); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 32), mat(0xffffff, 0.4)); face.rotation.x = Math.PI / 2; clk.add(face); clk.add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 32), mat(0x2a2c34, 0.4)));
  const hh = new THREE.Group(); hh.add(at(rbox(0.05, 0.4, 0.03, mat(0x1d1a24, 0.4), 0.01), 0, 0.2, 0.06)); clk.add(hh); const mh = new THREE.Group(); mh.add(at(rbox(0.04, 0.28, 0.03, mat(0x1d1a24, 0.4), 0.01), 0, 0.14, 0.05)); clk.add(mh);
  clk.position.set(1.0, 1.9, -2.42); B.scene.add(clk);
  const lab = label('2 MIN', 0.9, 0.36, { fs: 80, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0.3, 2.3, -0.4); B.scene.add(lab);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.spray(t, true, 0x9fd0ff); hh.rotation.z = -t * 0.8; mh.rotation.z = -t * 9; lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-0.3, 0, -0.5], lSh: [-0.7, 0, 0.5], lEl: [-1.8, 0, 0], rKn: [0, 0, 0], rHip: [0, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: 0.5, smile: -0.3, blink: blink(t, 0.5), look: [0.8, 0.5] });
    place(c, [0.2, 1.5, 3.4], [0.2, 1.4, -1.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
function pipeScene(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: 5 }); scene.add(at(rbox(4.4, 6.2, 0.1, mat(0xf3e6d0, 0.9), 0.05), 0, 2.6, -0.4));
  const pts = [[-0.9, 1.5], [-0.9, 2.1], [0.9, 2.1], [0.9, 2.9], [-0.9, 2.9], [-0.9, 3.7], [0.9, 3.7], [0.9, 4.5]]; const pr = pipeRun(pts); scene.add(pr);
  const tk = tank(1.0, 0.45); tk.position.set(-0.9, 0.0, 0.0); tk.scale.setScalar(1.0); scene.add(tk);
  const sh = showerHead(); sh.position.set(0.9, 4.7, 0); sh.rotation.z = 0; scene.add(sh);
  return { scene, pr, tk, sh, L: pr.L };
}
// 3. where is it coming from? Pip peers at the pipe in the wall
function s3({ makeStage }) {
  const P = pipeScene(makeStage); const pip = makePip({ ...ROBE }); pip.scale.setScalar(1.4); pip.position.set(-1.7, 0, 0.6); P.scene.add(pip);
  const q = label('?', 0.6, 0.6, { fs: 150, bg: '#fff8c4', fg: '#b36b00' }); q.position.set(0.9, 5.0, 0.4); P.scene.add(q);
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.pr.update(0, 0.5); const ph = smooth(range(t, 0.2, 0.8)); pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [-0.2, -0.5, 0], rSh: [-0.2, 0, -0.2], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.15, mouth: 0, brow: 0.5, smile: -0.1, blink: blink(t, 0.3), look: [0.8, 0.5] });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.6, 0.9)));
    place(c, [lerp(-0.4, 0.2, easeInOut(range(t, 0, 1.6))), lerp(1.8, 3.0, easeInOut(range(t, 0, 1.6))), 8.2], [0, lerp(1.8, 3.0, easeInOut(range(t, 0, 1.6))), 0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. most people blame the water heater
function s4({ makeStage }) {
  const scene = indoor(makeStage, { sky: 0x4a5668, hemi: 1.1 }); scene.add(room({ x0: -2, x1: 2, z0: -2.6, z1: 2.8, h: 2.8, wallC: 0xe8e2d4, floorC: 0x9aa6b8 }));
  const tk = tank(1.7, 0.5); tk.position.set(0.8, 0, -1.6); scene.add(tk); plight(scene, 0xffe6c4, 5, 9, [0, 2.4, 1]);
  const pip = makePip({ ...ROBE }); pip.position.set(-0.7, 0, -0.5); pip.rotation.y = 0.5; scene.add(pip);
  const l1 = label('SLOW?', 1.0, 0.34, { fs: 70, bg: '#fff0c8', fg: '#7a4a00' }), l2 = label('BROKEN?', 1.1, 0.34, { fs: 64, bg: '#ffe0d6', fg: '#b3261e' }); l1.position.set(0.0, 2.9, -1.0); l2.position.set(0.45, 2.45, -1.0); scene.add(l1, l2);
  const c = cam(54);
  return { scene, camera: c, update(t) {
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0, 0.3, 0], lSh: [-0.4, 0, 0.6], rSh: [-0.4, 0, -0.6], lEl: [-1.8, 0, 0], rEl: [-1.8, 0, 0] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.8, smile: -0.4, blink: blink(t, 0.4), look: [0.8, 0] });
    l1.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7))); l2.scale.setScalar(0.001 + easeOut(range(t, 1.5, 1.8)));
    place(c, [lerp(0.3, 0.0, easeInOut(range(t, 0, 3.3))), 1.5, 4.0], [0.1, 1.3, -1.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5a. the water sitting in the pipe cools off
function s5a({ makeStage }) {
  const P = pipeScene(makeStage); const lab = label('COOLS IN THE PIPE', 2.2, 0.4, { fs: 56, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 5.4, 0.4); P.scene.add(lab);
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.pr.update(0, 1 - smooth(range(t, 0.2, 2.0))); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    place(c, [0, 2.9, 8.4], [0, 2.9, 0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5b. tap opens: cold water is pushed out first
function s5b({ makeStage }) {
  const P = pipeScene(makeStage); const lab = label('COLD COMES OUT FIRST', 2.4, 0.4, { fs: 54, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 5.4, 0.4); P.scene.add(lab);
  const drops = [...Array(16)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0x3aa0f0, emissive: 0x1a60b0, emissiveIntensity: 0.5 })); P.scene.add(d); return d; });
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.pr.update(0.0 + t * 1.8, 0); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    drops.forEach((d, i) => { const k = (t * 1.6 + i / 16) % 1; d.position.set(0.9 + Math.sin(i * 2) * 0.1 * k, 4.5 - k * 2.0, 0.1); d.visible = t > 0.5; });
    place(c, [0.4, 3.3, 7.8], [0.2, 3.3, 0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5c. then the hot arrives
function s5c({ makeStage }) {
  const P = pipeScene(makeStage); const lab = label('THEN HOT', 1.2, 0.38, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 5.4, 0.4); P.scene.add(lab);
  const drops = [...Array(16)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff7a30, emissive: 0xff5a10, emissiveIntensity: 0.8 })); P.scene.add(d); return d; });
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.pr.update(P.L - 0.5 + t * 1.6, 0); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    drops.forEach((d, i) => { const k = (t * 1.6 + i / 16) % 1; d.position.set(0.9 + Math.sin(i * 2) * 0.1 * k, 4.5 - k * 2.0, 0.1); });
    place(c, [0.4, 3.3, lerp(8.2, 7.2, easeInOut(range(t, 0, 1.8)))], [0.2, 3.3, 0]);
    return { exposure: 1.15, bloom: 0.35 };
  } };
}
// 6a. one small study
function s6a({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.8, 0.1, mat(0xe9f1ff, 0.9), 0.05), 0, 1.8, -1.0));
  const pg = paper(1.4, 1.9, true); pg.position.set(0, 1.6, 0); scene.add(pg); const clip = at(rbox(0.5, 0.18, 0.06, mat(0x6f6f7a, 0.5), 0.03), 0, 2.6, 0.04); scene.add(clip);
  const lab = label('ONE SMALL STUDY', 1.9, 0.4, { fs: 54, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 3.4, 0.3); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); pg.rotation.z = Math.sin(t * 1.3) * 0.04;
    place(c, [0, 1.9, lerp(7.0, 6.2, easeInOut(range(t, 0, 2.2)))], [0, 1.9, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 6b. 30%: three of ten drops go down the drain
function s6b({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 4.0, 0.1, mat(0xe9f1ff, 0.9), 0.05), 0, 1.9, -1.0));
  const dr = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: 0x3aa0f0, emissive: 0x1a60b0, emissiveIntensity: 0.4, roughness: 0.2 })); d.scale.y = 1.35; d.position.set(((i % 5) - 2) * 0.55, 3.2 - Math.floor(i / 5) * 0.75, 0); scene.add(d); dr.push(d); }
  const big = label('~30% WASTED', 2.2, 0.55, { fs: 70, bg: '#d93a2b', fg: '#fff' }); big.position.set(0, 4.1, 0.3); scene.add(big);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    dr.forEach((d, i) => { const w = i < 3; const k = w ? easeIn(range(t, 0.8 + i * 0.15, 1.8 + i * 0.15)) : 0; d.position.y = (3.2 - Math.floor(i / 5) * 0.75) - k * 2.4 + 0; d.material.color.set(w && t > 0.8 ? 0xd93a2b : 0x3aa0f0); d.material.emissive.set(w && t > 0.8 ? 0x802010 : 0x1a60b0); d.visible = !(w && k > 0.95); });
    big.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)));
    place(c, [0, 2.2, 7.6], [0, 2.2, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 7. long pipe = long wait
function s7({ makeStage }) {
  const P = pipeScene(makeStage); const lab = label('LONG PIPE = LONG WAIT', 2.4, 0.4, { fs: 52, bg: '#fff0c8', fg: '#7a4a00' }); lab.position.set(0, 5.4, 0.4); P.scene.add(lab);
  const c = cam(50);
  return { scene: P.scene, camera: c, update(t) {
    P.pr.update(t * 1.0, 0); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [lerp(0.8, 0.0, easeInOut(range(t, 0, 2.9))), 3.1, 8.6], [0, 3.2, 0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. catch the cold run-off for the plants
function s8({ makeStage }) {
  const B = bathroom(makeStage); const bucket = new THREE.Group(); bucket.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.42, 20), mat(0x4aa8ff, 0.5)), 0, 0.21, 0)); const wl = at(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x2a6fd0, emissiveIntensity: 0.3 })), 0, 0.1, 0); bucket.add(wl); bucket.position.set(0.85, 0, -1.9); B.scene.add(bucket);
  const pl = plant(); pl.position.set(-0.7, 0, -1.2); pl.scale.setScalar(1.4); B.scene.add(pl);
  const lab = label('FOR YOUR PLANTS', 1.7, 0.36, { fs: 54, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0.0, 2.35, -0.6); B.scene.add(lab);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.spray(t, true, 0x7fc4ff); wl.position.y = 0.1 + 0.25 * clamp(t / 2.3); pl.position.y = Math.max(0, Math.sin(t * 7)) * 0.15; pl.rotation.z = Math.sin(t * 7) * 0.08;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [0.1, 1.4, 4.0], [0.1, 1.1, -1.4]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9a. don't crank the heater: dial to max
function s9a({ makeStage }) {
  const scene = indoor(makeStage, { sky: 0x4a5668, hemi: 1.1 }); scene.add(room({ x0: -2, x1: 2, z0: -2.6, z1: 2.8, h: 2.8, wallC: 0xe8e2d4, floorC: 0x9aa6b8 }));
  const tk = tank(1.7, 0.5); tk.position.set(0, 0, -1.4); tk.scale.setScalar(1.3); scene.add(tk); plight(scene, 0xffe6c4, 5, 9, [0, 2.4, 1]);
  const th = thermo(); th.position.set(1.3, 0, -1.0); th.scale.setScalar(1.2); scene.add(th);
  const x = cross(0xff3b3b, 1.0); x.position.set(-1.2, 1.9, -0.8); scene.add(x);
  const c = cam(54);
  return { scene, camera: c, update(t) {
    tk.dial.rotation.z = -easeInOut(range(t, 0.2, 1.6)) * 4.0; th.set(0.35 + 0.65 * easeInOut(range(t, 0.4, 2.0)));
    x.scale.setScalar(0.001 + easeOut(range(t, 1.8, 2.15)) * 1.0);
    place(c, [lerp(0.4, 0.0, easeInOut(range(t, 0, 2.6))), 1.6, 4.2], [0.1, 1.6, -1.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9b. hotter water can scald: steam, Pip steps back (loops to the ECU)
function s9b({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(-0.4, 0, -0.7); B.scene.add(pip);
  const st = smoke(10, [0.4, 1.3, 0.8, 2.3, -2.3, -1.8], 5, { op: 0.35, r: [0.2, 0.4], cols: [0xf4f4f4, 0xe0e0e0] }); B.scene.add(st);
  const lab = label('CAN SCALD', 1.4, 0.4, { fs: 70, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0.2, 2.3, -0.4); B.scene.add(lab);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.spray(t, true, 0xffb08a); st.update(t, 1.5); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    const bk = smooth(range(t, 0.2, 0.7)); pip.position.x = -0.4 - bk * 0.5;
    pip.pose({ torso: [-0.1 * bk, 0, 0], lSh: [-0.3, 0, 0.9 * bk + 0.12], rSh: [-0.3, 0, -0.9 * bk - 0.12], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0] }); pip.face({ eye: 1.2, mouth: 0.3, brow: 0.9, smile: -0.4, blink: 0, look: [0.7, 0.2] });
    place(c, [0.1, 1.4, 4.0], [0.2, 1.3, -1.0]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}

export const CAPTIONS = [
  [0.00, 'You wait two'],
  [0.80, 'minutes for hot'],
  [1.52, 'water every morning'],
  [3.20, 'Where is it coming'],
  [4.04, 'from?'],
  [4.84, 'Most people think'],
  [5.52, 'the water heater'],
  [6.36, 'is slow or broken'],
  [8.08, 'But the hot'],
  [8.64, 'water cooled off'],
  [9.76, 'while it sat'],
  [10.28, 'in the pipe'],
  [11.20, 'and that cold'],
  [11.92, 'water has to be'],
  [12.72, 'pushed out first'],
  [14.24, 'In one small'],
  [14.96, 'study'],
  [15.80, 'about thirty percent'],
  [16.80, 'of shower water'],
  [17.64, 'was wasted waiting'],
  [19.36, 'So a long'],
  [20.24, 'pipe means a long'],
  [21.52, 'wait'],
  [22.32, 'Catch the cold'],
  [23.12, 'run-off for your'],
  [24.00, 'plants'],
  [24.76, 'And never crank'],
  [25.60, 'the heater up'],
  [26.16, 'to skip the wait'],
  [27.40, 'Hotter water can'],
  [28.32, 'scald', 29.42],
];
export const DURATION = 29.62;
export const FADES = [[7.8, 8.0, 8.06, 8.26]];
export const SHOTS = [
  { start: 0, end: 1.4, build: s1 },
  { start: 1.4, end: 3.2, build: s2 },
  { start: 3.2, end: 4.8, build: s3 },
  { start: 4.8, end: 8.1, build: s4 },
  { start: 8.1, end: 10.4, build: s5a },
  { start: 10.4, end: 12.4, build: s5b },
  { start: 12.4, end: 14.2, build: s5c },
  { start: 14.2, end: 16.4, build: s6a },
  { start: 16.4, end: 19.4, build: s6b },
  { start: 19.4, end: 22.3, build: s7 },
  { start: 22.3, end: 24.8, build: s8 },
  { start: 24.8, end: 27.4, build: s9a },
  { start: 27.4, end: 29.62, build: s9b },
];
