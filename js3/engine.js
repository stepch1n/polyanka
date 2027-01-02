// Свой рендер-стиль: мягкая глина, плюшевый мех, снег на верхушках, контровой свет, свечение и миниатюрная глубина кадра
import * as T from '../vendor/three.js';
export { T };
// Лампочки считаем упрощённо и только там, куда они достают: на ноутбуке это вдвое быстрее
{ const c = T.ShaderChunk, a = c.lights_fragment_begin, i = a.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )'), j = a.indexOf('#if ( NUM_SPOT_LIGHTS > 0 )', i);
  if (i > 0 && j > i) c.lights_fragment_begin = a.slice(0, i) + `#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
  
  #ifdef STANDARD
  for(int i=0;i<NUM_POINT_LIGHTS;i++){vec3 lv=pointLights[i].position-geometryPosition;float d2=dot(lv,lv),R=pointLights[i].distance;if(d2<R*R&&pointLights[i].color.r>.01){float d=sqrt(d2);vec3 l=lv/d;float q=d2/(R*R),w=1.-q*q,nl=saturate(dot(geometryNormal,l));vec3 lc=pointLights[i].color*(w*w*pow(max(d,.1),-pointLights[i].decay)*nl);vec3 hv=normalize(l+geometryViewDir);float sp=1.-material.roughness;reflectedLight.directDiffuse+=lc*material.diffuseContribution*.3183;reflectedLight.directSpecular+=lc*sp*sp*.25*pow(saturate(dot(geometryNormal,hv)),8.+sp*90.);}}
  #else
  for(int i=0;i<NUM_POINT_LIGHTS;i++){vec3 lv=pointLights[i].position-geometryPosition;float d2=dot(lv,lv),R=pointLights[i].distance;if(d2<R*R&&pointLights[i].color.r>.01){float d=sqrt(d2),q=d2/(R*R),w=1.-q*q;reflectedLight.directDiffuse+=pointLights[i].color*(w*w*pow(max(d,.1),-pointLights[i].decay)*saturate(dot(geometryNormal,lv/d)))*material.diffuseColor*.3183;}}
  #endif
  #endif
  ` + a.slice(j); }
