// Подвижные игры на холсте 820×540: мышь, трекпад, палец и клавиатура
const sky = (v, a = '#cfe8f7', b = '#fdeef0') => { const q = v.g.createLinearGradient(0, 0, 0, v.H); q.addColorStop(0, a); q.addColorStop(1, b); v.g.fillStyle = q; v.g.fillRect(0, 0, v.W, v.H); };
const hills = (v, off = 0, y = 470) => { const g = v.g; g.fillStyle = '#e3eff6'; for (let i = -1; i < 5; i++) { g.beginPath(); g.ellipse(i * 260 + 130 - (off * .3 % 260), y + 20, 190, 100, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.fillRect(0, y, v.W, v.H - y); };
const pic = id => { const i = new Image(); i.src = itemURI(id); return i; };
const lives = n => n > 0 ? '❤️'.repeat(n) : '💔';

Games.add('match3', {
  how: 'Меняй соседние сладости местами: клик по одной, потом по соседней, или просто потяни. Три в ряд лопаются.', goal: l => 450 + l * 50, goalText: g => `${g} очков за 22 хода`,
  run(x) {
    const N7 = 8, SZ = 64, E = ['🍓', '🍋', '🫐', '🍬', '🍀', '🍊'], v = x.canvas(540, 540), ox = 14, oy = 14; let b = [], sel = null, busy = false, moves = 22, parts = [], idle = 0, hint = null;
    const K = l => Math.min(6, x.lvl < 3 ? 5 : 6), mk = (r, c, y) => ({ k: rint(0, K() - 1), x: c, y: y ?? r, s: 1 }), at = (r, c) => b[r]?.[c]?.k;
    const matches = () => { const m = new Set(); for (let r = 0; r < N7; r++) for (let c = 0; c < N7; c++) { const k = at(r, c); if (k == null) continue; if (k === at(r, c + 1) && k === at(r, c + 2)) [0, 1, 2].forEach(i => m.add(r * N7 + c + i)); if (k === at(r + 1, c) && k === at(r + 2, c)) [0, 1, 2].forEach(i => m.add((r + i) * N7 + c)); } return m; };
    const swap = (p, q) => { const t = b[p.r][p.c]; b[p.r][p.c] = b[q.r][q.c]; b[q.r][q.c] = t; };
    const move = () => { for (let r = 0; r < N7; r++) for (let c = 0; c < N7; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const p = { r, c }, q = { r: r + dr, c: c + dc }; if (q.r >= N7 || q.c >= N7) continue; swap(p, q); const ok = matches().size; swap(p, q); if (ok) return [p, q]; } return null; };
    const fill = () => { do { b = Array.from({ length: N7 }, (_, r) => Array.from({ length: N7 }, (_, c) => mk(r, c, r - 9))); } while (matches().size || !move()); }; fill();
    const settle = async () => { let combo = 0, m; while ((m = matches()).size) { combo++; await x.wait(170); let n = 0; m.forEach(i => { const r = Math.floor(i / N7), c = i % N7; parts.push({ x: ox + c * SZ + 32, y: oy + r * SZ + 32, t: 0, k: b[r][c].k }); b[r][c] = null; n++; }); Sound.play('pop'); if (combo > 1) Sound.play('good'); const pts = n * 6 * Math.min(4, combo); parts.push({ txt: '+' + pts, x: 270, y: 240, t: 0 });
      for (let c = 0; c < N7; c++) { let w = N7 - 1; for (let r = N7 - 1; r >= 0; r--) if (b[r][c]) { const q = b[r][c]; b[r][c] = null; b[w--][c] = q; } let h = 1; for (; w >= 0; w--) b[w][c] = mk(w, c, -h++); }
      await x.wait(330); x.add(pts); if (x.over) return; } if (!move()) { UI.toast('Ходов нет, перемешиваю'); fill(); await x.wait(400); } };
    const go = async (p, q) => { if (busy || x.over) return; busy = true; sel = null; hint = null; idle = 0; swap(p, q); Sound.play('tap'); await x.wait(190); if (!matches().size) { swap(p, q); Sound.play('bad'); await x.wait(160); } else { moves--; await settle(); if (!x.over && moves <= 0) return x.lose('Ходы закончились'); } busy = false; };
    const cell = p => { const c = Math.floor((p.x - ox) / SZ), r = Math.floor((p.y - oy) / SZ); return r >= 0 && c >= 0 && r < N7 && c < N7 ? { r, c } : null; }, near = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1; let drag = null;
    v.down(p => { const q = cell(p); if (!q || busy) return; if (sel && near(sel, q)) return go(sel, q); sel = q; drag = q; }); v.move(p => { if (!drag || busy) return; const q = cell(p); if (q && near(drag, q)) { const d = drag; drag = null; go(d, q); } }); x.on(window, 'pointerup', () => drag = null);
    x.loop((dt, t) => { idle += dt; if (idle > 7 && !hint && !busy) hint = move(); x.info(`Ходов: ${moves}`); const g = v.g; g.fillStyle = '#f9dfe5'; g.fillRect(0, 0, 540, 540); for (let r = 0; r < N7; r++) for (let c = 0; c < N7; c++) { v.rr(ox + c * SZ + 2, oy + r * SZ + 2, 60, 60, 15, (r + c) % 2 ? '#fff8f4' : '#fff'); }
      if (sel) { g.strokeStyle = '#d9486e'; g.lineWidth = 4; g.strokeRect(ox + sel.c * SZ + 4, oy + sel.r * SZ + 4, 56, 56); }
      for (let r = 0; r < N7; r++) for (let c = 0; c < N7; c++) { const q = b[r][c]; if (!q) continue; q.x += (c - q.x) * Math.min(1, dt * 14); q.y += (r - q.y) * Math.min(1, dt * 11); const hi = hint?.some(h => h.r === r && h.c === c); v.em(E[q.k], ox + q.x * SZ + 32, oy + q.y * SZ + 32, hi ? 44 + Math.sin(t * 8) * 5 : 42); }
      parts = parts.filter(p => (p.t += dt) < .8); for (const p of parts) { g.globalAlpha = 1 - p.t / .8; if (p.txt) v.txt(p.txt, p.x, p.y - p.t * 60, 46, '#d9486e'); else v.em(E[p.k], p.x, p.y - p.t * 25, 42 + p.t * 50); g.globalAlpha = 1; } });
  }
});

Games.add('catch', {
  how: 'Двигай корзинку мышкой или стрелками. Лови подарки и вкусности, а от льдинок уворачивайся.', goal: l => 20 + l * 3,
  run(x) {
    const v = x.canvas(), h = x.hero(), k = x.keys(); let px = 410, tx = 410, L = 3, it = [], sp = 0, hurt = 0; v.move(p => tx = p.x); v.down(p => tx = p.x);
    x.loop((dt, t) => { if (k.x) tx = clamp(px + k.x * 90, 40, 780); px += (clamp(tx, 40, 780) - px) * Math.min(1, dt * 12); hurt -= dt; if ((sp -= dt) < 0) { sp = Math.max(.34, .72 - x.lvl * .02 - x.score * .004); const bad = Math.random() < .2; it.push({ x: rnd(40, 780), y: -30, v: rnd(150, 230) + x.lvl * 7, e: bad ? '🧊' : pick(['🎁', '🎁', '🍊', '🍪', '🍬', '🧸']), bad, r: rnd(0, 6) }); }
      sky(v); hills(v); if (hurt > 0) v.g.globalAlpha = .5 + Math.sin(t * 40) * .3; v.who(h, px - 48, 382, 96); v.g.globalAlpha = 1; v.em('🧺', px, 470, 64);
      it = it.filter(i => { i.y += i.v * dt; v.em(i.e, i.x, i.y, 42, Math.sin(t * 2 + i.r) * .3); if (i.y > 425 && i.y < 485 && Math.abs(i.x - px) < 52) { if (i.bad) { if (hurt <= 0) { L--; hurt = 1; Sound.play('bad'); if (!L) x.lose(); } } else { Sound.play('pop'); x.add(1); } return false; } return i.y < 520; }); x.info(lives(L)); });
  }
});

Games.add('snake', {
  how: 'Води утёнка стрелками (или свайпом), собирай мандарины, и за ним выстроится целый паровозик. Главное, не врезаться в свой хвост.', goal: l => 9 + l * 2,
  run(x) {
    const v = x.canvas(800, 520), C0 = 40, W = 20, H = 13, D = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }, T = ['🐭', '🐰', '🐱', '🐻', '🦊', '🐼', '🐶', '🐸']; let s = [[6, 6], [5, 6], [4, 6]], d = [1, 0], q = [], f, ac = 0, L = 3, safe = 0;
    const food = () => { do f = [rint(0, W - 1), rint(0, H - 1)]; while (s.some(a => a[0] === f[0] && a[1] === f[1])); }; food(); const turn = n => { const l = q.at(-1) || d; if (n && (n[0] !== -l[0] || n[1] !== -l[1]) && (n[0] !== l[0] || n[1] !== l[1]) && q.length < 2) q.push(n); };
    x.on(window, 'keydown', e => { if (D[e.code]) { e.preventDefault(); turn(D[e.code]); } }); let p0; v.down(p => p0 = p); v.move(p => { if (!p0) return; const dx = p.x - p0.x, dy = p.y - p0.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 28) { turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); p0 = p; } }); x.on(window, 'pointerup', () => p0 = null);
    x.loop((dt, t) => { ac += dt; safe -= dt; const st = Math.max(.1, .185 - x.lvl * .005); if (ac > st) { ac = 0; if (q.length) d = q.shift(); const n = [(s[0][0] + d[0] + W) % W, (s[0][1] + d[1] + H) % H]; if (safe <= 0 && s.slice(0, -1).some(a => a[0] === n[0] && a[1] === n[1])) { Sound.play('bad'); L--; safe = 1.5; if (!L) return x.lose(); } s.unshift(n); if (n[0] === f[0] && n[1] === f[1]) { Sound.play('pop'); x.add(1); food(); } else s.pop(); }
      for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { v.g.fillStyle = (i + j) % 2 ? '#dcefd0' : '#e6f5dc'; v.g.fillRect(i * C0, j * C0, C0, C0); } v.em('🍊', f[0] * C0 + 20, f[1] * C0 + 20, 32 + Math.sin(t * 5) * 3); if (safe > 0) v.g.globalAlpha = .55; for (let i = s.length - 1; i >= 0; i--) v.em(i ? T[(i - 1) % T.length] : '🐥', s[i][0] * C0 + 20, s[i][1] * C0 + 20, i ? 30 : 38); v.g.globalAlpha = 1; x.info(lives(L)); });
  }
});

