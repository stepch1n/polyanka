// Аккаунт: остров и купоны хранятся на сервере в зашифрованном виде и возвращаются в любом браузере.
// Пароль никуда не уходит: из него здесь получаются ключ входа и ключ, которым закрыт ключ островов.
const Acc = {
  K: 'polyanka-acc', db: 'https://isle-db-d03ce-default-rtdb.europe-west1.firebasedatabase.app', get can() { return !!this.db && !!window.crypto?.subtle; }, state: '', last: 0,
  get me() { return this.can ? store.get(this.K) : null; }, set me(v) { v ? store.set(this.K, v) : localStorage.removeItem(this.K); },
  gid: () => G?.id || 'solo',
  // ---------- Чей остров ----------
  // u: постоянная метка аккаунта, не меняется со сменой пароля. В O записано, какой остров этого браузера какому аккаунту принадлежит
  O: 'polyanka-own', u: '', tag() { return this.u && !trial() ? this.u + ':' : ''; }, uid(k) { return this.slot(k, 'u').then(h => h.slice(0, 12)); },
  owner(g, u) { const o = store.get(this.O) || {}; if (u === undefined) return o[g]; if (u) o[g] = u; else delete o[g]; store.set(this.O, o); },
  may(g) { const o = this.owner(g); return trial() || !!this.u && (g === 'solo' || !o || o === this.u) || !o; },
  // Без аккаунта играть нельзя. Исключение: пробная игра из редактора
  get need() { return this.can && !trial() && (!this.me || this.state === 'lost' || this.state === 'ban'); },
  async ready() {
    const m = this.me; if (!m) return; if (m.u) { this.u = m.u; return; }
    // Аккаунт заведён до того, как записи разделились: переносим его острова под его метку, прежние копии остаются
    const u = await this.uid(Codec.un64(m.k)), gift = store.get('polyanka-gift') || await Keep.get('polyanka-gift');
    for (const g in m.s) { if (/^test-/.test(g)) continue; const s = await Keep.read('polyanka:' + g); if (s) { store.set(`polyanka:${u}:${g}`, s); await Keep.put(`polyanka:${u}:${g}`, s); } const b = store.get('polyanka-before:' + g); if (b) store.set(`polyanka-before:${u}:${g}`, b); this.owner(g, u); if (gift?.id === g) { store.set('polyanka-gift:' + u, gift); await Keep.put('polyanka-gift:' + u, gift); } }
    m.u = this.u = u; this.me = m;
  },
  // ---------- Шифрование ----------
  hex: b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), raw: s => new TextEncoder().encode(s),
  async keys(l, p) {
    const C = crypto.subtle, salt = await C.digest('SHA-256', this.raw('islefortwo/' + l)), m = await C.importKey('raw', this.raw(p.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    const h = await C.importKey('raw', await C.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, m, 256), 'HKDF', false, ['deriveBits']), part = i => C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: this.raw(i) }, h, 256);
    return { a: this.hex(await part('вход')), k: new Uint8Array(await part('ключ')) };
  },
  aes: k => crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']),
  async lock(k, u, tag) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: this.raw(tag) }, await this.aes(k), u)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return Codec.b64(r); },
  async unlock(k, s, tag) { const u = Codec.un64(s); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: this.raw(tag) }, await this.aes(k), u.subarray(12))); },
  async slot(k, g) { const r = this.raw(g), u = new Uint8Array(32 + r.length); u.set(k); u.set(r, 32); return this.hex(await crypto.subtle.digest('SHA-256', u)).slice(0, 32); },
  async read(k, c) { const d = JSON.parse(new TextDecoder().decode(await this.unlock(k, c.d, c.g))), o = await Codec.unpack(d.z); if (!Keep.good(o?.s) || typeof o.g !== 'string') throw 0; return { ...o, dev: d.dev, v: c.v }; },
  // Отпечаток острова без мелочей, которые меняются сами
  sig(s) { const { t, sat, joy, x, y, z, bk, gd, ...o } = s, has = v => v && !/^(\{\}|\[\])$/.test(JSON.stringify(v)); o.isl = Object.entries(o.isl || {}).filter(e => e[0] !== 'seen' && has(e[1])).sort((a, b) => a[0] < b[0] ? -1 : 1); const j = JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < j.length; i++) { const c = j.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); },
  mark(g, o) { const m = this.me; if (!m) return; m.s = { ...m.s, [g]: { ...m.s?.[g], ...o } }; this.me = m; },
  // ---------- Связь ----------
  // База в Firebase, правила доступа в firebase/rules.json. Адрес аккаунта получается из логина и пароля, без них его не узнать
  async call(m, p, body, ms = 15000) {
    const [path, pq] = p.split('?'), a = new AbortController(), t = setTimeout(() => a.abort(), ms), j = body === undefined ? undefined : JSON.stringify(body), [b, q = ''] = this.db.split('?');
    try { const r = await fetch(`${b}/${path[0] === '/' ? path.slice(1) : 'u/' + path}.json?${q}${pq ? '&' + pq : ''}${m === 'GET' ? '' : '&x-http-method-override=' + m}`, { keepalive: m === 'DELETE', method: m === 'GET' ? 'GET' : 'POST', body: j, signal: a.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: !!j && j.length < 60000 }); return { st: r.status, o: await r.json() }; }
    catch { return { st: 0 }; } finally { clearTimeout(t); }
  },
  list: o => Object.entries(o?.s || {}).map(([g, c]) => ({ g, ...c })).sort((a, b) => b.t - a.t),
  async put(m, id, v, d) {
    const r = await this.call('PUT', `${m.id}/s/${id}`, { v: v + 1, t: { '.sv': 'timestamp' }, d }); if (r.st === 200) return { v: r.o.v, t: r.o.t }; if (r.st !== 401 && r.st !== 403) return { e: 'net' };
    const c = await this.call('GET', m.id); if (c.st !== 200) return { e: 'net' }; if (!c.o?.w) return { e: 'lost' }; if (c.o.b) return { e: 'ban' }; const x = c.o.s?.[id]; return x && x.v !== v ? { e: 'newer', c: { g: id, ...x } } : !x && v ? { e: 'gone' } : { e: 'oops' };
  },
  say: e => ({ net: 'Нет связи. Попробуй ещё раз чуть позже', taken: 'Этот ник уже занят. Если это твой аккаунт, просто войди в него', wrong: 'Ник или пароль не подошёл', ban: 'Этот аккаунт заблокирован', gclose: 'Окно Google закрылось, вход не завершён', gpop: 'Браузер не дал открыть окно Google. Разреши всплывающие окна и нажми ещё раз', gbusy: 'К этому Google уже привязан другой аккаунт', gother: 'Это другой Google. Выбери тот, который привязан к аккаунту' }[e] || 'Что-то пошло не так. Попробуй ещё раз'),
  // ---------- Ник ----------
  // Один на аккаунт и ни у кого не повторяется: na/<ник> хранит адрес аккаунта, и база не даст занять его дважды. Точек в именах записей быть не может
  nk: n => n.replace(/\./g, ','), un: s => String(s).replace(/,/g, '.'), nicks(id, n) { const k = this.nk(n); return { [`u/${id}/n`]: k, [`na/${k}`]: id }; },
  // Новый ник: не длиннее 16 и без смеси похожих русских и латинских букв
  fit(t) { const n = this.name(t); return n && [...n].length <= 16 && !(/[a-z]/.test(n) && /[а-яё]/.test(n)) ? n : ''; }, FIT: 'Ник: от 3 до 16 букв или цифр, без пробелов, буквы только русские или только латинские',
  async claim(n) { const m = this.me, r = await this.call('PATCH', '/', this.nicks(m.id, n)); if (r.st !== 200) return r.st === 401 || r.st === 403 ? 'taken' : 'net'; this.me = { ...this.me, n }; return ''; },
  async naming() {
    if (Visit.on || trial()) return; if (!this.me.n) { if (this.state === 'net') return; const r = await this.claim(this.me.l); if (r === 'taken') return this.askNick(); if (r) return; } this.named();
  },
  named() { const n = this.me?.n; if (!n || !S.char || S.name === n || Keep.off) return; S.nm0 ??= S.name; S.name = n; save(); UI.hud(); },
  askNick() {
    if (UI.open || Games.active || !S.char || $('#nav').hidden || window.Party?.cam) return setTimeout(() => this.askNick(), 2000);
    const b = UI.sheet('Придумай ник', `<form class="acc"><p>Теперь у каждого аккаунта один ник, и он ни у кого не повторяется. Имя «${esc(this.me.l)}» уже занял другой игрок. Входить можно по-прежнему, с прежним логином.</p><label>Ник<input class="field" name="nick" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="16" required></label><p class="er" role="alert"></p><button class="btn">Готово</button></form>`, { size: 's', lock: 1 }), f = $('form', b), er = t => $('.er', f).textContent = t; f.nick.focus();
    f.onsubmit = async e => { e.preventDefault(); const n = this.fit(f.nick.value); if (!n) return er(this.FIT); const q = $('.btn', f); q.disabled = true; er('Секунду…'); const r = await this.claim(n); q.disabled = false; if (r) return er(r === 'taken' ? 'Этот ник уже занят' : this.say(r)); UI.close(); this.named(); UI.toast('Ник твой: ' + n); };
  },
  // Ник видят все, поэтому пароль не должен быть из тех, что пробуют первыми
  weak(p, n) { const s = p.toLowerCase(), z = s.replace(/[^\p{L}\p{N}]/gu, ''); return /^\d*$/.test(z) || new Set(z).size < 5 || !!n && z.includes(n.replace(/[_.-]/g, '')) || ['1234567890', '0987654321', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'йцукенгшщзхъ', 'фывапролджэ', 'abcdefghijklmnop', '1q2w3e4r5t6y', 'qazwsxedcrfv'].some(q => z.replace(/\d+$/, '').length > 3 && q.includes(z.replace(/\d+$/, '')) || q.includes(z)) || /^(password|passw0rd|p@ssw0rd|parol|пароль|iloveyou|sunshine|princess|football|baseball|superman|welcome|dragon|monkey|letmein|charlie|michael|natasha|nastya|marina|andrey|sergey|любовь|солнышко|зайчик|котенок|привет|twisle|polyanka|полянка|spartak|minecraft|pokemon|samsung|computer|internet|whatever|trustno|starwars|shadow|master|hello|admin)[\d!@#$._-]*$/.test(s); }, WEAK: 'Такой пароль легко подобрать. Добавь слов или букв вперемешку с цифрами',
  // ---------- Запуск игры: берём с сервера остров поновее ----------
  async boot() {
    const m = this.me; if (!m || trial()) return; const r = await this.call('GET', m.id, undefined, 5000);
    if (r.st !== 200) { this.state = 'net'; return; } if (!r.o?.w) { this.state = 'lost'; return; } if (r.o.b) { this.state = 'ban'; return; } this.gifts = r.o.c; if (r.o.n) m.n = this.un(r.o.n); else delete m.n; this.me = m;
    try {
      const k = Codec.un64(m.k), g = this.gid(), id = await this.slot(k, g), c = this.list(r.o).find(x => x.g === id), mine = m.s?.[g]; if (!c) return this.mark(g, { v: 0, sig: '' });
      if (c.v === mine?.v) { this.last = c.t; return; }
      const d = await this.read(k, c), dirty = S.char && this.sig(S) !== mine?.sig;
      if (S.char && d.dev === m.dev) return this.mark(g, { v: c.v }); // это наша же запись, ответ не успел дойти
      if (dirty && this.sig(S) !== this.sig(d.s)) { store.set(Keep.preKey(g), S); sessionStorage.setItem('polyanka-hi', this.NEWER); }
      S = { ...fresh(), ...d.s }; this.mark(g, { v: c.v, sig: this.sig(S) }); this.last = c.t; store.set(Keep.key(), S); Keep.put(Keep.key(), S);
    } catch { this.state = 'oops'; }
  },
  start() {
    if (!this.can || trial()) return; const m = this.me;
    const hi = sessionStorage.getItem('polyanka-hi'); if (hi) { sessionStorage.removeItem('polyanka-hi'); setTimeout(() => UI.toast(hi), 600); }
    if (m && !this.need) {
      this.touch(3000); setInterval(() => this.ask(), 2500); this.naming(); if (m.wk) setTimeout(() => UI.toast('Твой пароль легко подобрать, а ник теперь видят другие игроки. Смени пароль: «Настройки», «Аккаунт»'), 9000); this.call('PUT', m.id + '/i', { l: m.l, t: { '.sv': 'timestamp' } });
      const give = () => { if (!S.char || this.clash || Keep.off) return; let n = 0; for (const [k, v] of Object.entries(this.gifts || {}).sort()) if (+k > (S.gc || 0) && +v > 0) { n += +v; S.gc = +k; } this.gifts = null; if (n) { S.coins += n; save(); UI.hud(); UI.toast(`Тебе подарили монеты: ${n}`); } }; setTimeout(give, 2500); setTimeout(() => Admin.share().catch(() => {}), 6000); setInterval(() => Admin.share().catch(() => {}), 120000); Pair.start(); Visit.start(); Friends.start(); setTimeout(() => Rec.ask(), 60000);
    }
    addEventListener('online', () => this.touch(500)); addEventListener('pagehide', () => this.push()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.push(); else this.peek(); });
  },
  // ---------- Сохранение ----------
  touch(ms = 12000) { const at = Date.now() + ms; if (!this.can || Keep.off || this._t && this._at <= at) return; clearTimeout(this._t); this._at = at; this._t = setTimeout(() => { this._t = 0; this.push(); }, ms); },
  async push() {
    if (this.busy) { this.more = 1; return; } const m = this.me; if (!m || trial() || !S?.char || Keep.off || this.clash || this.state === 'lost') return; const g = this.gid(), mine = m.s?.[g] || { v: 0 }, sig = this.sig(S); if (mine.v && mine.sig === sig) { this.state = ''; return; }
    this.busy = 1; let again = 0;
    try {
      const k = Codec.un64(m.k), id = await this.slot(k, g), z = await Codec.pack({ g, s: S, gift: G || null, t: Date.now() }), r = await this.put(m, id, mine.v || 0, await this.lock(k, this.raw(JSON.stringify({ dev: m.dev, z })), id));
      if (r.v) { this.mark(g, { v: r.v, sig }); this.last = r.t; this.state = ''; }
      else if (r.e === 'newer') { const d = await this.read(k, r.c); if (d.dev === m.dev || this.sig(d.s) === sig) { this.mark(g, { v: d.v }); again = 200; } else this.clash = d; }
      else if (r.e === 'gone') { this.mark(g, { v: 0 }); again = 200; }
      else { this.state = r.e; if (r.e === 'ban') return location.reload(); if (r.e !== 'lost') again = 60000; }
    } catch { this.state = 'oops'; again = 60000; }
    this.busy = 0; if (this.more) { this.more = 0; again ||= 1000; } if (again) this.touch(again); this.paint();
  },
  // Остров менялся на другом устройстве: открываем последнее сохранение из аккаунта, как только игрок освободится
  NEWER: 'Открыто последнее сохранение из аккаунта',
  ask() { if (!this.clash || Keep.off || UI.open || Games.active || World.edit || window.Trips?.cur || window.Party?.cam || $('#nav').hidden) return; this.settle(); },
  settle() { const d = this.clash; sessionStorage.setItem('polyanka-hi', this.NEWER); return this.take(d, S); },
  // Вернулись к открытой вкладке: вдруг за это время играли на другом устройстве
  async peek() {
    const m = this.me, g = this.gid(), v = m?.s?.[g]?.v; if (!v || trial() || !S?.char || Keep.off || this.busy || this.clash || this.state === 'lost' || Visit.on) return; this.busy = 1;
    try { const k = Codec.un64(m.k), id = await this.slot(k, g), q = await this.call('GET', `${m.id}/s/${id}/v`); if (q.st === 200 && q.o > v) { const r = await this.call('GET', `${m.id}/s/${id}`), d = r.st === 200 && r.o && await this.read(k, { g: id, ...r.o }); if (d && d.dev !== m.dev) { if (this.sig(d.s) === this.sig(S)) this.mark(g, { v: d.v, sig: this.sig(S) }); else this.clash = d; } } } catch {}
    this.busy = 0; if (this.more) { this.more = 0; this.touch(1000); }
  },
  async take(d, now) { this.mark(d.g, { v: d.v, sig: this.sig({ ...fresh(), ...d.s }) }); this.owner(d.g, this.u); await Keep.apply(d, Keep.keyOf(d.g), now || null); },
  // ---------- Вход ----------
  // Остров этого браузера, который ещё ничей: его можно один раз забрать в аккаунт
  get stray() { return !this.u && !trial() && S?.char && this.may(this.gid()) ? S : null; },
  bye(t) { Keep.off = true; if (t) sessionStorage.setItem('polyanka-hi', t); location.reload(); },
  async enter(l, p, reg, bring, x = {}) { // x: вход через Google, адрес и ключ уже известны
    const { a, k } = x.a ? x : await this.keys(l, p); let key = x.key, s = [], nick; const all = [];
    if (reg) { key = crypto.getRandomValues(new Uint8Array(32)); const r = await this.call('PATCH', '/', { [`u/${a}/w`]: await this.lock(k, key, 'ключ'), ...this.nicks(a, l) }); if (r.st !== 200) return r.st === 401 || r.st === 403 ? 'taken' : 'net'; const e = await x.made?.(a, key); if (e) { await this.call('DELETE', a); return e; } }
    else { const r = await this.call('GET', a); if (r.st !== 200) return 'net'; if (!r.o?.w) return 'wrong'; if (r.o.b) return 'ban'; nick = r.o.n; key ||= await this.unlock(k, r.o.w, 'ключ'); s = this.list(r.o); for (const c of s) try { all.push(await this.read(key, c)); } catch {} if (s.length && !all.length) return 'oops'; }
    const mine = this.stray, u = await this.uid(key), g = this.gid(), link = G && !trial() && (!this.u || this.u === u) && [undefined, u].includes(this.owner(G.id)) ? G : null, was = this.me;
    this.me = { l, id: a, k: Codec.b64(key), u, dev: was?.dev || this.hex(crypto.getRandomValues(new Uint8Array(8))), s: was?.u === u ? was.s : {}, ...((reg || nick) && { n: reg ? l : this.un(nick) }), ...(x.np && { np: 1 }), ...(!x.a && this.weak(p, l) && { wk: 1 }) }; this.u = u; this.state = ''; this.clash = null; clearTimeout(Keep._w); $('#keep')?.remove();
    const d = link && all.find(x => x.g === link.id) || all.find(x => !/^test-/.test(x.g)); for (const x of all) this.owner(x.g, u);
    // Остров из этого браузера уходит в аккаунт
    const give = async () => { this.owner(g, u); store.set(Keep.key(), S); await Keep.put(Keep.key(), S); if (G) { store.set(Keep.giftKey(), G); await Keep.put(Keep.giftKey(), G); } await this.push(); this.bye(reg ? 'Аккаунт готов, остров теперь сохраняется сам' : 'Вход выполнен'); };
    if (d) {
      const left = await Keep.read(Keep.keyOf(d.g)), here = left || (mine && d.g === g ? mine : null), diff = here && this.sig({ ...fresh(), ...here }) !== this.sig({ ...fresh(), ...d.s }); // left: то, что не успело дойти до аккаунта перед выходом
      // С тех пор аккаунт никто не менял, значит, здесь его продолжение: досылаем, чтобы ничего не пропало
      if (diff && left && (was?.u === u ? was.s?.[d.g]?.v : store.get('polyanka-left:' + u)?.[d.g]) === d.v) { S = { ...fresh(), ...left }; if (d.gift) G = d.gift; else if (d.g === 'solo') G = null; this.mark(d.g, { v: d.v, sig: '' }); store.set(Keep.key(), S); if (G) await Keep.gift(G); await this.push(); if (!this.clash) return this.bye('Вход выполнен'); }
      if (diff) store.set(Keep.preKey(d.g), here); localStorage.removeItem('polyanka-left:' + u);
      Keep.off = true; sessionStorage.setItem('polyanka-hi', 'Вход выполнен'); if (d.g === g) await Keep.gift(d.gift); return this.take(d);
    }
    if (mine && (reg ? bring : confirm('В аккаунте ещё нет острова. Забрать в него остров с этого компьютера?'))) return give();
    if (link) { this.owner(link.id, u); store.set(Keep.giftKey(), link); await Keep.put(Keep.giftKey(), link); } this.bye(reg ? 'Аккаунт готов' : 'Вход выполнен');
  },
  // Убрать из браузера всё, что принадлежит этому аккаунту
  async wipe() { Keep.off = true; clearTimeout(Keep._w); const u = this.u; for (const k of Object.keys(localStorage)) if (k.startsWith(`polyanka:${u}:`) || k.startsWith(`polyanka-before:${u}:`) || k === 'polyanka-gift:' + u) await Keep.del(k); },
  leave(t) { this.me = null; this.last = 0; history.replaceState(null, '', location.pathname + location.search); this.bye(t); },
  paint() { const e = $('#accst'); if (e) e.textContent = this.status(); },
  status() { return this.state === 'lost' ? 'Нужно войти ещё раз' : this.state ? 'Пока не получается сохранить, попробую ещё раз сам' : this.last ? 'Сохранено ' + new Date(this.last).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'Сохраняю…'; },
  // Условия и политика: legal/, у английской версии свои страницы
  law(ok) { const u = n => `${LANG.id === 'en' ? '../' : ''}legal/${n}${LANG.id === 'en' ? '-en' : ''}.html`, a = (n, t) => `<a href="${u(n)}" target="_blank" rel="noopener">${t}</a>`; return `<p class="law">${ok ? `Продолжая, ты принимаешь ${a('terms', 'условия игры')} и ${a('privacy', 'политику приватности')}` : a('terms', 'Условия игры') + ' · ' + a('privacy', 'Политика приватности')}</p>`; },
  name: t => { const n = t.trim().normalize('NFKC').toLowerCase(); return /^[\p{L}\p{N}_.-]{3,24}$/u.test(n) ? n : ''; },
  form(reg) {
    const back = this.need, st = reg ? this.stray : null, b = UI.sheet(reg ? 'Новый аккаунт' : 'Вход в аккаунт', `<form class="acc"><p>${reg ? 'У каждого аккаунта свой остров. Он сохраняется сам и открывается в любом браузере.' : 'Войди, и твой остров откроется здесь.'}</p><label>${reg ? 'Ник, он же логин' : 'Ник'}<input class="field" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="${reg ? 16 : 24}" required></label>${reg ? '<p class="soft">Его увидят другие игроки, поменять его потом нельзя.</p>' : ''}<label>Пароль<input class="field" name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" maxlength="100" required></label><label class="chk"><input type="checkbox"> Показать пароль</label>${st ? `<label class="chk"><input type="checkbox" name="bring" checked> Забрать остров с этого компьютера</label><p class="soft">${Keep.line(st)}</p>` : ''}${reg ? '<p class="soft">Острова зашифрованы паролем, прочитать их без него не может никто. На случай, если он забудется, игра даст код восстановления.</p>' : ''}<p class="er" role="alert"></p><div class="row"><button class="btn">${reg ? 'Создать аккаунт' : 'Войти'}</button><button type="button" class="lnk sw">${reg ? 'У меня уже есть аккаунт' : 'Создать новый'}</button>${back ? '<button type="button" class="lnk bk">Назад</button>' : ''}</div>${reg ? '' : '<button type="button" class="lnk fg">Забыли пароль?</button>'}${Goog.on ? `<p class="or">или</p>${Goog.btn('Продолжить через Google')}` : ''}${this.law(1)}</form>`, { size: 's', lock: back });
    const f = $('form', b), [l, p] = [f.username, f.password], er = t => $('.er', f).textContent = t; l.value = this.me?.l || ''; (l.value ? p : l).focus(); if (Goog.on) { Goog.load().catch(() => {}); $('.gg', f).onclick = async e => { const q = e.currentTarget; q.disabled = true; await Goog.enter(er); q.disabled = false; }; }
    $('.chk input', f).onchange = e => p.type = e.target.checked ? 'text' : 'password'; $('.sw', f).onclick = () => this.form(!reg); $('.fg', f)?.addEventListener('click', () => Rec.form()); $('.bk', f)?.addEventListener('click', () => { UI.close(); UI.welcome(); });
    f.onsubmit = async e => {
      e.preventDefault(); const n = reg ? this.fit(l.value) : this.name(l.value); if (!n) return er(reg ? this.FIT : 'Ник: от 3 до 24 букв или цифр, без пробелов'); if (reg && p.value.length < 8) return er('Пароль: хотя бы 8 символов'); if (reg && this.weak(p.value, n)) return er(this.WEAK);
      const q = $('.btn', f); q.disabled = true; er('Секунду…'); let r; try { r = await this.enter(n, p.value, reg, !!f.bring?.checked); } catch { r = 'oops'; } if (r && f.isConnected) { q.disabled = false; er(this.say(r)); }
    };
  },
  // Сохранить прямо сейчас
  async now() {
    if (trial() || Visit.on || this._nw) return; if (!this.me) return this.open(); if (this.clash) return this.settle(); this._nw = 1; $$('[data-a=save]').forEach(e => e.classList.add('busy')); save();
    for (let i = 0; this.busy && i < 80; i++) await new Promise(r => setTimeout(r, 100)); this.last = 0; this.paint(); this.mark(this.gid(), { sig: '' }); await this.push(); this._nw = 0; $$('[data-a=save]').forEach(e => e.classList.remove('busy')); this.paint();
    if (this.clash) return this.settle(); if (this.last) Sound.play('good'); UI.toast(this.last ? 'Остров сохранён' : 'Пока не получилось сохранить, попробую ещё раз сам');
  },
  open() {
    const m = this.me; if (!m) return this.form(true); if (this.state === 'lost') return this.form(false);
    const b = UI.sheet('Аккаунт', `<p>Твой ник: <b>${esc(m.n || m.l)}</b>${m.n && m.n !== m.l ? `, логин для входа: <b>${esc(m.l)}</b>` : ''}. Остров и купоны сохраняются сами.</p><p class="mt soft" id="accst">${this.status()}</p><div class="row mt"><button class="btn n">Сохранить сейчас</button><button class="btn g p">${m.np ? 'Задать пароль' : 'Сменить пароль'}</button><button class="btn g rc">Код восстановления</button><button class="btn g o">Выйти</button></div><div class="ggl mt"></div><button class="lnk mt d">Удалить аккаунт</button>${this.law()}`, { size: 's' });
    Goog.row(b); $('.n', b).onclick = () => this.now();
    $('.rc', b).onclick = () => Rec.open(); $('.p', b).onclick = () => this.pass(false); $('.d', b).onclick = () => this.pass(true);
    $('.o', b).onclick = async () => { await this.push(); if (this.clash || !this.state) await this.wipe(); else if (!confirm('Последние изменения не дошли до аккаунта. Всё равно выйти? Они останутся в этом браузере до следующего входа.')) return; else store.set('polyanka-left:' + this.u, Object.fromEntries(Object.entries(this.me.s || {}).map(([g, x]) => [g, x.v]))); this.leave('Выход выполнен'); };
  },
  // Пароль определяет адрес, поэтому новый пароль это переезд: сначала копия на новое место, потом удаление старой. ok: старая удалена
  async move(key, from, l, pw, sl = {}) {
    const n = await this.keys(l, pw), c = await this.call('GET', from); if (n.a === from) return { e: 'same' }; if (c.st !== 200) return { e: 'net' }; if (!c.o?.w) return { e: 'lost' }; if (c.o.b) return { e: 'ban' };
    if ((await this.call('PUT', n.a + '/w', await this.lock(n.k, key, 'ключ'))).st !== 200) return { e: 'oops' }; const s = { ...sl }, undo = async e => { await this.call('DELETE', n.a); return { e }; };
    for (const x of this.list(c.o)) { const r = await this.put({ id: n.a }, x.g, 0, x.d); if (!r.v) return undo(r.e); for (const g in s) if (await this.slot(key, g) === x.g) s[g] = { ...s[g], v: r.v }; }
    const g = await Goog.at(key).catch(() => 'net'); if (g === 'net' || g && !await Goog.set(key, n.a, 0, g)) return undo('net'); // вход через Google и код восстановления ведут на новый адрес
    if (!await Rec.moved(key, n.a).catch(() => false)) { if (g) await Goog.set(key, from, 0, g); return undo('net'); }
    const ok = (await this.call('DELETE', from)).st === 200; if (ok && c.o.n) await this.call('PATCH', '/', this.nicks(n.a, this.un(c.o.n))); return { a: n.a, s, ok };
  },
  pass(del) {
    const m = this.me, np = m.np && Goog.on, b = UI.sheet(del ? 'Удалить аккаунт?' : 'Новый пароль', `<form class="acc"><p>${del ? 'Аккаунт и его острова удалятся навсегда, и на сервере, и в этом браузере. Вернуть их будет нельзя.' : 'На других устройствах нужно будет войти заново.'}${np ? ' Чтобы подтвердить, что это ты, откроется окно Google.' : ''}</p><input name="username" autocomplete="username" value="${esc(m.l)}" hidden>${np ? '' : '<label>Нынешний пароль<input class="field" type="password" name="old" autocomplete="current-password" required></label>'}${del ? '' : '<label>Новый пароль<input class="field" type="password" name="nw" autocomplete="new-password" maxlength="100" required></label>'}<p class="er" role="alert"></p><div class="row"><button class="btn">${del ? 'Удалить' : 'Сменить'}</button><button type="button" class="btn g c">Отмена</button></div></form>`, { size: 's' }), f = $('form', b), er = t => $('.er', f).textContent = t; (f.old || f.nw)?.focus(); if (np) Goog.load().catch(() => {}); $('.c', f).onclick = () => this.open();
    f.onsubmit = async e => {
      e.preventDefault(); if (!del && f.nw.value.length < 8) return er('Пароль: хотя бы 8 символов'); if (!del && this.weak(f.nw.value, m.l)) return er(this.WEAK); const q = $('.btn', f); q.disabled = true; er('Секунду…');
      let old; const no = t => { q.disabled = false; er(t); }, key = Codec.un64(m.k); if (np) { try { await Goog.same(); } catch (e) { return no(this.say(Goog.code(e))); } } else if ((await this.keys(m.l, f.old.value)).a !== m.id) return no('Нынешний пароль не подошёл');
      if (!del) { // новый пароль это новый адрес: сначала копия туда, потом удаление старого
        await this.push(); const n = await this.move(key, m.id, m.l, f.nw.value, this.me.s); if (n.e) return no(n.e === 'same' ? 'Это тот же самый пароль' : n.e === 'lost' ? 'Нужно войти ещё раз' : this.say(n.e)); old = n.ok;
        this.me = { ...this.me, id: n.a, s: n.s, np: undefined, wk: undefined }; Visit._pid = 0;
      }
      if (del) { await Friends.wipe().catch(() => {}); if (Visit.wide || S.vp) await Visit.hide(1).catch(() => {}); if (S.pair) await Pair.leave().catch(() => {}); await Board.wipe().catch(() => {}); await Report.wipe().catch(() => {}); } // открытая копия острова и связь с парой
      if (del) { await Rec.drop(key); const r = await this.call('DELETE', m.id); if (r.st !== 200) return no(this.say('net')); if (m.n) await this.call('DELETE', '/na/' + encodeURIComponent(this.nk(m.n))); }
      if (del) { const g = await Goog.at(key).catch(() => null); if (g?.a) { await Goog.drop(g); await Goog.del(key); } await this.wipe(); this.leave('Аккаунт удалён'); } else { UI.toast(old ? 'Пароль изменён' : 'Пароль изменён, но прежний пока тоже подходит: связь прервалась'); this.open(); }
    };
  }
};
