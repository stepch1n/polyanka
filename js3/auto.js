// Бобровая долина в движении: клетки по два метра, грузы на дорожках, ветер в гирляндах. Считается только здесь, сейв хранит одну расстановку
import { T, CLAY, Build, instance } from './engine.js';
import { VAL, edge, edge0, ground, mulberry } from './terrain.js';
import { model } from './models.js';
import './models7.js';
import { World as W } from './world3d.js';
const D = n => window.eval(n), DV = [[0, 1], [1, 0], [0, -1], [-1, 0]], V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), CS = 2, RMAX = VAL.r - 1.5, key = (x, z) => x + ',' + z, au = p => D('ITEMS')[p.id]?.au;
const cx = p => Math.round(((p.x - 1400) / 50 - VAL.x) / CS), cz = p => Math.round(((p.y - 950) / 50 - VAL.z) / CS), wx = x => VAL.x + x * CS, wz = z => VAL.z + z * CS, inR = (x, z) => Math.hypot(x, z) * CS <= RMAX;
const RAW = { m_apple: 'apple', m_wheat: 'wheat', m_bee: 'honey' }, GR = { wheat: 'flour', apple: 'jam' }, dirOf = p => ((Math.round((p.r || 0) / (Math.PI / 2)) % 4) + 4) % 4;

