// Таблица лидеров бесконечных игр: лучший забег каждого за месяц, без наград.
// База сама помнит, когда забег начался, и не примет счёт, который за это время набрать нельзя
const Board = {
  TOP: 11, get can() { return Visit.can && !Visit.on && !trial() && !!Acc.me?.n; }, _b: {},
  my(g, s) { const k = Visit.key('lb'), m = Visit.mon(), o = store.get(k)?.[m] || {}; if (s) { o[g] = s; store.set(k, { [m]: o }); } return o[g] || 0; },
  begin(g) { this.cur = null; if (!this.can) return; const c = this.cur = { g }; c.p = (async () => { const { id } = await Visit.ids(); return (await Acc.call('PATCH', '/', { ...await Visit.proof(), [`ls/${id}/${g}`]: { '.sv': 'timestamp' } })).st; })().catch(() => 0); },
  // Забег окончен: отправить, если он лучше прежних в этом месяце
  async end(g, s) {
    const c = this.cur; if (!c || c.g !== g) return 0; this.cur = null; if (!(s > this.my(g)) || await c.p !== 200) return 0; const { id } = await Visit.ids(), m = Visit.mon();
    const r = await Acc.call('PATCH', '/', { ...await Visit.proof(), [`ls/${id}/${g}`]: null, [`lb/${m}/${g}/${id}`]: { s, n: Acc.nk(Acc.me.n), t: { '.sv': 'timestamp' } } }).catch(() => 0); if (r?.st === 200) this.my(g, s); return r?.st;
  },
  async top(g, m = Visit.mon()) { const r = await Acc.call('GET', `/lb/${m}/${g}?orderBy="s"&limitToLast=${this.TOP}`); if (r.st !== 200) throw r.st; return Object.entries(r.o || {}).map(([id, v]) => ({ id, n: Acc.un(String(v?.n || '')).slice(0, 24), s: +v?.s || 0, t: +v?.t || 0 })).sort((a, b) => b.s - a.s || a.t - b.t); },
  // Своё место: сколько игроков набрали больше
  async place(g, m = Visit.mon()) { const { id } = await Visit.ids(), a = await Acc.call('GET', `/lb/${m}/${g}/${id}/s`); const s = +a.o || 0; if (!s) return null; const r = await Acc.call('GET', `/lb/${m}/${g}?orderBy="s"&startAt=${s + 1}&limitToFirst=300`); if (r.st !== 200) return null; const n = Object.keys(r.o || {}).length; return { s, i: n + 1, more: n >= 300 }; },
  // Строка на экране после забега
  async after(e, g, s) { if (!this.can) { this.cur = null; return; } await this.end(g, s); const p = await this.place(g).catch(() => null); if (p && e.isConnected) e.textContent = `В таблице месяца у тебя ${p.more ? 'место после 300-го' : `${p.i} место`}, лучший забег: ${p.s}`; },
  async open(g, back, m = Visit.mon()) {
    const L = GAME_LIST.filter(x => Games.defs[x[0]]?.endless), sh = d => { const x = new Date(m + '-15'); x.setUTCMonth(x.getUTCMonth() + d); return x.toISOString().slice(0, 7); }; g ||= this.g || L[0][0]; this.g = g;
    const b = UI.sheet('Таблица лидеров', `<p class="soft">Лучшие забеги в бесконечном режиме. Каждый месяц таблица начинается заново.</p><div class="lbg">${L.map(x => `<button class="${x[0] === g ? 'on' : ''}" data-g="${x[0]}" title="${x[1]}" aria-label="${x[1]}"><img alt="" data-t="game:${x[0]}"></button>`).join('')}</div><div class="row mt"><h3>${L.find(x => x[0] === g)[1]}</h3><span class="sp"></span><button class="lnk pv" aria-label="Прошлый месяц">←</button><b>${Visit.title(m)}</b><button class="lnk nm" aria-label="Следующий месяц"${m >= Visit.mon() ? ' disabled' : ''}>→</button></div><div class="top"><p class="soft">Секунду…</p></div><div class="row mt" style="justify-content:center"><button class="btn go">Сыграть забег</button><button class="btn g bk">К играм</button></div>`, { size: 'm' });
    $$('[data-g]', b).forEach(e => e.onclick = () => { const t = $('.lbg', b).scrollLeft; this.open(e.dataset.g, back, m); const n = $('.lbg'); if (n) n.scrollLeft = t; }); $('.pv', b).onclick = () => this.open(g, back, sh(-1)); $('.nm', b).onclick = () => this.open(g, back, sh(1)); $('.go', b).onclick = () => { UI.close(); Games.start(g, true, true); }; $('.bk', b).onclick = () => UI.games();
    try {
      const [T, me] = await Promise.all([this.top(g, m), Visit.ids().then(i => i.id)]), adm = Admin.on && S.adm?.key; const mine = T.some(r => r.id === me) ? null : await this.place(g, m); if (!b.isConnected || this.g !== g || !$('.top', b)) return;
      const row = (r, i) => `<div class="tr${r.id === me ? ' me' : ''}"><b>${i}</b><span>${esc(r.n)}</span><em>${r.s}</em><small></small>${adm && r.id !== me ? `<button class="lnk" data-x="${r.id}">Убрать</button>` : '<i></i>'}</div>`;
      $('.top', b).innerHTML = T.map((r, k) => row(r, k + 1)).join('') + (mine ? `<p class="soft center">…</p>` + row({ id: me, n: Acc.me.n, s: mine.s }, mine.more ? '300+' : mine.i) : '') || '<p class="soft">В этом месяце ещё никто не играл. Первое место свободно!</p>';
      $$('[data-x]', b).forEach(e => e.onclick = async () => { if (confirm('Убрать этот результат из таблицы?') && (await Admin.db('DELETE', `lb/${m}/${g}/${e.dataset.x}`)).st === 200) this.open(g, back, m); });
    } catch { if (b.isConnected && $('.top', b)) $('.top', b).innerHTML = '<p class="soft">Нет связи. Попробуй ещё раз чуть позже</p>'; }
  },
  // Вместе с аккаунтом уходят и его строки
  async wipe() { const { id } = await Visit.ids(), o = await Visit.proof(); for (const m of [Visit.mon(), Visit.mon(-1)]) for (const g in Games.defs) if (Games.defs[g].endless) o[`lb/${m}/${g}/${id}`] = null; return (await Acc.call('PATCH', '/', o)).st; }
};
