const Games = {
  defs: {}, active: null,
  add(id, d) { this.defs[id] = d; },
  start(id, endless, now) {
    this.clean(); const d = this.defs[id], meta = [...GAME_LIST, ['quiz', 'About us', '💞']].find(g => g[0] === id), root = $('#game'); this.active = { id, over: false, off: [], endless: !!(endless && d.endless) }; window.Music?.game(id);
    const lvl = level(id), loss = S.lossRow[id] || 0, ease = loss >= 4 ? .5 : loss >= 2 ? .75 : 1; root.hidden = false; document.body.classList.add('gaming');
    root.innerHTML = `<div id="gtop"><button class="ico" aria-label="Back to the meadow">←</button><h2>${meta[1]}</h2><div class="pill inf" hidden></div><div class="pill sc" hidden></div></div><div id="stage"></div>`;
    $('.ico', root).onclick = () => this.quit(); const st = $('#stage'), goal = d.goal ? Math.max(1, Math.round(d.goal(lvl) * ease)) : 0;
    const o = el(`<div class="gover"><div class="gcard"><img class="gart" alt="" data-t="game:${id}"><h3>${meta[1]}</h3><p>${d.how}</p>${goal ? `<p class="mt"><b>Goal: ${d.goalText ? d.goalText(goal, lvl) : goal}</b></p>` : ''}<p class="soft">Level ${lvl}. In the boxes: ${POOL_NAMES[POOLS[id]]} and more</p><div class="row mt" style="justify-content:center"><button class="btn pl">Play</button>${d.endless ? '<button class="btn g en">Endless mode</button>' : ''}</div>${d.endless ? `<p class="soft mt">${S.best[id] ? `Endless record: ${S.best[id]}` : 'Endless mode has no goal, just a record to beat'}</p>` : ''}</div></div>`);
    if (now) return this.run(id, d, lvl, goal, st); st.append(o); const go = () => { removeEventListener('keydown', key); if (!o.isConnected) return; o.remove(); Sound.wake(); Sound.play('tap'); this.run(id, d, lvl, goal, st); }; const key = e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); go(); } };
    $('.pl', o).onclick = go; if (d.endless) $('.en', o).onclick = () => { this.active.endless = true; go(); }; addEventListener('keydown', key); this.active.off.push(() => removeEventListener('keydown', key));
  },
  run(id, d, lvl, goal, st) {
    const a = this.active, off = a.off, root = $('#game'), self = this, E = a.endless ? d.endless : null, old = S.best[id] || 0; let sc = 0, tm = null; if (E) { goal = 0; a.bank = () => { if (sc > (S.best[id] || 0)) { S.best[id] = sc; save(); } }; }
    const ctx = {
      get lvl() { return E ? Math.min(14, 1 + Math.floor(sc / E.step)) : lvl; }, goal, st, endless: !!E, get over() { return a.over || self.active !== a; }, get score() { return sc; },
      on(t, n, f, o) { t.addEventListener(n, f, o); off.push(() => t.removeEventListener(n, f, o)); },
      after(ms, f) { const t = setTimeout(() => { if (!ctx.over) f(); }, ms); off.push(() => clearTimeout(t)); return t; },
      wait: ms => new Promise(r => ctx.after(ms, r)),
      set(n) { if (ctx.over) return; sc = Math.max(0, n); const e = $('.sc', root); e.hidden = false; if (sc) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } e.textContent = E ? old ? `${sc} · record ${Math.max(old, sc)}` : `${sc}` : `${sc}${goal ? ' / ' + goal : ''}`; if (goal && sc >= goal) ctx.win(); }, add(n) { ctx.set(sc + n); if (E && tm && n > 0) tm.add(n * Math.max(E.t * .3, E.t * .985 ** sc)); },
      info(t) { const e = $('.inf', root); e.hidden = false; if (e._t !== t) { e._t = t; e.innerHTML = String(t).replace(/❤️/g, '<i class="hrt"></i>'); } },
      loop(f) { let last = performance.now(), raf; const go = t => { if (self.active !== a) return; const dt = Math.min(.034, Math.max(0, (t - last) / 1000)); last = t; if (a.over && !(a.won > t)) { raf = requestAnimationFrame(go); return; } ctx.v?.begin(); f(dt, t / 1000); ctx.v?.end(); raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); off.push(() => cancelAnimationFrame(raf)); },
      timer(sec) { let l = E?.sec || sec; const tick = () => { if (ctx.over) return; ctx.info(Math.max(0, Math.ceil(l)) + ' sec'); if (l <= 0) return ctx.lose(); l -= .25; ctx.after(250, tick); }; tick(); return tm = { add: n => l = Math.min(l + n, E ? 60 : 999) }; },
      scene(W, H, theme, o) {
        const v = Stage.enter(W, H, theme, o), view = $('#game'); off.push(() => { if (Engine3.view === v) v.exit(); }); ctx.v = v;
        v.down = f => ctx.on(view, 'pointerdown', e => { if (e.target.closest('button,.gover,#modal')) return; e.preventDefault(); if (!ctx.over) f(v.pos(e)); }); v.move = f => ctx.on(window, 'pointermove', e => { const p = v.pos(e); if (!ctx.over) f(p); }); v.up = f => { const q = e => { if (!ctx.over) f(v.pos(e)); }; ctx.on(window, 'pointerup', q); ctx.on(window, 'pointercancel', q); }; ctx.on(window, 'pointermove', e => { v.mx = e.clientX / innerWidth * 2 - 1; v.my = e.clientY / innerHeight * 2 - 1; }); return v;
      },
      keys() { const k = {}; ctx.on(window, 'keydown', e => { if (/Arrow|Space/.test(e.code)) e.preventDefault(); k[e.code] = 1; }); ctx.on(window, 'keyup', e => k[e.code] = 0); return { get x() { return (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0); }, k }; },
      press(f) { ctx.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) f(); } }); },
      win(bonus = 0) { if (ctx.over) return; a.over = true; a.won = performance.now() + 700; S.lossRow[id] = 0; Stage.party(); Sound.play('good'); setTimeout(() => { if (self.active === a) UI.reward(id, 15 + lvl * 3 + bonus, () => self.quit(true)); }, 1000); },
      fin(why) {
        a.over = true; const rec = sc > old, c = sc ? clamp(Math.round(sc * E.c), 1, 60) : 0; a.bank(); S.coins += c; save(); UI.hud(); Sound.play(rec ? 'good' : 'lose'); if (rec) Stage.party(); else Stage.shake = 1;
        const o = el(`<div class="gover"><div class="gcard"><img class="gart" alt="" data-t="me:happy"><h3>${rec ? 'New record!' : why}</h3><p class="bigsc">${sc}</p><p>${rec ? old ? `Previous record: ${old}` : 'Your first record' : `Record: ${old}`}</p><p>Coins for this game: <i class="coin"></i> +${c}</p><div class="row mt" style="justify-content:center"><button class="btn a">Try again</button><button class="btn g b">To the meadow</button></div></div></div>`); st.append(o); $('.a', o).onclick = () => self.start(id, true, true); $('.b', o).onclick = () => self.quit();
      },
      lose(why = 'So close!') {
        if (ctx.over) return; if (E) return ctx.fin(why); a.over = true; S.lossRow[id] = (S.lossRow[id] || 0) + 1; const c = Math.min(8, 2 + Math.floor(sc / Math.max(1, goal) * 6)); S.coins += c; save(); UI.hud(); Sound.play('lose'); Stage.shake = 1;
        const soft = S.lossRow[id] >= 2 ? '<p class="soft">It\'ll be a tiny bit easier next time</p>' : '';
        const o = el(`<div class="gover"><div class="gcard"><img class="gart" alt="" data-t="me:happy"><h3>${why}</h3><p>Consolation coins: <i class="coin"></i> +${c}</p>${soft}<div class="row mt" style="justify-content:center"><button class="btn a">Try again</button><button class="btn g b">To the meadow</button></div></div></div>`); st.append(o); $('.a', o).onclick = () => self.start(id); $('.b', o).onclick = () => self.quit();
      }
    };
    this.ctx = ctx; if (goal || E) ctx.set(0); d.run(ctx);
  },
  clean() { this.active?.bank?.(); this.active?.off.forEach(f => f()); this.active = null; this.ctx = null; document.body.classList.remove('gaming'); },
  quit(list) { this.clean(); window.Music?.game(null); Stage.exit(); $('#game').hidden = true; $('#game').innerHTML = ''; World.happy = performance.now() + 1500; UI.hud(); UI.nav(); if (list) UI.games(); }
};
