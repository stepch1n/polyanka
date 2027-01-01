// Гардероб: новые вещи, готовые образы, перекраска и сохранённые наряды
Object.assign(SLOTS, { back: 'За спиной', hand: 'В лапке', feet: 'Обувь' });
for (const [s, L] of Object.entries({
  hat: [['partyhat', 'Шутовской колпак', 45], ['frogcap', 'Болотный капюшон', 75], ['mushcap', 'Шляпа из древесного гриба', 85], ['pumpkinhat', 'Шлем из тыквы', 80], ['piratehat', 'Шляпа разбойника', 105], ['cowboy', 'Шляпа погонщика', 75], ['halo', 'Парящий обруч света', 120], ['unicorn', 'Рог единорога', 125], ['tiara', 'Эльфийская диадема', 140], ['sprout', 'Живая ветка', 35], ['earmuffs', 'Меховая повязка', 50], ['turban', 'Тюрбан странника', 40], ['treehat', 'Капюшон лесника', 90], ['beeband', 'Венец из янтаря', 45], ['berryhat', 'Венок из калины', 80], ['nightcap', 'Длинный колпак', 55]],
  face: [['monocle', 'Линза ювелира', 45], ['starglasses', 'Линзы звездочёта', 60], ['snorkel', 'Маска ныряльщика', 70], ['clownnose', 'Полумаска шута', 25], ['stickers', 'Веснушки золотом', 35], ['ballmask', 'Карнавальная маска', 90], ['eyepatch', 'Повязка на глаз', 40], ['sleepmask', 'Повязка провидца', 45]],
  neck: [['scarfrainbow', 'Пёстрый шарф странника', 65], ['lightneck', 'Ожерелье огоньков', 75], ['medal', 'Орден «Лучшая на свете»', 90], ['bandana', 'Синий платок', 30], ['flowerlei', 'Гирлянда из листьев', 60], ['collar', 'Кружевной ворот', 50]],
  body: [['puffer', 'Стёганый доспех', 95], ['raincoat', 'Вощёный плащ', 85], ['kimono', 'Халат с поясом', 130], ['sailor', 'Куртка матроса', 90], ['princess', 'Платье княжны', 170], ['starrobe', 'Мантия звездочёта', 150], ['beesuit', 'Кафтан бортника', 80], ['berrydress', 'Платье цвета калины', 110], ['tuxedo', 'Камзол дворянина', 120], ['knitdress', 'Шерстяное платье', 85], ['apron', 'Фартук пекаря', 65], ['stripes', 'Рубаха моряка', 45], ['leafdress', 'Платье из листьев', 115]],
  back: [['angelwings', 'Крылья светлого стража', 180], ['butterfly', 'Крылья ночной бабочки', 170], ['beewings', 'Стрекозиные крылья', 70], ['dragonwings', 'Драконьи крылья', 190], ['backpack', 'Походный мешок', 70], ['bigbow', 'Круглый щит', 85], ['guitar', 'Лютня', 110], ['shellback', 'Щит из панциря', 75], ['bearpack', 'Мешок из шкуры', 95]],
  hand: [['balloon', 'Блуждающий огонёк', 40], ['handlamp', 'Походный фонарь', 60], ['bouquet', 'Букет полевых цветов', 65], ['wand', 'Волшебная палочка', 95], ['umbrella', 'Копьё стража', 80], ['teddy', 'Гримуар', 70], ['lollipop', 'Жезл ведуньи', 45], ['cocoa', 'Кружка эля', 40], ['sparkler', 'Факел', 55]],
  feet: [['valenki', 'Меховые унты', 50], ['wellies', 'Сапоги рыбака', 45], ['sneakers', 'Сапоги скорохода', 55], ['bunnyshoes', 'Заячьи унты', 60], ['iceskates', 'Коньки с костяным лезвием', 75], ['ballet', 'Мягкие туфли', 65], ['seaboots', 'Ботфорты с пряжкой', 70]]
})) for (const [id, n, p] of L) CLOTHES[id] = { n, s, p };
// Образы: если собрать и надеть целиком, вокруг героя появляется своё волшебство
const LOOKS = [
  ['ny', 'Новогодняя ночь', ['santa', 'Красная шапка с мехом', 'valenki', 'sparkler'], 'flake', '#e8f6ff', 'Снежинки кружат рядом'],
  ['mage', 'Звёздная волшебница', ['wizard', 'Колпак волшебника', 'wand', 'sparkle'], 'glint', '#ffe08a', 'Звёздная пыль летит следом'],
  ['princess', 'Платье княжны', ['tiara', 'Эльфийская диадема', 'butterfly', 'ballet'], 'heart', '#ff9dc6', 'Сердечки за каждым шагом'],
  ['rain', 'Прогулка под дождём', ['frogcap', 'Болотный капюшон', 'umbrella', 'wellies'], 'bubble', '#bfe8ff', 'Пузыри, как после ливня'],
  ['bee', 'Пчёлка', ['beeband', 'Венец из янтаря', 'beewings', 'bouquet'], 'petal', '#ffd34d', 'Лепестки вьются вокруг'],
  ['pirate', 'Капитан облачных морей', ['piratehat', 'Шляпа разбойника', 'eyepatch', 'seaboots'], 'spark', '#ffd05a', 'Блеск пиратского золота'],
  ['berry', 'Клубничка', ['berryhat', 'Венок из калины', 'lollipop', 'sneakers'], 'heart', '#ff5f75', 'Ягодное настроение'],
  ['sleepy', 'Сонное царство', ['nightcap', 'Длинный колпак', 'teddy', 'bunnyshoes'], 'zed', '#dfe4ff', 'Сны ходят по пятам'],
  ['forest', 'Грибное лето', ['mushcap', 'Шляпа из древесного гриба', 'handlamp', 'backpack'], 'leaf', '#a8e07a', 'Листья не отстают'],
  ['skate', 'Зимняя прогулка', ['earmuffs', 'Меховая повязка', 'cocoa', 'iceskates'], 'flake', '#ffffff', 'Лёгкий снегопад'],
  ['angel', 'Ангел-хранитель', ['halo', 'Парящий обруч света', 'angelwings', 'pearls'], 'dot', '#fff3c0', 'Тёплое сияние']
];
const lookOn = L => L[2].every(i => S.wear[CLOTHES[i].s] === i), curLook = () => LOOKS.find(lookOn), dyeOf = i => S.wear.dye?.[i] || 0, clothT = i => `cloth:${i}${dyeOf(i) ? '~' + dyeOf(i) : ''}`;
const looksReady = () => LOOKS.filter(L => L[2].every(ownsAny)).length;
Object.assign(UI, {
  wardrobe(slot = 'hat') {
    const b = this.sheet('Гардероб', `<div class="ward"><div><div class="me"></div><div class="row mt wbtn"><button class="btn g" data-w="rnd">Случайный образ</button><button class="btn g" data-w="off">Снять всё</button></div></div><div><div class="tabs"><button class="tab" data-s="looks">Образы</button>${Object.entries(SLOTS).map(([k, v]) => `<button class="tab" data-s="${k}">${v}</button>`).join('')}</div><div class="wb"></div></div></div>`), box = $('.wb', b);
    const put = () => { Sound.play('pop'); save(); World.drawChar(); this.hud(); draw(); const L = curLook(), d = isl('looks'); if (L && !d[L[0]]) { d[L[0]] = 1; S.coins += 120; save(); this.hud(); Sound.play('win'); this.confetti(60); this.toast(`Образ «${L[1]}» собран: +120 монет. ${L[5]}`); draw(); } };
    const wear = o => { const dye = S.wear.dye; S.wear = { ...o }; if (dye) S.wear.dye = dye; };
    const looks = () => {
      const my = S.looks || [];
      box.innerHTML = `<h3 class="mt">Мои наряды</h3><div class="mylooks">${my.map((o, i) => `<div class="thing"><button class="lk" data-m="${i}"><img alt="" data-t="wear:${lookKey(o)}">Надеть</button><button class="del" data-d="${i}" aria-label="Удалить наряд">✕</button></div>`).join('')}${my.length < 8 ? '<button class="thing add" data-add><b>+</b>Запомнить то, что надето</button>' : ''}</div><h3 class="mt">Собери образ целиком</h3><div class="looks">${LOOKS.map(L => { const n = L[2].filter(ownsAny).length, on = lookOn(L); return `<div class="look ${on ? 'on' : ''}"><b>${L[1]}</b><small>${isl('looks')[L[0]] ? L[5] : n + ' из ' + L[2].length + ', награда 120 монет'}</small><div>${L[2].map(i => `<img alt="${CLOTHES[i].n}" title="${CLOTHES[i].n}" class="${ownsAny(i) ? '' : 'no'}" data-t="cloth:${i}">`).join('')}</div><button class="btn ${n < L[2].length ? 'g' : ''}" data-l="${L[0]}" ${on ? 'disabled' : ''}>${on ? 'Надет' : n < L[2].length ? 'Найти в магазине' : 'Надеть'}</button></div>`; }).join('')}</div>`;
      $$('[data-m]', box).forEach(e => e.onclick = () => { const o = my[e.dataset.m]; const q = JSON.parse(JSON.stringify(o)); S.wear = { ...q, dye: { ...S.wear.dye, ...q.dye } }; put(); });
      $$('[data-d]', box).forEach(e => e.onclick = () => { my.splice(e.dataset.d, 1); S.looks = my; save(); draw(); });
      $('[data-add]', box)?.addEventListener('click', () => { if (!Object.keys(SLOTS).some(k => S.wear[k])) return this.toast('Сначала надень что-нибудь'); S.looks = [...my, JSON.parse(JSON.stringify(S.wear))]; Sound.play('good'); save(); draw(); });
      $$('[data-l]', box).forEach(e => e.onclick = () => { const L = LOOKS.find(q => q[0] === e.dataset.l); if (!L[2].every(ownsAny)) return this.shop('cloth', L); wear(Object.fromEntries(L[2].map(i => [CLOTHES[i].s, i]))); put(); });
    };
    const draw = () => {
      $$('.tab', b).forEach(t => t.classList.toggle('on', t.dataset.s === slot)); if (slot === 'looks') return looks();
      const ids = S.closet.filter(i => CLOTHES[i]?.s === slot), cur = S.wear[slot], c = cur && dyeOf(cur);
      box.innerHTML = `${cur ? `<div class="dye mt"><span>${CLOTHES[cur].n}:</span><button data-c="0" class="${c ? '' : 'on'}" title="Как было" aria-label="Вернуть цвет">↺</button>${TINT.map((q, i) => `<button data-c="${i + 1}" class="${c === i + 1 ? 'on' : ''}" style="--c:${q}" aria-label="Цвет ${i + 1}"></button>`).join('')}<small><i class="coin"></i> 5</small></div>` : ''}<div class="grid mt">${ids.map(i => `<button class="thing${Rar.cl(i)} ${cur === i ? 'on' : ''}" data-i="${i}"><img alt="" data-t="${clothT(i)}">${CLOTHES[i].n}${Rar.tag(i)}</button>`).join('') || '<div class="empty" style="grid-column:1/-1">Пока ничего. Одежда выпадает в мини-играх и продаётся в магазине.</div>'}</div><div class="center mt"><button class="btn g" data-shop>Ещё в магазине</button></div>`;
      $$('.thing', box).forEach(t => t.onclick = () => { S.wear[slot] = S.wear[slot] === t.dataset.i ? null : t.dataset.i; put(); });
      $$('.dye button', box).forEach(e => e.onclick = () => { const n = +e.dataset.c; if (n === c) return; if (n && S.coins < 5) return this.toast('Краска стоит 5 монет'); if (n) S.coins -= 5; const d = { ...S.wear.dye }; n ? d[cur] = n : delete d[cur]; S.wear = { ...S.wear, dye: d }; put(); });
      $('[data-shop]', box).onclick = () => this.shop('cloth', slot);
    };
    $('[data-w=rnd]', b).onclick = () => { const o = {}; for (const k of Object.keys(SLOTS)) { const L = S.closet.filter(i => CLOTHES[i]?.s === k); if (L.length && Math.random() < (k === 'hat' || k === 'body' ? .95 : .6)) o[k] = pick(L); } wear(o); put(); };
    $('[data-w=off]', b).onclick = () => { wear({}); put(); };
    $$('.tab', b).forEach(t => t.onclick = () => { slot = t.dataset.s; draw(); }); draw(); Show3.hero($('.me', b));
  }
});
const lookKey = o => [S.char, ...Object.keys(SLOTS).map(k => o[k] ? o[k] + (o.dye?.[o[k]] ? '.' + o.dye[o[k]] : '') : '').filter(Boolean)].join('~');
