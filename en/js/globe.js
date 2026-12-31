const Days = {
  get d() { return S.tg?.d; }, day: s => { const [y, m, d] = s.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); },
  today() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, get n() { return this.d ? this.today() - this.day(this.d) : 0; },
  ok(s) { return typeof s === 'string' && /^(19|20)\d\d-\d\d-\d\d$/.test(s) && Number.isFinite(this.day(s)) && this.day(s) <= this.today(); },
  txt(n = this.n) { return new Intl.NumberFormat(LANG.id, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n); },
  set(d) { if (!this.ok(d)) return 0; S.tg = { ...S.tg, d, e: Date.now() }; save(); Pair.touch(300); return 1; },
  take(t) { if (Array.isArray(t) && this.ok(t[0]) && +t[1] > (S.tg?.e || 0) && +t[1] < Date.now() + 864e5) { S.tg = { ...S.tg, d: t[0], e: +t[1] }; return 1; } },
  feast() { const n = this.n, t = new Date(); if (!this.d || n < 1) return ''; const [y, m, d] = this.d.split('-').map(Number); if (t.getMonth() + 1 === m && t.getDate() === d && t.getFullYear() > y) return 'y' + (t.getFullYear() - y); return n % 100 ? '' : 'd' + n; },
  check() { if (!S?.char || Keep.off || UI.open || Games.active || World.edit || !World.act3 || window.Trips?.cur || $('#nav').hidden) return; const f = this.feast(); if (!f || S.tg.m === f) return; S.tg.m = f; S.coins += 50; save(); UI.hud(); const p = World.pos(); World.isle.fire(p.x, p.y + 9, p.z - 5, 8); World.fx.hearts(p.x, p.y + 2.6, p.z, 16); World.cheer(); Sound.play('win'); UI.banner(f[0] === 'y' ? 'Anniversary!' : 'You are together', this.txt(), 'And 50 coins to celebrate'); },
  row() { return `<div class="days"><i>♥</i>${this.d ? `<b>${this.txt()}</b><span>together</span><button class="lnk" data-days>Change date</button>` : '<button class="btn g" data-days>Count days together</button>'}</div>`; },
  bind(b, back) { $('[data-days]', b)?.addEventListener('click', () => this.ask(back)); },
  ask(back) { const t = new Date(), mx = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, b = UI.sheet('Days together', `<label>Count from which day<input class="field" type="date" min="1950-01-01" max="${mx}" value="${this.d || ''}"></label><div class="row mt"><button class="btn">Save</button><button class="btn g no">Cancel</button></div>`, { size: 's' }); $('.btn', b).onclick = () => { if (!this.set($('input', b).value)) return UI.toast('Pick a day that has already happened'); Sound.play('heart'); back(); }; $('.no', b).onclick = back; }
};
setInterval(() => Days.check(), 6000);
const PLUS = {
  sub: { n: 'Twisle+ subscription', d: 'Everything on this list while the subscription lasts', me: 3.99, mo: 1 },
  globe: { n: 'Globe workshop', d: 'Stands, weather inside, engraving and video', me: 2.99, gift: 1.99 }
};
const Plus = window.Plus = {
  own: 0,
  async check() { if (this.own || !Admin.on || !S.adm?.key) return this.own; if (this.t0 && Date.now() - this.t0 < 60000) return 0; this.t0 = Date.now(); try { if (await Admin.enter()) return 0; const r = await Admin.db('GET', 'u', undefined, '&shallow=true'); if (r.st === 200) this.own = 1; } catch {} return this.own; },
  has(k) { return !!PLUS[k] && this.own === 1; },
  price: v => new Intl.NumberFormat(LANG.id, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' }).format(v),
  offer(k, back) {
    const p = PLUS[k], s = PLUS.sub, b = UI.sheet(p.n, `<p>${p.d}.</p><div class="plus mt"><div><b>For yourself</b><span>${this.price(p.me)}</span></div>${p.gift ? `<div class="gf"><b>As a gift</b><span>${this.price(p.gift)}</span><small>Giving costs less</small></div>` : ''}${k === 'sub' ? '' : `<div><b>${s.n}</b><span>${this.price(s.me)}</span><small>a month, and everything is open</small></div>`}</div><p class="soft mt">Payments are not connected yet. Nothing will be charged now, and we do not ask for card details.${Admin.on ? ' For the owner everything becomes free after setting up the "Panel" section.' : ''}</p><div class="row mt"><button class="btn">Got it</button></div>`, { size: 'm' }); $('.btn', b).onclick = back || (() => UI.close());
  }
};
Object.assign(ITEMS, { myglobe: { n: 'My snow globe', cat: 'decor', p: 200, w: 110, h: 150, uq: 1 } });
const GLOBE = { st: [['wood', 'Wood'], ['gold', 'Gold'], ['ice', 'Ice'], ['heart', 'Hearts'], ['moon', 'Moon']], w: [['snow', 'Snow'], ['petal', 'Petals'], ['fly', 'Fireflies'], ['star', 'Stars']] };
const Globe = window.Globe = {
  get o() { const g = Visit.on ? {} : S.gl || {}, f = Plus.has('globe'); return { a: g.a ? 1 : 0, st: f && GLOBE.st.some(x => x[0] === g.st) ? g.st : 'wood', w: f && GLOBE.w.some(x => x[0] === g.w) ? g.w : 'snow', t: f && typeof g.t === 'string' ? g.t.slice(0, 28) : '' }; },
  put(o) { if (Visit.on) return; S.gl = { ...S.gl, ...o }; save(); },
  text(o = this.o) { return o.t || (Visit.on ? Visit.on.n : Days.d ? Days.txt() : S.name || ''); },
  async open() {
    Plus.check().then(v => v && $('#glb') && this.draw()); const w = Math.min(innerWidth - 60, 760), h = Math.max(260, Math.min(innerHeight - 330, 560)); const b = this.b = UI.sheet(Visit.on ? `Island of ${esc(Visit.on.n)}` : 'Snow globe', `<div id="glb"></div><div class="gctl"></div>`, { size: 'm glb' }); this.wh = [w, h]; this.v = await Show3.globe($('#glb', b), w, h, { ...this.o, text: this.text() }); this.draw();
  },
  redo() { this.v?.set({ ...this.o, text: this.text() }); this.draw(); },
  draw() {
    const c = $('.gctl', this.b), o = this.o, f = Plus.has('globe'), lk = f ? '' : '<i class="lk" aria-label="Paid">◆</i>', ch = (k, L, v) => L.map((x, i) => `<button class="chip ${v === x[0] ? 'on' : ''}" data-k="${k}" data-v="${x[0]}">${x[1]}${i ? lk : ''}</button>`).join(''); if (!c) return;
    c.innerHTML = `<div class="prow"><button class="btn shk">Shake</button><button class="chip ${o.a ? '' : 'on'}" data-k="a" data-v="0">Meadow</button><button class="chip ${o.a ? 'on' : ''}" data-k="a" data-v="1">Whole island</button><button class="btn g pic">Save picture</button>${window.MediaRecorder ? `<button class="btn g vid">Video${lk}</button>` : ''}</div>${Visit.on ? '' : `<div class="prow">${ch('st', GLOBE.st, o.st)}</div><div class="prow">${ch('w', GLOBE.w, o.w)}<input class="field" maxlength="28" aria-label="Engraving" placeholder="Engraving" value="${esc(o.t)}" ${f ? '' : 'readonly'}></div>${Days.row()}`}`;
    const back = () => this.open(), need = () => Plus.offer('globe', back); $('.shk', c).onclick = () => { this.v.shake(); Sound.play('magic'); }; Days.bind(c, back);
    $$('[data-k]', c).forEach(e => e.onclick = () => { const { k, v } = e.dataset; Sound.play('tap'); if (k === 'a') { if (Visit.on) { this.v.set({ ...o, a: +v, text: this.text() }); $$('[data-k=a]', c).forEach(q => q.classList.toggle('on', q === e)); return; } this.put({ a: +v }); return this.redo(); } if (!f && v !== GLOBE[k][0][0]) return need(); this.put({ [k]: v }); this.redo(); });
    const i = $('input.field', c); if (i) { if (!f) i.onclick = need; i.onchange = () => { this.put({ t: i.value.trim() }); this.redo(); }; }
    $('.pic', c).onclick = async () => { const bl = await this.v.shot(); this.save(bl, 'My island in a globe.png'); };
    const v = $('.vid', c); if (v) v.onclick = async () => { if (!f && !Visit.on) return need(); if (!Plus.has('globe')) return need(); v.disabled = true; v.textContent = 'Filming…'; try { const bl = await this.v.film(); this.save(bl, 'My island in a globe.' + (/mp4/.test(bl.type) ? 'mp4' : 'webm')); } catch { UI.toast('This browser cannot record video'); } this.draw(); };
  },
  save(bl, n) { const u = URL.createObjectURL(bl), a = el(`<a href="${u}" download="${n}"></a>`); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); Sound.play('good'); UI.toast('Saved to downloads'); }
};
setInterval(() => { if (!S?.char || Keep.off || S.gl?.own || trial() && !S.char) return; S.gl = { ...S.gl, own: 1 }; if (!ownsAny('myglobe')) gain('myglobe'); save(); }, 4000);
