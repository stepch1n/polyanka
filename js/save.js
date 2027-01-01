// Сохранение: один ключ в браузере и вторая копия в IndexedDB на случай, если основное повредится
let S = null;
const SKEY = 'twisle-hollow', fresh = () => ({ v: 2, cls: '', name: '', coins: 0, inv: { chair: 2, table: 1, t_rug: 1 }, isl: {}, runs: 0, brew: {}, vs: 100, vm: 70, t: 0 });
const isl = k => (S.isl ||= {})[k] ||= {};
const Keep = {
  db() { return this._db ||= new Promise(ok => { try { const q = indexedDB.open('twisle-px', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 1500); }); },
  async get(k) { const d = await this.db(); if (!d) return null; return new Promise(ok => { try { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result ?? null); q.onerror = () => ok(null); } catch { ok(null); } setTimeout(() => ok(null), 1500); }); },
  async put(k, v) { const d = await this.db(); if (!d) return; try { d.transaction('kv', 'readwrite').objectStore('kv').put(JSON.parse(JSON.stringify(v)), k); } catch { } },
  good: s => !!s && typeof s === 'object' && s.v === 2 && !!s.inv && typeof s.coins === 'number',
  async load() { const a = store.get(SKEY), b = await this.get(SKEY), L = [a, b].filter(this.good).sort((x, y) => (y.t || 0) - (x.t || 0)); S = { ...fresh(), ...L[0] }; S.brew ||= {}; },
  wipe() { this.off = 1; localStorage.removeItem(SKEY); return this.put(SKEY, null); }
};
const save = () => { if (!S || Keep.off) return; S.t = Date.now(); store.set(SKEY, S); clearTimeout(Keep.tm); Keep.tm = setTimeout(() => Keep.off || Keep.put(SKEY, S), 800); };
// ---------- Вещи ----------
const freeCount = id => S.inv[id] || 0, gain = id => { S.inv[id] = freeCount(id) + 1; }, ownsAny = id => freeCount(id) + Home.count(id) > 0;