Games.add('jump', {
  how: 'Прыгай по облакам всё выше! Веди мышкой или стрелками влево и вправо. Пружинки подбрасывают.', goal: l => 60 + l * 10, goalText: g => `подняться на ${g} м`,
  run(x) {
    const v = x.canvas(560, 560), h = x.hero(), k = x.keys(); let px = 280, tx = 280, py = 440, vy = -620, cam = 0, top = 0, L = 3, pl = [{ x: 280, y: 500, w: 160 }], hi = 500, best = 0; v.move(p => tx = p.x); v.down(p => tx = p.x);
    const gen = () => { while (hi > cam - 120) { hi -= rnd(64, 92 + Math.min(28, x.lvl * 3)); pl.push({ x: rnd(70, 490), y: hi, w: rnd(84, 116), m: Math.random() < .13 + x.lvl * .015 ? rnd(40, 80) : 0, s: Math.random() < .1, p: rnd(0, 6) }); } };
    x.loop((dt, t) => { gen(); if (k.x) tx = clamp(px + k.x * 100, 20, 540); px += clamp((tx - px) * 9, -480, 480) * dt; vy += 1250 * dt; const old = py; py += vy * dt; for (const p of pl) { p.cx = p.x + (p.m ? Math.sin(t * 1.4 + p.p) * p.m : 0); if (vy > 0 && old <= p.y && py >= p.y && Math.abs(px - p.cx) < p.w / 2 + 18) { py = p.y; vy = p.s ? -960 : -620; Sound.play('jump'); } }
      cam = Math.min(cam, py - 260); pl = pl.filter(p => p.y < cam + 640); if (py > cam + 620) { L--; Sound.play('bad'); if (!L) return x.lose('Мягкая посадка!'); const p = pl.reduce((a, b) => b.y > a.y && b.y < cam + 520 ? b : a, pl.find(q => q.y < cam + 520) || pl[0]); px = tx = p.x; p.m = 0; py = p.y - 10; vy = -700; }
      const m = Math.floor((440 - py) / 45); if (m > best) { best = m; x.set(m); } sky(v, '#bcdcf5', '#f9e4ee'); for (let i = 0; i < 14; i++) v.em('✨', (i * 97) % 560, ((i * 173 - cam * .3) % 600 + 600) % 600 - 20, 13);
      for (const p of pl) { const y = p.y - cam; v.rr(p.cx - p.w / 2, y, p.w, 22, 11, '#fff'); v.g.beginPath(); v.g.arc(p.cx - p.w * .2, y + 4, 14, Math.PI, 0); v.g.arc(p.cx + p.w * .12, y + 4, 18, Math.PI, 0); v.g.fill(); if (p.s) v.em('🎀', p.cx, y - 14, 30); } v.g.save(); v.g.translate(px, py - cam); if (tx < px - 4) v.g.scale(-1, 1); v.who(h, -38, -90, 76); v.g.restore(); x.info(lives(L)); });
  }
});

