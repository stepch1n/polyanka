// Новогодняя полночь по часам устройства: жители приходят на полянку, отсчёт и большой салют
import { T, U, Engine } from './engine.js';
import { Parts, N } from './fx.js';
import { ground, lerp } from './terrain.js';
const D = n => window.eval(n), rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, pick = a => a[Math.random() * a.length | 0];
const COL = ['#ff7f9f', '#ffd34d', '#8fd4ff', '#a7f0c4', '#c9a8ff', '#ff9d5c', '#ff5f7a', '#7dffe0'], DUR = 92, GAP = 1800; // после полуночи жители ещё полчаса гуляют на полянке
const pts = (txt, n) => { const c = document.createElement('canvas'); c.width = 420; c.height = 130; const g = c.getContext('2d'); g.font = '900 120px ui-rounded,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 210, 70); const d = g.getImageData(0, 0, 420, 130).data, o = []; for (let y = 0; y < 130; y += 5) for (let x = 0; x < 420; x += 5) if (d[(y * 420 + x) * 4 + 3] > 120) o.push([(x - 210) / 10, (65 - y) / 10]); while (o.length > n) o.splice(Math.random() * o.length | 0, 1); return o; };
const HEART = Array.from({ length: 70 }, (_, i) => { const a = i / 70 * TAU; return [16 * Math.sin(a) ** 3 / 3.4, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 3.4]; });
const STAR = Array.from({ length: 70 }, (_, i) => { const k = i / 7, a = Math.floor(k), f = k - a, P = q => { const r = q % 2 ? 2.1 : 5, b = q / 10 * TAU; return [Math.sin(b) * r, Math.cos(b) * r]; }, p = P(a), q = P(a + 1); return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; });
export const Party = {
  off: 0, st: null, t: 0,
  init(I) { this.I = I; this.W = I.W; window.Party = this; },
  now() { return Date.now() + this.off; },
  // Полночь, ближайшая к этому моменту: в новогоднюю ночь это 1 января
  when() { const d = new Date(this.now()), y = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(), m = new Date(y, 0, 1).getTime(); return { y, left: (m - this.now()) / 1000 }; },
  seen(y) { return D('isl')('ny')[y]; },
  ready() { return !window.Fly?.on && D('S').char && !D('UI').open && !D('Games').active && !this.W.edit && !this.W.hero.fly && !D('UI').ph; },
  tick(dt, t) {
    if (this.fx) this.fx.tick(dt);
    this.ck = (this.ck || 0) - dt; if (this.ck <= 0) { this.ck = .2; this.check(); }
    if (this.st) this.crowd(dt, t); if (this.st === 'show') this.show(dt, t);
    if (this.fl > .01) { const L = this.W.L; this.fl *= Math.exp(-dt * 3.2); L.sky.color.lerp(this.fc, Math.min(.75, this.fl)); L.sky.intensity += this.fl * 1.3; }
  },
  check() {
    if (D('Visit').on) return; const { y, left } = this.when(), UI = D('UI'); if (!D('S').char) return; const late = left <= 0 && left > -7 * 86400 && !this.seen(y);
    if (!this.st && !this.seen(y) && (left < 600 && left > 0 || late) && this.ready()) this.gather(y, late);
    if (left > 0 && left < 600) { UI.clock(left); if (!this.st && left < 60 && !this.told) { this.told = 1; UI.toast('Скоро полночь! Возвращайся на полянку'); } } else UI.clock(null);
    if (this.st === 'wait' && !this.late && left > 0 && left < 11.5 && this.ready()) this.stage();
    if (this.st === 'wait' && this.late && this.t > 5 && this.ready()) { this.stage(); this.c0 = performance.now() + 10800; this.st = 'count'; this.late = 0; this.own = 1; }
    else if (this.st === 'wait' && !this.late && left <= 0 && this.ready()) { this.stage(); this.start(); }
    if (this.st === 'count') { const l = this.own ? (this.c0 - performance.now()) / 1000 : left, k = Math.ceil(l); if (l <= 0) this.start(); else if (k <= 10 && k !== this.k) { this.k = k; UI.big(k); Sound.play('tap'); Sound.tone(k > 3 ? 523 : 659, .5, 'triangle', .1); } }
    if (this.st === 'after' && performance.now() > this.end) this.leave();
  },
  // Свободное место на полянке: не внутри расставленных вещей
  spot(x, z) { const free = (a, b) => ![...this.W.its.values()].some(e => !e.i.pet && !e.i.flat && Math.hypot(e.g.position.x - a, e.g.position.z - b) < Math.max(e.sz.x, e.sz.z) * e.p.s * .5 + .5); for (let r = 0; r < 9; r += .8) for (let k = 0; k < (r ? 10 : 1); k++) { const a = x + Math.cos(k * .628) * r, b = z + Math.sin(k * .628) * r * .6; if (free(a, b) && Math.abs(a) < 19 && b > -9 && b < 16) return [a, b]; } return [x, z]; },
  gather(y, late) {
    const I = this.I; this.y = y; this.late = late; this.st = 'wait'; this.t = 0; this.k = 99; const n = I.npcs.length; if (!this.fx) { this.fx = new Parts(6500); this.W.scene.add(this.fx.m); }
    this.home = I.npcs.map((o, i) => { const s = { o, x: o.x, y: o.y, z: o.z, a: o.a, act: { x: o.act.x, y: o.act.y, z: o.act.z }, so: I.solids.filter(q => Math.hypot(q.x - o.x, q.z - o.z) < .05 && q.r < 1.5) }; s.r0 = s.so.map(q => q.r); s.so.forEach(q => q.r = -9);
      const row = i % 2, k = (i - (n - 1) / 2) / n, [tx, tz] = this.spot(k * 25 + (Math.abs(k) < .09 ? 3.4 * (k < 0 ? -1 : 1) : 0), 5.5 - row * 3 - Math.abs(k) * 3), a = Math.atan2(tx, tz + 3); s.to = [tx, tz]; o.x = tx + Math.sin(a) * rnd(13, 20) * (Math.abs(tx) < 4 ? 1 : 1); o.z = Math.min(26, tz + 12 + Math.random() * 7); o.x = tx * 1.5 + (tx < 0 ? -7 : 7); o.y = ground(o.x, o.z); o.dl = Math.random() * 2.5; return s; });
    const S = D('S'); if (!S.night) { S.night = 1; this.W.ambient(); D('UI').hud(); } if (!D('UI').open) D('UI').banner('Новогодняя ночь', 'Все собираются на полянке', late ? '' : 'Скоро полночь');
  },
  // Жители идут на места, а потом смотрят в небо и радуются
  crowd(dt, t) {
    this.t += dt; const show = this.st === 'show', I = this.I; for (const s of this.home) { const o = s.o, d = Math.hypot(s.to[0] - o.x, s.to[1] - o.z); o.mv = 0; if (this.t > o.dl && d > .12) { const v = Math.min(d, dt * 3.4); o.a = Math.atan2(s.to[0] - o.x, s.to[1] - o.z); o.ca = o.a; o.x += (s.to[0] - o.x) / d * v; o.z += (s.to[1] - o.z) / d * v; o.mv = 1; } else if (this.st !== 'go') { o.a = Math.PI + o.x * .02; o.up = show || this.st === 'count' ? 1 : 0; if (show && Math.random() < dt * .22) { o.hap = 1.4; } } o.y = this.W.gy(o.x, o.z); o.act.x = o.x; o.act.y = o.y; o.act.z = o.z; if (o.b) o.b.g.position.set(o.x, o.y, o.z); }
    if (this.st === 'go' && this.t > 7) this.reset();
  },
  stage() {
    const W = this.W, h = W.hero, UI = D('UI'); this.st = 'count'; if (h.sit) W.unsit(); const [x, z] = this.spot(0, 7); for (const s of this.home) { const o = s.o; if (Math.hypot(o.x - s.to[0], o.z - s.to[1]) > 4) { o.x = s.to[0]; o.z = s.to[1]; } }
    UI.fade(() => { h.room = 0; h.pl = null; h.x = h.tx = x * 50 + 1400; h.y = h.ty = z * 50 + 950; h.alt = ground(x, z); h.vy = 0; h.air = 0; h.then = null; h.a = Math.PI; W.keys = {}; W.free = false; this.cam = 1; UI.show(false); $('#tools').hidden = true; document.body.classList.add('cine'); this.hide(1); }); UI.cine(() => this.stop());
  },
  hide(on) { for (const e of this.W.its.values()) { const p = e.g.position, tall = e.sz.y * e.p.s; e.g.visible = !(on && p.z > 8 && Math.abs(p.x) < 6 + (p.z - 8) * .5 && tall > 1) && !(on && p.z > 20); } },
  start() { this.st = 'show'; this.T = 0; this.nx = 0; this.done = {}; D('isl')('ny')[this.y] = 1; save(); D('UI').greet(`С ${this.y} годом!`); Sound.play('win'); if (window.Music) Music.gm = 'wish'; this.W.happy = performance.now() + 6000; },
  show(dt) {
    const T0 = this.T, S = this.T += dt, at = (s, f) => { if (!this.done[s] && S >= s) { this.done[s] = 1; f(); } };
    if (S < 72 && !(S > 11.2 && S < 18)) { this.nx -= dt; if (this.nx < 0) { this.nx = S < 14 ? .75 : S < 45 ? rnd(.5, 1.1) : rnd(.35, .7); this.shell(); if (Math.random() < .3) this.shell(); } }
    at(.2, () => { for (let i = -3; i <= 3; i++) this.shell(i * 11, 30 - Math.abs(i) * 2, 'peony'); });
    at(13, () => this.shell(0, 34, 'text')); at(26, () => { this.shell(-17, 32, 'heart', '#ff6f94'); this.shell(17, 32, 'heart', '#ff9db6'); }); at(38, () => { for (let i = -2; i <= 2; i++) this.shell(i * 13, 36 - Math.abs(i) * 3, 'willow'); }); at(50, () => { this.shell(0, 35, 'star', '#ffd34d'); this.shell(-22, 28, 'ring'); this.shell(22, 28, 'ring'); });
    for (let i = 0; i < 26; i++) at(74 + i * .28, () => { this.shell(rnd(-34, 34), rnd(24, 42)); this.shell(rnd(-34, 34), rnd(24, 42)); }); at(82, () => { this.shell(0, 36, 'text'); for (let i = -4; i <= 4; i++) if (i) this.shell(i * 9, 25, 'willow'); });
    if (S > DUR) this.stop();
  },
  // Ракета взлетает со склона горы и раскрывается
  shell(x = rnd(-32, 32), y = rnd(24, 41), kind, c = pick(COL)) {
    kind ||= pick(['peony', 'peony', 'peony', 'chrys', 'ring', 'willow', 'palm', 'two', 'crackle', 'heart', 'star']); const z = rnd(-50, -38) + (kind === 'text' ? 0 : 0), x0 = x * .8, y0 = 8, d = rnd(1, 1.25), f = this.fx; let k = 0; const tm = setInterval(() => { k += .033 / d; if (k >= 1) { clearInterval(tm); this.boom(x, y, z, kind, c); return; } if (document.hidden) return; const u = 1 - (1 - k) ** 2; f.emit({ x: lerp(x0, x, u), y: lerp(y0, y, u), z, vx: rnd(-.4, .4), vy: rnd(-2, -.5), life: .55, s0: .75, s1: .1, sp: 'dot', c: '#ffdf9a', k: 2.6, add: 1 }); }, 33); if (Math.random() < .45 && Sound.on) this.whoosh();
  },
  boom(x, y, z, kind, c) {
    const f = this.fx, c2 = pick(COL), R = kind === 'text' ? 1 : rnd(.9, 1.25), dot = (vx, vy, vz, o = {}) => f.emit({ x, y, z, vx, vy, vz, g: 2.4, dr: 1.15, life: rnd(1.9, 2.8), s0: 1.45, s1: .3, sp: 'dot', c, k: 2.7, add: 1, fin: .02, ...o }), sph = (n, v, o) => { for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + .5) / n, a = i * 2.39996, s = Math.sqrt(1 - u * u), q = v * rnd(.92, 1.06) * R; dot(Math.cos(a) * s * q, u * q, Math.sin(a) * s * q, typeof o === 'function' ? o(i) : o); } };
    this.fc = new T.Color(c); this.fl = Math.min(1.1, (this.fl || 0) + (kind === 'text' ? .9 : .5)); f.emit({ x, y, z, life: .35, s0: 4, s1: 10, sp: 'dot', c: '#fff4dc', k: 1.2, add: 1, a: .6, fin: .05 }); this.bang();
    if (kind === 'peony') sph(150, 16.5, i => ({ c: i % 4 ? c : '#fff' })); if (kind === 'chrys') { sph(120, 17, { dr: 1, life: 2.8, tw: 1 }); sph(80, 9, { c: c2 }); } if (kind === 'two') { sph(140, 17, {}); sph(80, 9, { c: c2, s0: 1.6 }); }
    if (kind === 'ring') { const tl = rnd(-.6, .6); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, q = 13; dot(Math.cos(a) * q, Math.sin(a) * q * Math.sin(1 + tl), Math.sin(a) * q * Math.cos(1 + tl)); } sph(34, 5, { c: c2 }); }
    if (kind === 'willow') sph(140, 11.5, () => ({ c: '#ffcf70', g: 4.2, dr: .8, life: rnd(3, 4.4), s0: 1.05, s1: .1, tw: 1, k: 2.2 })); if (kind === 'palm') for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; for (let j = 0; j < 8; j++) { const q = 6 + j * 1.15; dot(Math.cos(a) * q, 5 + j * .5, Math.sin(a) * q * .6, { g: 5, s0: 1.8 - j * .1, c: j > 5 ? '#fff' : c }); } }
    if (kind === 'crackle') { sph(60, 12, {}); setTimeout(() => { for (let i = 0; i < 90; i++) { const a = rnd(0, TAU), r = rnd(2, 9); f.emit({ x: x + Math.cos(a) * r, y: y - 1.5 + Math.sin(a) * r, z: z + rnd(-4, 4), life: rnd(.25, 1.1), s0: rnd(.8, 1.7), s1: 0, sp: 'glint', c: '#fff3cf', k: 2.8, add: 1, fin: .3 }); } for (let i = 0; i < 6; i++) Sound.tone(rnd(1800, 3600), .04, 'square', .012, i * .06 + Math.random() * .04); }, 850); }
    const shape = P => P.forEach(([a, b]) => dot(a * 3.1, b * 3.1 + .9, rnd(-.2, .2), { g: .9, dr: 1.7, life: 3, s0: 1.35 })); if (kind === 'heart') shape(HEART); if (kind === 'star') shape(STAR);
    if (kind === 'text') pts(String(this.y), 420).forEach(([a, b]) => dot(a * 2.3, b * 2.3 + .5, 0, { g: .25, dr: 1.9, life: 5.4, s0: .85, s1: .45, c: a < -10 ? '#ff8fae' : a < 0 ? '#ffd34d' : a < 10 ? '#8fe8c8' : '#9fc8ff', k: 2.4 }));
  },
  // Звуки салюта: свист и мягкий далёкий хлопок
  nz() { const a = Sound.ac; if (!this.nb) { this.nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(); s.buffer = this.nb; s.loop = true; return s; },
  bang() { const a = Sound.ac; if (!Sound.on || a?.state !== 'running') return; const n = performance.now(); if (n - (this.lb || 0) < 90) return; this.lb = n; const t = a.currentTime + .12, s = this.nz(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(90, t + .7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1); s.connect(f).connect(g).connect(Sound.out); s.start(t); s.stop(t + 1.2); Sound.tone(62, .5, 'sine', .13, .12); },
  whoosh() { const a = Sound.ac; if (!Sound.on || a?.state !== 'running') return; const t = a.currentTime, s = this.nz(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'bandpass'; f.Q.value = 9; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(2300, t + 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .3); g.gain.linearRampToValueAtTime(0, t + 1); s.connect(f).connect(g).connect(Sound.out); s.start(t); s.stop(t + 1.05); },
  // Кино-камера: полянка с жителями внизу, гора и небо над ними
  camera(c, t) { if (!this.cam) return 0; const h = this.W.hero, x = (h.x - 1400) / 50, z = (h.y - 950) / 50, g = ground(x, z), w = innerWidth / innerHeight < 1.2 ? 1.35 : 1; c.fov = 47; c.updateProjectionMatrix(); c.position.set(x + Math.sin(t * .11) * 1.6, g + 5.4, z + 19 * w); c.lookAt(x * .7, g + 5.4 + 19 * .135, z); return 1; },
  stop() { if (this.st === 'count') { this.st = 'wait'; if (this.own) { D('isl')('ny')[this.y] = 1; } } if (this.st === 'show') { this.st = 'after'; this.end = performance.now() + GAP * 1000; } if (this.st === 'wait') { this.st = 'after'; this.end = performance.now() + 60000; D('isl')('ny')[this.y] = 1; } this.view(); save(); },
  view() { const W = this.W; this.cam = 0; W.camera.fov = W.fov; W.camera.updateProjectionMatrix(); document.body.classList.remove('cine'); this.hide(0); D('UI').cine(null); D('UI').show(true); D('UI').hud(); D('UI').nav(); if (window.Music) Music.game(null); W.tdist = W.D0; W.center(W.hero.x, W.hero.y); },
  leave() { this.st = 'go'; this.t = 0; for (const s of this.home) { const x = s.to[0]; s.to = [x * 1.6 + (x < 0 ? -9 : 9), Math.min(27, s.to[1] + 15)]; s.o.dl = Math.random() * 2; s.o.up = 0; } },
  reset() { for (const s of this.home) { const o = s.o; Object.assign(o, { x: s.x, y: s.y, z: s.z, a: s.a, mv: 0, up: 0 }); Object.assign(o.act, s.act); s.so.forEach((q, i) => q.r = s.r0[i]); if (o.b) o.b.g.position.set(o.x, o.y, o.z); } this.st = null; }
};
