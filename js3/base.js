// Двор отряда над пропастью: дом, который растёт, костёр с героями, лавка и врата подземелья
import { T, U, instance } from './engine.js';
import { model } from './models.js';
import { land } from './dun-land.js';
import { Sky, Flames, Mist, far, FARC, COLR } from './fairy.js';
import { TH, TK } from './dun-art.js';
import { armed } from './armed.js';
import { SCN } from './veil.js';
import { cl, lerp, TAU, V } from './trip.js';
import './fairy-home.js';
const hy = Math.hypot, { sin, cos } = Math, sm = T.MathUtils.smoothstep;
// Дворы кругами, между ними мосты
const YARD = [[0, 0, 15], [-20, -8, 14.5], [0, -35, 9], [20, -2, 9.5]], BR = [[0, -12, 0, -30, 2.3], [-9, -3, -18, -7, 7], [10, 0, 18, -2, 3.4]], HOUSE = [-21, -12], GATE = [0, -40.5], FIRE = [20, -2], SHOP = [9.2, 7.6], ORDER = ['war', 'tank', 'bow', 'mage', 'heal'];
const capsule = (x, z, [a, b, c, d, w]) => { const X = c - a, Z = d - b, k = cl(((x - a) * X + (z - b) * Z) / (X * X + Z * Z), 0, 1); return w - hy(x - a - X * k, z - b - Z * k); };
const inn = (x, z) => { let d = -99; for (const q of YARD) d = Math.max(d, q[2] - hy(x - q[0], z - q[1])); for (const q of BR) { const e = capsule(x, z, q), h = cl(.5 + (e - d) / 5, 0, 1); d = lerp(d, e, h) + 2.5 * h * (1 - h) * (d > -20 ? 1 : 0); } return d; };
const yard = (x, z) => { let k = 0; for (const q of YARD) k = Math.max(k, 1 - sm(hy(x - q[0], z - q[1]) - q[2], -.5, 1.4)); return k; };
const W6 = TK.map(k => k === 'root' ? 1 : 0), MAP = { x0: -40, z0: -50, w: 76, d: 70, edge: inn, sdf: inn, gy: () => 0, yard, mix: () => W6 };
// Свет живой сказки: тёмно-фиолетовая ночь, тёплые огни
export const night = t => { t.env({ n: 1, moon: 0, sun: TH.root.sun, sunI: 2.1, sunP: [-14, 24, 9], sky: TH.root.sky, gnd: '#2c3452', skyI: 1.15, fill: 1.1, env: .1, glow: 1, rim: TH.root.rim, rimK: .6, fog: TH.root.fog, bloom: [.5, .8], lampI: 52 }); t.L.fill.position.set(6, 9, -20); t.L.fill.color.set('#b4a8f6'); t.scene.fog = new T.FogExp2(TH.root.fog, .0125); t.scene.background = null; for (const l of t.pl) { l.distance = 17; l.decay = 1.7; } };
window.Trips.add('base', {
  n: 'Двор отряда', home: 1, own: 1, gr: [0, 1], music: 'eve', dust: '#b9a8d8', tilt: .25, fov: 56, orbit: 1, yaw: () => 0, h: () => 0, cps: [{ x: 0, z: 6, a: Math.PI }],
  help: '<kbd>WASD</kbd> идти · <kbd>Shift</kbd> бег · <kbd>F</kbd> действие · тяни мышкой: камера',
  cam: () => ({ pit: .3, dist: 11.5, up: 2.4, clip: 1, free: 1 }), wall: (x, z) => inn(x, z) < .95,
  build(t) {
    const f = window.Trips.from, c = this.cps[0]; Object.assign(c, f === 'home' ? { x: HOUSE[0], z: HOUSE[1] + 8.5, a: 0 } : f === 'dun' ? { x: 0, z: -33, a: 0 } : { x: 0, z: 6, a: Math.PI }); night(t); t.sky3 = new Sky(t.scene); t.flm = new Flames(t.scene, 80); t.mist = new Mist(t.scene); { const h = new T.Color(TH.root.fog).lerp(new T.Color('#a48ae6'), .3); t.sky3.u.hz.value.copy(h); FARC.value.copy(h); U.low.value.set(h.r, h.g, h.b, 1); U.lowY.value = 0; }
    land(t, MAP).forEach(p => { t.flm.add(p[0], p[1], p[2], .5); t.lamp(p[0], p[1] + .5, p[2], .8, COLR.fire).ns = 1; });
    // Даль и всё, что растёт из пропасти
    { const g = t.far3 = new T.Group(), F = (id, v, ...a) => far(g, model(id, ...(v === null ? [] : [v])).geo, ...a); F('f_castle', null, 26, -14, -150, 1.5); F('f_tower', 1, -95, -20, -120, 1.5); F('f_tower', 3, 120, -20, -95, 1.5, 1); F('f_house', 1, -140, -20, -30, 1.8, .8); F('f_castle', null, -70, -20, 170, 1.6, Math.PI); F('f_tower', 2, 110, -20, 110, 1.6); t.scene.add(g); }
    let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647; [['f_tower', 0, -43, -33], ['f_house', 0, -21, -41], ['f_tree', 0, 15, -24], ['f_rock', 1, -14, -27], ['f_tower', 2, 21, -46], ['f_house', 1, 40, -24], ['f_tree', 1, -16, 21], ['f_tower', 1, 38, 18], ['f_rock', 0, 15, 22], ['f_house', 0, -48, 8]].forEach(([id, v, x, z]) => { t.put(id, x, id === 'f_rock' || id === 'f_tree' ? -5 : -4, z, { a: [v], r: r() * TAU, s: .95 + r() * .25, lt: 0, sh: false, scn: 1 }); });
    { const L = {}, add = (k, x, z, sc, y = 0) => (L[k] ||= []).push([x, y, z, sc, r() * TAU]); for (const [n, q] of YARD.entries()) for (let i = 0; i < q[2] * 2.2; i++) { const a = r() * TAU, d = q[2] - 1.1 - r() * .7, x = q[0] + sin(a) * d, z = q[1] + cos(a) * d, e = inn(x, z); if (e > 2.3 || e < .6) continue; const k = ['f_rub', 'crys', 'd_shroom', 'f_rub', 'capshroom'][Math.floor(r() * 5)]; add(k, x, z, k === 'd_shroom' ? .3 + r() * .2 : .4 + r() * .35, k === 'capshroom' ? .7 : -.05); void n; } for (let i = 0; i < 90; i++) { const x = -38 + r() * 70, z = -48 + r() * 64; if (inn(x, z) > .8) add('d_moss', x, z, .25 + r() * .5, -.03); } const A = { capshroom: ['#5fe0d0'], crys: ['#8f9fff'], d_shroom: ['#5fe0c8', '#2f7f9a'] }; for (const k in L) t.many(k, L[k], { a: A[k] }); }
    { const w = t.fall(260, [40, 14, 40]); w.u.uW.value = 0; w.u.uTint.value.set('#c8a8ff'); w.u.uK.value = 1; }
    // Врата
    t.put('b_gate', GATE[0], 0, GATE[1], { body: 1, lc: '#b06aff' }); t.act({ x: GATE[0], y: 0, z: GATE[1] + 2.6, r: 4.2, up: 4.4, name: 'Врата подземелья', label: 'Собраться в поход', fn: () => Dun.open() }); for (const [x, z] of [[-5.4, -38], [5.4, -38]]) { t.put('d_braz', x, 0, z, { body: 1 }); t.flm.add(x, 1.38, z, .95, '#b04aff'); t.lamp(x, 2, z, 1, '#b04aff').ns = 1; }
    // Лавка
    t.put('b_shop', SHOP[0], 0, SHOP[1], { r: -2.3, body: 1 }); t.act({ x: SHOP[0] - 1.3, y: 0, z: SHOP[1] - 1.5, r: 3.2, up: 4, name: 'Лавка старьёвщика', label: 'Посмотреть товар', fn: () => UI.shop() });
    // Костёр и герои вокруг него: подойди к любому, и дальше играешь им
    { const [x, z] = FIRE; t.put('f_camp', x, 0, z, { body: 1 }); for (const [a, b, k] of [[0, 0, 1], [.24, .14, .7], [-.22, .12, .66]]) t.flm.add(x + a, .14, z + b, k); t.lamp(x, 1.5, z, 1.5, COLR.fire).ns = 1; this.camp(t); }
    { const b = t.put('b_board', HOUSE[0] + 9.5, 0, HOUSE[1] + 9, { r: -.25, body: 1 }); t.act({ x: b.position.x, y: 0, z: b.position.z + 1, r: 2.6, up: 3.5, name: 'Чертёж дома', label: () => Home.lv < 7 ? 'Строить дом' : 'Дом и комнаты', fn: () => Home.open() }); }
    t.door = t.act({ x: 0, y: 0, z: 0, r: 2.6, up: 3.6, name: 'Твой дом', label: 'Войти', fn: () => Home.enter() }); this.house(t); t.tk.push((dt, s) => this.tick(t, dt, s));
  },
  camp(t) { const [x, z] = FIRE, L = ORDER.filter(c => c !== S.cls); t.men?.forEach(m => { t.scene.remove(m.h.g); m.h.free(); }); t.acts = t.acts.filter(a => !a.man); t.solids = t.solids.filter(a => !a.man); t.men = L.map((c, i) => { const a = -2.5 + i * 1.28, h = armed(c), X = x + sin(a) * 3.7, Z = z + cos(a) * 3.7; h.g.position.set(X, 0, Z); h.g.rotation.y = a + Math.PI; t.scene.add(h.g); const q = t.solid(X, Z, .34); q.man = 1; t.act({ man: 1, x: X, y: 0, z: Z, r: 2, up: 2.7, name: DunInfo.CLS[c].n, label: 'Играть этим героем', fn: () => { this.be(t, c); } }); return { h, a: a + Math.PI, c, x: X, z: Z }; }); },
  // Сменить класс или плащ: герой вспыхивает и меняется на месте
  be(t, c) { S.cls = c; save(); Sound.play('magic'); this.redress(t); this.camp(t); const h = t.h; if (t.solids.some(s => s.man && hy(s.x - h.x, s.z - h.z) < 1)) t.put2(FIRE[0] - 6, 0, FIRE[1] + 1.5, h.a); UI.toast(`${DunInfo.CLS[c].n}: ${DunInfo.CLS[c].d}`); },
  redress(t) { const a = t.act3; t.scene.remove(a.g); a.free(); t.act3 = armed(S.cls || 'war', { cl: S.cl }); t.scene.add(t.act3.g); t.act3.squash(1); t.fx.sparkle(t.h.x, 1.4, t.h.z, 40, '#d8b0ff', 1.4); },
  house(t) {
    const id = 'hs' + Home.lv, [x, z] = HOUSE; if (t.hg) { const g = t.hg; t.root.remove(g); t.lamps = t.lamps.filter(l => l.g !== g || (t.scene.remove(l.sp), 0)); for (const [k, L] of t.hash.c) t.hash.c.set(k, L.filter(b => b.g !== g)); } const m = t.hm = model(id); if (!m.geo.boundingBox) m.geo.computeBoundingBox(); const g = t.hg = t.put(id, x, 0, z, { body: 1, scn: 1 }), b = m.geo.boundingBox; t.hw = Math.max(b.max.x, -b.min.x); t.hh = b.max.y; const dx = { 1: -.7, 4: -1.4 }[Home.lv] || 0, dz = { 1: 1.82, 2: 2.33, 3: 2.73, 4: 2.93, 5: 3.13, 6: 3.43, 7: 3.93 }[Home.lv]; Object.assign(t.door, { x: x + dx, z: z + dz + 1.6, name: Home.LV[Home.lv - 1][0] }); void g;
  },
  // Стройка: стук, пыль, и на месте старого дома новый
  raise(t, name) {
    const g = t.hg, [x, z] = HOUSE, R = t.hw + .5; t.lock++; const F = [x + 1, z + 11.5]; UI.fade(() => { t.put2(F[0], 0, F[1], Math.PI); t.yo = 0; let n = 0; const iv = setInterval(() => { if (!t.alive) return clearInterval(iv); Sound.play('tap'); t.shake = .3; const s = 1 + (n % 2 ? .035 : -.035); g.scale.set(2 - s, s, 2 - s); for (let i = 0; i < 7; i++) { const a = rnd(0, TAU); t.fx.puff(x + cos(a) * R * .8, rnd(.3, 2.5), z + sin(a) * R * .8, 4, ['#cbb8ee', '#8f7cc0', '#b9a0d0'][i % 3], 1.7); } t.fx.burst(8, () => ({ x: x + rnd(-R, R) * .6, y: 2, z: z + rnd(-R, R) * .6, vx: rnd(-3, 3), vy: rnd(4, 8), vz: rnd(-3, 3), g: 15, life: 1.1, s0: .3, s1: .2, sp: 'dot', c: pick(['#8a5a6a', '#63549a', '#6c6882']) }));
      if (++n < 9) return; clearInterval(iv); this.house(t); let k = 1; const q = t.hg; t.tk.push(dt => { if (k <= 0) return; k = Math.max(0, k - dt * 1.6); const w = sin(k * 15) * k * .12; q.scale.set(1 + w, 1 - w, 1 + w); }); for (let i = 0; i < 3; i++) t.fx.puff(x, 1 + i * 2, z, 22, '#cbb8ee', 3.2); t.fx.sparkle(x, t.hh * .5, z + 2, 90, '#ffc07a', t.hw); Sound.play('win'); t.lock--; UI.banner('Новоселье', name, 'Внутри стало просторнее'); save(); }, 240); });
  },
  tick(t, dt, s) { t.sky3.tick(t.camera, s); t.far3.position.set(t.camera.position.x, 0, t.camera.position.z); t.mist.u.uC.value.set(t.h.x, -9, t.h.z); const k = t.hm.smoke, g = t.hg.position; if (k && (t.sk = (t.sk || 0) - dt) < 0) { t.sk = .4; t.fx.emit({ x: g.x + k[0], y: k[1], z: g.z + k[2], vx: .35, vy: .9, sw: .35, life: 3.2, s0: .35, s1: 1.7, a: .4, sp: 'puff', c: '#b8a0e0', vr: .4 }); } if (Math.random() < dt * 9) t.fx.emit({ x: FIRE[0] + rnd(-.3, .3), y: 1, z: FIRE[1] + rnd(-.3, .3), vy: rnd(1, 2.4), sw: .6, life: 1.6, s0: .1, s1: .03, sp: 'dot', c: '#ff9a3a', k: 2, add: 1 }); if (Math.random() < dt * 14) { const a = rnd(0, TAU), q = rnd(1, 2.4); t.fx.emit({ x: GATE[0] + cos(a) * q, y: 2.6 + sin(a) * q, z: GATE[1] + .3, vz: rnd(.4, 1.6), vy: .3, life: 1.3, s0: .22, s1: .03, sp: 'dot', c: pick(['#c86aff', '#8a4aff', '#ffb0ff']), k: 1.8, add: 1 }); } for (const m of t.men) { const d = hy(t.h.x - m.x, t.h.z - m.z), to = d < 5 ? Math.atan2(t.h.x - m.x, t.h.z - m.z) : m.a, e = Math.atan2(sin(to - m.h.g.rotation.y), cos(to - m.h.g.rotation.y)); m.h.g.rotation.y += e * Math.min(1, dt * 4); m.h.pose(dt, d < 2.4 ? { look: [0, .05] } : {}); } },
  start(t) { if (!S.cls) UI.title(); else if (window.Trips.from === null) UI.title(); void t; }
});
void instance; void SCN; void V;
