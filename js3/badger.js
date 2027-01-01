// Старая Заплатка: барсучиха-торговка и её лоскутный шар. Когда прилетать и что везти, решает js/bazaar.js
import { T, Build, instance, CLAY, clay } from './engine.js';
import { model } from './models.js';
import { Hero, CH } from './actor.js';
import { ground, edge, lerp } from './terrain.js';
const D = n => window.eval(n), sides = f => [-1, 1].forEach(f), R9 = Math.PI / 2, ease = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
const PT = ['#c9616a', '#d9a04e', '#6fa594', '#6f86b8', '#b88fc4', '#e8c9a0'];
CH.badger = { c: '#8b8794', d: '#625d6e', b: '#3c3644', nose: '#2b2026', snout: 0, muz: '#fbf7f2', limb: '#4a4453', whisk: 1,
  ears: (b, k) => sides(s => b.ball('#3c3644', .22, s * .74, .62, -.06, { s: [1, 1, .6] }).ball('#f3ecee', .13, s * .75, .65, .03, { s: [1, .9, .5] })),
  pat: b => { b.paint('#fbf7f2', .66, 0, -.05, .62, { s: [1.3, 1.25, 1] }); sides(s => b.paint('#3c3644', .25, s * .34, .16, .62, { s: [.8, 2.2, 1.2] })); b.paint('#fbf7f2', .13, 0, .4, .6, { s: [.8, 2.6, 2] }); },
  // Янтарные глаза под тяжёлыми веками, кустистые брови, платок в заплатках и очки-половинки
  xh: b => { sides(s => { b.ball('#f0b348', .172, s * .3, .03, .725, { s: [1, 1.02, .6], q: .2, g: .25 }).ball('#a39dac', .178, s * .3, .088, .742, { s: [1.04, .68, .84], r: [-.05, 0, s * -.2] }); for (let i = 0; i < 5; i++) b.ball('#f4f0f4', .062, s * (.14 + i * .085), .3 + Math.sin(i * .8 + .5) * .035, .815 - i * .04, { s: [1.25, .75 + (i % 2) * .2, .8], r: [0, s * .3, -s * (.5 * i - .7) * .5] }); b.tor('#d9a04e', .2, .02, s * .29, -.03, .9, { arc: Math.PI * 1.08, r: [0, 0, Math.PI - .12], q: .15 }).tube('#d9a04e', [[s * .48, 0, .88], [s * .74, .06, .55], [s * .84, .08, .2]], .016, { q: .15 }); });
    b.tube('#d9a04e', [[-.1, -.02, .92], [0, .015, .95], [.1, -.02, .92]], .018, { q: .15 });
    b.at(0, .2, -.07, { r: [-.5, 0, 0] }, b => { b.lathe('#b04a60', [[.93, -.03], [.95, .04], [.9, .3], [.7, .62], [.36, .82], [0, .88]], 0, 0, 0, { q: .9 }).tor('#8f3a50', .93, .05, 0, 0, 0, { r: [R9, 0, 0], q: .9 }); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; b.ball('#f0d9b0', .062, Math.sin(a) * .95, -.06, Math.cos(a) * .95, { s: [1, 1.2, .6], r: [0, a, 0], lo: 1 }); }
      for (const [a, y, r, c, w] of [[-.55, .32, .9, 1, .3], [.5, .4, .84, 2, .27], [2.5, .3, .9, 3, .32], [-2.2, .42, .83, 4, .28], [1.5, .25, .92, 5, .26], [-1.5, .28, .91, 2, .26]]) b.at(Math.sin(a) * r, y, Math.cos(a) * r, { r: [0, a, 0] }, b => b.box(PT[c], w, w * .92, .05, 0, 0, 0, { b: .02, r: [-.42 - y * .35, 0, a * .4], q: .9 })); });
    b.ball('#b04a60', .13, 0, -.68, .56, { s: [1.1, .8, .8] }); sides(s => b.ball('#b04a60', .17, s * .2, -.77, .54, { s: [1.2, .55, .5], r: [0, 0, s * -.5] })); },
  // Длинный плащ сзади и по бокам, спереди его закрывают полы
  xb: b => { for (const [c, r, y0, y1, w] of [['#4f3b5e', 0, .1, 1.14, .3]]) { const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8, y = y0 + (y1 - y0) * k; pts.push([.62 + w * (1 - k) ** 1.5 - Math.max(0, k - .75) * .55, y]); } b.lathe(c, [[pts[0][0] - .08, y0 - .02], ...pts, [.36, y1 + .03]], 0, 0, -.02, { s: [1, 1, .9], q: .9 }); }
    for (let i = 0; i < 11; i++) { const a = 1.2 + i * .39, y = .3 + (i * 5 % 4) * .17, r = .94 - y * .28; b.box(PT[i % 6], .27, .24, .05, Math.sin(a) * r, y, -.02 + Math.cos(a) * r * .9, { r: [-.22, a, .2 * (i % 3 - 1)], b: .02, q: .9 }); }
    b.tor('#b8a2b0', .5, .15, 0, 1.12, -.02, { r: [R9, 0, 0], s: [1, .94, 1], q: 1 }); },
  tail: b => b.ball('#5d5866', .26, 0, .42, -.92, { s: [.8, .8, 1.3] }) };
