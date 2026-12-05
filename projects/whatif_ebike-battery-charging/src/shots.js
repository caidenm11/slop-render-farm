import * as THREE from 'three';
import { mat, rbox, at, makePip } from './blocky.js';
import { glowSprite, sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, V, cam, place, shake } from './anim.js';
import { room, walkPose, noSign, sign, flame, smoke, firefighter } from './fire.js';
import { phone, shield, fixture } from './water.js';
import { blink, idle, plight } from './kit2.js';
import { doorFrame, pillow } from './props_eq.js';
import { bed, coAlarm } from './props_co.js';
import { ebike, battery, charger, outletPlate, cord, thermo, flameGrid, counterSign } from './props_ebike.js';

export const CAPTIONS = [
  [0.00, 'Is it safe'],
  [0.64, 'to charge your'],
  [1.28, 'e-bike next to your'],
  [2.16, 'apartment door'],
  [2.96, 'overnight?'],
  [4.08, 'Most people think'],
  [4.88, 'battery fires are'],
  [5.88, 'rare'],
  [6.52, 'and only happen'],
  [7.40, 'with cheap knockoffs'],
  [9.04, 'But lithium-ion batteries'],
  [10.40, 'can overheat'],
  [11.56, 'catch fire'],
  [12.48, 'or explode'],
  [13.84, 'New York\'s fire'],
  [14.72, 'department counted'],
  [15.52, '268'],
  [16.88, 'of these fires'],
  [17.68, 'in 2023 alone'],
  [20.00, 'Buy only UL-certified'],
  [21.72, 'batteries'],
  [22.51, 'and use the maker\'s'],
  [23.48, 'own charger'],
  [24.80, 'Never charge near'],
  [25.76, 'your door'],
  [26.56, 'or in your'],
  [27.04, 'bedroom'],
  [27.88, 'If it smells'],
  [28.56, 'odd'],
  [29.32, 'swells'],
  [30.00, 'or makes noises'],
  [31.28, 'stop using it and'],
  [32.44, 'call 911', 33.74],
];
export const DURATION = 33.94;
export const FADES = [[8.85, 9.0, 9.1, 9.35]];

