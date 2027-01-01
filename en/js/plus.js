Object.assign(ITEMS, {
  plsofa: { n: 'Cloud sofa', cat: 'furn', p: 900, w: 230, h: 150, sit: 40, uq: 1 }, plbed: { n: 'Moon bed', cat: 'furn', p: 900, w: 220, h: 200, uq: 1 }, plpiano: { n: 'Star piano', cat: 'furn', p: 900, w: 200, h: 180, uq: 1 }, pltea: { n: 'Teacup tea table', cat: 'furn', p: 900, w: 230, h: 140, uq: 1 },
  plcarousel: { n: 'Pocket carousel', cat: 'decor', p: 900, w: 210, h: 230, uq: 1 }, plfount: { n: 'Moon fountain', cat: 'decor', p: 900, w: 210, h: 190, uq: 1 }, plarch: { n: 'Rose arch', cat: 'decor', p: 900, w: 200, h: 220, uq: 1 }, plcastle: { n: 'Pet castle', cat: 'decor', p: 900, w: 220, h: 260, uq: 1 }
});
const p0 = k => PLUS[k].sub ? 'sub' : k;
const PLSET = ['plsofa', 'plbed', 'plpiano', 'pltea', 'plcarousel', 'plfount', 'plarch', 'plcastle'];
Object.assign(PLUS, { slots: { n: 'Island layouts', d: 'Five extra places to keep different looks of your island and switch them with one button', me: 2.99, gift: 1.99, pic: 'm:p_map' }, set: { n: '“Starry lounge” set', d: 'All eight special items at once', me: 9.99, gift: 7.99, pic: 'item:plcastle' } });
for (const i of PLSET) PLUS[i] = { n: ITEMS[i].n, d: 'A special item from the “Starry lounge” set', me: 2.99, gift: 1.99, pic: 'item:' + i, it: 1 };
PLUS.globe.pic = 'item:myglobe'; PLUS.sub.pic = 'm:p_star';
Object.assign(Plus, {
  list: ['sub', 'set', 'slots', 'globe', ...PLSET],
  shelf(g, redraw) {
    const f = this.own === 1; g.innerHTML = this.list.map(k => { const p = PLUS[k]; return `<button class="thing" data-k="${k}"><img alt="" data-t="${p.pic}">${p.n}<span class="price">${f || p.sub ? this.tagp(k) : `${this.price(p.me)}${p.mo ? ' a month' : ''}`}</span>${p.gift && !f ? `<small>as a gift ${this.price(p.gift)}</small>` : ''}${p.it && ownsAny(k) ? `<span class="cnt">${freeCount(k) + placedCount(k)}</span>` : ''}</button>`; }).join('');
    $$('.thing', g).forEach(b => b.onclick = () => { const k = b.dataset.k; if (!f) return this.offer(p0(k), () => UI.shop('plus')); if (k === 'globe') return Globe.open(); if (k === 'slots') return UI.toast('Layouts are open: the bookmark button in “Decorate”'); if (k === 'sub') return UI.toast('You already have everything open'); if (k !== 'set' && !PLSET.includes(k)) return this.take(k, null, redraw); (k === 'set' ? PLSET : [k]).forEach(gain); save(); Sound.play('good'); UI.toast(k === 'set' ? 'The whole set is waiting in your storage' : `${PLUS[k].n}: now yours`); redraw(); });
    if (!this.own && !this.sh) { this.sh = 1; this.check().then(v => { this.sh = 0; if (v && g.isConnected && $('[data-k=sub]', g)) redraw(); }); }
  }
});
const Lay = window.Lay = {
  max: 6, geo: ['x', 'y', 's', 'f', 'r', 'c'],
  get L() { return Array.isArray(S.lay) ? S.lay : []; }, pet: p => ITEMS[p.id]?.cat === 'pet', can: i => i < 1 || Plus.has('slots'),
  keep(i, n) { const l = [...this.L]; while (l.length < i) l.push(null); l[i] = { n: String(n || '').slice(0, 24), t: Date.now(), p: S.placed.filter(p => !this.pet(p)).map(p => { const o = { u: p.u, id: p.id }; for (const k of this.geo) if (p[k] != null) o[k] = Math.round(p[k] * 1000) / 1000; return o; }) }; S.lay = l; save(); },
  use(i) {
    const l = this.L[i]; if (!l || !Array.isArray(l.p)) return -1; const cur = S.placed.filter(p => !this.pet(p)), by = new Map(cur.map(p => [p.u, p])), used = new Set(), left = {}, out = []; let no = 0; const take = [], good = l.p.filter(q => ITEMS[q?.id] && q.id !== 'myhouse' && Number.isFinite(q.x) && Number.isFinite(q.y));
    for (const q of good) { const c = by.get(q.u); if (c && c.id === q.id && !used.has(c.u)) { used.add(c.u); take.push([q, c]); } else take.push([q, null]); }
    for (const t of take) if (!t[1]) { const c = cur.find(p => p.id === t[0].id && !used.has(p.u)); if (c) { used.add(c.u); t[1] = c; } }
    for (const [q, c] of take) { let p; if (c) p = { ...c }; else { left[q.id] ??= freeCount(q.id); if (left[q.id] < 1) { no++; continue; } left[q.id]--; p = { u: ++S.uid, id: q.id }; } for (const k of this.geo) if (q[k] != null) p[k] = q[k]; else delete p[k]; p.s ??= 1; p.f ??= 0; out.push(p); }
    Edit.mark(); const ok = Edit.put(JSON.stringify([[...S.placed.filter(p => this.pet(p)), ...out], S.bag || null])); Edit.bar(); return ok ? no : -1;
  },
  open() {
    const b = UI.sheet('Island layouts', `<p class="soft">Remember how your things stand and bring that look back with one button. Pets stay where they are.</p><div class="lays mt"></div>`, { size: 'm' }), box = $('.lays', b);
    const draw = () => {
      box.innerHTML = Array.from({ length: this.max }, (_, i) => { const l = this.L[i], c = this.can(i); return `<div class="todo"><b class="ln">${i + 1}</b><span>${l ? `<b>${esc(l.n || 'Untitled')}</b><br><small>${new Date(l.t).toLocaleDateString(LANG.id, { day: 'numeric', month: 'long' })}, items: ${l.p.length}</small>` : c ? '<small>Free place</small>' : '<small>A place from “Twisle+”</small>'}</span>${c ? `<button class="btn g" data-s="${i}">${l ? 'Update' : 'Remember'}</button>` : `<button class="btn g" data-o="${i}">Open</button>`}${l ? `<button class="btn" data-u="${i}">Put in place</button>` : ''}</div>`; }).join('');
      $$('[data-o]', box).forEach(e => e.onclick = () => Plus.offer('slots', () => this.open()));
      $$('[data-u]', box).forEach(e => e.onclick = () => { const no = this.use(+e.dataset.u); UI.close(); Sound.play(no < 0 ? 'bad' : 'magic'); UI.toast(no < 0 ? 'Could not put the layout in place' : no ? `Done. Missing items: ${no}` : 'Done. If you change your mind, press “Undo”'); });
      $$('[data-s]', box).forEach(e => e.onclick = () => { const i = +e.dataset.s, l = this.L[i], q = UI.sheet(l ? 'Update layout' : 'New layout', `<label>Name<input class="field" maxlength="24" value="${esc(l?.n || '')}"></label><div class="row mt"><button class="btn">Remember</button><button class="btn g no">Cancel</button></div>`, { size: 's' }); $('.btn', q).onclick = () => { this.keep(i, $('input', q).value.trim()); Sound.play('good'); this.open(); }; $('.no', q).onclick = () => this.open(); });
    };
    draw(); Plus.check().then(v => v && box.isConnected && draw());
  }
};
