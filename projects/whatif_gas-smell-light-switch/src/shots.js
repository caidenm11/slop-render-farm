import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room, flame, smoke, walkPose, noSign } from './fire.js';
import { blink, idle, indoor, plight, fl, door, liveSign, label, tick, cross, stove, lightSwitch, gasBlob, stinkLines, windowFrame } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const NEI = { shirt: 0x3a7d5c, pants: 0x5a4a3a, hair: 0x8a8a8a, stache: true };
function kitchen(makeStage, { sky = 0x3a4048, hemi = 1.1 } = {}) {
  const scene = indoor(makeStage, { sky, hemi });
  scene.add(room({ x0: -2, x1: 2, z0: -3, z1: 2.6, h: 2.6, wallC: 0xf6ead0, floorC: 0xa8b4c8, trim: 0x6fb8c8 }));
  const st = stove(); st.position.set(-0.8, 0, -2.6); scene.add(st);
  scene.add(at(rbox(1.2, 0.9, 0.7, mat(0xb08a5a, 0.8), 0.04), -2.0 + 0.8 - 0.0 + 0.0, 0.45, -2.6).translateX(-0.0));
  const sw = lightSwitch(); sw.position.set(1.97, 1.25, -0.6); sw.rotation.y = -Math.PI / 2; scene.add(sw);
  const d = door({ w: 0.9, col: 0x6f9bd6 }); d.position.set(0.5, 0, -2.99); scene.add(d);
  const gas = gasBlob(26, 5); scene.add(gas);
  plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0.5]);
  return { scene, st, sw, door: d, gas };
}
// 1. hook: ECU face, nose twitching, green stink lines
function s1({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.3); K.scene.add(pip);
  const sl = stinkLines(5); sl.position.set(0, 1.35, 0.75); sl.scale.setScalar(1.6); K.scene.add(sl);
  const c = cam(30);
  return { scene: K.scene, camera: c, update(t) {
    sl.update(t);
    K.gas.update(t, 0.6, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    pip.pose({ torso: [0.03, 0, 0], head: [0.03 + Math.sin(t * 22) * 0.015, Math.sin(t * 3) * 0.05, 0], lSh: [0, 0, 0.1], rSh: [0, 0, -0.1] });
    pip.face({ eye: 1.2 + 0.1 * Math.sin(t * 11), mouth: 0, brow: 0.8, smile: -0.4, blink: blink(t, 1.2) * 0.8, look: [Math.sin(t * 2) * 0.6, 0.1] });
    pip.j.nose.scale.setScalar(1 + 0.15 * Math.sin(t * 22));
    place(c, [0, 1.22, lerp(2.0, 1.6, easeOut(range(t, 0, 2.8)))], [0, 1.2, 0.3]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. "do you flip a light on?": hand drifting toward the switch
function s2({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP); pip.position.set(1.15, 0, -0.6); pip.rotation.y = Math.PI / 2; K.scene.add(pip);
  const c = cam(52);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 0.5, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    const r = smooth(range(t, 0.2, 1.8));
    pip.pose({ torso: [0.05, 0, 0], rSh: [-1.6 * r, 0, -0.05], rEl: [-0.3 * r, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.15, mouth: 0, brow: 0.5, smile: -0.1, blink: blink(t, 0.5), look: [0.9, 0.2] });
    place(c, [lerp(1.7, 1.1, easeInOut(range(t, 0, 2.1))), 1.4, 2.2], [1.3, 1.2, -0.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. most people sniff around for the source
function s3({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP); K.scene.add(pip);
  const sl = stinkLines(4); sl.scale.setScalar(1.2); K.scene.add(sl);
  const c = cam(54);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 0.55, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    const x = lerp(0.9, -0.7, easeInOut(range(t, 0, 2.5)));
    pip.position.set(x, 0, -1.3); pip.rotation.y = Math.PI * 0.9;
    pip.pose({ torso: [0.35, 0, 0], head: [0.2, Math.sin(t * 7) * 0.2, 0], ...{ lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] } });
    pip.face({ eye: 1.1, mouth: 0, brow: 0.4, smile: -0.1, blink: blink(t, 0.4), look: [0, -0.4] });
    sl.position.set(x, 1.5, -1.3); sl.update(t);
    place(c, [0.3, 1.5, 2.2], [0, 1.0, -1.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. natural gas has no smell: an almost invisible blob, nose crossed out
function s4({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP); pip.position.set(0.55, 0, -0.5); pip.rotation.y = -0.3; K.scene.add(pip);
  K.gas.mat.opacity = 0.1;
  const lab = label('NATURAL GAS', 1.5, 0.36, { fs: 60, bg: '#fff8c4', fg: '#7a6a00' }); lab.position.set(-0.2, 1.9, -1.4); K.scene.add(lab);
  const lab2 = label('NO SMELL', 1.5, 0.45, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); lab2.position.set(0.1, 2.2, -0.7); K.scene.add(lab2);
  const x = cross(0xff3b3b, 0.7); x.position.set(0.55, 1.65, -0.1); K.scene.add(x);
  const c = cam(54);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, easeOut(range(t, 0, 1.0)), [1.6, 1.6], [0, 2.3], [-0.3, -1.4]);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); lab2.scale.setScalar(0.001 + easeOut(range(t, 1.3, 1.6)));
    x.scale.setScalar(0.001 + easeOut(range(t, 1.8, 2.1)) * 0.7);
    pip.pose({ torso: [0.03 + idle(t), 0, 0], head: [0, Math.sin(t * 1.5) * 0.2, 0], lSh: [0, 0, 0.12], rSh: [0, 0, -0.12] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: 0, blink: blink(t, 0.2), look: [-0.5, 0] });
    place(c, [lerp(0.6, -0.2, easeInOut(range(t, 0, 2.4))), 1.5, 3.4], [-0.1, 1.3, -1.2]);
    return { exposure: 1.1, bloom: 0.2 };
  } };
}
// 5a. gas companies add a chemical: a vial drips into the gas line
function s5a({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  scene.add(at(rbox(3.6, 3.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.6, -1.0));
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4, 20), mat(0xf2c230, 0.5, { metalness: 0.2 })); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 0.9, 0); scene.add(pipe);
  const vial = new THREE.Group(); vial.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 18), new THREE.MeshStandardMaterial({ color: 0xcfe9d0, transparent: true, opacity: 0.65, roughness: 0.1 })), 0, 0, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 18), mat(0x8fd05a, 0.3)), 0, -0.08, 0), at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 18), mat(0xcfe9d0, 0.3)), 0, -0.4, 0));
  vial.children[2].rotation.x = Math.PI; vial.position.set(0, 2.2, 0); vial.rotation.z = 0.4; scene.add(vial);
  const lab = label('ADDED SMELL', 1.8, 0.4, { fs: 60, bg: '#e0f6c8', fg: '#2a5a0a' }); lab.position.set(0, 3.2, 0.1); scene.add(lab);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(0x8fd05a, 0.2)); drop.scale.y = 1.4; scene.add(drop);
  const sl = stinkLines(5); sl.position.set(0.3, 1.4, 0.3); sl.scale.setScalar(1.5); scene.add(sl);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    const k = (t * 1.3) % 1; drop.position.set(0.05, 1.95 - k * k * 0.85, 0); drop.visible = k < 0.95;
    sl.update(t, easeOut(range(t, 0.8, 1.3)));
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [lerp(1.0, -0.2, easeInOut(range(t, 0, 2.0))), 1.8, 5.6], [0, 1.7, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 5b. rotten-egg smell
function s5b({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP); pip.position.set(0.7, 0, -0.5); pip.rotation.y = -0.45; K.scene.add(pip);
  const egg = new THREE.Group(); const em = mat(0xf7efc0, 0.5);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), em); body.scale.set(0.82, 1.1, 0.82); egg.add(body);
  for (const s of [-1, 1]) { const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat(0x1d1a24, 0.4)), s * 0.09, 0.08, 0.22); egg.add(e); }
  const m = at(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI), mat(0x1d1a24, 0.4)), 0, -0.06, 0.23); egg.add(m); egg.position.set(-0.7, 1.5, -0.4); K.scene.add(egg);
  const gl = glowSprite(0x8fd05a, 1.4); gl.position.copy(egg.position); K.scene.add(gl);
  const sl = stinkLines(6); sl.position.set(-0.7, 1.8, -0.2); sl.scale.setScalar(1.6); K.scene.add(sl);
  const c = cam(54);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 0.5, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    egg.position.y = 1.5 + Math.sin(t * 3) * 0.05; egg.rotation.z = Math.sin(t * 2) * 0.1; gl.position.copy(egg.position); sl.update(t);
    const r = smooth(range(t, 0.5, 0.9));
    pip.pose({ torso: [-0.15 * r, 0, 0], head: [-0.1 * r, 0, 0], lSh: [0, 0, 0.12], rSh: [-0.8 * r, 0, -0.1], rEl: [-1.9 * r, 0, 0] });
    pip.face({ eye: 1.0 + 0.2 * r, mouth: 0.4 * r, brow: 0.8, smile: -0.7, blink: 0, look: [-0.8, 0.3] });
    place(c, [lerp(0.4, 0.1, easeInOut(range(t, 0, 2.1))), 1.5, 3.2], [0, 1.4, -0.4]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6a. a switch makes a spark
function s6a({ makeStage }) {
  const K = kitchen(makeStage, { hemi: 0.9 });
  const sp = sparks(60, { speed: 1.2, spread: 1.0, gravity: -2, life: 0.5, size: 0.08, seed: 6, color: [1, 0.85, 0.3], dir: V(-1, 0, 0) }); sp.position.set(1.9, 1.3, -0.6); K.scene.add(sp);
  const lab = label('SPARK', 1.0, 0.36, { fs: 80, bg: '#ffe14d', fg: '#7a4a00' }); lab.position.set(1.2, 1.9, -0.2); lab.rotation.y = 0; K.scene.add(lab);
  const c = cam(40);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 0.7, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    const on = t > 0.9; K.sw.set(on);
    sp.update(Math.max(0, t - 0.9)); sp.visible = on;
    lab.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.25)));
    place(c, [lerp(0.2, 0.9, easeInOut(range(t, 0, 1.7))), 1.4, lerp(1.6, 1.0, easeInOut(range(t, 0, 1.7)))], [1.9, 1.3, -0.6]);
    return { exposure: 1.1, bloom: 0.6 };
  } };
}
// 6b. the gas cloud lights up (a cartoon whoosh of fire in the cloud, nobody home)
function s6b({ makeStage }) {
  const K = kitchen(makeStage, { hemi: 0.8 });
  const fire = flame(1.7); fire.position.set(0, 0, -1.2); K.scene.add(fire); const gs = glowSprite(0xff7a30, 6); gs.position.set(0, 1.1, -0.8); K.scene.add(gs);
  const fL = plight(K.scene, 0xff6a20, 18, 12, [0, 1.3, -0.6]);
  const c = cam(56);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 1.0, [1.8, 1.8], [0, 2.5], [0, -1.2]);
    const k = smooth(range(t, 0.2, 0.7)); fire.visible = k > 0.02; fire.scale.setScalar(1.7 * k); fire.update(t); gs.material.opacity = k; gs.scale.setScalar(6 * k); fL.intensity = 18 * k * fl(t, 1.2);
    K.gas.mat.color.set(k > 0.3 ? 0xffb050 : 0xb8e65a); K.gas.mat.opacity = lerp(0.18, 0.35, k);
    const sh = shake(t, 3 * k, 5);
    place(c, [sh[0] * 3, 1.4 + sh[1] * 3, 3.2], [0, 1.2, -1.0]);
    return { exposure: 1.1, bloom: 0.8 };
  } };
}
// 7. don't touch anything: hands up, no-sign over the switch
function s7({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP); pip.position.set(0.3, 0, -0.5); K.scene.add(pip);
  const ns = noSign(); ns.position.set(1.9, 1.3, -0.6); ns.rotation.y = -Math.PI / 2; ns.scale.setScalar(0.5); K.scene.add(ns);
  const lab = label('HANDS OFF', 1.4, 0.4, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); lab.position.set(0.3, 2.1, -0.4); K.scene.add(lab);
  const c = cam(54);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 0.7, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    const h = smooth(range(t, 0.1, 0.5));
    pip.pose({ torso: [0.0, 0, 0], head: [0, Math.sin(t * 8) * 0.2 * h * (1 - smooth(range(t, 1.2, 1.5))), 0], lSh: [-0.3, 0, 2.0 * h], rSh: [-0.3, 0, -2.0 * h], lEl: [-0.4 * h, 0, 0], rEl: [-0.4 * h, 0, 0] });
    pip.face({ eye: 1.2, mouth: 0.2, brow: 0.8, smile: -0.3, blink: blink(t, 0.6), look: [0.5, 0] });
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)) * 0.5);
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.8)));
    place(c, [lerp(0.8, 0.2, easeInOut(range(t, 0, 2.2))), 1.4, 3.1], [0.5, 1.2, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8. walk outside, others follow
function s8({ makeStage }) {
  const K = kitchen(makeStage); const pip = makePip(PIP), nb = makePip(NEI); K.scene.add(pip, nb);
  K.door.setOpen(1.7);
  const out = at(rbox(1.3, 2.4, 0.1, new THREE.MeshBasicMaterial({ color: 0xbfe0ff, toneMapped: false }), 0.02), 0.95, 1.2, -3.5); K.scene.add(out);
  const c = cam(54);
  return { scene: K.scene, camera: c, update(t) {
    K.gas.update(t, 0.7, [1.6, 1.6], [0, 2.3], [0, -1.5]);
    const z1 = lerp(0.2, -3.4, easeInOut(range(t, 0, 2.3))), z2 = lerp(1.2, -3.2, easeInOut(range(t, 0.5, 2.8)));
    pip.position.set(0.95, 0, z1); pip.rotation.y = Math.PI; nb.position.set(0.95, 0, z2); nb.rotation.y = Math.PI;
    pip.pose({ ...walkPose(t * 9, 0.6, 0.6), lSh: [-1.2 + Math.sin(t * 9) * 0.3, 0, 0.3], torso: [0.1, 0, 0] }); nb.pose({ ...walkPose(t * 8 + 1, 0.55, 0.5) });
    pip.face({ eye: 1.1, mouth: 0.1, brow: 0.5, smile: 0 }); nb.face({ eye: 1.0, brow: 0.3, smile: 0 });
    place(c, [lerp(-0.4, 0.6, easeInOut(range(t, 0, 3.1))), 1.6, 2.4], [0.7, 1.1, -1.6]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
function street(makeStage) {
  const scene = makeStage({ shadowSize: 4 });
  scene.add(at(rbox(14, 0.4, 14, mat(0x8fd694, 0.9), 0.1), 0, -0.2, 0)); scene.add(at(rbox(14, 0.04, 2.5, mat(0xcfd6de, 0.9), 0.02), 0, 0.01, 1.2));
  const bld = new THREE.Group(); bld.add(at(rbox(4.6, 4.4, 2.2, mat(0xe8d8c3, 0.9), 0.08), 0, 2.2, 0));
  for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) bld.add(at(rbox(0.6, 0.6, 0.06, new THREE.MeshStandardMaterial({ color: 0x9cc3e8, roughness: 0.3 }), 0.04), (k - 1.5) * 1.0, 0.9 + f * 0.75, 1.12));
  bld.position.set(0, 0, -2.6); scene.add(bld);
  return scene;
}
// 9a. outside on the sidewalk, taking out the phone
function s9a({ makeStage }) {
  const scene = street(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.8); scene.add(pip);
  const phone = rbox(0.06, 0.2, 0.03, mat(0x1d1a24, 0.4), 0.015); scene.add(phone);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    const r = smooth(range(t, 0.4, 1.4));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.0 * r - 0.4 * r, 0, -0.4], rEl: [-1.4 * r, 0, 0], lSh: [0, 0, 0.12], head: [0.15 * r, 0, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0.2, smile: 0.3, blink: blink(t, 0.3), look: [0, -0.4 * r] });
    phone.position.set(-0.28, 0.95 + 0.25 * r, 0.9); phone.rotation.set(-0.4, 0.3, 0.1);
    place(c, [lerp(1.6, 0.7, easeInOut(range(t, 0, 2.3))), 1.3, 3.8], [0.1, 1.2, 0.5]);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 9b. two numbers to call
function s9b({ makeStage }) {
  const scene = street(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.8); scene.add(pip);
  const l1 = label('GAS COMPANY', 1.15, 0.34, { fs: 56, bg: '#fff8c4', fg: '#7a6a00' }), l2 = label('911', 0.9, 0.4, { fs: 90, bg: '#d93a2b', fg: '#fff' });
  l1.position.set(-0.05, 2.35, 0.8); l2.position.set(0.75, 1.95, 0.8); scene.add(l1, l2);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    l1.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); l2.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.2)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-2.6, 0, -0.5], rEl: [-1.9, 0, 0], lSh: [0, 0, 0.12], head: [0, 0.1, -0.1] });
    pip.face({ eye: 1.05, mouth: 0.2 + Math.sin(t * 10) * 0.1, brow: 0.2, smile: 0.3, blink: blink(t, 0.3), look: [0, 0] });
    place(c, [lerp(0.4, -0.2, easeInOut(range(t, 0, 2.1))), 1.5, 4.0], [0.1, 1.6, 0.5]);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 10. payoff: walk out, then call (loop back to the ECU)
