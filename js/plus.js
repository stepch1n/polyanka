// Twisle+: особая мебель, раскладки острова и полка в магазине. Оплаты нет, деньги не списываются
Object.assign(ITEMS, {
  plsofa: { n: 'Диван-облако', cat: 'furn', p: 900, w: 230, h: 150, sit: 40, uq: 1 }, plbed: { n: 'Лунная кровать', cat: 'furn', p: 900, w: 220, h: 200, uq: 1 }, plpiano: { n: 'Звёздный рояль', cat: 'furn', p: 900, w: 200, h: 180, uq: 1 }, pltea: { n: 'Чайный столик в чашке', cat: 'furn', p: 900, w: 230, h: 140, uq: 1 },
  plcarousel: { n: 'Карманная карусель', cat: 'decor', p: 900, w: 210, h: 230, uq: 1 }, plfount: { n: 'Лунный фонтан', cat: 'decor', p: 900, w: 210, h: 190, uq: 1 }, plarch: { n: 'Арка из роз', cat: 'decor', p: 900, w: 200, h: 220, uq: 1 }, plcastle: { n: 'Замок для питомцев', cat: 'decor', p: 900, w: 220, h: 260, uq: 1 }
});
const p0 = k => PLUS[k].sub ? 'sub' : k;
const PLSET = ['plsofa', 'plbed', 'plpiano', 'pltea', 'plcarousel', 'plfount', 'plarch', 'plcastle'];
Object.assign(PLUS, { slots: { n: 'Раскладки острова', d: 'Пять дополнительных мест, чтобы хранить разные виды острова и менять их одной кнопкой', me: 2.99, gift: 1.99, pic: 'm:p_map' }, set: { n: 'Набор «Звёздная гостиная»', d: 'Все восемь особых вещей сразу', me: 9.99, gift: 7.99, pic: 'item:plcastle' } });
for (const i of PLSET) PLUS[i] = { n: ITEMS[i].n, d: 'Особая вещь из набора «Звёздная гостиная»', me: 2.99, gift: 1.99, pic: 'item:' + i, it: 1 };
PLUS.globe.pic = 'item:myglobe'; PLUS.sub.pic = 'm:p_star';
Object.assign(Plus, {
  list: ['sub', 'set', 'slots', 'globe', ...PLSET],
  // Полка в магазине
  shelf(g, redraw) {
    const f = this.own === 1; g.innerHTML = this.list.map(k => { const p = PLUS[k]; return `<button class="thing" data-k="${k}"><img alt="" data-t="${p.pic}">${p.n}<span class="price">${f || p.sub ? this.tagp(k) : `${this.price(p.me)}${p.mo ? ' в месяц' : ''}`}</span>${p.gift && !f ? `<small>в подарок ${this.price(p.gift)}</small>` : ''}${p.it && ownsAny(k) ? `<span class="cnt">${freeCount(k) + placedCount(k)}</span>` : ''}</button>`; }).join('');
    $$('.thing', g).forEach(b => b.onclick = () => { const k = b.dataset.k; if (!f) return this.offer(p0(k), () => UI.shop('plus')); if (k === 'globe') return Globe.open(); if (k === 'slots') return UI.toast('Раскладки открыты: кнопка с закладкой в «Обустроить»'); if (k === 'sub') return UI.toast('У тебя уже всё открыто'); if (k !== 'set' && !PLSET.includes(k)) return this.take(k, null, redraw); (k === 'set' ? PLSET : [k]).forEach(gain); save(); Sound.play('good'); UI.toast(k === 'set' ? 'Весь набор ждёт в запасах' : `${PLUS[k].n}: теперь у тебя`); redraw(); });
    if (!this.own && !this.sh) { this.sh = 1; this.check().then(v => { this.sh = 0; if (v && g.isConnected && $('[data-k=sub]', g)) redraw(); }); }
  }
});
// ---------- Раскладки: только места вещей. Питомцы, урожай и запасы не трогаются ----------
const Lay = window.Lay = {
  max: 6, geo: ['x', 'y', 's', 'f', 'r', 'c'],
  get L() { return Array.isArray(S.lay) ? S.lay : []; }, pet: p => ITEMS[p.id]?.cat === 'pet', can: i => i < 1 || Plus.has('slots'),
  keep(i, n) { const l = [...this.L]; while (l.length < i) l.push(null); l[i] = { n: String(n || '').slice(0, 24), t: Date.now(), p: S.placed.filter(p => !this.pet(p)).map(p => { const o = { u: p.u, id: p.id }; for (const k of this.geo) if (p[k] != null) o[k] = Math.round(p[k] * 1000) / 1000; return o; }) }; S.lay = l; save(); },
  // Вещь с тем же номером остаётся собой, меняется только место. Чего больше нет, того не появится
  use(i) {
    const l = this.L[i]; if (!l || !Array.isArray(l.p)) return -1; const cur = S.placed.filter(p => !this.pet(p)), by = new Map(cur.map(p => [p.u, p])), used = new Set(), left = {}, out = []; let no = 0; const take = [], good = l.p.filter(q => ITEMS[q?.id] && q.id !== 'myhouse' && Number.isFinite(q.x) && Number.isFinite(q.y));
    for (const q of good) { const c = by.get(q.u); if (c && c.id === q.id && !used.has(c.u)) { used.add(c.u); take.push([q, c]); } else take.push([q, null]); }
    for (const t of take) if (!t[1]) { const c = cur.find(p => p.id === t[0].id && !used.has(p.u)); if (c) { used.add(c.u); t[1] = c; } }
    for (const [q, c] of take) { let p; if (c) p = { ...c }; else { left[q.id] ??= freeCount(q.id); if (left[q.id] < 1) { no++; continue; } left[q.id]--; p = { u: ++S.uid, id: q.id }; } for (const k of this.geo) if (q[k] != null) p[k] = q[k]; else delete p[k]; p.s ??= 1; p.f ??= 0; out.push(p); }
    Edit.mark(); const ok = Edit.put(JSON.stringify([[...S.placed.filter(p => this.pet(p)), ...out], S.bag || null])); Edit.bar(); return ok ? no : -1;
  },
  open() {
    const b = UI.sheet('Раскладки острова', `<p class="soft">Запомни, как стоят вещи, и возвращай этот вид одной кнопкой. Питомцы остаются на местах.</p><div class="lays mt"></div>`, { size: 'm' }), box = $('.lays', b);
    const draw = () => {
      box.innerHTML = Array.from({ length: this.max }, (_, i) => { const l = this.L[i], c = this.can(i); return `<div class="todo"><b class="ln">${i + 1}</b><span>${l ? `<b>${esc(l.n || 'Без названия')}</b><br><small>${new Date(l.t).toLocaleDateString(LANG.id, { day: 'numeric', month: 'long' })}, вещей: ${l.p.length}</small>` : c ? '<small>Свободное место</small>' : '<small>Место из «Twisle+»</small>'}</span>${c ? `<button class="btn g" data-s="${i}">${l ? 'Обновить' : 'Запомнить'}</button>` : `<button class="btn g" data-o="${i}">Открыть</button>`}${l ? `<button class="btn" data-u="${i}">Поставить</button>` : ''}</div>`; }).join('');
      $$('[data-o]', box).forEach(e => e.onclick = () => Plus.offer('slots', () => this.open()));
      $$('[data-u]', box).forEach(e => e.onclick = () => { const no = this.use(+e.dataset.u); UI.close(); Sound.play(no < 0 ? 'bad' : 'magic'); UI.toast(no < 0 ? 'Не получилось поставить раскладку' : no ? `Готово. Не хватило вещей: ${no}` : 'Готово. Если передумаешь, нажми «Отменить»'); });
      $$('[data-s]', box).forEach(e => e.onclick = () => { const i = +e.dataset.s, l = this.L[i], q = UI.sheet(l ? 'Обновить раскладку' : 'Новая раскладка', `<label>Название<input class="field" maxlength="24" value="${esc(l?.n || '')}"></label><div class="row mt"><button class="btn">Запомнить</button><button class="btn g no">Отмена</button></div>`, { size: 's' }); $('.btn', q).onclick = () => { this.keep(i, $('input', q).value.trim()); Sound.play('good'); this.open(); }; $('.no', q).onclick = () => this.open(); });
    };
    draw(); Plus.check().then(v => v && box.isConnected && draw());
  }
};
