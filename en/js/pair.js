const CHANCE = { 3: ['Often', 6, .22, 5], 2: ['Sometimes', 3, .14, 8], 1: ['Rarely', 1, .05, 20] }; 
const allPrizes = () => [...(G?.prizes || []), ...(S.kept || []), ...(S.pair?.list || [])];
const Pair = {
  AB: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', get on() { return Acc.can && !trial() && !!Acc.me; },
  norm: c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''), show: c => c.match(/.{1,4}/g).join('-'),
  async keys(c) { const h = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', Acc.raw(t + c))); return { id: Acc.hex(await h('pair-id/')), k: await h('pair-key/') }; },
  say: e => ({ 0: 'No connection. Try again a little later', 401: 'Invitations will work soon, the database isn\'t ready yet', none: 'There is no such invitation. Check the code', busy: 'This invitation has already been used', self: 'This is your own invitation' }[e] || 'Something went wrong. Please try again'),
  coupon: p => p && /^q\w{6,12}$/.test(p.id) && typeof p.t === 'string' && p.t.trim() ? { id: p.id, t: p.t.slice(0, 50), d: String(p.d || '').slice(0, 120), a: Object.hasOwn(MOTIFS, p.a) ? p.a : 'gift', n: clamp(Math.floor(+p.n) || 0, 0, 99), w: CHANCE[p.w] ? +p.w : 2, g: 'pool', e: +p.e || 0, ...(p.off ? { off: 1 } : {}) } : null,
  slot(o) { const n = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k]) => /^\w{1,20}$/.test(k)).slice(0, 400).map(([k, x]) => [k, Math.max(0, Math.floor(+x) || 0)])); return { n: String(o?.n || '').slice(0, 20), tg: o?.tg, pid: /^[0-9a-f]{32}$/.test(o?.pid) ? o.pid : '', g: (Array.isArray(o?.g) ? o.g : []).slice(0, 60).map(this.coupon).filter(Boolean), d: n(o?.d), got: n(o?.got), used: (Array.isArray(o?.used) ? o.used : []).slice(-200).filter(u => Array.isArray(u) && /^q\w{6,12}$/.test(u[0]) && +u[1] > 0).map(u => [u[0], +u[1]]) }; },
  async open1(k, x, tag) { try { return this.slot(JSON.parse(new TextDecoder().decode(await Acc.unlock(k, x.d, tag)))); } catch { return null; } },
  mine() { const p = S.pair, has = new Set(p.list.map(c => c.id)); return { n: p.my, ...(S.tg?.d ? { tg: [S.tg.d, S.tg.e] } : {}), ...(p.my_pid ? { pid: p.my_pid } : {}), g: p.g, d: p.d, got: Object.fromEntries(Object.entries(S.got).filter(([i]) => has.has(i))), used: S.used.filter(u => has.has(u.id)).slice(-200).map(u => [u.id, u.at]) }; },
  merge(o) { const p = S.pair, m = new Map(p.g.map(c => [c.id, c])); for (const c of o.g) if (!m.has(c.id) || m.get(c.id).e < c.e) m.set(c.id, c); p.g = [...m.values()]; p.d = { ...o.d, ...p.d }; },
  async sync() {
    const p = S?.pair; if (!this.on || !p || p.gone || Keep.off || !S.char) return ''; if (this.busy) { this.more = 1; return ''; } this.busy = 1; let e = '';
    try {
      const { id, k } = await this.keys(p.c), you = p.me === 'a' ? 'b' : 'a', r = await Acc.call('GET', '/p/' + id); if (S.pair !== p) return '';
      if (r.st !== 200) e = r.st; else if (!r.o?.w) { p.gone = 1; save(); UI.toast(`${p.n || 'The other player'} is no longer paired with you. You keep the coupons you received`); }
      else {
        const was = JSON.stringify([p.n, p.list, p.st, p.yd, p.g, p.d]), y = r.o[you] && await this.open1(k, r.o[you], id + you);
        if (y) {
          const fresh1 = y.g.filter(c => !c.off && !p.list.some(o => o.id === c.id)).length, old = new Set((p.st?.used || []).map(u => u[1])), nu = p.st ? y.used.filter(u => !old.has(u[1])) : [];
          const keep = p.list.filter(c => S.got[c.id] && !y.g.some(q => q.id === c.id)).map(c => ({ ...c, off: 1 })); if (!p.n) UI.toast(`You are now together: ${y.n}`); else if (nu.length) UI.toast(`${y.n} is using the coupon “${p.g.find(c => c.id === nu.at(-1)[0])?.t || ''}”`); else if (fresh1) UI.toast(`New coupons from ${y.n} are hidden in the mini-games`);
          p.n = y.n; Days.take(y.tg); if (y.pid) p.pid = y.pid; p.list = [...y.g, ...keep]; p.st = { got: y.got, used: y.used }; p.yd = y.d;
        }
        const s = r.o[p.me]; if (s && s.v !== p.v) { const o = await this.open1(k, s, id + p.me); if (o) this.merge(o); p.v = s.v; }
        const m = JSON.stringify(this.mine()); if (!s || m !== p.sent) { const w = await Acc.call('PUT', `/p/${id}/${p.me}`, { v: (s?.v || 0) + 1, t: { '.sv': 'timestamp' }, d: await Acc.lock(k, Acc.raw(m), id + p.me) }); if (w.st === 200) { p.v = w.o.v; p.sent = m; } else { e = w.st; this.more = this.more || (w.st ? 2 : 0); } }
        if (was !== JSON.stringify([p.n, p.list, p.st, p.yd, p.g, p.d]) || !s) { save(); UI.nav(); } if (this.view?.isConnected) this.draw();
      }
    } catch { e = 'oops'; } finally { this.busy = 0; if (this.more) { const t = this.more; this.more = 0; this.touch(t > 1 ? 15000 : 500); } }
    return e;
  },
  touch(ms = 1500) { if (!S?.pair) return; clearTimeout(this._t); this._t = setTimeout(() => this.sync(), ms); },
  start() {
    if (!this.on || !S.char) return; this.touch(4000); setInterval(() => { if (!document.hidden && !Games.active) this.sync(); }, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.touch(800); });
    const go = () => { const c = sessionStorage.getItem('polyanka-pair'); if (!c || !S.char || UI.open || Games.active || $('#nav').hidden) return; sessionStorage.removeItem('polyanka-pair'); this.open(c); }; setInterval(go, 1500);
  },
  link() { const m = location.hash.match(/^#p=([\w-]+)/); if (!m) return; sessionStorage.setItem('polyanka-pair', this.norm(m[1])); history.replaceState(null, '', location.pathname + location.search); },
  fresh: (c, me, my) => ({ c, me, my, n: '', list: [], g: [], d: {}, yd: {}, v: 0 }),
  async invite(my) { const u = crypto.getRandomValues(new Uint32Array(16)), c = [...u].map(x => this.AB[x % this.AB.length]).join(''), { id } = await this.keys(c), r = await Acc.call('PUT', `/p/${id}/w`, 1); if (r.st !== 200) return r.st === 403 ? 401 : r.st; S.pair = this.fresh(c, 'a', my); save(); return this.sync(); },
  async join(code, my) { const c = this.norm(code); if (c === S.pair?.c) return 'self'; if (c.length !== 16) return 'none'; const { id } = await this.keys(c), r = await Acc.call('GET', '/p/' + id); if (r.st !== 200) return r.st === 403 ? 401 : r.st; if (!r.o?.w) return 'none'; if (r.o.j) return 'busy'; const q = await Acc.call('PUT', `/p/${id}/j`, 1); if (q.st !== 200) return q.st ? 'busy' : 0; S.pair = this.fresh(c, 'b', my); save(); return this.sync(); },
  async leave() { const p = S.pair; if (!p.gone) { const { id } = await this.keys(p.c), r = await Acc.call('DELETE', '/p/' + id); if (r.st !== 200) return r.st; } const kept = p.list.filter(c => S.got[c.id]).map(c => ({ ...c, off: 1, from: p.n })); if (kept.length) S.kept = [...(S.kept || []), ...kept]; delete S.pair; save(); UI.nav(); return ''; },
  open(code = '') { this.view = UI.sheet('Together', '<div></div>', { size: 'm' }); this.code = code; this.draw(); if (S.pair) this.touch(0); },
  draw() {
    const p = S.pair, b = this.view, er = t => { const e = $('.er', b); if (e) e.textContent = t; }, busy = async (e, f) => { e.disabled = true; er('One second…'); const r = await f(); if (!b.isConnected) return; if (r === '') return this.draw(); e.disabled = false; er(this.say(r)); };
    if (b.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName) && this.last === !!p) return; this.last = !!p;
    if (!p) {
      b.innerHTML = `<p>Link two accounts, and each of you can hide coupons in the other's games. You each keep your own island.</p><label class="mt">How to sign your name<input class="field nm" maxlength="20" value="${esc(S.name)}"></label>${this.code ? '' : '<div class="row mt"><button class="btn iv">Invite</button></div>'}<label class="mt">Invitation code<input class="field cd" maxlength="24" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" value="${this.code ? esc(this.show(this.code)) : ''}"></label><div class="row mt"><button class="btn${this.code ? '' : ' g'} jn">Accept invitation</button></div><p class="er" role="alert"></p>`;
      const nm = () => $('.nm', b).value.trim().slice(0, 20) || S.name; if ($('.iv', b)) $('.iv', b).onclick = e => busy(e.target, () => this.invite(nm())); $('.jn', b).onclick = e => busy(e.target, async () => { const r = await this.join($('.cd', b).value, nm()); if (r === '') this.code = ''; return r; }); return;
    }
    if (!p.n && !p.gone) {
      const url = new URL('./', location.href).href.split('#')[0] + '#p=' + p.c; b.innerHTML = `<p>${p.me === 'a' ? 'Send this link or code. As soon as it is accepted, you will be together.' : 'Invitation accepted, waiting for a reply.'}</p>${p.me === 'a' ? `<p class="pcode">${this.show(p.c)}</p><div class="row mt" style="justify-content:center"><button class="btn cl">Copy link</button><button class="btn g cc">Copy code</button></div>` : ''}<p class="mt soft">The code works once. Don't show it to strangers.</p><button class="lnk mt lv">Cancel</button><p class="er" role="alert"></p>`;
      if ($('.cl', b)) { $('.cl', b).onclick = () => UI.copy(url, 'Link copied'); $('.cc', b).onclick = () => UI.copy(this.show(p.c), 'Code copied'); } $('.lv', b).onclick = e => busy(e.target, () => this.leave()); return;
    }
    const st = p.st || { got: {}, used: [] }, when = t => new Date(t).toLocaleString('en', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), g = p.g.filter(c => !c.off || st.got[c.id]);
    b.innerHTML = `<p>${p.gone ? 'No longer paired with' : 'You are paired with'} <b>${esc(p.n)}</b>. ${p.gone ? 'You keep the coupons you received.' : 'Your coupons drop in the mini-games on the other island.'}</p>${p.gone ? '' : Days.row()}${p.gone ? '' : '<div class="row mt"><button class="btn ad">Add a coupon</button><button class="btn g my">My coupons</button></div>'}<div class="coupons mt">${g.map(c => { const got = st.got[c.id] || 0, us = st.used.filter(u => u[0] === c.id); return `<div class="cw">${couponHTML(c, { from: p.my, badge: c.n ? '×' + c.n : '∞', cls: c.off ? 'off' : '' })}<p class="soft">${CHANCE[c.w][0]}. Received: ${got}, used: ${us.length}${c.off ? '. No longer drops' : ''}</p>${us.slice(-6).map(u => `<p class="us">${when(u[1])} ${p.d[u[1]] ? '<b class="dn">Done</b>' : `<button class="lnk" data-d="${u[1]}">Mark as “done”</button>`}</p>`).join('')}${c.off || p.gone ? '' : `<div class="row"><button class="lnk" data-e="${c.id}">Edit</button><button class="lnk" data-x="${c.id}">Remove</button></div>`}</div>`; }).join('') || '<div class="lock"><span>No coupons yet. Add the first one</span></div>'}</div><button class="lnk mt lv">${p.gone ? 'Close the pair' : 'End the pair'}</button><p class="er" role="alert"></p>`;
    const ch = () => { save(); this.touch(300); this.draw(); }; Days.bind(b, () => this.open());
    $('.ad', b)?.addEventListener('click', () => this.edit()); $('.my', b)?.addEventListener('click', () => UI.prizes()); $$('[data-d]', b).forEach(e => e.onclick = () => { p.d[e.dataset.d] = 1; Sound.play('good'); ch(); }); $$('[data-e]', b).forEach(e => e.onclick = () => this.edit(p.g.find(c => c.id === e.dataset.e))); $$('[data-x]', b).forEach(e => e.onclick = () => { const c = p.g.find(c => c.id === e.dataset.x); c.off = 1; c.e = Date.now(); ch(); });
    $('.lv', b).onclick = e => { if (p.gone || confirm('End the pair? New coupons will stop dropping for both of you, but the ones already received will stay.')) busy(e.target, () => this.leave()); };
  },
  edit(c) {
    const o = c ? { ...c } : { id: 'q' + Acc.hex(crypto.getRandomValues(new Uint8Array(5))), t: '', d: '', a: 'heart', n: 1, w: 2, g: 'pool' }, op = (l, v) => l.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
    const b = UI.sheet(c ? 'Edit coupon' : 'New coupon', `<div class="pv"></div><form class="acc mt"><label>What I'm giving<input class="field" name="t" maxlength="50" value="${esc(o.t)}" placeholder="Coupon name" required></label><label>Caption<input class="field" name="d" maxlength="120" value="${esc(o.d)}" placeholder="A few sweet words"></label><label>Picture<select class="field" name="a">${op(Object.entries(MOTIFS).map(([k, m]) => [k, m[0]]), o.a)}</select></label><label>How many<select class="field" name="n">${op([[0, 'Unlimited'], ...Array.from({ length: 10 }, (_, i) => [i + 1, i + 1])], o.n)}</select></label><label>How often it drops<select class="field" name="w">${op([3, 2, 1].map(k => [k, CHANCE[k][0]]), o.w)}</select></label><div class="row"><button class="btn">Save</button><button type="button" class="btn g no">Cancel</button></div></form>`, { size: 'm' }), f = $('form', b);
    const pv = () => { for (const k of ['t', 'd', 'a']) o[k] = f[k].value; o.n = +f.n.value; o.w = +f.w.value; $('.pv', b).innerHTML = couponHTML(o, { from: S.pair.my, badge: o.n ? '×' + o.n : '∞' }); }; pv(); f.oninput = pv; $('.no', f).onclick = () => this.open(); f.t.focus();
    f.onsubmit = e => { e.preventDefault(); pv(); o.t = o.t.trim(); if (!o.t) return; o.e = Date.now(); const p = S.pair, i = p.g.findIndex(x => x.id === o.id); i < 0 ? p.g.push(o) : p.g[i] = o; save(); this.open(); this.touch(200); };
  }
};
