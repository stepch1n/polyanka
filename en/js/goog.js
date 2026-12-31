const Goog = {
  ID: '', LIB: 'https://accounts.google.com/gsi/client', API: 'https://www.googleapis.com/', SC: 'https://www.googleapis.com/auth/drive.appdata', F: 'island-key.json',
  get on() { return !!this.ID && Acc.can; },
  load() { return this._l ||= new Promise((y, n) => { const s = document.createElement('script'); s.src = this.LIB; s.async = true; s.onload = y; s.onerror = () => { this._l = null; s.remove(); n('net'); }; document.head.append(s); }); },
  async token() {
    if (!window.google?.accounts?.oauth2) await this.load();
    return new Promise((y, n) => google.accounts.oauth2.initTokenClient({
      client_id: this.ID, scope: this.SC, callback: r => r.error || !r.access_token ? n('gclose') : google.accounts.oauth2.hasGrantedAllScopes(r, this.SC) ? y(r.access_token) : n('gdeny'), error_callback: e => n(e?.type === 'popup_failed_to_open' ? 'gpop' : 'gclose')
    }).requestAccessToken());
  },
  async api(t, m, path, body, type) { let r; try { r = await fetch(this.API + path, { method: m, headers: { authorization: 'Bearer ' + t, ...(type && { 'content-type': type }) }, body, cache: 'no-store', referrerPolicy: 'strict-origin' }); } catch { throw 'net'; } if (!r.ok) throw r.status === 403 ? 'gdeny' : 'net'; return m === 'DELETE' ? null : r.json(); },
  async file(t) { const o = await this.api(t, 'GET', `drive/v3/files?spaces=appDataFolder&orderBy=modifiedTime%20desc&fields=files(id)&q=${encodeURIComponent(`name='${this.F}'`)}`), f = o.files?.[0]; if (!f) return null; const d = await this.api(t, 'GET', `drive/v3/files/${f.id}?alt=media`); return typeof d?.k === 'string' && typeof d.l === 'string' ? { f: f.id, l: d.l, key: Codec.un64(d.k) } : { f: f.id }; },
  async write(t, l, key, f) {
    const j = JSON.stringify({ v: 1, l, k: Codec.b64(key) }); if (f) return this.api(t, 'PATCH', `upload/drive/v3/files/${f}?uploadType=media`, j, 'application/json');
    const x = 'isle' + Acc.hex(crypto.getRandomValues(new Uint8Array(8))); return this.api(t, 'POST', 'upload/drive/v3/files?uploadType=multipart&fields=id', `--${x}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: this.F, parents: ['appDataFolder'] })}\r\n--${x}\r\ncontent-type: application/json\r\n\r\n${j}\r\n--${x}--`, 'multipart/related; boundary=' + x);
  },
  async path(key) { const r = Acc.raw('google'), u = new Uint8Array(32 + r.length); u.set(key); u.set(r, 32); return '/g/' + Acc.hex(await crypto.subtle.digest('SHA-256', u)); },
  async at(key) { const r = await Acc.call('GET', await this.path(key)); if (r.st === 401 || r.st === 403) return null; if (r.st !== 200) return 'net'; return r.o ? JSON.parse(new TextDecoder().decode(await Acc.unlock(key, r.o, 'g'))) : null; },
  async set(key, a, np) { return (await Acc.call('PUT', await this.path(key), await Acc.lock(key, Acc.raw(JSON.stringify({ a, ...(np && { np: 1 }) })), 'g'))).st === 200; },
  async del(key) { return (await Acc.call('DELETE', await this.path(key))).st === 200; },
  async who() { const t = await this.token(), d = await this.file(t), p = d?.key ? await this.at(d.key) : null; if (p === 'net') throw 'net'; return { t, d, p }; },
  async same() { const { t, d } = await this.who(); if (!d?.key || Codec.b64(d.key) !== Acc.me.k) throw 'gother'; return { t, f: d.f }; },
  code: e => typeof e === 'string' ? e : 'oops',
  btn: t => `<button type="button" class="btn g gg"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>${t}</button>`,
  async enter(er) {
    try { er('One second…'); const { t, d, p } = await this.who(); if (!p) return this.fresh(t, d?.f); const r = await Acc.enter(d.l, '', false, false, { a: p.a, key: d.key, np: p.np }); er(r === 'wrong' ? 'This account was deleted, or its password was changed on another device. Please try again' : r ? Acc.say(r) : ''); } catch (e) { er(Acc.say(this.code(e))); }
  },
  fresh(t, f) {
    const st = Acc.stray, b = UI.sheet('New account', `<form class="acc"><p>No island is linked to this Google account yet. Choose a name for your account, no password needed.</p><label>Login<input class="field" name="username" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24" required></label>${st ? `<label class="chk"><input type="checkbox" name="bring" checked> Bring the island from this computer</label><p class="soft">${Keep.line(st)}</p>` : ''}<p class="soft">The key to your island is kept in your Google account, so only you can read the island.</p><p class="er" role="alert"></p><div class="row"><button class="btn">Create account</button><button type="button" class="lnk sw">I already have an account</button></div><p class="soft">If you already have an account, sign in with your password and link Google in the settings.</p></form>`, { size: 's', lock: Acc.need }), q = $('form', b), er = x => $('.er', q).textContent = x; q.username.focus(); $('.sw', q).onclick = () => Acc.form(false);
    q.onsubmit = async e => {
      e.preventDefault(); const n = Acc.name(q.username.value); if (!n) return er('Login: 3 to 24 letters or digits, no spaces'); const o = $('.btn', q); o.disabled = true; er('One second…'); let r;
      try { r = await Acc.enter(n, Acc.hex(crypto.getRandomValues(new Uint8Array(32))), true, !!q.bring?.checked, { np: 1, made: async (a, key) => { try { if (!await this.set(key, a, 1)) return 'oops'; await this.write(t, n, key, f); } catch (e) { await this.del(key); return this.code(e); } } }); } catch { r = 'oops'; } if (r && q.isConnected) { o.disabled = false; er(Acc.say(r)); }
    };
  },
  async row(b) {
    const m = Acc.me, key = Codec.un64(m.k), box = $('.ggl', b); if (!this.on || !box) return; this.load().catch(() => {}); let p; try { p = await this.at(key); } catch { p = null; } if (!box.isConnected || p === 'net') return;
    if (!p) { box.innerHTML = this.btn('Link Google') + '<p class="soft mt">Then you can sign in without a password. The password will keep working too.</p>'; $('.gg', box).onclick = async e => { const q = e.currentTarget; q.disabled = true; try { const { t, d, p } = await this.who(), own = d?.key && Codec.b64(d.key) === m.k; if (p && !own) throw 'gbusy'; if (!own) await this.write(t, m.l, key, d?.f); if (!await this.set(key, m.id, 0)) throw 'oops'; UI.toast('Google linked'); Acc.open(); } catch (e) { q.disabled = false; UI.toast(Acc.say(this.code(e))); } }; return; }
    box.innerHTML = `<p>Google is linked, you can sign in without a password.</p>${p.np ? '' : '<button class="lnk">Unlink Google</button>'}`; $('.lnk', box)?.addEventListener('click', async () => { if (!confirm('Unlink Google? You will only be able to sign in with your password.')) return; UI.toast(await this.del(key) ? 'Google unlinked' : Acc.say('net')); Acc.open(); });
  }
};
