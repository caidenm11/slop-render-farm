import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, flame, smoke } from './fire.js';
import { blink, idle, indoor, plight, fl, door, thermo, liveSign, label, fan, tick, cross, spray, moldPatch, windowFrame } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function tileTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#9fb7bf'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#f4fbfb'; g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// bathroom: tiled back wall, mold on the ceiling, a pipe above with a drip
function bath(makeStage, { pip = true, moldK = 1, sun = 1.3 } = {}) {
  const scene = indoor(makeStage, { sky: 0x3c4a58, hemi: 1.15, sun });
  scene.add(room({ x0: -1.6, x1: 1.6, z0: -2.6, z1: 2.8, h: 2.6, wallC: 0xdcecef, floorC: 0x9db4c8, ceilC: 0xfff6e6, trim: 0x6fb8c8 }));
  const tt = tileTex(); tt.repeat.set(3, 2);
  const tile = at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.4 })), 0, 0.8, -2.49); tile.receiveShadow = true; scene.add(tile);
  const sink = new THREE.Group(); sink.add(at(rbox(0.5, 0.8, 0.4, mat(0xffffff, 0.3), 0.05), 0, 0.4, 0), at(rbox(0.8, 0.12, 0.5, mat(0xffffff, 0.3), 0.05), 0, 0.86, 0.02), at(rbox(0.06, 0.2, 0.06, mat(0xc9d2dc, 0.3, { metalness: 0.5 }), 0.02), 0, 1.02, -0.18));
  sink.position.set(-0.9, 0, -2.2); scene.add(sink);
  const mold = moldPatch(4, 20, 0.5); mold.rotation.x = Math.PI / 2; mold.position.set(0.3, 2.595, -0.6); scene.add(mold); mold.set(moldK);
  const pipe = at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 12), mat(0xb8bcc8, 0.4, { metalness: 0.5 })), 0, 2.45, -1.7); pipe.rotation.z = Math.PI / 2; scene.add(pipe);
  const drops = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: 0x4aa8ff, emissive: 0x2a6fd0, emissiveIntensity: 0.6, roughness: 0.2 })); d.scale.y = 1.4; scene.add(d); return d; });
  const p = makePip(PIP); if (pip) scene.add(p);
  const o = { scene, mold, pipe, pip: p, drops, drip(t, on = 1) { drops.forEach((d, i) => { const k = (t * 1.1 + i / 3) % 1; d.position.set(0.5, 2.38 - k * k * 2.3, -1.7); d.visible = on > 0 && k > 0.02; }); } };
  return o;
}
const hold = (pip, t, o = {}) => { pip.pose({ torso: [0.03 + idle(t), 0, 0], ...o }); };

