const Keep = {
  keyOf: g => 'polyanka:' + Acc.tag() + g, giftKey: () => 'polyanka-gift' + (Acc.tag() && ':' + Acc.tag().slice(0, -1)), preKey: g => 'polyanka-before:' + Acc.tag() + g,
  key() { return this.keyOf(G?.id || 'solo'); }, off: false, warned: false,
  db() { return this._db ||= new Promise(ok => { try { const q = indexedDB.open('polyanka', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 1500); }); },
  async get(k) { const d = await this.db(); if (!d) return null; return new Promise(ok => { try { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result ?? null); q.onerror = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 1500); }); },
  async put(k, v) { const d = await this.db(); if (!d) return false; return new Promise(ok => { try { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(JSON.parse(JSON.stringify(v)), k); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); } catch { ok(false); } }); },
  async del(k) { localStorage.removeItem(k); const d = await this.db(); if (d) await new Promise(ok => { try { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = t.onerror = t.onabort = () => ok(); } catch { ok(); } }); },
  good: s => !!s && typeof s === 'object' && Array.isArray(s.placed) && Array.isArray(s.closet) && !!s.inv,
  async read(k) { const a = store.get(k); if (this.good(a)) return a; const b = await this.get(k); if (this.good(b)) { this.saved = 1; store.set(k, b); return b; } return null; },
  write() {
    if (this.off) return; const ok = store.set(this.key(), S);
    if (!ok && !this.warned) { this.warned = true; setTimeout(() => UI.toast('The browser won\'t let the game save. Save your island to a file in Settings'), 600); }
    clearTimeout(this._w); this._w = setTimeout(() => this.copy(), 1500); Acc.touch();
  },
  copy() { if (this.off || !S?.char) return; this.put(this.key(), S); if (G && !trial()) this.put(this.giftKey(), G); },
  init() {
    try { navigator.storage?.persist?.().catch(() => {}); } catch {}
    const last = () => { if (S?.char && !this.off) { save(); this.copy(); } };
    addEventListener('pagehide', last); document.addEventListener('visibilitychange', () => { if (document.hidden) last(); });
    addEventListener('storage', e => { if (e.key === Acc.K && !this.off && !trial() && (store.get(Acc.K)?.u || '') !== Acc.u) { this.off = true; return location.reload(); } if (e.key !== this.key() || !e.newValue || this.off || !S?.char) return; this.off = true; const b = UI.sheet('The game is open in another tab', '<p>To keep everything safe, the island only saves there. Close this tab or continue here.</p><div class="center mt"><button class="btn">Play here</button></div>', { size: 's', lock: 1 }); $('.btn', b).onclick = () => location.reload(); });
    setInterval(() => this.remind(), 20000);
    if (this.saved) setTimeout(() => UI.toast('Island restored from the spare copy'), 2500);
  },
  async file() {
    if (S.char) save();
    const d = new Date(), txt = 'polyanka1:' + await Codec.pack({ g: G?.id || 'solo', s: S, gift: G || null, t: Date.now() }), a = document.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: 'application/octet-stream' }));
    a.href = u; a.download = `Twisle ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.polyanka`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    S.bk = { t: Date.now(), n: S.total }; save(); $('#keep')?.remove(); UI.toast('The file went to Downloads. Keep it safe');
  },
  async parse(txt) { const m = String(txt).trim().match(/^(?:polyanka1:)?([zr][\w-]+)$/); if (!m) throw 0; const d = await Codec.unpack(m[1]); if (!this.good(d?.s) || typeof d.g !== 'string') throw 0; if (d.gift && (!Array.isArray(d.gift.prizes) || d.gift.id !== d.g)) throw 0; return d; },
  pick() { const i = document.createElement('input'); i.type = 'file'; i.style.display = 'none'; document.body.append(i); i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; try { if (f.size > 5e6) throw 0; await this.offer(await this.parse(await f.text())); } catch { UI.toast('This doesn\'t look like a meadow file'); } }; i.click(); },
  line: s => `${CHARS[s.char]?.n || 'Friend'} ${s.name ? `«${esc(s.name)}»` : ''}, wins: ${+s.total || 0}, items on the island: ${s.placed.length}, ${new Date(+s.t || 0).toLocaleString('en', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`,
  async offer(d) {
    const own = G?.id || 'solo'; let alien = 0;
    if (d.g !== own && !(d.gift && !G && Acc.may(d.g))) { alien = d.gift && !trial() ? 1 : 0; const s = { ...d.s }; for (const k of ['got', 'used', 'since', 'big', 'last']) s[k] = S[k]; d = { g: own, s, gift: G }; }
    if (S.char) { const s = d.s = { ...d.s }; for (const k of ['pair', 'kept', 'gc', 'adm', 'gp']) if (S[k] !== undefined) s[k] = S[k]; else if (Acc.me) delete s[k]; } 
    const k = this.keyOf(d.g), now = S.char ? S : await this.read(k);
    if (!now?.char) return this.apply(d, k, null);
    const was = UI.open && !S.char, b = UI.sheet('Bring back this island?', `<p><b>In the file:</b> ${this.line(d.s)}</p><p class="mt"><b>Now:</b> ${this.line(now)}</p><p class="mt soft">${alien ? 'The file has coupons from another gift. They stay with their owner, and yours won\'t change. ' : ''}The island from the file will replace the current one. The current one is kept as a spare, and you can bring it back in Settings.</p><div class="row mt" style="justify-content:center"><button class="btn y">Load from file</button><button class="btn g n">Keep as is</button></div>`, { size: 'm', lock: 1 });
    $('.y', b).onclick = () => this.apply(d, k, now); $('.n', b).onclick = () => { UI.close(); if (was) UI.welcome(); };
  },
  async apply(d, k, now) {
    this.off = true; clearTimeout(this._w); if (now) store.set(this.preKey(d.g), now); if (!Acc.tag()) Acc.owner(d.g, null);
    const s = { ...fresh(), ...d.s }; if (!store.set(k, s)) { this.off = false; return UI.toast('The browser won\'t let the island be saved'); } await this.put(k, s);
    if (d.g !== (G?.id || 'solo')) await this.gift(d.gift); 
    location.reload();
  },
  async gift(g) { const k = this.giftKey(); if (g) { store.set(k, g); await this.put(k, g); } else await this.del(k); history.replaceState(null, '', location.pathname + location.search); },
  before() { return store.get(this.preKey(G?.id || 'solo')); },
  due() { const b = S.bk || {}, day = 864e5; return S.char && !trial() && !(Acc.me && Acc.state !== 'lost') && S.total - (b.n || 0) >= 3 && Date.now() - (b.t || 0) > 4 * day && Date.now() - (b.l || 0) > 2 * day; },
  remind() {
    if ($('#keep') || this.off || UI.open || Games.active || World.edit || window.Trips?.cur || window.Party?.cam || document.body.classList.contains('photo') || $('#nav').hidden || $('#guide:not([hidden])') || !this.due()) return;
    const ac = Acc.can, e = el(ac ? '<div id="keep"><b>Create an account?</b><p>Your island and coupons will save by themselves and stay safe even if the browser forgets everything.</p><div class="row"><button class="btn y">Create</button><button class="btn g n">Later</button></div></div>' : '<div id="keep"><b>Save the island to a file?</b><p>Then it stays safe even if the browser forgets everything.</p><div class="row"><button class="btn y">Save</button><button class="btn g n">Later</button></div></div>'); document.body.append(e);
    $('.y', e).onclick = () => { if (!ac) return this.file(); e.remove(); Acc.open(); }; $('.n', e).onclick = () => { S.bk = { ...S.bk, l: Date.now() }; save(); e.remove(); };
  }
};
