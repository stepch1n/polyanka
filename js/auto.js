// Бобровая долина: милая автоматизация без чисел. Вещи, рецепты, уроки бобра и окна. Само движение живёт в js3/auto.js
CATS.auto = ['⚙️', 'Механизмы']; CAT_PIC.auto = 'm_wind';
Object.assign(ITEMS, {
  m_wind: { n: 'Ветрячок', p: 60, w: 100, h: 200, d: 'Четыре лепестка крутят четыре домика рядом' }, m_path: { n: 'Улиточья дорожка', p: 6, w: 100, h: 20, flat: 1, belt: 1, d: 'Сама несёт всё, что на неё положат' }, m_apple: { n: 'Щедрая яблоня', p: 40, w: 100, h: 180, d: 'Роняет яблоки туда, куда смотрит' },
  m_wheat: { n: 'Весёлая грядка', p: 40, w: 100, h: 100, d: 'Собирает пшеницу в снопики' }, m_bee: { n: 'Улей с ложкой', p: 60, w: 100, h: 130, d: 'Наливает мёд в горшочки' }, m_grind: { n: 'Домик-жернов', p: 70, w: 100, h: 160, d: 'Пшеница станет мукой, а яблоко вареньем' },
  m_oven: { n: 'Домик-печка', p: 90, w: 100, h: 170, d: 'Печёт из того, что приехало' }, m_sort: { n: 'Белка-сортировщица', p: 70, w: 100, h: 130, d: 'Одно отдаёт налево, остальное вперёд' }, m_table: { n: 'Стол для зверят', p: 60, w: 100, h: 110, d: 'Здесь всё съедят и скажут спасибо' },
  goldgear: { n: 'Золотая шестерёнка', cat: 'decor', p: 400, w: 130, h: 180, uq: 1, line: 'Бобёр сказал, что у меня золотые руки!' }
});
for (const k in ITEMS) if (k.startsWith('m_')) Object.assign(ITEMS[k], { cat: 'auto', uq: 1, au: 1 });
// Что получается из чего. Состав записан по алфавиту
const AU_THINGS = { apple: ['Яблоко', 'p_apple'], wheat: ['Пшеница', 'au_wheat'], honey: ['Мёд', 'p_honey'], flour: ['Мука', 'p_flour'], jam: ['Варенье', 'au_jam'], bread: ['Тёплый хлеб', 'au_bread'], baked: ['Печёное яблоко', 'au_baked'], pie: ['Яблочный пирог', 'p_pie'], ginger: ['Пряничный человечек', 'p_ginger'], caramel: ['Яблоко в карамели', 'au_caramel'], donut: ['Пончик с вареньем', 'p_donut'], lolly: ['Леденец', 'p_lolly'], candy: ['Медовая конфета', 'p_candy'], cake: ['Праздничный торт', 'p_cake'] };
const AU_REC = { flour: 'bread', apple: 'baked', honey: 'candy', 'apple+flour': 'pie', 'flour+honey': 'ginger', 'apple+honey': 'caramel', 'flour+jam': 'donut', 'honey+jam': 'lolly', 'apple+flour+honey': 'cake' };
const AU_SHOP = [['m_path', 2], ['m_apple', 2], ['m_wind', 2], ['m_table', 2], ['m_grind', 4], ['m_wheat', 4], ['m_oven', 5], ['m_sort', 7], ['m_bee', 7]];
const auImg = k => `<img alt="${AU_THINGS[k][0]}" title="${AU_THINGS[k][0]}" data-t="m:${AU_THINGS[k][1]}">`;
const Auto = window.Auto = {
  get a() { return isl('au'); }, got(k) { return (this.a.ate ||= {})[k] || 0; },
  give(o) { for (const k in o) for (let i = 0; i < o[k]; i++) gain(k); },
  // Уроки. need возвращает выполненную часть от 0 до 1
  goals: {
    1: ['Найди в долине три шестерёнки', () => (Auto.a.g || []).filter(Boolean).length / 3], 2: ['Пусть яблоки сами приедут к зверятам', () => Auto.got('apple') / 3], 3: ['Поставь жернов и сделай муку', () => (Auto.a.fl || 0) / 2], 4: ['Испеки хлеб и накорми зверят', () => Auto.got('bread') / 2],
    5: ['Привези в печку муку и яблоки: выйдет пирог', () => Auto.got('pie')], 6: ['Пусть белка разделит два разных груза', () => ((Auto.a.so || {}).l ? .5 : 0) + ((Auto.a.so || {}).f ? .5 : 0)], 7: ['Открой все рецепты', () => Object.keys(Auto.a.rc || {}).length / Object.keys(AU_THINGS).slice(5).length]
  },
  pill() {
    let b = $('#autask'); const s = this.a.s || 0, g = !Keep.off && this.goals[s], on = g && World.isle && !World.hero.room && Math.hypot(World.tgt.x + 120, World.tgt.z - 8) < 50 && !(UI.open && UI.open !== 'talk') && !Games.active; if (!on) { b?.remove(); return; } if (!b) document.body.append(b = el('<div id="autask"></div>'));
    const k = Math.min(1, g[1]()), hn = window.Machines?.hn, sh = window.Machines?.gh, h = `<img alt="" data-t="npc:bolt"><span>${k >= 1 && s < 7 ? 'Получилось! Расскажи Болтику' : g[0]}${k < 1 && hn ? `<small class="${hn.ok ? 'ok' : ''}">${hn.n ? `<b>${hn.n}</b> ` : ''}${hn.t}</small>` : ''}</span>${k < 1 && s > 1 && s < 7 && !hn?.ok ? `<button>${!sh ? 'Покажи, Болтик' : World.edit ? 'Спрятать' : 'Строить'}</button>` : ''}<i style="--k:${Math.round(k * 100)}%"></i>`;
    if (b._h !== h) { b._h = h; b.innerHTML = h; const q = $('button', b); if (q) q.onclick = () => { Sound.play('tap'); if (!sh) return this.help(); if (World.edit) Machines.unshow(); else this.look(); this.pill(); }; } this.seat(b);
  },
  // Табличка встаёт в верхний ряд между кнопками, а если там тесно, сразу под него
  seat(b) {
    const W = innerWidth, E = ['#hud', '#edbar', '#top'].flatMap(q => [...(document.querySelector(q)?.children || [])]).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height && r.top < 70 && r.bottom > 8), z = Size.z, w = z === 1 ? b.offsetWidth : b.getBoundingClientRect().width, C = E.map(r => [r.left - 12, r.right + 12]).sort((a, b) => a[0] - b[0]); let x = 10, best = null; for (const [l, r] of [...C, [W - 10, W]]) { if (l - x >= w) { const c = Math.max(x + w / 2, Math.min(l - w / 2, W / 2)); if (best == null || Math.abs(c - W / 2) < Math.abs(best - W / 2)) best = c; } x = Math.max(x, r); }
    const y = best != null ? 12 : Math.max(12, ...E.map(r => r.bottom), ...[$('#keys')?.getBoundingClientRect()].filter(r => r?.height && r.top < 130).map(r => r.bottom)) + 10; b.style.left = (best ?? W / 2) / z + 'px'; b.style.top = y / z + 'px';
  },
  // Болтик показывает, как собрать: прозрачный образец на поляне. Ставит всё игрок сам
  help() {
    const s = this.a.s, P = window.Machines?.PLAN[s]; if (!P || Keep.off) return; const n = {}; for (const q of P) { const i = q.split(' ')[0]; n[i] = (n[i] || 0) + 1; }
    // Детали выданы с уроком. Добавляем только то, чего нет ни в запасах, ни на поляне
    for (const i in n) while (freeCount(i) + placedCount(i) < n[i]) gain(i);
    if (UI.open) UI.close(); if (!Machines.show(s)) return UI.toast('В долине тесно: освободи немного места'); save(); Sound.play('magic'); this.look(); UI.toast('Смотри, как едет груз, и ставь детали на светящиеся места');
  },
  look() { const L = Machines.gh?.L; if (!L) return; this.build(); const m = k => L.reduce((a, q) => a + q[k], 0) / L.length * 2; World.ttgt.set(-120 + m('x'), 0, 8 + m('z') + 2); World.tdist = 30; },
  ready() { const s = this.a.s || 0; return this.goals[s]?.[1]() >= 1; },
  // Готовое угощение впервые: рецепт в книгу
  learn(k) { if (Keep.off) return; const r = this.a.rc ||= {}; if (r[k]) return; r[k] = 1; save(); UI.banner('Новый рецепт', AU_THINGS[k][0], Object.keys(r).length < 9 ? 'Он записан в книгу Болтика' : 'Книга рецептов собрана целиком!'); Sound.play('magic'); },
  // Зверята съели угощение. Монеты капают понемногу и не бесконечно
  ate(k, x, y, z) { if (Keep.off) return; const a = this.a; (a.ate ||= {})[k] = this.got(k) + 1; if (!Object.values(AU_REC).includes(k)) return; a.n = (a.n || 0) + 1; const d = new Date().toDateString(); if (a.d?.[0] !== d) a.d = [d, 0]; if (a.n % 4 || a.d[1] >= 60) return; a.d[1] += 3; S.coins += 3; Sound.play('coin'); World.fx.sparkle(x, y + 1.4, z, 16, '#ffe08a', .8); UI.hud(); save(); },
  oven(p) {
    const r = this.a.rc || {}, b = this.sheet(ITEMS.m_oven.n, `<p class="soft">Печка берёт всё, что приехало, и печёт. Выбери рецепт, и она будет ждать только нужное.</p><div class="aurec mt"><button data-k="" class="${p.rc ? '' : 'on'}"><b>Что приедет</b></button>${Object.entries(AU_REC).map(([q, k]) => r[k] ? `<button data-k="${q}" class="${p.rc === q ? 'on' : ''}" aria-label="${AU_THINGS[k][0]}">${q.split('+').map(auImg).join('<i>+</i>')}<i>→</i>${auImg(k)}</button>` : '<button disabled><b>?</b></button>').join('')}</div>`);
    $$('[data-k]', b).forEach(e => e.onclick = () => { p.rc = e.dataset.k || undefined; save(); Sound.play('pop'); UI.close(); });
  },
  sort(p) { const b = this.sheet(ITEMS.m_sort.n, `<p class="soft">Что белке отдавать налево? Всё остальное поедет вперёд.</p><div class="aurec pick mt">${Object.keys(AU_THINGS).slice(0, 5).concat(Object.keys(this.a.rc || {})).map(k => `<button data-k="${k}" class="${(p.sk || 'apple') === k ? 'on' : ''}">${auImg(k)}</button>`).join('')}</div>`); $$('[data-k]', b).forEach(e => e.onclick = () => { p.sk = e.dataset.k; save(); Sound.play('pop'); UI.close(); }); },
  book() { const r = this.a.rc || {}; this.sheet('Книга рецептов', `<div class="aurec mt">${Object.entries(AU_REC).map(([q, k]) => `<div class="${r[k] ? '' : 'no'}">${r[k] ? q.split('+').map(auImg).join('<i>+</i>') + '<i>→</i>' : ''}${auImg(k)}<b>${r[k] ? AU_THINGS[k][0] : '???'}</b></div>`).join('')}</div><p class="soft mt">Клади в печку разное и смотри, что получится. Жернов умеет не только муку.</p>`); },
  shop() {
    const b = this.sheet('Лавка Болтика', '<div class="grid"></div>', { head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span class="cn"></span></div>` }), draw = () => { $('#modal .cn').textContent = purse(); $('.grid', b).innerHTML = AU_SHOP.filter(q => (this.a.s || 0) >= q[1]).map(([i]) => `<button class="thing" data-i="${i}"><img alt="" data-t="item:${i}">${ITEMS[i].n}<small>${ITEMS[i].d}</small><span class="price ${ITEMS[i].p > S.coins ? 'no' : ''}"><i class="coin"></i> ${ITEMS[i].p}</span>${ownsAny(i) ? `<span class="cnt">${freeCount(i) + placedCount(i)}</span>` : ''}</button>`).join(''); $('.grid', b).classList.add('wide'); $$('.thing', b).forEach(t => t.onclick = () => { const i = t.dataset.i, p = ITEMS[i].p; if (S.coins < p) { Sound.play('bad'); return UI.toast(`Не хватает: ещё ${thingsWord(p - S.coins)}. Их дают в мини-играх`); } S.coins -= p; gain(i); Sound.play('coin'); UI.toast(`${ITEMS[i].n}: теперь у тебя`); save(); UI.hud(); draw(); }); }; draw();
  },
  sheet(t, h, o) { return UI.sheet(t, h, o); },
  build() { UI.cat = 'auto'; if (window.Edit) { Edit.q = ''; Edit.th = 0; } UI.editMode(true); World.ttgt.set(-120, 0, 8); World.tdist = Math.max(World.tdist, 34); },
  click(p) { if (Visit.on || p.id !== 'm_oven' && p.id !== 'm_sort') { Sound.play('pop'); UI.count(ITEMS[p.id].d); return; } this[p.id === 'm_oven' ? 'oven' : 'sort'](p); }
};
PLACES.push({ id: 'valley', n: 'Бобровая долина', x: -120, z: 8, r: 44, m: 'home' }); FIRES.push(['valley', 'Бобровая долина']);
NPCS.bolt = { n: 'Бобёр Болтик', pet: 'bobr', x: -96, z: 15, a: .5, s: 1.45,
  talk() {
    const a = isl('au'), s = a.s || 0, up = (n, o) => () => { a.s = n; Auto.give(o); save(); }, more = [['Строить', () => Auto.build()], ...(s > 1 && s < 7 && !Auto.ready() ? [['Покажи, как строить', () => Auto.help()]] : []), ...(s > 2 ? [['Лавка', () => Auto.shop()]] : []), ...(s > 4 ? [['Книга рецептов', () => Auto.book()]] : []), ['Пока', null]];
    if (!s) return { t: ['О, гость! Болтик, механик. Очки мои, хвост мой, а вот мельница сломалась.', 'Раньше тут всё ездило и пеклось само. Потом был ветер, и шестерёнки раскатились по долине.', 'Их три, они блестят. Принесёшь? А я научу тебя строить.'], o: [['Уже бегу', up(1)], ['Потом', null]] };
    if (s === 1) { if (!Auto.ready()) return { t: ['Шестерёнки блестят и тихонько звенят. Посмотри под ёлками и у края долины.'] }; a.s = 2; Auto.give({ m_wind: 1, m_apple: 1, m_path: 8, m_table: 1 }); World.isle.auto?.mill(1); save(); return { t: ['Крутится! Слышишь, как поёт? Теперь твоя очередь.', 'Вот яблоня, дорожка и стол. Яблоня роняет яблоко туда, куда смотрит. Дорожка везёт его дальше.', 'Веди дорожку кисточкой от яблони к столу. Ошибиться нельзя: ничего не ломается, всё можно переставить.'], o: more }; }
    if (!Auto.ready() || s > 6) return { t: [...(s < 7 && window.Machines?.hint(s) && !Machines.hint(s).ok ? [Machines.hint(s).t + '.'] : []), s > 6 ? pick(['Кто-то клал в печку мёд вместе с вареньем. Кто-то умный.', 'Если зверёк машет флажком, грузу некуда ехать. Помоги ему, и всё.', 'Лучшая машина та, у которой хочется посидеть.']) : { 2: 'Яблоня смотрит на дорожку, дорожка смотрит на стол. Повернуть можно клавишей R.', 3: 'Грядка, дорожка, жернов. Домики крутит ветрячок, поставь его рядом. Без ветра они зевают.', 4: 'Мука едет из жернова в печку, а хлеб из печки на стол.', 5: 'Пусть в печку приезжают и мука, и яблоки. Две дорожки, с разных сторон.', 6: 'Нажми на белку и выбери картинку. Это она отдаст налево, остальное пустит вперёд.' }[s]], o: more };
    const N = { 2: [{ m_grind: 1, m_wheat: 1, m_path: 6 }, ['Едет! Само! Обожаю этот момент.', 'Держи жернов и грядку. Жерновам нужен ветер: ветрячок сам протянет к ним гирлянду.', 'Сколько лепестков, столько домиков он закрутит.']], 3: [{ m_oven: 1, m_path: 6 }, ['Мука! Белая, как мой живот.', 'Вот печка. Что приедет, то она и испечёт.']], 4: [{ m_apple: 1, m_path: 8 }, ['Мм, корочка хрустит. Зверята в восторге.', 'А теперь пирог. Ему нужны двое: мука и яблоки. Печка подождёт, пока приедет второе.']], 5: [{ m_sort: 1, m_table: 1, m_path: 8 }, ['Пирог! Я плакал. Немножко, в усы.', 'Знакомься, белка. Если по дорожке едет разное, она разложит по сторонам.']], 6: [{ m_bee: 1, m_wind: 1, m_path: 6 }, ['Ты теперь механик. Настоящий.', 'Держи улей. С мёдом есть секретные рецепты, но какие, не скажу. Книга у меня, лавка открыта.']] }[s];
    a.s = s + 1; Auto.give(N[0]); save(); Sound.play('good'); return { t: N[1], o: more };
  } };
// Все рецепты собраны
Auto.done = () => { const a = isl('au'); if (Keep.off || a.gold || Object.keys(a.rc || {}).length < 9 || UI.open || World.edit || Games.active) return; a.gold = 1; found('Книга рецептов собрана!', ['goldgear'], 150, 'Болтик снимает очки и долго их протирает.'); };
