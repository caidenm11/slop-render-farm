import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { room, walkPose, noSign, sign, firefighter, armProp } from './fire.js';
import { phone, shield } from './water.js';
import { blink, idle, plight } from './kit2.js';
import { coAlarm, bed, nightstand, heater, gas, zzz, magnifier, stopHand, houseFront, lawn, pj } from './props_co.js';

export const CAPTIONS = [
  [0.00, 'Your carbon monoxide'],
  [1.04, 'alarm goes off'],
  [1.92, 'at 3 a.m.'],
  [3.04, 'and nothing smells'],
  [4.08, 'wrong'],
  [4.88, 'Is it broken?'],
  [6.40, 'Most people assume'],
  [7.12, 'it\'s a glitch'],
  [8.00, 'and roll over'],
  [9.28, 'But carbon monoxide'],
  [10.48, 'has no color'],
  [11.60, 'and no smell'],
  [12.80, 'and people who'],
  [13.28, 'are asleep can'],
  [14.48, 'die before they'],
  [15.12, 'feel a thing'],
  [16.40, 'Don\'t hunt for the'],
  [17.60, 'source'],
  [18.08, 'Get everyone outside'],
  [19.12, 'to fresh air'],
  [20.00, 'right now'],
  [20.88, 'then call 911'],
  [22.00, 'from out there'],
  [23.04, 'Don\'t go back'],
  [23.68, 'in until responders'],
  [24.64, 'say it\'s safe'],
  [26.00, 'Trust the alarm'],
  [27.60, 'Outside beats sorry', 29.18],
];
export const DURATION = 29.38;
export const FADES = [[8.95, 9.15, 9.25, 9.5]];

const PJ = [0x7aa6e8, 0xe87a9a, 0xf2c14e];
const NIGHT = 0x141b3a;
function stageNight(makeStage, o = {}) {
  const sc = makeStage({ shadowSize: 5, sunDir: [-2, 8, 5], sun: 0.35 });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(o.sky ?? NIGHT);
  sc.traverse(ob => { if (ob.isHemisphereLight) { ob.intensity = 0.55; } });
  return sc;
}
function bedroom(makeStage) {
  const sc = stageNight(makeStage);
  const r = room({ x0: -2, x1: 2, z0: -3.2, z1: 3, floorC: 0x8d7458, wallC: 0x8a93c4, ceilC: 0x9aa3d0, trim: 0x5b6aa6, L: true, R: true, B: true, F: false }); sc.add(r);
  const bd = bed(); bd.position.set(-0.6, 0, -2.0); sc.add(bd);
  const ns = nightstand(); ns.position.set(0.5, 0, -2.9); sc.add(ns);
  const al = coAlarm(); al.position.set(0.9, 1.9, -3.1); sc.add(al);
  const win = at(rbox(0.9, 1.0, 0.06, mat(0x5b6aa6, 0.6), 0.03), 1.55, 1.6, -3.14); sc.add(win);
  sc.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.88), new THREE.MeshBasicMaterial({ color: 0x25306b, toneMapped: false })), 1.55, 1.6, -3.105));
  sc.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), new THREE.MeshBasicMaterial({ color: 0xfff2c0, toneMapped: false })), 1.7, 1.85, -3.1));
  const L = plight(sc, 0x9fb4ff, 5, 10, [0, 2.4, 0.5]);
  const red = plight(sc, 0xff3a2a, 0, 6, [0.9, 1.9, -2.7]);
  return { scene: sc, bd, al, red };
}
function redPulse(A, t, on = 1) { A.al.ring(t, on); A.red.intensity = on * (Math.sin(t * 14) > 0 ? 6 : 0.5); }

