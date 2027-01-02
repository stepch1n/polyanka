// Подземелье: правила боя без картинки. Здесь только числа, поэтому баланс можно проверять сотнями походов без браузера.
// Каждый игрок сам считает своё здоровье и свои удары, чудовищами управляет первый. Игроков может быть до четырёх
import { AREA, DOOR, CAMP, CHEST, LEVER, PACK, SONG, DARK, STONE, PLATE, SOCK, LAMP0, VALVE, sdf } from './dun-map.js';
import { CLS, SKILL, ATTACK, ATKUP, PASSIVE, RELIC, HARD, lock, spec, slotOf } from './dun-skill.js';
export { CLS, SKILL, ATTACK };
const TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), hy = Math.hypot, dA = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), r0 = v => Math.round(v * 10), sin = Math.sin, cos = Math.cos;
// ---------- Чудовища ----------
// at: удары [вид, дальность, перезарядка]; keep: держится на расстоянии; front: какую часть урона спереди пропускает панцирь; xp: опыт
export const MOB = {
  bug: { n: 'Колючка', hp: 48, sp: 3.9, r: .7, at: [['bite', 2.1, 1.7]], xp: 6 },
  spore: { n: 'Споровик', hp: 50, sp: 2.6, r: .7, at: [['lob', 9, 2.9]], keep: 5.5, xp: 8 },
  horn: { n: 'Камнерог', hp: 190, sp: 2.7, r: 1.1, at: [['rush', 8.5, 3.6], ['stomp', 3, 5]], big: 1, xp: 24 },
  ivy: { n: 'Лоза', hp: 100, sp: 0, r: .8, at: [['spit', 13, 2.4, 3]], big: 1, xp: 13 },
  moth: { n: 'Моль-знахарка', hp: 74, sp: 3.4, r: .6, at: [['mend', 99, 2.6]], keep: 8, xp: 14 },
  hop: { n: 'Прыгун', hp: 54, sp: 3, r: .7, at: [['leap', 7.5, 3]], keep: 3, xp: 9 },
  wisp: { n: 'Блуждающий огонёк', hp: 46, sp: 3.2, r: .55, at: [['orbs', 10, 3.3, 8]], keep: 6, fly: 1, xp: 10 },
  shell: { n: 'Панцирник', hp: 130, sp: 2.5, r: .95, at: [['bash', 3, 2.4]], big: 1, front: .25, turn: 2.2, xp: 20 },
  hush: { n: 'Шептунья', hp: 110, sp: 2.5, r: .7, at: [['hush', 13, 7.5], ['spit', 11, 2.6, 1]], keep: 7, xp: 20 },
  coal: { n: 'Уголёк', hp: 30, sp: 4.6, r: .5, at: [['pop', 1.9, 9]], xp: 5 },
  mace: { n: 'Молотобоец', hp: 200, sp: 2.5, r: 1.05, at: [['smash', 4, 3.2]], big: 1, xp: 26 },
  bite: { n: 'Кусака', hp: 420, sp: 3.6, r: 1, at: [['bite2', 2.6, 1.5], ['leap', 8, 4]], big: 1, xp: 50 },
  stump: { n: 'Ворчун, старый пень', hp: 2300, sp: 2.1, r: 1.8, boss: 1, big: 1, xp: 130 },
  crab: { n: 'Хозяйка омута', hp: 2100, sp: 2, r: 2, boss: 2, big: 1, front: .4, turn: 1.5, xp: 130 },
  smith: { n: 'Мастер Горн', hp: 2500, sp: 2.2, r: 1.8, boss: 3, big: 1, xp: 130 },
  king: { n: 'Терновый Король', hp: 8200, sp: 2.3, r: 2, boss: 4, big: 1, xp: 0 },
  heart: { n: 'Терновое сердце', hp: 300, sp: 0, r: 1, big: 1, still: 1, xp: 0 },
  cage: { n: 'Клетка из терна', hp: 95, sp: 0, r: 1, big: 1, still: 1, xp: 0 },
  mush: { n: 'Гриб-хлопушка', hp: 70, sp: 0, r: .8, big: 1, still: 1, xp: 0 },
  shade: { n: 'Тень Короля', hp: 210, sp: 0, r: 1.3, big: 1, still: 1, xp: 0 },
  crack: { n: 'Треснувшая стена', hp: 90, sp: 0, r: 1.3, big: 1, still: 1, xp: 0 }
};
export const MK = Object.keys(MOB);
// Удары чудовищ: форма на земле, сколько она видна до удара, урон. Видно всегда дольше, чем нужно, чтобы отойти
export const ATK = {
  bite: { s: 'cone', T: .75, r: 2.7, w: .75, d: 13 }, bite2: { s: 'cone', T: .8, r: 3.4, w: .9, d: 24 }, bash: { s: 'cone', T: .95, r: 3.6, w: .9, d: 20 }, smash: { s: 'cone', T: 1.2, r: 5, w: .8, d: 27, pool: 1 }, slam: { s: 'cone', T: 1.2, r: 6.4, w: .85, d: 27 }, claw: { s: 'cone', T: 1.25, r: 7, w: 1.05, d: 27 },
  lob: { s: 'circ', T: 1.2, r: 2, d: 16 }, leap: { s: 'circ', T: .95, r: 2.3, d: 17, jump: 1 }, pop: { s: 'circ', T: .85, r: 2.8, d: 22, die: 1 }, stomp: { s: 'circ', T: 1.1, r: 4.2, d: 23 }, rose: { s: 'circ', T: 1.35, r: 2.5, d: 20 }, burst: { s: 'circ', T: 1, r: 5.5, d: 32 }, trap: { s: 'circ', T: 1.4, r: 2.2, d: 6, hold: 1 }, ember: { s: 'circ', T: 1.25, r: 2.2, d: 14, pool: 1 },
  rush: { s: 'line', T: 1.1, r: 11, w: 1.25, d: 26 }, roll: { s: 'line', T: .95, r: 15, w: 1.7, d: 28 }, lash: { s: 'line', T: 1.15, r: 17, w: 1.15, d: 22 }, root: { s: 'line', T: 1.2, r: 15, w: 1.05, d: 20 }, sweep: { s: 'line', T: 1.5, r: 28, w: 1, d: 15 },
  quake: { s: 'ring', T: 1.5, r: 9, w: 3.6, d: 22 }, wave: { s: 'ring', T: 1.3, r: 17, w: 5, d: 24 },
  spit: { s: 'bolt', T: .5, d: 11, v: 7.5, f: .3 }, orbs: { s: 'bolt', T: .7, d: 11, v: 4.6, f: 0 }, spray: { s: 'bolt', T: .35, d: 12, v: 6, f: 0 },
  hush: { s: 'cast', T: 2.8, r: 14, d: 30 }, flood: { s: 'safe', T: 3.7, r: 99, d: 62 }, storm: { s: 'safe', T: 3.7, r: 99, d: 70 }
};
export const AK = Object.keys(ATK);
// Длящиеся опасности: лучи по кругу, идущая стена с проходом, лужа, сжимающийся круг
export const HZ = ['beam', 'wall', 'pool', 'ring'];
// Здоровье чудовищ и боссов при одном, двух, трёх и четырёх игроках. Чудовищ для двоих ещё и больше, это записано в стаях. Сложности на будущее
export const CNT = [0, 1, 1.5, 1.9, 2.3], BCNT = [0, 1.05, 1.95, 2.8, 3.7], DIFF = [{ hp: 1, d: 1 }, { hp: 1.35, d: 1.3 }, { hp: 1.75, d: 1.65 }, { hp: 2.3, d: 2.1 }];
// ---------- Опыт ----------
const px = L => L.reduce((a, k) => a + MOB[k].xp, 0), packXp = p => px(p.s) * (p.el ? 1.6 : 1), TOT = PACK.reduce((a, p) => a + packXp(p), 0) + 390 + MOB.bite.xp;
export const LMAX = 13, NEED = Array.from({ length: LMAX + 1 }, (_, n) => n < 2 ? 0 : Math.round(TOT * ((n - 1) / (LMAX - 1.15)) ** 1.22)), lvOf = xp => { let n = 1; while (n < LMAX && xp >= NEED[n + 1]) n++; return n; };
// Очки: три на старте, по одному за уровень и за находки
export const points = (xp, bp) => 2 + lvOf(xp) + bp;
const BOSSAT = [5, 9, 13, 16], BK = ['stump', 'crab', 'smith', 'king'], B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', e1 = v => B64[cl(Math.round(v), 0, 63)], e2 = v => { v = cl(Math.round(v), 0, 4095); return B64[v >> 6] + B64[v & 63]; }, d1 = c => B64.indexOf(c), d2 = (s, i) => d1(s[i]) * 64 + d1(s[i + 1]);
// Сухие места при потопе и буре: их видно заранее, у каждого раза свои
export const spots = (bs, s) => { const A = AREA[bs], a = s * .37, r = A.r * .56; return [0, 1, 2].map(i => [A.x + sin(a + i * 2.1) * r, A.z + cos(a + i * 2.1) * r, 2.5]); };
export class Core {
  constructor(o) { Object.assign(this, { host: 1, diff: 0, P: [], M: [], A: [], B: [], E: [], Z: [], H: [], O: [], t: 0, id: 1, sq: 1, out: [], wipes: 0, xp: 0, bp: 0, cp: 0, bs: -1, ev: () => {}, L: [], rn: null, pk: PACK.map(() => 0), dr: DOOR.map(() => 0), ch: CHEST.map(() => 0), cs: CAMP.map((_, i) => i ? 0 : 1), bk: [0, 0, 0, 0], va: [0, 0] }, o); let s = (o.seed || 7) >>> 0 || 1; this.seed = s; this.rnd = () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // food: бонусы от еды с острова
  add(c, mine = 1, food = {}) { const q = CLS[c], p = { i: this.P.length, c, mine, x: 0, z: 0, a: Math.PI, hp: q.hp, mx: q.hp, sh: 0, sht: 0, dn: 0, cd: Array(10).fill(0), dcd: 0, inv: 0, lv: 1, B: new Set(), R: [], eq: [[-1, -1, -1], [-1, -1, -1]], set: 0, bf: {}, food, way: this.two ? 3 : 0, fl: 3, fm: 3, cmb: 0, held: 0, mv: 0, rv: 0, oc: 9, tr: [], st: { d: 0, h: 0, t: 0, dn: 0, k: 0 }, in: {} }; this.P.push(p); this.stat(p); p.hp = p.mx; p.fl = p.fm; return p; }
  // Два набора с переключением есть только на сложном и экстремальном. На лёгком один путь на весь поход
  get two() { return this.diff > 1; }
  choose(p, w) { if (p.way || w !== 1 && w !== 2) return 0; p.way = w; return 1; }
  get live() { return this.P.filter(p => !p.dn && !p.off); }
  get cnt() { return cl(this.P.filter(p => !p.off).length, 1, 4); }
  // Упорство: после каждой неудачи подряд немного легче, победа над боссом его сбрасывает
  get grit() { return Math.min(4, Math.max(0, this.wipes - (this.gw || 0))); }
  get seals() { return this.bk[0] + this.bk[1] + this.bk[2]; }
  // ---------- Сборка ----------
  stat(p) { const s = { dm: 0, hp: 0, arm: CLS[p.c].arm || 0, ms: 0, crit: 0, cdr: 0, dcd: 0, big: 0, cold: 0, leech: 0, refl: 0, heal: 0, kcd: 0, kheal: 0, fury: 0, last: 0, ward: 0, fl: 0, pet: 0, plt: 0 }, sum = q => { for (const k in q) s[k] = (s[k] || 0) + q[k]; }; PASSIVE[p.c].forEach((q, i) => p.B.has(30 + i) && sum(q[2])); for (let i = 34; i < 38; i++) p.B.has(i) && sum(HARD[2]); p.R.forEach(i => RELIC[i] && sum(RELIC[i][2])); sum(p.food || {}); p.S = s; p.up = new Set(ATKUP[p.c].filter((_, i) => p.B.has(27 + i)).map(q => q[2])); p.sp = Array.from({ length: 9 }, (_, a) => p.B.has(a) ? spec(p.c, a, p.B) : null); const k = p.hp / p.mx; p.mx = Math.round(CLS[p.c].hp * (1 + .05 * (p.lv - 1)) * (1 + s.hp)); p.hp = Math.min(p.mx, p.mx * k); p.fm = 3 + s.fl; }
  get pts() { return points(this.xp, this.bp); }
  free1(p) { return this.pts - p.B.size; }
  // Взять узел дерева. Новое умение само встаёт на первое свободное место своей кнопки
  learn(p, i) { if (this.free1(p) < 1 || lock(p.B, i, p.c, p.way)) return 0; p.B.add(i); if (i < 9) { const s = slotOf(i), k = p.eq[0][s] < 0 ? 0 : p.eq[1][s] < 0 ? 1 : -1; if (k >= 0) p.eq[k][s] = i; } this.stat(p); return 1; }
  put(p, set, i) { if (!p.B.has(i) || i > 8 || !this.two) return; p.eq[set][slotOf(i)] = i; }
  forget(p) { if (!this.two) return; p.B.clear(); p.eq = [[-1, -1, -1], [-1, -1, -1]]; p.set = 0; p.bf = {}; this.stat(p); }
  relic(p, i) { if (!RELIC[i] || p.R.includes(i)) return; p.R.push(i); this.stat(p); if (RELIC[i][2].fl) p.fl++; if (RELIC[i][2].hp) p.hp = p.mx; }
  // Три реликвии на выбор, у каждого игрока свои
  offer(p, n) { let s = (this.seed + n * 7919 + p.i * 104729) % 2147483647; const L = RELIC.map((_, i) => i).filter(i => !p.R.includes(i)), R = []; while (R.length < 3 && L.length) { s = (s * 16807 + 11) % 2147483647; R.push(L.splice(s % L.length, 1)[0]); } return R; }
  buff(p, k) { let v = 0; for (const i in p.bf) v += p.bf[i][k] || 0; return v; }
  dm(p) { return (1 + this.grit * .07) * (1 + .065 * (p.lv - 1)) * (1 + p.S.dm + this.buff(p, 'dm') + p.S.fury * (1 - p.hp / p.mx)); }
  arm(p) { return Math.min(.9, 1 - (1 - p.S.arm) * (1 - Math.min(.9, this.buff(p, 'arm'))) * (p.dome > 0 ? .3 : 1)); }
  rate(p, a) { if (a === 9) return ATTACK[p.c][2] / (p.up.has('fast') ? 1.18 : 1) / (1 + this.buff(p, 'as')); return (p.sp[a]?.cd || 1) * (1 - Math.min(.45, p.S.cdr)); }
  level() { const n = lvOf(this.xp); for (const p of this.P) if (p.lv !== n) { const up = n > p.lv; p.lv = n; this.stat(p); if (p.mine && up) { p.hp = Math.min(p.mx, p.hp + p.mx * .35); this.ev('level', { p, n }); } } }
  gain(x) { this.xp += x; this.level(); }
  // ---------- Место ----------
  shutAt(x, z, r) { for (let i = 0; i < DOOR.length; i++) { if (this.dr[i]) continue; const d = DOOR[i], u = (x - d.x) * sin(d.a) + (z - d.z) * cos(d.a), v = (x - d.x) * cos(d.a) - (z - d.z) * sin(d.a); if (Math.abs(u) < .55 + r && Math.abs(v) < d.w + 2) return i + 1; } return 0; }
  free(x, z, r = .45) { if (sdf(x, z) < r) return false; if (this.bs >= 0) { const A = AREA[this.bs]; if (hy(x - A.x, z - A.z) > A.r - r + .2) return false; } for (const o of this.O) if (hy(x - o[0], z - o[1]) < o[2] + r) return false; return !this.shutAt(x, z, r); }
  walk(o, dx, dz, r) { const n = Math.max(1, Math.ceil(hy(dx, dz) / .3)); let hit = 0; for (let i = 0; i < n; i++) { const x = o.x + dx / n, z = o.z + dz / n; if (this.free(x, z, r)) { o.x = x; o.z = z; } else { hit = 1; const a = Math.atan2(dx, dz), l = hy(dx, dz) / n; for (const s of [.5, -.5, 1, -1, 1.45, -1.45]) { const X = o.x + sin(a + s) * l, Z = o.z + cos(a + s) * l; if (this.free(X, Z, r)) { o.x = X; o.z = Z; break; } } } } return hit; }
  clear(s, X, Z, r = .2) { const d = hy(X - s.x, Z - s.z), n = Math.ceil(d / .8); for (let i = 1; i < n; i++) { const x = s.x + (X - s.x) * i / n, z = s.z + (Z - s.z) * i / n; if (sdf(x, z) < r || this.shutAt(x, z, 0)) return 0; } return 1; }
  // ---------- Сообщения второму ----------
  send(...a) { this.out.push([this.sq++, ...a]); if (this.out.length > 60) this.out.splice(0, this.out.length - 60); }
  got(e, i) { const [, k, a, b, c, d, f, g, h] = e, p = this.P[i]; if (!p) return; switch (k) {
    case 1: if (a >= 0 && a <= 9) { const s = { x: b / 10, z: c / 10, a: d / 100, tx: f / 10, tz: g / 10 }; a === 9 ? this.attack(p, s, 0) : p.sp[a] && this.run(p, a, p.sp[a], s, 0); } break;
    case 2: { const m = this.M.find(m => m.id === a); if (m && this.host) this.apply(m, cl(b / 10, 0, 1200), { stun: cl(c / 10, 0, 4), slow: d & 1, taunt: d & 2, ice: d & 4, push: cl(f / 10, -8, 8), dot: cl(g / 10, 0, 30), vul: cl(h || 0, 0, 40) }, i); break; }
    case 3: if (!this.host && AK[a]) this.strike(AK[a], b, c / 10, d / 10, f / 100, g, 1); break;
    case 4: this.P.forEach(q => q.mine && this.give(q, cl(a, 0, 400), cl(b, 0, 200), c / 10)); break;
    case 5: if (this.host) this.use(a, i, b); break; case 6: this.P.forEach(q => q.mine && q.dn && this.rise(q, .45)); break;
    case 7: this.ev('ping', { x: a / 10, z: b / 10, p }); break; case 8: if (this.host) this.cage(p); break;
    case 9: this.ev('take', { n: a }); break; case 10: if (!this.host && HZ[a]) this.hazard(HZ[a], b / 10, c / 10, d / 100, f, g, h, 1); break;
    case 11: { const m = this.M.find(m => m.id === a); if (m) { m.hp = 0; m.dead = 1; this.ev('die', { m, p: this.P[b] }); if (c) this.drop(m.x, m.z); this.kill(m, b); } break; } } }
  // ---------- Игрок ----------
  has(p, s) { return p.eq[p.set][s] >= 0; }
  carry(p) { return this.L.find(l => l.by === p.i); }
  near(p, rg, a, w = 9, all) { let b = null, bd = 1e9; for (const m of this.M) { if (m.hp <= 0 || m.hid || m.k === 'crack' && !all) continue; const d = hy(m.x - p.x, m.z - p.z) - MOB[m.k].r; if (d > rg || m.st === 0 && !all && d > 7) continue; const q = a === undefined ? 0 : Math.abs(dA(a, Math.atan2(m.x - p.x, m.z - p.z))); if (q > w || !this.clear(p, m.x, m.z, .1)) continue; const v = d + q * 5 + (MOB[m.k].still && m.k !== 'heart' ? 1.5 : 0) + (m.inv ? 6 : 0); if (v < bd) { bd = v; b = m; } } return b; }
  lim(p, q, mx) { const d = hy(q.tx - p.x, q.tz - p.z); return d > mx ? { tx: p.x + (q.tx - p.x) / d * mx, tz: p.z + (q.tz - p.z) / d * mx } : { tx: q.tx, tz: q.tz }; }
  // s: 0..2 кнопки Q, E, R; 9 обычная атака
  cast(p, s) {
    if (p.dn || p.held || p.dash || this.carry(p)) return 0; const k = s === 9 ? 9 : p.eq[p.set][s], S = p.sp[k]; if (k < 0 || p.cd[k] > 0 || k < 9 && !S) return 0; const q = { a: p.in.a ?? p.a, tx: p.in.tx ?? p.x + sin(p.a) * 6, tz: p.in.tz ?? p.z + cos(p.a) * 6, x: p.x, z: p.z };
    if (k < 9) { const leap = S.fx.find(f => f.leap); Object.assign(q, this.lim(p, q, leap ? leap.len : S.fx.some(f => f.k === 'mine') ? 7 : 12)); if (leap) { const m = this.near(p, 8, q.a, 1); if (m) { const A = Math.atan2(m.x - p.x, m.z - p.z), D = cl(hy(m.x - p.x, m.z - p.z) - MOB[m.k].r - .8, 0, leap.len); q.tx = p.x + sin(A) * D; q.tz = p.z + cos(A) * D; } } if (!this.free(q.tx, q.tz, .2)) for (let j = 1; j < 9; j++) { const u = 1 - j / 9, X = p.x + (q.tx - p.x) * u, Z = p.z + (q.tz - p.z) * u; if (this.free(X, Z, .3)) { q.tx = X; q.tz = Z; break; } } }
    p.cd[k] = this.rate(p, k); p.a = q.a; p.oc = 0; this.send(1, k, r0(p.x), r0(p.z), Math.round(q.a * 100), r0(q.tx), r0(q.tz)); k === 9 ? this.attack(p, q, 1) : this.run(p, k, S, q, 1); return 1;
  }
  arc(p, r, w, d, o = {}) { let n = 0; for (const m of [...this.M]) { if (m.hp <= 0 || m.hid) continue; const D = hy(m.x - p.x, m.z - p.z) - MOB[m.k].r; if (D > r || w < 3 && D > .3 && Math.abs(dA(p.a, Math.atan2(m.x - p.x, m.z - p.z))) > w) continue; this.hit(p, m, o.exec && m.hp < m.mx * .35 ? d * o.exec : d, o); n++; } return n; }
  boom(p, x, z, r, d, o = {}) { let n = 0; for (const m of [...this.M]) if (m.hp > 0 && !m.hid && hy(m.x - x, m.z - z) < r + MOB[m.k].r) { this.hit(p, m, d, { ...o, cx: x, cz: z }); n++; } return n; }
  bolt(p, a, o) { this.B.push({ p, x: p.x + sin(a) * .7, z: p.z + cos(a) * .7, a, v: 20, life: .75, r: .5, hit: new Set(), ...o }); }
  attack(p, q, own) {
    const D = this.dm(p), U = p.up, a = q.a; p.a = a; p.act = { i: 9, t: 0 }; p.cmb = (p.cmb || 0) + 1; const big = U.has('wide'), cr = p.cmb % 3 === 0, sw = p.sw = p.c === 'tank' ? [big ? 3.6 : 2.9, big ? 1.5 : 1.15] : [cr && big ? 3.8 : 2.8, cr ? 1.4 : 1]; this.ev('cast', { p, i: 9, ...q });
    if (p.c === 'bow') { const k = U.has('four') && p.cmb % 4 === 0, n = this.buff(p, 'dbl') ? 2 : 1; for (let i = 0; i < n; i++) this.bolt(p, a + (i - (n - 1) / 2) * .12, { own, d: 10.5 * D * (k ? 2.1 : 1), v: 24, life: .55, k: k ? 'arrow2' : 'arrow', pi: U.has('pi') }); }
    if (p.c === 'mage') { const e = p.bf.emp; if (e && --e.emp <= 0) delete p.bf.emp; this.bolt(p, a, { own, d: 16.5 * D * (e ? 1.7 : 1), v: 17, life: .65, k: e ? 'spark2' : 'spark', ex: U.has('wide') ? 2.1 : 1.3, ch: U.has('jump') ? 1 : 0, chk: .45, dot: U.has('burn') ? 4 : 0 }); }
    if (p.c === 'tank' && own) { const n = this.arc(p, sw[0], sw[1], 12.5 * D, { push: .35, stun: U.has('ring') && p.cmb % 3 === 0 ? .7 : 0 }); if (n && U.has('leech')) this.give(p, 2.3, 0); }
    if (p.c === 'war') { const k = p.cmb % 3 === 0, w = k && U.has('wide'); if (own) { const n = this.arc(p, sw[0], sw[1], (k ? w ? 22 : 15 : 9) * D, { push: k ? .5 : 0 }); if (n) this.give(p, .5 + (U.has('leech') ? 1.2 : 0), 0); } }
    if (p.c === 'heal') this.bolt(p, a, { own, d: 10.5 * D * (U.has('four') ? 1.3 : 1), v: 14, life: .95, k: 'glow', home: 1, lh: U.has('leech') ? 3 : 1.5 });
    if (p.c === 'call') { const n = U.has('four') && cr ? 2 : 1; for (let i = 0; i < n; i++) this.bolt(p, a + (i - (n - 1) / 2) * .5, { own, d: 9.5 * D, v: 14, life: .95, k: 'soul', home: 1, foc: 1, o: U.has('mark') ? { vul: 12 } : {} }); }
    if (p.c === 'bard') { this.bolt(p, a, { own, d: 10.5 * D, v: 16, life: .5, r: big ? 1.15 : .75, k: 'note', pi: 1 }); if (p.cmb % 4 === 0) { const r = big ? 4.6 : 3.4; this.ev('nova', { p, i: 9, x: q.x, z: q.z, r, c: '#ffc0ec', k: 'chord' }); if (own) { this.boom(p, q.x, q.z, r, 13 * D, { push: .4 }); const h = U.has('leech') ? 4 : 0; if (h) { this.give(p, h, 0); this.share(p, h, 0, 0, 10); } } } }
  }
  // Умение: у хозяина с уроном (own), у второго только картинка
  run(p, k, S, q, own) {
    const D = this.dm(p), G = 1 + .05 * (p.lv - 1), { x, z, a, tx, tz } = q; if (!own) p.a = a; this.ev('cast', { p, i: k, S, ...q }); p.act = { i: k, t: 0, S }; let hits = 0;
    for (const f of S.fx) { const at = f.at === 'aim' ? [tx, tz] : [x, z], o = { stun: f.stun || 0, slow: f.slow, ice: f.ice, push: f.push || 0, taunt: f.taunt, dot: f.dot ? f.dot * D : 0, vul: f.vul, exec: f.exec }; switch (f.k) {
      case 'bolt': for (let i = 0; i < f.n; i++) this.bolt(p, a + (i - (f.n - 1) / 2) * (f.w || 0), { own, d: f.d * D, v: f.v, life: f.life, r: f.r || .5, k: f.vis, pi: f.pi, ex: f.ex, ch: f.ch, chk: f.chk, pool: f.pool, home: f.home, o }); break;
      case 'zone': this.Z.push({ k: f.vis, p, own, x: at[0], z: at[1], r: f.r, t: 0, T: f.T, n: f.n, d: (f.d || 0) * D, h: f.h ? f.h * G : 0, fol: f.fol, dome: f.dome, aura: f.aura, o, pool: f.pool, end: f.end && { r: f.end.r, d: f.end.d * D } }); if (f.spin) p.spin = f.T; break;
      case 'nova': this.ev('nova', { p, i: k, x, z, r: f.r, c: f.c }); if (own) hits += this.boom(p, x, z, f.r, f.d * D, o); break;
      case 'arc': this.ev('arc', { p, i: k, r: f.r, w: f.w }); if (own) { const was = p.st.k; this.arc(p, f.r, f.w, f.d * D, o); if (f.reset) p.chk = { k, t: .5, was }; } break;
      case 'dash': { let d = f.len, A = f.dir === 'back' ? a + Math.PI : a; if (f.dir === 'aim') { d = hy(tx - x, tz - z); if (d > .1) A = Math.atan2(tx - x, tz - z); } if (own) { if (f.inv) p.inv = Math.max(p.inv, f.t + .05); p.dash = { a: A, v: d / f.t, t: f.t, sk: 1, leap: f.leap }; if (f.d) p.ram = { hit: new Set(), t: f.t, d: f.d * D, r: f.hr, o }; } break; }
      case 'blink': if (own) { const s = { x: p.x, z: p.z }; for (let d = f.len; d > .5; d -= .5) { const X = p.x + sin(a) * d, Z = p.z + cos(a) * d; if (this.free(X, Z) && this.clear(s, X, Z)) { p.x = X; p.z = Z; break; } } p.inv = Math.max(p.inv, .3); } break;
      case 'buff': p.bf[f.id] = { ...f, t: f.T }; break;
      case 'give': if (own) this.give(p, (f.h || 0) * G, (f.sh || 0) * G); break;
      case 'share': if (own) { this.share(p, (f.h || 0) * G, (f.sh || 0) * G, f.dm || 0, f.r); if (f.rise) { this.send(6); this.P.forEach(q => q !== p && q.mine && q.dn && this.rise(q, .45)); } } break;
      case 'mine': for (let i = 0; i < (f.cnt || 1); i++) this.Z.push({ k: 'trap', mine: 1, p, own, x: tx + (i ? 2.4 * cos(a) : 0), z: tz - (i ? 2.4 * sin(a) : 0), r: f.r, R: f.R, t: 0, T: f.T, d: f.d * D, o }); break;
      case 'call': this.call(p, f, x, z, a, D, G, own, o); break;
      case 'pet': this.Z.push({ k: f.vis, pet: 1, p, own, end: f.end && { r: f.end.r, d: f.end.d * D }, x: /hawk|doll/.test(f.vis) ? x : x + sin(a) * 1.6, z: /hawk|doll/.test(f.vis) ? z : z + cos(a) * 1.6, r: f.rg, t: 0, T: f.T, rate: f.rate, c: .5, d: f.d * D, h: f.h ? f.h * G : 0, hr: f.hr || 0, taunt: f.taunt, big: f.big, fol: f.vis === 'hawk' ? 2 : 0 }); break;
      case 'cdr': if (own) p.cd = p.cd.map((c, i) => i === k || i === 9 ? c : Math.max(0, c - f.v)); break; } }
    return hits;
  }
  // Духи призывателя: бегут за хозяином, дерутся с тем, на кого он указал, или с ближайшим. Больше девяти сразу не бывает, лишние уходят первыми
  call(p, f, x, z, a, D, G, own, o) { const L = this.Z.filter(q => q.walk && q.p === p); for (let i = 0; i < L.length + f.cnt - 9; i++) L[i].t = Math.max(L[i].t, L[i].T - .01); for (let i = 0; i < f.cnt; i++) { const b = a + (i - (f.cnt - 1) / 2) * (f.cnt > 3 ? TAU / f.cnt : .9), r = f.cnt > 3 ? 3 : 1.8; let X = x + sin(b) * r, Z = z + cos(b) * r; if (!this.free(X, Z, .4)) { X = x; Z = z; } this.Z.push({ k: f.vis, walk: 1, p, own, x: X, z: Z, a: b, n0: i, r: f.rg, sp: f.sp, t: 0, T: f.T * (1 + p.S.plt), rate: f.rate, c: .5 + i * .12, d: f.d * D * (1 + p.S.pet), h: f.h ? f.h * G : 0, hr: f.hr || 0, taunt: f.taunt, pet: 1, big: f.big, end: f.end && { r: f.end.r, d: f.end.d * D }, o }); } }
  spirit(z, dt) {
    const p = z.p, k = 1 + this.buff(p, 'pas'); let m = z.tg; if (!m || m.hp <= 0 || m.hid || m.inv || (z.re = (z.re || 0) - dt) < 0) { z.re = .5; const f = this.M.find(m => m.id === p.foc && m.hp > 0 && !m.hid && !m.inv && hy(m.x - p.x, m.z - p.z) < 16); m = z.tg = f && (z.n0 % 3 !== 2 || MOB[f.k].boss) ? f : this.near(z, 11, undefined, 9); if (m && m.st !== 1 && m !== f) m = z.tg = null; if (m && hy(m.x - p.x, m.z - p.z) > 17) m = z.tg = null; }
    if (hy(z.x - p.x, z.z - p.z) > 19) { z.x = p.x; z.z = p.z; z.pop = 1; } z.c -= dt * k; z.mv = 0; const g = m ? [m.x, m.z] : [p.x + sin(z.n0 * 2.4 + 2) * 2.2, p.z + cos(z.n0 * 2.4 + 2) * 2.2], d = hy(g[0] - z.x, g[1] - z.z), R = m ? MOB[m.k].r + z.r : .6, A = Math.atan2(g[0] - z.x, g[1] - z.z);
    if (d > R * (m ? .92 : 1)) { const v = z.sp * (m ? k : d > 5 ? 1.15 : .8) * dt; z.a += dA(z.a, A) * Math.min(1, dt * 12); let b = A; for (const e of this.Z) if (e !== z && e.walk && hy(e.x - z.x, e.z - z.z) < (e.big || z.big ? 1.3 : .8)) b += .5 * (z.n0 % 2 ? 1 : -1); this.walk(z, sin(b) * v, cos(b) * v, .35); z.mv = 1; } else if (m) z.a += dA(z.a, A) * Math.min(1, dt * 12);
    if (m && d < R + .35 && z.c <= 0) { z.c = z.rate; this.ev('pet', { z, m }); if (z.own) { const D = z.d * (1 + this.buff(p, 'pdm')); if (z.big) { for (const e of [...this.M]) if (e.hp > 0 && !e.hid && hy(e.x - z.x, e.z - z.z) < z.r + 1 + MOB[e.k].r) this.hit(p, e, D, { ...z.o, cx: z.x, cz: z.z, pet: 1 }); } else this.hit(p, m, D, { ...z.o, cx: z.x, cz: z.z, pet: 1 }); const l = this.buff(p, 'pl'); if (l) this.give(p, l, 0); } }
    if (z.h && (z.hc = (z.hc || 0) + dt) > 1) { z.hc = 0; for (const q of this.P) if (q.mine && !q.dn && hy(q.x - z.x, q.z - z.z) < z.hr) this.give(q, z.h, 0); }
  }
  // Поделиться с другом: своим локальным сразу, дальнему сообщением
  share(p, h, sh, dm = 0, r = 99) { const o = this.P.filter(q => q !== p && !q.dn && !q.off && hy(q.x - p.x, q.z - p.z) < r); if (!o.length) return; h *= 1 + p.S.heal; o.forEach(q => q.mine && this.give(q, h, sh, dm)); if (o.some(q => !q.mine)) this.send(4, Math.round(h), Math.round(sh), r0(dm)); p.st.h += h; }
  give(p, h, sh, dm = 0) { if (p.dn) return; const was = p.hp; p.hp = Math.min(p.mx, p.hp + h * (1 + (p.S.heal || 0))); if (sh) { p.sh = Math.max(p.sh, sh); p.sht = 7; } if (dm) p.bf.light = { dm: .25, t: dm }; if (p.hp - was > 3) this.ev('heal', { p, n: p.hp - was }); if (p.c === 'heal') p.st.h += p.hp - was; }
  hit(p, m, d, o = {}) {
    if (m.hp <= 0) return; const q = MOB[m.k], S = p.S; if (q.big) d *= 1 + S.big; if (S.cold && (m.ice > 0 || m.slow > 0)) d *= 1 + S.cold; const cr = S.crit && !o.dotted && this.rnd() < S.crit; if (cr) d *= 2; p.oc = 0;
    let sd = d; if (q.front && !m.opn && !(m.stun > 0) && Math.abs(dA(m.a, Math.atan2((o.cx !== undefined && !o.push ? p.x : p.x) - m.x, p.z - m.z))) < 1.15) { sd = d * q.front; this.ev('armor', { m, p }); } if (m.vul > 0) sd *= 1 + m.vk / 100; if (m.inv) sd = 0; p.st.d += sd; if (sd) this.ev('hit', { m, d: sd, p, ice: o.ice, cr }); m.fl = .14; const l = this.buff(p, 'leech') + S.leech; if (l && (p.lt ?? -1) < this.t) { p.lt = this.t + .12; this.give(p, l, 0); }
    if (o.ice && !q.boss) m.ice = Math.max(m.ice || 0, o.stun || .4); if (this.host) this.apply(m, d, { ...o }, p.i); else { const fl = (o.slow ? 1 : 0) | (o.taunt ? 2 : 0) | (o.ice ? 4 : 0), e = this.out.find(e => e[1] === 2 && e[2] === m.id && !e.s); if (e) { e[3] += r0(d); e[4] = Math.max(e[4], r0(o.stun || 0)); e[5] |= fl; if (Math.abs(r0(o.push || 0)) > Math.abs(e[6])) e[6] = r0(o.push || 0); e[7] = Math.max(e[7], r0(o.dot || 0)); e[8] = Math.max(e[8], o.vul || 0); } else this.send(2, m.id, r0(d), r0(o.stun || 0), fl, r0(o.push || 0), r0(o.dot || 0), o.vul || 0); }
  }
  apply(m, d, o, i) {
    const q = MOB[m.k], p = this.P[i]; if (m.hp <= 0 || m.hid) return; if (m.inv) { this.ev('block', { m }); return; } if (m.st === 0) this.wake(m, i); if (m.st === 2) return;
    if (q.front && p && !m.opn && !(m.stun > 0) && !o.dotted && Math.abs(dA(m.a, Math.atan2(p.x - m.x, p.z - m.z))) < 1.15) d *= q.front; if (m.vul > 0) d *= 1 + m.vk / 100; m.hp -= d; m.fl = .14; m.thr[i] = (m.thr[i] || 0) + d * (p?.c === 'tank' ? 2.2 : 1);
    if (o.taunt) { m.tau = 4; m.tg = i; m.thr[i] = Math.max(...Object.values(m.thr), 0) + 60; } if (o.dot) m.dot = { d: Math.max(o.dot, m.dot?.d || 0), t: 4, i, c: m.dot?.c || 0 }; if (o.vul && !(m.vul > 0 && m.vk > o.vul)) { m.vul = 4; m.vk = o.vul; } if (o.slow) m.slow = 1.6;
    if (o.stun && !q.still) { if (m.cast) this.cut(m, p); const s = q.boss ? 0 : m.el ? o.stun * .5 : q.big ? o.stun * .6 : o.stun; if (s) { m.stun = Math.max(m.stun || 0, s); if (o.ice) m.ice = Math.max(m.ice || 0, s); this.stop(m); } }
    if (o.push && !q.boss && !q.still && q.sp) { const X = o.cx ?? p?.x ?? m.x, Z = o.cz ?? p?.z ?? m.z, D = hy(m.x - X, m.z - Z), A = Math.atan2(m.x - X, m.z - Z); let l = o.push * (q.big ? .45 : 1); if (l < 0) l = -Math.min(-l, Math.max(0, D - 1.2)); if (Math.abs(l) > .05) this.walk(m, sin(A) * l, cos(A) * l, q.r * .6); }
    if (m.hp <= 0) this.die(m, i);
  }
  cut(m, p) { this.A = this.A.filter(a => a.src !== m.id); m.cast = 0; m.stun = Math.max(m.stun || 0, 2); this.ev('cut', { m, p }); this.send(3, AK.indexOf('hush'), m.id, 0, 0, 0, 99); }
  stop(m) { if (MOB[m.k].boss) return; this.A = this.A.filter(a => a.src !== m.id || a.t > ATK[a.k].T - .2); m.rush = null; }
  die(m, i) { const q = MOB[m.k]; m.hp = 0; m.dead = 1; this.A = this.A.filter(a => a.src !== m.id || q.boss); const dew = m.k === 'heart' || !q.still && (q.big || this.rnd() < .26) ? 1 : 0; this.send(11, m.id, i ?? 0, dew); this.ev('die', { m, p: this.P[i] }); this.kill(m, i); if (dew) this.drop(m.x, m.z); if (m.k === 'spore') this.hazard('pool', m.x, m.z, 0, 18, 35, 0);
    if (m.xp) this.gain(m.xp); if (m.k === 'crack') this.open(DOOR.findIndex((d, j) => d.k === 'crack' && !this.dr[j] && hy(d.x - m.x, d.z - m.z) < 3)); if (m.k === 'bite') { this.ch[m.chest] = 1; this.loot(m.chest); } if (m.pk >= 0 && !this.M.some(o => o !== m && o.pk === m.pk && o.hp > 0)) { this.pk[m.pk] = 1; if (PACK[m.pk].key) this.open(PACK[m.pk].key); this.ev('pack', { m }); } if (q.boss) this.won(q.boss - 1); }
  kill(m, i) { const p = this.P[i]; if (!p?.mine || MOB[m.k].still) return; p.st.k++; if (p.S.kcd) p.cd = p.cd.map((c, j) => j < 9 ? Math.max(0, c - p.S.kcd) : c); if (p.S.kheal) this.give(p, p.mx * p.S.kheal, 0); }
  // Капля росы лечит того, кто подобрал. У каждого свои капли, делиться не нужно
  drop(x, z) { this.ev('drop', { x, z }); this.Z.push({ k: 'dew', x, z, r: 1.1, t: 0, T: 14 }); }
  hurt(p, d, o = {}) {
    if (p.dn || p.inv > 0 || p.off) return; if (o.hold && !p.held && !this.carry(p)) { p.held = this.live.length > 1 ? 6 : 2.4; if (this.host) this.cage(p); else this.send(8); this.ev('held', { p }); }
    d *= DIFF[this.diff].d * (1 + this.seals * .14) * (1 - this.grit * .09) * (1 - this.arm(p)); p.oc = 0; if (p.sh > 0) { const s = Math.min(p.sh, d); p.sh -= s; d -= s; } p.hp -= d; p.st.t += d; this.ev('hurt', { p, n: d }); const rf = p.S.refl + this.buff(p, 'refl'); if (rf && o.src) { const m = this.M.find(m => m.id === o.src); if (m) this.hit(p, m, rf * this.dm(p), { dotted: 1 }); }
    if (p.S.last && p.hp < p.mx * .3 && !(p.lst > 0)) { p.lst = 45; p.hp = Math.max(1, p.hp) + p.mx * p.S.last; this.ev('last', { p }); } if (p.hp <= 0) { p.hp = 0; p.dn = 1; p.rv = 0; p.held = 0; p.dash = null; p.dt = 0; p.st.dn++; this.ev('down', { p }); if (this.carry(p)) this.use(1, p.i); }
  }
  rise(p, k) { p.dn = 0; p.hp = p.mx * k; p.inv = 1.5; p.rv = 0; p.held = 0; this.ev('rise', { p }); }
  dodge(p, a) { if (p.dn || p.held || p.dcd > 0 || p.dash || this.carry(p)) return 0; p.dcd = 1.5 * (1 - Math.min(.6, p.S.dcd)); p.inv = Math.max(p.inv, .36); p.dash = { a, v: 4.6 / .3, t: .3 }; this.ev('dodge', { p }); return 1; }
  flask(p) { if (p.dn || p.fl <= 0 || p.hp >= p.mx - 1 || p.fcd > 0) return 0; p.fl--; p.fcd = 1; this.give(p, p.mx * .42, 0); this.ev('flask', { p }); return 1; }
  swap(p) { if (!this.two || p.eq[1 - p.set].every(a => a < 0)) return 0; p.set = 1 - p.set; this.ev('swap', { p }); return 1; }
  player(p, dt) {
    for (let i = 0; i < 10; i++) p.cd[i] = Math.max(0, p.cd[i] - dt); for (const k of ['dcd', 'inv', 'fcd', 'lst', 'hz']) p[k] = Math.max(0, (p[k] || 0) - dt); for (const k in p.bf) if ((p.bf[k].t -= dt) <= 0) delete p.bf[k]; if ((p.sht -= dt) <= 0) p.sh = 0; p.spin = Math.max(0, (p.spin || 0) - dt); if (p.act) p.act.t += dt; if (p.ram && (p.ram.t -= dt) < -.05) p.ram = null;
    p.dome = 0; for (const z of this.Z) if (z.dome && hy(z.x - p.x, z.z - p.z) < z.r) p.dome = 1; const L = p.tr.at(-1); if (!L || hy(L[0] - p.x, L[1] - p.z) > 1.2) { p.tr.push([p.x, p.z]); if (p.tr.length > 70) p.tr.shift(); } if (!p.mine) return; const q = p.in; p.mv = 0; p.oc += dt; if (p.chk && (p.chk.t -= dt) < 0) { if (p.st.k > p.chk.was) p.cd[p.chk.k] /= 2; p.chk = null; }
    if (p.dn) { p.dt += dt; const o = this.P.find(o => o !== p && !o.dn && !o.off && hy(o.x - p.x, o.z - p.z) < 2); p.rv = o ? p.rv + dt / (o.c === 'heal' ? 1.6 : 2.6) : Math.max(0, p.rv - dt * .5); if (p.rv >= 1) this.rise(p, .4); else if (q.back && p.dt > 4 && this.bs < 0 && this.live.length) { q.back = 0; this.fresh(p); this.ev('back', { p }); } return; }
    // Дверь зала босса закрылась, а игрок снаружи: переносим внутрь
    if (this.bs >= 0) { const A = AREA[this.bs], d = hy(p.x - A.x, p.z - A.z); if (d > A.r - .2) { const k = (A.r - 1.6) / d; p.x = A.x + (p.x - A.x) * k; p.z = A.z + (p.z - A.z) * k; p.dash = null; if (d > A.r + 2) this.ev('pull', { p }); } }
    if (p.oc > 5 && p.hp < p.mx) p.hp = Math.min(p.mx, p.hp + p.mx * .045 * dt); if (p.S.ward && (p.wt = (p.wt ?? 3) - dt) <= 0) { p.wt = 12; this.give(p, 0, p.S.ward * (1 + .05 * (p.lv - 1))); }
    if (p.held > 0) { p.held -= dt; const C = this.M.some(m => m.k === 'cage' && m.hp > 0 && hy(m.x - p.x, m.z - p.z) < 1.6); if (C) p.hs = 1; else if (p.hs) p.held = 0; if (p.held <= 0) { p.held = 0; p.hs = 0; p.inv = Math.max(p.inv, .6); } return; }
    if (q.flask) { q.flask = 0; this.flask(p); } if (q.swap) { q.swap = 0; this.swap(p); }
    if (p.dash) { const d = p.dash, s = Math.min(dt, d.t); this.walk(p, sin(d.a) * d.v * s, cos(d.a) * d.v * s, .45); if (p.ram) for (const m of [...this.M]) if (m.hp > 0 && !p.ram.hit.has(m) && hy(m.x - p.x, m.z - p.z) < MOB[m.k].r + p.ram.r) { p.ram.hit.add(m); this.hit(p, m, p.ram.d, p.ram.o); } if ((d.t -= dt) <= 0) p.dash = null; return; }
    const ca = this.carry(p); if (q.dodge) { q.dodge = 0; if (this.dodge(p, q.ux || q.uz ? Math.atan2(q.ux, q.uz) : p.a)) return; } if (!ca) { for (let i = 2; i >= 0; i--) if (q['s' + i]) { if (this.cast(p, i)) { q['s' + i] = 0; return; } } if (q.atk && !p.spin) this.cast(p, 9); }
    if (q.ux || q.uz) { const l = hy(q.ux, q.uz), at = p.act && p.act.i === 9 && p.act.t < .2, v = CLS[p.c].sp * (1 + p.S.ms + this.buff(p, 'ms')) * (ca ? .78 : at ? .62 : p.oc > 4 ? 1.42 : 1); p.mv = 1; if (!at) p.a += dA(p.a, Math.atan2(q.ux, q.uz)) * Math.min(1, dt * 14); this.walk(p, q.ux / l * v * dt, q.uz / l * v * dt, .45); }
    for (const m of this.M) { if (m.hp <= 0 || m.hid || m.k === 'cage') continue; const R = MOB[m.k].r + .4, d = hy(p.x - m.x, p.z - m.z); if (d < R && d > .01) this.walk(p, (p.x - m.x) / d * (R - d), (p.z - m.z) / d * (R - d), .45); }
  }
  // ---------- Чудовища ----------
  hpk(k) { const L = this.P.filter(p => !p.off), pw = L.reduce((a, p) => a + CLS[p.c].pw, 0) / (L.length || 1), b = MOB[k].boss; return (b ? BCNT : CNT)[this.cnt] * DIFF[this.diff].hp * (b ? pw : .35 + .65 * pw) * (1 + this.seals * (b ? .2 : .19)); }
  spawn(k, x, z, o = {}) { const q = MOB[k], m = { id: this.id++, k, x, z, a: this.rnd() * TAU, hx: x, hz: z, pk: -1, st: 1, mx: q.hp * this.hpk(k) * (o.el ? 2.2 : 1), thr: {}, cds: {}, cd: .5 + this.rnd() * .9, born: .7, xp: 0, ...o }; m.hp = m.mx; if (this.id > 4000) this.id = 1; while (this.M.some(o => o.id === this.id)) this.id++; this.M.push(m); this.ev('born', { m }); return m; }
  // Расставить всё, что ещё не побеждено
  populate() {
    this.M = []; PACK.forEach((p, i) => { if (!this.pk[i]) this.camp(p, i); }); BK.forEach((k, i) => { if (!this.bk[i]) this.bossIn(i); }); DOOR.forEach((d, i) => { if (d.k === 'crack' && !this.dr[i]) this.spawn('crack', d.x, d.z, { st: 0, born: 0, a: d.a }); });
    this.L = this.dr[6] ? [] : LAMP0.slice(0, this.cnt > 1 ? 4 : 2).map(([x, z]) => ({ x, z, by: -1, ok: 0 })); this.rn = this.dr[1] ? null : { r: 0, s: 0, h: -1, lh: -1, z: 0 };
  }
  camp(p, i) { const L = [...p.s, ...(this.cnt > 1 ? p.d : []), ...(this.cnt > 2 ? p.d : [])], k = packXp(p) / px(L); L.forEach((n, j) => { const a = j / L.length * TAU + i, r = L.length > 1 ? 1.5 + j % 2 * .8 : 0; let x = p.x + sin(a) * r, z = p.z + cos(a) * r; if (!this.free(x, z, .8)) { x = p.x; z = p.z; } this.spawn(n, x, z, { pk: i, st: 0, born: 0, go: p.g, el: p.el && !j ? 1 : 0, xp: MOB[n].xp * k }); }); }
  bossIn(i) { const A = AREA[BOSSAT[i]]; this.spawn(BK[i], A.x, A.z - (i === 3 ? 5 : 1), { st: 0, born: 0, a: 0, xp: MOB[BK[i]].xp }); }
  wake(m, i) { if (m.st === 1 || MOB[m.k].still) return; for (const o of this.M) if (o === m || m.pk >= 0 && o.pk === m.pk && o.st === 0) { o.st = 1; o.cd = .4 + this.rnd() * .9; o.lost = 0; if (i >= 0) o.thr[i] = (o.thr[i] || 0) + 5; } this.ev('wake', { m }); if (MOB[m.k].boss) this.begin(MOB[m.k].boss - 1, m); }
  // Поставить врагов рядом с кем-то из игроков, но не вплотную
  adds(L, c, o = {}) { const A = AREA[this.bs >= 0 ? this.bs : 0]; L.forEach(k => { let x = c.x, z = c.z; for (let t = 0; t < 30; t++) { const a = this.rnd() * TAU, r = this.bs >= 0 ? A.r * (.5 + this.rnd() * .38) : 5 + this.rnd() * 3; x = (this.bs >= 0 ? A.x : c.x) + sin(a) * r; z = (this.bs >= 0 ? A.z : c.z) + cos(a) * r; if (this.free(x, z, 1) && hy(x - c.x, z - c.z) > 4.5 && (this.bs >= 0 || this.clear(c, x, z))) break; } this.spawn(k, x, z, { sum: 1, ...o }); }); }
  cage(p) { if (!this.M.some(m => m.k === 'cage' && m.hp > 0 && m.who === p.i)) this.spawn('cage', p.x, p.z, { who: p.i, born: 0 }); }
  strike(k, src, x, z, a, s = 0, far) { if (far && s === 99) { this.A = this.A.filter(a => a.src !== src); return; } this.A.push({ k, src, x, z, a, t: 0, s }); this.ev('tele', { k, x, z, a, src }); if (!far) this.send(3, AK.indexOf(k), src, r0(x), r0(z), Math.round(a * 100), s); }
  // beam: p число лучей, q скорость·100, w длина; wall: p проход, q скорость·10; pool: p радиус·10, q время·10; ring: p радиус, q время
  hazard(k, x, z, a, p = 0, q = 0, w = 0, far) { this.H.push({ k, x, z, a, p, q, w, t: 0, T: { beam: 6.5, wall: 2 * (w || 16) / (q / 10 || 1) + 1.2, pool: q / 10, ring: q }[k] }); this.ev('haz', { k, x, z }); if (!far) this.send(10, HZ.indexOf(k), r0(x), r0(z), Math.round(a * 100), p, q, w); }
  // Где опасно прямо сейчас
  hot(h, x, z, pad = .3) { const dx = x - h.x, dz = z - h.z, d = hy(dx, dz); if (h.k === 'pool') return h.t > .25 && d < h.p / 10 + pad - .1; if (h.k === 'ring') return h.t > 1.5 && d > h.p - pad; if (h.k === 'beam') { if (h.t < 1.3) return false; const A = h.a + (h.t - 1.3) * h.q / 100; for (let i = 0; i < h.p; i++) { const b = A + i / h.p * TAU, u = dx * sin(b) + dz * cos(b), v = Math.abs(dx * cos(b) - dz * sin(b)); if (u > 1 && u < h.w && v < .65 + pad) return true; } return false; } if (h.k === 'wall') { if (h.t < 1.2) return false; const o = -h.w + (h.t - 1.2) * h.q / 10, u = dx * sin(h.a) + dz * cos(h.a), v = dx * cos(h.a) - dz * sin(h.a); return Math.abs(u - o) < .55 + pad && Math.abs(v - h.p / 10) > 2.3 - pad; } return false; }
  inside(a, x, z, pad = 0) { const q = ATK[a.k], dx = x - a.x, dz = z - a.z, d = hy(dx, dz); if (q.s === 'circ' || q.s === 'cast') return d < q.r + pad; if (q.s === 'ring') return d < q.r + pad && d > q.w - pad; if (q.s === 'cone') return d < q.r + pad && (d < .8 || Math.abs(dA(a.a, Math.atan2(dx, dz))) < q.w + pad * .2); if (q.s === 'line') { const u = dx * sin(a.a) + dz * cos(a.a), v = Math.abs(dx * cos(a.a) - dz * sin(a.a)); return u > -.5 - pad && u < q.r + pad && v < q.w + pad; } if (q.s === 'safe') return this.bs >= 0 && !spots(this.bs, a.s).some(s => hy(x - s[0], z - s[1]) < s[2]); return false; }
  land(a) {
    const q = ATK[a.k]; this.ev('land', a); const m = this.M.find(m => m.id === a.src); if (q.s === 'bolt') { const n = a.s || 1; for (let i = 0; i < n; i++) { const A = a.a + (q.f ? (i - (n - 1) / 2) * q.f : i / n * TAU); this.E.push({ x: a.x, z: a.z, vx: sin(A) * q.v, vz: cos(A) * q.v, d: q.d, t: 0, src: a.src }); } return; }
    for (const p of this.P) if (p.mine && !p.dn && this.inside(a, p.x, p.z, .15)) { if (q.s === 'cast' && p.inv <= 0) p.inv = 0; this.hurt(p, q.d * (m?.el ? 1.25 : 1), { hold: q.hold, src: a.src }); } if (!this.host) return;
    if (q.pool) { const A = q.s === 'cone' ? [a.x + sin(a.a) * 3, a.z + cos(a.a) * 3] : [a.x, a.z]; this.hazard('pool', A[0], A[1], 0, 20, 45, 1); } if (!m) return; if (q.s === 'cast') { m.cast = 0; for (const o of this.M) if (o.hp > 0 && o.st === 1 && !MOB[o.k].still && hy(o.x - m.x, o.z - m.z) < 12) o.hp = Math.min(o.mx, o.hp + o.mx * .15); }
    if (a.k === 'rush' || a.k === 'roll') m.rush = { a: a.a, l: q.r - 1, v: a.k === 'roll' ? 26 : 22 }; if (q.jump) { const d = hy(a.x - m.x, a.z - m.z) || 1; this.walk(m, (a.x - m.x) * Math.max(0, 1 - 1 / d), (a.z - m.z) * Math.max(0, 1 - 1 / d), .4); } if (q.die) { m.xp && this.gain(m.xp); m.xp = 0; this.die(m, -1); }
  }
  mob(m, dt) {
    const q = MOB[m.k]; if (m.born > 0) { m.born -= dt; return; } if (q.still) return this.still(m, dt); if (m.dot) { m.dot.c += dt; if (m.dot.c > .5) { m.dot.c = 0; const p = this.P[m.dot.i], h = m.dot.d * .5; if (!m.inv && m.st !== 2) { m.hp -= h; this.ev('hit', { m, d: h, p, dot: 1 }); if (p) p.st.d += h; if (m.hp <= 0) return this.die(m, m.dot.i); } } if ((m.dot.t -= dt) <= 0) m.dot = null; } m.slow = Math.max(0, (m.slow || 0) - dt); m.vul = Math.max(0, (m.vul || 0) - dt); if (m.ice > 0) m.ice -= dt; if (m.stun > 0) { if ((m.stun -= dt) <= 0) m.opn = 0; return; }
    const L = this.live; let D = 1e9, N = null; for (const p of L) { const d = hy(p.x - m.x, p.z - m.z); if (d < D) { D = d; N = p; } }
    // Спит или гуляет, пока не заметит игрока
    if (m.st === 0) { if (D > 40) return; if (q.boss) { const A = AREA[BOSSAT[q.boss - 1]]; if (L.some(p => hy(p.x - A.x, p.z - A.z) < A.r * .74)) this.wake(m, N.i); return; } if ((m.lk = (m.lk || this.rnd() * .3) - dt) < 0) { m.lk = .25; if (N && D < (m.el ? 10 : 8) && this.clear(m, N.x, N.z)) return this.wake(m, N.i); } if (!q.sp) return; if (!m.w || m.wt < 0) { m.wt = 3 + this.rnd() * 4; const g = m.go && (m.gw = !m.gw) ? m.go : [m.hx, m.hz], a = this.rnd() * TAU, r = this.rnd() * 1.6; m.w = [g[0] + sin(a) * r, g[1] + cos(a) * r]; } m.wt -= dt; const d = hy(m.w[0] - m.x, m.w[1] - m.z); if (d > .4) { const a = Math.atan2(m.w[0] - m.x, m.w[1] - m.z); m.a += dA(m.a, a) * Math.min(1, dt * 4); this.walk(m, sin(a) * 1.3 * dt, cos(a) * 1.3 * dt, .5); m.mv = 1; } else m.mv = 0; return; }
    if (m.st === 2) { const d = hy(m.hx - m.x, m.hz - m.z), a = Math.atan2(m.hx - m.x, m.hz - m.z); if (d < 1 || (m.bt = (m.bt || 0) + dt) > 7) { m.x = m.hx; m.z = m.hz; m.st = 0; m.hp = m.mx; m.thr = {}; m.bt = 0; return; } m.a = a; m.mv = 1; this.walk(m, sin(a) * 8 * dt, cos(a) * 8 * dt, .4); return; }
    if (m.rush) { const s = Math.min(m.rush.l, m.rush.v * dt), b = this.walk(m, sin(m.rush.a) * s, cos(m.rush.a) * s, q.r * .8); m.rush.l -= s; if (m.rush.l <= .01 || b) { m.rush = null; if (m.ch > 0) { m.ch--; m.cd = .25; } else { m.stun = q.boss ? 2.6 : b ? 1.9 : 1.1; m.opn = 1; if (b) this.ev('bump', { m }); } } return; } if (!L.length) return;
    if (m.tau > 0) m.tau -= dt; let p = this.P[m.tg]; if (!p || p.dn || p.off || !(m.tau > 0) && (m.rt = (m.rt || 0) - dt) < 0) { m.rt = 1.2; let b = -1; for (const o of L) { const v = (m.thr[o.i] || 0) + 26 / (1 + hy(o.x - m.x, o.z - m.z)) + (this.carry(o) ? 300 : 0) + (o.i === m.tg ? 6 : 0); if (v > b) { b = v; p = o; } } m.tg = p.i; for (const k in m.thr) m.thr[k] *= .9; m.dec = q.boss || m.tau > 0 ? null : this.Z.find(z => z.pet && z.taunt && z.t < z.T && hy(z.x - m.x, z.z - m.z) < 7 && (z.big || this.rnd() < .5)) || null; }
    const o = m.dec && m.dec.t < m.dec.T ? m.dec : p; let dx = o.x - m.x, dz = o.z - m.z; const d = hy(dx, dz), a = Math.atan2(dx, dz); if ((m.lk = (m.lk || 0) - dt) < 0) { m.lk = .3; m.see = this.clear(m, o.x, o.z); m.lost = m.see ? 0 : (m.lost || 0) + .3; } if (!q.boss && !m.sum && (hy(m.x - m.hx, m.z - m.hz) > 36 || m.lost > 7)) { for (const e of this.M) if (e === m || m.pk >= 0 && e.pk === m.pk) { e.st = 2; e.dot = null; } return; }
    const busy = m.cast || this.A.some(a => a.src === m.id && (ATK[a.k].s !== 'circ' || /stomp|leap|pop/.test(a.k))); m.cd -= dt; for (const k in m.cds) m.cds[k] -= dt; if (busy) { m.mv = 0; return; } const tn = q.turn ? q.turn * (m.see === 0 ? 2 : 1) : 99; m.a += cl(dA(m.a, a) * Math.min(1, dt * 6), -tn * dt, tn * dt); if (q.boss) return this.boss(m, p, d, a, dt);
    const v = q.sp * (m.slow > 0 ? .5 : 1) * (m.el ? 1.1 : 1); let go = 0, A = a; if (!m.see) { go = 1; for (let i = p.tr.length - 1; i >= 0; i -= 2) { const c = p.tr[i]; if (this.clear(m, c[0], c[1], .3)) { A = Math.atan2(c[0] - m.x, c[1] - m.z); break; } } } else if (q.keep && d < q.keep) go = -1; else if (d > q.at[0][1] * (q.keep ? .85 : .8) && q.at[0][1] < 90) go = 1;
    if (go && q.sp) { if (go < 0) A += Math.PI; for (const e of this.M) if (e !== m && e.hp > 0 && e.st === 1 && hy(e.x - m.x, e.z - m.z) < 1.3) A += .6 * (e.id > m.id ? 1 : -1); this.walk(m, sin(A) * v * dt, cos(A) * v * dt, q.r * .7); m.mv = 1; } else m.mv = 0;
    for (const e of this.M) if (e.id < m.id && e.hp > 0 && !MOB[e.k].still) { const E = hy(e.x - m.x, e.z - m.z), R = (MOB[e.k].r + q.r) * .85; if (E < R && E > .01 && q.sp) this.walk(m, (m.x - e.x) / E * (R - E) * .5, (m.z - e.z) / E * (R - E) * .5, q.r * .7); }
    // Одновременно замахиваются не больше трёх, чтобы было куда отойти
    if (m.cd > 0 || !m.see || this.A.filter(a => a.src).length >= 2 + L.length) return; const w = q.at.find(w => d - q.r * .4 < w[1] + .5 && !(m.cds[w[0]] > 0)); if (!w) return; if (q.turn && Math.abs(dA(m.a, a)) > .7) return; m.cds[w[0]] = w[2] * (.85 + this.rnd() * .4); m.cd = .9; const k = w[0];
    if (k === 'mend') { const e = this.M.filter(e => e !== m && e.hp > 0 && e.st === 1 && e.hp < e.mx * .95 && !MOB[e.k].still && hy(e.x - m.x, e.z - m.z) < 14).sort((a, b) => a.hp / a.mx - b.hp / b.mx)[0]; if (e) { e.hp = Math.min(e.mx, e.hp + e.mx * .12 + 8); this.ev('mend', { m, o: e }); } else this.strike('spit', m.id, m.x, m.z, a, 1); return; }
    if (k === 'hush') { m.cast = 1; return this.strike('hush', m.id, m.x, m.z, 0); } if (ATK[k].s === 'circ' && !/stomp|pop/.test(k)) return this.strike(k, m.id, o.x, o.z, 0); if (!q.turn) m.a = a; this.strike(k, m.id, m.x, m.z, m.a, w[3] || 0);
  }
  still(m, dt) {
    if (m.k === 'cage') { if (!this.P[m.who]?.held && (m.old = (m.old || 0) + dt) > 1.2 || (m.age = (m.age || 0) + dt) > 7) { m.hp = 0; m.dead = 1; } return; }
    if (m.k === 'mush' && (m.age = (m.age || 0) + dt) > 6.5) { this.strike('burst', 0, m.x, m.z, 0); m.hp = 0; m.dead = 1; this.ev('fuse', { m }); }
    if (m.k === 'shade') { const L = this.live; if (L.length && (m.cd -= dt) < 0) { m.cd = 3.4 + this.rnd() * 1.2; const p = L[Math.floor(this.rnd() * L.length)]; m.a = Math.atan2(p.x - m.x, p.z - m.z); this.strike('lash', m.id, m.x, m.z, m.a); } }
  }
  // ---------- Боссы ----------
  begin(i, m) { this.bs = BOSSAT[i]; this.cur = m; m.sq = 0; m.cd = 2.2; m.ph = 0; this.ev('boss', { i, m }); }
  won(i) { this.gw = this.wipes; this.bs = -1; this.bk[i] = 1; this.cur = null; this.A = []; this.E = []; this.H = []; for (const m of this.M) if (m.sum || MOB[m.k].still && m.k !== 'crack') { m.hp = 0; m.dead = 1; } this.ev('won', { i }); this.breath(1); if (this.seals === 3 && !this.dr[0]) this.open(0); }
  breath(k = .3) { for (const p of this.P) if (p.mine) { p.fl = Math.min(p.fm, p.fl + 1); p.held = 0; if (p.dn && k === 1) this.rise(p, .6); if (!p.dn) this.give(p, p.mx * k, 0); } }
  boss(m, p, d, a, dt) {
    const q = MOB[m.k], A = AREA[this.bs] || AREA[0], f = m.hp / m.mx, L = this.live, n = L.length, rn = this.rnd, all = (k, s) => { for (const o of L) this.strike(k, m.id, o.x, o.z, 0, s); }; m.ft = (m.ft ?? 20) - dt; if (this[m.k](m, p, d, a, dt, f, A, L, all)) return;
    if (m.cd > 0) { m.mv = 0; if (!m.inv && d > q.r + 2.2) { const v = q.sp * (m.ph > 1 ? 1.2 : 1); this.walk(m, sin(a) * v * dt, cos(a) * v * dt, q.r * .7); m.mv = 1; } return; } m.sq++; m.mv = 0; void n; void rn; this[m.k + 'Do'](m, p, d, a, L, all, A);
  }
  // Ворчун: корни веером, грибы-хлопушки, которые надо успеть сбить, а в ярости катается по поляне
  stump(m, p, d, a, dt, f) { if (f < .5 && !m.ph) { m.ph = 1; m.cd = 1.6; this.ev('phase', { m, n: 1 }); } if (m.ch > 0 && m.cd <= 0) { this.strike('roll', m.id, m.x, m.z, a); m.cd = 9; return 1; } }
  stumpDo(m, p, d, a, L) {
    const s = m.ph ? ['roll', 'mush', 'slam', 'root', 'quake', 'lob'] : ['slam', 'root', 'mush', 'quake', 'lob']; let k = s[m.sq % s.length]; if (k === 'slam' && d > 6) k = 'root';
    if (k === 'slam') { this.strike('slam', m.id, m.x, m.z, a); m.cd = 2.4; } if (k === 'root') { const n = m.ph ? 2 : 1; for (let i = -n; i <= n; i++) this.strike('root', m.id, m.x, m.z, a + i * .5); m.cd = 2.6; } if (k === 'quake') { this.strike('quake', m.id, m.x, m.z, 0); m.cd = 2.7; } if (k === 'lob') { for (const o of L) { this.strike('rose', m.id, o.x, o.z, 0); this.strike('rose', m.id, o.x + (this.rnd() - .5) * 9, o.z + (this.rnd() - .5) * 9, 0); } m.cd = 2.2; }
    if (k === 'mush') { this.adds(Array(this.cnt > 1 ? 3 : 2).fill('mush'), p); m.cd = 2.4; this.ev('say', { m, n: 0 }); } if (k === 'roll') { m.ch = 2; this.strike('roll', m.id, m.x, m.z, a); m.cd = 9; }
  }
  // Хозяйка омута: панцирь спереди, волны с проходом и потоп, от которого спасают сухие камни
  crab(m, p, d, a, dt, f) { if (f < .5 && !m.ph) { m.ph = 1; m.cd = 1.4; this.adds(this.cnt > 1 ? ['hop', 'hop', 'wisp'] : ['hop', 'wisp'], p); this.ev('phase', { m, n: 1 }); } if (m.fl2 && !this.A.some(a => a.k === 'flood')) { m.fl2 = 0; m.stun = 4.2; m.opn = 1; this.ev('open', { m }); return 1; } }
  crabDo(m, p, d, a, L, all, A) {
    if (m.ft < 0) { m.ft = 27; this.strike('flood', m.id, A.x, A.z, 0, 1 + Math.floor(this.rnd() * 40)); m.fl2 = 1; m.cd = 3.6; this.ev('say', { m, n: 1 }); return; } const s = ['claw', 'tide', 'fan', 'claw', 'spin', 'tide']; let k = s[m.sq % s.length]; if (k === 'claw' && d > 7) k = 'fan';
    if (k === 'claw') { this.strike('claw', m.id, m.x, m.z, m.a); m.cd = 2.7; } if (k === 'fan') { this.strike('spit', m.id, m.x, m.z, a, m.ph ? 7 : 5); m.cd = 2; } if (k === 'spin') { this.hazard('beam', m.x, m.z, a + 1.2, 2, this.rnd() < .5 ? 75 : -75, 12); m.cd = 5; this.ev('spin', { m }); }
    if (k === 'tide') { const t = this.rnd() * TAU; this.hazard('wall', A.x, A.z, t, Math.round((this.rnd() - .5) * 110), 62, A.r); if (m.ph) this.hazard('wall', A.x, A.z, t + Math.PI / 2, Math.round((this.rnd() - .5) * 110), 50, A.r); m.cd = m.ph ? 3.6 : 3; }
  }
  // Мастер Горн: огненные спицы и лужи. Дважды уходит в жар, и его надо остудить двумя вентилями
  smith(m, p, d, a, dt, f, A) {
    if (!m.inv && (f < .67 && !m.ph || f < .34 && m.ph === 1)) { m.ph++; m.inv = 1; this.va = [0, 0]; m.x = A.x; m.z = A.z; this.A = []; m.ad = 1; this.hazard('beam', A.x, A.z, 0, 2, m.ph > 1 ? -45 : 45, 9); this.ev('shield', { m }); m.cd = 2; return 1; }
    if (m.inv) { if (this.va[0] && this.va[1]) { m.inv = 0; m.stun = 5.5; m.opn = 1; m.vul = 5.5; m.vk = 25; this.H = this.H.filter(h => h.k !== 'beam'); this.ev('open', { m }); this.breath(.2); return 1; } if ((m.ad -= dt) < 0) { m.ad = 5.2; if (this.M.filter(o => o.sum && o.hp > 0).length < 2 + this.cnt) this.adds(this.cnt > 1 ? ['coal', 'coal', 'coal'] : ['coal', 'coal'], p); } if (m.cd <= 0) { for (const o of this.live) this.strike('ember', m.id, o.x, o.z, 0); m.cd = 3.4; } return 1; }
  }
  smithDo(m, p, d, a, L, all) {
    const s = ['slam', 'ember', 'stomp', 'beam', 'rush', 'ember', 'quake']; let k = s[m.sq % s.length]; if ((k === 'slam' || k === 'stomp') && d > 6.5) k = 'rush';
    if (k === 'slam') { this.strike('slam', m.id, m.x, m.z, a); m.cd = 2.3; } if (k === 'ember') { all('ember'); for (let i = 0; i < 2 + m.ph; i++) { const o = L[i % L.length], A = this.rnd() * TAU, D = 3 + this.rnd() * 3; this.strike('ember', m.id, o.x + sin(A) * D, o.z + cos(A) * D, 0); } m.cd = 2.2; } if (k === 'stomp') { this.strike('stomp', m.id, m.x, m.z, 0); m.cd = 2.1; } if (k === 'quake') { this.strike('quake', m.id, m.x, m.z, 0); m.cd = 2.6; } if (k === 'rush') { this.strike('rush', m.id, m.x, m.z, a); m.cd = 2.8; } if (k === 'beam') { this.hazard('beam', m.x, m.z, a + .9, 3, (this.rnd() < .5 ? 1 : -1) * (50 + m.ph * 8), 15); m.cd = 5.4; this.ev('spin', { m }); }
  }
  // Король: терн, сердца, тени, сжимающийся сад
  king(m, p, d, a, dt, f, A) {
    if (!m.inv && f < .72 && !m.ph) { m.ph = 1; m.inv = 1; m.x = A.x; m.z = A.z; m.hs = null; this.A = []; for (const s of [-1, 1]) this.spawn('heart', A.x + s * 12.8, A.z, { born: .3, sum: 1 }); this.ev('shield', { m }); m.cd = 2; return 1; }
    if (!m.inv && f < .45 && m.ph === 1) { m.ph = 2; m.inv = 1; m.hid = 1; this.A = []; this.H = []; const n = this.cnt > 1 ? 4 : 3, r = Math.floor(this.rnd() * n); m.real = 0; for (let i = 0; i < n; i++) { const b = i / n * TAU + .5, o = this.spawn('shade', A.x + sin(b) * 9.5, A.z + cos(b) * 9.5, { sum: 1, real: i === r ? 1 : 0, cd: 2 + i * .6 }); if (i === r) m.real = o.id; } this.ev('shades', { m }); m.cd = 2; return 1; }
    if (!m.inv && f < .2 && m.ph === 2) { m.ph = 3; m.cd = 2; m.vul = 999; m.vk = 15; this.A = []; this.hazard('ring', A.x, A.z, 0, 13, 600, 0); this.ev('phase', { m, n: 3 }); return 1; }
    if (m.hid) { const R = this.M.find(o => o.id === m.real && o.hp > 0); if (!R) { m.hid = 0; m.inv = 0; m.stun = 4.5; m.opn = 1; for (const o of this.M) if (o.k === 'shade') { o.hp = 0; o.dead = 1; } this.A = []; this.ev('open', { m }); this.breath(.2); return 1; } const S = this.M.filter(o => o.k === 'shade' && o.hp > 0).length; if (m.sn !== undefined && S < m.sn) { this.adds(this.cnt > 1 ? ['bug', 'bug', 'spore'] : ['bug', 'bug'], p); this.ev('wrong', { m }); } m.sn = S; return 1; }
    if (m.inv) { const H = this.M.filter(o => o.k === 'heart' && o.hp > 0); if (!H.length) { m.inv = 0; m.stun = 4.5; m.opn = 1; this.breath(.2); this.ev('open', { m }); return 1; } if (H.length === 1 && this.live.length > 1) { m.hs = (m.hs ?? 11) - dt; if (m.hs <= 0) { const s = H[0].x > A.x ? -1 : 1, o = this.spawn('heart', A.x + s * 12.8, A.z, { born: .3, sum: 1 }); o.hp = o.mx * .5; m.hs = null; this.ev('regrow', { m }); } } else m.hs = null; if (m.cd <= 0) { m.sq++; if (m.sq % 3 === 0 && this.M.filter(o => o.sum && !MOB[o.k].still).length < 3) this.adds(['bug', 'bug'], p); else for (const o of this.live) this.strike('rose', m.id, o.x, o.z, 0); m.cd = 3.2; } return 1; }
  }
  kingDo(m, p, d, a, L, all, A) {
    const ph = m.ph, fast = [1, .9, .8, .72][ph]; if (ph && m.ft < 0) { m.ft = ph > 2 ? 99 : 26; this.strike('storm', m.id, A.x, A.z, 0, 1 + Math.floor(this.rnd() * 40)); m.cd = 3.8; this.ev('say', { m, n: 2 }); return; }
    const seq = [['slam', 'lash', 'stomp', 'roses', 'orbs'], ['lash', 'wall', 'slam', 'trap', 'wave', 'roses', 'orbs', 'stomp'], ['beam', 'slam', 'orbs', 'lash', 'wall', 'roses', 'adds', 'wave'], ['orbs', 'slam', 'lash', 'stomp', 'roses']][ph]; let k = seq[m.sq % seq.length]; if (k === 'trap' && L.length < 2) k = 'roses'; if ((k === 'slam' || k === 'stomp') && d > 6.5) k = 'lash';
    if (k === 'slam') { this.strike('slam', m.id, m.x, m.z, a); m.cd = 2.5 * fast; } else if (k === 'stomp') { this.strike('stomp', m.id, m.x, m.z, 0); m.cd = 2.3 * fast; } else if (k === 'lash') { const n = ph > 1 ? 2 : 1; for (let i = -n; i <= n; i++) this.strike('lash', m.id, m.x, m.z, a + i * .42); m.cd = 2.8 * fast; } else if (k === 'wave') { this.strike('wave', m.id, m.x, m.z, 0); m.cd = 3 * fast; } else if (k === 'trap') { const o = L[Math.floor(this.rnd() * L.length)]; this.strike('trap', m.id, o.x, o.z, 0); m.cd = 2.4; } else if (k === 'orbs') { const n = ph > 1 ? 14 : 11; this.strike('orbs', m.id, m.x, m.z, a, n); if (ph) this.strike('spray', m.id, m.x, m.z, a + Math.PI / n, n); m.cd = 2.4 * fast; }
    else if (k === 'wall') { const t = this.rnd() * TAU; this.hazard('wall', A.x, A.z, t, Math.round((this.rnd() - .5) * 130), 66, A.r); if (ph > 1) this.hazard('wall', A.x, A.z, t + Math.PI, Math.round((this.rnd() - .5) * 130), 48, A.r); m.cd = 3.2; } else if (k === 'beam') { this.hazard('beam', m.x, m.z, a + .8, 4, (this.rnd() < .5 ? 1 : -1) * 42, 18); m.cd = 5.2; this.ev('spin', { m }); } else if (k === 'adds') { if (this.M.filter(o => o.sum).length < 4) this.adds(this.cnt > 1 ? ['bug', 'bug', 'spore'] : ['bug', 'spore'], p); m.cd = 2.5; }
    else { for (const o of L) { this.strike('rose', m.id, o.x, o.z, 0); for (let i = 0; i < 1 + Math.min(2, ph); i++) { const t = this.rnd() * TAU, D = 3.5 + this.rnd() * 3; this.strike('rose', m.id, o.x + sin(t) * D, o.z + cos(t) * D, 0); } } m.cd = 2.9 * fast; }
  }
  // ---------- Двери, загадки, находки ----------
  open(i) { if (i < 0 || this.dr[i]) return; this.dr[i] = 1; this.ev('door', { i }); }
  seqOf(r) { let s = this.seed % 9973 * 31 + r * 977 + 5; const L = []; for (let i = 0; i < 3 + r; i++) { s = (s * 16807 + 11) % 2147483647; let k = s % 6; if (k === L.at(-1)) k = (k + 1 + s % 4) % 6; L.push(k); } return L; }
  holder() { return this.live.find(p => hy(p.x - PLATE[0], p.z - PLATE[1]) < 1.7)?.i ?? -1; }
  loot(n) { const k = CHEST[n][3]; if (k === 'point' || k === 'bite') this.bp++; this.send(9, n); this.ev('take', { n }); }
  // Действие: 0 камень, 1 лампа, 2 сундук, 3 вентиль, 4 костёр, 5 рычаг
  use(k, i, n) {
    if (!this.host) { this.send(5, k, n || 0); return; } const p = this.P[i]; if (!p) return; const at = (q, r = 3.6) => q && hy(q[0] - p.x, q[1] - p.z) < r;
    if (k === 1) { const l = this.carry(p); if (l) { l.by = -1; l.x = p.x; l.z = p.z; } else if (!p.dn) { const o = this.L.find(l => !l.ok && l.by < 0 && hy(l.x - p.x, l.z - p.z) < 2.6); if (o) o.by = i; } return; } if (p.dn) return;
    if (k === 2 && at(CHEST[n]) && !this.ch[n]) { if (CHEST[n][3] === 'bite') { if (!this.M.some(m => m.k === 'bite')) this.wake(this.spawn('bite', CHEST[n][0], CHEST[n][1], { st: 0, chest: n, sum: 1, xp: MOB.bite.xp, born: .3 }), i); return; } this.ch[n] = 1; this.loot(n); }
    if (k === 3 && at(VALVE[n]) && this.cur?.k === 'smith' && this.cur.inv && !this.va[n]) { this.va[n] = 1; this.ev('valve', { n }); } if (k === 4 && at(CAMP[n], 4) && this.bs < 0) { this.cp = n; this.cs[n] = 1; this.ev('camp', { n }); } if (k === 5 && at(LEVER[n])) this.open(5);
    if (k) return; const r = this.rn; if (!r || r.z > 0 || !at(STONE(n))) return; const solo = this.cnt < 2; if (!solo) { const h = this.holder(); if (h < 0 || h === i) return this.ev('need', { p }); if (h === r.lh) return this.ev('swap2', { p }); }
    const q = this.seqOf(r.r); r.last = n; r.k = (r.k || 0) + 1; if (q[r.s] === n) { r.s++; r.ok = 1; if (r.s >= q.length) { r.r++; r.s = 0; r.z = 1.6; r.lh = solo ? -1 : this.holder(); if (r.r >= 3) { this.rn = null; this.gain(50); return this.open(1); } } } else { r.s = 0; r.ok = 0; r.z = 1; if (this.M.filter(m => m.sum).length < 4) this.adds(['hop', 'wisp'], p); }
  }
  // Отдых у костра: здоровье и настойки у всех, кто рядом
  rest(p) { p.fl = p.fm; p.hp = p.mx; p.held = 0; }
  fresh(p) { const c = CAMP[this.cp]; p.dn = 0; p.hp = p.mx; p.sh = 0; p.held = 0; p.dash = null; p.ram = null; p.bf = {}; p.fl = p.fm; p.cd.fill(0); p.inv = 1.5; p.tr = []; p.x = c[0] + (p.i % 2 ? 1.5 : -1.5); p.z = c[1] + 1.6; if (sdf(p.x, p.z) < .6) { p.x = c[0]; p.z = c[1] + 1.4; } }
  wipe() { this.wipes++; const b = this.bs; this.bs = -1; this.A = []; this.E = []; this.H = []; this.Z = []; this.B = []; this.cur = null; this.va = [0, 0]; this.M = this.M.filter(m => !m.sum && m.k !== 'cage'); for (const m of this.M) { if (MOB[m.k].boss) { m.dead = 1; } else if (m.st) { m.st = 0; m.x = m.hx; m.z = m.hz; m.hp = m.mx; m.thr = {}; m.stun = m.cast = 0; m.dot = m.rush = null; } } this.M = this.M.filter(m => !m.dead); BK.forEach((k, i) => { if (!this.bk[i]) this.bossIn(i); }); for (const l of this.L) if (l.by >= 0) l.by = -1; for (const p of this.P) if (p.mine) this.fresh(p); this.ev('wipe', { b }); }
  world(dt) {
    if (this.P.every(p => p.dn || p.off)) { if ((this.wd = (this.wd || 0) + dt) > 2.4) { this.wd = 0; this.wipe(); } return; } this.wd = 0; if (this.rn) { this.rn.z = Math.max(0, this.rn.z - dt); this.rn.h = this.holder(); }
    if (this.L.length && !this.dr[6]) { const A = AREA[DARK]; for (const l of this.L) { const p = this.P[l.by]; if (!p) { l.by = -1; continue; } l.x = p.x; l.z = p.z; if (p.dn || p.off) { l.by = -1; continue; } SOCK.forEach((s, i) => { if (l.by >= 0 && !this.L.some(o => o.ok === i + 1) && hy(s[0] - p.x, s[1] - p.z) < 1.9) { l.ok = i + 1; l.by = -1; l.x = s[0]; l.z = s[1]; this.ev('lit', { l }); } }); } if (this.L.every(l => l.ok)) { this.gain(50); this.M.forEach(m => { if (m.sum) { m.hp = 0; m.dead = 1; } }); this.open(6); return; }
      const I = this.live.filter(p => hy(p.x - A.x, p.z - A.z) < A.r); if (I.length) { if ((this.dw = (this.dw ?? 2) - dt) <= 0) { this.dw = 5; if (this.M.filter(m => m.sum && m.hp > 0).length < 1 + this.cnt * 2) this.adds(this.rnd() < .4 ? ['bug', 'spore'] : this.rnd() < .5 ? ['bug', 'bug'] : ['wisp', 'bug'], I[0]); } if ((this.sw = (this.sw ?? 5) - dt) <= 0) { this.sw = 5.5; this.strike('sweep', 0, A.x - 14, A.z + this.rnd() * 18 - 9, Math.PI / 2); } } }
  }
  // ---------- Шаг ----------
  step(dt) {
    this.t += dt; for (const p of this.P) this.player(p, dt); if (this.host) for (const m of [...this.M]) if (m.hp > 0) this.mob(m, dt); for (const m of this.M) m.fl = Math.max(0, (m.fl || 0) - dt);
    for (const a of this.A) { const T = ATK[a.k].T; a.t += dt; if (a.t >= T && !a.done) { a.done = 1; this.land(a); } } this.A = this.A.filter(a => !a.done);
    for (const h of this.H) { h.t += dt; for (const p of this.P) if (p.mine && !p.dn && !(p.hz > 0) && this.hot(h, p.x, p.z)) { p.hz = h.k === 'pool' || h.k === 'ring' ? .5 : .8; this.hurt(p, { pool: 6, ring: 8, beam: 18, wall: 19 }[h.k]); } } this.H = this.H.filter(h => h.t < h.T);
    for (const e of this.E) { e.t += dt; e.x += e.vx * dt; e.z += e.vz * dt; if (e.t > 4 || sdf(e.x, e.z) < 0 || this.shutAt(e.x, e.z, 0)) e.x1 = 1; else for (const p of this.P) if (!p.dn && hy(p.x - e.x, p.z - e.z) < .7 && !(p.inv > 0)) { if (p.mine) this.hurt(p, e.d, { src: e.src }); e.x1 = 1; } for (const z of this.Z) if (z.dome && hy(z.x - e.x, z.z - e.z) < z.r) e.x1 = 1; } this.E = this.E.filter(e => !e.x1);
    this.bolts(dt); this.zones(dt); if (this.host) this.world(dt); this.M = this.M.filter(m => !m.dead); this.level();
  }
  bolts(dt) {
    for (const b of this.B) { b.life -= dt; if (b.home) { const m = this.near(b, 9, b.a, 1.3); if (m) b.a += cl(dA(b.a, Math.atan2(m.x - b.x, m.z - b.z)), -7 * dt, 7 * dt); } b.x += sin(b.a) * b.v * dt; b.z += cos(b.a) * b.v * dt;
      for (const m of [...this.M]) { if (m.hp <= 0 || m.hid || b.hit.has(m) || b.x1 || hy(m.x - b.x, m.z - b.z) > MOB[m.k].r + b.r) continue; b.hit.add(m); if (b.foc) b.p.foc = m.id; const o = { ...b.o, dot: b.dot ? b.dot * this.dm(b.p) : b.o?.dot }; if (b.own) { if (b.ex) this.boom(b.p, b.x, b.z, b.ex, b.d, o); else this.hit(b.p, m, b.d, o); if (b.lh) this.light(b.p, b.lh); } if (b.ch) { let c = m, d = b.d; for (let i = 0; i < b.ch; i++) { const e = this.M.filter(e => !b.hit.has(e) && e.hp > 0 && !e.hid && hy(e.x - c.x, e.z - c.z) < 5.5).sort((u, v) => hy(u.x - c.x, u.z - c.z) - hy(v.x - c.x, v.z - c.z))[0]; if (!e) break; b.hit.add(e); d *= b.chk; if (b.own) this.hit(b.p, e, d, o); this.ev('chain', { a: c, b: e, k: b.k }); c = e; } } this.ev('pop', { b }); if (b.pool) this.pool(b); if (!b.pi) b.x1 = 1; }
      if (!b.x1 && (b.life <= 0 || sdf(b.x, b.z) < 0 || this.shutAt(b.x, b.z, 0))) { b.x1 = 1; if (b.ex && b.pool) { if (b.own) this.boom(b.p, b.x, b.z, b.ex, b.d, b.o || {}); this.pool(b); this.ev('pop', { b }); } } } this.B = this.B.filter(b => !b.x1);
  }
  pool(b) { if (b.pd) return; b.pd = 1; const q = b.pool, p = b.p; this.Z.push({ k: q.vis, p, own: b.own, x: b.x, z: b.z, r: q.r, t: 0, T: q.T, n: q.n, d: q.d * this.dm(p), o: { slow: q.slow } }); }
  // Светлячок лечит того, кому хуже
  light(p, h) { const o = [...this.live].sort((a, c) => a.hp / a.mx - c.hp / c.mx)[0]; if (!o || o.hp >= o.mx) return; if (o.mine) this.give(o, h, 0); else if (o.hp < o.mx * .97) { p.lh = (p.lh || 0) + h; if (p.lh >= 6) { this.send(4, Math.round(p.lh), 0, 0); p.lh = 0; } p.st.h += h; } }
  zones(dt) {
    for (const z of this.Z) { const o = z.t; z.t += dt; if (z.fol === 1) { z.x = z.p.x; z.z = z.p.z; }
      if (z.k === 'dew') { if (z.t > .5) for (const p of this.P) if (!z.x1 && p.mine && !p.dn && p.hp < p.mx - 1 && hy(p.x - z.x, p.z - z.z) < 1.3) { this.give(p, p.mx * .15, 0); z.x1 = 1; this.ev('dew', { p }); } }
      else if (z.mine) { if (z.t > .4 && this.M.some(m => m.hp > 0 && !m.hid && !MOB[m.k].still && hy(m.x - z.x, m.z - z.z) < z.r + MOB[m.k].r * .6)) { if (z.own) this.boom(z.p, z.x, z.z, z.R, z.d, z.o); this.ev('zpop', { z: { ...z, r: z.R } }); z.x1 = 1; } }
      else if (z.walk) this.spirit(z, dt);
      else if (z.pet) { if (z.fol === 2) { const a = this.t * 1.7; z.x = z.p.x + sin(a) * 1.8; z.z = z.p.z + cos(a) * 1.8; } if ((z.c -= dt) <= 0) { z.c = z.rate; const m = this.near(z, z.r); if (z.h) for (const p of this.P) if (p.mine && !p.dn && hy(p.x - z.x, p.z - z.z) < z.hr) this.give(p, z.h, 0); if (m) { z.a = Math.atan2(m.x - z.x, m.z - z.z); this.ev('pet', { z, m }); if (!z.d) ; else if (z.big) { if (z.own) for (const e of [...this.M]) if (e.hp > 0 && hy(e.x - z.x, e.z - z.z) < z.r + MOB[e.k].r) { e.thr && (e.thr[z.p.i] = (e.thr[z.p.i] || 0)); this.hit(z.p, e, z.d, { slow: 1 }); } } else this.B.push({ p: z.p, own: z.own, x: z.x, z: z.z, a: z.a, v: 22, life: .6, r: .6, hit: new Set(), d: z.d, k: z.k === 'hawk' ? 'feather' : 'seed' }); } } }
      else if (z.n) { if (z.aura) for (const p of this.P) if (!p.dn && hy(p.x - z.x, p.z - z.z) < z.r) p.bf[z.k] = { ...z.aura, t: .4 }; const q = z.T / z.n; if (Math.floor(z.t / q) > Math.floor(o / q)) { if (z.own && z.d) this.boom(z.p, z.x, z.z, z.r, z.d, z.o); if (z.h) for (const p of this.P) if (p.mine && !p.dn && hy(p.x - z.x, p.z - z.z) < z.r) this.give(p, z.h, 0); this.ev('ztick', { z }); } if (z.t >= z.T && z.end) { if (z.own) this.boom(z.p, z.x, z.z, z.end.r, z.end.d, {}); this.ev('zpop', { z: { ...z, r: z.end.r } }); } }
      else if (z.t >= z.T && !z.fx) { z.fx = 1; if (z.own) this.boom(z.p, z.x, z.z, z.r, z.d, z.o); this.ev('zpop', { z }); if (z.pool) this.pool({ p: z.p, own: z.own, x: z.x, z: z.z, pool: z.pool }); } if (z.pet && z.end && z.t >= z.T) { if (z.own) this.boom(z.p, z.x, z.z, z.end.r, z.end.d, {}); this.ev('zpop', { z: { ...z, r: z.end.r } }); } if (z.t >= z.T) z.x1 = 1; } this.Z = this.Z.filter(z => !z.x1);
  }
  // ---------- Снимок для второго ----------
  // Чудовища строкой по 12 знаков, состояние мира битами: так помещается в одно сообщение
  snap(g) {
    const near = this.M.filter(m => m.hp > 0 && (m.k !== 'cage' || 1) && (!g || hy(m.x - g.x, m.z - g.z) < 34)).sort((a, b) => b.st - a.st).slice(0, 34); let m = ''; for (const o of near) m += e2(o.id) + e1(MK.indexOf(o.k)) + e2((o.x + 130) * 14) + e2((o.z + 195) * 14) + e2(Math.ceil(o.hp / o.mx * 1000)) + e1(((o.a % TAU + TAU) % TAU) * 10) + e1((o.stun > 0 ? 1 : 0) | (o.inv ? 2 : 0) | (o.mv ? 4 : 0) | (o.ice > 0 ? 8 : 0) | (o.cast ? 16 : 0) | (o.hid ? 32 : 0)) + e1((o.ph || 0) | (o.el ? 4 : 0) | (o.real ? 8 : 0) | (o.opn ? 16 : 0) | (o.st ? 32 : 0));
    const b = [...this.pk, ...this.dr, ...this.ch, ...this.cs, ...this.bk, ...this.va]; let w = ''; for (let i = 0; i < b.length; i += 6) { let v = 0; for (let j = 0; j < 6; j++) if (b[i + j]) v |= 1 << j; w += B64[v]; }
    return { m, w, g: [Math.round(this.xp), this.bp, this.cp, this.bs + 1, this.wipes], ...(this.L.length ? { l: this.L.map(l => [r0(l.x), r0(l.z), l.by, l.ok]) } : {}), ...(this.rn ? { n: [this.rn.r, this.rn.s, this.rn.h, this.rn.lh, this.rn.last ?? -1, this.rn.k || 0, this.rn.ok || 0] } : {}) };
  }
  take(s) {
    if (this.host || !s || typeof s.m !== 'string' || typeof s.w !== 'string' || !Array.isArray(s.g)) return; const [xp, bp, cp, bs, wi] = s.g.map(v => +v || 0); if (wi > this.wipes) { this.wipes = wi; this.cp = cl(cp, 0, CAMP.length - 1); this.bs = -1; this.M = []; this.A = []; this.E = []; this.Z = []; this.H = []; for (const p of this.P) if (p.mine) this.fresh(p); this.ev('wipe', {}); }
    { const S = [this.pk, this.dr, this.ch, this.cs, this.bk, this.va]; let k = 0; S.forEach((L, n) => L.forEach((v, i) => { const on = d1(s.w[k / 6 | 0] || 'A') >> k % 6 & 1; k++; if (on === v) return; L[i] = on; if (on && n === 1) this.ev('door', { i }); if (on && n === 3) this.ev('camp', { n: i }); if (on && n === 4) { this.A = []; this.E = []; this.H = []; this.gw = this.wipes; this.ev('won', { i }); this.breath(1); } if (on && n === 5) this.ev('valve', { n: i }); })); }
    this.xp = Math.max(0, xp); this.bp = cl(bp, 0, 20); this.cp = cl(cp, 0, CAMP.length - 1); if (bs - 1 !== this.bs) { this.bs = cl(bs - 1, -1, AREA.length - 1); if (this.bs >= 0) this.ev('boss', { i: BOSSAT.indexOf(this.bs) }); else { this.H = []; this.A = []; } }
    const ids = new Set(); for (let i = 0; i + 12 <= s.m.length; i += 12) { const id = d2(s.m, i), k = MK[d1(s.m[i + 2])], x = d2(s.m, i + 3) / 14 - 130, z = d2(s.m, i + 5) / 14 - 195, hp = d2(s.m, i + 7), a = d1(s.m[i + 9]) / 10, f = d1(s.m[i + 10]), g = d1(s.m[i + 11]); if (!k) continue; ids.add(id); let m = this.M.find(m => m.id === id); if (!m || m.k !== k) { if (m) m.dead = 1; m = { id, k, x, z, a, mx: 1000, thr: {}, born: g & 32 && !MOB[k].boss ? .7 : 0 }; this.M.push(m); if (k === 'cage') m.who = this.P.reduce((b, p) => hy(p.x - x, p.z - z) < hy(b.x - x, b.z - z) ? p : b).i; if (m.born) this.ev('born', { m }); } m.tx = x; m.tz = z; if (hy(m.x - x, m.z - z) > 8) { m.x = x; m.z = z; } m.hp = hp; m.a += dA(m.a, a) * .5; m.stun = f & 1; const inv = f & 2, hid = f & 32, ph = g & 3; if (MOB[k].boss) { if (hid && !m.hid) this.ev('shades', { m }); else if (inv && !m.inv) this.ev('shield', { m }); if (!inv && m.inv) { this.breath(.2); this.ev('open', { m }); } if (ph !== (m.ph || 0) && !inv) this.ev('phase', { m, n: ph }); this.cur = m; } m.inv = inv; m.hid = hid; m.ph = ph; m.mv = f & 4; m.ice = f & 8 ? .3 : 0; m.cast = f & 16; m.el = g & 4 ? 1 : 0; m.real = g & 8; const op = g & 16; m.opn = op; const st = g & 32 ? 1 : 0; if (st && m.st === 0) this.ev('wake', { m }); m.st = st; }
    for (const m of this.M) if (!ids.has(m.id) && !m.dead) { m.ms = (m.ms || 0) + 1; if (m.ms > 1) { m.hp = 0; m.dead = 1; } } else m.ms = 0; this.M = this.M.filter(m => !m.dead); if (this.bs < 0) this.cur = null;
    this.L = Array.isArray(s.l) ? s.l.map((l, i) => { const o = this.L[i]; if (o && !o.ok && l[3]) this.ev('lit', { l: { x: l[0] / 10, z: l[1] / 10 } }); return { x: l[0] / 10, z: l[1] / 10, by: l[2], ok: l[3] }; }) : []; if (Array.isArray(s.n)) { const [r, q, h, lh, last, k, ok] = s.n; this.rn = { r, s: q, h, lh, last, k, ok, z: 0 }; } else this.rn = null;
  }
  glide(dt) { if (this.host) return; const k = Math.min(1, dt * 9); for (const m of this.M) if (m.tx !== undefined) { m.x += (m.tx - m.x) * k; m.z += (m.tz - m.z) * k; if (m.born > 0) m.born -= dt; } }
  // Второй остался один: чудовищ теперь ведёт он
  lead() { this.host = 1; const b = this.bs; this.bs = -1; this.A = []; this.H = []; this.E = []; this.cur = null; this.va = [0, 0]; const L = this.L, r = this.rn; this.populate(); L.forEach((l, i) => { if (this.L[i] && l.ok) Object.assign(this.L[i], l); }); if (r && this.rn) Object.assign(this.rn, { r: r.r, s: 0 }); return b; }
}
export { AREA, DOOR, CAMP, CHEST, LEVER, PACK, STONE, PLATE, SOCK, VALVE, SONG, DARK, BOSSAT, BK };
