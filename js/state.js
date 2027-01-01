// Сохранение, подарок из ссылки, выдача призов
let G = null;       // подарок: {id,to,from,letter,prizes,quiz}
let S = null;       // прогресс
const FOODS = [['🍊', 'Мандарин', 6, 12], ['🍪', 'Печенье', 8, 15], ['☕', 'Какао', 10, 18], ['🥞', 'Блинчики', 16, 30], ['🍓', 'Клубника', 12, 22], ['🧀', 'Сырок', 9, 16], ['🍲', 'Супчик', 20, 38], ['🎂', 'Тортик', 35, 65]];
const fresh = () => ({ v: 1, char: null, name: '', coins: 80, inv: { bench: 1, lantern: 1 }, placed: [
  { u: 1, id: 'tent', x: 1240, y: 830, s: 1, f: 0 }, { u: 2, id: 'fir', x: 1480, y: 800, s: 1, f: 0 }, { u: 3, id: 'campfire', x: 1450, y: 990, s: 1, f: 0 }, { u: 4, id: 'firgreen', x: 1000, y: 770, s: 1.1, f: 0 }, { u: 5, id: 'fir', x: 1690, y: 900, s: .9, f: 0 }, { u: 6, id: 'stump', x: 1560, y: 1040, s: 1, f: 0 }, { u: 7, id: 'bush', x: 1080, y: 950, s: 1, f: 0 }, { u: 8, id: 'mailbox', x: 1120, y: 1090, s: 1, f: 0 }, { u: 9, id: 'path', x: 1240, y: 910, s: 1, f: 0 }, { u: 10, id: 'ice', x: 1700, y: 1250, s: 1, f: 0 }, { u: 11, id: 'lantern', x: 1380, y: 830, s: 1, f: 0 }, { u: 12, id: 'lantern', x: 1490, y: 1290, s: 1, f: 0 }, { u: 13, id: 'snowman', x: 940, y: 1130, s: 1, f: 0 }],
  closet: ['scarfred'], wear: {}, wins: {}, lossRow: {}, best: {}, top: {}, total: 0, since: 0, got: {}, used: [], big: 0, last: null, sat: 80, joy: 80, t: Date.now(), season: 'winter', night: 0, letter: 0, sound: 1, music: 1, uid: 14, x: 1330, y: 1000 });
const save = () => { S.t = Date.now(); Keep.write(); };
const trial = () => /^test-/.test(G?.id || ''), purse = () => trial() ? '∞' : S.coins;
async function loadAll() {
  const m = location.hash.match(/g=([\w-]+)/);
  let broken = false; Pair.link();
  if (m) try { G = await Codec.unpack(m[1]); if (!G || !Array.isArray(G.prizes)) throw 0; } catch { G = null; broken = true; }
  await Acc.ready(); if (G && !trial() && !Acc.may(G.id)) { G = null; history.replaceState(null, '', location.pathname + location.search); } // подарок другого аккаунта
  if (G && !trial()) store.set(Keep.giftKey(), G);
  if (!G) { G = store.get(Keep.giftKey()) || await Keep.get(Keep.giftKey()); if (!Array.isArray(G?.prizes) || !Acc.may(G.id)) G = null; }
  if (Acc.u && G && !trial()) Acc.owner(G.id, Acc.u);
  S = { ...fresh(), ...(Acc.may(G?.id || 'solo') && await Keep.read(Keep.key()) || {}) };
  await Acc.boot(); await Visit.load();
  S.placed = S.placed.filter(p => ITEMS[p.id]);
  if (trial()) Object.defineProperty(S, 'coins', { get: () => 999999, set() {}, enumerable: true }); // в пробной игре монеты не кончаются
  const h = (Date.now() - S.t) / 36e5; S.joy = clamp(S.joy - h * 2, 20, 100);
  Sound.level();
  return { broken, linked: !!m };
}
// Уровней тридцать. Сколько пройдено, помнит S.lv; у старых островов счёт начинается с прежних побед, но не дальше десятого
const LVN = 30, lvDone = id => Math.min(LVN, S.lv?.[id] ?? Math.min(S.wins[id] || 0, 9)), level = id => Math.min(LVN, lvDone(id) + 1);
const wonGames = () => GAME_LIST.filter(g => S.wins[g[0]]).length;
const placedCount = id => S.placed.filter(p => p.id === id).length + (window.Home?.count(id) || 0); // и на острове, и в домике
const freeCount = id => (S.inv[id] || 0);
const ownsAny = id => CLOTHES[id] ? S.closet.includes(id) : freeCount(id) + placedCount(id) > 0;
function gain(id) { if (CLOTHES[id]) { if (!S.closet.includes(id)) S.closet.push(id); } else S.inv[id] = (S.inv[id] || 0) + 1; }
const packOf = id => ITEMS[id]?.cat === 'tile' && ITEMS[id].p < 30 ? 4 : /^(fence|path|stones|bush|daisy|rose|violet|hedge)$/.test(id) ? 3 : 1; // мелочь выпадает стопкой

