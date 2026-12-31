// Живая связь: кто сейчас в одной комнате. Одно подключение на комнату (EventSource), свои изменения уходят обычными запросами.
// Комната: /live/<комната>/<гость> = { t, i: кто это, p: где он сейчас }. Её же используют парные игры
const Live = {
  url: p => { const [b, q = ''] = Acc.db.split('?'); return `${b}/${p}.json?${q}`; },
  room: null,
  join(room, o) {
    const sid = Acc.hex(crypto.getRandomValues(new Uint8Array(8))), R = { room, sid, all: {}, last: '', at: 0, dead: 0, off: 0 }, path = `/live/${room}`;
    const drop = k => { if (R.all[k]) { delete R.all[k]; o.leave?.(k); } };
    const put = (k, v) => { if (k === sid || !/^[0-9a-f]{16}$/.test(k)) return; if (!v || typeof v !== 'object') return drop(k); const was = R.all[k], q = R.all[k] = { ...was, ...v, seen: Date.now() }; if (typeof q.i !== 'string') return; let i = null, p = null; try { if (!was || v.i && v.i !== was.i) i = JSON.parse(q.i); if (v.p) p = JSON.parse(v.p); } catch { return drop(k); } o.see?.(k, i, p); };
    const got = (e, patch) => { let d; try { d = JSON.parse(e.data); } catch { return; } const s = String(d.path || '/').split('/').filter(Boolean), v = d.data; if (!s.length) { const now = Date.now() + R.off; if (!patch) for (const k of Object.keys(R.all)) if (!v?.[k]) drop(k); for (const [k, x] of Object.entries(v || {})) if (!x || now - x.t < 25000) put(k, x); else if (now - x.t > 90000) Acc.call('DELETE', `${path}/${k}`); } else if (s.length === 1) put(s[0], v); else if (v !== null) put(s[0], { [s[1]]: v }); };
    R.send = async (force) => { if (R.dead) return; const p = JSON.stringify(o.me()), n = Date.now(); if (!force && (p === R.last ? n - R.at < 8000 : R.busy || n - R.at < (o.gap || 300))) return; R.busy = 1; R.at = n; R.last = p; const r = await Acc.call('PATCH', `${path}/${sid}`, { t: { '.sv': 'timestamp' }, i: o.info, p }); R.busy = 0; if (r.st === 200) { if (r.o?.t) R.off = r.o.t - Date.now(); R.ok = 1; } else if (r.st) R.no = r.st; };
    R.info = i => { o.info = JSON.stringify(i); R.send(1); }; o.info = JSON.stringify(o.info || {});
    R.send(1).then(() => { if (R.dead || R.no && !R.ok) return; const es = R.es = new EventSource(this.url(path.slice(1))); es.addEventListener('put', e => got(e, 0)); es.addEventListener('patch', e => got(e, 1)); });
    R.iv = setInterval(() => { R.send(); for (const k in R.all) if (Date.now() - R.all[k].seen > 25000) drop(k); }, 100);
    R.leave = () => { if (R.dead) return; R.dead = 1; clearInterval(R.iv); R.es?.close(); for (const k in R.all) drop(k); Acc.call('DELETE', `${path}/${sid}`); removeEventListener('pagehide', R.leave); }; addEventListener('pagehide', R.leave);
    return R;
  },
  async count(room) { const r = await Acc.call('GET', `/live/${room}`); if (r.st !== 200) return -1; const now = Date.now(); return Object.values(r.o || {}).filter(x => x && Math.abs(now - x.t) < 40000).length; }
};