Games.add('run', {
  how: 'Пробел, стрелка вверх или клик: прыжок. В воздухе можно прыгнуть ещё раз. Перелетай препятствия и собирай конфеты.', goal: l => 250 + l * 25, goalText: g => `проехать ${g} м`,
  run(x) {
    const v = x.canvas(), h = x.hero(), gy = 440; let y = gy, vy = 0, jumps = 0, L = 3, hurt = 0, ob = [], nx = 900, dist = 0, sw = 0, extra = 0; const jump = () => { if (jumps < 2) { vy = jumps ? -560 : -640; jumps++; Sound.play('jump'); } }; v.down(jump); x.press(jump);
    x.loop((dt, t) => { const sp = 320 + x.lvl * 6 + Math.min(200, dist * .035); dist += sp * dt; hurt -= dt; vy += 1650 * dt; y = Math.min(gy, y + vy * dt); if (y >= gy) { vy = 0; jumps = 0; } nx -= sp * dt; if (nx < 0) { const e = pick(['⛄', '🪵', '🪨']); ob.push({ x: 880, y: gy - 12, e, r: 27, s: 54 }); if (Math.random() < .25) ob.push({ x: 928, y: gy - 12, e, r: 27, s: 54 }); nx = rnd(330, 640) + sp * .25; for (let i = 0; i < 3; i++) ob.push({ x: 1100 + i * 46, y: rnd(0, 1) < .5 ? gy - 130 : gy - 40, e: '🍬', c: 1, r: 26, s: 32 }); }
      sky(v); hills(v, dist, 462); v.g.globalAlpha = .4; for (let i = 0; i < 9; i++) v.em('🌲', ((i * 130 - dist * .45) % 1100 + 1100) % 1100 - 100, 432, 62 + (i % 3) * 14); v.g.globalAlpha = 1; v.g.fillStyle = '#fff'; v.g.fillRect(0, 462, 820, 80); v.g.fillStyle = '#dbeaf3'; for (let i = 0; i < 12; i++) v.g.fillRect(((i * 90 - dist) % 1000 + 1000) % 1000 - 90, 486 + (i % 3) * 14, 44, 4);
      ob = ob.filter(o => { o.x -= sp * dt; v.em(o.e, o.x, o.y, o.s); if (Math.abs(o.x - 170) < o.r + 14 && Math.abs(o.y - (y - 24)) < o.r + 14) { if (o.c) { extra += 4; Sound.play('coin'); return false; } if (hurt <= 0) { hurt = 1.4; L--; Sound.play('bad'); if (!L) x.lose('Бух в сугроб!'); } } return o.x > -60; });
      if (hurt > 0) v.g.globalAlpha = .6 + Math.sin(t * 40) * .3; v.em('🛷', 170, y + 2, 78, vy / 3200); v.who(h, 135, y - 94, 74); v.g.globalAlpha = 1; x.info(lives(L)); const m = Math.floor(dist / 45 + extra); if (m > x.score) x.set(m); });
  }
});

