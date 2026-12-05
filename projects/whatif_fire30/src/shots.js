import * as THREE from 'three';
import { mat, glow, rbox, at, makePip, ground, cloud } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { rng, tex, sign, room, sideDoors, elev, callPlate, flame, smoke, walkPose, firefighter, armProp, noSign } from './fire.js';

export const CAPTIONS = [
  [0.00, 'If there\'s a fire'],
  [0.88, 'on floor 30'],
  [1.88, 'right now'],
  [2.64, 'should you take'],
  [3.12, 'the elevator?'],
  [4.32, 'Most people run'],
  [5.20, 'straight for it'],
  [6.48, 'But in most'],
  [7.12, 'buildings'],
  [8.00, 'don\'t'],
  [8.72, 'A fire can'],
  [9.60, 'disable it'],
  [10.28, 'and the shaft'],
  [10.96, 'lets smoke race'],
  [12.00, 'upward like a chimney'],
  [13.64, 'Smoke alarms recall'],
  [14.64, 'the cars to the'],
  [15.36, 'lobby for firefighters'],
  [17.16, 'So find the stairs'],
  [19.00, 'They\'re walled off'],
  [19.84, 'to resist fire'],
  [21.32, 'Feel a door'],
  [22.04, 'first'],
  [22.52, 'and if it\'s'],
  [23.00, 'hot'],
  [23.56, 'don\'t open it'],
  [24.64, 'Stay low'],
  [25.76, 'close doors behind'],
  [26.64, 'you'],
  [27.08, 'and keep going'],
  [27.84, 'down'],
  [28.72, 'Stairs feel slow'],
  [30.40, 'They\'re the way'],
  [30.96, 'out', 31.74],
];
export const DURATION = 31.94;
export const FADES = [[6.2, 6.4, 6.46, 6.66]];

const blink = (t, off = 0) => { const k = (t + off) % 2.7; return k < 0.12 ? Math.sin(k / 0.12 * Math.PI) : 0; };
const idle = (t) => Math.sin(t * 2.1) * 0.015;
const fl = (t, a = 1) => 1 + a * (Math.sin(t * 23) * 0.12 + Math.sin(t * 37 + 1) * 0.08);

// dark, moody interior base (no sun through walls)
function indoor(makeStage, { sun = 1.3, sky = 0x2a2630 } = {}) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-2, 8, 5], sun });
  scene.userData.ground.visible = false;
  const u = scene.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(sky);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = 0.95; });
  return scene;
}
function plight(scene, color, I, dist, pos) { const l = new THREE.PointLight(color, I, dist); l.position.set(...pos); scene.add(l); return l; }

// the burning hallway (axis z). returns pieces
function hallway(makeStage, { fireZ = -7.2, smokeN = 36, sun = 1.3 } = {}) {
  const scene = indoor(makeStage, { sun });
  const r = room({ x0: -1.5, x1: 1.5, z0: -9, z1: 3.5 }); scene.add(r);
  sideDoors(r, -1, [-2, -5.5, 0.5], 1.5); sideDoors(r, 1, [-3.2, -6.5, 1.2], 1.5);
  const fire = flame(1.5); fire.position.set(0.2, 0, fireZ); scene.add(fire);
  const fire2 = flame(0.9); fire2.position.set(-1.0, 0, fireZ - 0.6); scene.add(fire2);
  const glowS = glowSprite(0xff7a30, 4.5); glowS.position.set(0.2, 1.1, fireZ + 0.4); scene.add(glowS);
  const sm = smoke(smokeN, [-1.3, 1.3, 1.85, 2.6, -8.5, 2.5], 3, { op: 0.55, r: [0.35, 0.7] }); scene.add(sm);
  plight(scene, 0xffb070, 5, 9, [0, 2.3, 0.8]);
  const fire_l = plight(scene, 0xff6a20, 16, 14, [0.2, 1.3, fireZ + 1.0]);
  return { scene, r, fire, fire2, glowS, sm, fire_l, up(t) { fire.update(t); fire2.update(t + 1); sm.update(t); fire_l.intensity = 14 * fl(t, 1.2); glowS.material.opacity = 0.75 + 0.2 * Math.sin(t * 9); } };
}

// elevator lobby (back wall z=-4 with the doors, call plate on the right wall)
function lobby(makeStage, { label = '30', smokeAmt = 14, fireGlow = true } = {}) {
  const scene = indoor(makeStage);
  const r = room({ x0: -1.5, x1: 1.5, z0: -4, z1: 4 }); scene.add(r);
  sideDoors(r, -1, [-1.0, 1.4], 1.5);
  const e = elev({ label }); e.position.set(0, 0, -3.93); scene.add(e);
  const plate = callPlate(); plate.position.set(1.46, 1.05, 0.32); plate.rotation.y = -Math.PI / 2; scene.add(plate);
  const sm = smoke(smokeAmt, [-1.3, 1.3, 2.25, 2.65, -3.6, 1.5], 7, { op: 0.42, r: [0.22, 0.4] }); scene.add(sm);
  plight(scene, 0xffe6c4, 7, 10, [0, 2.3, 0.0]);
  const glowL = fireGlow ? plight(scene, 0xff6a20, 5, 9, [0, 1.4, 3.6]) : null;
  return { scene, r, e, plate, sm, up(t) { sm.update(t); if (glowL) glowL.intensity = 5 * fl(t, 1.1); } };
}

