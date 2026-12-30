// Картинки моделей для меню и купонов
import { T, Thumbs, instance } from './engine.js';
import { model } from './models.js';
import { Hero, Pet, wearGroup } from './actor.js';
const D = n => window.eval(n), GI = { organizer: 'p_lipstick', memory: 'pet:kitten', match3: 'p_berry', catch: 'p_basket', snake: 'pet:duck', jump: 'p_cloud', run: 'p_sledge', sweet: 'p_cupcake', balloons: 'p_balloon', simon: 'c_music', odd: 'p_fish2', cake: 'p_cake', fishing: 'p_goldfish', tower: 'p_gift', bubbles: 'p_bauble', snowballs: 'snowman', quiz: 'p_heart' };
const mk = k => ({ obj: instance(model(k)), a: /^c_|^p_(berry|heart|candy|star|moon|clover|balloon|gold|fish)|^i_/.test(k) ? .28 : .5, e: /^c_/.test(k) ? .22 : .3, pad: 1.08 }), pet = i => { const p = new Pet(i); p.pose(.01); return { obj: p.g, a: .5, e: .15 }; };
Thumbs.make = {
  m: (k, ...a) => mk(k + ''), item: i => D('ITEMS')[i].cat === 'pet' ? pet(i) : mk(i), c: k => mk('c_' + k), game: g => GI[g].startsWith('pet:') ? pet(GI[g].slice(4)) : mk(GI[g]),
  cloth: i => { const g = wearGroup(i), s = D('CLOTHES')[i].s; return { obj: g, a: s === 'body' || s === 'face' ? .15 : .35, e: s === 'face' ? .05 : .2, pad: 1.1 }; },
  hero: (id, w) => { const h = new Hero(id, w ? { [D('CLOTHES')[w].s]: w } : {}); for (let i = 0; i < 40; i++) h.pose(.03, { look: [0, 0], wave: 1 }); return { obj: h.g, a: .22, e: .08, pad: 1.05 }; },
  face: key => { const [id, ...w] = key.split('~'), wear = {}; w.forEach(i => i && (wear[D('CLOTHES')[i].s] = i)); const h = new Hero(id, wear); for (let i = 0; i < 30; i++) h.pose(.03, { look: [0, 0] }); const g = new T.Group(); g.add(h.head); return { obj: g, a: .25, e: .05, pad: 1 }; },
  me: () => { const S = D('S'), h = new Hero(S.char || 'bear', S.wear); for (let i = 0; i < 40; i++) h.pose(.03, { mood: 'happy', look: [0, 0] }); return { obj: h.g, a: .2, e: .1 }; }
};
export { Thumbs };
