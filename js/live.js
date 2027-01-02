// Живая связь: кто сейчас в одной комнате. Одно подключение на комнату (EventSource), свои изменения уходят обычными запросами.
// Комната: /live/<комната>/<гость> = { t, i: кто это, p: где он сейчас }. Её же используют парные игры
const Live = {
  url: p => { const [b, q = ''] = Acc.db.split('?'); return `${b}/${p}.json?${q}`; },
  room: null,
  join(room, o) {
    const sid = Acc.hex(crypto.getRandomValues(new Uint8Array(8))), R = { room, sid, all: {}, last: '', at: 0, dead: 0, off: 0 }, path = `/live/${room}`;
    const drop = k => { if (R.all[k]) { delete R.all[k]; o.leave?.(k); } };
    const put = (k, v) => { if (R.dead || k === sid || !/^[0-9a-f]{16}$/.test(k)) return; if (!v || typeof v !== 'object') return drop(k); const was = R.all[k], q = R.all[k] = { ...was, ...v, seen: Date.now() }; if (typeof q.i !== 'string') return; let i = null, p = null; try { if (!was || v.i && v.i !== was.i) i = JSON.parse(q.i); if (v.p) p = JSON.parse(v.p); } catch { return drop(k); } o.see?.(k, i, p); };
    // Пришло изменение: path относительно комнаты
    const take = (rel, v, patch) => { const s = String(rel || '').split('/').filter(Boolean); if (!s.length) { const now = Date.now() + R.off; if (!patch) for (const k of Object.keys(R.all)) if (!v?.[k]) drop(k); for (const [k, x] of Object.entries(v || {})) { if (k.includes('/')) { take(k, x, 0); continue; } if (!x || now - x.t < 25000) { if (k === sid && !x) R.bare = 1; put(k, x); } else if (now - x.t > 90000) Acc.call('DELETE', `${path}/${k}`); } } else if (s[0] === sid) { if (s.length === 1 && v === null) R.bare = 1; } else if (s.length === 1) put(s[0], v); else if (v !== null) put(s[0], { [s[1]]: v }); };
    const got = (e, patch) => { let d; try { d = JSON.parse(e.data); } catch { return; } take(d.path, d.data, patch); };
    const fast = () => R.ws?.ok, gap = () => fast() ? o.fast || o.gap || 200 : o.gap || 300;
    R.send = async force => {
      if (R.dead) return; const n = Date.now(); if (!force && (fast() ? R.wait > 6 || R.ws.w.bufferedAmount > 2e4 : R.busy)) return; if (!force && n - R.at < gap()) return; const p = JSON.stringify(o.me()); if (!force && !R.bare && p === R.last && n - R.at < 8000) return; R.at = n; R.last = p; const t = { '.sv': 'timestamp' };
      // По постоянному соединению ответа не ждём: порядок и так сохраняется, а имя и наряд шлём только когда они поменялись
      if (fast()) { const full = R.bare || o.info !== R.li; R.bare = 0; R.li = o.info; R.wait++; R.ws.ask('m', { p: path + '/' + sid, d: full ? { t, i: o.info, p } : { t, p } }, b => { R.wait = Math.max(0, R.wait - 1); R.ms = Date.now() - n; if (b.s === 'ok') R.ok = 1; else if (!R.bare) { R.bare = 1; if (full) R.no = 403; } }); return; }
      R.busy = 1; const r = await Acc.call('PATCH', `${path}/${sid}`, { t, i: o.info, p }); R.busy = 0; if (r.st === 200) { if (r.o?.t) R.off = r.o.t - Date.now(); R.ok = 1; } else if (r.st) R.no = r.st;
    };
    R.info = i => { o.info = JSON.stringify(i); R.send(1); }; o.info = JSON.stringify(o.info || {}); R.wait = 0; R.bare = 1;
    const listen = () => { if (R.dead || R.es || fast()) return; const es = R.es = new EventSource(this.url(path.slice(1))); es.addEventListener('put', e => got(e, 0)); es.addEventListener('patch', e => got(e, 1)); };
    // Сначала постоянное соединение. Не открылось или оборвалось: идём обычными запросами и пробуем снова
    const wire = () => { if (R.dead || R.ws) return; const s = R.ws = Live.sock(off => { s.ok = 1; R.off = off; R.wait = 0; R.bare = 1; R.es?.close(); R.es = null; s.ask('o', { p: path + '/' + sid, d: null }); R.send(1); s.ask('q', { p: path, h: '' }); }, (p, d, patch) => { const a = p.replace(/^\//, ''), b = path.slice(1); if (a === b || a.startsWith(b + '/')) take(a.slice(b.length), d, patch); }, () => { R.ws = null; R.li = ''; R.bare = 1; if (R.dead) return; R.send(1).then(listen); setTimeout(wire, R.tr = Math.min(60000, (R.tr || 2000) * 2)); }); };
    wire();
    R.iv = setInterval(() => { R.send(); const n = Date.now(); for (const k in R.all) if (n - R.all[k].seen > 25000) drop(k); }, 30);
    R.leave = () => { if (R.dead) return; R.dead = 1; clearInterval(R.iv); R.es?.close(); for (const k in R.all) drop(k); if (fast()) { const s = R.ws; s.ask('p', { p: path + '/' + sid, d: null }); setTimeout(() => s.stop(), 1500); } else { R.ws?.stop(); Acc.call('DELETE', `${path}/${sid}`); } removeEventListener('pagehide', R.leave); }; addEventListener('pagehide', R.leave);
    return R;
  },
  // Одно постоянное соединение с базой. on(сдвиг часов), ev(путь, данные, частично ли), end()
  sock(on, ev, end) {
    const u = new URL(Acc.db), q = { n: 0, cb: {}, ok: 0 }; let need = 0, buf = '', done = 0, w; const stop = () => { if (done) return; done = 1; clearTimeout(tm); try { w?.close(); } catch { } end(); }, tm = setTimeout(() => q.ok || stop(), 4000); q.stop = stop; q.ask = (a, b, f) => { if (done || w.readyState !== 1) return; const r = ++q.n; if (f) q.cb[r] = f; w.send(JSON.stringify({ t: 'd', d: { r, a, b } })); };
    try { w = q.w = new WebSocket(`${u.protocol === 'http:' ? 'ws' : 'wss'}://${u.host}/.ws?v=5&ns=${u.searchParams.get('ns') || u.host.split('.')[0]}`); } catch { setTimeout(stop); return q; }
    w.onmessage = e => { if (done) return; let s = e.data; if (need) { buf += s; if (--need) return; s = buf; buf = ''; } else if (/^\d{1,5}$/.test(s)) { need = +s; return; } let m; try { m = JSON.parse(s); } catch { return; } const d = m.d; if (!d) return; if (m.t === 'c') { if (d.t === 'h') { clearTimeout(tm); on((d.d?.ts || Date.now()) - Date.now()); } else if (d.t === 's' || d.t === 'r') stop(); return; } if (d.r) { const f = q.cb[d.r]; delete q.cb[d.r]; f?.(d.b || {}); } else if (d.a === 'd' || d.a === 'm') ev(String(d.b?.p || ''), d.b?.d ?? null, d.a === 'm'); };
    w.onclose = w.onerror = stop; return q;
  },
  // Чужой герой между двумя сообщениями: чуть вперёд по его же скорости, чтобы шёл ровно и без отставания
  glide(f, x, z, dt, max = 12) {
    const n = performance.now(); if (x !== f.gx || z !== f.gz) { const d = (n - (f.gt || 0)) / 1000, k = f.gt && d < .5 ? 1 / Math.max(.05, d) : 0; let a = (x - (f.gx ?? x)) * k, b = (z - (f.gz ?? z)) * k; const l = Math.hypot(a, b); if (l > max * 2.5) a = b = 0; else if (l > max) { a *= max / l; b *= max / l; } f.gvx = ((f.gvx || 0) + a) / 2; f.gvz = ((f.gvz || 0) + b) / 2; if (!k) f.gvx = f.gvz = 0; f.gx = x; f.gz = z; f.gt = n; }
    const g = (n - f.gt) / 1000, e = Math.min(g, .12) * Math.max(0, Math.min(1, 1 - (g - .16) / .14)), k = 1 - Math.exp(-dt * 13), X = x + f.gvx * e, Z = z + f.gvz * e, dx = X - f.x, dz = Z - f.z; f.x += dx * k; f.z += dz * k; return Math.hypot(dx, dz);
  },
  async count(room) { const r = await Acc.call('GET', `/live/${room}`); if (r.st !== 200) return -1; const now = Date.now(); return Object.values(r.o || {}).filter(x => x && Math.abs(now - x.t) < 40000).length; }
};
window.Live = Live;