// ============ 1. hook: face ECU, fire behind ============
function shot1({ makeStage }) {
  const h = hallway(makeStage);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.position.set(0, 0, 0); scene_add(h.scene, pip);
  const near = smoke(10, [-0.9, 0.9, 0.3, 2.0, -5, -1.2], 11, { op: 0.28, r: [0.3, 0.5] }); h.scene.add(near);
  const c = cam(34);
  return {
    scene: h.scene, camera: c,
    update(t) {
      h.up(t); near.update(t, 1.5);
      const sh = shake(t, 3.5, 2);
      pip.pose({ torso: [0.05, 0, Math.sin(t * 30) * 0.02], head: [0.03, Math.sin(t * 6) * 0.04, 0], lSh: [-0.4, 0, 1.0], rSh: [-0.4, 0, -1.0], lEl: [-0.8, 0, 0], rEl: [-0.8, 0, 0] });
      pip.face({ eye: 1.5, mouth: 0.5 + Math.sin(t * 22) * 0.12, brow: 1, smile: -0.6, blink: 0, look: [Math.sin(t * 5) * 0.4, 0.2] });
      const k = easeOut(range(t, 0, 0.9));
      place(c, [sh[0] * 2.5, 1.2 + sh[1] * 2.5, lerp(2.3, 1.95, k)], [0, 1.17, 0]);
      return { exposure: 1.1, bloom: 0.5 };
    },
  };
}
const scene_add = (s, o) => { s.add(o); return o; };

// ============ 2. "should you take the elevator?": Pip hopes, presses the call button ============
function shot2({ makeStage }) {
  const L = lobby(makeStage, { fireGlow: true });
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.position.set(0.84, 0, 0); pip.rotation.y = Math.PI / 2; L.scene.add(pip);
  const c = cam(38);
  return {
    scene: L.scene, camera: c,
    update(t) {
      L.up(t);
      const press = smooth(range(t, 0.25, 0.65)), pressed = t > 0.7;
      pip.pose({ torso: [0.04 + idle(t), 0, 0], head: [0.05, 0.0, 0], rSh: [-1.5 * press, 0, 0], rEl: [-0.15 * press, 0, 0], lSh: [0, 0, 0.12], drop: 0 });
      pip.face({ eye: 1.1, mouth: 0, brow: 0.6, smile: pressed ? 0.7 : -0.2, blink: blink(t, 0.3), look: [0.9, 0.2] });
      const b = L.plate.btn.material; b.emissiveIntensity = pressed ? 2.4 : 0.15;
      L.e.setLabel('30');
      const k = easeInOut(range(t, 0, 1.68));
      place(c, [lerp(-0.3, -0.1, k), 1.25, lerp(4.8, 4.2, k)], [lerp(0.45, 0.5, k), 1.1, -0.6]);
      return { exposure: 1.1, bloom: 0.35 };
    },
  };
}

// ============ 3. most people run straight for it ============
function shot3({ makeStage }) {
  const L = lobby(makeStage, { smokeAmt: 20 });
  const cols = [[0xe8553d, 0x4f74d6], [0x35c46b, 0x55507a], [0xffb02e, 0x2d3a4f], [0x8e5bd6, 0x4f6b74], [0xe86aa5, 0x3a3f52]];
  const crowd = cols.map(([s, p], i) => { const pp = makePip({ shirt: s, pants: p, hair: [0x2a1a14, 0xd9a441, 0x6b3f25, 0x8a8a8a, 0x3a2a40][i] }); L.scene.add(pp); return pp; });
  const xs = [-0.85, -0.3, 0.3, 0.85, 0.0];
  const c = cam(38);
  return {
    scene: L.scene, camera: c,
    update(t) {
      L.up(t);
      crowd.forEach((pp, i) => {
        const z0 = 0.3 - i * 0.55 + (i === 4 ? 0.9 : 0), sp = 3.3 - i * 0.12;
        const stop = -3.0 - (i % 2) * 0.35;
        const z = Math.max(stop, z0 - sp * Math.max(0, t - 0.0));
        const running = z > stop + 0.001;
        pp.position.set(xs[i] * (1 - (running ? 0 : 0.0)) + Math.sin(t * 3 + i) * 0.03, 0, z); pp.rotation.y = Math.PI + (i % 2 ? 0.06 : -0.06);
        const ph = t * 14 + i;
        const w = walkPose(ph, 0.9, 0.9);
        if (running) pp.pose({ ...w, lSh: [-1.3 + Math.sin(ph) * 0.3, 0, 0.5], rSh: [-1.3 - Math.sin(ph) * 0.3, 0, -0.5], torso: [0.2, 0, 0] });
        else { const pound = Math.abs(Math.sin(t * 12 + i)); pp.pose({ lSh: [-2.6 + pound * 0.4, 0, 0.3], rSh: [-2.6 + pound * 0.3, 0, -0.3], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], torso: [0.1, 0, 0] }); }
        pp.face({ eye: 1.3, mouth: 0.5, brow: 1, smile: -0.7, look: [0, 0.3] });
      });
      const k = easeInOut(range(t, 0, 2.16));
      place(c, [lerp(-1.1, -0.9, k), 1.5, lerp(2.5, 1.2, k)], [0.1, 1.0, -2.8]);
      return { exposure: 1.1, bloom: 0.35 };
    },
  };
}

// ============ 4. "But in most buildings, don't": Pip stops us, a big no-sign on the doors ============
function shot4({ makeStage }) {
  const L = lobby(makeStage, { fireGlow: false, smokeAmt: 10 });
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.position.set(-0.3, 0, -1.4); L.scene.add(pip);
  const ns = noSign(); ns.position.set(0.4, 1.3, -3.7); L.scene.add(ns);
  const c = cam(38);
  return {
    scene: L.scene, camera: c,
    update(t) {
      L.up(t);
      const pop = easeOut(range(t, 0.35, 0.75));
      ns.scale.setScalar(0.001 + pop * (1.0 + 0.04 * Math.sin(t * 8)));
      const shakeH = Math.sin(t * 9) * 0.25 * smooth(range(t, 0.5, 0.8)) * (1 - smooth(range(t, 1.3, 1.6)));
      const stop = smooth(range(t, 0.1, 0.4));
      pip.pose({ torso: [0.03 + idle(t), 0, 0], head: [0.0, shakeH, 0], rSh: [-1.55 * stop, 0, -0.25], rEl: [-0.25 * stop, 0, 0], lSh: [-0.2, 0, 0.35] });
      pip.face({ eye: 1.0, mouth: 0.0, brow: -0.9, smile: -0.35, blink: blink(t, 0.5), look: [0, 0] });
      const k = easeInOut(range(t, 0, 2.24));
      place(c, [lerp(0.3, 0.1, k), 1.3, lerp(2.3, 1.7, k)], [0.1, 1.25, -2.4]);
      return { exposure: 1.1, bloom: 0.35 };
    },
  };
}

