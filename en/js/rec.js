const Rec = {
  AB: 'ABCDEFGHJKMNPQRSTVWXYZ2345678', 
  make() { let s = ''; while (s.length < 20) { const [x] = crypto.getRandomValues(new Uint8Array(1)); if (x < 232) s += this.AB[x % 29]; } return s; },
  show: c => c.match(/.{4}/g).join('-'), clean: t => String(t).toUpperCase().replace(/[^A-Z0-9]/g, ''),
  keys: c => Acc.keys('recovery code', c),
  async path(key) { const r = Acc.raw('recovery'), u = new Uint8Array(32 + r.length); u.set(key); u.set(r, 32); return '/g/' + Acc.hex(await crypto.subtle.digest('SHA-256', u)); },
  async get(p, k, tag) { const r = await Acc.call('GET', p); if (r.st !== 200) return 'net'; return r.o ? JSON.parse(new TextDecoder().decode(await Acc.unlock(k, r.o, tag))) : null; },
  async put(p, k, tag, o) { return (await Acc.call('PUT', p, await Acc.lock(k, Acc.raw(JSON.stringify(o)), tag))).st === 200; },
  async at(key) { return this.get(await this.path(key), key, 'r'); },
  async create() {
    const m = Acc.me, key = Codec.un64(m.k), old = await this.at(key); if (old === 'net') throw 'net'; const c = this.make(), q = await this.keys(c);
    if (!await this.put('/g/' + q.a, q.k, 'c', { k: m.k, l: m.l })) throw 'net'; if (!await this.put(await this.path(key), key, 'r', { a: m.id, c: q.a })) { await Acc.call('DELETE', '/g/' + q.a); throw 'net'; }
    if (old?.c) await Acc.call('DELETE', '/g/' + old.c); Acc.me = { ...Acc.me, rc: 1 }; return c;
  },
  async moved(key, a) { const o = await this.at(key); return o === 'net' ? false : !o || this.put(await this.path(key), key, 'r', { ...o, a }); },
  async drop(key) { const o = await this.at(key).catch(() => null); if (!o || o === 'net') return; await Acc.call('DELETE', '/g/' + o.c); await Acc.call('DELETE', await this.path(key)); },
  async open(first) {
    const had = !!Acc.me.rc, b = UI.sheet('Recovery code', `<p>If you forget your password, this code brings back the account together with your island. Without the code or the password nobody can open the island, not even us.</p>${had ? '<p class="mt">You already have a code. It can\'t be shown again, but you can get a new one, and the old one will stop working.</p>' : ''}<div class="row mt"><button class="btn y">${had ? 'Get a new code' : 'Show my code'}</button><button class="btn g n">${first ? 'Remind me later' : 'Back'}</button></div>`, { size: 's' });
    $('.n', b).onclick = () => first ? (this.later(), UI.close()) : Acc.open();
    $('.y', b).onclick = async e => { e.target.disabled = true; let c; try { c = await this.create(); } catch { e.target.disabled = false; return UI.toast(Acc.say('net')); } if (!b.isConnected) return; this.code(c); };
  },
  code(c) {
    const s = this.show(c), b = UI.sheet('Your recovery code', `<p class="rcode">${s}</p><p>Keep it somewhere safe: in your phone's notes or on paper. The game won't show it again.</p><label class="chk mt"><input type="checkbox"> I've saved the code</label><div class="row mt"><button class="btn cp">Copy</button><button class="btn g ok" disabled>Done</button></div>`, { size: 's', lock: 1 });
    $('input', b).onchange = e => $('.ok', b).disabled = !e.target.checked; $('.cp', b).onclick = () => UI.copy(s, 'Code copied'); $('.ok', b).onclick = () => { UI.close(); UI.toast('Great, now forgetting the password is no disaster'); };
  },
  later() { Acc.me = { ...Acc.me, rl: Date.now() + 3 * 864e5 }; },
  async ask() {
    const m = Acc.me; if (!m || m.rc || m.np || Acc.need || Visit.on || trial() || (m.rl || 0) > Date.now()) return; if (UI.open || Games.active || !S.char || $('#nav').hidden || World.edit || window.Trips?.cur || window.Party?.cam || $('#guide:not([hidden])')) return setTimeout(() => this.ask(), 4000);
    const o = await this.at(Codec.un64(m.k)).catch(() => 'net'); if (o === 'net') return; if (o) { Acc.me = { ...Acc.me, rc: 1 }; return; } if (UI.open || Games.active) return setTimeout(() => this.ask(), 4000); this.open(true);
  },
  form(nick = '') {
    const b = UI.sheet('Recover account', `<form class="acc"><p>Enter your recovery code and choose a new password.</p><label>Recovery code<input class="field" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" required></label><label>New password<input class="field" type="password" name="nw" autocomplete="new-password" maxlength="100" required></label><label class="chk"><input type="checkbox"> Show password</label><p class="er" role="alert"></p><div class="row"><button class="btn">Recover account</button><button type="button" class="lnk bk">Back</button></div><p class="soft">No code? If the game is still open on another device, get one there: Settings, Account.${Goog.on ? ' And if Google is linked to the account, sign in with it, no password needed.' : ''}</p></form>`, { size: 's', lock: Acc.need }), f = $('form', b), er = t => $('.er', f).textContent = t; f.code.focus();
    $('.chk input', f).onchange = e => f.nw.type = e.target.checked ? 'text' : 'password'; $('.bk', f).onclick = () => Acc.form(false);
    f.onsubmit = async e => { e.preventDefault(); const c = this.clean(f.code.value); if (c.length !== 20) return er('The code has 20 letters and digits, check that none are missing'); if (f.nw.value.length < 8) return er('Password: at least 8 characters'); const q = $('.btn', f); q.disabled = true; er('One second…'); let r; try { r = await this.back(c, f.nw.value); } catch { r = 'oops'; } if (r && f.isConnected) { q.disabled = false; er(r === 'wrong' ? 'No such code. Check the letters, or maybe a newer code was created later' : r === 'weak' ? Acc.WEAK : r === 'same' ? 'That\'s your current password, you can just sign in with it' : Acc.say(r)); } };
  },
  async back(c, pw) {
    const q = await this.keys(c), d = await this.get('/g/' + q.a, q.k, 'c'); if (d === 'net') return 'net'; if (!d) return 'wrong'; if (Acc.weak(pw, d.l)) return 'weak';
    const key = Codec.un64(d.k), o = await this.at(key); if (o === 'net') return 'net'; if (!o) return 'wrong';
    const r = await Acc.move(key, o.a, d.l, pw); if (r.e) return r.e === 'lost' ? 'wrong' : r.e;
    const e = await Acc.enter(d.l, pw, false); if (!e && Acc.me) Acc.me = { ...Acc.me, rc: 1 }; return e;
  }
};
