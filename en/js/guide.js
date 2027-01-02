const Guide = {
  hits: {},
  L: [
    { t: () => Desk.on ? 'Hi, I\'m Parcel, the local post! Take a little walk: use <kbd>WASD</kbd> or click the ground.' : 'Hi, I\'m Parcel, the local post! Tap the ground and we\'ll go there.', go: g => { const p = World.pos(); g.o ||= [p.x, p.z]; return Math.hypot(p.x - g.o[0], p.z - g.o[1]) > 2.5; } },
    { t: () => Desk.on ? 'Great! Now jump: <kbd>Space</kbd>. There are lots of places on the island to jump onto.' : 'Great! Now jump: the arrow button at the bottom right.', go: () => World.hero.air },
    { t: () => 'Open “Games” and play any of them. Winning gives you coins, items and sometimes a coupon.', b: 'games', go: g => g.hits.game },
    { t: () => World.edit ? 'Pick an item below and drag it wherever you like. Then press “Done”.' : 'Shall we make the meadow cosier? Open “Decorate” and place something.', b: 'edit', ed: 1, go: g => { g.u ??= S.uid; return S.uid !== g.u && !World.edit; } },
    { t: () => 'There\'s already something warm in the “Wardrobe”. Try it on!', b: 'ward', go: g => { g.w ??= JSON.stringify(S.wear); return JSON.stringify(S.wear) !== g.w && !UI.open; } },
    { t: () => `Now find me: I'm standing at the edge of the meadow, the sparkles will show you the way. Come over and ${Desk.on ? 'press <kbd>F</kbd>' : 'tap me'}, I have something for you.`, to: 'post', go: () => isl('q').post && !UI.open },
    { t: () => `And this is the map: open “Island”${Desk.on ? ' or press <kbd>M</kbd>' : ''}. The forest, the mountain, the lake and the beach are waiting for you to discover them.`, b: 'map', go: g => { if (UI.open === 'map') g.hits.map = 1; return g.hits.map && !UI.open; } }
  ],
  arrive() {
    S.gd = 0; save(); const land = () => { UI.show(true); UI.hud(); UI.nav(); World.cheer(); World.say('Hi! This is our meadow now!', 3500); this.t0 = performance.now() + 3800; };
    if (!window.Fly || matchMedia('(prefers-reduced-motion:reduce)').matches) { World.intro(); return land(); }
    const b = UI.box('skip'); b.innerHTML = '<button>Skip</button>'; b.hidden = false; const key = e => { if (/Escape|Space|Enter/.test(e.code) && !e.repeat) { e.preventDefault(); e.stopPropagation(); Fly.stop(); } }; const t = [setTimeout(() => UI.banner('Far above the clouds', 'there is an island'), 900), setTimeout(() => UI.banner('It was waiting just for you', G?.to || 'Twisle'), 9500)];
    Fly.start(World, () => { t.forEach(clearTimeout); removeEventListener('keydown', key, true); b.hidden = true; UI.box('banner').hidden = true; land(); }); setTimeout(() => { if (Fly.on) addEventListener('keydown', key, true); }, 600); $('button', b).onclick = () => Fly.stop();
  },
  busy() { return performance.now() < (this.t0 || 0) || UI.open || Games.active || UI.ph || window.Trips?.cur || window.Fly?.on || window.Party?.cam || window.Party?.st || World.hero.room || document.body.classList.contains('photo') || $('#hud').hidden; },
  tick() {
    if (!S?.char || !(S.gd >= 0 && S.gd < this.L.length) || !World.hero) return; const q = this.L[S.gd], b = UI.box('guide'); if (q.go(this)) return this.next(b);
    $$('#nav .hint').forEach(e => { if (e.dataset.a !== q.b) e.classList.remove('hint'); }); if (this.fin) return; const off = this.busy() || World.edit && !q.ed; b.hidden = !!off; if (off) return;
    if (q.b) $(`#nav [data-a=${q.b}]`)?.classList.add('hint'); const h = q.t(); if (this.h !== h + S.gd) { this.h = h + S.gd; b.innerHTML = `<img alt="" data-t="npc:post"><p>${h}</p><button aria-label="Close hints" title="I'll manage from here">✕</button><i style="width:${S.gd / this.L.length * 100}%"></i>`; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); $('button', b).onclick = () => this.stop(); Sound.play('pop'); }
    if (q.to) { const o = World.isle.npcs.find(a => a.id === q.to), p = World.pos(), dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > 4) for (let k = 0; k < 5; k++) setTimeout(() => { const r = 1.3 + k * 1.1; if (r < d) World.fx.sparkle(p.x + dx / d * r, World.gy(p.x + dx / d * r, p.z + dz / d * r) + .5, p.z + dz / d * r, 3, '#ffe08a', .25); }, k * 110); }
  },
  next(b) {
    S.gd++; this.o = this.u = this.w = undefined; this.t0 = performance.now() + 900; Sound.play('good'); save(); if (S.gd < this.L.length) { b.hidden = true; return; }
    this.done('That\'s it, you\'re on your own now! Here are 50 coins for your first shopping. I\'m always nearby, at the edge of the meadow.'); S.coins += 50; save(); UI.hud();
  },
  stop() { S.gd = 99; save(); this.done('All right, have fun! If you need me, I\'m at the edge of the meadow.'); },
  done(t, ms = 5500) { const b = UI.box('guide'); b.hidden = false; b.innerHTML = `<img alt="" data-t="npc:post"><p>${t}</p>`; $$('#nav .hint').forEach(e => e.classList.remove('hint')); clearTimeout(this._dn); this._dn = setTimeout(() => { b.hidden = true; $$('#nav .hint').forEach(e => e.classList.remove('hint')); }, ms); }
};
{ const { quit } = Games; Games.quit = function (l) { if (this.active?.over) Guide.hits.game = 1; return quit.call(this, l); }; setInterval(() => { try { Guide.tick(); } catch (e) { console.warn(e); } }, 450); }
