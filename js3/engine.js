// Рендер-стиль: пиксельная живопись. Кадр считается в маленьком разрешении, свет ложится ступенями, у материалов рисунок из крупных точек,
import { mute } from './tone.js';
// у силуэтов тёмный край, цвета собираются в палитру с точечными переходами. На экран каждая точка выводится целым квадратом
import * as T from '../vendor/three.js';
export { T };
// Лампочки считаем упрощённо и только там, куда они достают: на ноутбуке это вдвое быстрее
{ const c = T.ShaderChunk, a = c.lights_fragment_begin, i = a.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )'), j = a.indexOf('#if ( NUM_SPOT_LIGHTS > 0 )', i);
  if (i > 0 && j > i) c.lights_fragment_begin = a.slice(0, i) + `#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
  for(int i=0;i<NUM_POINT_LIGHTS;i++){vec3 lv=pointLights[i].position-geometryPosition;float d2=dot(lv,lv),R=pointLights[i].distance;if(d2<R*R&&pointLights[i].color.r>.01){float d=sqrt(d2);vec3 l=lv/d;float q=d2/(R*R),w=1.-q*q,nl=saturate(dot(geometryNormal,l));vec3 lc=pointLights[i].color*(w*w*pow(max(d,.1),-pointLights[i].decay)*nl);vec3 hv=normalize(l+geometryViewDir);float sp=1.-material.roughness;reflectedLight.directDiffuse+=lc*material.diffuseContribution*.3183;reflectedLight.directSpecular+=lc*sp*sp*.25*pow(saturate(dot(geometryNormal,hv)),8.+sp*90.);}}
  #endif
  ` + a.slice(j); }
