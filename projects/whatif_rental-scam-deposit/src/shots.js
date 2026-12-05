import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { room, walkPose, noSign, sign } from './fire.js';
import { shield } from './water.js';
import { blink, idle, plight, living } from './kit2.js';
import { listingCard, bigPhone, scammer, bill, clock, giftCard, creditCard, wireCard, appBadge, websiteLaptop, hole, addressSign } from './props_scam.js';

export const CAPTIONS = [
  [0.00, 'A gorgeous $1,100'],
  [2.08, 'one-bedroom'],
  [2.80, 'needs a deposit'],
  [3.72, 'today'],
  [4.32, 'Do you send'],
  [4.88, 'it?'],
  [5.60, 'Most people think'],
  [6.32, 'a cheap listing'],
  [7.20, 'with nice photos'],
  [8.24, 'must be real'],
  [9.52, 'But scammers copy'],
  [10.64, 'real listings'],
  [11.60, 'lower the rent'],
  [12.56, 'and rush you'],
  [13.12, 'to pay'],
  [14.16, 'Never send money'],
  [15.12, 'for a place'],
  [15.68, 'you haven\'t seen'],
  [16.96, 'Search the address'],
  [17.95, 'and check the real'],
  [18.72, 'company\'s website'],
  [20.24, 'Skip gift cards'],
  [21.36, 'wire transfers'],
  [22.16, 'and cash apps'],
  [23.28, 'because they\'re hard'],
  [24.04, 'to reverse'],
  [25.16, 'A credit card'],
  [25.92, 'has the best'],
  [26.56, 'protection'],
  [27.63, 'If they rush'],
  [28.16, 'you'],
  [28.80, 'walk away', 29.90],
];
export const DURATION = 30.10;
export const FADES = [[9.25, 9.45, 9.55, 9.8]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function stage(makeStage, o = {}) {
  const sc = makeStage({ shadowSize: 5, sunDir: [-2, 8, 5], sun: 1.4 });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(o.sky ?? 0xbfd6f2);
  const f = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mat(o.floor ?? 0xc7a47c, 0.95)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f);
  if (o.wall !== false) { const w = at(rbox(14, 6, 0.2, mat(o.wallC ?? 0xe9e1f0, 0.9), 0.03), 0, 3, -3.6); sc.add(w); }
  plight(sc, 0xffe6c4, 7, 14, [0, 2.6, 1.5]);
  return sc;
}
function walkMove(p, t, speed = 9, a = 0.5) { p.pose({ ...walkPose(t * speed, a, 0.4) }); }

// 1. ECU face, dazzled by a gorgeous listing on the phone below
function shot1({ makeStage }) {
  const sc = stage(makeStage);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.2); sc.add(pip);
  const ph = bigPhone(); ph.position.set(0.32, 0.72, 0.9); ph.rotation.set(-0.6, -0.3, 0); ph.scale.setScalar(0.62); sc.add(ph);
  const tag = sign('$1,100', 0.9, 0.35, { bg: '#2b9a4a', fg: '#fff', fs: 86 }); tag.position.set(0.5, 1.5, 0.8); tag.rotation.z = -0.12; tag.scale.setScalar(0.001); sc.add(tag);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [0.04, 0, 0], head: [0.15, 0.05, 0], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.5 + Math.sin(t * 6) * 0.05, mouth: 0.25, brow: 0.6, smile: 0.8, look: [0, -0.9], blink: 0 });
    tag.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 1.0); tag.position.y = 1.5 + Math.sin(t * 3) * 0.03;
    const k = easeOut(range(t, 0, 1.0));
    place(c, [-0.05 + shake(t, 2, 1)[0], 1.3, lerp(2.9, 2.3, k)], [-0.02, 1.2, 0.2]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}
