// Защита прогресса: вторая копия в браузере, восстановление и защита от двух вкладок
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
    if (!ok && !this.warned) { this.warned = true; setTimeout(() => UI.toast('Браузер не даёт запоминать игру, остров сохраняется только в аккаунте'), 600); }
    clearTimeout(this._w); this._w = setTimeout(() => this.copy(), 1500); Acc.touch();
  },
  copy() { if (this.off || !S?.char) return; this.put(this.key(), S); if (G && !trial()) this.put(this.giftKey(), G); },
  init() {
    addEventListener('keydown', e => { if (e.code === 'KeyS' && (e.metaKey || e.ctrlKey) && !e.altKey && Acc.me && S?.char) { e.preventDefault(); if (!e.repeat) Acc.now(); } });
    try { navigator.storage?.persist?.().catch(() => {}); } catch {}
    const last = () => { if (S?.char && !this.off) { save(); this.copy(); } };
    addEventListener('pagehide', last); document.addEventListener('visibilitychange', () => { if (document.hidden) last(); });
    // Вторая вкладка со старым островом не должна затереть новый
    addEventListener('storage', e => { if (e.key === Acc.K && !this.off && !trial() && (store.get(Acc.K)?.u || '') !== Acc.u) { this.off = true; return location.reload(); } if (e.key !== this.key() || !e.newValue || this.off || !S?.char) return; this.off = true; const b = UI.sheet('Игра открыта в другой вкладке', '<p>Чтобы ничего не потерялось, остров сохраняется только там. Закрой эту вкладку или продолжи здесь.</p><div class="center mt"><button class="btn">Играть здесь</button></div>', { size: 's', lock: 1 }); $('.btn', b).onclick = () => location.reload(); });
    if (this.saved) setTimeout(() => UI.toast('Остров восстановлен из запасной копии'), 2500);
  },
  // ---------- Запасной остров ----------
  line: s => `${CHARS[s.char]?.n || 'Друг'} ${s.name ? `«${esc(s.name)}»` : ''}, побед: ${+s.total || 0}, вещей на острове: ${s.placed.length}, ${new Date(+s.t || 0).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`,
  // Вернуть остров из запаса. Пара и подарки от хозяина игры живут в аккаунте, их не трогаем
  offer(d) {
    const s = d.s = { ...d.s }; for (const k of ['pair', 'kept', 'gc', 'adm', 'gp']) if (S[k] !== undefined) s[k] = S[k]; else if (Acc.me) delete s[k];
    const b = UI.sheet('Вернуть этот остров?', `<p><b>В запасе:</b> ${this.line(s)}</p><p class="mt"><b>Сейчас:</b> ${this.line(S)}</p><p class="mt soft">Нынешний остров останется в запасе, его можно будет вернуть в настройках.</p><div class="row mt" style="justify-content:center"><button class="btn y">Вернуть</button><button class="btn g n">Оставить как есть</button></div>`, { size: 'm', lock: 1 });
    $('.y', b).onclick = () => this.apply(d, this.keyOf(d.g), S); $('.n', b).onclick = () => UI.close();
  },
  async apply(d, k, now) {
    this.off = true; clearTimeout(this._w); if (now) store.set(this.preKey(d.g), now); if (!Acc.tag()) Acc.owner(d.g, null);
    const s = { ...fresh(), ...d.s }; if (!store.set(k, s)) { this.off = false; return UI.toast('Браузер не даёт записать остров'); } await this.put(k, s);
    if (d.g !== (G?.id || 'solo')) await this.gift(d.gift); // свой подарок в ссылке может быть новее
    location.reload();
  },
  // Какой подарок открыт: ссылка в адресе больше не нужна, иначе она откроет прежний
  async gift(g) { const k = this.giftKey(); if (g) { store.set(k, g); await this.put(k, g); } else await this.del(k); history.replaceState(null, '', location.pathname + location.search); },
  before() { return store.get(this.preKey(G?.id || 'solo')); },
};
