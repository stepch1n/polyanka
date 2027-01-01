const RANKS = ['Wooden', 'Bronze', 'Silver', 'Gold', 'Rainbow'], RANKPAY = [15, 30, 60, 120, 250];
const keysOf = o => Object.keys(o || {}).length, petLv = () => Math.max(0, ...S.placed.map(p => p.lv || 0)), petKinds = () => Object.keys(ITEMS).filter(i => ITEMS[i].cat === 'pet' && owned(i)).length;
const MEDALS = [
  ['v1', 'First flight', 'Visit someone\'s island', 0, 'airship', 1, () => keysOf(S.ms?.v)],
  ['v10', 'Traveller', 'Visit 10 other islands', 2, 'airship', 10, () => keysOf(S.ms?.v)],
  ['v30', 'Airship captain', 'Visit 30 other islands', 3, 'airship', 30, () => keysOf(S.ms?.v)],
  ['r1', 'Kind eye', 'Rate someone\'s island', 0, 'p_star', 1, () => keysOf(S.ms?.r)],
  ['r10', 'Beauty expert', 'Rate 10 other islands', 2, 'p_star', 10, () => keysOf(S.ms?.r)],
  ['r30', 'Head judge', 'Rate 30 other islands', 3, 'p_star', 30, () => keysOf(S.ms?.r)],
  ['hi', 'Life of the party', 'Show 10 emotes to other players', 1, 'p_heart', 10, () => S.ms?.h || 0],
  ['open', 'Open doors', 'Open your island to guests', 0, 'p_house', 1, () => S.open ? 1 : 0],
  ['rt5', 'Beloved island', 'Get 5 ratings in a month', 2, 'p_gift', 5, () => S.ms?.rt || 0],
  ['top', 'Among the best', 'Reach the list of the month\'s most beautiful islands', 4, 'item:topstar', 1, () => Object.values(S.md || {}).some(v => v > 0) ? 1 : 0],
  ['g1', 'First win', 'Win a mini-game', 0, 'i_games', 1, () => wonGames()],
  ['g10', 'Jack of all paws', 'Win 10 different mini-games', 1, 'i_games', 10, () => wonGames()],
  ['gall', 'Meadow champion', 'Win every mini-game', 3, 'p_crown', GAME_LIST.length, () => wonGames()],
  ['lv10', 'Level ten', 'Finish 10 levels of one mini-game', 2, 'c_gold', 10, () => Math.max(0, ...GAME_LIST.map(g => S.wins[g[0]] || 0))],
  ['t50', 'Fifty wins', 'Win 50 times', 1, 'p_clover', 50, () => S.total],
  ['t200', 'Two hundred wins', 'Win 200 times', 3, 'p_clover', 200, () => S.total],
  ['e1', 'Non-stop', 'Set a record in endless mode', 0, 'p_balloon', 1, () => keysOf(S.top)],
  ['e10', 'Marathoner', 'Set records in 10 endless games', 2, 'p_balloon', 10, () => keysOf(S.top)],
  ['see', 'Island expert', 'Find every place on the map', 1, 'p_map', PLACES.filter(p => !p.hide).length, () => PLACES.filter(p => !p.hide && isl('seen')[p.id]).length],
  ['c10', 'Keen ear', 'Collect 10 bells', 1, 'chime', 10, () => cnt('ch')],
  ['call', 'Full chime', 'Collect every bell', 3, 'chime', () => World.isle?.chimes.length || 48, () => cnt('ch')],
  ['pk', 'Above it all', 'Finish every parkour', 3, 'flagpost', Object.keys(PARKOUR).length, () => cnt('pk')],
  ['bon', 'Keeper of the fire', 'Light every bonfire', 2, 'item:swordfire', FIRES.length, () => cnt('bon')],
  ['sec', 'Keeper of secrets', 'Uncover every island secret', 3, 'item:owlstat', SECRETS.length, () => cnt('sec')],
  ['won', 'Wonders of the world', 'Build every wonder', 3, 'ferris', WONDERS.length, () => WONDERS.filter(w => isl('won')[w[0]]).length],
  ['p30', 'Cosy home', 'Place 30 items on the island', 0, 'item:bench', 30, () => S.placed.length],
  ['p100', 'Architect', 'Place 100 items on the island', 2, 'item:gazebo', 100, () => S.placed.length],
  ['z5', 'Friend of animals', 'Have 5 different pets', 1, 'item:kitten', 5, petKinds],
  ['z20', 'Big family', 'Have 20 different pets', 2, 'item:puppy', 20, petKinds],
  ['pl', 'Best friends', 'Raise a pet to level 10', 2, 'item:rabbit', 10, petLv],
  ['f1', 'First catch', 'Catch a fish', 0, 'fi_okun', 1, () => keysOf(isl('fish'))],
  ['f100', 'Patient angler', 'Catch 100 fish', 2, 'fi_losos', 100, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0)],
  ['fall', 'Fishing legend', 'Catch every kind of fish', 3, 'fi_kotosh', Object.values(FISH).filter(f => f.r && f.r < 5).length, () => Object.values(FISH).filter(f => f.r && f.r < 5 && isl('fish')[f.id]).length],
  ['o10', 'Good neighbour', 'Complete 10 orders for the islanders', 1, 'board', 10, () => I().done || 0],
  ['o50', 'Pillar of the island', 'Complete 50 orders for the islanders', 3, 'board', 50, () => I().done || 0],
  ['rc', 'Head chef', 'Cook every dish', 2, 'p_cake', Object.keys(MADE).length, () => Object.keys(MADE).filter(k => isl('rc')[k]).length],
  ['w20', 'Stylish wardrobe', 'Collect 20 clothing items', 1, 'i_ward', 20, () => S.closet.length],
  ['lk5', 'Style icon', 'Complete 5 outfits', 2, 'i_ward', 5, () => cnt('looks')],
  ['tr1', 'First adventure', 'Finish a big adventure with an islander', 1, 'arrow', 1, () => Object.values(isl('tr')).filter(o => o?.done).length],
  ['tr3', 'Tracker', 'Finish 3 different big adventures', 2, 'arrow', 3, () => Object.values(isl('tr')).filter(o => o?.done).length],
  ['al5', 'Collector', 'Complete 5 album pages', 2, 'p_book', 5, () => PAGES.filter(p => isl('ar')[p.id]).length],
  ['al', 'Keeper of the album', 'Complete the whole album', 4, 'p_book', PAGES.length, () => PAGES.filter(p => isl('ar')[p.id]).length],
  ['ph', 'Photographer', 'Take a photo of the island', 0, 'p_snowflake', 1, () => isl('ph').n || 0],
  ['th', 'On theme', 'Decorate the island in the theme of the month', 1, 'item:themeflag', 1, () => keysOf(S.tm)],
  ['duo', 'Better together', 'Link your island with your partner', 1, 'p_heart', 1, () => S.pair?.n ? 1 : 0],
  ['d9', 'Great team', 'Earn 9 stars in games for two', 2, 'item:duolamp', 9, () => Duo.stars],
  ['d27', 'Inseparable', 'Earn 27 stars in games for two', 4, 'item:duostatue', 27, () => Duo.stars],
  ['ny', 'Happy New Year!', 'Visit the island on New Year\'s Eve night', 3, 'fir', 1, () => S.ms?.ny || 0, 1],
  ['owl', 'Night owl', 'Walk around the island after midnight', 1, 'p_moon', 1, () => S.ms?.owl || 0, 1],
  ['rich', 'Piggy bank', 'Save up 5000 coins', 2, 'c_gold', 5000, () => S.coins, 1],
  ['all', 'Full season', 'Collect 40 badges', 4, 'p_crown', 40, () => keysOf(S.tk)]
];
const Medal = window.Medal = {
  by: Object.fromEntries(MEDALS.map(m => [m[0], m])),
  need: m => typeof m[5] === 'function' ? m[5]() : m[5], has(m) { try { return Math.min(+m[6]() || 0, this.need(m)); } catch { return 0; } },
  ids: () => MEDALS.filter(m => S.tk?.[m[0]]).map(m => m[0]),
  clean: l => (Array.isArray(l) ? l : []).filter((k, i, a) => typeof k === 'string' && Object.hasOwn(Medal.by, k) && a.indexOf(k) === i),
  get look() { return this.ids().map(k => this.by[k][3]).sort((a, b) => b - a).slice(0, 21).join(''); },
  pic: m => m[4].includes(':') ? m[4] : 'm:' + m[4],
  token: (m, on = 1) => `<i class="tk r${m[3]} ${on ? '' : 'un'}">${!on && m[7] ? '<b>?</b>' : `<img alt="" data-t="${Medal.pic(m)}">`}</i>`,
  html() {
    const own = !Visit.on, L = MEDALS.filter(m => own || S.tk?.[m[0]]).sort((a, b) => !!S.tk?.[b[0]] - !!S.tk?.[a[0]] || (S.tk?.[a[0]] ? b[3] - a[3] : a[3] - b[3])), n = this.ids().length;
    return `<p class="soft">${own ? `${n} of ${MEDALS.length} collected. Badges hang on the board by the meadow, and your guests can see them too.` : n ? `Badges collected: ${n}` : 'This board is still empty'}</p><div class="tks">${L.map(m => { const on = !!S.tk?.[m[0]], h = this.has(m), N = this.need(m); return `<div class="tkc ${on ? '' : 'un'}">${this.token(m, on)}<b>${!on && m[7] ? 'Secret badge' : m[1]}</b><small>${!on && m[7] ? 'It will reveal itself when the time comes' : m[2]}</small>${on ? `<em class="r${m[3]}">${RANKS[m[3]]}</em>` : m[7] ? '' : `<span class="bar"><u style="width:${h / N * 100}%"></u></span><small>${h} / ${N}</small>`}</div>`; }).join('')}</div>`;
  },
  open() { UI.sheet(Visit.on ? `Badges: ${esc(Visit.on.n)}` : 'Badges', this.html(), { size: 'm', id: 'tk' }); },
  trip(f) { const k = Visit.key('trip'), o = store.get(k) || {}; f(o); store.set(k, o); },
  went(id) { this.trip(o => (o.v ||= {})[id.slice(0, 10)] = 1); }, rated(id) { this.trip(o => { (o.v ||= {})[id.slice(0, 10)] = 1; (o.r ||= {})[id.slice(0, 10)] = 1; }); },
  hello() { if (Visit.on) this.trip(o => o.h = (o.h || 0) + 1); else { const m = S.ms ||= {}; m.h = (m.h || 0) + 1; } },
  sync() {
    if (Keep.off || !Acc.u) return; const k = Visit.key('trip'), o = store.get(k) || {}, m = S.ms ||= {}, add = (a, l) => { const t = m[a] ||= {}; for (const i of l) if (keysOf(t) < 60) t[i.slice(0, 10)] = 1; };
    add('v', Object.keys(o.v || {})); add('r', Object.keys(o.r || {})); if (o.h) m.h = (m.h || 0) + o.h; if (o.v || o.r || o.h) { save(); store.set(k, {}); }
    for (const q of Object.values(store.get(Visit.key('votes')) || {})) { add('v', Object.keys(q)); add('r', Object.keys(q)); }
    if (Visit.can && S.open) Visit.ids().then(({ id }) => Acc.call('GET', `/t/${Visit.mon()}/${id}`)).then(r => { if (!Keep.off && r.o?.n > (m.rt || 0)) m.rt = r.o.n; }).catch(() => {});
  },
  check() {
    if (Keep.off || Visit.on || !S?.char || UI.open || Games.active || World.edit || document.hidden || $('#nav').hidden) return; const d = new Date(), M = d.getMonth(), D = d.getDate(), h = d.getHours(), m = S.ms ||= {};
    if (h < 4) m.owl = 1; if (M === 11 && D === 31 && h >= 18 || M === 0 && D === 1 && h < 6) m.ny = 1;
    const t = S.tk ||= {}, now = MEDALS.filter(q => !t[q[0]] && this.has(q) >= this.need(q)); if (!now.length) return; let c = 0; for (const q of now) { t[q[0]] = Date.now(); c += RANKPAY[q[3]]; } S.coins += c; save(); UI.hud(); World.isle?.tokens?.();
    const q = [...now].sort((a, b) => b[3] - a[3])[0]; Sound.play(q[3] > 2 ? 'win' : 'good'); if (q[3] > 2) UI.confetti(40);
    UI.banner(`<span class="tkb">${now.sort((a, b) => b[3] - a[3]).slice(0, 5).map(x => this.token(x)).join('')}</span>${now.length > 1 ? 'New badges' : 'New badge'}`, now.length > 1 ? `${now.length} ${plural(now.length, 'badge', 'badges', 'badges')} on your board` : q[1], `${now.length > 1 ? '' : RANKS[q[3]] + ' · '}+${c} coins`);
  },
  start() { if (this.iv || Visit.on) return; this.sync(); this.iv = setInterval(() => this.check(), 4000); }
};
{ const w = setInterval(() => { if (!S?.char || !window.World?.isle || $('#nav').hidden && !Visit.on) return; clearInterval(w); Medal.start(); }, 1500); }