Games.add('balloons', {
  how: 'Лопай шарики кликом. Золотые дают 3 очка, а грозовые тучки лучше не трогать.', goal: l => 26 + l * 3,
  run(x) {
    const v = x.canvas(), CL = ['#ef7f9b', '#8ec5ea', '#8fd0c0', '#b79be0', '#f2a65a']; let b = [], sp = 0, fx = []; x.timer(45);
    v.down(p => { for (let i = b.length - 1; i >= 0; i--) { const q = b[i]; if (Math.hypot((p.x - q.x) / .9, p.y - q.y) < q.r + 9) { b.splice(i, 1); fx.push({ x: q.x, y: q.y, t: 0, s: q.c ? '−3' : q.g ? '+3' : '+1' }); if (q.c) { Sound.play('bad'); x.set(x.score - 3); } else { Sound.play('pop'); x.add(q.g ? 3 : 1); } return; } } });
    x.loop((dt, t) => { if ((sp -= dt) < 0) { sp = .42 - Math.min(.12, x.lvl * .012); const k = Math.random(); b.push({ x: rnd(50, 770), y: 590, r: rnd(27, 42), v: rnd(95, 165) + x.lvl * 6, c: k < .13, g: k > .93, f: pick(CL), p: rnd(0, 6) }); } sky(v, '#bfe0f7', '#fff3e3'); const g = v.g; b = b.filter(q => { q.y -= q.v * dt; const bx = q.x + Math.sin(t * 1.6 + q.p) * .6; q.x = bx; if (q.c) v.em('⛈️', q.x, q.y, 66); else { g.strokeStyle = '#a98e80'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, q.y + q.r); g.quadraticCurveTo(q.x + 8, q.y + q.r + 22, q.x, q.y + q.r + 42); g.stroke(); g.fillStyle = q.g ? '#f7c948' : q.f; g.beginPath(); g.ellipse(q.x, q.y, q.r * .88, q.r, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(q.x - q.r * .32, q.y - q.r * .4, q.r * .16, q.r * .26, .5, 0, 7); g.fill(); if (q.g) v.em('⭐', q.x, q.y + 3, q.r * .9); } return q.y > -80; }); fx = fx.filter(f => (f.t += dt) < .6); fx.forEach(f => v.txt(f.s, f.x, f.y - f.t * 60, 30, f.s[0] === '−' ? '#54688c' : '#d9486e')); });
  }
});

