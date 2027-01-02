// Свой дом на Домашнем мысе: стоит там с самого начала, растёт за монеты от халупы до замка.
// Внутри одно общее пространство: комнаты пристраиваются рядом, у каждой свои улучшения.
// Цены считаются от заработка: час игры приносит примерно 1000-1300 монет, плюс около 500 в день за заказы и подарки
Object.assign(ITEMS, { myhouse: { n: 'Мой домик', cat: 'house', p: 0, w: 260, h: 260, uq: 1 } });
const Home = {
  // Ступени: [название, цена, что меняется]
  LV: [['Халупа', 0, 'Крыша течёт, дверь скрипит, зато своя'], ['Хижина', 800, 'Крепкие брёвна, крылечко и место под спальню'], ['Домик с двором', 2500, 'Черепица, забор, яблонька и место под кухню'], ['Большой дом', 6000, 'Два этажа и балкон, зимний сад и библиотека'], ['Усадьба', 12000, 'Крылья с колоннами, фонтан и зал трофеев'], ['Поместье с башней', 24000, 'Каменная башня, а в ней обсерватория'], ['Замок', 45000, 'Четыре башни, мост, флаги и тронный зал']],
  // Комнаты: id, название, с какой ступени, цена, зачем, картинка, к какой комнате пристраивается
  RM: [['hall', 'Гостиная', 1, 0, 'Растёт вместе с домом', 'item:sofa'], ['bed', 'Спальня', 2, 700, 'Гардероб под рукой и крепкий сон', 'item:bed', 'hall'], ['cook', 'Кухня', 3, 1800, 'Плита: готовить можно прямо дома', 'item:table', 'hall'], ['green', 'Зимний сад', 4, 4000, 'Раз в день здесь созревает урожай', 'item:orange', 'cook'], ['books', 'Библиотека', 4, 5500, 'Альбом находок и тихое кресло', 'item:bookshelf', 'bed'], ['cups', 'Зал трофеев', 5, 9000, 'Лучший улов на стенах и доска с жетонами', 'm:p_crown', 'bed'], ['stars', 'Обсерватория', 6, 14000, 'Телескоп: раз в день падает звезда', 'item:telescope', 'cook'], ['throne', 'Тронный зал', 7, 24000, 'Для того, кто построил замок', 'm:hs7', 'hall']],
  // Размеры: ширина, глубина, высота. Гостиная растёт с каждой ступенью
  SZ: { hall: [[11, 9, 4.2], [14, 10, 4.5], [17, 12, 4.9], [20, 13, 5.4], [23, 14, 6], [26, 15, 6.5], [30, 16, 7]], bed: [18, 12, 5], cook: [18, 12, 5], books: [18, 13, 6], green: [20, 14, 6], cups: [18, 14, 6], stars: [18, 14, 7], throne: [30, 16, 8] },
  // Улучшения комнаты строятся по очереди: название, цена, зачем, картинка
  UP: {
    hall: [['Большой камин', 1000, 'Раз в день у огня находится уголёк на счастье', 'm:hu_fire'], ['Стена-аквариум', 2500, 'Рыбки плавают прямо в стене', 'm:hu_aqua'], ['Домашний рояль', 5000, 'Можно сесть и сыграть', 'm:hu_piano']],
    bed: [['Диванчик у окна', 600, 'Мягкое место, чтобы смотреть на улицу', 'm:bu_nook'], ['Гримёрный уголок', 1500, 'Примерить случайный наряд одним нажатием', 'm:bu_vanity'], ['Звёздный потолок', 3000, 'Над кроватью висят звёзды и месяц', 'm:bu_sky']],
    cook: [['Кухонный остров', 1000, 'Стол посередине, полный фруктов', 'm:cu_isle'], ['Кладовая', 2200, 'Раз в день в бочках появляются продукты', 'm:cu_pantry'], ['Каменная печь', 4000, 'Раз в день в ней доходит пирог', 'm:cu_oven']],
    green: [['Пруд с кувшинками', 1800, 'Вода, кувшинки и золотые рыбки', 'm:gu_pond'], ['Высокие грядки', 3200, 'Урожай вдвое больше', 'm:gu_beds'], ['Дерево с качелями', 5000, 'Большое дерево в огоньках. На качелях можно качаться', 'm:gu_tree']],
    books: [['Большой глобус', 1800, 'Крутится и показывает, куда бы слетать', 'm:ru_globe'], ['Кресло сказок', 3200, 'Каждый раз новая короткая сказка', 'm:ru_chair'], ['Летающие книги', 5500, 'Книги сами кружат под потолком', 'm:ru_fly']],
    cups: [['Витрина кубков', 2800, 'Три кубка под стеклом', 'm:tu_case'], ['Парадная дорожка', 4500, 'Красный ковёр и золотые столбики', 'm:tu_rope'], ['Золотая статуя', 8000, 'Это ты, только золотой', 'm:tu_ped']],
    stars: [['Созвездие на полу', 3200, 'Светящийся круг звёздного неба', 'm:su_map'], ['Звёздный шар', 5500, 'Небо, которое помещается в комнате', 'm:su_ball'], ['Ручная комета', 9000, 'Летает по залу, а звезда дня приносит вдвое больше', 'm:su_comet']],
    throne: [['Плюшевая стража', 6000, 'Четыре рыцаря, которые никогда не спят', 'm:ku_guard'], ['Большие витражи', 9000, 'Цветной свет за троном', 'm:ku_glass'], ['Королевские хлопушки', 14000, 'Салют по твоему указу', 'm:ku_gun']]
  },
  // Сколько стоило раньше: разницу возвращаем тем, кто успел купить
  OLD: { l: [0, 1500, 5000, 12000, 28000, 60000, 120000], r: { bed: 1200, cook: 3000, green: 7000, books: 9000, cups: 18000, stars: 35000, throne: 70000 } },
  // Обои и полы: покупаются один раз, потом годятся для всех комнат
  WP: [['Старые доски', 0], ['Сливочная штукатурка', 300], ['Розовая полоска', 600], ['Мятный горошек', 600], ['Тёплое дерево', 1500], ['Полевые цветы', 1200], ['Сердечки', 1200], ['Облака', 1800], ['Папоротники', 1800], ['Ночные звёзды', 2500], ['Серый камень', 2500], ['Королевский узор', 7000]],
  FL: [['Старые доски', 0], ['Дубовая доска', 500], ['Мятная плитка', 900], ['Шахматка', 1200], ['Паркет ёлочкой', 1800], ['Пушистый ковёр', 1500], ['Каменные плиты', 2000], ['Мягкий мох', 2500], ['Звёздный пол', 5000], ['Мрамор с золотом', 8000]],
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
  // В дом помещается мебель, декор и небольшие растения. Пруды, механизмы и питомцы живут на острове
  fits(id) { const i = ITEMS[id]; return !!i && /^(furn|decor|nature|craft)$/.test(i.cat) && !i.pet && !i.belt && !i.au && !/^(pond|ice|f_|s_)/.test(id) && !SRC[id]; },
  get free() { return Object.keys(ITEMS).filter(i => this.fits(i) && freeCount(i)); },
  // Копия для гостей: только вид, проверяем каждое поле
  pack() { const d = this.d; return { l: this.lv, r: Object.keys(d.r).filter(k => d.r[k]), u: d.u, f: d.f, w: d.w, g: d.g, sk: d.sk || 0 }; },
  clean(o) {
    if (!o || typeof o !== 'object') return { l: 1 }; const N = (v, a, b, q) => Number.isFinite(+v) ? clamp(+v, a, b) : q, K = this.RM.map(r => r[0]), I = (w, n) => Object.fromEntries(Object.entries(w && typeof w === 'object' ? w : {}).filter(([k, v]) => K.includes(k) && Number.isInteger(v) && v >= 0 && v < n)), f = {};
    for (const k of K) if (Array.isArray(o.f?.[k])) f[k] = o.f[k].slice(0, this.MAX).filter(q => Array.isArray(q) && Object.hasOwn(ITEMS, q[0]) && this.fits(q[0])).map(q => [q[0], N(q[1], -20, 20, 0), N(q[2], -20, 20, 0), N(q[3], -20, 20, 0), N(q[4], .4, 3, 1), N(q[5], 0, 6, 0)]);
    const rr = Object.fromEntries((Array.isArray(o.r) ? o.r : []).filter(k => K.includes(k)).map(k => [k, 1])); for (const k of Object.keys(rr)) { const n = this.near(k); if (n && n !== 'hall') rr[n] = 1; }
    return { l: Math.floor(N(o.l, 1, 7, 1)), v: 2, hi: 1, r: rr, u: I(o.u, 4), sk: Math.floor(N(o.sk, 0, 9, 0)), f, w: I(o.w, this.WP.length), g: I(o.g, this.FL.length) };
  },
  pay(n) { if (S.coins < n) { Sound.play('bad'); UI.toast(`Не хватает: ещё ${thingsWord(n - S.coins)}`); return 0; } S.coins -= n; Sound.play('coin'); save(); UI.hud(); return 1; },
  money: n => String(n).replace(/\B(?=(\d{3})+$)/g, ' '),
  // Хватает на следующую ступень, а хозяин ещё не видел
  get news() { const q = this.LV[this.lv]; return !!q && S.coins >= q[1] && (this.d.nb || 0) < this.lv; },
  // ---------- Окно домика ----------
  open() {
    if (window.Visit?.on) return this.enter(); if (this.news) { this.d.nb = this.lv; save(); UI.nav(); } this.d.h2 = 1; const l = this.lv, L = this.LV, nx = L[l], b = UI.sheet('Мой дом', `<div class="hm"><div class="now"><img alt="" data-t="m:hs${l}"><b>${L[l - 1][0]}</b><small>${L[l - 1][2]}</small></div>${nx ? `<div class="nxt"><img alt="" data-t="m:hs${l + 1}"><b>${nx[0]}</b><small>${nx[2]}</small><button class="btn up"${S.coins < nx[1] ? ' data-no="1"' : ''}>Построить <i class="coin"></i> ${this.money(nx[1])}</button></div>` : '<div class="nxt full"><b>Выше замка только облака</b><small>Остались комнаты, улучшения и мебель</small></div>'}</div><div class="hsteps">${L.map((q, i) => `<i class="${i < l ? 'on' : ''}" title="${q[0]}"></i>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn big ent">Войти и обустроить</button>${World.hero?.room ? '' : '<button class="btn g gt">Пойти к дому</button>'}</div><p class="soft center mt">Внутри можно расставить мебель, поклеить обои и постелить пол.</p><h3 class="mt">Комнаты</h3><div class="grid rooms">${this.RM.map(r => { const h = this.has(r[0]), ok = this.can(r[0]), n = this.ups(r[0]); return `<button class="thing${h ? ' own' : ''}" data-r="${r[0]}" ${ok ? '' : 'disabled'}><img alt="" data-t="${r[5]}">${r[1]}<small>${h ? `Улучшений: ${n} из 3` : r[4]}</small><span class="price ${ok && S.coins < r[3] ? 'no' : ''}">${h ? '★'.repeat(n) + '☆'.repeat(3 - n) : ok ? `<i class="coin"></i> ${this.money(r[3])}` : l < r[2] ? `Ступень «${L[r[2] - 1][0]}»` : `Сначала ${this.RM.find(q => q[0] === r[6])[1].toLowerCase()}`}</span></button>`; }).join('')}</div><p class="soft mt">Улучшения строятся внутри: подойди к голубому чертежу в комнате.</p>`, { size: 'm', head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span>${purse()}</span></div>` });
    Plus.house($('.rooms', b).parentElement); $('.ent', b).onclick = () => this.enter(); $('.gt', b)?.addEventListener('click', () => { UI.close(); window.HomeIsle?.go(); }); $('.up', b)?.addEventListener('click', () => this.up()); $$('[data-r]', b).forEach(e => e.onclick = () => { if (this.buy(e.dataset.r)) this.open(); });
  },
  buy(id) { const r = this.RM.find(q => q[0] === id); if (!this.can(id) || !this.pay(r[3])) return 0; this.d.r[id] = 1; save(); Sound.play('win'); UI.toast(`${r[1]}: готово, заходи`); return 1; },
  // Следующее улучшение комнаты
  next(r) { return this.has(r) ? this.UP[r]?.[this.ups(r)] : null; },
  improve(r) { const q = this.next(r); if (!q || !this.pay(q[1])) return 0; this.d.u[r] = this.ups(r) + 1; save(); return 1; },
  up() { const q = this.LV[this.lv]; if (!q || !this.pay(q[1])) return; this.d.l = this.lv + 1; save(); UI.close(); window.HomeIsle?.build(q[0]); },
  enter() { UI.close(); window.Trips?.start('home'); },
  // Плита в кухне заменяет печку, остальные мастерские доступны, если они уже есть
  cook() { const L = ['f_oven', ...Object.keys(ITEMS).filter(i => /^f_/.test(i) && i !== 'f_oven' && i !== 'f_knit' && ownsAny(i))]; const b = UI.sheet('Кухня', `<p class="soft">На своей плите можно печь. Другие мастерские работают и отсюда, если они у тебя есть.</p><div class="grid mt">${L.map(i => `<button class="thing" data-i="${i}"><img alt="" data-t="item:${i}">${ITEMS[i].n}</button>`).join('')}</div>`, { size: 'm' }); $$('[data-i]', b).forEach(e => e.onclick = () => UI.factory(e.dataset.i)); },
  // ---------- Обои и пол ----------
  paper(k, r, done) { const L = k === 'w' ? this.WP : this.FL, own = this.d['p' + k], cur = () => this.look(r)[k === 'w' ? 0 : 1], ok = i => !L[i][1] || own[i] || Object.values(this.DF).some((q, n) => this.has(Object.keys(this.DF)[n]) && q[k === 'w' ? 0 : 1] === i) || cur() === i; const b = UI.sheet(k === 'w' ? 'Обои' : 'Пол', `<p class="soft">Купленное один раз можно клеить и стелить в любой комнате.</p><div class="grid mt papers"></div>`, { size: 'm', head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span class="cn"></span></div>` }), draw = () => { $('#modal .cn').textContent = purse(); $('.grid', b).innerHTML = L.map((q, i) => `<button class="thing${cur() === i ? ' on' : ''}" data-i="${i}"><img alt="" src="${window.HomeIn.pic(k, i)}">${q[0]}<span class="price ${!ok(i) && S.coins < q[1] ? 'no' : ''}">${cur() === i ? 'Сейчас' : ok(i) ? 'Выбрать' : `<i class="coin"></i> ${this.money(q[1])}`}</span></button>`).join(''); $$('[data-i]', b).forEach(e => e.onclick = () => { const i = +e.dataset.i; if (!ok(i)) { if (!this.pay(L[i][1])) return; own[i] = 1; } this.d[k === 'w' ? 'w' : 'g'][r] = i; Sound.play('pop'); save(); done(); draw(); }); }; draw(); },
  // ---------- Дом встал на своё место ----------
  // Раньше домик ставили сами. Теперь он стоит на мысе, а лишний убирается. Всё купленное остаётся, разница в цене возвращается
  mig() {
    if (!S || window.Visit?.on) return; const bad = p => p.id === 'myhouse'; if (S.placed.some(bad)) S.placed = S.placed.filter(p => !bad(p)); delete S.inv.myhouse; if (S.bag) delete S.bag.myhouse; const d = this.d; if (d.v === 2) return; d.v = 2; let n = 0;
    for (let i = 1; i < this.lv; i++) n += this.OLD.l[i] - this.LV[i][1]; for (const k in d.r) if (d.r[k]) { const q = this.RM.find(r => r[0] === k); if (q) n += this.OLD.r[k] - q[3]; }
    for (const k of Object.keys(d.r)) { const m = this.near(k); if (d.r[k] && m && m !== 'hall') d.r[m] = 1; } if (n > 0) { S.coins += n; d.back = n; } delete d.hi;
    // Комнаты стали просторнее: мебель расходится вместе со стенами
    const was = { bed: [12, 8.6], cook: [12, 8.6], green: [15, 11], books: [14, 10], cups: [17, 10], stars: [14, 12], throne: [20, 14], hall: [[9, 7], [11, 8], [13, 9], [15, 10], [18, 11.5], [21, 13], [25, 15]][this.lv - 1] }, now = this.SZ; for (const r in d.f) { const a = was[r], b = r === 'hall' ? now.hall[this.lv - 1] : now[r]; if (a) for (const q of d.f[r]) { q[1] = +(q[1] * b[0] / a[0]).toFixed(2); q[2] = +(q[2] * b[1] / a[1]).toFixed(2); } } d.ev = 1;
  },
  // Дом ещё пустой: один раз напоминаем, что его можно обставить, и подсвечиваем кнопку
  tip() {
    if (!S?.char || Keep.off || window.Visit?.on) return; const d = this.d, q = this.news ? 1 : 0; if (this._nw !== q && !$('#nav').hidden) { this._nw = q; UI.nav(); }
    if (d.h2 || !d.hi || Object.values(d.f).some(f => f.length) || S.gd >= 0 && S.gd < 90 && S.gd < Guide.L.length || Guide.busy() || World.edit || performance.now() < 25000) return; d.h2 = 1; save();
    Guide.done('Внутри твоего дома можно всё обставить: мебель, обои, пол и новые комнаты. Жми «Мой дом» в меню.', 14000); $('#nav [data-a=house]')?.classList.add('hint'); Sound.play('pop');
  },
  // Один раз показываем, где дом
  hello() {
    if (!S?.char || Keep.off || window.Visit?.on || this.ask) return; const d = this.d; if (d.hi || UI.open || Games.active || World.edit || $('#nav').hidden || World.hero?.room || World.hero?.sit || S.total < 1 && !d.back && this.lv < 2) return;
    this.ask = 1; d.hi = 1; save(); const b = UI.sheet('У тебя есть свой дом', `<div class="center"><img alt="" data-t="m:hs${this.lv}" style="width:210px;height:170px;object-fit:contain"><p>Он стоит на Домашнем мысе, на юге острова. За монеты дом вырастет до замка, комнаты пристроятся рядом, а внутрь можно принести мебель.</p>${d.back ? `<p class="mt">Цены стали ниже, поэтому разница вернулась: <i class="coin"></i> +${this.money(d.back)}</p>` : ''}<div class="row" style="justify-content:center;margin-top:18px"><button class="btn big put">Пойти к дому</button><button class="btn g lt">Потом</button></div></div>`, { size: 's' }); delete d.back; UI.hud(); $('.put', b).onclick = () => { UI.close(); window.HomeIsle?.go(); }; $('.lt', b).onclick = () => { UI.close(); UI.toast('Дом отмечен на карте острова'); };
  }
};
window.Home = Home; PLACES.push({ id: 'cape', n: 'Домашний мыс', x: -44, z: 73, r: 20, m: 'home', hide: 1 });
setInterval(() => { Home.hello(); Home.tip(); }, 5000);
