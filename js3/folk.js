// Люди фэнтези-мира: естественный рост, плащи, кожа и сталь. Кости и имена частей те же, что ждёт остальная игра
import { T, Build, CLAY, U, tintMat } from './engine.js';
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
export class Hero {
  constructor(id, wear = {}, o = {}) {
    const k = this.k = dress(KIT[id] || KIT.bear, wear.body), g = this.g = new T.Group(), F = k.f, S = k.big || 1, dye = s => wear.dye?.[s] ? tintMat(wear.dye[s]) : CLAY; this.kind = id; if (S !== 1) { const q = new T.Group(); q.scale.setScalar(S); g.add(q); this.in = q; } const R = this.in || g, cloth = k.c, ac = k.a, leather = '#4b3020', steel = k.pc || '#8d939a';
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
    const own = wear.body === 'skycloak', cl = own ? '#1d2b4a' : k.cl; if (cl) { const c = B(); sheet(c, [[.15, .07], [.3, .0], [.39, -.2], [.43, -.8], [.53, k.pack ? -1.15 : -1.66]], cl); this.cape = mesh(c, own ? skyMat() : dye('cape')); this.cape.position.y = 2.04; if (!k.pack) this.body.add(this.cape); else this.cape = null; const q = B(); q.tor(dark(cl, .85), .17, .06, 0, 2.1, -.01, { r: [R9 - .12, 0, 0], s: [1.15, .95, 1] }); if (!k.hood) q.ball(cl, .17, 0, 2.03, -.19, { s: [1.05, .75, .6], c2: dark(cl, .5) }).ball(dark(cl, .55), .11, 0, 2.11, -.15, { s: [1.1, .5, .7] }); q.cyl('#b08a44', .035, .035, .02, 0, 2.04, .2, { r: [R9, 0, 0], ...M }); this.body.add(mesh(q)); }
    if (k.plate) { const q = B(); sides(s => { for (let i = 0; i < 3; i++) q.ball(i ? '#70767e' : steel, .125 - i * .008, s * (sw + .03 + i * .02), 2.02 - i * .06, 0, { s: [1, .62, 1.1], ...M }); }); this.body.add(mesh(q)); }
    // Голова
    this.head = new T.Group(); this.head.position.y = this.hy = F ? 2.19 : 2.22; this.body.add(this.head); const h = B(); h.ball(k.sk, .175, 0, .205, 0, { s: [.9, 1.1, 1], hi: 20 }).ball(k.sk, .125, 0, .105, .04, { s: [F ? .74 : .88, .95, 1] }).cone(k.sk, .032, .085, 0, .135, .165, { r: [.28, 0, 0], t: .012, b: .01 }); sides(s => h.ball(k.sk, .035, s * .158, .19, 0, { s: [.5, 1.2, .8] }).cap(dark(k.h, .8), .012, .05, s * .062, .262, .162, { r: [0, 0, R9 - s * .12] })); h.box(dark(k.sk, .55), .07, .012, .012, 0, .078, .158, { b: .003 });
    const hooded = k.hood && !WORN[wear.hat]; if (hooded) { h.ball(dark(k.cl, .28), .195, 0, .225, -.05); h.put(hoodGeo, k.cl, 0, .215, -.03, { s: [.225, .265, .255], c2: dark(k.cl, .6) }); h.tube(dark(k.cl, .8), [[-.12, -.03, .13], [-.165, .14, .15], [-.13, .36, .13], [0, .45, .1], [.13, .36, .13], [.165, .14, .15], [.12, -.03, .13]], .024); HAIR.none(h); for (let i = 0; i < 4; i++) h.cap(k.h, .03, .1, -.09 + i * .06, .34, .12, { r: [.5, 0, (i - 1.5) * .3] }); } else HAIR[k.hs](h, k.h); if (k.beard) beard(h, k.h, k.beard);
    if (k.hat && !WORN[wear.hat]) HATS[k.hat](h); if (k.glow) { h.tor('#c8cfe8', .18, .012, 0, .29, 0, { r: [R9 + .15, 0, 0], ...M }).ball(k.glow, .03, 0, .31, .18, { g: 2.4, s: [.8, 1.3, .6] }); } this.head.add(mesh(h));
    this.eyes = [-1, 1].map(s => { const m = mesh(B().ball('#e9e2d2', .026, 0, 0, 0, { s: [1.15, .72, .5], w: 0 }).ball('#22191a', .0165, 0, 0, .011, { s: [1, 1.1, .5], w: 0 })); m.castShadow = false; m.position.set(s * .062, .215, .158); this.head.add(m); return m; }); this.lids = [];
    const put = (id, par, y = 0) => { const f = WORN[id]; if (!f) return; const b = B(); f(b); const m = mesh(b, dye(id)); m.position.y = y; par.add(m); return m; }; put(wear.face, this.head); this.hat = put(wear.hat, this.head); put(wear.neck, this.body, 2.08); put(wear.back, this.body);
    // Руки с локтями, ноги с коленями
    this.arms = [-1, 1].map(s => { const a = new T.Group(), f = new T.Group(); a.position.set(s * sw, 2.0, 0); const u = B(), l = B(); u.cap(cloth, F ? .07 : .088, .32, 0, -.2, 0, { c2: dark(cloth, .7) }); l.cap(cloth, F ? .055 : .066, .22, 0, -.14, 0).cyl(leather, F ? .062 : .076, F ? .05 : .06, .2, 0, -.33, 0).tor(ac, F ? .06 : .073, .01, 0, -.14, 0, { r: [R9, 0, 0] }).ball(k.sk, .06, 0, -.4, .01, { s: [.72, 1.25, 1] }).cap(k.sk, .018, .05, -s * .04, -.38, .04, { r: [-.5, 0, 0] }); f.position.y = -.42; a.add(mesh(u, dye(wear.body)), f); f.add(mesh(l)); a.low = f; this.body.add(a); return a; });
    this.ly = 1.2; this.legs = [-1, 1].map(s => { const a = new T.Group(), f = new T.Group(); a.position.set(s * .125, this.ly, 0); const pants = dark(ac, .42), u = B(), l = B(); u.cap(pants, F ? .095 : .108, .4, 0, -.28, 0); const bt = BOOT[wear.feet] || { c: '#3c281b', t: '#8a6a3c' }; l.ball('#3c281b', .086, 0, -.05, 0); boot(l, bt); f.position.y = -.58; a.add(mesh(u), f); f.add(mesh(l, dye(wear.feet))); a.low = f; R.add(a); return a; });
    if (WORN[wear.hand]) { this.hand = new T.Group(); this.hand.position.set(0, -.84, .04); put(wear.hand, this.hand); this.arms[0].add(this.hand); }
    this.tail = new T.Group(); this.body.add(this.tail); this.sp = .13; this.t = Math.random() * 9; this.bl = 2; this.yaw = 0; this.pit = 0; this.sq = 0; this.w = 0; this.si = 0; this.fl = null;
  }
  pose(dt, s = {}) {
    this.t += dt; const t = this.t, k = Math.min(1, dt * 11), m = this.w += ((s.move || 0) - this.w) * k, c = t * (s.pace || 11) * .82, br = Math.sin(t * 1.7), happy = s.mood === 'happy', sleep = s.mood === 'sleep', si = this.si += ((s.sit ? 1 : 0) - this.si) * k; this.sq *= Math.exp(-dt * 7); const q = Math.min(.5, this.sq), down = -q * .32 - si * 1.06;
    this.hip.position.y = down - Math.abs(Math.cos(c)) * .05 * m + (s.dance ? Math.abs(Math.sin(t * 5)) * .05 : 0); this.hip.position.x = Math.sin(c) * .018 * m; this.body.rotation.set(m * .1 + (s.air ? .08 : 0) + (s.bow || 0) * .5 + q * .3, Math.sin(c) * .07 * m + (s.dance ? Math.sin(t * 2.5) * .25 : 0), (s.dance ? Math.sin(t * 5) * .06 : 0));
    const [ly, lp] = s.look || [Math.sin(t * .37) * .22, 0]; this.yaw += ((sleep ? 0 : ly) - this.yaw) * k * .5; this.pit += ((sleep ? .4 : s.mood === 'sad' ? .3 : lp) - this.pit) * k * .5; this.head.rotation.set(this.pit - m * .07, this.yaw - Math.sin(c) * .06 * m, 0); this.head.position.y = this.hy + br * .006;
    this.arms.forEach((a, i) => { const d = i ? 1 : -1, sw = Math.sin(c + (i ? 0 : Math.PI)); let rx = sw * .62 * m, rz = d * (this.sp + br * .012), e = -.18 - m * (.55 + sw * .25); if (happy && i) { rx = -2.5; rz = d * .25; e = -.35 + Math.sin(t * 9) * .2; } if (s.air) { rx = -.5 - i * .4; rz = d * .75; e = -.7; } if (s.dance) { rx = -.5 + Math.sin(t * 5 + i * Math.PI) * .6; rz = d * .5; e = -1.1; } if (s.wave && i) { rx = -2.3; rz = d * .35; e = -.5 + Math.sin(t * 8) * .35; } if (s.sit) { rx = -.5; e = -.7; } if (s.hold) { rx = -.95; rz = -d * .12; e = -.75; } if (s.arms) { rx = s.arms[0]; rz = d * Math.max(.08, s.arms[1]); e = -.3; } a.rotation.x += (rx - a.rotation.x) * k; a.rotation.z += (rz - a.rotation.z) * k; a.low.rotation.x += (e - a.low.rotation.x) * k; }); if (this.hand) { const a = this.arms[0].rotation; this.hand.visible = !s.hold; this.hand.rotation.set(-a.x * .9 - this.arms[0].low.rotation.x * .2, 0, -a.z * .92, 'ZYX'); }
    this.legs.forEach((l, i) => { const p = c + (i ? Math.PI : 0), sn = Math.sin(p); let rx = -sn * (this.k.skirt ? .24 : .62) * m, e = Math.max(0, Math.cos(p)) * (this.k.skirt ? .45 : 1.05) * m + .1 * m; if (s.air) { rx = i ? -.75 : .2; e = i ? 1.05 : .7; } rx -= q * 1.1; e += q * 2.1; rx = rx * (1 - si) - 1.5 * si; e = e * (1 - si) + 1.35 * si; l.position.y = this.ly + this.hip.position.y; l.rotation.x += (rx - l.rotation.x) * Math.min(1, dt * 20); l.low.rotation.x += (e - l.low.rotation.x) * Math.min(1, dt * 20); });
    if (this.cape) { const z = s.air ? .5 : m * .34 + si * .15; this.capeX = (this.capeX || 0) + (z - (this.capeX || 0)) * k * .4; this.cape.rotation.x = this.capeX + br * .012 + Math.sin(c * 2) * .035 * m; this.cape.rotation.z = Math.sin(c) * .035 * m; this.cape.scale.y = 1 - si * .35; }
    this.bl -= dt; if (this.bl < -.12) this.bl = 2 + Math.random() * 4; const shut = this.bl < 0 || sleep ? .1 : 1; this.eyes.forEach(e => e.scale.y = shut); if (this.fl) for (const f of this.fl) f(dt, s);
  }
  squash(k = 1) { this.sq = .45 * k; }
  free() { this.fl?.forEach(f => f.end?.()); free(this.g); }
}