// ============ 5. "A fire can disable it": display dies, doors jam, smoke leaks ============
function shot5({ makeStage }) {
  const L = lobby(makeStage, { fireGlow: true });
  const leak = smoke(9, [-0.45, 0.45, 0.4, 1.4, -3.85, -3.7], 21, { op: 0.5, r: [0.12, 0.22] }); L.scene.add(leak);
  const sp = sparks(60, { speed: 1.6, spread: 1.2, gravity: -3, life: 0.6, size: 0.08, seed: 3, color: [1, 0.7, 0.3], dir: V(0, 0, 1) }); sp.position.set(0, 2.62, -3.7); L.scene.add(sp);
  const c = cam(36);
  let last = '';
  return {
    scene: L.scene, camera: c,
    update(t) {
      L.up(t);
      const dead = t > 0.55;
      const lab = dead ? 'X' : (Math.sin(t * 40) > 0 ? '30' : '3');
      const key = dead ? 'dead' : lab; if (key !== last) { L.e.setLabel(dead ? '' : lab, dead); last = key; }
      L.e.setOpen(dead ? 0.1 + Math.abs(Math.sin(t * 14)) * 0.05 * Math.exp(-(t - 0.55) * 2.5) : 0, 0);
      leak.update(t, 1.4); leak.visible = dead; leak.position.y = Math.max(0, t - 0.55) * 0.1;
      sp.update(Math.max(0, t - 0.52)); sp.visible = t > 0.5;
      const k = easeInOut(range(t, 0, 1.56));
      place(c, [lerp(0.15, 0.05, k), lerp(1.7, 1.75, k), lerp(1.6, -0.2, k)], [0, 1.65, -3.9]);
      return { exposure: dead ? 0.95 : 1.1, bloom: 0.45 };
    },
  };
}

// ============ 6. chimney: smoke races up the shaft of a cutaway tower ============
function shot6({ makeStage }) {
  const scene = makeStage({ shadowSize: 8, sunDir: [-3, 7, 6], sun: 2.0 });
  scene.userData.ground.visible = false;
  scene.add(ground({ color: 0x9bd88f, size: 14 }));
  const FL = 12, FH = 0.7, W = 2.2, SX = -0.6;
  const slabM = mat(0x7d89a6, 0.8);
  scene.add(at(rbox(W + 0.1, FL * FH + 0.1, 0.08, mat(0xd3deef, 0.9), 0.03), 0, FL * FH / 2, -0.85));
  for (let i = 0; i <= FL; i++) scene.add(at(rbox(W + 0.24, 0.12, 1.8, slabM, 0.03), 0, i * FH, 0));
  for (const x of [-W / 2, W / 2]) scene.add(at(rbox(0.1, FL * FH, 0.1, mat(0x5f6b86, 0.6), 0.03), x, FL * FH / 2, 0.85));
  // the elevator shaft: a blue tube with the car rails
  const shaftM = new THREE.MeshStandardMaterial({ color: 0x5aa5ff, transparent: true, opacity: 0.42, roughness: 0.3, depthWrite: false });
  const sh = rbox(0.78, FL * FH, 0.78, shaftM, 0.05); sh.position.set(SX, FL * FH / 2, 0.0); sh.castShadow = false; scene.add(sh);
  for (let i = 0; i < FL; i++) {
    scene.add(at(rbox(0.42, 0.5, 0.04, mat(0xaeb8c9, 0.4, { metalness: 0.4 }), 0.015), SX, i * FH + 0.4, 0.4));
    scene.add(at(rbox(0.5, 0.36, 0.5, mat(0xe9d7ae, 0.9), 0.02), 0.55, i * FH + 0.3, -0.4)); // little desks
  }
  const fire = flame(1.0); fire.position.set(SX, 1 * FH + 0.07, 0.0); scene.add(fire);
  const fg = glowSprite(0xff7a30, 2.4); fg.position.set(SX, 1 * FH + 0.5, 0.3); scene.add(fg);
  const puffM = [0x2b2932, 0x44414d].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false }));
  const puffs = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 9), puffM[i % 2]); m.renderOrder = 6; scene.add(m); puffs.push(m); }
  const leaks = []; for (let i = 0; i < FL; i++) for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), puffM[(i + k) % 2]); m.renderOrder = 6; scene.add(m); leaks.push([m, i, k]); }
  plight(scene, 0xfff0dc, 6, 12, [0, 3, 3]);
  const c = cam(36);
  const top = FL * FH;
  return {
    scene, camera: c,
    update(t) {
      fire.update(t);
      const front = 1 * FH + t * 3.4;
      puffs.forEach((m, i) => {
        const y = 1 * FH + 0.25 + ((i * 0.31 + t * 3.0) % (top - 0.6));
        m.visible = y < front; m.position.set(SX + Math.sin(t * 5 + i) * 0.1, y, Math.cos(t * 4 + i * 2) * 0.1);
        m.scale.setScalar(1.0 + Math.sin(i + t * 3) * 0.12);
      });
      leaks.forEach(([m, i, k]) => {
        const fy = i * FH + 0.3, on = front > fy + 0.2 && i >= 1; m.visible = on;
        const d = clamp((front - fy) / 3, 0, 1);
        m.position.set(SX + 0.55 + (0.3 + 0.8 * easeOut(d)) * (k ? 0.8 : 0.5) + Math.sin(t * 2 + i) * 0.05, i * FH + 0.5 + k * 0.1 + d * 0.1, 0.1 - k * 0.3);
        m.scale.setScalar(0.4 + d * 0.9);
      });
      const k = easeInOut(range(t, 0, 3.36));
      const cy = lerp(2.6, 5.8, k);
      place(c, [lerp(-0.3, 0.0, k), cy + 0.3, lerp(9.0, 10.0, k)], [lerp(-0.2, 0, k), cy, 0]);
      return { exposure: 1.1, bloom: 0.3 };
    },
  };
}

