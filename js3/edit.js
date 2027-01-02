// Удобный редактор: отмена, выделение нескольких вещей, вещи прямо из ленты, кисточка, сетка, вид сверху и поиск
import { T } from './engine.js';
import { edge, ground } from './terrain.js';
import { World as W } from './world3d.js';
import { JO, Joints } from './joint.js';
const D = n => window.eval(n), $ = (s, r = document) => r.querySelector(s), S = () => D('S'), px = x => (x - 1400) / 50, pz = y => (y - 950) / 50, TAU = Math.PI * 2;
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const BTN = [['undo', I('M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6v1'), 'Отменить', '⌘Z'], ['redo', I('M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6v1'), 'Вернуть', '⇧⌘Z'], ['multi', I('M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9z'), 'Выбрать несколько', 'V'], ['brush', I('M14 4l6 6-8 8-6-6zM6 12l-2 8 8-2'), 'Кисточка: веди и расставляй', 'B'], ['grid', I('M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16'), 'Ровно по сетке', 'G'], ['top', I('M12 3l8 4-8 4-8-4zM4 12l8 4 8-4M4 16.5l8 4 8-4'), 'Вид сверху', 'T'], ['lay', I('M6 3h12v18l-6-5-6 5zM9.5 8h5'), 'Раскладки острова', 'L']];