// Какие вещи прячутся в коробках у каждой игры
const POOLS = { organizer: 'furn', memory: 'pet', match3: 'cloth', catch: 'decor', snake: 'pet', jump: 'cloth', run: 'nature', sweet: 'furn', balloons: 'decor', simon: 'pet', odd: 'cloth', cake: 'furn', fishing: 'pet', tower: 'house', bubbles: 'decor', snowballs: 'nature', quiz: 'house', garland: 'decor', words: 'house', dance: 'cloth', sort: 'nature', clean: 'furn', cafe: 'pet', golf: 'nature', bricks: 'decor', flight: 'cloth', store: 'house', glow: 'pet', pack: 'decor', nono: 'furn', beam: 'nature', stars: 'house' };
const POOL_NAMES = { furn: 'мебель', pet: 'питомцы', cloth: 'одежда', decor: 'декор', nature: 'природа', house: 'домики' };
const EXTRA = { catch: ['tile', 'big'], balloons: ['big'], snowballs: ['tile'], tower: ['big'], sweet: ['big'], garland: ['tile'] };
const poolIds = p => p === 'cloth' ? Object.keys(CLOTHES).filter(i => !CLOTHES[i].uq) : Object.keys(ITEMS).filter(i => ITEMS[i].cat === p && !ITEMS[i].uq);
function rollThing(game) {
  const main = Math.random() < .75 ? pick([POOLS[game], POOLS[game], ...(EXTRA[game] || [])]) : pick([...Object.keys(POOL_NAMES), 'tile', 'big']);
  let ids = poolIds(main).filter(i => !ownsAny(i));
  if (!ids.length) ids = Object.keys({ ...ITEMS, ...CLOTHES }).filter(i => !ownsAny(i) && !thing(i).uq && ITEMS[i]?.cat !== 'craft');
  if (!ids.length) ids = Object.keys(ITEMS).filter(i => ITEMS[i].cat !== 'craft' && !ITEMS[i].uq);
  // Дорогие вещи попадаются чуть реже
  const w = ids.map(i => 1 / Math.sqrt(thing(i).p + 20)); let r = Math.random() * w.reduce((a, b) => a + b, 0);
  return ids[w.findIndex(x => (r -= x) <= 0)] || ids[0];
}
// ---------- Личные призы: всегда ровно один за раз ----------
const left = p => p.n > 0 ? p.n - (S.got[p.id] || 0) : Infinity;
const MILE = 16; // вехи главных призов не зависят от новых игр
const bigTotal = () => giftPrizes().filter(p => p.g === 'big' && !p.off).reduce((a, p) => a + (p.n || 1), 0);
const bigAt = i => Math.max(1, Math.round(MILE * (i + 1) / bigTotal()));
const nextBig = () => S.big < bigTotal() ? bigAt(S.big) : null;
function rollPersonal(game, first) {
  if (!allPrizes().length) return null;
  const give = p => { S.got[p.id] = (S.got[p.id] || 0) + 1; S.last = p.id; return p; };
  const nb = nextBig();
  if (nb && wonGames() >= nb) { const p = giftPrizes().find(p => p.g === 'big' && !p.off && (p.n || 1) > (S.got[p.id] || 0)); if (p) { S.big++; return give(p); } }
  const own = giftPrizes().find(p => p.g === game && !p.off && left(p) > 0 && (p.n > 0 || first));
  if (own) return give(own);
  S.since++;
  let pool = allPrizes().filter(p => p.g === 'pool' && !p.off && left(p) > 0); const [, , ch, lim] = CHANCE[Math.max(0, ...pool.map(p => p.w || 2))] || CHANCE[2];
  if (Math.random() > ch && S.since < lim) return null; // купоны редкие, но не реже раза в восемь побед, если второй игрок не выбрал иначе
  if (pool.length > 1) pool = pool.filter(p => p.id !== S.last);
  if (!pool.length) return null;
  S.since = 0;
  const w = pool.map(p => p.w ? CHANCE[p.w][1] : p.n > 0 ? left(p) : 3); let r = Math.random() * w.reduce((a, b) => a + b, 0);
  return give(pool[Math.max(0, w.findIndex(x => (r -= x) <= 0))]);
}
// За победу что-то одно: главный приз или купон, иначе вещь или монеты
function rollReward(game, first, base) {
  const p = rollPersonal(game, first); if (p) return { p };
  if (S.total <= 1 || Math.random() < .42) { const id = rollThing(game), n = packOf(id); for (let i = 0; i < n; i++) gain(id); return { id, n }; }
  const n = Meal.coins(Math.round((40 + base * 1.5) / 5) * 5); S.coins += n; return { n };
}
const usedCount = id => S.used.filter(u => u.id === id).length;
