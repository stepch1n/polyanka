// Плотность вещей: по самой модели строится объёмная маска, поэтому стена это стена, а под аркой можно пройти
import { T } from './engine.js';
const LAY = 30, V = new T.Vector3();
// Маска модели: клетки в плане, в каждой 30 слоёв по высоте
export function maskOf(m, low = 0) {
  if (m.mask) return m.mask; const G = []; if (m.geo) G.push([m.geo, 0, 0, 0]); for (const p of m.parts) if (p.geo) G.push([p.geo, ...p.pos]);
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9, H = 0; for (const [g, x, y, z] of G) { if (!g.boundingBox) g.computeBoundingBox(); const q = g.boundingBox; a = Math.min(a, q.min.x + x); b = Math.max(b, q.max.x + x); c = Math.min(c, q.min.z + z); d = Math.max(d, q.max.z + z); H = Math.max(H, q.max.y + y - low); }
  if (!G.length || H <= 0) return m.mask = { n: 0, r: 0 };
  const cs = Math.max(.14, Math.max(b - a, d - c) / 110), dy = Math.max(.16, H / LAY), w = Math.ceil((b - a) / cs) + 3, h = Math.ceil((d - c) / cs) + 3, x0 = a - cs * 1.5, z0 = c - cs * 1.5, M = new Uint32Array(w * h), top = new Float32Array(w * h * LAY).fill(-9), sp = Math.min(cs, dy) * .75;
  const P = [0, 1, 2].map(() => new T.Vector3());
  for (const [g, x, y, z] of G) { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { for (let k = 0; k < 3; k++) { P[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k); P[k].x += x; P[k].y += y - low; P[k].z += z; } const [A, B, C] = P, L = Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)), s = Math.max(1, Math.ceil(L / sp)); for (let u = 0; u <= s; u++) for (let v = 0; v <= s - u; v++) { const e = u / s, f = v / s, q = 1 - e - f, Y = A.y * q + B.y * e + C.y * f; if (Y < -.05) continue; const X = Math.floor((A.x * q + B.x * e + C.x * f - x0) / cs), Z = Math.floor((A.z * q + B.z * e + C.z * f - z0) / cs), l = Math.min(LAY - 1, Math.max(0, Math.floor(Y / dy))), j = Z * w + X; M[j] |= 1 << l; const t = j * LAY + l; if (Y > top[t]) top[t] = Y; } } }
  // Внутренность закрытых форм тоже твёрдая
  const seen = new Uint8Array(w * h), st = new Int32Array(w * h); for (let l = 0; l < LAY; l++) { const bit = (1 << l) >>> 0; seen.fill(0); let n = 0; const add = j => { if (!seen[j] && !(M[j] & bit)) { seen[j] = 1; st[n++] = j; } }; for (let i = 0; i < w; i++) { add(i); add((h - 1) * w + i); } for (let i = 0; i < h; i++) { add(i * w); add(i * w + w - 1); } while (n) { const j = st[--n], X = j % w; if (X) add(j - 1); if (X < w - 1) add(j + 1); if (j >= w) add(j - w); if (j < w * (h - 1)) add(j + w); } for (let j = 0; j < w * h; j++) if (!seen[j] && !(M[j] & bit)) { M[j] |= bit; top[j * LAY + l] = (l + 1) * dy; } }
  return m.mask = { n: 1, w, h, cs, dy, x0, z0, M, top, low, r: Math.hypot(Math.max(-a, b), Math.max(-c, d)), H };
}
const loc = (b, x, z) => { const g = b.g, s = g.scale.x || 1, r = b.ry ?? g.rotation.y, c = Math.cos(r), n = Math.sin(r), X = (x - g.position.x) / s, Z = (z - g.position.z) / s; return [X * c - Z * n, X * n + Z * c, s, c, n]; };
// Занята ли клетка на уровне тела [lo, hi]
const hit = (k, j, lo, hi) => { const m = k.M[j]; if (!m) return 0; const a = Math.max(0, Math.floor(lo / k.dy)), b = Math.min(LAY - 1, Math.floor(hi / k.dy)); if (hi <= 0 || a > b) return 0; for (let l = a; l <= b; l++) if (m >>> l & 1 && (l > a || k.top[j * LAY + l] > lo)) return 1; return 0; };
// Вытолкнуть круг радиуса R из тела; q: [x, z, было касание, nx, nz]
export function shove(b, q, y0, y1, R) {
  const k = b.k ||= maskOf(b.m, b.low); if (!k.n) return 0; const [X, Z, s, c, n] = loc(b, q[0], q[1]), r = R / s, yb = b.g.position.y - (b.dy || 0); if (Math.abs(X) > k.r + r || Math.abs(Z) > k.r + r) return 0; const lo = (y0 - yb) / s, hi = (y1 - yb) / s; if (lo > k.H || hi < 0) return 0;
  const cx = (X - k.x0) / k.cs, cz = (Z - k.z0) / k.cs, I = Math.floor(cx), J = Math.floor(cz), N = Math.ceil(r / k.cs) + 1; let best = r * r, dx = 0, dz = 0, f = 0;
  if (I >= 0 && J >= 0 && I < k.w && J < k.h && hit(k, J * k.w + I, lo, hi)) { // уже внутри: ищем ближайший выход
    for (let e = 1; e < 90; e++) { let bd = 1e9, bx = 0, bz = 0; for (let i = -e; i <= e; i++) for (const [u, v] of [[i, -e], [i, e], [-e, i], [e, i]]) { const A = I + u, B = J + v, o = A >= 0 && B >= 0 && A < k.w && B < k.h && hit(k, B * k.w + A, lo, hi), d = u * u + v * v; if (!o && d < bd) { bd = d; bx = u; bz = v; } } if (bd < 1e9) { const l = Math.sqrt(bd); dx = bx / l; dz = bz / l; f = Math.min(l * k.cs + r, .3 / s); break; } }
  } else for (let j = Math.max(0, J - N); j <= Math.min(k.h - 1, J + N); j++) for (let i = Math.max(0, I - N); i <= Math.min(k.w - 1, I + N); i++) { if (!k.M[j * k.w + i]) continue; const u = (cx - Math.max(i, Math.min(i + 1, cx))) * k.cs, v = (cz - Math.max(j, Math.min(j + 1, cz))) * k.cs, d = u * u + v * v; if (d >= best || d < 1e-9 || !hit(k, j * k.w + i, lo, hi)) continue; best = d; const l = Math.sqrt(d); dx = u / l; dz = v / l; f = r - l; }
  if (!f) return 0; const wx = dx * c + dz * n, wz = -dx * n + dz * c; q[0] += wx * f * s; q[1] += wz * f * s; q[2] = 1; q[3] = wx; q[4] = wz; return 1;
}
// Высота опоры под точкой, не выше y
export function rest(b, x, z, y) {
  const k = b.k ||= maskOf(b.m, b.low); if (!k.n) return -1e3; const [X, Z, s] = loc(b, x, z), yb = b.g.position.y - (b.dy || 0), I = Math.floor((X - k.x0) / k.cs), J = Math.floor((Z - k.z0) / k.cs), t = (y - yb) / s; if (t <= 0) return -1e3; let h = -1e3;
  for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = I + u, j = J + v; if (i < 0 || j < 0 || i >= k.w || j >= k.h) continue; const m = k.M[j * k.w + i]; if (!m) continue; for (let l = Math.min(LAY - 1, Math.floor(t / k.dy)); l >= 0; l--) if (m >>> l & 1) { const p = k.top[(j * k.w + i) * LAY + l]; if (p <= t) { h = Math.max(h, p); break; } } }
  return h < 0 ? -1e3 : yb + h * s;
}
// Декорации острова лежат в сетке, чтобы проверять только соседей
export class Hash {
  constructor() { this.c = new Map(); }
  add(b) { const p = b.g.position, s = b.g.scale.x || 1; if (b.m.geo && !b.m.geo.boundingSphere) b.m.geo.computeBoundingSphere(); const q = b.m.geo?.boundingSphere, r = (q ? q.radius + Math.hypot(q.center.x, q.center.z) : 1.5) * s + 1; for (let i = Math.floor((p.x - r) / 8); i <= Math.floor((p.x + r) / 8); i++) for (let j = Math.floor((p.z - r) / 8); j <= Math.floor((p.z + r) / 8); j++) { const k = i * 4096 + j; let l = this.c.get(k); if (!l) this.c.set(k, l = []); l.push(b); } return b; }
  at(x, z) { return this.c.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || []; }
}
// Ловушка: из точки не выйти ни шагом, ни прыжком. at(x, z, y): высота, на которой там можно стоять, или null.
// walk(ux, uz): насколько герой сдвинулся бы, шагая в эту сторону. Возвращает ближайшее свободное место; null, если герой и так может уйти; -1, если места рядом нет
export function wayOut(x, z, y, hop, at, walk) {
  const S = .4, R = 1.7, free = (X, Z, Y, up) => { const seen = new Set(['0,0']), Q = [[0, 0, Y]]; while (Q.length) { const [i, j, h] = Q.pop(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + u, b = j + v, k = a + ',' + b; if (seen.has(k)) continue; const t = at(X + a * S, Z + b * S, h + (up ? 2.1 : .45), h); if (t === null) continue; seen.add(k); if (Math.hypot(a, b) * S >= R) return 1; Q.push([a, b, t]); } } return 0; };
  let w = 0; for (let i = 0; i < 8 && w < .2; i++) w = Math.max(w, walk(Math.cos(i * .7854), Math.sin(i * .7854))); if (w >= .2 && free(x, z, y, hop)) return null; for (let r = .5; r < 6; r += .35) { const L = []; for (let i = 0; i < 16; i++) { const X = x + Math.cos(i * .3927) * r, Z = z + Math.sin(i * .3927) * r, t = at(X, Z, y + 1, y); if (t !== null && t > y - 7) L.push([Math.abs(t - y), X, Z, t]); } L.sort((a, b) => a[0] - b[0]); for (const q of L) if (free(q[1], q[2], q[3], 0)) return [q[1], q[2], q[3]]; } return -1;
}
// Следим, не топчется ли герой на месте. Если топчется и выхода нет, он сам перепрыгивает на свободное место. q: [x, y, z]
export function unjam(h, q, dt, go, find) {
  const o = h.out; if (o) { o.t += dt * 2.6; const k = Math.min(1, o.t); q[0] = o.a[0] + (o.b[0] - o.a[0]) * k; q[2] = o.a[2] + (o.b[1] - o.a[2]) * k; q[1] = o.a[1] + (o.b[2] - o.a[1]) * k + Math.sin(k * Math.PI) * 1.1; if (k >= 1) { q[1] = o.b[2]; h.out = null; } return 1; }
  const a = h.anc; if (!a || Math.hypot(q[0] - a[0], q[2] - a[1]) > 1.3) { h.anc = [q[0], q[2], 0]; return 0; } if (!go) return 0; a[2] += dt; if (a[2] < .7) return 0; a[2] = .2; let b = find(); if (!b) return 0; if (b === -1) { const s = h.safe; if (!s) return 0; b = h.alt === undefined ? [s[0], s[2], s[1]] : [...s]; } h.anc = null; h.out = { a: [...q], b, t: 0 }; return 2;
}
