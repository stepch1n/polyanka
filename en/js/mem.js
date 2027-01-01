const sumOf = o => Object.values(o || {}).reduce((a, q) => a + (q?.n || 0), 0), tripDone = k => !!S.isl?.tr?.[k]?.done;
const MOMENTS = [
  ['start', 'First day on the island', 'The boat left, the island stayed. This is where it all began.', 'item:tent', 'wave', 0, () => 1],
  ['g1', 'First win', 'The very first mini-game to give in.', 'm:p_gift', 'happy', 1, () => wonGames() > 0],
  ['fish', 'First fish', 'The float trembled, and so did the heart.', 'm:fi_okun', 'hold', 2, () => sumOf(S.isl?.fish) > 0],
  ['pet', 'First pet', 'Someone small decided to live here now.', 'item:kitten', 'happy', 3, () => petKinds() > 0],
  ['dress', 'First new outfit', 'An outfit that simply had to go for a walk.', 'm:i_ward', 'dance', 4, () => S.closet.length > 1],
  ['ord', 'First order', 'An islander said thank you. And truly meant it.', 'm:board', 'wave', 3, () => (S.isl?.done || 0) > 0],
  ['tg', 'The day it all began', 'The island counts your days together from here.', 'm:p_heart', 'hug', 4, () => S.tg?.d, { duo: 1, hid: 1 }],
  ['pair', 'Now there are two of you', 'Two islands found out about each other.', 'm:c_hug', 'hug', 4, () => S.pair?.n, { duo: 1 }],
  ['duo', 'First game together', 'It did not work right away, but it worked together.', 'item:duolamp', 'happy', 1, () => keysOf(S.duo?.st) > 0, { duo: 1 }],
  ['trip2', 'First journey together', 'One held the lantern, the other found the way.', 'm:beacon', 'wave', 5, () => S.duo?.tr > 0, { duo: 1, big: 1 }],
  ['d27', 'Inseparable', 'Twenty-seven stars, all of them shared.', 'item:duostatue', 'hug', 1, () => Duo.stars >= 27, { duo: 1 }],
  ['coup', 'First coupon used', 'A promise on paper came true.', 'm:i_coupon', 'happy', 4, () => S.used?.length > 0, { at: () => S.used[0].at, hid: 1 }],
  ['visit', 'First visit', 'Another island, other lights and a very warm welcome.', 'm:airship', 'wave', 2, () => keysOf(S.ms?.v) > 0, { big: 1 }],
  ['room', 'First new room', 'Behind the door, the scent of fresh wallpaper.', 'item:sofa', 'happy', 0, () => keysOf(S.isl?.home?.r) > 0],
  ...[2, 3, 4, 5, 6, 7].map(i => ['h' + i, Home.LV[i - 1][0], i === 7 ? 'From shack to castle. The whole way.' : 'The house grew, and there is more room inside.', 'm:hs' + i, i === 7 ? 'dance' : 'happy', i % 6, () => (S.isl?.home?.l || 1) >= i, { big: 1 }]),
  ['pk', 'First parkour', 'One last jump, and the wind went quiet.', 'm:flagpost', 'happy', 2, () => cnt('pk') > 0],
  ['won', 'First island wonder', 'Since that day the island can be seen from afar.', 'm:paperlamps', 'dance', 1, () => WONDERS.some(w => S.isl?.won?.[w[0]])],
  ['ferris', 'Ferris wheel', 'From up here the island fits in your palm.', 'm:ferris', 'happy', 4, () => S.isl?.won?.ferris, { big: 1 }],
  ['won9', 'Every wonder built', 'The island shines from pier to peak.', 'm:xmas', 'dance', 5, () => WONDERS.every(w => S.isl?.won?.[w[0]]), { big: 1 }],
  ['tmount', 'Mountain top', 'Only the stars were higher.', 'item:sleepgiant', 'happy', 2, () => tripDone('mount')],
  ['twood', 'Magic night forest', 'The forest glowed, and it was not scary at all.', 'item:moonfawn', 'wave', 5, () => tripDone('wood')],
  ['tship', 'The ship from the deep', 'It rocks on the waves by the pier again.', 'm:bigship', 'wave', 2, () => tripDone('ship'), { big: 1 }],
  ['legend', 'A legend on the hook', 'Fish like this usually live only in stories.', 'm:fi_gold', 'happy', 1, () => Object.values(FISH).some(f => f.r === 4 && S.isl?.fish?.[f.id])],
  ['ostrov', 'Island fish', 'One in the whole sea. And it came.', 'm:fi_ostrov', 'happy', 2, () => S.isl?.fish?.ostrov, { hid: 1, big: 1 }],
  ['badger', 'Meeting the trader', 'The patchwork balloon landed, smelling of faraway lands.', 'npc:badger', 'wave', 0, () => S.isl?.bad?.met],
  ['pet10', 'Best friends', 'The pet reached level ten and never once fell behind.', 'item:puppy', 'hug', 3, () => petLv() >= 10],
  ['g50', 'Fifty wins', 'Time to start giving advice.', 'm:p_clover', 'dance', 3, () => S.total >= 50],
  ['g200', 'Two hundred wins', 'The games are getting a little nervous.', 'm:p_clover', 'dance', 1, () => S.total >= 200],
  ['ord50', 'Pillar of the island', 'Fifty times someone felt a little warmer.', 'm:p_basket', 'happy', 0, () => (S.isl?.done || 0) >= 50],
  ['sec', 'Every secret uncovered', 'The island hides nothing anymore. Almost.', 'item:owlstat', 'wave', 5, () => SECRETS.every(a => S.isl?.sec?.[a[0]])],
  ['top', 'Among the prettiest', 'The island made the chart of the month.', 'item:topstar', 'dance', 1, () => Object.values(S.md || {}).some(v => v > 0), { hid: 1 }]
];
const MEMDAY = [[/^ny(20\d\d)$/, n => `New Year ${n}`, () => 'Chimes, fireworks and an island full of lights.', 'm:fir', 'dance', 5], [/^y(\d{1,2})$/, n => `Anniversary: ${new Intl.NumberFormat(LANG.id, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n)}`, () => 'The island set off fireworks all evening.', 'm:p_cake', 'hug', 4], [/^d(\d{1,5})00$/, n => `Together for ${Days.txt(n * 100)}`, () => 'A round number, warm words and fifty coins.', 'm:p_heart', 'hug', 4]];
const Mem = window.Mem = {
  BG: [['#fff3dc', '#ffd9a8'], ['#fff6d6', '#ffcf7a'], ['#e2f6ff', '#a5dcf5'], ['#ecfadb', '#b4e29a'], ['#ffeaf1', '#ffb7cd'], ['#a79be6', '#4c4691']],
  by: Object.fromEntries(MOMENTS.map(a => [a[0], a])), tab: 'all',
  get d() { const d = S.mem ||= {}; d.m ||= {}; return d; },
  def(id) { const a = Object.hasOwn(this.by, id) && this.by[id]; if (a) return { id, n: a[1], s: a[2], pic: a[3], pose: a[4], bg: a[5], ...(a[7] || {}) }; for (const f of MEMDAY) { const m = String(id).match(f[0]); if (m) return { id, n: f[1](+m[1]), s: f[2](), pic: f[3], pose: f[4], bg: f[5], duo: f[4] === 'hug' ? 1 : 0 }; } return null; },
  look: () => [S.char, { ...S.wear, ...(S.wear.dye ? { dye: { ...S.wear.dye } } : {}) }],
  pal(id) { const q = S.pair, l = window.Duo?.last; if (id !== 'tg' && id !== 'pair' && l && /^(duo|trip2|d27)$/.test(id)) return [l.n, l.c, l.w]; return q?.n ? [q.n, ...(q.lk || ['bear', {}])] : null; },
  put(id, t) { const m = this.d.m, f = this.def(id); if (m[id] || !f) return 0; const p = f.duo ? this.pal(id) : null; m[id] = { t, w: this.look(), ...(p ? { p } : {}) }; return 1; },
  check() {
    if (Keep.off || Visit.on || !S?.char || Games.active || window.Trips?.cur || document.hidden || $('#nav').hidden) return; const first = !S.mem, d = this.d, now = Date.now(), nu = [], old = first && !(S.total === 0 && S.placed.length < 15 && !keysOf(S.tk));
    for (const a of MOMENTS) { if (d.m[a[0]]) continue; let ok = 0; try { ok = a[6](); } catch { } if (ok && this.put(a[0], a[7]?.at?.() || (old ? 0 : now))) nu.push(a[0]); }
    for (const y of Object.keys(S.isl?.ny || {})) if (/^20\d\d$/.test(y) && !d.m['ny' + y] && this.put('ny' + y, old ? +new Date(+y, 0, 1) : now)) nu.push('ny' + y);
    const f = S.tg?.m; if (f && !d.m[f] && this.put(f, old ? 0 : now)) nu.push(f);
    if (!nu.length && !first) return; d.nw = first ? 1 : Math.min(99, (d.nw || 0) + nu.length); save(); UI.nav(); if (S.pair) Pair.touch(3000);
    if (!first) { UI.toast(nu.length > 1 ? 'New memories in the album' : `New memory in the album: “${this.def(nu[0]).n}”`); }
  },
  at(id, o) { return id === 'tg' && S.tg?.d ? +new Date(S.tg.d + 'T12:00') : o.t; },
  when: t => t ? new Date(t).toLocaleDateString(LANG.id, { day: 'numeric', month: 'long', year: 'numeric' }) : 'Before the album',
  out() { const m = S.mem?.m; return m ? Object.fromEntries(Object.entries(m).filter(([k]) => k !== 'tg' && k !== 'coup').map(([k, o]) => [k, o.t])) : null; },
  take: o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, t]) => /^[a-z]{1,8}\d{0,5}$/.test(k) && Number.isFinite(+t) && +t >= 0 && +t < Date.now() + 864e5).slice(0, 200).map(([k, t]) => [k, Math.floor(+t)])),
  list() {
    const m = this.d.m, p = S.pair, L = Object.entries(m).map(([id, o]) => ({ k: id, id, o, f: this.def(id), t: this.at(id, o), me: 1 })).filter(q => q.f);
    if (p?.n && !p.gone) for (const [id, t] of Object.entries(p.mm || {})) { const f = this.def(id); if (f && !(f.duo && m[id])) L.push({ k: 'p~' + id, id, o: { t, w: p.lk || ['bear', {}] }, f, t, who: p.n }); }
    const at = id => MOMENTS.findIndex(q => q[0] === id) + 1 || 999, t = q => q.id === 'tg' ? -1 : q.t; return L.sort((a, b) => t(a) - t(b) || at(a.id) - at(b.id));
  },
  shot(k) { const q = this.list().find(z => z.k === k); if (!q) return null; return { me: q.o.w, pal: q.o.p ? q.o.p.slice(1) : null, pic: q.f.pic, pose: q.f.pose, big: q.f.big, bg: q.f.bg }; },
  css(f) { const [a, b] = this.BG[f.bg] || this.BG[0]; return `--a:${a};--b:${b}`; },
  html() {
    const L = this.list(), two = S.pair?.n && !S.pair.gone, t = two ? this.tab : 'all', V = L.filter(q => t === 'all' || (t === 'me' ? q.me : t === 'pal' ? q.who : q.f.duo)), next = MOMENTS.filter(a => !this.d.m[a[0]] && !a[7]?.hid && !(a[7]?.duo && !Pair.on)).slice(0, 3);
    return `<section class="mem"><header><div><h3>Memories</h3><p class="soft">The island remembers important days by itself. Click a postcard to bring it to life.</p></div></header>${two ? `<div class="tabs">${[['all', 'All'], ['me', 'Mine'], ['pal', esc(S.pair.n)], ['duo', 'Together']].map(([k, n]) => `<button class="tab ${k === t ? 'on' : ''}" data-mt="${k}">${n}</button>`).join('')}</div>` : ''}<div class="mcards">${V.map((q, i) => `<button class="mcard" data-m="${q.k}" style="${this.css(q.f)};--r:${(i * 37 % 5 - 2) * .6}deg"><i><img alt="" data-t="mem:${q.k}"></i><b>${q.f.n}</b><small>${q.who ? esc(q.who) + ' · ' : ''}${this.when(q.t)}</small>${q.o.s ? `<em>${esc(q.o.s)}</em>` : ''}</button>`).join('')}${t === 'all' || t === 'me' ? next.map(a => `<div class="mcard un"><i>?</i><b>${a[1]}</b><small>Still ahead</small></div>`).join('') : ''}</div>${V.length || t === 'all' || t === 'me' ? '' : '<div class="empty">Nothing here yet. Your shared days are still ahead.</div>'}</section>`;
  },
  bind(b) { $$('[data-mt]', b).forEach(e => e.onclick = () => { this.tab = e.dataset.mt; Sound.play('tap'); UI.album('mem'); }); $$('[data-m]', b).forEach(e => e.onclick = () => { Sound.play('pop'); this.show(e.dataset.m, $$('[data-m]', b).map(x => x.dataset.m)); }); if (S.mem?.nw) { S.mem.nw = 0; save(); UI.nav(); } },
  show(k, ks) {
    const q = this.list().find(z => z.k === k); if (!q) return UI.album('mem'); const n = ks.indexOf(k), go = d => { Sound.play('tap'); this.show(ks[(n + d + ks.length) % ks.length], ks); };
    const b = UI.sheet('Memories', `<div class="mone" style="${this.css(q.f)}"><div class="st"></div><h3>${q.f.n}</h3><p class="dt">${this.when(q.t)}${q.who ? ' · ' + esc(q.who) : q.o.p ? ' · ' + esc(q.o.p[0]) : ''}</p><p>${q.f.s}</p>${q.me ? `<input class="field" maxlength="120" placeholder="Add your own caption" aria-label="Your caption" value="${esc(q.o.s || '')}">` : ''}</div><div class="row mt" style="justify-content:center">${ks.length > 1 ? '<button class="btn g pv" aria-label="Previous">←</button>' : ''}<button class="btn bk">To the album</button>${ks.length > 1 ? '<button class="btn g nx2" aria-label="Next">→</button>' : ''}</div>`, { size: 'm', id: 'mem1' });
    Show3.mem($('.st', b), k); const i = $('input', b); if (i) i.onchange = () => { const s = i.value.trim().slice(0, 120); if (s) q.o.s = s; else delete q.o.s; save(); };
    $('.bk', b).onclick = () => UI.album('mem'); $('.pv', b)?.addEventListener('click', () => go(-1)); $('.nx2', b)?.addEventListener('click', () => go(1)); UI.keys(b, e => e.target === i ? 0 : e.code === 'ArrowLeft' && ks.length > 1 ? (go(-1), 1) : e.code === 'ArrowRight' && ks.length > 1 ? (go(1), 1) : 0);
  }
};
{ const w = setInterval(() => { if (!S?.char || !window.World?.isle || $('#nav').hidden) return; clearInterval(w); if (!Visit.on) setInterval(() => Mem.check(), 5000); }, 1500); }