Games.add('fishing', {
  how: 'Кликни или нажми пробел, и крючок уйдёт под лёд. Рыбка: 1 очко, фугу: 2, золотая: 4. Сапоги не считаются.', goal: l => 10 + l * 2,
  run(x) {
    const v = x.canvas(), h = x.hero(), F = [['🐟', 1], ['🐠', 1], ['🐡', 2], ['🐙', 2], ['👢', 0], ['🪸', 0]]; x.timer(65); let hy = 0, dir = 0, got = null, hx = 410, tx = 410, fish = [], sp = 0; const go = () => { if (!dir) { dir = 1; Sound.play('jump'); } }; v.down(p => { tx = p.x; go(); }); x.press(go); v.move(p => tx = p.x); const k = x.keys();
    x.loop((dt, t) => { if (k.x) tx = clamp(hx + k.x * 60, 60, 760); if (!dir) hx += (clamp(tx, 60, 760) - hx) * Math.min(1, dt * 7); if ((sp -= dt) < 0 && fish.length < 11) { sp = .65; const r = Math.random(), f = r > .94 ? ['✨', 4] : pick(F), l = Math.random() < .5; fish.push({ x: l ? -40 : 860, y: rnd(235, 500), v: (l ? 1 : -1) * rnd(55, 120 + x.lvl * 7), e: f[0], p: f[1], a: rnd(0, 6) }); }
      if (dir > 0) { hy += 400 * dt; if (hy > 330) dir = -1; } if (dir < 0) { hy -= (got ? 330 : 520) * dt; if (hy <= 0) { hy = 0; dir = 0; if (got) { if (got.p) { x.add(got.p); Sound.play('coin'); } else Sound.play('bad'); got = null; } } }
      sky(v, '#cfe8f7', '#eef6fb'); v.g.fillStyle = '#7fbfe3'; v.g.fillRect(0, 185, 820, 360); v.g.fillStyle = '#5fa5d0'; v.g.fillRect(0, 360, 820, 200); v.g.fillStyle = '#fff'; v.g.fillRect(0, 160, 820, 30); v.g.fillStyle = '#4c93c0'; v.g.beginPath(); v.g.ellipse(hx, 176, 34, 9, 0, 0, 7); v.g.fill(); v.who(h, hx - 110, 58, 92); v.g.strokeStyle = '#8a5a3a'; v.g.lineWidth = 5; v.g.beginPath(); v.g.moveTo(hx - 44, 124); v.g.lineTo(hx, 88); v.g.stroke(); v.g.strokeStyle = '#4b372c'; v.g.lineWidth = 2; v.g.beginPath(); v.g.moveTo(hx, 88); v.g.lineTo(hx, 182 + hy); v.g.stroke(); v.em('🪝', hx, 192 + hy, 26);
      fish = fish.filter(f => { if (f === got) { f.x = hx; f.y = 212 + hy; } else { f.x += f.v * dt; f.y += Math.sin(t * 2 + f.a) * .4; if (dir && !got && Math.abs(f.x - hx) < 30 && Math.abs(f.y - 196 - hy) < 24) { got = f; dir = -1; Sound.play('pop'); } } v.g.save(); v.g.translate(f.x, f.y); if (f.v > 0) v.g.scale(-1, 1); if (f.e === '✨') { v.em('🐠', 0, 0, 44); v.em('✨', 12, -18, 24); } else v.em(f.e, 0, 0, 42); v.g.restore(); return !(got !== f && (f.x < -60 || f.x > 880)) && !(f === got && hy <= 4 && dir < 0 && 0); }); if (!dir && !got) fish = fish.filter(f => !(f.y < 225)); });
  }
});

