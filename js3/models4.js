// Модели вылазок, рыбалки, коллекций и новых мест
import { PAL as C } from './engine.js';
import { M } from './models.js';
import { WEAR } from './actor.js';
export const D = (id, f) => M[id] = (b, x, y, z, s, ...a) => f(b, ...a); const TAU = Math.PI * 2;
export const ring = (n, f) => { for (let i = 0; i < n; i++) f(i / n * TAU, i); };
D('p_snowflake', b => { ring(6, a => { b.at(0, 0, 0, { r: [0, 0, a] }, b => b.cap('#d8f2ff', .055, .62, 0, .36, 0, { g: 1.1, q: .1 }).cap('#fff', .045, .2, .11, .52, 0, { r: [0, 0, -.8], g: 1.1 }).cap('#fff', .045, .2, -.11, .52, 0, { r: [0, 0, .8], g: 1.1 })); }); b.ball('#fff', .14, 0, 0, 0, { g: 1.4, s: [1, 1, .6] }); });
const face = (b, open) => { b.ball('#a79fc6', 1, 0, .75, 0, { s: [1.05, .95, .95], c2: '#8f88b8' }); ring(8, a => b.ball('#b9b0d2', .28, Math.cos(a) * .92, .1, Math.sin(a) * .88, { lo: 1 })); b.ball('#c0a5d0', .22, 0, .75, .95).ball('#ff9db6', .17, .55, .6, .74, { s: [1, .6, .5] }).ball('#ff9db6', .17, -.55, .6, .74, { s: [1, .6, .5] }).tor('#5b5488', .12, .025, 0, .5, .94, { arc: Math.PI, r: [0, 0, Math.PI] }); for (const s of [-1, 1]) if (open) b.ball('#2c1d48', .15, s * .36, .92, .82, { s: [.9, 1.1, .5], q: .05 }).ball('#fff', .05, s * .36 + .04, .98, .9, { g: 1 }); else b.tor('#4b4478', .14, .025, s * .36, .92, .85, { arc: Math.PI, r: [-.2, s * .3, Math.PI] }); };
const cap = (b, y, k) => { b.lathe('#e8454f', [[.98, 0], [1, .22], [.88, .5], [.58, .78], [.24, .92], [0, .95]].map(p => [p[0] * k, p[1] * k]), 0, y, 0, { q: .95 }).tor('#fff6ea', .97 * k, .14 * k, 0, y + .06 * k, 0, { r: [Math.PI / 2, 0, 0], q: .95 }); ring(6, a => b.heart('#fff6ea', .11 * k, Math.sin(a) * .97 * k, y + .38 * k, Math.cos(a) * .97 * k, { r: [-.2, a, 0] })); for (let i = 0; i < 24; i++) { const v = 1 - i / 12 - .04, r = Math.sqrt(1 - v * v), a = i * 2.4; b.ball(i % 3 ? '#fff' : '#ffe3ea', .11 * k, Math.cos(a) * r * .18 * k, y + (1.1 + v * .18) * k, Math.sin(a) * r * .18 * k, { lo: 1 }); } };
D('p_mount', b => { face(b, 1); cap(b, 1.3, .86); });
D('sleepgiant', b => { face(b, 0); cap(b, 1.28, .88); b.cone('#3fa07f', .2, .5, 1.05, 0, .55).cone('#4bb08c', .16, .42, -1.1, 0, .4); });
WEAR.gianthat = b => cap(b, .36, .66);
