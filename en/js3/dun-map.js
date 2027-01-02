const hy = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (v, a, b) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const K = 1.15, R = 1.2, WK = 1.12;
const PLAN = [
  { n: 'Camp at the Descent', x: 0, z: 0, r: 9, y: 0, th: 'root' },
  { n: 'Heartwood', x: 0, z: -38, r: 17, y: -1, th: 'root', d: 'From here the roots spread every way' },
  { n: 'Mushroom Glade', x: -42, z: -34, r: 12, y: -2, th: 'mush', d: 'West wing' },
  { n: 'Spore Hollow', x: -66, z: -16, r: 12, y: -5, th: 'mush', d: 'The air here is sweet and dangerous' },
  { n: 'Vine Ledge', x: -65, z: -53, r: 11, y: 1, th: 'mush', d: 'You can see everything from up here, and everything sees you' },
  { n: 'Grumble\'s Clearing', x: -95, z: -36, r: 15, y: -4, th: 'mush', boss: 'stump' },
  { n: 'Dripping Hall', x: 42, z: -34, r: 12, y: -2, th: 'water', d: 'East wing' },
  { n: 'Singing Stones', x: 66, z: -56, r: 11.5, y: 0, th: 'water', d: 'The door opens for those who listen' },
  { n: 'Shellback Gallery', x: 69, z: -15, r: 12, y: -4, th: 'water', d: 'Strike from behind' },
  { n: 'Mirror Pool', x: 97, z: -36, r: 15, y: -6, th: 'water', boss: 'crab' },
  { n: 'Coal Descent', x: -25, z: -81, r: 11, y: -4, th: 'fire', d: 'North wing' },
  { n: 'The Foundry', x: -50, z: -100, r: 12, y: -6, th: 'fire', d: 'Don\'t stand where the floor hisses' },
  { n: 'The Bellows', x: -12, z: -108, r: 10.5, y: -6, th: 'fire', d: 'An old furnace breathes here' },
  { n: 'The Crucible', x: -34, z: -133, r: 15, y: -8, th: 'fire', boss: 'smith' },
  { n: 'Dark Gallery', x: 27, z: -88, r: 13, y: -7, th: 'dark', d: 'You\'ll have to bring the light yourself' },
  { n: 'Garden of Spikes', x: 36, z: -119, r: 13, y: -9, th: 'rose', d: 'The last garden before the throne' },
  { n: 'Throne Hall', x: 36, z: -157, r: 18, y: -11, th: 'rose', boss: 'king' },
  { n: 'Forgotten Pantry', x: -74, z: 7, r: 5, y: -5, th: 'mush', sec: 1 },
  { n: 'Biter Nest', x: -61, z: -76, r: 5.5, y: 1, th: 'mush', sec: 1 },
  { n: 'Dry Grotto', x: 82, z: 6, r: 5, y: -4, th: 'water', sec: 1 },
  { n: 'Echo Room', x: 54, z: -79, r: 5, y: 0, th: 'water', sec: 1 },
  { n: 'Cold Furnace', x: -74, z: -107, r: 5, y: -6, th: 'fire', sec: 1 }
];
export const AREA = PLAN.map(A => ({ ...A, x: A.x * K, z: A.z * K, r: A.r * R }));
export const mv = (x, z, ...o) => { let b = 0, d = 1e9; PLAN.forEach((A, i) => { const q = hy(x - A.x, z - A.z) - A.r; if (q < d) { d = q; b = i; } }); return [AREA[b].x + (x - PLAN[b].x) * R, AREA[b].z + (z - PLAN[b].z) * R, ...o]; };
export const WAY = [
  [0, 1, 2.6], [1, 2, 2.6, [-22, -42]], [2, 3, 2.3, [-52, -20]], [2, 4, 2.2, [-50, -50]], [3, 5, 2.4, [-84, -18]], [4, 5, 2.4, [-82, -54]],
  [1, 6, 2.6, [22, -29]], [6, 7, 2.3, [50, -50]], [6, 8, 2.3, [53, -19]], [7, 9, 2.4, [84, -57]], [8, 9, 2.4, [87, -18]],
  [1, 10, 2.6, [-15, -62]], [10, 11, 2.3, [-40, -87]], [10, 12, 2.3, [-14, -94]], [11, 13, 2.4, [-51, -121]], [12, 13, 2.4, [-16, -124]], [5, 11, 2.1, [-90, -66], [-76, -88]],
  [1, 14, 2.8, [7, -64]], [14, 15, 2.5, [25, -105]], [15, 16, 2.8],
  [3, 17, 1.7], [4, 18, 1.7], [8, 19, 1.7], [7, 20, 1.7], [11, 21, 1.7]
].map(([a, b, w, ...v]) => { const A = AREA[a], B = AREA[b], P = [[A.x, A.z], ...v.map(p => [p[0] * K, p[1] * K]), [B.x, B.z]], S = []; let L = 0; for (let i = 1; i < P.length; i++) { const l = hy(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); S.push({ x0: P[i - 1][0], z0: P[i - 1][1], x1: P[i][0], z1: P[i][1], l, s: L }); L += l; } return { a, b, w: w * WK, P, S, L }; });
export const onWay = (i, m) => { const W = WAY[i], s = W.S.find(s => m <= s.s + s.l) || W.S.at(-1), t = cl((m - s.s) / s.l, 0, 1); return { x: s.x0 + (s.x1 - s.x0) * t, z: s.z0 + (s.z1 - s.z0) * t, a: Math.atan2(s.x1 - s.x0, s.z1 - s.z0), w: W.w }; };
const old = (i, m) => { const W = WAY[i], a = PLAN[W.a].r, b = PLAN[W.b].r, L = W.L / K; return AREA[W.a].r + (m - a) / (L - a - b) * (W.L - AREA[W.a].r - AREA[W.b].r); }; 
const dor = (w, m, k, o = {}) => ({ ...onWay(w, old(w, m)), i: w, k, ...o });
export const DOOR = [
  dor(17, 23, 'gate', { n: 'Thorn Gate' }), dor(9, 15, 'song', { n: 'Stone Door' }), dor(10, 16, 'guard', { n: 'Grate' }),
  dor(20, 14, 'crack'), dor(24, 14.5, 'crack'), dor(22, 14, 'lever', { n: 'Rusty Grate' }), dor(18, 15, 'lamps', { n: 'Dark Gate' })
];
export const FAKE = [onWay(21, old(21, 14)), onWay(23, old(23, 14))];
export const CAMP = [[3.6, 1.5, 0], [6.5, -27.5, 1], [-36, -43, 2], [36, -43, 6], [-18, -87, 10], [44, -127.5, 15]].map(q => mv(...q));
export const CHEST = [[-76, 9, 17, 'relic'], [-62, -78.500, 18, 'bite'], [84, 8, 19, 'relic'], [54, -81.5, 20, 'relic'], [-76.5, -109, 21, 'relic'], [-58, -60, 4, 'point'], [75, -8, 8, 'point'], [-5, -113, 12, 'point'], [-85.5, -72, 5, 'point']].map(q => mv(...q));
export const LEVER = [[66, -4.5]].map(q => mv(...q));
export const PORTAL = [[-103, -40, 5], [105, -40, 9], [-38, -143, 13]].map(q => mv(...q)), PHUB = [[-13, -33], [13, -33], [-9, -49]].map(q => mv(...q));
export const NOTE = [[-4.5, -2, 'n0'], [12, -45, 'n1'], [-72, -59, 'n2'], [61, -20, 'n3'], [-57, -93, 'n4'], [19, -95, 'n5'], [-72, 5.5, 'n6'], [56.5, -77, 'n7']].map(q => mv(...q));
export const SONG = 7, DARK = 14, STONE = i => [AREA[7].x + Math.sin(-1.9 + i * .76) * 8.3 * R, AREA[7].z - Math.cos(-1.9 + i * .76) * 8.3 * R], PLATE = [AREA[7].x - 2.5 * R, AREA[7].z + 6 * R];
export const SOCK = [[-9, -6.5], [-3.5, -10.5], [5, -10], [10, -4]].map(([x, z]) => [AREA[14].x + x * R, AREA[14].z + z * R]), LAMP0 = [[-7, 7.5], [-4, 9.5], [-9.5, 5], [-1.5, 10.5]].map(([x, z]) => [AREA[14].x + x * R, AREA[14].z + z * R]);
export const VALVE = [[-11.5, 1], [11.5, 1]].map(([x, z]) => [AREA[13].x + x * R, AREA[13].z + z * R]);
export const PACK = [
  { at: [1, 0, 13], s: ['bug', 'bug'], d: ['bug'] }, { at: [1, -11, -3], s: ['bug', 'bug', 'spore'], d: ['bug'] }, { at: [1, 11, -6], s: ['spore', 'bug', 'bug'], d: ['bug'] },
  { at: [2, 3, 5], s: ['bug', 'bug', 'spore'], d: ['spore'] }, { at: [2, -5, -3], s: ['spore', 'spore', 'hop'], d: ['bug', 'bug'] },
  { at: [3, 5, -4], s: ['spore', 'spore', 'bug', 'bug'], d: ['spore'] }, { at: [3, -4, 3], s: ['hop', 'hop', 'spore'], d: ['hop'] }, { at: [3, -6, -7], s: ['horn', 'spore'], d: ['spore', 'bug'], go: [7, 3] },
  { at: [4, 4, 4], s: ['ivy', 'bug', 'bug'], d: ['bug'] }, { at: [4, -4, -5], s: ['ivy', 'moth', 'bug', 'bug'], d: ['ivy'] }, { at: [4, -6, 4], s: ['horn', 'moth'], d: ['bug', 'bug'] },
  { at: [6, -2, 5], s: ['hop', 'hop', 'wisp'], d: ['hop'] }, { at: [6, 6, -4], s: ['wisp', 'wisp', 'hop'], d: ['wisp'] },
  { at: [7, -6, 2], s: ['wisp', 'wisp', 'hop'], d: ['hop'] },
  { at: [8, -6, -3], s: ['shell', 'hop', 'hop'], d: ['hop'] }, { at: [8, 2, 4], s: ['shell', 'shell', 'wisp'], d: ['shell'] }, { at: [8, 7, -5], s: ['shell', 'hush'], d: ['shell', 'hop'], el: 1, key: 2 },
  { at: [10, 3, 4], s: ['coal', 'coal', 'coal'], d: ['coal'] }, { at: [10, -5, -4], s: ['mace', 'coal', 'coal'], d: ['coal', 'coal'] },
  { at: [11, 6, 3], s: ['coal', 'coal', 'coal', 'hush'], d: ['coal'] }, { at: [11, -3, -5], s: ['mace', 'mace'], d: ['hush'] }, { at: [11, -6, 5], s: ['mace', 'coal', 'coal'], d: ['coal'], go: [5, -5] },
  { at: [12, 0, 4], s: ['mace', 'hush'], d: ['coal', 'coal'] }, { at: [12, 3, -5], s: ['mace', 'coal', 'coal', 'coal'], d: ['mace'] },
  { w: [16, 30], s: ['horn', 'moth', 'bug', 'bug'], d: ['horn'], el: 1 },
  { w: [4, 17], s: ['spore', 'hop', 'bug', 'bug'], d: ['bug'] }, { w: [5, 20], s: ['horn', 'ivy'], d: ['bug', 'bug'] }, { w: [9, 23], s: ['wisp', 'wisp', 'shell'], d: ['hop'] }, { w: [14, 19], s: ['coal', 'coal', 'coal', 'mace'], d: ['coal'] }, { w: [15, 14], s: ['hush', 'coal', 'coal'], d: ['mace'] },
  { at: [15, 5, 7], s: ['bug', 'bug', 'bug', 'moth', 'ivy'], d: ['bug'] }, { at: [15, -7, 1], s: ['horn', 'hush', 'spore', 'spore'], d: ['horn'] }, { at: [15, 5, -4], s: ['shell', 'mace', 'wisp', 'wisp'], d: ['hush'] }, { at: [15, -3, -9], s: ['horn', 'mace', 'moth'], d: ['shell'], el: 1 }
].map((p, i) => { const q = p.w ? onWay(p.w[0], old(...p.w)) : { x: AREA[p.at[0]].x + p.at[1] * R, z: AREA[p.at[0]].z + p.at[2] * R }; return { ...p, i, x: q.x, z: q.z, g: p.go ? [AREA[p.at[0]].x + p.go[0] * R, AREA[p.at[0]].z + p.go[1] * R] : null }; });
export const BOX = { x0: -142, z0: -217, nx: 570, nz: 490, s: .5 };
const raw = (x, z) => { let d = -99; for (const A of AREA) d = Math.max(d, A.r - hy(x - A.x, z - A.z)); for (const W of WAY) for (const s of W.S) { const t = cl(((x - s.x0) * (s.x1 - s.x0) + (z - s.z0) * (s.z1 - s.z0)) / (s.l * s.l), 0, 1); d = Math.max(d, W.w - hy(x - s.x0 - (s.x1 - s.x0) * t, z - s.z0 - (s.z1 - s.z0) * t)); } return d; };
let F = null, H = null;
const high = (x, z) => { let w = 0, y = 0, near = 1e9, ny = 0; for (const A of AREA) { const d = A.r - hy(x - A.x, z - A.z), q = Math.max(0, d + 2) ** 2; w += q; y += q * A.y; if (-d < near) { near = -d; ny = A.y; } } for (const W of WAY) { const A = AREA[W.a], B = AREA[W.b]; for (const s of W.S) { const t = cl(((x - s.x0) * (s.x1 - s.x0) + (z - s.z0) * (s.z1 - s.z0)) / (s.l * s.l), 0, 1), d = W.w - hy(x - s.x0 - (s.x1 - s.x0) * t, z - s.z0 - (s.z1 - s.z0) * t), Y = A.y + (B.y - A.y) * sm(s.s + s.l * t, A.r - 1, W.L - B.r + 1), q = Math.max(0, d + 2) ** 2; w += q; y += q * Y; if (-d < near) { near = -d; ny = Y; } } } return w > 0 ? y / w : ny; };
const grid = () => { const { x0, z0, nx, nz, s } = BOX; F = new Float32Array(nx * nz); H = new Float32Array(nx * nz); for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { F[k] = raw(x0 + i * s, z0 + j * s); H[k] = F[k] > -20 ? -12 + (high(x0 + i * s, z0 + j * s) + 12) * sm(F[k], -20, -8) : -12;  } };
const pick = (G, x, z, o) => { const u = (x - BOX.x0) / BOX.s, v = (z - BOX.z0) / BOX.s, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= BOX.nx - 1 || j >= BOX.nz - 1) return o; const a = u - i, b = v - j, k = j * BOX.nx + i; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + BOX.nx] * (1 - a) + G[k + BOX.nx + 1] * a) * b; };
export const sdf = (x, z) => { F || grid(); return pick(F, x, z, -99); }, gy = (x, z) => { F || grid(); return pick(H, x, z, -12); };
export const areaAt = (x, z) => AREA.findIndex(A => hy(x - A.x, z - A.z) < A.r + .5);
export const near = (x, z) => { let b = 0, d = 1e9; AREA.forEach((A, i) => { const q = hy(x - A.x, z - A.z) - A.r; if (q < d) { d = q; b = i; } }); return b; };
export const route = (a, b, shut = () => false) => { const Q = [[a]], seen = new Set([a]); while (Q.length) { const p = Q.shift(), e = p.at(-1); if (e === b) { const R = []; for (let i = 1; i < p.length; i++) { const W = WAY.find(W => W.a === p[i - 1] && W.b === p[i] || W.b === p[i - 1] && W.a === p[i]), P = W.a === p[i - 1] ? W.P : [...W.P].reverse(); R.push(...P.slice(i > 1 ? 1 : 0)); } return R; } WAY.forEach((W, i) => { const n = W.a === e ? W.b : W.b === e ? W.a : -1; if (n < 0 || seen.has(n) || shut(i)) return; seen.add(n); Q.push([...p, n]); }); } return null; };
