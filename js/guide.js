// Прилёт на остров и мягкие подсказки почтальона в первые минуты. Ничего не блокируют, их можно закрыть
const Guide = {
  hits: {},
  // Каждая подсказка: текст, как понять, что получилось, какую кнопку меню подсветить, куда вести
  L: [
    { t: () => Desk.on ? 'Привет, я Бандероль, местная почта! Пройдись немного: клавиши <kbd>WASD</kbd> или клик по земле.' : 'Привет, я Бандероль, местная почта! Коснись земли, и мы пойдём туда.', go: g => { const p = World.pos(); g.o ||= [p.x, p.z]; return Math.hypot(p.x - g.o[0], p.z - g.o[1]) > 2.5; } },
    { t: () => Desk.on ? 'Отлично! А теперь прыгни: <kbd>Пробел</kbd>. На острове много мест, куда можно запрыгнуть.' : 'Отлично! А теперь прыгни: кнопка со стрелкой справа внизу.', go: () => World.hero.air },
    { t: () => 'Загляни в «Игры» и сыграй в любую. За победу дают монеты, вещи, а иногда и купон.', b: 'games', go: g => g.hits.game },
    { t: () => World.edit ? 'Выбери вещь внизу и перетащи её, куда хочется. Потом нажми «Готово».' : 'Сделаем полянку уютнее? Открой «Обустроить» и поставь что-нибудь.', b: 'edit', ed: 1, go: g => { g.u ??= S.uid; return S.uid !== g.u && !World.edit; } },
    { t: () => 'В «Гардеробе» уже лежит кое-что тёплое. Примерь!', b: 'ward', go: g => { g.w ??= JSON.stringify(S.wear); return JSON.stringify(S.wear) !== g.w && !UI.open; } },
    { t: () => `Теперь найди меня: я стою на краю полянки, искорки покажут дорогу. Подойди и ${Desk.on ? 'нажми <kbd>F</kbd>' : 'коснись меня'}, у меня для тебя кое-что есть.`, to: 'post', go: () => isl('q').post && !UI.open },
    { t: () => `А это карта: открой «Остров»${Desk.on ? ' или нажми <kbd>M</kbd>' : ''}. Лес, гора, озеро и пляж ждут, когда ты их откроешь.`, b: 'map', go: g => { if (UI.open === 'map') g.hits.map = 1; return g.hits.map && !UI.open; } }
  ],
  arrive() {
    S.gd = 0; save(); const land = () => { UI.show(true); UI.hud(); UI.nav(); World.cheer(); World.say('Привет! Это теперь наша полянка!', 3500); this.t0 = performance.now() + 3800; };
    if (!window.Fly || matchMedia('(prefers-reduced-motion:reduce)').matches) { World.intro(); return land(); }
    const b = UI.box('skip'); b.innerHTML = '<button>Пропустить</button>'; b.hidden = false; const key = e => { if (/Escape|Space|Enter/.test(e.code) && !e.repeat) { e.preventDefault(); e.stopPropagation(); Fly.stop(); } }; const t = [setTimeout(() => UI.banner('Далеко над облаками', 'есть один остров'), 900), setTimeout(() => UI.banner('Он ждал именно тебя', G?.to || 'Twisle'), 9500)];
    Fly.start(World, () => { t.forEach(clearTimeout); removeEventListener('keydown', key, true); b.hidden = true; UI.box('banner').hidden = true; land(); }); setTimeout(() => { if (Fly.on) addEventListener('keydown', key, true); }, 600); $('button', b).onclick = () => Fly.stop();
  },
  busy() { return performance.now() < (this.t0 || 0) || UI.open || Games.active || UI.ph || window.Trips?.cur || window.Fly?.on || window.Party?.cam || window.Party?.st || World.hero.room || document.body.classList.contains('photo') || $('#hud').hidden; },
  tick() {
    if (!S?.char || !(S.gd >= 0 && S.gd < this.L.length) || !World.hero) return; const q = this.L[S.gd], b = UI.box('guide'); if (q.go(this)) return this.next(b);
    $$('#nav .hint').forEach(e => { if (e.dataset.a !== q.b) e.classList.remove('hint'); }); if (this.fin) return; const off = this.busy() || World.edit && !q.ed; b.hidden = !!off; if (off) return;
    if (q.b) $(`#nav [data-a=${q.b}]`)?.classList.add('hint'); const h = q.t(); if (this.h !== h + S.gd) { this.h = h + S.gd; b.innerHTML = `<img alt="" data-t="npc:post"><p>${h}</p><button aria-label="Закрыть подсказки" title="Дальше я сама">✕</button><i style="width:${S.gd / this.L.length * 100}%"></i>`; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); $('button', b).onclick = () => this.stop(); Sound.play('pop'); }
    if (q.to) { const o = World.isle.npcs.find(a => a.id === q.to), p = World.pos(), dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > 4) for (let k = 0; k < 5; k++) setTimeout(() => { const r = 1.3 + k * 1.1; if (r < d) World.fx.sparkle(p.x + dx / d * r, World.gy(p.x + dx / d * r, p.z + dz / d * r) + .5, p.z + dz / d * r, 3, '#ffe08a', .25); }, k * 110); }
  },
  next(b) {
    S.gd++; this.o = this.u = this.w = undefined; this.t0 = performance.now() + 900; Sound.play('good'); save(); if (S.gd < this.L.length) { b.hidden = true; return; }
    this.done('Вот и всё, дальше ты сама! Держи 50 монет на первые покупки. А я всегда рядом, на краю полянки.'); S.coins += 50; save(); UI.hud();
  },
  stop() { S.gd = 99; save(); this.done('Хорошо, гуляй! Если что, я стою на краю полянки.'); },
  done(t, ms = 5500) { const b = UI.box('guide'); b.hidden = false; b.innerHTML = `<img alt="" data-t="npc:post"><p>${t}</p>`; $$('#nav .hint').forEach(e => e.classList.remove('hint')); clearTimeout(this._dn); this._dn = setTimeout(() => { b.hidden = true; $$('#nav .hint').forEach(e => e.classList.remove('hint')); }, ms); }
};
{ const { quit } = Games; Games.quit = function (l) { if (this.active?.over) Guide.hits.game = 1; return quit.call(this, l); }; setInterval(() => { try { Guide.tick(); } catch (e) { console.warn(e); } }, 450); }
