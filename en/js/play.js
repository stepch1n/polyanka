const Play = {
  TRIPS: [
    ['mount', 'Sleeping Giant Mountain', 'Climb the snowy trail to whoever is snoring at the top'],
    ['ship', 'The ship at the bottom', 'Dive to a sunken ship and meet an octopus'],
    ['wood', 'The forest where the moon sleeps', 'A night forest with a pond, fireflies and moonbells'],
    ['beacon', 'The Last Light', 'A dark lighthouse, islands of light and star whales', 1],
    ['isles', 'Nearby isles', 'Set sail and visit other shores'],
    ['cave', 'Mushroom cave', 'Glowing mushrooms, singing crystals and squishy locals'],
    ['reef', 'Pearl Reef', 'Jellyfish, pearl shells and a big turtle']
  ],
  card: (k, n, d, o = {}) => `<article class="plc ${o.c || ''}"><button class="ph pc-${k}" data-k="${k}" aria-label="${n}">${o.t ? `<em>${o.t}</em>` : ''}</button><div><b>${n}</b><small>${d}</small>${o.b || ''}</div></article>`,
  back: '<button class="btn g sbk">All games</button>',
  open(tab) { if (window.Visit?.on && tab === 'trips') return UI.toast('Go back to your own island first'); (this[tab] || this.home).call(this); const b = $('#modal .sbk'); if (b) b.onclick = () => { Sound.play('tap'); this.open(); }; },
  home() {
    const w = wonGames(), d = this.TRIPS.filter(t => Trips.done(t[0])).length, S3 = [['mini', 'Mini-games', `${GAME_LIST.length} ${plural(GAME_LIST.length, 'game', 'games', 'games')} with levels and records`, w ? `Wins: ${w}` : '', 'mini'], ['dun', 'Dungeons', 'Monsters, puzzles and guardians. Solo or together', '', 'king'], ['trips', 'Expeditions', `${this.TRIPS.length} ${plural(this.TRIPS.length, 'journey', 'journeys', 'journeys')} with stories and finds`, d ? `Completed: ${d}` : '', 'isles']];
    const b = UI.sheet('Games', `<div class="plays">${S3.map(s => `<button class="plb" data-s="${s[0]}"><i class="ph pc-${s[4]}">${s[3] ? `<em>${s[3]}</em>` : ''}</i><b>${s[1]}</b><small>${s[2]}</small></button>`).join('')}</div><button class="duob mt"><img alt="" data-t="m:p_heart"><b>Games for two</b><small>Nine games for two</small></button>`, { id: 'games' });
    $$('[data-s]', b).forEach(e => e.onclick = () => { Sound.play('tap'); this.open(e.dataset.s); }); $('.duob', b).onclick = () => Duo.show();
  },
  mini() {
    const nb = nextBig(), w = wonGames(), list = [...GAME_LIST, ...(G?.quiz?.length ? [['quiz', 'About us', '💞']] : [])];
    const b = UI.sheet('Mini-games', `${Board.can ? '<button class="duob lb"><img alt="" data-t="m:p_crown"><b>Leaderboard</b><small>The best endless runs of the month</small></button>' : ''}${nb ? `<div class="prog"><img alt="" data-t="m:p_crown"><span>Grand prize: win in ${nb} ${plural(nb, 'different game', 'different games', 'different games')}</span><div class="bar"><i style="width:${Math.min(100, w / nb * 100)}%"></i></div><b>${Math.min(w, nb)}/${nb}</b></div>` : ''}<div class="games">${list.map(([id, n]) => `<button class="gc ${S.wins[id] ? 'done' : ''}" data-g="${id}"><img alt="" data-t="game:${id}"><b>${n}</b><small>${S.wins[id] ? `Level ${level(id)}` : 'Items: ' + POOL_NAMES[POOLS[id]]}${Games.rec(id) || Games.old(id) ? ` · record ${Games.rec(id) || Games.old(id)}` : ''}</small></button>`).join('')}</div>`, { id: 'games', head: this.back });
    $('.lb', b)?.addEventListener('click', () => Board.open()); $$('.gc', b).forEach(e => e.onclick = () => { UI.close(); Games.start(e.dataset.g); });
  },
  dun() {
    const o = isl('tr').dun || {}, best = o.best2, run = o.run && window.DunInfo?.CLS[o.run.c];
    const b = UI.sheet('Dungeons', `<div class="plays one">${this.card('dun', 'Roots Under the Hill', 'Three wings in any order, each with its own guardian, and the Thorn King at the end. Seven classes to choose from, solo or together, 10–20 minutes', { t: best ? `Best ${Math.floor(best / 60)} min ${best % 60} s` : 'Easy difficulty', b: `<button class="btn go">${run ? 'Continue the run' : 'Go down'}</button>` })}</div><h3 class="mt">What the circles on the floor mean</h3>${Dun.legend()}`, { id: 'games', head: this.back });
    const go = () => { Sound.play('tap'); if (Visit.on) return UI.toast('Go back to your own island first'); if (!Dun.can) return UI.toast(trial() ? 'There is no dungeon in the trial version' : 'You need an account for the dungeon'); Dun.open(); }; $('.go', b).onclick = go; $('.ph', b).onclick = go;
  },
  trips() {
    const b = UI.sheet('Expeditions', `<div class="plays">${this.TRIPS.map(([k, n, d, duo]) => { const has = Trips.has(k) && !Trips.defs[k]?.place && !duo, done = Trips.done(k); return this.card(k, n, d, { t: done ? 'Completed' : duo ? 'For two only' : has ? 'Camp saved' : Trips.defs[k]?.prize ? 'Gift awaits' : '', b: `<div class="row"><button class="btn" data-go="${k}">${duo ? 'Invite and set off' : has ? 'Continue' : 'Set off'}</button>${has ? `<button class="btn g" data-new="${k}">Start over</button>` : ''}</div>` }); }).join('')}</div>`, { id: 'games', head: this.back });
    const go = (k, fresh) => { Sound.play('tap'); if (k === 'beacon') return Duo.show(); UI.close(); Trips.start(k, fresh); };
    $$('[data-go]', b).forEach(e => e.onclick = () => go(e.dataset.go)); $$('[data-new]', b).forEach(e => e.onclick = () => go(e.dataset.new, 1)); $$('.ph', b).forEach(e => e.onclick = () => go(e.dataset.k));
  }
};
UI.games = tab => Play.open(typeof tab === 'string' ? tab : '');
