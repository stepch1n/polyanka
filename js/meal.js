// Еда: голода нет, каждое блюдо на время даёт бонус. Бонусы разного вида складываются, одинаковые продлеваются
const MEALS = { // имя, что даёт, что даёт в подземелье, картинка
  run: ['Лёгкие лапки', 'по острову бегаешь на пятую часть быстрее', 'рывок восстанавливается быстрее', 'm:p_boot'],
  fish: ['Рыбацкое чутьё', 'редкие рыбы клюют чаще, а вытянуть их легче', 'здоровья больше', 'm:p_fish1'],
  coin: ['Щедрый день', 'мини-игры дают на четверть больше монет', 'удары сильнее', 'm:c_gold']
};
const MEALOF = { cookie: 'run', ginger: 'run', croissant: 'run', candy: 'run', lolly: 'run', iceorange: 'run', cocoac: 'run', fishy: 'fish', pie: 'fish', herbal: 'fish', compote: 'fish', iceberry: 'fish', cake: 'coin', cupcake: 'coin', choccake: 'coin', donut: 'coin', choc: 'coin', marm: 'coin', icechoc: 'coin' };
const FOODOF = ['run', 'run', 'fish', 'coin', 'run', 'fish', 'fish', 'coin'];
const Meal = {
  MAX: 60, OWN: 20, // минут
  left: k => Math.max(0, Math.ceil(((S.eat?.[k] || 0) - Date.now()) / 6e4)), on(k) { return this.left(k) > 0; },
  coins(n) { return this.on('coin') ? Math.round(n * 1.25) : n; },
  // Бонусы для подземелья, их складывает dun-core.js
  dun() { const o = {}; if (this.on('run')) o.dcd = .25; if (this.on('fish')) o.hp = .12; if (this.on('coin')) o.dm = .08; return o; },
  mins: i => Math.max(5, Math.round(FOODS[i][3] / 3)),
  eat(k, m) { const now = Date.now(), e = S.eat ||= {}; e[k] = Math.min(now + this.MAX * 6e4, Math.max(now, e[k] || 0) + m * 6e4); S.joy = clamp(S.joy + 4, 0, 100); save(); },
  full(k) { if (this.left(k) < this.MAX - 1) return false; UI.toast('Этот бонус уже на целый час, больше не поместится'); return true; },
  pill() { const a = Object.keys(MEALS).filter(k => this.on(k)); return `<button class="pill meal" data-a="food" title="${a.length ? a.map(k => MEALS[k][0]).join(', ') : 'Перекусить и получить бонус'}" aria-label="Перекусить">${a.length ? a.map(k => `<img alt="" data-t="${MEALS[k][3]}"><small>${this.left(k)}</small>`).join('') : '<img alt="" data-t="m:p_cookie">'}</button>`; },
  open() {
    const pan = Object.keys(isl('pan')).filter(k => MADE[k] && MEALOF[k] && have('pan', k) > 0), dun = Dun.can;
    const b = UI.sheet('Перекусить', `<p class="soft">Каждое угощение на время даёт бонус. Своё, из мастерских, действует дольше.</p>${Object.entries(MEALS).map(([k, m]) => `<section class="mls"><header><img alt="" data-t="${m[3]}"><span><b>${m[0]}</b>${this.on(k) ? `<em>ещё ${this.left(k)} мин</em>` : ''}<br><small>${m[1][0].toUpperCase() + m[1].slice(1)}${dun ? `. В подземелье ${m[2]}` : ''}</small></span></header><div class="foods">${pan.filter(q => MEALOF[q] === k).map(q => `<button class="food own" data-k="${q}"><img alt="" data-t="m:${MADE[q][1]}">${MADE[q][0]}<br><span class="price">есть ${have('pan', q)}</span><small>${this.OWN} мин</small></button>`).join('')}${FOODS.map((f, i) => FOODOF[i] !== k ? '' : `<button class="food" data-i="${i}"><img alt="" data-t="m:${FOOD3[f[1]]}">${f[1]}<br><span class="price"><i class="coin"></i> ${f[2]}</span><small>${this.mins(i)} мин</small></button>`).join('')}</div></section>`).join('')}`, { size: 'm' });
    const go = (k, m, pic, say) => { this.eat(k, m); UI.close(); UI.hud(); Sound.play('good'); World.feed(pic); UI.toast(`${MEALS[k][0]}: ${MEALS[k][1]}`); setTimeout(() => { World.cheer(); World.say(pick(say)); }, 1900); };
    $$('.food.own', b).forEach(e => e.onclick = () => { const q = e.dataset.k, k = MEALOF[q]; if (!have('pan', q) || this.full(k)) return; addTo('pan', q, -1); go(k, this.OWN, MADE[q][1], ['Сами сделали!', 'Вкуснее магазинного!', 'Ням-ням!']); });
    $$('.food:not(.own)', b).forEach(e => e.onclick = () => { const i = +e.dataset.i, f = FOODS[i], k = FOODOF[i]; if (this.full(k)) return; if (S.coins < f[2]) return UI.toast('Не хватает монет. Их дают в мини-играх'); S.coins -= f[2]; go(k, this.mins(i), FOOD3[f[1]], ['Ням-ням!', 'Вкуснотища!', 'Спасибо!']); });
  }
};
