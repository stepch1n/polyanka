// Еда: голода нет, каждое блюдо на время даёт бонус. Бонусы разного вида складываются, одинаковые продлеваются
const MEALS = { // имя, что даёт по силе, что даёт в подземелье, картинка
  run: ['Лёгкие лапки', ['по острову бегаешь чуть быстрее, на 6%', 'по острову бегаешь быстрее на 12%', 'по острову бегаешь быстрее на 20%'], 'рывок восстанавливается быстрее', 'm:p_boot'],
  fish: ['Рыбацкое чутьё', ['редкие рыбы клюют чуть чаще', 'редкие рыбы клюют чаще', 'редкие рыбы клюют намного чаще, а вытянуть их легче'], 'здоровья больше', 'm:p_fish1'],
  coin: ['Щедрый день', ['мини-игры дают на 5% больше монет', 'мини-игры дают на 10% больше монет', 'мини-игры дают на 25% больше монет'], 'удары сильнее', 'm:c_gold']
};
// Чем труднее блюдо, тем сильнее бонус: простое и покупное 1, из трёх и больше продуктов 2, праздничное 3
const MEALP = { run: [1, 1.06, 1.12, 1.2], fish: [1, 1.15, 1.3, 1.6], pull: [0, .01, .025, .05], coin: [1, 1.05, 1.1, 1.25], dcd: [0, .08, .15, .25], hp: [0, .04, .07, .12], dm: [0, .03, .05, .08] };
// Праздничные блюда: готовые угощения из разных мастерских, много продуктов и полчаса на огне
const FEAST = {
  run: ['Завтрак путешественника', 'p_cocoacup', { cocoac: 2, croissant: 2, iceorange: 2 }, { egg: 5, honey: 4, milk: 4 }],
  fish: ['Большая уха', 'p_soup', { fishy: 3, herbal: 2, pie: 1 }, { fish: 5, tea: 4, flour: 4 }],
  coin: ['Праздничный стол', 'p_cake', { cake: 2, choccake: 2, marm: 2 }, { berry: 5, honey: 4, cocoa: 4 }]
};
const MEALOF = { cookie: 'run', ginger: 'run', croissant: 'run', candy: 'run', lolly: 'run', iceorange: 'run', cocoac: 'run', fishy: 'fish', pie: 'fish', herbal: 'fish', compote: 'fish', iceberry: 'fish', cake: 'coin', cupcake: 'coin', choccake: 'coin', donut: 'coin', choc: 'coin', marm: 'coin', icechoc: 'coin' };
const FOODOF = ['run', 'run', 'fish', 'coin', 'run', 'fish', 'fish', 'coin'];
const Meal = {
  MAX: 60, OWN: 15, BIG: 30, COOK: 30, // минут
  left: k => Math.max(0, Math.ceil(((S.eat?.[k] || 0) - Date.now()) / 6e4)), on(k) { return this.left(k) > 0; },
  lv(k) { return this.on(k) ? clamp(S.eat.l?.[k] || 1, 1, 3) : 0; }, pow(k, p = k) { return MEALP[p][this.lv(k)]; },
  rank: q => Object.values(MADE[q][3]).reduce((a, b) => a + b, 0) > 2 ? 2 : 1,
  coins(n) { return Math.round(n * this.pow('coin')); },
  // Бонусы для подземелья, их складывает dun-core.js
  dun() { const o = {}; if (this.on('run')) o.dcd = this.pow('run', 'dcd'); if (this.on('fish')) o.hp = this.pow('fish', 'hp'); if (this.on('coin')) o.dm = this.pow('coin', 'dm'); return o; },
  mins: i => Math.max(5, Math.round(FOODS[i][3] / 3)),
  eat(k, m, v = 1) { const now = Date.now(), e = S.eat ||= {}, was = this.lv(k); e[k] = Math.min(now + this.MAX * 6e4, (was === v ? Math.max(now, e[k] || 0) : now) + m * 6e4); (e.l ||= {})[k] = v; S.joy = clamp(S.joy + 4, 0, 100); Tasks.add('eat'); save(); },
  full(k, v = 1) { if (this.lv(k) > v) { UI.toast('Сейчас действует бонус посильнее, пусть сначала закончится'); return true; } if (this.lv(k) < v) return false; if (this.left(k) < this.MAX - 1) return false; UI.toast('Этот бонус уже на целый час, больше не поместится'); return true; },
  pill() { const a = Object.keys(MEALS).filter(k => this.on(k)); return `<button class="pill meal" data-a="food" title="${a.length ? a.map(k => MEALS[k][0]).join(', ') : 'Перекусить и получить бонус'}" aria-label="Перекусить">${a.length ? a.map(k => `<img alt="" data-t="${MEALS[k][3]}"><small>${this.left(k)}</small>`).join('') : '<img alt="" data-t="m:p_cookie">'}</button>`; },
  // Праздничное блюдо: сначала собрать всё нужное, потом подождать
  big(k) {
    const f = FEAST[k], o = isl('feast'), n = o[k] || 0, c = o.c?.k === k ? o.c : null, w = c ? Math.max(0, Math.ceil((c.t - Date.now()) / 6e4)) : 0, img = Object.entries(f[2]).map(([q, n]) => `<span class="ing ${have('pan', q) < n ? 'no' : ''}" title="${MADE[q][0]}"><img alt="${MADE[q][0]}" data-t="m:${MADE[q][1]}">${have('pan', q)}/${n}</span>`).join('') + needs(f[3]), can = !o.c && this.can(k);
    return `<div class="food big"><img alt="" data-t="m:${f[1]}"><div><b class="lv" style="font-size:16px">${f[0]}</b><small>${MEALS[k][1][2][0].toUpperCase() + MEALS[k][1][2].slice(1)}, ${this.BIG} мин</small>${c ? `<small>${w ? `Готовится, ещё ${w} мин` : 'Готово!'}</small>` : `<div class="ings">${img}</div>`}</div>${n ? `<button class="btn bgo" data-b="${k}">Съесть (${n})</button>` : ''}${c ? `<button class="btn g btk" data-b="${k}" ${w ? 'disabled' : ''}>Забрать</button>` : `<button class="btn g bck" data-b="${k}" ${can ? '' : 'disabled'}>Готовить ${this.COOK} мин</button>`}</div>`;
  },
  can(k) { const f = FEAST[k]; return canMake(f[3]) && Object.entries(f[2]).every(([q, n]) => have('pan', q) >= n); },
  open() {
    const pan = Object.keys(isl('pan')).filter(k => MADE[k] && MEALOF[k] && have('pan', k) > 0), dun = Dun.can;
    const b = UI.sheet('Перекусить', `<p class="soft">Каждое угощение на время даёт бонус. Простая еда даёт совсем немного, блюда из трёх и больше продуктов посильнее, а праздничные самые сильные.</p>${Object.entries(MEALS).map(([k, m]) => `<section class="mls"><header><img alt="" data-t="${m[3]}"><span><b>${m[0]}</b>${this.on(k) ? `<em>сила ${this.lv(k)} из 3, ещё ${this.left(k)} мин</em>` : ''}<br><small>${(q => q[0].toUpperCase() + q.slice(1))(m[1][Math.max(0, this.lv(k) - 1)])}${dun ? `. В подземелье ${m[2]}` : ''}</small></span></header><div class="foods">${this.big(k)}${pan.filter(q => MEALOF[q] === k).map(q => `<button class="food own" data-k="${q}"><img alt="" data-t="m:${MADE[q][1]}">${MADE[q][0]}<br><span class="price">есть ${have('pan', q)}</span><small>сила ${this.rank(q)} · ${this.OWN} мин</small></button>`).join('')}${FOODS.map((f, i) => FOODOF[i] !== k ? '' : `<button class="food" data-i="${i}"><img alt="" data-t="m:${FOOD3[f[1]]}">${f[1]}<br><span class="price"><i class="coin"></i> ${f[2]}</span><small>сила 1 · ${this.mins(i)} мин</small></button>`).join('')}</div></section>`).join('')}`, { size: 'm' });
    const go = (k, m, pic, say, v = 1) => { this.eat(k, m, v); UI.close(); UI.hud(); Sound.play('good'); World.feed(pic); UI.toast(`${MEALS[k][0]}: ${MEALS[k][1][v - 1]}`); setTimeout(() => { World.cheer(); World.say(pick(say)); }, 1900); };
    $$('.food.own', b).forEach(e => e.onclick = () => { const q = e.dataset.k, k = MEALOF[q], v = this.rank(q); if (!have('pan', q) || this.full(k, v)) return; addTo('pan', q, -1); go(k, this.OWN, MADE[q][1], ['Сами сделали!', 'Вкуснее магазинного!', 'Ням-ням!'], v); });
    $$('.bck', b).forEach(e => e.onclick = () => { const k = e.dataset.b, f = FEAST[k], o = isl('feast'); if (o.c || !this.can(k)) return; for (const [q, n] of Object.entries(f[2])) addTo('pan', q, -n); for (const [q, n] of Object.entries(f[3])) addTo('ing', q, -n); o.c = { k, t: Date.now() + this.COOK * 6e4 }; save(); Sound.play('good'); this.open(); });
    $$('.btk', b).forEach(e => e.onclick = () => { const o = isl('feast'), k = e.dataset.b; if (o.c?.k !== k || o.c.t > Date.now()) return; o[k] = (o[k] || 0) + 1; delete o.c; save(); Sound.play('win'); this.open(); });
    $$('.bgo', b).forEach(e => e.onclick = () => { const o = isl('feast'), k = e.dataset.b; if (!o[k] || this.full(k, 3)) return; o[k]--; go(k, this.BIG, FEAST[k][1], ['Вот это пир!', 'Мы столько готовили!', 'Вкуснее не бывает!'], 3); });
    $$('.food:not(.own):not(.big)', b).forEach(e => e.onclick = () => { const i = +e.dataset.i, f = FOODS[i], k = FOODOF[i]; if (this.full(k)) return; if (S.coins < f[2]) return UI.toast('Не хватает монет. Их дают в мини-играх'); S.coins -= f[2]; go(k, this.mins(i), FOOD3[f[1]], ['Ням-ням!', 'Вкуснотища!', 'Спасибо!']); });
  }
};