// ============ 7a. smoke detector on the ceiling goes off ============
function shot7a({ makeStage }) {
  const h = hallway(makeStage, { smokeN: 16 });
  const det = new THREE.Group();
  det.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.07, 28), mat(0xf7f7f2, 0.5)), 0, 0, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xe8e8e2, 0.5)); dome.position.y = -0.03; det.add(dome);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false })); led.position.set(0.17, -0.05, 0); det.add(led);
  det.position.set(0, 2.66, -1.2); h.scene.add(det);
  const lg = glowSprite(0xff2a2a, 0.5); lg.position.set(0.17, 2.6, -1.2); h.scene.add(lg);
  const rings = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); m.rotation.x = Math.PI / 2; m.position.set(0, 2.55, -1.2); h.scene.add(m); return m; });
  const near = smoke(9, [-0.9, 0.9, 2.3, 2.6, -2.6, -1.6], 5, { op: 0.4, r: [0.2, 0.32] }); h.scene.add(near);
  const c = cam(40);
  return {
    scene: h.scene, camera: c,
    update(t) {
      h.up(t); h.sm.visible = false; near.update(t, 1.6);
      const on = Math.sin(t * 16) > 0; led.visible = on; lg.visible = on;
      rings.forEach((m, i) => { const k = ((t * 1.6 - i * 0.33) % 1 + 1) % 1; m.scale.setScalar(0.1 + k * 1.5); m.material.opacity = (1 - k) * 0.85; });
      const k = easeInOut(range(t, 0, 1.72));
      place(c, [lerp(0.5, 0.1, k), 1.5, lerp(0.7, 0.3, k)], [0, 2.5, -1.3]);
      return { exposure: 1.0, bloom: 0.5 };
    },
  };
}

// ============ 7b. recall: the numbers drop to L, doors open, a firefighter turns the key ============
function shot7b({ makeStage }) {
  const L = lobby(makeStage, { label: '30', fireGlow: false, smokeAmt: 6 });
  const ff = firefighter(); ff.position.set(0.78, 0, 0.1); ff.rotation.y = Math.PI / 2 - 0.5; L.scene.add(ff);
  // key panel replaces the call plate look
  const kp = L.plate; kp.btn.visible = false;
  const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xd93a2b, roughness: 0.4 })); sw.rotation.x = Math.PI / 2; sw.position.set(0, 0.0, 0.04); kp.add(sw);
  const key = rbox(0.05, 0.12, 0.02, mat(0xffd34d, 0.3, { metalness: 0.6 }), 0.008); key.position.set(0, 0, 0.075); kp.add(key);
  const labs = ['30', '20', '10', 'L']; let last = -1;
  const c = cam(36);
  return {
    scene: L.scene, camera: c,
    update(t) {
      L.up(t);
      const idx = Math.min(3, Math.floor(t / 0.28)); if (idx !== last) { L.e.setLabel(labs[idx]); last = idx; }
      L.e.setOpen(easeOut(range(t, 0.95, 1.4)), 0);
      const reach = smooth(range(t, 0.1, 0.5)), turn = smooth(range(t, 0.55, 0.9));
      key.rotation.z = turn * 1.5; sw.rotation.y = turn * 1.5;
      ff.pose({ torso: [0.04 + idle(t), 0, 0], rSh: [-1.5 * reach, 0, 0], rEl: [-0.2 * reach, 0, 0], lSh: [0, 0, 0.12] });
      ff.face({ eye: 1.0, mouth: 0, brow: -0.5, smile: 0.2 + turn * 0.4, blink: blink(t, 0.2), look: [0.9, 0] });
      const k = easeInOut(range(t, 0, 1.8));
      place(c, [lerp(0.0, 0.3, k), 1.25, lerp(4.6, 3.9, k)], [lerp(0.65, 0.7, k), 1.15, -0.4]);
      return { exposure: 1.1, bloom: 0.4 };
    },
  };
}

// ============ 8a. find the stairs: Pip walks to the glowing EXIT door ============
function shot8a({ makeStage }) {
  const h = hallway(makeStage, { fireZ: 2.2, smokeN: 14 });
  h.sm.items.forEach(it => { it.z = -2.5 - (it.z + 8.5) * 0.6; it.y = Math.max(it.y, 2.15); it.r *= 0.7; });
  // fire is behind the camera now; exit door at the far end
  h.fire.position.set(0.2, 0, 3.0); h.fire2.position.set(-1.0, 0, 3.4); h.glowS.position.set(0.2, 1.1, 2.8); h.fire_l.position.set(0.2, 1.3, 2.4);
  const door = rbox(1.1, 2.15, 0.12, mat(0x4f9d7a, 0.6), 0.03); door.position.set(0, 1.08, -8.85); h.scene.add(door);
  h.scene.add(at(rbox(0.1, 0.03, 0.04, mat(0xd8dde6, 0.3, { metalness: 0.6 }), 0.01), 0.35, 1.0, -8.75));
  const ex = sign('EXIT', 0.7, 0.28, { bg: '#16a34a', fg: '#fff', fs: 92 }); ex.position.set(0, 2.45, -8.8); h.scene.add(ex);
  const eg = glowSprite(0x4dff9a, 2.2); eg.position.set(0, 2.45, -8.6); h.scene.add(eg);
  const exitL = plight(h.scene, 0x7dffb0, 6, 7, [0, 1.8, -7.5]);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.rotation.y = Math.PI; h.scene.add(pip);
  const c = cam(36);
  return {
    scene: h.scene, camera: c,
    update(t) {
      h.up(t); eg.material.opacity = 0.7 + 0.2 * Math.sin(t * 6); exitL.intensity = 6 * (0.9 + 0.1 * Math.sin(t * 6));
      const z = -0.6 - t * 2.2; pip.position.set(0, 0, z);
      pip.pose({ ...walkPose(t * 9, 0.55, 0.45), torso: [0.18, 0, 0], head: [0.1, Math.sin(t * 3) * 0.1, 0] });
      pip.face({ eye: 1.1, mouth: 0, brow: -0.2, smile: 0.1 });
      const k = easeInOut(range(t, 0, 1.84));
      place(c, [0, lerp(2.3, 2.0, k), lerp(2.8, 1.4, k)], [0, 1.0, -7]);
      return { exposure: 1.1, bloom: 0.4 };
    },
  };
}

