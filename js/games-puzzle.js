// Головоломки: нонограммы, солнечный зайчик, созвездия. Картинки и правила свои
{
const bar = (x, h) => { const b = el(`<div class="gbar">${h}</div>`); x.st.append(b); return b; };
// ---------- нонограммы ----------
const NC = { r: '#ff6f8f', p: '#ffb3cf', o: '#ff9a42', y: '#ffd34d', g: '#5fc987', b: '#6fb2ff', c: '#8fdcff', v: '#b58cf2', w: '#fff3e0', n: '#b9794a', k: '#6b5a78', t: '#f0c08a', s: '#c3cbe0' };
const ART = [
  ['Сердечко', '.r.r./rrrrr/rrrrr/.rrr./..r..'],
  ['Ёлочка', '..g../.ggg./.ggg./ggggg/..n..'],
  ['Грибок', '.rrr./rrrrr/..w../..w../.www.'],
  ['Кораблик', '..w../..ww./..www/bbbbb/bbbb.'],
  ['Подарок', '.rr..rr./..rrrr../yyyrryyy/yyyrryyy/.yyrryy./.yyrryy./.yyrryy.'],
  ['Котёнок', 'n......n/nn....nn/nnnnnnnn/n.nnnn.n/nnnnnnnn/nn.nn.nn/.nnnnnn./..nnnn..'],
  ['Рыбка', '..bbb..b/.bbbbb.b/b.bbbbbb/bbbbbbbb/.bbbbb.b/..bbb..b'],
  ['Снеговик', '..kkkk../.kkkkkk./..wwww../..wwww../.rrrrrr./.wwwwww./wwwwwwww/wwwwwwww/.wwwwww.'],
  ['Зонтик', '...rr.../..rrrr../.rrrrrr./rrrrrrrr/r.rnrr.r/...n..../...n.n../...nnn..'],
  ['Уточка', '...yyy..../..yy.yy.../oooyyyy.../..yyyyy.../...yyy...y/.yyyyyyyyy/yyyyyyyyyy/yyy..yyyy./.yyyyyyy../...o.o....'],
  ['Домик', '......nn../....rrnn../...rrrrn../..rrrrrr../.rrrrrrrr./rrrrrrrrrr/.tttttttt./.t..tt..t./.t..tt..t./.tttttt.t.'],
  ['Бабочка', '...k..k.../vv..kk..vv/vvvvkkvvvv/v.vvkkvv.v/vvvvkkvvvv/.vvvkkvvv./..ppkkpp../.pppkkppp./.p.pkkp.p./.pp....pp.'],
  ['Мороженое', '...rrrr.../..pppppp../.pppppppp./.p.pppp.p./pppppppppp/pppppppppp/.nnnnnnnn./..nnnnnn../..nnnnnn../...nnnn.../....nn....'],
  ['Колокольчик', '.rr.rr.rr./..rrrrrr../...yyyy.../..yyyyyy../..y.yy.y../.yy.yy.yy./.yyyyyyyy./yyyyyyyyyy/...oooo...'],
  ['Чашка какао', '..w..w..../.w..w...../..w..w..../rrrrrrr.../rrrrrrrrr./rr.r.rr..r/r.....r..r/rr...rrrr./rrr.rrr.../.rrrrr....'],
  ['Снежинка', '....c..../.c.ccc.c./.cc.c.cc./..ccccc../ccccccccc/..ccccc../.cc.c.cc./.c.ccc.c./....c....'],
  ['Подкова', '..yyyyyy../.yyyyyyyy./yy.yyyy.yy/yyy....yyy/yy......yy/y.y....y.y/yyy....yyy/yy......yy/yyyy..yyyy/yyyy..yyyy'],
  ['Сова', 'n..........n/nn..nnnn..nn/nnnnnnnnnnnn/nw..wnnw..wn/nw..wnnw..wn/nnwwnoonwwnn/.nnnnoonnnn./nnwwwwwwwwnn/n.wwwwwwww.n/nnwwwwwwwwnn/.nnwwwwwwnn./..oo....oo..'],
  ['Паровозик', '.....sss..../....sss...../...ss......./..kk....rrrr/..kk.y..r..r/.rrrrrr.r..r/rrrrrrrrrrrr/rr.rrrrrrrrr/rrrrrrrrrrrr/.kkk.kkk.kkk/.k.k.k.k.k.k/.kkk.kkk.kkk'],
  ['Кактус', '.....pp...../....pppp..../....gggg..../.g..gg.g..../gg..gggg..g./gg..g.gg..gg/ggggggggg.gg/.ggggg.ggggg/....ggggggg./..oooooooo../...oo..oo.../...oooooo...'],
  ['Зайчонок', '.ww......ww./.wpw....wpw./.wpw....wpw./.wpw....wpw./..www..www../..wwwwwwww../.wwwwwwwwww./.w.wwwwww.w./.wwwwppwwww./.ppwwwwwwpp./..www..www../...wwwwww...'],
  ['Ракета', '.....rr...../....rrrr..../....wwww..../...wwwwww.../...w....w.../...w....w.../...wwwwww.../..rwwwwwwr../rrrwwwwwwrrr/rr.rrrrrr.rr/r...oooo...r/....oooo..../.....yy.....'],
  ['Конёк', '.wwww......./.wbbw......./.bbbb......./..bbb......./..bbbb....../..bbb......./..bbbbbbb.../.bbbbbbbbb../.bbbbbbbbbb./...s....s.../...s....s..s/.sssssssssss'],
  ['Кит', '...c..c...../..c.cc.c..../....cc....../....cc....bb/..bbbbb..bbb/.bbbbbbb..bb/bbbbbbbbb.bb/b.bbbbbbbbbb/bbbbbbbbbbb./wwwwwbbbbbb./.wwwwwbbbb../..wwwwwbb...'],
  ['Лисёнок', 'oo...........oo/ooo.........ooo/okoo.......ooko/okkoo..o..ookko/ooooooooooooooo/ooooooooooooooo/oo..ooooooo..oo/oo..ooooooo..oo/wooooowwwooooow/wwwoowwwwwoowww/.wwwwwwwwwwwww./..wwwwwwwwwww../...wwwwkwwww.../....wwkkkww..../......www......'],
  ['Замок', '.......r......./.......r......./......vvv....../vv...vvvvv...vv/vvv..wwwww..vvv/www..w.w.w..www/w.w..wwwww..w.w/wwwwwwwwwwwwwww/wwwwwwwwwwwwwww/ww.wwwwwwwww.ww/ww.www...www.ww/wwwww.....wwwww/wwwww.....wwwww/w.www.....www.w/wwwww.....wwwww'],
  ['Парусник', '.......r......./.......rr....../.......n......./......wnw....../.....wwnww...../....www.www..../...wwww.wwww.../..wwwww.wwwww../.wwwwww.wwwwww./.......n......./nnnnnnnnnnnnnnn/.nnn.nnn.nnn.n./..nnnnnnnnnnn../bb.bbb.bbb.bbb./.bbb.bbb.bbb.bb'],
  ['Оленёнок', 'n..n.......n..n/nn.n.......n.nn/.nnn.......nnn./n.nn.......nn.n/nnnn.......nnnn/..nnn.....nnn../...nnnnnnnnn.../nn.nnnnnnnnn.nn/.nnnnnnnnnnnnn./..nn.nnnnn.nn../..nn.nnnnn.nn../...nnnnnnnnn.../...nttrrrttn.../....ttrrrtt..../.....ttttt.....'],
  ['Маяк', '.......r......./......rrr....../yyyyy.y.y.yyyyy/..yyy.y.y.yyy../......rrr....../.....rrrrr...../......www....../......w.w....../.....rrrrr...../.....rrrrr...../.....www.w...../....wwwwwww..../....rrr.rrr..../..gggg...gggg../bbbbbbbbbbbbbbb'],
  ['Праздничная ёлка', '.......y......./......yyy....../.......y......./......ggg....../.....gg.gg...../....grgggrg..../...gg.ggg.gg.../......ggg....../....ggggggg..../...gg.ggg.gg.../..gggggrggggg../.gg.ggg.ggg.gg./ggggygggggygggg/.......n......./.rr..nnnnn..rr.']
];
const clue = a => { const r = []; let n = 0; for (const c of a) if (c) n++; else if (n) { r.push(n); n = 0; } if (n) r.push(n); return r; };
// Что в строке известно наверняка: 1 закрашено, 0 пусто, -1 пока неясно
const sure = (n, cl, cur) => {
  const c1 = Array(n).fill(0), c0 = Array(n).fill(0), memo = new Map();
  const go = (i, k) => { const key = i * 40 + k; if (memo.has(key)) return memo.get(key); let ok = false;
    if (k === cl.length) { ok = !cur.some((c, j) => j >= i && c === 1); if (ok) for (let j = i; j < n; j++) c0[j] = 1; memo.set(key, ok); return ok; }
    for (let s = i; s + cl[k] <= n; s++) { const e = s + cl[k]; let g = cur[e] !== 1; for (let j = s; g && j < e; j++) if (cur[j] === 0) g = false; if (g && go(Math.min(n, e + 1), k + 1)) { ok = true; for (let j = i; j < s; j++) c0[j] = 1; for (let j = s; j < e; j++) c1[j] = 1; if (e < n) c0[e] = 1; } if (cur[s] === 1) break; }
    memo.set(key, ok); return ok; };
  go(0, 0); return cur.map((c, j) => c >= 0 ? c : c1[j] && !c0[j] ? 1 : c0[j] && !c1[j] ? 0 : -1);
};
const fair = B => { const H = B.length, W = B[0].length, R = B.map(clue), C = B[0].map((_, i) => clue(B.map(r => r[i]))), g = B.map(r => r.map(() => -1)); for (let ch = 1; ch;) { ch = 0; for (let y = 0; y < H; y++) sure(W, R[y], g[y]).forEach((v, i) => { if (v !== g[y][i]) { g[y][i] = v; ch = 1; } }); for (let i = 0; i < W; i++) sure(H, C[i], g.map(r => r[i])).forEach((v, y) => { if (v !== g[y][i]) { g[y][i] = v; ch = 1; } }); } return g.every(r => r.every(v => v >= 0)); };
const wild = n => { for (;;) { const h = Math.ceil(n / 2), k = pick(['r', 'g', 'b', 'v', 'o', 'c']), B = Array.from({ length: n }, () => { const a = Array.from({ length: h }, () => Math.random() < .62 ? 1 : 0); return [...a, ...[...a].reverse().slice(n % 2)]; }); if (B.every(r => r.some(Boolean)) && B[0].every((_, i) => B.some(r => r[i])) && fair(B)) return ['Узор', B.map(r => r.map(c => c ? k : '.').join('')).join('/')]; } };
Games.add('nono', {
  show: 2600, // картинку успевают рассмотреть
  endless: { board: 1, c: 1.5, sec: 150, t: 34, d: .985, how: 'узор за узором на время. Каждый собранный узор прибавляет секунды.' },
  how: 'Числа говорят, сколько клеток подряд закрашено в строке и в столбце. Закрась их все, и появится картинка. Крестиком отмечай пустые клетки.',
  run(x) {
    const [name, src] = x.endless ? wild(Math.min(10, 4 + Math.ceil(x.lvl * .6))) : ART[(x.n - 1) % ART.length], G = src.split('/').map(r => [...r]), H = G.length, W = G[0].length, S0 = G.map(r => r.map(c => c === '.' ? 0 : 1)), R = S0.map(clue), C = S0[0].map((_, i) => clue(S0.map(r => r[i]))), c = Math.min(74, 500 / Math.max(H, W)), lw = Math.max(...R.map(a => a.length)) * Math.max(17, c * .42) + 26, th = Math.max(...C.map(a => a.length)) * 21 + 20, X0 = lw + 10, Y0 = th + 10, v = x.scene(Math.max(560, W * c + X0 + 30), H * c + Y0 + 74, 'room'), DX = (Math.max(560, W * c + X0 + 30) - W * c - X0 - 30) / 2, PX = i => DX + X0 + (i + .5) * c, PY = j => Y0 + (j + .5) * c;
    const M = S0.map(r => r.map(() => 0)), A = S0.map(r => r.map(() => 0)), need = S0.flat().filter(Boolean).length; let L = x.endless ? 3 : x.hi > .6 ? 2 : 3, left = need, mode = 1, drag = null, hov = null, fin = 0; x.lim(150 + need * 2.4 - x.hi * 70);
    const inf = () => x.info(`${hearts(Math.max(0, L))} Осталось: ${left}`); inf();
    const b = bar(x, '<button class="btn g f on">Закрашивать</button><button class="btn g k">Ставить крестики</button>'), set = m => { mode = m; $('.f', b).classList.toggle('on', m === 1); $('.k', b).classList.toggle('on', m === 2); }; $('.f', b).onclick = () => { set(1); Sound.play('tap'); }; $('.k', b).onclick = () => { set(2); Sound.play('tap'); };
    x.on(window, 'keydown', e => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); set(3 - mode); } }); x.on($('#game'), 'contextmenu', e => e.preventDefault());
    const at = p => { const i = Math.floor((p.x - DX - X0) / c), j = Math.floor((p.y - Y0) / c); return i < 0 || j < 0 || i >= W || j >= H ? null : [i, j]; }, full = (k, row) => row ? S0[k].every((s, i) => !s || M[k][i] === 1) : S0.every((r, j) => !r[k] || M[j][k] === 1);
    // Собранная строка сама закрывает пустые клетки крестиками
    const shut = (i, j) => { if (full(j, 1)) S0[j].forEach((s, q) => { if (!s) M[j][q] = 2; }); if (full(i, 0)) S0.forEach((r, q) => { if (!r[i]) M[q][i] = 2; }); };
    const put = (i, j, m) => { if (x.over || M[j][i] === m) return; if (m === 1) { if (M[j][i]) return; if (S0[j][i]) { M[j][i] = 1; A[j][i] = .01; left--; Sound.tone(392 * 2 ** ([0, 2, 4, 7, 9][(need - left) % 5] / 12), .16, 'sine', .07); shut(i, j); inf(); if (!left) { fin = .001; v.pop(name + '!', PX((W - 1) / 2), PY(0) - 10); x.win(L * 4, need); } } else { M[j][i] = 2; A[j][i] = -1; L--; drag = null; v.shake = .25; Sound.play('bad'); inf(); if (L <= 0) x.lose('Слишком много ошибок'); } } else if (M[j][i] !== 1) { M[j][i] = m; Sound.play('tap'); } };
    const step = q => { if (!drag || !q) return; const [i, j] = q; if (drag.i === i && drag.j === j) return; const n = Math.max(Math.abs(i - drag.i), Math.abs(j - drag.j)); for (let k = 1; k <= n && drag; k++) put(Math.round(drag.i + (i - drag.i) * k / n), Math.round(drag.j + (j - drag.j) * k / n), drag.m); if (drag) { drag.i = i; drag.j = j; } };
    v.down((p, e) => { const q = at(p); if (!q) return; const [i, j] = q, m = e?.button === 2 ? 2 : mode, was = M[j][i]; if (was === 1) return; const to = was === 2 ? m === 1 ? 0 : 0 : m; drag = { i, j, m: to }; put(i, j, to); }); v.move(p => { hov = at(p); $('#game').style.cursor = hov ? 'pointer' : ''; step(hov); }); x.on(window, 'pointerup', () => drag = null);
    x.peek = () => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (S0[j][i] && !M[j][i]) return { X: PX(i), Y: PY(j) }; return null; };
    R.forEach((a, j) => v.label('r' + j, a.join(' '), DX + X0 - 14 - a.join(' ').length * 4.2, PY(j), 'nn')); C.forEach((a, i) => v.label('c' + i, a.join('\n'), PX(i), Y0 - 8 - a.length * 10, 'nn v'));
    const cols = r => Object.keys(NC).filter(k => r.some(q => q.includes(k))), use = cols(G);
    x.loop((dt, t) => { if (fin) fin = Math.min(1.6, fin + dt * 1.6); v.box(DX + X0 - 12, Y0 - 12, W * c + 24, H * c + 24, { d: .3, z: -.42, c: '#cf935f', r: 14 }); v.box(DX + X0 - 4, Y0 - 4, W * c + 8, H * c + 8, { d: .2, z: -.32, c: '#fbe9cf', r: 6 });
      for (let i = 5; i < W; i += 5) v.box(DX + X0 + i * c - 1.5, Y0, 3, H * c, { d: .06, z: -.17, c: '#d8a878', r: 1 }); for (let j = 5; j < H; j += 5) v.box(DX + X0, Y0 + j * c - 1.5, W * c, 3, { d: .06, z: -.17, c: '#d8a878', r: 1 });
      const E1 = [], X1 = [], F = {}; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const m = M[j][i], h = hov && hov[0] === i && hov[1] === j, a = A[j][i]; if (a > 0) A[j][i] = Math.min(1, a + dt * 6); else if (a < 0) A[j][i] = Math.min(0, a + dt * 1.6);
        if (m === 1) { const on = fin * (W + H) > i + j + 1, k = on ? G[j][i] : '', w = fin ? Math.max(0, 1 - Math.abs(fin * (W + H) - i - j - 1) / 3) : 0, s = A[j][i]; (F[k] ||= []).push([PX(i), PY(j), .02 + w * .5, (s < 1 ? s * (1.35 - .35 * s) : 1) + w * .12]); }
        else { E1.push([PX(i), PY(j), -.14, h ? 1.05 : 1]); if (m === 2 && !fin) X1.push([PX(i), PY(j), -.02, 1 - Math.min(0, a) * .8, a < 0 ? 1 : 0]); } }
      const z = c - 4; v.many('e', z, z, { d: .12, r: 8, c: '#fff8ea' }, E1); v.many('f', z, z, { d: .44, r: 10, c: '#8d7bd6' }, F[''] || []); for (const k of use) v.many('f' + k, z, z, { d: .44, r: 10, c: NC[k] }, F[k] || []);
      for (const s of [1, -1]) { v.many('x' + s, z * .62, Math.max(3, z * .1), { d: .06, r: 2, c: '#c9a58a', rz: s * Math.PI / 4 }, X1.filter(q => !q[4])); v.many('y' + s, z * .7, Math.max(4, z * .14), { d: .1, r: 2, c: '#ff5f7f', rz: s * Math.PI / 4 }, X1.filter(q => q[4])); }
      R.forEach((_, j) => v.lab['r' + j].e.className = 'lab nn' + (full(j, 1) ? ' ok' : hov?.[1] === j ? ' hv' : '')); C.forEach((_, i) => v.lab['c' + i].e.className = 'lab nn v' + (full(i, 0) ? ' ok' : hov?.[0] === i ? ' hv' : '')); });
  }
});

