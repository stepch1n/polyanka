// Спокойные игры: органайзер, пары, сладкий 2048, лесной хор, лишний, кондитерская, викторина
const ORG = [
  ['Косметичка', [['Макияж', '💄💅🖌️🪞'], ['Уход', '🧴🧼🧽🪥'], ['Украшения', '💍📿👑💎'], ['Свечи по росту', '🕯️', 4]]],
  ['Холодильник', [['Фрукты', '🍎🍌🍇🍓'], ['Овощи', '🥕🥦🍅🥒'], ['Сладкое', '🍰🍩🍫🧁'], ['Молоко по росту', '🥛', 4]]],
  ['Рабочий стол', [['Рисование', '✏️🖍️🖌️🖊️'], ['Книги', '📕📗📘📙'], ['Техника', '💻📱🎧📷'], ['Кактусы по росту', '🌵', 4]]],
  ['Новогодняя коробка', [['На ёлку', '🔔⭐🎀🍭'], ['На стол', '🍊🍪🍾🧀'], ['На прогулку', '🛷⛸️🎿🧤'], ['Ёлочки по росту', '🎄', 5]]],
  ['Шкаф', [['Одежда', '👚👗👖🧥'], ['Обувь', '👠👟👢🥿'], ['Аксессуары', '👜🧣🎩👓'], ['Мишки по росту', '🧸', 5]]],
  ['Чемодан в отпуск', [['Пляж', '👙🩴👒🕶️🐚'], ['Документы', '🎫💳🗺️📔'], ['Техника', '📷🔋🎧📱⌚'], ['Ракушки по размеру', '🐚', 5]]],
  ['Детская', [['Игрушки', '🪀🪁🎲🧩🤖'], ['Музыка', '🎸🎹🥁🎺🎻'], ['Спорт', '⚽🏀🎾🏐🎳'], ['Уточки по росту', '🦆', 5]]],
  ['Полка волшебницы', [['Зелья', '🧪🍵🏺🍯⚗️'], ['Звёзды', '🌙⭐☀️🪐☄️'], ['Травы', '🌿🍄🌸🍀🌾'], ['Кристаллы по размеру', '💎', 6]]]
];
const chars = s => [...new Intl.Segmenter('ru', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);
Games.add('organizer', {
  how: 'Перетащи каждую вещь в подходящее отделение. На полке «по росту» расставь от самой маленькой к самой большой.',
  run(x) {
    const [name, comps] = ORG[(x.lvl - 1) % ORG.length], items = []; let left = 0, miss = 0;
    const box = el(`<div class="org"><div class="center"><b>${name}</b></div><div class="drawer">${comps.map(([t, e, n], c) => { const list = n ? Array.from({ length: n }, (_, i) => [e, i]) : chars(e).map(a => [a, -1]); list.forEach(([a, o]) => items.push({ a, c, o, n })); return `<div class="comp" data-c="${c}"><h4>${t}</h4><div class="slots">${list.map((_, i) => `<div class="slot" data-o="${n ? i : -1}"></div>`).join('')}</div></div>`; }).join('')}</div><div class="trayb"></div></div>`);
    x.st.append(box); left = items.length; const total = left, tray = $('.trayb', box), scale = i => i.o < 0 ? 1 : .48 + .62 * i.o / (i.n - 1); x.info(`Осталось: ${left}`);
    for (const it of shuffle(items)) {
      const d = el(`<div class="oi"><span style="display:block;transform:scale(${scale(it)})">${it.a}</span></div>`); tray.append(d); let sx, sy, r;
      const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY); return [b?.closest?.('.comp'), b?.closest?.('.slot')]; };
      const mv = e => { d.style.left = e.clientX - r.width / 2 + 'px'; d.style.top = e.clientY - r.height / 2 + 'px'; const [c] = at(e); $$('.comp', box).forEach(q => q.classList.toggle('hot', q === c)); };
      x.on(d, 'pointerdown', e => { if (d._in || x.over) return; e.preventDefault(); r = d.getBoundingClientRect(); d.setPointerCapture(e.pointerId); d.classList.add('dragging'); d._h = el('<div class="oi" style="visibility:hidden"></div>'); d.before(d._h); mv(e); Sound.play('tap'); x.on(d, 'pointermove', mv); d._mv = mv; });
      const drop = e => {
        if (!d.classList.contains('dragging')) return; d.removeEventListener('pointermove', mv); const [c, sl] = at(e); $$('.comp', box).forEach(q => q.classList.remove('hot')); d.classList.remove('dragging'); d.style.left = d.style.top = '';
        const ok = c && +c.dataset.c === it.c, free = ok && (it.o < 0 ? (sl && !sl.classList.contains('f') ? sl : $('.slot:not(.f)', c)) : (sl ? (+sl.dataset.o === it.o ? sl : null) : null));
        if (free) { d._h.remove(); free.classList.add('f'); free.append(d); d._in = 1; d.style.cursor = 'default'; Sound.play('good'); if (!$('.slot:not(.f)', c)) { c.classList.add('full'); Sound.play('magic'); } x.info(`Осталось: ${--left}`); if (!left) x.win(Math.max(0, 8 - miss)); }
        else { d._h.replaceWith(d); if (c) { miss++; Sound.play('bad'); d.classList.add('shake'); setTimeout(() => d.classList.remove('shake'), 400); } }
      };
      x.on(d, 'pointerup', drop); x.on(d, 'pointercancel', drop);
    }
    void total;
  }
});
Games.add('memory', {
  how: 'Открывай по две карточки и запоминай, где кто спрятался. Собери все пары.',
  run(x) {
    const pets = Object.keys(ITEMS).filter(i => ITEMS[i].pet), n = Math.min(12, 5 + x.lvl), cols = Math.ceil(Math.sqrt(n * 2 * 1.7)), rows = Math.ceil(n * 2 / cols), c = Math.floor(Math.min((x.st.clientWidth - 60) / cols - 10, (x.st.clientHeight - 30) / rows - 14, 132));
    const deck = shuffle(shuffle(pets).slice(0, n).flatMap(p => [p, p])), b = el(`<div class="board" style="--c:${c}px;grid-template-columns:repeat(${cols},${c}px)">${deck.map((_, i) => `<button class="card" data-i="${i}" aria-label="Карточка ${i + 1}">❄️</button>`).join('')}</div>`); x.st.append(b);
    let open = [], found = 0, moves = 0, busy = false; x.info('Ходов: 0');
    x.on(b, 'click', e => { const q = e.target.closest('.card'); if (!q || busy || x.over || q.classList.contains('open')) return; const id = deck[q.dataset.i]; q.classList.add('open'); q.innerHTML = `<img alt="" src="${itemURI(id)}" style="width:80%">`; Sound.play('tap'); open.push(q); if (open.length < 2) return; x.info('Ходов: ' + ++moves); const [a, d] = open; open = [];
      if (deck[a.dataset.i] === deck[d.dataset.i]) { a.classList.add('ok'); d.classList.add('ok'); Sound.play('good'); if (++found === n) x.win(Math.max(0, n * 2 + 4 - moves)); }
      else { busy = true; x.after(800, () => { [a, d].forEach(k => { k.classList.remove('open'); k.textContent = '❄️'; }); busy = false; }); } });
  }
});
const SWEET = ['', '🍬', '🍭', '🍪', '🍩', '🧁', '🍰', '🥧', '🎂', '🍫', '🏰', '👑'], SWEETC = ['', '#fdf3e2', '#fde7e4', '#fbe3c4', '#fbd3dc', '#f7c9b0', '#f6b8c4', '#f3c98a', '#f29fb1', '#d9b08c', '#cdbdf0', '#f7d560'];
Games.add('sweet', {
  how: 'Стрелками (или свайпом) сдвигай сладости. Две одинаковые превращаются в новую, повкуснее.', goal: l => l < 2 ? 6 : l < 5 ? 7 : 8, goalText: g => `приготовить ${SWEET[g]}`,
  run(x) {
    let a = Array(16).fill(0), busy = false; const c = Math.floor(Math.min(118, (x.st.clientHeight - 80) / 4 - 11, (x.st.clientWidth - 70) / 4 - 11)), b = el(`<div class="t48" style="--c:${c}px">${'<div></div>'.repeat(16)}</div>`); x.st.append(b); x.info(`Нужно: ${SWEET[x.goal]}`); $('.sc').hidden = true;
    const draw = nw => [...b.children].forEach((d, i) => { d.className = a[i] ? 'v' + (nw?.includes(i) ? ' new' : '') : ''; d.style.setProperty('--b', SWEETC[a[i]] || ''); d.innerHTML = a[i] ? `${SWEET[a[i]]}<small>${2 ** a[i]}</small>` : ''; });
    const spawn = () => { const e = a.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) { const i = pick(e); a[i] = Math.random() < .85 ? 1 : 2; return i; } };
    const line = (d, i) => [0, 1, 2, 3].map(j => d === 'l' ? i * 4 + j : d === 'r' ? i * 4 + 3 - j : d === 'u' ? j * 4 + i : (3 - j) * 4 + i);
    const slide = (src, d) => { const o = [...src], m = []; for (let i = 0; i < 4; i++) { const ix = line(d, i), v = ix.map(k => src[k]).filter(Boolean), r = []; for (let j = 0; j < v.length; j++) if (v[j] === v[j + 1]) { m.push(ix[r.length]); r.push(v[j] + 1); j++; } else r.push(v[j]); ix.forEach((k, j) => o[k] = r[j] || 0); } return [o, m]; };
    const go = d => { if (x.over || busy) return; const [o, m] = slide(a, d); if (o.every((v, i) => v === a[i])) return; a = o; Sound.play(m.length ? 'pop' : 'tap'); const top = Math.max(...a); m.push(spawn()); draw(m); if (top >= x.goal) return x.win(5); if (['l', 'r', 'u', 'd'].every(q => slide(a, q)[0].every((v, i) => v === a[i]))) x.lose('Полочка заполнилась'); };
    spawn(); spawn(); draw(); x.on(window, 'keydown', e => { const d = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (d) { e.preventDefault(); go(d); } });
    let s; x.on(x.st, 'pointerdown', e => s = [e.clientX, e.clientY]); x.on(window, 'pointerup', e => { if (!s) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; s = null; if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) go(Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'l' : 'r' : dy < 0 ? 'u' : 'd'); });
  }
});
Games.add('simon', {
  how: 'Зверята поют по очереди. Повтори их песенку, нажимая в том же порядке (или клавишами 1, 2, 3, 4).', goal: l => 4 + Math.ceil(l / 2), goalText: g => `песенка из ${g} ${plural(g, 'ноты', 'нот', 'нот')}`,
  run(x) {
    const K = [['bear', '#f5a3b7', 392], ['cat', '#f7d077', 523], ['bunny', '#8fd0c0', 659], ['penguin', '#9cc0ee', 784]], b = el(`<div class="simon">${K.map((k, i) => `<button class="sb" style="--k:${k[1]}" aria-label="Нота ${i + 1}">${charSVG(k[0], {}, 'happy')}</button>`).join('')}</div>`), bs = $$('.sb', b); x.st.append(b);
    let seq = [rint(0, 3)], pos = 0, play = false, lives = 3; const lit = i => { bs[i].classList.add('lit'); if (Sound.on) Sound.tone(K[i][2], .4, 'triangle', .16); setTimeout(() => bs[i].classList.remove('lit'), 330); };
    const show = async () => { play = false; pos = 0; x.info(`Слушай… ${'❤️'.repeat(lives)}`); await x.wait(700); for (const i of seq) { lit(i); await x.wait(Math.max(400, 620 - x.lvl * 20)); } play = true; x.info(`Твоя очередь! ${'❤️'.repeat(lives)}`); };
    const hit = i => { if (!play || x.over) return; lit(i); if (seq[pos] !== i) { play = false; Sound.play('bad'); if (!--lives) return x.lose('Песенка запуталась'); return show(); } if (++pos === seq.length) { play = false; x.set(seq.length); if (x.over) return; let n; do n = rint(0, 3); while (seq.length > 1 && n === seq.at(-1) && n === seq.at(-2)); seq.push(n); show(); } };
    bs.forEach((e, i) => x.on(e, 'click', () => hit(i))); x.on(window, 'keydown', e => { const i = '1234'.indexOf(e.key); if (i >= 0 && !e.repeat) hit(i); }); show();
  }
});
const ODD = [['🐻', '🐨'], ['😺', '😸'], ['🍎', '🍅'], ['🎄', '🌲'], ['⭐', '🌟'], ['🌸', '🌺'], ['🐭', '🐹'], ['🍊', '🍑'], ['🐶', '🐺'], ['🌕', '🌝'], ['🐥', '🐤'], ['🍩', '🍪'], ['💝', '💖'], ['🧁', '🍰'], ['🐧', '🐦'], ['🍋', '🍐'], ['🌼', '🌻'], ['🎁', '🧧'], ['😊', '😌'], ['🐰', '🐇']];
Games.add('odd', {
  how: 'Среди одинаковых картинок спряталась одна другая. Найди её поскорее! За промах теряется 2 секунды.', goal: l => 9 + l,
  run(x) {
    const T = x.timer(50); let prev; const next = () => { $('.board', x.st)?.remove(); if (x.over) return; const n = Math.min(4 + Math.floor(x.score / 3), 7), cols = n + 2, c = Math.floor(Math.min(92, (x.st.clientHeight - 40) / n - 10, (x.st.clientWidth - 50) / cols - 10)); let p; do p = pick(ODD); while (p === prev); prev = p; const [a, o] = shuffle(p), k = rint(0, n * cols - 1);
      const b = el(`<div class="board" style="--c:${c}px;--f:${c * .6}px;grid-template-columns:repeat(${cols},${c}px)">${Array.from({ length: n * cols }, (_, i) => `<button class="odd">${i === k ? o : a}</button>`).join('')}</div>`); x.st.append(b);
      [...b.children].forEach((e, i) => e.onclick = () => { if (x.over) return; if (i === k) { Sound.play('good'); x.add(1); next(); } else { T.add(-2); Sound.play('bad'); e.classList.add('shake'); setTimeout(() => e.classList.remove('shake'), 400); } }); }; next();
  }
});
const LAY = [['Ванильный корж', '#f7dc9b'], ['Шоколадный корж', '#94604a'], ['Розовый крем', '#f9b8c8', 'cr'], ['Мятный крем', '#a5dccb', 'cr'], ['Сливки', '#fffaf3', 'cr'], ['Клубника', '🍓', 'tp'], ['Вишенка', '🍒', 'tp'], ['Свеча', '🕯️', 'tp']];
Games.add('cake', {
  how: 'Собери тортик точно как на заказе: снизу вверх. Поторопись, гости голодные!', goal: l => 4 + Math.ceil(l / 2), goalText: g => `${g} ${plural(g, 'торт', 'торта', 'тортов')}`,
  run(x) {
    const lay = i => { const l = LAY[i]; return `<div class="lay ${l[2] || ''}" style="background:${l[2] === 'tp' ? 'none' : l[1]}">${l[2] === 'tp' ? l[1] : ''}</div>`; };
    const b = el(`<div class="bake"><div class="pan"><h4>Заказ</h4><div class="stack o"></div></div><div class="pan"><h4>Твой торт</h4><div class="stack m"></div></div><div class="ings">${LAY.map((l, i) => `<button class="ing" data-i="${i}"><i class="${l[2] || ''}" style="background:${l[2] === 'tp' ? 'none' : l[1]}">${l[2] === 'tp' ? l[1] : ''}</i>${l[0]}</button>`).join('')}</div></div>`); x.st.append(b);
    let ord = [], my = [], lives = 3, t = 0, lim = 20; const next = () => { const n = Math.min(3 + Math.floor((x.score + x.lvl) / 2), 7); ord = []; for (let i = 0; i < n - 1; i++) ord.push(i % 2 ? rint(2, 4) : rint(0, 1)); ord.push(rint(5, 7)); my = []; lim = 12 + n * 1.7; t = lim; draw(); };
    const draw = () => { $('.o', b).innerHTML = ord.map(lay).join(''); $('.m', b).innerHTML = my.map(lay).join(''); };
    const miss = m => { Sound.play('bad'); UI.toast(m); if (!--lives) return x.lose('Гости разошлись, но торты были красивые'); next(); };
    x.on(b, 'click', e => { const q = e.target.closest('.ing'); if (!q || x.over) return; const i = +q.dataset.i; if (ord[my.length] !== i) return miss('Ой, не тот слой! Новый заказ'); my.push(i); Sound.play('pop'); draw(); if (my.length === ord.length) { Sound.play('coin'); x.add(1); if (!x.over) { ord = [-1]; x.after(450, next); } } });
    x.loop(dt => { t -= dt; x.info(`⏱ ${Math.max(0, Math.ceil(t))}  ${'❤️'.repeat(lives)}`); if (t <= 0) miss('Не успели. Новый заказ'); }); next();
  }
});
Games.add('quiz', {
  how: 'Вопросы, которые придумал самый близкий человек. Ошибаться можно, просто попробуй ещё раз.',
  run(x) {
    const qs = G.quiz; let i = 0, bad = 0; const b = el('<div class="gcard qz" style="max-width:640px"></div>'); x.st.append(b);
    const draw = () => { const q = qs[i]; x.info(`${i + 1} / ${qs.length}`); b.innerHTML = `<div class="big">💞</div><h3>${esc(q.q)}</h3>`; shuffle(q.a.map((t, k) => [t, k])).forEach(([t, k]) => { const e = el(`<button>${esc(t)}</button>`); b.append(e); e.onclick = () => { if (b._l || x.over) return; if (k === q.c) { b._l = 1; e.className = 'y'; Sound.play('good'); x.after(850, () => { b._l = 0; if (++i >= qs.length) x.win(Math.max(0, 15 - bad * 2)); else draw(); }); } else { bad++; e.className = 'n'; Sound.play('bad'); } }; }); }; draw();
  }
});
