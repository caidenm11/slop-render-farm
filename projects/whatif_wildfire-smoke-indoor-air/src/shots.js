import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { smoke, walkPose, noSign, sign } from './fire.js';
import { phone, shield } from './water.js';
import { blink, idle, plight, living, windowFrame, motes, boxFan, filterPad, tapeStrip, wearMask, aqiDial } from './kit2.js';

export const CAPTIONS = [
  [0.00, 'Wildfire smoke'],
  [0.95, 'is outside'],
  [1.64, 'right now'],
  [2.48, 'Is your apartment'],
  [3.28, 'keeping it out?'],
  [4.48, 'Most people just'],
  [5.28, 'close the windows'],
  [6.56, 'But smoke still'],
  [7.60, 'leaks in through'],
  [8.48, 'tiny gaps'],
  [9.68, 'So build a cleaner'],
  [11.12, 'a box fan'],
  [11.88, 'with a MERV 13'],
  [12.72, 'filter taped'],
  [13.72, 'to the back'],
  [14.80, 'EPA tests show'],
  [15.96, 'it can clear'],
  [16.60, 'a room\'s smoke'],
  [18.00, 'Use a newer fan'],
  [19.23, 'and swap the filter'],
  [20.04, 'when it\'s dirty'],
  [21.32, 'Check your air'],
  [21.84, 'quality index'],
    [23.28, 'Outside, a cloth mask'],
  [24.96, 'won\'t stop smoke'],
  [26.24, 'but a fitted'],
  [26.88, 'N95 can'],
  [28.64, 'Seal one room'],
  [29.84, 'run the box'],
  [30.80, 'and breathe easier', 32.30],
];
export const DURATION = 32.50;
export const FADES = [[6.2, 6.4, 6.5, 6.75]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
const SKY = 0xc9803f;
const SMK = { cols: [0xb8672a, 0x8a5a3a], op: 0.5, r: [0.3, 0.6] };
function room_(makeStage, o = {}) {
  const A = living(makeStage, { sky: SKY, ...o });
  const w = windowFrame(); A.scene.add(w); A.win = w;
  return A;
}
function outsideSmoke(A, seed = 3, n = 14) { const s = smoke(n, [-1.5, 0.8, 0.6, 2.6, -5.0, -3.9], seed, SMK); A.scene.add(s); return s; }

// 1. face ECU, coughing, smoky glow
function shot1({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(0.0);
  const sm = smoke(10, [-0.9, 0.9, 0.5, 2.0, -1.0, 1.3], 5, { cols: [0xb8672a, 0x8a5a3a], op: 0.32, r: [0.25, 0.5] }); A.scene.add(sm);
  plight(A.scene, 0xff8a3a, 6, 8, [-0.4, 1.7, -1.5]);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.2); A.scene.add(pip);
  const c = cam(34);
  return {
    scene: A.scene, camera: c,
    update(t) {
      sm.update(t, 1.5);
      const cough = Math.max(0, Math.sin(t * 9)) * smooth(range(t, 0.2, 0.5));
      pip.pose({ torso: [0.04, 0, Math.sin(t * 18) * 0.02 * cough], head: [-0.12 + cough * 0.12, 0.08, 0.03], lSh: [-0.3, 0, 0.6], rSh: [-1.2, 0, -0.25], rEl: [-1.6, 0, 0] });
      pip.face({ eye: 1.45, mouth: 0.25 + cough * 0.5, brow: 1, smile: -0.5, look: [0.5, 0.5], blink: cough * 0.4 });
      const k = easeOut(range(t, 0, 1.0));
      place(c, [-0.05 + shake(t, 2, 1)[0], 1.25 + shake(t, 2, 1)[1], lerp(2.75, 2.25, k)], [-0.06, 1.27, 0.2]);
      return { exposure: 1.05, bloom: 0.35 };
    },
  };
}

// 2. is your apartment keeping it out? smoke piles up outside the window
function shot2({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(0.0);
  const o = outsideSmoke(A, 3, 16);
  const pip = makePip(PIP); pip.position.set(0.5, 0, 0.5); pip.rotation.y = -0.5; A.scene.add(pip);
  const c = cam(38);
  return {
    scene: A.scene, camera: c,
    update(t) {
      o.update(t * 1.4, 1.6);
      pip.pose({ torso: [idle(t), 0, 0], head: [0, -0.3 + Math.sin(t * 2) * 0.05, 0.1], lSh: [-0.3, 0, 0.3], rSh: [-0.9, 0, -0.5], rEl: [-0.7, 0, 0] });
      pip.face({ eye: 1.2, mouth: 0, brow: 0.9, smile: -0.4, blink: blink(t), look: [-0.9, 0.3] });
      const k = easeInOut(range(t, 0, 2.08));
      place(c, [lerp(0.8, 0.4, k), 1.45, lerp(4.2, 3.4, k)], [-0.2, 1.4, -1.6]);
      return { exposure: 1.0, bloom: 0.3 };
    },
  };
}

// 3. close the windows: sash slides down, smug thumbs up
function shot3({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(0.0);
  const o = outsideSmoke(A, 4, 14);
  const pip = makePip(PIP); pip.position.set(0.15, 0, -2.2); pip.rotation.y = 0.2; A.scene.add(pip);
  const c = cam(36);
  return {
    scene: A.scene, camera: c,
    update(t) {
      o.update(t, 1.2);
      const close = easeInOut(range(t, 0.2, 0.9)); A.win.setClosed(close);
      const th = smooth(range(t, 1.0, 1.4));
      pip.pose({ torso: [idle(t), 0, 0], head: [-0.05, -0.2 * (1 - th), 0], lSh: [-1.7 + close * 0.2, 0, 0.5 - th * 0.3], lEl: [-0.2 - th * 1.0, 0, 0], rSh: [-0.2, 0, -0.2] });
      pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.5 + th * 0.5, blink: blink(t, 0.3), look: [0.3, 0.2] });
      const k = easeInOut(range(t, 0, 2.0));
      place(c, [lerp(0.5, 0.2, k), 1.35, lerp(3.2, 2.6, k)], [-0.25, 1.4, -2.6]);
      return { exposure: 1.0, bloom: 0.3 };
    },
  };
}

// 4. but smoke leaks in through tiny gaps: wisps squeeze through the frame
function shot4({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(1.0);
  const o = outsideSmoke(A, 6, 12);
  const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.035), new THREE.MeshBasicMaterial({ color: 0xff9b3a, toneMapped: false })); gap.position.set(-0.4, 1.1, -3.38); A.scene.add(gap);
  const gapV = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 1.15), new THREE.MeshBasicMaterial({ color: 0xff9b3a, toneMapped: false })); gapV.position.set(0.27, 1.7, -3.38); A.scene.add(gapV);
  const w = motes(46, { color: 0xe9a15a, size: 0.035 }); A.scene.add(w);
  const sp = [];
  for (let i = 0; i < 46; i++) sp.push({ x: -1.0 + (i % 23) / 23 * 1.3, ph: (i * 0.137) % 1, gx: i < 23 ? 0 : 1, sp: 0.6 + (i * 0.173) % 0.5 });
  const pip = makePip(PIP); pip.position.set(-1.35, 0, -1.6); pip.rotation.y = 0.5; A.scene.add(pip);
  const c = cam(36);
  return {
    scene: A.scene, camera: c,
    update(t) {
      o.update(t, 1.0);
      w.update(t, (i, t, out) => {
        const s = sp[i]; const f = ((t * s.sp * 0.5 + s.ph) % 1);
        const x = s.gx ? 0.27 : s.x, y0 = s.gx ? 1.2 + (i % 23) / 23 * 1.0 : 1.1;
        const z = lerp(-3.9, -2.4, f);
        out.set(x + (s.gx ? -f * 0.5 : 0) + Math.sin(f * 7 + i) * 0.06 * f, y0 + f * 0.25 + Math.sin(f * 5 + i * 2) * 0.05 * f, z);
      });
      pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.3, 0, 0.25], rSh: [-0.3, 0, -0.25] });
      pip.face({ eye: 1.25, mouth: 0.1, brow: 1, smile: -0.5, blink: blink(t), look: [0.7, 0.3] });
      const k = easeInOut(range(t, 0, 3.1));
      place(c, [lerp(-0.1, -0.6, k), lerp(1.4, 1.25, k), lerp(0.2, -0.5, k)], [-0.3, 1.35, -3.4]);
      return { exposure: 1.0, bloom: 0.4 };
    },
  };
}