const PIP = { shirt: 0x4f74d6, pants: 0x3a3f52 };
function hall(makeStage, o = {}) {
  const sc = makeStage({ shadowSize: 6, sunDir: [-2, 8, 5], sun: 1.2 });
  sc.userData.ground.visible = false;
  const u = sc.userData.sky.material.uniforms; for (const k of ['top', 'mid', 'horizon', 'floorC']) u[k].value.set(o.sky ?? 0xa9b6d6);
  const r = room({ x0: -2.4, x1: 2.4, z0: -3.2, z1: 3.5, floorC: 0xb59673, wallC: o.wallC ?? 0xe4dcc6, ceilC: 0xfff6e8, trim: 0x6f9bd6, L: true, R: true, B: true, F: false }); sc.add(r);
  const df = doorFrame({ wall: o.wallC ?? 0xe4dcc6, withWall: false }); df.position.set(-0.2, 0, -3.05); df.door.rotation.y = 0; sc.add(df);
  const nb = sign('4B', 0.3, 0.2, { bg: '#e9c46a', fg: '#1d1a24', fs: 60 }); nb.position.set(-0.2, 1.7, -2.97); sc.add(nb);
  const ol = outletPlate(); ol.position.set(1.0, 0.35, -3.07); sc.add(ol);
  const fx = fixture(); fx.position.set(0, 2.7, -0.5); sc.add(fx);
  plight(sc, 0xffe6c4, 8, 14, [0, 2.4, 1.0]);
  const eb = ebike(); eb.position.set(1.7, 0, -2.0); eb.rotation.y = -0.2 + (o.ebRot ?? 0); sc.add(eb);
  const ch = charger(); ch.position.set(1.4, 0, -2.85); sc.add(ch);
  const cd = cord(new THREE.Vector3(1.4, 0.06, -2.85), new THREE.Vector3(1.0, 0.3, -3.05), 0.0); sc.add(cd);
  return { sc, eb, ch, df };
}
// 1. ECU face; bike charging by the apartment door behind him
function shot1({ makeStage }) {
  const H = hall(makeStage);
  const pip = makePip(PIP); pip.position.set(0.0, 0, 0.6); H.sc.add(pip);
  const c = cam(34);
  return { scene: H.sc, camera: c, update(t) {
    pip.pose({ torso: [0.03, 0, 0], head: [-0.05, -0.12, 0.04], lSh: [-0.3, 0, 0.5], rSh: [-0.3, 0, -0.5] });
    pip.face({ eye: 1.3, mouth: 0.1 + Math.max(0, Math.sin(t * 5)) * 0.08, brow: 0.5, smile: 0.2, look: [0.9, 0.2], blink: blink(t, 0.5) });
    const k = easeOut(range(t, 0, 1.2));
    place(c, [-0.05 + shake(t, 1.5, 3)[0], 1.25, lerp(3.3, 2.6, k)], [-0.05, 1.25, 0.6]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 2. most people think battery fires are rare: the battery sleeps, pip shrugs
function shot2({ makeStage }) {
  const H = hall(makeStage);
  const bt = battery(); bt.position.set(1.7, 0.62, -2.05); bt.scale.setScalar(0.8); H.sc.add(bt);
  const pip = makePip(PIP); pip.position.set(-0.4, 0, 0.5); pip.rotation.y = 0.4; H.sc.add(pip);
  const rare = sign('RARE', 0.8, 0.28, { bg: '#2b9a4a', fg: '#fff', fs: 64 }); rare.position.set(0.5, 2.0, -0.4); rare.scale.setScalar(0.001); H.sc.add(rare);
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    bt.set(0, 0, 0); bt.eyes.forEach(e => e.scale.y = 0.15);
    const sg = smooth(range(t, 0.3, 0.7));
    pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.2, 0.15 * sg], lSh: [-0.3, 0, 0.35 + sg * 0.8], rSh: [-0.3, 0, -0.35 - sg * 0.8], lEl: [-0.4 - sg * 0.7, 0, 0], rEl: [-0.4 - sg * 0.7, 0, 0] });
    pip.face({ eye: 1.0, mouth: 0, brow: -0.3, smile: 0.6, blink: blink(t), look: [0.2, 0.2] });
    rare.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.1)));
    place(c, [lerp(0.3, 0.6, easeInOut(range(t, 0, 2.44))), 1.4, lerp(5.4, 4.6, easeInOut(range(t, 0, 2.44)))], [0.7, 1.0, -1.0]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 3. only cheap knockoffs: two batteries, pip points at the cheap one
function shot3({ makeStage }) {
  const H = hall(makeStage); H.eb.visible = false; H.ch.visible = false;
  const a = battery({ col: 0x9aa3b3, label: 'NO-NAME' }); a.position.set(-0.7, 0.9, -0.3); a.scale.setScalar(1.8); H.sc.add(a);
  const b = battery({ col: 0xffb02e, label: 'BRAND' }); b.position.set(0.8, 0.9, -0.3); b.scale.setScalar(1.8); H.sc.add(b);
  const k1 = sign('$9 KNOCKOFF', 1.3, 0.3, { bg: '#e8553d', fg: '#fff', fs: 26 }); k1.position.set(-0.7, 1.9, -0.1); k1.scale.setScalar(0.001); H.sc.add(k1);
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    a.set(0, 0, 0.5); b.set(0, 0, 0);
    k1.scale.setScalar(0.001 + easeOut(range(t, 0.6, 1.0)));
    a.rotation.y = Math.sin(t * 1.5) * 0.2; b.rotation.y = Math.sin(t * 1.5 + 1) * 0.2;
    place(c, [0.0, 1.5, lerp(5.2, 4.4, easeInOut(range(t, 0, 2.52)))], [0.0, 1.0, -0.3]);
    return { exposure: 1.1, bloom: 0.25 };
  } };
}
// 4. but lithium-ion batteries can overheat... catch fire
function shot4({ makeStage }) {
  const H = hall(makeStage); H.eb.visible = false; H.ch.visible = false;
  const bt = battery({ col: 0xffb02e }); bt.position.set(0, 0.7, -0.2); bt.scale.setScalar(2.2); H.sc.add(bt);
  const th = thermo(); th.position.set(1.0, 1.4, -0.1); th.scale.setScalar(1.2); H.sc.add(th);
  const fl = flame(0.9); fl.position.set(0, 1.15, -0.1); fl.visible = false; H.sc.add(fl);
  const sm = smoke(8, [-0.5, 0.5, 1.3, 2.4, -0.6, 0.2], 3, { op: 0.3 }); H.sc.add(sm); sm.visible = false;
  const lt = plight(H.sc, 0xff6a2a, 0, 6, [0, 1.3, 0.8]);
  const c = cam(36);
  return { scene: H.sc, camera: c, update(t) {
    const heat = smooth(range(t, 0.1, 1.9)); const f = t > 2.4;
    bt.set(heat, heat * 0.3, heat);
    bt.position.x = Math.sin(t * 40) * 0.01 * heat;
    th.set(heat); fl.visible = f; fl.update(t); sm.visible = f; sm.update(t, 1.0); lt.intensity = f ? 6 : heat * 2;
    place(c, [0.3, 1.2, lerp(4.8, 3.9, easeInOut(range(t, 0, 3.3)))], [0.2, 1.0, -0.2]);
    return { exposure: 1.0, bloom: 0.45 };
  } };
}
// 5. or explode (cartoon pop, red force ripple)
function shot5({ makeStage }) {
  const H = hall(makeStage); H.eb.visible = false; H.ch.visible = false;
  const bt = battery(); bt.position.set(0, 0.7, -0.2); bt.scale.setScalar(2.2); H.sc.add(bt);
  const pf = glowSprite(0xffd028, 4); pf.position.set(0, 1.0, 0.2); H.sc.add(pf);
  const sp = sparks(90, { speed: 3.0, spread: 2.5, gravity: -3, life: 0.9, size: 0.06, seed: 4, color: [1, 0.7, 0.2], dir: V(0, 0.2, 1) }); sp.position.set(0, 1.0, 0.1); H.sc.add(sp);
  const rg = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); rg.position.set(0, 1.0, 0.3); H.sc.add(rg);
  const c = cam(36);
  return { scene: H.sc, camera: c, update(t) {
    const pre = t < 0.35; bt.set(1, 0.6, 1); bt.visible = pre; bt.scale.setScalar(2.2 * (1 + (pre ? t * 0.8 : 0)));
    const e = range(t, 0.35, 1.3); pf.material.opacity = pre ? 0 : (1 - e) * 0.9; pf.scale.setScalar(1 + e * 5);
    sp.visible = !pre; sp.update(Math.max(0, t - 0.35));
    rg.material.opacity = pre ? 0 : 0.8 * (1 - e); rg.scale.setScalar(0.3 + e * 4);
    place(c, [0.0 + (pre ? 0 : shake(t, 6, 3)[0] * 3), 1.2, 4.2], [0.0, 1.0, -0.2]);
    return { exposure: 1.1, bloom: 0.6 };
  } };
}
// 6. 268 fires in 2023: counter + flame grid
function shot6({ makeStage }) {
  const H = hall(makeStage, { sky: 0x2a3050, wallC: 0x4c5278 }); H.eb.visible = false; H.ch.visible = false;
  const gr = flameGrid(268, 22); gr.position.set(0, 2.3, -2.6); gr.scale.setScalar(0.62); H.sc.add(gr);
  const cs = counterSign(); cs.position.set(0, 1.4, 0.4); cs.scale.setScalar(1.15); H.sc.add(cs);
  const fire = firefighter(); fire.position.set(1.2, 0, 0.8); fire.rotation.y = -0.4; H.sc.add(fire);
  const c = cam(40); let last = -1;
  return { scene: H.sc, camera: c, update(t) {
    const n = Math.round(268 * smooth(range(t, 0.3, 2.0))); if (n !== last) { cs.draw(n); last = n; }
    gr.show(n, t);
    fire.pose({ torso: [idle(t), 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.2, 0, -0.3] });
    fire.face({ eye: 1.0, mouth: 0, brow: 0.3, smile: -0.1, blink: blink(t), look: [-0.5, 0.2] });
    place(c, [0.0, 1.55, lerp(5.8, 4.8, easeInOut(range(t, 0, 6)))], [0.0, 1.45, -0.6]);
    return { exposure: 1.0, bloom: 0.4 };
  } };
}
// 7. buy only UL-certified batteries
function shot7({ makeStage }) {
  const H = hall(makeStage); H.eb.visible = false; H.ch.visible = false;
  const bt = battery({ col: 0x3d8bff }); bt.position.set(0, 0.7, -0.2); bt.scale.setScalar(2.0); H.sc.add(bt);
  const ul = sign('UL', 0.5, 0.34, { bg: '#1c2230', fg: '#fff', fs: 100 }); ul.position.set(0.0, 1.9, 0.2); ul.scale.setScalar(0.001); H.sc.add(ul);
  const ck = shield(0x2b9a4a); ck.position.set(0.9, 1.5, 0.3); ck.scale.setScalar(0.001); H.sc.add(ck);
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    bt.set(0, 0, 0); bt.rotation.y = Math.sin(t * 1.6) * 0.3;
    ul.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 1.6); ck.scale.setScalar(0.001 + easeOut(range(t, 1.1, 1.5)) * 0.8);
    place(c, [0.0, 1.4, lerp(5.0, 4.2, easeInOut(range(t, 0, 2.5)))], [0.0, 1.0, -0.1]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 8. the maker's own charger plugs in (generic one gets tossed)
function shot8({ makeStage }) {
  const H = hall(makeStage); H.ch.visible = false;
  const own = charger(); own.position.set(0, 0.0, 0); H.sc.add(own);
  const gen = charger(); H.sc.add(gen);
  const bt = battery({ col: 0xffb02e }); bt.position.set(-0.6, 0.0, 0.2); bt.scale.setScalar(1.8); H.sc.add(bt);
  const ns = noSign(); ns.position.set(0.9, 1.2, 0.4); ns.scale.setScalar(0.001); H.sc.add(ns);
  const ck = shield(0x2b9a4a); ck.position.set(-0.9, 1.7, 0.4); ck.scale.setScalar(0.001); H.sc.add(ck);
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    bt.set(0, 0, 0);
    gen.position.set(lerp(0.9, 2.6, easeIn(range(t, 0.2, 0.9))), lerp(0.3, 1.8, easeIn(range(t, 0.2, 0.9))) , 0.3); gen.rotation.z = t * 6; gen.scale.setScalar(2);
    own.position.set(lerp(0.5, -0.2, easeOut(range(t, 0.9, 1.6))), 0.1, 0.3); own.scale.setScalar(2);
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.6)) * 0.5 * (1 - range(t, 0.9, 1.1)));
    ck.scale.setScalar(0.001 + easeOut(range(t, 1.5, 1.9)) * 0.7);
    place(c, [0.0, 1.3, 4.6], [0.0, 0.9, 0.2]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 9. never charge near your door: the bike rolls away from the door
function shot9({ makeStage }) {
  const H = hall(makeStage);
  const ns = noSign(); ns.position.set(-0.2, 1.1, -2.7); ns.scale.setScalar(0.001); H.sc.add(ns);
  const pip = makePip(PIP); pip.position.set(0, 0, 0.5); H.sc.add(pip);
  const ar = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 3), new THREE.MeshBasicMaterial({ color: 0x2b9a4a, toneMapped: false })); ar.rotation.z = -Math.PI / 2; ar.position.set(1.0, 1.9, -1.9); H.sc.add(ar);
  const c = cam(40);
  return { scene: H.sc, camera: c, update(t) {
    ns.scale.setScalar(0.001 + easeOut(range(t, 0.2, 0.6)) * 0.9);
    const m = easeInOut(range(t, 0.8, 1.7)); H.eb.position.set(lerp(1.7, -1.7, m), 0, lerp(-2.0, 0.5, m)); H.eb.rotation.y = lerp(-0.2, -0.5, m);
    pip.position.set(lerp(1.0, -1.0, m), 0, lerp(0.5, 1.2, m));
    pip.pose({ ...walkPose(t * 8, 0.35 * smooth(range(t, 0.8, 1.0)), 0.3), rSh: [-0.9, 0, -0.3] });
    pip.face({ eye: 1.0, mouth: 0, brow: -0.2, smile: 0.4, blink: blink(t), look: [0, 0] });
    ar.visible = t > 0.8 && t < 1.7; ar.position.x = lerp(0.9, -0.9, m);
    place(c, [0.0, 1.8, 5.8], [0.0, 1.0, -0.5]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}
// 10. or in your bedroom: charger on a bed, red no sign
function shot10({ makeStage }) {
  const H = hall(makeStage, { wallC: 0x8a93c4, sky: 0x28305c }); H.eb.visible = false; H.ch.visible = false;
  const bd = bed(); bd.position.set(0, 0, -1.6); H.sc.add(bd);
  const bt = battery({ col: 0xffb02e }); bt.position.set(0.1, 0.55, -1.3); bt.scale.setScalar(1.3); H.sc.add(bt);
  const ns = noSign(); ns.position.set(0.1, 1.6, -0.9); ns.scale.setScalar(0.001); H.sc.add(ns);
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    bt.set(0.25, 0.1, 0.2); ns.scale.setScalar(0.001 + easeOut(range(t, 0.3, 0.7)) * 1.0);
    place(c, [0.3, 1.5, lerp(4.4, 3.7, easeInOut(range(t, 0, 1.3)))], [0.1, 0.8, -1.4]);
    return { exposure: 1.0, bloom: 0.3 };
  } };
}
// 11. smells odd, swells, makes noises
function shot11({ makeStage }) {
  const H = hall(makeStage); H.eb.visible = false; H.ch.visible = false;
  const bt = battery({ col: 0xffb02e }); bt.position.set(0, 0.8, -0.2); bt.scale.setScalar(2.0); H.sc.add(bt);
  const stink = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 14, 4.2), new THREE.MeshBasicMaterial({ color: 0x8dd36a, transparent: true, opacity: 0, toneMapped: false })); H.sc.add(m); return m; });
  const rings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 36), new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); m.position.set(0, 1.0, 0.3); H.sc.add(m); return m; });
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    const sw = smooth(range(t, 1.35, 1.7)), nz = range(t, 2.05, 3.4);
    bt.set(0.0, sw, 0.5 + sw * 0.5); bt.position.x = Math.sin(t * 50) * 0.012 * range(t, 2.05, 3.4);
    stink.forEach((m, i) => { const f = ((t * 0.8 + i / 3) % 1) ; const on = t < 1.35 ? 1 : 0; m.position.set(-0.5 + i * 0.5, 1.9 + f * 0.5, 0.1); m.material.opacity = on * Math.sin(f * Math.PI) * 0.9; m.rotation.z = t * 2 + i; });
    rings.forEach((m, i) => { const f = ((t * 1.6 + i / 3) % 1); const on = nz > 0 ? 1 : 0; m.scale.setScalar(0.4 + f * 1.4); m.material.opacity = on * (1 - f) * 0.7; });
    place(c, [0.0, 1.3, lerp(5.0, 4.2, easeInOut(range(t, 0, 3.4)))], [0.0, 1.0, -0.1]);
    return { exposure: 1.05, bloom: 0.35 };
  } };
}
// 12. stop using it, call 911; the battery sits in a safe corner under a smoke alarm
function shot12({ makeStage }) {
  const H = hall(makeStage); H.eb.visible = false; H.ch.visible = false;
  const bt = battery({ col: 0xffb02e }); bt.position.set(-1.6, 0, -2.2); bt.scale.setScalar(1.1); H.sc.add(bt);
  const al = coAlarm('SMOKE'); al.position.set(-1.6, 2.3, -3.1); al.scale.setScalar(0.8); H.sc.add(al); al.ring(0, 0);
  const pip = makePip(PIP); pip.position.set(0.4, 0, 0.5); H.sc.add(pip);
  const ph = phone(); ph.position.set(0.0, -0.3, 0.06); ph.rotation.set(0, 0.2, 0.15); pip.j.rEl.add(ph);
  const bub = sign('911', 0.7, 0.3, { bg: '#d93a2b', fg: '#fff', fs: 90 }); bub.position.set(1.1, 2.1, 0.5); bub.scale.setScalar(0.001); H.sc.add(bub);
  const c = cam(38);
  return { scene: H.sc, camera: c, update(t) {
    bt.set(0, 0, 0.3); const up = smooth(range(t, 0.2, 0.6));
    pip.pose({ torso: [idle(t), 0, 0], head: [0, 0.1, 0.1], rSh: [-1.1 * up, -0.2, -1.0 * up], rEl: [-2.1 * up, 0, 0], lSh: [-0.1, 0, 0.2] });
    pip.face({ eye: 1.1, mouth: 0.1 + Math.max(0, Math.sin(t * 9)) * 0.2, brow: 0.3, smile: 0.2, blink: blink(t, 0.2), look: [-0.3, 0.1] });
    bub.scale.setScalar(0.001 + easeOut(range(t, 0.7, 1.1)));
    place(c, [lerp(0.3, -0.2, easeInOut(range(t, 0, 2.7))), 1.4, lerp(5.2, 4.2, easeInOut(range(t, 0, 2.7)))], [-0.4, 1.0, -0.8]);
    return { exposure: 1.1, bloom: 0.3 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 4.08, build: shot1 },
  { start: 4.08, end: 6.52, build: shot2 },
  { start: 6.52, end: 9.04, build: shot3 },
  { start: 9.04, end: 12.4, build: shot4 },
  { start: 12.4, end: 13.84, build: shot5 },
  { start: 13.84, end: 20.0, build: shot6 },
  { start: 20.0, end: 22.51, build: shot7 },
  { start: 22.51, end: 24.8, build: shot8 },
  { start: 24.8, end: 26.56, build: shot9 },
  { start: 26.56, end: 27.88, build: shot10 },
  { start: 27.88, end: 31.28, build: shot11 },
  { start: 31.28, end: 33.94, build: shot12 },
];
