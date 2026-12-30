// Занятия на острове: рыбалка, ракушки, клады, доска заказов, радуга и светлячки
import { T, U, CLAY, Build, instance } from './engine.js';
import { model } from './models.js';
import { ground, edge, slope, lerp, LAKE } from './terrain.js';
const D = n => window.eval(n), TAU = Math.PI * 2;
const DIG = [[-70, 4], [20, 40], [70, 14], [-36, 44], [36, -44], [-76, -36], [14, 28], [64, -30], [-18, 40], [-52, -56], [30, 22], [-64, 48], [74, -36], [-38, 6]];
const SHELL = [[-24, 48], [-14, 51], [-4, 47], [3, 52], [20, 47], [27, 50], [34, 46], [-18, 45], [9, 46], [23, 53], [-9, 53], [30, 54]];
export const Life = {
  init(I) {
    const W = I.W; this.f = null;
    // доска заказов на краю полянки
    const bx = 22.6, bz = 5.2; I.on('board', bx, bz, { r: -.5 }); I.solid(bx, bz, 1); I.act({ x: bx, y: ground(bx, bz), z: bz, r: 3, label: 'Заказы жителей', name: 'Доска заказов', fn: () => UI.map('ord') });
    // рыбалка
    this.spots = [[14, 72.4, 14, 76.6, null], [LAKE.x - 5, LAKE.z + 2, LAKE.x - 5, LAKE.z + 4, LAKE.y]].map(([x, z, fx, fz, y]) => { const h = I.surf(x, z, 50).h, wy = y ?? -9; if (y !== null) { const m = new T.Mesh(new T.CircleGeometry(.85, 30).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#2f6fa8', roughness: .1 })); m.position.set(fx, y + .04, fz); I.root.add(m); } const s = { x, z, y: h, fx, fz, fy: y ?? h - 2.6 }; I.act({ x, y: h, z, r: 2.6, name: 'Рыбное место', label: () => !this.f ? 'Закинуть удочку' : this.f.bite ? 'ТЯНИ!' : 'Ждём…', fn: () => this.cast(I, s) }); return s; });
    const b = new Build({ ao: 0 }); b.ball('#ff5f76', .22, 0, .1, 0).ball('#fff', .21, 0, -.04, 0); this.bob = new T.Mesh(b.geo(), CLAY); this.bob.visible = false; I.root.add(this.bob); this.line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#fff' })); this.line.frustumCulled = false; this.line.visible = false; I.root.add(this.line);
    // ракушки
    this.sh = SHELL.filter(([x, z]) => edge(x, z) < .97).map(([x, z], i) => { const g = instance(model('p_shell'), false); g.position.set(x, ground(x, z) + .3, z); g.rotation.set(-.5, i, 0); g.scale.setScalar(.8); I.root.add(g); return { g, x, z, i }; });
    // клад
    this.x = instance(model('digx'), false); I.root.add(this.x); const a = this.dig = I.act({ x: 0, y: 0, z: 0, r: 2.4, name: 'Крестик на земле', label: 'Копать', can: () => !!I.digSpot(), fn: () => this.unearth(I) });
    I.digSpot = () => { const o = D('isl')('dig'); if (o.t && Date.now() - o.t < 3e5) return null; return DIG[(o.n || 0) * 5 % DIG.length]; };
    this.place(I);
    I.w_rainbow = () => { const g = new T.Group(), c = ['#ff7f9f', '#ffb35c', '#ffe27a', '#a3e59a', '#8fd0ff', '#c3a4ff']; c.forEach((q, i) => { const m = new T.Mesh(new T.TorusGeometry(92 - i * 2.2, 1.12, 8, 80, Math.PI), new T.MeshBasicMaterial({ color: q, transparent: true, opacity: .42, depthWrite: false, fog: false })); g.add(m); }); g.position.set(0, -14, -96); I.root.add(g); this.rb = g; return g; };
    I.w_fireflies = () => { this.ff = 1; return this; };
    const old = ['balloons', 'ferris', 'bigtree', 'garlands', 'train', 'rainbow', 'fireflies']; I.syncWonders = () => { for (const k of old) if (D('isl')('won')[k] && !I.w[k]) I.w[k] = I['w_' + k](); }; I.syncWonders();
  },
  place(I) { const s = I.digSpot(); this.x.visible = !!s; if (!s) return; this.x.position.set(s[0], ground(...s) + .05, s[1]); this.dig.x = s[0]; this.dig.z = s[1]; this.dig.y = ground(...s); },
  unearth(I) { const W = I.W, h = W.hero, s = I.digSpot(); if (!s || this.dg) return; this.dg = 1; h.a = Math.atan2(s[0] - W.pos().x, s[1] - W.pos().z); let n = 0; const y = ground(...s), iv = setInterval(() => { Sound.play('tap'); W.act3.squash(.6); W.fx.burst(12, () => ({ x: s[0], y: y + .2, z: s[1], vx: rnd(-2, 2), vy: rnd(3, 6), vz: rnd(-2, 2), g: 14, life: .8, s0: .35, s1: .2, sp: 'dot', c: pick(['#a5744f', '#8a5a3e', '#fff']) })); if (++n < 5) return; clearInterval(iv); this.dg = 0; const o = D('isl')('dig'); o.n = (o.n || 0) + 1; o.t = Date.now(); W.fx.sparkle(s[0], y + 1, s[1], 40, '#ffd34d', 1.4); D('found')('Клад!', o.n % 3 === 0 ? [D('rollThing')('catch')] : [], 40 + rint(0, 6) * 5, 'Следующий крестик появится на карте чуть позже.'); this.place(I); }, 260); },
  cast(I, s) {
    const W = I.W, h = W.hero; if (this.f) { if (!this.f.bite) { UI.count('Рано! Жди, пока поплавок нырнёт'); this.f.w = rnd(1.4, 3.2); return; } return this.land(I, s); }
    h.a = Math.atan2(s.fx - s.x, s.fz - s.z); this.f = { s, t: 0, w: rnd(1.6, 4), bite: 0, x0: W.pos().x, z0: W.pos().z }; Sound.play('jump'); W.act3.squash(.6);
  },
  land(I, s) { const W = I.W, q = Math.random(); this.f = null; for (let i = 0; i < 24; i++) W.fx.emit({ x: s.fx, y: s.fy, z: s.fz, vx: rnd(-2, 2), vy: rnd(3, 6), vz: rnd(-2, 2), g: 12, life: .9, s0: .3, s1: .1, sp: 'dot', c: '#cfeeff' }); if (q < .08) { S.coins += 30; UI.hud(); UI.count('Сапог с монетами: +30'); W.toss('p_boot', s.fx, s.fy, s.fz); Sound.play('coin'); } else if (q < .22) { D('addTo')('ing', 'shell', 1); UI.count('Ракушка: +1'); W.toss('p_shell', s.fx, s.fy, s.fz); Sound.play('good'); } else { const n = q > .85 ? 3 : 1; D('addTo')('ing', 'fish', n); UI.count(n > 1 ? 'Целая стайка! Рыбка: +3' : 'Рыбка: +1'); for (let i = 0; i < n; i++) setTimeout(() => W.toss('p_fish1', s.fx, s.fy, s.fz), i * 120); Sound.play('good'); } W.cheer(); save(); },
  tick(I, dt, t) {
    const W = I.W, f = this.f, A = W.act3, p = A && W.pos();
    this.bob.visible = this.line.visible = !!f; if (f) { f.t += dt; const s = f.s; if (!f.bite && f.t > f.w + .6) { f.bite = 1; f.bt = 0; Sound.play('pop'); } if (f.bite) { f.bt += dt; if (Math.random() < dt * 20) W.fx.emit({ x: s.fx, y: s.fy + .05, z: s.fz, s0: .3, s1: 1.8, life: .7, sp: 'ring', c: '#dff6ff', r: 0 }); if (f.bt > 1.5) { f.bite = 0; f.t = 0; f.w = rnd(1.4, 3.5); UI.count('Сорвалась! Ещё попытка'); } } const u = Math.min(1, f.t * 1.8); this.bob.position.set(lerp(p.x, s.fx, f.bite || f.done || u), lerp(p.y + 1.6, s.fy, u) + Math.sin(u * Math.PI) * 1.4 + (f.bite ? -.22 + Math.sin(t * 24) * .08 : Math.sin(t * 2.4) * .05), lerp(p.z, s.fz, f.bite || u)); const a = this.line.geometry.attributes.position; a.setXYZ(0, p.x + Math.sin(W.hero.a) * .8, p.y + 2.2, p.z + Math.cos(W.hero.a) * .8); a.setXYZ(1, this.bob.position.x, this.bob.position.y + .2, this.bob.position.z); a.needsUpdate = true; if (Math.hypot(p.x - f.x0, p.z - f.z0) > 1.2) this.f = null; }
    this.k = (this.k || 0) + 1; if (this.k % 90 === 1) this.place(I);
    if (A) { const o = S.isl?.sh || {}; for (const q of this.sh) { if (this.k % 30 === 1 || q.v === undefined) q.v = !o[q.i] || Date.now() - o[q.i] > 6e5; q.g.visible = q.v; if (q.v && Math.hypot(p.x - q.x, p.z - q.z) < 1.3 && Math.abs(p.y - q.g.position.y) < 1.6) { D('isl')('sh')[q.i] = Date.now(); q.v = false; D('addTo')('ing', 'shell', 1); UI.count(`Ракушка: +1`); W.toss('p_shell', q.x, q.g.position.y, q.z); Sound.play('good'); save(); } else if (q.v && Math.random() < dt * .4) W.fx.sparkle(q.x, q.g.position.y + .3, q.z, 1, '#fff3c4', .3); } }
    if (this.x.visible && Math.random() < dt * 1.5) W.fx.sparkle(this.x.position.x, this.x.position.y + .3, this.x.position.z, 1, '#ffd34d', .8);
    if (this.rb) { this.rb.visible = W.n < .6; this.rb.children.forEach(m => m.material.opacity = .4 * (1 - W.n)); } if (this.ff && W.n > .5 && !W.hero?.room && Math.random() < dt * 26) { const x = W.tgt.x + rnd(-26, 26), z = W.tgt.z + rnd(-22, 22); if (edge(x, z) < .96) W.fx.emit({ x, y: ground(x, z) + rnd(.4, 3), z, vy: rnd(-.1, .3), sw: 1.4, life: rnd(3, 5), s0: .3, s1: .22, sp: 'dot', c: pick(['#fff08a', '#c8ff9a']), k: 2.6, add: 1, tw: 1 }); }
  }
};
