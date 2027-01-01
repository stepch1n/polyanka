// Люди фэнтези-мира: естественный рост, плащи, кожа и сталь. Кости и имена частей те же, что ждёт остальная игра
import { T, Build, CLAY, U, tintMat, clay, K, TINTS } from './engine.js';
import { free } from './actor.js';
import { skyMat } from './flair.js';
import { GARB, BOOT, WORN, trim, boot } from './garb.js';
const B = () => new Build({ ao: 0, raw: 1, w: .06, q: .9 }), sides = f => { f(-1); f(1); }, R9 = Math.PI / 2, M = { q: .34, w: 0 };
const mesh = (b, mat = CLAY) => { const g = b.geo ? b.geo() : b; if (!g) return new T.Group(); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
const dark = (c, k = .6) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
// Полотно плаща: открыто спереди, со складками и неровным краем
export function sheet(b, P, c, o = {}) {
  const cv = new T.SplineCurve(P.map(p => new T.Vector2(...p))), N = 14, W = 40, A = o.a ?? 1.95, v = [], ix = [], w = W + 1, H = w * (N + 1), q4 = (a, b, c, d) => ix.push(a, b, c, b, d, c);
  for (const t of [0, -.022]) for (let j = 0; j <= N; j++) { const q = cv.getPoint(j / N), k = j / N; for (let i = 0; i <= W; i++) { const u = i / W * 2 - 1, a = u * A, r = q.x + t + Math.cos(a * 6.5 + 1) * .035 * k + Math.cos(a * 13) * .012 * k, rag = j === N ? ((i * 7919 % 13) / 13 - .5) * (o.rag ?? .09) : 0; v.push(Math.sin(a) * r, q.y + rag + Math.max(0, Math.abs(u) - .78) * .5 * k * k, -Math.cos(a) * r * .82); } }
  for (let j = 0; j < N; j++) for (let i = 0; i < W; i++) { const a = j * w + i; q4(a, a + 1, a + w, a + w + 1); q4(H + a + 1, H + a, H + a + w + 1, H + a + w); }
  for (let i = 0; i < W; i++) { const a = N * w + i; q4(a, a + 1, H + a, H + a + 1); } for (let j = 0; j < N; j++) for (const [i, f] of [[0, 0], [W, 1]]) { const a = j * w + i, c = a + w; f ? q4(a, H + a, c, H + c) : q4(H + a, a, H + c, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return b.put(g, c, 0, 0, 0, { c2: dark(c, .5) });
}
const hoodTip = new T.ConeGeometry(1, 1, 12, 3).translate(0, .4, 0); hoodTip.deleteAttribute('uv'); { const P = hoodTip.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - Math.max(0, P.getY(i)) ** 2 * .9); hoodTip.computeVertexNormals(); }
const hoodGeo = new T.SphereGeometry(1, 22, 16, Math.PI / 2 + .78, Math.PI * 2 - 1.56); hoodGeo.deleteAttribute('uv');
const HAIR = {
  none: () => {},
  short: (b, c) => { b.ball(c, .19, 0, .235, -.03, { s: [.98, 1.02, 1] }); for (let i = 0; i < 16; i++) { const a = i * .39 + 1.2, hi = i % 2; b.cap(i % 3 ? c : dark(c, .75), .026, .13, Math.sin(a) * (.15 + hi * .018), .25 - hi * .07, Math.cos(a) * .15 - .035, { r: [-Math.cos(a) * .25, 0, Math.sin(a) * .2] }); if (Math.cos(a) > .55) b.g.pop(); } for (let i = 0; i < 5; i++) b.cap(i % 2 ? c : dark(c, .85), .028, .1, -.1 + i * .05, .352, .1, { r: [1.05, 0, (i - 2) * .3] }); },
  long: (b, c) => { HAIR.short(b, c); for (let i = 0; i < 11; i++) { const a = Math.PI + (i - 5) * .33; b.cap(i % 2 ? c : dark(c, .8), .045, .38 + (i % 3) * .05, Math.sin(a) * .15, .03 - (i % 2) * .03, Math.cos(a) * .15 - .02, { r: [-.1, 0, 0] }); } },
  braid: (b, c) => { HAIR.short(b, c); for (let i = 0; i < 6; i++) b.ball(i % 2 ? c : dark(c, .8), .06 - i * .004, 0, .1 - i * .085, -.2 - Math.sin(i * .5) * .03, { s: [1, 1.1, .8] }); b.tor('#a5642f', .035, .012, 0, -.38, -.21, { r: [R9, 0, 0] }); },
  bun: (b, c) => { HAIR.short(b, c); b.ball(c, .085, 0, .33, -.19); },
  bald: (b, c) => { for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * .36; b.cap(c, .04, .08, Math.sin(a) * .165, .17, Math.cos(a) * .165); } }
};
const beard = (b, c, l = 1) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; b.cap(i % 2 ? c : dark(c, .8), .035, .08 * l + Math.cos(a) * .09 * l, Math.sin(a) * .12, .04 - Math.cos(a) * .05 * l, .07 + Math.cos(a) * .08, { r: [.12, 0, -a * .3] }); } sides(s => b.cap(c, .022, .06, s * .035, .1, .175, { r: [0, 0, s * 1.15] })); };
// Кто есть кто: ткань, подкладка, плащ, волосы, кожа. Ключи прежние, чтобы сохранения открывались
export const KIT = {
  bear: { c: '#6d5236', a: '#9c7a4a', cl: '#2f4a44', h: '#4a2f1c', hs: 'short', sk: '#c98d68', beard: .5, lamp: 1 },
  mouse: { f: 1, c: '#4c4f58', a: '#8a8d94', cl: '#3a3d4b', h: '#8d8578', hs: 'braid', sk: '#d8a582', hood: 1 },
  bunny: { f: 1, c: '#b7ab92', a: '#7a6a4c', cl: '#8c8b7c', h: '#d9c8a2', hs: 'long', sk: '#e0b394', lamp: 1 },
  cat: { f: 1, c: '#7d3f24', a: '#c98a3c', cl: '#4a2b21', h: '#8f3d1c', hs: 'bun', sk: '#d59f7a' },
  fox: { f: 1, c: '#4f5a33', a: '#a3763a', cl: '#8a4321', h: '#a84a1c', hs: 'braid', sk: '#dba883', quiver: 1 },
  panda: { c: '#2d2f36', a: '#b9b2a0', cl: '#20222a', h: '#17161b', hs: 'long', sk: '#cf9e78', plate: 1 },
  dog: { c: '#8b7145', a: '#553a22', cl: '#5d4a2c', h: '#b98a4a', hs: 'short', sk: '#d29c75', pack: 1 },
  penguin: { c: '#2c4058', a: '#aeb6bb', cl: '#1f2e44', h: '#2a2422', hs: 'short', sk: '#8a5a3e', plate: 1 },
  // Классы для походов: по плащу и капюшону героя видно издалека
  war: { c: '#463a3c', a: '#8a6a3c', cl: '#235a54', h: '#3a2418', hs: 'short', sk: '#b98a6c', hood: 1, beard: .4, pad: 1 },
  tank: { c: '#3c3f58', a: '#b08a44', cl: '#7a3a2c', h: '#2a2422', hs: 'short', sk: '#a87f66', plate: 1, beard: 1, big: 1.06, hood: 1 },
  mage: { f: 1, c: '#3a3474', a: '#8f9fe0', cl: '#3f4fa8', h: '#cfcbe6', hs: 'long', sk: '#d0a890', skirt: 1, hood: 1, book: 1 },
  bow: { f: 1, c: '#463c30', a: '#a3763a', cl: '#4a5c34', h: '#a84a1c', hs: 'braid', sk: '#d0a080', hood: 1, quiver: 1 },
  heal: { c: '#9a90a0', a: '#c98a5c', cl: '#7c3a66', h: '#8a5a2c', hs: 'long', sk: '#c89878', skirt: 1, hood: 1, lamp: 1 },
  // Жители
  pigeon: { c: '#4a5d72', a: '#b08a4c', cl: '#35475c', h: '#8a8f98', hs: 'short', sk: '#c98f6a', bag: 1, hat: 'feather' },
  otter: { f: 1, c: '#2d4b57', a: '#c0a878', cl: '#233a44', h: '#3a2619', hs: 'braid', sk: '#a56f4c', hat: 'tri' },
  walrus: { c: '#5a4636', a: '#8a8f96', cl: '#4b3b31', h: '#7c5a3c', hs: 'bald', sk: '#c58a68', beard: 2, plate: 1, big: 1.16, fur: 1 },
  moth: { f: 1, c: '#5c5a86', a: '#b9b4e0', cl: '#3d3b66', h: '#cfcbe6', hs: 'long', sk: '#d9c0bd', skirt: 1, glow: '#9fb8ff' },
  seal: { f: 1, c: '#7f96a3', a: '#dfe5e6', cl: '#6c8290', h: '#e2e2dc', hs: 'long', sk: '#dfc0ac', skirt: 1, fur: 1 },
  lion: { c: '#8a5a1f', a: '#e0b04c', cl: '#7a2f1c', h: '#c9853a', hs: 'long', sk: '#c58c63', beard: 1, plate: 1, lamp: 1 },
  ram: { c: '#7a6f5c', a: '#c9a24e', cl: '#5c564a', h: '#d8d0bd', hs: 'long', sk: '#b98260', beard: 1.6, hood: 1 },
  hedge: { f: 1, c: '#4b3a55', a: '#c2a15c', cl: '#33283f', h: '#5b4330', hs: 'bun', sk: '#dcae8c', skirt: 1, book: 1 },
  turtle: { c: '#4c5a3c', a: '#8f7c52', cl: '#39452f', h: '#d5d2c6', hs: 'bald', sk: '#b8835f', beard: 2, hat: 'straw' },
  raccoon: { f: 1, c: '#8a4a34', a: '#e6dcc4', cl: 0, h: '#4a3a30', hs: 'bun', sk: '#d5a27f', skirt: 1, apron: 1 },
  badger: { f: 1, c: '#5b4a3c', a: '#a3402c', cl: '#3e342c', h: '#c9c6bd', hs: 'bun', sk: '#b98a6c', skirt: 1, pack: 1, hood: 1 }
};
const HATS = {
  feather: b => { b.cyl('#3d4a58', .3, .31, .025, 0, .33, 0, { s: [1, 1, 1.1], b: .01 }).cyl('#46566a', .15, .185, .13, 0, .34, 0, { b: .03 }).cyl('#8a6a34', .187, .19, .03, 0, .35, 0).tube('#c9482c', [[.17, .37, 0], [.24, .5, -.06], [.2, .62, -.2]], .018); },
  straw: b => b.lathe('#b8934f', [[.44, -.03], [.43, 0], [.2, .07], [.16, .2], [0, .22]], 0, .3, 0).cyl('#5a3a22', .19, .195, .03, 0, .36, 0),
  tri: b => { b.cyl('#22343c', .17, .19, .14, 0, .31, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094 + Math.PI; b.box('#22343c', .42, .13, .03, Math.sin(a) * .2, .36, Math.cos(a) * .2, { r: [-.2, a, 0], b: .01 }).box('#c0a050', .42, .02, .035, Math.sin(a) * .215, .43, Math.cos(a) * .215, { r: [-.2, a, 0], b: .005, ...M }); } }
};
// Кафтан из гардероба меняет крой, а лицо, волосы и снаряжение остаются своими
const dress = (k, id) => { const g = GARB[id]; if (!g) return k; if (!g.c) return { ...k, ...g }; const { plate, skirt, apron, fur, pc, ap, ...r } = k; return { ...r, ...g }; };
// Вещь отдельно, для картинок в магазине и гардеробе
export function garment(id, m = CLAY) {
  const g = new T.Group(), b = B(); if (WORN[id]) { WORN[id](b); g.add(mesh(b, m)); return g; } if (BOOT[id]) { for (const s of [-1, 1]) b.at(s * .13, 0, 0, b => boot(b, BOOT[id])); g.add(mesh(b, m)); return g; }
  const h = new Hero('bear', { body: id }); h.head.removeFromParent(); h.legs.forEach(l => l.removeFromParent()); h.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .28; a.low.visible = false; }); if (m !== CLAY) h.g.traverse(o => { if (o.material === CLAY) o.material = m; }); return h.g;
}
// Стойки с оружием: [вперёд, в сторону, локоть, размах на бегу] для правой и левой руки
const HOLD = { war: [[-.35, .32, -.95, .5], [-.2, .28, -.65]], tank: [[-.4, .34, -1, .4], [-.62, .3, -1.15, .18]], bow: [[-.25, .24, -.8], [-.5, .3, -.55, .4]], mage: [[-.55, .36, -1, .3], [-.15, .24, -.55]], heal: [[-.55, .32, -1.05, .3], [-.2, .24, -.6]] }, ROLL = new T.Vector3();
// Удары по ключам: [время, поворот груди, наклон, правая рука, левая рука]; между ключами плавный ход
const KEY = {
  cut0: [[0, -.8, -.05, [-1.35, -1.25, -1.1], [-.5, .5, -.9]], [.28, .05, .18, [-1.5, -.25, -.2], [-.3, .6, -.9]], [.5, .8, .2, [-1.25, .75, -.25], [.2, .55, -.7]], [1, .6, .1, [-.9, .6, -.5], [0, .4, -.6]]],
  cut1: [[0, .85, .05, [-1.3, .85, -.9], [.1, .5, -.8]], [.28, .05, .16, [-1.5, .05, -.2], [-.2, .5, -.8]], [.5, -.75, .1, [-1.3, -1.05, -.2], [-.6, .4, -.9]], [1, -.5, .05, [-.8, -.8, -.5], [-.4, .35, -.7]]],
  cut2: [[0, -.15, -.3, [-2.95, -.15, -.9], [-2.7, .2, -1]], [.3, .05, .2, [-1.9, 0, -.15], [-1.7, .1, -.6]], [.48, .1, .55, [-.75, .1, -.1], [-.7, .1, -.5]], [1, .05, .4, [-.6, .1, -.3], [-.5, .2, -.5]]],
  bash0: [[0, -.7, -.15, [-2.5, -.7, -1], [-.8, .35, -1.2]], [.32, .2, .3, [-1.3, 0, -.15], [-.6, .5, -1]], [.52, .55, .42, [-.7, .45, -.2], [-.5, .5, -1]], [1, .3, .2, [-.6, .2, -.5], [-.6, .3, -1.1]]],
  bash1: [[0, .5, .05, [-.6, .4, -1.1], [-.9, .1, -1.7]], [.3, -.55, .25, [-.3, -.4, -1], [-1.5, -.15, -.35]], [.5, -.6, .28, [-.2, -.4, -1], [-1.5, -.1, -.3]], [1, -.2, .1, [-.4, -.3, -1], [-.8, .2, -1.1]]],
  shot: [[0, -1, 0, [-1.5, -.5, -2.15], [-1.5, .95, -.1]], [.16, -1.05, -.03, [-1.45, -.9, -1.7], [-1.53, 1, -.05]], [.5, -.9, 0, [-1.2, -.8, -1.3], [-1.5, .9, -.1]], [1, -.7, 0, [-.6, -.4, -1], [-1.1, .7, -.3]]],
  cast: [[0, -.35, -.12, [-1.1, -.3, -1.5], [-.5, .4, -1.2]], [.25, .3, .2, [-1.55, -.05, -.25], [-1.1, .5, -.5]], [.55, .25, .15, [-1.5, 0, -.3], [-.9, .5, -.6]], [1, .05, .05, [-.8, -.2, -.9], [-.4, .3, -.6]]],
  power: [[0, 0, -.3, [-2.7, -.35, -.6], [-2.6, .4, -.6]], [.38, 0, -.35, [-2.95, -.3, -.3], [-2.9, .35, -.3]], [.58, 0, .42, [-1.15, -.2, -.1], [-1.15, .25, -.1]], [1, 0, .2, [-.8, -.2, -.5], [-.7, .3, -.5]]],
  spin: [[0, 0, .15, [-1.55, -1.1, -.1], [-1.4, .9, -.3]], [1, 0, .15, [-1.55, -1.1, -.1], [-1.4, .9, -.3]]]
}, OUT = [0, 0, [0, 0, 0], [0, 0, 0]], STRIKE = A => { const Q = KEY[A.n] || KEY.cast, k = Math.min(.9999, Math.max(0, A.k)); let i = 0; while (i < Q.length - 2 && Q[i + 1][0] <= k) i++; const a = Q[i], b = Q[i + 1]; let u = (k - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); OUT[0] = a[1] + (b[1] - a[1]) * u; OUT[1] = a[2] + (b[2] - a[2]) * u; for (let h = 0; h < 2; h++) for (let j = 0; j < 3; j++) OUT[2 + h][j] = a[3 + h][j] + (b[3 + h][j] - a[3 + h][j]) * u; return OUT; };
export class Hero {
  constructor(id, wear = {}, o = {}) {
    const k = this.k = { ...dress(KIT[id] || KIT.bear, wear.body), ...(wear.cl ? { cl: wear.cl } : 0) }, g = this.g = new T.Group(), F = k.f, S = k.big || 1, dye = s => wear.dye?.[s] ? tintMat(wear.dye[s]) : CLAY; this.kind = id; { const q = this.tum = new T.Group(), n = new T.Group(); q.scale.setScalar(S); q.position.y = this.ty = .8 * S; n.position.y = -.8; q.add(n); g.add(q); this.in = n; } const R = this.in, cloth = k.c, ac = k.a, leather = '#4b3020', steel = k.pc || '#8d939a';
    this.hip = new T.Group(); R.add(this.hip); this.body = new T.Group(); this.hip.add(this.body); const sw = F ? .27 : .33;
    // Туловище
    const t = B(); t.lathe(cloth, F ? [[0, 1.16], [.235, 1.18], [.19, 1.44], [.23, 1.74], [.25, 1.88], [.21, 2.02], [.08, 2.1], [0, 2.1]] : [[0, 1.16], [.24, 1.18], [.225, 1.42], [.262, 1.7], [.3, 1.88], [.25, 2.04], [.1, 2.14], [0, 2.14]], 0, 0, 0, { s: [1, 1, .68], c2: dark(cloth, .72), sg: 18 });
    const hem = k.skirt ? .16 : .84, fl = k.skirt ? .44 : .34; t.lathe(cloth, [[.2, 1.24], [.25, 1.22], [fl * .84, (1.22 + hem) / 2], [fl, hem], [fl - .03, hem], [.2, 1.18]], 0, 0, 0, { s: [1, 1, .8], c2: dark(cloth, .55), sg: 20 }); t.tor(ac, fl - .01, .016, 0, hem + .05, 0, { r: [R9, 0, 0], s: [1, .8, 1] });
    t.tor(leather, .235, .034, 0, 1.24, 0, { r: [R9, 0, 0], s: [1, .74, 1.5] }).box('#b08a44', .09, .08, .03, 0, 1.24, .19, { b: .01, ...M }); t.box(leather, .12, .15, .08, -.2, 1.13, .12, { b: .02, r: [0, -.7, 0] }); if (!k.plate) for (let i = 0; i < 4; i++) t.box(dark(leather, 1.5), .1, .014, .014, 0, 1.96 - i * .07, .178 + i * .008, { b: .003, r: [0, 0, i % 2 ? .5 : -.5] });
    trim(t, k, sw, fl, hem); if (k.plate) t.lathe(steel, [[0, 1.5], [.245, 1.5], [.285, 1.72], [.325, 1.9], [.27, 2.05], [.12, 2.1], [0, 2.1]], 0, 0, 0, { s: [1, 1, .72], ...M, c2: '#565b63' }).box('#b08a44', .03, .5, .03, 0, 1.76, .23, { b: .008, r: [-.08, 0, 0], ...M });
    if (k.apron) t.box(k.ap || ac, .34, .62, .03, 0, 1.0, .27, { b: .01, r: [-.13, 0, 0] }).box(k.ap || ac, .26, .36, .03, 0, 1.62, .18, { b: .01, r: [-.1, 0, 0] });
    if (k.bag || k.lamp || k.quiver) t.tube(leather, [[-.24, 2.03, -.06], [-.08, 1.8, .22], [.14, 1.45, .2], [.28, 1.16, .04]], .022); if (k.bag) t.box('#6e4526', .15, .3, .36, .36, 1.02, .02, { b: .03 }).box('#82542f', .17, .15, .38, .365, 1.11, .02, { b: .03 }).box('#b08a44', .02, .05, .05, .45, 1.03, .02, { b: .005, ...M });
    if (k.lamp) { t.tube('#3a3430', [[.3, 1.24, .04], [.36, 1.2, .06], [.37, 1.1, .07]], .012).cyl('#3a3430', .06, .07, .03, .37, .88, .07, { sg: 6 }).cyl('#ffb347', .05, .05, .15, .37, .91, .07, { g: 2.6, sg: 6 }).cone('#3a3430', .08, .07, .37, 1.06, .07, { sg: 6 }); for (let i = 0; i < 4; i++) t.cyl('#3a3430', .007, .007, .16, .37 + Math.cos(i * 1.57) * .055, .9, .07 + Math.sin(i * 1.57) * .055); }
    if (k.pack) { t.box('#5d4026', .4, .46, .22, 0, 1.68, -.34, { b: .05 }).box('#6e4d2e', .42, .16, .24, 0, 1.86, -.34, { b: .04 }).cap('#77694a', .09, .42, 0, 2.02, -.34, { r: [0, 0, R9] }); sides(s => t.cyl(leather, .1, .1, .03, s * .14 - .015, 2.02, -.34, { r: [0, 0, -R9] }).box(leather, .03, .46, .02, s * .11, 1.66, -.455, { b: .005 })); }
    if (k.quiver) { t.at(.1, 1.72, -.3, { r: [0, 0, -.45] }, b => { b.cyl('#5a3822', .075, .06, .56, 0, -.3, 0); for (let i = 0; i < 5; i++) b.cyl('#a58a5a', .008, .008, .2, Math.sin(i * 1.3) * .04, .24, Math.cos(i * 1.3) * .04).box(i % 2 ? '#b9442a' : '#d8cfb8', .035, .09, .008, Math.sin(i * 1.3) * .04, .42, Math.cos(i * 1.3) * .04, { b: .002 }); }); }
    if (k.book) t.box('#5a2a22', .2, .26, .07, -.3, 1.02, .08, { b: .01, r: [0, -1, 0] }).box('#d8caa4', .19, .24, .05, -.315, 1.02, .085, { b: .005, r: [0, -1, 0] });
    if (k.fur) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; t.ball(i % 2 ? k.furc || '#8b7a66' : dark(k.furc || '#8b7a66', .8), .085, Math.sin(a) * .25, 2.05 + (i % 3) * .015, Math.cos(a) * .2, { s: [1, .8, 1] }); }
    t.cyl(k.sk, .07, .08, .2, 0, 2.08, .005); this.body.add(mesh(t, dye(wear.body)));
    // Плащ
    const own = wear.body === 'skycloak', cl = own ? '#1d2b4a' : k.cl; if (cl) { const c = B(); sheet(c, [[.15, .07], [.3, .0], [.39, -.2], [.43, -.8], [.53, k.pack ? -1.15 : -1.66]], cl); this.bend = new T.Vector3(.05, 0, .3); this.cape = mesh(c, own ? skyMat() : clay({ side: T.DoubleSide }, null, wear.dye?.cape ? (q => new T.Vector4(q.r, q.g, q.b, .78))(new T.Color(TINTS[wear.dye.cape - 1])) : null, this.bend)); this.cape.position.y = 2.04; if (!k.pack) this.body.add(this.cape); else this.cape = null; const q = B(); q.tor(dark(cl, .85), .17, .06, 0, 2.1, -.01, { r: [R9 - .12, 0, 0], s: [1.15, .95, 1] }); if (!k.hood) q.ball(cl, .17, 0, 2.03, -.19, { s: [1.05, .75, .6], c2: dark(cl, .5) }).ball(dark(cl, .55), .11, 0, 2.11, -.15, { s: [1.1, .5, .7] }); q.cyl('#b08a44', .035, .035, .02, 0, 2.04, .2, { r: [R9, 0, 0], ...M }); this.body.add(mesh(q)); }
    if (k.plate) { const q = B(); sides(s => { for (let i = 0; i < 3; i++) q.ball(i ? '#70767e' : steel, .125 - i * .008, s * (sw + .03 + i * .02), 2.02 - i * .06, 0, { s: [1, .62, 1.1], ...M }); }); this.body.add(mesh(q)); }
    if (k.pad) { const q = B(); sides(s => q.ball('#8b8fa8', .135, s * (sw + .02), 2.0, 0, { s: [1, .7, 1.1], q: K.metal }).tor('#b08a44', .12, .014, s * (sw + .03), 1.97, 0, { r: [R9, 0, 0] })); this.body.add(mesh(q)); }
    // Голова
    this.head = new T.Group(); this.head.position.y = this.hy = F ? 2.19 : 2.22; this.body.add(this.head); const h = B(); h.ball(k.sk, .175, 0, .205, 0, { s: [.9, 1.1, 1], hi: 20 }).ball(k.sk, .125, 0, .105, .04, { s: [F ? .74 : .88, .95, 1] }).cone(k.sk, .032, .085, 0, .135, .165, { r: [.28, 0, 0], t: .012, b: .01 }); sides(s => h.ball(k.sk, .035, s * .158, .19, 0, { s: [.5, 1.2, .8] }).cap(dark(k.h, .8), .012, .05, s * .062, .262, .162, { r: [0, 0, R9 - s * .12] })); h.box(dark(k.sk, .55), .07, .012, .012, 0, .078, .158, { b: .003 });
    const hooded = k.hood && !WORN[wear.hat]; if (hooded) { h.ball(dark(k.cl, .28), .195, 0, .225, -.05); h.put(hoodGeo, k.cl, 0, .215, -.03, { s: [.225, .265, .255], c2: dark(k.cl, .6) }); h.tube(dark(k.cl, .8), [[-.12, -.03, .13], [-.165, .14, .15], [-.13, .36, .13], [0, .45, .1], [.13, .36, .13], [.165, .14, .15], [.12, -.03, .13]], .024); h.put(hoodTip, k.cl, 0, .36, -.16, { s: [.165, .34, .165], r: [-1.05, 0, 0], c2: dark(k.cl, .7) }); HAIR.none(h); for (let i = 0; i < 4; i++) h.cap(k.h, .03, .1, -.09 + i * .06, .34, .12, { r: [.5, 0, (i - 1.5) * .3] }); } else HAIR[k.hs](h, k.h); if (k.beard) beard(h, k.h, k.beard);
    if (k.hat && !WORN[wear.hat]) HATS[k.hat](h); if (k.glow) { h.tor('#c8cfe8', .18, .012, 0, .29, 0, { r: [R9 + .15, 0, 0], ...M }).ball(k.glow, .03, 0, .31, .18, { g: 2.4, s: [.8, 1.3, .6] }); } this.head.add(mesh(h));
    this.eyes = [-1, 1].map(s => { const m = mesh(B().ball('#e9e2d2', .026, 0, 0, 0, { s: [1.15, .72, .5], w: 0 }).ball('#22191a', .0165, 0, 0, .011, { s: [1, 1.1, .5], w: 0 })); m.castShadow = false; m.position.set(s * .062, .215, .158); this.head.add(m); return m; }); this.lids = [];
    const put = (id, par, y = 0) => { const f = WORN[id]; if (!f) return; const b = B(); f(b); const m = mesh(b, dye(id)); m.position.y = y; par.add(m); return m; }; put(wear.face, this.head); this.hat = put(wear.hat, this.head); put(wear.neck, this.body, 2.08); put(wear.back, this.body);
    // Руки с локтями, ноги с коленями
    this.arms = [-1, 1].map(s => { const a = new T.Group(), f = new T.Group(); a.position.set(s * sw, 2.0, 0); const u = B(), l = B(); u.cap(cloth, F ? .07 : .088, .32, 0, -.2, 0, { c2: dark(cloth, .7) }); l.cap(cloth, F ? .055 : .066, .22, 0, -.14, 0).cyl(leather, F ? .062 : .076, F ? .05 : .06, .2, 0, -.33, 0).tor(ac, F ? .06 : .073, .01, 0, -.14, 0, { r: [R9, 0, 0] }).ball(k.sk, .06, 0, -.4, .01, { s: [.72, 1.25, 1] }).cap(k.sk, .018, .05, -s * .04, -.38, .04, { r: [-.5, 0, 0] }); f.position.y = -.42; a.add(mesh(u, dye(wear.body)), f); f.add(mesh(l)); a.low = f; this.body.add(a); return a; });
    this.ly = 1.2; this.legs = [-1, 1].map(s => { const a = new T.Group(), f = new T.Group(), e = new T.Group(); a.rotation.order = 'YXZ'; a.position.set(s * .125, this.ly, 0); const pants = dark(ac, .42), u = B(), l = B(), ft = B(); u.cap(pants, F ? .095 : .108, .4, 0, -.28, 0); const bt = BOOT[wear.feet] || { c: '#3c281b', t: '#8a6a3c' }; l.ball('#3c281b', .086, 0, -.05, 0); boot(l, bt, 0, ft); f.position.y = -.58; e.position.y = -.53; a.add(mesh(u), f); f.add(mesh(l, dye(wear.feet)), e); e.add(mesh(ft, dye(wear.feet))); a.low = f; a.foot = e; a.ud = s; R.add(a); return a; });
    if (WORN[wear.hand]) { this.hand = new T.Group(); this.hand.position.set(0, -.84, .04); put(wear.hand, this.hand); this.arms[0].add(this.hand); }
    this.tail = new T.Group(); this.body.add(this.tail); this.sp = .13; this.t = Math.random() * 9; this.bl = 2; this.yaw = 0; this.pit = 0; this.sq = 0; this.w = 0; this.si = 0; this.fl = null;
  }
  // Движение. Ступня в опоре едет назад ровно со скоростью героя, поэтому ноги не скользят; шаг сам поворачивается туда, куда герой идёт, хоть боком, хоть спиной
  // s: move, pace или vx/vz (скорость относительно взгляда), air, sit, atk { n, k, c }, roll [доля, вбок, вперёд], dead, arms, look, mood
  pose(dt, s = {}) {
    this.t += dt; const t = this.t, E = q => 1 - Math.exp(-dt * q), cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, k = E(12), S = this.k.big || 1, mv = s.move || 0, lx = (s.vx ?? 0) / S, lz = (s.vz ?? mv * (s.pace || 11) * .5) / S, happy = s.mood === 'happy', sleep = s.mood === 'sleep', br = Math.sin(t * 1.7);
    const ax = lx - (this.vx ||= 0), az = lz - (this.vz ||= 0); this.vx += ax * E(11); this.vz += az * E(11); const sp = Math.hypot(this.vx, this.vz), m = this.w = ss(.1, 1.5, sp), run = ss(2.5, 6.5, sp), L = 1.25 + .225 * sp, st = .6 - .2 * run, TAU = 6.28318; this.ph = ((this.ph ?? 0) + dt * sp / L) % 1; const ph = this.ph, c = ph * TAU; this.si += ((s.sit ? 1 : 0) - this.si) * k; this.ar1 = (this.ar1 || 0) + ((s.air ? 1 : 0) - (this.ar1 || 0)) * E(14); this.sq *= Math.exp(-dt * 7); this.fl1 = (this.fl1 || 0) * Math.exp(-dt * 9);
    const si = this.si, air = this.ar1, q = Math.min(.5, this.sq), hit = this.fl1, R = s.roll, D = s.dance, tuck = R ? Math.min(1, Math.sin(Math.min(1, R[0]) * 3.14159) * 1.7) : 0, A = s.atk, aw = A ? ss(0, .1, A.k) * (1 - ss(.68, 1, A.k)) : 0;
    // Таз смотрит туда, куда идёт герой, грудь остаётся на цели
    const back = this.vz < -.3 && Math.abs(this.vx) < -this.vz * 2.2, go = sp > .15 ? Math.atan2(back ? -this.vx : this.vx, back ? -this.vz : this.vz) : 0, ty = cl(go, -1.15, 1.15) * m; this.ly1 = (this.ly1 || 0) + (ty - (this.ly1 || 0)) * E(10); const Y = this.ly1, dl = Math.atan2(this.vx, this.vz) - Y, bob = (.022 - .07 * run) * m * Math.cos(2 * (c - st * 3.1416)), down = -.02 - .05 * m - .035 * run + bob - q * .3 - si * 1.06 - tuck * .3 - (A ? .07 * aw : 0) - (this.hold ? .03 : 0);
    this.hip.position.y = down + (D ? Math.abs(Math.sin(t * 5)) * .05 : 0); this.hip.position.x = Math.sin(c) * .022 * m; const P = A ? STRIKE(A) : null, tw = P ? P[0] * aw : 0, bx = P ? P[1] * aw : 0;
    const lean = cl(this.vz * .021 + az * .022, -.24, .34), side = cl(-this.vx * .017 - ax * .018, -.22, .22); this.body.rotation.set(lean * (1 - si) + air * .1 + (s.bow || 0) * .5 + q * .3 + bx - hit * .5 + tuck * .95 + br * .006, Y * .32 + Math.sin(c) * (.1 + .09 * run) * m + tw + (D ? Math.sin(t * 2.5) * .25 : 0), side + Math.sin(c) * .025 * m + (D ? Math.sin(t * 5) * .06 : 0));
    { const P = this.body.position.set(0, -1.12, 0).applyEuler(this.body.rotation); P.y += 1.12; P.z *= .9; P.x *= .9; }
    const [hy, lp] = s.look || [Math.sin(t * .37) * .22, 0]; this.yaw += ((sleep ? 0 : hy) - this.yaw) * k * .5; this.pit += ((sleep ? .4 : s.mood === 'sad' ? .3 : lp) - this.pit) * k * .5; this.head.rotation.set(this.pit - lean * .6 - bx * .5 + tuck * .5 + hit * .4, this.yaw - this.body.rotation.y * .8, 0); this.head.position.y = this.hy + br * .006;
    // Руки: в покое дышат, в беге локти согнуты и ходят в противоход ногам, с оружием держат стойку
    const H = HOLD[this.hold]; this.arms.forEach((a, i) => { const d = i ? 1 : -1, sw = Math.sin(c + (i ? Math.PI : 0)) * (this.k.skirt ? .7 : 1); let rx = sw * (.34 + .42 * run) * m + .04, rz = d * (this.sp + br * .012 + .05 * run), e = -.2 - m * (.22 + .85 * run) + sw * .2 * m; if (H && !s.arms) { const h = H[i], f = h[3] ?? .5; rx = h[0] + sw * .5 * f * m + br * .02 - run * .1; rz = d * h[1]; e = h[2] + br * .02; }
      if (air > .01) { rx += (-.5 - i * .4 - rx) * air; rz += (d * .75 - rz) * air; e += (-.7 - e) * air; } if (happy && i) { rx = -2.5; rz = d * .25; e = -.35 + Math.sin(t * 9) * .2; } if (D) { rx = -.5 + Math.sin(t * 5 + i * Math.PI) * .6; rz = d * .5; e = -1.1; } if (s.wave && i) { rx = -2.3; rz = d * .35; e = -.5 + Math.sin(t * 8) * .35; } if (s.sit) { rx = -.5; e = -.7; } if (s.hold) { rx = -.95; rz = -d * .12; e = -.75; } if (s.arms) { rx = s.arms[0]; rz = d * Math.max(.08, s.arms[1]); e = -.3; } if (tuck) { rx += (-1.1 - rx) * tuck; e += (-1.7 - e) * tuck; rz *= 1 - tuck * .6; } const b = a.b ||= [rx, rz, e]; b[0] += (rx - b[0]) * k; b[1] += (rz - b[1]) * k; b[2] += (e - b[2]) * k; const o = P && P[2 + i]; a.rotation.x = b[0] + (o ? (o[0] - b[0]) * aw : 0); a.rotation.z = b[1] + (o ? (o[1] - b[1]) * aw : 0); a.low.rotation.x = b[2] + (o ? (o[2] - b[2]) * aw : 0); }); if (this.hand) { const a = this.arms[0].rotation; this.hand.visible = !s.hold; this.hand.rotation.set(-a.x * .9 - this.arms[0].low.rotation.x * .2, 0, -a.z * .92, 'ZYX'); }
    // Ноги: куда поставить ступню, оттуда обратным счётом бедро и колено
    const reach = Math.min(1.1, L * st) * m, wide = this.hold ? .07 : .015, cy = Math.cos(Y), sy = Math.sin(Y), ft = this.hip.position.y; this.legs.forEach((l, i) => { const d = i ? 1 : -1, p = (ph + i * .5) % 1; let al, up = 0, pt = 0; if (p < st) { const u = p / st, h = ss(.66, 1, u); al = .5 - u; pt = h * .75 * m; up = h * .09 * m; } else { const u = (p - st) / (1 - st); al = -.5 + u * u * (3 - 2 * u); up = (Math.sin(Math.PI * Math.pow(u, .85)) * (.1 + .3 * run) + .09 * (1 - u)) * m; pt = (.75 - 1.05 * u) * m; } al *= reach; if (P) { const g = aw * (d < 0 ? -.16 : .22) * (1 - m); al += g; }
      const fx = Math.sin(dl) * al + d * wide * (1 - m * .6), fz = Math.cos(dl) * al + (1 - m) * (this.hold ? d * .13 : d * .03), H0 = this.ly + ft - .09 - up, len = Math.min(1.105, Math.hypot(fx, H0, fz)), a = .58, b = .53, al2 = Math.acos(cl((a * a + len * len - b * b) / (2 * a * len), -1, 1)), kn = Math.PI - Math.acos(cl((a * a + b * b - len * len) / (2 * a * b), -1, 1)); let rx = Math.atan2(-fz, H0) - al2, rz = Math.asin(cl(fx / len, -.9, .9)), e = kn, f = pt - rx - e;
      if (air > .01) { const X = i ? -.95 : -.1, Q = i ? 1.3 : .8; rx += (X - rx) * air; e += (Q - e) * air; f += (.35 - f) * air; } if (si > .01) { rx += (-1.5 - rx) * si; e += (1.35 - e) * si; f += (.1 - f) * si; } if (tuck) { rx += (-1.75 - rx) * tuck; e += (2.15 - e) * tuck; f += (.4 - f) * tuck; } l.position.set(d * .125 * cy, this.ly + ft, -d * .125 * sy); const q = E(38); l.rotation.y = Y; l.rotation.x += (rx - l.rotation.x) * q; l.rotation.z += (rz - l.rotation.z) * q; l.low.rotation.x += (e - l.low.rotation.x) * q; l.foot.rotation.x += (f - l.foot.rotation.x) * q; });
    // Кувырок и падение крутят всё тело вокруг живота
    { const T0 = this.tum; this.dd = (this.dd || 0) + ((s.dead ? 1 : 0) - (this.dd || 0)) * E(7); if (R) { const a = ss(0, 1, R[0]) * TAU; T0.quaternion.setFromAxisAngle(ROLL.set(R[2], 0, -R[1]).normalize(), a); T0.position.y = this.ty - tuck * .28; } else { T0.rotation.set(-1.45 * this.dd, 0, 0); T0.position.y = this.ty * (1 - this.dd * .78); } }
    // Плащ: пружина, которая тянется за героем и хлопает на бегу
    if (this.cape) { const g = this.g.rotation.y, dy = Math.atan2(Math.sin(g - (this.gy ?? g)), Math.cos(g - (this.gy ?? g))) / Math.max(dt, .004); this.gy = g; const B = this.bend, V = this.cv ||= [0, 0], X = cl(this.vz * .062 + .05 + air * .3 + hit * .3, -.12, .52), Z = cl(-this.vx * .05 + dy * .025, -.4, .4); for (const [i, n, o] of [[0, 'x', X], [1, 'y', Z]]) { V[i] += ((o - B[n]) * 70 - V[i] * 9) * dt; B[n] += V[i] * dt; } B.z = .22 + .9 * run + .3 * m; this.cape.rotation.x = m * .05 + air * .12; this.cape.rotation.z = Math.sin(c) * .02 * m; this.cape.scale.y = 1 - si * .35 - tuck * .25; }
    this.bl -= dt; if (this.bl < -.12) this.bl = 2 + Math.random() * 4; const shut = this.bl < 0 || sleep ? .1 : 1; this.eyes.forEach(e => e.scale.y = shut); if (this.fl) for (const f of this.fl) f(dt, s);
  }
  flinch(k = 1) { this.fl1 = Math.min(.9, (this.fl1 || 0) + .6 * k); }
  // Оружие в руках: правая это arms[0], левая arms[1]
  arm(id, main, off) { this.hold = id; const put = (b, a, r, z = .02) => { const m = mesh(b), g = new T.Group(); g.add(m); g.position.set(0, -.41, z); g.rotation.set(...r); a.low.add(g); return g; }; this.wp = put(main, this.arms[id === 'bow' ? 1 : 0], id === 'bow' ? [R9, 0, 0] : id === 'mage' || id === 'heal' ? [1.25, 0, 0] : [1.45, 0, 0]); if (off) this.sh = put(off, this.arms[1], [0, R9 * .55, 0], .1); return this; }
  squash(k = 1) { this.sq = .45 * k; }
  free() { this.fl?.forEach(f => f.end?.()); free(this.g); }
}
