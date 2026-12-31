// Питомцы-помощники: следопыт ищет клады, носильщик собирает урожай, прыгун сидит на макушке, рыбачок помогает у воды
import { T, CLAY, Build, instance } from './engine.js';
import { model } from './models.js';
import { D as M3 } from './models4.js';
import { ground, edge, slope } from './terrain.js';
import { shove } from './solid.js';
const D = n => window.eval(n), lerp = T.MathUtils.lerp, turn = (a, b, k) => { const d = b - a; return a + Math.atan2(Math.sin(d), Math.cos(d)) * k; };
M3('p_crate', b => { b.box('#c98a5a', .62, .34, .46, 0, .17, 0, { b: .05 }).box('#e8b98a', .66, .07, .5, 0, .3, 0, { b: .02 }).box('#e8b98a', .66, .07, .5, 0, .08, 0, { b: .02 }); });
const wing = s => { const b = new Build({ ao: 0 }); for (let i = 0; i < 4; i++) b.cap(i % 2 ? '#fff' : '#ffe6f0', .075, .34 - i * .05, s * (.2 + i * .1), .12 - i * .07, 0, { r: [0, 0, s * (-1.25 - i * .12)], s: [1, 1, .5] }); return new T.Mesh(b.geo(), CLAY); };
const pow = p => 1 + Math.min(5, Math.floor((p.lv || 0) / 5)) * .12 + (D('TALENT')[p.id] === p.role ? .45 : 0);
const TRAIN = new Set(['walk', 'dig', 'fish']);
export const Helpers = {
  // true, если питомец занят делом и обычная прогулка ему не нужна
  tick(W, e, dt, t) {
    const p = e.p, r = p.role; if (e.role !== r) this.reset(W, e, r); if (!r || W.edit || !W.act3) { if (e.busy) this.home(W, e); return false; } e.busy = 1;
    if (e.wait3) { if (UI.ph) { e.g.position.set(e.X, e.h, e.Z); return this.end(e, 0, dt); } e.wait3 = 0; e.pet.hap = 0; }
    return this[r](W, e, dt, t);
  },
  // Позвали на снимок: стоит рядом, а потом возвращается к своему делу
  call(e) { e.X = (e.p.x - 1400) / 50; e.Z = (e.p.y - 950) / 50; e.h = ground(e.X, e.Z); e.off = 1; e.wait3 = 1; },
  reset(W, e, r) { e.role = r; e.st = null; e.wt = r === 'carry' ? 2 : rnd(8, 16); if (e.wings) { e.wings.forEach(w => w.parent?.remove(w)); e.wings = null; } if (e.crate) { e.g.remove(e.crate); e.crate = null; } if (e.busy) this.home(W, e); if (r === 'jump') { e.wings = [-1, 1].map(s => { const w = wing(s); w.position.set(s * .2, .62, -.12); e.pet.in.add(w); return w; }); } },
  home(W, e) { e.busy = 0; e.g.scale.setScalar(e.p.s); e.g.visible = true; e.tr = null; const h = W.hero; if (W.land(h.x, h.y) && !h.room && Math.hypot(e.p.x - h.x, e.p.y - h.y) > 1) { if (e.X !== undefined && W.land(e.X * 50 + 1400, e.Z * 50 + 950)) { e.p.x = e.X * 50 + 1400; e.p.y = e.Z * 50 + 950; } } e.q.tx = e.p.x; e.q.ty = e.p.y; e.X = undefined; },
  put(e, x, y, z) { e.X = x; e.Z = z; e.h = y; e.g.position.set(x, y, z); if (edge(x, z) < .96 && Math.abs(y - ground(x, z)) < .4) { e.p.x = x * 50 + 1400; e.p.y = z * 50 + 950; e.q.tx = e.p.x; e.q.ty = e.p.y; } },
  // Паровозик: до трёх питомцев держатся друг за другом. Путь героя сглажен, а каждый ещё и виляет по-своему, поэтому след в след никто не идёт
  train(W, dt) {
    const h = W.hero, P = W.pos(), q = this.tn ||= { P: [], L: 0 }, l = q.P.at(-1), jump = l && Math.hypot(P.x - l[0], P.z - l[2]) + Math.abs(P.y - l[1]) > 7; if (!l || jump || q.room !== !!h.room) { q.room = !!h.room; q.P = []; q.L = 0; q.id = (q.id || 0) + 1; const c = Math.sin(h.a), s = Math.cos(h.a); for (let k = 12; k >= 0; k--) { const x = P.x - c * k * .6, z = P.z - s * k * .6, y = W.isle.surf(x, z, P.y + 1, h.room).h; q.P.push([x, y > -50 ? y : P.y, z, q.L]); q.L += .6; } q.L -= .6; }
    else { const d = Math.hypot(P.x - l[0], P.z - l[2]); if (d <= .3) l[1] = P.y; else { q.L += d; q.P.push([P.x, P.y, P.z, q.L]); if (q.P.length > 90) q.P.shift(); } }
    q.F = W.pets.filter(e => TRAIN.has(e.p.role) && !e.st && !e.wait3);
  },
  at(q, s) { const L = q.P; let i = L.length - 1; while (i > 0 && L[i - 1][3] > s) i--; if (!i) return L[0]; const a = L[i - 1], b = L[i], k = Math.max(0, Math.min(1, (s - a[3]) / (b[3] - a[3] || 1))); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; },
  follow(W, e, dt) {
    const h = W.hero, P = W.pos(), q = this.tn; if (e.X === undefined) { e.X = (e.p.x - 1400) / 50; e.Z = (e.p.y - 950) / 50; e.h = ground(e.X, e.Z); } if (!q) return 0; const n = Math.max(0, q.F.indexOf(e)), gap = 2 + n * 1.65 + (e.p.u % 3) * .12, end = q.L - gap;
    if (e.tid !== q.id) { const far = Math.hypot(P.x - e.X, P.z - e.Z) > 26 || h.room || q.id > 1 && e.tid; e.tid = q.id; e.s = end; if (far) { const a = this.at(q, end); this.put(e, a[0], a[1], a[2]); W.fx.sparkle(a[0], a[1] + .6, a[2], 12, '#ffe08a', .7); } else e.off = 1; }
    if (Math.hypot(P.x - e.X, P.z - e.Z) + Math.abs(P.y - e.h) > 34) { e.s = end; const a = this.at(q, end); this.put(e, a[0], a[1], a[2]); e.off = 0; W.fx.sparkle(a[0], a[1] + .6, a[2], 12, '#ffe08a', .7); return 0; }
    // догоняет не рывком, а в своём темпе
    const lag = end - e.s; e.v = lerp(e.v || 0, Math.abs(lag) < .12 ? 0 : Math.max(-3, Math.min(12, lag * (3.4 + (e.p.u % 4) * .4))), Math.min(1, dt * 7)); e.s += e.v * dt;
    const A = this.at(q, e.s - .8), B = this.at(q, e.s), C = this.at(q, e.s + .8), ax = C[0] - A[0], az = C[2] - A[2], l = Math.hypot(ax, az) || 1, flat = Math.abs(A[1] - B[1]) + Math.abs(C[1] - B[1]) < .7; let x = B[0], y = B[1], z = B[2]; if (flat && !h.room) { x = (A[0] + B[0] * 2 + C[0]) / 4; z = (A[2] + B[2] * 2 + C[2]) / 4; const w = Math.sin(e.s * .55 + e.p.u * 2.1) * .38 + Math.sin(e.s * .21 + e.p.u) * .22, X = x - az / l * w, Z = z + ax / l * w, g = W.isle.surf(X, Z, y + .5); if (Math.abs(g.h - y) < .5 && edge(X, Z) < .96 && !W.bodies(X, Z).some(b => Math.hypot(b.g.position.x - X, b.g.position.z - Z) < 1.4)) { x = X; z = Z; y = g.h; } else y = W.isle.surf(x, z, y + .5).h > y - .6 ? W.isle.surf(x, z, y + .5).h : y; }
    if (W.wet(x, z) && y < .1) y -= .5;
    if (e.off) { const d = Math.hypot(x - e.X, z - e.Z); e.ot = (e.ot || 0) + dt; if (d < .5 || e.ot > 5) { e.ot = 0; e.off = 0; if (d > 3) W.fx.sparkle(x, y + .6, z, 12, '#ffe08a', .7); } else { this.run(W, e, dt, x, z, 8); return 1; } }
    for (let r = 0; r < 3; r++) for (const o of [...q.F.slice(0, n).map(o => [o.X, o.Z, .46 * (e.p.s + o.p.s)]), [P.x, P.z, .8]]) { let a = x - o[0], c = z - o[1], d = Math.hypot(a, c); if (d >= o[2] || o[0] === undefined) continue; if (d < .05) { a = Math.cos(e.p.u * 2.4); c = Math.sin(e.p.u * 2.4); d = 1; } x = o[0] + a / d * o[2]; z = o[1] + c / d * o[2]; }
    const k = Math.min(1, dt * 14), dx = x - e.X, dz = z - e.Z, m = Math.hypot(dx, dz); this.put(e, e.X + dx * k, lerp(e.h, y, Math.min(1, dt * 16)), e.Z + dz * k); const go = Math.abs(e.v) > .5 || m > .3; if (go && m > .02) e.a = turn(e.a, Math.atan2(dx, dz), Math.min(1, dt * 9)); else if (!go) e.a = turn(e.a, Math.atan2(P.x - e.X, P.z - e.Z), Math.min(1, dt * 1.6)); return go ? 1 : 0;
  },
  // Бежит к цели: упёрся в вещь, обходит сбоку, а если тесно, перепрыгивает
  run(W, e, dt, x, z, v) { let ex = x - e.X, ez = z - e.Z, d = Math.hypot(ex, ez); if (d < .3) return 0; const D0 = d; if (e.tx !== x || e.tz !== z) { e.tx = x; e.tz = z; e.bd = d; e.np = 0; } if (d < e.bd - .05) { e.bd = d; e.np = 0; } else if ((e.np += dt) > 1.3) { e.np = 0; e.av = 0; e.hop = .75; Sound.play('jump'); } if (e.av > 0) { e.av -= dt; const c = Math.cos(1.35 * e.as), n = Math.sin(1.35 * e.as); [ex, ez] = [ex * c - ez * n, ex * n + ez * c]; } const s = Math.min(d, v * dt), Q = [e.X + ex / d * s, e.Z + ez / d * s, 0], y = ground(e.X, e.Z); if (e.hop > 0) e.hop -= dt; else for (const b of W.bodies(Q[0], Q[1])) shove(b, Q, y + .3, y + 1, .3); if (edge(Q[0], Q[1]) > .97) return -1; if (Math.hypot(Q[0] - e.X, Q[1] - e.Z) < s * .45 && !(e.hop > 0)) { if ((e.ob = (e.ob || 0) + dt) > .12) { e.ob = 0; e.an = (e.an || 0) + 1; if (e.an > 3) { e.an = 0; e.av = 0; e.hop = .75; Sound.play('jump'); } else { e.av = .35 + e.an * .3; e.as = e.an % 2 ? 1 : -1; } } } else if (Math.random() < dt * .5) e.an = 0; this.put(e, Q[0], ground(Q[0], Q[1]), Q[1]); if (e.hop > 0) e.g.position.y += Math.sin(Math.min(1, e.hop / .75) * Math.PI) * 1.9; e.a = turn(e.a, Math.atan2(ex, ez), Math.min(1, dt * 9)); e.rt = (e.rt || 0) + dt; return D0; },
  end(e, mv, dt) { e.g.rotation.y = e.a; e.pet.pose(dt, mv); return true; },
  // ---------- следопыт ----------
  dig(W, e, dt, t) {
    const h = W.hero, P = W.pos(), calm = !UI.open && !UI.ph && !h.room && !h.air && !W.isle.w?.x && edge(P.x, P.z) < .95 && !W.isle.surf(P.x, P.z, P.y + .4).p; let mv = 0;
    if (!e.st) { mv = this.follow(W, e, dt); if (calm && (e.wt -= dt * pow(e.p)) < 0) { const X = W.isle.digSpot(); if (X && !e.told && Math.hypot(X[0] - P.x, X[1] - P.z) < 34 && Math.hypot(X[0] - P.x, X[1] - P.z) > 4) { e.told = 1; e.st = { x: X[0], z: X[1], x0: 1 }; } else for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28), r = rnd(4, 9), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (edge(x, z) < .93 && slope(x, z) < .7 && Math.abs(ground(x, z) - P.y) < 2.5 && W.land(x * 50 + 1400, z * 50 + 950) && !W.bodies(x, z).length) { e.st = { x, z }; break; } } if (e.st) { e.rt = 0; W.fx.emit({ x: e.X, y: e.h + 1.8, z: e.Z, vy: 1, life: 1.1, s0: .5, s1: .7, sp: 'star', c: '#ffd34d', r: 0 }); Sound.tone(720, .1, 'triangle', .1); Sound.tone(960, .14, 'triangle', .1, .1); } else e.wt = 6; } }
    else { const s = e.st; if (!s.n) { const d = this.run(W, e, dt, s.x, s.z, 8.5); mv = 1; if (d >= 0 && d < .5) { s.n = .01; s.k = 0; } if (e.rt > 7 || d < 0) { e.st = null; e.wt = 10; e.off = 1; } } else { s.n += dt; const y = ground(s.x, s.z); mv = 1; if (Math.random() < dt * 26) W.fx.emit({ x: s.x, y: y + .15, z: s.z, vx: rnd(-2, 2), vy: rnd(2, 4.5), vz: rnd(-2, 2), g: 13, life: .7, s0: .28, s1: .14, sp: 'dot', c: pick(['#a5744f', '#8a5a3e', '#fff']) }); if ((s.k += dt) > .28) { s.k = 0; Sound.play('tap'); } if (s.n > 1.7) { if (s.x0) { e.pet.hap = 2; W.say?.(`${e.p.nm || 'Следопыт'} нашёл крестик! Там клад!`); } else this.prize(W, e, s.x, y, s.z); e.st = null; e.wt = rnd(42, 70); e.off = 1; } } }
    return this.end(e, mv, dt);
  },
  prize(W, e, x, y, z) { const q = Math.random(), n = e.p.fn = (e.p.fn || 0) + 1, nm = e.p.nm || D('ITEMS')[e.p.id].n; e.pet.hap = 2; W.fx.sparkle(x, y + .6, z, 26, '#ffd34d', 1); Sound.play('magic'); if (n % 9 === 0) return D('found')(`${nm} что-то откопал!`, [D('rollThing')('catch')], 15, 'Нос не подвёл.'); if (q < .5) { const c = rint(4, 12); S.coins += c; UI.hud(); W.toss('p_gem', x, y + .5, z); UI.count(`${nm} нашёл монетки: +${c}`); } else { const k = pick(q < .72 ? ['shell', 'shell', 'berry'] : Object.keys(D('ING')).filter(k => k !== 'fish')), I = D('ING')[k]; D('addTo')('ing', k, 2); W.toss(I[1], x, y + .5, z); UI.count(`${nm} нашёл: ${I[0].toLowerCase()} +2`); } save(); },
  // ---------- носильщик ----------
  carry(W, e, dt, t) {
    if (e.X === undefined) { e.X = (e.p.x - 1400) / 50; e.Z = (e.p.y - 950) / 50; e.h = ground(e.X, e.Z); } if (!e.crate) { e.crate = instance(model('p_crate'), false); e.g.add(e.crate); } let mv = 0; e.crate.position.set(0, (e.pet.k.hy || .8) * .72 + .3 + e.pet.in.position.y, -.28); e.crate.scale.setScalar(.8); const s = e.st, v = 4.6 * pow(e.p);
    if (!s) { if ((e.wt -= dt) > 0) return false; e.wt = 1.2; let b = null, bd = 1e9; for (const q of W.its.values()) if (D('SRC')[q.p.id] && D('growAt')(q.p)) { const d = Math.hypot(q.g.position.x - e.X, q.g.position.z - e.Z); if (d < bd) { bd = d; b = q; } } e.X = (e.p.x - 1400) / 50; e.Z = (e.p.y - 950) / 50; if (!b) return false; e.st = { b, k: 0 }; e.rt = 0; return this.end(e, 0, dt); }
    const go = s.k ? s.f : s.b, gx = go.g.position.x, gz = go.g.position.z; if (!W.its.has(go.p.u) || !s.k && !D('growAt')(s.b.p)) { if (s.k) this.drop(W, e); e.st = null; return false; } const x0 = e.X, z0 = e.Z; this.run(W, e, dt, gx, gz, v); mv = 1; const d = Math.hypot(e.X - gx, e.Z - gz); if (Math.hypot(e.X - x0, e.Z - z0) < v * dt * .3) s.bl = (s.bl || 0) + dt; if (d < 1.5 || s.bl > 1.2 && d < 4 || e.rt > 14) {
      if (!s.k) { const c = D('SRC')[s.b.p.id], n = D('growAt')(s.b.p) * c[1]; s.b.p.t = Date.now(); s.b.sq = 1; s.c = c[0]; s.n = n; e.load = [c[0], n]; const near = Math.hypot(e.X - W.pos().x, e.Z - W.pos().z) < 24; if (near) Sound.play('pop'); s.pic = instance(model(D('ING')[c[0]][1]), false); s.pic.scale.setScalar(.62); s.pic.position.y = .42; e.crate.add(s.pic); W.fx.sparkle(gx, go.g.position.y + 1, gz, 10, '#ffe08a', .8); let f = null, fd = 1e9; for (const q of W.its.values()) if (/^f_/.test(q.p.id)) { const w = Math.hypot(q.g.position.x - e.X, q.g.position.z - e.Z); if (w < fd) { fd = w; f = q; } } save(); if (f) { s.k = 1; s.f = f; s.bl = 0; e.rt = 0; } else { this.drop(W, e); e.st = null; } } else { this.drop(W, e, 1); s.f.sq = .8; e.st = null; e.wt = .8; } }
    return this.end(e, mv, dt);
  },
  drop(W, e, bonus) { const [k, n] = e.load || []; e.load = null; if (e.crate) [...e.crate.children].slice(-1).forEach(c => c === e.st?.pic && e.crate.remove(c)); if (!k) return; const m = n + (bonus ? 1 : 0); D('addTo')('ing', k, m); save(); if (Math.hypot(e.X - W.pos().x, e.Z - W.pos().z) < 24 && !UI.open) { UI.count(`${e.p.nm || 'Носильщик'} принёс: ${D('ING')[k][0].toLowerCase()} +${m}`); W.fx.sparkle(e.X, e.h + 1, e.Z, 12, '#a8f0b0', .8); Sound.play('good'); } },
  // ---------- прыгун ----------
  jump(W, e, dt, t) { const h = W.hero, A = W.act3, k = h.size || 1; if (e.X === undefined) e.X = 0; e.busy = 1; e.h = W.pos().y; const y = W.pos().y + (h.sit ? 0 : 0) + (2.62 + (S.wear?.hat ? .42 : 0)) * k + (A.body?.position.y || 0) * .6; e.g.position.set(W.pos().x - Math.sin(h.a) * .06, y, W.pos().z - Math.cos(h.a) * .06); e.g.scale.setScalar(.62 * k); e.a = h.a; const f = h.air ? 22 : 3; e.wings?.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (Math.sin(t * f) * (h.air ? .7 : .12) + (h.air ? .3 : -.2))); e.g.visible = !h.sit?.part; return this.end(e, 0, dt); },
  // ---------- спутник ----------
  walk(W, e, dt) { return this.end(e, this.follow(W, e, dt), dt); },
  // ---------- рыбачок ----------
  fish(W, e, dt, t) { return this.end(e, this.follow(W, e, dt), dt); }
};
window.Helpers3 = Helpers;