// 2. do you send it? thumb over SEND
function shot2({ makeStage }) {
  const sc = stage(makeStage);
  const pip = makePip(PIP); pip.position.set(-0.45, 0, 0.3); pip.rotation.y = 0.5; sc.add(pip);
  const ph = bigPhone(); ph.position.set(0.25, 1.15, 0.7); ph.rotation.set(-0.1, -0.4, 0); sc.add(ph);
  const sw = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, toneMapped: false })); sc.add(sw);
  const c = cam(36);
  return { scene: sc, camera: c, update(t) {
    ph.draw(Math.sin(t * 8) > 0.6 ? 1 : 0);
    pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.4, 0], lSh: [-0.3, 0, 0.3], rSh: [-1.35, 0.3, -0.35], rEl: [-0.4, 0, 0] });
    pip.face({ eye: 1.25, mouth: 0.1, brow: 0.9, smile: -0.4, look: [0.9, 0.2], blink: blink(t) });
    sw.position.set(-0.35, 1.7 - ((t * 0.8) % 1) * 0.2, 0.5); sw.visible = true;
    const k = easeInOut(range(t, 0, 1.5));
    place(c, [lerp(0.0, 0.1, k), 1.3, lerp(4.6, 4.0, k)], [-0.1, 1.1, 0.5]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3. most people think a cheap listing with nice photos must be real: pip nods at a card with a green check
function shot3({ makeStage }) {
  const sc = stage(makeStage);
  const card = listingCard(); card.position.set(0.55, 1.35, 0.2); card.rotation.y = -0.25; sc.add(card);
  const pip = makePip(PIP); pip.position.set(-0.55, 0, 0.5); pip.rotation.y = 0.5; sc.add(pip);
  const ck = shield(0x2b9a4a); ck.position.set(0.55, 2.35, 0.3); ck.scale.setScalar(0.001); sc.add(ck);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    const nod = Math.sin(t * 5) * 0.1 * smooth(range(t, 0.6, 1.0));
    pip.pose({ torso: [idle(t), 0, 0], head: [nod, 0.3, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] });
    pip.face({ eye: 1.1, mouth: 0, brow: -0.3, smile: 0.9, look: [0.9, 0.3], blink: blink(t) });
    card.position.y = 1.35 + Math.sin(t * 2) * 0.03;
    ck.scale.setScalar(0.001 + easeOut(range(t, 1.3, 1.8)) * 0.8); ck.rotation.y = Math.sin(t * 2) * 0.2;
    const k = easeInOut(range(t, 0, 3.9));
    place(c, [lerp(0.2, 0.0, k), 1.5, lerp(5.0, 4.0, k)], [0.0, 1.35, 0.3]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 4. but scammers copy real listings: a hooded figure clones the card
function shot4({ makeStage }) {
  const sc = stage(makeStage, { sky: 0x6a6f93, floor: 0x7a7f99, wallC: 0x5b6086 });
  const real = listingCard({ price: '$1,800' }); real.position.set(-0.9, 1.4, 0.0); sc.add(real);
  const fake = listingCard({ price: '$1,800' }); fake.position.set(0.9, 1.4, 0.0); fake.scale.setScalar(0.001); sc.add(fake);
  const sc1 = scammer(); sc1.position.set(0, 0, -0.6); sc.add(sc1);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.05), new THREE.MeshBasicMaterial({ color: 0xff4a5a, transparent: true, opacity: 0.8, toneMapped: false })); beam.position.set(0, 1.4, 0.05); sc.add(beam);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    const cp = easeOut(range(t, 0.3, 1.2)); fake.scale.setScalar(0.001 + cp); fake.position.x = lerp(-0.9, 0.9, cp);
    beam.visible = cp > 0 && cp < 1; beam.scale.x = 0.3 + cp;
    sc1.pose({ torso: [idle(t), 0, 0], lSh: [-1.0, 0, 0.8], rSh: [-1.0, 0, -0.8], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] });
    sc1.face({ eye: 0.8, mouth: 0, brow: -1, smile: 0.9, look: [0, 0], blink: blink(t) });
    const k = easeInOut(range(t, 0, 3.1));
    place(c, [0.0, 1.4, lerp(6.8, 5.8, k)], [0.0, 1.2, 0.0]);
    return { exposure: 0.95, bloom: 0.3 };
  } };
}
// 5. lower the rent: the copy's price drops to $1,100
function shot5({ makeStage }) {
  const sc = stage(makeStage, { sky: 0x6a6f93, floor: 0x7a7f99, wallC: 0x5b6086 });
  const fake = listingCard({ price: '$1,800' }); fake.position.set(0.0, 1.4, 0.0); fake.scale.setScalar(1.3); sc.add(fake);
  const sc1 = scammer(); sc1.position.set(-1.1, 0, -0.2); sc1.rotation.y = 0.5; sc.add(sc1);
  const pen = sign('$1,100', 0.8, 0.3, { bg: '#e8553d', fg: '#fff', fs: 80 }); pen.position.set(0.9, 2.1, 0.4); pen.scale.setScalar(0.001); sc.add(pen);
  const c = cam(38); let last = '';
  return { scene: sc, camera: c, update(t) {
    const p = t > 0.45 ? '$1,100' : '$1,800'; if (p !== last) { fake.draw(p); last = p; }
    sc1.pose({ torso: [idle(t), 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-1.2, 0, -0.3], rEl: [-0.8, 0, 0] });
    sc1.face({ eye: 0.8, mouth: 0, brow: -1, smile: 0.9, look: [0.7, 0], blink: blink(t) });
    pen.scale.setScalar(0.001 + easeOut(range(t, 0.45, 0.8)) * 1.0); pen.rotation.z = 0.15;
    place(c, [lerp(-0.2, 0.0, easeInOut(range(t, 0, 1.0))), 1.4, lerp(6.0, 5.4, easeInOut(range(t, 0, 1.0)))], [-0.1, 1.35, 0.0]);
    return { exposure: 0.95, bloom: 0.3 };
  } };
}
// 6. and rush you to pay: ticking clock, sweaty pip
function shot6({ makeStage }) {
  const sc = stage(makeStage);
  const ck = clock(); ck.position.set(0.7, 1.9, -0.3); ck.scale.setScalar(1.4); sc.add(ck);
  const pip = makePip(PIP); pip.position.set(-0.6, 0, 0.5); pip.rotation.y = 0.4; sc.add(pip);
  const ts = sign('TODAY ONLY', 1.3, 0.3, { bg: '#e8553d', fg: '#fff', fs: 54 }); ts.position.set(0.7, 0.85, 0.2); sc.add(ts);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    ck.hand.rotation.z = -t * 6; ck.rotation.z = Math.sin(t * 20) * 0.03;
    ts.scale.setScalar(1 + Math.sin(t * 10) * 0.03);
    pip.pose({ torso: [idle(t) + Math.sin(t * 25) * 0.01, 0, 0], head: [0, 0.3, 0], lSh: [-0.6, 0, 0.7], rSh: [-0.6, 0, -0.7], lEl: [-1.0, 0, 0], rEl: [-1.0, 0, 0] });
    pip.face({ eye: 1.4, mouth: 0.4, brow: 1, smile: -0.7, look: [0.9, 0.5], blink: 0 });
    place(c, [0.0, 1.6, lerp(6.0, 5.2, easeInOut(range(t, 0, 1.6)))], [0.1, 1.3, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 7. never send money for a place you haven't seen: pip holds bills, a mystery house with "?" behind a curtain
function shot7({ makeStage }) {
  const sc = stage(makeStage);
  const hs = new THREE.Group(); const wm = mat(0x8a93a6, 0.9);
  hs.add(at(rbox(1.8, 1.5, 0.3, wm, 0.04), 0, 0.75, 0)); const roof = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.8, 4), mat(0x5b6270, 0.8)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.4); roof.position.set(0, 1.85, 0); hs.add(roof);
  hs.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: (sign('?', 0.9, 0.9, { bg: '#5a6272', fg: '#fff', fs: 220 }).children[1].material.map), toneMapped: false })), 0, 0.8, 0.16));
  hs.position.set(0.9, 0, -1.2); sc.add(hs);
  const pip = makePip(PIP); pip.position.set(-0.5, 0, 0.6); pip.rotation.y = 0.2; sc.add(pip);
  const bills = [0, 1, 2].map(i => { const b = bill(); sc.add(b); return b; });
  const ns = noSign(); ns.position.set(-0.3, 1.95, 0.9); ns.scale.setScalar(0.001); sc.add(ns);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    const ex = smooth(range(t, 0.1, 0.5));
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-1.35 * ex, 0, 0.3], rSh: [-1.35 * ex, 0, -0.3], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0] });
    pip.face({ eye: 1.2, mouth: 0, brow: 0.6, smile: -0.3, look: [0.9, 0.2], blink: blink(t) });
    bills.forEach((b, i) => b.position.set(-0.5 + Math.sin(i) * 0.08, 1.0 + i * 0.03 + Math.sin(t * 3 + i) * 0.02, 1.0 + i * 0.02));
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 0.7);
    const k = easeInOut(range(t, 0, 2.8));
    place(c, [lerp(0.5, 0.2, k), 1.5, lerp(5.0, 4.2, k)], [0.2, 1.1, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. search the address, check the real company's website
function shot8({ makeStage }) {
  const sc = stage(makeStage);
  const ad = addressSign(); ad.position.set(-0.3, 2.0, -0.5); ad.scale.setScalar(1.0); sc.add(ad);
  const mg = new THREE.Group(); mg.add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 10, 30), mat(0x39404f, 0.5))); mg.add(new THREE.Mesh(new THREE.CircleGeometry(0.26, 30), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, toneMapped: false })));
  const hd = rbox(0.07, 0.5, 0.07, mat(0x7a5a3a, 0.7), 0.02); hd.position.set(0.28, -0.35, 0); hd.rotation.z = 0.7; mg.add(hd); sc.add(mg);
  const lap = websiteLaptop(); lap.position.set(0.0, 0.0, 0.6); lap.scale.setScalar(1.3); lap.rotation.y = -0.15; sc.add(lap);
  const ck = shield(0x2b9a4a); ck.position.set(0.8, 1.2, 0.8); ck.scale.setScalar(0.001); sc.add(ck);
  const c = cam(38); let last = null;
  return { scene: sc, camera: c, update(t) {
    mg.position.set(lerp(-0.9, -0.3, easeOut(range(t, 0, 0.5))) + Math.sin(t * 3) * 0.04, 2.0 + Math.cos(t * 3) * 0.03, -0.35);
    const f = t > 1.9; if (f !== last) { lap.draw(f); last = f; }
    ck.scale.setScalar(0.001 + easeOut(range(t, 1.9, 2.3)) * 0.55);
    place(c, [0.0, 1.5, lerp(5.2, 4.4, easeInOut(range(t, 0, 3.0)))], [0.0, 1.1, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9. skip gift cards, wire transfers, cash apps: each gets a red X, then the cash drains into a hole
function shot9({ makeStage }) {
  const sc = stage(makeStage, { sky: 0x6a6f93, wallC: 0x4c5278 });
  const items = [giftCard(), wireCard(), appBadge()]; const xs = [-0.95, 0.0, 0.95];
  const nos = items.map((it, i) => { it.position.set(xs[i], 1.75 - i * 0.0, 0); it.scale.setScalar(1.4); sc.add(it); const n = noSign(); n.position.set(xs[i], 1.75, 0.12); n.scale.setScalar(0.001); sc.add(n); return n; });
  const hl = hole(); hl.position.set(0, 0.05, 0.4); hl.rotation.x = -Math.PI / 2; hl.scale.setScalar(0.8); sc.add(hl);
  const bills = Array.from({ length: 8 }, () => { const b = bill(); sc.add(b); return b; });
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    items.forEach((it, i) => { const p = easeOut(range(t, 0.1 + i * 1.0, 0.4 + i * 1.0)); it.scale.setScalar(0.001 + p * 1.4); nos[i].scale.setScalar(0.001 + easeOut(range(t, 0.5 + i * 1.0, 0.8 + i * 1.0)) * 0.6); });
    bills.forEach((b, i) => { const f = ((t * 0.5 + i / 8) % 1); const s = smooth(range(t, 3.0, 3.3)); b.visible = s > 0; b.position.set(lerp(xs[i % 3] * 0.8, 0, f), lerp(1.8, 0.1, f * f), 0.4); b.scale.setScalar(1 - f * 0.8); b.rotation.set(f * 6, 0, f * 4); });
    hl.rotation.z = t * 2;
    place(c, [0.0, 1.4, lerp(5.6, 5.0, easeInOut(range(t, 0, 4.9)))], [0.0, 1.1, 0.0]);
    return { exposure: 1.0, bloom: 0.35 };
  } };
}
// 10. a credit card has the best protection
function shot10({ makeStage }) {
  const sc = stage(makeStage);
  const cc = creditCard(); cc.position.set(0, 1.4, 0); cc.scale.setScalar(1.6); sc.add(cc);
  const sh = shield(0x3d8bff); sh.position.set(0, 1.45, 0.25); sh.scale.setScalar(0.001); sc.add(sh);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    cc.rotation.y = Math.sin(t * 1.5) * 0.35; cc.rotation.x = -0.12; cc.position.y = 1.4 + Math.sin(t * 2) * 0.04;
    const p = easeOut(range(t, 0.6, 1.1)); sh.scale.setScalar(0.001 + p * 1.5 * (1 + Math.sin(t * 6) * 0.02)); sh.rotation.y = Math.sin(t * 1.5) * 0.3;
    place(c, [0.0, 1.5, lerp(5.0, 4.2, easeInOut(range(t, 0, 2.5)))], [0.0, 1.4, 0.0]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}
// 11. if they rush you, walk away
function shot11({ makeStage }) {
  const sc = stage(makeStage, { sky: 0xf0c890 });
  const sc1 = scammer(); sc1.position.set(0.7, 0, -0.5); sc1.rotation.y = -0.7; sc.add(sc1);
  const ck = clock(); ck.position.set(0.7, 2.3, -0.5); ck.scale.setScalar(0.9); sc.add(ck);
  const pip = makePip(PIP); sc.add(pip);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    const u = range(t, 0.2, 3.2); pip.position.set(lerp(0.5, -2.2, easeInOut(u)), 0, lerp(0.8, 0.4, u)); pip.rotation.y = -Math.PI / 2 + 0.4 + Math.sin(t * 0.0) * 0;
    const th = smooth(range(t, 2.0, 2.4));
    pip.pose({ ...walkPose(t * 9, 0.5, 0.4) });
    pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0, 0], blink: blink(t) });
    ck.hand.rotation.z = -t * 8;
    sc1.pose({ torso: [idle(t), 0, 0], rSh: [-1.0 + Math.sin(t * 6) * 0.1, 0, -0.6], rEl: [-0.8, 0, 0], lSh: [-0.2, 0, 0.3] });
    sc1.face({ eye: 0.8, mouth: 0.2, brow: -0.8, smile: -0.8, look: [-0.7, 0], blink: 0 });
    place(c, [-0.5, 1.4, 6.6], [-0.5, 1.1, 0.4]);
    return { exposure: 1.15, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 4.32, build: shot1 },
  { start: 4.32, end: 5.60, build: shot2 },
  { start: 5.60, end: 9.52, build: shot3 },
  { start: 9.52, end: 11.60, build: shot4 },
  { start: 11.60, end: 12.56, build: shot5 },
  { start: 12.56, end: 14.16, build: shot6 },
  { start: 14.16, end: 16.96, build: shot7 },
  { start: 16.96, end: 20.24, build: shot8 },
  { start: 20.24, end: 25.16, build: shot9 },
  { start: 25.16, end: 27.63, build: shot10 },
  { start: 27.63, end: 30.10, build: shot11 },
];
