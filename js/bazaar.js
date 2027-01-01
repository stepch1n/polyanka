// Новая одежда и торговка: старая барсучиха прилетает на лоскутном шаре раз в два-три дня
// tr: только у торговки, sec: тайна с шансом полпроцента за прилёт
for (const [s, L] of Object.entries({
  hat: [['bucket', 'Джинсовая панамка', 60], ['ushanka', 'Шапка-ушанка', 95], ['acornhat', 'Шапка-жёлудь', 80], ['lacecap', 'Кружевной чепчик', 65], ['daisyband', 'Ободок с ромашками', 55], ['teacup', 'Чашечка на голове', 900, 1], ['nesthat', 'Гнездо с птенцами', 1200, 1], ['lighthat', 'Маячок на макушке', 1500, 1], ['jellyhat', 'Сонная медуза', 1900, 1], ['moonhat', 'Ночник-месяц', 1400, 1], ['cloudhat', 'Облако с радугой', 1700, 1]],
  face: [['rainbowglass', 'Радужные очки', 70], ['catwhisk', 'Кошачий носик', 40], ['festmask', 'Маска с ярмарки', 1100, 1], ['crystalglass', 'Хрустальные очки', 1300, 1]],
  neck: [['capelet', 'Розовая пелеринка', 85], ['necktie', 'Полосатый галстук', 50], ['leafscarf', 'Шарф из осенних листьев', 950, 1], ['moonpend', 'Лунный кулон', 1600, 1]],
  body: [['denimjacket', 'Джинсовая куртка', 110], ['sundress', 'Сарафан с подсолнухами', 130], ['plaidshirt', 'Клетчатая рубашка', 75], ['overcoat', 'Тёплое пальто', 145], ['gardener', 'Комбинезон садовницы', 105], ['icedress', 'Платье-мороженое', 160], ['patchcoat', 'Лоскутный кафтан', 1500, 1], ['mushdress', 'Платье-грибочек', 1700, 1], ['auroradress', 'Платье северного сияния', 2800, 1], ['clockvest', 'Жилет часовщика', 1400, 1], ['kelpgown', 'Наряд морской глубины', 2300, 1]],
  back: [['leafwings', 'Крылья из листьев', 150], ['schoolbag', 'Ранец с книжками', 85], ['snowboard', 'Сноуборд', 120], ['kite', 'Воздушный змей', 100], ['cloudpack', 'Рюкзак-облачко', 1300, 1], ['beetlewings', 'Надкрылья божьей коровки', 1600, 1], ['fantail', 'Веер из звёздных перьев', 2600, 1], ['lampyoke', 'Коромысло с фонариками', 1800, 1], ['windkey', 'Заводной ключик', 1200, 1], ['scrollpack', 'Короб со свитками', 1100, 1]],
  hand: [['picnicbask', 'Корзинка для пикника', 60], ['paperfan', 'Бумажный веер', 70], ['bigbrush', 'Большая кисть', 65], ['fishlamp', 'Фонарик-рыбка', 1200, 1], ['hourglass', 'Песочные часы', 1000, 1], ['starnet', 'Сачок для звёзд', 1500, 1]],
  feet: [['sandals', 'Сандалии с цветком', 50], ['loafers', 'Лаковые лоферы', 75], ['rollers', 'Роликовые коньки', 105], ['stripesocks', 'Полосатые носочки', 35], ['foxslip', 'Тапочки-лисички', 70], ['clogs', 'Деревянные башмачки', 800, 1], ['cloudshoes', 'Башмачки-облачка', 1300, 1], ['frogboots', 'Сапожки-лягушата', 900, 1], ['elfshoes', 'Туфли с бубенцом', 1000, 1], ['starboots', 'Сапоги звездочёта', 1700, 1], ['coralshoes', 'Коралловые туфельки', 1100, 1]]
})) for (const [id, n, p, tr] of L) CLOTHES[id] = tr ? { n, s, p, uq: 1, tr: 1 } : { n, s, p };
Object.assign(CLOTHES, {
  skycloak: { n: 'Плащ ночного неба', s: 'body', p: 24000, uq: 1, sec: 1, say: 'Внутри плывут настоящие звёзды' }, glasswings: { n: 'Витражные крылья', s: 'back', p: 20000, uq: 1, sec: 1, say: 'Свет сквозь них ложится цветными пятнами' },
  springboots: { n: 'Весенние сапожки', s: 'feet', p: 15000, uq: 1, sec: 1, say: 'Где ступишь, там цветок' }, housepack: { n: 'Рюкзак-домик', s: 'back', p: 18000, uq: 1, sec: 1, say: 'В окошке свет. Там кто-то живёт' }
});
// ---------- Мебель для домика: обычный магазин ----------
for (const [id, n, p, w, h, sit, x] of [['fn_fire', 'Камин с полкой', 420, 150, 190], ['fn_ward', 'Розовый шкаф', 260, 120, 180], ['fn_buffet', 'Буфет с посудой', 320, 130, 180], ['fn_dine', 'Обеденный стол', 190, 170, 110], ['fn_rug', 'Круглый коврик', 90, 200, 40], ['fn_runner', 'Ковровая дорожка', 110, 210, 40], ['fn_lamp', 'Торшер с бахромой', 120, 70, 150], ['fn_night', 'Тумбочка с ночником', 130, 70, 110], ['fn_canopy', 'Кровать с балдахином', 680, 190, 200, 52, { sleep: 1 }], ['fn_desk', 'Письменный стол', 240, 140, 120], ['fn_aqua', 'Аквариум', 380, 120, 120], ['fn_gclock', 'Напольные часы', 290, 70, 190], ['fn_ficus', 'Фикус в горшке', 95, 80, 150], ['fn_toys', 'Сундук с игрушками', 170, 130, 110], ['fn_mirror', 'Зеркало с бантом', 180, 90, 170], ['fn_bean', 'Кресло-мешок', 140, 110, 100, 40], ['fn_pillow', 'Гора подушек', 75, 90, 60, 34]]) ITEMS[id] = { n, cat: 'furn', p, w, h, ...(sit ? { sit } : {}), ...x };
// ---------- Редкости, которые возит только барсучиха ----------
for (const [id, n, p, w, h, sit] of [['bz_carpet', 'Ковёр-самолёт', 4200, 200, 80, 40], ['bz_moonfish', 'Лунный карп', 3200, 120, 150], ['bz_whale', 'Облачный китёнок', 4800, 120, 130], ['bz_music', 'Музыкальная шкатулка', 1500, 110, 130], ['bz_jar', 'Банка с галактикой', 2200, 90, 130], ['bz_ship', 'Кораблик в бутылке', 1300, 150, 90], ['bz_potion', 'Полка с зельями', 1700, 120, 170], ['bz_chess', 'Большие шахматы', 1600, 170, 100], ['bz_birds', 'Клетка со светлячками-птицами', 2600, 100, 150], ['bz_crystal', 'Кристальное дерево', 3000, 130, 150], ['bz_weather', 'Домик погоды', 1900, 120, 160], ['bz_dream', 'Ловец снов', 1100, 110, 160]]) ITEMS[id] = { n, cat: sit ? 'furn' : 'decor', p, w, h, uq: 1, tr: 1, ...(sit ? { sit } : {}) };
// ---------- Торговка ----------
NPCS.badger = { n: 'Старая Заплатка', ch: 'badger', wear: {}, off: 1, x: 0, z: 0, talk() {
  const d = Bazaar.d, sec = Bazaar.secret(), left = Bazaar.left.length, o = left ? [['Что под плащом?', () => Bazaar.open()], ['Пока', null]] : [['Пока', null]]; Badger.show(1);
  if (!d.met) { d.met = 1; return { t: ['Хм. Остров. Тёплый.', 'Заплатка я. Летаю, торгую. Долго нигде не сижу.', sec ? 'Есть и одна… особая вещь. Тс-с.' : 'Смотри, пока ветер тихий.'], o }; }
  if (!left) return { t: [pick(['Пусто. Всё унесли.', 'Плащ теперь лёгкий. Полечу легко.'])], o };
  return { t: [sec ? pick(['Тс-с. Сегодня есть… кое-что.', 'Шар светится? Тебе показалось. Хе-хе.', 'Не всем показываю. Тебе покажу.']) : d.b ? pick(['Носи бережно.', 'Хороший выбор. Ещё?', 'Ветер пока терпит.']) : pick(['Смотри. Руками не трогай.', 'Ветер принёс. Ветер унесёт.', 'Вещи старые. Истории новые.', 'Хм. Опять ты. Хорошо.'])], o };
} };
// isl.bad: at когда прилетит, till до какого часа стоит, st товары, b сколько куплено, no номер прилёта, old прошлые товары
const Bazaar = {
  DAY: 864e5, N: 6, get d() { return isl('bad'); }, get here() { const d = S.isl?.bad; return !!d?.st && Date.now() < d.till; }, get left() { return (this.d.st || []).filter(q => !q[1]); },
  secret() { return this.left.some(q => thing(q[0])?.sec); },
  has: id => ownsAny(id) || Home.count(id) > 0,
  price: id => { const t = thing(id); return t.tr || t.sec ? t.p : Math.round(t.p * .06) * 10; },
  // Большой запас, но за раз только несколько вещей. Сначала то, чего ещё нет, и не то же, что в прошлый раз
  roll(rnd = Math.random) {
    const A = { ...CLOTHES, ...ITEMS }, old = this.d.old || [], ids = Object.keys(A), take = (L, n) => { const o = []; L = [...L]; while (o.length < n && L.length) o.push(L.splice(Math.floor(rnd() * L.length), 1)[0]); return o; }, fresh1 = L => { const a = L.filter(i => !this.has(i) && !old.includes(i)); return a.length ? a : L.filter(i => !this.has(i)); };
    const sec = ids.filter(i => A[i].sec && !this.has(i) && rnd() < .005), cl = take(fresh1(ids.filter(i => A[i].tr && CLOTHES[i])), 3), it = take(fresh1(ids.filter(i => A[i].tr && ITEMS[i])), 2); let r = [...sec, ...cl, ...it];
    const sh = ids.filter(i => !A[i].uq && A[i].p >= 60 && !this.has(i) && (CLOTHES[i] || /^(furn|decor)$/.test(A[i].cat))); r.push(...take(sh, Math.max(0, this.N - r.length))); if (r.length < this.N) r.push(...take(ids.filter(i => A[i].tr && ITEMS[i] && !r.includes(i)), this.N - r.length)); return r.map(i => [i, 0]);
  },
  // Раз в секунду: пора ли прилететь или улететь. Стоит сутки с той минуты, как её увидели, потом её нет два-три дня
  tick(I) {
    if (Visit.on || !S.char || G && trial()) return; const d = this.d, t = Date.now(), B = window.Badger; d.at ||= t + (S.total > 2 ? 0 : 12e5); if (d.at > t + 4 * this.DAY) d.at = t + 2 * this.DAY;
    if (d.st && t >= d.till) { d.old = d.st.map(q => q[0]); delete d.st; delete d.b; d.at = Math.max(t, d.till + (1 + Math.random()) * this.DAY); save(); if (B.o) { if (UI.open === 'bazaar') UI.close(); B.leave(); UI.toast('Лоскутный шар улетел. Вернётся через пару дней'); } return; }
    if (!d.st) { if (t < d.at || B.o || World.edit || !$('#modal').hidden || UI.open) return; d.st = this.roll(); d.till = t + this.DAY; d.no = (d.no || 0) + 1; save(); B.make(I, 1); UI.banner('В небе лоскутный шар', 'Летит торговка', 'Она пробудет сутки. На карте острова видно, где шар'); Sound.play('magic'); return; }
    if (!B.o) B.make(I, 0);
  },
  time() { const m = Math.max(1, Math.round((this.d.till - Date.now()) / 6e4)), h = Math.round(m / 60); return m < 60 ? `${m} ${plural(m, 'минуту', 'минуты', 'минут')}` : `${h} ${plural(h, 'час', 'часа', 'часов')}`; },
  pin(X, Y) { const o = window.Badger?.o; return o && o.st !== 'out' ? `<span class="bzp${o.sec ? ' s' : ''}" title="Лоскутный шар" style="left:${X(o.x)}%;top:${Y(o.z)}%"><img alt="" data-t="m:bz_balloon"></span>` : ''; },
  open() {
    const d = this.d; if (!this.here) return; Badger.show(1); const sl = { ...S.wear }, pic = id => { const c = CLOTHES[id]; return c ? `<img alt="" data-t="cloth:${id}"><img alt="" class="on" data-t="wear:${[S.char, ...['hat', 'face', 'neck', 'body', 'back', 'hand', 'feet'].filter(s => s !== c.s && sl[s]).map(s => sl[s]), id].join('~')}">` : `<img alt="" data-t="item:${id}">`; };
    const b = UI.sheet('Под плащом', `<div class="bzr"><p>${this.secret() ? 'Тс-с. Вот это никому больше не показываю.' : 'Каждая вещь одна. Улетит со мной и вернётся не скоро.'}<small>Шар улетит через ${this.time()}</small></p><div class="bzg">${d.st.map(([id, q], i) => { const t = thing(id), p = this.price(id), no = !q && CLOTHES[id] && this.has(id); return `<div class="bz${t.sec ? ' s' : ''}${q ? ' q' : ''}${Rar.cl(id)}"><i></i>${Rar.tag(id)}${pic(id)}<b>${t.n}</b>${t.sec ? `<small>${t.say}</small>` : ''}${q ? '<em>Твоё</em>' : no ? '<em>Уже есть</em>' : `<button class="btn" data-i="${i}"${S.coins < p ? ' data-no="1"' : ''}><i class="coin"></i> ${Home.money(p)}</button>`}</div>`; }).join('')}</div></div>`, { id: 'bazaar' });
    UI.open = 'bazaar'; this.tabs(b, 0); $$('[data-i]', b).forEach(e => e.onclick = () => this.buy(+e.dataset.i));
  },
  buy(i) {
    const q = this.d.st?.[i]; if (!q || q[1] || !this.here) return 0; const id = q[0], t = thing(id); if (CLOTHES[id] && this.has(id) || !Home.pay(this.price(id))) return 0; q[1] = 1; this.d.b = (this.d.b || 0) + 1; gain(id); save(); UI.hud();
    if (t.sec) { if (Badger.o) Badger.o.sec = this.secret(); UI.found('Секретная вещь', [id], 0, `${t.say}. Ждёт тебя в гардеробе.`); Sound.play('win'); UI.confetti(60); } else { Sound.play('good'); UI.toast(`${t.n}: ${CLOTHES[id] ? 'уже в гардеробе' : 'лежит в запасах'}`); this.open(); } return 1;
  }
};
window.Bazaar = Bazaar;