Games.add('tower', {
  how: 'Подарок качается на верёвочке. Клик или пробел отпускает его. Ставь ровно: всё, что свисает, отрежется.', goal: l => 9 + l, goalText: g => `башня из ${g} ${plural(g, 'подарка', 'подарков', 'подарков')}`,
  run(x) {
    const v = x.canvas(560, 560), CL = ['#ef7f9b', '#8ec5ea', '#8fd0c0', '#b79be0', '#f7c948', '#f2a65a'], H = 44; let st = [{ x: 180, w: 200, f: '#a8703f' }], cur, cam = 0, fall = null, bits = [], L = 2; const next = () => cur = { w: st.at(-1).w, f: CL[st.length % 6], p: rnd(0, 6) }; next();
    const drop = () => { if (cur && !fall) { fall = { ...cur, y: 0 }; cur = null; Sound.play('tap'); } }; v.down(drop); x.press(drop); const box = (bx, y, w, f) => { v.rr(bx, y, w, H - 2, 8, f); if (w > 26) { v.g.fillStyle = 'rgba(255,255,255,.75)'; v.g.fillRect(bx + w / 2 - 6, y, 12, H - 2); } };
    x.loop((dt, t) => { const lvlY = 490 - st.length * H, tc = Math.min(0, lvlY - 210); cam += (tc - cam) * Math.min(1, dt * 5); sky(v, '#c9d5f5', '#fdeef0'); if (cur) { cur.x = 280 + Math.sin(t * (1.5 + x.lvl * .07 + st.length * .035) + cur.p) * 200 - cur.w / 2; const yy = lvlY - 130 - cam; v.g.strokeStyle = '#8a7365'; v.g.lineWidth = 3; v.g.beginPath(); v.g.moveTo(280, -20); v.g.lineTo(cur.x + cur.w / 2, yy); v.g.stroke(); box(cur.x, yy, cur.w, cur.f); }
      if (fall) { fall.y += 760 * dt; const yy = lvlY - 130 + fall.y; if (yy >= lvlY) { const p = st.at(-1), a = Math.max(p.x, fall.x), e = Math.min(p.x + p.w, fall.x + fall.w), f = fall; fall = null; if (e - a < 8) { bits.push({ x: f.x, w: f.w, y: lvlY, v: 0, f: f.f }); Sound.play('bad'); if (!--L) return x.lose('Башня покачнулась'); next(); } else { let nx = a, nw = e - a; if (Math.abs(f.x - p.x) < 7) { nx = p.x; nw = Math.min(200, p.w + 6); Sound.play('good'); } else { Sound.play('pop'); if (f.x < a) bits.push({ x: f.x, w: a - f.x, y: lvlY, v: 0, f: f.f }); else if (f.x + f.w > e) bits.push({ x: e, w: f.x + f.w - e, y: lvlY, v: 0, f: f.f }); } st.push({ x: nx, w: nw, f: f.f }); x.add(1); next(); } } else box(fall.x, yy - cam, fall.w, fall.f); }
      st.forEach((s, i) => box(s.x, 490 - i * H - cam, s.w, s.f)); v.g.fillStyle = '#fff'; v.g.fillRect(0, 534 - cam, 560, 300); bits = bits.filter(b => { b.v += 900 * dt; b.y += b.v * dt; box(b.x, b.y - cam, b.w, b.f); return b.y - cam < 620; }); x.info(lives(L)); });
  }
});

