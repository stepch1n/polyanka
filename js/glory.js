// Аллея славы у дома: фигурки побеждённых стражей, походный котёл и находки из подземелий.
// S.isl.gl = { l: ступень, t: { страж: сколько раз побеждён }, f: { находка: сколько }, d: блюдо на следующий поход }
const Glory = window.Glory = {
  // Стражи по порядку: id чудовища, имя, подземелье. Новое подземелье дописывает своих в конец
  WHO: [['stump', 'Ворчун', 'dun'], ['crab', 'Хозяйка омута', 'dun'], ['smith', 'Мастер Горн', 'dun'], ['king', 'Терновый Король', 'dun']],
  // Чем больше побед, тем дороже фигурка
  TIER: [[1, 'Глиняная фигурка'], [3, 'Бронзовая фигурка'], [7, 'Серебряная фигурка'], [15, 'Золотая фигурка']],
  LV: [['Тропинка', 0, 'Постаменты для фигурок и котёл'], ['Аллея с фонарями', 500, 'Каменная дорожка, фонари и новый рецепт'], ['Сад славы', 1400, 'Арка с цветами, живая изгородь и новый рецепт'], ['Звёздная аллея', 3200, 'Огни над дорожкой, фонтан со звездой и праздничный рецепт']],
  // Редкие находки: выпадают у своего стража и в сундуках
  FIND: { glow: ['Светогриб', 'stump'], pearl: ['Омутная жемчужина', 'crab'], ember: ['Негаснущий уголёк', 'smith'], petal: ['Терновый лепесток', 'king'] },
  // Блюдо для похода: имя, находки, продукты, что даёт в подземелье, словами, с какой ступени
  DISH: {
    soup: ['Похлёбка следопыта', { glow: 3 }, { berry: 2 }, { hp: .15 }, 'Здоровья больше на 15%', 1, 'p_soup'], tea: ['Жемчужный чай', { pearl: 3 }, { tea: 2 }, { fl: 1, heal: .1 }, 'Ещё одна фляга, лечение сильнее на 10%', 2, 'p_cocoacup'],
    roast: ['Жаркое на углях', { ember: 3 }, { fish: 2 }, { dm: .12 }, 'Удары сильнее на 12%', 3, 'p_pie'], feast: ['Пир победителей', { petal: 2, glow: 1, pearl: 1, ember: 1 }, { honey: 2 }, { hp: .1, dm: .08, fl: 1 }, 'Здоровье, удары и ещё одна фляга', 4, 'p_cake']
  },
  get d() { const d = isl('gl'); d.l ||= 1; d.f ||= {}; if (!d.t) { d.t = {}; const n = S.isl?.tr?.dun?.n || 0; if (n) for (const w of this.WHO) if (w[2] === 'dun') d.t[w[0]] = n; } return d; },
  get lv() { return clamp(Math.floor(S.isl?.gl?.l) || 1, 1, this.LV.length); }, n(k) { return Math.floor(this.d.t[k]) || 0; },
  tier(k) { const n = this.n(k); return this.TIER.filter(t => n >= t[0]).length; },
  // Вид аллеи одной строкой: если строка та же, перестраивать нечего
  get look() { return this.lv + this.WHO.map(w => this.tier(w[0])).join(''); },
  pack() { const d = this.d; return { l: this.lv, t: d.t }; },
  clean(o) { const t = {}; for (const [k] of this.WHO) { const n = Math.floor(+o?.t?.[k]); if (n > 0) t[k] = Math.min(n, 9999); } return { l: clamp(Math.floor(+o?.l) || 1, 1, this.LV.length), f: {}, t }; },
  // Победа над стражем: фигурка, находки
  won(k) { if (Visit.on) return; const was = this.tier(k), d = this.d; d.t[k] = this.n(k) + 1; Tasks.add('grd'); const f = Object.keys(this.FIND).find(f => this.FIND[f][1] === k), L = f ? this.find(f, 2) : ''; save(); const up = this.tier(k) > was; return { up, txt: (up ? `${this.TIER[was][1]} ждёт на аллее славы` : '') + (up && L ? '. ' : '') + L }; },
  find(k, n = 1) { const d = this.d; k ||= pick(Object.keys(this.FIND)); d.f[k] = (d.f[k] || 0) + n; save(); return `${this.FIND[k][0]}: +${n}`; },
  // Приготовленное блюдо действует один поход. Съеденным считается у первого костра или стража, чтобы не пропало зря
  food(run) { const k = run ? run.ds : this.d.d; this.now = Object.hasOwn(this.DISH, k || '') ? k : ''; this.old = !!run; return this.now ? this.DISH[this.now][3] : {}; },
  eaten() { if (this.now && !this.old) { this.old = 1; delete this.d.d; save(); } return this.now || undefined; },
  can(k) { const q = this.DISH[k]; return this.lv >= q[5] && Object.entries(q[1]).every(([f, n]) => (this.d.f[f] || 0) >= n) && canMake(q[2]); },
  cook(k) { const q = this.DISH[k], d = this.d; if (d.d || !this.can(k)) return 0; for (const f in q[1]) { d.f[f] -= q[1][f]; if (!d.f[f]) delete d.f[f]; } for (const i in q[2]) addTo('ing', i, -q[2][i]); d.d = k; save(); return 1; },
  ing(k, n) { const h = this.d.f[k] || 0; return `<span class="ing ${h < n ? 'no' : ''}" title="${this.FIND[k][0]}"><img alt="${this.FIND[k][0]}" data-t="m:fd_${k}">${h}/${n}</span>`; },
  // ---------- Окна ----------
  open(tab = 'who') {
    const own = !Visit.on, d = this.d, lv = this.lv, nx = this.LV[lv]; let h = '';
    if (tab === 'who') h = `<p class="soft">${own ? 'Каждый побеждённый страж получает здесь свою фигурку. Чем больше побед, тем она дороже.' : 'Здесь стоят стражи, которых победил хозяин острова.'}</p><div class="glw">${this.WHO.map(([k, n]) => { const c = this.n(k), t = this.tier(k), q = this.TIER[t]; return `<div class="t${t}"><img alt="" data-t="gl:${k}~${t}"><b>${t || !own ? n : '???'}</b><small>${t ? this.TIER[t - 1][1] : 'Ещё не побеждён'}</small><small>${c ? `Побед: ${c}` : ''}${own && c && q ? `, до следующей ${q[0] - c}` : ''}</small></div>`; }).join('')}</div>${own ? nx ? `<div class="todo mt"><img alt="" class="w" data-t="m:gl_cup"><span><b>${nx[0]}</b><br><small>${nx[2]}</small></span><button class="btn up">${Home.money(nx[1])} <i class="coin"></i></button></div>` : '<p class="soft mt">Аллея уже самая красивая.</p>' : ''}`;
    if (tab === 'pot') h = `<p class="soft">Из редких находок выходит сильная еда. Одного блюда хватает на один поход, и его бонус складывается с обычной едой.</p>${d.d ? `<div class="todo dn"><img alt="" class="w" data-t="m:${this.DISH[d.d][6]}"><span><b>${this.DISH[d.d][0]}</b><br><small>${this.DISH[d.d][4]}. Ждёт следующего похода</small></span></div>` : ''}<div class="recs mt">${Object.entries(this.DISH).map(([k, q]) => `<div class="rec"><img alt="" data-t="m:${q[6]}"><div><b>${q[0]}</b><small>${q[4]}</small>${lv < q[5] ? `<small class="soft">Откроется, когда аллея станет такой: «${this.LV[q[5] - 1][0]}»</small>` : `<div class="ings">${Object.entries(q[1]).map(([f, n]) => this.ing(f, n)).join('')}${needs(q[2])}</div>`}</div><button class="btn" data-k="${k}" ${!d.d && this.can(k) ? '' : 'disabled'}>Сварить</button></div>`).join('')}</div><p class="soft mt">Находки дают стражи и сундуки подземелья.</p>`;
    const b = UI.sheet(own ? 'Аллея славы' : `Аллея славы: ${esc(Visit.on.n)}`, `${own ? `<div class="tabs"><button class="tab ${tab === 'who' ? 'on' : ''}" data-tb="who">Стражи</button><button class="tab ${tab === 'pot' ? 'on' : ''}" data-tb="pot">Походный котёл</button></div>` : ''}<div class="mt">${h}</div>`, { size: 'm', id: 'glory' });
    $$('[data-tb]', b).forEach(e => e.onclick = () => this.open(e.dataset.tb)); $$('[data-k]', b).forEach(e => e.onclick = () => { const k = e.dataset.k, q = this.DISH[k]; if (this.cook(k)) UI.brew(q[0], q[6], 1, 'Варим', () => this.open('pot')); });
    $('.up', b)?.addEventListener('click', () => { if (!Home.pay(nx[1])) return; this.d.l = lv + 1; save(); UI.close(); window.GloryIsle?.build(nx[0]); });
  }
};
