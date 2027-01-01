const PAGES = [];
const page = (id, n, pic, list, r, o = {}) => PAGES.push({ id, n, pic, list, r, ...o });
const finds = (k, pic) => () => FINDS[k].map((f, i) => ({ id: k + (i + 1), n: f.n, d: f.d, pic: typeof pic === 'function' ? pic(i) : pic, got: isl('al')[k + (i + 1)] }));
const fishes = at => () => Object.values(FISH).filter(f => f.at === at && f.r || f.r > 4 && at === 'ice' && isl('fish')[f.id]).map(f => { const o = isl('fish')[f.id]; return { id: f.id, n: f.n, d: f.d, pic: 'm:fi_' + f.id, got: o, s: o ? `${RAR[f.r]}<br>best ${o.best} cm` : `${RAR[f.r]}${f.tm === 'n' ? ', bites at night' : f.tm === 'd' ? ', bites by day' : ''}`, r: f.r }; });
page('sky', 'Fish of the Cloud Sea', 'm:fi_kotosh', fishes('sky'), [250, ['aquasky']], { w: 'Fishing at the end of the pier' });
page('ice', 'Fish of the icy lake', 'm:fi_moroz', fishes('ice'), [200, ['icefount']], { w: 'The ice hole on Crystal Lake' });
page('cave', 'Fish of the underground lake', 'm:fi_almaz', fishes('cave'), [250, ['cavelamp']], { w: 'The jetty in the mushroom cave' });
page('fall', 'Fish of the autumn river', 'm:fi_losos', fishes('fall'), [200, ['leafarch']], { w: 'The river on the autumn isle' });
page('sweet', 'Fish of the lemonade cove', 'm:fi_karam', fishes('sweet'), [200, ['candyseat']], { w: 'The cove on the candy isle' });
page('sf', 'Giant\'s snowflakes', 'm:p_snowflake', finds('sf', 'm:p_snowflake'), [150, ['snowglobe']], { w: 'The mountain trip with Whiskers' });
page('lf', 'Woodlings', 'm:p_leafling', finds('lf', 'm:p_leafling'), [150, ['leshouse']], { w: 'The night forest trip with Fairy Lulu-loo' });
page('sh', 'Shells of the deep', 'm:p_spiral', finds('sh', 'm:p_spiral'), [150, ['shellcrown']], { w: 'The shipwreck trip with the Ferrywoman' });
page('cr', 'Singing notes', 'm:p_crysnote', finds('cr', 'm:p_crysnote'), [150, ['crysgeode']], { w: 'Hidden in the mushroom cave' });
page('cu', 'Mine treasures', 'm:p_cu5', finds('cu', i => 'm:p_cu' + (i + 1)), [150, ['cubehouse']], { w: 'Cube blocks deep in the cave' });
page('li', 'Autumn leaves', 'm:p_li1', finds('li', i => 'm:p_li' + (i + 1)), [150, ['pumphouse']], { w: 'On the autumn isle' });
page('sw', 'Forgotten candies', 'm:p_sw1', finds('sw', i => 'm:p_sw' + (i + 1)), [150, ['lollitree']], { w: 'On the candy isle' });
page('pl', 'Special pearls', 'm:p_pl2', finds('pl', i => 'm:p_pl' + (i + 1)), [200, ['pearlbed']], { w: 'In the shells of the pearl reef' });
page('rc', 'Recipe book', 'm:p_cake', () => { const o = isl('rc'); return Object.entries(MADE).map(([k, m]) => ({ id: k, n: m[0], pic: 'm:' + m[1], got: o[k] || have('pan', k), s: ITEMS[m[2]].n, d: o[k] ? `Made: ${o[k]}` : 'Already in stock' })); }, [300, ['goldcake']], { w: 'Make every dish in the workshops' });
page('pt', 'Pet diary', 'item:kitten', () => Object.keys(ITEMS).filter(i => ITEMS[i].cat === 'pet').map(i => ({ id: i, n: ITEMS[i].n, pic: 'item:' + i, got: owned(i), d: ITEMS[i].say || '', s: ITEMS[i].uq ? 'A special friend' : '' })), [500, []], { w: 'Pets from the shop, gifts and trips' });
page('sec', 'Island secrets', 'item:owlstat', () => SECRETS.map(a => ({ id: a[0], n: a[1], d: a[2], hint: a[2], pic: 'item:goldchest', got: isl('sec')[a[0]] })), [200, ['owlstat']], { w: 'Search, listen and look closely' });
const pageState = p => { const l = p.list(), g = l.filter(q => q.got).length; return { l, g, n: l.length, full: g === l.length, paid: isl('ar')[p.id] }; };
const albumReady = () => PAGES.some(p => { const s = pageState(p); return s.full && !s.paid; });
Object.assign(UI, {
  album(id) {
    const st = PAGES.map(p => [p, pageState(p)]), tot = st.reduce((a, [, s]) => [a[0] + s.g, a[1] + s.n], [0, 0]); id ||= this._al || (st.find(([, s]) => s.full && !s.paid) || st[0])[0].id; this._al = id; const [p, s] = st.find(([q]) => q.id === id);
    const b = this.sheet('Album', `<div class="album"><nav>${st.map(([q, z]) => `<button class="${q.id === id ? 'on' : ''}" data-p="${q.id}"><img alt="" data-t="${q.pic}"><span>${q.n}<small>${z.g}/${z.n}${z.full ? z.paid ? ' ✓' : ' · reward!' : ''}</small></span></button>`).join('')}</nav><section><header><div><h3>${p.n}</h3><p class="soft">${p.w}</p></div>${s.paid ? '<span class="tag">Page complete</span>' : `<div class="rw"><small>Reward</small>${p.r[1].map(i => `<img alt="${thing(i).n}" title="${thing(i).n}" data-t="${ITEMS[i] ? 'item' : 'cloth'}:${i}">`).join('')}<span><i class="coin"></i> ${p.r[0]}</span>${s.full ? '<button class="btn" data-get>Claim</button>' : ''}</div>`}</header><div class="bar"><i style="width:${s.g / s.n * 100}%"></i></div><div class="cards">${s.l.map(q => `<button class="card ${q.got ? '' : 'un'} ${q.got && q.r ? 'r' + q.r : ''}" data-i="${q.id}"><img alt="" data-t="${q.pic}"><b>${q.got ? q.n : '???'}</b>${q.s ? `<small>${q.s}</small>` : q.hint && !q.got ? `<small>${q.hint}</small>` : ''}</button>`).join('')}</div></section></div>`, { id: 'album', head: `<span class="pill">${tot[0]}/${tot[1]}</span>` });
    $$('[data-p]', b).forEach(e => e.onclick = () => { Sound.play('tap'); this.album(e.dataset.p); }); $$('.card', b).forEach(e => e.onclick = () => { const q = s.l.find(z => z.id === e.dataset.i); if (!q.got) return this.toast(q.hint || 'Not found yet. ' + p.w); Sound.play('pop'); this.toast(`${q.n}. ${q.d || ''}`); });
    $('[data-get]', b)?.addEventListener('click', () => { if (isl('ar')[p.id]) return; isl('ar')[p.id] = 1; let all = 0;  if (['sky', 'ice', 'cave', 'fall', 'sweet'].every(k => isl('ar')[k]) && !isl('ar').allfish) { isl('ar').allfish = 1; all = 1; } save(); this.hud(); this.nav(); this.confetti(); Sound.play('win'); this.close(); const back = () => this.album(p.id); found('Page complete!', p.r[1], p.r[0], `“${p.n}” is filled in.`, all ? () => found('Every fish is in the album!', ['fishhat', 'trophy', 'goldfishstat'], 500, 'Puff the fisherman takes off his hat. The fish take off their fins.', back) : back); });
  }
});
