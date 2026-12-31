// Вдвоём: двое связывают аккаунты кодом и дарят друг другу купоны.
// Всё, что лежит на сервере, закрыто ключом из кода приглашения. У каждого своя ячейка: a у пригласившего, b у гостя
const CHANCE = { 3: ['Часто', 6, .22, 5], 2: ['Иногда', 3, .14, 8], 1: ['Редко', 1, .05, 20] }; // название, вес, шанс за победу, не реже чем раз в столько побед
// Купоны из подарка с правками того, кто его собрал. Сам подарок и ссылка не меняются
const giftPrizes = () => (G?.prizes || []).map(p => S?.gp?.[p.id] ? { ...p, ...S.gp[p.id] } : p);
const allPrizes = () => [...giftPrizes(), ...(S.kept || []), ...(S.pair?.list || [])];
const Pair = {
  AB: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', get on() { return Acc.can && !trial() && !!Acc.me; },
  norm: c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''), show: c => c.match(/.{1,4}/g).join('-'),
  async keys(c) { const h = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', Acc.raw(t + c))); return { id: Acc.hex(await h('pair-id/')), k: await h('pair-key/') }; },
  say: e => ({ 0: 'Нет связи. Попробуй ещё раз чуть позже', 401: 'Приглашения скоро заработают, база ещё не готова', none: 'Такого приглашения нет. Проверь код', busy: 'Этим приглашением уже воспользовались', self: 'Это твоё собственное приглашение' }[e] || 'Что-то пошло не так. Попробуй ещё раз'),
  // Чужим данным не верим: берём только то, что ждём
  coupon: p => p && /^q\w{6,12}$/.test(p.id) && typeof p.t === 'string' && p.t.trim() ? { id: p.id, t: p.t.slice(0, 50), d: String(p.d || '').slice(0, 120), a: Object.hasOwn(MOTIFS, p.a) ? p.a : 'gift', n: clamp(Math.floor(+p.n) || 0, 0, 99), w: CHANCE[p.w] ? +p.w : 2, g: 'pool', e: +p.e || 0, ...(p.off ? { off: 1 } : {}) } : null,
  // Правка купона из подарка: место и вид приза остаются прежними, меняются слова, рисунок и количество
  fix: o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, p]) => /^\w{1,20}$/.test(k) && typeof p?.t === 'string' && p.t.trim()).slice(0, 40).map(([k, p]) => [k, { t: p.t.slice(0, 80), d: String(p.d || '').slice(0, 200), a: Object.hasOwn(MOTIFS, p.a) ? p.a : 'gift', n: clamp(Math.floor(+p.n) || 0, 0, 99), e: +p.e || 0, off: p.off ? 1 : 0 }])),
  // Правки берём только от второго в паре и только для подарка, который собрал хозяин игры
  async refix(o) { if (!G || !Object.keys(o).length || !await Admin.mine()) return; const g = { ...S.gp }; let ch = 0; for (const [k, p] of Object.entries(o)) if (G.prizes.some(q => q.id === k) && !(g[k]?.e >= p.e)) { g[k] = p; ch = 1; } if (ch) { S.gp = g; save(); UI.nav(); } },
  tag: async () => S.pair && !S.pair.gone && S.pair.n ? Acc.hex(await crypto.subtle.digest('SHA-256', Acc.raw('pair-tag/' + S.pair.c))).slice(0, 16) : '',
  slot(o) { const n = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k]) => /^\w{1,20}$/.test(k)).slice(0, 400).map(([k, x]) => [k, Math.max(0, Math.floor(+x) || 0)])); return { n: String(o?.n || '').slice(0, 20), tg: o?.tg, pid: /^[0-9a-f]{32}$/.test(o?.pid) ? o.pid : '', g: (Array.isArray(o?.g) ? o.g : []).slice(0, 60).map(this.coupon).filter(Boolean), og: this.fix(o?.og), d: n(o?.d), got: n(o?.got), used: (Array.isArray(o?.used) ? o.used : []).slice(-200).filter(u => Array.isArray(u) && /^q\w{6,12}$/.test(u[0]) && +u[1] > 0).map(u => [u[0], +u[1]]) }; },
  async open1(k, x, tag) { try { return this.slot(JSON.parse(new TextDecoder().decode(await Acc.unlock(k, x.d, tag)))); } catch { return null; } },
  // Моя ячейка: имя, мои купоны для второго, что из его купонов я получил и использовал
  mine() { const p = S.pair, has = new Set(p.list.map(c => c.id)); return { n: p.my, ...(S.tg?.d ? { tg: [S.tg.d, S.tg.e] } : {}), ...(p.my_pid ? { pid: p.my_pid } : {}), g: p.g, ...(p.og ? { og: p.og } : {}), d: p.d, got: Object.fromEntries(Object.entries(S.got).filter(([i]) => has.has(i))), used: S.used.filter(u => has.has(u.id)).slice(-200).map(u => [u.id, u.at]) }; },
  merge(o) { const p = S.pair, m = new Map(p.g.map(c => [c.id, c])); for (const c of o.g) if (!m.has(c.id) || m.get(c.id).e < c.e) m.set(c.id, c); p.g = [...m.values()]; for (const [k, c] of Object.entries(o.og || {})) if (!(p.og?.[k]?.e >= c.e)) p.og = { ...p.og, [k]: c }; p.d = { ...o.d, ...p.d }; },
  async sync() {
    const p = S?.pair; if (!this.on || !p || p.gone || Keep.off || !S.char) return ''; if (this.busy) { this.more = 1; return ''; } this.busy = 1; let e = '';
    try {
      const { id, k } = await this.keys(p.c), you = p.me === 'a' ? 'b' : 'a', r = await Acc.call('GET', '/p/' + id); if (S.pair !== p) return '';
      if (r.st !== 200) e = r.st; else if (!r.o?.w) { p.gone = 1; save(); UI.toast(`${p.n || 'Второй игрок'} больше не в паре с тобой. Полученные купоны остались`); }
      else {
        const was = JSON.stringify([p.n, p.list, p.st, p.yd, p.g, p.d, p.og]), y = r.o[you] && await this.open1(k, r.o[you], id + you);
        if (y) {
          const fresh1 = y.g.filter(c => !c.off && !p.list.some(o => o.id === c.id)).length, old = new Set((p.st?.used || []).map(u => u[1])), nu = p.st ? y.used.filter(u => !old.has(u[1])) : [];
          const keep = p.list.filter(c => S.got[c.id] && !y.g.some(q => q.id === c.id)).map(c => ({ ...c, off: 1 })); if (!p.n) UI.toast(`Теперь вы вдвоём: ${y.n}`); else if (nu.length) UI.toast(`${y.n} использует купон «${p.g.find(c => c.id === nu.at(-1)[0])?.t || ''}»`); else if (fresh1) UI.toast(`Новые купоны от игрока ${y.n} спрятаны в мини-играх`);
          p.n = y.n; Days.take(y.tg); if (y.pid) p.pid = y.pid; p.list = [...y.g, ...keep]; p.st = { got: y.got, used: y.used }; p.yd = y.d; await this.refix(y.og);
        }
        const s = r.o[p.me]; if (s && s.v !== p.v) { const o = await this.open1(k, s, id + p.me); if (o) this.merge(o); p.v = s.v; }
        const m = JSON.stringify(this.mine()); if (!s || m !== p.sent) { const w = await Acc.call('PUT', `/p/${id}/${p.me}`, { v: (s?.v || 0) + 1, t: { '.sv': 'timestamp' }, d: await Acc.lock(k, Acc.raw(m), id + p.me) }); if (w.st === 200) { p.v = w.o.v; p.sent = m; } else { e = w.st; this.more = this.more || (w.st ? 2 : 0); } }
        if (was !== JSON.stringify([p.n, p.list, p.st, p.yd, p.g, p.d, p.og]) || !s) { save(); UI.nav(); } if (this.view?.isConnected) this.draw();
      }
    } catch { e = 'oops'; } finally { this.busy = 0; if (this.more) { const t = this.more; this.more = 0; this.touch(t > 1 ? 15000 : 500); } }
    return e;
  },
  touch(ms = 1500) { if (!S?.pair) return; clearTimeout(this._t); this._t = setTimeout(() => this.sync(), ms); },
  start() {
    if (!this.on || !S.char) return; this.touch(4000); setInterval(() => { if (!document.hidden && !Games.active) this.sync(); }, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.touch(800); });
    const go = () => { const c = sessionStorage.getItem('polyanka-pair'); if (!c || !S.char || UI.open || Games.active || $('#nav').hidden) return; sessionStorage.removeItem('polyanka-pair'); this.open(c); }; setInterval(go, 1500);
  },
  // Код из ссылки-приглашения переживает вход в аккаунт
  link() { const m = location.hash.match(/^#p=([\w-]+)/); if (!m) return; sessionStorage.setItem('polyanka-pair', this.norm(m[1])); history.replaceState(null, '', location.pathname + location.search); },
  fresh: (c, me, my) => ({ c, me, my, n: '', list: [], g: [], d: {}, yd: {}, v: 0 }),
  async invite(my) { const u = crypto.getRandomValues(new Uint32Array(16)), c = [...u].map(x => this.AB[x % this.AB.length]).join(''), { id } = await this.keys(c), r = await Acc.call('PUT', `/p/${id}/w`, 1); if (r.st !== 200) return r.st === 403 ? 401 : r.st; S.pair = this.fresh(c, 'a', my); save(); return this.sync(); },
  async join(code, my) { const c = this.norm(code); if (c === S.pair?.c) return 'self'; if (c.length !== 16) return 'none'; const { id } = await this.keys(c), r = await Acc.call('GET', '/p/' + id); if (r.st !== 200) return r.st === 403 ? 401 : r.st; if (!r.o?.w) return 'none'; if (r.o.j) return 'busy'; const q = await Acc.call('PUT', `/p/${id}/j`, 1); if (q.st !== 200) return q.st ? 'busy' : 0; S.pair = this.fresh(c, 'b', my); save(); return this.sync(); },
  async leave() { const p = S.pair; if (!p.gone) { const { id } = await this.keys(p.c), r = await Acc.call('DELETE', '/p/' + id); if (r.st !== 200) return r.st; } const kept = p.list.filter(c => S.got[c.id]).map(c => ({ ...c, off: 1, from: p.n })); if (kept.length) S.kept = [...(S.kept || []), ...kept]; delete S.pair; save(); UI.nav(); return ''; },
  // ---------- Окно ----------
  open(code = '') { this.view = UI.sheet('Вдвоём', '<div></div>', { size: 'm' }); this.code = code; this.draw(); if (S.pair) this.touch(0); },
  draw() {
    const p = S.pair, b = this.view, er = t => { const e = $('.er', b); if (e) e.textContent = t; }, busy = async (e, f) => { e.disabled = true; er('Секунду…'); const r = await f(); if (!b.isConnected) return; if (r === '') return this.draw(); e.disabled = false; er(this.say(r)); };
    if (b.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName) && this.last === !!p) return; this.last = !!p;
    if (!p) {
      b.innerHTML = `<p>Свяжите два аккаунта, и каждый сможет прятать купоны в играх другого. Острова у вас останутся свои.</p><label class="mt">Как тебя подписать<input class="field nm" maxlength="20" value="${esc(S.name)}"></label>${this.code ? '' : '<div class="row mt"><button class="btn iv">Пригласить</button></div>'}<label class="mt">Код приглашения<input class="field cd" maxlength="24" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" value="${this.code ? esc(this.show(this.code)) : ''}"></label><div class="row mt"><button class="btn${this.code ? '' : ' g'} jn">Принять приглашение</button></div><p class="er" role="alert"></p>`;
      const nm = () => $('.nm', b).value.trim().slice(0, 20) || S.name; if ($('.iv', b)) $('.iv', b).onclick = e => busy(e.target, () => this.invite(nm())); $('.jn', b).onclick = e => busy(e.target, async () => { const r = await this.join($('.cd', b).value, nm()); if (r === '') this.code = ''; return r; }); return;
    }
    if (!p.n && !p.gone) {
      const url = new URL('./', location.href).href.split('#')[0] + '#p=' + p.c; b.innerHTML = `<p>${p.me === 'a' ? 'Отправь эту ссылку или код. Как только приглашение примут, вы окажетесь вдвоём.' : 'Приглашение принято, жду ответа.'}</p>${p.me === 'a' ? `<p class="pcode">${this.show(p.c)}</p><div class="row mt" style="justify-content:center"><button class="btn cl">Скопировать ссылку</button><button class="btn g cc">Скопировать код</button></div>` : ''}<p class="mt soft">Код работает один раз. Не показывай его посторонним.</p><button class="lnk mt lv">Отменить</button><p class="er" role="alert"></p>`;
      if ($('.cl', b)) { $('.cl', b).onclick = () => UI.copy(url, 'Ссылка скопирована'); $('.cc', b).onclick = () => UI.copy(this.show(p.c), 'Код скопирован'); } $('.lv', b).onclick = e => busy(e.target, () => this.leave()); return;
    }
    const st = p.st || { got: {}, used: [] }, when = t => new Date(t).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), g = p.g.filter(c => !c.off || st.got[c.id]);
    b.innerHTML = `<p>${p.gone ? 'Пара распалась' : 'Ты в паре с игроком'} <b>${esc(p.n)}</b>. ${p.gone ? 'Полученные купоны останутся у тебя.' : 'Твои купоны выпадают в мини-играх на другом острове.'}</p>${p.gone ? '' : Days.row()}${p.gone ? '' : '<div class="row mt"><button class="btn ad">Добавить купон</button><button class="btn g my">Мои купоны</button></div>'}<div class="coupons mt">${g.map(c => { const got = st.got[c.id] || 0, us = st.used.filter(u => u[0] === c.id); return `<div class="cw">${couponHTML(c, { from: p.my, badge: c.n ? '×' + c.n : '∞', cls: c.off ? 'off' : '' })}<p class="soft">${CHANCE[c.w][0]}. Получено: ${got}, использовано: ${us.length}${c.off ? '. Больше не выпадает' : ''}</p>${us.slice(-6).map(u => `<p class="us">${when(u[1])} ${p.d[u[1]] ? '<b class="dn">Выполнено</b>' : `<button class="lnk" data-d="${u[1]}">Отметить «выполнено»</button>`}</p>`).join('')}${c.off || p.gone ? '' : `<div class="row"><button class="lnk" data-e="${c.id}">Изменить</button><button class="lnk" data-x="${c.id}">Убрать</button></div>`}</div>`; }).join('') || '<div class="lock"><span>Пока ни одного купона. Добавь первый</span></div>'}</div><button class="lnk mt lv">${p.gone ? 'Закрыть пару' : 'Разорвать пару'}</button><p class="er" role="alert"></p>`;
    const ch = () => { save(); this.touch(300); this.draw(); }; Days.bind(b, () => this.open());
    $('.ad', b)?.addEventListener('click', () => this.edit()); $('.my', b)?.addEventListener('click', () => UI.prizes()); $$('[data-d]', b).forEach(e => e.onclick = () => { p.d[e.dataset.d] = 1; Sound.play('good'); ch(); }); $$('[data-e]', b).forEach(e => e.onclick = () => this.edit(p.g.find(c => c.id === e.dataset.e))); $$('[data-x]', b).forEach(e => e.onclick = () => { const c = p.g.find(c => c.id === e.dataset.x); c.off = 1; c.e = Date.now(); ch(); });
    $('.lv', b).onclick = e => { if (p.gone || confirm('Разорвать пару? Новые купоны перестанут выпадать у вас обоих, а уже полученные останутся.')) busy(e.target, () => this.leave()); };
  },
  // z: откуда открыли и чей это купон. Без z это обычный купон для второго
  edit(c, z = {}) {
    const o = c ? { ...c } : { id: 'q' + Acc.hex(crypto.getRandomValues(new Uint8Array(5))), t: '', d: '', a: 'heart', n: 1, w: 2, g: 'pool' }, op = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
    const b = UI.sheet(c ? 'Изменить купон' : 'Новый купон', `<div class="pv"></div><form class="acc mt"><label>Что дарю<input class="field" name="t" maxlength="${z.gift ? 80 : 50}" value="${esc(o.t)}" placeholder="Название купона" required></label><label>Подпись<input class="field" name="d" maxlength="${z.gift ? 200 : 120}" value="${esc(o.d)}" placeholder="Пара милых слов"></label><label>Рисунок<select class="field" name="a">${op(Object.entries(MOTIFS).map(([k, m]) => [k, m[0]]), o.a)}</select></label><label>Сколько штук<select class="field" name="n">${op([...(o.g === 'big' ? [] : [[0, 'Бесконечно']]), ...Array.from({ length: Math.max(10, o.n) }, (_, i) => [i + 1, i + 1])], o.n)}</select></label>${z.gift ? '' : `<label>Как часто выпадает<select class="field" name="w">${op([3, 2, 1].map(k => [k, CHANCE[k][0]]), o.w)}</select></label>`}<div class="row"><button class="btn">Сохранить</button><button type="button" class="btn g no">Отмена</button></div></form>`, { size: 'm' }), f = $('form', b);
    const pv = () => { for (const k of ['t', 'd', 'a']) o[k] = f[k].value; o.n = +f.n.value; if (f.w) o.w = +f.w.value; $('.pv', b).innerHTML = couponHTML(o, { from: z.from || S.pair.my, badge: o.n ? '×' + o.n : '∞' }); }; pv(); f.oninput = pv; const back = z.back || (() => this.open()); $('.no', f).onclick = back; f.t.focus();
    f.onsubmit = e => { e.preventDefault(); pv(); o.t = o.t.trim(); if (!o.t) return; o.e = Date.now(); const p = S.pair; if (z.gift) { p.og = { ...p.og, ...this.fix({ [o.id]: o }) }; save(); back(); return this.touch(200); } const i = p.g.findIndex(x => x.id === o.id); i < 0 ? p.g.push(o) : p.g[i] = o; save(); back(); this.touch(200); };
  }
};
