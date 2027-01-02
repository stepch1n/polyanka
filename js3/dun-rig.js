// Подземелье: движения. Чудовище это одна модель, но её части висят на косточках: лапы шагают, руки замахиваются, пасть открывается. Здесь же удары героев
import { T, CLAY, Build } from './engine.js';
import { M } from './models.js';
const sin = Math.sin, cos = Math.cos, abs = Math.abs, cl = (v, a, b) => Math.max(a, Math.min(b, v)), H2 = Math.PI / 2, out = k => 1 - (1 - k) ** 3;
// Кость: имя, точка вращения, какие детали модели на ней (по середине детали), к какой кости она прикреплена. Что не подошло никуда, остаётся на теле b
const LEG = (x0, y0) => [['la', [0, y0, 0], (x, y, z) => y < y0 && abs(x) > x0 && x * (z + .1) > 0], ['lb', [0, y0, 0], (x, y) => y < y0 && abs(x) > x0]];
const R = {
  sprout: [['aL', [-.15, .2, 0], (x, y) => x < -.1 && y < .15], ['aR', [.15, .2, 0], (x, y) => x > .1 && y < .15], ['head', [0, .75, 0], (x, y) => y > .8]],
  fox: [...LEG(.12, .45), ['head', [0, .85, .25], (x, y, z) => z > .25 && y > .8], ['tail', [0, .68, -.5], (x, y, z) => z < -.5]],
  guard: [['aL', [-.9, 1.6, 0], x => x < -.85], ['aR', [.9, 1.6, 0], x => x > .85], ['lL', [-.4, .4, 0], (x, y) => x < -.25 && y < .35], ['lR', [.4, .4, 0], (x, y) => x > .25 && y < .35], ['head', [0, 1.75, .05], (x, y) => y > 1.85]],
  deer: [...LEG(.2, 1.2), ['head', [0, 2, .6], (x, y, z) => z > .68 && y > 2.05]],
  bug: [['la', [0, .2, 0], (x, y, z) => y < .22 && abs(x) > .25 && x * z > 0], ['lb', [0, .2, 0], (x, y, z) => y < .22 && abs(x) > .25], ['jaw', [0, .42, .4], (x, y, z) => z > .55 && y < .42]],
  spore: [['cap', [0, .8, 0], (x, y) => y > .85]],
  horn: [['la', [0, .5, 0], (x, y, z) => y < .4 && abs(x) > .4 && x * z > 0], ['lb', [0, .5, 0], (x, y, z) => y < .4 && abs(x) > .4], ['head', [0, .9, .5], (x, y, z) => z > .7]],
  ivy: [['stem', [0, .25, 0], (x, y) => y > .4 && abs(x) < .45 && y < 1.85], ['head', [0, 1.9, .2], (x, y) => y >= 1.85, 'stem'], ['aL', [-.3, .4, .1], x => x < -.45], ['aR', [.3, .4, .1], x => x > .45]],
  moth: [['aL', [-.12, 1.45, -.1], (x, y) => x < -.33 && y < 1.95], ['aR', [.12, 1.45, -.1], (x, y) => x > .33 && y < 1.95]],
  hop: [['aL', [-.45, .3, -.1], (x, y) => x < -.45 && y < .4], ['aR', [.45, .3, -.1], (x, y) => x > .45 && y < .4]],
  wisp: [['tail', [0, 1.35, 0], (x, y) => y < 1.06], ['cap', [0, 1.5, 0], (x, y) => y > 1.5]],
  shell: [['sh', [0, .72, .8], (x, y, z) => z > .9 && y < 1.2], ['la', [0, .2, 0], (x, y, z) => y < .22 && abs(x) > .6 && x * (z - .1) > -.01], ['lb', [0, .2, 0], (x, y) => y < .22 && abs(x) > .6]],
  hush: [['aL', [-.38, 1.5, 0], (x, y) => x < -.3 && y > .8], ['aR', [.38, 1.5, 0], (x, y) => x > .3 && y > .8], ['head', [0, 1.55, 0], (x, y) => y > 1.7]],
  coal: [['aL', [-.18, .2, .05], (x, y) => x < -.12 && y < .2], ['aR', [.18, .2, .05], (x, y) => x > .12 && y < .2], ['fl', [0, .74, 0], (x, y) => y > .8]],
  mace: [['aR', [.74, 1.35, 0], x => x > .7], ['aL', [-.74, 1.35, 0], x => x < -.7], ['lL', [-.36, .3, .1], (x, y) => x < -.2 && y < .25], ['lR', [.36, .3, .1], (x, y) => x > .2 && y < .25], ['head', [0, 1.62, .1], (x, y) => y > 1.7]],
  bite: [['lid', [0, .78, -.48], (x, y) => y > .96], ['la', [0, .2, 0], (x, y, z) => y < .14 && x * z > 0], ['lb', [0, .2, 0], (x, y) => y < .14]],
  mush: [['cap', [0, .9, 0], (x, y) => y > .96]],
  shade: [['head', [0, 2.5, 0], (x, y) => y > 2.5]],
  stump: [['aL', [-1.2, 1.7, 0], (x, y) => x < -1.35 && y > .7], ['aR', [1.2, 1.7, 0], (x, y) => x > 1.35 && y > .7]],
  crab: [['aL', [-1.2, 1.3, .8], (x, y, z) => x < -1.4 && z > .95], ['aR', [1.2, 1.3, .8], (x, y, z) => x > 1.4 && z > .95], ['la', [0, .9, -.3], (x, y, z) => abs(x) > 1.6 && x * (abs(z + .35) - .35) > 0], ['lb', [0, .9, -.3], x => abs(x) > 1.6], ['eye', [0, 2, 1.3], (x, y, z) => y > 1.8 && z > 1.2]],
  smith: [['aR', [1.45, 2.3, 0], x => x > 1.3], ['aL', [-1.45, 2.3, 0], x => x < -1.3], ['head', [0, 2.9, .2], (x, y, z) => y > 2.5 && z > -.2 && abs(x) < .6], ['lL', [-.65, .5, .1], (x, y) => x < -.3 && y < .45], ['lR', [.65, .5, .1], (x, y) => x > .3 && y < .45]],
  king: [['aL', [-1.15, 2.55, 0], (x, y) => x < -1.38 && y < 2.9], ['aR', [1.15, 2.55, 0], (x, y) => x > 1.38 && y < 2.9], ['head', [0, 2.95, .1], (x, y) => y > 2.98]]
};
const GEO = {}, c0 = new T.Vector3();
const geo = k => GEO[k] ||= (() => { const b = new Build({ n: 0 }), D = R[k] || [], N = ['b', ...D.map(d => d[0])]; M['d_' + k](b); for (const g of b.g) { g.computeBoundingBox(); g.boundingBox.getCenter(c0); const i = 1 + D.findIndex(d => d[2](c0.x, c0.y, c0.z)), n = g.attributes.position.count, s = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let j = 0; j < n; j++) { s[j * 4] = i; w[j * 4] = 1; } g.setAttribute('skinIndex', new T.BufferAttribute(s, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); } return { g: b.geo(), D, N }; })();
export const rigged = k => !!R[k];
// Новое тело на косточках
export function rig(k) {
  const { g: q, D } = geo(k), B = { b: new T.Bone() }, L = [B.b]; for (const [n, p, , up] of D) { const o = B[n] = new T.Bone(), a = up && D.find(d => d[0] === up)[1] || [0, 0, 0]; o.p0 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]; o.position.set(...o.p0); (up ? B[up] : B.b).add(o); L.push(o); } B.b.p0 = [0, 0, 0];
  const g = new T.Group(), m = new T.SkinnedMesh(q, CLAY); m.add(B.b); g.add(m); g.updateMatrixWorld(true); m.bind(new T.Skeleton(L)); m.castShadow = m.receiveShadow = true; const s = q.boundingSphere; m.boundingSphere = new T.Sphere(s.center.clone(), s.radius * 1.5); g.B = B; return g;
}
// Поза кости: углы, сдвиг, размер. Переход плавный, удар резкий
let K = .2; const P = (o, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, s = 1) => { if (!o) return; const r = o.rotation, p = o.position, q = o.p0; r.x += (x - r.x) * K; r.y += (y - r.y) * K; r.z += (z - r.z) * K; p.x += (q[0] + dx - p.x) * K; p.y += (q[1] + dy - p.y) * K; p.z += (q[2] + dz - p.z) * K; const k = o.scale.x + (s - o.scale.x) * K; o.scale.setScalar(k); };
// w замах 0..1, s удар 1..0, c шаг, v идёт ли, t время, k какой удар
const A = {
  sprout(B, { s, c, v, t }) { P(B.aL, sin(c) * 1.1 * v, 0, 0, 0, Math.max(0, sin(c)) * .1 * v); P(B.aR, -sin(c) * 1.1 * v, 0, 0, 0, Math.max(0, -sin(c)) * .1 * v); P(B.b, v * .2 + s * .7, 0, sin(c) * .14 * v, 0, abs(sin(c)) * .14 * v, s * .4); P(B.head, v * -.5 + s * .4, 0, sin(t * 3) * .12, 0, 0, 0, 1 + sin(t * 4) * .05); },
  fox(B, { s, c, v, t }) { P(B.la, sin(c) * 1 * v - s * .9); P(B.lb, -sin(c) * 1 * v + s * .7); P(B.b, s * -.3 + sin(c * 2) * .07 * v, 0, 0, 0, abs(sin(c)) * .16 * v + s * .45, s * .7); P(B.head, sin(t * 2) * .05 + s * .6, sin(t * .9) * .25 * (1 - v), 0); P(B.tail, v * -.5 + sin(t * 3) * .1, sin(t * 4) * .35, 0); },
  guard(B, { s, c, v, t }) { P(B.lL, sin(c) * .6 * v, 0, 0, 0, Math.max(0, sin(c)) * .16 * v); P(B.lR, -sin(c) * .6 * v, 0, 0, 0, Math.max(0, -sin(c)) * .16 * v); P(B.b, s * .35, s * -.3, sin(c) * .07 * v, 0, abs(sin(c)) * .06 * v + sin(t * 1.7) * .02); P(B.aL, -sin(c) * .5 * v - s * .5, 0, -.12); P(B.aR, sin(c) * .5 * v - s * 2.2, 0, .12); P(B.head, sin(t) * .05 + s * .2, sin(t * .7) * .25, 0); },
  deer(B, { s, c, v, t }) { P(B.la, sin(c) * .75 * v - s * .5); P(B.lb, -sin(c) * .75 * v + s * .3); P(B.b, sin(c * 2) * .05 * v + s * .18, 0, 0, 0, abs(sin(c)) * .2 * v + sin(t * 1.8) * .03, s * .5); P(B.head, s * .95 + sin(c * 2 + 1) * .08 * v + sin(t * 1.4) * .06, sin(t * .6) * .2 * (1 - v) * (1 - s), 0); },
  bug(B, { w, s, c, v, t }) { P(B.la, sin(c) * .8 * v); P(B.lb, -sin(c) * .8 * v); P(B.b, w * -.45 + s * .5, 0, sin(c) * .09 * v, 0, abs(sin(c)) * .08 * v + w * .12, w * -.25 + s * .6); P(B.jaw, w * .9 - s * .5, 0, 0, 0, w * -.12 + sin(t * 3) * .01, s * .12); },
  spore(B, { w, s, c, v, t }) { P(B.b, w * .1, 0, sin(c) * .16 * v, 0, abs(sin(c)) * .1 * v, 0, 1 - w * .12 + s * .1); P(B.cap, sin(t * 1.7) * .05 - w * .25 + s * .5, 0, sin(c + .6) * .14 * v + sin(t * 1.3) * .04, 0, w * -.12 + s * .3, 0, 1 + w * .1 + s * .25); },
  horn(B, { w, s, c, v, t, rush }) { P(B.la, sin(c) * .6 * v); P(B.lb, -sin(c) * .6 * v); P(B.b, w * -.12 + s * .16 + (rush ? .12 : 0), 0, sin(c) * .06 * v, 0, abs(sin(c)) * .07 * v, w * -.3 + s * .4); P(B.head, w * .55 - s * .75 + (rush ? .45 : 0) + sin(t * 1.5) * .05 + sin(c * 2) * .06 * v, sin(t * .8) * .16 * (1 - v) * (1 - w), 0, 0, w * -.16 + s * .25, s * .2); },
  ivy(B, { w, s, t }) { P(B.stem, w * -.75 + s * 1.15 + sin(t * 1.5) * .09, 0, sin(t * 1.1) * .12); P(B.head, w * .7 - s * .35 + sin(t * 1.5 + .7) * .12, 0, sin(t * 1.1 + .7) * .14, 0, 0, 0, 1 + w * .18); P(B.aL, 0, 0, -.25 * sin(t * 2) - w * .7 + s * .4); P(B.aR, 0, 0, .25 * sin(t * 2) + w * .7 - s * .4); },
  moth(B, { w, s, t }) { const f = sin(t * (w > 0 ? 22 : 13)) * (w > 0 ? .25 : .65) + w * .6 - s * .9; P(B.aL, 0, f * .5, -f); P(B.aR, 0, -f * .5, f); P(B.b, w * -.3 + s * .5 + sin(t * 2) * .05, 0, 0, 0, sin(t * 13 + 1.6) * .05 + w * .25, s * .4); },
  hop(B, { w, s, air, t }) { const e = air || s; P(B.b, w * -.1 + (air ? -.35 : 0) + s * .3, 0, 0, 0, w * -.14 + sin(t * 3) * .015, 0, 1 - w * .1 + e * .08); P(B.aL, w * -.3 + e * 1.1, 0, e * .3, 0, 0, e * -.25); P(B.aR, w * -.3 + e * 1.1, 0, e * -.3, 0, 0, e * -.25); },
  wisp(B, { w, s, t, v }) { P(B.tail, .35 * v + sin(t * 2.6) * .16 - s * .5, sin(t * 1.3) * .4 + w * 2, sin(t * 2) * .14, 0, 0, 0, 1 + w * .22); P(B.cap, sin(t * 2.6) * .05, 0, 0, 0, abs(sin(t * 2.6)) * .08 + w * .2 - s * .2, 0, 1 + w * .2); P(B.b, v * .16 - w * .2 + s * .3); },
  shell(B, { w, s, c, v, t, open }) { P(B.la, sin(c) * .5 * v); P(B.lb, -sin(c) * .5 * v); P(B.b, w * -.12 + s * .18, 0, sin(c) * .07 * v, 0, abs(sin(c)) * .05 * v); P(B.sh, open ? .9 : w * .15, 0, open ? .3 : 0, open ? .5 : 0, open ? -.35 : sin(t * 2) * .02 + w * .15, w * -.3 + s * 1.05); },
  hush(B, { w, s, t, v, cast }) { const u = cast ? 1 : w; P(B.b, v * .12 - u * .1 + s * .25, 0, sin(t * 2) * .03, 0, sin(t * 2.2) * .05 + u * .18); P(B.aL, -.5 * v - u * 2.1 + s * 1.2 + (cast ? sin(t * 9) * .15 : 0), 0, sin(t * 2) * .1 - u * .5); P(B.aR, -.5 * v - u * 2.1 + s * 1.2 - (cast ? sin(t * 9) * .15 : 0), 0, -sin(t * 2) * .1 + u * .5); P(B.head, sin(t * 1.4) * .06 - u * .35 + s * .4, sin(t * .7) * .25 * (1 - u), 0); },
  coal(B, { w, s, c, v, t }) { P(B.aL, sin(c) * .9 * v, 0, 0, 0, Math.max(0, sin(c)) * .1 * v); P(B.aR, -sin(c) * .9 * v, 0, 0, 0, Math.max(0, -sin(c)) * .1 * v); P(B.b, v * .16 - w * .35 + s * .45, 0, sin(c) * .12 * v, 0, abs(sin(c)) * .09 * v + w * .1, s * .35); P(B.fl, -.35 * v, 0, sin(t * 9) * .12, 0, 0, 0, 1 + sin(t * 13) * .1 + w * .7 - s * .3); },
  mace(B, { w, s, c, v, t, slow }) { P(B.lL, sin(c) * .5 * v, 0, 0, 0, Math.max(0, sin(c)) * .2 * v, cos(c) * .15 * v); P(B.lR, -sin(c) * .5 * v, 0, 0, 0, Math.max(0, -sin(c)) * .2 * v, -cos(c) * .15 * v); P(B.b, w * -.22 + s * .4, w * .35 - s * .3, sin(c) * .05 * v, 0, abs(sin(c)) * .05 * v + sin(t * 1.7) * .015); P(B.aR, w * -2.5 + s * .55 + sin(c) * .18 * v, 0, w * -.25); P(B.aL, w * -.6 + s * .7 - sin(c) * .4 * v, 0, w * -.3); P(B.head, w * -.2 + s * .3 + sin(t * 1.3) * .04, w * -.3 + sin(t * .9) * .12 * (1 - w), 0); void slow; },
  bite(B, { w, s, c, v, t }) { P(B.la, sin(c) * .7 * v); P(B.lb, -sin(c) * .7 * v); P(B.lid, w * -.55 + s * 1.25 + sin(t * 2.2) * .07 + abs(sin(c)) * .22 * v); P(B.b, w * -.25 + s * .4, 0, sin(c) * .07 * v, 0, abs(sin(c)) * .12 * v, w * -.25 + s * .6); },
  mush(B, { t, w }) { P(B.cap, sin(t * 3) * .05, 0, sin(t * 2.3) * .06, 0, abs(sin(t * 3)) * .05, 0, 1 + sin(t * 6) * .03 + w * .2); },
  shade(B, { w, s, t, v }) { P(B.b, v * .12 - w * .15 + s * .4, 0, sin(t * 1.6) * .05, 0, sin(t * 2) * .1); P(B.head, sin(t * 1.3) * .07 - w * .3 + s * .3, sin(t * .8) * .2, 0); },
  stump(B, { w, s, c, v, t, k, rush, stun }) { const one = k === 'root' || k === 'lob', both = w && !one; if (rush) { P(B.aL, -.6, 0, .9); P(B.aR, -.6, 0, -.9); return P(B.b); } P(B.b, w * -.16 + s * .3, one ? w * -.5 + s * .5 : 0, sin(c) * .07 * v, 0, abs(sin(c)) * .1 * v + sin(t * 1.5) * .03); const d = stun ? .5 : 0; P(B.aL, both ? -2.7 * w : one ? w * .4 : sin(c) * .4 * v + sin(t * 1.5) * .08 + s * .5 + d, 0, both ? -.35 * w : sin(t * 1.2) * .06); P(B.aR, w * -2.6 + s * .7 + d - sin(c) * .4 * v + sin(t * 1.5 + 1) * .08, 0, both ? .35 * w : 0); },
  crab(B, { w, s, c, v, t, k, open }) { const q = c * 1.2, cl2 = k === 'claw' || k === 'slam' ? 1 : .6; P(B.la, sin(q) * .12 * v, sin(q) * .16 * v, sin(q) * .08 * v); P(B.lb, -sin(q) * .12 * v, -sin(q) * .16 * v, -sin(q) * .08 * v); P(B.b, w * -.14 + s * .2, 0, sin(q) * .04 * v, 0, sin(t * 1.9) * .05 + w * .2 - s * .15 - (open ? .25 : 0)); const i = sin(t * 2.3) * .1; P(B.aL, i - w * .8 * cl2 + s * .35 + (open ? .5 : 0), w * -.85 * cl2 + s * .8, 0, 0, w * .3, s * .5); P(B.aR, -i - w * .8 * cl2 + s * .35 + (open ? .5 : 0), w * .85 * cl2 - s * .8, 0, 0, w * .3, s * .5); P(B.eye, open ? .7 : sin(t * 2.7) * .07 - w * .3, 0, sin(t * 1.9) * .1); },
  smith(B, { w, s, c, v, t, k, hot }) { const bl = k === 'spit' || k === 'spray' || k === 'orbs'; P(B.lL, sin(c) * .4 * v, 0, 0, 0, Math.max(0, sin(c)) * .3 * v, cos(c) * .25 * v); P(B.lR, -sin(c) * .4 * v, 0, 0, 0, Math.max(0, -sin(c)) * .3 * v, -cos(c) * .25 * v); P(B.b, w * -.18 + s * .34, bl ? 0 : w * .4 - s * .3, sin(c) * .05 * v, 0, abs(sin(c)) * .07 * v + sin(t * (hot ? 9 : 1.6)) * .03); P(B.aR, bl ? w * .5 : w * -2.5 + s * .75 + sin(c) * .2 * v + sin(t * 1.6) * .05, 0, w * -.2); P(B.aL, w * (bl ? .5 : -.9) + s * .6 - sin(c) * .35 * v + (hot ? -.7 + sin(t * 9) * .1 : 0), 0, hot ? -.5 : 0); P(B.head, w * -.3 + s * .4 + sin(t * 1.3) * .05, sin(t * .7) * .15 * (1 - w), 0); },
  king(B, { w, s, t, v, k, inv }) { const line = k === 'lash' || k === 'root' || k === 'sweep' || k === 'spray', hi = k === 'storm' ? 1.15 : 1; P(B.b, w * -.13 + s * .28 + v * .05, line ? w * -.35 + s * .35 : 0, sin(t * 1.2) * .025, 0, sin(t * 1.7) * .07 + w * .2 - s * .12); P(B.aL, line ? w * .35 : -2.5 * w * hi + s * .75 - .1 + sin(t * 1.5) * .09 - (inv ? 1.1 : 0), 0, line ? 0 : w * -.5 - (inv ? -.35 : 0) + sin(t * 1.2) * .06); P(B.aR, w * -2.45 * hi + s * .85 - .1 + sin(t * 1.5 + 1.4) * .09 - (inv ? 1.1 : 0), 0, line ? 0 : w * .5 - (inv ? .35 : 0) - sin(t * 1.2) * .06); P(B.head, w * -.28 + s * .35 + sin(t * 1.1) * .05 + (inv ? .25 : 0), sin(t * .6) * .18 * (1 - w), sin(t * .9) * .05); }
};
export const animate = (k, B, dt, o) => { if (!A[k]) return; K = 1 - Math.exp(-dt * (o.s > 0 ? 34 : 13)); if (o.freeze) return; A[k](B, o); };
// ---------- Герои: у каждого класса свой удар, у умений своя поза ----------
// at: секунды после удара, i: 9 обычный, иначе номер умения, f: первое действие умения
const mix = (a, b, k) => a + (b - a) * k, E = k => out(cl(k, 0, 1));
export function heroAct(h, p, at, i, f, t) {
  const L = h.arms[0], A = h.arms[1], b = h.body, sk = i < 9, T = sk ? i > 5 ? .62 : .46 : .34, k = at / T; h.up = 0; if (p.spin > 0) { A.rotation.set(-H2, 0, .9); L.rotation.set(-H2, 0, -.9); return; } if (k >= 1) { b.rotation.y *= .82; return; }
  const c = p.c, q = E(k * 1.6), back = E((k - .55) / .45), S = (r, x, y, z) => r.rotation.set(x, y, z), tw = v => { b.rotation.y = v * (1 - back); }, lean = v => { b.rotation.x += v * (1 - back); }, n = p.cmb % 3, hop = v => { h.up = sin(cl(k, 0, 1) * Math.PI) * v; };
  if (sk) {
    const g = f?.k, self = g === 'nova' || g === 'zone' && f.at !== 'aim' || g === 'give' || g === 'buff' || g === 'share';
    if (g === 'dash') { S(A, .9, 0, .5); S(L, .9, 0, -.5); lean(f.dir === 'back' ? -.35 : .5); return; }
    if (g === 'call' || g === 'pet' || g === 'mine') { lean(.55 * sin(Math.min(1, k * 1.3) * Math.PI)); S(A, mix(-2.6, -.7, q), 0, .1); S(L, mix(-2.2, -.6, q), 0, -.1); return; }
    if (self) { hop(i > 5 ? .75 : .35); if (k < .45) { S(A, -2.9, 0, .45); S(L, -2.9, 0, -.45); lean(-.2); } else { const u = E((k - .45) / .25); S(A, mix(-2.9, -.5, u), 0, mix(.45, 1, u)); S(L, mix(-2.9, -.5, u), 0, mix(-.45, -1, u)); lean(.25); } if (i > 5) b.rotation.y = E(k * 1.2) * Math.PI * 2; return; }
    if (c === 'war' || c === 'tank') { hop(i > 5 ? .6 : .1); S(A, mix(-2.9, -.15, E(k * 2.2)), 0, mix(.3, -.2, q)); S(L, mix(-2.4, -.2, E(k * 2.2)), 0, .1); tw(mix(.8, -.6, q)); lean(.4); return; }
    hop(i > 5 ? .5 : .12); const u = E(k * 3); S(A, mix(-2.8, -1.45, u), 0, .1); S(L, mix(-2.2, -1.4, u), 0, -.1); tw(mix(.5, -.2, u)); lean(mix(-.15, .2, u)); return;
  }
  if (c === 'war') { if (n === 0) { S(A, mix(-3, .1, E(k * 2.4)), 0, -.15); lean(.38); hop(.16); S(L, .5, 0, -.5); } else { const d = n === 1 ? 1 : -1; tw(mix(.95 * d, -.95 * d, E(k * 2.2))); S(A, -1.45, 0, mix(.85 * d, -.75 * d, E(k * 2.2))); S(L, .4, 0, -.6); lean(.16); } }
  else if (c === 'tank') { if (n === 0) { S(A, mix(-3.1, -.05, E(k * 2)), 0, 0); lean(.5); hop(.2); } else { const d = n === 1 ? 1 : -1; tw(mix(1.1 * d, -.9 * d, E(k * 1.8))); S(A, -1.25, 0, mix(.7 * d, -.6 * d, E(k * 1.8))); lean(.2); } S(L, -.9, 0, .2); }
  else if (c === 'bow') { tw(mix(-.85, -.6, k)); S(L, -1.55 - sin(k * Math.PI) * .12, 0, .55 * (1 - back)); S(A, mix(-1.5, -1.25, q), 0, mix(.1, -.9, 1 - q)); lean(-.08); }
  else if (c === 'mage') { tw(mix(.55, -.3, E(k * 2.5))); S(A, mix(-2.3, -1.35, E(k * 2.5)), 0, mix(.5, -.1, q)); S(L, .35, 0, -.55); lean(mix(-.1, .2, q)); }
  else if (c === 'call') { const d = p.cmb % 2 ? 1 : -1; tw(-.45 * d * (1 - k)); S(d > 0 ? A : L, mix(-2.2, -1.5, E(k * 3)), 0, 0); S(d > 0 ? L : A, -.7, 0, d * -.35); lean(.12); }
  else if (c === 'heal') { const d = p.cmb % 2 ? 1 : -1; S(A, mix(-2.6, -1.3, E(k * 2)), 0, mix(.6, -.3, q) * d); S(L, -.9, 0, -.5); tw(mix(.35 * d, -.25 * d, q)); hop(.08); }
  void t;
}