Games.add('bubbles', {
  how: 'Целься мышкой и стреляй шариком. Собери три одного цвета рядом, и они лопнут.', goal: l => 36 + l * 4, goalText: g => `лопнуть ${g} шариков`,
  run(x) {
    const v = x.canvas(560, 560), R0 = 23, CW = 46, RH = 40, CL = ['#e0505f', '#f7c948', '#6fb7e6', '#7cc49a', '#b08be0'].slice(0, x.lvl < 3 ? 4 : 5); let g0 = new Map(), par = 0, ball = null, ang = -Math.PI / 2, miss = 0, fx = []; const cols = r => (r + par) % 2 ? 11 : 12, key = (r, c) => r * 20 + c, X = (r, c) => 27 + c * CW + ((r + par) % 2 ? CW / 2 : 0), Y = r => 28 + r * RH;
    const rowOf = r => { for (let c = 0; c < cols(r); c++) g0.set(key(r, c), pick(CL)); }; for (let r = 0; r < 5; r++) rowOf(r); const inUse = () => { const u = [...new Set(g0.values())]; return pick(u.length ? u : CL); }; let cur = inUse(), nxt = inUse();
    const nb = k => { const r = Math.floor(k / 20), c = k % 20, o = (r + par) % 2 ? 0 : -1; return [[r, c - 1], [r, c + 1], [r - 1, c + o], [r - 1, c + o + 1], [r + 1, c + o], [r + 1, c + o + 1]].filter(([a, b]) => a >= 0 && b >= 0 && b < cols(a)).map(([a, b]) => key(a, b)); };
    const flood = (st, f) => { const s = new Set(st), q = [...st]; while (q.length) for (const n of nb(q.pop())) if (!s.has(n) && g0.has(n) && f(n)) { s.add(n); q.push(n); } return s; }, pop = ks => ks.forEach(k => { const r = Math.floor(k / 20); fx.push({ x: X(r, k % 20), y: Y(r), f: g0.get(k), t: 0 }); g0.delete(k); });
    const aim = p => ang = clamp(Math.atan2(p.y - 520, p.x - 280), -Math.PI + .15, -.15), shoot = () => { if (!ball) { ball = { x: 280, y: 520, vx: Math.cos(ang) * 780, vy: Math.sin(ang) * 780, f: cur }; cur = nxt; nxt = inUse(); Sound.play('tap'); } }; v.move(p => { if (p.y < 535) aim(p); }); v.down(p => { aim(p); shoot(); }); x.press(shoot); const kk = x.keys();
    const stick = () => { let bk, bd = 1e9; const nr = Math.round((ball.y - 28) / RH); for (let r = Math.max(0, nr - 1); r <= nr + 1; r++) for (let c = 0; c < cols(r); c++) if (!g0.has(key(r, c))) { const d = Math.hypot(X(r, c) - ball.x, Y(r) - ball.y); if (d < bd) { bd = d; bk = key(r, c); } } g0.set(bk, ball.f); const f = ball.f; ball = null; const same = flood([bk], n => g0.get(n) === f); if (same.size >= 3) { pop(same); const hold = flood([...g0.keys()].filter(k => k < 20), () => true), dr = [...g0.keys()].filter(k => !hold.has(k)); pop(dr); Sound.play(dr.length ? 'good' : 'pop'); x.add(same.size + dr.length); if (g0.size < 14 && !x.over) down(2); } else { Sound.play('tap'); if (++miss >= 5) { miss = 0; down(1); } } if ([...g0.keys()].some(k => Y(Math.floor(k / 20)) > 445)) x.lose('Шарики докатились до края'); };
    const down = n => { for (let i = 0; i < n; i++) { const m = new Map(); g0.forEach((f, k) => m.set(k + 20, f)); g0 = m; par ^= 1; rowOf(0); } };
    const orb = (a, b, f, r = R0 - 1) => { const g = v.g; g.fillStyle = f; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(a - 7, b - 8, 5, 7, .7, 0, 7); g.fill(); };
    x.loop(dt => { if (kk.x) ang = clamp(ang + kk.x * dt * 1.6, -Math.PI + .15, -.15); sky(v, '#dfe5fa', '#fdeef0'); v.g.setLineDash([10, 9]); v.g.strokeStyle = '#d9a0ad'; v.g.lineWidth = 3; v.g.beginPath(); v.g.moveTo(0, 470); v.g.lineTo(560, 470); v.g.stroke(); v.g.setLineDash([]); g0.forEach((f, k) => { const r = Math.floor(k / 20); orb(X(r, k % 20), Y(r), f); }); let ax = 280, ay = 520, dx = Math.cos(ang), dy = Math.sin(ang); for (let i = 1; i < 15; i++) { ax += dx * 26; ay += dy * 26; if (ax < 22 || ax > 538) dx *= -1; v.g.fillStyle = 'rgba(90,67,52,.35)'; v.g.beginPath(); v.g.arc(ax, ay, 4, 0, 7); v.g.fill(); }
      if (ball) for (let i = 0; i < 4 && ball; i++) { ball.x += ball.vx * dt / 4; ball.y += ball.vy * dt / 4; if (ball.x < 23) { ball.x = 23; ball.vx = Math.abs(ball.vx); } if (ball.x > 537) { ball.x = 537; ball.vx = -Math.abs(ball.vx); } let hit = ball.y < 28; if (!hit) for (const k of g0.keys()) { const r = Math.floor(k / 20); if (Math.hypot(X(r, k % 20) - ball.x, Y(r) - ball.y) < 39) { hit = true; break; } } if (hit) stick(); } if (ball) orb(ball.x, ball.y, ball.f); orb(280, 520, cur); orb(338, 532, nxt, 14); fx = fx.filter(f => (f.t += dt) < .35); fx.forEach(f => { v.g.globalAlpha = 1 - f.t / .35; orb(f.x, f.y + f.t * 60, f.f, 22 + f.t * 30); v.g.globalAlpha = 1; }); x.info(`До нового ряда: ${5 - miss}`); });
  }
});