// ---------- солнечный зайчик: зеркальца ведут лучи к цветам ----------
const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], turn = (d, m) => m ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; // m = 1 зеркало «/», 0 зеркало «\»
const RAY = ['#ffd34d', '#ff7f9f', '#6fc8ff'];
const beams = (W, H, nc, len, extra) => { for (let tr = 0; ; tr++) {
  const mir = new Map(), pass = new Map(), suns = []; let good = true;
  for (let k = 0; k < nc && good; k++) { good = false; for (let a = 0; a < 40 && !good; a++) { const side = rint(0, 3), d0 = [0, 1, 2, 3][side]; let X = d0 === 0 ? -1 : d0 === 2 ? W : rint(0, W - 1), Y = d0 === 1 ? -1 : d0 === 3 ? H : rint(0, H - 1), d = d0; if (suns.some(s => s.X === X && s.Y === Y)) continue; const s = { X, Y, d, k }, add = new Map(), cells = []; let n = 0, last = -1, bad = 0;
      for (let g = 0; g < 90; g++) { X += D4[d][0]; Y += D4[d][1]; if (X < 0 || Y < 0 || X >= W || Y >= H) break; const i = Y * W + X, was = mir.get(i) ?? add.get(i); if (was !== undefined) { d = turn(d, was); n++; last = cells.length; cells.push([i, 1]); continue; } const free = !pass.has(i) && !cells.some(c => c[0] === i); if (free && n < len + 1 && cells.length && Math.random() < .42) { const ok = [0, 1].filter(m => { const e = turn(d, m), nx = X + D4[e][0] * 2, ny = Y + D4[e][1] * 2; return nx >= 0 && ny >= 0 && nx < W && ny < H; }); if (ok.length) { const m = pick(ok); add.set(i, m); d = turn(d, m); n++; last = cells.length; cells.push([i, 1]); continue; } } cells.push([i, 0]); if (g === 89) bad = 1; }
      const tail = cells.slice(last + 1).filter(c => !c[1] && !pass.has(c[0]) && cells.filter(q => q[0] === c[0]).length === 1); if (bad || n < len || !tail.length) continue; good = true; add.forEach((m, i) => mir.set(i, m)); const mid = cells.slice(0, last).filter(c => !c[1] && !pass.has(c[0]) && cells.filter(q => q[0] === c[0]).length === 1); s.f = [pick(tail)[0]]; if (mid.length && len > 3) s.f.push(pick(mid)[0]); cells.forEach(c => { if (!c[1]) pass.set(c[0], k); }); suns.push(s); } }
  if (!good) { if (tr > 60) len = Math.max(2, len - 1), tr = 0; continue; }
  const fl = suns.flatMap(s => s.f.map(i => ({ i, k: s.k }))), sol = new Map(mir), free = shuffle([...Array(W * H).keys()].filter(i => !mir.has(i) && !pass.has(i))); if (new Set(fl.map(f => f.i)).size < fl.length) continue; free.slice(0, extra).forEach(i => mir.set(i, rint(0, 1))); const rock = free.slice(extra, extra + Math.floor(extra / 2)); return { mir, sol, suns, fl, rock: new Set(rock) }; } };
