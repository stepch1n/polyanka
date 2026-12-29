// Каркас мини-игр: заставка, счёт, победа, поражение, уборка за собой
const Games = {
  defs: {}, active: null,
  add(id, d) { this.defs[id] = d; },
  start(id) {
    this.clean(); const d = this.defs[id], meta = [...GAME_LIST, ['quiz', 'Про нас', '💞']].find(g => g[0] === id), root = $('#game'); this.active = { id, over: false, off: [] };
    const lvl = level(id), loss = S.lossRow[id] || 0, ease = loss >= 4 ? .5 : loss >= 2 ? .75 : 1; root.hidden = false;
    root.innerHTML = `<div id="gtop"><button class="ico" aria-label="Назад к полянке">←</button><h2>${meta[2]} ${meta[1]}</h2><div class="pill inf" hidden></div><div class="pill sc" hidden></div></div><div id="stage"></div>`;
    $('.ico', root).onclick = () => this.quit(); const st = $('#stage'), goal = d.goal ? Math.max(1, Math.round(d.goal(lvl) * ease)) : 0;
    const o = el(`<div class="gover"><div class="gcard"><div class="big">${meta[2]}</div><h3>${meta[1]}</h3><p>${d.how}</p>${goal ? `<p class="mt"><b>Цель: ${d.goalText ? d.goalText(goal, lvl) : goal}</b></p>` : ''}<p class="soft">Уровень ${lvl}. В коробках: ${POOL_NAMES[POOLS[id]]} и не только</p><button class="btn mt">Играть</button></div></div>`);
    st.append(o); const go = () => { removeEventListener('keydown', key); if (!o.isConnected) return; o.remove(); Sound.wake(); Sound.play('tap'); this.run(id, d, lvl, goal, st); }; const key = e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); go(); } };
    $('.btn', o).onclick = go; addEventListener('keydown', key); this.active.off.push(() => removeEventListener('keydown', key));
  },
  run(id, d, lvl, goal, st) {
    const a = this.active, off = a.off, root = $('#game'), self = this; let sc = 0;
    const ctx = {
      lvl, goal, st, get over() { return a.over || self.active !== a; }, get score() { return sc; },
      on(t, n, f, o) { t.addEventListener(n, f, o); off.push(() => t.removeEventListener(n, f, o)); },
      after(ms, f) { const t = setTimeout(() => { if (!ctx.over) f(); }, ms); off.push(() => clearTimeout(t)); return t; },
      wait: ms => new Promise(r => ctx.after(ms, r)),
      set(n) { if (ctx.over) return; sc = Math.max(0, n); const e = $('.sc', root); e.hidden = false; e.textContent = `⭐ ${sc}${goal ? ' / ' + goal : ''}`; if (goal && sc >= goal) ctx.win(); }, add(n) { ctx.set(sc + n); },
      info(t) { const e = $('.inf', root); e.hidden = false; if (e.textContent !== t) e.textContent = t; },
      loop(f) { let last = performance.now(), raf; const go = t => { if (ctx.over) return; const dt = Math.min(.034, Math.max(0, (t - last) / 1000)); last = t; f(dt, t / 1000); raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); off.push(() => cancelAnimationFrame(raf)); },
      timer(sec) { let l = sec; const tick = () => { if (ctx.over) return; ctx.info('⏱ ' + Math.max(0, Math.ceil(l))); if (l <= 0) return ctx.lose(); l -= .25; ctx.after(250, tick); }; tick(); return { add: n => l += n }; },
      canvas(W = 820, H = 540) {
        const c = document.createElement('canvas'), g = c.getContext('2d'); st.append(c);
        const fit = () => { const w = st.clientWidth - 24, h = st.clientHeight - 20, k = Math.min(w / W, h / H, 1.5), r = Math.min(devicePixelRatio || 1, 2); c.style.width = W * k + 'px'; c.style.height = H * k + 'px'; c.width = W * k * r; c.height = H * k * r; g.setTransform(k * r, 0, 0, k * r, 0, 0); };
        fit(); ctx.on(window, 'resize', fit); const pos = e => { const b = c.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; };
        const em = (t, x, y, s, rot = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(t, 0, s * .05); g.restore(); };
        const txt = (t, x, y, s, f = '#4b372c', al = 'center') => { g.font = `800 ${s}px ui-rounded,"SF Pro Rounded",system-ui,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(t, x, y); };
        const rr = (x, y, w, h, r, f) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fillStyle = f; g.fill(); };
        const who = (i, x, y, w) => { if (i.complete && i.naturalWidth) g.drawImage(i, x, y - w * .2, w, w * 1.4); };
        return { c, g, W, H, who, em, txt, rr, pos, down: f => ctx.on(c, 'pointerdown', e => { e.preventDefault(); f(pos(e)); }), move: f => ctx.on(window, 'pointermove', e => f(pos(e))) };
      },
      keys() { const k = {}; ctx.on(window, 'keydown', e => { if (/Arrow|Space/.test(e.code)) e.preventDefault(); k[e.code] = 1; }); ctx.on(window, 'keyup', e => k[e.code] = 0); return { get x() { return (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0); }, k }; },
      press(f) { ctx.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) f(); } }); },
      hero() { const i = new Image(); i.src = uri(charSVG(S.char || 'bear', S.wear, 'ok').replace('viewBox="0 0 200 240" width="200" height="240"', 'viewBox="0 -40 200 280" width="200" height="280"')); return i; },
      win(bonus = 0) { if (ctx.over) return; a.over = true; S.lossRow[id] = 0; setTimeout(() => { if (self.active === a) UI.reward(id, 15 + lvl * 3 + bonus, () => self.quit(true)); }, 550); },
      lose(why = 'Почти получилось!') {
        if (ctx.over) return; a.over = true; S.lossRow[id] = (S.lossRow[id] || 0) + 1; const c = Math.min(8, 2 + Math.floor(sc / Math.max(1, goal) * 6)); S.coins += c; save(); UI.hud(); Sound.play('lose');
        const soft = S.lossRow[id] >= 2 ? '<p class="soft">В следующий раз будет чуточку легче</p>' : '';
        const o = el(`<div class="gover"><div class="gcard"><div class="big">🤗</div><h3>${why}</h3><p>Утешительные монеты: <i class="coin"></i> +${c}</p>${soft}<div class="row mt" style="justify-content:center"><button class="btn a">Ещё раз</button><button class="btn g b">На полянку</button></div></div></div>`); st.append(o); $('.a', o).onclick = () => self.start(id); $('.b', o).onclick = () => self.quit();
      }
    };
    this.ctx = ctx; if (goal) ctx.set(0); d.run(ctx);
  },
  clean() { this.active?.off.forEach(f => f()); this.active = null; this.ctx = null; },
  quit(list) { this.clean(); $('#game').hidden = true; $('#game').innerHTML = ''; World.happy = performance.now() + 1500; UI.hud(); UI.nav(); if (list) UI.games(); }
};