// Пола плаща: снаружи заплатки, внутри на петельках висит товар
function flap(s) {
  const g = new T.Group(), b = new Build({ q: .9 }), W = .7, X = s * -W / 2; b.ao = 0;
  b.box('#4f3b5e', W, .96, .07, X, -.5, 0, { b: .03 }).box('#e0b45f', W - .1, .86, .03, X, -.5, -.035, { b: .01 }).box('#8a3f58', W - .17, .79, .03, X, -.5, -.045, { b: .01 });
  for (const [x, y, c, r] of [[.2, -.3, 0, .1], [.48, -.52, 1, -.15], [.22, -.74, 2, .1], [.5, -.2, 3, .2]]) b.box(PT[c], .22, .2, .03, -s * x, y, .04, { b: .01, r: [0, 0, r] });
  const I = [[.16, -.24], [.35, -.24], [.55, -.24], [.24, -.6], [.48, -.6]]; I.forEach(([x, y], i) => { const X = -s * x, z = -.1; b.cap('#f0d9b0', .01, .1, X, y + .1, -.07); const k = (i + (s > 0 ? 0 : 2)) % 5;
    if (k === 0) b.ball('#8fe0ff', .065, X, y - .02, z, { g: .9, q: .05 }).cyl('#f4efe6', .025, .025, .06, X, y + .03, z);
    else if (k === 1) b.tor('#ffcf5a', .045, .014, X, y + .01, z, { q: .15 }).box('#ffcf5a', .022, .13, .02, X, y - .1, z, { b: .005, q: .15 }).box('#ffcf5a', .06, .022, .02, X + .025, y - .15, z, { b: .005, q: .15 });
    else if (k === 2) b.star('#ffe08a', .07, X, y - .02, z, { g: 1.3, r: [0, Math.PI, 0] });
    else if (k === 3) b.cyl('#ff9dbb', .05, .035, .09, X, y - .06, z, { q: .2 }).tor('#ff9dbb', .03, .01, X + .06, y - .02, z);
    else b.heart('#ff6f94', .055, X, y - .02, z, { g: .5, r: [0, Math.PI, 0] }); });
  const m = new T.Mesh(b.geo(), CLAY); m.castShadow = true; g.add(m); g.position.set(s * .62, 1.06, .3); g.rotation.order = 'YXZ'; return g;
}
const gold = clay({ emissive: '#ffb640', emissiveIntensity: .22 }, null);
export const Badger = window.Badger = {
  // Где сесть: ровные места без деревьев. Берём первое, которое не застроено
  SP: [[20, 20], [-21, -2], [18, -16], [38, 46], [26, 46]], st: null,
  spot() { const P = D('S').placed.map(p => [(p.x - 1400) / 50, (p.y - 950) / 50]); return this.SP.find(([x, z]) => !P.some(p => Math.hypot(p[0] - x, p[1] - z) < 5.5)) || this.SP[3]; },
  make(I, fly) {
    const [x, z] = this.spot(), y = ground(x, z), g = instance(model('bz_balloon')), o = this.o = { I, x, z, y, g, k: fly ? 0 : 1, st: fly ? 'in' : 'on', t: 0, op: 0 }; I.root.add(g); o.sec = Bazaar.secret(); if (o.sec) g.traverse(c => { if (c.isMesh && c.material === CLAY) c.material = gold; });
    o.glow = I.lamp(x, y + 7.4, z, 3, '#ffcf6a'); o.glow.off = true; if (!fly) this.land(); this.set();
  },
  land() { const o = this.o, I = o.I, n = D('NPCS').badger, bx = o.x + 2.5, bz = o.z + 1.6, by = ground(bx, bz), q = o.n = { id: 'badger', n, x: bx, y: by, z: bz, a: Math.atan2(-bx, 10 - bz), s: 1.05, xs: {} }; o.st = 'on'; o.glow.off = !o.sec;
    I.npcs.push(q); I.body(q); q.fl = [-1, 1].map(s => { const f = flap(s); q.b.body.add(f); return f; }); q.act = I.act({ x: bx, y: by, z: bz, r: 3, rad: 1.1, npc: q, label: 'Поговорить', name: n.n, fn: () => UI.talk('badger') }); o.so = [I.solid(o.x, o.z, 1.45, o.y - 1, o.y + 2.2), I.solid(bx, bz, .6, by - 1, by + 2.2)]; I.W.fx.puff(o.x, o.y + .3, o.z, 14, '#f3e6d2', 1.3); },
  board() { const o = this.o, I = o.I; if (o.n) { I.root.remove(o.n.b.g); o.n.b.free(); I.npcs.splice(I.npcs.indexOf(o.n), 1); I.acts.splice(I.acts.indexOf(o.n.act), 1); I.W.fx.puff(o.n.x, o.n.y + .8, o.n.z, 16, '#f3e6d2', 1.2); } for (const s of o.so || []) I.solids.splice(I.solids.indexOf(s), 1); o.n = null; o.so = null; o.glow.off = true; },
  leave(now) { const o = this.o; if (!o || o.st === 'out') return; if (o.st === 'on') this.board(); o.st = 'out'; if (now) this.gone(); },
  gone() { const o = this.o; if (!o) return; if (o.n) this.board(); o.I.root.remove(o.g); const i = o.I.lamps.indexOf(o.glow); if (i >= 0) { o.I.lamps.splice(i, 1); o.I.root.remove(o.glow.sp); } this.o = null; },
  // k: 0 далеко в небе, 1 на земле
  set() { const o = this.o, k = o.k, e = ease(k), t = o.t, far = o.st === 'out' ? 1 : -1; o.g.position.set(o.x + far * (1 - e) * 62 + Math.sin(t * .5) * (1 - k) * 2, o.y + (1 - e) * 34 + Math.sin(t * 1.1) * .03 * k + Math.sin(t * .9) * (1 - k) * .8, o.z - (1 - e) * 46); o.g.rotation.set(Math.sin(t * .7) * .02, .4 + (1 - e) * 1.2, Math.sin(t * .6) * .025 + far * (1 - k) * .05); },
  show(on) { const o = this.o; if (!o) return; o.want = on; if (on && o.n && UI.open !== 'bazaar') { const W = o.I.W, p = W.pos(), a = Math.atan2(p.x - o.n.x, p.z - o.n.z) + .75; W.tyaw = W.yaw + Math.atan2(Math.sin(a - W.yaw), Math.cos(a - W.yaw)); } },
  tick(I, dt, t) {
    const now = this.ck = (this.ck || 0) - dt; if (now <= 0) { this.ck = 1; Bazaar.tick(I); } const o = this.o; if (!o) return; o.t = t;
    if (o.st === 'in') { o.k = Math.min(1, o.k + dt / 15); if (o.k >= 1) this.land(); } else if (o.st === 'out') { o.k = Math.max(0, o.k - dt / 15); if (o.k <= 0) return this.gone(); } this.set();
    const f = I.W.fx, p = o.g.position; if (o.sec && Math.random() < dt * 5) { const a = Math.random() * 6.28, h = 3.8 + Math.random() * 6.5; f.emit({ x: p.x + Math.sin(a) * 3.3, y: p.y + h, z: p.z + Math.cos(a) * 3.3, vy: .5, life: 1.8, s0: .1, s1: .5, sp: 'glint', c: '#ffdf8a', k: 2.2, add: 1 }); }
    const q = o.n; if (!q) return; const talk = UI.tk?.id === 'badger'; if (!talk && UI.open !== 'bazaar') o.want = 0; o.op = lerp(o.op, o.want ? 1 : 0, Math.min(1, dt * 6)); const sw = Math.sin(t * 1.3) * .03;
    q.fl.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(-.3 * (1 - o.op), s * lerp(.5, 2.75, o.op) + sw * s * o.op, 0); }); q.xs.arms = o.op > .05 ? [-.25 * o.op, lerp(.34, 1.45, o.op)] : null; q.xs.mood = o.sec && (t % 7) < 1.1 ? 'happy0' : 'ok';
  }
};
