// Рыба-остров: попадается один раз из тысячи, после поимки живёт в озере с домиком и деревом на спине
import { T, Build, CLAY, instance, animate } from './engine.js';
import { model } from './models.js';
import { Isle } from './island.js';
import { LAKE } from './terrain.js';
import { D as M, ring } from './models4.js';
const sd = f => [-1, 1].forEach(f), R = Math.PI / 2, D = n => window.eval(n), pick = a => a[Math.floor(Math.random() * a.length)];
// Смотрит в сторону +x, вода доходит примерно до y = .55
M('fi_ostrov', b => {
  b.ball('#5f97a6', 1.5, 0, 0, 0, { s: [1.5, .78, .98], c2: '#f3e6cb', hi: 40 }).ball('#6ba5b3', 1.05, 1.35, .02, 0, { s: [1.05, .82, 1.02], c2: '#f3e6cb', hi: 30 });
  for (let i = 0; i < 20; i++) { const a = i * 2.4, x = -1.6 + i * .15; b.ball(i % 3 ? '#79b3bf' : '#4f8494', .13, x, .28 + Math.sin(a) * .2, Math.sign(Math.sin(a)) * (1.36 - Math.abs(x) * .22), { s: [1, 1, .35], lo: 1 }); }
  // Плавники, хвост, спинной гребень из камешков
  b.part('swingX', -2, .05, 0, { sp: 1.1, amp: .5 }, b => { b.ball('#4f8494', .5, -.45, 0, 0, { s: [1.3, .6, .5] }); sd(s => b.ball('#4f8494', .75, -1.1, .25, s * .5, { s: [1, .22, .62], r: [0, s * .6, .35] })); });
  sd(s => b.part('swingZ', .5, -.25, s * 1.4, { sp: 1.3, amp: 1.5 }, b => b.ball('#4f8494', .7, -.15, 0, s * .35, { s: [.75, .2, 1], r: [s * .3, -s * .4, 0] })));
  // Лицо: сонные глаза, мшистые брови, длинные усы
  sd(s => { b.ball('#fff', .24, 2.0, .3, s * .72, { q: .15 }).ball('#33204a', .17, 2.11, .29, s * .8, { q: .08 }).ball('#fff', .055, 2.2, .37, s * .88, { g: .6 }).ball('#5a8f9d', .255, 1.98, .38, s * .71, { s: [1.05, .72, 1.05], r: [0, 0, -.2] }).ball('#ff9db6', .2, 2.12, -.08, s * .8, { s: [.5, .55, .8] }); for (let i = 0; i < 4; i++) b.ball(i % 2 ? '#8fbf6a' : '#6fa858', .14, 1.95 + i * .04, .64 - Math.abs(i - 1.5) * .03, s * (.5 + i * .13), { s: [1, .75, 1], q: 1 }); b.tube('#e9e0c8', [[2.3, -.12, s * .35], [2.6, -.3, s * .7], [2.5, -.55, s * 1.05], [2.75, -.62, s * 1.3]], .05); });
  b.tor('#3f5f74', .26, .035, 2.36, .02, 0, { arc: Math.PI, r: [0, R, Math.PI] });
  // Островок: песок, трава, домик, дерево с качелями, фонарик
  b.ball('#e9cf98', 1.05, -.25, .92, 0, { s: [1.28, .3, .92] }).ball('#86c46a', .98, -.25, 1.04, 0, { s: [1.22, .28, .88], c2: '#5f9f55', q: 1 });
  ring(16, (a, i) => b.cone(i % 2 ? '#9ad67a' : '#6fb45c', .05, .2, -.25 + Math.cos(a) * 1.02, 1.1, Math.sin(a) * .72, { t: .01, r: [Math.sin(a) * .5, 0, -Math.cos(a) * .5], b: .01 }));
  b.box('#fff3dc', .62, .5, .56, .2, 1.5, .08, { b: .05 }).box('#8a5a3a', .05, .32, .2, .52, 1.42, .12, { b: .02 }).ball('#ffcf5a', .025, .55, 1.42, .18).box('#ffd76a', .2, .18, .04, .2, 1.56, .36, { b: .01, g: 1.8 }).box('#ffd76a', .2, .18, .04, .2, 1.56, -.2, { b: .01, g: 1.8 }); sd(s => b.box('#d9624f', .78, .07, .5, .2, 1.88, .08 + s * .19, { r: [s * .75, 0, 0], b: .03 })); b.box('#fff3dc', .56, .26, .26, .2, 1.74, .08, { r: [R / 2, 0, 0], b: .02 }).box('#a86e5a', .12, .32, .12, .02, 2.05, .2, { b: .02 });
  b.tube('#8a5f3c', [[-.75, 1.15, -.1], [-.82, 1.7, -.1], [-.7, 2.3, -.05]], .1).tube('#8a5f3c', [[-.8, 1.8, -.1], [-1.1, 2.1, .05], [-1.25, 2.2, .1]], .05); for (const [x, y, z, r, c] of [[-.7, 2.65, -.05, .52, '#7cc46a'], [-1.1, 2.45, .15, .36, '#68b25c'], [-.35, 2.5, .1, .34, '#8fd277'], [-.75, 2.5, -.4, .36, '#68b25c'], [-.65, 2.98, 0, .3, '#9bdc82']]) b.ball(c, r, x, y, z, { q: 1, w: .12 }); for (const [x, y, z] of [[-.4, 2.6, .42], [-1, 2.75, .4], [-.15, 2.4, .25], [-1.3, 2.35, .35], [-.7, 2.45, .48]]) b.ball('#ff6f7a', .07, x, y, z);
  b.part('swingX', -1.18, 2.15, .1, { sp: 1.6, amp: .8 }, b => b.cap('#e9e0c8', .012, .6, 0, -.32, -.12).cap('#e9e0c8', .012, .6, 0, -.32, .12).box('#c98a58', .14, .04, .34, 0, -.66, 0, { b: .01 }));
  b.cyl('#6b4a5a', .025, .03, .55, .75, 1.15, -.4).ball('#ffd98a', .09, .75, 1.76, -.4, { g: 2 }); ring(5, (a, i) => b.ball(['#ff9db6', '#fff', '#ffd76a'][i % 3], .05, -.2 + Math.cos(a) * .5 + .3, 1.3, .55 + Math.sin(a) * .1, { lo: 1 }));
  b.light(.2, 1.7, .6, 1);
});
// Место в озере: зимой вокруг неё полынья, летом просто вода
const P = { x: 46.7, z: -12.5 }, day = () => new Date().toDateString();
class Elder {
  constructor(I, fresh) {
    this.I = I; const g = this.g = instance(model('fi_ostrov')); I.root.add(g); g.scale.setScalar(.95); const b = new Build({ ao: 0 }); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, r = 3.02 + (i * 7 % 5) * .09; b.ball('#f4f9ff', .26 + (i * 5 % 7) * .035, Math.cos(a) * r, .02, Math.sin(a) * r, { s: [1.2 + (i % 3) * .3, .42, .9], r: [0, -a, 0], n: 1 }); }
    const w = this.hole = new T.Group(), disc = new T.Mesh(new T.CircleGeometry(3.05, 48).rotateX(-R), new T.MeshStandardMaterial({ color: '#2f6fa8', roughness: .12 })); disc.receiveShadow = true; w.add(disc, new T.Mesh(b.geo(), CLAY)); w.position.set(P.x, LAKE.y + .025, P.z); I.root.add(w);
    this.so = I.solid(P.x, P.z, 2.7, LAKE.y - 2, LAKE.y + 3); this.k = fresh ? 0 : 1; this.a = .6; this.l = I.lamp(P.x, LAKE.y + 1.5, P.z, 1.2, '#ffd08a'); this.act = I.act({ x: P.x, y: LAKE.y, z: P.z, r: 8, rad: 3, vis: 1, name: 'Рыба-остров', label: 'Поговорить', fn: () => this.talk() }); this.season(I.sw); if (fresh) I.W.fx.sparkle(P.x, LAKE.y + 1, P.z, 60, '#bff4ff', 2);
  }
  season(w) { this.hole.visible = !!w; this.act.y = LAKE.y + (w ? 0 : .3); }
  tick(dt, t) {
    const W = this.I.W, far = Math.hypot(W.tgt.x - P.x, W.tgt.z - P.z) > 46 + W.dist; this.g.visible = !far; if (far) return; this.k = Math.min(1, this.k + dt / 5); const k = 1 - (1 - this.k) ** 3, h = W.pos(), near = Math.hypot(h.x - P.x, h.z - P.z) < 9, want = near ? Math.atan2(-(h.z - P.z), h.x - P.x) : this.a + .5; let e = want - this.a; e = Math.atan2(Math.sin(e), Math.cos(e)); this.a += Math.max(-.22, Math.min(.22, near ? e : .12)) * dt; if (!near) this.a %= 6.283;
    this.g.position.set(P.x + Math.sin(t * .23) * .22, LAKE.y - .42 - (1 - k) * 3.4 + Math.sin(t * .8) * .07, P.z + Math.cos(t * .19) * .22); this.g.rotation.set(Math.sin(t * .6) * .025, this.a, Math.sin(t * .7) * .025); animate(this.g, t);
    if (Math.random() < dt * .9) { const c = Math.cos(this.a), s = Math.sin(this.a); W.fx.emit({ x: this.g.position.x - .05 * c + .2 * s, y: this.g.position.y + 2.2, z: this.g.position.z + .05 * s + .2 * c, vy: .5, sw: .2, life: 2.2, s0: .12, s1: .5, sp: 'puff', c: '#ffffff', a: .5 }); } if (Math.random() < dt * .5) W.fx.emit({ x: P.x, y: LAKE.y + .09, z: P.z, s0: 3, s1: 6, life: 2, sp: 'ring', c: '#dff6ff', a: .4, r: 0 });
  }
  say(t, o, f) { const W = this.I.W, h = W.pos(), a = Math.atan2(h.x - P.x, h.z - P.z), e = a + .55 - W.yaw; W.tyaw = W.yaw + Math.atan2(Math.sin(e), Math.cos(e)); W.hero.a = a + Math.PI; W.hero.tx = W.hero.x; W.hero.ty = W.hero.y; W.hero.then = null; W.keys = {}; W.td0 = W.td0 ?? W.tdist; W.tdist = Math.min(W.tdist, 11); document.querySelector('#nav').hidden = true; UI.closable = true; UI.tk = { n: { n: 'Рыба-остров' }, id: 'm:fi_ostrov', r: { t, o, f }, i: 0 }; UI.open = 'talk'; UI.say(); UI.voice('ostrov'); }
  // Раз в день приносит что-нибудь со дна
  talk() {
    const S = D('S'); if (D('Visit').on) return this.say(['Мммм… Гость… Хорошо… Гостям тут рады…']); const o = S.isl.of ||= {}; if (!o.met) { o.met = 1; D('save')(); return this.say(['Мммм… Доброе утро… Или уже век прошёл?..', 'Какое тихое озеро… Останусь… В домике как раз кто-то чай поставил…', 'Приходи каждый день… Я буду доставать тебе со дна всякое…']); }
    if (o.d !== day()) { o.d = day(); o.n = (o.n || 0) + 1; const c = 80 + Math.floor(Math.random() * 9) * 10; S.coins += c; D('addTo')('ing', 'fish', 3); S.joy = Math.min(100, S.joy + 5); D('save')(); UI.hud(); D('Sound').play('good'); this.I.W.fx.sparkle(P.x, LAKE.y + 2, P.z, 30, '#ffe08a', 1.6); return this.say([pick(['Мммм… Нашла кое-что, пока спала…', 'Держи… Лежало на дне триста лет…', 'Это прилипло к плавнику… Тебе нужнее…']), `Подарок со дна: ${c} монет и три рыбки для кухни.`]); }
    this.say([pick(['Мммм… Сегодня всё отдала… Завтра ещё поищу…', 'Дерево опять цветёт… Щекотно…', 'Я однажды спала так долго, что на мне построили дом… Не жалуюсь…', 'Ты быстро бегаешь… Я тоже… Просто очень медленно…'])]);
  }
}
Isle.prototype.elder = function (fresh) { if (this.eld || !D('isl')('fish').ostrov) return; this.eld = new Elder(this, fresh); if (fresh) setTimeout(() => UI.banner('Хрустальное озеро', 'Рыба-остров поселилась здесь', 'Загляни в гости, она приносит подарки со дна'), 900); };
