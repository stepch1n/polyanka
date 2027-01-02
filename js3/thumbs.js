// Картинки моделей для меню и купонов
import { T, Thumbs, instance, CLAY } from './engine.js';
import { model } from './models.js';
import { knitGeo } from './models3.js';
import { Hero, Pet, wearGroup, free } from './actor.js';
const D = n => window.eval(n), GI = { organizer: 'p_lipstick', memory: 'pet:kitten', match3: 'p_berry', catch: 'p_basket', snake: 'pet:duck', jump: 'p_cloud', run: 'p_sledge', sweet: 'p_cupcake', balloons: 'p_balloon', simon: 'c_music', odd: 'p_fish2', cake: 'p_cake', fishing: 'p_goldfish', tower: 'p_gift', bubbles: 'p_bauble', snowballs: 'snowman', quiz: 'p_heart', garland: 'paperlamps', words: 'p_book', dance: 'pet:crownlamb', sort: 'sortjar', clean: 'c_broom', cafe: 'p_cocoacup', golf: 'capshroom', bricks: 'p_ice', flight: 'hoop', store: 'p_crate', glow: 'slime', pack: 'p_giftbox', nono: 'nonoico', beam: 'p_sunny', stars: 'starico' };
// Открытка из альбома воспоминаний: герои на круглой полянке и вещь того дня
const POSE = { wave: { wave: 1, mood: 'ok' }, happy: { mood: 'happy' }, dance: { dance: 1, mood: 'happy0' }, hold: { hold: 1, mood: 'happy0' }, hug: { arms: [-.9, .75], mood: 'happy0' } };
export const postcard = q => {
  const g = new T.Group(), base = instance(model('mem_base', q.bg)), two = !!q.pal, [t, ...a] = q.pic.split(':'), th = Thumbs.make[t](...a).obj, box = new T.Box3().setFromObject(th), z = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()), s = (q.big ? 4.4 : two ? 2 : 2.2) / Math.max(z.x, z.y, z.z), o = new T.Group(); th.position.set(-c.x, -box.min.y, -c.z); o.add(th); o.scale.setScalar(s);
  if (q.big) o.position.set(two ? 0 : .9, 0, -1.7); else if (two) o.position.set(0, 1.9, -1.15); else o.position.set(1.35, .35, .1); if (!q.big) o.rotation.y = -.25;
  const H = [[q.me, two ? -1.05 : q.big ? -1.3 : -1.1, .3], ...(two ? [[q.pal, 1.05, -.3]] : [])].map(([[id, w], x, r]) => { const h = new Hero(id, w || {}); h.g.position.set(x, 0, .55); h.g.rotation.y = q.pose === 'hug' && two ? r * 3.2 : r; g.add(h.g); return h; }); g.add(base, o);
  return { g, o, tick(dt, t) { H.forEach((h, i) => h.pose(dt, { look: [0, 0], ...POSE[q.pose], ...(q.pose === 'wave' && i ? { wave: 0, mood: 'happy0' } : {}) })); if (!q.big) { o.position.y += ((two ? 1.9 : .35) + Math.sin(t * 1.8) * .07 - o.position.y) * .2; o.rotation.y = -.25 + Math.sin(t * .9) * .3; } }, free: () => H.forEach(h => free(h.g)) };
};
const mk = k => ({ obj: instance(model(k)), a: /^c_|^p_(berry|heart|candy|star|moon|clover|balloon|gold|fish)|^i_/.test(k) ? .28 : .5, e: /^c_/.test(k) ? .22 : .3, pad: 1.08 }), pet = i => { const p = new Pet(i); p.pose(.01); return { obj: p.g, a: .5, e: .15 }; };
Thumbs.free = free;
Thumbs.make = {
  mem: k => { const q = postcard(D('Mem').shot(k)); for (let i = 0; i < 40; i++) q.tick(.03, 0); return { obj: q.g, a: .12, e: .16, pad: .88, px: 400, un: q.free }; },
  m: (k, ...a) => mk(k + ''), item: i => D('ITEMS')[i].cat === 'pet' ? pet(i) : mk(i), c: k => mk('c_' + k), game: g => GI[g].startsWith('pet:') ? pet(GI[g].slice(4)) : mk(GI[g]),
  gl: k => ({ obj: window.GloryIsle.pic(k), a: .3, e: .16, pad: 1.05 }),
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
