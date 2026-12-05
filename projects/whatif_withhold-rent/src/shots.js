import * as THREE from 'three';
import { mat, glow, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { room } from './fire.js';
import { blink, idle, indoor, plight, fl, label, tick, cross, desk, stairs, phoneCell, bill, envelope, paper, siren, signpost, laptop } from './x.js';

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const LL = { shirt: 0x3a7d5c, pants: 0x5a4a3a, hair: 0x8a8a8a, stache: true };
function flat(makeStage, { drip = true } = {}) {
  const scene = indoor(makeStage, { sky: 0x4a4a58, hemi: 1.1 });
  scene.add(room({ x0: -2.2, x1: 2.2, z0: -3, z1: 3, h: 2.6, wallC: 0xf3e6d0, floorC: 0xb09a80, ceilC: 0xf6efe2, trim: 0xe0a060 }));
  plight(scene, 0xffe6c4, 5, 9, [0, 2.2, 0.8]);
  const stain = at(new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0x8a7a5a, transparent: true, opacity: 0.7 })), 0.3, 2.595, -0.8); stain.rotation.x = Math.PI / 2; scene.add(stain);
  const drops = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: 0x4aa8ff, emissive: 0x2a6fd0, emissiveIntensity: 0.6, roughness: 0.2 })); d.scale.y = 1.4; scene.add(d); return d; });
  const pud = at(new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), new THREE.MeshStandardMaterial({ color: 0x6fbaf2, roughness: 0.1, transparent: true, opacity: 0.8 })), 0.3, 0.012, -0.8); pud.rotation.x = -Math.PI / 2; scene.add(pud);
  return { scene, drip(t) { drops.forEach((d, i) => { const k = (t * 1.1 + i / 3) % 1; d.position.set(0.3, 2.5 - k * k * 2.45, -0.8); d.visible = drip && k > 0.02; }); pud.scale.setScalar(0.6 + 0.4 * Math.sin(t * 2) * 0.1 + 0.4); } };
}
const camQ = (c, pos, look) => place(c, pos, look);
// 1. ECU face, drip behind
function s1({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0.3, 0, -0.2); F.scene.add(pip); const c = cam(30);
  return { scene: F.scene, camera: c, update(t) {
    F.drip(t); pip.pose({ torso: [0.03, 0, 0], head: [-0.2 * smooth(range(t, 0.3, 1.2)), Math.sin(t * 2) * 0.05, 0] });
    pip.face({ eye: 1.4, mouth: 0.3, brow: 0.8, smile: -0.5, blink: blink(t, 1.2), look: [0, 1] });
    place(c, [0.3, 1.25, lerp(1.7, 1.4, easeOut(range(t, 0, 2.1)))], [0.3, lerp(1.25, 1.5, smooth(range(t, 0.3, 1.5))), -0.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. can you stop paying? Pip holds out cash at arm's length
function s2({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0.0, 0, -0.5); F.scene.add(pip);
  const bills = [0, 1, 2].map(i => { const b = bill(); F.scene.add(b); return b; });
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    F.drip(t); const r = smooth(range(t, 0.2, 0.7));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], rSh: [-1.4 * r, 0, -0.1], rEl: [-0.2, 0, 0], lSh: [0, 0, 0.12], head: [0, 0.2, 0] });
    pip.face({ eye: 1.1, mouth: 0.1, brow: 0.5, smile: -0.2, blink: blink(t, 0.4), look: [0.8, 0.3] });
    bills.forEach((b, i) => { b.position.set(-0.45 - 0.0, 1.0 + i * 0.08 + Math.sin(t * 3 + i) * 0.02, 0.0 + 0.2 + i * 0.01); b.rotation.set(-0.3, -0.4, 0.3 * (i - 1)); b.scale.setScalar(r); });
    place(c, [lerp(0.6, 0.0, easeInOut(range(t, 0, 2.1))), 1.4, 3.3], [0, 1.2, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. no repairs, no rent
function s3({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0.0, 0, -0.6); F.scene.add(pip);
  const lab = label('NO REPAIRS = NO RENT', 1.55, 0.34, { fs: 56, bg: '#fff0c8', fg: '#7a4a00' }); lab.position.set(0, 2.2, -0.3); F.scene.add(lab);
  const c = cam(56);
  return { scene: F.scene, camera: c, update(t) {
    F.drip(t); lab.scale.setScalar(0.001 + easeOut(range(t, 0.6, 0.95)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], lSh: [-0.7, 0, 0.5], rSh: [-0.7, 0, -0.5], lEl: [-2.0, 0, 0], rEl: [-2.0, 0, 0], head: [0, 0, 0] });
    pip.face({ eye: 0.95, mouth: 0, brow: -0.6, smile: 0.2, blink: blink(t, 0.5), look: [0, 0.2] });
    place(c, [lerp(-0.4, 0.2, easeInOut(range(t, 0, 3.5))), 1.4, lerp(4.2, 3.6, easeInOut(range(t, 0, 3.5)))], [0, 1.3, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4a. short rent: a thin envelope, landlord frowns
function s4a({ makeStage }) {
  const F = flat(makeStage, { drip: false }); const ll = makePip(LL); ll.position.set(0.6, 0, -0.9); ll.rotation.y = -0.4; F.scene.add(ll);
  const env = envelope(); F.scene.add(env); const lab = label('SHORT', 0.8, 0.3, { fs: 70, bg: '#ffe0d6', fg: '#b3261e' }); F.scene.add(lab);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    env.position.set(-0.25, 1.0 + Math.sin(t * 2) * 0.03, 0.0); env.rotation.set(0.1, 0.4, -0.2); lab.position.set(-0.25, 1.55, 0.1); lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    ll.pose({ torso: [0.02 + idle(t), 0, 0], lSh: [-0.5, 0, 0.5], rSh: [-0.5, 0, -0.5], lEl: [-1.9, 0, 0], rEl: [-1.9, 0, 0] });
    ll.face({ eye: 1.0, mouth: 0, brow: -0.8, smile: -0.5, blink: blink(t, 0.5), look: [-0.7, 0] });
    place(c, [0.0, 1.4, 3.4], [0.0, 1.1, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4b. landlord holds up a notice
function s4b({ makeStage }) {
  const F = flat(makeStage, { drip: false }); const ll = makePip(LL); ll.position.set(0.0, 0, -0.8); F.scene.add(ll);
  const note = paper(0.9, 1.1, false); F.scene.add(note); const hd = label('NOTICE', 0.8, 0.3, { fs: 70, bg: '#d93a2b', fg: '#fff' }); F.scene.add(hd);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    const r = smooth(range(t, 0.2, 0.7));
    ll.pose({ torso: [0.0 + idle(t), 0, 0], rSh: [-1.5 * r, 0, -0.5 * r], rEl: [-1.0 * r, 0, 0], lSh: [-1.5 * r, 0, 0.5 * r], lEl: [-1.0 * r, 0, 0] });
    ll.face({ eye: 1.0, mouth: 0, brow: -0.8, smile: -0.4, blink: blink(t, 0.4), look: [0, 0] });
    note.position.set(0.0, 1.05, 0.05 + 0.3 * r); note.rotation.set(0, 0, 0); note.scale.setScalar(0.001 + r); hd.position.set(0.0, 1.42, 0.38); hd.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.0)));
    place(c, [lerp(0.5, 0.0, easeInOut(range(t, 0, 2.9))), 1.4, 3.3], [0, 1.1, -0.2]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 5. depends on where you live: signpost
function s5({ makeStage }) {
  const scene = makeStage({ shadowSize: 5 }); scene.add(at(rbox(14, 0.4, 14, mat(0x8fd694, 0.9), 0.1), 0, -0.2, 0));
  const sp = signpost([{ text: 'B.C.', w: 1.1, bg: '#d93a2b', fg: '#fff', x: -0.5 }, { text: 'WASHINGTON', w: 1.7, bg: '#1d6fd6', fg: '#fff', x: 0.3 }, { text: 'YOUR CITY?', w: 1.6, bg: '#ffd23f', fg: '#1d1a24', x: -0.3 }]); scene.add(sp);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    sp.children.forEach((ch, i) => { if (i > 0) { ch.scale.setScalar(0.001 + easeOut(range(t, 0.2 + (i - 1) * 0.45, 0.5 + (i - 1) * 0.45))); } });
    place(c, [lerp(1.2, 0.2, easeInOut(range(t, 0, 2.4))), 2.3, 6.8], [0, 2.1, 0]);
    return { exposure: 1.15, bloom: 0.25 };
  } };
}
// 6a. B.C.: emergency repairs only (burst pipe + siren)
function s6a({ makeStage }) {
  const F = flat(makeStage, { drip: false }); const sr = siren(); sr.position.set(0, 2.0, -1.5); sr.scale.setScalar(1.6); F.scene.add(sr);
  const pipe = at(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3, 14), mat(0xb8bcc8, 0.4, { metalness: 0.5 })), 0, 1.0, -2.6); pipe.rotation.z = Math.PI / 2; F.scene.add(pipe);
  const sp = [...Array(24)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x7fc4ff, emissive: 0x2a6fd0, emissiveIntensity: 0.5 })); F.scene.add(d); return d; });
  const lab = label('B.C.: EMERGENCY ONLY', 2.1, 0.4, { fs: 56, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0, 2.45, -1.2); F.scene.add(lab);
  const c = cam(56);
  return { scene: F.scene, camera: c, update(t) {
    sr.lamp.material.emissiveIntensity = 0.4 + 1.6 * (Math.sin(t * 9) > 0 ? 1 : 0.2); sr.rotation.y = t * 3;
    sp.forEach((d, i) => { const k = (t * 1.4 + i / 24) % 1; d.position.set(0.2 + (i % 5 - 2) * 0.08 * k, 1.0 + k * 0.8 - k * k * 2.3, -2.5 + k * 1.2); });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    place(c, [0, 1.5, 3.4], [0, 1.4, -1.5]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}
// 6b. deducting from the rent bill
function s6b({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 }); scene.add(at(rbox(3.4, 3.4, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.6, -1.0));
  const env = envelope(); env.scale.setScalar(2.2); env.position.set(0, 1.5, 0); scene.add(env);
  const m = label('-', 0.8, 0.8, { fs: 130, bg: '#d93a2b', fg: '#fff' }); m.position.set(0.6, 2.3, 0.3); scene.add(m);
  const lab = label('EMERGENCY REPAIR', 2.0, 0.4, { fs: 54, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0, 3.1, 0.3); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    m.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.85))); lab.scale.setScalar(0.001 + easeOut(range(t, 0.1, 0.4))); env.rotation.z = Math.sin(t * 1.5) * 0.05;
    place(c, [0, 1.8, lerp(7.0, 6.2, easeInOut(range(t, 0, 1.9)))], [0, 1.8, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 7a. Washington: strict steps
function s7a({ makeStage }) {
  const scene = makeStage({ shadowSize: 5 }); scene.add(at(rbox(14, 0.4, 14, mat(0xcfd6de, 0.9), 0.1), 0, -0.2, 0));
  const steps = []; for (let i = 0; i < 4; i++) { const b = at(rbox(1.6, 0.4, 1.0, mat(0x9aa6b8, 0.8), 0.04), -1.45 + i * 0.95, 0.2 + i * 0.4, 0); scene.add(b); steps.push(b); }
  const names = ['NOTICE', 'WAIT', 'ESTIMATE', 'THEN']; const labs = names.map((s, i) => { const l = label(s, 0.95, 0.3, { fs: 56, bg: '#fff', fg: '#1d1a24' }); l.position.set(-1.45 + i * 0.95, 0.9 + i * 0.4, 0.6); scene.add(l); return l; });
  const lab = label('WASHINGTON', 1.8, 0.4, { fs: 56, bg: '#1d6fd6', fg: '#fff' }); lab.position.set(0, 3.6, 0.3); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    labs.forEach((l, i) => l.scale.setScalar(0.001 + easeOut(range(t, 0.2 + i * 0.3, 0.45 + i * 0.3)) * 0.9)); lab.scale.setScalar(0.001 + easeOut(range(t, 0.05, 0.35)));
    place(c, [0.0, 2.2, 10.0], [0, 1.9, 0]);
    return { exposure: 1.15, bloom: 0.2 };
  } };
}
// 7b. caps: a bar limits a growing stack of bills
function s7b({ makeStage }) {
  const scene = makeStage({ shadowSize: 4 }); scene.add(at(rbox(3.4, 3.8, 0.1, mat(0xfff0d6, 0.9), 0.05), 0, 1.8, -1.0));
  const st = []; for (let i = 0; i < 8; i++) { const b = bill(); b.position.set(0, 0.5 + i * 0.1, 0); b.rotation.x = -Math.PI / 2; b.scale.setScalar(2.0); scene.add(b); st.push(b); }
  const cap = at(rbox(3.0, 0.14, 0.2, new THREE.MeshBasicMaterial({ color: 0xff3b3b, toneMapped: false }), 0.04), 0, 1.5, 0.3); scene.add(cap);
  const lab = label('CAPS', 1.0, 0.4, { fs: 90, bg: '#d93a2b', fg: '#fff' }); lab.position.set(0, 2.3, 0.3); scene.add(lab);
  const c = cam(50);
  return { scene, camera: c, update(t) {
    st.forEach((b, i) => { const k = range(t, 0.1 + i * 0.1, 0.3 + i * 0.1); b.visible = k > 0; b.position.y = Math.min(1.4, 0.5 + i * 0.18) * easeOut(k) + 0.1; });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.8, 1.1)));
    place(c, [0, 1.6, 6.0], [0, 1.5, 0]);
    return { exposure: 1.05, bloom: 0.2 };
  } };
}
// 8a. ask for repairs in writing
function s8a({ makeStage }) {
  const F = flat(makeStage, { drip: false }); const d = desk(0.8, 1.6, 0.9); d.position.set(0, 0, -0.8); F.scene.add(d); const pip = makePip(PIP); pip.position.set(0, 0, 0.1); F.scene.add(pip);
  const pg = paper(0.55, 0.75, true); pg.rotation.x = -Math.PI / 2 + 0.1; pg.position.set(0, 0.85, -0.55); F.scene.add(pg);
  const lab = label('REPAIR REQUEST', 1.3, 0.32, { fs: 54, bg: '#fff', fg: '#1d1a24' }); lab.position.set(0, 2.1, -0.5); F.scene.add(lab);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    pip.pose({ torso: [0.35, 0, 0], head: [0.3, 0, 0], rSh: [-1.0 + Math.sin(t * 8) * 0.08, 0, -0.1], rEl: [-1.0, 0, 0], lSh: [-0.7, 0, 0.1], lEl: [-0.9, 0, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.3, blink: blink(t, 0.3), look: [0, -0.8] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.7)));
    place(c, [lerp(0.8, 0.2, easeInOut(range(t, 0, 2.3))), 1.6, 3.2], [0, 1.0, -0.4]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 8b. photos and a copy
function s8b({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(-0.4, 0, -0.2); pip.rotation.y = 0.3; F.scene.add(pip);
  const ph = phoneCell(); F.scene.add(ph); const fl2 = glowSprite(0xffffff, 2.2); F.scene.add(fl2);
  const lab = label('PHOTOS + COPY', 1.3, 0.32, { fs: 54, bg: '#1d3d6b', fg: '#fff' }); lab.position.set(0.0, 2.3, -0.2); F.scene.add(lab);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    F.drip(t); const fk = Math.max(0, 1 - Math.abs(t - 0.7) * 6);
    pip.pose({ torso: [0.03, 0, 0], rSh: [-1.7, 0, -0.35], rEl: [-0.6, 0, 0], lSh: [-1.6, 0, 0.35], lEl: [-0.6, 0, 0], head: [-0.15, 0.4, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: 0, smile: 0.4, blink: blink(t, 0.3), look: [0.6, 0.6] });
    ph.position.set(-0.2, 1.1, 0.35); ph.rotation.set(0, 0.3, 0); ph.scale.setScalar(1.0);
    fl2.position.set(-0.2, 1.1, 0.45); fl2.material.opacity = fk; lab.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)));
    place(c, [0.5, 1.4, 3.3], [0.0, 1.3, -0.3]);
    return { exposure: 1.1 + fk * 0.3, bloom: 0.3 };
  } };
}
// 8c. check local rules on a laptop; rent envelope untouched
function s8c({ makeStage }) {
  const F = flat(makeStage, { drip: false }); const d = desk(0.8, 1.6, 0.9); d.position.set(0, 0, -0.8); F.scene.add(d); const pip = makePip(PIP); pip.position.set(0, 0, 0.1); F.scene.add(pip);
  const lp = laptop(); lp.position.set(0.1, 0.84, -0.7); F.scene.add(lp);
  const lab = label('LOCAL RULES', 1.6, 0.4, { fs: 58, bg: '#d3f3e2', fg: '#146c43' }); lab.position.set(0, 2.1, -0.5); F.scene.add(lab);
  const ck = tick(0x2fcf6a, 0.9); ck.position.set(0.9, 1.5, -0.4); F.scene.add(ck);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    pip.pose({ torso: [0.25, 0, 0], head: [0.15, 0, 0], rSh: [-0.9, 0, -0.1], rEl: [-1.2, 0, 0], lSh: [-0.7, 0, 0.1], lEl: [-1.0, 0, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0, smile: 0.4, blink: blink(t, 0.3), look: [0, -0.7] });
    lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5))); ck.scale.setScalar(0.001 + easeOut(range(t, 1.8, 2.2)) * 0.9);
    place(c, [lerp(0.6, 0.0, easeInOut(range(t, 0, 3.3))), 1.5, 3.4], [0, 1.0, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 9. not legal advice (loops to the ECU)
function s9({ makeStage }) {
  const F = flat(makeStage); const pip = makePip(PIP); pip.position.set(0.3, 0, -0.5); F.scene.add(pip);
  const lab = label('NOT LEGAL ADVICE', 1.45, 0.34, { fs: 56, bg: '#1d1a24', fg: '#ffd23f' }); lab.position.set(0.3, 2.2, -0.2); F.scene.add(lab);
  const c = cam(54);
  return { scene: F.scene, camera: c, update(t) {
    F.drip(t); lab.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.5)));
    pip.pose({ torso: [0.02 + idle(t), 0, 0], lSh: [-0.2, 0, 0.9], rSh: [-0.2, 0, -0.9], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0] });
    pip.face({ eye: 1.05, mouth: 0, brow: 0.4, smile: 0.5, blink: blink(t, 0.4) });
    place(c, [0.3, 1.4, 3.6], [0.3, 1.3, -0.5]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}

export const CAPTIONS = [
  [0.00, 'Your landlord won\'t'],
  [1.04, 'fix a leak'],
  [2.08, 'Can you just'],
  [2.64, 'stop paying rent?'],
  [4.24, 'Most people think'],
  [5.52, 'no repairs'],
  [6.64, 'no rent'],
  [7.68, 'But short your'],
  [8.24, 'rent the wrong'],
  [8.96, 'way'],
  [9.48, 'and your landlord'],
  [10.24, 'can start the process'],
  [11.36, 'to end your'],
  [12.00, 'tenancy'],
  [13.12, 'What\'s allowed depends'],
  [14.28, 'on where you'],
  [14.88, 'live'],
  [15.52, 'In B.C'],
  [16.56, 'deductions are only'],
  [17.68, 'for emergency repairs'],
  [19.36, 'In Washington'],
  [20.32, 'there are strict'],
  [21.04, 'steps and caps'],
  [22.68, 'So ask for repairs'],
  [24.00, 'in writing'],
  [24.92, 'keep photos and a'],
  [25.68, 'copy'],
  [26.40, 'and check your'],
  [27.00, 'local rules before'],
  [28.08, 'you change what'],
  [28.72, 'you pay'],
  [29.72, 'Not legal advice', 31.18],
];
export const DURATION = 31.38;
export const FADES = [[7.3, 7.5, 7.56, 7.76]];
export const SHOTS = [
  { start: 0, end: 2.1, build: s1 },
  { start: 2.1, end: 4.2, build: s2 },
  { start: 4.2, end: 7.7, build: s3 },
  { start: 7.7, end: 10.2, build: s4a },
  { start: 10.2, end: 13.1, build: s4b },
  { start: 13.1, end: 15.5, build: s5 },
  { start: 15.5, end: 17.5, build: s6a },
  { start: 17.5, end: 19.4, build: s6b },
  { start: 19.4, end: 21.0, build: s7a },
  { start: 21.0, end: 22.7, build: s7b },
  { start: 22.7, end: 25.0, build: s8a },
  { start: 25.0, end: 26.4, build: s8b },
  { start: 26.4, end: 29.7, build: s8c },
  { start: 29.7, end: 31.38, build: s9 },
];