// 1. ECU: pip sits bolt upright in bed, alarm screaming behind
function shot1({ makeStage }) {
  const A = bedroom(makeStage);
  const pip = makePip({ shirt: PJ[0], pants: 0x3a3f52 }); pip.position.set(-0.6, 0.55, -1.6); A.scene.add(pip);
  const c = cam(34);
  return { scene: A.scene, camera: c, update(t) {
    redPulse(A, t);
    const s = shake(t, 3, 2);
    pip.pose({ torso: [0.0, 0, Math.sin(t * 20) * 0.015], head: [-0.05, 0.25, 0], lSh: [-0.2, 0, 0.5], rSh: [-0.2, 0, -0.5], lHip: [-1.4, 0, 0], rHip: [-1.4, 0, 0] });
    pip.face({ eye: 1.5, mouth: 0.3, brow: 1, smile: -0.5, look: [0.9, 0.7], blink: 0 });
    const k = easeOut(range(t, 0, 1.0));
    place(c, [-0.35 + s[0], 1.5 + s[1], lerp(0.9, 0.35, k)], [-0.5, 1.5, -1.6]);
    return { exposure: 1.1, bloom: 0.45 };
  } };
}

// 2. nothing smells wrong: pip sniffs
function shot2({ makeStage }) {
  const A = bedroom(makeStage);
  const pip = makePip({ shirt: PJ[0], pants: 0x3a3f52 }); pip.position.set(0.0, 0, -0.3); pip.rotation.y = 0.5; A.scene.add(pip);
  const q = sign('?', 0.4, 0.4, { bg: '#ffd028', fg: '#1d1a24', fs: 90 }); q.position.set(0.35, 1.7, -0.1); q.scale.setScalar(0.001); A.scene.add(q);
  const c = cam(38);
  return { scene: A.scene, camera: c, update(t) {
    redPulse(A, t);
    const sn = Math.sin(t * 9) * 0.5 + 0.5;
    pip.pose({ torso: [0.05 + sn * 0.04, 0, 0], head: [-0.15 - sn * 0.15, 0.1, 0], lSh: [-0.2, 0, 0.35], rSh: [-0.2, 0, -0.35] });
    pip.face({ eye: 1.2, mouth: 0, brow: 0.7, smile: -0.2, look: [0.9, 0.2], blink: blink(t) });
    q.scale.setScalar(0.001 + easeOut(range(t, 0.9, 1.3)) * 1.0); q.position.y = 1.7 + Math.sin(t * 4) * 0.03;
    place(c, [lerp(-0.3, 0.1, easeInOut(range(t, 0, 1.84))), 1.35, lerp(3.4, 2.8, easeInOut(range(t, 0, 1.84)))], [0.2, 1.15, -0.8]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}

// 3. is it broken? alarm ECU
function shot3({ makeStage }) {
  const A = bedroom(makeStage);
  const c = cam(34); const q = sign('?', 0.5, 0.5, { bg: '#ffd028', fg: '#1d1a24', fs: 110 }); q.position.set(1.45, 2.5, -3.0); A.scene.add(q);
  return { scene: A.scene, camera: c, update(t) {
    redPulse(A, t + 1);
    q.scale.setScalar(0.3 + easeOut(range(t, 0.2, 0.6)) * 0.6); q.rotation.z = Math.sin(t * 5) * 0.12;
    const k = easeInOut(range(t, 0, 1.52));
    place(c, [lerp(1.0, 0.95, k), lerp(2.0, 1.95, k), lerp(-0.8, -1.3, k)], [1.0, 2.0, -3.1]);
    return { exposure: 1.1, bloom: 0.5 };
  } };
}

// 4. most people assume a glitch and roll over
function shot4({ makeStage }) {
  const A = bedroom(makeStage);
  const pip = makePip({ shirt: PJ[0], pants: 0x3a3f52 }); pip.position.set(-0.6, 0.55, -1.5); A.scene.add(pip);
  const z = zzz(); z.position.set(-0.6, 1.5, -1.5); A.scene.add(z);
  const c = cam(38);
  return { scene: A.scene, camera: c, update(t) {
    redPulse(A, t + 2);
    const roll = smooth(range(t, 0.8, 1.6));
    pip.rotation.y = lerp(0, Math.PI, roll);
    pip.pose({ torso: [0.0, 0, 0], head: [0.1 * roll, 0, 0], lSh: [-0.3, 0, 0.5 - roll * 0.2], rSh: [-0.3, 0, -0.5], lHip: [-1.4, 0, 0], rHip: [-1.4, 0, 0] });
    pip.face({ eye: lerp(1.1, 0.8, roll), mouth: 0, brow: lerp(0.3, -0.5, roll), smile: lerp(-0.3, 0.1, roll), look: [0.2, 0], blink: roll * 0.9 });
    z.visible = roll > 0.8; z.update(t);
    const k = easeInOut(range(t, 0, 2.88));
    place(c, [lerp(1.3, 0.6, k), 1.7, lerp(2.4, 2.0, k)], [-0.5, 1.0, -1.7]);
    return { exposure: 1.05, bloom: 0.4 };
  } };
}

// 5. but CO has no colour and no smell: x-ray cutaway, gas seeps from the heater into the bedroom
function shot5({ makeStage }) {
  const sc = stageNight(makeStage);
  const wm = mat(0x8a93c4, 0.9);
  const r = room({ x0: -3.4, x1: 2, z0: -2.6, z1: 0.6, floorC: 0x8d7458, wallC: 0x8a93c4, ceilC: 0x9aa3d0, trim: 0x5b6aa6, L: true, R: true, B: true, F: false, ceil: false }); sc.add(r);
  const xr = rbox(0.12, 2.7, 3.2, new THREE.MeshStandardMaterial({ color: 0xaab4e8, transparent: true, opacity: 0.18, depthWrite: false }), 0.03); xr.castShadow = false; sc.add(at(xr, -1.3, 1.35, -1.0));
  const h = heater(); h.position.set(-2.4, 0, -1.4); sc.add(h);
  const bd = bed(); bd.position.set(0.6, 0, -1.4); sc.add(bd);
  const pip = makePip({ shirt: PJ[0] }); pip.position.set(0.6, 0.55, -1.2); sc.add(pip);
  const g = gas(40, [-2.7, -1.5, 0.3, 1.6, -2.2, -0.4], 3, 0.32); sc.add(g);
  const g2 = gas(26, [-1.2, 1.6, 0.3, 1.5, -2.2, 0.0], 7, 0.25); sc.add(g2);
  const s1 = sign('NO COLOR', 1.1, 0.3, { bg: '#1c2230', fg: '#8dffb0', fs: 40 }); s1.position.set(-1.45, 2.5, -0.3); s1.scale.setScalar(0.001); sc.add(s1);
  const s2 = sign('NO SMELL', 1.1, 0.3, { bg: '#1c2230', fg: '#8dffb0', fs: 40 }); s2.position.set(0.7, 2.5, -0.3); s2.scale.setScalar(0.001); sc.add(s2);
  plight(sc, 0x9fb4ff, 7, 12, [-0.5, 2.3, 0.5]);
  const c = cam(48);
  return { scene: sc, camera: c, update(t) {
    g.update(t, 1.0, easeInOut(range(t, 0, 3.2)) * 0.9); g2.update(t, 1.0, 0);
    h.pilot.material.color.setHex(Math.sin(t * 9) > 0 ? 0xffa030 : 0xff7a20);
    s1.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4))); s2.scale.setScalar(0.001 + easeOut(range(t, 2.0, 2.4)));
    pip.pose({ lSh: [-0.2, 0, 0.5], rSh: [-0.2, 0, -0.5], lHip: [-1.4, 0, 0], rHip: [-1.4, 0, 0] }); pip.face({ eye: 0.9, mouth: 0, smile: 0.1, blink: 1 });
    const k = easeInOut(range(t, 0, 3.5));
    place(c, [lerp(-1.0, -0.5, k), lerp(1.6, 1.5, k), lerp(7.6, 6.8, k)], [-0.7, 1.0, -1.0]);
    return { exposure: 1.1, bloom: 0.4 };
  } };
}