const Edit = window.Edit = {
  un: [], re: [], set: new Set(), rings: [], q: '',
  snap() { return JSON.stringify([S().placed, S().bag || null]); },
  // Запомнить остров перед правкой. Одинаковые подряд снимки не копятся
  mark() { if (!W.edit) return; const s = this.snap(); if (this.un.at(-1) !== s) this.un.push(s); if (this.un.length > 60) this.un.shift(); this.re = []; this.bar(); },
  // Возвращается расстановка, а запасы пересчитываются по разнице: ни одна вещь не пропадает и не раздваивается
  put(s) {
    const st = S(), [pl, bag] = JSON.parse(s), n = {}; for (const p of st.placed) n[p.id] = (n[p.id] || 0) + 1; for (const p of pl) n[p.id] = (n[p.id] || 0) - 1; if (Object.keys(n).some(k => (st.inv[k] || 0) + n[k] < 0)) return false;
    for (const k in n) if (n[k]) st.inv[k] = (st.inv[k] || 0) + n[k]; st.placed = pl; if (bag) st.bag = bag; else delete st.bag; this.clear(); W.select(null); if (W.hero.sit) W.unsit(); for (const e of W.its.values()) if (e.crop) W.scene.remove(e.crop); W.renderAll(); D('UI').tray(); D('save')(); return true;
  },
  step(a, b) { const now = this.snap(); let s; while ((s = a.pop()) && s === now); if (s) { b.push(now); if (this.put(s)) D('Sound').play('tap'); } this.bar(); },
  undo() { this.step(this.un, this.re); }, redo() { this.step(this.re, this.un); },
  bar() {
    let b = $('#edbar'); if (!W.edit) { b?.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'edbar'; b.innerHTML = BTN.map(x => `<button data-k="${x[0]}" data-tip="${x[2]} · ${x[3]}" aria-label="${x[2]}">${x[1]}</button>`).join(''); document.body.append(b); b.querySelectorAll('button').forEach(x => x.onclick = () => this.key(x.dataset.k)); }
    b.querySelectorAll('button').forEach(x => { const k = x.dataset.k; if (k === 'undo') x.disabled = !this.un.length; else if (k === 'redo') x.disabled = !this.re.length; else { x.classList.toggle('on', !!this[k]); x.setAttribute('aria-pressed', !!this[k]); } });
  },
  key(k) {
    if (k === 'undo' || k === 'redo') return this[k](); if (k === 'lay') { this.clear(); W.select(null); return window.Lay.open(); } D('Sound').play('tap'); this[k] = !this[k]; if (k === 'multi') { this.brush = 0; if (!this.multi) this.clear(); else { if (W.sel != null) { this.set.add(W.sel); W.select(null); } D('UI').toast('Нажимай на вещи или обведи их рамкой'); } }
    if (k === 'brush') { this.multi = 0; this.clear(); W.select(null); if (this.brush) D('UI').toast(this.bid && D('freeCount')(this.bid) ? 'Веди по земле, вещи встанут рядком' : 'Выбери вещь в ленте и веди по земле'); } this.mark2(); this.bar();
  },
  clear() { this.set.clear(); this.mark2(); },
  // Кольца под выбранными и общая панель
  mark2() {
    for (const u of this.set) if (!W.its.has(u)) this.set.delete(u); let i = 0; for (const u of this.set) { const e = W.its.get(u), r = this.rings[i] ||= (() => { const m = W.ring.clone(); W.scene.add(m); return m; })(); const s = Math.max(e.r, .8) * e.p.s * 1.08; r.visible = true; r.position.set(e.g.position.x, e.h + .06, e.g.position.z); r.scale.set(s, 1, s); i++; } for (; i < this.rings.length; i++) this.rings[i].visible = false;
    let b = $('#group'); if (!this.set.size) { b?.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'group'; document.body.append(b); b.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) this.many(k); }; }
    b.innerHTML = `<b>Выбрано: ${this.set.size}</b><button data-k="left" aria-label="Повернуть влево">↺</button><button data-k="right" aria-label="Повернуть вправо">↻</button><button data-k="copy">Ещё такие же</button><button data-k="store">Убрать в запасы</button><button data-k="ok">Готово</button>`;
  },
  ps() { return S().placed.filter(p => this.set.has(p.u)); },
  free(x, y) { return edge(px(x), pz(y)) < .97 && !W.wet(px(x), pz(y)); },
  many(k) {
    const L = this.ps(); if (k === 'ok') return this.clear(); this.mark(); D('Sound').play('tap'); const cx = L.reduce((a, p) => a + p.x, 0) / L.length, M = window.Machines, ma = M && L.some(M.is), sn = (v, o) => ma ? Math.round((v - o) / 100) * 100 + o : v, cy = L.reduce((a, p) => a + p.y, 0) / L.length;
    if (k === 'left' || k === 'right') { const a = (k === 'left' ? 1 : -1) * Math.PI / (ma ? 2 : 4), c = Math.cos(a), s = Math.sin(a), X = sn(cx, -4600), Y = sn(cy, 1350), q = L.map(p => { const x = p.x - X, y = p.y - Y; return [X + x * c + y * s, Y + y * c - x * s]; }); if (q.some(([x, y], i) => !this.free(x, y) || M && !M.inside(L[i], x, y))) return D('UI').toast('Здесь не развернуться, край острова рядом'); L.forEach((p, i) => { [p.x, p.y] = q[i]; p.r = (((p.r ?? (p.f ? -.5 : 0)) + a) % TAU + TAU) % TAU; W.render(p); }); }
    if (k === 'store') { this.clear(); for (const p of L) { W.sel = p.u; W.act('store', 1); } W.select(null); }
    if (k === 'copy') { const nw = [], x0 = Math.min(...L.map(p => p.x)), x1 = Math.max(...L.map(p => p.x)), y1 = Math.max(...L.map(p => p.y)), y0 = Math.min(...L.map(p => p.y)); let no = 0; const gp = ma ? 100 : 130, [dx, dy] = [[x1 - x0 + gp, 0], [-(x1 - x0) - gp, 0], [0, y1 - y0 + gp], [0, y0 - y1 - gp]].find(([a, b]) => L.every(p => this.free(p.x + a, p.y + b) && (!M || M.inside(p, p.x + a, p.y + b)))) || [0, 0]; if (!dx && !dy) return D('UI').toast('Рядом нет места для копии'); for (const p of L) { if (!D('freeCount')(p.id)) { no++; continue; } S().inv[p.id]--; const q = { u: ++S().uid, id: p.id, x: p.x + dx, y: p.y + dy, s: p.s, f: p.f || 0 }; if (p.r != null) q.r = p.r; S().placed.push(q); W.render(q); nw.push(q.u); } if (no) D('UI').toast(`Не хватило вещей в запасах: ${no}. Их можно купить в магазине`); if (nw.length) this.set = new Set(nw); D('UI').tray(); }
    W.jd = 1; W.mask(); this.mark2(); D('save')();
  },
  // Поставить вещь из ленты в нужную точку
  drop(id, q) { if (!q || edge(q.x, q.z) >= .97) return null; const [x, y] = this.g(1400 + q.x * 50, 950 + q.z * 50); return W.place(id, { x, y }); },
  g(x, y) { return this.grid ? [Math.round(x / 25) * 25, Math.round(y / 25) * 25] : [x, y]; },
  off() { this.un = []; this.re = []; this.multi = this.brush = this.top = 0; this.q = ''; this.th = 0; this.clear(); this.bar(); $('#edrot')?.remove(); }
};
// ---------- Подключение к острову ----------
const { setEdit, act, place, select, tools } = W;
W.setEdit = function (on) { setEdit.call(this, on); if (on) { Edit.un = []; Edit.re = []; Edit.bar(); } else Edit.off(); };
W.act = function (a, q) { if (!q && /flip|plus|minus|copy|store|paint/.test(a) && this.sel != null) Edit.mark(); return act.call(this, a); };
W.place = function (id, at) { if (D('freeCount')(id) && !Edit.quiet) Edit.mark(); return place.call(this, id, at); };
// Ручка поворота у кольца
W.tools = function () {
  tools.call(this); const e = this.edit && this.its.get(this.sel); let k = $('#edrot'); if (!e) { k?.remove(); return; } if (!k) { k = document.createElement('button'); k.id = 'edrot'; k.setAttribute('aria-label', 'Тяни, чтобы повернуть'); k.dataset.tip = 'Тяни, чтобы повернуть'; k.innerHTML = I('M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5'); document.body.append(k);
    k.onpointerdown = ev => { ev.preventDefault(); const e = this.its.get(this.sel); if (!e) return; k.setPointerCapture(ev.pointerId); Edit.mark(); const p = e.p, an = v => { const q = this.floor(v); return q && Math.atan2(q.x - e.g.position.x, q.z - e.g.position.z); }, a0 = an(ev), r0 = p.r ?? (p.f ? -.5 : 0), e0 = e.a; if (a0 == null) return; k.onpointermove = v => { const a = an(v); if (a == null) return; let r = r0 + a - a0; if (!v.altKey) { const st = Math.PI / 12; r = Math.round(r / st) * st; } p.r = (r % TAU + TAU) % TAU; if (e.pet) e.a = e0 + r - r0; this.render(p); this.jd = 1; }; k.onpointerup = k.onpointercancel = () => { k.onpointermove = null; this.mask(); D('save')(); }; }; }
  const r = Math.max(e.r, .8) * e.p.s * 1.08 + .35, c = Math.cos(this.yaw), s = Math.sin(this.yaw), v = new T.Vector3(e.g.position.x + (c * .72 + s * .72) * r, 0, e.g.position.z + (-s * .72 + c * .72) * r); v.y = e.h + .1; const [x, y] = this.scr(v); k.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`;
};
// Перехват мыши раньше обычных действий
{
  const v = $('#view'), H = { capture: true }, stop = e => { e.stopImmediatePropagation(); e.preventDefault(); }; let m = null;
  v.addEventListener('pointerdown', e => {
    if (!W.edit || D('UI').open || e.button || e.shiftKey || m) return; const p = W.hit(e), cmd = e.metaKey || e.ctrlKey;
    if (Edit.brush) { if (!Edit.bid || !D('freeCount')(Edit.bid)) return; stop(e); Edit.mark(); Edit.quiet = 1; m = { t: 'brush', id: e.pointerId, L: [] }; v.setPointerCapture(e.pointerId); return stroke(e); }
    if (cmd && p) { stop(e); if (W.sel != null) { Edit.set.add(W.sel); W.select(null); } Edit.multi = 1; Edit.set.has(p.u) ? Edit.set.delete(p.u) : Edit.set.add(p.u); Edit.mark2(); Edit.bar(); return; }
    if (Edit.multi) { stop(e); v.setPointerCapture(e.pointerId); const q = W.floor(e); if (p && Edit.set.has(p.u) && q) { m = { t: 'move', id: e.pointerId, q, L: Edit.ps().map(p => [p, p.x, p.y]), p, x: e.clientX, y: e.clientY }; return; } m = { t: 'box', id: e.pointerId, p, x: e.clientX, y: e.clientY }; return; }
    if (p) { Edit.pre = Edit.snap(); }
  }, H);
  v.addEventListener('pointermove', e => {
    if (!m || e.pointerId !== m.id) return; stop(e); const far = Math.hypot(e.clientX - m.x, e.clientY - m.y) > 5; if (far && !m.go) { m.go = 1; if (m.t === 'move') Edit.mark(); }
    if (m.t === 'brush') return stroke(e); if (!m.go) return;
    if (m.t === 'move') { const q = W.floor(e); if (!q) return; let [dx, dy] = Edit.g((q.x - m.q.x) * 50, (q.z - m.q.z) * 50); if (window.Machines && m.L.some(a => Machines.is(a[0]))) { dx = Math.round(dx / 100) * 100; dy = Math.round(dy / 100) * 100; } if (m.L.every(([p, x, y]) => Edit.free(x + dx, y + dy) && (!window.Machines || Machines.inside(p, x + dx, y + dy)))) { for (const [p, x, y] of m.L) { p.x = x + dx; p.y = y + dy; W.render(p); const it = W.its.get(p.u); if (it.q) { it.q.tx = p.x; it.q.ty = p.y; } } W.jd = 1; Edit.mark2(); } return; }
    const b = m.b ||= (() => { const d = document.createElement('div'); d.className = 'selbox'; document.body.append(d); return d; })(); b.style.cssText = `left:${Math.min(m.x, e.clientX)}px;top:${Math.min(m.y, e.clientY)}px;width:${Math.abs(e.clientX - m.x)}px;height:${Math.abs(e.clientY - m.y)}px`;
  }, H);
  const up = e => {
    if (!m || e.pointerId !== m.id) return; stop(e); const q = m; m = null; q.b?.remove();
    if (q.t === 'brush') { Edit.quiet = 0; W.select(null); D('UI').tray(); if (!D('freeCount')(Edit.bid)) { Edit.brush = 0; D('UI').toast('Эта вещь закончилась в запасах'); } Edit.bar(); return; }
    if (q.t === 'move' && q.go) { W.mask(); Edit.mark2(); D('save')(); return; }
    if (q.go) { const x0 = Math.min(q.x, e.clientX), x1 = Math.max(q.x, e.clientX), y0 = Math.min(q.y, e.clientY), y1 = Math.max(q.y, e.clientY); for (const o of W.its.values()) { const c = o.g.position.clone(); c.y += o.sz.y * o.p.s * .3; const [x, y] = W.scr(c); if (x > x0 && x < x1 && y > y0 && y < y1) Edit.set.add(o.p.u); } } else if (q.p) Edit.set.has(q.p.u) ? Edit.set.delete(q.p.u) : Edit.set.add(q.p.u); else Edit.set.clear(); Edit.mark2();
  }; v.addEventListener('pointerup', up, H); v.addEventListener('pointercancel', up, H);
  // Обычное перетаскивание одной вещи: снимок попадает в историю, только если вещь сдвинули
  addEventListener('pointerup', () => setTimeout(() => { if (Edit.pre && W.edit && Edit.pre !== Edit.snap()) { Edit.un.push(Edit.pre); Edit.re = []; Edit.bar(); } Edit.pre = null; }));
  const stroke = e => { const q = W.floor(e), id = Edit.bid; if (!q || !D('freeCount')(id)) return; const l = m.L.at(-1); if (!l) { const p = Edit.drop(id, q); if (p) m.L.push(p); return; } const o = W.its.get(l.u); if (D('ITEMS')[id].belt) { let dx = q.x - px(l.x), dz = q.z - pz(l.y); if (Math.max(Math.abs(dx), Math.abs(dz)) < 1.15) return; if (Math.abs(dx) > Math.abs(dz)) { dx = Math.sign(dx); dz = 0; } else { dz = Math.sign(dz); dx = 0; } const r = Math.atan2(dx, dz), nx = l.x + dx * 100, ny = l.y + dz * 100; if (S().placed.some(a => a.x === nx && a.y === ny && D('ITEMS')[a.id].au)) { l.r = r; W.render(l); return; } l.r = r; W.render(l); const p = W.place(id, { x: nx, y: ny, r }); if (p) m.L.push(p); return; } const st = JO[id] ? JO[id].h * 2 * l.s : Math.max(.7, o.r * 1.9 * l.s), d = Math.hypot(q.x - px(l.x), q.z - pz(l.y)); if (d < st) return; const k = st / d, x = px(l.x) + (q.x - px(l.x)) * k, z = pz(l.y) + (q.z - pz(l.y)) * k; if (edge(x, z) >= .97) return; const at = JO[id] ? { x: 1400 + x * 50, y: 950 + z * 50, r: ((Math.round(Math.atan2(-(q.z - pz(l.y)), q.x - px(l.x)) / (Math.PI / 4)) * Math.PI / 4) % TAU + TAU) % TAU } : (([x, y]) => ({ x, y }))(Edit.g(1400 + x * 50, 950 + z * 50)); const p = W.place(id, at); if (p) m.L.push(p); };
  // Вещь из ленты прямо на остров
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest?.('#tray .thing'); if (!b || e.button) return; const id = b.dataset.i, x0 = e.clientX, y0 = e.clientY; let p = null, gh = null, l0 = $('#tray .strip').scrollLeft, side = 0;
    const mv = v => { if (!gh && !p) { if (!side && Math.abs(v.clientX - x0) > 10 && Math.abs(v.clientX - x0) > y0 - v.clientY) side = 1; if (side) { $('#tray .strip').scrollLeft = l0 + x0 - v.clientX; Edit.moved = 1; return; } if (y0 - v.clientY < 10) return; gh = b.querySelector('img').cloneNode(); gh.className = 'ghost'; document.body.append(gh); Edit.moved = 1; } if (!p && v.clientY < $('#tray').getBoundingClientRect().top - 6) { const q = W.floor(v); p = Edit.drop(id, q); if (p) { gh.remove(); const it = W.its.get(p.u); it.lift = .7; it.vy = 0; W.drag = it; } } if (p) { const q = W.floor(v), it = W.its.get(p.u); if (q) { const [x, y] = Edit.g(1400 + q.x * 50, 950 + q.z * 50); if (Edit.free(x, y)) { p.x = x; p.y = y; Joints.snap(W, p); if (it.q) { it.q.tx = x; it.q.ty = y; } W.render(p); } } } else gh.style.transform = `translate(-50%,-60%) translate(${v.clientX}px,${v.clientY}px)`; };
    const end = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); gh?.remove(); if (p) { const it = W.its.get(p.u); if (it) it.vy = -.01; W.drag = null; if (v.clientY > $('#tray').getBoundingClientRect().top + 8) { W.select(p.u); W.act('store'); } /* передумали: обратно в запасы */ W.mask(); D('UI').tray(); D('save')(); } setTimeout(() => Edit.moved = 0, 0); }; addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });
  document.addEventListener('click', e => { const b = e.target.closest?.('#tray .thing'); if (!b) return; if (Edit.moved) { stop(e); return; } Edit.bid = b.dataset.i; if (Edit.brush) { stop(e); document.querySelectorAll('#tray .thing').forEach(x => x.classList.toggle('sel', x === b)); D('UI').toast('Веди по земле, вещи встанут рядком'); } }, H);
  document.addEventListener('dragstart', e => { if (e.target.closest?.('#tray')) e.preventDefault(); });
  addEventListener('keydown', e => {
    if (!W.edit || D('UI').open || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ') { stop(e); e.shiftKey ? Edit.redo() : Edit.undo(); return; } if ((e.metaKey || e.ctrlKey) && e.code === 'KeyY') { stop(e); return Edit.redo(); } if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const k = { KeyV: 'multi', KeyB: 'brush', KeyG: 'grid', KeyT: 'top', KeyL: 'lay' }[e.code]; if (k) { stop(e); return Edit.key(k); } if (Edit.set.size) { const q = { KeyR: 'right', KeyC: 'copy', Backspace: 'store', Delete: 'store', Escape: 'ok' }[e.code]; if (q) { stop(e); Edit.many(q); } } else if (e.code === 'Escape' && (Edit.multi || Edit.brush)) { stop(e); Edit.multi = Edit.brush = 0; Edit.bar(); }
  }, H);
}
