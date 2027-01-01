// Жетоны за достижения: висят на доске у полянки, гости видят их тоже.
// S.tk = { жетон: когда получен }, S.ms = счётчики, которых раньше в игре не было
const RANKS = ['Деревянный', 'Бронзовый', 'Серебряный', 'Золотой', 'Радужный'], RANKPAY = [15, 30, 60, 120, 250];
const keysOf = o => Object.keys(o || {}).length, petLv = () => Math.max(0, ...S.placed.map(p => p.lv || 0)), petKinds = () => Object.keys(ITEMS).filter(i => ITEMS[i].cat === 'pet' && owned(i)).length;
// id, название, за что, редкость, картинка, сколько нужно, сколько есть, тайный
const MEDALS = [
  ['v1', 'Первый полёт', 'Побывать на чужой полянке', 0, 'airship', 1, () => keysOf(S.ms?.v)],
  ['v10', 'Путешественник', 'Побывать на 10 чужих полянках', 2, 'airship', 10, () => keysOf(S.ms?.v)],
  ['v30', 'Капитан дирижабля', 'Побывать на 30 чужих полянках', 3, 'airship', 30, () => keysOf(S.ms?.v)],
  ['r1', 'Добрый глаз', 'Оценить чужую полянку', 0, 'p_star', 1, () => keysOf(S.ms?.r)],
  ['r10', 'Знаток красоты', 'Оценить 10 чужих полянок', 2, 'p_star', 10, () => keysOf(S.ms?.r)],
  ['r30', 'Главный судья', 'Оценить 30 чужих полянок', 3, 'p_star', 30, () => keysOf(S.ms?.r)],
  ['hi', 'Душа компании', 'Показать 10 эмоций другим игрокам', 1, 'p_heart', 10, () => S.ms?.h || 0],
  ['open', 'Двери настежь', 'Открыть полянку для гостей', 0, 'p_house', 1, () => S.open ? 1 : 0],
  ['rt5', 'Любимая полянка', 'Получить 5 оценок за месяц', 2, 'p_gift', 5, () => S.ms?.rt || 0],
  ['top', 'Среди лучших', 'Попасть в таблицу самых красивых полянок месяца', 4, 'item:topstar', 1, () => Object.values(S.md || {}).some(v => v > 0) ? 1 : 0],
  ['g1', 'Первая победа', 'Победить в мини-игре', 0, 'i_games', 1, () => wonGames()],
  ['g10', 'На все руки мастер', 'Победить в 10 разных мини-играх', 1, 'i_games', 10, () => wonGames()],
  ['gall', 'Чемпион полянки', 'Победить в каждой мини-игре', 3, 'p_crown', GAME_LIST.length, () => wonGames()],
  ['lv10', 'Десятый уровень', 'Пройти 10 уровней одной мини-игры', 2, 'c_gold', 10, () => Math.max(0, ...GAME_LIST.map(g => S.wins[g[0]] || 0))],
  ['t50', 'Полсотни побед', 'Победить 50 раз', 1, 'p_clover', 50, () => S.total],
  ['t200', 'Двести побед', 'Победить 200 раз', 3, 'p_clover', 200, () => S.total],
  ['e1', 'Без остановки', 'Поставить рекорд в бесконечном режиме', 0, 'p_balloon', 1, () => keysOf(S.top)],
  ['e10', 'Марафонец', 'Поставить рекорд в 10 бесконечных играх', 2, 'p_balloon', 10, () => keysOf(S.top)],
  ['see', 'Знаток полянки', 'Найти все места на карте', 1, 'p_map', PLACES.filter(p => !p.hide).length, () => PLACES.filter(p => !p.hide && isl('seen')[p.id]).length],
  ['c10', 'Тонкий слух', 'Собрать 10 колокольчиков', 1, 'chime', 10, () => cnt('ch')],
  ['call', 'Весь перезвон', 'Собрать все колокольчики', 3, 'chime', () => World.isle?.chimes.length || 48, () => cnt('ch')],
  ['pk', 'Выше всех', 'Пройти все паркуры', 3, 'flagpost', Object.keys(PARKOUR).length, () => cnt('pk')],
  ['bon', 'Добрый фонарщик', 'Зажечь все костры', 2, 'item:swordfire', FIRES.length, () => cnt('bon')],
  ['sec', 'Хранитель тайн', 'Раскрыть все тайны полянки', 3, 'item:owlstat', SECRETS.length, () => cnt('sec')],
  ['won', 'Чудеса света', 'Построить все чудеса', 3, 'ferris', WONDERS.length, () => WONDERS.filter(w => isl('won')[w[0]]).length],
  ['p30', 'Уютный дом', 'Поставить на полянке 30 вещей', 0, 'item:bench', 30, () => S.placed.length],
  ['p100', 'Архитектор', 'Поставить на полянке 100 вещей', 2, 'item:gazebo', 100, () => S.placed.length],
  ['z5', 'Друг зверей', 'Завести 5 разных питомцев', 1, 'item:kitten', 5, petKinds],
  ['z20', 'Большая семья', 'Завести 20 разных питомцев', 2, 'item:puppy', 20, petKinds],
  ['pl', 'Лучшие друзья', 'Вырастить питомца до 10 уровня', 2, 'item:rabbit', 10, petLv],
  ['f1', 'Первый улов', 'Поймать рыбку', 0, 'fi_okun', 1, () => keysOf(isl('fish'))],
  ['f100', 'Терпеливый рыбак', 'Поймать 100 рыбок', 2, 'fi_losos', 100, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0)],
  ['fall', 'Легенда рыбалки', 'Поймать все виды рыбок', 3, 'fi_kotosh', Object.values(FISH).filter(f => f.r && f.r < 5).length, () => Object.values(FISH).filter(f => f.r && f.r < 5 && isl('fish')[f.id]).length],
  ['o10', 'Добрый сосед', 'Выполнить 10 заказов жителей', 1, 'board', 10, () => I().done || 0],
  ['o50', 'Опора полянки', 'Выполнить 50 заказов жителей', 3, 'board', 50, () => I().done || 0],
  ['rc', 'Шеф-повар', 'Приготовить каждое блюдо', 2, 'p_cake', Object.keys(MADE).length, () => Object.keys(MADE).filter(k => isl('rc')[k]).length],
  ['w20', 'Модный гардероб', 'Собрать 20 вещей одежды', 1, 'i_ward', 20, () => S.closet.length],
  ['lk5', 'Икона стиля', 'Собрать 5 образов', 2, 'i_ward', 5, () => cnt('looks')],
  ['tr1', 'Первая вылазка', 'Пройти большую вылазку с жителем', 1, 'arrow', 1, () => Object.values(isl('tr')).filter(o => o?.done).length],
  ['tr3', 'Следопыт', 'Пройти 3 разные большие вылазки', 2, 'arrow', 3, () => Object.values(isl('tr')).filter(o => o?.done).length],
  ['al5', 'Собиратель', 'Собрать 5 страниц альбома', 2, 'p_book', 5, () => PAGES.filter(p => isl('ar')[p.id]).length],
  ['al', 'Хранитель альбома', 'Собрать весь альбом', 4, 'p_book', PAGES.length, () => PAGES.filter(p => isl('ar')[p.id]).length],
  ['ph', 'Фотограф', 'Сделать снимок полянки', 0, 'p_snowflake', 1, () => isl('ph').n || 0],
  ['th', 'В теме', 'Обустроить полянку в теме месяца', 1, 'item:themeflag', 1, () => keysOf(S.tm)],
  ['duo', 'Вдвоём веселее', 'Связать полянку со своей парой', 1, 'p_heart', 1, () => S.pair?.n ? 1 : 0],
  ['d9', 'Слаженная команда', 'Собрать 9 звёзд в играх вдвоём', 2, 'item:duolamp', 9, () => Duo.stars],
  ['d27', 'Не разлей вода', 'Собрать 27 звёзд в играх вдвоём', 4, 'item:duostatue', 27, () => Duo.stars],
  ['ny', 'С Новым годом!', 'Заглянуть на полянку в новогоднюю ночь', 3, 'fir', 1, () => S.ms?.ny || 0, 1],
  ['owl', 'Полуночник', 'Гулять по полянке после полуночи', 1, 'p_moon', 1, () => S.ms?.owl || 0, 1],
  ['rich', 'Копилка', 'Накопить 5000 монет', 2, 'c_gold', 5000, () => S.coins, 1],
  ['all', 'Вся смена', 'Собрать 40 жетонов', 4, 'p_crown', 40, () => keysOf(S.tk)]
];
const Medal = window.Medal = {
  by: Object.fromEntries(MEDALS.map(m => [m[0], m])),
  need: m => typeof m[5] === 'function' ? m[5]() : m[5], has(m) { try { return Math.min(+m[6]() || 0, this.need(m)); } catch { return 0; } },
  ids: () => MEDALS.filter(m => S.tk?.[m[0]]).map(m => m[0]),
  clean: l => (Array.isArray(l) ? l : []).filter((k, i, a) => typeof k === 'string' && Object.hasOwn(Medal.by, k) && a.indexOf(k) === i),
  // Редкие жетоны висят на доске первыми
  get look() { return this.ids().map(k => this.by[k][3]).sort((a, b) => b - a).slice(0, 21).join(''); },
  pic: m => m[4].includes(':') ? m[4] : 'm:' + m[4],
  token: (m, on = 1) => `<i class="tk r${m[3]} ${on ? '' : 'un'}">${!on && m[7] ? '<b>?</b>' : `<img alt="" data-t="${Medal.pic(m)}">`}</i>`,
  html() {
    const own = !Visit.on, L = MEDALS.filter(m => own || S.tk?.[m[0]]).sort((a, b) => !!S.tk?.[b[0]] - !!S.tk?.[a[0]] || (S.tk?.[a[0]] ? b[3] - a[3] : a[3] - b[3])), n = this.ids().length;
    return `<p class="soft">${own ? `Собрано ${n} из ${MEDALS.length}. Жетоны висят на доске у полянки, их видят и твои гости.` : n ? `Собрано жетонов: ${n}` : 'На этой доске пока пусто'}</p><div class="tks">${L.map(m => { const on = !!S.tk?.[m[0]], h = this.has(m), N = this.need(m); return `<div class="tkc ${on ? '' : 'un'}">${this.token(m, on)}<b>${!on && m[7] ? 'Тайный жетон' : m[1]}</b><small>${!on && m[7] ? 'Откроется сам, когда придёт время' : m[2]}</small>${on ? `<em class="r${m[3]}">${RANKS[m[3]]}</em>` : m[7] ? '' : `<span class="bar"><u style="width:${h / N * 100}%"></u></span><small>${h} / ${N}</small>`}</div>`; }).join('')}</div>`;
  },
  open() { UI.sheet(Visit.on ? `Жетоны: ${esc(Visit.on.n)}` : 'Жетоны', this.html(), { size: 'm', id: 'tk' }); },
  // ---------- Счётчики гостя. В гостях свой остров не сохраняется, поэтому они ждут возвращения домой ----------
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
    UI.banner(`<span class="tkb">${now.sort((a, b) => b[3] - a[3]).slice(0, 5).map(x => this.token(x)).join('')}</span>${now.length > 1 ? 'Новые жетоны' : 'Новый жетон'}`, now.length > 1 ? `${now.length} ${plural(now.length, 'жетон', 'жетона', 'жетонов')} на твоей доске` : q[1], `${now.length > 1 ? '' : RANKS[q[3]] + ' · '}+${c} монет`);
  },
  start() { if (this.iv || Visit.on) return; this.sync(); this.iv = setInterval(() => this.check(), 4000); }
};
// Жетоны нужны и тем, кто играет без аккаунта
{ const w = setInterval(() => { if (!S?.char || !window.World?.isle || $('#nav').hidden && !Visit.on) return; clearInterval(w); Medal.start(); }, 1500); }
