// Дом отряда во дворе: растёт за монеты из подземелья, от лачуги до замка.
// Внутри одно общее пространство: комнаты пристраиваются рядом, у каждой свои улучшения и своя помощь в походе.
// Цены от заработка: полный проход подземелья приносит около 700-900 монет
const BOSSN = ['Ворчун, старый пень', 'Хозяйка омута', 'Мастер Горн', 'Терновый Король'];
const Home = {
  // Ступени: [название, цена, что меняется]
  LV: [['Лачуга', 0, 'Крыша течёт, дверь скрипит, зато своя'], ['Хижина', 300, 'Крепкие стены, труба и место под спальню'], ['Дом с нависающим верхом', 900, 'Черепица, второй этаж и место под кухню'], ['Большой дом', 2000, 'Крыло, зимний сад и библиотека'], ['Усадьба', 3800, 'Круглая башня и зал трофеев'], ['Поместье с башнями', 6500, 'Две башни, а в верхней обсерватория'], ['Замок', 10000, 'Четыре башни, часы и тронный зал']],
  // Комнаты: id, название, с какой ступени, цена, зачем, картинка, к какой комнате пристраивается
  RM: [['hall', 'Гостиная', 1, 0, 'Растёт вместе с домом', 'item:sofa'], ['bed', 'Спальня', 2, 200, 'Крепкий сон: больше здоровья в походе', 'item:bed', 'hall'], ['cook', 'Кухня', 3, 500, 'Похлёбка перед походом и сильнее удары', 'item:table', 'hall'], ['green', 'Зимний сад', 4, 900, 'Целебные травы: ещё одна настойка', 'item:i_shroom', 'cook'], ['books', 'Библиотека', 4, 1100, 'Старые книги: умения готовы раньше', 'item:bookshelf', 'bed'], ['cups', 'Зал трофеев', 5, 1800, 'Добыча со стражей: чаще двойной удар', 'm:d_chest', 'bed'], ['stars', 'Обсерватория', 6, 2800, 'Раз в день падает звезда с монетами', 'item:telescope', 'cook'], ['throne', 'Тронный зал', 7, 4000, 'Для того, кто построил замок: сильнее всё', 'item:d_throne', 'hall']],
  // Помощь комнаты в бою и прибавка за каждое её улучшение
  PK: { bed: ['hp', .06, .03, 'здоровье'], cook: ['dm', .03, .015, 'урон'], green: ['fl', 1, 0, 'настойка'], books: ['cdr', .04, .015, 'скорость умений'], cups: ['crit', .03, .01, 'двойной удар'], throne: ['arm', .04, .015, 'броня'] },
  BREW: { stew: ['Похлёбка', 'hp', .08, 'здоровье'], pie: ['Горячий пирог', 'dm', .08, 'урон'], jar: ['Запасы из кладовой', 'dcd', .15, 'частота переката'], herb: ['Свежие травы', 'heal', .15, 'лечение'] },
  // Размеры: ширина, глубина, высота. Гостиная растёт с каждой ступенью
  SZ: { hall: [[11, 9, 4.2], [14, 10, 4.5], [17, 12, 4.9], [20, 13, 5.4], [23, 14, 6], [26, 15, 6.5], [30, 16, 7]], bed: [18, 12, 5], cook: [18, 12, 5], books: [18, 13, 6], green: [20, 14, 6], cups: [18, 14, 6], stars: [18, 14, 7], throne: [30, 16, 8] },
  // Улучшения комнаты строятся по очереди: название, цена, зачем, картинка
  UP: {
    hall: [['Большой камин', 150, 'Раз в день в углях находится монета', 'm:hu_fire'], ['Стена-аквариум', 400, 'Светящиеся рыбы плавают прямо в стене', 'm:hu_aqua'], ['Старый рояль', 800, 'Можно сесть и сыграть', 'm:hu_piano']],
    bed: [['Скамья у окна', 100, 'Место, чтобы смотреть на луну', 'm:bu_nook'], ['Зеркало странника', 250, 'Меняет цвет плаща одним касанием', 'm:bu_vanity'], ['Звёздный потолок', 500, 'Над кроватью висят звёзды и месяц', 'm:bu_sky']],
    cook: [['Большой стол', 150, 'Стол посередине, полный еды', 'm:cu_isle'], ['Кладовая', 350, 'Раз в день даёт запасы в дорогу', 'm:cu_pantry'], ['Каменная печь', 650, 'Раз в день в ней доходит пирог для похода', 'm:cu_oven']],
    green: [['Тихий пруд', 300, 'Вода, кувшинки и светящиеся рыбы', 'm:gu_pond'], ['Высокие грядки', 500, 'Травы лечат вдвое лучше', 'm:gu_beds'], ['Дерево с качелями', 800, 'Большое дерево в огоньках, на качелях можно качаться', 'm:gu_tree']],
    books: [['Большой глобус', 300, 'Крутится и показывает дальние земли', 'm:ru_globe'], ['Кресло сказок', 500, 'Каждый раз новая короткая сказка', 'm:ru_chair'], ['Летающие книги', 900, 'Книги сами кружат под потолком', 'm:ru_fly']],
    cups: [['Витрина кубков', 450, 'Три кубка под стеклом', 'm:tu_case'], ['Парадная дорожка', 750, 'Тёмный ковёр и латунные столбики', 'm:tu_rope'], ['Золотая статуя', 1300, 'Это ты, только золотой', 'm:tu_ped']],
    stars: [['Созвездие на полу', 500, 'Светящийся круг звёздного неба', 'm:su_map'], ['Звёздный шар', 900, 'Небо, которое помещается в комнате', 'm:su_ball'], ['Ручная комета', 1500, 'Летает по залу, а звезда дня приносит вдвое больше', 'm:su_comet']],
    throne: [['Безмолвная стража', 1000, 'Четыре рыцаря, которые никогда не спят', 'm:ku_guard'], ['Большие витражи', 1500, 'Цветной свет за троном', 'm:ku_glass'], ['Королевские пушки', 2300, 'Салют по твоему указу', 'm:ku_gun']]
  },
  // Обои и полы: покупаются один раз, потом годятся для всех комнат
  WP: [['Старые доски', 0], ['Серая штукатурка', 60], ['Сливовая полоска', 100], ['Бирюзовый горошек', 100], ['Тёмное дерево', 250], ['Ночные цветы', 200], ['Винный узор', 200], ['Туман над водой', 300], ['Папоротники', 300], ['Ночные звёзды', 420], ['Серый камень', 420], ['Королевский узор', 1100]],
  FL: [['Старые доски', 0], ['Сливовая доска', 80], ['Сланцевая плитка', 150], ['Шахматка', 200], ['Паркет ёлочкой', 300], ['Пушистый ковёр', 250], ['Каменные плиты', 330], ['Мягкий мох', 420], ['Звёздный пол', 800], ['Мрамор с золотом', 1300]],
  // Что по умолчанию в комнате: обои и пол
  DF: { bed: [6, 1], cook: [3, 2], green: [8, 7], books: [4, 4], cups: [4, 4], stars: [9, 8], throne: [11, 9] }, MAX: 60,
  get d() { const d = isl('home'); d.r ||= {}; d.f ||= {}; d.w ||= {}; d.g ||= {}; d.pw ||= {}; d.pg ||= {}; d.u ||= {}; return d; },
  get lv() { return clamp(Math.floor(S.isl?.home?.l) || 1, 1, 7); },
  ups(r) { return clamp(Math.floor(S.isl?.home?.u?.[r]) || 0, 0, 3); }, near(r) { return this.RM.find(q => q[0] === r)?.[6]; },
  // Можно ли пристроить комнату прямо сейчас
  can(r) { const q = this.RM.find(q => q[0] === r); return !!q && !this.has(r) && this.lv >= q[2] && this.has(q[6]); },
  has(r) { return r === 'hall' || !!this.d.r[r]; },
  look(r) { const l = this.lv, d = this.d, q = this.DF[r] || (l < 2 ? [0, 0] : l < 4 ? [1, 1] : l < 7 ? [4, 4] : [11, 9]); return [d.w[r] ?? q[0], d.g[r] ?? q[1]]; },
  count(id) { const f = S.isl?.home?.f; if (!f) return 0; let n = 0; for (const k in f) for (const q of f[k]) if (q[0] === id) n++; return n; },
  fits: id => !!ITEMS[id],
  get free() { return Object.keys(ITEMS).filter(i => freeCount(i)); },
  // Чем дом помогает в походе: числа для боя и слова для окна
  food() { const o = {}, add = (k, v) => o[k] = (o[k] || 0) + v; for (const r in this.PK) if (this.has(r)) { const [k, a, u] = this.PK[r]; add(k, a + u * this.ups(r)); } for (const k in S.brewOn || {}) if (this.BREW[k]) add(this.BREW[k][1], this.BREW[k][2] * S.brewOn[k]); return o; },
  perks() { const L = []; for (const r in this.PK) if (this.has(r)) { const [k, a, u, n] = this.PK[r], v = a + u * this.ups(r); L.push(`${n} ${k === 'fl' ? '+1' : `+${+(v * 100).toFixed(1)}%`}`); } for (const k in S.brew) if (this.BREW[k]) L.push(`${this.BREW[k][0].toLowerCase()}: ${this.BREW[k][3]} +${Math.round(this.BREW[k][2] * S.brew[k] * 100)}% на один поход`); return L; },
  brew(k, n = 1) { S.brew[k] = n; save(); },
  pay(n) { if (S.coins < n) { Sound.play('bad'); UI.toast(`Не хватает ${this.money(n - S.coins)} ${plural(n - S.coins, 'монеты', 'монет', 'монет')}. Они ждут в подземелье`); return 0; } S.coins -= n; Sound.play('coin'); save(); UI.hud(); return 1; },
  money: n => String(n).replace(/\B(?=(\d{3})+$)/g, ' '),
  // ---------- Окно домика ----------
  open() {
    const l = this.lv, L = this.LV, nx = L[l], b = UI.sheet('Дом отряда', `<div class="hm"><div class="now"><img alt="" data-t="m:hs${l}"><b>${L[l - 1][0]}</b><small>${L[l - 1][2]}</small></div>${nx ? `<div class="nxt"><img alt="" data-t="m:hs${l + 1}"><b>${nx[0]}</b><small>${nx[2]}</small><button class="btn up"${S.coins < nx[1] ? ' data-no="1"' : ''}>Построить <i class="coin"></i> ${this.money(nx[1])}</button></div>` : '<div class="nxt full"><b>Выше замка только луна</b><small>Остались комнаты, улучшения и мебель</small></div>'}</div><div class="hsteps">${L.map((q, i) => `<i class="${i < l ? 'on' : ''}" title="${q[0]}"></i>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn big ent">Войти в дом</button></div><h3 class="mt">Комнаты</h3><div class="grid rooms">${this.RM.map(r => { const h = this.has(r[0]), ok = this.can(r[0]), n = this.ups(r[0]); return `<button class="thing${h ? ' own' : ''}" data-r="${r[0]}" ${ok ? '' : 'disabled'}><img alt="" data-t="${r[5]}">${r[1]}<small>${h ? `Улучшений: ${n} из 3` : r[4]}</small><span class="price ${ok && S.coins < r[3] ? 'no' : ''}">${h ? '★'.repeat(n) + '☆'.repeat(3 - n) : ok ? `<i class="coin"></i> ${this.money(r[3])}` : l < r[2] ? `Ступень «${L[r[2] - 1][0]}»` : `Сначала ${this.RM.find(q => q[0] === r[6])[1].toLowerCase()}`}</span></button>`; }).join('')}</div><p class="soft mt">Улучшения строятся внутри: подойди к светящемуся чертежу в комнате.</p>`, { size: 'm', head: UI.purse(), id: 'home' });
    $('.ent', b).onclick = () => this.enter(); $('.up', b)?.addEventListener('click', () => this.up()); $$('[data-r]', b).forEach(e => e.onclick = () => { if (this.buy(e.dataset.r)) this.open(); });
  },
  buy(id) { const r = this.RM.find(q => q[0] === id); if (!this.can(id) || !this.pay(r[3])) return 0; this.d.r[id] = 1; save(); Sound.play('win'); UI.toast(`${r[1]}: готово, заходи`); return 1; },
  // Следующее улучшение комнаты
  next(r) { return this.has(r) ? this.UP[r]?.[this.ups(r)] : null; },
  improve(r) { const q = this.next(r); if (!q || !this.pay(q[1])) return 0; this.d.u[r] = this.ups(r) + 1; save(); return 1; },
  up() { const q = this.LV[this.lv]; if (!q || !this.pay(q[1])) return; this.d.l = this.lv + 1; save(); UI.close(); const t = window.Trips.cur; if (t?.id === 'base') t.def.raise(t, q[0]); else UI.banner('Новоселье', q[0], 'Снаружи дом уже другой'); },
  enter() { UI.close(); window.Trips?.start('home'); },
  // Похлёбка на плите: один поход здоровья больше
  cook() { if (S.brew.stew) return UI.toast('Похлёбка уже сварена и ждёт похода'); if (!this.pay(30)) return 0; this.brew('stew'); Sound.play('win'); UI.toast('Похлёбка готова: в следующем походе здоровья на 8% больше'); return 1; },
  // Летопись в библиотеке
  log() { const d = isl('tr').dun || {}, K = d.bk || [0, 0, 0, 0], row = (n, v) => `<div><span>${n}</span><b>${v}</b></div>`; UI.sheet('Летопись отряда', `<div class="log">${row('Походов начато', S.runs || 0)}${row('Подземелье пройдено', d.n || 0)}${row('Лучшее время', d.best2 ? `${Math.floor(d.best2 / 60)} мин ${d.best2 % 60} сек` : 'ещё впереди')}${row('Врагов побеждено', this.money(d.kl || 0))}${BOSSN.map((n, i) => row(n, K[i] || 0)).join('')}</div>`, { size: 's' }); },
  // ---------- Обои и пол ----------
  paper(k, r, done) { const L = k === 'w' ? this.WP : this.FL, own = this.d['p' + k], cur = () => this.look(r)[k === 'w' ? 0 : 1], ok = i => !L[i][1] || own[i] || Object.values(this.DF).some((q, n) => this.has(Object.keys(this.DF)[n]) && q[k === 'w' ? 0 : 1] === i) || cur() === i; const b = UI.sheet(k === 'w' ? 'Обои' : 'Пол', `<p class="soft">Купленное один раз можно клеить и стелить в любой комнате.</p><div class="grid mt papers"></div>`, { size: 'm', head: UI.purse() }), draw = () => { UI.hud(); $('.grid', b).innerHTML = L.map((q, i) => `<button class="thing${cur() === i ? ' on' : ''}" data-i="${i}"><img alt="" src="${window.HomeIn.pic(k, i)}">${q[0]}<span class="price ${!ok(i) && S.coins < q[1] ? 'no' : ''}">${cur() === i ? 'Сейчас' : ok(i) ? 'Выбрать' : `<i class="coin"></i> ${this.money(q[1])}`}</span></button>`).join(''); $$('[data-i]', b).forEach(e => e.onclick = () => { const i = +e.dataset.i; if (!ok(i)) { if (!this.pay(L[i][1])) return; own[i] = 1; } this.d[k === 'w' ? 'w' : 'g'][r] = i; Sound.play('pop'); save(); done(); draw(); }); }; draw(); }
};
window.Home = Home;
