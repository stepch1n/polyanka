// Стыковка: заборы, стены, изгороди и дорожки цепляются концами, поворачивают углом и ложатся по земле без щелей
import { T, CLAY, tintMat, instance } from './engine.js';
import { M, model } from './models.js';
const V = (x = 0, z = 0) => ({ x, z });
// k: семейство, h: половина длины (для плитки половина стороны), d: ложится по земле, p: угловой столбик
export const JO = {
  fence: { k: 'w', h: 1.45, d: 1, p: 'j_fence' }, hedge: { k: 'w', h: 1.375, d: 1, p: 'j_hedge' }, wallsnow: { k: 'w', h: 1.6, d: 1, p: 'j_snow' }, wallginger: { k: 'w', h: 1.425, d: 1, p: 'j_ginger' }, i_wall: { k: 'w', h: 1.888, d: 1, p: 'j_stone' },
  gatewood: { k: 'w', h: 1.5, d: 1 }, i_arch: { k: 'w', h: 2.4 }, i_col: { k: 'w', h: 0, node: 1 },
  path: { k: 'p', h: 1.5, d: 2, p: 'j_path' }, bridgeS: { k: 'p', h: 5.75 }, t_wood: { k: 'p', h: 1.5, d: 2, sq: 1 }, t_stone: { k: 'p', h: 1.5, d: 2, sq: 1 }, t_pink: { k: 'p', h: 1.5, d: 2, sq: 1 }
};
const PRI = ['j_stone', 'j_snow', 'j_ginger', 'j_hedge', 'j_fence', 'j_path'];
M.j_fence = b => b.box('#fffaf2', .36, 1.4, .36, 0, .6, 0, { b: .08 }).ball('#fffaf2', .22, 0, 1.38, 0);
M.j_hedge = b => { b.ball('#4aa87f', .62, 0, .52, 0, { s: [1, 1.1, 1] }); for (let i = 0; i < 6; i++) b.ball('#ffb3cc', .08, Math.sin(i * 1.05) * .55, .5 + i % 3 * .2, Math.cos(i * 1.05) * .55, { lo: 1 }); };
M.j_snow = b => { for (let r = 0; r < 3; r++) b.box('#eaf2ff', .84, .57, .84, 0, .28 + r * .54, 0, { b: .14, q: .9 }); b.ball('#fff', .3, 0, 1.72, 0, { s: [1.15, .7, 1.15] }); };
M.j_ginger = b => { for (let r = 0; r < 2; r++) b.box('#d18a4c', .66, .72, .66, 0, .36 + r * .7, 0, { b: .1 }); b.box('#fff', .7, .1, .7, 0, 1.46, 0, { b: .05 }).ball('#ff6f8f', .2, 0, 1.6, 0); };
M.j_stone = b => { for (let r = 0; r < 4; r++) b.box(['#cfc4d6', '#c3b6cd', '#d9cfdf'][r % 3], .96, .58, .96, 0, .27 + r * .56, 0, { b: .1, r: [0, r % 2 * .04, 0] }); b.box('#ded4e4', 1.12, .2, 1.12, 0, 2.3, 0, { b: .06 }); };
M.j_path = b => b.lathe('#d8cfe0', [[0, .15], [.5, .15], [.62, .08], [.62, 0], [0, 0]], 0, 0, 0);

const px = x => (x - 1400) / 50, pz = y => (y - 950) / 50, TAU = Math.PI * 2, yawOf = p => p.r ?? (p.f ? -.5 : 0);
const dirs = j => j.node ? [[0, 0]] : j.sq ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0]];
const turn = (a, b, r) => V(a * Math.cos(r) + b * Math.sin(r), b * Math.cos(r) - a * Math.sin(r));
// Места стыков вещи в мире: точка и направление наружу
const ends = (p, x = px(p.x), z = pz(p.y), r = yawOf(p)) => { const j = JO[p.id]; return dirs(j).map(([a, b]) => { const d = turn(a, b, r); return { x: x + d.x * j.h * p.s, z: z + d.z * j.h * p.s, dx: d.x, dz: d.z }; }); };
const near = (r, to, st) => to + Math.round((r - to) / st) * st, D2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const mates = (W, p) => { const j = JO[p.id], L = []; for (const e of W.its.values()) { const q = JO[e.p.id]; if (q && q.k === j.k && e.p !== p) L.push(e); } return L; };
// Не ложится ли вещь поверх соседа
const busy = (L, p, x, z, r) => { const j = JO[p.id]; if (j.node) return L.some(e => JO[e.p.id].node && Math.hypot(px(e.p.x) - x, pz(e.p.y) - z) < .5); return L.some(e => { const q = JO[e.p.id], d = Math.hypot(px(e.p.x) - x, pz(e.p.y) - z), a = j.h * p.s, b = q.h * e.p.s; if (q.node) return d < .5; if (j.sq && q.sq) { const c = turn(px(e.p.x) - x, pz(e.p.y) - z, -r), m = a + b - .12; return Math.abs(c.x) < m && Math.abs(c.z) < m && Math.abs(near(r, yawOf(e.p), Math.PI / 2) - r) < .1; } if (j.sq || q.sq) return d < (a + b) * .9; if (d < .4) return 1; const A = ends(p, x, z, r), B = ends(e.p); for (const u of A) for (const v of B) if (D2(u, v) < .15 && u.dx * v.dx + u.dz * v.dz > .8) return 1; return 0; }); };