// 5. build the cleaner: filter slides onto the back of the box fan, tape
function shot5({ makeStage }) {
  const A = living(makeStage, { sky: 0x9cb8dd, furniture: false, win: false });
  const fan = boxFan(); fan.position.set(0, 0, 0.6); fan.rotation.y = Math.PI; A.scene.add(fan);
  const filt = filterPad(); fan.add(filt); filt.rotation.y = Math.PI;
  const tapes = [[-0.3, 0.28, Math.PI / 2], [0.3, 0.28, Math.PI / 2], [0, 0.58, 0], [0, -0.02, 0]].map(([x, y, r]) => { const s = tapeStrip(0.34); s.position.set(x, y, -0.16); s.rotation.z = r; s.scale.x = 0.001; fan.add(s); return s; });
  const pip = makePip(PIP); pip.position.set(-0.85, 0, 0.9); pip.rotation.y = 0.9; A.scene.add(pip);
  const c = cam(36);
  return {
    scene: A.scene, camera: c,
    update(t) {
      const slide = easeOut(range(t, 0.4, 1.3));
      filt.position.set(lerp(1.4, 0, slide), 0.28, -0.12);
      tapes.forEach((s, i) => { s.scale.x = 0.001 + easeOut(range(t, 1.6 + i * 0.35, 1.9 + i * 0.35)); });
      const pt = smooth(range(t, 0.3, 0.8));
      pip.pose({ torso: [idle(t), 0, 0], rSh: [-1.2 * pt, 0.2, -0.3], rEl: [-0.5, 0, 0], lSh: [-0.3, 0, 0.3] });
      pip.face({ eye: 1.05, mouth: 0.05, brow: -0.2, smile: 0.5, blink: blink(t), look: [0.9, 0] });
      const k = easeInOut(range(t, 0, 5.1));
      place(c, [lerp(2.2, 1.3, k), lerp(0.9, 0.75, k), lerp(3.4, 2.7, k)], [0, 0.36, 0.6]);
      return { exposure: 1.1, bloom: 0.25 };
    },
  };
}