// ============ 8b. cutaway: the fire-rated stairwell wall holds the fire back ============
function shot8b({ makeStage }) {
  const scene = indoor(makeStage, { sun: 1.6 });
  const left = room({ x0: -1.95, x1: -0.3, z0: -1.4, z1: 1.4, L: true, R: false, B: true, F: false, floorC: 0x6f6a78, wallC: 0xe9d9c0 }); scene.add(left);
  const right = room({ x0: 0.3, x1: 1.95, z0: -1.4, z1: 1.4, L: false, R: true, B: true, F: false, floorC: 0x8d98b3, wallC: 0xe3ecf2 }); scene.add(right);
  const wallM = mat(0x8e95a3, 0.9); const wall = rbox(0.6, 2.7, 2.8, wallM, 0.04); wall.position.set(0, 1.35, 0); wall.castShadow = false; scene.add(wall);
  const door = rbox(0.1, 2.1, 0.9, mat(0x56637a, 0.4, { metalness: 0.4 }), 0.03); door.position.set(-0.3, 1.05, 0.9); scene.add(door);
  scene.add(at(rbox(0.12, 0.05, 0.4, mat(0xd8dde6, 0.3, { metalness: 0.6 }), 0.015), -0.34, 1.0, 0.85));
  const door2 = rbox(0.1, 2.1, 0.9, mat(0x56637a, 0.4, { metalness: 0.4 }), 0.03); door2.position.set(0.3, 1.05, 0.9); scene.add(door2);
  const fire = flame(1.7); fire.position.set(-1.2, 0, 0.1); scene.add(fire);
  const fg = glowSprite(0xff7a30, 4); fg.position.set(-1.2, 1.1, 0.8); scene.add(fg);
  const fl_ = plight(scene, 0xff6a20, 14, 9, [-1.2, 1.3, 1.4]);
  const sm = smoke(34, [-1.8, -0.55, 1.2, 2.6, -1.1, 1.1], 9, { op: 0.6, r: [0.3, 0.55] }); scene.add(sm);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.position.set(1.15, 0, 0.2); scene.add(pip);
  // stair hint on the right: three steps + EXIT sign
  [0, 1, 2].forEach(i => scene.add(at(rbox(0.5, 0.18 * (i + 1), 1.0, mat(0xb9c0cf, 0.8), 0.03), 1.5 + i * 0.0, 0.09 * (i + 1), -0.5)));
  const ex = sign('EXIT', 0.5, 0.2, { bg: '#16a34a', fg: '#fff', fs: 70 }); ex.position.set(1.2, 2.3, -1.3); scene.add(ex);
  plight(scene, 0xe6f0ff, 7, 9, [1.1, 2.3, 1.5]);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      fire.update(t); fl_.intensity = 14 * fl(t, 1.2); fg.material.opacity = 0.75 + 0.2 * Math.sin(t * 9);
      sm.update(t, 1.2);
      sm.items.forEach(it => { if (it.m.position.x > -0.52 - it.r * 0.8) it.m.position.x = -0.52 - it.r * 0.8 - Math.abs(Math.sin(t * 3 + it.ph)) * 0.04; });
      const calm = smooth(range(t, 0.3, 0.8));
      pip.pose({ torso: [idle(t), 0, 0], head: [0, Math.sin(t * 1.2) * 0.1, 0], lSh: [0, 0, 0.2], rSh: [0, 0, -0.2 - calm * 0.3] });
      pip.face({ eye: 1.0, mouth: 0, brow: -0.1, smile: 0.5 + calm * 0.5, blink: blink(t, 0.4), look: [-0.6, 0.0] });
      const k = easeInOut(range(t, 0, 2.32));
      place(c, [lerp(0.15, 0.0, k), 1.5, lerp(10.0, 8.4, k)], [0, 1.3, 0]);
      return { exposure: 1.1, bloom: 0.45 };
    },
  };
}

