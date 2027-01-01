// Альбом воспоминаний: игра сама запоминает важные дни. Фотографий нет, вместо них открытка из героев и вещи того дня,
// поэтому воспоминание занимает сотню букв и живёт в аккаунте вместе с островом.
// S.mem = { m: { id: { t: когда (0: ещё до альбома), w: [герой, наряд], p?: [имя, герой, наряд] второго, s?: своя подпись } }, nw: сколько новых }
const sumOf = o => Object.values(o || {}).reduce((a, q) => a + (q?.n || 0), 0), tripDone = k => !!S.isl?.tr?.[k]?.done;
// id, название, слова, картинка, поза, цвет открытки, случилось ли, { duo: вместе, hid: не подсказывать заранее, big: вещь большая }
const MOMENTS = [
  ['start', 'Первый день на полянке', 'Лодка ушла, а полянка осталась. Здесь всё и началось.', 'item:tent', 'wave', 0, () => 1],
  ['g1', 'Первая победа', 'Самая первая мини-игра, которая поддалась.', 'm:p_gift', 'happy', 1, () => wonGames() > 0],
  ['fish', 'Первая рыбка', 'Поплавок дрогнул, и сердце вместе с ним.', 'm:fi_okun', 'hold', 2, () => sumOf(S.isl?.fish) > 0],
  ['pet', 'Первый питомец', 'Кто-то маленький решил, что теперь живёт здесь.', 'item:kitten', 'happy', 3, () => petKinds() > 0],
  ['dress', 'Первая обновка', 'Наряд, в котором сразу захотелось погулять.', 'm:i_ward', 'dance', 4, () => S.closet.length > 1],
  ['ord', 'Первый заказ', 'Житель полянки сказал спасибо. По-настоящему.', 'm:board', 'wave', 3, () => (S.isl?.done || 0) > 0],
  ['tg', 'День, с которого всё началось', 'Полянка считает дни вместе именно отсюда.', 'm:p_heart', 'hug', 4, () => S.tg?.d, { duo: 1, hid: 1 }],
  ['pair', 'Теперь вас двое', 'Две полянки узнали друг о друге.', 'm:c_hug', 'hug', 4, () => S.pair?.n, { duo: 1 }],
  ['duo', 'Первая игра вдвоём', 'Не всё получилось сразу, зато вместе.', 'item:duolamp', 'happy', 1, () => keysOf(S.duo?.st) > 0, { duo: 1 }],
  ['trip2', 'Первое путешествие вдвоём', 'Один держал фонарь, другой искал дорогу.', 'm:beacon', 'wave', 5, () => S.duo?.tr > 0, { duo: 1, big: 1 }],
  ['d27', 'Не разлей вода', 'Двадцать семь звёзд, и все общие.', 'item:duostatue', 'hug', 1, () => Duo.stars >= 27, { duo: 1 }],
  ['coup', 'Первый использованный купон', 'Обещание на бумажке стало настоящим.', 'm:i_coupon', 'happy', 4, () => S.used?.length > 0, { at: () => S.used[0].at, hid: 1 }],
  ['visit', 'Первый раз в гостях', 'Чужая полянка, чужие огни и очень тёплый приём.', 'm:airship', 'wave', 2, () => keysOf(S.ms?.v) > 0, { big: 1 }],
  ['room', 'Первая новая комната', 'За дверью запахло свежими обоями.', 'item:sofa', 'happy', 0, () => keysOf(S.isl?.home?.r) > 0],
  ...[2, 3, 4, 5, 6, 7].map(i => ['h' + i, Home.LV[i - 1][0], i === 7 ? 'От халупы до замка. Весь путь пройден.' : 'Дом подрос, и внутри стало просторнее.', 'm:hs' + i, i === 7 ? 'dance' : 'happy', i % 6, () => (S.isl?.home?.l || 1) >= i, { big: 1 }]),
  ['pk', 'Первый паркур', 'Последний прыжок, и ветер в ушах стих.', 'm:flagpost', 'happy', 2, () => cnt('pk') > 0],
  ['won', 'Первое чудо полянки', 'С этого дня полянку видно издалека.', 'm:paperlamps', 'dance', 1, () => WONDERS.some(w => S.isl?.won?.[w[0]])],
  ['ferris', 'Колесо обозрения', 'Сверху полянка помещается в ладошку.', 'm:ferris', 'happy', 4, () => S.isl?.won?.ferris, { big: 1 }],
  ['won9', 'Все чудеса построены', 'Полянка сияет от причала до вершины.', 'm:xmas', 'dance', 5, () => WONDERS.every(w => S.isl?.won?.[w[0]]), { big: 1 }],
  ['tmount', 'Вершина горы', 'Выше были только звёзды.', 'item:sleepgiant', 'happy', 2, () => tripDone('mount')],
  ['twood', 'Волшебный ночной лес', 'Лес светился, и было совсем не страшно.', 'item:moonfawn', 'wave', 5, () => tripDone('wood')],
  ['tship', 'Корабль со дна', 'Он снова качается на волнах у причала.', 'm:bigship', 'wave', 2, () => tripDone('ship'), { big: 1 }],
  ['legend', 'Легенда на крючке', 'Такую рыбу обычно видят только в рассказах.', 'm:fi_gold', 'happy', 1, () => Object.values(FISH).some(f => f.r === 4 && S.isl?.fish?.[f.id])],
  ['ostrov', 'Рыба-остров', 'Одна на всё море. И она приплыла.', 'm:fi_ostrov', 'happy', 2, () => S.isl?.fish?.ostrov, { hid: 1, big: 1 }],
  ['badger', 'Знакомство с торговкой', 'Лоскутный шар опустился, и пахнуло дальними странами.', 'npc:badger', 'wave', 0, () => S.isl?.bad?.met],
  ['pet10', 'Лучшие друзья', 'Питомец вырос до десятого уровня и ни разу не отстал.', 'item:puppy', 'hug', 3, () => petLv() >= 10],
  ['g50', 'Пятьдесят побед', 'Уже можно давать советы другим.', 'm:p_clover', 'dance', 3, () => S.total >= 50],
  ['g200', 'Двести побед', 'Игры начали немного побаиваться.', 'm:p_clover', 'dance', 1, () => S.total >= 200],
  ['ord50', 'Опора полянки', 'Пятьдесят раз кому-то стало теплее.', 'm:p_basket', 'happy', 0, () => (S.isl?.done || 0) >= 50],
  ['sec', 'Все тайны раскрыты', 'Полянка больше ничего не прячет. Почти.', 'item:owlstat', 'wave', 5, () => SECRETS.every(a => S.isl?.sec?.[a[0]])],
  ['top', 'Среди самых красивых', 'Полянка попала в таблицу месяца.', 'item:topstar', 'dance', 1, () => Object.values(S.md || {}).some(v => v > 0), { hid: 1 }]
];
// Праздники повторяются, у каждого своя открытка: ny2027, y3, d500
const MEMDAY = [[/^ny(20\d\d)$/, n => `Новый ${n} год`, () => 'Куранты, салют и целая полянка огней.', 'm:fir', 'dance', 5], [/^y(\d{1,2})$/, n => `Годовщина: ${new Intl.NumberFormat(LANG.id, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n)}`, () => 'Полянка пускала салюты весь вечер.', 'm:p_cake', 'hug', 4], [/^d(\d{1,5})00$/, n => `Вместе ${Days.txt(n * 100)}`, () => 'Круглое число, тёплые слова и пятьдесят монет.', 'm:p_heart', 'hug', 4]];
const Mem = window.Mem = {
  BG: [['#fff3dc', '#ffd9a8'], ['#fff6d6', '#ffcf7a'], ['#e2f6ff', '#a5dcf5'], ['#ecfadb', '#b4e29a'], ['#ffeaf1', '#ffb7cd'], ['#a79be6', '#4c4691']],
  by: Object.fromEntries(MOMENTS.map(a => [a[0], a])), tab: 'all',
  get d() { const d = S.mem ||= {}; d.m ||= {}; return d; },
  // Описание момента. Незнакомый id (из новой версии у второго игрока) просто не показываем
  def(id) { const a = Object.hasOwn(this.by, id) && this.by[id]; if (a) return { id, n: a[1], s: a[2], pic: a[3], pose: a[4], bg: a[5], ...(a[7] || {}) }; for (const f of MEMDAY) { const m = String(id).match(f[0]); if (m) return { id, n: f[1](+m[1]), s: f[2](), pic: f[3], pose: f[4], bg: f[5], duo: f[4] === 'hug' ? 1 : 0 }; } return null; },
  look: () => [S.char, { ...S.wear, ...(S.wear.dye ? { dye: { ...S.wear.dye } } : {}) }],
  // Кто был рядом: последний, с кем играли, иначе пара
  pal(id) { const q = S.pair, l = window.Duo?.last; if (id !== 'tg' && id !== 'pair' && l && /^(duo|trip2|d27)$/.test(id)) return [l.n, l.c, l.w]; return q?.n ? [q.n, ...(q.lk || ['bear', {}])] : null; },
  put(id, t) { const m = this.d.m, f = this.def(id); if (m[id] || !f) return 0; const p = f.duo ? this.pal(id) : null; m[id] = { t, w: this.look(), ...(p ? { p } : {}) }; return 1; },
  check() {
    if (Keep.off || Visit.on || !S?.char || Games.active || window.Trips?.cur || document.hidden || $('#nav').hidden) return; const first = !S.mem, d = this.d, now = Date.now(), nu = [], old = first && !(S.total === 0 && S.placed.length < 15 && !keysOf(S.tk));
    for (const a of MOMENTS) { if (d.m[a[0]]) continue; let ok = 0; try { ok = a[6](); } catch { } if (ok && this.put(a[0], a[7]?.at?.() || (old ? 0 : now))) nu.push(a[0]); }
    for (const y of Object.keys(S.isl?.ny || {})) if (/^20\d\d$/.test(y) && !d.m['ny' + y] && this.put('ny' + y, old ? +new Date(+y, 0, 1) : now)) nu.push('ny' + y);
    const f = S.tg?.m; if (f && !d.m[f] && this.put(f, old ? 0 : now)) nu.push(f);
    if (!nu.length && !first) return; d.nw = first ? 1 : Math.min(99, (d.nw || 0) + nu.length); save(); UI.nav(); if (S.pair) Pair.touch(3000);
    if (!first) { UI.toast(nu.length > 1 ? 'В альбоме новые воспоминания' : `Новое воспоминание в альбоме: «${this.def(nu[0]).n}»`); }
  },
  // Дату «дня вместе» игроки меняют сами, поэтому берём её из счётчика
  at(id, o) { return id === 'tg' && S.tg?.d ? +new Date(S.tg.d + 'T12:00') : o.t; },
  when: t => t ? new Date(t).toLocaleDateString(LANG.id, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Ещё до альбома',
  // Второму уходят только названия моментов и даты, без подписей
  out() { const m = S.mem?.m; return m ? Object.fromEntries(Object.entries(m).filter(([k]) => k !== 'tg' && k !== 'coup').map(([k, o]) => [k, o.t])) : null; },
  take: o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, t]) => /^[a-z]{1,8}\d{0,5}$/.test(k) && Number.isFinite(+t) && +t >= 0 && +t < Date.now() + 864e5).slice(0, 200).map(([k, t]) => [k, Math.floor(+t)])),
  // Все открытки по порядку: мои и второго. Общие моменты не повторяем
  list() {
    const m = this.d.m, p = S.pair, L = Object.entries(m).map(([id, o]) => ({ k: id, id, o, f: this.def(id), t: this.at(id, o), me: 1 })).filter(q => q.f);
    if (p?.n && !p.gone) for (const [id, t] of Object.entries(p.mm || {})) { const f = this.def(id); if (f && !(f.duo && m[id])) L.push({ k: 'p~' + id, id, o: { t, w: p.lk || ['bear', {}] }, f, t, who: p.n }); }
    const at = id => MOMENTS.findIndex(q => q[0] === id) + 1 || 999, t = q => q.id === 'tg' ? -1 : q.t; return L.sort((a, b) => t(a) - t(b) || at(a.id) - at(b.id));
  },
  // Для рисования открытки
  shot(k) { const q = this.list().find(z => z.k === k); if (!q) return null; return { me: q.o.w, pal: q.o.p ? q.o.p.slice(1) : null, pic: q.f.pic, pose: q.f.pose, big: q.f.big, bg: q.f.bg }; },
  css(f) { const [a, b] = this.BG[f.bg] || this.BG[0]; return `--a:${a};--b:${b}`; },
  html() {
    const L = this.list(), two = S.pair?.n && !S.pair.gone, t = two ? this.tab : 'all', V = L.filter(q => t === 'all' || (t === 'me' ? q.me : t === 'pal' ? q.who : q.f.duo)), next = MOMENTS.filter(a => !this.d.m[a[0]] && !a[7]?.hid && !(a[7]?.duo && !Pair.on)).slice(0, 3);
    return `<section class="mem"><header><div><h3>Воспоминания</h3><p class="soft">Полянка сама запоминает важные дни. Нажми на открытку, чтобы она ожила.</p></div></header>${two ? `<div class="tabs">${[['all', 'Все'], ['me', 'Мои'], ['pal', esc(S.pair.n)], ['duo', 'Вдвоём']].map(([k, n]) => `<button class="tab ${k === t ? 'on' : ''}" data-mt="${k}">${n}</button>`).join('')}</div>` : ''}<div class="mcards">${V.map((q, i) => `<button class="mcard" data-m="${q.k}" style="${this.css(q.f)};--r:${(i * 37 % 5 - 2) * .6}deg"><i><img alt="" data-t="mem:${q.k}"></i><b>${q.f.n}</b><small>${q.who ? esc(q.who) + ' · ' : ''}${this.when(q.t)}</small>${q.o.s ? `<em>${esc(q.o.s)}</em>` : ''}</button>`).join('')}${t === 'all' || t === 'me' ? next.map(a => `<div class="mcard un"><i>?</i><b>${a[1]}</b><small>Ещё впереди</small></div>`).join('') : ''}</div>${V.length || t === 'all' || t === 'me' ? '' : '<div class="empty">Здесь пока пусто. Общие дни ещё впереди.</div>'}</section>`;
  },
  bind(b) { $$('[data-mt]', b).forEach(e => e.onclick = () => { this.tab = e.dataset.mt; Sound.play('tap'); UI.album('mem'); }); $$('[data-m]', b).forEach(e => e.onclick = () => { Sound.play('pop'); this.show(e.dataset.m, $$('[data-m]', b).map(x => x.dataset.m)); }); if (S.mem?.nw) { S.mem.nw = 0; save(); UI.nav(); } },
  // Одна открытка крупно: герои двигаются, стрелки листают
  show(k, ks) {
    const q = this.list().find(z => z.k === k); if (!q) return UI.album('mem'); const n = ks.indexOf(k), go = d => { Sound.play('tap'); this.show(ks[(n + d + ks.length) % ks.length], ks); };
    const b = UI.sheet('Воспоминания', `<div class="mone" style="${this.css(q.f)}"><div class="st"></div><h3>${q.f.n}</h3><p class="dt">${this.when(q.t)}${q.who ? ' · ' + esc(q.who) : q.o.p ? ' · ' + esc(q.o.p[0]) : ''}</p><p>${q.f.s}</p>${q.me ? `<input class="field" maxlength="120" placeholder="Добавь свою подпись" aria-label="Своя подпись" value="${esc(q.o.s || '')}">` : ''}</div><div class="row mt" style="justify-content:center">${ks.length > 1 ? '<button class="btn g pv" aria-label="Предыдущее">←</button>' : ''}<button class="btn bk">В альбом</button>${ks.length > 1 ? '<button class="btn g nx2" aria-label="Следующее">→</button>' : ''}</div>`, { size: 'm', id: 'mem1' });
    Show3.mem($('.st', b), k); const i = $('input', b); if (i) i.onchange = () => { const s = i.value.trim().slice(0, 120); if (s) q.o.s = s; else delete q.o.s; save(); };
    $('.bk', b).onclick = () => UI.album('mem'); $('.pv', b)?.addEventListener('click', () => go(-1)); $('.nx2', b)?.addEventListener('click', () => go(1)); UI.keys(b, e => e.target === i ? 0 : e.code === 'ArrowLeft' && ks.length > 1 ? (go(-1), 1) : e.code === 'ArrowRight' && ks.length > 1 ? (go(1), 1) : 0);
  }
};
{ const w = setInterval(() => { if (!S?.char || !window.World?.isle || $('#nav').hidden) return; clearInterval(w); if (!Visit.on) setInterval(() => Mem.check(), 5000); }, 1500); }