// 1. hook: ECU face looking up, tilts up to the ceiling patch
function s1({ makeStage }) {
  const B = bath(makeStage, { pip: true }); B.pip.position.set(0.3, 0, -0.3); B.pip.rotation.y = 0;
  const c = cam(30);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0);
    B.pip.pose({ torso: [0.0, 0, 0], head: [-0.35 * smooth(range(t, 0.3, 1.0)), 0, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    B.pip.face({ eye: 1.5, mouth: 0.3, brow: 0.9, smile: -0.5, blink: blink(t, 1), look: [0, 1] });
    const k = easeInOut(range(t, 0.6, 2.4));
    place(c, [0.3, lerp(1.25, 1.45, k), lerp(1.4, 1.9, k)], [0.3, lerp(1.25, 2.1, k), -0.3]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. "do you spray bleach?": bottle front and centre
function s2({ makeStage }) {
  const B = bath(makeStage); B.pip.position.set(0.3, 0, -0.6);
  const bt = spray(); bt.scale.setScalar(1.7); B.scene.add(bt);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0);
    const pop = easeOut(range(t, 0.1, 0.5));
    bt.position.set(-0.15, 0.8 + Math.sin(t * 3) * 0.03, 0.4); bt.rotation.y = -0.4 + Math.sin(t * 1.5) * 0.15; bt.scale.setScalar(0.001 + pop * 1.7);
    B.pip.pose({ torso: [0.03 + idle(t), 0, 0], head: [0.05, 0.2, 0], rSh: [-0.6, 0, -0.4], rEl: [-1.0, 0, 0], lSh: [0, 0, 0.12] });
    B.pip.face({ eye: 1.1, mouth: 0, brow: 0.4, smile: 0.1, blink: blink(t), look: [-0.5, 0] });
    place(c, [lerp(0.5, 0.2, easeInOut(range(t, 0, 1.4))), 1.3, 2.7], [0.1, 1.0, 0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. "most people do": Pip sprays the ceiling patch
function s3({ makeStage }) {
  const B = bath(makeStage); B.pip.position.set(0.3, 0, -0.5);
  const bt = spray(); B.scene.add(bt);
  const sp = sparks(90, { speed: 2.2, spread: 0.35, gravity: -1.2, life: 0.7, color: [0.55, 0.78, 1], size: 0.06, seed: 4, dir: V(0.0, 1, -0.15) }); B.scene.add(sp);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0);
    const up = smooth(range(t, 0.0, 0.4));
    B.pip.pose({ torso: [-0.1 * up, 0, 0], head: [-0.4 * up, 0, 0], rSh: [-2.2 * up, 0, -0.1], rEl: [-0.2, 0, 0], lSh: [0, 0, 0.15] });
    B.pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.5, blink: blink(t), look: [0, 1] });
    bt.position.set(0.0, 1.9 + 0.1 * up, -0.3 + 0.0); bt.rotation.set(0, -1.5, 0.6); bt.scale.setScalar(1.3);
    const sc = (t * 4) % 0.9; sp.position.set(0.3, 2.2, -0.3); sp.update(sc);
    B.mold.set(1 - 0.0);
    place(c, [1.4, 1.4, 2.6], [0.2, 1.5, -0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4a. EPA says: a plain note card + the bleach bottle crossed out
function s4a({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  const bg = at(rbox(3.6, 3.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.6, -1.0); scene.add(bg);
  const card = label('EPA SAYS', 2.2, 0.55, { fs: 80, bg: '#1d3d6b', fg: '#ffffff' }); card.position.set(0, 2.55, 0.0); scene.add(card);
  const bt = spray(); bt.scale.setScalar(2.4); bt.position.set(0, 0.55, 0); scene.add(bt);
  const x = cross(0xff3b3b, 2.0); x.position.set(0, 1.25, 0.5); scene.add(x);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    card.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    bt.rotation.y = Math.sin(t * 1.4) * 0.3;
    x.scale.setScalar(0.001 + easeOut(range(t, 1.1, 1.45)) * 2.0);
    place(c, [0, 1.5, lerp(5.6, 4.8, easeInOut(range(t, 0, 2.4)))], [0, 1.4, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 4b. "isn't recommended as a routine mold cleanup"
function s4b({ makeStage }) {
  const B = bath(makeStage); B.pip.position.set(-0.2, 0, -0.5);
  const card = label('NOT A ROUTINE FIX', 2.4, 0.5, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); card.position.set(0.1, 2.0, -0.2); B.scene.add(card);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0);
    card.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)) * (1 + 0.02 * Math.sin(t * 6)));
    const sh = smooth(range(t, 0.6, 1.0));
    B.pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0, Math.sin(t * 7) * 0.25 * sh * (1 - smooth(range(t, 1.5, 1.8))), 0], rSh: [-1.4 * sh, 0, -0.5 * sh], rEl: [-0.5, 0, 0], lSh: [0, 0, 0.12] });
    B.pip.face({ eye: 1.0, mouth: 0, brow: -0.7 * sh, smile: -0.3, blink: blink(t) });
    B.mold.set(1);
    place(c, [lerp(0.7, 0.3, easeInOut(range(t, 0, 2.3))), 1.5, 2.9], [0, 1.3, -0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5a. cleaned patch vanishes while the pipe still drips
function s5a({ makeStage }) {
  const B = bath(makeStage, { pip: false });
  const c = cam(56);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 1); B.mold.set(1 - smooth(range(t, 0.2, 1.2)));
    place(c, [-0.2, 0.9, 1.6], [0.35, 2.2, -1.2]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5b. ...and it creeps back
function s5b({ makeStage }) {
  const B = bath(makeStage, { pip: true }); B.pip.position.set(-0.9, 0, 0.2); B.pip.rotation.y = 0.5;
  const lab = label('BACK AGAIN', 1.8, 0.45, { fs: 70, bg: '#2a2630', fg: '#ff9d6b' }); lab.position.set(0.3, 1.9, -0.6); B.scene.add(lab);
  const c = cam(56);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 1); B.mold.set(smooth(range(t, 0.2, 2.0)));
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.6, 1.9)));
    B.pip.pose({ torso: [0.05 + idle(t), 0, 0], head: [-0.3, 0.2, 0], lSh: [0, 0, 0.15], rSh: [-0.5, 0, -0.3], rEl: [-1.2, 0, 0] });
    B.pip.face({ eye: 1.25, mouth: 0.2, brow: 0.9, smile: -0.6, blink: 0, look: [0.6, 1] });
    place(c, [lerp(-0.3, 0.2, easeInOut(range(t, 0, 2.4))), 1.0, 2.6], [0.1, 1.9, -0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 6. find the moisture: Pip points at the leaking pipe
function s6({ makeStage }) {
  const B = bath(makeStage); B.pip.position.set(-0.3, 0, -0.9); B.pip.rotation.y = 0.35;
  const lab = label('LEAK', 1.0, 0.4, { fs: 90, bg: '#4aa8ff', fg: '#ffffff' }); lab.position.set(0.5, 2.0, -1.5); B.scene.add(lab);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 1);
    const pt = smooth(range(t, 0.3, 0.7));
    B.pip.pose({ torso: [0.03 + idle(t), 0, 0], head: [-0.3 * pt, 0, 0], rSh: [-0.2 * pt, 0, -2.4 * pt], rEl: [0, 0, 0], lSh: [0, 0, 0.12] });
    B.pip.face({ eye: 1.15, mouth: 0.2 * pt, brow: 0.5, smile: 0.2, blink: blink(t, 1), look: [0.8, 1] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.1)) * (1 + 0.03 * Math.sin(t * 7)));
    place(c, [lerp(0.7, 0.3, easeInOut(range(t, 0, 2.7))), 1.3, 3.1], [0.2, 1.4, -1.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 7. dry within two days: fan + clock label
function s7({ makeStage }) {
  const B = bath(makeStage, { pip: false });
  const f = fan(); f.position.set(0.1, 0, -0.3); f.scale.setScalar(1.8); B.scene.add(f);
  const lab = label('24–48 HOURS', 1.6, 0.42, { fs: 70, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0.2, 2.0, -0.3); B.scene.add(lab);
  const win = windowFrame(0.9, 0.9); win.position.set(-1.0, 1.5, -2.48); B.scene.add(win);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0); f.update(t, 22); f.rotation.y = Math.sin(t * 0.8) * 0.5;
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.0)));
    place(c, [lerp(-0.6, 0.4, easeInOut(range(t, 0, 2.6))), 1.2, 3.0], [0.1, 1.2, -0.3]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8a. scrub a small patch off the tiles with a sponge
function s8a({ makeStage }) {
  const B = bath(makeStage); B.pip.position.set(0.0, 0, -1.6); B.pip.rotation.y = 0;
  const m2 = moldPatch(9, 16, 0.3); m2.position.set(0.25, 1.1, -2.47); B.scene.add(m2);
  const sponge = rbox(0.18, 0.1, 0.1, mat(0xffd23f, 0.9), 0.03); B.scene.add(sponge);
  const c = cam(52);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0); B.mold.set(0); const sc = Math.sin(t * 9);
    m2.set(1 - smooth(range(t, 0.4, 2.0)));
    sponge.position.set(0.3 + sc * 0.2, 1.1 + Math.sin(t * 4.5) * 0.08, -2.4);
    B.pip.position.set(-0.45, 0, -1.8); 
    B.pip.pose({ torso: [0.05, 0, 0], rSh: [-1.7, 0, -0.1 + sc * 0.2], rEl: [-0.6, 0, 0], lSh: [0, 0, 0.12] });
    B.pip.face({ eye: 1.05, mouth: 0, brow: -0.3, smile: 0.2, blink: blink(t), look: [0, 0.3] });
    place(c, [0.9, 1.35, 0.9], [0.3, 1.05, -2.2]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8b. detergent + water in a bucket with bubbles
function s8b({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  scene.add(at(rbox(3.6, 3.4, 0.1, mat(0xdcecef, 0.9), 0.05), 0, 1.6, -1.0));
  const bucket = new THREE.Group(); bucket.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.6, 24), mat(0x4aa8ff, 0.5)), 0, 0.3, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, emissive: 0x2a6fd0, emissiveIntensity: 0.3, roughness: 0.1 })), 0, 0.56, 0)); scene.add(bucket);
  const bub = [...Array(14)].map((_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + (i % 4) * 0.02, 12, 9), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.8 })); scene.add(b); return b; });
  const dt = rbox(0.28, 0.5, 0.18, mat(0xffd23f, 0.5), 0.07); dt.position.set(0.85, 0.25, 0.1); scene.add(dt);
  const dl = label('SOAP', 0.2, 0.14, { fs: 60 }); dl.position.set(0.85, 0.28, 0.2); scene.add(dl);
  const lab = label('DETERGENT + WATER', 2.0, 0.4, { fs: 60, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 2.1, 0); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    bub.forEach((b, i) => { const k = (t * 0.5 + i * 0.13) % 1; b.position.set(Math.sin(i * 2.1 + t) * 0.28, 0.62 + k * 0.9, Math.cos(i * 1.7) * 0.2); b.scale.setScalar(clamp(k * 4) * (1 - k * 0.4)); });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [lerp(0.3, 0, easeInOut(range(t, 0, 2.2))), 1.2, 5.4], [0, 0.95, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 9. never mix: two bottles collide into a toxic cloud
function s9({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  scene.add(at(rbox(3.6, 3.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.6, -1.0));
  const a = spray(); const b = spray(); scene.add(a, b);
  const lb = label('OTHER CLEANER', 1.5, 0.3, { fs: 60, bg: '#e7d5ff', fg: '#4b2a7a' }); scene.add(lb);
  const gas = smoke(14, [-0.4, 0.4, 0.2, 0.8, -0.2, 0.2], 12, { op: 0.55, r: [0.15, 0.3], cols: [0x9be34a, 0x6fbf3a] }); scene.add(gas);
  const x = cross(0xff3b3b, 2.2); x.position.set(0, 1.7, 0.7); scene.add(x);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    const k = easeInOut(range(t, 0.2, 1.0)); const hit = range(t, 0.95, 1.1);
    a.position.set(lerp(-1.4, -0.28, k), 1.3, 0); b.position.set(lerp(1.4, 0.28, k), 1.3, 0); a.rotation.y = 0.3; b.rotation.y = Math.PI - 0.3; b.rotation.y = -0.3; b.scale.x = -1;
    lb.position.set(lerp(1.4, 0.28, k), 0.95, 0.4); lb.scale.setScalar(k > 0.01 ? 1 : 0.001);
    gas.visible = t > 1.0; gas.update(t, 1.5); gas.position.y = 0.6 + clamp((t - 1.0)) * 0.7;
    x.scale.setScalar(0.001 + easeOut(range(t, 1.3, 1.65)) * 2.2);
    place(c, [0, 1.5, lerp(5.0, 4.2, easeInOut(range(t, 0, 2.3)))], [0, 1.45, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 10. report leaks to your landlord: Pip texts, landlord receives
function s10({ makeStage }) {
  const B = bath(makeStage, { pip: true }); B.pip.position.set(-0.5, 0, -0.3); B.pip.rotation.y = 0.4;
  const ll = makePip({ shirt: 0x3a7d5c, pants: 0x5a4a3a, hair: 0x8a8a8a, stache: true }); ll.position.set(1.0, 0, -0.6); ll.rotation.y = -0.5; B.scene.add(ll);
  const phone = rbox(0.14, 0.26, 0.03, mat(0x1d1a24, 0.4), 0.02); B.scene.add(phone);
  const msg = label('LEAK!', 0.9, 0.36, { fs: 70, bg: '#2fcf6a', fg: '#fff' }); B.scene.add(msg);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 1);
    B.pip.pose({ torso: [0.04, 0, 0], rSh: [-1.1, 0, -0.5], rEl: [-1.1, 0, 0], lSh: [-1.1, 0, 0.5], lEl: [-1.1, 0, 0] });
    B.pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.4, blink: blink(t), look: [0, -0.5] });
    phone.position.set(-0.5 + 0.0, 0.95, 0.12); phone.rotation.set(-0.5, 0.4, 0);
    const fly = easeInOut(range(t, 0.7, 1.8)); msg.position.set(lerp(-0.4, 0.9, fly), lerp(1.2, 1.8, fly) + Math.sin(fly * 3.14) * 0.3, 0.0); msg.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.0)));
    const got = smooth(range(t, 1.8, 2.2));
    ll.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-0.5 * got, 0, -0.3], lSh: [0, 0, 0.12] });
    ll.face({ eye: 1.1, mouth: 0, brow: 0.2, smile: lerp(0.1, 0.8, got), blink: blink(t, 0.6), look: [-0.3, 0] });
    place(c, [lerp(0.8, 0.2, easeInOut(range(t, 0, 2.9))), 1.4, 3.3], [0.2, 1.1, -0.3]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 11. payoff: ceiling clean, pipe fixed, thumbs up; loops to the face look-up
function s11({ makeStage }) {
  const B = bath(makeStage); B.pip.position.set(0.3, 0, -0.3);
  const ck = tick(0x2fcf6a, 1.3); ck.position.set(0.3, 2.2, -0.3); B.scene.add(ck);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.drip(t, 0); B.mold.set(0); B.pipe.material.color.set(0x7fcf9a);
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 1.3);
    const th = smooth(range(t, 0.2, 0.6));
    B.pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [-0.15, 0, 0], rSh: [-1.6 * th, 0, -0.3], rEl: [-1.2 * th, 0, 0], lSh: [0, 0, 0.12] });
    B.pip.face({ eye: 1.1, mouth: 0, brow: 0, smile: 1, blink: blink(t, 0.3), look: [0, 0.5] });
    place(c, [lerp(0.8, 0.3, easeInOut(range(t, 0, 2.9))), 1.4, lerp(3.4, 2.9, easeInOut(range(t, 0, 2.9)))], [0.3, 1.4, -0.3]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}

