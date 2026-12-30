// Интерфейс: панели, магазин, гардероб, подарки, коробки с призами
const thingsWord = n => `${n} ${plural(n, 'монета', 'монеты', 'монет')}`;
const FOOD3 = { Мандарин: 'p_orange', Печенье: 'p_cookie', Какао: 'c_tea', Блинчики: 'c_breakfast', Клубника: 'p_berry', Сырок: 'p_cheese', Супчик: 'p_soup', Тортик: 'p_cake' };
const UI = {
  open: null, cat: 'furn',
  async boot() {
    const r = await loadAll(); await new Promise(r => setTimeout(r, 30)); World.init(); this.hud(); this.nav(); this.toolbar(); Keep.init(); Acc.start();
    $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && this.closable) this.close(); });
    if (r.broken) this.toast('Ссылка открылась не полностью. Попроси прислать её ещё раз');
    if (!S.char || Acc.need) this.welcome(); else this.show(true);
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
    this.show(false); if (Acc.need) return this.gate();
    const b = this.sheet('', `<div class="title"><p>${G?.to ? esc(G.to) + ', это для тебя' : 'Уютная новогодняя игра'}</p><h1>Моя полянка</h1><div class="env"></div><button class="btn big">Открыть подарок</button><button class="lnk fl">У меня есть файл с островом</button>${G ? '' : `<button class="lnk lg">${LANG.name}</button>`}</div>`, { lock: 1, bare: 1 }); const go = Show3.gift($('.env', b), () => { if (!(G?.letter || G?.to)) return this.choose(); const c = this.letter(1); $('.btn', c).onclick = () => this.choose(); }); $('.env', b).classList.add('gift'); $('.fl', b).onclick = () => Keep.pick(); $('.lg', b)?.addEventListener('click', () => LANG.go()); 
    $('.btn', b).onclick = $('.env', b).onclick = () => { Sound.wake(); $('.title', b).classList.add('op'); $$('.btn,.lnk', b).forEach(e => e.disabled = true); go(); };
  },
  // Без аккаунта дальше заставки не пройти
  gate() {
    const lost = Acc.state === 'lost', st = Acc.stray, b = this.sheet('', `<div class="title"><p>${lost ? 'Нужно войти в аккаунт ещё раз' : st ? 'Твой остров на месте. Создай аккаунт, и он сохранится в нём' : G?.to && Acc.may(G.id) ? esc(G.to) + ', это для тебя' : 'Уютная новогодняя игра'}</p><h1>Моя полянка</h1><div class="env"></div><button class="btn big nw">${lost ? 'Войти' : 'Создать аккаунт'}</button><button class="lnk ac">${lost ? 'Создать новый аккаунт' : 'У меня есть аккаунт'}</button><button class="lnk fl">У меня есть файл с островом</button>${G ? '' : `<button class="lnk lg">${LANG.name}</button>`}</div>`, { lock: 1, bare: 1 });
    Show3.gift($('.env', b), () => {}); $('.env', b).classList.add('gift'); $('.nw', b).onclick = $('.env', b).onclick = () => Acc.form(!lost); $('.ac', b).onclick = () => Acc.form(lost); $('.fl', b).onclick = () => Keep.pick(); $('.lg', b)?.addEventListener('click', () => LANG.go());
  },
  letter(first) { const tx = (G.letter || 'С Новым годом! Эта полянка только для тебя.') + (G.from ? `\n\n${G.from}` : ''); return this.sheet('Письмо для тебя', `<div class="letter${first ? ' slow' : ''}">${first ? tx.split('\n').map((l, i, L) => `<span style="--d:${Math.min(.45, 4 / L.length) * i + .4}s">${esc(l)}\n</span>`).join('') : esc(tx)}</div><div class="center mt"><button class="btn">${first ? 'Дальше' : 'Закрыть'}</button></div>`, { size: 'm', lock: first }); },
  choose() {
    let c = S.char || 'bear';
    const b = this.sheet('Кто будет жить на полянке?', `<div class="chars">${Object.entries(CHARS).map(([k, v]) => `<button class="ch" data-c="${k}"><img alt="" data-t="hero:${k}">${v.n}</button>`).join('')}</div><div class="row mt" style="flex-wrap:nowrap"><input class="field" maxlength="16" placeholder="Имя, например Пончик" value="${esc(S.name)}" aria-label="Имя персонажа"><button class="btn">Готово</button></div>`, { size: 'm', lock: !S.char });
    const mark = () => $$('.ch', b).forEach(e => e.classList.toggle('on', e.dataset.c === c)); mark();
    $$('.ch', b).forEach(e => e.onclick = () => { c = e.dataset.c; Sound.wake(); Sound.play('pop'); mark(); });
    $('.btn', b).onclick = () => { const first = !S.char; S.char = c; S.name = $('.field', b).value.trim() || CHARS[c].n; save(); this.close(); this.show(true); this.hud(); World.drawChar(); if (first) return Guide.arrive(); World.cheer(); World.say('Это я!', 3500); };
  },
  // ---------- верх и низ ----------
  hud() {
    $('#hud').innerHTML = `<button class="me" data-a="char" title="Сменить персонажа"><img alt="" data-t="face:${[S.char || 'bear', ...['hat', 'face'].map(k => S.wear[k] ? S.wear[k] + (S.wear.dye?.[S.wear[k]] ? '.' + S.wear.dye[S.wear[k]] : '') : '')].join('~')}"><b>${esc(S.name || 'Друг')}</b></button><button class="pill" data-a="food" title="Покормить" aria-label="Покормить"><img alt="" data-t="m:p_cookie"><span class="bar"><i style="width:${S.sat}%"></i></span></button><div class="pill" title="Настроение: гладь персонажа и играй"><img alt="" data-t="m:p_heart"><span class="bar j"><i style="width:${S.joy}%"></i></span></div><div class="pill"><i class="coin"></i> ${purse()}</div><span class="sp"></span><button class="ico" data-a="photo" aria-label="Фоторежим" title="Фоторежим"><svg viewBox="0 0 24 24" fill="none" stroke="#6b4a63" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" width="26"><path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.2" r="3.4"/></svg></button><button class="ico" data-a="night" aria-label="День или вечер" title="День или вечер"><img alt="" data-t="m:${S.night ? 'sunstatue' : 'p_moon'}"></button><button class="ico" data-a="season" aria-label="Зима или лето" title="Зима или лето"><img alt="" data-t="m:${S.season === 'winter' ? 'sunflower' : 'snowman'}"></button><button class="ico" data-a="set" aria-label="Настройки" title="Настройки"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg></button><div class="cam"><button data-r="-1" aria-label="Повернуть полянку влево" title="Повернуть (Q)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(-1)"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/></svg></button><button data-r="1" aria-label="Повернуть полянку вправо" title="Повернуть (E)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5"/></svg></button><button data-z="1.35" aria-label="Ближе" title="Ближе">+</button><button data-z=".74" aria-label="Дальше" title="Дальше">−</button></div>`;
    $$('#hud .cam button').forEach(b => b.onclick = () => { Sound.play('tap'); b.dataset.r ? World.rotate(b.dataset.r * Math.PI / 6) : World.zoom(+b.dataset.z); });
    $$('#hud [data-a]').forEach(e => e.onclick = () => { Sound.wake(); Sound.play('tap'); ({ photo: () => this.photo(), char: () => this.choose(), food: () => this.food(), night: () => { S.night = S.night ? 0 : 1; World.ambient(); this.hud(); save(); }, season: () => { S.season = S.season === 'winter' ? 'summer' : 'winter'; World.ambient(); this.hud(); save(); }, set: () => this.settings() })[e.dataset.a](); });
  },
  waiting() { return Object.entries(S.got).reduce((a, [id, n]) => a + n - usedCount(id), 0); },
  nav() {
    const w = this.waiting();
    $('#nav').innerHTML = [['games', 'i_games', 'Игры', 'main'], ['edit', 'i_edit', 'Обустроить'], ['ward', 'i_ward', 'Гардероб'], ['shop', 'i_shop', 'Магазин'], ['map', 'p_map', 'Остров'], ['album', 'p_book', 'Альбом'], ...(G?.prizes?.length ? [['prizes', 'i_coupon', 'Мои купоны']] : [])].map(([a, i, t, c]) => `<button data-a="${a}" class="${c || ''}"><img alt="" data-t="m:${i}"><span>${t}</span><kbd></kbd>${a === 'prizes' && w ? `<span class="badge">${w}</span>` : a === 'album' && albumReady() ? '<span class="badge">!</span>' : ''}</button>`).join('');
    $$('#nav button').forEach(e => e.onclick = () => { Sound.wake(); Sound.play('tap'); ({ games: () => this.games(), edit: () => this.editMode(true), ward: () => this.wardrobe(), shop: () => this.shop(), map: () => this.map(), album: () => this.album(), prizes: () => this.prizes() })[e.dataset.a](); });
  },
  // ---------- обустройство ----------
  toolbar() { const v = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`; $('#tools').innerHTML = [['flip', v('M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5'), 'Повернуть', 'R'], ['paint', '<i class="pal"></i>', 'Перекрасить'], ['minus', v('M5 12h14'), 'Меньше', '−'], ['plus', v('M5 12h14M12 5v14'), 'Больше', '+'], ['copy', v('M9 9h11v11H9zM15 5H4v11'), 'Ещё такой же', 'C'], ['store', v('M4 8h16v12H4zM3 4h18v4H3zM10 12h4'), 'Убрать в запасы', 'Del'], ['ok', v('M5 13l5 5L19 7'), 'Готово']].map(a => `<button data-a="${a[0]}" data-tip="${a[2]}${a[3] ? ' · ' + a[3] : ''}" aria-label="${a[2]}">${a[1]}</button>`).join(''); $$('#tools button').forEach(b => b.onclick = () => World.act(b.dataset.a)); },
  paints(p) { const o = $('#paints'); if (o) { o.remove(); if (o.dataset.u == p.u) return; } const d = el(`<div id="paints" data-u="${p.u}"><button data-c="0" title="Как было" aria-label="Вернуть цвет">↺</button>${TINT.map((c, i) => `<button data-c="${i + 1}" class="${p.c === i + 1 ? 'on' : ''}" style="--c:${c}" aria-label="Цвет ${i + 1}"></button>`).join('')}<span><i class="coin"></i> 5</span></div>`); $('#tools').append(d); $$('button', d).forEach(b => b.onclick = e => { e.stopPropagation(); const c = +b.dataset.c; if (c && S.coins < 5) return this.toast('Краска стоит 5 монет'); if (c && c !== p.c) S.coins -= 5; p.c = c || undefined; World.paint(p); Sound.play('pop'); save(); this.hud(); d.remove(); }); },
  editMode(on) { World.setEdit(on); $('#nav').hidden = on; $('#tray').hidden = !on; if (on) { if (!Object.keys(ITEMS).some(i => ITEMS[i].cat === this.cat && freeCount(i))) this.cat = Object.keys(CATS).find(c => Object.keys(ITEMS).some(i => ITEMS[i].cat === c && freeCount(i))) || this.cat; this.tray(); } else save(); },
  tray() {
    const t = $('#tray'); if (t.hidden) return; const keep = $('.strip', t)?.scrollLeft || 0; const ids = Object.keys(ITEMS).filter(i => ITEMS[i].cat === this.cat && freeCount(i));
    t.innerHTML = `<div class="row"><div class="tabs">${Object.entries(CATS).map(([k, v]) => `<button class="tab ${k === this.cat ? 'on' : ''}" data-c="${k}"><img alt="" data-t="${k === 'cloth' ? 'm:i_ward' : k === 'won' ? 'm:ferris' : 'item:' + CAT_PIC[k]}">${v[1]}</button>`).join('')}</div><span class="sp"></span><button class="btn" style="padding:8px 22px">Готово</button></div><div class="strip">${ids.map(i => `<button class="thing" data-i="${i}"><img alt="" data-t="item:${i}">${ITEMS[i].n}<span class="cnt">${freeCount(i)}</span></button>`).join('') || '<div class="empty">Здесь пока пусто. Новые вещи ждут в мини-играх и в магазине.<br>Всё, что уже стоит на острове, можно двигать мышкой.</div>'}</div>`;
    $('.strip', t).scrollLeft = keep; $$('.tab', t).forEach(b => b.onclick = () => { this.cat = b.dataset.c; this.tray(); }); $('.btn', t).onclick = () => this.editMode(false);
    $$('.thing', t).forEach(b => b.onclick = () => { World.place(b.dataset.i); this.tray(); });
  },
  // ---------- магазин ----------
  shop(cat = 'furn', sub = 'hat') {
    const b = this.sheet('Магазин', `<div class="tabs">${Object.entries({ ...CATS, won: ['', 'Чудеса'], cloth: ['', 'Одежда'] }).map(([k, v]) => `<button class="tab" data-c="${k}"><img alt="" data-t="${k === 'cloth' ? 'm:i_ward' : k === 'won' ? 'm:ferris' : 'item:' + CAT_PIC[k]}">${v[1]}</button>`).join('')}</div><div class="grid mt"></div>`, { head: `<div class="pill" style="box-shadow:none;background:#fdf0cd"><i class="coin"></i> <span class="cn"></span></div>` });
    const draw = () => {
      $('#modal .cn').textContent = purse(); $$('.tab[data-c]', b).forEach(t => t.classList.toggle('on', t.dataset.c === cat));
      $('.grid', b).classList.toggle('wide', cat === 'won'); if (cat === 'won') { const w = isl('won'); $('.grid', b).innerHTML = WONDERS.map(a => `<button class="thing" data-w="${a[0]}" ${w[a[0]] ? 'disabled' : ''}><img alt="" data-t="m:${a[3]}">${a[1]}<small>${a[4]}</small><span class="price ${a[2] > S.coins ? 'no' : ''}">${w[a[0]] ? 'Уже на острове' : '<i class="coin"></i> ' + a[2]}</span></button>`).join(''); $$('.thing', b).forEach(t => t.onclick = () => { const a = WONDERS.find(q => q[0] === t.dataset.w); if (S.coins < a[2]) { Sound.play('bad'); return this.toast(`Не хватает: ещё ${thingsWord(a[2] - S.coins)}. Их дают в мини-играх и за заказы`); } S.coins -= a[2]; w[a[0]] = 1; save(); this.hud(); this.close(); World.isle.syncWonders(1); Sound.play('win'); this.confetti(120); this.banner('Чудо острова', a[1], a[4]); }); return; }
      $('.sub', b)?.remove(); if (cat === 'cloth') { const look = Array.isArray(sub) ? sub : null; $('.grid', b).before(el(`<div class="tabs sub mt">${look ? `<button class="tab on" data-q="look">${look[1]}</button>` : ''}${Object.entries(SLOTS).map(([k, v]) => `<button class="tab ${sub === k ? 'on' : ''}" data-q="${k}">${v}</button>`).join('')}</div>`)); $$('.sub .tab', b).forEach(t => t.onclick = () => { if (t.dataset.q !== 'look') sub = t.dataset.q; draw(); }); }
      $('.grid', b).innerHTML = (cat !== 'cloth' ? poolIds(cat) : Array.isArray(sub) ? sub[2] : poolIds(cat).filter(i => CLOTHES[i].s === sub)).sort((a, c) => thing(a).p - thing(c).p).map(i => { const have = CLOTHES[i] && S.closet.includes(i); return `<button class="thing" data-i="${i}" ${have ? 'disabled' : ''}><img alt="" data-t="${CLOTHES[i] ? 'cloth' : 'item'}:${i}">${thing(i).n}<span class="price ${thing(i).p > S.coins ? 'no' : ''}">${have ? 'Уже есть' : '<i class="coin"></i> ' + thing(i).p}</span>${ITEMS[i] && ownsAny(i) ? `<span class="cnt">${freeCount(i) + placedCount(i)}</span>` : ''}</button>`; }).join('');
      $$('.thing', b).forEach(t => t.onclick = () => { const i = t.dataset.i, p = thing(i).p; if (S.coins < p) { Sound.play('bad'); return this.toast(`Не хватает: ещё ${thingsWord(p - S.coins)}. Их дают в мини-играх`); } S.coins -= p; gain(i); Sound.play('coin'); this.toast(`${thing(i).n}: теперь у тебя`); save(); this.hud(); draw(); });
    };
    $$('.tab[data-c]', b).forEach(t => t.onclick = () => { cat = t.dataset.c; draw(); }); draw();
  },
  food() {
    const mine = Object.keys(isl('pan')).filter(k => MADE[k] && !MADE[k][5]); const b = this.sheet('Чем угостить?', `${mine.length ? `<h3>Своё, из мастерских</h3><div class="foods mt">${mine.map(k => `<button class="food own" data-k="${k}"><img alt="" data-t="m:${MADE[k][1]}">${MADE[k][0]}<br><span class="price">есть ${have('pan', k)}</span></button>`).join('')}</div><h3 class="mt">Купить</h3>` : ''}<div class="foods mt">${FOODS.map((f, i) => `<button class="food" data-i="${i}"><img alt="" data-t="m:${FOOD3[f[1]]}">${f[1]}<br><span class="price"><i class="coin"></i> ${f[2]}</span></button>`).join('')}</div>`, { size: 'm' });
    $$('.food.own', b).forEach(e => e.onclick = () => { const m = MADE[e.dataset.k]; if (S.sat >= 99) return this.toast('Уже сытый животик!'); addTo('pan', e.dataset.k, -1); S.sat = clamp(S.sat + 28, 0, 100); S.joy = clamp(S.joy + 6, 0, 100); save(); this.close(); this.hud(); Sound.play('good'); World.feed(m[1]); setTimeout(() => { World.cheer(); World.say(pick(['Сами сделали!', 'Вкуснее магазинного!', 'Ням-ням!'])); }, 1900); });
    $$('.food:not(.own)', b).forEach(e => e.onclick = () => { const f = FOODS[e.dataset.i]; if (S.sat >= 99) return this.toast('Уже сытый животик!'); if (S.coins < f[2]) return this.toast('Не хватает монет. Их дают в мини-играх'); S.coins -= f[2]; S.sat = clamp(S.sat + f[3], 0, 100); S.joy = clamp(S.joy + 3, 0, 100); save(); this.close(); this.hud(); Sound.play('good'); World.feed(FOOD3[f[1]]); setTimeout(() => { World.cheer(); World.say(pick(['Ням-ням!', 'Вкуснотища!', 'Спасибо!'])); }, 1900); });
  },
  // ---------- список игр ----------
  games() {
    const nb = nextBig(), w = wonGames(), list = [...GAME_LIST, ...(G?.quiz?.length ? [['quiz', 'Про нас', '💞']] : [])];
    const b = this.sheet('Мини-игры', `${nb ? `<div class="prog"><img alt="" data-t="m:p_crown"><span>Главный приз: победи в ${nb} ${plural(nb, 'разной игре', 'разных играх', 'разных играх')}</span><div class="bar"><i style="width:${Math.min(100, w / nb * 100)}%"></i></div><b>${Math.min(w, nb)}/${nb}</b></div>` : ''}<div class="games">${list.map(([id, n, i]) => `<button class="gc ${S.wins[id] ? 'done' : ''}" data-g="${id}"><img alt="" data-t="game:${id}"><b>${n}</b><small>${S.wins[id] ? `Уровень ${level(id)}` : 'Вещи: ' + POOL_NAMES[POOLS[id]]}${S.best[id] ? ` · рекорд ${S.best[id]}` : ''}</small></button>`).join('')}</div>`);
    $$('.gc', b).forEach(e => e.onclick = () => { this.close(); Games.start(e.dataset.g); });
  },
  // ---------- купоны ----------
  prizes() {
    const mine = G.prizes.filter(p => S.got[p.id]), hidden = G.prizes.some(p => left(p) > 0), nb = nextBig();
    const b = this.sheet('Мои купоны', `<div class="coupons">${mine.map(p => { const n = S.got[p.id] - usedCount(p.id); return `<div class="cw">${couponHTML(p, { from: G.from, badge: n > 1 ? '×' + n : n ? '' : 'Использован', cls: n ? '' : 'off' })}${n ? `<button class="btn" data-i="${esc(p.id)}">${p.g === 'big' ? 'Получить' : 'Использовать'}</button>` : ''}</div>`; }).join('')}${nb ? `<div class="lock"><img alt="" data-t="m:p_crown"><span>Главный приз откроется после побед в ${nb} разных играх. Сейчас: ${wonGames()}</span></div>` : ''}${hidden ? '<div class="lock"><img alt="" data-t="m:p_gift"><span>Новые купоны прячутся в мини-играх. Они редкие, зато настоящие</span></div>' : ''}</div>`);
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
    const first = !S.wins[game]; S.wins[game] = (S.wins[game] || 0) + 1; S.total++; S.joy = clamp(S.joy + 10, 0, 100);
    const r = rollReward(game, first, coins), id = r.id; save(); this.nav();
    const cols = shuffle([['#ef4f68', '#fff'], ['#4fc9ae', '#ffd34d'], ['#9a82f0', '#fff'], ['#5fb0f0', '#ff9db6']]).slice(0, 3);
    Sound.play('win'); this.confetti(50); const fin = () => { this.close(); done(); };
    const b = this.sheet('Победа! Выбери коробку', `<p class="center">Внутри монеты, вещь для острова или редкий купон</p><div class="boxes"></div>`, { size: 'm', lock: 1 });
    Show3.boxes($('.boxes', b), cols, () => {
      this.hud(); if (r.p) return this.personal(r.p, fin);
      if (!id) { const c = this.sheet('Монетки!', `<div class="center"><div class="reveal"></div><h2><i class="coin"></i> +${r.n}</h2><p class="mt soft">Их ждут в магазине: там дома, чудеса и мастерские.</p><div class="row mt" style="justify-content:center"><button class="btn nx">Дальше</button><button class="btn g sh">В магазин</button></div></div>`, { size: 's', lock: 1 }); Show3.item($('.reveal', c), 'c_gold'); Sound.play('coin'); $('.nx', c).onclick = fin; $('.sh', c).onclick = () => { this.close(); Games.quit(); this.shop('big'); }; return; }
      const t = thing(id), cl = !!CLOTHES[id];
      const c = this.sheet(cl ? 'Обновка в гардероб' : ITEMS[id].pet ? 'Новый друг на острове' : 'Новая вещь для острова', `<div class="center"><div class="reveal"></div><h2>${t.n}${r.n > 1 ? ' × ' + r.n : ''}</h2><div class="row mt" style="justify-content:center"><button class="btn go">${cl ? 'Надеть' : 'Поставить на острове'}</button><button class="btn g nx">Дальше</button></div></div>`, { size: 's', lock: 1 }); Show3.item($('.reveal', c), id);
      $('.nx', c).onclick = fin;
      $('.go', c).onclick = () => { this.close(); Games.quit(); if (cl) { S.wear[CLOTHES[id].s] = id; save(); World.drawChar(); this.hud(); World.cheer(); World.say('Ну как я тебе?'); } else { this.cat = ITEMS[id].cat; this.editMode(true); World.place(id); this.tray(); } };
    });
  },
  personal(p, fin) {
    Sound.play('win'); this.confetti(110);
    const b = this.sheet(p.g === 'big' ? 'Это главный приз!' : `Купон${G.from ? ' от: ' + esc(G.from) : ''}`, `<div class="reveal shine">${couponHTML(p, { from: G.from })}</div><p class="center mt">Он сохранён в разделе «Мои купоны». Используй, когда захочешь.</p><div class="center mt"><button class="btn">Ура!</button></div>`, { size: 'm', lock: 1 });
    $('.btn', b).onclick = fin;
  },
  confetti(n = 80) { for (let i = 0; i < n; i++) { const d = el('<i class="conf"></i>'); d.style.cssText = `left:${rnd(0, 100)}vw;background:${pick(['#e0505f', '#f7c948', '#8fd0c0', '#a99be0', '#8ec5ea'])};--dx:${rnd(-90, 90)}px;animation-duration:${rnd(1.8, 3.6)}s;animation-delay:${rnd(0, .5)}s`; document.body.append(d); setTimeout(() => d.remove(), 4300); } },
  settings() {
    const b = this.sheet('Настройки', `<div class="row"><button class="btn g" data-a="sound">${S.sound ? 'Звуки включены' : 'Звуки выключены'}</button><button class="btn g" data-a="music">${S.music ? 'Музыка включена' : 'Музыка выключена'}</button>${G?.letter ? '<button class="btn g" data-a="letter">Перечитать письмо</button>' : ''}<button class="btn g" data-a="lang">${LANG.name}</button></div><h2 class="mt" style="font-size:19px">Управление</h2><p>Клик ведёт персонажа, стрелки или WASD тоже, а с Shift он бежит. Пробел: прыжок. Цифры открывают разделы меню, H прячет подсказки. F: поговорить или потрогать то, что рядом. M: карта и дела. Q и E, два пальца на трекпаде или мышка с нажатием поворачивают камеру, щипок приближает. Клик по питомцу, грядке или мастерской открывает заботу, урожай и рецепты.</p><h2 class="mt" style="font-size:19px">Прогресс</h2>${Acc.can && !trial() ? `<p>${Acc.me ? `Остров и купоны сохраняются в аккаунте <b>${esc(Acc.me.l)}</b>. ${Acc.status()}.` : 'Остров и купоны хранятся в этом браузере, а Safari может забыть их, если долго не заходить в игру. Заведи аккаунт, и они будут сохраняться сами и вернутся в любом браузере.'}</p><div class="row mt"><button class="btn" data-a="acc">${Acc.me ? 'Аккаунт' : 'Завести аккаунт или войти'}</button></div><p class="mt">Ещё остров можно сохранить в файл, на всякий случай.</p>` : '<p>Остров и купоны хранятся в этом браузере, а Safari может забыть их, если долго не заходить в игру. Сохрани файл, и всё получится вернуть здесь или на другом компьютере.</p>'}<p class="mt soft">${S.bk?.t ? 'Последний файл: ' + new Date(S.bk.t).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'Файл ещё ни разу не сохраняли'}</p><div class="row mt"><button class="btn${Acc.can ? ' g' : ''}" data-a="file">Сохранить в файл</button><button class="btn g" data-a="pick">Вернуть из файла</button>${Keep.before() ? '<button class="btn g" data-a="undo">Вернуть прежний остров</button>' : ''}</div><div class="row mt"><button class="lnk" data-a="exp">Скопировать кодом</button><button class="lnk" data-a="imp">Вставить код</button></div>`, { size: 'm' });
    $$('[data-a]', b).forEach(e => e.onclick = async () => ({
      sound: () => { S.sound = S.sound ? 0 : 1; Sound.on = !!S.sound; save(); this.settings(); }, music: () => { S.music = S.music ? 0 : 1; Sound.music = !!S.music; S.music ? Sound.startMusic() : Sound.stopMusic(); save(); this.settings(); },
      letter: () => { const c = this.letter(); $('.btn', c).onclick = () => this.close(); }, acc: () => Acc.open(), lang: () => LANG.go(), file: async () => { await Keep.file(); this.settings(); }, pick: () => Keep.pick(), undo: () => Keep.offer({ g: G?.id || 'solo', s: Keep.before() }), exp: async () => this.copy(await Codec.pack({ g: G?.id || 'solo', s: S, gift: G || null }), 'Код сохранения скопирован'),
      imp: async () => { const t = prompt('Вставь код сохранения:'); if (!t) return; try { await Keep.offer(await Keep.parse(t)); } catch { this.toast('Этот код не подошёл'); } }
    })[e.dataset.a]());
  }
};
