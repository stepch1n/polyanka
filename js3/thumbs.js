// Картинки моделей для окон
import { T, Thumbs, instance } from './engine.js';
import { model } from './models.js';
import { free } from './actor.js';
import { armed } from './armed.js';
const mk = k => ({ obj: instance(model(k)), a: /^hs/.test(k) ? .35 : .5, e: /^hs/.test(k) ? .12 : .3, pad: 1.08 }), hero = (c, n) => { const h = armed(c); for (let i = 0; i < n; i++) h.pose(.03, { look: [0, 0] }); return h; };
Thumbs.free = free;
Thumbs.make = {
  m: k => mk(k), item: k => mk(k),
  hero: c => ({ obj: hero(c, 30).g, a: .3, e: .06, pad: .98 }),
  face: c => { const g = new T.Group(); g.add(hero(c, 20).body); return { obj: g, a: .25, e: .05, pad: 1 }; }
};
export { Thumbs };
