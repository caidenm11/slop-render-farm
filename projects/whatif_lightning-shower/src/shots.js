import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, smoke } from './fire.js';
import { blink, idle, indoor, plight, fl, liveSign, label, tick, cross, sun, bolt, stormTex, showerHead, faucet, phoneCorded, phoneCell, house } from './x.js';

const ROBE = { coat: 0xf4f1ea, pants: 0xf4f1ea, shirt: 0xf4f1ea, shoes: 0xd8d0c0 };
const flashAt = (t, ts) => ts.reduce((m, a) => Math.max(m, Math.exp(-Math.abs(t - a) * 14) * (t >= a ? 1 : 0.0)), 0);
function bathroom(makeStage, { storm = 1 } = {}) {
  const scene = indoor(makeStage, { sky: 0x3c4a58, hemi: 0.9 });
  scene.add(room({ x0: -2, x1: 2, z0: -2.6, z1: 2.8, h: 2.6, wallC: 0xdcecef, floorC: 0x9db4c8, ceilC: 0xfff6e6, trim: 0x6fb8c8 }));
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#9fb7bf'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = '#f4fbfb'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
  const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(4, 2.4);
  scene.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.4 })), 0, 1.2, -2.49));
  const st = stormTex(); st.repeat.set(1, 1);
  const glass = at(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })), -1.2, 1.7, -2.47); scene.add(glass);
  const fm = mat(0xfff6e6, 0.6); scene.add(at(rbox(1.15, 0.07, 0.1, fm, 0.02), -1.2, 2.33, -2.45), at(rbox(1.15, 0.07, 0.1, fm, 0.02), -1.2, 1.07, -2.45), at(rbox(0.07, 1.3, 0.1, fm, 0.02), -1.72, 1.7, -2.45), at(rbox(0.07, 1.3, 0.1, fm, 0.02), -0.68, 1.7, -2.45));
  const sh = showerHead(); sh.position.set(1.0, 2.0, -2.3); sh.rotation.x = 0; scene.add(sh);
  const hose = at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), mat(0xb8bcc8, 0.4, { metalness: 0.5 })), 1.0, 2.5, -2.4); scene.add(hose);
  const L = plight(scene, 0xffe6c4, 4, 9, [0, 2.2, 0.8]);
  const bl = bolt(1.0, 4, 0.05); bl.position.set(-1.2, 2.2, -2.44); scene.add(bl);
  return { scene, glass, st, sh, L, bl, hose, storm(t, flashes = [1.3, 1.6]) { st.offset.y = -t * 1.5; const f = storm ? flashAt(t, flashes) : 0; glass.material.color.setScalar(1 + f * 2); bl.visible = f > 0.3; L.intensity = 4 + f * 10; return f; } };
}
// 1. hook: ECU, lightning flash through the window behind
function s1({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(-0.6, 0, 0.5); B.scene.add(pip);
  const c = cam(30);
  return { scene: B.scene, camera: c, update(t) {
    const f = B.storm(t, [0.1, 0.9, 1.7]);
    pip.pose({ torso: [0.03, 0, 0], head: [0.03, Math.sin(t * 3) * 0.05, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    pip.face({ eye: 1.3 + f * 0.3, mouth: 0.4, brow: 1, smile: -0.5, blink: 0, look: [-0.6, 0.4] });
    const sh = shake(t, 1 + f * 4, 2);
    place(c, [-0.6 + sh[0] * 3, 1.22 + sh[1] * 3, lerp(2.1, 1.8, easeOut(range(t, 0, 2.2)))], [-0.6 + sh[0] * 2, 1.22, 0.5]);
    return { exposure: 1.05 + f * 0.5, bloom: 0.4 + f * 0.6 };
  } };
}
// 2. is it safe to take a shower? Pip in a robe by the shower
function s2({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(0.3, 0, -1.0); B.scene.add(pip);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    const f = B.storm(t, [1.4]);
    pip.pose({ torso: [0.02 + idle(t), 0, 0], head: [0, 0.3, 0], rSh: [-1.5, 0, -0.5], rEl: [-0.4, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.15, mouth: 0, brow: 0.5, smile: -0.1, blink: blink(t, 0.3), look: [0.7, 0.5] });
    place(c, [lerp(-0.3, 0.3, easeInOut(range(t, 0, 2.0))), 1.4, 3.4], [0.4, 1.4, -1.5]);
    return { exposure: 1.05 + f * 0.4, bloom: 0.3 + f * 0.4 };
  } };
}
// 3. most people: you're indoors, so you're safe
function s3({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(0.4, 0, -0.8); B.scene.add(pip);
  const lab = label('INDOORS = SAFE?', 1.7, 0.38, { fs: 64, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0.25, 2.25, -0.6); B.scene.add(lab);
  const c = cam(56);
  return { scene: B.scene, camera: c, update(t) {
    const f = B.storm(t, [0.8, 2.6]);
    pip.pose({ torso: [0.0 + idle(t), 0, 0], lSh: [-0.4, 0, 0.6], rSh: [-0.4, 0, -0.6], lEl: [-1.8, 0, 0], rEl: [-1.8, 0, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.9, blink: blink(t, 0.5), look: [0, 0] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    place(c, [0.3, 1.4, 4.0], [0.2, 1.3, -0.8]);
    return { exposure: 1.05 + f * 0.4, bloom: 0.3 + f * 0.4 };
  } };
}
// 4. lightning travels down the pipe to the shower head
function s4({ makeStage }) {
  const B = bathroom(makeStage);
  const pipe = at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 14), mat(0xb8bcc8, 0.3, { metalness: 0.6 })), 1.0, 1.8, -2.4); B.scene.add(pipe);
  const spk = glowSprite(0xfff2a0, 0.9); B.scene.add(spk); const bl = bolt(1.4, 9, 0.08); bl.position.set(1.0, 3.3, -2.3); B.scene.add(bl);
  const sp = sparks(60, { speed: 1.4, spread: 1.0, gravity: -2, life: 0.5, size: 0.09, seed: 4, color: [1, 0.95, 0.5], dir: V(0, -1, 0.4) }); sp.position.set(1.0, 1.9, -2.2); B.scene.add(sp);
  const c = cam(52);
  return { scene: B.scene, camera: c, update(t) {
    const f = B.storm(t, [2.1]); const k = easeIn(range(t, 0.2, 1.9));
    spk.position.set(1.0, lerp(3.4, 2.0, k), -2.3); spk.visible = t < 2.2; bl.visible = t < 0.6 || (t > 2.05 && t < 2.3);
    sp.update(Math.max(0, t - 2.0)); sp.visible = t > 2.0;
    place(c, [0.6, 1.9, 3.2], [1.0, 2.0, -2.2]);
    return { exposure: 1.05 + f * 0.2, bloom: 0.4 + f * 0.3 };
  } };
}
// 5a. NWS says: avoid plumbing
function s5a({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(-0.2, 0, -0.9); B.scene.add(pip);
  const card = label('NWS SAYS', 1.3, 0.38, { fs: 70, bg: '#1d3d6b', fg: '#fff' }); card.position.set(-0.1, 2.2, -0.7); B.scene.add(card);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    const f = B.storm(t, [1.9]); const st = smooth(range(t, 0.4, 0.7));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.6 * st, 0, -0.1], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.1, mouth: 0.1, brow: -0.4 * st, smile: -0.1, blink: blink(t, 0.5) });
    card.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    place(c, [lerp(0.5, 0, easeInOut(range(t, 0, 2.2))), 1.4, 3.3], [0, 1.3, -0.9]);
    return { exposure: 1.05 + f * 0.4, bloom: 0.3 + f * 0.4 };
  } };
}
// 5b. plumbing: faucet crossed out
function iconBoard(makeStage, items, titleText) {
  const scene = makeStage({ shadowSize: 3 });
  scene.add(at(rbox(3.4, 4.6, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 2.2, -0.6));
  const t1 = label(titleText, 2.2, 0.46, { fs: 62, bg: '#1d3d6b', fg: '#fff' }); t1.position.set(0, 4.95, 0.05); scene.add(t1);
  const ic = items.map((mk, i) => { const o = mk(); o.position.set(0, 4.0 - i * 1.25, 0.1); scene.add(o); const x = cross(0xff3b3b, 0.9); x.position.set(0.8, 4.0 - i * 1.25, 0.4); scene.add(x); return { o, x }; });
  return { scene, ic };
}
function s5b({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.4, 0.1, mat(0xdcecef, 0.9), 0.05), 0, 1.6, -1.0));
  const fc = faucet(); fc.scale.setScalar(3); fc.position.set(0, 1.4, 0); scene.add(fc);
  const wat = [...Array(14)].map((_, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x7fc4ff, emissive: 0x2a6fd0, emissiveIntensity: 0.5 })); scene.add(d); return d; });
  const x = cross(0xff3b3b, 2.0); x.position.set(0, 1.6, 0.8); scene.add(x);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    wat.forEach((d, i) => { const k = (t * 1.2 + i / 14) % 1; d.position.set(0, 1.0 - k * 1.3, 0.5); d.scale.y = 1.6; });
    x.scale.setScalar(0.001 + easeOut(range(t, 0.6, 0.95)) * 2.0);
    place(c, [0, 1.5, 6.0], [0, 1.4, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 6. no showers, no hand washing, no dishes
function s6({ makeStage }) {
  const plate = () => { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.06, 24), mat(0xcfe6ff, 0.3)), 0, 0, 0)); g.children[0].rotation.x = Math.PI / 2; g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.02, 6, 24), mat(0x6f9bd6, 0.4)), 0, 0, 0.04)); return g; };
  const sh = () => { const g = showerHead(); g.scale.setScalar(1.6); g.rotation.z = -0.6; return g; };
  const fc = () => { const g = faucet(); g.scale.setScalar(1.6); return g; };
  const B = iconBoard(makeStage, [sh, fc, plate], 'AVOID PLUMBING');
  const labs = ['SHOWER', 'HANDS', 'DISHES'].map((s, i) => { const l = label(s, 1.1, 0.3, { fs: 62, bg: '#ffffff', fg: '#1d1a24' }); l.position.set(-0.8, 4.0 - i * 1.25 - 0.45, 0.2); B.scene.add(l); return l; });
  const c = cam(50);
  return { scene: B.scene, camera: c, update(t) {
    B.ic.forEach(({ x }, i) => x.scale.setScalar(0.001 + easeOut(range(t, 0.1 + i * 1.0, 0.45 + i * 1.0)) * 0.9));
    place(c, [0, 2.9, 8.6], [0, 2.55, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 7. corded phones are out
function s7({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.6, -1.0));
  const p = phoneCorded(); p.scale.setScalar(2.2); p.position.set(0, 1.3, 0); scene.add(p);
  const lab = label('CORDED PHONE', 1.8, 0.4, { fs: 56, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0, 2.9, 0.3); scene.add(lab);
  const x = cross(0xff3b3b, 2.0); x.position.set(0, 1.3, 0.8); scene.add(x);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    p.rotation.y = Math.sin(t * 1.5) * 0.3; p.rotation.x = -0.8; lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    x.scale.setScalar(0.001 + easeOut(range(t, 0.6, 0.95)) * 2.0);
    place(c, [0, 1.6, 6.2], [0, 1.5, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 8. cell and cordless phones are fine
function s8({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.6, -1.0));
  const cell = phoneCell(); cell.scale.setScalar(2.4); cell.position.set(-0.8, 1.4, 0); scene.add(cell);
  const cl = new THREE.Group(); cl.add(rbox(0.2, 0.55, 0.08, mat(0x2a2c34, 0.5), 0.04), at(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), mat(0x2a2c34, 0.5)), 0.07, 0.35, 0), at(rbox(0.12, 0.12, 0.02, new THREE.MeshBasicMaterial({ color: 0x8dc8ff, toneMapped: false }), 0.01), 0, 0.1, 0.045)); cl.scale.setScalar(2.2); cl.position.set(0.8, 1.4, 0); scene.add(cl);
  const l1 = label('CELL', 0.8, 0.32, { fs: 70, bg: '#d3f3e2', fg: '#146c43' }), l2 = label('CORDLESS', 1.0, 0.3, { fs: 54, bg: '#d3f3e2', fg: '#146c43' }); l1.position.set(-0.75, 2.75, 0.3); l2.position.set(0.72, 2.75, 0.3); scene.add(l1, l2);
  const t1 = tick(0x2fcf6a, 1.2), t2 = tick(0x2fcf6a, 1.2); t1.position.set(-0.8, 0.35, 0.4); t2.position.set(0.8, 0.35, 0.4); scene.add(t1, t2);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    l1.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); l2.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.0)));
    t1.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8)) * 1.2); t2.scale.setScalar(0.001 + easeOut(range(t, 1.1, 1.4)) * 1.2);
    cell.rotation.y = Math.sin(t * 1.5) * 0.3; cl.rotation.y = Math.sin(t * 1.5 + 1) * 0.3;
    place(c, [0, 1.7, 7.0], [0, 1.6, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 9a. the storm passes
function s9a({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(-1.0, 0, -0.4); pip.rotation.y = 0.5; B.scene.add(pip);
  const sn = sun(0.12); sn.position.set(-1.2, 1.9, -2.43); B.scene.add(sn); sn.visible = false;
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.storm(t, []); const clear = smooth(range(t, 0.6, 1.4));
    B.glass.material.map = null; B.glass.material.color.set(new THREE.Color(0x2a3350).lerp(new THREE.Color(0xbfe6ff), clear)); B.glass.material.needsUpdate = true; sn.visible = clear > 0.5; sn.scale.setScalar(clear * 1.2);
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-0.2, 0, -0.1], lSh: [0, 0, 0.12], head: [0, 0.6, 0] }); pip.face({ eye: 1.05, mouth: 0, brow: 0, smile: 0.2 + 0.7 * clear, blink: blink(t, 0.4), look: [-0.9, 0.3] });
    place(c, [lerp(0.8, 0.2, easeInOut(range(t, 0, 1.6))), 1.5, 3.3], [-0.6, 1.5, -1.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9b. then shower: Pip enjoys the shower
function s9b({ makeStage }) {
  const B = bathroom(makeStage); const pip = makePip({ ...ROBE }); pip.position.set(0.9, 0, -1.7); B.scene.add(pip);
  const sp = [...Array(30)].map((_, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x5aa8e8, emissiveIntensity: 0.6 })); B.scene.add(d); return d; });
  const ck = tick(0x2fcf6a, 1.2); ck.position.set(-0.1, 2.2, -1.0); B.scene.add(ck);
  const c = cam(54);
  return { scene: B.scene, camera: c, update(t) {
    B.storm(t, []); B.glass.material.map = null; B.glass.material.color.set(0xbfe6ff);
    sp.forEach((d, i) => { const k = (t * 1.5 + i / 30) % 1; d.position.set(0.95 + Math.cos(i) * 0.12 * k, 1.95 - k * 1.9, -2.2 + Math.sin(i) * 0.1 * k); });
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.7, 0, -0.1], rEl: [-0.4, 0, 0], lSh: [0, 0, 0.12] }); pip.face({ eye: 1.1, mouth: 0.1, brow: 0, smile: 1, blink: blink(t, 0.3), look: [0, 0.5] });
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 1.2);
    place(c, [lerp(-0.4, 0.2, easeInOut(range(t, 0, 1.8))), 1.4, 3.3], [0.4, 1.3, -1.5]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}