// ============ 9. feel the door first: hand on a cool door, then it is hot ============
function shot9({ makeStage }) {
  const scene = indoor(makeStage, { sun: 1.5 });
  const wallM = mat(0xf0e2c8, 0.9);
  scene.add(at(rbox(5, 3.2, 0.2, wallM, 0.03), 0, 1.6, -0.17));
  const frameM = mat(0x7a4f2a, 0.8);
  scene.add(at(rbox(0.12, 2.3, 0.14, frameM, 0.03), -0.66, 1.15, 0.0), at(rbox(0.12, 2.3, 0.14, frameM, 0.03), 0.66, 1.15, 0.0), at(rbox(1.44, 0.12, 0.14, frameM, 0.03), 0, 2.3, 0));
  const dm = new THREE.MeshStandardMaterial({ color: 0xc98f5a, roughness: 0.7, emissive: 0xff3010, emissiveIntensity: 0 });
  const door = rbox(1.2, 2.2, 0.1, dm, 0.03); door.position.set(0, 1.1, -0.01); door.castShadow = false; scene.add(door);
  [-0.3, 0.3].forEach(x => [0.6, 1.6].forEach(y => scene.add(at(rbox(0.42, 0.7, 0.03, mat(0xb27a46, 0.8), 0.02), x, y + 0.1, 0.05))));
  scene.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), mat(0xe9c46a, 0.3, { metalness: 0.6 })), 0.45, 1.05, 0.08));
  const gap = rbox(1.2, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: 0xff5a1a, toneMapped: false }), 0.01); gap.position.set(0, 0.04, 0.0); scene.add(gap);
  const hot = glowSprite(0xff6a20, 3.0); hot.position.set(0, 0.3, 0.3); scene.add(hot);
  const wisps = smoke(10, [-0.5, 0.5, 0.05, 0.5, 0.05, 0.5], 13, { op: 0.5, r: [0.12, 0.22] }); scene.add(wisps);
  const arm = armProp(0x4f74d6); scene.add(arm);
  const ns = noSign(); ns.position.set(0, 1.15, 0.35); scene.add(ns);
  plight(scene, 0xfff0dc, 7, 10, [0.3, 2.0, 2.5]);
  const hl = plight(scene, 0xff5a20, 0, 6, [0, 0.3, 0.8]);
  const c = cam(36);
  const TH = 1.68; // the door turns hot here
  return {
    scene, camera: c,
    update(t) {
      const approach = easeInOut(range(t, 0.2, 0.95));
      const rec = easeOut(range(t, TH + 0.25, TH + 0.55));
      const reachZ = lerp(1.1, 0.0, approach) + rec * 1.0;
      const wob = rec > 0 && rec < 1 ? Math.sin(t * 40) * 0.02 : 0;
      arm.position.set(0.1 + wob, 1.12 + rec * 0.2, 0.0 + reachZ);
      arm.rotation.set(0.28, 0.45, -0.05 + rec * 0.3);
      const heat = smooth(range(t, TH, TH + 0.35));
      dm.emissiveIntensity = heat * 0.45; dm.color.setHex(0xc98f5a).lerp(new THREE.Color(0xff7a40), heat * 0.5);
      hl.intensity = heat * 12; gap.visible = heat > 0.05; hot.material.opacity = heat * 0.5; hot.visible = heat > 0.02;
      wisps.visible = heat > 0.1; wisps.update(t, 1.4);
      wisps.position.y = heat * 0.1;
      const p = easeOut(range(t, TH + 1.0, TH + 1.3)); ns.scale.setScalar(0.001 + p * 0.85);
      const sh = shake(t, rec > 0 && rec < 1 ? 10 : 0.8, 3);
      const k = easeInOut(range(t, 0, 3.32));
      place(c, [lerp(0.0, 0.1, k) + sh[0], lerp(1.35, 1.25, k) + sh[1], lerp(3.9, 3.3, k)], [0.1, 1.2, 0]);
      return { exposure: 1.1, bloom: 0.4 };
    },
  };
}

// ============ 10a. stay low: smoke fills the top, clean air near the floor ============
function shot10a({ makeStage }) {
  const scene = indoor(makeStage, { sun: 1.5 });
  const r = room({ x0: -2.6, x1: 2.6, z0: -1.2, z1: 1.6, L: false, R: false, B: true, F: false, floorC: 0x7a86a6 }); scene.add(r);
  const fire = flame(1.0); fire.position.set(-2.1, 0, -0.5); scene.add(fire);
  const fg = glowSprite(0xff7a30, 3); fg.position.set(-2.1, 0.9, 0.2); scene.add(fg);
  const fl_ = plight(scene, 0xff6a20, 10, 9, [-2.0, 1.2, 1.2]);
  const sm = smoke(54, [-2.4, 2.4, 1.45, 2.6, -1.0, 1.0], 17, { op: 0.62, r: [0.4, 0.7] }); scene.add(sm);
  plight(scene, 0xffe6c4, 6, 9, [0.5, 2.0, 2.0]);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.rotation.y = Math.PI / 2; scene.add(pip);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      fire.update(t); fl_.intensity = 10 * fl(t, 1.2); sm.update(t, 1.3);
      const x = -0.9 + t * 0.85; pip.position.set(x, 0, 0.1);
      const ph = t * 8.5, s = Math.sin(ph);
      pip.pose({ drop: -0.34 + Math.abs(Math.cos(ph)) * 0.02, torso: [-0.0, 0, 0], body: [-0.0, 0, 0],
        lHip: [-0.95 - s * 0.35, 0, 0.04], rHip: [-0.95 + s * 0.35, 0, -0.04], lKn: [1.5 + Math.max(0, s) * 0.3, 0, 0], rKn: [1.5 + Math.max(0, -s) * 0.3, 0, 0],
        lSh: [-0.6 - s * 0.5, 0, 0.1], rSh: [-0.6 + s * 0.5, 0, -0.1], head: [-0.2, 0, 0] });
      pip.j.torso.rotation.x = 0.55; pip.j.head.rotation.x = -0.35;
      pip.face({ eye: 1.05, mouth: 0, brow: -0.2, smile: 0.0, blink: blink(t, 0.6), look: [0.8, 0] });
      place(c, [lerp(-0.1, 0.4, easeInOut(range(t, 0, 1.12))), 1.25, 6.4], [x * 0.7 + 0.1, 1.2, 0]);
      return { exposure: 1.1, bloom: 0.4 };
    },
  };
}

