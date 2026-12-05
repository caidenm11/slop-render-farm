import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { room, walkPose, noSign, sign } from './fire.js';
import { couch, lamp, plant, tv, fixture } from './water.js';
import { blink, idle, plight } from './kit2.js';
import { bed, nightstand } from './props_co.js';
import { doorFrame, adobe, bookcase, table, pillow, book } from './props_eq.js';

export const CAPTIONS = [
  [0.00, 'Earthquake'],
  [0.72, 'right now'],
  [1.84, 'Would standing in a'],
  [2.64, 'doorway save you?'],
  [4.24, 'Most people think'],
  [4.92, 'a doorway is the'],
  [5.84, 'strongest spot'],
  [7.12, 'But that idea'],
  [7.96, 'came from old'],
  [8.68, 'adobe houses'],
  [10.00, 'In modern buildings'],
  [11.16, 'a doorway is no'],
  [12.08, 'safer'],
  [13.04, 'Most injuries come'],
  [14.00, 'from falling and flying'],
  [15.28, 'objects'],
  [16.00, 'like TVs'],
  [17.12, 'lamps and bookcases'],
  [18.96, 'So drop to your'],
  [20.08, 'hands and knees'],
  [21.24, 'cover your head'],
  [21.76, 'and neck'],
  [22.44, 'and get under'],
  [23.04, 'a sturdy table'],
  [24.40, 'Hold on until'],
  [25.24, 'the shaking stops'],
  [26.88, 'In bed'],
  [27.80, 'roll face down'],
  [28.72, 'and cover your'],
  [29.36, 'head with a pillow', 30.62],
];
export const DURATION = 30.82;
export const FADES = [[6.9, 7.05, 7.15, 7.4]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
// quake offset applied to the whole world group
const rumble = (W, t, a) => { W.position.set(Math.sin(t * 43) * 0.03 * a, Math.sin(t * 37 + 1) * 0.025 * a, Math.sin(t * 31 + 2) * 0.02 * a); W.rotation.set(0, 0, Math.sin(t * 29) * 0.006 * a); };
function stage(makeStage, o = {}) {
  const sc = makeStage({ shadowSize: 6, sunDir: [-2, 8, 5], sun: 1.3 });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(o.sky ?? 0x9cb8dd);
  const W = new THREE.Group(); sc.add(W);
  if (o.room !== false) {
    const r = room({ x0: -2.2, x1: 2.2, z0: -3.5, z1: 3.5, floorC: o.floorC ?? 0xc7a47c, wallC: o.wallC ?? 0xe9e1f0, ceilC: 0xfff6e8, trim: 0x6f9bd6, L: true, R: true, B: true, F: false }); W.add(r);
    const rug = rbox(2.4, 0.02, 1.8, mat(0xd9784a, 0.9), 0.01); rug.position.set(-0.2, 0.01, -0.2); rug.castShadow = false; W.add(rug);
    const fx = fixture(); fx.position.set(0, 2.7, -0.5); W.add(fx); W.fx = fx;
  } else { const f = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mat(o.floorC ?? 0xc9a56e, 0.95)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; W.add(f); }
  plight(sc, 0xffe6c4, 8, 14, [0, 2.4, 1.0]);
  return { sc, W };
}
// 1. ECU face, everything shaking
function shot1({ makeStage }) {
  const { sc, W } = stage(makeStage);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.2); W.add(pip);
  const l = lamp(); l.position.set(-1.1, 0, -1.0); W.add(l);
  const c = cam(34);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 3.5); W.fx.rotation.z = Math.sin(t * 18) * 0.1;
    pip.pose({ torso: [0.04, 0, Math.sin(t * 40) * 0.03], head: [-0.1, 0, Math.sin(t * 33) * 0.05], lSh: [-0.5, 0, 0.9], rSh: [-0.5, 0, -0.9], lEl: [-0.8, 0, 0], rEl: [-0.8, 0, 0] });
    pip.face({ eye: 1.5, mouth: 0.6, brow: 1, smile: -0.6, look: [Math.sin(t * 20) * 0.5, 0.3], blink: 0 });
    const k = easeOut(range(t, 0, 1.0));
    place(c, [0, 1.25, lerp(2.8, 2.3, k)], [-0.05, 1.27, 0.2]);
    return { exposure: 1.1, bloom: 0.35 };
  } };
}
// 2. would standing in a doorway save you? pip braced in a doorframe
function doorwayShot({ strong = false, falling = false } = {}) {
  return function ({ makeStage }) {
    const { sc, W } = stage(makeStage, { room: false });
    const wall = at(rbox(10, 6, 0.2, mat(0xe9e1f0, 0.9), 0.03), 0, 3, -2.0); W.add(wall);
    const df = doorFrame(); df.position.set(0, 0, -1.9); W.add(df);
    const pip = makePip(PIP); pip.position.set(0, 0, -1.7); W.add(pip);
    const badge = sign('STRONGEST?', 1.1, 0.3, { bg: '#ffd028', fg: '#1d1a24', fs: 26 }); badge.position.set(0.55, 2.55, -1.6); badge.scale.setScalar(0.001); W.add(badge);
    const sh = bookcase(); sh.position.set(-2.0, 0, -1.7); sh.rotation.y = 0.3; W.add(sh);
    const bk = [0, 1, 2, 3].map(i => { const b = book([0xe8553d, 0x3d8bff, 0xffb02e, 0x4fb25a][i]); W.add(b); return b; });
    const c = cam(38);
    return { scene: sc, camera: c, update(t) {
      rumble(W, t, falling ? 2.2 : 1.2);
      const pr = falling ? 0 : 1;
      pip.pose({ torso: [idle(t), 0, 0], lSh: [-0.1, 0, 2.3], rSh: [-0.1, 0, -2.3], lEl: [0, 0, 0], rEl: [0, 0, 0] });
      pip.face({ eye: falling ? 1.4 : 1.15, mouth: falling ? 0.5 : 0.1, brow: falling ? 1 : 0.4, smile: falling ? -0.6 : strong ? 0.8 : -0.1, look: [0, 0.2], blink: 0 });
      if (!strong && !falling) badge.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)));
      if (strong) { badge.scale.setScalar(0.001 + easeOut(range(t, 0.5, 0.9))); }
      bk.forEach((b, i) => { const f = falling ? range(t, 0.3 + i * 0.15, 1.3 + i * 0.15) : 0; b.visible = falling && f > 0; b.position.set(-1.6 + f * 1.4, 1.9 - f * f * 1.7, -1.5 + i * 0.03); b.rotation.set(f * 6, 0, f * 8); });
      if (falling) { df.door.rotation.y = -1.9 + Math.sin(t * 9) * 0.8 * range(t, 0.2, 0.6); sh.rotation.z = -easeIn(range(t, 0.2, 1.8)) * 0.35; }
      const k = easeInOut(range(t, 0, 3.0));
      place(c, [lerp(0.2, 0.0, k), 1.4, lerp(5.2, 4.3, k)], [0.1, 1.15, -1.7]);
      return { exposure: 1.1, bloom: 0.3 };
    } };
  };
}
// 4. but that came from old adobe houses: the walls crumble, only the door frame stands
function shot4({ makeStage }) {
  const { sc, W } = stage(makeStage, { room: false, sky: 0xf2c58a, floorC: 0xd9b27a });
  const ad = adobe(); ad.position.set(0, 0, -1.0); W.add(ad);
  const sg = sign('OLD ADOBE', 1.3, 0.3, { bg: '#7a4a24', fg: '#fff', fs: 30 }); sg.position.set(0, 2.9, 0.2); W.add(sg);
  const dust = new THREE.Group(); const dm = new THREE.MeshBasicMaterial({ color: 0xd8b98a, transparent: true, opacity: 0.4, depthWrite: false });
  const ds = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), dm); dust.add(s); ds.push(s); } W.add(dust);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    const k = range(t, 0.4, 2.2); ad.setCollapse(k); rumble(W, t, 2.0 * (1 - smooth(range(t, 2.0, 2.8))));
    ds.forEach((s, i) => { const f = k; s.position.set((i - 7) * 0.28, 0.3 + f * (0.4 + (i % 4) * 0.3), 0.3); s.scale.setScalar(0.15 + f * 0.35); });
    dust.visible = k > 0.05; dm.opacity = 0.4 * (1 - smooth(range(t, 2.0, 2.9)));
    place(c, [lerp(0.2, 0.0, easeInOut(range(t, 0, 2.88))), 1.5, lerp(6.4, 5.6, easeInOut(range(t, 0, 2.88)))], [0.0, 1.2, -1.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 6. most injuries: falling and flying objects (slow-motion, red ripple)
function flyingShot(which) {
  return function ({ makeStage }) {
    const { sc, W } = stage(makeStage);
    const items = {};
    const sf = couch(); sf.position.set(-1.0, 0, -2.8); W.add(sf);
    const tvv = tv(); tvv.position.set(1.0, 0, -3.1); W.add(tvv); items.tv = tvv;
    const lp = lamp(); lp.position.set(-1.8, 0, -2.5); W.add(lp);
    const bc = bookcase(); bc.position.set(0.1, 0, -3.3); W.add(bc);
    const pl = plant(); pl.position.set(1.8, 0, -2.0); W.add(pl);
    const pip = makePip(PIP); pip.position.set(0.0, 0, 0.8); W.add(pip);
    const bks = Array.from({ length: 8 }, (_, i) => { const b = book([0xe8553d, 0x3d8bff, 0xffb02e, 0x4fb25a][i % 4]); W.add(b); return b; });
    const rg = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); rg.position.set(0, 1.3, 0.3); W.add(rg);
    const c = cam(40);
    return { scene: sc, camera: c, update(t) {
      rumble(W, t, 1.6);
      pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.2, 0], lSh: [-0.8, 0, 0.9], rSh: [-0.8, 0, -0.9] });
      pip.face({ eye: 1.4, mouth: 0.4, brow: 1, smile: -0.5, look: [0, 0.4], blink: 0 });
      if (which === 'all') {
        bks.forEach((b, i) => { const f = range(t, 0.1 + i * 0.12, 2.4 + i * 0.1); b.position.set(lerp(0.1 + (i - 4) * 0.12, -1.2 + i * 0.35, f), 1.7 - f * 0.5 + Math.sin(f * Math.PI) * 0.9 - f * f * 0.9, lerp(-3.0, 1.0 + (i % 3) * 0.3, f)); b.rotation.set(f * 8, f * 5, f * 6); });
        tvv.position.set(lerp(1.0, 0.5, easeIn(range(t, 0.4, 2.8))), lerp(0, 0.45, Math.sin(range(t, 0.4, 2.0) * Math.PI)), lerp(-3.1, -0.6, easeIn(range(t, 0.4, 2.8)))); tvv.rotation.set(range(t, 0.4, 2.8) * 1.4, range(t, 0.4, 2.8) * 0.6, 0);
        const rp = (t * 0.6) % 1; rg.scale.setScalar(0.3 + rp * 2.2); rg.material.opacity = 0.7 * (1 - rp) * smooth(range(t, 0.2, 0.6));
        place(c, [0.4, 1.35, 4.6], [0.0, 1.0, -0.6]);
      } else if (which === 'tv') {
        const f = range(t, 0.1, 1.0); tvv.position.set(lerp(1.0, 0.2, f), lerp(0, 0.3, Math.sin(f * 3)), lerp(-3.1, 0.3, f * f)); tvv.rotation.set(f * 2.0, 0.2, f * 0.5);
        const rp = (t * 1.2) % 1; rg.scale.setScalar(0.3 + rp * 1.6); rg.material.opacity = 0.7 * (1 - rp);
        place(c, [1.4, 1.1, 3.4], [0.2, 0.7, -1.2]);
      } else {
        const f = range(t, 0.1, 1.5); lp.rotation.z = -f * 1.3; lp.position.set(-1.8 + f * 0.3, 0, -2.5 + f * 1.4);
        const g2 = range(t, 0.2, 1.8); bc.rotation.set(g2 * 0.9, 0, 0); bc.position.set(0.1, 0, -3.3 + g2 * 1.2);
        place(c, [0.0, 1.3, 4.6], [-0.3, 1.0, -1.8]);
      }
      return { exposure: 1.1, bloom: 0.3 };
    } };
  };
}
// 8. drop to hands and knees, cover head and neck (pose via rotated body)
function shot8({ makeStage }) {
  const { sc, W } = stage(makeStage);
  const sf = couch(); sf.position.set(-1.2, 0, -2.9); W.add(sf);
  const tbl = table(); tbl.position.set(0.9, 0, -1.3); W.add(tbl);
  const pip = makePip(PIP); pip.position.set(-0.3, 0, 0.0); pip.rotation.y = 0.5; W.add(pip);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 1.5);
    const d = easeOut(range(t, 0.1, 0.8)), cv = smooth(range(t, 1.9, 2.4));
    pip.pose({ drop: -0.2 * d + 0.0, body: [1.45 * d, 0, 0], torso: [0, 0, 0], head: [-1.2 * d + 0.5 * cv, 0, 0], lHip: [-1.45 * d, 0, 0.06], rHip: [-1.45 * d, 0, -0.06], lKn: [1.5 * d, 0, 0], rKn: [1.5 * d, 0, 0], lSh: [-1.45 * d * (1 - cv) + (-3.0) * cv * 0, 0, 0.1], rSh: [-1.45 * d - cv * 1.2, 0, -0.1 - cv * 0.4], rEl: [-cv * 1.6, 0, 0], lEl: [0, 0, 0] });
    pip.face({ eye: 1.3, mouth: 0.15, brow: 0.9, smile: -0.4, look: [0, 0.3], blink: cv > 0.5 ? 0.5 : 0 });
    place(c, [lerp(1.0, 0.3, easeInOut(range(t, 0, 3.4))), 1.1, 3.6], [0.0, 0.5, 0.0]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9. get under a sturdy table, hold on; the shaking fades while things crash around harmlessly
function shot9({ makeStage }) {
  const { sc, W } = stage(makeStage);
  const sf = couch(); sf.position.set(-1.4, 0, -2.8); W.add(sf);
  const tbl = table(); tbl.position.set(0.1, 0, -0.5); tbl.scale.setScalar(1.25); W.add(tbl);
  const pip = makePip(PIP); W.add(pip);
  const lp = lamp(); lp.position.set(1.8, 0, -1.6); W.add(lp);
  const bks = Array.from({ length: 6 }, (_, i) => { const b = book([0xe8553d, 0x3d8bff, 0xffb02e, 0x4fb25a][i % 4]); W.add(b); return b; });
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 1.8 * (1 - smooth(range(t, 2.0, 3.8))) + 0.05);
    const u = easeInOut(range(t, 0.0, 1.0));
    pip.position.set(lerp(-1.2, 0.1, u), 0, lerp(0.7, -0.5, u)); pip.rotation.y = lerp(0.9, 0.0, u);
    const crouch = smooth(range(t, 0.0, 0.5));
    pip.pose({ drop: -0.2, body: [1.35, 0, 0], head: [-1.15, 0, 0], lHip: [-1.35, 0, 0.06], rHip: [-1.35, 0, -0.06], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lSh: [-1.35, 0, 0.1], rSh: [-1.35, 0, -0.1] });
    const calm = smooth(range(t, 2.4, 3.6));
    pip.face({ eye: lerp(1.3, 1.0, calm), mouth: lerp(0.3, 0, calm), brow: lerp(0.9, -0.2, calm), smile: lerp(-0.5, 0.5, calm), look: [0, 0.2], blink: blink(t) });
    lp.rotation.z = -range(t, 0.5, 1.6) * 1.3; lp.position.x = 1.8 - range(t, 0.5, 1.6) * 0.5;
    bks.forEach((b, i) => { const f = range(t, 0.4 + i * 0.12, 1.6 + i * 0.12); b.visible = f > 0 && f < 1.0 || f >= 1; b.position.set(0.1 + (i - 3) * 0.35, lerp(2.0, 0.08, f * f), lerp(-0.2, 0.8, f)); b.rotation.set(f * 3, f, 0); });
    place(c, [0.2, 1.2, 4.2], [0.1, 0.5, -0.5]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 10. in bed: roll face down, cover head and neck with a pillow
function shot10({ makeStage }) {
  const { sc, W } = stage(makeStage, { sky: 0x28305c, wallC: 0x8a93c4, floorC: 0x8d7458 });
  const bd = bed(); bd.position.set(0, 0, -1.4); W.add(bd);
  const ns = nightstand(); ns.position.set(1.2, 0, -2.2); W.add(ns);
  const lp = lamp(); lp.position.set(1.2, 0.5, -2.2); lp.scale.setScalar(0.4); W.add(lp);
  const pip = makePip(PIP); pip.position.set(0, 0.52, -1.3); pip.rotation.y = 0; W.add(pip);
  const pl = pillow(0xf2f2ff); W.add(pl);
  const c = cam(38);
  return { scene: sc, camera: c, update(t) {
    rumble(W, t, 1.6 * (1 - smooth(range(t, 1.9, 3.0))) + 0.05);
    const roll = smooth(range(t, 0.1, 0.9));
    pip.pose({ lie: 1, bodyY: 0.16, lSh: [0, 0, 0.3], rSh: [0, 0, -0.3] });
    pip.rotation.x = 0; pip.rotation.z = 0;
    pip.children[0].rotation.x = 0;
    pl.position.set(lerp(-1.1, -0.62, easeOut(range(t, 1.0, 1.6))), lerp(1.1, 0.78, easeOut(range(t, 1.0, 1.6))), -1.3); pl.rotation.z = lerp(0.3, 0, easeOut(range(t, 1.0, 1.6)));
    pip.face({ eye: 1.2, mouth: 0.1, brow: 0.8, smile: -0.3, blink: 0 });
    place(c, [lerp(0.4, -0.3, easeInOut(range(t, 0, 3.9))), 1.7, lerp(3.4, 3.0, easeInOut(range(t, 0, 3.9)))], [-0.4, 0.7, -1.4]);
    return { exposure: 1.05, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 1.84, build: shot1 },
  { start: 1.84, end: 4.24, build: doorwayShot() },
  { start: 4.24, end: 7.12, build: doorwayShot({ strong: true }) },
  { start: 7.12, end: 10.0, build: shot4 },
  { start: 10.0, end: 13.04, build: doorwayShot({ falling: true }) },
  { start: 13.04, end: 16.0, build: flyingShot('all') },
  { start: 16.0, end: 17.04, build: flyingShot('tv') },
  { start: 17.04, end: 18.96, build: flyingShot('lb') },
  { start: 18.96, end: 22.44, build: shot8 },
  { start: 22.44, end: 26.88, build: shot9 },
  { start: 26.88, end: 30.82, build: shot10 },
];
