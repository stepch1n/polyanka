// Защита прогресса: вторая копия в браузере, файл с сохранением, восстановление и защита от двух вкладок
const Keep = {
  // У каждого аккаунта в браузере свои записи, чужой остров в них не попадает. Без метки лежат острова, начатые до аккаунтов
  keyOf: g => 'polyanka:' + Acc.tag() + g, giftKey: () => 'polyanka-gift' + (Acc.tag() && ':' + Acc.tag().slice(0, -1)), preKey: g => 'polyanka-before:' + Acc.tag() + g,
  key() { return this.keyOf(G?.id || 'solo'); }, off: false, warned: false,
  // Вторая копия лежит в другом хранилище браузера: выручает, если основное повредилось
  db() { return this._db ||= new Promise(ok => { try { const q = indexedDB.open('polyanka', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 1500); }); },
  async get(k) { const d = await this.db(); if (!d) return null; return new Promise(ok => { try { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result ?? null); q.onerror = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 1500); }); },
  async put(k, v) { const d = await this.db(); if (!d) return false; return new Promise(ok => { try { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(JSON.parse(JSON.stringify(v)), k); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); } catch { ok(false); } }); },
  async del(k) { localStorage.removeItem(k); const d = await this.db(); if (d) await new Promise(ok => { try { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = t.onerror = t.onabort = () => ok(); } catch { ok(); } }); },
  good: s => !!s && typeof s === 'object' && Array.isArray(s.placed) && Array.isArray(s.closet) && !!s.inv,
  async read(k) { const a = store.get(k); if (this.good(a)) return a; const b = await this.get(k); if (this.good(b)) { this.saved = 1; store.set(k, b); return b; } return null; },
  write() {
    if (this.off) return; const ok = store.set(this.key(), S);
    if (!ok && !this.warned) { this.warned = true; setTimeout(() => UI.toast('Браузер не даёт сохранять игру. Сохрани остров в файл в настройках'), 600); }
    clearTimeout(this._w); this._w = setTimeout(() => this.copy(), 1500); Acc.touch();
  },
  copy() { if (this.off || !S?.char) return; this.put(this.key(), S); if (G && !trial()) this.put(this.giftKey(), G); },
  init() {
    try { navigator.storage?.persist?.().catch(() => {}); } catch {}
    const last = () => { if (S?.char && !this.off) { save(); this.copy(); } };
    addEventListener('pagehide', last); document.addEventListener('visibilitychange', () => { if (document.hidden) last(); });
    // Вторая вкладка со старым островом не должна затереть новый
    addEventListener('storage', e => { if (e.key === Acc.K && !this.off && !trial() && (store.get(Acc.K)?.u || '') !== Acc.u) { this.off = true; return location.reload(); } if (e.key !== this.key() || !e.newValue || this.off || !S?.char) return; this.off = true; const b = UI.sheet('Игра открыта в другой вкладке', '<p>Чтобы ничего не потерялось, остров сохраняется только там. Закрой эту вкладку или продолжи здесь.</p><div class="center mt"><button class="btn">Играть здесь</button></div>', { size: 's', lock: 1 }); $('.btn', b).onclick = () => location.reload(); });
    setInterval(() => this.remind(), 20000);
    if (this.saved) setTimeout(() => UI.toast('Остров восстановлен из запасной копии'), 2500);
  },
  // ---------- Файл ----------
  async file() {
    if (S.char) save();
    const d = new Date(), txt = 'polyanka1:' + await Codec.pack({ g: G?.id || 'solo', s: S, gift: G || null, t: Date.now() }), a = document.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: 'application/octet-stream' }));
    a.href = u; a.download = `Twisle ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.polyanka`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    S.bk = { t: Date.now(), n: S.total }; save(); $('#keep')?.remove(); UI.toast('Файл отправлен в «Загрузки». Береги его');
  },
  async parse(txt) { const m = String(txt).trim().match(/^(?:polyanka1:)?([zr][\w-]+)$/); if (!m) throw 0; const d = await Codec.unpack(m[1]); if (!this.good(d?.s) || typeof d.g !== 'string') throw 0; if (d.gift && (!Array.isArray(d.gift.prizes) || d.gift.id !== d.g)) throw 0; return d; },
  pick() { const i = document.createElement('input'); i.type = 'file'; i.style.display = 'none'; document.body.append(i); i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; try { if (f.size > 5e6) throw 0; await this.offer(await this.parse(await f.text())); } catch { UI.toast('Это не похоже на файл полянки'); } }; i.click(); },
  line: s => `${CHARS[s.char]?.n || 'Друг'} ${s.name ? `«${esc(s.name)}»` : ''}, побед: ${+s.total || 0}, вещей на острове: ${s.placed.length}, ${new Date(+s.t || 0).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`,
  async offer(d) {
    const own = G?.id || 'solo'; let alien = 0;
    // Файл всегда ложится в остров текущего аккаунта. Купоны из файла приходят, только если они свои или у аккаунта ещё нет подарка
    if (d.g !== own && !(d.gift && !G && Acc.may(d.g))) { alien = d.gift && !trial() ? 1 : 0; const s = { ...d.s }; for (const k of ['got', 'used', 'since', 'big', 'last']) s[k] = S[k]; d = { g: own, s, gift: G }; }
    if (S.char) { const s = d.s = { ...d.s }; for (const k of ['pair', 'kept', 'gc', 'adm', 'gp']) if (S[k] !== undefined) s[k] = S[k]; else if (Acc.me) delete s[k]; } // пара и подарки от хозяина игры живут в аккаунте, а не в файле
    const k = this.keyOf(d.g), now = S.char ? S : await this.read(k);
    if (!now?.char) return this.apply(d, k, null);
    const was = UI.open && !S.char, b = UI.sheet('Вернуть этот остров?', `<p><b>В файле:</b> ${this.line(d.s)}</p><p class="mt"><b>Сейчас:</b> ${this.line(now)}</p><p class="mt soft">${alien ? 'В файле купоны другого подарка, они останутся у хозяина, а твои не изменятся. ' : ''}Остров из файла заменит нынешний. Нынешний останется в запасе, его можно будет вернуть в настройках.</p><div class="row mt" style="justify-content:center"><button class="btn y">Вернуть из файла</button><button class="btn g n">Оставить как есть</button></div>`, { size: 'm', lock: 1 });
    $('.y', b).onclick = () => this.apply(d, k, now); $('.n', b).onclick = () => { UI.close(); if (was) UI.welcome(); };
  },
  async apply(d, k, now) {
    this.off = true; clearTimeout(this._w); if (now) store.set(this.preKey(d.g), now); if (!Acc.tag()) Acc.owner(d.g, null);
    const s = { ...fresh(), ...d.s }; if (!store.set(k, s)) { this.off = false; return UI.toast('Браузер не даёт записать остров'); } await this.put(k, s);
    if (d.g !== (G?.id || 'solo')) await this.gift(d.gift); // свой подарок в ссылке может быть новее, чем в файле
    location.reload();
  },
  // Какой подарок открыт: ссылка в адресе больше не нужна, иначе она откроет прежний
  async gift(g) { const k = this.giftKey(); if (g) { store.set(k, g); await this.put(k, g); } else await this.del(k); history.replaceState(null, '', location.pathname + location.search); },
  before() { return store.get(this.preKey(G?.id || 'solo')); },
  // ---------- Напоминание: редкое и не закрывает игру ----------
  due() { const b = S.bk || {}, day = 864e5; return S.char && !trial() && !(Acc.me && Acc.state !== 'lost') && S.total - (b.n || 0) >= 3 && Date.now() - (b.t || 0) > 4 * day && Date.now() - (b.l || 0) > 2 * day; },
  remind() {
    if ($('#keep') || this.off || UI.open || Games.active || World.edit || window.Trips?.cur || window.Party?.cam || document.body.classList.contains('photo') || $('#nav').hidden || $('#guide:not([hidden])') || !this.due()) return;
    const ac = Acc.can, e = el(ac ? '<div id="keep"><b>Завести аккаунт?</b><p>Остров и купоны будут сохраняться сами и не пропадут, даже если браузер всё забудет.</p><div class="row"><button class="btn y">Завести</button><button class="btn g n">Потом</button></div></div>' : '<div id="keep"><b>Сохранить остров в файл?</b><p>Тогда он не пропадёт, даже если браузер всё забудет.</p><div class="row"><button class="btn y">Сохранить</button><button class="btn g n">Потом</button></div></div>'); document.body.append(e);
    $('.y', e).onclick = () => { if (!ac) return this.file(); e.remove(); Acc.open(); }; $('.n', e).onclick = () => { S.bk = { ...S.bk, l: Date.now() }; save(); e.remove(); };
  }
};
