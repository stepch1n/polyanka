// Полянка в лесу: рельеф, берега, гора с уступами, тропинки, земля, трава. За краем полянки начинаются лес, холмы и лесное озеро
import { T, U, NOISE, NOISE2, noiseTex, CLAY, Build, EZ as SIMPLE } from './engine.js';
import { N, horizon } from './fx.js';
export const sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const AX = 31, AZ = 22.5; export const lv = (x, z) => (Math.abs(x / AX) ** 4 + Math.abs(z / AZ) ** 4) ** .25;
const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g; };
// ---------- Очертания ----------
const EX = 88, EZ = 72, CZ = -10, P = 2.6;
const wob = t => 1 + .05 * Math.sin(t * 3 + 1) + .035 * Math.sin(t * 5 + 2.3) + .018 * Math.sin(t * 9);
export const edge0 = (x, z) => { const a = x / EX, b = (z - CZ) / EZ; return (Math.abs(a) ** P + Math.abs(b) ** P) ** (1 / P) / wob(Math.atan2(b, a)); };
// Бобровая долина: новая земля с запада, соединённая с островом широким перешейком. Старый остров при этом не сдвинут
export const VAL = { x: -120, z: 8, a: 48, b: 40, r: 25, y: .6 };
const wobV = t => 1 + .045 * Math.sin(t * 3 + 2.2) + .03 * Math.sin(t * 5 + .4) + .016 * Math.sin(t * 9 + 1);
const edgeV = (x, z) => { const a = (x - VAL.x) / VAL.a, b = (z - VAL.z) / VAL.b; return (Math.abs(a) ** P + Math.abs(b) ** P) ** (1 / P) / wobV(Math.atan2(b, a)); };
// Домашний мыс: новая земля с юга, на ней с самого начала стоит свой дом. Ничьих построек там быть не могло
export const CAPE = { x: -44, z: 73, a: 24, b: 21, r: 15, y: .6, hx: -44, hz: 69 };
const wobH = t => 1 + .04 * Math.sin(t * 3 + .6) + .03 * Math.sin(t * 5 + 1.9) + .015 * Math.sin(t * 8);
const edgeH = (x, z) => { const a = (x - CAPE.x) / CAPE.a, b = (z - CAPE.z) / CAPE.b; return (Math.abs(a) ** P + Math.abs(b) ** P) ** (1 / P) / wobH(Math.atan2(b, a)); };
export const edge = (x, z) => { let e = edge0(x, z); if (x <= -66) e = Math.min(e, edgeV(x, z)); if (z > 46 && x < -12 && x > -76) e = Math.min(e, edgeH(x, z)); return e; };
// Вернуть точку на остров, если камера ушла за край
export const inland = p => { const e = edge(p.x, p.z); if (e <= .97) return; const a = edgeV(p.x, p.z), b = edge0(p.x, p.z), c = edgeH(p.x, p.z), m = Math.min(a, b, c), cx = m === c ? CAPE.x : m === a ? VAL.x : 0, cz = m === c ? CAPE.z : m === a ? VAL.z : CZ; p.x = cx + (p.x - cx) * .97 / e; p.z = cz + (p.z - cz) * .97 / e; };
const rimV = a => { const c = Math.cos(a), s = Math.sin(a), t = Math.atan2(s / VAL.b, c / VAL.a); return wobV(t) / ((Math.abs(c / VAL.a) ** P + Math.abs(s / VAL.b) ** P) ** (1 / P)); };
const rimH = a => { const c = Math.cos(a), s = Math.sin(a), t = Math.atan2(s / CAPE.b, c / CAPE.a); return wobH(t) / ((Math.abs(c / CAPE.a) ** P + Math.abs(s / CAPE.b) ** P) ** (1 / P)); };
const rim = a => { const c = Math.cos(a), s = Math.sin(a), t = Math.atan2(s / EZ, c / EX); return wob(t) / ((Math.abs(c / EX) ** P + Math.abs(s / EZ) ** P) ** (1 / P)); };
export const shoreZ = x => { let z = 30; while (edge(x, z) < .985) z += .25; return z; };
// ---------- Места ----------
export const MT = { x: 4, z: -56, r: 32, h: 20 }, LAKE = { x: 57, z: -12, rx: 15.2, rz: 8.7, y: -.35 }, RUIN = { x: 61, z: -47, r: 13, h: 5 };
export const FLAT = [[-58, -14, 11, .6], [-44, -45, 7, 1], [-55, 33, 11, .7], [33, 36, 6, .5], [-28, 30, 5, .5], [36, -26, 4, .7]];
export const PATHS = [[[0, 17], [1, 26], [6, 36], [14, 46], [14, 60]], [[-26, 2], [-36, -2], [-47, -8], [-58, -14]], [[-58, -14], [-56, -28], [-44, -45]], [[24, -2], [34, -6], [41, -10]], [[34, -6], [36, -20], [42, -34], [50, -40], [61, -47]], [[2, -16], [3, -22], [4, -26]], [[-20, 12], [-30, 18], [-42, 26], [-55, 33]], [[1, 26], [18, 32], [33, 36], [44, 43], [47, 50]], [[-6, 26], [-28, 30]]];
// Дорожка к дому. Она не входит в общий список, чтобы деревья острова остались на своих местах
export const HPATH = [[-28, 30], [-32.5, 40], [-32.5, 50], [-31.5, 60], [-32, 69], [-36, 77], [-44, 80.5], [-44, 71]];
const pdOf = (L, x, z) => { let m = 99; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], ux = c - a, uz = d - b, t = Math.max(0, Math.min(1, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz))), q = Math.hypot(x - a - ux * t, z - b - uz * t); if (q < m) m = q; } return m; };
export const onHome = (x, z) => x > -70 && x < -20 && z > 28 ? pdOf(HPATH, x, z) : 99;
const pd = (x, z) => { let m = 99; for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], ux = c - a, uz = d - b, t = Math.max(0, Math.min(1, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz))), q = Math.hypot(x - a - ux * t, z - b - uz * t); if (q < m) m = q; } return m; };
// Тайный проход в западном боку горы
export const NOOK = { ax: -30, az: -50, bx: -17, bz: -53, r: 3.1, y: 1.2 }; const nook = (x, z) => { const { ax, az, bx, bz } = NOOK, ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); return Math.hypot(x - ax - ux * t, z - az - uz * t); };
const beach = (x, z) => sm(z, 37, 47) * sm(x, -34, -22) * (1 - sm(x, 52, 64));
export const ground = (x, z) => {
  const e = edge(x, z), l = lv(x, z); let h = .2 * Math.sin(x * .21 + 1) * Math.cos(z * .26) + .1 * Math.sin(x * .4 + z * .35); if (l < 1.02) return h;
  const w = sm(l, 1.02, 1.7); h += w * ((n2(x * .055 + 3, z * .055) - .32) * 4.2 + (n2(x * .16 + 9, z * .16) - .5) * .9);
  for (const [a, b, r, y] of FLAT) { const d = Math.hypot(x - a, z - b); if (d < r + 7) h = lerp(y + (h - y) * .12, h, sm(d, r, r + 7)); }
  if (x < -80) { const d = Math.hypot(x - VAL.x, z - VAL.z); if (d < VAL.r + 9) h = lerp(VAL.y, h, sm(d, VAL.r, VAL.r + 9)); }
  if (z > 44 && x < -12 && x > -76) { const d = Math.hypot(x - CAPE.x, (z - CAPE.z) * 1.08); if (d < CAPE.r + 8) h = lerp(CAPE.y, h, sm(d, CAPE.r, CAPE.r + 8)); }
  { const b = beach(x, z); if (b > 0) h = lerp(h, .5 - sm(z, 44, 64) * .9 + Math.sin(x * .3) * .08, b); }
  { const d = Math.hypot((x - LAKE.x) / (LAKE.rx + .6), (z - LAKE.z) / (LAKE.rz + .6)); if (d < 1.7) { h = lerp(.12, h, sm(d, 1.05, 1.7)); h = lerp(-1.5, h, sm(d, .8, 1.02)); } }
  { const dx = x - RUIN.x, dz = z - RUIN.z, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), k = Math.max(0, Math.cos(a - 2.55)) ** 6; if (d < 34) h = Math.max(h, (h > 0 ? h * .15 : h) + RUIN.h * (1 - sm(d, RUIN.r, RUIN.r + 2 + k * 15))); }
  { const dx = x - MT.x, dz = z - MT.z, d = Math.hypot(dx, dz) / MT.r + ((n2(x * .09 + 5, z * .09) - .5) * .26 + (n2(x * .33, z * .33 + 7) - .5) * .09) * sm(Math.abs(dx), 9, 17); if (d < 1.05) { const q = Math.min(5, Math.max(0, 6 * (1 - d))), f = Math.floor(q), m = (f + sm(q - f, .72, .99)) * 4; if (m > 0) h = Math.max(h * (1 - sm(m, 0, 4) * .8), m + h * .1); const c = nook(x, z); if (c < NOOK.r + 1.6) h = lerp(NOOK.y, h, sm(c, NOOK.r, NOOK.r + 1.5)); } }
  const t = Math.atan2(z, x), bb = beach(x, z); h += sm(e, .93, .97) * (.35 + .3 * Math.sin(t * 13) + .2 * Math.sin(t * 31 + 2)) * (1 - bb); return h - Math.max(0, e - .972) ** 2 * 900;
};
export const slope = (x, z) => Math.hypot(ground(x + .25, z) - ground(x - .25, z), ground(x, z + .25) - ground(x, z - .25)) * 2;
// песок, камень и тропинка, лесная подстилка, густота травы
export const zone = (x, z, sl) => {
  const bb = Math.min(1, beach(x, z) * 1.3), q = pd(x, z) + (n2(x * .7, z * .7) - .5) * 1.1, path = (1 - sm(q, .7, 1.5)) * sm(lv(x, z), .8, 1.05), r = 1 - sm(Math.hypot(x - RUIN.x, z - RUIN.z), RUIN.r - 2, RUIN.r + 1), f = (1 - sm(Math.hypot((x + 58) / 30, (z + 16) / 34), .75, 1)) * sm(lv(x, z), 1.05, 1.3), m = 1 - sm(Math.hypot(x - MT.x, z - MT.z), MT.r - 2, MT.r + 2), l = Math.hypot((x - LAKE.x) / (LAKE.rx + 1.2), (z - LAKE.z) / (LAKE.rz + 1.2));
  const stone = Math.max(path * .9, r * (.55 + .45 * n2(x * .4, z * .4)), m * .35 * n2(x * .3, z * .3)); let g = (1 - bb) * (1 - Math.min(1, stone * 1.5)) * sm(l, .98, 1.08) * (1 - f * .55) * (1 - m * .5) * (1 - sm(edge(x, z), .955, .975)); if (g > .002) g *= 1 - sm(sl ?? slope(x, z), .6, 1.1); return [bb, stone, f, g];
};
// ---------- Лес вокруг ----------
// Лесное озеро с юга: там причал, плоты и маяк. Меньше единицы значит вода
export const WATER = -.72, lakeAt = (x, z) => Math.hypot((x - 34) / 80, (z - 107) / 55) / (1 + .05 * Math.sin(Math.atan2(z - 107, x - 34) * 5 + 1) + .03 * Math.sin(Math.atan2(z - 107, x - 34) * 11));
export const rim0 = (x, z) => Math.min(edge0(x, z), edgeV(x, z), edgeH(x, z));
export const wild = (x, z) => { const e = rim0(x, z), d = lakeAt(x, z), k = sm(e, 1.06, 1.75); let h = -.3 + sm(e, 1, 1.14) * 1.1 + k * (2 + n2(x * .021 + 7, z * .021) * 13) + (n2(x * .09, z * .09) - .5) * (.8 + k); h = lerp(-3.4, h, sm(d, .95, 1.05) * .62 + sm(d, 1.03, 1.5) * .38); const i = edge(x, z); return i < 1 ? lerp(Math.min(h, ground(x, z) - 1.6), h, sm(i, .985, 1)) : h; };
// Высота земли где угодно: на полянке своя, за краем лесная
export const land = (x, z) => edge(x, z) < 1 ? ground(x, z) : Math.max(WATER, wild(x, z));
const zoneH = (x, z, sl) => { const q = zone(x, z, sl), d = onHome(x, z); if (d < 3 || z > 50 && Math.hypot(x - CAPE.hx, z - CAPE.hz) < 13) { const n = (n2(x * .7, z * .7) - .5) * 1.1, k = Math.max(1 - sm(d + n, 1, 1.9), z > 50 ? 1 - sm(Math.hypot(x - CAPE.hx, z - CAPE.hz - 11) + n, 3.6, 4.8) : 0); q[1] = Math.max(q[1], k * .95); q[3] *= 1 - k; } return q; };
// ---------- Данные для шейдеров ----------
const BX = -180, BZ = -90, BW = 276, BH = 188, TW = 552, TH = 376; export const MW = BW * 8, MH = BH * 8;
export const TR = [76, 56]; // след вокруг персонажа повторяется плиткой
export const UG = { tI: { value: null }, tR: { value: null }, tH: { value: null }, tZ: { value: null }, uC: { value: new T.Vector3() } };
export const maskXY = (x, z, w, h) => [(x - BX) / BW * w, (z - BZ) / BH * h], MASKPX = 8;
function maps() {
  const h = new Uint16Array(TW * TH * 4), c = new Uint8Array(TW * TH * 4), hf = T.DataUtils.toHalfFloat, y = new Float32Array(TW * TH), X = i => BX + (i + .5) / TW * BW, Z = j => BZ + (j + .5) / TH * BH; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const e = edge(X(i), Z(j)); y[j * TW + i] = e < .992 ? ground(X(i), Z(j)) : wild(X(i), Z(j)); } for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const x = X(i), z = Z(j), n = j * TW + i, k = n * 4, e = edge(x, z), dr = Math.max(sm(y[n] + (n2(x * .2, z * .2) - .5) * .9, -.15, .35), sm(lakeAt(x, z), 1.05, 1.1)), q = e < .992 ? zoneH(x, z, Math.hypot(y[n + 1] - y[n - 1], y[n + TW] - y[n - TW])) : [1 - dr, 0, sm(e, 1, 1.1) * .7, dr * .95]; h[k] = hf(y[n]); h[k + 1] = hf(q[3]); h[k + 3] = hf(1); for (let a = 0; a < 3; a++) c[k + a] = q[a] * 255; c[k + 3] = 255; }
  const a = new T.DataTexture(h, TW, TH, T.RGBAFormat, T.HalfFloatType), b = new T.DataTexture(c, TW, TH); for (const t of [a, b]) { t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; } UG.tH.value = a; UG.tZ.value = b;
}
const F = v => v.toFixed(1), SNOWF = NOISE2 + `uniform sampler2D tI,tR,tH,tZ;uniform vec3 uC;float snowAt(vec2 p){float n=vn2(p*.16,3.)*.62+vn2(p*.45,8.)*.38;return smoothstep(.30,.40,n);}vec2 muv(vec2 p){return vec2((p.x-(${F(BX)}))/${F(BW)},(p.y-(${F(BZ)}))/${F(BH)});}float trk(vec2 p){vec2 d=abs(p-uC.xz)/vec2(${F(TR[0] / 2)},${F(TR[1] / 2)});return texture2D(tR,p/vec2(${F(TR[0])},${F(TR[1])})).r*(1.-smoothstep(.8,.96,max(d.x,d.y)));}\n`;
// Земля за краем: сетка погрубее, у полянки она заходит под неё, поэтому щели нет
function woods(scene, m, top) {
  const X0 = -300, Z0 = -270, S = 4, nx = 145, nz = 130, p = [], ix = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) p.push(X0 + i * S, wild(X0 + i * S, Z0 + j * S), Z0 + j * S);
  for (let j = 1; j <= nz; j++) for (let i = 1; i <= nx; i++) { const k = j * (nx + 1) + i, a = k - nx - 2, b = k - nx - 1, c = k - 1; if ([a, b, c, k].every(q => edge(p[q * 3], p[q * 3 + 2]) < .93)) continue; ix.push(a, c, b, b, c, k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = new T.Mesh(g, m); q.receiveShadow = true; q.renderOrder = 4; top.add(q);
}
// Вода лесного озера: полосы цвета, бегущие чёрточки бликов, дорожка от солнца и пена у берега
function lakeWater() {
  const m = new T.Mesh(new T.PlaneGeometry(230, 170).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...UG, uT: U.time, uN: N.n, uS: N.sun, uW: N.w, uF: { value: new T.Color() } }, vertexShader: 'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: `varying vec3 vP;uniform sampler2D tH;uniform float uT,uN,uW;uniform vec3 uS,uF;${NOISE}
    float hg(vec2 p){vec2 u=vec2((p.x-(${F(BX)}))/${F(BW)},(p.y-(${F(BZ)}))/${F(BH)});if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return -3.4;return texture2D(tH,u).r;}
    void main(){vec2 w=floor(vP.xz*6.)/6.;float ds=length(cameraPosition-vP),st=floor(uT*5.)/5.,dp=${F(-.72)}-hg(w);vec3 e=normalize(cameraPosition-vP);float a=vn(vec3(w.x*.35,w.y*.9,st*.35)),b=vn(vec3(w.x*1.1,w.y*3.4,st*.7+9.));
      vec3 c=mix(vec3(.05,.42,.36),vec3(.008,.13,.17),smoothstep(.1,2.4,dp+a*.7));c=mix(c,vec3(.03,.27,.28),step(.56,a)*.6);float fr=pow(1.-max(0.,e.y),4.);c=mix(c,uF,fr*.55);
      float dash=step(.74,b)*(1.-smoothstep(40.,130.,ds)*.6);c+=dash*vec3(.16,.30,.28);
      vec2 sd=normalize(uS.xz),vd=normalize(vP.xz-cameraPosition.xz);float sp=pow(max(0.,dot(sd,vd)),60.);c+=sp*step(.5,b)*vec3(1.1,.62,.25)*(1.-uN*.85);c+=step(.992,h12(floor(vP.xz*4.)+floor(uT*2.5)))*vec3(.8,.85,.8)*(1.-smoothstep(20.,60.,ds));
      float f=dp-.10-.10*sin(uT*1.3+a*9.);c=mix(c,vec3(.72,.86,.82),step(dp,.34+.1*a)*step(abs(f),.06+.05*b));c=mix(c,mix(c,vec3(.45,.62,.72),.6),uW*step(.5,a));
      c*=mix(vec3(1.),vec3(.16,.24,.42),uN);gl_FragColor=vec4(mix(c,uF,smoothstep(110.,240.,ds)*.8),1.);}` }));
  m.renderOrder = 4; m.position.set(34, WATER, 112); m.tick = () => m.material.uniforms.uF.value.copy(horizon(N.n.value)); return m;
}
export function island(scene) {
  maps(); const nA = 420, nR = 120, pos = [], idx = []; for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++) { const a = i / nA * Math.PI * 2, r = rim(a) * 1.012 * (j / nR) ** .82, x = Math.cos(a) * r, z = CZ + Math.sin(a) * r; pos.push(x, ground(x, z), z); if (j && i) { const p = j * (nA + 1) + i, q = p - nA - 1; idx.push(q - 1, q, p, q - 1, p, p - 1); } }
  for (let i = 0; i < pos.length; i += 3) { const d = Math.hypot(pos[i] - MT.x, pos[i + 2] - MT.z); pos[i + 1] -= (1 - sm(d, MT.r - 2.6, MT.r - .6)) * (edge(pos[i], pos[i + 2]) < .97 ? 1.2 : 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mg = new T.BufferGeometry(); { const p = [], ix = [], A = 320, R = 150; for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, r = MT.r * j / R, x = MT.x + Math.sin(a) * r, z = MT.z + Math.cos(a) * r; p.push(x, edge(x, z) < .97 ? ground(x, z) : ground(x, z) - 1.5, z); if (j && i) { const k = j * (A + 1) + i, q = k - A - 1; ix.push(q - 1, k, q, q - 1, k - 1, k); } } mg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); mg.setIndex(ix); mg.computeVertexNormals(); }
  const m = new T.MeshStandardMaterial({ roughness: 1 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UG, { uSnow: U.snow, uT: U.time, uN: N.n, tN: { value: noiseTex() } }); s.vertexShader = 'varying vec3 vWP;varying float vNY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vNY=normal.y;');
    s.fragmentShader = `varying vec3 vWP;varying float vNY;uniform float uSnow,uT,uN;${NOISE}${SNOWF}uniform sampler2D tN;float gSn;float vt(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tN,(i+f+.5)/256.).r;}float hg(vec2 p){return trk(p)*.5+(vt(p*1.1+31.)*.3+vt(p*3.2+97.)*.09)*.6;}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `vec2 w=floor(vWP.xz*13.)/13.;float fk=1.-smoothstep(22.,60.,vViewPosition.z);vec3 zn=texture2D(tZ,muv(w)).rgb;float it=texture2D(tI,muv(w)).r,tr=trk(w);float a0=vt(w*.3),a1=vt(w*1.4+57.),a2=mix(.5,vt(w*7.+13.)*.6+h12(floor(vWP.xz*13.))*.4,fk);float top=smoothstep(11.,15.,vWP.y+a1*2.),wall=smoothstep(.74,.52,vNY+(a1-.5)*.12);
        float us=max(uSnow,top);gSn=max(snowAt(w),top)*us*(1.-zn.r*.92)*(1.-smoothstep(.35,.8,zn.g+a1*.25)*.75)*(1.-wall*.9);
        vec3 gr=mix(vec3(.022,.085,.03),vec3(.13,.235,.035),smoothstep(.2,.8,a0*.7+a1*.3));gr=mix(gr,vec3(.22,.26,.055),smoothstep(.62,.8,a1)*.55);gr=mix(gr,mix(vec3(.05,.13,.06),vec3(.13,.20,.06),a1),zn.b*.8);gr=mix(gr,mix(vec3(.16,.34,.24),vec3(.34,.50,.36),a1),uSnow);gr*=.72+.5*a2;vec3 so=mix(vec3(.12,.07,.035),vec3(.25,.155,.075),a2);
        float kp=smoothstep(.25,.6,zn.g+(a1-.5)*.2);if(kp>0.){vec2 cw=w*1.5+vec2(a1,a0)*.5;vec2 ci=floor(cw),cf=fract(cw)-.5;float cob=smoothstep(.5,.36,max(abs(cf.x+(h12(ci)-.5)*.2),abs(cf.y+(h12(ci+7.)-.5)*.2)));vec3 st=mix(so*.95,mix(vec3(.13,.125,.12),vec3(.34,.315,.27),h12(ci+3.)),cob*.85)*(.86+.2*a2);
        gr=mix(gr,st,kp);}if(zn.r>.05){vec3 sd=mix(vec3(.50,.34,.17),vec3(.68,.49,.27),a0)*(.93+.1*a2);sd*=.97+.05*sin(w.y*5.+sin(w.x*.8)*2.+a0*6.);sd=mix(sd,vec3(.80,.66,.50),smoothstep(-.1,-.7,vWP.y)*.6);gr=mix(gr,sd,smoothstep(.3,.7,zn.r+(a1-.5)*.35));}
        gr=mix(gr,so,clamp(tr*.75*(1.-uSnow)*(1.-zn.r*.7)+it*.25,0.,.8));
        vec3 sc=mix(vec3(.72,.80,.95),vec3(.90,.915,.96),smoothstep(.2,.8,a0*.5+a1*.3+a2*.2));sc=mix(sc,vec3(.62,.72,.94),clamp(tr*.85,0.,.7));diffuseColor.rgb=mix(gr,sc,gSn)*(1.-it*.36);
        if(wall>0.){vec3 rp=floor(vWP*13.)/13.;float rt=vn(rp*.55+2.)*2.6+vn(rp*1.7)*.7;float rw=floor(rp.y/1.7+rt);vec2 rq=vec2((rp.x*.83+rp.z*.56)/.95+rt*.8+rw*.47+h12(vec2(rw,5.))*.6,rp.y/1.7+rt),rf=fract(rq);float rr=h12(floor(rq)+9.),rn=vn(rp*3.1),rm=max(step(rf.x,.10),step(rf.y,.05));
        vec3 rk=mix(vec3(.085,.085,.10),vec3(.22,.205,.195),rr*.6+rn*.4);rk=mix(rk,vec3(.31,.285,.25),step(.86,rf.y)*.45+.25*rf.x);rk*=1.-.5*rm*fk;rk=mix(rk,vec3(.045,.10,.025)*(.7+.9*a2),smoothstep(.56,.72,vn(rp*vec3(.5,.8,.5)+4.)+.12*rf.y));diffuseColor.rgb=mix(diffuseColor.rgb,rk,wall);}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\nif(vViewPosition.z<24.){vec2 e=vec2(.07,0.);float k=mix(.5,1.5,gSn);vec2 d=vec2(hg(vWP.xz+e)-hg(vWP.xz-e),hg(vWP.xz+e.yx)-hg(vWP.xz-e.yx))/.14;normal=normalize(normal+(viewMatrix*vec4(d.x*k*.55,0.,d.y*k*.55,0.)).xyz*(tr>.02?1.:.6));}`)
      .replace('#include <emissivemap_fragment>', `if(gSn>.02||zn.r>.2){vec3 e=normalize(vViewPosition);vec2 c=floor(vWP.xz*17.);float s=h12(c),b=fract(s*37.+dot(e,vec3(5.,3.,4.))*1.7);vec2 f=fract(vWP.xz*17.)-.5;float gl=step(.975,h12(c+9.))*smoothstep(.86,1.,b)*smoothstep(.36,.05,length(f));totalEmissiveRadiance+=gl*max(gSn,zn.r*.5)*vec3(1.5,1.7,2.2)*mix(1.6,.7,uN);totalEmissiveRadiance+=gSn*vec3(.03,.05,.11)*mix(1.,.35,uN);}`);
  }; const top = new T.Mesh(g, m); top.receiveShadow = true; top.renderOrder = 4; // земля рисуется после деревьев и травы: закрытые точки не считаются зря
  scene.add(top);
  { // Земля долины отдельной сеткой: за кадром она ничего не стоит. На перешейке лежит чуть ниже старой, чтобы они не спорили
    for (const [RM, X0, Z0, A, R, oth] of [[rimV, VAL.x, VAL.z, 260, 96, edge0], [rimH, CAPE.x, CAPE.z, 200, 60, edge0]]) { const p = [], ix = [], o = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, r = RM(a) * 1.012 * (j / R) ** .82, x = X0 + Math.cos(a) * r, z = Z0 + Math.sin(a) * r, e = oth(x, z); o.push(e); p.push(x, ground(x, z) - (e < 1.01 ? .04 : 0), z); if (j && i) { const k = j * (A + 1) + i, q = k - A - 1; for (const t of [[q - 1, q, k], [q - 1, k, k - 1]]) if (t.some(n => o[n] > .985)) ix.push(...t); } }
    const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g2.setIndex(ix); g2.computeVertexNormals(); const v = new T.Mesh(g2, m); v.receiveShadow = true; v.renderOrder = 4; top.add(v); } } const mnt = new T.Mesh(mg, m); mnt.receiveShadow = mnt.castShadow = true; mnt.renderOrder = 3; scene.add(mnt);
  woods(scene, m, top); scene.add(top.water = lakeWater());
  return top;
}
// Трава живёт вокруг камеры и бесшовно переезжает вместе с ней. Вдали травинка тоньше точки экрана и рябит, поэтому там она шире, ниже и ровнее по цвету (vD)
export function grass(scene, n = SIMPLE ? 22000 : 66000) {
  const g = new T.InstancedBufferGeometry(), v = [], y = [0, .4, .75, 1], w = [.05, .043, .027, 0].map(q => q * (SIMPLE ? 1.5 : 1)); for (let i = 0; i < 3; i++) v.push(-w[i], y[i], 0, w[i], y[i], 0); v.push(0, 1, 0); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(v.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  const r = mulberry(5), [W, H] = TR, a = new Float32Array(n * 4), b = new Float32Array(n * 4); let k = 0; while (k < n) { const cx = r() * W, cz = r() * H; for (let q = 0; q < 4 && k < n; q++) { a.set([cx + (r() - .5) * .5, r(), cz + (r() - .5) * .5, .38 + r() * .46], k * 4); b.set([r() * 6.28, r(), r(), r()], k * 4); k++; } }
  const m = new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, UG, { uSnow: U.snow, uT: U.time, uHero: U.hero, uN: N.n }); s.vertexShader = `attribute vec4 iA,iB;uniform float uT,uSnow;uniform vec3 uHero;varying float vY,vR,vS,vF,vD,vFl;${NOISE}${SNOWF}\n` + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(sin(iB.x)*.25,1.,cos(iB.x)*.25));').replace('#include <begin_vertex>', `vec2 bx=vec2(${F(W)},${F(H)});vec2 w0=mod(iA.xz-uC.xz+bx*.5,bx)-bx*.5+uC.xz;vec2 fb=abs(w0-uC.xz)/bx*2.;vec4 hh=texture2D(tH,muv(w0));vF=texture2D(tZ,muv(w0)).b;float it=texture2D(tI,muv(w0)).r,tr=trk(w0),sn=max(snowAt(w0),smoothstep(12.,14.,hh.r))*max(uSnow,smoothstep(12.,14.,hh.r));float sc=iA.w*(1.-smoothstep(.12,.5,it))*(1.-.65*smoothstep(.1,.7,tr))*smoothstep(iB.w*.8,iB.w*.8+.25,hh.g)*(1.-smoothstep(.8,1.,max(fb.x,fb.y)));sc*=mix(1.,iB.y>.982?1.:0.,smoothstep(.25,.8,sn));sc*=mix(1.,.8,uSnow);
      vD=smoothstep(26.,46.,distance(cameraPosition,vec3(w0.x,hh.r,w0.y)));
      float pf=vn2(w0*.13,21.);vFl=step(.985-.16*smoothstep(.66,.9,pf),iB.z)*step(.5,pf)*(1.-sn)*step(.05,sc)*(1.-step(.6,uSnow))*fract(floor(pf*9.)*.37+iB.w*.35+.05);float c0=cos(iB.x),s0=sin(iB.x),h=position.y,fw=vFl>0.?(h>.9?0.:h>.6?2.6:.5):1.;vec3 transformed=vec3(position.x*c0*fw+(vFl>0.&&h>.9?.0:0.),h,position.x*s0*fw)*vec3(sc*(1.5+2.*vD),sc*(1.-.4*vD),sc*(1.5+2.*vD));float gu=vn2(w0*.16-vec2(uT*.9,uT*.35),0.);vec2 bd=vec2(.55,.25)*(gu*1.1-.2)+vec2(sin(uT*2.3+iB.z*6.+w0.x),cos(uT*1.9+iB.y*6.))*.07+(iB.zw-.5)*.5;vec2 dh=w0-uHero.xz;float hd=length(dh);bd+=normalize(dh+.001)*smoothstep(1.1,.2,hd)*step(abs(uHero.y-hh.r),1.)*1.4;transformed.xz+=bd*h*h*sc*(1.-.8*vD);transformed.y*=1.-dot(bd,bd)*.18*h;transformed+=vec3(w0.x,hh.r-.02,w0.y);vY=h;vR=iB.y;vS=sn;`);
    s.fragmentShader = `varying float vY,vR,vS,vF,vD,vFl;uniform float uSnow,uN;\n` + s.fragmentShader.replace('#include <color_fragment>', `vec3 a=mix(vec3(.016,.065,.025),vec3(.035,.115,.03),vR),b=mix(vec3(.085,.205,.035),vec3(.36,.38,.075),vR*vR*vR);b=mix(b,vec3(.12,.28,.06),vF*.7);if(vFl>0.){vec3 fc=vFl<.3?vec3(.60,.57,.47):vFl<.55?vec3(.36,.07,.08):vFl<.8?vec3(.62,.38,.08):vec3(.17,.16,.36);b=mix(b,fc,step(.62,vY));}a=mix(a,vec3(.15,.33,.25),uSnow);b=mix(b,mix(vec3(.42,.66,.50),vec3(.86,.95,.96),smoothstep(.55,1.,vY)*.75+.2*vR),uSnow);diffuseColor.rgb=mix(a,b,mix(vY,.42,vD*.9));`).replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vY*.10*(1.-uN);').replace('#include <opaque_fragment>', 'float gl0=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight*=(floor(gl0*9.+.5+(vR-.5)*.6)+.35)/9./max(gl0,.02);\n#include <opaque_fragment>\ngl_FragColor.a=0.;'); };
  // Плитка разбита на куски: те, что целиком за кадром, видеокарта не получает
  const o = new T.Group(), NX = 6, NZ = 5, cw = W / NX, ch = H / NZ, L = Array.from({ length: NX * NZ }, () => []), md = (q, s) => (q % s + s) % s; for (let i = 0; i < n; i++) L[Math.floor(md(a[i * 4], W) / cw) + NX * Math.floor(md(a[i * 4 + 2], H) / ch)].push(i);
  o.userData.c = L.map((l, i) => { const q = new T.InstancedBufferGeometry(), A = new Float32Array(l.length * 4), B = new Float32Array(l.length * 4); l.forEach((j, k) => { A.set(a.subarray(j * 4, j * 4 + 4), k * 4); B.set(b.subarray(j * 4, j * 4 + 4), k * 4); }); q.setAttribute('position', g.attributes.position); q.setAttribute('normal', g.attributes.normal); q.setIndex(g.index); q.setAttribute('iA', new T.InstancedBufferAttribute(A, 4)); q.setAttribute('iB', new T.InstancedBufferAttribute(B, 4)); q.instanceCount = l.length; const M = new T.Mesh(q, m); M.receiveShadow = true; M.frustumCulled = false; o.add(M); return { M, x: (i % NX) * cw, z: Math.floor(i / NX) * ch, h: {} }; });
  const fr = new T.Frustum(), pm = new T.Matrix4(), bx = new T.Box3(); o.userData.cull = (cam, c) => { fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const x0 = c.x - W / 2, z0 = c.z - H / 2; for (const q of o.userData.c) { const X = x0 + md(q.x - x0, W), Z = z0 + md(q.z - z0, H); let v = false; for (const x of X + cw > x0 + W ? [X, X - W] : [X]) for (const z of Z + ch > z0 + H ? [Z, Z - H] : [Z]) { if (v) break; const k = Math.round(x) + ',' + Math.round(z); let h = q.h[k]; if (!h) { let lo = 99, hi = -99; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const y = land(x + cw * i / 4, z + ch * j / 4); if (y < lo) lo = y; if (y > hi) hi = y; } h = q.h[k] = [lo - 2, hi + 3]; } bx.min.set(x - 1.5, h[0], z - 1.5); bx.max.set(x + cw + 1.5, h[1], z + ch + 1.5); v = fr.intersectsBox(bx); } q.M.visible = v; } };
  scene.add(o); return o;
}
