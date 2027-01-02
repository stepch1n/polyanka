const Tasks = window.Tasks = {
  add(k, n = 1) { if (Visit.on || Keep.off || !S) return; const o = isl('ct'); o[k] = (o[k] || 0) + n; },
  ct: k => S.isl?.ct?.[k] || 0,
  LIST: {
    eat: ['Eat something tasty', 1, 15, () => Tasks.ct('eat'), 0, 'm:p_cookie', () => Meal.open()],
    emo: ['Show three emotes', 3, 15, () => Tasks.ct('emo'), 0, 'm:p_heart', () => { UI.close(); Emo.open(); }],
    put: ['Place an item on the island or at home', 1, 15, () => Tasks.ct('put'), 0, 'item:bench', () => { UI.close(); UI.editMode(true); }],
    pet: ['Pet your pets three times', 3, 15, () => Tasks.ct('pet'), () => S.placed.some(p => ITEMS[p.id]?.pet), 'item:kitten', () => UI.close()],
    win: ['Win three mini-games', 3, 20, () => S.total, 0, 'm:i_games', () => UI.games()],
    fish: ['Catch three fish', 3, 20, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0), 0, 'm:p_fish1', () => UI.map()],
    grow: ['Harvest five times', 5, 20, () => Tasks.ct('grow'), () => S.placed.filter(p => SRC[p.id]).length > 1, 'm:p_berry', () => UI.close()],
    make: ['Make three treats', 3, 20, () => I().mk || 0, () => facs().some(f => f !== 'f_knit'), 'm:p_cake', () => UI.close()],
    win7: ['Win seven mini-games', 7, 35, () => S.total, 0, 'm:p_crown', () => UI.games()],
    ord: ['Complete three orders for residents', 3, 30, () => I().done || 0, () => orders().length > 0, 'm:board', () => UI.map('ord')],
    fish8: ['Catch eight fish', 8, 35, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0), 0, 'm:p_basket', () => UI.map()],
    grd: ['Defeat a dungeon guardian', 1, 40, () => Tasks.ct('grd'), () => Dun.can, 'm:gl_cup', () => Play.open?.('dun')],
    duo: ['Play a game for two', 1, 30, () => Tasks.ct('duo'), () => Visit.can && Friends.ok.length > 0, 'm:c_hug', () => UI.games()]
  },
  SETS: [['eat', 'emo', 'put', 'pet'], ['win', 'fish', 'grow', 'make'], ['win7', 'ord', 'fish8', 'grd', 'duo']], ALL: 30,
  WEEK: [
    ['Mini-game wins', 40, () => S.total, 'm:i_games'], ['Fish caught', 40, () => Object.values(isl('fish')).reduce((a, o) => a + (o?.n || 0), 0), 'm:p_fish1'],
    ['Daily tasks completed', 14, () => Tasks.ct('day'), 'm:p_clover'], ['Harvests gathered', 60, () => Tasks.ct('grow'), 'm:p_berry'], ['Mini-game wins', 50, () => S.total, 'm:p_crown'], ['Emotes, treats and pets petted', 50, () => Tasks.ct('emo') + Tasks.ct('eat') + Tasks.ct('pet'), 'm:p_heart']
  ], PAY: 150,
  get day() { return Days.today(); }, get wk() { return Math.floor((Days.today() + 3) / 7); },
  get d() {
    const o = isl('td'), d = this.day; if (o.d === d && Array.isArray(o.l)) return o; let c = 0; if (Array.isArray(o.l)) o.l.forEach((q, i) => { if (!q[2] && this.done(q)) { c += this.LIST[q[0]][2]; this.add('day'); } }); if (c) { S.coins += c; setTimeout(() => { UI.hud(); UI.toast(`Yesterday's tasks brought you ${c} coins`); }, 2500); }
    const was = (o.l || []).map(q => q[0]), L = []; for (const s of this.SETS) { const ok = s.filter(k => { try { return !this.LIST[k][4] || this.LIST[k][4](); } catch { return 0; } }), a = ok.filter(k => !was.includes(k) && !L.some(q => k.startsWith(q[0]))), k = pick(a.length ? a : ok); L.push([k, this.LIST[k][3](), 0]); }
    o.d = d; o.l = L; o.all = 0; save(); return o;
  },
  has(q) { const t = this.LIST[q[0]]; return t ? clamp(t[3]() - q[1], 0, t[1]) : 0; }, done(q) { const t = this.LIST[q[0]]; return !!t && this.has(q) >= t[1]; },
  get w() { const o = isl('tw'), w = this.wk; if (o.w !== w) { o.w = w; o.b = this.WEEK[w % this.WEEK.length][2](); o.g = 0; save(); } return o; },
  get my() { return Math.max(0, this.WEEK[this.wk % this.WEEK.length][2]() - this.w.b); },
  out() { return S?.char && !Visit.on ? [this.w.w, Math.min(9999, this.my)] : undefined; },
  take: q => Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1]) && q[1] >= 0 ? [q[0], Math.min(9999, q[1])] : undefined,
  get mate() {
    const w = this.wk, ok = q => q?.[0] === w ? q[1] : 0, p = S.pair; if (p?.n && !p.gone) return { n: p.n, v: ok(p.wk), p: 1 }; if (!Visit.can) return null; const L = Friends.ok.map(k => ({ n: Friends.list[k].n, v: ok(Friends.box[k]?.i.q) })).sort((a, b) => b.v - a.v); return L[0] || null;
  },
  get week() { const t = this.WEEK[this.wk % this.WEEK.length], m = this.mate, need = m ? t[1] : Math.ceil(t[1] / 2), me = this.my; return { t, m, need, me, sum: me + (m?.v || 0), g: this.w.g }; },
  get news() { if (!S?.char || Visit.on || Keep.off) return 0; const d = this.d, w = this.week; return d.l.filter(q => !q[2] && this.done(q)).length + (!w.g && w.sum >= w.need && w.me > 0 ? 1 : 0); },
  bar: (a, b) => `<span class="tbar"><u style="width:${Math.min(100, a / b * 100)}%"></u></span>`,
  html() {
    const d = this.d, w = this.week, h = new Date(), left = 24 - h.getHours(), wd = 7 - (Days.today() + 3) % 7, n = d.l.filter(q => q[2]).length;
    return `<h3>Today</h3>${d.l.map((q, i) => { const t = this.LIST[q[0]], a = this.has(q), ok = a >= t[1]; return `<div class="todo tsk${q[2] ? ' dn' : ''}"><img alt="" class="w" data-t="${t[5]}"><span><b>${t[0]}</b>${this.bar(a, t[1])}<small>${a} of ${t[1]}</small></span>${q[2] ? '<b>Done</b>' : ok ? `<button class="btn" data-tk="${i}"><i class="coin"></i> ${t[2]}</button>` : `<button class="btn g" data-to="${i}">Go</button>`}</div>`; }).join('')}<p class="soft mt">${n === 3 ? 'That\'s all for today! New tasks arrive tomorrow.' : `Finish all three for ${this.ALL} more coins. New tasks in ${left} ${plural(left, 'hour', 'hours', 'hours')}.`}</p>
      <h3 class="mt">Shared goal of the week</h3><div class="todo tsk${w.g ? ' dn' : ''}"><img alt="" class="w" data-t="${w.t[3]}"><span><b>${w.t[0]}: ${w.need}</b><span class="tbar two"><u style="width:${Math.min(100, w.me / w.need * 100)}%"></u><u style="width:${Math.min(100 - Math.min(100, w.me / w.need * 100), (w.m?.v || 0) / w.need * 100)}%"></u></span><small>${w.m ? `You: ${w.me}, ${esc(w.m.n)}: ${w.m.v}` : `You: ${w.me}`}</small></span>${w.g ? '<b>Done</b>' : w.sum >= w.need && w.me > 0 ? `<button class="btn" data-wk="1"><i class="coin"></i> ${this.PAY}</button>` : `<b>${Math.min(w.sum, w.need)}/${w.need}</b>`}</div><p class="soft mt">${w.m ? w.m.p ? 'Everything the two of you do counts. Each of you gets the reward.' : 'Your progress counts together with your most active friend\'s this week.' : 'On your own you need half as much. With a friend or your partner it goes faster.'} Time left this week: ${wd} ${plural(wd, 'day', 'days', 'days')}.</p>`;
  },
  bind(b) {
    $$('[data-to]', b).forEach(e => e.onclick = () => { Sound.play('tap'); this.LIST[this.d.l[e.dataset.to][0]][6](); });
    $$('[data-tk]', b).forEach(e => e.onclick = () => { const d = this.d, q = d.l[e.dataset.tk]; if (!q || q[2] || !this.done(q)) return; q[2] = 1; let c = this.LIST[q[0]][2]; this.add('day'); const all = d.l.every(q => q[2]) && !d.all; if (all) { d.all = 1; c += this.ALL; } this.pay(c, all); });
    $('[data-wk]', b)?.addEventListener('click', () => { const w = this.week; if (w.g || w.sum < w.need) return; this.w.g = 1; this.pay(this.PAY, 1); });
  },
  pay(c, big) { S.coins += c; save(); UI.hud(); UI.nav(); Sound.play(big ? 'win' : 'coin'); if (big) UI.confetti(50); UI.toast(`+${c} coins`); UI.map('day'); },
  check() { if (!S?.char || Visit.on || Keep.off || $('#nav').hidden || UI.open || Games.active) return; const n = this.news; if (n > (this.nw || 0)) { Sound.play('good'); UI.toast('Task complete! Your reward is waiting under “Island”'); } if (n !== this.nw) { this.nw = n; UI.nav(); } }
};
setInterval(() => Tasks.check(), 3000);