Games.add('beam', {
  endless: { board: 1, c: 1, sec: 75, t: 11, d: .985, how: 'полянка за полянкой на время. Каждая залитая светом прибавляет секунды.' },
  how: 'Поворачивай зеркальца щелчком, чтобы солнечные лучи добрались до всех цветов. Цветку нужен луч его цвета.',
  run(x) {
    const l = x.lvl, W = Math.min(8, 5 + Math.floor(l / 3)) + Math.round(x.hi * 2), H = Math.min(6, 4 + Math.floor(l / 4)) + (x.hi > .5 ? 1 : 0), nc = l < 3 ? 1 : l < 8 ? 2 : 2 + (x.hi > .3 || x.endless && l > 10 ? 1 : 0), Q = beams(W, H, nc, Math.min(6, 2 + Math.floor(l / 3)) + Math.round(x.hi * 2), 1 + Math.floor(l / 2) + Math.round(x.hi * 5)), c = Math.min(96, 540 / H), v = x.scene((W + 2) * c + 20, (H + 2) * c + 20, 'air'), P = (X, Y) => [10 + (X + 1.5) * c, 10 + (Y + 1.5) * c], T = new Map(); let hov = -1, seg = [], lit = new Set(), moves = 0;
    const trace = () => { seg = []; lit = new Set(); for (const s of Q.suns) { let X = s.X, Y = s.Y, d = s.d, a = [X, Y]; for (let g = 0; g < 200; g++) { X += D4[d][0]; Y += D4[d][1]; const out = X < 0 || Y < 0 || X >= W || Y >= H, i = Y * W + X; if (out || Q.rock.has(i)) { seg.push([a, out ? [X - D4[d][0] * .45, Y - D4[d][1] * .45] : [X - D4[d][0] * .4, Y - D4[d][1] * .4], s.k]); break; } const f = Q.fl.find(f => f.i === i && f.k === s.k); if (f) lit.add(f); if (Q.mir.has(i)) { seg.push([a, [X, Y], s.k]); a = [X, Y]; d = turn(d, Q.mir.get(i)); } } } x.info(`Цветов со светом: ${lit.size} из ${Q.fl.length}`); };
    do { for (const i of Q.mir.keys()) Q.mir.set(i, rint(0, 1)); trace(); } while (lit.size >= Math.max(1, Q.fl.length - 1)); Q.mir.forEach((m, i) => T.set(i, { a: m ? 1 : 0 })); Q.fl.forEach(f => f.o = 0); x.lim(120 - x.hi * 40);
    const at = p => { const X = Math.floor((p.x - 10) / c) - 1, Y = Math.floor((p.y - 10) / c) - 1; return X < 0 || Y < 0 || X >= W || Y >= H ? -1 : Y * W + X; };
    x.peek = () => { for (const [i, m] of Q.sol) if (Q.mir.get(i) !== m) { const p = P(i % W, Math.floor(i / W)); return { X: p[0], Y: p[1] }; } return null; };
    v.move(p => { hov = at(p); $('#game').style.cursor = Q.mir.has(hov) ? 'pointer' : ''; }); v.down(p => { const i = at(p); if (!Q.mir.has(i) || x.over) return; const was = lit.size; Q.mir.set(i, 1 - Q.mir.get(i)); moves++; trace(); Sound.play('tap'); if (lit.size > was) Sound.tone(523 * 2 ** ([0, 4, 7, 12, 16, 19][lit.size % 6] / 12), .4, 'sine', .1); if (lit.size === Q.fl.length) { Q.fl.forEach((f, k) => x.after(k * 90, () => v.spark(...P(f.i % W, Math.floor(f.i / W)), 14, RAY[f.k], .8))); x.win(Math.max(0, Q.sol.size * 3 - moves), Q.fl.length); } });
    const tiles = [[], []]; for (let i = 0; i < W * H; i++) tiles[(i % W + Math.floor(i / W)) % 2].push([...P(i % W, Math.floor(i / W)), -.3, 1]);
    x.loop((dt, t) => { v.box(10 + c - 12, 10 + c - 12, W * c + 24, H * c + 24, { d: .3, z: -.48, c: '#8a6a4f', r: 18 }); v.many('t0', c - 4, c - 4, { d: .3, r: 14, c: '#7fcf8b' }, tiles[0]); v.many('t1', c - 4, c - 4, { d: .3, r: 14, c: '#93dc9c' }, tiles[1]);
      for (const i of Q.rock) v.put('p_pebble', ...P(i % W, Math.floor(i / W)), c * .62, { z: .05, r: i }); for (const s of Q.suns) v.put('p_sunny|' + RAY[s.k], ...P(s.X, s.Y), c * .74, { z: .2, r: t * .4 });
      Q.mir.forEach((m, i) => { const q = T.get(i), [X, Y] = P(i % W, Math.floor(i / W)); q.a = ez(q.a, m, dt * 16); v.put('p_mirror', X, Y, c * (hov === i ? .92 : .86), { z: .18, r: (q.a - .5) * Math.PI / 2 }); });
      seg.forEach(([a, b, k], n) => { const A = P(...a), B = P(...b), o = (k - 1) * .05; v.line(A, B, c * .05, RAY[k], .24 + o, .24 + o, 1.6); if (Math.random() < dt * .8) { const u = Math.random(); v.spark(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, 1, RAY[k], .5, .2); } });
      Q.fl.forEach((f, n) => { f.o = ez(f.o, lit.has(f) ? 1 : 0, dt * 7); v.put(`p_bloom|${RAY[f.k]}`, ...P(f.i % W, Math.floor(f.i / W)), c * (.46 + f.o * .26), { z: .12, r: Math.sin(t * 1.6 + n) * .1 + f.o * .3 }); }); });
  }
});