// 6. people who are asleep never notice: sleeping pip, gas drifts in, alarm blares unheard
function shot6({ makeStage }) {
  const A = bedroom(makeStage);
  const pip = makePip({ shirt: PJ[0] }); pip.position.set(-0.6, 0.5, -1.7); pip.rotation.y = 0; A.scene.add(pip);
  const g = gas(30, [-1.8, 0.8, 0.9, 2.0, -2.8, -0.6], 5, 0.17); A.scene.add(g);
  const z = zzz(); z.position.set(-1.3, 1.2, -1.7); A.scene.add(z);
  const c = cam(38);
  return { scene: A.scene, camera: c, update(t) {
    redPulse(A, t + 3); g.update(t, 1.0, 0); z.update(t);
    pip.pose({ lie: 1, bodyY: 0.16, lSh: [0, 0, 0.3], rSh: [0, 0, -0.3] });
    pip.face({ eye: 0.9, mouth: 0, brow: -0.4, smile: 0.2, blink: 1, look: [0, 0] });
    const k = easeInOut(range(t, 0, 3.6));
    place(c, [lerp(-0.3, -0.8, k), lerp(1.5, 1.3, k), lerp(3.8, 3.0, k)], [-0.9, 0.75, -1.7]);
    return { exposure: 1.05, bloom: 0.4 };
  } };
}

