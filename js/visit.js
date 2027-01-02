// Гости: копия острова для тех, кто пришёл посмотреть, оценки и топ-11 месяца.
// В гостях игра открывает чужой остров вместо своего и ничего не сохраняет: свой остров остаётся нетронутым
Object.assign(ITEMS, { topstar: { n: 'Звезда месяца', cat: 'decor', p: 300, w: 150, h: 220, uq: 1, line: 'Мой остров был среди самых красивых!' } });
const Visit = {
  TOP: 11, on: null, get can() { return Pair.on && !Acc.need; },
  // 1: остров открыт всем, 2: только друзьям, в общий список он не попадает
  get mode() { return S.open ? 1 : Friends.door() ? 2 : 0; },
  mon: (d = 0) => { const n = new Date(); return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + d, 1)).toISOString().slice(0, 7); }, need: m => m < '2027-02' ? 3 : 10, // в первый месяц игроков мало
  title: m => new Date(m + '-15').toLocaleString('ru', { month: 'long', year: 'numeric' }).replace(/ г\.$/, ''),
  async ids() { if (this._i) return this._i; const k = Codec.un64(Acc.me.k); return this._i = { id: await Acc.slot(k, 'isle'), k: await Acc.slot(k, 'isle-key') }; },
  async proof() { const { id, k } = await this.ids(); if (!this._pid) { await Acc.call('PUT', Acc.me.id + '/pid', id); this._pid = 1; } return { [`v/${id}/p`]: { a: Acc.me.id, k, t: { '.sv': 'timestamp' } } }; },
  key: t => `polyanka-${t}:${Acc.u}`,
  // ---------- Копия острова: только то, что видно. Без купонов, писем, монет, пары и кличек ----------
  pack() { const n = v => Math.round(v * 1000) / 1000; return { v: 1, n: S.name, c: S.char, w: S.wear, se: S.season, ni: S.night ? 1 : 0, won: isl('won'), tk: Medal.ids(), ho: Home.pack(), ...(isl('fish').ostrov ? { of: 1 } : {}), pl: S.placed.map(p => ({ i: p.id, x: Math.round(p.x), y: Math.round(p.y), s: p.s, f: p.f || 0, ...(p.r !== undefined ? { r: n(p.r) } : {}), ...(p.c ? { c: p.c } : {}), ...(p.kw ? { kw: p.kw } : {}), ...(p.rc ? { rc: p.rc } : {}), ...(p.sk ? { sk: p.sk } : {}) })) }; },
  open1(o) {
    const N = (v, a, b, d) => Number.isFinite(+v) ? clamp(+v, a, b) : d, W = w => Object.fromEntries(Object.entries(w && typeof w === 'object' ? w : {}).filter(([k, v]) => /^\w{1,16}$/.test(k) && (typeof v === 'string' && /^\w{0,24}$/.test(v) || typeof v === 'number')).slice(0, 12)); if (!Array.isArray(o?.pl)) throw 0;
    const pl = o.pl.slice(0, 2500).filter(p => p && Object.hasOwn(ITEMS, p.i) && p.i !== 'myhouse').map((p, i) => ({ u: i + 1, id: p.i, x: N(p.x, -8000, 7000, 1400), y: N(p.y, -4000, 6000, 950), s: N(p.s, .3, 4, 1), f: p.f ? 1 : 0, ...(p.r !== undefined ? { r: N(p.r, -20, 20, 0) } : {}), ...(p.c ? { c: Math.floor(N(p.c, 0, 40, 0)) } : {}), ...(p.kw ? { kw: W(p.kw) } : {}), ...(typeof p.rc === 'string' && Object.hasOwn(AU_REC, p.rc) ? { rc: p.rc } : {}), ...(typeof p.sk === 'string' && Object.hasOwn(AU_THINGS, p.sk) ? { sk: p.sk } : {}) }));
    return { n: String(o.n || 'Друг').slice(0, 24), c: CHARS[o.c] ? o.c : 'bear', se: o.se === 'summer' ? 'summer' : 'winter', ni: o.ni ? 1 : 0, won: Object.fromEntries(WONDERS.filter(w => o.won?.[w[0]]).map(w => [w[0], 1])), tk: Medal.clean(o.tk), ho: Home.clean(o.ho), of: o.of ? 1 : 0, pl };
  },
  who(i) { const w = i?.w && typeof i.w === 'object' ? i.w : {}, o = {}; for (const k of ['hat', 'face', 'neck', 'body', 'back', 'hand', 'feet']) if (typeof w[k] === 'string' && Object.hasOwn(CLOTHES, w[k])) o[k] = w[k]; if (w.dye && typeof w.dye === 'object') o.dye = Object.fromEntries(Object.entries(w.dye).filter(([k, v]) => Object.hasOwn(CLOTHES, k) && Number.isInteger(v) && v >= 0 && v < 40)); return { n: String(i?.n || 'Гость').slice(0, 24), c: CHARS[i?.c] ? i.c : 'bear', w: o, h: i?.h ? 1 : 0, ...(/^[0-9a-f]{12}$/.test(i?.q || '') ? { q: i.q } : {}) }; },
  async publish(force) {
    if (!this.can || this.on || Keep.off || !this.mode || !S.char) return 0; const o = this.pack(), j = this.mode + JSON.stringify(o); if (!force && j === this._pub) return 200; const { id } = await this.ids(), T = { '.sv': 'timestamp' }, z = await Codec.pack(o); if (z.length > 380000) return 'big';
    const r = await Acc.call('PATCH', '/', { ...await this.proof(), [`v/${id}/d`]: z, [`v/${id}/t`]: T, [`i/${id}`]: this.mode === 1 ? { n: Acc.nk(Acc.me.n || S.name || 'Друг'), t: T } : null }); if (r.st === 200) this._pub = j; return r.st;
  },
  async hide() { const { id } = await this.ids(), r = await Acc.call('PATCH', '/', { ...await this.proof(), [`v/${id}/d`]: null, [`v/${id}/t`]: null, [`i/${id}`]: null }); this._pub = ''; return r.st; },
  // ---------- Оценки ----------
  rank(t, i, m) { return Object.entries(t || {}).filter(([k, v]) => i?.[k] && v?.n >= this.need(m) && v.s > 0).map(([k, v]) => ({ id: k, n: Acc.un(i[k].n).slice(0, 24), v: v.n, a: v.s / v.n })).sort((a, b) => b.a - a.a || b.v - a.v).slice(0, this.TOP); },
  async index() { const r = await Acc.call('GET', '/i'); if (r.st !== 200) throw r.st; return r.o || {}; },
  async table(m) { const r = await Acc.call('GET', '/t/' + m); if (r.st !== 200) throw r.st; return r.o || {}; },
  async top(m = this.mon()) { const [i, t] = await Promise.all([this.index(), this.table(m)]); return this.rank(t, i, m); },
  voted(id, s) { const k = this.key('votes'), m = this.mon(), o = store.get(k) || {}, v = o[m] || {}; if (s) { v[id] = s; store.set(k, { [m]: v }); } return v[id]; },
  async vote(id, s) {
    const m = this.mon(), me = (await this.ids()).id; for (let i = 0; i < 4; i++) { const c = await Acc.call('GET', `/t/${m}/${id}`); if (c.st !== 200) return c.st; const n = (c.o?.n || 0) + 1, r = await Acc.call('PATCH', '/', { ...await this.proof(), [`r/${m}/${id}/${me}`]: s, [`tl/${m}/${id}`]: me, [`t/${m}/${id}`]: { n, s: (c.o?.s || 0) + s } }); if (r.st === 200) { this.voted(id, s); Medal.rated(id); return 200; } if (!r.st) return 0; const again = await Acc.call('GET', `/t/${m}/${id}`); if ((again.o?.n || 0) === n - 1) { return 'dup'; } } return 'busy';
  },
  // Чаще ведём туда, где мало оценок
  async random(not) { const [i, t] = await Promise.all([this.index(), this.table(this.mon())]), me = (await this.ids()).id, pr = S.pair?.pid || this.on?.pr, L = Object.keys(i).filter(k => k !== me && k !== not && /^[0-9a-f]{32}$/.test(k)); if (!L.length) return null; const w = L.map(k => (this.voted(k) ? .08 : 1) * (k === pr ? .15 : 1) / (1 + (t[k]?.n || 0))); let r = Math.random() * w.reduce((a, b) => a + b, 0); return L[w.findIndex(x => (r -= x) <= 0)] || L[0]; },
  // ---------- Полёт ----------
  go(id) { if (!/^[0-9a-f]{32}$/.test(id)) return; if (!this.on) save(); sessionStorage.setItem('polyanka-visit', id); UI.close(); UI.fade ? UI.fade(() => location.reload()) : location.reload(); },
  home() { sessionStorage.removeItem('polyanka-visit'); this.R?.leave(); UI.fade ? UI.fade(() => location.reload()) : location.reload(); },
  // Вызывается при загрузке, когда свой остров уже прочитан
  async load() {
    const id = sessionStorage.getItem('polyanka-visit'); if (!id) return; if (!this.can || !S.char || G && trial()) return sessionStorage.removeItem('polyanka-visit');
    try { const r = await Acc.call('GET', `/v/${id}/d`); if (r.st !== 200 || typeof r.o !== 'string') throw 0; const o = this.open1(await Codec.unpack(r.o)); Keep.off = true; clearTimeout(Keep._w); this.on = { id, n: o.n, t0: Date.now(), pr: S.pair?.gone ? undefined : S.pair?.pid, pc: S.pair?.gone ? '' : S.pair?.c, nt: S.pair?.nt?.length || 0 }; const me = S; S = { ...fresh(), char: me.char, name: me.name, wear: me.wear, closet: me.closet, coins: me.coins, sound: me.sound, music: me.music, vs: me.vs, vm: me.vm, cam: me.cam, hk: me.hk, placed: o.pl, season: o.se, night: o.ni, tk: Object.fromEntries(o.tk.map(k => [k, 1])), isl: { won: o.won, br: 1, home: o.ho, ...(o.of ? { fish: { ostrov: { n: 1, best: 400 } } } : {}) }, fr: me.fr, frn: me.frn, fo: me.fo, uid: o.pl.length + 5, inv: {} }; G = null; document.body.classList.add('visit'); }
    catch { sessionStorage.removeItem('polyanka-visit'); sessionStorage.setItem('polyanka-hi', 'Этот остров сейчас закрыт для гостей'); }
  },
  start() {
    if (!this.can || !S.char) return; if (this.on) return this.guest();
    const sync = async () => { if (!this.mode) { this._jn = (this._jn || 0) + 1; if (this.R) { this.R.leave(); this.R = null; } return; } this.publish(); const { id } = await this.ids(); if (S.pair && !S.pair.gone && S.pair.my_pid !== id) { S.pair.my_pid = id; save(); Pair.touch(500); } if (!this.R && !document.hidden) { if (await Live.count('v' + id) > 0) this.join(id, 1); } else if (this.R && (document.hidden || !Object.keys(this.R.all).length && Date.now() - this.lone > 60000)) { this.R.leave(); this.R = null; } if (this.R && Object.keys(this.R.all).length) this.lone = Date.now(); };
    this.lone = Date.now(); setTimeout(sync, 5000); setInterval(sync, 20000); this.sync = sync; setTimeout(() => this.prize(), 9000); setTimeout(() => this.ship(), 30000); setInterval(() => this.ship(), 240000);
  },
  info(h) { return { n: S.name || 'Друг', c: S.char, w: S.wear, h: h ? 1 : 0 }; },
  async join(id, h) { this.lone = Date.now(); const n = this._jn = (this._jn || 0) + 1, q = await Pair.sign(id); if (n !== this._jn || this.R) return; this.sq = q; this.R = Live.join('v' + id, { info: { ...this.info(h), ...(q ? { q } : {}) }, gap: 300, fast: 150, me: () => { const q = World.pos(), a = World.hero; return [+q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2), +(a?.a || 0).toFixed(2), a?.sit ? 1 : a?.air ? 2 : 0, this.em || 0]; }, see: (k, i, p) => Crowd.see(k, i && this.who(i), p), leave: k => Crowd.drop(k) }); },
  async guest() {
    const v = this.on; Medal.went(v.id); this.join(v.id, 0); v.t0 = Date.now(); this.ids().then(({ id }) => Acc.call('PUT', `/e/${v.id}/${id}`, { '.sv': 'timestamp' }));
    const b = this.bar = el('<div id="visit"></div>'); document.body.append(b); this.paint(); this._iv = setInterval(() => this.paint(), 1000); UI.toast(`Ты в гостях: ${v.n}`);
  },
  paint() {
    const v = this.on, b = this.bar, mine = this.voted(v.id), left = Math.ceil(62 - (Date.now() - v.t0) / 1000), own = v.id === v.pr, st = own ? 'own' : mine ? 'v' + mine : left > 0 ? 'w' : 'ok', k = st + (left > 0 ? left : ''); if (k === this._pk) return; this._pk = k;
    if (b.dataset.st !== st) { b.dataset.st = st; b.innerHTML = `<b>${esc(v.n)}</b><button class="ico" data-k="emo" title="Эмоции (G)" aria-label="Эмоции">😊</button>${own ? '<span>Остров твоей пары</span><button class="btn" data-k="note">Оставить записку</button>' : mine ? `<span>Твоя оценка: ${mine}</span>` : left > 0 ? '<span class="lf"></span>' : '<button class="btn" data-k="rate">Оценить</button>'}<button class="btn g" data-k="next">Другой остров</button><button class="btn g" data-k="home">Домой</button>`; $$('[data-k]', b).forEach(e => e.onclick = () => { Sound.play('tap'); ({ note: () => Notes.write(), emo: () => Emo.open(), rate: () => this.rate(), next: () => this.next(e), home: () => this.home() })[e.dataset.k](); }); }
    const l = $('.lf', b); if (l) l.textContent = `Оценить можно через ${left} с`;
  },
  async next(e) { if (e) e.disabled = true; try { const id = await this.random(this.on?.id); if (id) return this.go(id); UI.toast(this.on ? 'Других открытых островов пока нет' : 'Пока никто не ждёт гостей. Загляни позже'); } catch (x) { UI.toast(x ? 'Гости скоро заработают, база ещё не готова' : 'Нет связи. Попробуй ещё раз чуть позже'); } if (e) e.disabled = false; },
  rate() {
    const b = UI.sheet('Насколько красивый остров?', `<div class="stars">${Array.from({ length: 10 }, (_, i) => `<button data-s="${i + 1}" aria-label="Оценка ${i + 1}">${i + 1}</button>`).join('')}</div><p class="soft center mt">Один остров можно оценить раз в месяц. Хозяин не увидит, кто какую оценку поставил.</p><p class="er" role="alert"></p>`, { size: 's' });
    $$('[data-s]', b).forEach(e => e.onclick = async () => { $$('[data-s]', b).forEach(q => { q.disabled = true; q.classList.toggle('on', +q.dataset.s <= +e.dataset.s); }); const r = await this.vote(this.on.id, +e.dataset.s); if (r === 200) { UI.close(); Sound.play('win'); UI.confetti(40); UI.toast('Спасибо! Оценка поставлена'); return; } if (r === 'dup') { UI.close(); return UI.toast('В этом месяце этот остров уже оценён'); } $('.er', b).textContent = 'Оценка не дошла. Попробуй ещё раз'; $$('[data-s]', b).forEach(q => q.disabled = false); });
  },
  // ---------- Окно ----------
  row: (r, i, me) => `<div class="tr${r.id === me ? ' me' : ''}"><b>${i + 1}</b><span>${esc(r.n)}</span><em>${r.a.toFixed(1).replace('.', ',')}</em><small>${r.v} ${plural(r.v, 'оценка', 'оценки', 'оценок')}</small>${r.id === me ? '<i></i>' : `<button class="lnk" data-go="${r.id}">В гости</button>`}</div>`,
  async open(m = this.mon()) {
    const b = UI.sheet('Гости', `<div class="row"><button class="btn fl">Полететь в гости</button></div><label class="chk mt"><input type="checkbox" class="op"${S.open ? ' checked' : ''}> Жду гостей и оценщиков</label><p class="soft">Гости увидят копию твоего острова, ник и персонажа. Купоны, письма и пара остаются скрыты.</p><p class="er" role="alert"></p><h3 class="mt">${this.TOP} самых красивых островов</h3><div class="row"><button class="lnk pv">←</button><b class="mn">${this.title(m)}</b><button class="lnk nx"${m >= this.mon() ? ' disabled' : ''}>→</button></div><div class="top"><p class="soft">Секунду…</p></div>`, { size: 'm' }), er = t => { $('.er', b).textContent = t; }, sh = d => { const x = new Date(m + '-15'); x.setUTCMonth(x.getUTCMonth() + d); return x.toISOString().slice(0, 7); };
    $('.fl', b).onclick = e => this.next(e.target); $('.pv', b).onclick = () => this.open(sh(-1)); $('.nx', b).onclick = () => this.open(sh(1));
    $('.op', b).onchange = async e => { const c = e.target; c.disabled = true; er('Секунду…'); S.open = c.checked ? 1 : 0; const r = this.mode ? await this.publish(1) : await this.hide(); c.disabled = false; if (r === 200) { save(); er(''); UI.toast(c.checked ? 'Остров открыт для гостей' : this.mode ? 'Остров открыт только друзьям' : 'Остров снова только твой'); this.sync?.(); } else { S.open = c.checked ? 0 : 1; c.checked = !!S.open; er(r === 401 || r === 403 ? 'Гости скоро заработают, база ещё не готова' : r === 'big' ? 'На острове слишком много вещей для показа' : 'Нет связи. Попробуй ещё раз чуть позже'); } };
    try { const [i, t] = await Promise.all([this.index(), this.table(m)]), L = this.rank(t, i, m), me = (await this.ids()).id, my = t[me]; if (!b.isConnected) return; $('.top', b).innerHTML = (L.map((r, k) => this.row(r, k, me)).join('') || `<p class="soft">Пока пусто. В таблицу попадают острова, у которых есть хотя бы ${this.need(m)} ${plural(this.need(m), 'оценка', 'оценки', 'оценок')}.</p>`) + (my ? `<p class="mt">У твоего острова ${my.n} ${plural(my.n, 'оценка', 'оценки', 'оценок')}, в среднем ${(my.s / my.n).toFixed(1).replace('.', ',')}</p>` : ''); $$('[data-go]', b).forEach(e => e.onclick = () => this.go(e.dataset.go)); }
    catch (x) { if (b.isConnected) $('.top', b).innerHTML = `<p class="soft">${x ? 'Гости скоро заработают, база ещё не готова' : 'Нет связи. Попробуй ещё раз чуть позже'}</p>`; }
  },
  // Награда за прошлый месяц
  async prize() { const m = this.mon(-1); if (m < '2026-12' || S.md?.[m] !== undefined || this.on || !S.open) return; try { const L = await this.top(m), me = (await this.ids()).id, i = L.findIndex(r => r.id === me); if (Keep.off) return; (S.md ||= {})[m] = i + 1; if (i >= 0) { gain('topstar'); const say = () => { if (UI.open || Games.active || $('#nav').hidden) return setTimeout(say, 3000); UI.found('Остров среди самых красивых!', ['topstar'], 0, `${this.title(m)}: место ${i + 1} из ${this.TOP}. Такую звезду нельзя купить.`); }; say(); } save(); } catch {} },
  async ship() { if (this.on || document.hidden || Games.active || UI.open || $('#nav').hidden) return; try { const L = await this.top(); if (L.length) Crowd.ship(L, this.title(this.mon())); } catch {} }
};
{
  const show = UI.show; UI.show = function (on) { show.call(this, on && !Visit.on); };
  const em = UI.editMode; UI.editMode = function (on) { if (!Visit.on) em.call(this, on); };
}
