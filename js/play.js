// Окно «Игры»: разделы с картинками. Мини-игры, данжи и экспедиции. Картинки лежат в css/pic, сняты в самой игре
const Play = {
  // Экспедиции: номер места в Trips, имя, о чём она. Последнее поле: только вдвоём
  TRIPS: [
    ['mount', 'Гора спящего великана', 'Подняться по заснеженной тропе к тому, кто храпит на вершине'],
    ['ship', 'Корабль на дне', 'Нырнуть к затонувшему кораблю и познакомиться с осьминогом'],
    ['wood', 'Лес, где спит луна', 'Ночной лес с прудом, светлячками и лунными колокольчиками'],
    ['beacon', 'Последний луч', 'Погасший маяк, острова из света и звёздные киты', 1],
    ['isles', 'Соседние островки', 'Поплавать под парусом и заглянуть на чужие берега'],
    ['cave', 'Грибная пещера', 'Светящиеся грибы, поющие кристаллы и мягкие жители'],
    ['reef', 'Жемчужный риф', 'Медузы, ракушки с жемчугом и большая черепаха']
  ],
  card: (k, n, d, o = {}) => `<article class="plc ${o.c || ''}"><button class="ph pc-${k}" data-k="${k}" aria-label="${n}">${o.t ? `<em>${o.t}</em>` : ''}</button><div><b>${n}</b><small>${d}</small>${o.b || ''}</div></article>`,
  back: '<button class="btn g sbk">Все игры</button>',
  open(tab) { if (window.Visit?.on && tab === 'trips') return UI.toast('Сначала вернись на свой остров'); (this[tab] || this.home).call(this); const b = $('#modal .sbk'); if (b) b.onclick = () => { Sound.play('tap'); this.open(); }; },
  home() {
    const w = wonGames(), d = this.TRIPS.filter(t => Trips.done(t[0])).length, S3 = [['mini', 'Мини-игры', `${GAME_LIST.length} ${plural(GAME_LIST.length, 'игра', 'игры', 'игр')} с уровнями и рекордами`, w ? `Побед: ${w}` : '', 'mini'], ['dun', 'Данжи', 'Чудовища, загадки и стражи. Одному или вдвоём', '', 'king'], ['trips', 'Экспедиции', `${this.TRIPS.length} ${plural(this.TRIPS.length, 'путешествие', 'путешествия', 'путешествий')} с историей и находками`, d ? `Пройдено: ${d}` : '', 'isles']];
    const b = UI.sheet('Игры', `<div class="plays">${S3.map(s => `<button class="plb" data-s="${s[0]}"><i class="ph pc-${s[4]}">${s[3] ? `<em>${s[3]}</em>` : ''}</i><b>${s[1]}</b><small>${s[2]}</small></button>`).join('')}</div><button class="duob mt"><img alt="" data-t="m:p_heart"><b>Игры вдвоём</b><small>Девять игр для двоих</small></button>`, { id: 'games' });
    $$('[data-s]', b).forEach(e => e.onclick = () => { Sound.play('tap'); this.open(e.dataset.s); }); $('.duob', b).onclick = () => Duo.show();
  },
  mini() {
    const nb = nextBig(), w = wonGames(), list = [...GAME_LIST, ...(G?.quiz?.length ? [['quiz', 'Про нас', '💞']] : [])];
    const b = UI.sheet('Мини-игры', `${Board.can ? '<button class="duob lb"><img alt="" data-t="m:p_crown"><b>Таблица лидеров</b><small>Лучшие забеги месяца в бесконечном режиме</small></button>' : ''}${nb ? `<div class="prog"><img alt="" data-t="m:p_crown"><span>Главный приз: победи в ${nb} ${plural(nb, 'разной игре', 'разных играх', 'разных играх')}</span><div class="bar"><i style="width:${Math.min(100, w / nb * 100)}%"></i></div><b>${Math.min(w, nb)}/${nb}</b></div>` : ''}<div class="games">${list.map(([id, n]) => `<button class="gc ${S.wins[id] ? 'done' : ''}" data-g="${id}"><img alt="" data-t="game:${id}"><b>${n}</b><small>${S.wins[id] ? `Уровень ${level(id)}` : 'Вещи: ' + POOL_NAMES[POOLS[id]]}${Games.rec(id) || Games.old(id) ? ` · рекорд ${Games.rec(id) || Games.old(id)}` : ''}</small></button>`).join('')}</div>`, { id: 'games', head: this.back });
    $('.lb', b)?.addEventListener('click', () => Board.open()); $$('.gc', b).forEach(e => e.onclick = () => { UI.close(); Games.start(e.dataset.g); });
  },
  dun() {
    const o = isl('tr').dun || {}, best = o.best2, run = o.run && window.DunInfo?.CLS[o.run.c];
    const b = UI.sheet('Данжи', `<div class="plays one">${this.card('dun', 'Корни под холмом', 'Три крыла в любом порядке, в каждом свой страж, а в конце Терновый Король. Семь классов на выбор, одному или вдвоём, 10–20 минут', { t: best ? `Рекорд ${Math.floor(best / 60)} мин ${best % 60} сек` : 'Лёгкая сложность', b: `<button class="btn go">${run ? 'Продолжить поход' : 'Спуститься'}</button>` })}</div><h3 class="mt">Что значат круги на полу</h3>${Dun.legend()}`, { id: 'games', head: this.back });
    const go = () => { Sound.play('tap'); if (Visit.on) return UI.toast('Сначала вернись на свой остров'); if (!Dun.can) return UI.toast(trial() ? 'В пробной версии подземелья нет' : 'Для подземелья нужен аккаунт'); Dun.open(); }; $('.go', b).onclick = go; $('.ph', b).onclick = go;
  },
  trips() {
    const b = UI.sheet('Экспедиции', `<div class="plays">${this.TRIPS.map(([k, n, d, duo]) => { const has = Trips.has(k) && !Trips.defs[k]?.place && !duo, done = Trips.done(k); return this.card(k, n, d, { t: done ? 'Пройдено' : duo ? 'Только вдвоём' : has ? 'Есть привал' : Trips.defs[k]?.prize ? 'Ждёт подарок' : '', b: `<div class="row"><button class="btn" data-go="${k}">${duo ? 'Позвать и поплыть' : has ? 'Продолжить' : 'Отправиться'}</button>${has ? `<button class="btn g" data-new="${k}">Заново</button>` : ''}</div>` }); }).join('')}</div>`, { id: 'games', head: this.back });
    const go = (k, fresh) => { Sound.play('tap'); if (k === 'beacon') return Duo.show(); UI.close(); Trips.start(k, fresh); };
    $$('[data-go]', b).forEach(e => e.onclick = () => go(e.dataset.go)); $$('[data-new]', b).forEach(e => e.onclick = () => go(e.dataset.new, 1)); $$('.ph', b).forEach(e => e.onclick = () => go(e.dataset.k));
  }
};
UI.games = tab => Play.open(typeof tab === 'string' ? tab : '');
