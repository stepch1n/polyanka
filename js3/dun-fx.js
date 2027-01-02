// Подземелье: краски умений. Пять общих форм (круг на полу, стена, взмах, луч, огонёк) и твёрдые шипы с камнями. Каждая форма рисуется за один вызов, сколько бы умений ни сработало
import { T, U, EZ, Q } from './engine.js';
const H2 = Math.PI / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), out = k => 1 - (1 - k) ** 3, C = new T.Color();
// Краска для света: на светлом полу пастель пропадает, поэтому цвет берём сочнее и чуть темнее
const TN = {}, tint = c => TN[c] ||= (() => { const q = new T.Color(c), h = q.getHSL({}); return h.s < .05 ? q : q.setHSL(h.h, Math.min(1, h.s * 1.15 + .1), h.l > .62 ? .62 + (h.l - .62) * .45 : h.l); })();
// Виды: ключ в коде, число в шейдере
const DISC = { ring: 0, rune: 1, crack: 2, rays: 3, swirl: 4, frost: 5, glow: 6, flower: 7, sound: 8, cone: 9, dust: 10, heal: 11, poison: 12, safe: 13 }, WALL = { shock: 0, light: 1, fire: 2, water: 3 }, BEAM = { zap: 0, ray: 1, trail: 2, water: 3, fire: 4, root: 5 }, ORB = { glow: 0, glint: 1, note: 2, flame: 3, leaf: 4, bubble: 5, plus: 6 };
const COMMON = `uniform float uT;varying vec2 p;varying vec4 vB,vC,vD;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float band(float d,float w){return exp(-d*d/(w*w));}`, END = `if(!(a>.004))discard;gl_FragColor=vec4(c,min(a,1.));
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a*1.12,gl_FragColor.a*.62);
}`;
const HEAD = `attribute vec4 iA,iB,iC,iD;uniform float uT;varying vec2 p;varying vec4 vB,vC,vD;\n`;
const V = {
  disc: HEAD + `void main(){vB=iB;vC=iC;vD=iD;p=position.xz;float s=sin(iA.w),k=cos(iA.w);vec2 q=vec2(p.x*k+p.y*s,-p.x*s+p.y*k)*iB.x;gl_Position=projectionMatrix*viewMatrix*vec4(iA.x+q.x,iA.y,iA.z+q.y,1.);}`,
  wall: HEAD + `void main(){vB=iB;vC=iC;vD=iD;p=uv;float a=uv.x*6.28318+iA.w,r=iB.x*(1.+iD.x*uv.y);float y=uv.y*iB.y;if(iB.z>2.5)y*=.8+.2*sin(a*9.+uT*7.)*sin(a*5.-uT*4.);gl_Position=projectionMatrix*viewMatrix*vec4(iA.x+sin(a)*r,iA.y+y,iA.z+cos(a)*r,1.);}`,
  arc: HEAD + `void main(){vB=iB;vC=iC;vD=iD;p=vec2(uv.x*2.-1.,uv.y);float a=iA.w+p.x*iB.y,r=iB.x*mix(iD.z,1.,uv.y);gl_Position=projectionMatrix*viewMatrix*vec4(iA.x+sin(a)*r,iA.y+p.x*iD.x+uv.y*iD.y,iA.z+cos(a)*r,1.);}`,
  beam: HEAD + `float h1(float n){return fract(sin(n*12.9898)*43758.5453);}void main(){vB=iB;vC=iC;vD=iD;p=vec2(uv.x,uv.y*2.-1.);vec3 A=iA.xyz,B=iB.xyz,d=B-A;vec3 q=A+d*uv.x;float L=length(d)+1e-4;if(iD.z>.5){q.y+=uv.y*iA.w*(iB.w>2.5&&iB.w<3.5?.85+.15*sin(uv.x*L*1.7+uT*6.):1.);}else{vec3 w=normalize(cross(d/L+vec3(0.,1e-4,0.),cameraPosition-q));if(iB.w<.5){float u=uv.x*12.,f=floor(u+.5),e=sin(uv.x*3.14159);float t=floor(uT*22.)+iD.y;q+=w*(h1(f+t*7.)-.5)*e*1.5;q.y+=(h1(f*3.+t)-.5)*e*1.1;}q+=w*p.y*iA.w*.5;}gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  orb: HEAD + `void main(){vB=iB;vC=iC;vD=iD;p=position.xy;float s=sin(iB.x),k=cos(iB.x);vec2 q=vec2(p.x*k-p.y*s,p.x*s+p.y*k)*iA.w;vec4 m=viewMatrix*vec4(iA.xyz,1.);m.xy+=q;m.z+=iA.w*.3;gl_Position=projectionMatrix*m;}`
};
const F = {
  disc: COMMON + `void main(){float r=length(p),a=0.,g=vB.z,A=atan(p.x,p.y+1e-5),k=vB.y;vec3 c=vC.rgb;if(r>1.)discard;
if(k<.5){float R=.12+.84*g,n=ns(vec2(A*5.,r*5.+vD.y));a=band(r-R,.045+.03*(1.-g))*1.2+smoothstep(R-.5,R,r)*step(r,R)*(.09+.26*n*n)+band(r-R*.72,.02)*.4;a*=1.-g*g;c=mix(c,vec3(1.),band(r-R,.022)*.7);}
else if(k<1.5){float t=A+uT*.5,n=max(3.,vB.w);a=band(r-.95,.014)+band(r-.79,.01);float s=floor((t/6.28318+1.)*n*4.),f=fract((t/6.28318+1.)*n*4.);a+=step(.82,r)*step(r,.92)*step(.3+.4*h1(s),abs(f-.5)*2.)*.75*step(.25,h1(s+3.));float q=6.28318/n;for(int i=0;i<2;i++){float b=mod((i>0?-t:t)+float(i)*q*.5,q)-q*.5;a+=band(r*cos(b)-.79*cos(q*.5),.011);}a+=band(r,.3)*.28+.07*(1.-r);a*=g;c=mix(c,vec3(1.),.25);}
else if(k<2.5){float n=9.+floor(vD.y*5.),u=(A/6.28318+.5)*n+ns(vec2(r*5.,vD.y*9.))*1.3,s=floor(u),d=abs(fract(u)-.5)*r*2.2,L=.55+.45*h1(s+vD.y*31.);a=smoothstep(.1*(1.-r/L),0.,d)*step(r,L);a+=smoothstep(.05,0.,abs(fract(r*3.+ns(p*4.+vD.y)*1.2)-.5)*.4)*.35*(1.-r);a=a*(1.-g)+band(r,.3)*.35*(1.-g)*(1.-g);c=mix(c,vec3(1.,.95,.8),band(r,.3)*.8);}
else if(k<3.5){float u=A*4.+vD.y*9.,n=h1(floor(u)),d=abs(fract(u)-.5)*2.,R=.25+.75*g*(.6+.4*n);a=(1.-d)*step(r,R)*smoothstep(0.,.25,r)*(.4+.6*n)*(1.-g);a+=band(r,.2)*(1.-g)*.9;c=mix(c,vec3(1.),(1.-r)*.6*(1.-g));}
else if(k<4.5){float s=sin(A*3.+log(r+.05)*7.+uT*7.),n=ns(p*6.+uT);a=smoothstep(.15,.95,s)*smoothstep(1.,.5,r)*(.3+.5*n)+band(r-.95,.02)*.6+band(r,.16)*.8;a*=g;c=mix(c,vec3(1.),band(r,.14)*.6);}
else if(k<5.5){float q=1.0472,b=abs(mod(A+vD.y,q)-q*.5);vec2 w=vec2(r*cos(b),r*sin(b));float R=min(1.,g*1.6),l=smoothstep(.022,0.,w.y)*step(r,R);for(float i=1.;i<4.;i++){vec2 o=w-vec2(i*.24,0.);o=vec2(o.x*.5+o.y*.866,-o.x*.866+o.y*.5);l+=smoothstep(.016,0.,abs(o.y))*step(0.,o.x)*step(o.x,.3-i*.05)*step(r,R);}a=l+.22*smoothstep(R,0.,r)*(.5+.5*ns(p*9.))+band(r-R*.96,.025);a*=smoothstep(1.,.6,g);c=mix(c,vec3(1.),.35);}
else if(k<6.5){a=(1.-r)*(1.-r)*g;}
else if(k<7.5){float f=abs(sin(A*3.+uT*.35)),R=.45+.5*f;a=band(r-R*.97,.03)+.3*smoothstep(R,R*.2,r)+band(r-.24,.02)*.7;a*=g;c=mix(c,vec3(1.,.97,.7),band(r,.2));}
else if(k<8.5){float s=fract(r*2.5-uT*1.1);a=(smoothstep(.0,.1,s)*smoothstep(.36,.1,s))*(1.-r)*.9+band(r-.96,.016)*.8;a*=g;}
else if(k<9.5){float d=vB.w-abs(A);if(d<0.)discard;float R=.2+.8*g;a=(band(r-R,.07)+step(r,R)*(.2+.5*ns(vec2(A*7.,r*6.-g*6.)))*r)*(1.-g);a*=smoothstep(0.,.12,d);c=mix(c,vec3(1.),band(r-R,.03)*.6);}
else if(k<10.5){float n=ns(p*4.+vD.y*7.)*.6+ns(p*9.-vD.y)*.4;a=smoothstep(.3,.8,n)*smoothstep(1.,.35,r)*g;}
else if(k<11.5){vec2 q=p*max(1.6,vB.x*.8)+vec2(0.,uT*.35),i=floor(q),f=abs(fract(q)-.5);float d=min(max(f.x-.1,f.y-.3),max(f.y-.1,f.x-.3)),s=smoothstep(.04,-.03,d)*(.45+.55*sin(uT*2.5+h2(i)*6.28)*.5+.3)*smoothstep(.98,.8,r);a=(s*1.1+band(r-.95,.025)*1.1+.13)*g;c=mix(c,vec3(1.),s*.3);}
else if(k<12.5){float w=.9+.07*sin(A*9.+uT*1.5)+.03*sin(A*17.-uT*2.),n=ns(p*3.+vec2(uT*.3,vD.y*9.)),o=0.;for(int j=0;j<2;j++){vec2 q=p*(3.2+float(j)*1.7)+vD.y*7.,i=floor(q);float h=h2(i+float(j)*9.),t=fract(uT*.5+h);vec2 f=fract(q)-.5-(vec2(h1(h*91.),h1(h*37.))-.5)*.4;o+=band(length(f)-.3*t,.05)*(1.-t);}a=(step(r,w)*(.5+.35*n)+band(r-w,.03)*.9+o*step(r,w-.05))*g;c=mix(mix(c*(.2+.3*n),vec3(.95,.6,1.),clamp(o*.9,0.,1.)),vec3(1.,.2,.45),band(r-w,.035));}
else{vec2 q=vec2(p.x,-p.y)*max(1.,vB.x*.62);float w=q.y>0.?.52:.52*sqrt(max(0.,1.-q.y*q.y/.6)),d=max(abs(q.x)-w,q.y-.5),s=smoothstep(.02,-.02,d),u=fract(r*1.6+uT*.9);a=(band(r-.94,.035)*1.3+.16+.3*smoothstep(.0,.25,u)*smoothstep(.5,.25,u)*smoothstep(.35,.6,r)+s*.45+band(d,.045)*.9)*g;c=mix(c,vec3(1.),band(r-.94,.03)*.6+band(d,.05)*.7);}
a*=vC.a;` + END,
  wall: COMMON + `void main(){float y=clamp(p.y,0.,1.),a,k=vB.z,g=vB.w,u=p.x*floor(vB.x*6.+6.);vec3 c=vC.rgb;
if(k<.5){a=pow(1.-y,2.2)*(.35+.65*ns(vec2(u,y*2.-g*3.)))*(1.-g);c=mix(c,vec3(1.),pow(1.-y,8.)*.6);}
else if(k<1.5){a=pow(1.-y,1.5)*(.25+.55*ns(vec2(u*1.5,y*1.2-uT*1.4)))*g;}
else if(k<2.5){float n=ns(vec2(u*1.3,y*3.-uT*4.))*.65+ns(vec2(u*3.,y*6.-uT*7.))*.35;a=smoothstep(y-.15,y+.35,n*(1.25-y*.3))*(1.-y*.6)*g;c=mix(c,vec3(1.,.95,.6),smoothstep(.55,0.,y)*.7);}
else{float n=ns(vec2(u*1.6,y*2.+uT*2.5));a=(.24+.4*n*n+band(y-.95,.1)*.9+band(y,.12)*.5)*g;c=mix(c,vec3(1.),band(y-.95,.1)*.8+n*n*.25);}
a*=vC.a;` + END,
  arc: COMMON + `void main(){float u=p.x*vD.w,v=clamp(p.y,0.,1.),g=vB.w,k=vB.z;vec3 c=vC.rgb;float s=mix(-1.3,1.25,g),d=u-s;float t=smoothstep(.0,-.12,d)*smoothstep(-1.5,-.05,d);float e=pow(v,2.2)*(1.-smoothstep(.93,1.,v));float a;
if(k<.5){a=t*(e*1.3+.25*pow(v,1.)*ns(vec2(u*3.,v*14.)))*smoothstep(1.,.85,abs(p.x));c=mix(c,vec3(1.),e*t*.75);}
else{float R=.1+.95*g,w=abs(fract((v-R)*3.)-.5);a=smoothstep(.3,.5,w)*step(v,R)*smoothstep(R-.75,R,v)*(1.-g)*smoothstep(1.,.75,abs(p.x));c=mix(c,vec3(1.),.35);}
a*=vC.a;` + END,
  beam: COMMON + `void main(){float u=p.x,v=abs(p.y),k=vB.w,g=vD.x,a;vec3 c=vC.rgb;
if(k<.5){a=band(v,.1)*1.3+band(v,.42)*.42;a*=g;c=mix(c,vec3(1.),band(v,.14));}
else if(k<1.5){float n=ns(vec2(u*14.-uT*9.,p.y*2.+vD.y));a=(band(v,.26)*1.1+band(v,.6)*.45*(.4+n))*smoothstep(0.,.04,u)*smoothstep(1.,.93,u)*g;c=mix(c,vec3(1.),band(v,.24)*.85);}
else if(k<2.5){a=band(v,.5)*u*u*smoothstep(1.,.97,u)*g;c=mix(c,vec3(1.),band(v,.2)*u*.6);}
else{float y=clamp(p.y*.5+.5,0.,1.),L=vD.w;if(k<3.5){float n=ns(vec2(u*L*1.6,y*2.+uT*2.6));a=(.3+.45*n*n+band(y-.93,.1)+band(y,.1)*.5)*g;c=mix(c,vec3(1.),band(y-.93,.1)*.8+n*n*.3);}
else if(k<4.5){float n=ns(vec2(u*L*1.3,y*3.-uT*4.))*.65+ns(vec2(u*L*3.,y*6.-uT*7.))*.35;a=smoothstep(y-.15,y+.35,n*(1.25-y*.3))*(1.-y*.6)*g;c=mix(c,vec3(1.,.95,.6),smoothstep(.55,0.,y)*.7);}
else{a=pow(1.-y,2.)*(.3+.6*ns(vec2(u*L*2.,y*2.-uT*2.)))*g;}float ed=min(u,1.-u)*L;a*=smoothstep(0.,.9,ed-.5*y);}
a*=vC.a;` + END,
  orb: COMMON + `void main(){float r=length(p),k=vB.y,a;vec3 c=vC.rgb;if(r>1.)discard;
if(k<.5){a=band(r,.24)*1.5+band(r,.5)*.5*(1.-r);c=mix(c,vec3(1.),band(r,.2));}
else if(k<1.5){vec2 q=abs(p);a=exp(-q.x*q.y*90.)*(1.-r)*(1.-r)*1.5+band(r,.12);c=mix(c,vec3(1.),band(r,.18));}
else if(k<2.5){vec2 q=p*1.15;float d=length((q-vec2(-.22,-.48))*vec2(.85,1.15))-.24;d=min(d,max(abs(q.x-.02)-.055,abs(q.y-.08)-.56));d=min(d,max(abs(q.x-.2)-.2,abs(q.y-.5+(q.x)*.45)-.11));a=smoothstep(.04,-.02,d)+.45*exp(-max(d,0.)*7.)*(1.-r);c=mix(c,vec3(1.),smoothstep(.02,-.05,d)*.6);}
else if(k<3.5){float y=p.y*.5+.5,w=.42*sqrt(max(y+.02,0.))*(1.-y)*2.2,x=abs(p.x+sin(uT*11.+vB.z*9.+p.y*4.)*.1*y);a=smoothstep(w,w*.3,x)*smoothstep(0.,.1,y)*1.1;c=mix(c,vec3(1.,.96,.65),smoothstep(w*.7,0.,x)*(1.-y));}
else if(k<4.5){float w=.42*cos(p.y*1.57);a=smoothstep(w,w-.1,abs(p.x))*.95;c*=.75+.5*smoothstep(.06,0.,abs(p.x));}
else if(k<5.5){a=band(r-.85,.07)+band(length(p-vec2(-.35,.4)),.12)+.12;}
else{vec2 q=abs(p);float d=min(max(q.x-.2,q.y-.62),max(q.y-.2,q.x-.62));a=smoothstep(.04,-.04,d)*1.1+.5*exp(-max(d,0.)*9.)*(1.-r);c=mix(c,vec3(1.),smoothstep(.0,-.14,d)*.8);}
a*=vC.a;` + END
};
class Layer {
  constructor(sc, g, v, f, n, ord) { const q = this.g = new T.InstancedBufferGeometry(); q.index = g.index; q.attributes.position = g.attributes.position; if (g.attributes.uv) q.attributes.uv = g.attributes.uv; this.a = ['iA', 'iB', 'iC', 'iD'].map(k => { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); q.setAttribute(k, a); return a; }); q.instanceCount = 0; this.max = n; this.n = 0; const m = this.m = new T.Mesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, /* светится, но и прикрывает светлый пол: иначе на нём всё белое */ side: T.DoubleSide, uniforms: { uT: U.time }, vertexShader: v, fragmentShader: f })); m.frustumCulled = false; m.renderOrder = ord; sc.add(m); }
  add(a0, a1, a2, a3, b0, b1, b2, b3, col, al, d0 = 0, d1 = 0, d2 = 0, d3 = 0, k = 1.25) { if (this.n >= this.max || al <= .003) return; const i = this.n++ * 4, [A, B, E, D] = this.a; A.array[i] = a0; A.array[i + 1] = a1; A.array[i + 2] = a2; A.array[i + 3] = a3; B.array[i] = b0; B.array[i + 1] = b1; B.array[i + 2] = b2; B.array[i + 3] = b3; const C = tint(col); E.array[i] = C.r * k; E.array[i + 1] = C.g * k; E.array[i + 2] = C.b * k; E.array[i + 3] = al; D.array[i] = d0; D.array[i + 1] = d1; D.array[i + 2] = d2; D.array[i + 3] = d3; }
  end() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) for (const a of this.a) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } this.n = 0; }
}
export class Vfx {
  constructor(scene, gy) {
    this.gy = gy; this.L = []; const n = Q ? 1 : .6, N = v => Math.round(v * n);
    this.D = new Layer(scene, new T.PlaneGeometry(2, 2).rotateX(-H2), V.disc, F.disc, N(70), 5); this.W = new Layer(scene, new T.CylinderGeometry(1, 1, 1, EZ ? 28 : 44, 4, true), V.wall, F.wall, N(40), 6); this.A = new Layer(scene, new T.PlaneGeometry(1, 1, 26, 2), V.arc, F.arc, N(36), 7); this.B = new Layer(scene, new T.PlaneGeometry(1, 1, 24, 2), V.beam, F.beam, N(110), 7); this.O = new Layer(scene, new T.PlaneGeometry(2, 2), V.orb, F.orb, N(300), 8);
    const solid = (g, n) => { const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .55, metalness: 0, flatShading: true }), n); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, C.set('#fff')); m.castShadow = Q > 2; scene.add(m); return m; };
    this.S = solid(new T.ConeGeometry(.5, 1, 5).translate(0, .5, 0), 170); this.R = solid(new T.IcosahedronGeometry(.5, 0), 80); this.sn = this.rn = 0; this.m4 = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); this.v1 = new T.Vector3(); this.v2 = new T.Vector3();
  }
  // ---------- Сразу на один кадр: для того, что держится, пока держится умение ----------
  disc(k, x, y, z, r, c, a = 1, o = {}) { this.D.add(x, y + .12, z, o.rot || 0, r, DISC[k], o.g ?? 1, o.n ?? 6, c, a, 0, o.seed || 0, 0, 0, o.k); }
  wall(k, x, y, z, r, h, c, a = 1, o = {}) { this.W.add(x, y, z, o.rot || 0, r, h, WALL[k], o.g ?? 1, c, a, o.fl || 0, 0, 0, 0, o.k); }
  arc(x, y, z, an, r, w, c, g, o = {}) { this.A.add(x, y, z, an, r, w, o.sound ? 1 : 0, g, c, o.a ?? 1, o.tilt || 0, o.up || 0, o.in ?? .35, o.dir || 1, o.k); }
  beam(k, a, b, w, c, al = 1, o = {}) { const v = k === 'water' || k === 'fire' || k === 'root'; this.B.add(a[0], a[1], a[2], w, b[0], b[1], b[2], BEAM[k], c, al, o.g ?? 1, o.seed || 0, v ? 1 : 0, v ? Math.hypot(b[0] - a[0], b[2] - a[2]) : 0, o.k); }
  orb(k, x, y, z, s, c, a = 1, rot = 0, o = {}) { this.O.add(x, y, z, s, rot, ORB[k], o.seed || 0, 0, c, a, 0, 0, 0, 0, o.k); }
  // Шип и камень: твёрдые, со светом и тенью
  spike(x, y, z, w, h, c, ax = 0, az = 0) { if (this.sn >= 170 || h < .02) return; this.S.setMatrixAt(this.sn, this.m4.compose(this.v1.set(x, y, z), this.q.setFromEuler(this.e.set(ax, x * 3 + z, az)), this.v2.set(w, h, w))); this.S.setColorAt(this.sn++, C.set(c)); }
  rock(x, y, z, s, c, r = 0) { if (this.rn >= 80) return; this.R.setMatrixAt(this.rn, this.m4.compose(this.v1.set(x, y, z), this.q.setFromEuler(this.e.set(r, r * 1.3 + x, 0)), this.v2.set(s, s * .8, s))); this.R.setColorAt(this.rn++, C.set(c)); }
  // ---------- Вспышки со своим временем: f(доля, секунды) рисует кадр ----------
  go(T, f, wait = 0) { if (this.L.length < 160) this.L.push({ T, f, t: -wait }); }
  ring(x, z, r, c, o = {}) { const y = this.gy(x, z), T = o.T || .55, s = Math.random(); this.go(T, k => { const g = out(k); this.disc('ring', x, y, z, r * 1.04, c, r > 11 ? .55 : 1, { g, seed: s }); if (!o.flat) this.wall('shock', x, y, z, r * (.12 + .84 * g), (o.h || Math.min(2.4, .5 + r * .22)) * (1 - k * .4), c, .75, { g: k, fl: .15 }); }, o.wait); }
  rune(x, z, r, c, o = {}) { const y = this.gy(x, z), T = o.T || .8; this.go(T, k => this.disc('rune', x, y, z, r * (.75 + .25 * out(Math.min(1, k * 4))), c, o.a || .9, { g: Math.min(1, k * 6) * (1 - k * k), n: o.n || 6, rot: k * 1.4 }), o.wait); }
  crack(x, z, r, c, o = {}) { const y = this.gy(x, z), s = Math.random(), a = rnd(0, TAU); this.go(o.T || 1.1, k => this.disc('crack', x, y, z, r, c, 1.2, { g: k * k, seed: s, rot: a }), o.wait); }
  rays(x, z, r, c, o = {}) { const y = this.gy(x, z), s = Math.random(); this.go(o.T || .4, k => this.disc('rays', x, y + .05, z, r, c, 1.1, { g: out(k), seed: s }), o.wait); }
  frost(x, z, r, c = '#a8e4ff', o = {}) { const y = this.gy(x, z), s = Math.random(); this.go(o.T || 1, k => this.disc('frost', x, y, z, r, c, .9, { g: k, seed: s }), o.wait); }
  light(x, z, r, h, c, o = {}) { const y = this.gy(x, z); this.go(o.T || .7, k => { const a = Math.min(1, k * 7) * (1 - k); this.wall('light', x, y, z, r * (1 - k * .3), h * (.6 + .4 * out(k)), c, a * 1.3, { fl: -.1 }); this.disc('glow', x, y, z, r * 1.7, c, a); }, o.wait); }
  fire(x, z, r, h, c = '#ff8a3a', o = {}) { const y = this.gy(x, z); this.go(o.T || .7, k => { this.wall('fire', x, y, z, r * (.6 + .4 * out(k)), h * (1 - k * .5), c, 1, { g: 1 - k * k, fl: .1 }); this.disc('glow', x, y, z, r * 1.5, c, 1 - k); }, o.wait); }
  splash(x, z, r, h, c = '#6fd0ff', o = {}) { const y = this.gy(x, z); this.go(o.T || .7, k => this.wall('water', x, y, z, r * (.35 + .65 * out(k)), h * sin(Math.min(1, k * 1.15) * Math.PI), c, 1 - k * .5, { fl: .18 }), o.wait); }
  zap(a, b, c, o = {}) { const s = Math.random() * 99; this.go(o.T || .26, k => this.beam('zap', a, b, (o.w || 1.1) * (1 - k * .5), c, 1 - k * k, { seed: s }), o.wait); }
  // Взмах: p чей, он едет вместе с героем
  slash(p, r, w, c, o = {}) { const a = p.a, h = o.y ?? .95; this.go(o.T || .26, k => this.arc(p.x, this.gy(p.x, p.z) + h, p.z, a, r, w, c, out(k), { a: 1 - k * k * k * .6, tilt: o.tilt ?? .35, up: .1, dir: o.dir || 1, in: o.in ?? .3, sound: o.sound }), o.wait); }
  // Шипы лезут из земли по списку точек, стоят и уходят обратно
  grow(P, o = {}) { const T = o.T || 1.1, L = P.map(([x, z, w = 0]) => ({ x, z, w, y: this.gy(x, z) - .1, h: (o.h || 1.3) * rnd(.7, 1.15), s: (o.s || .5) * rnd(.8, 1.2), c: o.c[Math.floor(Math.random() * o.c.length)], ax: rnd(-.3, .3), az: rnd(-.3, .3) })); this.go(T, (k, t) => { for (const p of L) { const u = t - p.w; if (u < 0) continue; const q = u < .1 ? out(u / .1) * 1.15 : Math.min(1, 1.15 - (u - .1)) * cl((T - t) / .25, 0, 1); this.spike(p.x, p.y, p.z, p.s, p.h * q, p.c, p.ax, p.az); } }); }
  // Камни разлетаются и падают
  rocks(x, z, n, r, o = {}) { const y = this.gy(x, z), L = Array.from({ length: n }, () => { const a = rnd(0, TAU), v = rnd(.4, 1) * r; return { a, v, h: rnd(3, 7) * (o.up || 1), s: rnd(.16, .42) * (o.s || 1), r: rnd(-9, 9) }; }), c = o.c || ['#8a7f9c', '#6f6684', '#a79bb8']; this.go(.8, (k, t) => L.forEach((p, i) => this.rock(x + sin(p.a) * p.v * out(k), y + Math.max(.05, p.h * t - 9 * t * t), z + cos(p.a) * p.v * out(k), p.s * (1 - k * k), c[i % c.length], p.r * t)), o.wait); }
  // Знаки летят вверх: ноты, листья, огоньки
  rise(k, x, z, n, r, c, o = {}) { const y = this.gy(x, z), L = Array.from({ length: n }, () => ({ a: rnd(0, TAU), d: Math.sqrt(Math.random()) * r, v: rnd(1.2, 2.8), s: rnd(.22, .42) * (o.s || 1), w: rnd(0, .35), c: Array.isArray(c) ? c[Math.floor(Math.random() * c.length)] : c, q: rnd(-.5, .5) })); this.go(o.T || 1.2, (q, t) => { for (const p of L) { const u = t - p.w; if (u > 0) this.orb(k, x + sin(p.a) * p.d + sin(u * 4 + p.a) * .2, y + .4 + p.v * u, z + cos(p.a) * p.d, p.s * Math.min(1, u * 6), p.c, 1 - q, p.q + (o.spin || 0) * u, { seed: p.a }); } }, o.wait); }
  tick(dt) { for (const e of this.L) { e.t += dt; if (e.t >= 0 && e.t < e.T) e.f(e.t / e.T, e.t); } this.L = this.L.filter(e => e.t < e.T); for (const l of [this.D, this.W, this.A, this.B, this.O]) l.end(); for (const [m, n] of [[this.S, this.sn], [this.R, this.rn]]) { m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } } this.sn = this.rn = 0; }
}