// 6. the fan clears the room: haze fades, specks stream into the filter
function shot6({ makeStage }) {
  const A = living(makeStage, { sky: 0x9cb8dd, furniture: true, win: false });
  const haze = smoke(18, [-1.8, 1.8, 0.2, 2.4, -2.5, 1.5], 8, { cols: [0xb8672a, 0x8a5a3a], op: 0.4, r: [0.35, 0.65] }); A.scene.add(haze);
  const fan = boxFan(); fan.position.set(0.7, 0, 0.3); fan.rotation.y = -Math.PI / 2; A.scene.add(fan);
  const filt = filterPad(); fan.add(filt); filt.rotation.y = Math.PI; filt.position.set(0, 0.28, -0.12);
  const spk = motes(40, { color: 0xe9a15a, size: 0.03 }); A.scene.add(spk);
  const clean = motes(24, { color: 0xdff3ff, size: 0.03 }); A.scene.add(clean);
  const c = cam(38);
  const mats = new Set(); haze.children.forEach(m => mats.add(m.material));
  return {
    scene: A.scene, camera: c,
    update(t) {
      haze.update(t, 1.0); const hz = 1 - smooth(range(t, 0.4, 2.8)); mats.forEach(m => { m.opacity = 0.42 * hz; });
      fan.blades.rotation.z = t * 22;
      spk.update(t, (i, t, o) => { const f = ((t * 0.5 + i * 0.173) % 1); const yy = 0.55 + ((i * 0.37) % 1) * 0.8; o.set(lerp(-1.6 + (i % 5) * 0.15, 0.5, f), yy, 0.3 + Math.sin(i + f * 4) * 0.35 * (1 - f)); if (hz < 0.15 && i % 3) return false; });
      clean.update(t, (i, t, o) => { const f = ((t * 0.7 + i * 0.211) % 1); o.set(lerp(0.9, 2.0, f), 0.5 + ((i * 0.37) % 1) * 0.6, 0.3 + Math.sin(i + f * 6) * 0.3); });
      const k = easeInOut(range(t, 0, 3.2));
      place(c, [lerp(-0.2, 0.2, k), 1.2, lerp(4.8, 4.0, k)], [0.2, 0.8, 0.2]);
      return { exposure: 1.0 + (1 - hz) * 0.1, bloom: 0.3 };
    },
  };
}

