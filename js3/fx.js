// Частицы, снегопад, небо, облачное море, лучи, зеркальные лёд и вода
import { T, U, NOISE, EZ } from './engine.js';
const cell = 128, SP = { dot: 0, glint: 1, heart: 2, flake: 3, petal: 4, puff: 5, note: 6, zed: 7, spark: 8, ring: 9, leaf: 10, conf: 11, bubble: 12, drop: 13 };
let atlasT; function atlas() {
  if (atlasT) return atlasT; const c = document.createElement('canvas'); c.width = c.height = cell * 4; const g = c.getContext('2d');
  const at = (i, f) => { g.save(); g.translate((i % 4 + .5) * cell, ((i >> 2) + .5) * cell); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; f(); g.restore(); };
  const rad = (r, st) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(([o, a]) => q.addColorStop(o, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  at(0, () => rad(60, [[0, 1], [.25, .55], [.6, .14], [1, 0]]));
  at(1, () => { rad(34, [[0, 1], [.3, .4], [1, 0]]); for (const [a, l] of [[0, 60], [Math.PI / 2, 60], [Math.PI / 4, 30], [-Math.PI / 4, 30]]) { g.save(); g.rotate(a); const q = g.createLinearGradient(-l, 0, l, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -5); g.lineTo(l, 0); g.lineTo(0, 5); g.fill(); g.restore(); } });
  at(2, () => { g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-78, -6, -40, -58, 0, -24); g.bezierCurveTo(40, -58, 78, -6, 0, 46); g.fill(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(180,120,160,.25)'; g.beginPath(); g.ellipse(14, 34, 50, 26, -.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,1)'; });
  at(3, () => { g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.moveTo(-12, -40); g.lineTo(0, -28); g.lineTo(12, -40); g.stroke(); g.restore(); } });
  at(4, () => { g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-46, 10, -34, -46, 0, -34); g.bezierCurveTo(34, -46, 46, 10, 0, 46); g.fill(); });
  at(5, () => { for (const [x, y, r] of [[0, 0, 44], [-20, 10, 32], [22, 8, 34], [4, -20, 32]]) { g.save(); g.translate(x, y); rad(r, [[0, .8], [.5, .5], [1, 0]]); g.restore(); } });
  at(6, () => { g.lineWidth = 9; g.beginPath(); g.ellipse(-16, 34, 17, 13, -.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(-1, 32); g.lineTo(-1, -40); g.quadraticCurveTo(26, -30, 24, -6); g.stroke(); });
  at(7, () => { g.lineWidth = 14; g.beginPath(); g.moveTo(-26, -30); g.lineTo(26, -30); g.lineTo(-26, 30); g.lineTo(26, 30); g.stroke(); });
  at(8, () => rad(40, [[0, 1], [.45, 1], [.6, .3], [1, 0]])); at(9, () => { g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); });
  at(10, () => { g.beginPath(); g.ellipse(0, 0, 18, 48, .3, 0, 7); g.fill(); }); at(11, () => { g.beginPath(); g.roundRect(-34, -22, 68, 44, 8); g.fill(); });
  at(12, () => { rad(56, [[0, .08], [.75, .16], [.92, .9], [1, 0]]); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-22, -24, 13, 8, -.8, 0, 7); g.fill(); }); at(13, () => { g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(46, 24, 0, 46); g.quadraticCurveTo(-46, 24, 0, -46); g.fill(); });
  atlasT = new T.CanvasTexture(c); atlasT.flipY = false; atlasT.anisotropy = 4; return atlasT;
}
const quad = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const pm = o => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, ...o });
const FRAG = `uniform sampler2D tA;varying vec2 v;varying vec4 vC;varying float vS,vD;void main(){vec2 c=vec2(mod(vS,4.),floor(vS*.25+.001));vec4 t=texture2D(tA,(c+v*.98+.01)*.25);float a=t.a*vC.a;gl_FragColor=vec4(vC.rgb*t.rgb*a,a*(1.-vD));}`;
export class Parts {
  constructor(n = 700) {
    this.n = n; this.l = []; const g = this.geo = quad(); this.p = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); this.c = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.d = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); [this.p, this.c, this.d].forEach(a => a.setUsage(T.DynamicDrawUsage)); g.setAttribute('iP', this.p); g.setAttribute('iC', this.c); g.setAttribute('iD', this.d);
    this.m = new T.Mesh(g, pm({ uniforms: { tA: { value: atlas() } }, vertexShader: `attribute vec3 iP;attribute vec4 iC,iD;varying vec2 v;varying vec4 vC;varying float vS,vD;void main(){v=position.xy+.5;v.y=1.-v.y;vC=iC;vS=iD.z;vD=iD.w;float c=cos(iD.y),s=sin(iD.y);vec4 q=modelViewMatrix*vec4(iP,1.);q.xy+=mat2(c,s,-s,c)*position.xy*iD.x;gl_Position=projectionMatrix*q;}`, fragmentShader: FRAG })); this.m.frustumCulled = false; this.m.renderOrder = 20; this.col = new T.Color();
  }
  emit(o) { if (this.l.length >= this.n) this.l.shift(); const q = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, dr: 0, life: 1, s0: .3, s1: 0, a: 1, sp: 0, r: Math.random() * 6.28, vr: 0, add: 0, sw: 0, t: 0, fin: .12, ...o, ph: Math.random() * 6.28 }; if (typeof q.sp === 'string') q.sp = SP[q.sp]; this.col.set(o.c || '#fff'); q.R = this.col.r * (o.k || 1); q.G = this.col.g * (o.k || 1); q.B = this.col.b * (o.k || 1); this.l.push(q); return q; }
  burst(n, f) { for (let i = 0; i < n; i++) this.emit(f(i)); }
  tick(dt) {
    let k = 0; const P = this.p.array, C = this.c.array, D = this.d.array; this.l = this.l.filter(q => (q.t += dt / q.life) < 1);
    for (const q of this.l) { const f = Math.exp(-q.dr * dt); q.vy -= q.g * dt; q.vx *= f; q.vy *= f; q.vz *= f; q.x += (q.vx + (q.sw ? Math.sin(q.t * q.life * 2.2 + q.ph) * q.sw : 0)) * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.fl !== undefined && q.y < q.fl) { q.y = q.fl; q.vy *= -.35; q.vx *= .7; q.vz *= .7; } q.r += q.vr * dt; P[k * 3] = q.x; P[k * 3 + 1] = q.y; P[k * 3 + 2] = q.z; const a = q.a * Math.min(1, q.t / q.fin) * Math.min(1, (1 - q.t) * 3) * (q.tw ? .55 + .45 * Math.sin(q.t * q.life * 14 + q.ph) : 1); C[k * 4] = q.R; C[k * 4 + 1] = q.G; C[k * 4 + 2] = q.B; C[k * 4 + 3] = a; D[k * 4] = q.s0 + (q.s1 - q.s0) * q.t; D[k * 4 + 1] = q.r; D[k * 4 + 2] = q.sp; D[k * 4 + 3] = q.add; k++; }
    this.geo.instanceCount = k; this.p.needsUpdate = this.c.needsUpdate = this.d.needsUpdate = true;
  }
  // Готовые эффекты
  sparkle(x, y, z, n = 14, c = '#ffe08a', r = .5) { this.burst(n, () => { const a = Math.random() * 6.28, v = 1 + Math.random() * 2.4, u = Math.random() * 1.6 - .3; return { x: x + Math.cos(a) * r * .5, y, z: z + Math.sin(a) * r * .5, vx: Math.cos(a) * v, vy: u * 2.4, vz: Math.sin(a) * v, g: 1.5, dr: 2.2, life: .6 + Math.random() * .8, s0: .25 + Math.random() * .4, s1: 0, sp: 'glint', c, k: 2.2, add: 1, vr: 2, tw: 1 }; }); }
  hearts(x, y, z, n = 7) { this.burst(n, i => ({ x: x + (Math.random() - .5) * .9, y, z: z + (Math.random() - .5) * .5, vy: 1.1 + Math.random() * 1.1, sw: .7, life: 1.2 + Math.random() * .7, s0: .22 + Math.random() * .28, s1: .34, sp: 'heart', c: ['#ff5f86', '#ff9db6', '#ff4568'][i % 3], k: 1.25, r: (Math.random() - .5) * .5 })); }
  puff(x, y, z, n = 10, c = '#fff', k = 1) { this.burst(n, () => { const a = Math.random() * 6.28, v = (.8 + Math.random() * 1.6) * k; return { x, y: y + .1, z, vx: Math.cos(a) * v, vy: .4 + Math.random() * .8 * k, vz: Math.sin(a) * v, dr: 3, g: .4, life: .5 + Math.random() * .6, s0: .3 * k, s1: .95 * k, a: .6, sp: 'puff', c, vr: .6 }; }); }
  confetti(x, y, z, n = 70, k = 1) { this.burst(n, i => { const a = Math.random() * 6.28, v = (2 + Math.random() * 5) * k; return { x, y, z, vx: Math.cos(a) * v, vy: (4 + Math.random() * 7) * k, vz: Math.sin(a) * v * .6, g: 9 * k, dr: 1.3, life: 1.8 + Math.random() * 1.4, s0: .28 * k, s1: .2 * k, sp: i % 5 ? 'conf' : 'glint', c: ['#ff5f86', '#ffc542', '#86dcc2', '#ad9bf0', '#82c4f4', '#fff'][i % 6], k: 1.2, vr: (Math.random() - .5) * 16, add: i % 5 ? 0 : 1 }; }); }
}
export const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.15, 'rgba(255,255,255,.5)'); q.addColorStop(.45, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); return t; };
// Снег (или летний пух) вокруг камеры: часть хлопьев совсем близко и не в фокусе
export class Fall {
  constructor(n = 1300, box = [46, 24, 40]) {
    if (EZ) n = Math.round(n * .45);
    const g = quad(), a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a.set([Math.random() * box[0], Math.random() * box[1], Math.random() * box[2], Math.random()], i * 4); const big = i < n * .02; b.set([big ? .5 + Math.random() * .5 : .05 + Math.random() ** 2 * .15, .5 + Math.random() * .9, Math.random() * 6.28, big ? 0 : Math.random() > .82 ? 3 : 0], i * 4); } g.setAttribute('iA', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
    this.u = { tA: { value: atlas() }, uT: U.time, uC: { value: new T.Vector3() }, uBox: { value: new T.Vector3(...box) }, uW: { value: 1 }, uTint: { value: new T.Color('#fff') }, uK: { value: 1 } };
    this.m = new T.Mesh(g, pm({ uniforms: this.u, vertexShader: `attribute vec4 iA,iB;uniform float uT,uW,uK;uniform vec3 uC,uBox,uTint;varying vec2 v;varying vec4 vC;varying float vS,vD;void main(){v=position.xy+.5;float s=mix(1.,iB.y,uW);vec3 p=iA.xyz;p.y-=uT*mix(-.12,1.5,uW)*iB.y;p.x+=uT*.5*uW+sin(uT*.8+iB.z)*.6;p.z+=cos(uT*.6+iB.z*2.)*.6;p=mod(p-uC+uBox*.5,uBox)-uBox*.5+uC;vec3 e=abs(p-uC)/uBox*2.;float f=(1.-smoothstep(.75,1.,max(e.x,max(e.y,e.z))));bool big=iB.x>.45;float r=uT*(iB.y-.9)*1.5+iB.z;float sz=iB.x*mix(big?0.:1.,1.,uW);vec4 q=modelViewMatrix*vec4(p,1.);float near=smoothstep(1.5,5.,-q.z);q.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy*sz;gl_Position=projectionMatrix*q;vC=vec4(uTint*uK,(big?.16:.9)*f*near*mix(.5+.5*sin(uT*2.+iB.z*9.),1.,uW));vS=iB.w*step(.5,uW);vD=mix(.9,.25,uW);}`, fragmentShader: FRAG })); this.m.frustumCulled = false; this.m.renderOrder = 21;
  }
}
// ---------- Небо ----------
export const N = { n: { value: 0 }, w: { value: 1 }, m: { value: 1 }, sun: { value: new T.Vector3(.45, .5, .55).normalize() } };
const HZ = [new T.Color('#9fd0e6'), new T.Color('#12303f')];
// Облака и дальние горы рисуются кодом один раз: кучевые облака складываются из клубов, у каждого свет сверху и со стороны солнца, тень снизу
let skyT; function skyTex() {
  if (skyT) return skyT; const W = 2048, H = 512, E0 = -5, E1 = 75, dg = H / (E1 - E0), D = new Uint8Array(W * H * 4); let q = 4217; const r = () => (q = q * 16807 % 2147483647) / 2147483647, h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g; }, Y = el => (el - E0) * dg, sunU = (Math.atan2(.45, .55) / (Math.PI * 2) + .5) * W;
  // Один клуб. У края форма неровная, чтобы получались зубчики, а не круги
  const ball = (cx, cy, R, base, top, dim) => { const k = Math.cos((cx - sunU) / W * 6.283), sd = Math.sin((cx - sunU) / W * 6.283), lx = -sd * .62, ly = .68, lz = -k * .32 + .25; for (let y = Math.max(Math.floor(cy - R * 1.2), 0); y <= Math.min(H - 1, cy + R * 1.2); y++) for (let x = Math.floor(cx - R * 1.2); x <= cx + R * 1.2; x++) { const a = (x - cx) / R, b = (y - cy) / R, w = 1 + (n2(x * .33, y * .33) - .5) * .42, d2 = (a * a + b * b) / w / w; if (d2 > 1 || y < base + n2(x * .12, 3) * 5) continue; const nz = Math.sqrt(1 - d2), t = (y - base) / (top - base + 1); let l = .16 + .58 * (a * lx + b * ly + nz * lz) + .3 * Math.min(1, t * 1.1) + (n2(x * .45 + 50, y * .45) - .5) * .24 + (n2(x * .06 + 9, y * .09) - .5) * .3; l = Math.max(0, Math.min(1, l * dim)); const o = (y * W + (x + W * 2) % W) * 4; D[o] = l * 255; D[o + 1] = 255; } };
  const bank = (cx, el, w, h, dim = 1) => { const y0 = Y(el), L = []; const n = Math.round(w * h / 190) + 9; for (let i = 0; i < n; i++) { const u = (r() + r()) - 1, env = Math.max(.08, (1 - Math.abs(u) ** 1.7) * (.55 + .45 * n2(cx * .1 + u * 3.3, 7))), t = r() ** .8; L.push([cx + u * w / 2, y0 + h * env * t, (7 + r() * 11) * (.55 + h / 130) * (1 - t * .25)]); } L.sort((a, b) => b[1] - a[1]); for (const [x, y, R] of L) ball(x, y, R, y0, y0 + h, dim); };
  // Перистые чёрточки высоко в небе
  for (let i = 0; i < 46; i++) { const cx = r() * W, y = Y(20 + r() * 38), w = 50 + r() * 170; for (let x = -w; x < w; x++) for (let j = -3; j < 4; j++) { const yy = Math.round(y + j + x * .09 + n2(x * .05, i) * 7); if (n2((x + i * 99) * .07, j * .9 + i) * (1 - Math.abs(x) / w) > .44 && yy < H) { const o = (yy * W + Math.floor(cx + x + W * 2) % W) * 4; D[o] = 190; D[o + 1] = 120; } } }
  for (let i = 0; i < 15; i++) bank((i + r() * .7) / 15 * W, 3 + r() * 3, 130 + r() * 130, 24 + r() * 26, .92);
  for (const [u, w, h] of [[.06, 300, 120], [.24, 210, 84], [.4, 330, 138], [.58, 250, 96], [.72, 350, 128], [.9, 230, 104]]) bank(u * W, 3.5 + r() * 2, w, h);
  for (let i = 0; i < 12; i++) bank(r() * W, 21 + r() * 24, 40 + r() * 90, 12 + r() * 20);
  // Горы: три гряды, в синем канале номер гряды, в прозрачности свет на склоне
  const ridge = (x, k) => { const a = x / W * 6.283, f = [[3, 7, 13], [4, 9, 17], [5, 11, 23]][k]; let v = .5 + .24 * Math.sin(a * f[0] + k) + .15 * Math.sin(a * f[1] + 2 * k + 1) + .09 * Math.sin(a * f[2] + 4); v += (n2(x * .05, k * 9) - .5) * .28 * (k < 2 ? 1 : .6) + (n2(x * .2, k * 9 + 3) - .5) * .1; return v; };
  for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) { const a = [[3, 10], [1.5, 7], [0, 4.4]][k], m = ridge(x, k), m2 = ridge(x + 3, k), top = Y(a[0] + m * (a[1] - a[0])); for (let y = 0; y < top; y++) { const o = (y * W + x) * 4, g = n2(x * .11 + y * .09, y * .06 + k * 20) + (m - m2) * 9; D[o + 2] = 80 * (k + 1); D[o + 3] = Math.max(0, Math.min(255, (g * .75 + .1 + (1 - y / top) * .15) * 255)); } }
  for (let i = 3; i < D.length; i += 4) if (!D[i - 1]) D[i] = 0;
  skyT = new T.DataTexture(D, W, H); skyT.wrapS = T.RepeatWrapping; skyT.minFilter = skyT.magFilter = T.NearestFilter; skyT.needsUpdate = true; return skyT;
}
export function sky(scene, r = 220) {
  const m = new T.Mesh(new T.SphereGeometry(r, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT: U.time, uN: N.n, uW: N.w, uS: N.sun, uM: N.m, tK: { value: skyTex() } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform sampler2D tK;uniform float uT,uN,uW,uM;uniform vec3 uS;${NOISE}
    vec3 S(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}vec3 rp(vec3 a,vec3 b,vec3 c,vec3 d,float t){return t<.34?a:t<.56?b:t<.78?c:d;}
    void main(){vec3 d=normalize(v);float h=d.y,el=degrees(asin(clamp(h,-1.,1.))),sun=max(0.,dot(d,uS)),n=uN,sn=4.*n*(1.-n),az=atan(d.x,d.z)/6.28318+.5;
      vec3 day=mix(S(.72,.88,.90),S(.22,.66,.82),smoothstep(-2.,15.,el));day=mix(day,S(.07,.42,.64),smoothstep(12.,42.,el));day=mix(day,S(.04,.30,.52),smoothstep(38.,75.,el));day=mix(day,day*vec3(.86,.92,1.04)+.03,uW*.6);
      vec3 set=mix(S(1.,.56,.24),S(.72,.44,.38),smoothstep(0.,22.,el));set=mix(set,S(.28,.42,.48),smoothstep(18.,55.,el));
      vec3 nt=mix(S(.13,.33,.37),S(.06,.17,.24),smoothstep(-2.,16.,el));nt=mix(nt,S(.022,.045,.11),smoothstep(12.,45.,el));
      vec3 c=mix(mix(day,nt,smoothstep(.35,.9,n)),set,sn*.9);
      c+=vec3(1.,.62,.28)*(pow(sun,10.)*.16+pow(sun,80.)*.35)*(1.-n);c=mix(c,S(1.,.95,.72)*1.5,smoothstep(.9972,.9976,sun)*(1.-n));
      if(n>.02){vec3 sp=d*64.,ci=floor(sp);float r0=h13(ci);vec3 f=fract(sp)-.5;float st=step(.972,r0)*step(length(f),.34)*(.45+.55*step(.25,fract(r0*91.+uT*(.06+.1*r0))))*smoothstep(2.,14.,el);c+=S(.85,.92,1.)*st*n*(.5+2.*fract(r0*733.));
        vec3 md=normalize(vec3(-.5,.42,-.65)),mx=normalize(cross(md,vec3(0.,1.,0.))),my=cross(mx,md);float mo=dot(d,md);vec2 mp=floor(vec2(dot(d,mx),dot(d,my))*150.)/150.;float mr=length(mp);c+=uM*n*S(.35,.52,.55)*pow(max(mo,0.),40.)*.35;if(mo>0.&&mr<.072){float cr=vn(vec3(mp*46.,2.))*.6+vn(vec3(mp*110.,5.))*.4;c=mix(c,mix(S(.44,.58,.56),S(.90,.95,.86),step(.45,cr)*.5+step(.6,cr)*.5)*(1.15-mr*5.),uM*n);}
        float bd=h*3.2-.95-.3*sin(d.x*3.+uT*.05)-.2*sin(d.x*9.-uT*.07);float cu=step(0.,bd)*exp(-max(bd,0.)*3.);c+=mix(vec3(.05,.5,.38),vec3(.12,.2,.5),clamp(bd,0.,1.))*cu*(.3+.7*vn(vec3(az*60.,uT*.2,0.)))*.35*n*uW;}
      float y=(el+5.)/80.;if(y>0.&&y<1.){vec4 k=texture2D(tK,vec2(az+uT*.00035,y));if(k.g>.2){float l=k.r;vec3 a=rp(S(.44,.56,.74),S(.66,.70,.82),S(.93,.84,.80),S(1.,.95,.86),l),b=rp(S(.42,.27,.44),S(.72,.36,.42),S(.98,.52,.28),S(1.,.72,.40),l),q=rp(S(.045,.13,.18),S(.07,.20,.25),S(.11,.28,.33),S(.19,.38,.42),l);vec3 cl=mix(mix(a,q,smoothstep(.35,.9,n)),b,sn*.95);c=mix(c,cl,k.g>.9?1.:.45);}
        vec4 g=texture2D(tK,vec2(az,y));float b=g.b*255.;if(b>40.){float i=floor(b/80.+.1)-1.,l=floor(g.a*4.)/3.;vec3 far=mix(S(.42,.66,.78),S(.56,.76,.82),l),nr=mix(S(.10,.33,.40),S(.25,.50,.42),l),a=mix(far,nr,i*.5);a=mix(a,vec3(.82,.88,.95)*(.5+.5*l),uW*step(.4,g.a)*.6);vec3 q=mix(S(.07,.19,.24),S(.03,.09,.13),i*.5)*(.75+.5*l),t=mix(S(.56,.36,.44),S(.28,.20,.32),i*.5)*(.85+.3*l);c=mix(mix(a,q,smoothstep(.35,.9,n)),t,sn*.9);}}
      if(el<-4.5)c=mix(mix(S(.10,.33,.40),S(.03,.09,.13),n),S(.28,.20,.32),sn);
      gl_FragColor=vec4(c,1.);}` })); m.renderOrder = -10; m.frustumCulled = false; scene.add(m); return m;
}
export const horizon = n => HZ[0].clone().lerp(HZ[1], n);
const cloudShade = `vec3 shade(vec3 n,float hh,float fr){float l=dot(n,uS)*.5+.5;vec3 dl=mix(vec3(.46,.58,.92),vec3(1.,.93,.90),smoothstep(.3,.82,l));dl=mix(dl*vec3(.66,.76,1.),dl+.04,hh);dl+=vec3(1.,.62,.45)*pow(max(fr,0.),3.)*.28;vec3 nl=mix(vec3(.075,.07,.2),vec3(.24,.22,.46),smoothstep(.3,.95,dot(n,normalize(vec3(-.5,.7,-.5)))*.5+.5))*(.7+.5*hh);nl+=vec3(.25,.3,.6)*pow(max(fr,0.),3.)*.4;return mix(dl,nl,uN);}`;
export function cloudSea(scene, y = -11, size = 420) {
  const m = new T.Mesh(new T.PlaneGeometry(size, size, 190, 190).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { uT: U.time, uN: N.n, uS: N.sun, uF: { value: new T.Color() } }, vertexShader: `uniform float uT;varying vec3 vP;varying float vH;${NOISE}float bl(vec3 p){float a=1.-abs(vn(p)*2.-1.);return a*a;}float hh(vec2 p){vec3 q=vec3(p*.075,uT*.03);return (1.-pow(max(0.,1.-vn(q)),2.))*4.2+vn(q*2.3+4.)*2.2+(1.-bl(q*4.1))*1.3;}void main(){vec3 p=position;vec2 w=p.xz+vec2(uT*.5,0.);vH=hh(w);p.y+=vH-4.;vP=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: `varying vec3 vP;varying float vH;uniform float uN;uniform vec3 uS,uF;${cloudShade}void main(){vec3 n=cross(dFdx(vP),dFdy(vP));n=dot(n,n)>0.?normalize(n):vec3(0.,1.,0.);if(n.y<0.)n=-n;n=normalize(n+vec3(0.,.9,0.));vec3 e=normalize(cameraPosition-vP);float fr=1.-max(0.,dot(n,e));vec3 c=shade(n,smoothstep(2.,7.,vH),fr);float d=length(vP.xz-cameraPosition.xz);gl_FragColor=vec4(mix(c,uF,smoothstep(110.,205.,d)*.9),1.);}` })); m.position.y = y; scene.add(m); m.tick = () => m.material.uniforms.uF.value.copy(horizon(N.n.value)); return m;
}
// Пухлые облака, которые плывут мимо острова
export function puffs(scene, list, spd = .5) {
  const base = new T.IcosahedronGeometry(1, 4), gs = []; const mk = seed => { const r = i => { const s = Math.sin(seed * 91.7 + i * 47.3) * 43758.5; return s - Math.floor(s); }, a = []; for (let i = 0; i < 9; i++) { const g = base.clone(), t = i / 8 * 2 - 1, k = (1.25 - t * t * .75) * (.75 + r(i) * .45); g.scale(k * 1.15, k * .85, k); g.translate(t * 2.9, k * .4 + r(i + 20) * .25, (r(i + 9) - .5) * 1.5); g.deleteAttribute('uv'); a.push(g); } return T.mergeGeometries(a); };
  for (let i = 0; i < 4; i++) gs.push(mk(i + 1));
  const mat = new T.ShaderMaterial({ uniforms: { uT: U.time, uN: N.n, uS: N.sun, uF: { value: new T.Color() } }, vertexShader: `varying vec3 n0,vP;varying float vH;uniform float uT;${NOISE}void main(){vec3 p=position;float d=vn(p*2.2+uT*.12)*.28;p+=normal*d;vH=p.y;n0=normalize(mat3(modelMatrix)*normal);vP=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fragmentShader: `varying vec3 n0,vP;varying float vH;uniform float uN;uniform vec3 uS,uF;${cloudShade}void main(){vec3 n=normalize(n0),e=normalize(cameraPosition-vP);float fr=1.-max(0.,dot(n,e));vec3 c=shade(n,smoothstep(-.4,1.3,vH),fr);gl_FragColor=vec4(mix(c,uF,smoothstep(70.,210.,length(vP-cameraPosition))*.7),1.);}` });
  const g = new T.Group(), o = list.map(([x, y, z, s, r], i) => { const m = new T.Mesh(gs[i % 4], mat); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = r || 0; g.add(m); return m; }); scene.add(g);
  g.tick = dt => { mat.uniforms.uF.value.copy(horizon(N.n.value)); if (g.move) return g.move(o); for (const m of o) { m.position.x += spd * dt * (1 + .4 / m.scale.x); if (m.position.x > 110) m.position.x = -110; } }; return g;
}
// Мягкие лучи солнца
export function rays(scene, n = 7, at = [0, 0, 0]) {
  const g = new T.PlaneGeometry(1, 1), mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uT: U.time, uN: N.n, uK: { value: 1 } }, vertexShader: 'varying vec2 v;varying float r;void main(){v=uv;r=modelMatrix[3].x*.37;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;varying float r;uniform float uT,uN,uK;${NOISE}void main(){float a=smoothstep(0.,.5,v.x)*smoothstep(1.,.5,v.x);a*=.55+.9*vn(vec3(v.x*7.+r,uT*.12,r));a*=smoothstep(0.,.35,v.y)*smoothstep(1.,.75,v.y);gl_FragColor=vec4(mix(vec3(1.,.82,.55),vec3(.35,.45,.9),uN)*a*.085*uK*mix(1.,.5,uN),1.);}` }), o = new T.Group(); for (let i = 0; i < n; i++) { const m = new T.Mesh(g, mat); m.scale.set(3 + (i * 37 % 5), 34, 1); m.position.set(at[0] + (i - n / 2) * 7.5, at[1] + 9, at[2] + ((i * 53) % 24) - 14); m.rotation.z = -.62; m.renderOrder = 15; o.add(m); } scene.add(o); o.face = yaw => o.children.forEach(m => m.rotation.y = yaw); return o;
}
// ---------- Зеркало: лёд и вода отражают мир ----------
export const Mirror = {
  init(r) { this.r = r; this.rt = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 2 }); this.cam = new T.PerspectiveCamera(); this.tm = new T.Matrix4(); this.u = { tR: { value: this.rt.texture }, uTM: { value: this.tm }, uT: U.time, uN: N.n, uS: N.sun }; },
  render(scene, cam, h, hide = [], q = .5, ev = 2) {
    if (EZ) { q *= .6; ev = 4; }
    if (this.ls === scene && this.lh === h && (this.k = ((this.k || 0) + 1) % ev)) return; this.ls = scene; this.lh = h; // отражению хватает каждого второго кадра
    const w = Math.round(innerWidth * q), hh = Math.round(innerHeight * q); if (this.rt.width !== w || this.rt.height !== hh) this.rt.setSize(w, hh); const v = this.cam, p = cam.position, d = new T.Vector3(); cam.getWorldDirection(d); v.position.set(p.x, 2 * h - p.y, p.z); v.up.set(0, 1, 0).applyQuaternion(cam.quaternion); v.up.y *= -1; v.lookAt(v.position.x + d.x, v.position.y - d.y, v.position.z + d.z); v.near = cam.near; v.far = cam.far; v.projectionMatrix.copy(cam.projectionMatrix); v.updateMatrixWorld(); v.matrixWorldInverse.copy(v.matrixWorld).invert();
    this.tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -h).applyMatrix4(v.matrixWorldInverse), cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), pm = v.projectionMatrix.elements, qv = new T.Vector4((Math.sign(cp.x) + pm[8]) / pm[0], (Math.sign(cp.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]); cp.multiplyScalar(2 / cp.dot(qv)); pm[2] = cp.x; pm[6] = cp.y; pm[10] = cp.z + 1 - .003; pm[14] = cp.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    const sw = []; scene.traverseVisible(o => { if (o.userData.fur) hide.push(o); else if (o.userData.m?.lo?.geo && !o.userData.lo && !o.userData.own) sw.push(o); }); sw.forEach(o => { if (o.userData.m.geo) o.children[0].geometry = o.userData.m.lo.geo; }); const vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false); const old = this.r.getRenderTarget(), au = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false; this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(scene, v); this.r.setRenderTarget(old); this.r.shadowMap.autoUpdate = au; hide.forEach((o, i) => o.visible = vis[i]); sw.forEach(o => { if (o.userData.m.geo) o.children[0].geometry = o.userData.m.geo; });
  },
  mat(kind) { return (this.ms ||= {})[kind] ||= new T.ShaderMaterial({ defines: { [kind === 'ice' ? 'ICE' : kind === 'floor' ? 'FLOOR' : 'WATER']: 1 }, uniforms: { ...this.u, uCol: { value: new T.Color('#ffffff') } }, transparent: kind === 'floor', vertexShader: 'uniform mat4 uTM;varying vec4 q;varying vec3 vP;varying vec3 vL;void main(){vL=position;vP=(modelMatrix*vec4(position,1.)).xyz;q=uTM*vec4(vP,1.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: `uniform sampler2D tR;uniform float uT,uN;uniform vec3 uS,uCol;varying vec4 q;varying vec3 vP,vL;${NOISE}
    void main(){vec3 e=normalize(cameraPosition-vP);vec2 p=vP.xz;vec3 n=vec3(0.,1.,0.);
    #ifdef WATER
      float t=uT;n.x=(vn(vec3(p*2.6,t*.9))-.5)*.16+(vn(vec3(p*6.,t*1.4))-.5)*.1;n.z=(vn(vec3(p*2.6+9.,t*.9))-.5)*.16+(vn(vec3(p*6.+5.,t*1.4))-.5)*.1;n=normalize(n);
      vec3 b=mix(vec3(.1,.52,.72),vec3(.32,.78,.82),smoothstep(.55,1.,length(vL.xz/vec2(2.35,1.38))));float ca=pow(max(0.,1.-abs(vn(vec3(p*3.,t*.5))*2.-1.)),6.);b+=ca*.25;
    #elif defined(ICE)
      n.x=(vn(vec3(p*1.7,1.))-.5)*.05;n.z=(vn(vec3(p*1.7,4.))-.5)*.05;n=normalize(n);float cr=pow(max(0.,1.-abs(vn(vec3(p*1.3,2.))*2.-1.)),26.)+pow(max(0.,1.-abs(vn(vec3(p*2.9,7.))*2.-1.)),40.)*.6;vec3 b=mix(vec3(.38,.68,.88),vec3(.75,.9,.98),vn(vec3(p*.9,0.))*.8);b=mix(b,vec3(.95,.98,1.),clamp(cr,0.,1.)*.6);
      float fz=smoothstep(.72,1.,length(vL.xz/vec2(2.65,1.52))+(vn(vec3(p*4.,0.))-.5)*.12);b=mix(b,vec3(.93,.97,1.),fz);
    #else
      vec3 b=uCol;n.x=(vn(vec3(p*3.,1.))-.5)*.02;
    #endif
      b*=mix(1.,.3,uN);float f=pow(1.-clamp(dot(n,e),0.,1.),3.);vec2 uv=q.xy/q.w+n.xz*.35;vec3 r=min(vec3(64.),max(vec3(0.),texture2D(tR,uv).rgb));
    #ifndef WATER
      r=(r*2.+texture2D(tR,uv+vec2(.004,.003)).rgb+texture2D(tR,uv-vec2(.004,.003)).rgb+texture2D(tR,uv+vec2(-.003,.004)).rgb+texture2D(tR,uv+vec2(.003,-.004)).rgb)/6.;
    #endif
      float k=.28+.6*f;
    #ifdef ICE
      k*=1.-fz*.8;
    #endif
      vec3 c=mix(b,r,clamp(k,0.,1.));vec3 h=normalize(e+uS);float sp=pow(max(0.,dot(normalize(n+vec3(0.,.0,0.)),h)),380.)*5.+pow(max(0.,dot(n,h)),40.)*.18;c+=vec3(1.,.86,.65)*sp*(1.-uN*.8);
      vec3 g=floor(vec3(p*26.,floor(dot(e,vec3(9.,7.,8.))*3.)));float s=h13(g);c+=step(.9965,s)*vec3(1.6,1.7,2.)*(1.-uN*.6);
    #ifdef FLOOR
      gl_FragColor=vec4(c,smoothstep(1.,.35,length(vL.xz)));
    #else
      gl_FragColor=vec4(c,1.);
    #endif
    }` }); }
};
