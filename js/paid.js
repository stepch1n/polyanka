// Редкость вещей, ступени цен, особый мешок торговки, вещи для дома и подписка. Оплаты нет, деньги не списываются
// ---------- Ступени цен ----------
// Час игры даёт примерно 1000-1300 монет. Обычная вещь: несколько минут, необычная: четверть часа, редкая: полчаса и больше, легендарная: пара часов
const tier = (p, L) => { const q = L.find(q => p < q[0]) || L.at(-1); return Math.round(p * q[1] / 10) * 10; };
for (const i in CLOTHES) { const c = CLOTHES[i]; if (c.uq) { c.r = c.sec ? 5 : c.tr ? c.p < 1500 ? 3 : 4 : 4; continue; } c.r = c.p < 65 ? 1 : c.p < 105 ? 2 : c.p < 160 ? 3 : 4; c.p = tier(c.p, [[65, 1.5], [105, 2.6], [160, 4.6], [999, 7.5]]); }
for (const i in ITEMS) { const c = ITEMS[i]; if (c.tr) c.r = c.p < 1500 ? 3 : 4; else if (!c.uq && /^(furn|decor|nature|big|house)$/.test(c.cat) && c.p >= 60) c.p = tier(c.p, [[150, 1.4], [300, 2], [9999, 2.6]]); }
for (const w of WONDERS) w[2] *= 2;
// ---------- Особый мешок: 36 вещей за деньги ----------
// [id, название, слот или полка, редкость, что это, ширина, высота, сиденье]
const PAID = [
  ['pw_bub', 'Чаша с живым огнём', 'hand', 1, 'Пламя не обжигает, пока держишь'], ['pw_boa', 'Мантия с мехом', 'neck', 1, 'Мех северной лисы на плечах'], ['pw_lamps', 'Ожерелье хранителя света', 'neck', 1, 'Семь огоньков светят в темноте'], ['pw_vr', 'Очки механика', 'face', 1, 'С шестерёнкой сбоку'], ['pw_cat', 'Шлем с рысьими ушами', 'hat', 2, 'Слышит каждый шорох в лесу'], ['pw_cake', 'Корона урожая', 'hat', 2, 'Колосья и ягоды осеннего праздника'],
  ['pw_glass', 'Линзы звёздной пыли', 'face', 2, 'В стёклах плывёт космос'], ['pw_tea', 'Котелок и плащ-палатка', 'back', 2, 'Пар идёт, чай всегда горячий'], ['pw_iceshoe', 'Сапоги инея', 'feet', 2, 'Не тают даже у камина'], ['pw_cloud', 'Мантия бури', 'body', 2, 'По краю плаща бегут молнии'], ['pw_aqua', 'Шлем морского стража', 'hat', 3, 'Гребень из плавника и жемчуг'], ['pw_staff', 'Посох утренней звезды', 'hand', 3, 'Звезда в кольце не гаснет'],
  ['pw_cakedress', 'Королевское платье', 'body', 3, 'Три яруса парчи и рубины'], ['pw_knight', 'Доспех рыцаря', 'body', 3, 'Кованая сталь с рубином на груди'], ['pw_jet', 'Посох и свиток', 'back', 3, 'Древний посох и карта дальних земель'], ['pw_drag', 'Драконий шлем', 'hat', 3, 'Рога и чешуя старого дракона'], ['pw_castle', 'Крылатый шлем', 'hat', 4, 'Два серебряных крыла по бокам'], ['pw_moonw', 'Крылья лунного света', 'back', 4, 'С них свисают маленькие звёзды'], ['pw_galdress', 'Платье звёздной ночи', 'body', 4, 'Звёздные рукава и две планеты вокруг'], ['pw_phoenix', 'Крылья феникса', 'back', 5, 'Каждое перо светится, как уголёк'],
  ['pi_book', 'Трон из книг', 'furn', 1, 'Можно сидеть и читать', 110, 130, 47], ['pi_lamp', 'Фонарь с месяцем', 'decor', 1, 'Месяц качается на ветру', 110, 160], ['pi_bench', 'Скамья вожака', 'furn', 1, 'Резные волчьи головы и мягкая шкура', 150, 120, 43], ['pi_well', 'Колодец желаний', 'decor', 2, 'На дне блестят монетки', 130, 170], ['pi_rain', 'Радужный источник', 'decor', 2, 'Вытекает и прячется в камнях', 210, 140], ['pi_icecart', 'Лавка ледяных сладостей', 'decor', 2, 'Лёд с горы и ягоды под навесом', 140, 190],
  ['pi_candy', 'Дерево светильников', 'nature', 2, 'Девять фонарей горят в кроне', 150, 210], ['pi_harp', 'Золотая арфа', 'furn', 2, 'Струны светятся', 120, 160], ['pi_shroom', 'Дом-гриб со светом', 'house', 3, 'За дверью кто-то печёт блинчики', 160, 160], ['pi_swan', 'Пруд с лебедями', 'decor', 3, 'Лебеди кружат вокруг лилии', 220, 110], ['pi_clock', 'Башня с часами', 'decor', 3, 'Башенка с балкончиком цветов', 130, 240], ['pi_bear', 'Медведь-хранитель', 'furn', 3, 'На коленях хватит места', 160, 200, 45],
  ['pi_balloon', 'Шар путешественника', 'decor', 4, 'В корзине припасы и тёплый огонёк', 160, 270], ['pi_coach', 'Дорожная повозка', 'decor', 4, 'Крепкие колёса и тёплый фонарь', 170, 180], ['pi_stone', 'Каменный дракон', 'decor', 4, 'Оброс мхом и стал очень добрым', 180, 190], ['pi_gate', 'Врата из камня', 'decor', 5, 'Внутри медленно вращается галактика', 190, 190]
];
// Цена по редкости: себе и в подарок. Пятая ступень: вещи с шансом один процент
const USD = [0, [.99, .79], [1.99, 1.49], [2.99, 1.99], [4.99, 3.99], [9.99, 7.99]];
const addPaid = ([id, n, s, r, d, w, h, sit], x) => { const t = w ? ITEMS[id] = { n, cat: s, p: 900, w, h, uq: 1, pd: 1, r, line: d, ...(sit ? { sit } : {}) } : CLOTHES[id] = { n, s, p: 900, uq: 1, pd: 1, r, say: d }; PLUS[id] = { n, d, me: USD[r][0], gift: USD[r][1], pic: w ? 'item:' + id : 'cloth:' + id, it: 1, r, ...x }; return t; };
PAID.forEach(q => addPaid(q));
// ---------- Для дома ----------
const HPAID = [['ph_cafe', 'Травяная лавка', 'furn', 2, 'Сушёные травы, чайник и навес', 170, 180], ['ph_egg', 'Плетёный кокон', 'furn', 2, 'Покачивается, пока читаешь', 110, 190, 57], ['ph_bath', 'Дубовая купель', 'furn', 3, 'Горячая вода, доска и свеча', 170, 110, 51], ['ph_train', 'Железная дорога', 'furn', 3, 'Паровозик едет вокруг горы', 180, 100], ['ph_cine', 'Домашний театр', 'furn', 4, 'Бархатный занавес и свечи у сцены', 210, 170], ['ph_ship', 'Кровать-корабль', 'furn', 4, 'Парус, флажок и тёплые окошки', 190, 220, 75]];
const HSUB = [['ps_moon', 'Ночник-луна', 'furn', 3, 'Лежит на камнях и тихо светит', 110, 120], ['ps_cats', 'Дерево для лесных котов', 'furn', 3, 'Два кота уже заняли лучшие места', 150, 190], ['ps_tree', 'Дерево тумана', 'furn', 3, 'Из кроны капает тёплый дождик', 110, 170], ['ps_bed', 'Кровать под звёздами', 'furn', 4, 'Звёзды под тёмным пологом', 180, 170, 56]];
HPAID.forEach(q => addPaid(q)); HSUB.forEach(q => addPaid(q, { sub: 1, gift: 0 }));
// Облики дома: меняют вид снаружи на любой ступени, от халупы до замка
Object.assign(PLUS, { hsk1: { n: 'Пряничный дом', d: 'Стены как печенье, розовая глазурь и леденцы вокруг. Подходит к любой ступени', me: 4.99, gift: 3.99, pic: 'm:hk1_4', sk: 1, r: 4 }, hsk2: { n: 'Дом звёздной ночи', d: 'Синяя крыша, лиловые стены, а вокруг парят звёзды. Подходит к любой ступени', me: 4.99, gift: 3.99, pic: 'm:hk2_4', sk: 2, r: 4 }, hsk3: { n: 'Мятный дом', d: 'Мятные стены, бирюзовая крыша и белые цветы. Подходит к любой ступени', me: 2.99, pic: 'm:hk3_4', sk: 3, r: 3, sub: 1 } });
PLUS.sub.d = 'Всё платное из магазина, подарки подписчикам для дома и мятный облик, пока подписка действует';
Plus.list.splice(1, 0, 'hsk1', 'hsk2', 'hsk3', ...HSUB.map(q => q[0]), ...HPAID.map(q => q[0]));
// ---------- Редкость ----------
const Rar = window.Rar = {
  N: ['', 'Обычная', 'Необычная', 'Редкая', 'Легендарная', 'Тайная'], of: id => thing(id)?.r || PLUS[id]?.r || 0,
  tag(id) { const r = this.of(id); return r ? `<span class="rr r${r}">${this.N[r]}</span>` : ''; }, cl(id) { const r = this.of(id); return r ? ` q${r}` : ''; }
};
// Что делать по нажатию на платное: у хозяина вещь сразу его, остальным показываем цену
Plus.take = function (k, back, redraw) {
  const p = PLUS[k]; if (this.own !== 1) { this.offer(p.sub ? 'sub' : k, back); return 0; }
  if (p.sk) { const d = Home.d, on = d.sk === p.sk; d.sk = on ? 0 : p.sk; save(); Sound.play('magic'); UI.toast(on ? 'Дом снова выглядит как раньше' : `${p.n}: загляни на мыс`); redraw?.(); return 1; }
  if (CLOTHES[k] && ownsAny(k)) { UI.toast('Уже в гардеробе'); return 0; } gain(k); save(); Sound.play('good'); UI.toast(`${p.n}: ${CLOTHES[k] ? 'уже в гардеробе' : 'лежит в запасах'}`); redraw?.(); return 1;
};
Plus.tagp = function (k) { const p = PLUS[k]; if (this.own === 1) return p.sk ? Home.d.sk === p.sk ? 'Снять' : 'Примерить' : 'Бесплатно'; return p.sub ? 'По подписке' : this.price(p.me); };
// Полка «Особое» в окне дома
Plus.house = function (b) {
  const L = ['hsk1', 'hsk2', 'hsk3', ...HPAID.map(q => q[0]), ...HSUB.map(q => q[0])], g = el('<div><h3 class="mt">Особое для дома</h3><div class="grid rooms hsp"></div></div>'), box = $('.hsp', g), back = () => Home.open(); b.append(g);
  const draw = () => { box.innerHTML = L.map(k => `<button class="thing${Rar.cl(k)}" data-p="${k}"><img alt="" data-t="${PLUS[k].pic}">${PLUS[k].n}<small>${PLUS[k].sk ? 'Облик снаружи' : PLUS[k].d}</small><span class="price">${this.tagp(k)}</span></button>`).join(''); $$('[data-p]', box).forEach(e => e.onclick = () => this.take(e.dataset.p, back, draw)); }; draw(); this.check().then(v => v && box.isConnected && draw());
};
// ---------- Особый мешок у торговки ----------
Object.assign(Bazaar, {
  PN: 4, W: [0, 42, 31, 20, 7],
  // Четыре обычных места по весам и отдельно две вещи, каждая с шансом один процент за прилёт
  prl(rnd = Math.random) {
    const old = this.d.pold || [], r = PAID.filter(q => q[3] === 5 && !this.has(q[0]) && rnd() < .01).map(q => q[0]), free = q => !r.includes(q[0]) && !(CLOTHES[q[0]] && this.has(q[0]));
    for (let n = 0; n < 40 && r.length < this.PN; n++) { let x = rnd() * 100, k = 1; while (k < 4 && (x -= this.W[k]) > 0) k++; let L = PAID.filter(q => q[3] === k && free(q)); const f = L.filter(q => !old.includes(q[0])); if (f.length) L = f; if (L.length) r.push(L[Math.floor(rnd() * L.length)][0]); } return r;
  },
  paid() { const d = this.d; if (!Array.isArray(d.pd) || d.pn !== d.no) { d.pold = (d.pd || []).filter(i => PLUS[i]); d.pd = this.prl(); d.pn = d.no; save(); } return d.pd.filter(i => PLUS[i]); },
  tabs(b, k) { const t = el(`<div class="tabs bzt"><button class="tab${k ? '' : ' on'}" data-b="0"><i class="coin"></i> За монеты</button><button class="tab${k ? ' on' : ''}" data-b="1"><img alt="" data-t="m:p_star"> Особый мешок</button></div>`); $('.bzr', b).before(t); $$('[data-b]', t).forEach(e => e.onclick = () => +e.dataset.b ? this.bag() : this.open()); },
  bag() {
    if (!this.here) return; const sl = S.wear, L = this.paid(), pic = id => CLOTHES[id] ? `<img alt="" data-t="cloth:${id}"><img alt="" class="on" data-t="wear:${[S.char, ...['hat', 'face', 'neck', 'body', 'back', 'hand', 'feet'].filter(s => s !== CLOTHES[id].s && sl[s]).map(s => sl[s]), id].join('~')}">` : `<img alt="" data-t="item:${id}">`;
    const b = UI.sheet('Под плащом', `<div class="bzr"><p>Тут дороже. Зато больше нигде.<small>Шар улетит через ${this.time()}</small></p><div class="bzg${L.length === 4 ? ' two' : ''}">${L.map(id => `<div class="bz${Rar.cl(id)}${Rar.of(id) === 5 ? ' s' : ''}"><i></i>${Rar.tag(id)}${pic(id)}<b>${PLUS[id].n}</b><small>${PLUS[id].d}</small>${CLOTHES[id] && this.has(id) ? '<em>Уже есть</em>' : `<button class="btn" data-p="${id}">${Plus.tagp(id)}</button>`}</div>`).join('')}</div></div><p class="soft mt">Покупаешь ровно ту вещь, которую видишь. В мешке бывает 36 вещей, за прилёт он привозит четыре. Шанс места: обычная ${this.W[1]}%, необычная ${this.W[2]}%, редкая ${this.W[3]}%, легендарная ${this.W[4]}%. Две тайные вещи появляются с шансом 1% каждая.</p>`, { id: 'bazaar' });
    UI.open = 'bazaar'; this.tabs(b, 1); $$('[data-p]', b).forEach(e => e.onclick = () => Plus.take(e.dataset.p, () => this.bag(), () => this.bag())); if (!Plus.own) Plus.check().then(v => v && $('.bzg [data-p]', b)?.isConnected && this.bag());
  }
});
