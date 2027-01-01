// Занятия на острове: рыбалка, ракушки, клады, доска заказов, радуга и светлячки
import { T, U, CLAY, Build, instance } from './engine.js';
import { model } from './models.js';
import { Fisher } from './fishing.js';
import { Rides } from './wonders.js';
import { ground, edge, slope, lerp, LAKE } from './terrain.js';
const D = n => window.eval(n), TAU = Math.PI * 2;
const DIG = [[-70, 4], [20, 40], [70, 14], [-36, 44], [36, -44], [-76, -36], [14, 28], [64, -30], [-18, 40], [-52, -56], [30, 22], [-64, 48], [74, -36], [-38, 6]];
const SHELL = [[-24, 48], [-14, 51], [-4, 47], [3, 52], [20, 47], [27, 50], [34, 46], [-18, 45], [9, 46], [23, 53], [-9, 53], [30, 54]];
export const Life = {
  init(I) {
    const W = I.W;
    // доска заказов на краю полянки
    const bx = 22.6, bz = 5.2; I.on('board', bx, bz, { r: -.5 }); I.solid(bx, bz, 1); I.act({ x: bx, y: ground(bx, bz), z: bz, r: 3, label: 'Заказы жителей', name: 'Доска заказов', fn: () => UI.map('ord') });
    // доска с жетонами: видна и гостям
    { const x = 22.4, z = -4.6, r = -1.1; I.solid(x, z, 1.2); I.act({ x, y: ground(x, z), z, r: 3.2, vis: 1, label: 'Посмотреть', name: 'Доска с жетонами', fn: () => D('Medal').open() }); let g = null, was; I.tokens = () => { const k = D('Medal').look; if (k === was) return; was = k; const old = g; if (old) I.root.remove(old); g = I.put('tokens', x, ground(x, z), z, { r, a: [k], body: old ? 0 : 1 }); }; I.tokens(); }
    // рыбалка
    const F = this.fisher = new Fisher({ root: I.root, fx: W.fx, pos: () => W.pos(), turn: a => W.hero.a = a, squash: () => W.act3.squash(.6), cheer: () => W.cheer(), night: () => W.n > .5 });
    I.fishAt = o => { if (o.hole) { const m = new T.Mesh(new T.CircleGeometry(.85, 30).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#2f6fa8', roughness: .1 })); m.position.set(o.fx, o.fy + .02, o.fz); I.root.add(m); I.hole = m; } const q = I.act({ x: o.x, y: o.y, z: o.z, r: o.r || 2.6, name: D('WATERS')[o.at], label: () => F.label(), fn: () => F.cast(o) }); if (o.at === 'ice') I.iceAct = q; };
    I.fishAt({ x: 14, z: 72.4, y: I.surf(14, 72.4, 50).h, fx: 14, fz: 77.4, fy: I.surf(14, 72.4, 50).h - 2.6, at: 'sky' }); I.fishAt({ x: LAKE.x - 5, z: LAKE.z + 2, y: I.surf(LAKE.x - 5, LAKE.z + 2, 50).h, fx: LAKE.x - 5, fz: LAKE.z + 4, fy: LAKE.y + .02, at: 'ice', wide: 0, hole: 1 });
    // ракушки
    this.sh = SHELL.filter(([x, z]) => edge(x, z) < .97).map(([x, z], i) => { const g = instance(model('p_shell'), false); g.position.set(x, ground(x, z) + .3, z); g.rotation.set(-.5, i, 0); g.scale.setScalar(.8); I.root.add(g); return { g, x, z, i }; });
    // клад
    this.x = instance(model('digx'), false); I.root.add(this.x); const a = this.dig = I.act({ x: 0, y: 0, z: 0, r: 2.4, name: 'Крестик на земле', label: 'Копать', can: () => !!I.digSpot(), fn: () => this.unearth(I) });
    I.digSpot = () => { const o = D('isl')('dig'); if (o.t && Date.now() - o.t < 3e5) return null; return DIG[(o.n || 0) * 5 % DIG.length]; };
    this.place(I);
    I.w_rainbow = () => { const g = new T.Group(), c = ['#ff7f9f', '#ffb35c', '#ffe27a', '#a3e59a', '#8fd0ff', '#c3a4ff']; c.forEach((q, i) => { const m = new T.Mesh(new T.TorusGeometry(92 - i * 2.2, 1.12, 8, 80, Math.PI), new T.MeshBasicMaterial({ color: q, transparent: true, opacity: .42, depthWrite: false, fog: false })); g.add(m); }); g.position.set(0, -14, -96); I.root.add(g); this.rb = g; return g; };
    I.w_fireflies = () => { this.ff = 1; return this; };
    Rides.init(I); const old = ['balloons', 'ferris', 'bigtree', 'garlands', 'rainbow', 'fireflies', 'carousel', 'dance', 'aurora', 'dragon', 'train', 'rslide']; I.syncWonders = () => { for (const k of old) if (D('isl')('won')[k] && !I.w[k]) I.w[k] = I['w_' + k](); Rides.r.train?.replan(); }; I.syncWonders();
  },
  place(I) { const s = I.digSpot(); this.x.visible = !!s && !D('Visit').on; if (!s) return; this.x.position.set(s[0], ground(...s) + .05, s[1]); this.dig.x = s[0]; this.dig.z = s[1]; this.dig.y = ground(...s); },
  unearth(I) { const W = I.W, h = W.hero, s = I.digSpot(); if (!s || this.dg) return; this.dg = 1; h.a = Math.atan2(s[0] - W.pos().x, s[1] - W.pos().z); let n = 0; const y = ground(...s), iv = setInterval(() => { Sound.play('tap'); W.act3.squash(.6); W.fx.burst(12, () => ({ x: s[0], y: y + .2, z: s[1], vx: rnd(-2, 2), vy: rnd(3, 6), vz: rnd(-2, 2), g: 14, life: .8, s0: .35, s1: .2, sp: 'dot', c: pick(['#a5744f', '#8a5a3e', '#fff']) })); if (++n < 5) return; clearInterval(iv); this.dg = 0; const o = D('isl')('dig'); o.n = (o.n || 0) + 1; o.t = Date.now(); W.fx.sparkle(s[0], y + 1, s[1], 40, '#ffd34d', 1.4); D('found')('Клад!', o.n % 3 === 0 ? [D('rollThing')('catch')] : [], 40 + rint(0, 6) * 5, 'Следующий крестик появится на карте чуть позже.'); this.place(I); }, 260); },
  tick(I, dt, t) {
    const W = I.W, A = W.act3, p = A && W.pos();
    this.fisher.tick(dt, t);
    this.k = (this.k || 0) + 1; if (this.k % 90 === 1) this.place(I);
    if (A && !D('Visit').on) { const o = S.isl?.sh || {}; for (const q of this.sh) { if (this.k % 30 === 1 || q.v === undefined) q.v = !o[q.i] || Date.now() - o[q.i] > 6e5; q.g.visible = q.v; if (q.v && Math.hypot(p.x - q.x, p.z - q.z) < 1.3 && Math.abs(p.y - q.g.position.y) < 1.6) { D('isl')('sh')[q.i] = Date.now(); q.v = false; D('addTo')('ing', 'shell', 1); UI.count(`Ракушка: +1`); W.toss('p_shell', q.x, q.g.position.y, q.z); Sound.play('good'); save(); } else if (q.v && Math.random() < dt * .4) W.fx.sparkle(q.x, q.g.position.y + .3, q.z, 1, '#fff3c4', .3); } }
    if (this.x.visible && Math.random() < dt * 1.5) W.fx.sparkle(this.x.position.x, this.x.position.y + .3, this.x.position.z, 1, '#ffd34d', .8);
    if (this.rb) { this.rb.visible = W.n < .6; this.rb.children.forEach(m => m.material.opacity = .4 * (1 - W.n)); } if (this.ff && W.n > .5 && !W.hero?.room && Math.random() < dt * 26) { const x = W.tgt.x + rnd(-26, 26), z = W.tgt.z + rnd(-22, 22); if (edge(x, z) < .96) W.fx.emit({ x, y: ground(x, z) + rnd(.4, 3), z, vy: rnd(-.1, .3), sw: 1.4, life: rnd(3, 5), s0: .3, s1: .22, sp: 'dot', c: pick(['#fff08a', '#c8ff9a']), k: 2.6, add: 1, tw: 1 }); }
  }
};
