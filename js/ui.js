// Интерфейс: панели, магазин, гардероб, подарки, коробки с призами
const thingsWord = n => `${n} ${plural(n, 'монета', 'монеты', 'монет')}`;
const FOOD3 = { Мандарин: 'p_orange', Печенье: 'p_cookie', Какао: 'c_tea', Блинчики: 'c_breakfast', Клубника: 'p_berry', Сырок: 'p_cheese', Супчик: 'p_soup', Тортик: 'p_cake' };
const UI = {
  open: null, cat: 'furn',
  async boot() {
    const r = await loadAll(); await new Promise(r => setTimeout(r, 30)); World.init(); this.hud(); this.nav(); this.toolbar();
    $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && this.closable) this.close(); });
    if (r.broken) this.toast('Ссылка открылась не полностью. Попроси прислать её ещё раз');
    if (!S.char) this.welcome(); else this.show(true);
  },
  show(on) { ['#hud', '#nav'].forEach(s => $(s).hidden = !on); },
  toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(this._t); this._t = setTimeout(() => e.classList.remove('on'), 2800); },
  sheet(title, html, o = {}) {
    Show3.close();
    const m = $('#modal'); this.open = o.id || 'sheet'; this.closable = !o.lock; m.hidden = false; World.keys = {}; m.className = o.bare ? 'bare' : '';
    m.innerHTML = `<div class="sheet ${o.size || ''}" role="dialog" aria-label="${esc(title)}">${title || !o.lock ? `<header><h2>${title}</h2>${o.head || ''}${o.lock ? '' : '<button class="x" aria-label="Закрыть">✕</button>'}</header>` : ''}<div class="in">${html}</div></div>`;
    $('.x', m)?.addEventListener('click', () => this.close()); return $('.in', m);
  },
  close() { Show3.close(); $('#modal').hidden = true; $('#modal').innerHTML = ''; this.open = null; const f = this.after; this.after = null; f?.(); },
  // ---------- первый вход ----------
  welcome() {
    this.show(false);
    const b = this.sheet('', `<div class="title"><p>${G?.to ? esc(G.to) + ', это для тебя' : 'Уютная новогодняя игра'}</p><h1>Моя полянка</h1><div class="env"></div><button class="btn big">${G?.letter || G?.to ? 'Открыть письмо' : 'Начать'}</button></div>`, { lock: 1, bare: 1 }); Show3.letter($('.env', b));
    $('.btn', b).onclick = $('.env', b).onclick = () => { Sound.wake(); Sound.play('magic'); if (!(G?.letter || G?.to)) return this.choose(); this.confetti(); const c = this.letter(1); $('.btn', c).onclick = () => this.choose(); };
  },
  letter(first) { return this.sheet('Письмо для тебя', `<div class="letter">${esc(G.letter || 'С Новым годом! Эта полянка только для тебя.')}${G.from ? `\n\n${esc(G.from)}` : ''}</div><div class="center mt"><button class="btn">${first ? 'Открыть подарок' : 'Закрыть'}</button></div>`, { size: 'm', lock: first }); },
  choose() {
    let c = S.char || 'bear';
    const b = this.sheet('Кто будет жить на полянке?', `<div class="chars">${Object.entries(CHARS).map(([k, v]) => `<button class="ch" data-c="${k}"><img alt="" data-t="hero:${k}">${v.n}</button>`).join('')}</div><div class="row mt" style="flex-wrap:nowrap"><input class="field" maxlength="16" placeholder="Имя, например Пончик" value="${esc(S.name)}" aria-label="Имя персонажа"><button class="btn">Готово</button></div>`, { size: 'm', lock: !S.char });
    const mark = () => $$('.ch', b).forEach(e => e.classList.toggle('on', e.dataset.c === c)); mark();
    $$('.ch', b).forEach(e => e.onclick = () => { c = e.dataset.c; Sound.wake(); Sound.play('pop'); mark(); });
    $('.btn', b).onclick = () => { const first = !S.char; S.char = c; S.name = $('.field', b).value.trim() || CHARS[c].n; save(); this.close(); this.show(true); this.hud(); World.drawChar(); if (first) World.intro(); World.cheer(); World.say(first ? 'Привет! Это теперь наша полянка!' : 'Это я!', 3500); };
  },
  // ---------- верх и низ ----------
  hud() {
    $('#hud').innerHTML = `<button class="me" data-a="char" title="Сменить персонажа"><img alt="" data-t="face:${[S.char || 'bear', S.wear.hat || '', S.wear.face || ''].join('~')}"><b>${esc(S.name || 'Друг')}</b></button><button class="pill" data-a="food" title="Покормить" aria-label="Покормить"><img alt="" data-t="m:p_cookie"><span class="bar"><i style="width:${S.sat}%"></i></span></button><div class="pill" title="Настроение: гладь персонажа и играй"><img alt="" data-t="m:p_heart"><span class="bar j"><i style="width:${S.joy}%"></i></span></div><div class="pill"><i class="coin"></i> ${S.coins}</div><span class="sp"></span><button class="ico" data-a="night" aria-label="День или вечер" title="День или вечер"><img alt="" data-t="m:${S.night ? 'sunstatue' : 'p_moon'}"></button><button class="ico" data-a="season" aria-label="Зима или лето" title="Зима или лето"><img alt="" data-t="m:${S.season === 'winter' ? 'sunflower' : 'snowman'}"></button><button class="ico" data-a="set" aria-label="Настройки" title="Настройки"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg></button><div class="cam"><button data-r="-1" aria-label="Повернуть полянку влево" title="Повернуть (Q)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(-1)"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/></svg></button><button data-r="1" aria-label="Повернуть полянку вправо" title="Повернуть (E)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/></svg></button><button data-z="1.35" aria-label="Ближе" title="Ближе">+</button><button data-z=".74" aria-label="Дальше" title="Дальше">−</button></div>`;
    $$('#hud .cam button').forEach(b => b.onclick = () => { Sound.play('tap'); b.dataset.r ? World.rotate(b.dataset.r * Math.PI / 6) : World.zoom(+b.dataset.z); });
    $$('#hud [data-a]').forEach(e => e.onclick = () => { Sound.wake(); Sound.play('tap'); ({ char: () => this.choose(), food: () => this.food(), night: () => { S.night = S.night ? 0 : 1; World.ambient(); this.hud(); save(); }, season: () => { S.season = S.season === 'winter' ? 'summer' : 'winter'; World.ambient(); this.hud(); save(); }, set: () => this.settings() })[e.dataset.a](); });
  },
  waiting() { return Object.entries(S.got).reduce((a, [id, n]) => a + n - usedCount(id), 0); },
  nav() {
    const w = this.waiting();
    $('#nav').innerHTML = [['games', 'i_games', 'Игры', 'main'], ['edit', 'i_edit', 'Обустроить'], ['ward', 'i_ward', 'Гардероб'], ['shop', 'i_shop', 'Магазин'], ...(G?.prizes?.length ? [['prizes', 'i_coupon', 'Мои купоны']] : [])].map(([a, i, t, c]) => `<button data-a="${a}" class="${c || ''}"><img alt="" data-t="m:${i}">${t}${a === 'prizes' && w ? `<span class="badge">${w}</span>` : ''}</button>`).join('');
    $$('#nav button').forEach(e => e.onclick = () => { Sound.wake(); Sound.play('tap'); ({ games: () => this.games(), edit: () => this.editMode(true), ward: () => this.wardrobe(), shop: () => this.shop(), prizes: () => this.prizes() })[e.dataset.a](); });
  },
  // ---------- обустройство ----------
  toolbar() { $('#tools').innerHTML = [['flip', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/></svg>', 'Повернуть (R)'], ['minus', '−', 'Меньше'], ['plus', '+', 'Больше'], ['copy', '⧉', 'Ещё такой же'], ['store', '<img alt="" data-t="m:p_gift">', 'Убрать в запасы'], ['ok', '✓', 'Готово']].map(a => `<button data-a="${a[0]}" title="${a[2]}" aria-label="${a[2]}">${a[1]}</button>`).join(''); $$('#tools button').forEach(b => b.onclick = () => World.act(b.dataset.a)); },
  editMode(on) { World.setEdit(on); $('#nav').hidden = on; $('#tray').hidden = !on; if (on) { if (!Object.keys(ITEMS).some(i => ITEMS[i].cat === this.cat && freeCount(i))) this.cat = Object.keys(CATS).find(c => Object.keys(ITEMS).some(i => ITEMS[i].cat === c && freeCount(i))) || this.cat; this.tray(); } else save(); },
  tray() {
    const t = $('#tray'); if (t.hidden) return; const keep = $('.strip', t)?.scrollLeft || 0; const ids = Object.keys(ITEMS).filter(i => ITEMS[i].cat === this.cat && freeCount(i));
    t.innerHTML = `<div class="row"><div class="tabs">${Object.entries(CATS).map(([k, v]) => `<button class="tab ${k === this.cat ? 'on' : ''}" data-c="${k}"><img alt="" data-t="${k === 'cloth' ? 'm:i_ward' : 'item:' + { house: 'cottage', furn: 'armchair', nature: 'sakura', decor: 'lantern', pet: 'kitten' }[k]}">${v[1]}</button>`).join('')}</div><span class="sp"></span><button class="btn" style="padding:8px 22px">Готово</button></div><div class="strip">${ids.map(i => `<button class="thing" data-i="${i}"><img alt="" data-t="item:${i}">${ITEMS[i].n}<span class="cnt">${freeCount(i)}</span></button>`).join('') || '<div class="empty">Здесь пока пусто. Новые вещи ждут в мини-играх и в магазине.<br>Всё, что уже стоит на полянке, можно двигать мышкой.</div>'}</div>`;
    $('.strip', t).scrollLeft = keep; $$('.tab', t).forEach(b => b.onclick = () => { this.cat = b.dataset.c; this.tray(); }); $('.btn', t).onclick = () => this.editMode(false);
    $$('.thing', t).forEach(b => b.onclick = () => { World.place(b.dataset.i); this.tray(); });
  },
  // ---------- гардероб ----------
  wardrobe(slot = 'hat') {
    const b = this.sheet('Гардероб', `<div class="ward"><div class="me"></div><div><div class="tabs">${Object.entries(SLOTS).map(([k, v]) => `<button class="tab" data-s="${k}">${v}</button>`).join('')}</div><div class="grid mt"></div></div></div>`);
    const draw = () => {
      $$('.tab', b).forEach(t => t.classList.toggle('on', t.dataset.s === slot));
      const ids = S.closet.filter(i => CLOTHES[i]?.s === slot);
      $('.grid', b).innerHTML = ids.map(i => `<button class="thing ${S.wear[slot] === i ? 'on' : ''}" data-i="${i}"><img alt="" data-t="cloth:${i}">${CLOTHES[i].n}</button>`).join('') || '<div class="empty" style="grid-column:1/-1">Пока ничего. Одежда выпадает в играх «Три в ряд», «Прыг-скок» и «Найди лишнего», а ещё продаётся в магазине.</div>';
      $$('.thing', b).forEach(t => t.onclick = () => { S.wear[slot] = S.wear[slot] === t.dataset.i ? null : t.dataset.i; Sound.play('pop'); save(); World.drawChar(); this.hud(); draw(); });
    };
    $$('.tab', b).forEach(t => t.onclick = () => { slot = t.dataset.s; draw(); }); draw(); Show3.hero($('.me', b));
  },
  // ---------- магазин ----------
  shop(cat = 'furn') {
    const b = this.sheet('Магазин', `<div class="tabs">${Object.entries({ ...CATS, cloth: ['👗', 'Одежда'] }).map(([k, v]) => `<button class="tab" data-c="${k}"><img alt="" data-t="${k === 'cloth' ? 'm:i_ward' : 'item:' + { house: 'cottage', furn: 'armchair', nature: 'sakura', decor: 'lantern', pet: 'kitten' }[k]}">${v[1]}</button>`).join('')}</div><div class="grid mt"></div>`, { head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span class="cn"></span></div>` });
    const draw = () => {
      $('#modal .cn').textContent = S.coins; $$('.tab', b).forEach(t => t.classList.toggle('on', t.dataset.c === cat));
      $('.grid', b).innerHTML = poolIds(cat).sort((a, c) => thing(a).p - thing(c).p).map(i => { const have = CLOTHES[i] && S.closet.includes(i); return `<button class="thing" data-i="${i}" ${have ? 'disabled' : ''}><img alt="" data-t="${CLOTHES[i] ? 'cloth' : 'item'}:${i}">${thing(i).n}<span class="price ${thing(i).p > S.coins ? 'no' : ''}">${have ? 'Уже есть' : '<i class="coin"></i> ' + thing(i).p}</span></button>`; }).join('');
      $$('.thing', b).forEach(t => t.onclick = () => { const i = t.dataset.i, p = thing(i).p; if (S.coins < p) { Sound.play('bad'); return this.toast(`Не хватает: ещё ${thingsWord(p - S.coins)}. Их дают в мини-играх`); } S.coins -= p; gain(i); Sound.play('coin'); this.toast(`${thing(i).n}: теперь у тебя`); save(); this.hud(); draw(); });
    };
    $$('.tab', b).forEach(t => t.onclick = () => { cat = t.dataset.c; draw(); }); draw();
  },
  food() {
    const b = this.sheet('Чем угостить?', `<div class="foods">${FOODS.map((f, i) => `<button class="food" data-i="${i}"><img alt="" data-t="m:${FOOD3[f[1]]}">${f[1]}<br><span class="price"><i class="coin"></i> ${f[2]}</span></button>`).join('')}</div>`, { size: 'm' });
    $$('.food', b).forEach(e => e.onclick = () => { const f = FOODS[e.dataset.i]; if (S.sat >= 99) return this.toast('Уже сытый животик!'); if (S.coins < f[2]) return this.toast('Не хватает монет. Их дают в мини-играх'); S.coins -= f[2]; S.sat = clamp(S.sat + f[3], 0, 100); S.joy = clamp(S.joy + 3, 0, 100); save(); this.close(); this.hud(); Sound.play('good'); World.feed(FOOD3[f[1]]); setTimeout(() => { World.cheer(); World.say(pick(['Ням-ням!', 'Вкуснотища!', 'Спасибо!'])); }, 1900); });
  },
  // ---------- список игр ----------
  games() {
    const nb = nextBig(), w = wonGames(), list = [...GAME_LIST, ...(G?.quiz?.length ? [['quiz', 'Про нас', '💞']] : [])];
    const b = this.sheet('Мини-игры', `${nb ? `<div class="prog"><img alt="" data-t="m:p_crown"><span>Главный приз: победи в ${nb} ${plural(nb, 'разной игре', 'разных играх', 'разных играх')}</span><div class="bar"><i style="width:${Math.min(100, w / nb * 100)}%"></i></div><b>${Math.min(w, nb)}/${nb}</b></div>` : ''}<div class="games">${list.map(([id, n, i]) => `<button class="gc ${S.wins[id] ? 'done' : ''}" data-g="${id}"><img alt="" data-t="game:${id}"><b>${n}</b><small>${S.wins[id] ? `Уровень ${level(id)}` : 'Приз: ' + POOL_NAMES[POOLS[id]]}</small></button>`).join('')}</div>`);
    $$('.gc', b).forEach(e => e.onclick = () => { this.close(); Games.start(e.dataset.g); });
  },
  // ---------- купоны ----------
  prizes() {
    const mine = G.prizes.filter(p => S.got[p.id]), hidden = G.prizes.some(p => left(p) > 0), nb = nextBig();
    const b = this.sheet('Мои купоны', `<div class="coupons">${mine.map(p => { const n = S.got[p.id] - usedCount(p.id); return `<div class="cw">${couponHTML(p, { from: G.from, badge: n > 1 ? '×' + n : n ? '' : 'Использован', cls: n ? '' : 'off' })}${n ? `<button class="btn" data-i="${esc(p.id)}">${p.g === 'big' ? 'Получить' : 'Использовать'}</button>` : ''}</div>`; }).join('')}${nb ? `<div class="lock"><img alt="" data-t="m:p_crown"><span>Главный приз откроется после побед в ${nb} разных играх. Сейчас: ${wonGames()}</span></div>` : ''}${hidden ? '<div class="lock"><img alt="" data-t="m:p_gift"><span>Новые купоны прячутся в мини-играх. Первая победа в каждой игре всегда приносит купон</span></div>' : ''}</div>`);
    $$('.cw .btn', b).forEach(e => e.onclick = () => this.redeem(G.prizes.find(p => p.id === e.dataset.i)));
  },
  redeem(p) {
    const b = this.sheet('Использовать купон?', `${couponHTML(p, { from: G.from })}<p class="mt center">Он отметится как использованный. Покажи этот экран${G.from ? ' или отправь сообщение' : ''}, и подарок твой.</p><div class="row mt" style="justify-content:center"><button class="btn y">Да, хочу сейчас</button><button class="btn g n">Приберегу</button></div>`, { size: 'm' });
    $('.n', b).onclick = () => this.prizes();
    $('.y', b).onclick = () => {
      if (S.got[p.id] - usedCount(p.id) < 1) return this.prizes(); S.used.push({ id: p.id, at: Date.now() }); save(); this.nav(); Sound.play('win'); this.confetti();
      const d = new Date().toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), txt = `Использую купон «${p.t}» 💝 (${d})`;
      const c = this.sheet('Купон активирован', `${couponHTML(p, { from: G.from })}<p class="mt center">${d}</p><div class="row mt" style="justify-content:center"><button class="btn cp">Скопировать сообщение</button><button class="btn g n">К купонам</button></div>`, { size: 'm' });
      $('.n', c).onclick = () => this.prizes(); $('.cp', c).onclick = () => this.copy(txt, 'Сообщение скопировано, теперь его можно отправить');
    };
  },
  async copy(t, ok) { try { await navigator.clipboard.writeText(t); this.toast(ok); } catch { prompt('Скопируй текст:', t); } },
  // ---------- выдача призов после победы ----------
  reward(game, coins, done) {
    const first = !S.wins[game]; S.wins[game] = (S.wins[game] || 0) + 1; S.total++; S.coins += coins; S.joy = clamp(S.joy + 10, 0, 100);
    const id = rollThing(game); gain(id); const personal = rollPersonal(game, first); save(); this.hud(); this.nav();
    const cols = shuffle([['#ef4f68', '#fff'], ['#4fc9ae', '#ffd34d'], ['#9a82f0', '#fff'], ['#5fb0f0', '#ff9db6']]).slice(0, 3);
    Sound.play('win'); this.confetti(50);
    const b = this.sheet('Победа! Выбери коробку', `<p class="center">Монеты за игру: <i class="coin"></i> +${coins}</p><div class="boxes"></div>`, { size: 'm', lock: 1 });
    Show3.boxes($('.boxes', b), cols, () => {
      const t = thing(id), cl = !!CLOTHES[id];
      const c = this.sheet(cl ? 'Обновка в гардероб' : ITEMS[id].pet ? 'Новый друг на полянку' : 'Новая вещь для полянки', `<div class="center"><div class="reveal"></div><h2>${t.n}</h2><div class="row mt" style="justify-content:center">${personal ? '<button class="btn nx">Тут есть кое-что ещё…</button>' : `<button class="btn go">${cl ? 'Надеть' : 'Поставить на полянку'}</button><button class="btn g nx">Дальше</button>`}</div></div>`, { size: 's', lock: 1 }); Show3.item($('.reveal', c), id);
      const fin = () => { this.close(); done(); };
      $('.nx', c).onclick = () => personal ? this.personal(personal, fin) : fin();
      $('.go', c)?.addEventListener('click', () => { this.close(); Games.quit(); if (cl) { S.wear[CLOTHES[id].s] = id; save(); World.drawChar(); this.hud(); World.cheer(); World.say('Ну как я тебе?'); } else { this.cat = ITEMS[id].cat; this.editMode(true); World.place(id); this.tray(); } });
    });
  },
  personal(p, fin) {
    Sound.play('win'); this.confetti(110);
    const b = this.sheet(p.g === 'big' ? 'Это главный приз!' : `Купон${G.from ? ' от: ' + esc(G.from) : ''}`, `<div class="reveal shine">${couponHTML(p, { from: G.from })}</div><p class="center mt">Он сохранён в разделе «Мои купоны». Используй, когда захочешь.</p><div class="center mt"><button class="btn">Ура!</button></div>`, { size: 'm', lock: 1 });
    $('.btn', b).onclick = fin;
  },
  confetti(n = 80) { for (let i = 0; i < n; i++) { const d = el('<i class="conf"></i>'); d.style.cssText = `left:${rnd(0, 100)}vw;background:${pick(['#e0505f', '#f7c948', '#8fd0c0', '#a99be0', '#8ec5ea'])};--dx:${rnd(-90, 90)}px;animation-duration:${rnd(1.8, 3.6)}s;animation-delay:${rnd(0, .5)}s`; document.body.append(d); setTimeout(() => d.remove(), 4300); } },
  settings() {
    const b = this.sheet('Настройки', `<div class="row"><button class="btn g" data-a="sound">${S.sound ? 'Звуки включены' : 'Звуки выключены'}</button><button class="btn g" data-a="music">${S.music ? 'Музыка включена' : 'Музыка выключена'}</button>${G?.letter ? '<button class="btn g" data-a="letter">Перечитать письмо</button>' : ''}</div><h2 class="mt" style="font-size:19px">Управление</h2><p>Клик по поляне ведёт персонажа, стрелки или WASD тоже. Два пальца на трекпаде двигают поляну, щипок приближает, клавиши Q и E поворачивают (или потяни с зажатой правой кнопкой). Клик по персонажу, питомцам и мебели даёт сюрпризы.</p><h2 class="mt" style="font-size:19px">Прогресс</h2><p>Он хранится в этом браузере. Чтобы перенести игру на другое устройство, скопируй код сохранения и вставь его там.</p><div class="row mt"><button class="btn g" data-a="exp">Скопировать код</button><button class="btn g" data-a="imp">Вставить код</button></div>`, { size: 'm' });
    $$('[data-a]', b).forEach(e => e.onclick = async () => ({
      sound: () => { S.sound = S.sound ? 0 : 1; Sound.on = !!S.sound; save(); this.settings(); }, music: () => { S.music = S.music ? 0 : 1; Sound.music = !!S.music; S.music ? Sound.startMusic() : Sound.stopMusic(); save(); this.settings(); },
      letter: () => { const c = this.letter(); $('.btn', c).onclick = () => this.close(); }, exp: async () => this.copy(await Codec.pack({ g: G?.id || 'solo', s: S }), 'Код сохранения скопирован'),
      imp: async () => { const t = prompt('Вставь код сохранения:'); if (!t) return; try { const d = await Codec.unpack(t.trim()); if (!d?.s?.placed || d.g !== (G?.id || 'solo')) throw 0; S = { ...fresh(), ...d.s }; save(); location.reload(); } catch { this.toast('Этот код не подошёл'); } }
    })[e.dataset.a]());
  }
};
