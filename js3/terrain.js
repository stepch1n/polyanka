// Большой остров: рельеф, берега, гора с уступами, тропинки, земля, трава и каменное дно
import { T, U, NOISE, CLAY, Build } from './engine.js';
import { N } from './fx.js';
export const sm = T.MathUtils.smoothstep, lerp = T.MathUtils.lerp;
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const AX = 31, AZ = 22.5; export const lv = (x, z) => (Math.abs(x / AX) ** 4 + Math.abs(z / AZ) ** 4) ** .25;
const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g; };
// ---------- Очертания ----------
const EX = 88, EZ = 72, CZ = -10, P = 2.6;
const wob = t => 1 + .05 * Math.sin(t * 3 + 1) + .035 * Math.sin(t * 5 + 2.3) + .018 * Math.sin(t * 9);
export const edge = (x, z) => { const a = x / EX, b = (z - CZ) / EZ; return (Math.abs(a) ** P + Math.abs(b) ** P) ** (1 / P) / wob(Math.atan2(b, a)); };
const rim = a => { const c = Math.cos(a), s = Math.sin(a), t = Math.atan2(s / EZ, c / EX); return wob(t) / ((Math.abs(c / EX) ** P + Math.abs(s / EZ) ** P) ** (1 / P)); };
export const shoreZ = x => { let z = 30; while (edge(x, z) < .985) z += .25; return z; };
// ---------- Места ----------
export const MT = { x: 4, z: -56, r: 32, h: 20 }, LAKE = { x: 57, z: -12, rx: 15.2, rz: 8.7, y: -.35 }, RUIN = { x: 61, z: -47, r: 13, h: 5 };
export const FLAT = [[-58, -14, 11, .6], [-44, -45, 7, 1], [-55, 33, 11, .7], [33, 36, 6, .5], [-28, 30, 5, .5], [36, -26, 4, .7]];
export const PATHS = [[[0, 17], [1, 26], [6, 36], [14, 46], [14, 60]], [[-26, 2], [-36, -2], [-47, -8], [-58, -14]], [[-58, -14], [-56, -28], [-44, -45]], [[24, -2], [34, -6], [41, -10]], [[34, -6], [36, -20], [42, -34], [50, -40], [61, -47]], [[2, -16], [3, -22], [4, -26]], [[-20, 12], [-30, 18], [-42, 26], [-55, 33]], [[1, 26], [18, 32], [33, 36], [44, 43], [47, 50]], [[-6, 26], [-28, 30]]];
const pd = (x, z) => { let m = 99; for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], ux = c - a, uz = d - b, t = Math.max(0, Math.min(1, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz))), q = Math.hypot(x - a - ux * t, z - b - uz * t); if (q < m) m = q; } return m; };
// Тайный проход в западном боку горы
export const NOOK = { ax: -30, az: -50, bx: -17, bz: -53, r: 3.1, y: 1.2 }; const nook = (x, z) => { const { ax, az, bx, bz } = NOOK, ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); return Math.hypot(x - ax - ux * t, z - az - uz * t); };
const beach = (x, z) => sm(z, 37, 47) * sm(x, -34, -22) * (1 - sm(x, 52, 64));
export const ground = (x, z) => {
  const e = edge(x, z), l = lv(x, z); let h = .2 * Math.sin(x * .21 + 1) * Math.cos(z * .26) + .1 * Math.sin(x * .4 + z * .35); if (l < 1.02) return h;
  const w = sm(l, 1.02, 1.7); h += w * ((n2(x * .055 + 3, z * .055) - .32) * 4.2 + (n2(x * .16 + 9, z * .16) - .5) * .9);
  for (const [a, b, r, y] of FLAT) { const d = Math.hypot(x - a, z - b); if (d < r + 7) h = lerp(y + (h - y) * .12, h, sm(d, r, r + 7)); }
  { const b = beach(x, z); if (b > 0) h = lerp(h, .5 - sm(z, 44, 64) * .9 + Math.sin(x * .3) * .08, b); }
  { const d = Math.hypot((x - LAKE.x) / (LAKE.rx + .6), (z - LAKE.z) / (LAKE.rz + .6)); if (d < 1.7) { h = lerp(.12, h, sm(d, 1.05, 1.7)); h = lerp(-1.5, h, sm(d, .8, 1.02)); } }
  { const dx = x - RUIN.x, dz = z - RUIN.z, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx), k = Math.max(0, Math.cos(a - 2.55)) ** 6; if (d < 34) h = Math.max(h, h * .15 + RUIN.h * (1 - sm(d, RUIN.r, RUIN.r + 2 + k * 15))); }
  { const dx = x - MT.x, dz = z - MT.z, d = Math.hypot(dx, dz) / MT.r + (n2(x * .12, z * .12) - .5) * .05 * sm(Math.abs(dx), 9, 16); if (d < 1.05) { const q = Math.min(5, Math.max(0, 6 * (1 - d))), f = Math.floor(q), m = (f + sm(q - f, .72, .99)) * 4; if (m > 0) h = Math.max(h * (1 - sm(m, 0, 4) * .8), m + h * .1); const c = nook(x, z); if (c < NOOK.r + 1.6) h = lerp(NOOK.y, h, sm(c, NOOK.r, NOOK.r + 1.5)); } }
  const t = Math.atan2(z, x), bb = beach(x, z); h += sm(e, .93, .97) * (.35 + .3 * Math.sin(t * 13) + .2 * Math.sin(t * 31 + 2)) * (1 - bb); return h - Math.max(0, e - .972) ** 2 * 900;
};
export const slope = (x, z) => Math.hypot(ground(x + .25, z) - ground(x - .25, z), ground(x, z + .25) - ground(x, z - .25)) * 2;
// песок, камень и тропинка, лесная подстилка, густота травы
export const zone = (x, z) => {
  const bb = Math.min(1, beach(x, z) * 1.3), q = pd(x, z) + (n2(x * .7, z * .7) - .5) * 1.1, path = (1 - sm(q, .7, 1.5)) * sm(lv(x, z), .8, 1.05), r = 1 - sm(Math.hypot(x - RUIN.x, z - RUIN.z), RUIN.r - 2, RUIN.r + 1), f = (1 - sm(Math.hypot((x + 58) / 30, (z + 16) / 34), .75, 1)) * sm(lv(x, z), 1.05, 1.3), m = 1 - sm(Math.hypot(x - MT.x, z - MT.z), MT.r - 2, MT.r + 2), l = Math.hypot((x - LAKE.x) / (LAKE.rx + 1.2), (z - LAKE.z) / (LAKE.rz + 1.2));
  const stone = Math.max(path * .9, r * (.55 + .45 * n2(x * .4, z * .4)), m * .35 * n2(x * .3, z * .3)); let g = (1 - bb) * (1 - Math.min(1, stone * 1.5)) * sm(l, .98, 1.08) * (1 - f * .55) * (1 - m * .5) * (1 - sm(edge(x, z), .955, .975)); g *= 1 - sm(slope(x, z), .6, 1.1); return [bb, stone, f, g];
};
// ---------- Данные для шейдеров ----------
const BX = -96, BZ = -90, BW = 192, BH = 160, TW = 384, TH = 320;
export const TR = [76, 56]; // след вокруг персонажа повторяется плиткой
export const UG = { tI: { value: null }, tR: { value: null }, tH: { value: null }, tZ: { value: null }, uC: { value: new T.Vector3() } };
export const maskXY = (x, z, w, h) => [(x - BX) / BW * w, (z - BZ) / BH * h], MASKPX = 1536 / BW;
function maps() {
  const h = new Uint16Array(TW * TH * 4), c = new Uint8Array(TW * TH * 4), hf = T.DataUtils.toHalfFloat; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const x = BX + (i + .5) / TW * BW, z = BZ + (j + .5) / TH * BH, k = (j * TW + i) * 4, inn = edge(x, z) < 1.02, q = inn ? zone(x, z) : [0, 0, 0, 0]; h[k] = hf(inn ? ground(x, z) : -9); h[k + 1] = hf(q[3]); h[k + 3] = hf(1); for (let a = 0; a < 3; a++) c[k + a] = q[a] * 255; c[k + 3] = 255; }
  const a = new T.DataTexture(h, TW, TH, T.RGBAFormat, T.HalfFloatType), b = new T.DataTexture(c, TW, TH); for (const t of [a, b]) { t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; } UG.tH.value = a; UG.tZ.value = b;
}
const F = v => v.toFixed(1), SNOWF = `uniform sampler2D tI,tR,tH,tZ;uniform vec3 uC;float snowAt(vec2 p){float n=vn(vec3(p*.16,3.))*.62+vn(vec3(p*.45,8.))*.38;return smoothstep(.30,.40,n);}vec2 muv(vec2 p){return vec2((p.x-(${F(BX)}))/${F(BW)},(p.y-(${F(BZ)}))/${F(BH)});}float trk(vec2 p){vec2 d=abs(p-uC.xz)/vec2(${F(TR[0] / 2)},${F(TR[1] / 2)});return texture2D(tR,p/vec2(${F(TR[0])},${F(TR[1])})).r*(1.-smoothstep(.8,.96,max(d.x,d.y)));}\n`;
export function island(scene) {
  maps(); const nA = 520, nR = 150, pos = [], idx = []; for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++) { const a = i / nA * Math.PI * 2, r = rim(a) * 1.012 * (j / nR) ** .82, x = Math.cos(a) * r, z = CZ + Math.sin(a) * r; pos.push(x, ground(x, z), z); if (j && i) { const p = j * (nA + 1) + i, q = p - nA - 1; idx.push(q - 1, q, p, q - 1, p, p - 1); } }
  for (let i = 0; i < pos.length; i += 3) { const d = Math.hypot(pos[i] - MT.x, pos[i + 2] - MT.z); pos[i + 1] -= (1 - sm(d, MT.r - 2.6, MT.r - .6)) * (edge(pos[i], pos[i + 2]) < .97 ? 1.2 : 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mg = new T.BufferGeometry(); { const p = [], ix = [], A = 320, R = 150; for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, r = MT.r * j / R, x = MT.x + Math.sin(a) * r, z = MT.z + Math.cos(a) * r; p.push(x, edge(x, z) < .97 ? ground(x, z) : ground(x, z) - 1.5, z); if (j && i) { const k = j * (A + 1) + i, q = k - A - 1; ix.push(q - 1, k, q, q - 1, k - 1, k); } } mg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); mg.setIndex(ix); mg.computeVertexNormals(); }
  const m = new T.MeshStandardMaterial({ roughness: 1 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UG, { uSnow: U.snow, uT: U.time, uN: N.n }); s.vertexShader = 'varying vec3 vWP;varying float vNY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vNY=normal.y;');
    s.fragmentShader = `varying vec3 vWP;varying float vNY;uniform float uSnow,uT,uN;${NOISE}${SNOWF}float gSn;float hg(vec2 p){return trk(p)*.5+(vn(vec3(p*1.1,1.))*.3+vn(vec3(p*3.2,5.))*.09)*.6;}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `vec2 w=vWP.xz;vec3 zn=texture2D(tZ,muv(w)).rgb;float it=texture2D(tI,muv(w)).r,tr=trk(w);float a0=vn(vec3(w*.3,1.)),a1=vn(vec3(w*1.4,2.)),a2=vn(vec3(w*7.,3.));float top=smoothstep(11.,15.,vWP.y+a1*2.),wall=smoothstep(.74,.52,vNY+(a1-.5)*.12);
        float us=max(uSnow,top);gSn=max(snowAt(w),top)*us*(1.-zn.r*.92)*(1.-smoothstep(.35,.8,zn.g+a1*.25)*.75)*(1.-wall*.9);
        vec3 gr=mix(vec3(.13,.40,.10),vec3(.36,.62,.16),a0*.75+a1*.25);gr=mix(gr,vec3(.16,.30,.13)*(.8+.5*a1),zn.b*.75);gr=mix(gr,mix(vec3(.16,.34,.24),vec3(.34,.50,.36),a1),uSnow);gr*=.8+.35*a2;vec3 so=mix(vec3(.40,.26,.15),vec3(.52,.36,.21),a2);
        vec2 cw=w*.95+vec2(a1,a0)*.5;vec2 ci=floor(cw),cf=fract(cw)-.5;float cob=smoothstep(.5,.36,max(abs(cf.x+(h12(ci)-.5)*.2),abs(cf.y+(h12(ci+7.)-.5)*.2)));vec3 st=mix(so*.95,mix(vec3(.60,.54,.62),vec3(.76,.70,.74),h12(ci+3.)),cob*.8)*(.86+.2*a2);
        gr=mix(gr,st,smoothstep(.25,.6,zn.g+(a1-.5)*.2));vec3 sd=mix(vec3(.93,.78,.55),vec3(1.,.88,.68),a0)*(.93+.1*a2);sd*=.97+.05*sin(w.y*5.+sin(w.x*.8)*2.+a0*6.);sd=mix(sd,vec3(.80,.66,.50),smoothstep(-.1,-.7,vWP.y)*.6);gr=mix(gr,sd,smoothstep(.3,.7,zn.r+(a1-.5)*.35));
        gr=mix(gr,so,clamp(tr*.75*(1.-uSnow)*(1.-zn.r*.7)+it*.25,0.,.8));
        vec3 sc=mix(vec3(.72,.80,.95),vec3(.90,.915,.96),smoothstep(.2,.8,a0*.5+a1*.3+a2*.2));sc=mix(sc,vec3(.62,.72,.94),clamp(tr*.85,0.,.7));diffuseColor.rgb=mix(gr,sc,gSn)*(1.-it*.36);
        float ly=vWP.y*1.1+a1*.8+a0*1.2;vec3 rk=mix(vec3(.55,.45,.58),vec3(.76,.62,.62),fract(ly)*.55+.45*h12(vec2(floor(ly),2.)));rk*=.78+.3*vn(vec3(w*2.2,vWP.y*2.2))+.12*a2;diffuseColor.rgb=mix(diffuseColor.rgb,rk,wall);`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n{vec2 e=vec2(.07,0.);float k=mix(.5,1.5,gSn);vec2 d=vec2(hg(vWP.xz+e)-hg(vWP.xz-e),hg(vWP.xz+e.yx)-hg(vWP.xz-e.yx))/.14;normal=normalize(normal+(viewMatrix*vec4(d.x*k*.55,0.,d.y*k*.55,0.)).xyz*(tr>.02?1.:.6));}`)
      .replace('#include <emissivemap_fragment>', `{vec3 e=normalize(vViewPosition);vec2 c=floor(vWP.xz*17.);float s=h12(c),b=fract(s*37.+dot(e,vec3(5.,3.,4.))*1.7);vec2 f=fract(vWP.xz*17.)-.5;float gl=step(.975,h12(c+9.))*smoothstep(.86,1.,b)*smoothstep(.36,.05,length(f));totalEmissiveRadiance+=gl*max(gSn,zn.r*.5)*vec3(1.5,1.7,2.2)*mix(1.6,.7,uN);totalEmissiveRadiance+=gSn*vec3(.03,.05,.11)*mix(1.,.35,uN);}`);
  }; const top = new T.Mesh(g, m); top.receiveShadow = true; scene.add(top); const mnt = new T.Mesh(mg, m); mnt.receiveShadow = mnt.castShadow = true; scene.add(mnt);
  { const p = [], c = [], ax = [], ix = [], nK = 24, k3 = new T.Color(), cs = ['#c79a72', '#a88f94', '#9d92bd', '#7a78a8', '#6a6ba0'].map(x => new T.Color(x)), nB = 200; for (let j = 0; j <= nK; j++) { const k = j / nK; for (let i = 0; i <= nB; i++) { const a = (i % nB) / nB * Math.PI * 2, R = rim(a) * 1.012, wb = 1 + .05 * Math.sin(a * 9 + k * 5) + .04 * Math.sin(a * 21 - k * 9) + (h2(i % nB, j) - .5) * .04, r = R * (1 - k ** 1.7) * (j ? wb : 1) * (1 - .04 * Math.min(1, k * 8)), gy = ground(Math.cos(a) * R, CZ + Math.sin(a) * R); p.push(Math.cos(a) * r, gy * (1 - Math.min(1, k * 5)) - k * 30 - (h2(i % nB, j + 50) - .5) * .9 * Math.min(1, k * 5), CZ + Math.sin(a) * r); const q = Math.min(3.999, k * 7 + h2(i % nB, j) * .35), f = Math.floor(q); k3.copy(cs[f]).lerp(cs[f + 1], q - f); c.push(k3.r, k3.g, k3.b); ax.push(0, .9, 0, .7); if (j && i) { const q2 = j * (nB + 1) + i, w = q2 - nB - 1; ix.push(w - 1, w, q2, w - 1, q2, q2 - 1); } } }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setAttribute('color', new T.Float32BufferAttribute(c, 3)); b.setAttribute('aux', new T.Float32BufferAttribute(ax, 4)); b.setIndex(ix); b.computeVertexNormals(); scene.add(new T.Mesh(b, CLAY)); }
  return top;
}
// Трава живёт вокруг камеры и бесшовно переезжает вместе с ней
export function grass(scene, n = 58000) {
  const g = new T.InstancedBufferGeometry(), v = [], y = [0, .4, .75, 1], w = [.075, .062, .038, 0]; for (let i = 0; i < 3; i++) v.push(-w[i], y[i], 0, w[i], y[i], 0); v.push(0, 1, 0); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(v.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  const r = mulberry(5), [W, H] = TR, a = new Float32Array(n * 4), b = new Float32Array(n * 4); let k = 0; while (k < n) { const cx = r() * W, cz = r() * H; for (let q = 0; q < 4 && k < n; q++) { a.set([cx + (r() - .5) * .5, r(), cz + (r() - .5) * .5, .34 + r() * .42], k * 4); b.set([r() * 6.28, r(), r(), r()], k * 4); k++; } }
  g.setAttribute('iA', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
  const m = new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, UG, { uSnow: U.snow, uT: U.time, uHero: U.hero, uN: N.n }); s.vertexShader = `attribute vec4 iA,iB;uniform float uT,uSnow;uniform vec3 uHero;varying float vY,vR,vS,vF;${NOISE}${SNOWF}\n` + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(sin(iB.x)*.25,1.,cos(iB.x)*.25));').replace('#include <begin_vertex>', `vec2 bx=vec2(${F(W)},${F(H)});vec2 w0=mod(iA.xz-uC.xz+bx*.5,bx)-bx*.5+uC.xz;vec2 fb=abs(w0-uC.xz)/bx*2.;vec4 hh=texture2D(tH,muv(w0));vF=texture2D(tZ,muv(w0)).b;float it=texture2D(tI,muv(w0)).r,tr=trk(w0),sn=max(snowAt(w0),smoothstep(12.,14.,hh.r))*max(uSnow,smoothstep(12.,14.,hh.r));float sc=iA.w*(1.-smoothstep(.12,.5,it))*(1.-.65*smoothstep(.1,.7,tr))*smoothstep(iB.w*.8,iB.w*.8+.25,hh.g)*(1.-smoothstep(.8,1.,max(fb.x,fb.y)));sc*=mix(1.,iB.y>.982?1.:0.,smoothstep(.25,.8,sn));sc*=mix(1.,.8,uSnow);
      float c0=cos(iB.x),s0=sin(iB.x),h=position.y;vec3 transformed=vec3(position.x*c0,h,position.x*s0)*vec3(sc*1.5,sc,sc*1.5);float gu=vn(vec3(w0*.16-vec2(uT*.9,uT*.35),0.));vec2 bd=vec2(.55,.25)*(gu*1.1-.2)+vec2(sin(uT*2.3+iB.z*6.+w0.x),cos(uT*1.9+iB.y*6.))*.07+(iB.zw-.5)*.5;vec2 dh=w0-uHero.xz;float hd=length(dh);bd+=normalize(dh+.001)*smoothstep(1.1,.2,hd)*step(abs(uHero.y-hh.r),1.)*1.4;transformed.xz+=bd*h*h*sc;transformed.y*=1.-dot(bd,bd)*.18*h;transformed+=vec3(w0.x,hh.r-.02,w0.y);vY=h;vR=iB.y;vS=sn;`);
    s.fragmentShader = `varying float vY,vR,vS,vF;uniform float uSnow,uN;\n` + s.fragmentShader.replace('#include <color_fragment>', `vec3 a=mix(vec3(.10,.34,.08),vec3(.16,.44,.10),vR),b=mix(vec3(.50,.78,.20),vec3(.78,.88,.34),vR*vR);b=mix(b,vec3(.30,.58,.22),vF*.7);a=mix(a,vec3(.15,.33,.25),uSnow);b=mix(b,mix(vec3(.42,.66,.50),vec3(.86,.95,.96),smoothstep(.55,1.,vY)*.75+.2*vR),uSnow);diffuseColor.rgb=mix(a,b,vY);`).replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vY*.12*(1.-uN);'); };
  const o = new T.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o;
}