// 7. don't hunt for the source: pip tiptoes toward the heater with a magnifier; a no sign pops
function shot7({ makeStage }) {
  const sc = stageNight(makeStage);
  const r = room({ x0: -2, x1: 2, z0: -3.2, z1: 3, floorC: 0x8d7458, wallC: 0x8a93c4, ceilC: 0x9aa3d0, trim: 0x5b6aa6, L: true, R: true, B: true, F: false }); sc.add(r);
  const h = heater(); h.position.set(1.0, 0, -2.6); sc.add(h);
  const g = gas(20, [0.4, 1.6, 0.3, 1.5, -3.0, -1.8], 9, 0.28); sc.add(g);
  const pip = makePip({ shirt: PJ[0] }); pip.position.set(-0.5, 0, -0.5); pip.rotation.y = 0.9; sc.add(pip);
  const mg = magnifier(); mg.position.set(0, -0.36, 0.15); pip.j.rEl.add(mg);
  const ns = noSign(); ns.position.set(0.2, 1.9, -0.8); ns.scale.setScalar(0.001); sc.add(ns);
  plight(sc, 0x9fb4ff, 7, 12, [0, 2.3, 0.5]);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    g.update(t, 1.0, 0);
    const u = easeInOut(range(t, 0, 1.6));
    pip.position.x = lerp(-0.9, 0.0, u); const w = walkPose(t * 7, 0.4, 0.2);
    pip.pose({ ...w, rSh: [-1.2, 0, -0.2], rEl: [-0.5, 0, 0], torso: [0.12, 0, 0] });
    pip.face({ eye: 1.1, mouth: 0, brow: 0.2, smile: 0.0, blink: blink(t), look: [0.9, 0] });
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.1)) * 0.65);
    place(c, [lerp(0.2, 0.6, u), 1.4, lerp(5.2, 4.6, u)], [0.2, 1.0, -1.4]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}

// outside scenes
function yard(makeStage, { sky = 0x35457f, lightI = 1.0 } = {}) {
  const sc = makeStage({ shadowSize: 6, sunDir: [-2, 8, 6], sun: 0.9 });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(sky);
  sc.add(lawn(0x4f9f58));
  const hs = houseFront(); hs.position.set(0, 0, -2.0); sc.add(hs);
  const path = at(rbox(1.0, 0.03, 4, mat(0xcfc7b6, 0.9), 0.01), 0, 0.015, 0.2); sc.add(path);
  plight(sc, 0xffe0b0, 5 * lightI, 12, [0, 2.6, 1.5]);
  return { scene: sc, house: hs };
}

