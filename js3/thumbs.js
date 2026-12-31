// Картинки моделей для меню и купонов
import { T, Thumbs, instance, CLAY } from './engine.js';
import { model } from './models.js';
import { knitGeo } from './models3.js';
import { Hero, Pet, wearGroup, free } from './actor.js';
const D = n => window.eval(n), GI = { organizer: 'p_lipstick', memory: 'pet:kitten', match3: 'p_berry', catch: 'p_basket', snake: 'pet:duck', jump: 'p_cloud', run: 'p_sledge', sweet: 'p_cupcake', balloons: 'p_balloon', simon: 'c_music', odd: 'p_fish2', cake: 'p_cake', fishing: 'p_goldfish', tower: 'p_gift', bubbles: 'p_bauble', snowballs: 'snowman', quiz: 'p_heart', garland: 'paperlamps', words: 'p_book', dance: 'pet:crownlamb', sort: 'sortjar', clean: 'c_broom', cafe: 'p_cocoacup', golf: 'capshroom', bricks: 'p_ice', flight: 'hoop', store: 'p_crate', glow: 'slime', pack: 'p_giftbox', nono: 'nonoico', beam: 'p_sunny', stars: 'starico' };
const mk = k => ({ obj: instance(model(k)), a: /^c_|^p_(berry|heart|candy|star|moon|clover|balloon|gold|fish)|^i_/.test(k) ? .28 : .5, e: /^c_/.test(k) ? .22 : .3, pad: 1.08 }), pet = i => { const p = new Pet(i); p.pose(.01); return { obj: p.g, a: .5, e: .15 }; };
Thumbs.free = free;
Thumbs.make = {
  m: (k, ...a) => mk(k + ''), item: i => D('ITEMS')[i].cat === 'pet' ? pet(i) : mk(i), c: k => mk('c_' + k), game: g => GI[g].startsWith('pet:') ? pet(GI[g].slice(4)) : mk(GI[g]),
  cloth: k => { const [i, n] = k.split('~'), g = wearGroup(i, +n || 0), s = D('CLOTHES')[i].s; return { obj: g, a: s === 'back' || i === 'cape' ? 2.75 : s === 'feet' ? .7 : s === 'body' || s === 'face' || s === 'hand' ? .15 : .35, e: s === 'face' ? .05 : s === 'feet' ? .35 : .2, pad: 1.1 }; },
  hero: (id, w) => { const h = new Hero(id, w ? { [D('CLOTHES')[w].s]: w } : {}); for (let i = 0; i < 40; i++) h.pose(.03, { look: [0, 0], wave: 1 }); return { obj: h.g, a: .22, e: .08, pad: 1.05 }; },
  face: key => { const [id, ...w] = key.split('~'), wear = {}; w.forEach(v => { const [i, n] = v.split('.'); if (!D('CLOTHES')[i]) return; wear[D('CLOTHES')[i].s] = i; if (+n) (wear.dye ||= {})[i] = +n; }); const h = new Hero(id, wear); for (let i = 0; i < 30; i++) h.pose(.03, { look: [0, 0] }); const g = new T.Group(); g.add(h.head); return { obj: g, a: .25, e: .05, pad: 1 }; },
  wear: key => { const [id, ...w] = key.split('~'), wear = {}; w.forEach(v => { const [i, n] = v.split('.'); if (!D('CLOTHES')[i]) return; wear[D('CLOTHES')[i].s] = i; if (+n) (wear.dye ||= {})[i] = +n; }); const h = new Hero(id, wear); for (let i = 0; i < 30; i++) h.pose(.03, { look: [0, 0] }); return { obj: h.g, a: .3, e: .08, pad: 1.03 }; },
  knit: (k) => { const [a, c] = k.split('~'), g = new T.Group(); g.add(new T.Mesh(knitGeo(a, +c || 0), CLAY)); return { obj: g, a: .4, e: .25, pad: 1.15 }; },
  petk: k => { const [id, ...w] = k.split('~'), p = new Pet(id), kw = {}; w.map(v => v.replace('.', ':')).forEach(v => v && (kw[D('KNITS')[v.split(':')[0]][1]] = v)); p.wear(kw); p.pose(.01); return { obj: p.g, a: .45, e: .12 }; },
  npc: id => { const n = D('NPCS')[id]; if (n.pet) return pet(n.pet); const h = new Hero(n.ch, n.wear || {}); for (let i = 0; i < 30; i++) h.pose(.03, { look: [0, 0] }); const g = new T.Group(); g.add(h.body); return { obj: g, a: .25, e: .05, pad: 1 }; },
  me: () => { const S = D('S'), h = new Hero(S.char || 'bear', S.wear); for (let i = 0; i < 40; i++) h.pose(.03, { mood: 'happy', look: [0, 0] }); return { obj: h.g, a: .2, e: .1 }; }
};
export { Thumbs };
