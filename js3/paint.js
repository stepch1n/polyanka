// Рисунок материалов: булыжник, кладка, доски и мазки. Считается один раз при запуске в две картинки, потом шейдер только читает их
import * as T from '../vendor/three.js';
const { sin, floor, min, max, hypot } = Math, mx = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => min(b, max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const h2 = (x, y, s = 0) => { const q = sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - floor(q); };
// Таблица случайных чисел вместо синусов: вся подготовка занимает доли секунды
const TB = new Float32Array(4096); for (let i = 0, s = 77; i < 4096; i++) { s = s * 16807 % 2147483647; TB[i] = s / 2147483647; } const tb = (x, y, s) => TB[(x * 71 + y * 1013 + s * 331) & 4095];
const noise = (x, y, p, s) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = ((i % p) + p) % p, b = ((j % p) + p) % p, c = (a + 1) % p, d = (b + 1) % p; return mx(mx(tb(a, b, s), tb(c, b, s), u), mx(tb(a, d, s), tb(c, d, s), u), v); };
const fbm = (x, y, p, s) => noise(x, y, p, s) * .5 + noise(x * 2, y * 2, p * 2, s + 1) * .28 + noise(x * 4, y * 4, p * 4, s + 2) * .15 + noise(x * 8, y * 8, p * 8, s + 3) * .07;
const P1 = [], P2 = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { P1[i * 6 + j] = .15 + h2(i, j, 1) * .7; P2[i * 6 + j] = .15 + h2(i, j, 2) * .7; }
const cobble = (u, v) => { const X = u * 6, Y = v * 6, i = floor(X), j = floor(Y); let a = 9, b = 9, id = 0; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const I = (i + p + 6) % 6, J = (j + q + 6) % 6, k = I * 6 + J, d = hypot(i + p + P1[k] - X, j + q + P2[k] - Y); if (d < a) { b = a; a = d; id = I * 17 + J; } else if (d < b) b = d; } return [ss(.02, .24, b - a), h2(id, 4)]; };
const brick = (u, v) => { const w = (noise(u * 8, v * 8, 8, 3) - .5) * .09, y = v * 8 + w, j = floor(y), x = u * 4 + (j & 1) * .5 + w, i = floor(x), f = x - i, g = y - j, e = min(min(f, 1 - f) * 2, min(g, 1 - g)); return [ss(.03, .17, e), h2((i + 8) % 4 * 13 + (j + 8) % 8, 4)]; };
const plank = (u, v) => { const y = v * 4, j = floor(y), g = y - j, q = u + h2(j, 3) * .9, x = q % 1, e = min(min(g, 1 - g), min(x, 1 - x) * 5); return [ss(.01, .07, e) * (.7 + .3 * noise(u * 4 + j, v * 72, 72, 5)), h2(j, 4)]; };
let A, B; export const paintTex = () => { if (A) return [A, B]; const N = 512, a = new Uint8Array(N * N * 4), b = new Uint8Array(N * N * 4); for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) { const u = x / N, v = y / N, c = cobble(u, v), r = brick(u, v), p = plank(u, v); a[k] = c[0] * 255; a[k + 1] = r[0] * 255; a[k + 2] = p[0] * 255; a[k + 3] = fbm(u * 5, v * 5, 5, 7) * 255; b[k] = c[1] * 255; b[k + 1] = r[1] * 255; b[k + 2] = p[1] * 255; b[k + 3] = cl(noise(u * 9 + v * 6, v * 26 - u * 12, 1e9, 12) * .6 + fbm(u * 16, v * 16, 16, 4) * .4) * 255; }
  return [A, B] = [a, b].map(d => { const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }); };
