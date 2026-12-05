import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { walkPose, noSign, sign, smoke } from './fire.js';
import { shield, phone } from './water.js';
import { blink, idle, plight, studio, guard, dynSign } from './kit2.js';
import { heater, strip, meter, ring3ft, curtain } from './props_heat.js';
import { cord, thermo, outletPlate } from './props_ebike.js';
import { bed } from './props_co.js';
import { doorFrame } from './props_eq.js';

export const CAPTIONS = [
  [0.00, 'You plug your'],
  [0.56, 'space heater into'],
  [1.52, 'a power strip'],
  [2.80, 'What actually'],
  [3.60, 'happens?'],
  [4.56, 'Most people think'],
  [5.28, 'a power strip'],
  [6.16, 'is a power'],
  [6.72, 'strip'],
  [7.52, 'But a fifteen'],
  [8.32, 'hundred watt heater'],
  [9.36, 'pulls about twelve'],
  [10.16, 'and a half'],
  [10.72, 'amps'],
  [11.40, 'nearly all of a'],
  [12.48, 'standard fifteen amp'],
  [13.60, 'circuit'],
  [14.60, 'Power strips and extension'],
  [15.84, 'cords can overheat'],
  [17.04, 'under that load'],
  [18.28, 'So plug heaters'],
  [19.52, 'straight into the wall'],
  [20.64, 'and keep them'],
  [21.20, 'three feet from'],
  [22.16, 'anything that burns'],
  [23.76, 'Never leave one'],
  [24.60, 'running while you'],
  [25.32, 'sleep'],
  [25.80, 'or when nobody\'s'],
  [26.68, 'home'],
  [27.36, 'If the plug'],
  [27.96, 'or outlet feels'],
  [28.88, 'hot'],
  [29.44, 'stop using it', 30.78],
];
export const DURATION = 30.98;
export const FADES = [[7.25, 7.42, 7.52, 7.8]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const st = (m, o) => studio(m, { sky: 0xd7c9b8, floor: 0xb59673, wall: 0xe4dcc6, ...o });
const wallOutlet = (sc, x = 1.0) => { const o = outletPlate(); o.position.set(x, 0.4, -3.47); sc.add(o); return o; };
const wire = (sc, a, b, sag = 0.08) => { const w = cord(V(...a), V(...b), sag); sc.add(w); return w; };

// 1. ECU face, warm glow, smug
function shot1({ makeStage }) {
  const sc = st(makeStage); plight(sc, 0xff7a3a, 5, 6, [0.6, 0.6, 1.4]);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.4); sc.add(pip);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, 0.12, 0.03], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.15, mouth: 0, brow: -0.3, smile: 0.9, look: [0.9, -0.5], blink: blink(t, 0.5) });
    const k = easeOut(range(t, 0, 1.2));
    place(c, [0.1 + shake(t, 1.5, 2)[0], 1.28, lerp(3.2, 2.7, k)], [0.1, 1.28, 0.4]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}