// 7. newer fan with a safety mark; dirty filter swapped for a fresh one
function shot7({ makeStage }) {
  const A = living(makeStage, { sky: 0x9cb8dd, furniture: false, win: false });
  const fan = boxFan(); fan.position.set(0, 0, 0.6); fan.rotation.y = Math.PI; A.scene.add(fan);
  const old = filterPad(); fan.add(old); old.rotation.y = Math.PI; old.setDirty(1);
  const fresh = filterPad(); fan.add(fresh); fresh.rotation.y = Math.PI;
  const ul = sign('UL', 0.34, 0.2, { bg: '#1c2230', fg: '#ffffff', fs: 70 }); ul.position.set(0.15, 1.15, 0.3); A.scene.add(ul); ul.scale.setScalar(0.001);
  const c = cam(36);
  return {
    scene: A.scene, camera: c,
    update(t) {
      const out = easeInOut(range(t, 0.9, 1.7)), inn = easeOut(range(t, 1.7, 2.5));
      old.position.set(lerp(0, -1.5, out), 0.28, -0.12);
      fresh.position.set(lerp(1.5, 0, inn), 0.28, -0.12); fresh.visible = t > 1.6;
      const pop = easeOut(range(t, 0.1, 0.5)); ul.scale.setScalar(0.001 + pop * 0.8); ul.position.y = 1.15 + Math.sin(t * 3) * 0.02;
      const k = easeInOut(range(t, 0, 3.3));
      place(c, [lerp(0.5, 0.0, k), lerp(0.9, 0.7, k), lerp(3.4, 2.7, k)], [0.1, 0.5, 0.6]);
      return { exposure: 1.1, bloom: 0.25 };
    },
  };
}

// 8. check the air quality index
function shot8({ makeStage }) {
  const A = living(makeStage, { sky: 0x9cb8dd, furniture: false, win: false });
  const d = aqiDial(); d.position.set(0.0, 1.7, -3.35); d.scale.setScalar(1.55); A.scene.add(d);
  const pip = makePip(PIP); pip.position.set(-0.9, 0, -1.4); pip.rotation.y = 0.5; A.scene.add(pip);
  const c = cam(36);
  return {
    scene: A.scene, camera: c,
    update(t) {
      d.set(0.62 + 0.26 * Math.sin(t * 2.0) * (1 - smooth(range(t, 0.8, 2.4))));
      const pt = smooth(range(t, 0.2, 0.7));
      pip.pose({ torso: [idle(t), 0, 0], head: [-0.12, 0.2, 0], lSh: [-1.6 * pt, 0, 0.5], lEl: [-0.2, 0, 0], rSh: [-0.2, 0, -0.2] });
      pip.face({ eye: 1.15, mouth: 0, brow: 0.5, smile: -0.2, blink: blink(t), look: [0.4, 0.5] });
      const k = easeInOut(range(t, 0, 2.8));
      place(c, [lerp(-0.6, -0.1, k), 1.55, lerp(3.4, 2.4, k)], [lerp(-0.4, 0, k), 1.6, -2.6]);
      return { exposure: 1.1, bloom: 0.3 };
    },
  };
}

// 9/10. masks. specks fly at the face: through a cloth mask, bouncing off an N95
function maskShot(kind) {
  return function ({ makeStage }) {
    const sc = makeStage({ shadowSize: 3 });
    const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(SKY);
    sc.userData.ground.material.color.set(0x5a3a1a);
    const sm = smoke(16, [-3, 1.5, 0.3, 2.2, -2.5, 0.5], 9, { cols: [0xb8672a, 0x8a5a3a], op: 0.38, r: [0.5, 0.9] }); sc.add(sm);
    const pip = makePip(PIP); pip.position.set(0, 0, 0); pip.rotation.y = Math.PI / 2; sc.add(pip);
    wearMask(pip, kind);
    const spk = motes(34, { color: 0xffb35a, size: 0.045 }); sc.add(spk);
    const mark = kind === 'n95' ? shield() : noSign(); sc.add(mark); mark.scale.setScalar(0.001);
    const c = cam(34);
    return {
      scene: sc, camera: c,
      update(t) {
        sm.update(t, 1.0);
        pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.2, 0, 0.2], rSh: [-0.2, 0, -0.2] });
        pip.face({ eye: 1.05, mouth: 0, brow: kind === 'n95' ? -0.3 : 0.9, smile: kind === 'n95' ? 0.2 : -0.5, blink: blink(t, 0.4), look: [0.3, 0] });
        spk.update(t, (i, t, o) => {
          const f = ((t * 0.9 + i * 0.147) % 1), yy = 0.95 + ((i * 0.37) % 1) * 0.4, zz = ((i * 0.53) % 1) * 0.3 - 0.15;
          const xs = -1.6 + (i % 4) * -0.2, mx = 0.28;
          if (kind === 'cloth') o.set(lerp(xs, 2.4, f), yy, zz);
          else if (f < 0.66) o.set(lerp(xs, mx, f / 0.66), yy, zz * (0.5 + (1 - f / 0.66) * 0.5));
          else { const b = (f - 0.66) / 0.34; o.set(mx - b * 0.9, yy + b * 0.5 * (i % 2 ? 1 : -0.5), zz + b * (zz > 0 ? 0.5 : -0.5)); if (b > 0.8) return false; }
        });
        const pop = easeOut(range(t, 0.7, 1.1)); mark.scale.setScalar(0.001 + pop * (kind === 'n95' ? 0.55 : 0.4)); mark.position.set(0.1, 1.55, -0.38); mark.rotation.y = Math.PI / 2;
        const k = easeInOut(range(t, 0, 2.5));
        place(c, [lerp(2.4, 2.0, k), 1.15, lerp(1.9, 1.5, k)], [0.1, 1.05, 0]);
        return { exposure: 1.0, bloom: 0.3 };
      },
    };
  };
}

