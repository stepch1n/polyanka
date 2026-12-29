// Лужайка: камера, предметы, прогулки персонажа и питомцев
const World = {
  W: 2800, H: 1900, x: 0, y: 0, z: 1, edit: false, sel: null, els: new Map(), pets: [], keys: {},
  init() {
    this.view = $('#view'); this.box = $('#world'); this.layer = $('#layer'); this.glow = $('#glow');
    this.box.style.width = this.W + 'px'; this.box.style.height = this.H + 'px';
    this.edge(); this.ambient(); this.renderAll(); this.makeChar(); this.bind();
    this.z = clamp(innerWidth / 1350, .55, 1.15); this.center(S.x, S.y - 90); this.last = performance.now();
    const loop = t => { const dt = Math.min(.05, (t - this.last) / 1000); this.last = t; if (!document.hidden && !Games.active) this.tick(dt, t / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop); this.snow();
  },
  edge() { // лес по краям и травинки
    let h = ''; let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const put = (id, x, y, s) => { const i = ITEMS[id]; h += `<img class="deco" alt="" draggable="false" src="${itemURI(id)}" style="width:${i.w * s}px;left:${x - i.w * s / 2}px;top:${y - i.h * s}px;z-index:${Math.round(y)}">`; };
    for (let x = 20; x < this.W; x += 95) { put(r() > .2 ? 'firgreen' : 'fir', x + r() * 30, 170 + r() * 40, 1 + r() * .35); put(r() > .3 ? 'firgreen' : 'fir', x + r() * 40, 90 + r() * 30, .9 + r() * .3); put(r() > .25 ? 'firgreen' : 'fir', x + r() * 40, this.H + 60 + r() * 50, 1 + r() * .35); }
    for (let y = 260; y < this.H; y += 120) { put('firgreen', 15 + r() * 60, y + r() * 40, 1 + r() * .3); put('firgreen', this.W - 15 - r() * 60, y + r() * 40, 1 + r() * .3); }
    $('#edge').innerHTML = h;
    let t = ''; for (let i = 0; i < 260; i++) { const x = 100 + r() * (this.W - 200), y = 240 + r() * (this.H - 320), k = r(); t += k < .7 ? `<path d="M${x} ${y}q-3 -9 -7 -11M${x} ${y}v-14M${x} ${y}q3 -9 7 -11" class="tuft"/>` : `<circle cx="${x}" cy="${y}" r="${3 + r() * 3}" class="dot"/>`; }
    $('#tufts').setAttribute('viewBox', `0 0 ${this.W} ${this.H}`); $('#tufts').innerHTML = t;
  },
  ambient() { document.body.dataset.season = S.season; document.body.dataset.night = S.night ? 1 : 0; },
  apply() {
    const vw = innerWidth, vh = innerHeight, minZ = Math.max(vw / this.W, vh / this.H); this.z = clamp(this.z, minZ, 2);
    this.x = clamp(this.x, 0, this.W - vw / this.z); this.y = clamp(this.y, 0, this.H - vh / this.z);
    this.box.style.transform = `scale(${this.z}) translate(${-this.x}px,${-this.y}px)`; this.tools();
  },
  center(x, y) { this.x = x - innerWidth / this.z / 2; this.y = y - innerHeight / this.z / 2; this.apply(); },
  zoom(k, cx = innerWidth / 2, cy = innerHeight / 2) { const wx = this.x + cx / this.z, wy = this.y + cy / this.z; this.z = clamp(this.z * k, Math.max(innerWidth / this.W, innerHeight / this.H), 2); this.x = wx - cx / this.z; this.y = wy - cy / this.z; this.apply(); },
  toWorld(e) { return { x: this.x + e.clientX / this.z, y: this.y + e.clientY / this.z }; },
  renderAll() { this.layer.innerHTML = ''; this.glow.innerHTML = ''; this.els.clear(); this.pets = []; S.placed.forEach(p => this.render(p)); },
  render(p) {
    const i = ITEMS[p.id]; let e = this.els.get(p.u);
    if (!e) {
      e = el(`<div class="it" data-u="${p.u}"><img alt="${esc(i.n)}" draggable="false" src="${itemURI(p.id)}"></div>`); this.layer.append(e); this.els.set(p.u, e);
      e._g = (i.glow || []).map(g => { const d = el('<i></i>'); this.glow.append(d); d._g = g; return d; });
      if (i.pet) this.pets.push({ p, e, tx: p.x, ty: p.y, wait: rnd(1, 5) });
    }
    const w = i.w * p.s, h = i.h * p.s;
    e.style.cssText = `width:${w}px;height:${h}px;left:${p.x - w / 2}px;top:${p.y - h}px;z-index:${i.flat ? 1 : Math.round(p.y)}`;
    e.firstElementChild.style.transform = p.f ? 'scaleX(-1)' : '';
    e.classList.toggle('sel', this.sel === p.u);
    e._g.forEach(d => { const g = d._g, r = (g[2] || 70) * p.s, gx = p.f ? i.w - g[0] : g[0]; d.style.cssText = `width:${r * 2}px;height:${r * 2}px;left:${p.x - w / 2 + gx * p.s - r}px;top:${p.y - h + g[1] * p.s - r}px`; });
  },
  remove(u) { const e = this.els.get(u); if (!e) return; e._g.forEach(d => d.remove()); e.remove(); this.els.delete(u); this.pets = this.pets.filter(a => a.p.u !== u); },
  // ---------- персонаж ----------
  makeChar() { this.hero = { x: S.x, y: S.y, tx: S.x, ty: S.y, sit: null, face: 1 }; this.heroEl = el('<div id="hero"><div class="h-in"></div><div class="bubble" hidden></div></div>'); $('#actors').append(this.heroEl); this.drawChar(); },
  mood() { return this.hero?.sleep ? 'sleep' : this.happy > performance.now() ? 'happy' : S.sat < 30 ? 'sad' : 'ok'; },
  drawChar() { if (!S.char) return; const m = this.mood(); this._m = m; $('.h-in', this.heroEl).innerHTML = charSVG(S.char, S.wear, m); this.placeHero(); },
  placeHero() { const h = this.hero; S.x = h.x; S.y = h.y; const lift = h.sit ? h.sit.lift : 0; this.heroEl.style.transform = `translate(${h.x - 55}px,${h.y - 130 - lift}px)`; this.heroEl.style.zIndex = Math.round(h.sit ? h.sit.z + 1 : h.y); $('.h-in', this.heroEl).style.transform = `scaleX(${h.face})`; },
  say(t, ms = 2200) { const b = $('.bubble', this.heroEl); b.textContent = t; b.hidden = false; clearTimeout(this._b); this._b = setTimeout(() => b.hidden = true, ms); },
  cheer() { this.happy = performance.now() + 1800; this.drawChar(); this.heroEl.classList.remove('hop'); void this.heroEl.offsetWidth; this.heroEl.classList.add('hop'); },
  love(x, y, ch = '❤️') { const d = el(`<div class="float">${ch}</div>`); d.style.left = x + 'px'; d.style.top = y + 'px'; this.fx ||= $('#fx'); this.fx.append(d); setTimeout(() => d.remove(), 1300); },
  walk(x, y, then) { const h = this.hero; h.sit = null; if (h.sleep) { h.sleep = 0; } h.tx = clamp(x, 110, this.W - 110); h.ty = clamp(y, 250, this.H - 60); h.then = then || null; },
  tick(dt, t) {
    const h = this.hero, k = this.keys; let dx = (k.r ? 1 : 0) - (k.l ? 1 : 0), dy = (k.d ? 1 : 0) - (k.u ? 1 : 0), mv = false;
    if ((dx || dy) && !this.edit && !UI.open) { h.sit = null; h.sleep = 0; const q = Math.hypot(dx, dy); h.x = clamp(h.x + dx / q * 260 * dt, 110, this.W - 110); h.y = clamp(h.y + dy / q * 260 * dt, 250, this.H - 60); h.tx = h.x; h.ty = h.y; h.then = null; if (dx) h.face = dx < 0 ? -1 : 1; mv = true; this.follow(); }
    else { const ex = h.tx - h.x, ey = h.ty - h.y, d = Math.hypot(ex, ey); if (d > 4) { const s = Math.min(d, 250 * dt); h.x += ex / d * s; h.y += ey / d * s; if (Math.abs(ex) > 3) h.face = ex < 0 ? -1 : 1; mv = true; } else if (h.then) { const f = h.then; h.then = null; f(); } }
    this.heroEl.classList.toggle('walk', mv); if (mv) this.placeHero(); if (this._m !== this.mood()) this.drawChar();
    for (const a of this.pets) {
      if (this.sel === a.p.u && this.edit) { a.tx = a.p.x; a.ty = a.p.y; continue; }
      const ex = a.tx - a.p.x, ey = a.ty - a.p.y, d = Math.hypot(ex, ey);
      if (d > 3) { const s = Math.min(d, 55 * dt); a.p.x += ex / d * s; a.p.y += ey / d * s; a.p.f = ex < 0 ? 1 : 0; a.e.style.left = a.p.x - 50 * a.p.s + 'px'; a.e.style.top = a.p.y - 90 * a.p.s + 'px'; a.e.style.zIndex = Math.round(a.p.y); a.e.firstElementChild.style.transform = (a.p.f ? 'scaleX(-1) ' : '') + `translateY(${-Math.abs(Math.sin(t * 9)) * 5}px)`; }
      else if ((a.wait -= dt) < 0) { a.wait = rnd(2, 7); a.tx = clamp(a.p.x + rnd(-170, 170), 130, this.W - 130); a.ty = clamp(a.p.y + rnd(-110, 110), 270, this.H - 70); }
    }
    this.sec = (this.sec || 0) + dt; if (this.sec > 20) { this.sec = 0; S.sat = clamp(S.sat - .35, 15, 100); S.joy = clamp(S.joy - .25, 20, 100); UI.hud(); save(); }
  },
  follow() { const h = this.hero, vw = innerWidth / this.z, vh = innerHeight / this.z, mx = vw * .3, my = vh * .3; let x = this.x, y = this.y; if (h.x < x + mx) x = h.x - mx; if (h.x > x + vw - mx) x = h.x - vw + mx; if (h.y - 60 < y + my) y = h.y - 60 - my; if (h.y > y + vh - my) y = h.y - vh + my; if (x !== this.x || y !== this.y) { this.x = x; this.y = y; this.apply(); } },
  use(p) {
    const i = ITEMS[p.id], e = this.els.get(p.u);
    if (i.pet) { Sound.play('heart'); this.love(p.x, p.y - 95); S.joy = clamp(S.joy + 1, 0, 100); UI.hud(); this.petSay(p, i.say); return; }
    if (i.sit) { this.walk(p.x, p.y + 4, () => { const h = this.hero; h.x = p.x; h.y = p.y; h.tx = p.x; h.ty = p.y; h.sit = { lift: (i.sit - 14) * p.s, z: i.flat ? p.y : p.y }; if (i.sleep) { h.sleep = 1; this.say('Z-z-z…', 4000); } else this.say(pick(['Как уютно!', 'Посижу немножко', 'Хорошо-то как']), 1800); this.placeHero(); this.drawChar(); Sound.play('good'); }); return; }
    e.classList.remove('bounce'); void e.offsetWidth; e.classList.add('bounce'); Sound.play(i.snd || 'pop');
    this.walk(p.x + (this.hero.x < p.x ? -1 : 1) * i.w * p.s * .55, p.y + 12, i.line ? () => { this.say(i.line, 3200); this.cheer(); } : null);
  },
  petSay(p, t) { const d = el(`<div class="bubble pet-b">${esc(t)}</div>`); d.style.left = p.x + 'px'; d.style.top = p.y - 100 * p.s + 'px'; $('#fx').append(d); setTimeout(() => d.remove(), 1500); },
  pat() { Sound.play('heart'); this.hero.sleep = 0; S.joy = clamp(S.joy + 2, 0, 100); this.love(this.hero.x + rnd(-20, 20), this.hero.y - 140); this.cheer(); UI.hud(); const lines = Object.values(S.wear).map(c => CLOTHES[c]?.say).filter(Boolean); if (lines.length && Math.random() < .4) return this.say(pick(lines), 3000); this.say(pick([`Я тебя люблю!`, 'Хи-хи, щекотно!', 'Ещё, ещё!', 'Обнимашки!', S.sat < 40 ? 'Вот бы перекусить…' : 'Поиграем?', G?.to ? `${G.to}, ты чудо!` : 'Ты чудо!'])); },
  // ---------- редактор ----------
  setEdit(on) { this.edit = on; document.body.classList.toggle('editing', on); if (!on) this.select(null); },
  select(u) { const old = this.sel; this.sel = u; [old, u].forEach(q => { const p = S.placed.find(a => a.u === q); if (p) this.render(p); }); this.tools(); },
  tools() { const t = $('#tools'); const p = this.sel && S.placed.find(a => a.u === this.sel); t.hidden = !p; if (!p) return; const i = ITEMS[p.id]; t.style.left = clamp((p.x - this.x) * this.z, 150, innerWidth - 150) + 'px'; t.style.top = clamp((p.y - i.h * p.s - this.y) * this.z - 62, 70, innerHeight - 320) + 'px'; },
  place(id, at) { if (!freeCount(id)) return; S.inv[id]--; const p = { u: ++S.uid, id, x: at?.x ?? clamp(this.x + innerWidth / this.z / 2 + rnd(-50, 50), 130, this.W - 130), y: at?.y ?? clamp(this.y + innerHeight * .5 / this.z + rnd(-20, 40), 280, this.H - 60), s: 1, f: 0 }; S.placed.push(p); this.render(p); this.select(p.u); Sound.play('pop'); save(); return p; },
  act(a) {
    const p = S.placed.find(q => q.u === this.sel); if (!p) return; Sound.play('tap');
    if (a === 'flip') p.f = p.f ? 0 : 1; if (a === 'plus') p.s = Math.min(1.8, +(p.s + .1).toFixed(2)); if (a === 'minus') p.s = Math.max(.5, +(p.s - .1).toFixed(2));
    if (a === 'copy') { if (freeCount(p.id)) this.place(p.id, { x: p.x + 60, y: p.y + 20 }); else UI.toast('Таких больше нет. Можно купить в магазине'); UI.tray(); return; }
    if (a === 'store') { S.placed = S.placed.filter(q => q !== p); S.inv[p.id] = (S.inv[p.id] || 0) + 1; this.remove(p.u); this.select(null); UI.tray(); save(); return; }
    if (a === 'ok') { this.select(null); save(); return; }
    this.render(p); this.tools(); save();
  },
  hit(e) { const t = e.target.closest?.('.it'); return t ? S.placed.find(p => p.u === +t.dataset.u) : null; },
  bind() {
    const v = this.view, pts = new Map(); let mode = null, st = null;
    v.addEventListener('pointerdown', e => {
      if (e.button) return; Sound.wake(); pts.set(e.pointerId, e); try { v.setPointerCapture(e.pointerId); } catch {}
      if (pts.size === 2) { const [a, b] = [...pts.values()]; mode = 'pinch'; st = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }; return; }
      const p = this.hit(e), hero = e.target.closest?.('#hero'); st = { cx: e.clientX, cy: e.clientY, x: this.x, y: this.y, p, hero, moved: 0 };
      if (this.edit && p) { this.select(p.u); st.px = p.x; st.py = p.y; mode = 'item'; } else mode = 'pan';
    });
    v.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (mode === 'pinch' && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); this.zoom(d / st.d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); st.d = d; return; }
      const dx = e.clientX - st.cx, dy = e.clientY - st.cy; if (Math.hypot(dx, dy) > 5) st.moved = 1; if (!st.moved) return;
      if (mode === 'item') { st.p.x = clamp(st.px + dx / this.z, 90, this.W - 90); st.p.y = clamp(st.py + dy / this.z, 230, this.H - 20); this.render(st.p); this.tools(); }
      if (mode === 'pan') { this.x = st.x - dx / this.z; this.y = st.y - dy / this.z; this.apply(); v.classList.add('drag'); }
    });
    const up = e => {
      if (!pts.delete(e.pointerId)) return; v.classList.remove('drag'); const m = mode; if (!pts.size) mode = null; if (m === 'item') { save(); return; } if (m !== 'pan' || st.moved || e.type === 'pointercancel') return;
      if (this.edit) { this.select(null); return; }
      if (st.hero) return this.pat(); if (st.p) return this.use(st.p);
      const w = this.toWorld(e); this.walk(w.x, w.y); this.love(w.x, w.y, '✨');
    };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    v.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) this.zoom(Math.exp(-e.deltaY * .01), e.clientX, e.clientY); else { this.x += e.deltaX / this.z; this.y += e.deltaY / this.z; this.apply(); } }, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(n => v.addEventListener(n, e => { e.preventDefault(); if (n === 'gesturechange') { this.zoom(e.scale / (this._gs || 1), e.clientX, e.clientY); this._gs = e.scale; } else this._gs = 1; }, { passive: false }));
    const map = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
    addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || Games.active || e.metaKey || e.ctrlKey) return; if (map[e.code]) { if (!UI.open) e.preventDefault(); this.keys[map[e.code]] = 1; } if (e.code === 'Escape') { if (UI.open) UI.close(); else if (this.edit) UI.editMode(false); } if (this.edit && (e.code === 'Backspace' || e.code === 'Delete')) this.act('store'); });
    addEventListener('keyup', e => { if (map[e.code]) this.keys[map[e.code]] = 0; }); addEventListener('blur', () => this.keys = {});
    addEventListener('resize', () => { this.apply(); }); addEventListener('pagehide', save);
  },
  snow() {
    const c = $('#snow'), g = c.getContext('2d'); let f = []; const fit = () => { c.width = innerWidth; c.height = innerHeight; f = Array.from({ length: 70 }, () => ({ x: rnd(0, innerWidth), y: rnd(0, innerHeight), r: rnd(1.5, 4.5), v: rnd(18, 50), p: rnd(0, 6) })); }; fit(); addEventListener('resize', fit); let last = 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!document.hidden && !Games.active) { g.clearRect(0, 0, c.width, c.height); if (S.season === 'winter' && !calm) { g.fillStyle = 'rgba(255,255,255,.9)'; for (const q of f) { q.y += q.v * dt; q.x += Math.sin(t / 1400 + q.p) * 14 * dt; if (q.y > c.height + 5) { q.y = -5; q.x = rnd(0, c.width); } g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); } } } requestAnimationFrame(go); }; requestAnimationFrame(go);
  }
};
