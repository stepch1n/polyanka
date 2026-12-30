const Acc = {
  K: 'polyanka-acc', db: 'https://isle-db-d03ce-default-rtdb.europe-west1.firebasedatabase.app', get can() { return !!this.db && !!window.crypto?.subtle; }, state: '', last: 0,
  get me() { return this.can ? store.get(this.K) : null; }, set me(v) { v ? store.set(this.K, v) : localStorage.removeItem(this.K); },
  gid: () => G?.id || 'solo',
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
  sig(s) { const { t, sat, joy, x, y, z, bk, gd, ...o } = s, has = v => v && !/^(\{\}|\[\])$/.test(JSON.stringify(v)); o.isl = Object.entries(o.isl || {}).filter(e => e[0] !== 'seen' && has(e[1])).sort((a, b) => a[0] < b[0] ? -1 : 1); const j = JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < j.length; i++) { const c = j.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); },
  mark(g, o) { const m = this.me; if (!m) return; m.s = { ...m.s, [g]: { ...m.s?.[g], ...o } }; this.me = m; },
  async call(m, path, body, ms = 15000) {
    const a = new AbortController(), t = setTimeout(() => a.abort(), ms), j = body === undefined ? undefined : JSON.stringify(body), [b, q = ''] = this.db.split('?');
    try { const r = await fetch(`${b}/u/${path}.json?${q}${m === 'GET' ? '' : '&x-http-method-override=' + m}`, { method: m === 'GET' ? 'GET' : 'POST', body: j, signal: a.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: !!j && j.length < 60000 }); return { st: r.status, o: await r.json() }; }
    catch { return { st: 0 }; } finally { clearTimeout(t); }
  },
  list: o => Object.entries(o?.s || {}).map(([g, c]) => ({ g, ...c })).sort((a, b) => b.t - a.t),
  async put(m, id, v, d) {
    const r = await this.call('PUT', `${m.id}/s/${id}`, { v: v + 1, t: { '.sv': 'timestamp' }, d }); if (r.st === 200) return { v: r.o.v, t: r.o.t }; if (r.st !== 401 && r.st !== 403) return { e: 'net' };
    const c = await this.call('GET', m.id); if (c.st !== 200) return { e: 'net' }; if (!c.o?.w) return { e: 'lost' }; const x = c.o.s?.[id]; return x && x.v !== v ? { e: 'newer', c: { g: id, ...x } } : !x && v ? { e: 'gone' } : { e: 'oops' };
  },
  say: e => ({ net: 'No connection. Try again a little later', taken: 'This account already exists, just sign in', wrong: 'Wrong login or password' }[e] || 'Something went wrong. Please try again'),
  async boot() {
    const m = this.me; if (!m) return; const r = await this.call('GET', m.id, undefined, 5000);
    if (r.st !== 200) { this.state = 'net'; return; } if (!r.o?.w) { this.state = 'lost'; return; }
    try {
      const k = Codec.un64(m.k), g = this.gid(), id = await this.slot(k, g), c = this.list(r.o).find(x => x.g === id), mine = m.s?.[g]; if (!c) return this.mark(g, { v: 0, sig: '' });
      if (c.v === mine?.v) { this.last = c.t; return; }
      const d = await this.read(k, c), dirty = S.char && this.sig(S) !== mine?.sig;
      if (S.char && d.dev === m.dev) return this.mark(g, { v: c.v }); 
      if (dirty && this.sig(S) !== this.sig(d.s)) { this.clash = d; return; }
      S = { ...fresh(), ...d.s }; this.mark(g, { v: c.v, sig: this.sig(S) }); this.last = c.t; store.set(Keep.key(), S); Keep.put(Keep.key(), S);
    } catch { this.state = 'oops'; }
  },
  start() {
    if (!this.can) return; const m = this.me;
    if (m) { this.touch(3000); setInterval(() => this.ask(), 2500); if (this.state === 'lost') setTimeout(() => UI.toast('Sign in again so your island keeps saving'), 3000); }
    addEventListener('online', () => this.touch(500)); addEventListener('pagehide', () => this.push()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.push(); });
  },
  touch(ms = 12000) { const at = Date.now() + ms; if (!this.can || Keep.off || this._t && this._at <= at) return; clearTimeout(this._t); this._at = at; this._t = setTimeout(() => { this._t = 0; this.push(); }, ms); },
  async push() {
    if (this.busy) { this.more = 1; return; } const m = this.me; if (!m || !S?.char || Keep.off || this.clash || this.state === 'lost') return; const g = this.gid(), mine = m.s?.[g] || { v: 0 }, sig = this.sig(S); if (mine.v && mine.sig === sig) { this.state = ''; return; }
    this.busy = 1; let again = 0;
    try {
      const k = Codec.un64(m.k), id = await this.slot(k, g), z = await Codec.pack({ g, s: S, gift: G || null, t: Date.now() }), r = await this.put(m, id, mine.v || 0, await this.lock(k, this.raw(JSON.stringify({ dev: m.dev, z })), id));
      if (r.v) { this.mark(g, { v: r.v, sig }); this.last = r.t; this.state = ''; }
      else if (r.e === 'newer') { const d = await this.read(k, r.c); if (d.dev === m.dev || this.sig(d.s) === sig) { this.mark(g, { v: d.v }); again = 200; } else this.clash = d; }
      else if (r.e === 'gone') { this.mark(g, { v: 0 }); again = 200; }
      else { this.state = r.e; if (r.e !== 'lost') again = 60000; }
    } catch { this.state = 'oops'; again = 60000; }
    this.busy = 0; if (this.more) { this.more = 0; again ||= 1000; } if (again) this.touch(again); this.paint();
  },
  ask() { if (!this.clash || Keep.off || UI.open || Games.active || World.edit || window.Trips?.cur || window.Party?.cam || $('#nav').hidden) return; this.choose(this.clash); },
  choose(d) {
    this.clash = d; const b = UI.sheet('Which island should we keep?', `<p>The island in your account is different from the one in this browser.</p><p class="mt"><b>In your account:</b> ${Keep.line(d.s)}</p><p class="mt"><b>Here:</b> ${Keep.line(S)}</p><div class="row mt" style="justify-content:center"><button class="btn y">Use the account one</button><button class="btn g n">Keep this one</button></div><p class="mt soft">If you use the account one, the current island is kept as a spare and you can bring it back in Settings. If you keep this one, it replaces the island in your account.</p>`, { size: 'm', lock: 1 });
    $('.y', b).onclick = () => this.take(d); $('.n', b).onclick = () => { this.clash = null; if (d.g === this.gid()) this.mark(d.g, { v: d.v, sig: '' }); UI.close(); this.touch(100); };
  },
  async take(d) { this.mark(d.g, { v: d.v, sig: this.sig({ ...fresh(), ...d.s }) }); await Keep.apply(d, 'polyanka:' + d.g, d.g === this.gid() && S.char ? S : null); },
  async enter(l, p, reg) {
    const { a, k } = await this.keys(l, p); let key, s = [];
    if (reg) { key = crypto.getRandomValues(new Uint8Array(32)); const r = await this.call('PUT', a + '/w', await this.lock(k, key, 'ключ')); if (r.st !== 200) return r.st === 401 || r.st === 403 ? 'taken' : 'net'; }
    else { const r = await this.call('GET', a); if (r.st !== 200) return 'net'; if (!r.o?.w) return 'wrong'; key = await this.unlock(k, r.o.w, 'ключ'); s = this.list(r.o); }
    const was = this.me; this.me = { l, id: a, k: Codec.b64(key), dev: was?.dev || this.hex(crypto.getRandomValues(new Uint8Array(8))), s: was?.id === a ? was.s : {} }; this.state = ''; this.clash = null; $('#keep')?.remove(); if (!this._i) this._i = setInterval(() => this.ask(), 2500);
    const all = []; for (const c of s) try { all.push(await this.read(key, c)); } catch {}
    const g = this.gid(), d = all.find(x => x.g === g) || (G ? null : all.find(x => !/^test-/.test(x.g)));
    if (d && !S.char) { await this.take(d); return; }
    if (d && !(d.g === g && this.sig(d.s) === this.sig(S))) { this.choose(d); return; }
    this.mark(g, d ? { v: d.v, sig: this.sig(S) } : { v: 0, sig: '' }); if (S.char) await this.push();
    UI.toast(reg ? 'Account ready, your island now saves by itself' : 'Signed in'); S.char ? this.open() : (UI.close(), UI.welcome());
  },
  paint() { const e = $('#accst'); if (e) e.textContent = this.status(); },
  status() { return this.state === 'lost' ? 'You need to sign in again' : this.state ? 'Can\'t save right now, I\'ll keep trying' : this.last ? 'Saved ' + new Date(this.last).toLocaleString('en', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'Saving…'; },
  form(reg) {
    const back = !S.char, b = UI.sheet(reg ? 'New account' : 'Sign in', `<form class="acc"><p>${reg ? 'Your island and coupons will save by themselves and come back in any browser.' : 'Sign in and your island comes right back.'}</p><label>Login<input class="field" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" required></label><label>Password<input class="field" name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" maxlength="100" required></label><label class="chk"><input type="checkbox"> Show password</label>${reg ? '<p class="soft">Write the password down: it can\'t be recovered. It encrypts your islands, and nobody can read them without it.</p>' : ''}<p class="er" role="alert"></p><div class="row"><button class="btn">${reg ? 'Create account' : 'Sign in'}</button><button type="button" class="lnk sw">${reg ? 'I already have an account' : 'Create a new one'}</button>${back ? '<button type="button" class="lnk bk">Back</button>' : ''}</div></form>`, { size: 's', lock: back });
    const f = $('form', b), [l, p] = [f.username, f.password], er = t => $('.er', f).textContent = t; l.value = this.me?.l || ''; (l.value ? p : l).focus();
    $('.chk input', f).onchange = e => p.type = e.target.checked ? 'text' : 'password'; $('.sw', f).onclick = () => this.form(!reg); $('.bk', f)?.addEventListener('click', () => { UI.close(); UI.welcome(); });
    f.onsubmit = async e => {
      e.preventDefault(); const n = l.value.trim().normalize('NFKC').toLowerCase(); if (!/^[\p{L}\p{N}_.-]{3,24}$/u.test(n)) return er('Login: 3 to 24 letters or digits, no spaces'); if (reg && p.value.length < 8) return er('Password: at least 8 characters'); if (reg && p.value.toLowerCase() === n) return er('The password must differ from the login');
      const q = $('.btn', f); q.disabled = true; er('One second…'); let r; try { r = await this.enter(n, p.value, reg); } catch { r = 'oops'; } if (r && f.isConnected) { q.disabled = false; er(this.say(r)); }
    };
  },
  open() {
    const m = this.me; if (!m) return this.form(true); if (this.state === 'lost') return this.form(false);
    const b = UI.sheet('Account', `<p>You're signed in as <b>${esc(m.l)}</b>. Your island and coupons save by themselves.</p><p class="mt soft" id="accst">${this.status()}</p><div class="row mt"><button class="btn n">Save now</button><button class="btn g p">Change password</button><button class="btn g o">Sign out</button></div><button class="lnk mt d">Delete account</button>`, { size: 's' });
    $('.n', b).onclick = async () => { save(); this.last = 0; this.paint(); const m = this.me; this.mark(this.gid(), { sig: '' }); await this.push(); if (!m || this.state) UI.toast(this.status()); };
    $('.p', b).onclick = () => this.pass(false); $('.d', b).onclick = () => this.pass(true);
    $('.o', b).onclick = async () => { await this.push(); if (this.state && !confirm('The latest changes haven\'t reached your account. Sign out anyway?')) return; this.me = null; this.last = 0; UI.toast('Signed out. The island is still in this browser too'); UI.settings(); };
  },
  pass(del) {
    const m = this.me, b = UI.sheet(del ? 'Delete account?' : 'New password', `<form class="acc"><p>${del ? 'The account and its islands on the server will be deleted forever. The island in this browser stays.' : 'You\'ll need to sign in again on other devices.'}</p><input name="username" autocomplete="username" value="${esc(m.l)}" hidden><label>Current password<input class="field" type="password" name="old" autocomplete="current-password" required></label>${del ? '' : '<label>New password<input class="field" type="password" name="nw" autocomplete="new-password" maxlength="100" required></label>'}<p class="er" role="alert"></p><div class="row"><button class="btn">${del ? 'Delete' : 'Change'}</button><button type="button" class="btn g c">Cancel</button></div></form>`, { size: 's' }), f = $('form', b), er = t => $('.er', f).textContent = t; f.old.focus(); $('.c', f).onclick = () => this.open();
    f.onsubmit = async e => {
      e.preventDefault(); if (!del && f.nw.value.length < 8) return er('Password: at least 8 characters'); const q = $('.btn', f); q.disabled = true; er('One second…');
      const no = t => { q.disabled = false; er(t); }, o = await this.keys(m.l, f.old.value); if (o.a !== m.id) return no('The current password is wrong');
      if (!del) { 
        await this.push(); const n = await this.keys(m.l, f.nw.value), c = await this.call('GET', m.id); if (n.a === m.id) return no('That\'s the same password'); if (c.st !== 200) return no(this.say('net')); if (!c.o?.w) return no('You need to sign in again');
        if ((await this.call('PUT', n.a + '/w', await this.lock(n.k, Codec.un64(m.k), 'ключ'))).st !== 200) return no(this.say());
        const s = { ...this.me.s }; for (const x of this.list(c.o)) { const r = await this.put({ id: n.a }, x.g, 0, x.d); if (!r.v) { await this.call('DELETE', n.a); return no(this.say(r.e)); } for (const g in s) if (await this.slot(Codec.un64(m.k), g) === x.g) s[g] = { ...s[g], v: r.v }; }
        this.me = { ...this.me, id: n.a, s };
      }
      const r = await this.call('DELETE', m.id); if (r.st !== 200 && del) return no(this.say('net'));
      if (del) { this.me = null; this.last = 0; UI.toast('Account deleted'); UI.settings(); } else { UI.toast(r.st === 200 ? 'Password changed' : 'Password changed, but the old one still works for now: the connection dropped'); this.open(); }
    };
  }
};