// 2. what actually happens: pip about to plug the heater into a strip
function shot2({ makeStage }) {
  const sc = st(makeStage); wallOutlet(sc);
  const hh = heater(); hh.position.set(-0.5, 0, 0.3); hh.rotation.y = 0.5; sc.add(hh); guard(hh, 'heater'); hh.glow(0.2);
  const sp = strip(); sp.position.set(0.5, 0, 0.5); sc.add(sp); guard(sp, 'strip');
  const pip = makePip(PIP); pip.position.set(1.0, 0, 0.7); pip.rotation.y = -0.6; sc.add(pip);
  const q = sign('?', 0.4, 0.4, { bg: '#ffd028', fg: '#1d1a24', fs: 90 }); q.position.set(0.8, 2.1, 0.7); sc.add(q);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ torso: [idle(t) + 0.1, 0, 0], rSh: [-1.0, 0, -0.2], rEl: [-0.6, 0, 0], lSh: [-0.3, 0, 0.3], head: [0.1, -0.3, 0] }); pip.face({ eye: 1.2, mouth: 0, brow: 0.7, smile: -0.2, look: [-0.8, -0.3], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9))); q.position.y = 2.1 + Math.sin(t * 4) * 0.03;
    place(c, [0.0, 1.5, 6.6], [0.1, 0.9, 0.3]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 3. a power strip is a power strip: two identical strips, an equals sign
function shot3({ makeStage }) {
  const sc = st(makeStage);
  const a = strip(), b = strip(); a.position.set(-0.68, 1.9, 0); b.position.set(0.68, 1.9, 0); a.scale.setScalar(1.0); b.scale.setScalar(1.0); a.rotation.x = b.rotation.x = -0.35; sc.add(a, b); guard(a, 'stripA'); guard(b, 'stripB');
  const eq = sign('=', 0.5, 0.5, { bg: '#1c2230', fg: '#ffd028', fs: 140 }); eq.position.set(0, 1.95, 0.1); sc.add(eq);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.9); sc.add(pip);
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    const nod = Math.sin(t * 5) * 0.1 * smooth(range(t, 0.6, 1.0));
    pip.pose({ torso: [idle(t), 0, 0], head: [nod, 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.9, look: [0, 0.6], blink: blink(t) });
    eq.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)));
    place(c, [0.0, 1.5, 6.4], [0.0, 1.0, 0.3]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. but a 1,500 watt heater pulls about 12.5 amps
function shot4({ makeStage }) {
  const sc = st(makeStage, { sky: 0x3a3f5a, wall: 0x6b6f8a }); plight(sc, 0xff6a2a, 4, 6, [0, 1.0, 1.5]);
  const hh = heater(); hh.position.set(0, 0, 0.3); hh.scale.setScalar(1.5); sc.add(hh); guard(hh, 'heater');
  const w = sign('1,500 W', 1.2, 0.35, { bg: '#e8553d', fg: '#fff', fs: 70 }); w.position.set(0, 2.15, 0.4); w.scale.setScalar(0.001); sc.add(w);
  const a = sign('12.5 A', 1.1, 0.35, { bg: '#1c2230', fg: '#ffd028', fs: 70 }); a.position.set(0, 2.65, 0.4); a.scale.setScalar(0.001); sc.add(a);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    hh.glow(smooth(range(t, 0.1, 1.2))); hh.position.x = Math.sin(t * 40) * 0.004;
    w.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3))); a.scale.setScalar(0.001 + easeOut(range(t, 2.6, 3.0)));
    place(c, [0.0, 1.6, lerp(6.6, 5.8, easeInOut(range(t, 0, 3.9)))], [0.0, 1.3, 0.3]);
    return { exposure: 1.05, bloom: 0.5 };
  } };
}
// 5. nearly all of a 15 amp circuit
function shot5({ makeStage }) {
  const sc = st(makeStage, { sky: 0x3a3f5a, wall: 0x6b6f8a });
  const m = meter(); m.position.set(0, 1.7, 0.2); m.scale.setScalar(1.05); sc.add(m);
  const pip = makePip(PIP); pip.position.set(0, 0, 1.0); sc.add(pip);
  let last = -1; const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const u = Math.round(12.5 * easeOut(range(t, 0.2, 2.0)) * 10) / 10; if (u !== last) { m.redraw(u); last = u; }
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); pip.face({ eye: 1.3, mouth: 0.2, brow: 0.8, smile: -0.4, look: [0, 0.9], blink: blink(t) });
    place(c, [0, 1.7, lerp(7.0, 6.2, easeInOut(range(t, 0, 3.2)))], [0, 1.5, 0.2]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}