// 10a. staying inside is good
function s10a({ makeStage }) {
  const scene = makeStage({ shadowSize: 4 }); scene.add(at(rbox(14, 0.4, 14, mat(0x8fd694, 0.9), 0.1), 0, -0.2, 0));
  const h = house(); h.scale.setScalar(1.5); scene.add(h);
  const ck = tick(0x2fcf6a, 1.4); ck.position.set(0, 2.6, 0.9); scene.add(ck);
  const lab = label('INSIDE', 1.2, 0.4, { fs: 80, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0, 3.6, 0.9); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.65)) * 1.4); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4)));
    place(c, [lerp(1.0, 0.2, easeInOut(range(t, 0, 1.6))), 2.0, 7.4], [0, 1.9, 0]);
    return { exposure: 1.2, bloom: 0.3 };
  } };
}
// 10b. staying off the water is better
function s10b({ makeStage }) {
  const B = bathroom(makeStage); B.glass.material.map = null; B.glass.material.color.set(0xbfe6ff);
  const pip = makePip({ ...ROBE }); pip.position.set(-0.3, 0, -0.9); B.scene.add(pip);
  const fc = faucet(); fc.scale.setScalar(2.2); fc.position.set(1.0, 1.2, -2.0); B.scene.add(fc);
  const x = cross(0xff3b3b, 1.0); x.position.set(1.0, 1.9, -1.7); B.scene.add(x);
  const lab = label('OFF THE WATER', 2.0, 0.42, { fs: 58, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0.1, 2.3, -0.7); B.scene.add(lab);
  const c = cam(56);
  return { scene: B.scene, camera: c, update(t) {
    B.storm(t, []); B.glass.material.color.set(0xbfe6ff);
    x.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)) * 1.0); lab.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.0)));
    const up = smooth(range(t, 0.2, 0.6));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-0.2, 0, -1.0 * up], lSh: [-0.2, 0, 1.0 * up], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0, smile: 0.9, blink: blink(t, 0.3) });
    place(c, [lerp(0.5, 0.0, easeInOut(range(t, 0, 2.5))), 1.4, 4.0], [0.2, 1.3, -1.2]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}

