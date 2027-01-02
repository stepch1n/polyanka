// Каркас мини-игр: заставка, счёт, победа, поражение, уборка за собой
const Games = {
  defs: {}, active: null,
  add(id, d) { this.defs[id] = d; },
  // Рекорд бесконечного режима. Где правила стали строже (e.was), старый рекорд хранится и показывается отдельно
  rec(id) { const e = this.defs[id]?.endless; return S.top?.[id] ?? (e && !e.was ? S.best[id] : 0) ?? 0; }, old(id) { return this.defs[id]?.endless?.was && S.best[id] || 0; },
  // at: выбранный уровень, иначе следующий непройденный
  start(id, endless, now, at) {
    this.clean(); const d = this.defs[id], meta = [...GAME_LIST, ['quiz', 'Про нас', '💞']].find(g => g[0] === id), root = $('#game'); this.active = { id, over: false, off: [], endless: !!(endless && d.endless) }; window.Music?.game(id);
    const top = level(id), lvl = clamp(at || top, 1, top), loss = S.lossRow[id] || 0, ease = loss >= 4 ? .5 : loss >= 2 ? .75 : 1; root.hidden = false; document.body.classList.add('gaming');
    root.innerHTML = `<div id="gtop"><button class="ico" aria-label="Назад к полянке">←</button><h2>${meta[1]}</h2><div class="pill tmr" hidden></div><div class="pill inf" hidden></div><div class="pill sc" hidden></div></div><div id="stage"></div>`;
    $('.ico', root).onclick = () => this.quit(); const st = $('#stage'), goal = d.goal ? Math.max(1, Math.round((d.goal(Math.min(lvl, 10), lvl) + (d.up || 0) * Math.max(0, lvl - 10) / (LVN - 10)) * (d.whole ? 1 : ease))) : 0; this.ease = ease;
    const o = el(`<div class="gover"><div class="gcard"><img class="gart" alt="" data-t="game:${id}"><h3>${meta[1]}</h3><p>${d.how}</p>${goal ? `<p class="mt"><b>Цель: ${d.goalText ? d.goalText(goal, lvl) : goal}</b></p>` : ''}${id === 'quiz' ? '' : `<div class="lvp mt"><button class="ico" data-l="-1" aria-label="Уровень ниже" ${lvl > 1 ? '' : 'disabled'}>‹</button><b>Уровень ${lvl} из ${LVN}</b><button class="ico" data-l="1" aria-label="Уровень выше" ${lvl < top ? '' : 'disabled'}>›</button></div>`}<p class="soft">В коробках: ${POOL_NAMES[POOLS[id]]} и не только</p><div class="row mt" style="justify-content:center"><button class="btn pl">Играть уровень</button>${d.endless ? '<button class="btn g en">Бесконечный режим</button>' : ''}</div>${d.endless ? `<p class="soft mt"><b>Бесконечный:</b> ${d.endless.how || 'одна жизнь, игра идёт, пока не ошибёшься.'} ${this.rec(id) ? `Рекорд: ${this.rec(id)}.` : 'Рекорда пока нет.'}${this.old(id) ? ` По прежним правилам: ${this.old(id)}.` : ''}</p>` : ''}</div></div>`);
    if (now) return this.run(id, d, lvl, goal, st); st.append(o); const go = () => { removeEventListener('keydown', key); if (!o.isConnected) return; o.remove(); Sound.wake(); Sound.play('tap'); this.run(id, d, lvl, goal, st); }; const key = e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); go(); } };
    $$('[data-l]', o).forEach(e => e.onclick = () => { Sound.play('tap'); this.start(id, false, false, lvl + +e.dataset.l); });
    $('.pl', o).onclick = go; if (d.endless) $('.en', o).onclick = () => { this.active.endless = true; go(); }; addEventListener('keydown', key); this.active.off.push(() => removeEventListener('keydown', key));
  },
  run(id, d, lvl, goal, st) {
    const a = this.active, off = a.off, root = $('#game'), self = this, E = a.endless ? d.endless : null, old = this.rec(id); let sc = 0, tm = null, row = 0; if (E) { goal = 0; a.n = 0; a.bank = () => { if (Board.cur) Board.end(id, sc); if (sc > this.rec(id)) { (S.top ||= {})[id] = sc; save(); } }; }
    const ctx = {
      get lvl() { return E ? Math.min(14, 1 + (E.board ? a.n : Math.floor(sc / E.step))) : Math.min(lvl, 10); }, n: E ? 0 : lvl, hi: E ? 0 : Math.max(0, lvl - 10) / (LVN - 10), goal, st, endless: !!E, get over() { return a.over || self.active !== a; }, get score() { return sc; },
      on(t, n, f, o) { t.addEventListener(n, f, o); off.push(() => t.removeEventListener(n, f, o)); },
      after(ms, f) { const t = setTimeout(() => { if (!ctx.over) f(); }, ms); off.push(() => clearTimeout(t)); return t; },
      wait: ms => new Promise(r => ctx.after(ms, r)),
      set(n) { if (ctx.over) return; sc = Math.max(0, n); const e = $('.sc', root); e.hidden = false; if (sc) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } e.textContent = E ? old ? `${sc} · рекорд ${Math.max(old, sc)}` : `${sc}` : `${sc}${goal ? ' / ' + goal : ''}`; if (goal && sc >= goal) ctx.win(); }, add(n) { ctx.set(sc + n); if (E && tm && n > 0) tm.add(n * Math.max(E.t * (E.d ? .2 : .3), E.t * (E.d || .985) ** sc)); },
      // Серия верных ходов подряд: каждый пятый приносит ещё два очка
      row(ok) { row = ok ? row + 1 : 0; if (!row || row % 5) return 0; ctx.add(2); return row; },
      info(t) { const e = $('.inf', root); e.hidden = false; if (e._t !== t) { e._t = t; e.innerHTML = String(t).replace(/❤️/g, '<i class="hrt"></i>'); } },
      loop(f) { let last = performance.now(), raf; const go = t => { if (self.active !== a) return; const dt = Math.min(.034, Math.max(0, (t - last) / 1000)); last = t; if (a.over && !(a.won > t)) { raf = requestAnimationFrame(go); return; } ctx.v?.begin(); f(dt, t / 1000); ctx.v?.end(); raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); off.push(() => cancelAnimationFrame(raf)); },
      timer(sec) { let l = E?.sec || sec; const tick = () => { if (ctx.over) return; ctx.info(Math.max(0, Math.ceil(l)) + ' сек'); if (l <= 0) return ctx.lose(); l -= .25; ctx.after(250, tick); }; tick(); return tm = { add: n => l = Math.min(l + n, E ? Math.max(60, E.sec) : 999) }; },
      // Общие часы бесконечной игры из отдельных полей: идут через все поля и стоят, пока поле меняется
      clock() { let l = E.sec; const e = $('.tmr', root), tick = () => { if (self.active !== a) return clearInterval(iv); if (a.over || document.hidden) return; e.hidden = false; e.textContent = Math.max(0, Math.ceil(l)) + ' сек'; e.classList.toggle('low', l < 10); if (l <= 0) return ctx.lose('Время вышло'); l -= .25; }, iv = setInterval(tick, 250); a.stop = () => clearInterval(iv); tm = { add: n => l = Math.min(l + n, Math.max(60, E.sec)) }; },
      // С одиннадцатого уровня спокойные игры идут на время. После двух неудач его чуть больше
      lim(sec) { if (E || lvl <= 10) return; let l = Math.round(sec * (2 - self.ease)); const e = $('.tmr', root), tick = () => { if (self.active !== a) return clearInterval(iv); if (a.over || document.hidden) return; e.hidden = false; e.textContent = Math.max(0, Math.ceil(l)) + ' сек'; e.classList.toggle('low', l < 10); if (l <= 0) return ctx.lose('Время вышло'); l -= .25; }, iv = setInterval(tick, 250); a.off.push(() => clearInterval(iv)); tick(); },
      // Поле собрано: очки, время и сразу следующее, посложнее
      board(pts) { if (pts) ctx.add(pts); a.over = true; a.won = performance.now() + 900; a.n++; Stage.party(); Sound.play('good'); setTimeout(() => { if (self.active !== a) return; off.splice(0).forEach(f => f()); st.replaceChildren(); a.over = false; a.won = 0; d.run(ctx); }, 1000); },
      // Трёхмерная сцена с полем W×H
      scene(W, H, theme, o) {
        const v = Stage.enter(W, H, theme, o), view = $('#game'); off.push(() => { if (Engine3.view === v) v.exit(); }); ctx.v = v;
        v.down = f => ctx.on(view, 'pointerdown', e => { if (e.target.closest('button,.gover,#modal')) return; e.preventDefault(); if (!ctx.over) f(v.pos(e), e); }); v.move = f => ctx.on(window, 'pointermove', e => { const p = v.pos(e); if (!ctx.over) f(p); }); v.up = f => { const q = e => { if (!ctx.over) f(v.pos(e)); }; ctx.on(window, 'pointerup', q); ctx.on(window, 'pointercancel', q); }; ctx.on(window, 'pointermove', e => { v.mx = e.clientX / innerWidth * 2 - 1; v.my = e.clientY / innerHeight * 2 - 1; }); return v;
      },
      keys() { const k = {}; ctx.on(window, 'keydown', e => { if (/Arrow|Space/.test(e.code)) e.preventDefault(); k[e.code] = 1; }); ctx.on(window, 'keyup', e => k[e.code] = 0); return { get x() { return (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0); }, k }; },
      press(f) { ctx.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) f(); } }); },
      win(bonus = 0, pts = 1) { if (ctx.over) return; if (E) return ctx.board(pts); a.over = true; a.won = performance.now() + (d.show || 1000) - 300; S.lossRow[id] = 0; if (id !== 'quiz') (S.lv ||= {})[id] = Math.max(lvDone(id), lvl); Stage.party(); Sound.play('good'); setTimeout(() => { if (self.active === a) UI.reward(id, 15 + Math.min(lvl, 10) * 3 + Math.max(0, lvl - 10) + bonus, () => self.quit(true), id !== 'quiz' && (() => self.start(id, false, true, Math.min(LVN, lvl + 1)))); }, d.show || 1000); },
      // Конец бесконечной игры: рекорд и монеты по счёту
      fin(why) {
        const lb = Board.cur; a.over = true; const rec = sc > old, c = sc ? Meal.coins(clamp(Math.round(sc * E.c), 1, 60)) : 0; Board.cur = null; a.bank(); Board.cur = lb; S.coins += c; save(); UI.hud(); Sound.play(rec ? 'good' : 'lose'); if (rec) Stage.party(); else Stage.shake = 1;
        const o = el(`<div class="gover"><div class="gcard"><img class="gart" alt="" data-t="me:happy"><h3>${rec ? 'Новый рекорд!' : why}</h3><p class="bigsc">${sc}</p><p>${rec ? old ? `Прошлый рекорд: ${old}` : 'Первый рекорд есть' : `Рекорд: ${old}`}</p><p>Монеты за игру: <i class="coin"></i> +${c}</p><p class="soft lbp"></p><div class="row mt" style="justify-content:center"><button class="btn a">Ещё раз</button>${Board.can ? '<button class="btn g lb">Таблица</button>' : ''}<button class="btn g b">На полянку</button></div></div></div>`); st.append(o); Board.after($('.lbp', o), id, sc); $('.lb', o)?.addEventListener('click', () => { self.quit(); Board.open(id); }); $('.a', o).onclick = () => self.start(id, true, true); $('.b', o).onclick = () => self.quit();
      },
      lose(why = 'Почти получилось!') {
        if (ctx.over) return; if (E) return ctx.fin(why); a.over = true; S.lossRow[id] = (S.lossRow[id] || 0) + 1; const c = Math.min(8, 2 + Math.floor(sc / Math.max(1, goal) * 6)); S.coins += c; save(); UI.hud(); Sound.play('lose'); Stage.shake = 1;
        const soft = S.lossRow[id] >= 2 ? '<p class="soft">В следующий раз будет чуточку легче</p>' : '';
        const o = el(`<div class="gover"><div class="gcard"><img class="gart" alt="" data-t="me:happy"><h3>${why}</h3><p>Утешительные монеты: <i class="coin"></i> +${c}</p>${soft}<div class="row mt" style="justify-content:center"><button class="btn a">Ещё раз</button><button class="btn g b">На полянку</button></div></div></div>`); st.append(o); $('.a', o).onclick = () => self.start(id, false, false, lvl); $('.b', o).onclick = () => self.quit();
      }
    };
    this.ctx = ctx; if (goal || E) ctx.set(0); if (E?.board && E.sec) ctx.clock(); if (E) Board.begin(id); d.run(ctx);
  },
  clean() { this.active?.bank?.(); this.active?.stop?.(); this.active?.off.forEach(f => f()); this.active = null; this.ctx = null; document.body.classList.remove('gaming'); },
  quit(list) { this.clean(); window.Music?.game(null); Stage.exit(); $('#game').hidden = true; $('#game').innerHTML = ''; World.happy = performance.now() + 1500; UI.hud(); UI.nav(); if (list) UI.games('mini'); }
};