// ============ 10b. close doors behind you: Pip pulls the stairwell door shut, smoke stays out ============
function shot10b({ makeStage }) {
  const scene = indoor(makeStage, { sun: 1.4 });
  const r = room({ x0: -2.2, x1: 2.2, z0: 0.0, z1: 4.0, L: true, R: true, B: false, F: false, floorC: 0x8d98b3, wallC: 0xe3ecf2 }); scene.add(r);
  // hallway beyond the doorway (behind, z < 0) full of smoke and glow
  const back = room({ x0: -2.2, x1: 2.2, z0: -4.0, z1: 0.0, L: true, R: true, B: true, F: false, floorC: 0x6f6a78, wallC: 0xe9d9c0 }); scene.add(back);
  const wm = mat(0x8e95a3, 0.9);
  scene.add(at(rbox(1.65, 2.7, 0.3, wm, 0.03), -1.375, 1.35, -0.05), at(rbox(1.65, 2.7, 0.3, wm, 0.03), 1.375, 1.35, -0.05), at(rbox(1.1, 0.5, 0.3, wm, 0.03), 0, 2.45, -0.05));
  const hinge = new THREE.Group(); hinge.position.set(0.55, 0, 0.12); scene.add(hinge);
  const leaf = rbox(1.1, 2.2, 0.1, mat(0x56637a, 0.4, { metalness: 0.4 }), 0.03); leaf.position.set(-0.55, 1.1, 0); hinge.add(leaf);
  hinge.add(at(rbox(0.4, 0.05, 0.08, mat(0xd8dde6, 0.3, { metalness: 0.6 }), 0.015), -0.9, 1.0, 0.08));
  const fire = flame(1.4); fire.position.set(0.2, 0, -2.6); scene.add(fire);
  const fg = glowSprite(0xff7a30, 4); fg.position.set(0.2, 1.1, -2.2); scene.add(fg);
  const fl_ = plight(scene, 0xff6a20, 14, 9, [0.2, 1.3, -1.6]);
  const sm = smoke(30, [-1.8, 1.8, 0.4, 2.6, -3.5, -0.5], 23, { op: 0.62, r: [0.4, 0.7] }); scene.add(sm);
  const leakers = smoke(10, [-0.5, 0.5, 1.3, 2.3, -0.4, 0.1], 31, { op: 0.55, r: [0.3, 0.45] }); scene.add(leakers);
  plight(scene, 0xe6f0ff, 8, 10, [0, 2.2, 2.4]);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.position.set(-0.1, 0, 1.05); pip.rotation.y = Math.PI / 2 - 0.25; scene.add(pip);
  const c = cam(36);
  const TC = 0.75;
  return {
    scene, camera: c,
    update(t) {
      fire.update(t); fl_.intensity = 14 * fl(t, 1.2); fg.material.opacity = 0.75 + 0.2 * Math.sin(t * 9); sm.update(t, 1.1);
      const ang = t < 0.25 ? 1.2 : lerp(1.2, 0.0, easeIn(range(t, 0.25, TC)));
      hinge.rotation.y = ang;
      leakers.visible = t < TC + 0.1; leakers.update(t, 1.5);
      const slam = t > TC ? Math.exp(-(t - TC) * 14) * Math.sin((t - TC) * 50) * 0.006 : 0;
      const reach = smooth(range(t, 0.0, 0.2)) * (1 - smooth(range(t, TC + 0.05, TC + 0.4)) * 0.8);
      pip.pose({ torso: [0.0, 0, 0], rSh: [-1.4 * reach, 0, 0.1], rEl: [-0.2 * reach, 0, 0], lSh: [0, 0, 0.12], head: [0.0, -0.1, 0] });
      pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: t > TC ? 0.6 : 0.0, blink: blink(t, 0.3), look: [0.7, 0] });
      scene.position.x = slam;
      place(c, [0.0, 1.35, lerp(5.3, 4.8, easeInOut(range(t, 0, 1.32)))], [0, 1.2, 0]);
      return { exposure: 1.1, bloom: 0.4 };
    },
  };
}

// ============ 11. keep going down the stairs ============
function shot11({ makeStage }) {
  const scene = indoor(makeStage, { sun: 1.7, sky: 0x39404f });
  const N = 24, RUN = 0.3, RISE = 0.22;
  const sm1 = mat(0xa7adb9, 0.85), sm2 = mat(0x959cab, 0.85);
  for (let i = 0; i < N; i++) { const top = -i * RISE; const hgt = top + 9; const m = rbox(RUN, hgt, 1.4, i % 2 ? sm1 : sm2, 0.02); m.position.set(i * RUN + RUN / 2, top - hgt / 2, 0); m.castShadow = true; scene.add(m); }
  const bw = rbox(12, 14, 0.2, mat(0xdde6ef, 0.9), 0.03); bw.position.set(3.5, -1.5, -0.8); bw.castShadow = false; scene.add(bw);
  const rail = rbox(8.6, 0.06, 0.06, mat(0xff7a59, 0.5), 0.02); rail.position.set(3.2, 0.95 - 0.733 * 3.2 + 0.1, -0.55); rail.rotation.z = -Math.atan(RISE / RUN); scene.add(rail);
  [['28', 1.0, 0.7], ['27', 3.9, -1.9]].forEach(([n, x, y]) => { const s = sign(n, 0.5, 0.3, { bg: '#2f4f9d', fg: '#fff', fs: 110 }); s.position.set(x, y, -0.68); scene.add(s); });
  const stripe = rbox(12, 0.1, 0.05, mat(0xff7a59, 0.7), 0.02); stripe.position.set(3.5, 0, -0.69); stripe.rotation.z = -Math.atan(RISE / RUN); stripe.position.y = -0.733 * 3.5 + 0.9; scene.add(stripe);
  plight(scene, 0xe6f0ff, 9, 12, [2.0, 1.5, 3.0]);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); pip.rotation.y = Math.PI / 2; scene.add(pip);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const x = 0.55 + t * 1.55; const y = -((x - RUN / 2) / RUN) * RISE + 0.0;
      const ys = Math.round(Math.floor(x / RUN) * -RISE * 1000) / 1000;
      pip.position.set(x, lerp(y, ys, 0.35), 0.0);
      const ph = x / RUN * Math.PI;
      pip.pose({ ...walkPose(ph, 0.5, 0.4), torso: [0.0, 0, 0] });
      pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.35, blink: blink(t, 0.2), look: [0.8, 0.0] });
      place(c, [x + 0.2, pip.position.y + 1.1, 5.8], [x + 0.35, pip.position.y + 0.95, 0]);
      return { exposure: 1.1, bloom: 0.25 };
    },
  };
}