export const Machines = {
  cells: new Map(), byU: new Map(), at: new Map(), sig: '', t: 0,
  // Любая перестановка ложится на клетку: занятую не занять, за край долины не выйти
  fit(p) {
    this.own(); const grp = window.Edit?.set, mine = grp?.has(p.u); let x = cx(p), z = cz(p); const l = Math.hypot(x, z) * CS; if (l > RMAX) { x = Math.trunc(x * RMAX / l); z = Math.trunc(z * RMAX / l); } const busy = (x, z) => { for (const q of D('S').placed) if (q !== p && au(q) && !(mine && grp.has(q.u))) { const c = this.at.get(q.u); if (c && c[0] === x && c[1] === z) return true; } return false; }, old = this.at.get(p.u);
    if (busy(x, z)) { if (old && !busy(...old)) [x, z] = old; else { let b = 1e9, to = null; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const d = Math.hypot(i - x, j - z); if (d < b && inR(i, j) && !busy(i, j)) { b = d; to = [i, j]; } } if (to) [x, z] = to; } }
    this.at.set(p.u, [x, z]); p.x = 1400 + wx(x) * 50; p.y = 950 + wz(z) * 50; p.r = dirOf(p) * Math.PI / 2; p.s = 1;
  },
  // Свой остров сменился на чужой или обратно: старые клетки и грузы забываются
  own() { const S = D('S'); if (this.S === S) return; this.S = S; this.at.clear(); this.byU.clear(); this.cells.clear(); this.sig = ''; },
  inside(p, x, y) { return !au(p) || Math.hypot((x - 1400) / 50 - VAL.x, (y - 950) / 50 - VAL.z) <= RMAX + .5; }, dirOf, is: au,
  scan() {
    this.own();     const L = D('S').placed.filter(au), sig = L.map(p => [p.u, p.id, p.x, p.y, p.r].join()).join(';'); if (sig === this.sig) return; this.sig = sig; this.cells.clear(); const old = this.byU; this.byU = new Map(); for (const u of [...this.at.keys()]) if (!L.some(p => p.u === u)) this.at.delete(u);
    for (const p of L) { const x = cx(p), z = cz(p); this.at.set(p.u, [x, z]); const o = old.get(p.u), m = o && o.p.id === p.id ? o : { id: p.id, L: [], t: rnd(0, 2), out: null, tray: [], stuck: 0 }; m.p = p; m.x = x; m.z = z; m.d = dirOf(p); this.byU.set(p.u, m); this.cells.set(key(x, z), m); }
    this.power(); this.ropes();
  },
  // Ветрячок сам дотягивается до ближайших домиков: сколько лепестков, столько домиков
  power() { const N = [...this.byU.values()].filter(m => m.id === 'm_grind' || m.id === 'm_oven'), P = []; for (const m of N) { m.on = null; } for (const w of this.byU.values()) if (w.id === 'm_wind') { w.k = 0; for (const m of N) { const d = Math.hypot(m.x - w.x, m.z - w.z); if (d < 6.1) P.push([d, w, m]); } } P.sort((a, b) => a[0] - b[0]); for (const [, w, m] of P) if (!m.on && w.k < 4) { m.on = w; w.k++; } },
  ropes() {
    const g = this.rg ||= (() => { const g = new T.Group(); W.scene.add(g); return g; })(); g.children.forEach(m => m.geometry.dispose()); g.clear(); const b = new Build({ ao: 0 }); let n = 0;
    for (const m of this.byU.values()) if (m.on) { const a = V(wx(m.on.x), VAL.y + 2.3, wz(m.on.z)), e = V(wx(m.x), VAL.y + 2.25, wz(m.z)), P = []; for (let i = 0; i <= 8; i++) { const k = i / 8, q = a.clone().lerp(e, k); q.y -= Math.sin(k * Math.PI) * .55; P.push(q.toArray()); if (i && i < 8) b.ball(['#ff8fae', '#ffd76a', '#86dcc2', '#9cc4ff'][i % 4], .11, q.x, q.y - .1, q.z, { g: 1.2, lo: 1 }); } b.tube('#6b4a5e', P, .025); n++; }
    for (const w of this.byU.values()) if (w.id === 'm_wind') for (let i = 0; i < 4; i++) { b.ball(i < w.k ? '#ffe08a' : '#b9aeb8', .1, wx(w.x) + (i - 1.5) * .26, VAL.y + .32, wz(w.z) + .82, { g: i < w.k ? 1.6 : 0, lo: 1 }); n++; }
    if (n) { const m = new T.Mesh(b.geo(), CLAY); m.castShadow = true; g.add(m); }
  },
  next(m, d = m.d) { return this.cells.get(key(m.x + DV[d][0], m.z + DV[d][1])); },
  // Может ли сосед взять груз, который едет в сторону d
  take(n, k, d) {
    if (!n) return false; if (n.id === 'm_path') { if ((d + 2) % 4 === n.d || n.L.length > 1 || n.L.length && n.L.at(-1).u < .5) return false; n.L.push({ k, u: 0, f: d }); return true; }
    if (n.id === 'm_table') { if (n.L.length > 2) return false; n.L.push({ k, t: 0 }); return true; } if (n.id === 'm_grind') { if (!GR[k] || n.tray.length || n.out) return false; n.tray = [k]; n.t = 0; return true; }
    if (n.id === 'm_sort') { if (n.out) return false; n.out = k; n.t = 0; return true; }
    if (n.id === 'm_oven') { const need = n.p.rc?.split('+'), all = new Set(Object.keys(D('AU_REC')).flatMap(q => q.split('+'))); if (n.out || n.bake || n.tray.includes(k) || need && !need.includes(k) || !all.has(k)) return false; const t = [...n.tray, k].sort().join('+'); if (!need && !D('AU_REC')[t]) return false; n.tray.push(k); n.t = 0; return true; } return false;
  },
  step(dt) {
    const A = window.Auto, live = !D('Visit').on, a = live ? A.a : {}, REC = D('AU_REC');
    for (const m of this.byU.values()) {
      if (m.id === 'm_path') { m.L.forEach((q, i) => { q.u = Math.min(i ? m.L[i - 1].u - .5 : 1, q.u + dt * .62); }); const q = m.L[0]; if (q?.u >= 1) { if (this.take(this.next(m), q.k, m.d)) { m.L.shift(); m.stuck = 0; } else m.stuck += dt; } else m.stuck = 0; continue; }
      if (RAW[m.id]) { if (!m.out && (m.t += dt) > 5) { m.out = RAW[m.id]; m.t = 0; this.hop(m); } }
      else if (m.id === 'm_grind') { if (m.on && m.tray.length && (m.t += dt) > 3) { m.out = GR[m.tray[0]]; m.tray = []; m.t = 0; if (live && m.out === 'flour') a.fl = (a.fl || 0) + 1; this.hop(m); } }
      else if (m.id === 'm_oven') { if (m.on) { if (!m.bake && m.tray.length) { m.t += dt; const need = m.p.rc?.split('+'); if (need ? need.every(k => m.tray.includes(k)) : m.t > 6.5 && REC[[...m.tray].sort().join('+')]) { m.bake = REC[[...m.tray].sort().join('+')]; m.t = 0; } } else if (m.bake && (m.t += dt) > 3) { m.out = m.bake; m.bake = null; m.tray = []; m.t = 0; if (live) A.learn(m.out); this.hop(m); } } }
      else if (m.id === 'm_table') { m.L.forEach(q => q.t += dt); if (m.L[0]?.t > 2.4) { const q = m.L.shift(), x = wx(m.x), z = wz(m.z); W.fx.hearts(x, VAL.y + 1.6, z, 3); if (live) A.ate(q.k, x, VAL.y, z); } continue; }
      if (m.out && (m.id !== 'm_sort' || (m.t += dt) > .45)) { const d = m.id === 'm_sort' && (m.p.sk || 'apple') === m.out ? (m.d + 1) % 4 : m.d; if (this.take(this.next(m, d), m.out, d)) { if (live && m.id === 'm_sort') { const s = a.so ||= {}; s[d === m.d ? 'f' : 'l'] = 1; } m.out = null; m.t = 0; m.stuck = 0; } else m.stuck += dt; } else m.stuck = 0;
    }
  },
  hop(m) { const e = W.its.get(m.p.u); if (e) e.sq = .5; },
  // Все грузы одного вида рисуются за один раз
  draw(t) {
    const I = this.im ||= {}, n = {}, M = this.m4 ||= new T.Matrix4(), q = this.q4 ||= new T.Quaternion(), up = V(0, 1, 0), s = V(1, 1, 1); let fl = 0; const put = (k, x, y, z, sc, a = 0) => { const im = I[k] ||= (() => { const g = model(k === 'flag' ? 'm_flag' : k === 'run' ? 'm_run' : D('AU_THINGS')[k][1]).geo, r = Math.max(.35, g.boundingSphere.radius), im = new T.InstancedMesh(g, CLAY, k === 'run' ? 900 : 200); im.castShadow = k !== 'run'; im.frustumCulled = false; im.userData.k = k === 'flag' || k === 'run' ? 1 : .46 / r; im.userData.y = k === 'run' ? 0 : g.boundingBox.min.y; W.scene.add(im); return im; })(); const i = n[k] = (n[k] || 0) + 1; if (i > I[k].instanceMatrix.count) return; const c = im.userData.k * sc; im.setMatrixAt(i - 1, M.compose(V(x, y - im.userData.y * c, z), q.setFromAxisAngle(up, a), s.setScalar(c))); };
    const y0 = VAL.y + .17; for (const m of this.byU.values()) {
      const x = wx(m.x), z = wz(m.z); if (m.id === 'm_path') { const e = W.its.get(m.p.u), dv = DV[m.d]; if (e && !(e.lift > 0)) for (let i = 0; i < 3; i++) { const u = (t * .31 + i / 3) % 1; put('run', x + dv[0] * (u * 1.9 - .95), VAL.y + .14, z + dv[1] * (u * 1.9 - .95), Math.min(1, Math.sin(u * Math.PI) * 3), m.d * Math.PI / 2); } } if (m.id === 'm_path') for (const g of m.L) { const f = DV[g.f], d = DV[m.d], u = g.u, a = (1 - u) ** 2, c = u * u, X = -f[0] * a + d[0] * c, Z = -f[1] * a + d[1] * c; put(g.k, x + X, y0 + Math.abs(Math.sin(u * 9.4)) * .05, z + Z, 1, t * .8 + m.p.u); }
      else if (m.id === 'm_table') m.L.forEach((g, i) => put(g.k, x + [0, -.3, .3][i], VAL.y + .87, z + [.2, -.15, -.15][i], .85 * Math.max(.01, 1 - Math.max(0, g.t - 1.8) / .6), t * .5)); else if (m.id === 'm_sort') m.out && put(m.out, x, VAL.y + .95, z + .42, .7, t);
      else { if (m.out) put(m.out, x + DV[m.d][0] * .72, y0 + .05, z + DV[m.d][1] * .72, .9, t * .6); if (m.id === 'm_oven') m.tray.forEach((k, i) => put(k, x + (i - (m.tray.length - 1) / 2) * .5, VAL.y + 2.75 + Math.sin(t * 2 + i) * .06, z, .7, t)); }
      if (m.stuck > 5 && this.next(m)?.p !== undefined || m.stuck > 9) { fl++; put('flag', x + .55, y0 + .1, z - .5, 1, Math.sin(t * 4) * .5); }
    } for (const k in I) { I[k].count = Math.min(I[k].instanceMatrix.count, n[k] || 0); I[k].visible = I[k].count > 0; I[k].instanceMatrix.needsUpdate = true; }
  },
  tick(dt, t) {
    if ((this.ts = (this.ts || 0) + dt) > .25) { this.ts = 0; this.scan(); window.Auto.pill(); if (!D('Visit').on) window.Auto.done(); } const near = Math.hypot(W.tgt.x - VAL.x, W.tgt.z - VAL.z) < 90; this.world(dt, t, near); if (!this.byU.size) { if (this.im) for (const k in this.im) this.im[k].visible = false; return; }
    if (!W.edit) this.step(dt); if (this.rg) this.rg.visible = near; if (!near) { for (const k in this.im || {}) this.im[k].visible = false; return; } this.draw(t);
    for (const m of this.byU.values()) { const e = W.its.get(m.p.u); if (!e?.in) continue; const need = m.id === 'm_grind' || m.id === 'm_oven', work = need && m.on && (m.id === 'm_grind' ? m.tray.length : m.bake); e.in.userData.off = need && !work; if (work) e.in.scale.set(1 + Math.sin(t * 9) * .012, 1 + Math.sin(t * 9 + 1.6) * .025, 1); if (need && !m.on && Math.random() < dt * .8) W.fx.emit({ x: wx(m.x) + .4, y: VAL.y + 2, z: wz(m.z), vy: .5, vx: .2, sw: .4, life: 2, s0: .2, s1: .42, sp: 'zed', c: '#b9a8e8', r: 0 }); if (m.id === 'm_oven' && m.bake && Math.random() < dt * 7) W.fx.emit({ x: wx(m.x) + .5, y: VAL.y + 2.9, z: wz(m.z) - .45, vy: .9, sw: .3, life: 1.6, s0: .25, s1: .7, a: .6, sp: 'puff', c: '#fff' }); }
  },
  // ---------- Сама долина ----------
  build(I) {
    this.I = I; I.auto = this; const r = mulberry(77), P = [[], [], []], T1 = [], B = [], K = []; for (let i = 0; i < 520; i++) { const a = r() * 6.283, d = VAL.r + 3 + r() * 24, x = VAL.x + Math.cos(a) * d, z = VAL.z + Math.sin(a) * d * .9, e = edge(x, z); if (e > .93 || edge0(x, z) < 1.05 || x > -88 && Math.abs(z - 8) < 9 || Math.hypot(x + 101, z - 19) < 7 || Math.hypot(x + 128, z + 19) < 7) continue; if ([...P.flat(), ...T1].some(q => Math.hypot(q[0] - x, q[1] - z) < 4)) continue; const k = r(); if (k < .5) { P[Math.floor(r() * 3)].push([x, z, .7 + r() * .55]); I.solid(x, z, .6, -99, ground(x, z) + 4); } else if (k < .68) { T1.push([x, z, .75 + r() * .4]); I.solid(x, z, .6, -99, ground(x, z) + 4); } else if (k < .85) B.push([x, z, .6 + r() * .6]); else K.push([x, z, .6 + r() * .6]); }
    I.many('pine', P[0], ['#3fa07f', '#4bb08c', 1]); I.many('pine', P[1], ['#2f8f7a', '#3b9d85', 2]); I.many('pine', P[2], ['#58b392', '#64c09d', 3]); I.many('roundtree', T1); I.many('bushy', B); I.many('rocks', K);
    I.on('bolthut', -101, 20, { r: -.35 }); this.ml = I.on('mill', -128, -20, { s: 1.5, r: .3 }); this.ml.userData.off = true; I.on('arrow', -72, 9.5, { r: Math.PI }); 
    this.gears = [[-141, 27], [-112, -23], [-153, 2]].map(([x, z], i) => { const g = I.put('au_gear', x, ground(x, z) + .4, z, { body: 0, sh: false }); g.visible = false; return { x, z, g, i }; });
  },
  mill(fx) { this.ml.userData.off = false; if (fx) { W.fx.sparkle(-128, VAL.y + 4, -18, 60, '#ffe08a', 3); D('Sound').play('magic'); W.slow = 2; } },
  world(dt, t, near) {
    const a = D('Visit').on ? {} : window.Auto.a, h = W.act3 && W.pos(); this.ml.userData.off = !(a.s > 1 || D('Visit').on); for (const q of this.gears) { const v = a.s === 1 && !a.g?.[q.i]; q.g.visible = v; if (!v || !near) continue; q.g.rotation.y = t * 1.4; if (Math.random() < dt * 3) W.fx.emit({ x: q.x + rnd(-.5, .5), y: q.g.position.y + rnd(.2, 1.2), z: q.z, life: .8, s0: .1, s1: .5, sp: 'glint', c: '#ffe9a8', k: 2, add: 1, r: 0 }); if (h && Math.hypot(h.x - q.x, h.z - q.z) < 1.9) { (a.g ||= [0, 0, 0])[q.i] = 1; W.fx.sparkle(q.x, q.g.position.y + .6, q.z, 30, '#ffe08a', 1); D('Sound').play('good'); const n = a.g.filter(Boolean).length; D('UI').count(n < 3 ? 'Шестерёнка нашлась!' : 'Все шестерёнки у тебя. Болтик ждёт'); D('save')(); } }
  }
};
window.Machines = Machines;
// ---------- Подключение ----------
const { render, use, place, act, tools } = W;
W.act = function (a, ...r) { const p = a === 'flip' && D('S').placed.find(q => q.u === this.sel); if (p && au(p)) p.r = dirOf(p) * Math.PI / 2 + Math.PI / 4; return act.call(this, a, ...r); };
W.tools = function () { tools.call(this); const p = this.its.get(this.sel)?.p; document.querySelector('#tools').classList.toggle('au', !!(p && au(p))); };
 W.render = function (p) { if (au(p)) Machines.fit(p); return render.call(this, p); };
W.use = function (p) { if (au(p)) return window.Auto.click(p); return use.call(this, p); };
W.place = function (id, at) { const it = D('ITEMS')[id]; if (it?.au) { if (Math.hypot(this.tgt.x - VAL.x, this.tgt.z - VAL.z) > VAL.r + 12) { this.ttgt.set(VAL.x, 0, VAL.z); this.tgt.copy(this.ttgt); at = { x: 1400 + VAL.x * 50, y: 950 + VAL.z * 50 }; D('UI').toast('Механизмы живут в Бобровой долине'); } const s = !at && D('S').placed.find(q => q.u === this.sel); if (s && it.belt && au(s)) { const d = dirOf(s); at = { x: s.x + DV[d][0] * 100, y: s.y + DV[d][1] * 100, r: s.r }; } } return place.call(this, id, at); };
