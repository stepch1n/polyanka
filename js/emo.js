// Эмоции: жест персонажа и картинка над головой, без слов. Работают на своём острове, в гостях и в играх вдвоём.
// Номер эмоции живёт в трёх младших битах, старшие считают, сколько их было: так второй игрок видит и повторы
const EMOS = [['👋', 'Привет'], ['❤️', 'Люблю'], ['🤗', 'Обнимаю'], ['😂', 'Смешно'], ['💃', 'Танцую'], ['📣', 'Иди сюда'], ['😍', 'Красиво'], ['🙏', 'Спасибо']];
const Emo = window.Emo = {
  c: 0, on: null, scr: (x, y, z) => World.scr(World.camera.position.clone().set(x, y, z)), len: k => k === 4 ? 4.2 : 2.6,
  // Поза для Hero.pose в момент s от начала
  pose(k, s) {
    return [{ wave: 1, mood: 'happy0' }, { arms: [-.25, 2.75], mood: 'happy0' }, { arms: [-1.25, .45 + Math.sin(s * 5) * .22], mood: 'happy0' }, { mood: 'happy', arms: [-.7, .2] }, { dance: 1, mood: 'happy0' }, { arms: [-1.9 + Math.sin(s * 9) * .55, .25] }, { arms: [-1.35, -.02 + Math.abs(Math.sin(s * 9)) * .4], mood: 'happy0' }, { bow: Math.sin(Math.min(1, s / 2.2) * Math.PI), mood: 'happy0', arms: [-.5, .1] }][k & 7];
  },
  fx(k, x, y, z) { const f = World.fx; if (k === 1) f.hearts(x, y + 2, z, 7); else if (k === 2) f.hearts(x, y + 2, z, 3); else if (k === 6) f.sparkle(x, y + 2, z, 22, '#ffe08a', 1.4); else if (k === 4) f.sparkle(x, y + 1.4, z, 16, '#ffb3d0', 1.6); },
  get duo() { return typeof Duo !== 'undefined' && Duo.R && Duo.on && Duo.on.id !== 'trip' && Games.active?.id === 'duo'; },
  can() { return !!S?.char && (this.duo || !Games.active && !UI.open && !World.edit && !window.Trips?.cur && !document.body.classList.contains('photo') && !World.hero?.fly); },
  play(k) {
    this.close(); const t = performance.now(); if (!this.can() || t - (this.at || 0) < 700) return; this.at = t; this.c = (this.c + 1) % 4096; const code = this.c << 3 | k; Sound.play('pop');
    if (this.duo) { Duo.out.m = code; Duo.R.send(1); return this.show(k, S.name, 1); }
    Visit.em = code; this.on = { k, t }; const p = World.pos(); // к ближайшему гостю, а если никого рядом нет, то к камере
    { const h = World.hero, g = [...(window.Crowd?.all.values() || [])].filter(g => g.t).map(g => [Math.hypot(g.x - p.x, g.z - p.z), g]).sort((a, b) => a[0] - b[0])[0], q = g && g[0] < 14 && g[0] > .3 ? g[1] : World.camera.position; if (!h.sit && !h.air) this.a = Math.atan2(q.x - p.x, q.z - p.z); else this.a = null; } this.fx(k, p.x, p.y, p.z); Visit.R?.send(1); if (window.Crowd?.all.size) Medal.hello(); Tasks.add('emo');
  },
  // Эмоция второго игрока в игре вдвоём
  got(pal) { const m = Number.isInteger(pal.p?.m) ? pal.p.m : 0; if (pal.m !== undefined && m && m !== pal.m && this.duo) { this.show(m & 7, pal.i.n, 0); Sound.play('pop'); } pal.m = m; },
  show(k, n, me) { $$(me ? '.emob.me' : '.emob:not(.me)').forEach(e => e.remove()); const e = el(`<div class="emob ${me ? 'me' : ''}"><i>${EMOS[k][0]}</i><b>${esc(n)}</b></div>`); document.body.append(e); setTimeout(() => e.remove(), 2600); },
  // ---------- Круг выбора ----------
  open() {
    if (this.b) return this.close(); if (!this.can()) return; Sound.wake?.(); Sound.play('tap'); World.keys = {}; let x = innerWidth / 2, y = innerHeight / 2; if (!this.duo) { const p = World.pos(), s = this.scr(p.x, p.y + 1.4, p.z); x = s[0]; y = s[1]; } x = clamp(x, 180, Math.max(180, innerWidth - 180)); y = clamp(y, 190, Math.max(190, innerHeight - 190));
    const b = this.b = el(`<div id="emo" role="menu" aria-label="Эмоции"><div style="left:${x}px;top:${y}px"><span></span>${EMOS.map((e, i) => { const a = i / 8 * Math.PI * 2 - Math.PI / 2; return `<button role="menuitem" data-k="${i}" aria-label="${Pair.soft(e[1])}" style="--x:${(Math.cos(a) * 122).toFixed(1)}px;--y:${(Math.sin(a) * 122).toFixed(1)}px">${e[0]}<kbd>${i + 1}</kbd></button>`; }).join('')}</div></div>`); document.body.append(b);
    const lab = $('span', b); lab.textContent = 'Эмоции'; $$('button', b).forEach(e => { e.onpointerenter = e.onfocus = () => lab.textContent = Pair.soft(EMOS[e.dataset.k][1]); e.onclick = q => { q.stopPropagation(); this.play(+e.dataset.k); }; }); b.onpointerdown = e => { e.stopPropagation(); if (e.target === b) this.close(); };
  },
  close() { this.b?.remove(); this.b = null; },
  // Картинка над своей головой и поза. Вызывается из кадра
  tick(st, mv, dt) {
    const o = this.on; if (!o) { if (this.d && !this.d.hidden) this.d.hidden = true; return st; } const s = (performance.now() - o.t) / 1000; if (s > this.len(o.k)) { this.on = null; return st; }
    const d = this.d ||= document.body.appendChild(el('<div class="emoh"></div>')), p = World.pos(), [x, y] = this.scr(p.x, p.y + 3.1 * World.hero.cs, p.z); d.hidden = !!UI.open || !!Games.active; if (d.textContent !== EMOS[o.k][0]) d.textContent = EMOS[o.k][0]; d.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (o.k === 3 && Math.random() < dt * 3) World.act3?.squash(.35);
    if (mv) this.a = null; if (this.a != null) { const h = World.hero, q = this.a - h.a; h.a += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 10); }
    return mv || World.hero.air || World.hero.sit ? st : { ...st, ...this.pose(o.k, s) };
  }
};
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const E = Emo, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (E.b) { const i = /^(?:Digit|Numpad)([1-8])$/.exec(e.code); if (i) { stop(); return E.play(i[1] - 1); } if (e.code === 'Escape' || e.code === 'KeyG') { stop(); if (!e.repeat) E.close(); } return; }
  if (e.code === 'KeyG' && !e.repeat && E.can()) { stop(); E.open(); }
}, true);