// ---------- созвездия: одной линией, не проходя по ней дважды ----------
const SKY = ['Сонный котик', 'Большая варежка', 'Чайник бабушки', 'Лунная улитка', 'Две свечи', 'Хвост кометы', 'Пряничный ключик', 'Зимний ёжик', 'Кораблик надежды', 'Тёплый носок', 'Летящий гусь', 'Корона совы', 'Мамин кренделёк', 'Снежный мостик'];
const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < -1 && o(c, d, a) * o(c, d, b) < -1; };
const gap = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], u = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y), 0, 1); return Math.hypot(p[0] - a[0] - x * u, p[1] - a[1] - y * u); };
const starmap = (n, m) => { let best = null; for (let tr = 0; tr < 260; tr++) { const cw = n > 11 ? 5 : n > 7 ? 4 : 3, ch = Math.ceil(n / cw) + (n > 5 ? 1 : 0), cells = shuffle([...Array(cw * ch).keys()]).slice(0, n), sx = 800 / cw, sy = 440 / ch, P = cells.map(i => [50 + (i % cw + .5) * sx + rnd(-.24, .24) * sx, 46 + (Math.floor(i / cw) + .5) * sy + rnd(-.2, .2) * sy]), E = [], key = new Set(), ok = (a, b) => a !== b && !key.has(Math.min(a, b) * 50 + Math.max(a, b)) && Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) < 380 && !P.some((p, i) => i !== a && i !== b && gap(p, P[a], P[b]) < 34) && !E.some(([c, d]) => cross(P[a], P[b], P[c], P[d])); let at = rint(0, n - 1); const path = [at]; while (E.length < m) { const o = P.map((_, i) => i).filter(i => ok(at, i)); if (!o.length) break; const nw = o.filter(i => !path.includes(i)), to = pick(nw.length && Math.random() < .55 ? nw : o); E.push([at, to]); key.add(Math.min(at, to) * 50 + Math.max(at, to)); path.push(at = to); } const all = new Set(path).size === n; if (!best || (all ? 100 : 0) + E.length > best.q) best = { P, E, path, q: (all ? 100 : 0) + E.length }; if (all && E.length === m) break; } const u = [...new Set(best.path)], ix = i => u.indexOf(i); return { P: u.map(i => best.P[i]), E: best.E.map(e => e.map(ix)), path: best.path.map(ix) }; };
Games.add('stars', {
  show: 1800,
  endless: { board: 1, c: 1, sec: 75, t: 12, d: .985, how: 'созвездие за созвездием на время. Каждое нарисованное прибавляет секунды.' },
  how: 'Нарисуй созвездие одной линией: веди от звезды к звезде и не проходи по одной дорожке дважды. По дорожке со стрелкой можно только в её сторону.',
  run(x) {
    const l = x.lvl, m = Math.min(15, 4 + l) + Math.round(x.hi * 12), Q = starmap(Math.min(9, 4 + Math.floor(l / 2)) + Math.round(x.hi * 5), m), v = x.scene(900, 560, 'night'), one = new Set(x.hi > .15 || x.endless && l > 7 ? shuffle(Q.E.map((_, i) => i)).slice(0, Math.max(1, Math.round(Q.E.length * (x.endless ? .2 : x.hi * .35)))) : []); let path = [], done = new Map(), hov = -1, ms = { x: 0, y: 0 }, hold = false, stuck = 0, fin = 0; x.lim(150 - x.hi * 45);
    const inf = () => x.info(`Дорожек: ${done.size} из ${Q.E.length}`), way = (a, b) => Q.E.findIndex(([p, q], i) => !done.has(i) && (p === a && q === b || p === b && q === a && !one.has(i))); inf();
    const bk = () => { if (x.over || !path.length) return; path.pop(); const e = [...done.keys()].at(-1); if (path.length && e !== undefined) done.delete(e); stuck = 0; Sound.play('tap'); inf(); }, zero = () => { if (x.over) return; path = []; done.clear(); stuck = 0; Sound.play('tap'); inf(); }; const b = bar(x, '<button class="btn g u">Шаг назад</button><button class="btn g r">Сначала</button>'); $('.u', b).onclick = bk; $('.r', b).onclick = zero;
    const at = p => { let k = -1, d = 46; Q.P.forEach((q, i) => { const r = Math.hypot(q[0] - p.x, q[1] - p.y); if (r < d) { d = r; k = i; } }); return k; };
    const step = i => { if (i < 0 || x.over) return false; const a = path.at(-1); if (a === undefined) { path = [i]; Sound.play('tap'); return true; } if (a === i) return true; const e = way(a, i); if (e < 0) return false; done.set(e, 0); path.push(i); Sound.tone(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][done.size % 8] / 12), .3, 'sine', .09); v.spark(...Q.P[i], 8, '#ffe9a0', .4); inf(); if (done.size === Q.E.length) { fin = .01; v.pop(pick(SKY), 450, 70); Q.P.forEach((p, k) => x.after(k * 60, () => v.spark(...p, 14, '#ffe08a', .5))); x.win(10, Q.E.length); } else if (!Q.P.some((_, j) => j !== i && way(i, j) >= 0)) { stuck = 1; Sound.play('bad'); } return true; };
    v.down(p => { hold = true; const i = at(p); if (i < 0) return; if (path.length > 1 && path.at(-2) === i && way(path.at(-1), i) < 0) return bk(); if (!step(i) && done.size === 0) { path = [i]; Sound.play('tap'); } }); v.move(p => { ms = p; hov = at(p); $('#game').style.cursor = hov >= 0 ? 'pointer' : ''; if (hold && hov >= 0 && hov !== path.at(-1)) step(hov); }); x.on(window, 'pointerup', () => hold = false);
    x.peek = () => { const i = Q.path[path.length]; return i === undefined ? null : { X: Q.P[i][0], Y: Q.P[i][1] }; };
    x.loop((dt, t) => { if (fin) fin += dt; Q.E.forEach(([a, b], i) => { const A = Q.P[a], B = Q.P[b], on = done.has(i), L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (on) done.set(i, Math.min(1, done.get(i) + dt * 5)); v.line(A, B, on ? 5 : 3.4, on ? '#ffd86b' : '#cfd2ff', on ? .02 : -.05, on ? .02 : -.05, on ? 1.4 : .35); if (one.has(i)) { const r = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), k = .5; v.put('p_dart|' + (on ? '#ffd86b' : '#c9ccff'), A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, 30, { z: .12, r }); } });
      const h = path.at(-1); if (h !== undefined && !fin && ms) { const a = Q.P[h]; if (Math.hypot(ms.x - a[0], ms.y - a[1]) > 24) v.line(a, [ms.x, ms.y], 2.4, stuck ? '#ff7f9f' : '#fff3c4', .05, .05, .8); }
      Q.P.forEach((p, i) => { const vis = path.includes(i), nx = h !== undefined && h !== i && way(h, i) >= 0; v.put('p_star', p[0], p[1], (vis ? 50 : 38) + (hov === i ? 8 : 0) + (nx ? Math.sin(t * 6) * 4 + 4 : 0) + (i === h ? 8 : 0) + (fin ? Math.sin(fin * 9 + i) * 6 : 0), { z: .2, r: Math.sin(t + i) * .15 }); }); if (stuck) v.label('st', 'Тупик. Шаг назад или сначала', 450, 40, 'cap'); else v.unlabel(/^st$/); });
  }
});
}
