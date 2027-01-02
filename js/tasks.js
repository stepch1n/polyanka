// Задания: три коротких дела на день и одно общее на неделю для пары или друзей.
// S.isl.ct = счётчики того, что раньше не считали, S.isl.td = { d: день, l: [[дело, было, забрано]], all }, S.isl.tw = { w: неделя, b: было, g: забрано }
const Tasks = window.Tasks = {
  add(k, n = 1) { if (Visit.on || Keep.off || !S) return; const o = isl('ct'); o[k] = (o[k] || 0) + n; },
  ct: k => S.isl?.ct?.[k] || 0,
  // Дело: что сделать, сколько, сколько монет, как считаем, кому подходит, картинка, куда пойти
  LIST: {
    eat: ['Съесть что-нибудь вкусное', 1, 15, () => Tasks.ct('eat'), 0, 'm:p_cookie', () => Meal.open()],
    emo: ['Показать три эмоции', 3, 15, () => Tasks.ct('emo'), 0, 'm:p_heart', () => { UI.close(); Emo.open(); }],
    put: ['Поставить вещь на острове или дома', 1, 15, () => Tasks.ct('put'), 0, 'item:bench', () => { UI.close(); UI.editMode(true); }],
    pet: ['Погладить питомцев три раза', 3, 15, () => Tasks.ct('pet'), () => S.placed.some(p => ITEMS[p.id]?.pet), 'item:kitten', () => UI.close()],
    win: ['Победить в трёх мини-играх', 3, 20, () => S.total, 0, 'm:i_games', () => UI.games()],
    fish: ['Поймать три рыбки', 3, 20, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0), 0, 'm:p_fish1', () => UI.map()],
    grow: ['Собрать урожай пять раз', 5, 20, () => Tasks.ct('grow'), () => S.placed.filter(p => SRC[p.id]).length > 1, 'm:p_berry', () => UI.close()],
    make: ['Приготовить три угощения', 3, 20, () => I().mk || 0, () => facs().some(f => f !== 'f_knit'), 'm:p_cake', () => UI.close()],
    win7: ['Победить в семи мини-играх', 7, 35, () => S.total, 0, 'm:p_crown', () => UI.games()],
    ord: ['Выполнить три заказа жителей', 3, 30, () => I().done || 0, () => orders().length > 0, 'm:board', () => UI.map('ord')],
    fish8: ['Поймать восемь рыбок', 8, 35, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0), 0, 'm:p_basket', () => UI.map()],
    grd: ['Победить стража в подземелье', 1, 40, () => Tasks.ct('grd'), () => Dun.can, 'm:gl_cup', () => Play.open?.('dun')],
    duo: ['Сыграть в игру для двоих', 1, 30, () => Tasks.ct('duo'), () => Visit.can && Friends.ok.length > 0, 'm:c_hug', () => UI.games()]
  },
  SETS: [['eat', 'emo', 'put', 'pet'], ['win', 'fish', 'grow', 'make'], ['win7', 'ord', 'fish8', 'grd', 'duo']], ALL: 30,
  // Общее дело недели: одинаковое у всех, своё число складывается с числом половинки или самого старательного друга
  WEEK: [
    ['Победы в мини-играх', 40, () => S.total, 'm:i_games'], ['Пойманные рыбки', 40, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0), 'm:p_fish1'],
    ['Готовые задания дня', 14, () => Tasks.ct('day'), 'm:p_clover'], ['Собранный урожай', 60, () => Tasks.ct('grow'), 'm:p_berry'], ['Победы в мини-играх', 50, () => S.total, 'm:p_crown'], ['Эмоции, угощения и поглаживания', 50, () => Tasks.ct('emo') + Tasks.ct('eat') + Tasks.ct('pet'), 'm:p_heart']
  ], PAY: 150,
  get day() { return Days.today(); }, get wk() { return Math.floor((Days.today() + 3) / 7); },
  // Новый день: забытая награда за вчера приходит сама, дела выбираются под то, что на острове уже есть
  get d() {
    const o = isl('td'), d = this.day; if (o.d === d && Array.isArray(o.l)) return o; let c = 0; if (Array.isArray(o.l)) o.l.forEach((q, i) => { if (!q[2] && this.done(q)) { c += this.LIST[q[0]][2]; this.add('day'); } }); if (c) { S.coins += c; setTimeout(() => { UI.hud(); UI.toast(`Вчерашние задания принесли ${c} монет`); }, 2500); }
    const was = (o.l || []).map(q => q[0]), L = []; for (const s of this.SETS) { const ok = s.filter(k => { try { return !this.LIST[k][4] || this.LIST[k][4](); } catch { return 0; } }), a = ok.filter(k => !was.includes(k) && !L.some(q => k.startsWith(q[0]))), k = pick(a.length ? a : ok); L.push([k, this.LIST[k][3](), 0]); }
    o.d = d; o.l = L; o.all = 0; save(); return o;
  },
  has(q) { const t = this.LIST[q[0]]; return t ? clamp(t[3]() - q[1], 0, t[1]) : 0; }, done(q) { const t = this.LIST[q[0]]; return !!t && this.has(q) >= t[1]; },
  get w() { const o = isl('tw'), w = this.wk; if (o.w !== w) { o.w = w; o.b = this.WEEK[w % this.WEEK.length][2](); o.g = 0; save(); } return o; },
  get my() { return Math.max(0, this.WEEK[this.wk % this.WEEK.length][2]() - this.w.b); },
  // Моё число за неделю уходит половинке в общей ячейке, а друзьям вместе с весточкой, что я в игре
  out() { return S?.char && !Visit.on ? [this.w.w, Math.min(9999, this.my)] : undefined; },
  take: q => Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1]) && q[1] >= 0 ? [q[0], Math.min(9999, q[1])] : undefined,
  get mate() {
    const w = this.wk, ok = q => q?.[0] === w ? q[1] : 0, p = S.pair; if (p?.n && !p.gone) return { n: p.n, v: ok(p.wk), p: 1 }; if (!Visit.can) return null; const L = Friends.ok.map(k => ({ n: Friends.list[k].n, v: ok(Friends.box[k]?.i.q) })).sort((a, b) => b.v - a.v); return L[0] || null;
  },
  get week() { const t = this.WEEK[this.wk % this.WEEK.length], m = this.mate, need = m ? t[1] : Math.ceil(t[1] / 2), me = this.my; return { t, m, need, me, sum: me + (m?.v || 0), g: this.w.g }; },
  get news() { if (!S?.char || Visit.on || Keep.off) return 0; const d = this.d, w = this.week; return d.l.filter(q => !q[2] && this.done(q)).length + (!w.g && w.sum >= w.need && w.me > 0 ? 1 : 0); },
  bar: (a, b) => `<span class="tbar"><u style="width:${Math.min(100, a / b * 100)}%"></u></span>`,
  html() {
    const d = this.d, w = this.week, h = new Date(), left = 24 - h.getHours(), wd = 7 - (Days.today() + 3) % 7, n = d.l.filter(q => q[2]).length;
    return `<h3>Сегодня</h3>${d.l.map((q, i) => { const t = this.LIST[q[0]], a = this.has(q), ok = a >= t[1]; return `<div class="todo tsk${q[2] ? ' dn' : ''}"><img alt="" class="w" data-t="${t[5]}"><span><b>${t[0]}</b>${this.bar(a, t[1])}<small>${a} из ${t[1]}</small></span>${q[2] ? '<b>Готово</b>' : ok ? `<button class="btn" data-tk="${i}"><i class="coin"></i> ${t[2]}</button>` : `<button class="btn g" data-to="${i}">Пойти</button>`}</div>`; }).join('')}<p class="soft mt">${n === 3 ? 'На сегодня всё! Новые дела появятся завтра.' : `За все три сразу ещё ${this.ALL} монет. Новые дела через ${left} ${plural(left, 'час', 'часа', 'часов')}.`}</p>
      <h3 class="mt">Общее дело недели</h3><div class="todo tsk${w.g ? ' dn' : ''}"><img alt="" class="w" data-t="${w.t[3]}"><span><b>${w.t[0]}: ${w.need}</b><span class="tbar two"><u style="width:${Math.min(100, w.me / w.need * 100)}%"></u><u style="width:${Math.min(100 - Math.min(100, w.me / w.need * 100), (w.m?.v || 0) / w.need * 100)}%"></u></span><small>${w.m ? `Ты: ${w.me}, ${esc(w.m.n)}: ${w.m.v}` : `Ты: ${w.me}`}</small></span>${w.g ? '<b>Готово</b>' : w.sum >= w.need && w.me > 0 ? `<button class="btn" data-wk="1"><i class="coin"></i> ${this.PAY}</button>` : `<b>${Math.min(w.sum, w.need)}/${w.need}</b>`}</div><p class="soft mt">${w.m ? w.m.p ? 'Считается всё, что сделали вы вдвоём. Награду получит каждый.' : 'Считается то, что сделал ты и самый старательный из друзей за эту неделю.' : 'Одному нужно вдвое меньше. Вместе с другом или половинкой дело пойдёт быстрее.'} До конца недели: ${wd} ${plural(wd, 'день', 'дня', 'дней')}.</p>`;
  },
  bind(b) {
    $$('[data-to]', b).forEach(e => e.onclick = () => { Sound.play('tap'); this.LIST[this.d.l[e.dataset.to][0]][6](); });
    $$('[data-tk]', b).forEach(e => e.onclick = () => { const d = this.d, q = d.l[e.dataset.tk]; if (!q || q[2] || !this.done(q)) return; q[2] = 1; let c = this.LIST[q[0]][2]; this.add('day'); const all = d.l.every(q => q[2]) && !d.all; if (all) { d.all = 1; c += this.ALL; } this.pay(c, all); });
    $('[data-wk]', b)?.addEventListener('click', () => { const w = this.week; if (w.g || w.sum < w.need) return; this.w.g = 1; this.pay(this.PAY, 1); });
  },
  pay(c, big) { S.coins += c; save(); UI.hud(); UI.nav(); Sound.play(big ? 'win' : 'coin'); if (big) UI.confetti(50); UI.toast(`+${c} монет`); UI.map('day'); },
  // Раз в несколько секунд смотрим, не закончено ли дело
  check() { if (!S?.char || Visit.on || Keep.off || $('#nav').hidden || UI.open || Games.active) return; const n = this.news; if (n > (this.nw || 0)) { Sound.play('good'); UI.toast('Задание выполнено! Награда ждёт в разделе «Остров»'); } if (n !== this.nw) { this.nw = n; UI.nav(); } }
};
setInterval(() => Tasks.check(), 3000);