// Блик на тонкой грани бывает ярче, чем помещается в кадр: на Mac это просто белая точка, а в Direct3D бесконечность, от которой свечение чернит полэкрана.
// Порядок в min и max важен: недопустимое число заменяется границей
// У острых верхушек моделей бывает нулевая нормаль: её длина ноль, и деление на неё портит точку
T.ShaderChunk.beginnormal_vertex += '\nif(dot(objectNormal,objectNormal)<1e-9)objectNormal=vec3(0.,1.,0.);\n';
T.ShaderChunk.opaque_fragment = 'if(any(isnan(outgoingLight)))outgoingLight=diffuseColor.rgb*.5;outgoingLight=min(vec3(64.),max(vec3(0.),outgoingLight));if(any(isnan(outgoingLight)))outgoingLight=vec3(.2);\n' + T.ShaderChunk.opaque_fragment;
// Уровень графики: выбор хранится на этом устройстве и действует с перезапуска. 0 минимальные, 1 лёгкие, 2 средние, 3 высокие, 4 эпические.
// Если игрок не выбирал, уровень подбирается по видеокарте, а потом поправляется по настоящей скорости (tune)
export const GPU = (() => { try { const c = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' }), e = c.getExtension('WEBGL_debug_renderer_info'), s = String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER)); c.getExtension('WEBGL_lose_context')?.loseContext(); return s; } catch { return ''; } })();
export function guess(s, cores = 8) {
  s = s.toLowerCase(); const t = r => r.test(s); let q = 2;
  if (t(/swiftshader|llvmpipe|softpipe|basic render|software/)) q = 0;
  else if (t(/apple/)) return 3;
  else if (t(/nvidia|geforce|quadro/)) q = t(/rtx|gtx (10[678]0|16\d\d|9[78]0)/) ? 3 : t(/mx ?[12]\d\d|gt ?\d{3,4}\b|\b[4-9][1-4]0mx?\b|geforce 9[1-4]0/) ? 1 : 2;
  else if (t(/radeon|amd/)) q = t(/rx (vega|[5-9]\d{3}|5[789]0)/) ? 3 : t(/[67][0-9]0m/) ? 2 : 1;
  else if (t(/intel/)) q = t(/arc/) ? 3 : t(/iris.*xe/) ? 2 : t(/iris|uhd graphics 7/) ? 1 : 0;
  else if (t(/adreno|mali|powervr|xclipse/)) q = t(/adreno.*[678][3-9]\d|mali-g[67]1[05]|xclipse/) ? 2 : 1;
  return cores <= 4 ? Math.min(q, 2) : q;
}
const QS = (() => { let v = null, a = null; try { v = localStorage.getItem('twisle-q'); if (v === null && localStorage.getItem('twisle-ez') === '1') v = '1'; a = localStorage.getItem('twisle-qa'); } catch { } const ok = x => /^[0-4]$/.test(x ?? ''), g = guess(GPU, navigator.hardwareConcurrency || 8); return ok(v) ? { q: +v, auto: 0 } : { q: ok(a) ? Math.min(g, +a) : g, auto: 1 }; })();
export const Q = QS.q; window.Gfx = { q: Q, auto: QS.auto, gpu: GPU, guess };
// pr: предел чёткости, lo: ниже не опускаем, aa: сглаживание, sm: карта теней, gr: травинок, fur: слоёв меха, far: где начинаются упрощённые модели, cut: где мелочь уже не рисуется
export const G = [
  { pr: .75, lo: .5, aa: 0, sm: 0, gr: .2, fur: 0, far: 0, cut: 62 },
  { pr: .85, lo: .55, aa: 0, sm: 1024, gr: .34, fur: 0, far: 0, cut: 80 },
  { pr: 1, lo: .7, aa: 2, sm: 1536, gr: .6, fur: .5, far: 24, cut: 110 },
  { pr: 1.3, lo: .8, aa: 4, sm: 2048, gr: 1, fur: 1, far: 36, cut: 0 },
  { pr: 2, lo: 1, aa: 4, sm: 4096, gr: 1.5, fur: 1.3, far: 90, cut: 0 }][Q];
// Матовый материал: на лёгких уровнях свет считается проще и без карты окружения
export const matte = o => { if (Q > 1) return new T.MeshStandardMaterial(o); const { roughness, metalness, ...p } = o; return new T.MeshLambertMaterial(p); };
// У земли и травы блеска нет, поэтому отражение окружения для них берётся из того же чтения, что и рассеянный свет
export const DULL = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '#if defined(USE_ENVMAP)&&defined(STANDARD)\nvec3 dI=getIBLIrradiance(geometryNormal);irradiance+=dI;radiance+=dI*RECIPROCAL_PI;\n#endif'); };
export const EZ = window.EZ = Q < 2 ? 1 : 0; document.documentElement.classList.toggle('lite', !!EZ);
export const SAFE = 'vec3 safe(vec3 c){return any(isnan(c))||any(isinf(c))?vec3(0.):min(vec3(64.),max(vec3(0.),c));}';
export const PAL = { wood: '#cf935f', woodD: '#8e5a3e', cream: '#fff0dc', berry: '#ea4f72', pink: '#ffa4ba', mint: '#86dcc2', sky: '#82c4f4', lav: '#ad9bf0', gold: '#ffc542', leaf: '#6cc282', pine: '#35957a', stone: '#c8c0d6', snow: '#f4f8ff', choc: '#7a4832', ink: '#3a2a34', orange: '#ff9a42', red: '#e8454f', night: '#4d4a8c' };
export const U = { time: { value: 0 }, glow: { value: .3 }, snow: { value: 1 }, rim: { value: new T.Color('#ffe6d8') }, rimK: { value: .5 }, hero: { value: new T.Vector3(0, -99, 0) } };
// Плавный шум из картинки: для мелкой фактуры земли, где важна скорость
let nzT; export const noiseTex = () => nzT ||= (() => { const n = 256, d = new Uint16Array(n * n); let q = 9; for (let i = 0; i < d.length; i++) { q = q * 16807 % 2147483647; d[i] = T.DataUtils.toHalfFloat(q / 2147483647); } const t = new T.DataTexture(d, n, n, T.RedFormat, T.HalfFloatType); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
export const NOISE2 = `
float vn2(vec2 p,float c){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h13(vec3(i,c)),h13(vec3(i+vec2(1,0),c)),f.x),mix(h13(vec3(i+vec2(0,1),c)),h13(vec3(i+vec2(1,1),c)),f.x),f.y);}`;
export const NOISE = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

const NOTINT = new T.Vector4(0, 0, 0, 0);
export function clay(opt = {}, fur = null, tint = null) {
  const m = matte({ vertexColors: true, roughness: .75, metalness: 0, ...opt });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: U.time, uGlow: U.glow, uSnow: U.snow, uRim: U.rim, uRimK: U.rimK, uLen: { value: fur?.len || 0 }, uN: { value: fur?.n || 1 }, uD: { value: fur?.d || 1 }, uTint: { value: tint || NOTINT } });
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
    s.fragmentShader = `varying vec4 vAux;varying vec3 vWN;varying vec3 vWP;varying vec3 vOP;varying float vH;uniform float uGlow,uSnow,uRimK,uD;uniform vec4 uTint;uniform vec3 uRim;${NOISE}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uTint.a>0.)diffuseColor.rgb=mix(diffuseColor.rgb,uTint.rgb*(.22+dot(diffuseColor.rgb,vec3(.3,.6,.1))*1.15),uTint.a);float sn=0.;
      ${fur ? `{vec3 q=vOP*uD;vec3 c=floor(q);float r0=h13(c+7.);vec3 f=fract(q)-.5+(vec3(h13(c+1.),h13(c+2.),h13(c+3.))-.5)*.35;if(r0<vH*.82||length(f)>.64*(1.-vH*.55))discard;diffuseColor.rgb*=mix(.7,1.1,vH)*(.93+.14*r0);}`
        : `if(vAux.w*uSnow>0.&&vWN.y>.09)sn=smoothstep(.34,.6,vWN.y${EZ ? '' : '+(vn(vWP*2.4)-.5)*.5'})*vAux.w*uSnow;${EZ ? 'float gn=.5;' : 'float gk=smoothstep(62.,44.,vViewPosition.z),gn=gk>0.?mix(.5,vn(vOP*9.),gk):.5;'}diffuseColor.rgb=mix(diffuseColor.rgb*(.965+.07*gn),vec3(.86,.9,.97),sn);`}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(vAux.y,.92,sn);`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=vColor.rgb*vAux.x*uGlow;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);outgoingLight+=fr*uRim*uRimK*(.3+.7*clamp(vWN.y*.6+.5,0.,1.))*(diffuseColor.rgb*.75+.12);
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
export class Build {
  constructor(o = {}) { this.g = []; this.parts = []; this.o = { g: 0, q: .72, w: 0, n: 0, ...o }; this.m = new T.Matrix4(); this.lights = []; this.ao = o.ao ?? 1; }
  put(g, c, x = 0, y = 0, z = 0, o = {}) {
    const e = g.clone(), n = e.attributes.position.count; const s = o.s || [1, 1, 1]; eu.set(...(o.r || [0, 0, 0])); q0.setFromEuler(eu);
    mt.compose(new T.Vector3(x, y, z), q0, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)).premultiply(this.m); e.applyMatrix4(mt);
    if (mt.determinant() < 0) { const i = e.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } }
    const a = new Float32Array(n * 3), b = new Float32Array(n * 4), f = k => o[k] ?? this.o[k], c2 = o.c2 && new T.Color(o.c2), c1 = new T.Color(c); let lo, hi; if (c2) { e.computeBoundingBox(); lo = e.boundingBox.min.y; hi = e.boundingBox.max.y; }
    for (let i = 0; i < n; i++) { col.copy(c1); if (c2) col.lerp(c2, 1 - (e.attributes.position.getY(i) - lo) / (hi - lo + 1e-5)); col.toArray(a, i * 3); b[i * 4] = f('g'); b[i * 4 + 1] = f('q'); b[i * 4 + 2] = f('w'); b[i * 4 + 3] = f('n'); }
    e.setAttribute('color', new T.BufferAttribute(a, 3)); e.setAttribute('aux', new T.BufferAttribute(b, 4)); this.g.push(e); return this;
  }
  ball(c, r, x, y, z, o = {}) { const s = o.s || [1, 1, 1], d = o.hi || o.lo ? o.hi || 10 : LITE.on ? r > .5 ? 16 : r > .16 ? 10 : 6 : r > .5 ? 28 : r > .16 ? 18 : 10; return this.put(geo('b' + d, () => new T.SphereGeometry(1, d, Math.ceil(d * .7))), c, x, y, z, { ...o, s: s.map(v => v * r) }); }
  box(c, w, h, d, x, y, z, o = {}) { const r = Math.min(o.b ?? .08, w / 2 - .001, h / 2 - .001, d / 2 - .001); return this.put(geo(`x${w},${h},${d},${r}`, () => new T.RoundedBoxGeometry(w, h, d, LITE.on ? 1 : Math.min(w, h, d) > .5 ? 3 : r < .03 ? 1 : 2, r)), c, x, y, z, o); }
  cyl(c, r1, r2, h, x, y, z, o = {}) { const b = Math.min(o.b ?? .05, h / 2.2, Math.max(r1, r2) / 2), sg = LITE.on ? Math.min(o.sg || 24, Math.max(r1, r2) > .5 ? 16 : 10) : o.sg || 24, cn = LITE.on ? 1 : 3; return this.put(geo(`c${r1},${r2},${h},${b},${sg}`, () => { const p = [[0, 0], [Math.max(.001, r2 - b), 0], [r2, b], [r1, h - b], [Math.max(.001, r1 - b), h], [0, h]]; const pts = [new T.Vector2(0, 0)]; pts.push(new T.Vector2(Math.max(0, r2 - b), 0)); for (let i = 1; i <= cn; i++) { const a = i / (cn + 1) * Math.PI / 2; pts.push(new T.Vector2(Math.max(0, r2 - b) + Math.min(b, r2) * Math.sin(a), b - b * Math.cos(a))); } pts.push(new T.Vector2(r2, b), new T.Vector2(r1, h - b)); for (let i = 1; i <= cn; i++) { const a = i / (cn + 1) * Math.PI / 2; pts.push(new T.Vector2(Math.max(0, r1 - b) + Math.min(b, r1) * Math.cos(a), h - b + b * Math.sin(a))); } pts.push(new T.Vector2(Math.max(0, r1 - b), h), new T.Vector2(0, h)); return new T.LatheGeometry(pts, sg); }), c, x, y, z, o); }
  cone(c, r, h, x, y, z, o = {}) { return this.cyl(c, o.t ?? .04, r, h, x, y, z, { b: .06, ...o }); }
  tor(c, R, r, x, y, z, o = {}) { const a = o.arc || Math.PI * 2; return this.put(geo(`t${R},${r},${a}`, () => new T.TorusGeometry(R, r, LITE.on ? 6 : 10, LITE.on ? 18 : 32, a)), c, x, y, z, o); }
  cap(c, r, l, x, y, z, o = {}) { return this.put(geo(`p${r},${l}`, () => new T.CapsuleGeometry(r, l, LITE.on ? 3 : 6, LITE.on ? 8 : 14)), c, x, y, z, o); }
  lathe(c, pts, x, y, z, o = {}) { let A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) pts = [...pts].reverse(); return this.put(geo('l' + pts + (o.ld || '') + (o.sg || ''), () => { const g = new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(pts.length * (LITE.on ? 2 : o.ld || 4)).map(v => (v.x = Math.max(0, v.x), v)), LITE.on ? Math.min(o.sg || 30, 18) : o.sg || 30); return g; }), c, x, y, z, o); }
  tube(c, pts, r, o = {}) { return this.put(geo('u' + pts + r, () => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), !!o.closed), pts.length * (LITE.on ? 3 : 6), r, LITE.on ? 5 : 8, !!o.closed)), c, 0, 0, 0, o).ends(c, pts, r, o); }
  ends(c, pts, r, o) { if (!o.closed) { this.ball(c, r, ...pts[0], { ...o, s: null, lo: 1 }); this.ball(c, r, ...pts.at(-1), { ...o, s: null, lo: 1 }); } return this; }
  ext(c, key, shape, d, x, y, z, o = {}) { const b = o.b ?? .05; return this.put(geo(`e${key},${d},${b}`, () => new T.ExtrudeGeometry(shape(), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: LITE.on ? 1 : 4, curveSegments: LITE.on ? 6 : 16 }).translate(0, 0, -d / 2)), c, x, y, z, o); }
  // Пятно другого цвета на уже готовой форме
  paint(c, r, x, y, z, o = {}) { const s = o.s || [1, 1, 1], k = new T.Color(c); for (const g of this.g) { const p = g.attributes.position, a = g.attributes.color; for (let i = 0; i < p.count; i++) { const d = Math.hypot((p.getX(i) - x) / r / s[0], (p.getY(i) - y) / r / s[1], (p.getZ(i) - z) / r / s[2]), w = 1 - T.MathUtils.smoothstep(d, .93, 1.07); if (w) { col.fromBufferAttribute(a, i).lerp(k, w); a.setXYZ(i, col.r, col.g, col.b); } } } return this; }
  heart(c, s, x, y, z, o = {}) { return this.ext(c, 'heart', () => { const h = new T.Shape(); h.moveTo(0, -.9); h.bezierCurveTo(-1.5, .1, -.85, 1.1, 0, .4); h.bezierCurveTo(.85, 1.1, 1.5, .1, 0, -.9); return h; }, .35, x, y, z, { b: .16, ...o, s: typeof o.s === 'object' ? o.s : s }); }
  star(c, s, x, y, z, o = {}) { return this.ext(c, 'star', () => { const h = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .5 : 1, a = Math.PI / 2 + i * Math.PI / 5; h[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } return h; }, .22, x, y, z, { b: .16, ...o, s }); }
  at(x, y, z, o, f) { if (typeof o === 'function') { f = o; o = {}; } const sv = this.m.clone(); eu.set(...(o.r || [0, 0, 0])); const s = o.s ?? 1; this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(eu), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s))); f(this); this.m.copy(sv); return this; }
  part(type, x, y, z, o, f) { const b = new Build(this.o); b.ao = 0; f(b); this.parts.push({ type, pos: [x, y, z], ...o, geo: b.geo() }); return this; }
  light(x, y, z, k = 1) { this.lights.push([x, y, z, k]); return this; }
  // Мелкие общие детали
  face(x, y, z, s = 1, o = {}) { const e = o.c || PAL.ink; for (const d of [-1, 1]) { this.ball(e, .055 * s, x + d * .15 * s, y, z, { q: .2 }); this.ball('#fff', .02 * s, x + d * .15 * s + .02 * s, y + .025 * s, z + .045 * s, { q: .2 }); if (!o.nb) this.ball('#ff8fa6', .055 * s, x + d * .27 * s, y - .08 * s, z - .02 * s, { s: [1, .65, .4] }); } this.tor(e, .05 * s, .016 * s, x, y - .06 * s, z + .01 * s, { arc: Math.PI, r: [0, 0, Math.PI] }); return this; }
  geo() { if (!this.g.length) return null; const g = T.mergeGeometries(this.g); if (this.ao) { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = .68 + .32 * T.MathUtils.smoothstep(p.getY(i), -.05, .75); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } } g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
  done() { return { geo: this.geo(), parts: this.parts, lights: this.lights, sit: this.sit, top: this.top }; }
}
// Экземпляр модели: одна сетка и живые детали
export function instance(m, shadow = true) {
  const g = new T.Group(); g.userData.m = m; if (m.geo) { const a = new T.Mesh(m.geo, CLAY); a.castShadow = a.receiveShadow = shadow; g.add(a); }
  g.userData.anim = m.parts.map((p, i) => { const a = new T.Mesh(p.geo, CLAY); a.castShadow = shadow; a.position.set(...p.pos); g.add(a); return { a, ...p, ph: i * 1.7 + Math.random() * 6 }; }); return g;
}
// На лёгких уровнях мелочь вдалеке не рисуется вовсе
function cutFar(g, m, d, e) { if (!G.cut) return; const s = Math.max(.8, (m.geo ? m.geo.boundingSphere.radius : 1) * Math.hypot(e[0], e[1], e[2]) / 1.6), c = d > G.cut * s * (g.userData.cut ? .95 : 1) ? 1 : 0; if ((g.userData.cut || 0) === c) return; g.userData.cut = c; g.traverse(q => q.layers.set(c)); }
// Дальние вещи переключаются на лёгкую модель, за один проход строится не больше одной новой
export function lod(L, eye, far) {
  let made = 0; for (const g of L) { const m = g.userData.m; if (!m?.lite || !g.visible || g.userData.own) continue; const e = g.matrixWorld.elements, d = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z), s = Math.max(1, m.geo ? m.geo.boundingSphere.radius * Math.hypot(e[0], e[1], e[2]) / 2.5 : 1), on = d > far * s * (g.userData.lo ? .94 : 1); cutFar(g, m, d, e); if (!!g.userData.lo === on) continue; if (on && !m.lo) { if (made) continue; made = 1; }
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
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = !!G.sm; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.info.autoReset = false;
    this.top = Q > 1 ? Math.min(devicePixelRatio || 1, G.pr) : Math.min(devicePixelRatio || 1, 1) * G.pr; this.pr = this.top; this.low = EZ ? 2 : Q < 3 ? 1 : 0; this.env = EZ ? null : envFor(r);
    const hf = { type: T.HalfFloatType, depthBuffer: false }, rt = () => new T.WebGLRenderTarget(4, 4, hf); this.rt = new T.WebGLRenderTarget(4, 4, Q < 3 ? { type: T.UnsignedInt101111Type, format: T.RGBFormat, samples: G.aa } : { type: T.HalfFloatType, samples: G.aa });
    // Сглаживается только сама сцена; свечение считается в маленьких буферах и подмешивается сразу в последнем проходе
    this.bloom = { strength: .32, radius: .75, threshold: .82 }; const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (fragmentShader, uniforms, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...o });
    this.brt = rt(); this.bl = [0, 1, 2, 3, 4].map(() => [rt(), rt()]); this.bright = sm(SAFE + 'uniform sampler2D t;uniform float th;varying vec2 v;void main(){vec3 c=safe(texture2D(t,v).rgb);gl_FragColor=vec4(c*smoothstep(th,th+.01,dot(c,vec3(.2126,.7152,.0722))),1.);}', { t: { value: null }, th: { value: 1 } }, { toneMapped: false });
    // Размытие: два соседних отсчёта берутся одним чтением
    this.blur = [6, 10, 14, 18, 22].map(k => { const g = i => Math.exp(-.5 * i * i / (k / 3) ** 2) * .39894 / (k / 3), w = [], o = []; let sum = g(0); for (let i = 1; i < k; i += 2) { const p = g(i), q = i + 1 < k ? g(i + 1) : 0; w.push(p + q); o.push(i + q / (p + q)); sum += 2 * (p + q); } const f = x => x.toFixed(6); return sm(`uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*${f(g(0) / sum)};${w.map((q, i) => `c+=(texture2D(t,v+d*${f(o[i])}).rgb+texture2D(t,v-d*${f(o[i])}).rgb)*${f(q / sum)};`).join('')}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, d: { value: new T.Vector2() } }, { toneMapped: false }); });
    this.lens = sm(`${SAFE}uniform sampler2D tDiffuse,b0,b1,b2,b3,b4;uniform vec2 uPx;uniform float uTilt,uMid,uVig,uFade,uBs,uBr;uniform vec3 uTint;varying vec2 v;float lf(float f){return mix(f,1.2-f,uBr);}
      void main(){float c=smoothstep(.2,.56,abs(v.y-uMid))*uTilt;vec3 a=safe(texture2D(tDiffuse,v).rgb);${G.aa ? '' : `{vec2 p=1./vec2(textureSize(tDiffuse,0));vec3 L=vec3(.3,.6,.1);
#define LM(o) dot(min(texture2D(tDiffuse,v+p*o).rgb,1.5),L)
float m=dot(min(a,1.5),L),x0=LM(vec2(-.5,-.5)),x1=LM(vec2(.5,-.5)),x2=LM(vec2(-.5,.5)),x3=LM(vec2(.5,.5)),lo=min(m,min(min(x0,x1),min(x2,x3))),hi=max(m,max(max(x0,x1),max(x2,x3)));if(hi-lo>max(.04,hi*.12)){vec2 d=vec2((x2+x3)-(x0+x1),(x0+x2)-(x1+x3));d=clamp(d/(min(abs(d.x),abs(d.y))+max((x0+x1+x2+x3)*.03,.008)),-6.,6.)*p;vec3 A=.5*(texture2D(tDiffuse,v-d*.167).rgb+texture2D(tDiffuse,v+d*.167).rgb),B=A*.5+.25*(texture2D(tDiffuse,v-d*.5).rgb+texture2D(tDiffuse,v+d*.5).rgb);float l=dot(min(B,1.5),L);a=safe(l<lo||l>hi?A:B);}}`}if(c>.02){float w=1.;for(int i=0;i<18;i++){float f=float(i)+.5,r=sqrt(f/18.),t=f*2.39996;vec3 s=safe(texture2D(tDiffuse,v+vec2(cos(t),sin(t))*r*c*uPx*9.).rgb);float k=1.+dot(s,vec3(.35));a+=s*k;w+=k;}a/=w;}
      ${Q ? '' : '//'}a+=uBs*(lf(1.)*texture2D(b0,v).rgb+lf(.8)*texture2D(b1,v).rgb+lf(.6)*texture2D(b2,v).rgb+lf(.4)*texture2D(b3,v).rgb+lf(.2)*texture2D(b4,v).rgb);
      vec2 q=v-.5;a*=uTint*(1.-uVig*smoothstep(.25,.85,length(q)*1.25));float l=dot(a,vec3(.3,.6,.1));a=mix(vec3(l),a,1.16);a=mix(a,a*a*(3.-2.*min(a,1.)),.22*step(max(a.r,max(a.g,a.b)),1.));gl_FragColor=vec4(mix(a,vec3(1.,.95,.92),uFade),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`, { tDiffuse: { value: this.rt.texture }, uPx: { value: new T.Vector2() }, uTilt: { value: 1 }, uMid: { value: .46 }, uVig: { value: .3 }, uTint: { value: new T.Color(1, 1, 1) }, uFade: { value: 0 }, uBs: { value: 0 }, uBr: { value: 0 }, ...Object.fromEntries(this.bl.map((b, i) => ['b' + i, { value: b[1].texture }])) });
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.qm = new T.Mesh(new T.PlaneGeometry(2, 2), this.lens); this.qm.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.qm);
    this.size(); addEventListener('resize', () => { this.size(); if (this.view) this.draw(); }); this.last = performance.now(); this.view = null;
    const loop = now => { requestAnimationFrame(loop); if (document.hidden || !this.view) { this.last = now; return; } const lazy = this.lazy?.(); if (lazy && (this.fk = (this.fk || 0) + 1) % 3) return; const raw = (now - this.last) / 1000, dt = Math.min(.05, raw); this.last = now; U.time.value += dt; this.view.tick(dt, U.time.value); this.draw(); if (lazy) this.n = 0; else this.tune(raw); }; requestAnimationFrame(loop);
  },
  size() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); let W = this.r.domElement.width, H = this.r.domElement.height; this.rt.setSize(W, H); if (EZ) { W /= 2; H /= 2; } this.brt.setSize(Math.round(W / 2), Math.round(H / 2)); this.bl.forEach((b, i) => b.forEach(t => t.setSize(Math.max(2, Math.round(W / 2 ** (i + 1))), Math.max(2, Math.round(H / 2 ** (i + 1)))))); this.lens.uniforms.uPx.value.set(1 / w, 1 / h); this.view?.fit?.(); },
  // Чёткий снимок: один кадр в повышенном разрешении
  shot() { const pr = this.pr, c = document.createElement('canvas'); this.pr = Math.min(2, 2600 / innerWidth); this.size(); this.draw(); c.width = this.r.domElement.width; c.height = this.r.domElement.height; c.getContext('2d').drawImage(this.r.domElement, 0, 0); this.pr = pr; this.n = 0; this.size(); this.draw(); return c; },
  pass(m, t) { this.qm.material = m; this.r.setRenderTarget(t); this.r.render(this.qs, this.qc); },
  draw() {
    const r = this.r, am = this.view.scene.userData.amb; if (am) am.intensity = 3.3 * this.view.scene.environmentIntensity; /* вместо карты окружения */ if (!Q) { r.info.reset(); const L = this.lens.uniforms, ac = r.autoClear; r.setRenderTarget(this.rt); r.render(this.view.scene, this.view.camera); r.autoClear = false; L.uTilt.value = 0; this.pass(this.lens, null); r.autoClear = ac; return; } const B = this.bloom, L = this.lens.uniforms; r.info.reset(); r.setRenderTarget(this.rt); if (this.low > 1) { this.odd = !this.odd; r.shadowMap.autoUpdate = this.odd || this.sv !== this.view; this.sv = this.view; } r.render(this.view.scene, this.view.camera); r.shadowMap.autoUpdate = true; const ac = r.autoClear, sh = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false;
    this.bright.uniforms.t.value = this.rt.texture; this.bright.uniforms.th.value = B.threshold; this.pass(this.bright, this.brt); let src = this.brt.texture;
    this.bl.forEach(([a, b], i) => { const m = this.blur[i], u = m.uniforms; u.t.value = src; u.d.value.set(1 / a.width, 0); this.pass(m, a); u.t.value = a.texture; u.d.value.set(0, 1 / a.height); this.pass(m, b); src = b.texture; });
    if (Q < 3) L.uTilt.value = 0; L.uBs.value = B.strength; L.uBr.value = B.radius; this.pass(this.lens, null); r.autoClear = ac; r.shadowMap.autoUpdate = sh;
  },
  // Если компьютеру тяжело, картинка чуть уменьшает чёткость, а плавность остаётся
  tune(raw) {
    if (raw > .7) return; raw = Math.min(raw, .12); this.n = (this.n || 0) + 1; if (this.n < 60) { this.avg = 0; return; } this.avg = this.avg ? this.avg * .97 + raw * .03 : raw; const top = this.top;
    const c30 = this.avg > .0322 && this.avg < .0345; if (this.cap) return; if (this.n > 150 && this.was && c30) { this.cap = 1; this.pr = top; this.low = EZ ? 2 : Q < 3 ? 1 : 0; this.rt.dispose(); this.rt.samples = G.aa; this.n = 0; this.size(); this.draw(); return; } // ровно 30 кадров держит сам браузер (экономия заряда): качество ни при чём
    if (this.n > 150 && this.avg > .0195 && this.pr > G.lo) { this.was = c30; if (this.up) this.lock = this.pr; this.pr = Math.max(G.lo, this.pr * (this.avg > .03 ? .75 : .9)); this.n = 0; this.up = 0; this.size(); this.draw(); }
    else if (this.n > 150 && this.avg > .024 && this.low < 2) { this.n = 0; if (++this.low === 1) { this.rt.dispose(); this.rt.samples = 2; } else window.UI?.heavy?.(); this.lock = this.pr; } // совсем тяжело: проще сглаживание, потом тени через кадр
    else if (this.n > 600 && this.avg > .026 && this.low > 1 && !this.hv) { this.hv = 1; window.UI?.heavy?.(); }
    else if (this.n > 900 && this.avg < .0172 && this.pr < top && !(this.pr / .9 >= (this.lock || 9) - .01)) { this.pr = Math.min(top, this.pr / .9); this.n = 0; this.up = 1; this.size(); this.draw(); } // холст после смены размера пустой, поэтому кадр рисуем сразу
  }
};
export function envFor(r) { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){vec3 c=mix(vec3(.75,.62,.66),vec3(.72,.86,1.05),smoothstep(-.3,.6,v.y));c+=vec3(2.6,2.2,1.7)*smoothstep(.93,.99,dot(v,normalize(vec3(.5,.7,.5))));c+=vec3(.9,1.,1.2)*smoothstep(.8,.95,dot(v,normalize(vec3(-.7,.5,.2))));gl_FragColor=vec4(c,1.);}' }))); const p = new T.PMREMGenerator(r), t = p.fromScene(s, .04).texture; p.dispose(); return t; }
// Солнце едет за камерой ровно по точкам карты теней, иначе края теней дрожат
const sx = new T.Vector3(), sy = new T.Vector3(), sz = new T.Vector3(); export function follow(L, x, y, z, dir, far, k) { sz.copy(dir).normalize(); sx.set(0, 1, 0).cross(sz).normalize(); sy.crossVectors(sz, sx); const p = L.target.position.set(x, y, z), t = 2 * k / L.shadow.mapSize.x, a = Math.round(p.dot(sx) / t) * t, b = Math.round(p.dot(sy) / t) * t, c = Math.round(p.dot(sz)); p.set(0, 0, 0).addScaledVector(sx, a).addScaledVector(sy, b).addScaledVector(sz, c); L.position.copy(p).addScaledVector(sz, far); L.target.updateMatrixWorld(); }
export function lights(scene, o = {}) {
  const sun = new T.DirectionalLight('#ffe3c2', 2.6); sun.castShadow = !!G.sm; sun.shadow.mapSize.setScalar(G.sm || 16); const c = sun.shadow.camera, k = o.k || 16; c.left = c.bottom = -k; c.right = c.top = k; c.near = 1; c.far = 80; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 5; sun.position.set(12, 22, 12);
  const sky = new T.HemisphereLight('#cfe6ff', '#e8b9a6', 1.15), fill = new T.DirectionalLight('#a9c6ff', .55); fill.position.set(-10, 7, -8); scene.add(sun, sun.target, sky, fill); if (EZ && !o.env) { const a = scene.userData.amb = new T.HemisphereLight(0, 0, 1); a.color.setRGB(.986, 1.101, 1.281); a.groundColor.setRGB(.75, .621, .662); scene.add(a); } return { sun, sky, fill };
}

// ---------- Маленькие картинки моделей и живая витрина ----------
class Mini {
  constructor(w, h, live) { this.c = document.createElement('canvas'); this.r = new T.WebGLRenderer({ canvas: this.c, alpha: true, antialias: true, preserveDrawingBuffer: !live }); this.r.setPixelRatio(live ? Math.min(2, devicePixelRatio) : 1); this.r.setSize(w, h, false); this.r.toneMapping = T.NeutralToneMapping; this.r.shadowMap.enabled = !!live; this.scene = new T.Scene(); this.scene.environment = envFor(this.r); this.scene.environmentIntensity = .55; const l = lights(this.scene, { k: 5, env: 1 }); l.sun.position.set(4, 8, 7); l.sky.intensity = .8; this.cam = new T.PerspectiveCamera(24, w / h, .1, 100); this.scene.add(this.cam); }
  frame(obj, o = {}) { const b = new T.Box3().setFromObject(obj), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), t = Math.tan(this.cam.fov * Math.PI / 360), k = Math.max(s.y, Math.hypot(s.x, s.z) * .92 / this.cam.aspect, .01) / 2 * (o.pad || 1.12), d = k / t + s.z / 2, a = o.a ?? .5, e = o.e ?? .3; this.cam.position.set(c.x + Math.sin(a) * Math.cos(e) * d, c.y + Math.sin(e) * d, c.z + Math.cos(a) * Math.cos(e) * d); this.cam.lookAt(c); }
}
export const Thumbs = {
  urls: {}, q: [], make: {},
  init() { this.m = new Mini(256, 256); this.obs = new MutationObserver(l => l.forEach(x => x.addedNodes.forEach(n => n.nodeType === 1 && this.scan(n)))); this.obs.observe(document.body, { childList: true, subtree: true }); this.scan(document.body); },
  scan(n) { (n.matches?.('img[data-t]') ? [n] : []).concat([...n.querySelectorAll('img[data-t]')]).forEach(i => { const k = i.dataset.t; if (this.urls[k]) i.src = this.urls[k]; else { this.q.push(i); this.go(); } }); },
  go() { if (this.on) return; this.on = 1; const step = () => { const t = performance.now(); while (this.q.length && performance.now() - t < 9) { const i = this.q.shift(); if (i.isConnected) try { i.src = this.url(i.dataset.t); } catch (e) { console.error(i.dataset.t, e); } } if (this.q.length) setTimeout(step, 12); else this.on = 0; }; setTimeout(step, 0); },
  url(k) { if (this.urls[k]) return this.urls[k]; const [t, ...a] = k.split(':'), o = this.make[t](...a), g = o.obj; const sg = U.snow.value, gl = U.glow.value; U.snow.value = 0; U.glow.value = .55; this.m.scene.add(g); g.updateMatrixWorld(true); this.m.frame(g, o); if (o.px) this.m.r.setSize(o.px, o.px, false); this.m.r.render(this.m.scene, this.m.cam); this.m.scene.remove(g); o.un?.(); if (/^(hero|face|cloth|wear|npc|me)$/.test(t)) this.free?.(g); U.snow.value = sg; U.glow.value = gl; this.urls[k] = this.m.c.toDataURL('image/png'); if (o.px) this.m.r.setSize(256, 256, false); return this.urls[k]; }
};
export const Show = {
  open(box, w, h, scene) { this.close(); this.m ||= new Mini(w, h, true); const m = this.m; m.r.setSize(w, h, false); m.cam.aspect = w / h; m.cam.updateProjectionMatrix(); m.c.style.cssText = `width:${w}px;height:${h}px;display:block;max-width:100%`; box.append(m.c); const root = this.root = new T.Group(); m.scene.add(root); const id = this.id = Symbol(), tick = scene(root, m), t0 = performance.now(); let last = t0; const go = n => { if (this.id !== id || !m.c.isConnected) return this.id === id && this.close(); const dt = Math.min(.05, (n - last) / 1000); last = n; tick(dt, (n - t0) / 1000); const sg = U.snow.value, gl = U.glow.value; U.snow.value = m.sn || 0; U.glow.value = m.gl || .6; m.r.render(m.scene, m.cam); U.snow.value = sg; U.glow.value = gl; requestAnimationFrame(go); }; requestAnimationFrame(go); return m; },
  close() { this.id = null; if (this.root) { this.root.userData.free?.(); this.m.scene.remove(this.root); this.root = null; this.m.c.remove(); } }
};