// 8. everybody out: the household files out the front door
function shot8({ makeStage }) {
  const Y = yard(makeStage);
  const crew = [makePip({ shirt: PJ[0] }), makePip({ shirt: PJ[1], hair: 0x2a1a14 }), makePip({ shirt: PJ[2], hair: 0xc99a52 })];
  crew[2].scale.setScalar(0.75);
  crew.forEach(p => Y.scene.add(p));
  const c = cam(40);
  return { scene: Y.scene, camera: c, update(t) {
    Y.house.setDoor(easeOut(range(t, 0.0, 0.4)));
    crew.forEach((p, i) => {
      const u = range(t, 0.3 + i * 0.4, 1.9 + i * 0.4);
      p.position.set(lerp(0, -0.4 + i * 0.5, easeInOut(u)), 0, lerp(-1.9, 1.4 + i * 0.1, easeInOut(u)));
      p.visible = t > 0.25 + i * 0.4;
      p.pose({ ...walkPose(t * 10 + i, 0.5, 0.4) }); p.face({ eye: 1.2, mouth: 0.2, brow: 0.9, smile: -0.3, blink: blink(t, i * 0.7), look: [0, 0] });
    });
    place(c, [0.3, 1.9, 10.5], [0.0, 1.2, -0.2]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

// 9. call 911 from outside
function shot9({ makeStage }) {
  const Y = yard(makeStage); Y.house.setDoor(1);
  const pip = makePip({ shirt: PJ[0] }); pip.position.set(0, 0, 1.4); A_(Y, pip);
  const ph = phone(); ph.position.set(0.0, -0.3, 0.06); ph.rotation.set(0, 0.2, 0.15); pip.j.rEl.add(ph);
  const o2 = makePip({ shirt: PJ[1], hair: 0x2a1a14 }); o2.position.set(-0.9, 0, 1.0); o2.rotation.y = 0.3; Y.scene.add(o2);
  const o3 = makePip({ shirt: PJ[2], hair: 0xc99a52 }); o3.scale.setScalar(0.75); o3.position.set(0.9, 0, 1.2); o3.rotation.y = -0.3; Y.scene.add(o3);
  const bub = sign('911', 0.7, 0.3, { bg: '#d93a2b', fg: '#fff', fs: 90 }); bub.position.set(0.5, 2.1, 1.4); bub.scale.setScalar(0.001); Y.scene.add(bub);
  const c = cam(36);
  return { scene: Y.scene, camera: c, update(t) {
    const up = smooth(range(t, 0.0, 0.4));
    pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.05, 0.1], rSh: [-1.1 * up, -0.2, -1.0 * up], rEl: [-2.1 * up, 0, 0], lSh: [-0.1, 0, 0.2] });
    pip.face({ eye: 1.1, mouth: 0.1 + Math.max(0, Math.sin(t * 9)) * 0.2, brow: 0.5, smile: 0, blink: blink(t, 0.2), look: [0, 0.1] });
    [o2, o3].forEach((o, i) => { o.pose({ torso: [idle(t + i), 0, 0], lSh: [-0.3, 0, 0.3], rSh: [-0.3, 0, -0.3] }); o.face({ eye: 1.1, mouth: 0, brow: 0.6, smile: -0.2, blink: blink(t, i), look: [0, 0] }); });
    bub.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9))); bub.position.y = 2.1 + Math.sin(t * 3) * 0.03;
    const k = easeInOut(range(t, 0, 2.2));
    place(c, [lerp(0.4, 0.0, k), 1.3, lerp(5.0, 4.2, k)], [0.0, 1.15, 1.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
function A_(Y, p) { Y.scene.add(p); }

// 10. don't go back in until responders say so: firefighter blocks the door, stop hand
function shot10({ makeStage }) {
  const Y = yard(makeStage); Y.house.setDoor(1);
  const pip = makePip({ shirt: PJ[0] }); pip.position.set(-0.4, 0, 1.2); pip.rotation.y = -0.15; Y.scene.add(pip);
  const ff = firefighter(); ff.position.set(0.6, 0, 0.5); ff.rotation.y = 0.5; Y.scene.add(ff);
  const sh = stopHand(); sh.position.set(0.7, 2.25, 0.9); Y.scene.add(sh);
  const c = cam(38);
  return { scene: Y.scene, camera: c, update(t) {
    const step = smooth(range(t, 0.2, 1.2));
    pip.position.z = lerp(1.2, -0.2, step * 0.0 + step * 0.6) ; pip.position.x = lerp(-0.4, -0.15, step);
    pip.pose({ ...walkPose(t * 9, 0.4 * (1 - range(t, 1.1, 1.3)), 0.3), torso: [0.08, 0, 0] });
    pip.face({ eye: 1.1, mouth: 0, brow: 0.6, smile: -0.2, blink: blink(t), look: [0, 0] });
    const up = smooth(range(t, 0.9, 1.3));
    ff.pose({ torso: [idle(t), 0, 0], rSh: [-1.5 * up, 0, -0.1], rEl: [-0.1, 0, 0], lSh: [-0.2, 0, 0.3] });
    ff.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.2, blink: blink(t, 0.4), look: [-0.5, 0] });
    sh.scale.setScalar(0.001 + easeOut(range(t, 1.0, 1.4)) * 0.55);
    place(c, [lerp(1.4, 0.9, easeInOut(range(t, 0, 3))), 1.3, 4.8], [0.0, 1.15, -0.4]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

// 11. trust the alarm: family wrapped in blankets on the lawn, the house window with beeping rings, dawn
function shot11({ makeStage }) {
  const Y = yard(makeStage, { sky: 0xf0b078, lightI: 1.3 }); Y.house.setDoor(1);
  const crew = [makePip({ shirt: PJ[0] }), makePip({ shirt: PJ[1], hair: 0x2a1a14 }), makePip({ shirt: PJ[2], hair: 0xc99a52 })];
  crew[2].scale.setScalar(0.75);
  crew.forEach((p, i) => { p.position.set(-0.9 + i * 0.9, 0, 1.5 + (i === 1 ? 0.1 : 0)); Y.scene.add(p); });
  const th = glowSprite(0xfff0c0, 1.2); th.position.set(1.8, 2.2, -1.0); Y.scene.add(th);
  const c = cam(38);
  return { scene: Y.scene, camera: c, update(t) {
    const w = smooth(range(t, 1.2, 1.7));
    crew.forEach((p, i) => { p.pose({ torso: [idle(t + i), 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.5 * (i === 0 ? w : 0), 0, -0.2 - (i === 0 ? w * 0.2 : 0)], rEl: [-1.3 * (i === 0 ? w : 0), 0, 0] }); p.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.9, blink: blink(t, i * 0.6), look: [0, 0] }); });
    const k = easeInOut(range(t, 0, 3.6));
    place(c, [lerp(0.4, 0.0, k), 1.5, lerp(8.2, 6.6, k)], [0.0, 1.0, 0.8]);
    return { exposure: 1.2, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 3.04, build: shot1 },
  { start: 3.04, end: 4.88, build: shot2 },
  { start: 4.88, end: 6.40, build: shot3 },
  { start: 6.40, end: 9.28, build: shot4 },
  { start: 9.28, end: 12.80, build: shot5 },
  { start: 12.80, end: 16.40, build: shot6 },
  { start: 16.40, end: 18.08, build: shot7 },
  { start: 18.08, end: 20.88, build: shot8 },
  { start: 20.88, end: 23.04, build: shot9 },
  { start: 23.04, end: 26.00, build: shot10 },
  { start: 26.00, end: 29.38, build: shot11 },
];