// Блик на тонкой грани бывает ярче, чем помещается в кадр: на Mac это просто белая точка, а в Direct3D бесконечность, от которой свечение чернит полэкрана.
// Порядок в min и max важен: недопустимое число заменяется границей
// У острых верхушек моделей бывает нулевая нормаль: её длина ноль, и деление на неё портит точку
T.ShaderChunk.beginnormal_vertex += '\nif(dot(objectNormal,objectNormal)<1e-9)objectNormal=vec3(0.,1.,0.);\n';
T.ShaderChunk.opaque_fragment = 'if(any(isnan(outgoingLight)))outgoingLight=diffuseColor.rgb*.5;outgoingLight=min(vec3(64.),max(vec3(0.),outgoingLight));if(any(isnan(outgoingLight)))outgoingLight=vec3(.2);\n' + T.ShaderChunk.opaque_fragment;
// Упрощённая графика: выбор хранится на этом устройстве и действует с перезапуска. Обычная графика от него не меняется
export const EZ = window.EZ = (() => { try { return localStorage.getItem('twisle-ez') === '1' ? 1 : 0; } catch { return 0; } })();
export const SAFE = 'vec3 safe(vec3 c){return any(isnan(c))||any(isinf(c))?vec3(0.):min(vec3(64.),max(vec3(0.),c));}';
export const PAL = { wood: '#cf935f', woodD: '#8e5a3e', cream: '#fff0dc', berry: '#ea4f72', pink: '#ffa4ba', mint: '#86dcc2', sky: '#82c4f4', lav: '#ad9bf0', gold: '#ffc542', leaf: '#6cc282', pine: '#35957a', stone: '#c8c0d6', snow: '#f4f8ff', choc: '#7a4832', ink: '#3a2a34', orange: '#ff9a42', red: '#e8454f', night: '#4d4a8c' };
export const U = { time: { value: 0 }, glow: { value: .3 }, snow: { value: 1 }, rim: { value: new T.Color('#ffe6d8') }, rimK: { value: .5 }, hero: { value: new T.Vector3(0, -99, 0) }, see: { value: new T.Vector4(0, 0, 0, 0) } };
// Плавный шум из картинки: для мелкой фактуры земли, где важна скорость
let nzT; export const noiseTex = () => nzT ||= (() => { const n = 256, d = new Uint16Array(n * n); let q = 9; for (let i = 0; i < d.length; i++) { q = q * 16807 % 2147483647; d[i] = T.DataUtils.toHalfFloat(q / 2147483647); } const t = new T.DataTexture(d, n, n, T.RedFormat, T.HalfFloatType); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
export const NOISE2 = `
float vn2(vec2 p,float c){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h13(vec3(i,c)),h13(vec3(i+vec2(1,0),c)),f.x),mix(h13(vec3(i+vec2(0,1),c)),h13(vec3(i+vec2(1,1),c)),f.x),f.y);}`;
export const NOISE = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

// Рисунок материала угадывается по цвету: дерево идёт досками, камень кладкой, красная крыша черепицей, остальное пятнами
export const PAINT = `
vec3 paint(vec3 c,vec3 o,vec3 n,float k,float rough,float sway){
  vec3 t=floor(o*16.);float r0=h13(t),cl=vn(t*.24);float g=(step(.6,cl)-step(cl,.36))*.10+(r0-.5)*.10;
  if(sway>.05||k<.01)return c*(1.+g*.6*k);
  vec3 s=sqrt(max(c,0.));float mx=max(s.r,max(s.g,s.b)),mn=min(s.r,min(s.g,s.b)),sat=(mx-mn)/(mx+.001);vec3 a=abs(n);vec2 uv=a.y>.72?o.xz:a.x>a.z?o.zy:o.xy;
  if(rough>.5&&s.r>s.g*1.1&&s.g>s.b*1.06&&sat>.24&&sat<.78&&mx<.9){float v=uv.y/.3,f=fract(v),b=floor(v);g=(h12(vec2(floor(uv.x*4.+b*3.7),floor(uv.y*18.)))-.5)*.34-step(f,.14)*.34+(h12(vec2(b,3.))-.5)*.16;}
  else if(rough>.5&&sat<.26&&mx>.3&&mx<.88){float rw=floor(uv.y/.3);vec2 q=vec2(uv.x/.5+rw*.5,uv.y/.3),i=floor(q),f=fract(q);float e=step(f.x,.1)+step(f.y,.16);g=(h12(i+7.)-.5)*.30+(r0-.5)*.1-min(e,1.)*.34+step(.84,f.y)*.10;}
  else if(s.r>.5&&s.g<s.r*.72&&s.b<s.r*.8&&n.y>.2&&n.y<.95&&rough>.5){float rw=floor(o.y/.17);vec2 q=vec2((a.x>a.z?o.z:o.x)/.24+rw*.5,o.y/.17),i=floor(q),f=fract(q);g=(h12(i)-.5)*.26-step(f.y,.22)*.30+step(.8,f.y)*.12;}
  return c*(1.+g*k);}
vec3 steps(vec3 l,vec3 d,float r,float glow){float a=dot(d,vec3(.3,.6,.1))+.002,b=dot(l,vec3(.3,.6,.1))/a;float s=max(.1,floor(b*4.5+(r-.5)*.55+.5)/4.5);return l*mix(1.,s/max(b,.06),.8*(1.-clamp(glow*3.,0.,1.)));}`;
const NOTINT = new T.Vector4(0, 0, 0, 0);
export function clay(opt = {}, fur = null, tint = null) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: 0, ...opt });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: U.time, uGlow: U.glow, uSnow: U.snow, uSee: U.see, uRim: U.rim, uRimK: U.rimK, uLen: { value: fur?.len || 0 }, uN: { value: fur?.n || 1 }, uD: { value: fur?.d || 1 }, uTint: { value: tint || NOTINT } });
    s.vertexShader = `attribute vec4 aux;varying vec4 vAux;varying vec3 vWN;varying vec3 vWP;varying vec3 vOP;varying float vH;uniform float uT,uLen,uN,uSnow;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vAux=aux;vOP=position;vH=0.;
      ${fur ? 'vH=float(gl_InstanceID+1)/uN;float ln=uLen*(1.-aux.w);transformed+=objectNormal*vH*ln+vec3(0.,-vH*vH*ln*.45,0.);' : ''}
      vec4 wp0=vec4(transformed,1.);vec3 wn0=objectNormal;
      #ifdef USE_INSTANCING
        ${fur ? '' : 'wp0=instanceMatrix*wp0;wn0=mat3(instanceMatrix)*wn0;'}
      #endif
      wp0=modelMatrix*wp0;vWN=normalize(mat3(modelMatrix)*wn0);vWP=wp0.xyz;
      float swy=aux.z*max(position.y,0.)*.05;
      transformed.x+=sin(uT*1.6+wp0.x*.7+wp0.z*.4+position.y)*swy;transformed.z+=cos(uT*1.2+wp0.z*.6)*swy*.7;
      ${fur ? '' : 'transformed+=objectNormal*aux.w*uSnow*smoothstep(.3,.8,vWN.y)*.045;'}`);
    s.fragmentShader = `varying vec4 vAux;varying vec3 vWN;varying vec3 vWP;varying vec3 vOP;varying float vH;uniform float uGlow,uSnow,uRimK,uD;uniform vec4 uTint;uniform vec3 uRim;uniform vec4 uSee;${NOISE}${PAINT}\n` + s.fragmentShader
      // Дерево или стена между камерой и героем тает вокруг героя, чтобы его всегда было видно
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uSee.w>0.){vec3 e=uSee.xyz-cameraPosition,q=vWP-cameraPosition;float L=length(e);e/=L;float t=dot(q,e);if(t<L-1.5&&length(q-e*t)<(.3+1.5*t/L)*(.72+.28*h12(floor(gl_FragCoord.xy)))*uSee.w)discard;}
      if(uTint.a>0.)diffuseColor.rgb=mix(diffuseColor.rgb,uTint.rgb*(.22+dot(diffuseColor.rgb,vec3(.3,.6,.1))*1.15),uTint.a);float sn=0.;
      ${fur ? `{vec3 q=vOP*uD;vec3 c=floor(q);float r0=h13(c+7.);vec3 f=fract(q)-.5+(vec3(h13(c+1.),h13(c+2.),h13(c+3.))-.5)*.35;if(r0<vH*.82||length(f)>.64*(1.-vH*.55))discard;diffuseColor.rgb*=mix(.7,1.1,vH)*(.93+.14*r0);}`
        : `if(vAux.w*uSnow>0.&&vWN.y>.09)sn=smoothstep(.34,.6,vWN.y${EZ ? '' : '+(vn(vWP*2.4)-.5)*.5'})*vAux.w*uSnow;diffuseColor.rgb=paint(diffuseColor.rgb,vOP,vWN,1.-smoothstep(26.,48.,vViewPosition.z),vAux.y,vAux.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.87,.98),sn);`}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(vAux.y,.92,sn);`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=vColor.rgb*vAux.x*uGlow;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);outgoingLight+=fr*uRim*uRimK*.45*clamp(vWN.y*.6+.5,0.,1.)*diffuseColor.rgb;outgoingLight=steps(outgoingLight,diffuseColor.rgb,h13(floor(vOP*14.)),vAux.x*uGlow);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'clay' + (fur ? 'f' : '');
  return m;
}
export const CLAY = clay();
// Перекраска вещей
export const TINTS = ['#ff8fae', '#ff6b6b', '#ffa94d', '#ffd84d', '#9fdc6a', '#7fe0c4', '#7cc4ff', '#8f8dff', '#c79bff', '#fff6ea', '#8a7a86']; const TM = {}; export const tintMat = i => TM[i] ||= (() => { const c = new T.Color(TINTS[i - 1]); return clay({}, null, new T.Vector4(c.r, c.g, c.b, .78)); })();
const FURS = {}; export const furMat = (len, n, d) => FURS[[len, n, d]] ||= clay({}, { len, n, d });

// ---------- Конструктор моделей ----------
const col = new T.Color(), mt = new T.Matrix4(), q0 = new T.Quaternion(), eu = new T.Euler();
// LITE: та же модель из меньшего числа граней. Ею рисуются вещи вдалеке и отражения
export const LITE = { on: EZ };
const cache = {}, geo = (k, f) => cache[LITE.on ? 'L' + k : k] ||= (() => { let g = f(); g.deleteAttribute('uv'); if (!g.index) g = T.mergeVertices(g, 1e-3); return g; })();
// Листва: по поверхности кроны рассыпаны пучки листьев, внутри остаётся тёмная сердцевина. Светлее сверху, глубже и холоднее снизу
const LT = [.5, .78, 1.02, 1.3], lv0 = new T.Vector3(), lv1 = new T.Vector3(), lv2 = new T.Vector3(), ln = new T.Vector3(), lt = new T.Vector3(), lb = new T.Vector3(), lp = new T.Vector3(), lq = new T.Vector3();
const hl = {}, ripe = c => { c.getHSL(hl, T.SRGBColorSpace); if (hl.h > .15 && hl.h < .5) c.setHSL(hl.h * .5 + .135, Math.min(1, Math.max(hl.s, .4) * 1.12), hl.l * .8, T.SRGBColorSpace); return c; }, crown = c => { c.getHSL(hl, T.SRGBColorSpace); return hl.l > .5 && hl.s > .45 && (hl.h > .8 || hl.h < .02 || hl.h > .045 && hl.h < .13 && hl.s > .7); };
const isLeaf = c => { const h = {}; c.getHSL(h, T.SRGBColorSpace); return h.h > .17 && h.h < .47 && h.s > .16 && h.l < .8; };
export function shag(e, o = {}) {
  const P = e.attributes.position, C = e.attributes.color, X = e.attributes.aux, I = e.index.array, n = I.length / 3, cum = new Float32Array(n); let A = 0, lo = 1e9, hi = -1e9; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; }
  for (let i = 0; i < n; i++) { lv0.fromBufferAttribute(P, I[i * 3]); lv1.fromBufferAttribute(P, I[i * 3 + 1]).sub(lv0); lv2.fromBufferAttribute(P, I[i * 3 + 2]).sub(lv0); cum[i] = A += lv1.cross(lv2).length() / 2; }
  let q = 7 + Math.round(A * 97 + P.count); const r = () => (q = q * 16807 % 2147483647) / 2147483647, L = LITE.on, N = Math.min(L ? 110 : 620, Math.max(8, Math.round(A * (L ? 5 : 15) * (o.dens || 1)))), sz = (o.sz || Math.min(.34, .12 + Math.sqrt(A) * .05)) * (L ? 1.55 : 1), tri = L ? 2 : 3, V = N * tri * 3, p = new Float32Array(V * 3), m = new Float32Array(V * 3), c = new Float32Array(V * 3), x = new Float32Array(V * 4), ix = new Uint32Array(V); let k = 0; const down = o.down || 0;
  for (let i = 0; i < N; i++) {
    const w = r() * A; let a = 0, b = n - 1; while (a < b) { const h = a + b >> 1; cum[h] < w ? a = h + 1 : b = h; } const i0 = I[a * 3], i1 = I[a * 3 + 1], i2 = I[a * 3 + 2]; let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    lv0.fromBufferAttribute(P, i0); lv1.fromBufferAttribute(P, i1).sub(lv0); lv2.fromBufferAttribute(P, i2).sub(lv0); ln.crossVectors(lv1, lv2); if (ln.lengthSq() < 1e-12) continue; ln.normalize(); lp.copy(lv0).addScaledVector(lv1, u).addScaledVector(lv2, v);
    lt.set(r() - .5, r() - .5 - down, r() - .5); lt.addScaledVector(ln, -lt.dot(ln) * .7).normalize(); lb.crossVectors(ln, lt).normalize(); const s = sz * (.65 + r() * .7), a0 = down ? (r() - .5) * .9 : r() * 6.28, hy = (lp.y - lo) / (hi - lo + 1e-5), tn = LT[Math.max(0, Math.min(3, Math.floor(hy * 1.5 + ln.y * 1.1 + r() * 1.7 + .15)))], warm = tn > 1 ? .12 : 0; col.fromBufferAttribute(C, i0);
    const cr = Math.min(1, col.r * tn * (1 + warm * 1.6)), cg = Math.min(1, col.g * tn * (1 + warm * .5)), cb = Math.min(1, col.b * tn * (1 - warm * 1.4) + (tn < .6 ? .012 : 0)); lq.set(ln.x + (r() - .5) * .5, ln.y + .25, ln.z + (r() - .5) * .5).normalize();
    for (let t = 0; t < tri; t++) { const g = a0 + (down ? (t - 1) * .75 : t * 6.283 / tri), cs = Math.cos(g), sn = Math.sin(g), l = s * (.8 + r() * .5), h = s * .34; for (let j = 0; j < 3; j++) { const f = j === 2 ? l : 0, e2 = j === 2 ? 0 : j ? -h : h, up = j === 2 ? s * (.5 - down * .5) * r() : s * .06; const ux = cs * f - sn * e2, vx = sn * f + cs * e2; p[k * 3] = lp.x + lt.x * ux + lb.x * vx + ln.x * up; p[k * 3 + 1] = lp.y + lt.y * ux + lb.y * vx + ln.y * up; p[k * 3 + 2] = lp.z + lt.z * ux + lb.z * vx + ln.z * up; m[k * 3] = lq.x; m[k * 3 + 1] = lq.y; m[k * 3 + 2] = lq.z; c[k * 3] = cr; c[k * 3 + 1] = cg; c[k * 3 + 2] = cb; x[k * 4] = X.getX(i0); x[k * 4 + 1] = .95; x[k * 4 + 2] = Math.max(.1, X.getZ(i0)); x[k * 4 + 3] = X.getW(i0); ix[k] = k; k++; } }
  }
  for (let i = 0; i < C.count; i++) C.setXYZ(i, C.getX(i) * .42, C.getY(i) * .46, C.getZ(i) * .56);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p.subarray(0, k * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(m.subarray(0, k * 3), 3)); g.setAttribute('color', new T.BufferAttribute(c.subarray(0, k * 3), 3)); g.setAttribute('aux', new T.BufferAttribute(x.subarray(0, k * 4), 4)); g.setIndex(new T.BufferAttribute(ix.subarray(0, k), 1)); return g;
}
export class Build {
  constructor(o = {}) { this.g = []; this.parts = []; this.o = { g: 0, q: .72, w: 0, n: 0, ...o }; this.m = new T.Matrix4(); this.lights = []; this.ao = o.ao ?? 1; }
  put(g, c, x = 0, y = 0, z = 0, o = {}) {
    const e = g.clone(), n = e.attributes.position.count; const s = o.s || [1, 1, 1]; eu.set(...(o.r || [0, 0, 0])); q0.setFromEuler(eu);
    mt.compose(new T.Vector3(x, y, z), q0, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)).premultiply(this.m); e.applyMatrix4(mt);
    if (mt.determinant() < 0) { const i = e.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } }
    const a = new Float32Array(n * 3), b = new Float32Array(n * 4), f = k => o[k] ?? this.o[k], raw = this.o.raw || o.raw, gl = f('g'), tone = q => raw ? q : mute(q, gl), c2 = o.c2 && tone(new T.Color(o.c2)), c1 = tone(new T.Color(c)); let lo, hi; if (c2) { e.computeBoundingBox(); lo = e.boundingBox.min.y; hi = e.boundingBox.max.y; }
    for (let i = 0; i < n; i++) { col.copy(c1); if (c2) col.lerp(c2, 1 - (e.attributes.position.getY(i) - lo) / (hi - lo + 1e-5)); col.toArray(a, i * 3); b[i * 4] = f('g'); b[i * 4 + 1] = f('q'); b[i * 4 + 2] = f('w'); b[i * 4 + 3] = f('n'); }
    e.setAttribute('color', new T.BufferAttribute(a, 3)); e.setAttribute('aux', new T.BufferAttribute(b, 4)); this.g.push(e);
    if (this.o.leafy && !(f('g') > .5)) { const k = this.o.leafy; e.computeBoundingSphere(); const R = e.boundingSphere.radius; if (R > (k.min || .26) && (isLeaf(c1) || k.all || k.any && R > .5 && crown(c1))) { const C = e.attributes.color; for (let i = 0; i < n; i++) { ripe(col.fromBufferAttribute(C, i)); C.setXYZ(i, col.r, col.g, col.b); } this.g.push(shag(e, k)); } } return this;
  }
  ball(c, r, x, y, z, o = {}) { const s = o.s || [1, 1, 1], d = o.hi || o.lo ? o.hi || 10 : LITE.on ? r > .5 ? 16 : r > .16 ? 10 : 6 : r > .5 ? 28 : r > .16 ? 18 : 10; return this.put(geo('b' + d, () => new T.SphereGeometry(1, d, Math.ceil(d * .7))), c, x, y, z, { ...o, s: s.map(v => v * r) }); }
  box(c, w, h, d, x, y, z, o = {}) { const r = Math.min((o.b ?? .08) * (this.o.raw ? 1 : .35), w / 2 - .001, h / 2 - .001, d / 2 - .001); return this.put(geo(`x${w},${h},${d},${r}`, () => new T.RoundedBoxGeometry(w, h, d, LITE.on ? 1 : Math.min(w, h, d) > .5 ? 3 : r < .03 ? 1 : 2, r)), c, x, y, z, o); }
  cyl(c, r1, r2, h, x, y, z, o = {}) { const b = Math.min(o.b ?? .05, h / 2.2, Math.max(r1, r2) / 2), sg = LITE.on ? Math.min(o.sg || 24, Math.max(r1, r2) > .5 ? 16 : 10) : o.sg || 24, cn = LITE.on ? 1 : 3; return this.put(geo(`c${r1},${r2},${h},${b},${sg}`, () => { const p = [[0, 0], [Math.max(.001, r2 - b), 0], [r2, b], [r1, h - b], [Math.max(.001, r1 - b), h], [0, h]]; const pts = [new T.Vector2(0, 0)]; pts.push(new T.Vector2(Math.max(0, r2 - b), 0)); for (let i = 1; i <= cn; i++) { const a = i / (cn + 1) * Math.PI / 2; pts.push(new T.Vector2(Math.max(0, r2 - b) + Math.min(b, r2) * Math.sin(a), b - b * Math.cos(a))); } pts.push(new T.Vector2(r2, b), new T.Vector2(r1, h - b)); for (let i = 1; i <= cn; i++) { const a = i / (cn + 1) * Math.PI / 2; pts.push(new T.Vector2(Math.max(0, r1 - b) + Math.min(b, r1) * Math.cos(a), h - b + b * Math.sin(a))); } pts.push(new T.Vector2(Math.max(0, r1 - b), h), new T.Vector2(0, h)); return new T.LatheGeometry(pts, sg); }), c, x, y, z, o); }
  cone(c, r, h, x, y, z, o = {}) { return this.cyl(c, o.t ?? .04, r, h, x, y, z, { b: .06, ...o }); }
  tor(c, R, r, x, y, z, o = {}) { const a = o.arc || Math.PI * 2; return this.put(geo(`t${R},${r},${a}`, () => new T.TorusGeometry(R, r, LITE.on ? 6 : 10, LITE.on ? 18 : 32, a)), c, x, y, z, o); }
  cap(c, r, l, x, y, z, o = {}) { return this.put(geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, LITE.on ? 3 : 6, LITE.on ? 8 : 14)), c, x, y, z, o); }
  lathe(c, pts, x, y, z, o = {}) { let A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) pts = [...pts].reverse(); return this.put(geo('l' + pts + (o.ld || '') + (o.sg || ''), () => { const g = new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(pts.length * (LITE.on ? 2 : o.ld || 4)).map(v => (v.x = Math.max(0, v.x), v)), LITE.on ? Math.min(o.sg || 30, 18) : o.sg || 30); return g; }), c, x, y, z, o); }
  tube(c, pts, r, o = {}) { return this.put(geo('u' + pts + r, () => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), !!o.closed), pts.length * (LITE.on ? 3 : 6), r, LITE.on ? 5 : 8, !!o.closed)), c, 0, 0, 0, o).ends(c, pts, r, o); }
  ends(c, pts, r, o) { if (!o.closed) { this.ball(c, r, ...pts[0], { ...o, s: null, lo: 1 }); this.ball(c, r, ...pts.at(-1), { ...o, s: null, lo: 1 }); } return this; }
  ext(c, key, shape, d, x, y, z, o = {}) { const b = o.b ?? .05; return this.put(geo(`e${key},${d},${b}`, () => new T.ExtrudeGeometry(shape(), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: LITE.on ? 1 : 4, curveSegments: LITE.on ? 6 : 16 }).translate(0, 0, -d / 2)), c, x, y, z, o); }
  // Пятно другого цвета на уже готовой форме
  paint(c, r, x, y, z, o = {}) { const s = o.s || [1, 1, 1], k = this.o.raw ? new T.Color(c) : mute(new T.Color(c)); for (const g of this.g) { const p = g.attributes.position, a = g.attributes.color; for (let i = 0; i < p.count; i++) { const d = Math.hypot((p.getX(i) - x) / r / s[0], (p.getY(i) - y) / r / s[1], (p.getZ(i) - z) / r / s[2]), w = 1 - T.MathUtils.smoothstep(d, .93, 1.07); if (w) { col.fromBufferAttribute(a, i).lerp(k, w); a.setXYZ(i, col.r, col.g, col.b); } } } return this; }
  // Вместо сердечек гранёный камень
  heart(c, s, x, y, z, o = {}) { return this.put(geo('gem', () => T.mergeVertices(new T.OctahedronGeometry(1).toNonIndexed(), 1e-4)), c, x, y, z, { q: .25, ...o, s: (Array.isArray(o.s) ? o.s : [s, s, s]).map((v, i) => v * [.72, 1, .5][i]) }); }
  star(c, s, x, y, z, o = {}) { return this.ext(c, 'star', () => { const h = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .5 : 1, a = Math.PI / 2 + i * Math.PI / 5; h[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } return h; }, .22, x, y, z, { b: .16, ...o, s }); }
  at(x, y, z, o, f) { if (typeof o === 'function') { f = o; o = {}; } const sv = this.m.clone(); eu.set(...(o.r || [0, 0, 0])); const s = o.s ?? 1; this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(eu), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s))); f(this); this.m.copy(sv); return this; }
  part(type, x, y, z, o, f) { const b = new Build(this.o); b.ao = 0; f(b); this.parts.push({ type, pos: [x, y, z], ...o, geo: b.geo() }); return this; }
  light(x, y, z, k = 1) { this.lights.push([x, y, z, k]); return this; }
  // Мелкие общие детали
  face() { return this; }
  geo() { if (!this.g.length) return null; const g = T.mergeGeometries(this.g); if (this.ao) { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = .68 + .32 * T.MathUtils.smoothstep(p.getY(i), -.05, .75); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } } g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
  done() { return { geo: this.geo(), parts: this.parts, lights: this.lights, sit: this.sit, top: this.top }; }
}
// Экземпляр модели: одна сетка и живые детали
export function instance(m, shadow = true) {
  const g = new T.Group(); g.userData.m = m; if (m.geo) { const a = new T.Mesh(m.geo, CLAY); a.castShadow = a.receiveShadow = shadow; g.add(a); }
  g.userData.anim = m.parts.map((p, i) => { const a = new T.Mesh(p.geo, CLAY); a.castShadow = shadow; a.position.set(...p.pos); g.add(a); return { a, ...p, ph: i * 1.7 + Math.random() * 6 }; }); return g;
}
// Дальние вещи переключаются на лёгкую модель, за один проход строится не больше одной новой
export function lod(L, eye, far) {
  let made = 0; for (const g of L) { const m = g.userData.m; if (!m?.lite || !g.visible || g.userData.own) continue; const e = g.matrixWorld.elements, d = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z), s = Math.max(1, m.geo ? m.geo.boundingSphere.radius * Math.hypot(e[0], e[1], e[2]) / 2.5 : 1), on = d > far * s * (g.userData.lo ? .94 : 1); if (!!g.userData.lo === on) continue; if (on && !m.lo) { if (made) continue; made = 1; }
    const q = on ? m.lite() : m; g.userData.lo = on; if (m.geo) g.children[0].geometry = q.geo; g.userData.anim.forEach((p, i) => p.a.geometry = q.parts[i].geo); }
}
export function animate(g, t) {
  if (g.userData.off) return; for (const p of g.userData.anim) { const a = p.a, s = p.sp || 1, k = p.amp ?? 1, q = t * s + p.ph;
    switch (p.type) { case 'spinY': a.rotation.y = t * s; break; case 'spinZ': a.rotation.z = t * s; break; case 'swingX': a.rotation.x = Math.sin(q) * .25 * k; break; case 'swingZ': a.rotation.z = Math.sin(q) * .12 * k; break; case 'bob': a.position.y = p.pos[1] + Math.sin(q) * .1 * k; break; case 'gallop': a.rotation.y = t * s + p.a0; a.position.y = p.pos[1] + Math.sin(t * 2.4 + p.a0 * 2) * .14; break;
      case 'flame': a.scale.set(1 + Math.sin(q * 9) * .07, 1 + Math.sin(q * 11) * .13 + Math.sin(q * 5) * .08, 1 + Math.cos(q * 8) * .07); a.rotation.y = q; break; case 'drop': { const c = (t * s + p.ph) % 1; a.position.y = p.pos[1] + Math.sin(c * Math.PI) * .55 * k; const o = (p.a0 || 0); a.position.x = p.pos[0] + Math.cos(o) * c * .75 * k; a.position.z = p.pos[2] + Math.sin(o) * c * .75 * k; a.scale.setScalar(1 - c * .5); break; } } }
}

// ---------- Рендер ----------
export const Engine = {
  low: 0,
  init(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.info.autoReset = false;
    this.pr = 1; this.low = 0; this.lines = this.top = EZ ? 270 : 450; this.env = envFor(r);
    const hf = { type: T.HalfFloatType, depthBuffer: false }, rt = () => new T.WebGLRenderTarget(4, 4, hf); this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: EZ ? 2 : 4 }); this.rt.texture.minFilter = this.rt.texture.magFilter = T.NearestFilter; this.rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    // Сглаживается только сама сцена; свечение считается в маленьких буферах и подмешивается сразу в последнем проходе
    this.bloom = { strength: .32, radius: .75, threshold: .82 }; const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (fragmentShader, uniforms, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...o });
    this.brt = rt(); this.bl = [0, 1, 2, 3, 4].map(() => [rt(), rt()]); this.bright = sm(SAFE + 'uniform sampler2D t;uniform float th;varying vec2 v;void main(){vec3 c=safe(texture2D(t,v).rgb);gl_FragColor=vec4(c*smoothstep(th,th+.01,dot(c,vec3(.2126,.7152,.0722))),1.);}', { t: { value: null }, th: { value: 1 } }, { toneMapped: false });
    // Размытие: два соседних отсчёта берутся одним чтением
    this.blur = [6, 10, 14, 18, 22].map(k => { const g = i => Math.exp(-.5 * i * i / (k / 3) ** 2) * .39894 / (k / 3), w = [], o = []; let sum = g(0); for (let i = 1; i < k; i += 2) { const p = g(i), q = i + 1 < k ? g(i + 1) : 0; w.push(p + q); o.push(i + q / (p + q)); sum += 2 * (p + q); } const f = x => x.toFixed(6); return sm(`uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*${f(g(0) / sum)};${w.map((q, i) => `c+=(texture2D(t,v+d*${f(o[i])}).rgb+texture2D(t,v-d*${f(o[i])}).rgb)*${f(q / sum)};`).join('')}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, d: { value: new T.Vector2() } }, { toneMapped: false }); });
    // Линза: тёмный край силуэта (ближняя точка рядом с дальним фоном), свечение, смягчение холодных красок (uGr), ступени яркости с точечным переходом
    this.lens = sm(`${SAFE}uniform sampler2D tDiffuse,tD,b0,b1,b2,b3,b4;uniform vec2 uPx,uNF;uniform float uTilt,uMid,uVig,uFade,uBs,uBr,uOut;uniform vec3 uTint,uLo,uHi;uniform vec2 uGr;varying vec2 v;float lf(float f){return mix(f,1.2-f,uBr);}
      float dz(vec2 p){float z=texture2D(tD,p).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
      float bay(vec2 p){vec2 q=mod(p,4.);float a=mod(q.x+q.y*2.+floor(q.y*.5)*3.,4.),b=mod(q.x*3.+q.y+floor(q.x*.5)*2.,4.);return (a*4.+b+.5)/16.-.5;}
      void main(){vec4 t=texture2D(tDiffuse,v);vec3 a=safe(t.rgb);
      float d=dz(v),m=max(max(dz(v+vec2(uPx.x,0.)),dz(v-vec2(uPx.x,0.))),max(dz(v+vec2(0.,uPx.y)),dz(v-vec2(0.,uPx.y))));float o=smoothstep(.035,.09,(m-d)/d)*step(.5,t.a)*(1.-smoothstep(30.,70.,d))*uOut;a*=1.-o*vec3(.62,.58,.46);
      a+=uBs*(lf(1.)*texture2D(b0,v).rgb+lf(.8)*texture2D(b1,v).rgb+lf(.6)*texture2D(b2,v).rgb+lf(.4)*texture2D(b3,v).rgb+lf(.2)*texture2D(b4,v).rgb);
      vec2 q=v-.5;a*=uTint*(1.-uVig*smoothstep(.3,.9,length(q)*1.2));float l=dot(a,vec3(.3,.6,.1));a*=mix(uLo,uHi,smoothstep(.02,.55,l));a=max(vec3(0.),mix(vec3(l),a,1.22));gl_FragColor=vec4(a,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 c=gl_FragColor.rgb;{float y=dot(c,vec3(.3,.59,.11)),w=smoothstep(.02,.3,c.b-min(c.r,c.g)),p=smoothstep(.0,.22,min(c.r,c.b)-c.g);c=mix(c,y*vec3(.74,1.04,1.1),uGr.x*w*.72);c=mix(c,y*vec3(1.12,.98,.9),uGr.x*p*.8);c*=uGr.y;}float h=max(c.r,max(c.g,c.b))+.0001,b=bay(floor(gl_FragCoord.xy));c*=floor(h*22.+.5+b*.8)/22./h;c=floor(c*36.+.5+b*.5)/36.;c=mix(c,vec3(.05,.06,.14),uFade);gl_FragColor=vec4(clamp(c,0.,1.),1.);
      }`, { tDiffuse: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, uNF: { value: new T.Vector2(.5, 460) }, uOut: { value: 1 }, uLo: { value: new T.Color(.86, .96, 1.22) }, uHi: { value: new T.Color(1.07, 1.01, .9) }, uPx: { value: new T.Vector2() }, uGr: { value: new T.Vector2(0, 1) }, uTilt: { value: 0 }, uMid: { value: .46 }, uVig: { value: .22 }, uTint: { value: new T.Color(1, 1, 1) }, uFade: { value: 0 }, uBs: { value: 0 }, uBr: { value: 0 }, ...Object.fromEntries(this.bl.map((b, i) => ['b' + i, { value: b[1].texture }])) });
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.qm = new T.Mesh(new T.PlaneGeometry(2, 2), this.lens); this.qm.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.qm);
    this.size(); addEventListener('resize', () => { this.size(); if (this.view) this.draw(); }); this.last = performance.now(); this.view = null;
    const loop = now => { requestAnimationFrame(loop); if (document.hidden || !this.view) { this.last = now; return; } const lazy = this.lazy?.(); if (lazy && (this.fk = (this.fk || 0) + 1) % 3) return; const raw = (now - this.last) / 1000, dt = Math.min(.05, raw); this.last = now; U.time.value += dt; this.view.tick(dt, U.time.value); this.draw(); if (lazy) this.n = 0; else this.tune(raw); }; requestAnimationFrame(loop);
  },
  // Одна точка картинки занимает целое число точек экрана, поэтому квадраты ровные на любом мониторе
  size() {
    const D = devicePixelRatio || 1, k = this.px = Math.max(1, Math.round(innerHeight * D / this.lines)), W = Math.max(2, Math.ceil(innerWidth * D / k)), H = Math.max(2, Math.ceil(innerHeight * D / k)), c = this.r.domElement; this.r.setPixelRatio(1); this.r.setSize(W, H, false); c.style.width = W * k / D + 'px'; c.style.height = H * k / D + 'px';
    this.rt.setSize(W, H); this.brt.setSize(W >> 1, H >> 1); this.bl.forEach((b, i) => b.forEach(t => t.setSize(Math.max(2, W >> i + 1), Math.max(2, H >> i + 1)))); this.lens.uniforms.uPx.value.set(1 / W, 1 / H); this.view?.fit?.();
  },
  // Снимок: та же пиксельная картинка, увеличенная без размытия
  shot() { const s = this.r.domElement, k = Math.max(1, Math.round(2400 / s.width)), c = document.createElement('canvas'), g = c.getContext('2d'); this.draw(); c.width = s.width * k; c.height = s.height * k; g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, c.width, c.height); return c; },
  pass(m, t) { this.qm.material = m; this.r.setRenderTarget(t); this.r.render(this.qs, this.qc); },
  draw() {
    const r = this.r, B = this.bloom, L = this.lens.uniforms; U.see.value.w = this.view.see || 0; r.info.reset(); r.setRenderTarget(this.rt); if (!this.still) { this.odd = !this.odd; r.shadowMap.autoUpdate = this.odd || this.sv !== this.view; this.sv = this.view; } r.render(this.view.scene, this.view.camera); r.shadowMap.autoUpdate = true; const ac = r.autoClear, sh = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false;
    this.bright.uniforms.t.value = this.rt.texture; this.bright.uniforms.th.value = B.threshold; this.pass(this.bright, this.brt); let src = this.brt.texture;
    this.bl.forEach(([a, b], i) => { const m = this.blur[i], u = m.uniforms; u.t.value = src; u.d.value.set(1 / a.width, 0); this.pass(m, a); u.t.value = a.texture; u.d.value.set(0, 1 / a.height); this.pass(m, b); src = b.texture; });
    L.uNF.value.set(this.view.camera.near, this.view.camera.far); L.uGr.value.set(...(this.view.gr || [0, 1])); L.uBs.value = B.strength; L.uBr.value = B.radius; this.pass(this.lens, null); r.autoClear = ac; r.shadowMap.autoUpdate = sh;
  },
  // Если компьютеру тяжело, по очереди упрощаются тени, сглаживание, густота травы и в последнюю очередь размер точки
  tune(raw) {
    if (raw > .7) return; raw = Math.min(raw, .12); this.n = (this.n || 0) + 1; if (this.n < 60) { this.avg = 0; return; } this.avg = this.avg ? this.avg * .97 + raw * .03 : raw;
    if (this.cap || this.n < 150) return; const c30 = this.avg > .0322 && this.avg < .0345, set = l => { this.low = l; const n = EZ || l > 1 ? 2 : 4; if (this.rt.samples !== n) { this.rt.dispose(); this.rt.samples = n; } const q = l > 2 ? Math.min(this.top, 270) : this.top; if (q !== this.lines) { this.lines = q; this.size(); this.draw(); } this.n = 0; };
    if (this.was && c30) { this.cap = 1; return set(0); } // ровно 30 кадров держит сам браузер (экономия заряда): качество ни при чём
    if (this.avg > .0195 && this.low < 3) { this.was = c30; if (this.up) this.lock = this.low; this.up = 0; set(this.low + 1); if (this.low === 3) window.UI?.heavy?.(); }
    else if (this.n > 900 && this.avg < .0172 && this.low > (this.lock || 0) + (this.lock !== undefined ? 1 : 0)) { this.up = 1; set(this.low - 1); }
  }
};
export function envFor(r) { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){vec3 c=mix(vec3(.75,.62,.66),vec3(.72,.86,1.05),smoothstep(-.3,.6,v.y));c+=vec3(2.6,2.2,1.7)*smoothstep(.93,.99,dot(v,normalize(vec3(.5,.7,.5))));c+=vec3(.9,1.,1.2)*smoothstep(.8,.95,dot(v,normalize(vec3(-.7,.5,.2))));gl_FragColor=vec4(c,1.);}' }))); const p = new T.PMREMGenerator(r), t = p.fromScene(s, .04).texture; p.dispose(); return t; }
// Солнце едет за камерой ровно по точкам карты теней, иначе края теней дрожат
const sx = new T.Vector3(), sy = new T.Vector3(), sz = new T.Vector3(); export function follow(L, x, y, z, dir, far, k) { sz.copy(dir).normalize(); sx.set(0, 1, 0).cross(sz).normalize(); sy.crossVectors(sz, sx); const p = L.target.position.set(x, y, z), t = 2 * k / L.shadow.mapSize.x, a = Math.round(p.dot(sx) / t) * t, b = Math.round(p.dot(sy) / t) * t, c = Math.round(p.dot(sz)); p.set(0, 0, 0).addScaledVector(sx, a).addScaledVector(sy, b).addScaledVector(sz, c); L.position.copy(p).addScaledVector(sz, far); L.target.updateMatrixWorld(); }
export function lights(scene, o = {}) {
  const sun = new T.DirectionalLight('#ffe3c2', 2.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(EZ ? 1024 : 2048); const c = sun.shadow.camera, k = o.k || 16; c.left = c.bottom = -k; c.right = c.top = k; c.near = 1; c.far = 80; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 5; sun.position.set(12, 22, 12);
  const sky = new T.HemisphereLight('#cfe6ff', '#e8b9a6', 1.15), fill = new T.DirectionalLight('#a9c6ff', .55); fill.position.set(-10, 7, -8); scene.add(sun, sun.target, sky, fill); return { sun, sky, fill };
}

// ---------- Маленькие картинки моделей и живая витрина ----------
class Mini {
  constructor(w, h, live) { this.c = document.createElement('canvas'); this.r = new T.WebGLRenderer({ canvas: this.c, alpha: true, antialias: true, preserveDrawingBuffer: !live }); this.r.setPixelRatio(live ? .5 : 1); this.r.setSize(w, h, false); this.r.toneMapping = T.NeutralToneMapping; this.r.shadowMap.enabled = !!live; this.scene = new T.Scene(); this.scene.environment = envFor(this.r); this.scene.environmentIntensity = .55; const l = lights(this.scene, { k: 5 }); l.sun.position.set(4, 8, 7); l.sky.intensity = .8; this.cam = new T.PerspectiveCamera(24, w / h, .1, 100); this.scene.add(this.cam); }
  frame(obj, o = {}) { const b = new T.Box3().setFromObject(obj), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), t = Math.tan(this.cam.fov * Math.PI / 360), k = Math.max(s.y, Math.hypot(s.x, s.z) * .92 / this.cam.aspect, .01) / 2 * (o.pad || 1.12), d = k / t + s.z / 2, a = o.a ?? .5, e = o.e ?? .3; this.cam.position.set(c.x + Math.sin(a) * Math.cos(e) * d, c.y + Math.sin(e) * d, c.z + Math.cos(a) * Math.cos(e) * d); this.cam.lookAt(c); }
}
// Картинка модели: 64 точки, тёмный контур по краю, цвета ступенями
function pixel(src, big) {
  const n = big ? Math.round(big / 4) : 64, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 1, 1, n - 2, n - 2); const im = g.getImageData(0, 0, n, n), d = im.data, a = new Uint8Array(n * n); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 96 ? 1 : 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, k = i * 4; if (a[i]) { const m = Math.max(d[k], d[k + 1], d[k + 2], 1), q = Math.min(255, Math.round(m * 1.04 / 23 + ((x + y & 1) - .5) * .3) * 23 + 4) / m; for (let j = 0; j < 3; j++) d[k + j] = Math.min(255, Math.round(d[k + j] * q / 12) * 12); d[k + 3] = 255; } else { const e = x && a[i - 1] ? i - 1 : x < n - 1 && a[i + 1] ? i + 1 : y && a[i - n] ? i - n : y < n - 1 && a[i + n] ? i + n : -1; if (e < 0) d[k + 3] = 0; else { d[k] = 43; d[k + 1] = 23; d[k + 2] = 18; d[k + 3] = 255; } } }
  g.putImageData(im, 0, 0); return c.toDataURL('image/png');
}
export const Thumbs = {
  urls: {}, q: [], make: {},
  init() { this.m = new Mini(256, 256); this.obs = new MutationObserver(l => l.forEach(x => x.addedNodes.forEach(n => n.nodeType === 1 && this.scan(n)))); this.obs.observe(document.body, { childList: true, subtree: true }); this.scan(document.body); },
  scan(n) { (n.matches?.('img[data-t]') ? [n] : []).concat([...n.querySelectorAll('img[data-t]')]).forEach(i => { const k = i.dataset.t; if (this.urls[k]) i.src = this.urls[k]; else { this.q.push(i); this.go(); } }); },
  go() { if (this.on) return; this.on = 1; const step = () => { const t = performance.now(); while (this.q.length && performance.now() - t < 9) { const i = this.q.shift(); if (i.isConnected) try { i.src = this.url(i.dataset.t); } catch (e) { console.error(i.dataset.t, e); } } if (this.q.length) setTimeout(step, 12); else this.on = 0; }; setTimeout(step, 0); },
  url(k) { if (this.urls[k]) return this.urls[k]; const [t, ...a] = k.split(':'), o = this.make[t](...a), g = o.obj; const sg = U.snow.value, gl = U.glow.value; U.snow.value = 0; U.glow.value = .55; this.m.scene.add(g); g.updateMatrixWorld(true); this.m.frame(g, o); if (o.px) this.m.r.setSize(o.px, o.px, false); this.m.r.render(this.m.scene, this.m.cam); this.m.scene.remove(g); o.un?.(); if (/^(hero|face|cloth|wear|npc|me)$/.test(t)) this.free?.(g); U.snow.value = sg; U.glow.value = gl; this.urls[k] = pixel(this.m.c, o.px); if (o.px) this.m.r.setSize(256, 256, false); return this.urls[k]; }
};
export const Show = {
  open(box, w, h, scene) { this.close(); this.m ||= new Mini(w, h, true); const m = this.m; m.r.setSize(w, h, false); m.cam.aspect = w / h; m.cam.updateProjectionMatrix(); m.c.style.cssText = `width:${w}px;height:${h}px;display:block;max-width:100%`; box.append(m.c); const root = this.root = new T.Group(); m.scene.add(root); const id = this.id = Symbol(), tick = scene(root, m), t0 = performance.now(); let last = t0; const go = n => { if (this.id !== id || !m.c.isConnected) return this.id === id && this.close(); const dt = Math.min(.05, (n - last) / 1000); last = n; tick(dt, (n - t0) / 1000); const sg = U.snow.value, gl = U.glow.value; U.snow.value = m.sn || 0; U.glow.value = m.gl || .6; m.r.render(m.scene, m.cam); U.snow.value = sg; U.glow.value = gl; requestAnimationFrame(go); }; requestAnimationFrame(go); return m; },
  close() { this.id = null; if (this.root) { this.root.userData.free?.(); this.m.scene.remove(this.root); this.root = null; this.m.c.remove(); } }
};