export const Joints = {
  // Притянуть вещь к ближайшему соседу. Возвращает true, если зацепилась
  snap(W, p, T0 = .95) {
    const j = JO[p.id]; if (!j) return false; const x = px(p.x), z = pz(p.y), r = yawOf(p), L = mates(W, p); let best = T0, to = null;
    const tryAt = (X, Z, R, pen = 0) => { const d = Math.hypot(X - x, Z - z) + pen; if (d < best && !busy(L, p, X, Z, R)) { best = d; to = [X, Z, R]; } };
    for (const e of L) {
      const q = JO[e.p.id], ex = px(e.p.x), ez = pz(e.p.y), er = yawOf(e.p); if (Math.hypot(ex - x, ez - z) > j.h * p.s * 1.5 + q.h * e.p.s * 1.5 + 1) continue;
      if (j.sq && q.sq) { const R = near(r, er, Math.PI / 2), a = j.h * p.s, b = q.h * e.p.s; for (const [u, v] of dirs(q)) for (const c of a === b ? [0] : [0, b - a, a - b]) { const o = turn(u * (a + b) + (u ? 0 : c), v * (a + b) + (v ? 0 : c), er); tryAt(ex + o.x, ez + o.z, R); } continue; }
      if (j.node && q.node) continue;
      const R = j.node || q.node ? r : near(r, er, j.sq || q.sq ? Math.PI / 2 : Math.PI / 4), A = ends(p, 0, 0, R);
      for (const u of A) for (const v of ends(e.p)) { if ((j.sq || q.sq) && u.dx * v.dx + u.dz * v.dz > -.9) continue; tryAt(v.x - u.x, v.z - u.z, R); }
    }
    if (!to) return false; p.x = 1400 + to[0] * 50; p.y = 950 + to[1] * 50; if (Math.abs(to[2] - r) > 1e-4) p.r = (to[2] % TAU + TAU) % TAU; return true;
  },
  // Где продолжить ряд после выбранной вещи
  next(W, p, id, ok) {
    const j = JO[p.id], q = JO[id]; if (!j || !q || j.k !== q.k || j.node && q.node) return null; const r = yawOf(p), L = [...mates(W, p), W.its.get(p.u)].filter(Boolean), n = { id, s: p.s, r };
    for (const e of j.node ? [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => { const d = turn(a, b, r); return { x: px(p.x), z: pz(p.y), dx: d.x, dz: d.z }; }) : ends(p)) { const x = e.x + e.dx * q.h * n.s, z = e.z + e.dz * q.h * n.s, R = j.node || j.sq && !q.sq ? Math.atan2(-e.dz, e.dx) : r; if (busy(L, n, x, z, R) || !ok(x, z)) continue; return { x: 1400 + x * 50, y: 950 + z * 50, r: (R % TAU + TAU) % TAU, s: n.s }; } return null;
  },
  // Поворот и размер вокруг места стыка: ряд не рвётся
  held(W, p) { const j = JO[p.id]; if (!j || j.node) return null; const A = ends(p), L = mates(W, p); let at = -1; for (let i = 0; i < A.length && at < 0; i++) if (L.some(e => ends(e.p).some(v => D2(v, A[i]) < .12))) at = i; return at < 0 ? j.sq && L.some(e => JO[e.p.id].sq && busy([e], { ...p, s: p.s * 1.05 }, px(p.x), pz(p.y), yawOf(p))) ? { sq: 1 } : null : { at, x: A[at].x, z: A[at].z, sq: j.sq }; },
  pivot(p, h) { if (!h || h.at === undefined) return; const a = ends(p, 0, 0)[h.at]; p.x = 1400 + (h.x - a.x) * 50; p.y = 950 + (h.z - a.z) * 50; },
  spin(W, p) { const h = this.held(W, p), st = h?.sq ? Math.PI / 2 : Math.PI / 4, L = mates(W, p); for (let i = 0; i < 8; i++) { p.r = (yawOf(p) + st) % TAU; this.pivot(p, h); if (!h || h.sq || !busy(L, p, px(p.x), pz(p.y), p.r)) break; } },
  // Сетка вещи повторяет высоту земли под собой, поэтому у соседей края совпадают
  drape(W, e) {
    const j = JO[e.p.id]; if (!j?.d) return false; const p = e.p, x = px(p.x), z = pz(p.y), r = yawOf(p), n = 9, m = j.d === 2 ? 9 : 1, H = j.h, Q = j.sq ? H : .95, g0 = W.gy(x, z), F = []; let mn = 1e9, mx = -1e9;
    for (let b = 0; b < m; b++) for (let a = 0; a < n; a++) { const o = turn((a / (n - 1) * 2 - 1) * H * p.s, m > 1 ? (b / (m - 1) * 2 - 1) * Q * p.s : 0, r), h = W.gy(x + o.x, z + o.z); F.push(h); mn = Math.min(mn, h); mx = Math.max(mx, h); }
    const ms = e.in.children.find(c => c.isMesh && c !== e.mir), g = e.m.geo; if (!ms || !g) return false; if (mx - mn > H * p.s * 1.5) { this.flat(e); return false; } // обрыв
    if (!e.dg) { e.dg = new T.BufferGeometry(); for (const k in g.attributes) e.dg.setAttribute(k, k === 'position' ? g.attributes[k].clone() : g.attributes[k]); e.dg.setIndex(g.index); }
    const S = g.attributes.position, P = e.dg.attributes.position, up = j.d === 2 ? .035 : 0; for (let i = 0; i < S.count; i++) { const u = Math.max(0, Math.min(1, (S.getX(i) / H + 1) / 2)) * (n - 1), a = Math.min(n - 2, u | 0), fu = u - a; let h; if (m > 1) { const v = Math.max(0, Math.min(1, (S.getZ(i) / Q + 1) / 2)) * (m - 1), b = Math.min(m - 2, v | 0), fv = v - b, at = (A, B) => F[B * n + A]; h = (at(a, b) * (1 - fu) + at(a + 1, b) * fu) * (1 - fv) + (at(a, b + 1) * (1 - fu) + at(a + 1, b + 1) * fu) * fv; } else h = F[a] * (1 - fu) + F[a + 1] * fu; P.setY(i, S.getY(i) + (h - g0 + up) / p.s); }
    P.needsUpdate = true; e.dg.computeBoundingSphere(); e.dg.computeBoundingBox(); ms.geometry = e.dg; e.g.rotation.set(0, r, 0); e.h = g0; if (e.ph) e.ph.visible = false; if (e.box) e.box = e.dg.boundingBox.clone(); return true;
  },
  flat(e) { const ms = e.dg && e.in.children.find(c => c.geometry === e.dg); if (ms) ms.geometry = e.m.geo; },
  // Общие части сетки принадлежат модели, освобождаем только свои вершины
  free(e) { if (!e.dg) return; this.flat(e); for (const k of Object.keys(e.dg.attributes)) if (k !== 'position') e.dg.deleteAttribute(k); e.dg.setIndex(null); e.dg.dispose(); e.dg = null; },
  // Угловые столбики там, где ряд поворачивает или встречаются разные стены
  posts(W) {
    const root = W.jr ||= (() => { const g = new T.Group(); W.scene.add(g); return g; })(); root.clear(); const C = [];
    for (const e of W.its.values()) { const j = JO[e.p.id]; if (!j || e.lift || W.drag === e) continue; for (const a of ends(e.p)) { let c = C.find(q => q.k === j.k && D2(q, a) < .15); if (!c) C.push(c = { k: j.k, x: a.x, z: a.z, L: [] }); c.L.push({ ...a, e, j }); } }
    for (const c of C) { if (c.L.length < 2 || c.L.some(a => a.j.node || a.j.sq)) continue; const [A] = c.L; if (c.L.length === 2 && A.dx * c.L[1].dx + A.dz * c.L[1].dz < -.97 && (A.e.p.id === c.L[1].e.p.id || c.L.some(a => !a.j.p))) continue; const o = c.L.filter(a => a.j.p).sort((a, b) => PRI.indexOf(a.j.p) - PRI.indexOf(b.j.p))[0]; if (!o) continue;
      const g = instance(model(o.j.p)); if (o.e.p.c) g.traverse(m => { if (m.isMesh) m.material = tintMat(o.e.p.c); }); g.position.set(c.x, W.gy(c.x, c.z) - .03, c.z); g.rotation.y = yawOf(o.e.p); g.scale.setScalar(Math.max(...c.L.filter(a => a.j.p).map(a => a.e.p.s))); root.add(g); }
  }
};