// ============ 12. outside: safe, firefighters arrive ============
function shot12({ makeStage }) {
  const scene = makeStage({ shadowSize: 6, sunDir: [-3, 7, 6], sun: 2.2 });
  scene.userData.ground.visible = false;
  scene.add(ground({ color: 0x9bd88f, size: 20 }));
  scene.add(at(rbox(14, 0.04, 3.2, mat(0xb4b8c4, 0.9), 0.02), 0, 0.02, 2.0)); // pavement
  const bm = mat(0xe6d3b8, 0.9); const bld = rbox(5.4, 12, 1.2, bm, 0.08); bld.position.set(-0.6, 6.0, -2.5); scene.add(bld);
  const win = new THREE.MeshStandardMaterial({ color: 0x9fd0f2, roughness: 0.3, emissive: 0x6fb0e0, emissiveIntensity: 0.25 });
  for (let r_ = 0; r_ < 7; r_++) for (let k = 0; k < 4; k++) scene.add(at(rbox(0.6, 0.8, 0.06, win, 0.03), -2.1 + k * 1.2, 1.9 + r_ * 1.45, -1.87));
  const doorF = rbox(1.5, 2.3, 0.08, mat(0xff7a59, 0.6), 0.03); doorF.position.set(-0.6, 1.15, -1.86); scene.add(doorF);
  scene.add(at(rbox(1.2, 2.0, 0.05, win, 0.03), -0.6, 1.1, -1.8));
  const smk = smoke(14, [-0.4, 0.8, 9.2, 11.5, -1.7, -1.4], 41, { op: 0.75, r: [0.3, 0.5] }); scene.add(smk);
  // fire truck
  const truck = new THREE.Group();
  const red = mat(0xd93a2b, 0.5), wh = mat(0xf3f3f3, 0.6);
  truck.add(at(rbox(1.0, 0.8, 2.6, red, 0.1), 0, 0.75, -0.2), at(rbox(1.0, 0.7, 0.9, red, 0.1), 0, 0.7, 1.4), at(rbox(0.9, 0.35, 0.05, win, 0.02), 0, 0.95, 1.86), at(rbox(1.02, 0.08, 2.4, wh, 0.02), 0, 0.85, -0.2));
  truck.add(at(rbox(0.12, 0.12, 2.5, mat(0xb8bcc8, 0.4, { metalness: 0.5 }), 0.03), 0.15, 1.3, -0.2));
  [[-0.5, 1.2], [0.5, 1.2], [-0.5, -0.9], [0.5, -0.9]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 18), mat(0x24262e, 0.8)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.28, z); w.castShadow = true; truck.add(w); });
  const l1 = glowSprite(0xff2a2a, 0.5), l2 = glowSprite(0x2a6aff, 0.5); l1.position.set(-0.3, 1.2, 1.2); l2.position.set(0.3, 1.2, 1.2); truck.add(l1, l2);
  truck.position.set(1.9, 0, -0.4); truck.rotation.y = -0.5; scene.add(truck);
  const pip = makePip({ shirt: 0x4f74d6, pants: 0x3a3f52 }); scene.add(pip);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      smk.update(t, 1.2);
      l1.material.opacity = Math.sin(t * 9) > 0 ? 1 : 0.1; l2.material.opacity = Math.sin(t * 9) > 0 ? 0.1 : 1;
      const z = -1.2 + easeOut(range(t, 0, 1.6)) * 1.9; const walking = t < 1.6;
      pip.position.set(0.0, 0, z);
      const wave = smooth(range(t, 1.7, 2.0));
      pip.pose({ ...(walking ? walkPose(t * 8, 0.5, 0.4) : { drop: 0 }), rSh: [-0.2 * wave, 0, -0.2 - wave * 2.5 + (wave > 0.5 ? Math.sin(t * 9) * 0.25 : 0)], head: [0, Math.sin(t * 1.4) * 0.08, 0] });
      pip.face({ eye: 1.0, mouth: wave > 0.5 ? 0.3 : 0, brow: -0.2, smile: 1, blink: blink(t, 0.2), look: [0, 0] });
      const k = easeInOut(range(t, 0, 3.2));
      place(c, [lerp(0.5, 0.1, k), 1.3, lerp(5.0, 5.9, k)], [lerp(0.5, 0.45, k), lerp(0.55, 0.7, k), 0]);
      return { exposure: 1.12, bloom: 0.25 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.64, build: shot1 },
  { start: 2.64, end: 4.32, build: shot2 },
  { start: 4.32, end: 6.48, build: shot3 },
  { start: 6.48, end: 8.72, build: shot4 },
  { start: 8.72, end: 10.28, build: shot5 },
  { start: 10.28, end: 13.64, build: shot6 },
  { start: 13.64, end: 15.36, build: shot7a },
  { start: 15.36, end: 17.16, build: shot7b },
  { start: 17.16, end: 19.0, build: shot8a },
  { start: 19.0, end: 21.32, build: shot8b },
  { start: 21.32, end: 24.64, build: shot9 },
  { start: 24.64, end: 25.76, build: shot10a },
  { start: 25.76, end: 27.08, build: shot10b },
  { start: 27.08, end: 28.72, build: shot11 },
  { start: 28.72, end: 31.94, build: shot12 },
];