export const CAPTIONS = [
  [0.00, 'A thunderstorm is right'],
  [1.28, 'overhead'],
  [2.24, 'Is it safe'],
  [2.88, 'to take a shower?'],
  [4.24, 'Most people think'],
  [5.44, 'you\'re indoors'],
  [6.48, 'so you\'re safe'],
  [7.68, 'But lightning can'],
  [8.76, 'travel through plumbing'],
  [10.24, 'The National Weather'],
  [11.12, 'Service says avoid'],
  [12.56, 'plumbing in a storm'],
  [14.16, 'no showers'],
  [15.12, 'no hand washing'],
  [16.32, 'no dishes'],
  [17.44, 'Corded phones are'],
  [18.36, 'out too'],
  [19.28, 'Cell phones and cordless'],
  [20.44, 'phones are fine'],
  [21.60, 'So wait for the'],
  [22.68, 'storm to pass'],
  [23.76, 'then shower'],
  [24.96, 'Staying inside is good'],
  [26.64, 'Staying off the water'],
  [27.92, 'is better', 29.10],
];
export const DURATION = 29.30;
export const FADES = [[7.3, 7.5, 7.56, 7.76]];
export const SHOTS = [
  { start: 0, end: 2.2, build: s1 },
  { start: 2.2, end: 4.2, build: s2 },
  { start: 4.2, end: 7.7, build: s3 },
  { start: 7.7, end: 10.2, build: s4 },
  { start: 10.2, end: 12.4, build: s5a },
  { start: 12.4, end: 14.2, build: s5b },
  { start: 14.2, end: 17.4, build: s6 },
  { start: 17.4, end: 19.3, build: s7 },
  { start: 19.3, end: 21.6, build: s8 },
  { start: 21.6, end: 23.2, build: s9a },
  { start: 23.2, end: 25.0, build: s9b },
  { start: 25.0, end: 26.6, build: s10a },
  { start: 26.6, end: 29.3, build: s10b },
];