Games.add('snowballs', {
  how: 'Кидай снежки кликом в снеговиков, пока они не спрятались. Зайчат и котят не трогай, они просто смотрят!', goal: l => 20 + l * 2,
  run(x) {
    const v = x.canvas(), P9 = [[170, 190], [410, 165], [650, 190], [110, 330], [310, 310], [510, 310], [710, 330], [210, 470], [410, 455], [610, 470]], sm = pic('snowman'), gd = [pic('rabbit'), pic('kitten')]; let up = [], sp = 0, fx = []; x.timer(45);
    v.down(p => { fx.push({ x: p.x, y: p.y, t: 0 }); Sound.play('tap'); for (const u of [...up].reverse()) { const [a, b] = P9[u.i]; if (!u.h && Math.abs(p.x - a) < 52 && p.y > b - 110 && p.y < b + 14) { u.h = 1; u.t = Math.max(u.t, u.d - .22); if (u.g) { Sound.play('bad'); x.set(x.score - 2); fx.push({ x: a, y: b - 90, t: 0, s: 'Ой! −2' }); } else { Sound.play('pop'); x.add(1); fx.push({ x: a, y: b - 90, t: 0, s: '+1' }); } break; } } });
    x.loop(dt => { if ((sp -= dt) < 0) { sp = rnd(.38, .72) - Math.min(.15, x.lvl * .012); const f = P9.map((_, i) => i).filter(i => !up.some(u => u.i === i)); if (f.length > 3) up.push({ i: pick(f), t: 0, d: rnd(1.25, 1.9) - Math.min(.4, x.lvl * .035), g: Math.random() < .22 ? pick(gd) : null }); } sky(v, '#cfe3f5', '#eaf3f9'); hills(v, 0, 120);
      P9.forEach(([a, b], i) => { const g = v.g; g.fillStyle = '#c3d9e8'; g.beginPath(); g.ellipse(a, b, 66, 18, 0, 0, 7); g.fill(); const u = up.find(q => q.i === i); if (u) { u.t += dt; const k = Math.min(1, u.t / .16, (u.d - u.t) / .16); if (k > 0) { g.save(); g.beginPath(); g.rect(a - 80, b - 170, 160, 172); g.clip(); if (u.h) g.globalAlpha = .55; if (u.g) g.drawImage(u.g, a - 55, b + 4 - 99 * k, 110, 99); else g.drawImage(sm, a - 45, b + 4 - 124 * k, 90, 127); g.restore(); } } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(a, b + 13, 72, 17, 0, 0, 7); g.fill(); }); up = up.filter(u => u.t < u.d); fx = fx.filter(f => (f.t += dt) < .55); fx.forEach(f => f.s ? v.txt(f.s, f.x, f.y - f.t * 50, 28, '#d9486e') : v.em('💥', f.x, f.y, 26 + f.t * 40)); });
  }
});