export const CAPTIONS = [
  [0.00, 'Black spots on your'],
  [1.04, 'bathroom ceiling'],
  [2.40, 'Do you spray'],
  [2.96, 'bleach?'],
  [3.84, 'Most people do'],
  [5.20, 'But the EPA'],
  [6.20, 'says bleach isn\'t'],
  [7.52, 'recommended as a routine'],
  [8.64, 'mold cleanup'],
  [9.80, 'And if you'],
  [10.24, 'don\'t fix the water'],
  [11.12, 'problem'],
  [11.84, 'the mold will'],
  [12.60, 'most likely come'],
  [13.36, 'back'],
  [14.16, 'So find the moisture'],
  [15.87, 'like a leak'],
  [16.88, 'Dry wet areas'],
  [18.12, 'within two days'],
  [19.52, 'Scrub small patches'],
  [20.72, 'off hard surfaces'],
  [21.84, 'with detergent and water'],
  [23.76, 'Never mix bleach'],
  [24.72, 'with other cleaners'],
  [26.12, 'And report leaks'],
  [26.96, 'to your landlord'],
  [27.84, 'right away'],
  [28.96, 'Fix the water'],
  [30.08, 'not just the stain', 31.66],
];
export const DURATION = 31.86;
export const FADES = [[4.8, 5.0, 5.06, 5.26]];
export const SHOTS = [
  { start: 0, end: 2.4, build: s1 },
  { start: 2.4, end: 3.84, build: s2 },
  { start: 3.84, end: 5.2, build: s3 },
  { start: 5.2, end: 7.6, build: s4a },
  { start: 7.6, end: 9.8, build: s4b },
  { start: 9.8, end: 12.0, build: s5a },
  { start: 12.0, end: 14.2, build: s5b },
  { start: 14.2, end: 16.9, build: s6 },
  { start: 16.9, end: 19.5, build: s7 },
  { start: 19.5, end: 21.6, build: s8a },
  { start: 21.6, end: 23.8, build: s8b },
  { start: 23.8, end: 26.1, build: s9 },
  { start: 26.1, end: 29.0, build: s10 },
  { start: 29.0, end: 31.86, build: s11 },
];