// 11. payoff: sealed room, taped window, fan running, pip relaxed
function shot11({ makeStage }) {
  const A = room_(makeStage); A.win.setClosed(1.0);
  const o = outsideSmoke(A, 3, 12);
  [[-0.4, 1.1, 1.38, 0], [-0.4, 2.3, 1.38, 0], [-1.05, 1.7, 1.2, Math.PI / 2], [0.25, 1.7, 1.2, Math.PI / 2]].forEach(([x, y, l, r]) => { const s = tapeStrip(l); s.position.set(x, y, -3.38); s.rotation.z = r; A.scene.add(s); });
  const fan = boxFan(); fan.position.set(0.7, 0, -1.0); fan.rotation.y = -0.6; A.scene.add(fan);
  const filt = filterPad(); fan.add(filt); filt.rotation.y = Math.PI; filt.position.set(0, 0.28, -0.12);
  const clean = motes(30, { color: 0xdff3ff, size: 0.03 }); A.scene.add(clean);
  const pip = makePip(PIP); pip.position.set(-0.35, 0, -0.2); pip.rotation.y = 0.45; A.scene.add(pip);
  const c = cam(36);
  return {
    scene: A.scene, camera: c,
    update(t) {
      o.update(t, 1.0); fan.blades.rotation.z = t * 22;
      clean.update(t, (i, t, o2) => { const f = ((t * 0.5 + i * 0.173) % 1); o2.set(lerp(0.7, -1.0, f) + Math.sin(i * 3 + f * 5) * 0.15, 0.5 + ((i * 0.37) % 1) * 0.9 + f * 0.2, lerp(-0.8, 0.0, f) + Math.sin(i + f * 4) * 0.2); });
      const th = smooth(range(t, 0.8, 1.2));
      pip.pose({ torso: [idle(t), 0, 0], head: [0.02, 0.2 + Math.sin(t * 1.2) * 0.05, 0], rSh: [-0.5 * th, 0, -0.15 - th * 0.2], rEl: [-1.3 * th, 0, 0], lSh: [0, 0, 0.14] });
      pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 1, blink: blink(t, 0.5), look: [0.4, 0] });
      const k = easeInOut(range(t, 0, 3.9));
      place(c, [lerp(0.3, 0.0, k), 1.3, lerp(5.0, 4.2, k)], [-0.1, 1.1, -1.2]);
      return { exposure: 1.15, bloom: 0.3 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.40, build: shot1 },
  { start: 2.40, end: 4.48, build: shot2 },
  { start: 4.48, end: 6.50, build: shot3 },
  { start: 6.50, end: 9.60, build: shot4 },
  { start: 9.60, end: 14.76, build: shot5 },
  { start: 14.76, end: 17.96, build: shot6 },
  { start: 17.96, end: 21.28, build: shot7 },
  { start: 21.28, end: 24.12, build: shot8 },
  { start: 24.12, end: 26.20, build: maskShot('cloth') },
  { start: 26.20, end: 28.60, build: maskShot('n95') },
  { start: 28.60, end: 32.50, build: shot11 },
];
