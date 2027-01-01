// Свой домик: растёт за монеты от халупы до замка, комнаты докупаются, внутри стоит мебель из запасов
Object.assign(ITEMS, { myhouse: { n: 'Мой домик', cat: 'house', p: 0, w: 260, h: 260, uq: 1 } });
const Home = {
  // Ступени: [название, цена, что меняется]
  LV: [['Халупа', 0, 'Крыша течёт, дверь скрипит, зато своя'], ['Хижина', 1500, 'Крепкие брёвна, крылечко и место под спальню'], ['Домик с двором', 5000, 'Черепица, забор, яблонька и место под кухню'], ['Большой дом', 12000, 'Два этажа и балкон, зимний сад и библиотека'], ['Усадьба', 28000, 'Крылья с колоннами, фонтан и зал трофеев'], ['Поместье с башней', 60000, 'Каменная башня, а в ней обсерватория'], ['Замок', 120000, 'Четыре башни, мост, флаги и тронный зал']],
  // Комнаты: id, название, с какой ступени, цена, зачем, картинка
  RM: [['hall', 'Главная комната', 1, 0, 'Растёт вместе с домом', 'item:sofa'], ['bed', 'Спальня', 2, 1200, 'Гардероб под рукой и крепкий сон', 'item:bed'], ['cook', 'Кухня', 3, 3000, 'Плита: готовить можно прямо дома', 'item:table'], ['green', 'Зимний сад', 4, 7000, 'Раз в день здесь созревает урожай', 'item:orange'], ['books', 'Библиотека', 4, 9000, 'Альбом находок и тихое кресло', 'item:bookshelf'], ['cups', 'Зал трофеев', 5, 18000, 'Лучший улов на стенах и доска с жетонами', 'm:p_crown'], ['stars', 'Обсерватория', 6, 35000, 'Телескоп: раз в день падает звезда', 'item:telescope'], ['throne', 'Тронный зал', 7, 70000, 'Для того, кто построил замок', 'm:hs7']],
  // Обои и полы: покупаются один раз, потом годятся для всех комнат
  WP: [['Старые доски', 0], ['Сливочная штукатурка', 300], ['Розовая полоска', 600], ['Мятный горошек', 600], ['Тёплое дерево', 1500], ['Полевые цветы', 1200], ['Сердечки', 1200], ['Облака', 1800], ['Папоротники', 1800], ['Ночные звёзды', 2500], ['Серый камень', 2500], ['Королевский узор', 7000]],
  FL: [['Старые доски', 0], ['Дубовая доска', 500], ['Мятная плитка', 900], ['Шахматка', 1200], ['Паркет ёлочкой', 1800], ['Пушистый ковёр', 1500], ['Каменные плиты', 2000], ['Мягкий мох', 2500], ['Звёздный пол', 5000], ['Мрамор с золотом', 8000]],
  // Что по умолчанию в комнате: обои и пол
  DF: { bed: [6, 1], cook: [3, 2], green: [8, 7], books: [4, 4], cups: [4, 4], stars: [9, 8], throne: [11, 9] }, MAX: 60,
  get d() { const d = isl('home'); d.r ||= {}; d.f ||= {}; d.w ||= {}; d.g ||= {}; d.pw ||= {}; d.pg ||= {}; return d; },
  get lv() { return clamp(Math.floor(S.isl?.home?.l) || 1, 1, 7); },
  has(r) { return r === 'hall' || !!this.d.r[r]; },
  look(r) { const l = this.lv, d = this.d, q = this.DF[r] || (l < 2 ? [0, 0] : l < 4 ? [1, 1] : l < 7 ? [4, 4] : [11, 9]); return [d.w[r] ?? q[0], d.g[r] ?? q[1]]; },
  count(id) { const f = S.isl?.home?.f; if (!f) return 0; let n = 0; for (const k in f) for (const q of f[k]) if (q[0] === id) n++; return n; },
  // В дом помещается мебель, декор и небольшие растения. Пруды, механизмы и питомцы живут на острове
  fits(id) { const i = ITEMS[id]; return !!i && /^(furn|decor|nature|craft)$/.test(i.cat) && !i.pet && !i.belt && !i.au && !/^(pond|ice|f_|s_)/.test(id) && !SRC[id]; },
  get free() { return Object.keys(ITEMS).filter(i => this.fits(i) && freeCount(i)); },
  // Копия для гостей: только вид, проверяем каждое поле
  pack() { const d = this.d; return { l: this.lv, r: Object.keys(d.r).filter(k => d.r[k]), f: d.f, w: d.w, g: d.g }; },
  clean(o) {
    if (!o || typeof o !== 'object') return { l: 1 }; const N = (v, a, b, q) => Number.isFinite(+v) ? clamp(+v, a, b) : q, K = this.RM.map(r => r[0]), I = (w, n) => Object.fromEntries(Object.entries(w && typeof w === 'object' ? w : {}).filter(([k, v]) => K.includes(k) && Number.isInteger(v) && v >= 0 && v < n)), f = {};
    for (const k of K) if (Array.isArray(o.f?.[k])) f[k] = o.f[k].slice(0, this.MAX).filter(q => Array.isArray(q) && Object.hasOwn(ITEMS, q[0]) && this.fits(q[0])).map(q => [q[0], N(q[1], -20, 20, 0), N(q[2], -20, 20, 0), N(q[3], -20, 20, 0), N(q[4], .4, 3, 1), N(q[5], 0, 6, 0)]);
    return { l: Math.floor(N(o.l, 1, 7, 1)), r: Object.fromEntries((Array.isArray(o.r) ? o.r : []).filter(k => K.includes(k)).map(k => [k, 1])), f, w: I(o.w, this.WP.length), g: I(o.g, this.FL.length) };
  },
  pay(n) { if (S.coins < n) { Sound.play('bad'); UI.toast(`Не хватает: ещё ${thingsWord(n - S.coins)}`); return 0; } S.coins -= n; Sound.play('coin'); save(); UI.hud(); return 1; },
  money: n => String(n).replace(/\B(?=(\d{3})+$)/g, ' '),
  // ---------- Окно домика ----------
  open() {
    if (window.Visit?.on) return this.enter(); const l = this.lv, L = this.LV, nx = L[l], b = UI.sheet('Мой домик', `<div class="hm"><div class="now"><img alt="" data-t="m:hs${l}"><b>${L[l - 1][0]}</b><small>${L[l - 1][2]}</small></div>${nx ? `<div class="nxt"><img alt="" data-t="m:hs${l + 1}"><b>${nx[0]}</b><small>${nx[2]}</small><button class="btn up"${S.coins < nx[1] ? ' data-no="1"' : ''}>Построить <i class="coin"></i> ${this.money(nx[1])}</button></div>` : '<div class="nxt full"><b>Выше замка только облака</b><small>Остались комнаты, обои и мебель</small></div>'}</div><div class="hsteps">${L.map((q, i) => `<i class="${i < l ? 'on' : ''}" title="${q[0]}"></i>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn big ent">Войти в дом</button></div><h3 class="mt">Комнаты</h3><div class="grid rooms">${this.RM.slice(1).map(r => { const h = this.has(r[0]), ok = l >= r[2]; return `<button class="thing${h ? ' own' : ''}" data-r="${r[0]}" ${h || !ok ? 'disabled' : ''}><img alt="" data-t="${r[5]}">${r[1]}<small>${r[4]}</small><span class="price ${!h && ok && S.coins < r[3] ? 'no' : ''}">${h ? 'Построена' : ok ? `<i class="coin"></i> ${this.money(r[3])}` : `Ступень «${L[r[2] - 1][0]}»`}</span></button>`; }).join('')}</div>`, { size: 'm', head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span>${purse()}</span></div>` });
    $('.ent', b).onclick = () => this.enter(); $('.up', b)?.addEventListener('click', () => this.up()); $$('[data-r]', b).forEach(e => e.onclick = () => { if (this.buy(e.dataset.r)) this.open(); });
  },
  buy(id) { const r = this.RM.find(q => q[0] === id); if (!r || this.has(id) || this.lv < r[2] || !this.pay(r[3])) return 0; this.d.r[id] = 1; save(); Sound.play('win'); UI.toast(`${r[1]}: готово, заходи`); return 1; },
  up() { const q = this.LV[this.lv]; if (!q || !this.pay(q[1])) return; this.d.l = this.lv + 1; save(); UI.close(); window.HomeIsle?.build(q[0]); },
  enter() { UI.close(); window.Trips?.start('home'); },
  // Плита в кухне заменяет печку, остальные мастерские доступны, если они уже есть
  cook() { const L = ['f_oven', ...Object.keys(ITEMS).filter(i => /^f_/.test(i) && i !== 'f_oven' && i !== 'f_knit' && ownsAny(i))]; const b = UI.sheet('Кухня', `<p class="soft">На своей плите можно печь. Другие мастерские работают и отсюда, если они у тебя есть.</p><div class="grid mt">${L.map(i => `<button class="thing" data-i="${i}"><img alt="" data-t="item:${i}">${ITEMS[i].n}</button>`).join('')}</div>`, { size: 'm' }); $$('[data-i]', b).forEach(e => e.onclick = () => UI.factory(e.dataset.i)); },
  // ---------- Обои и пол ----------
  paper(k, r, done) { const L = k === 'w' ? this.WP : this.FL, own = this.d['p' + k], cur = () => this.look(r)[k === 'w' ? 0 : 1], ok = i => !L[i][1] || own[i] || Object.values(this.DF).some((q, n) => this.has(Object.keys(this.DF)[n]) && q[k === 'w' ? 0 : 1] === i) || cur() === i; const b = UI.sheet(k === 'w' ? 'Обои' : 'Пол', `<p class="soft">Купленное один раз можно клеить и стелить в любой комнате.</p><div class="grid mt papers"></div>`, { size: 'm', head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span class="cn"></span></div>` }), draw = () => { $('#modal .cn').textContent = purse(); $('.grid', b).innerHTML = L.map((q, i) => `<button class="thing${cur() === i ? ' on' : ''}" data-i="${i}"><img alt="" src="${window.HomeIn.pic(k, i)}">${q[0]}<span class="price ${!ok(i) && S.coins < q[1] ? 'no' : ''}">${cur() === i ? 'Сейчас' : ok(i) ? 'Выбрать' : `<i class="coin"></i> ${this.money(q[1])}`}</span></button>`).join(''); $$('[data-i]', b).forEach(e => e.onclick = () => { const i = +e.dataset.i; if (!ok(i)) { if (!this.pay(L[i][1])) return; own[i] = 1; } this.d[k === 'w' ? 'w' : 'g'][r] = i; Sound.play('pop'); save(); done(); draw(); }); }; draw(); },
  // ---------- Участок для новичка ----------
  // Один раз рассказываем про домик и предлагаем место рядом
  hello() {
    if (!S?.char || Keep.off || window.Visit?.on || this.ask) return; if (!ownsAny('myhouse')) { gain('myhouse'); save(); } const d = this.d; if (d.hi || UI.open || Games.active || World.edit || $('#nav').hidden || World.hero?.room || World.hero?.sit) return; if (placedCount('myhouse')) { d.hi = 1; return save(); }
    this.ask = 1; d.hi = 1; save(); const b = UI.sheet('У тебя теперь есть свой домик', `<div class="center"><img alt="" data-t="m:hs1" style="width:210px;height:170px;object-fit:contain"><p>Пока это халупа: крыша в заплатках и труба набок. Но она твоя, и за монеты вырастет до замка. Внутрь можно поставить мебель из магазина.</p><div class="row mt" style="justify-content:center"><button class="btn big put">Поставить рядом</button><button class="btn g lt">Потом</button></div></div>`, { size: 's' }); $('.put', b).onclick = () => { UI.close(); window.HomeIsle?.settle(); }; $('.lt', b).onclick = () => { UI.close(); UI.toast('Домик ждёт в запасах: Обустроить, вкладка «Домики»'); };
  }
};
window.Home = Home;
setInterval(() => Home.hello(), 5000);