function s10({ makeStage }) {
  const scene = street(makeStage); const pip = makePip(PIP); pip.position.set(0, 0, 0.8); scene.add(pip);
  const ck = tick(0x2fcf6a, 1.4); ck.position.set(0.0, 2.3, 0.8); scene.add(ck);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)) * 1.4);
    const th = smooth(range(t, 0.2, 0.6));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.6 * th, 0, -0.3], rEl: [-1.2 * th, 0, 0], lSh: [0, 0, 0.12] });
    pip.face({ eye: 1.1, mouth: 0, brow: 0, smile: 1, blink: blink(t, 0.3) });
    place(c, [lerp(0.6, 0.0, easeInOut(range(t, 0, 2.6))), 1.4, lerp(4.2, 3.4, easeInOut(range(t, 0, 2.6)))], [0, 1.4, 0.6]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}

export const CAPTIONS = [
  [0.00, 'You smell gas'],
  [0.92, 'in your apartment'],
  [1.68, 'right now'],
  [2.80, 'Do you flip'],
  [3.24, 'a light on to'],
  [3.92, 'look around?'],
  [5.04, 'Most people try'],
  [5.76, 'to find the source'],
  [6.64, 'first'],
  [7.60, 'But natural gas'],
  [8.64, 'has no smell'],
  [10.00, 'Gas companies add'],
  [10.96, 'a rotten-egg chemical'],
  [12.48, 'so you\'ll notice'],
  [13.20, 'a leak'],
  [14.08, 'And a spark'],
  [14.72, 'from a switch'],
  [15.44, 'or an appliance'],
  [16.32, 'can ignite it'],
  [17.44, 'So don\'t touch'],
  [18.64, 'anything'],
  [19.60, 'Walk outside first'],
  [20.96, 'and tell others'],
  [21.76, 'to leave'],
  [22.72, 'Then call your'],
  [23.56, 'gas company'],
  [24.44, 'or nine one'],
  [25.20, 'one'],
  [25.68, 'from outside'],
  [27.08, 'Walk out'],
  [27.92, 'then call', 29.10],
];
export const DURATION = 29.30;
export const FADES = [[7.2, 7.4, 7.46, 7.66]];
export const SHOTS = [
  { start: 0, end: 2.8, build: s1 },
  { start: 2.8, end: 5.0, build: s2 },
  { start: 5.0, end: 7.6, build: s3 },
  { start: 7.6, end: 10.0, build: s4 },
  { start: 10.0, end: 12.0, build: s5a },
  { start: 12.0, end: 14.1, build: s5b },
  { start: 14.1, end: 15.9, build: s6a },
  { start: 15.9, end: 17.4, build: s6b },
  { start: 17.4, end: 19.6, build: s7 },
  { start: 19.6, end: 22.7, build: s8 },
  { start: 22.7, end: 25.0, build: s9a },
  { start: 25.0, end: 27.1, build: s9b },
  { start: 27.1, end: 29.3, build: s10 },
];