// 6. power strips and cords overheat: the strip glows, thermometer climbs, smoke wisps
function shot6({ makeStage }) {
  const sc = st(makeStage); wallOutlet(sc, 0.5);
  const hh = heater(); hh.position.set(-0.9, 0, 0.0); hh.rotation.y = 0.4; hh.glow(1); sc.add(hh);
  const sp = strip(); sp.position.set(0.3, 0, 0.0); sc.add(sp); guard(sp, 'strip');
  const th = thermo(); th.position.set(0.7, 1.0, 0.0); sc.add(th); guard(th, 'thermo');
  const sm = smoke(7, [0.0, 0.6, 0.3, 1.2, -0.2, 0.2], 3, { op: 0.28, cols: [0x7a7480, 0x9a949f] }); sc.add(sm);
  const pip = makePip(PIP); pip.position.set(-0.1, 0, 1.4); sc.add(pip);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const h = smooth(range(t, 0.2, 2.6)); sp.heat(h); th.set(h); sm.visible = h > 0.5; sm.update(t, 1);
    pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.5, 0, 0.7], rSh: [-0.5, 0, -0.7], lEl: [-0.8, 0, 0], rEl: [-0.8, 0, 0] }); pip.face({ eye: 1.3, mouth: 0.3, brow: 1, smile: -0.6, look: [0.2, -0.7], blink: 0 });
    place(c, [-0.1, 1.4, lerp(7.2, 6.4, easeInOut(range(t, 0, 3.6)))], [-0.1, 0.8, 0.3]);
    return { exposure: 1.05, bloom: 0.45 };
  } };
}
// 7. plug heaters straight into the wall
function shot7({ makeStage }) {
  const sc = st(makeStage); const ol = wallOutlet(sc, 0.0); ol.position.set(0, 0.8, -3.47); ol.scale.setScalar(2.2);
  const hh = heater(); hh.position.set(-0.8, 0, -2.6); hh.rotation.y = 0.35; hh.glow(0.6); sc.add(hh); guard(hh, 'heater');
  const w = wire(sc, [-0.7, 0.2, -2.55], [0, 0.8, -3.42], 0.1);
  const ck = shield(0x2b9a4a); ck.position.set(0.1, 1.7, -2.2); ck.scale.setScalar(0.001); sc.add(ck); guard(ck, 'check');
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    ck.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.1)) * 0.6);
    place(c, [0.2, 1.3, lerp(3.8, 3.3, easeInOut(range(t, 0, 2.4)))], [-0.4, 0.8, -2.8]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. three feet clear: dotted ring, curtain and couch kept outside it
function shot8({ makeStage }) {
  const sc = st(makeStage);
  const hh = heater(); hh.position.set(0, 0, -0.6); hh.glow(0.8); sc.add(hh);
  const rg = ring3ft(); rg.position.set(0, 0, -0.6); sc.add(rg); guard(rg, 'ring');
  const cu = curtain(); cu.position.set(1.7, 0, -1.2); sc.add(cu);
  const tb = sign('3 FT', 0.9, 0.35, { bg: '#ffd028', fg: '#1d1a24', fs: 80 }); tb.position.set(0, 2.2, -0.4); tb.scale.setScalar(0.001); sc.add(tb);
  const pip = makePip(PIP); pip.position.set(-1.9, 0, 0.0); pip.rotation.y = 0.8; sc.add(pip);
  const c = cam(44);
  return { scene: sc, camera: c, update(t) {
    tb.scale.setScalar(0.001 + easeOut(range(t, 0.4, 0.8)));
    const m = easeInOut(range(t, 0.2, 1.4)); cu.position.x = lerp(0.9, 1.9, m);
    pip.pose({ torso: [idle(t), 0, 0], rSh: [-1.3, 0, -0.2], lSh: [-0.3, 0, 0.3] }); pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.5, look: [0.9, 0], blink: blink(t) });
    place(c, [0.0, 2.4, lerp(6.2, 5.6, easeInOut(range(t, 0, 3.1)))], [0.0, 0.7, -0.5]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9. never leave it running while you sleep or when nobody is home
function shot9({ makeStage }) {
  const sc = st(makeStage, { sky: 0x28305c, wall: 0x8a93c4, floor: 0x8d7458 });
  const bd = bed(); bd.position.set(-0.5, 0, -1.8); sc.add(bd);
  const pip = makePip(PIP); pip.position.set(-0.5, 0.5, -1.8); sc.add(pip);
  const hh = heater(); hh.position.set(1.0, 0, -1.6); hh.glow(0.9); sc.add(hh); guard(hh, 'heater');
  const ns = noSign(); ns.position.set(0.2, 1.9, -0.6); ns.scale.setScalar(0.001); sc.add(ns); guard(ns, 'no');
  const c = cam(42);
  return { scene: sc, camera: c, update(t) {
    pip.pose({ lie: 1, bodyY: 0.16, lSh: [0, 0, 0.3], rSh: [0, 0, -0.3] }); pip.face({ eye: 0.9, mouth: 0, smile: 0.3, blink: 1 });
    hh.led.material.color.setHex(Math.sin(t * 6) > 0 ? 0xff3a2a : 0x661a14);
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9)) * 0.7);
    place(c, [0.3, 1.8, lerp(5.8, 5.0, easeInOut(range(t, 0, 3.6)))], [0.1, 0.8, -1.6]);
    return { exposure: 1.0, bloom: 0.35 };
  } };
}
// 10. if the plug or outlet feels hot, stop using it
function shot10({ makeStage }) {
  const sc = st(makeStage); const ol = wallOutlet(sc, 0.0); ol.position.set(0.0, 0.8, -3.47); ol.scale.setScalar(2.2);
  const hh = heater(); hh.position.set(-0.9, 0, -2.5); hh.rotation.y = 0.4; sc.add(hh);
  const w = wire(sc, [-0.7, 0.2, -2.45], [0.0, 0.8, -3.42], 0.1);
  const th = thermo(); th.position.set(0.9, 1.4, -2.6); sc.add(th); guard(th, 'thermo');
  const pip = makePip(PIP); pip.position.set(0.5, 0, -1.7); pip.rotation.y = -0.3; sc.add(pip);
  const sm = smoke(4, [-0.2, 0.2, 1.0, 1.5, -3.2, -3.0], 3, { op: 0.28, cols: [0x7a7480, 0x9a949f] }); sc.add(sm);
  const c = cam(40);
  return { scene: sc, camera: c, update(t) {
    const hot = 1 - smooth(range(t, 1.5, 2.2)); th.set(hot); hh.glow(hot * 0.9); sm.visible = hot > 0.5; sm.update(t, 1);
    const rch = smooth(range(t, 0.2, 0.7)), tu = smooth(range(t, 2.0, 2.5));
    pip.pose({ torso: [0.1, 0, 0], rSh: [-1.5 * rch, -0.2, -0.3], rEl: [-0.2, 0, 0], lSh: [-0.3 - tu * 0.2, 0, 0.3 + tu * 0.0], lEl: [-tu * 1.4, 0, 0], head: [0, 0.2, 0] });
    pip.face({ eye: 1.2, mouth: hot > 0.5 ? 0.3 : 0, brow: hot > 0.5 ? 0.9 : -0.3, smile: hot > 0.5 ? -0.5 : 0.9, look: [-0.5, 0.2], blink: blink(t, 0.5) });
    place(c, [0.3, 1.4, lerp(4.0, 3.4, easeInOut(range(t, 0, 3.1)))], [0.0, 0.9, -2.6]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.80, build: shot1 },
  { start: 2.80, end: 4.56, build: shot2 },
  { start: 4.56, end: 7.52, build: shot3 },
  { start: 7.52, end: 11.40, build: shot4 },
  { start: 11.40, end: 14.60, build: shot5 },
  { start: 14.60, end: 18.28, build: shot6 },
  { start: 18.28, end: 20.64, build: shot7 },
  { start: 20.64, end: 23.76, build: shot8 },
  { start: 23.76, end: 27.36, build: shot9 },
  { start: 27.36, end: 30.98, build: shot10 },
];
