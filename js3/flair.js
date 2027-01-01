// Живые вещи: плащ с ночным небом, свет витражных крыльев, цветы под весенними сапожками и жилец домика-рюкзака
import { T, Build, CLAY, U } from './engine.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), B = () => new Build({ ao: 0 }), mesh = b => { const m = new T.Mesh(b.geo(), CLAY); m.castShadow = true; return m; };
let SKY; export const skyMat = () => SKY ||= new T.ShaderMaterial({
  uniforms: { uT: U.time }, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p,n;uniform float uT;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float st(vec2 q,float s,float th){q*=s;vec2 i=floor(q),f=fract(q)-.5;float r=h(i+s);vec2 o=(vec2(h(i+3.1),h(i+7.7))-.5)*.6;float d=length(f-o);return r>th?smoothstep(.17,.0,d)*(.55+.45*sin(uT*(1.+r*3.)+r*40.)):0.;}
void main(){float a=atan(p.x,-p.z);vec2 q=vec2(a*.9,p.y);vec2 w=q+vec2(uT*.012,uT*.004);
float m=ns(w*3.+ns(w*5.)*1.2),k=smoothstep(.0,-1.,p.y);
vec3 c=mix(vec3(.030,.022,.13),vec3(.010,.030,.10),k);c+=vec3(.16,.035,.24)*smoothstep(.45,.95,m)+vec3(.0,.10,.16)*smoothstep(.5,1.,ns(w*2.+9.));
c*=.55+.75*max(0.,n.y*.35+n.z*.45+.45);
c+=vec3(1.,.93,.78)*(st(w,9.,.55)*1.1+st(w,17.,.6)*.6);c+=vec3(.7,.85,1.)*st(w+3.,5.,.72)*1.7;
float ct=mod(uT,11.)/1.5;if(ct<1.){float sd=floor(uT/11.);vec2 s=vec2(-1.5+h(vec2(sd,1.)),-.1-h(vec2(sd,2.))*.2),e=s+vec2(1.7,-.55),pp=mix(s,e,ct),d=normalize(e-s),r=q-pp;float al=-dot(r,d),ac=abs(dot(r,vec2(-d.y,d.x)));c+=vec3(1.,.95,.8)*2.2*smoothstep(.035*(1.-clamp(al/.6,0.,1.))+.006,0.,ac)*step(-.02,al)*smoothstep(.6,0.,al)*sin(ct*3.14);}
c+=vec3(.9,.75,.4)*smoothstep(.03,.0,abs(p.y+.9+sin(a*9.)*.012))*.55;
gl_FragColor=vec4(c,1.);}` });
const GL = ['#ff5f7f', '#ffb93c', '#4fd08a', '#4fa8ff', '#b06cff', '#ff8fd0'];
let SPOT; const spotMat = c => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { c: { value: new T.Color(c) }, uT: U.time, k: { value: Math.random() * 9 } }, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float uT,k;void main(){float d=length(v)*2.;float a=smoothstep(1.,.25,d)*(.34+.1*sin(uT*1.3+k));gl_FragColor=vec4(c*a,a);}' });
// Пятна света вокруг ног: по цвету на каждое стёклышко
function glass(h) { const g = new T.Group(), mats = SPOT ||= GL.map(spotMat), geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, m = new T.Mesh(geo, mats[i >> 1]), a = .5 + (i >> 1) * .42; m.position.set(s * (.7 + Math.sin(a) * 1.1), .07 + i * .012, -.9 - Math.cos(a * 1.3) * .9); m.scale.set(.95, 1, .7); m.rotation.y = i; m.renderOrder = 3; m.castShadow = false; g.add(m); } return () => { if (!g.parent) { if (!h.g.parent) return; h.g.add(g); } g.rotation.y = Math.sin(h.t * .6) * .1; g.scale.setScalar(1 + Math.sin(h.t * 1.1) * .05); }; }
// Домик-рюкзак: кто-то выглядывает в окошко и прячется
function peek(h) {
  const b = B(); b.ball('#d9b48a', .1, 0, 0, 0, { s: [1.1, 1, .9] }); for (const s of [-1, 1]) b.ball('#d9b48a', .05, s * .085, .09, 0, { s: [1, 1, .5] }).ball('#ffb3c7', .03, s * .085, .09, -.02).ball('#2c1d28', .016, s * .04, .012, -.088).ball('#ff9db0', .018, s * .066, -.025, -.078, { s: [1, .6, .5] }); b.ball('#5a3842', .014, 0, -.018, -.098);
  const g = new T.Group(); g.add(mesh(b)); const paw = B(); paw.cap('#d9b48a', .025, .08, 0, .04, 0); const p = mesh(paw); p.position.set(.1, -.05, -.05); g.add(p); h.body.add(g); let st = 2, k = 0;
  return dt => { st -= dt; if (st < -3.4) st = 4 + Math.random() * 5; k += ((st < 0 ? 1 : 0) - k) * Math.min(1, dt * 6); g.visible = k > .03; g.position.set(0, .6 + k * .05, -.92 - k * .24); g.rotation.y = k * Math.sin(h.t * 1.7) * .5; g.rotation.z = Math.sin(h.t * 2.3) * .08; p.rotation.z = st < -.8 && st > -2.6 ? -.5 + Math.sin(h.t * 12) * .5 : 0; };
}
// Весенние сапожки: за шагами вырастают цветы и тают через пару секунд
let FG; const flowers = () => FG ||= ['#ff9db6', '#fff', '#ffd76a', '#c9a8ff', '#8fd4ff'].map((c, k) => { const b = B(); b.cap('#6cc262', .03, .34, 0, .17, 0).ball('#8ecb5f', .09, .08, .12, 0, { s: [1.3, .3, .6], r: [0, 0, .5] }).ball('#8ecb5f', .09, -.08, .09, 0, { s: [1.3, .3, .6], r: [0, 0, -.5] }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.ball(c, .085, Math.cos(a) * .1, .42, Math.sin(a) * .1, { s: [1, .5, 1], lo: 1 }); } return b.ball(k === 2 ? '#ff9a42' : '#ffcf4d', .065, 0, .45, 0, { lo: 1 }).geo(); });
function bloom(h) {
  const L = [], w = V(), last = V(1e6); let n = 0, side = 1;
  const f = (dt, s) => { const P = h.g.parent; if (!P) return; h.g.getWorldPosition(w); const sc = h.g.scale.x; if (last.x > 1e5) last.copy(w);
    if (!s.air && !s.sit && (s.move || 0) > .2 && Math.hypot(w.x - last.x, w.z - last.z) > .42 * sc) { if (Math.hypot(w.x - last.x, w.z - last.z) < 3 * sc) { let q = L.find(q => q.t > 2.6); if (!q && L.length < 30) { q = { m: new T.Mesh(flowers()[0], CLAY) }; q.m.castShadow = false; L.push(q); } if (q) { const G = flowers(); q.m.geometry = G[n++ % G.length]; q.t = 0; q.s = (.75 + (n * 7 % 5) * .1) * sc; const r = h.g.rotation.y; side = -side; if (q.m.parent !== P) P.add(q.m); q.m.position.copy(P.worldToLocal(V(w.x + Math.cos(r) * .26 * side * sc - Math.sin(r) * .25 * sc, w.y - .03, w.z - Math.sin(r) * .26 * side * sc - Math.cos(r) * .25 * sc))); q.m.rotation.set(0, n * 2.4, 0); } } last.copy(w); } else if (s.air) last.copy(w);
    for (const q of L) { q.t += dt; const a = Math.min(1, q.t / .28), o = Math.max(0, Math.min(1, (2.6 - q.t) / .5)), e = a < 1 ? 1 - (1 - a) ** 3 * Math.cos(a * 5) : 1; q.m.visible = q.t < 2.6; if (q.m.visible) { q.m.scale.setScalar(Math.max(.001, e * o * q.s)); q.m.rotation.z = Math.sin(h.t * 2 + q.s * 20) * .08; } } };
  f.end = () => L.forEach(q => q.m.parent?.remove(q.m)); return f;
}
export function flair(h, wear) { const L = []; if (wear.back === 'glasswings') L.push(glass(h)); if (wear.back === 'housepack') L.push(peek(h)); if (wear.feet === 'springboots') L.push(bloom(h)); return L.length ? L : null; }