// Номер материала кладётся в шероховатость вершины (2 и больше). Без номера рисунок угадывается по цвету, как у старых вещей
export const K = { cob: 2, brick: 3, plank: 4, roof: 5, cloth: 6, rock: 7, metal: 8, glass: 9, bark: 10 };
// gH: высота рисунка для рельефа, gE: прибавка к свечению (переплёт окна), gR: шероховатость
export const PAINT = `
uniform sampler2D uPA,uPB;float gH=.5,gE=1.,gR=-1.;
vec3 paint(vec3 c,vec3 o,vec3 n,float k,float rough,float sway){
  vec3 a=abs(n),dx=dFdx(o),dy=dFdy(o);vec2 uv,gx,gy;if(a.y>.72){uv=o.xz;gx=dx.xz;gy=dy.xz;}else if(a.x>a.z){uv=o.zy;gx=dx.zy;gy=dy.zy;}else{uv=o.xy;gx=dx.xy;gy=dy.xy;}
  float kd=rough>1.5?floor(rough+.5):0.;
  if(kd<.5&&sway<.05){vec3 s=sqrt(max(c,0.));float mx=max(s.r,max(s.g,s.b)),mn=min(s.r,min(s.g,s.b)),sat=(mx-mn)/(mx+.001);
    if(rough>.5&&s.r>s.g*1.1&&s.g>s.b*1.06&&sat>.24&&sat<.78&&mx<.9)kd=4.;else if(rough>.5&&sat<.26&&mx>.3&&mx<.88)kd=a.y>.72?2.:3.;else if(s.r>.5&&s.g<s.r*.72&&s.b<s.r*.8&&n.y>.2&&n.y<.95&&rough>.5)kd=5.;}
  float sc=kd==2.?.3:kd==3.?.4:kd==4.?.5:kd==6.?.9:.42;vec4 h=textureGrad(uPA,uv*sc,gx*sc,gy*sc),r=textureGrad(uPB,uv*sc,gx*sc,gy*sc);float br=r.a-.5;
  if(kd==2.||kd==3.||kd==4.){bool q=kd==2.,w=kd==4.;gH=q?h.r:w?h.b:h.g;float id=q?r.r:w?r.b:r.g,li=(.74+.4*gH)*(.8+.42*id)*(1.+br*.55);vec3 m=c*li*mix(vec3(.86,.88,1.12),vec3(1.1,1.02,.92),id);return mix(c*(.92+br*.3),mix(c*vec3(.2,.18,.3),m,smoothstep(.05,.55,gH)),k);}
  if(kd==5.){float rw=o.y/.34,j=floor(rw),x=(a.x>a.z?o.z:o.x)/.42+mod(j,2.)*.5,i=floor(x),f=fract(x),g=fract(rw);g=1.-g;float e=g-.22*4.*(f-.5)*(f-.5);gH=smoothstep(.02,.12,e)*(1.-.5*g)*smoothstep(.0,.07,min(f,1.-f));float id=h13(vec3(i,j,3.));return c*mix(1.,(.3+.9*gH)*(.75+.5*id),k)*(1.+br*.4);}
  if(kd==9.){vec2 q=abs(fract(vec2(uv.x+uv.y*.7,uv.x-uv.y*.7)*3.2)-.5);gE=mix(.75,smoothstep(.03,.08,min(q.x,q.y))*(.8+.5*h.a),k);return c;}
  if(kd==8.){gH=h.a;gR=.38;return c*(.72+.5*h.a)*(1.+br*.35);}
  if(kd==6.){gH=.5+.3*br;return c*(.86+.3*h.a)*(1.+br*.5);}
  if(kd==7.||kd==10.){gH=kd==7.?h.a:mix(h.b,h.a,.4);return mix(c*vec3(.3,.26,.42),c*(1.+br*.5),smoothstep(.1,.72,gH));}
  gH=.5;return c*(1.+(br*.62+(h.a-.5)*.24)*(.4+.6*k));}`;
export const BUMP = `{vec3 sp=-vViewPosition,sX=dFdx(sp),sY=dFdy(sp),R1=cross(sY,normal),R2=cross(normal,sX);float dt=dot(sX,R1)*faceDirection;vec2 dH=vec2(dFdx(gH),dFdy(gH))*.085*(1.-smoothstep(14.,34.,vViewPosition.z));normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*R1+dH.y*R2));}`;
