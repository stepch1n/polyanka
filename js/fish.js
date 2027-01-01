// Рыбы: где живут, как себя ведут и что о себе думают
// [id, имя, где, редкость 1-4, когда (n ночь, d день), от, до см, характер, описание]
// места: sky облачное море у причала, ice лунка, cave подземное озеро, fall осенняя речка, sweet лимонадная заводь
const FISH = {}, RAR = ['Находка', 'Обычная', 'Необычная', 'Редкая', 'Легендарная', 'Одна на всё море'];
for (const [id, n, at, r, tm, a, b, mv, d] of [
  ['karas', 'Облачный карась', 'sky', 1, '', 12, 28, 'calm', 'Думает, что он птица. Птицы не спорят.'],
  ['shuba', 'Селёдка под шубой', 'sky', 1, '', 18, 34, 'calm', 'Шуба натуральная, свекольная. К празднику надевает вторую.'],
  ['pilot', 'Рыба-пилот', 'sky', 1, 'd', 20, 36, 'dart', 'Просит пристегнуть плавники и не вставать до полной остановки.'],
  ['blin', 'Рыба-блин', 'sky', 1, '', 15, 30, 'float', 'Первая всегда комом. Эта вторая.'],
  ['usach', 'Рыба-усач', 'sky', 1, '', 22, 45, 'sink', 'Дальняя родня Усача. По усам.'],
  ['ugor', 'Угорь-шарфик', 'sky', 2, '', 60, 140, 'dance', 'Тёплый, если договориться.'],
  ['kotosh', 'Рыба-кот', 'sky', 2, '', 20, 40, 'sleep', 'Мурчит пузырями. Боится воды, но виду не подаёт.'],
  ['zefir', 'Зефирка', 'sky', 2, '', 10, 22, 'float', 'Когда пугается, становится ещё мягче.'],
  ['skat', 'Скат-зонтик', 'sky', 2, 'd', 40, 90, 'dance', 'Помогает в дождь. Под водой это редко пригождается.'],
  ['zvezd', 'Рыба-звездочёт', 'sky', 3, 'n', 24, 48, 'sleep', 'Насчитал уже три. Ты четвёртая звезда.'],
  ['luna', 'Луна-рыба', 'sky', 3, 'n', 50, 110, 'float', 'Светит, но не греет. Зато слушает.'],
  ['drak', 'Облачный дракончик', 'sky', 4, '', 90, 200, 'dart', 'Огнём не дышит. Дышит паром от какао.'],
  ['gold', 'Золотая рыбка', 'sky', 4, '', 8, 14, 'dart', 'Исполняет желания. Чаще всего своё: чтобы отпустили.'],
  ['okun', 'Окунь в варежках', 'ice', 1, '', 14, 30, 'calm', 'Варежки на резинке, чтобы не потерять.'],
  ['ledik', 'Ледышка', 'ice', 1, '', 8, 18, 'dart', 'Прозрачная. Все её мысли видно. Их две.'],
  ['valen', 'Рыба-валенок', 'ice', 1, '', 24, 38, 'sink', 'Правый. Левый живёт в другом озере.'],
  ['pingv', 'Рыба-пингвин', 'ice', 2, '', 20, 44, 'dance', 'Не летает. Но и не обещала.'],
  ['som', 'Снежный сом', 'ice', 2, 'n', 50, 120, 'sink', 'Лежит на дне и ждёт весну. Весна ждёт его.'],
  ['eskimo', 'Рыба-эскимо', 'ice', 2, 'd', 12, 20, 'float', 'Не лизать. Ну ладно, один раз.'],
  ['sosul', 'Щука-сосулька', 'ice', 2, '', 40, 95, 'dart', 'Весной висела на крыше, осенью передумала.'],
  ['krist', 'Хрустальный карп', 'ice', 3, 'n', 26, 52, 'calm', 'Если постучать, звенит. Но лучше не стучать.'],
  ['moroz', 'Карп Мороз', 'ice', 4, '', 60, 130, 'sleep', 'Борода настоящая. Спрашивает стихотворение.'],
  ['fonar', 'Рыба-фонарик', 'cave', 1, '', 12, 26, 'calm', 'Забыла, где выключатель.'],
  ['slep', 'Слепундра', 'cave', 1, '', 14, 30, 'sink', 'Ничего не видит, зато всё слышит. Тсс.'],
  ['slizn', 'Рыба-слизень', 'cave', 2, '', 16, 32, 'dance', 'Подпрыгивает даже под водой. Иногда роняет желе.'],
  ['kubik', 'Кубическая рыба', 'cave', 3, '', 16, 16, 'dart', 'Ровно один блок в длину. Плавает только под прямым углом.'],
  ['solnce', 'Солнечный лещ', 'cave', 3, '', 28, 50, 'float', 'Восхваляет солнце, которого никогда не видел.'],
  ['almaz', 'Алмазная рыба', 'cave', 4, '', 10, 20, 'dart', 'Живёт на самой глубине. Копать прямо вниз нельзя.'],
  ['list', 'Рыба-листик', 'fall', 1, '', 8, 16, 'float', 'Каждую осень улетает на юг. По реке.'],
  ['zhel', 'Рыба-жёлудь', 'fall', 1, '', 6, 12, 'sink', 'Белки закопали. Она обиделась и уплыла.'],
  ['tykva', 'Тыквенный ёрш', 'fall', 2, '', 18, 34, 'dart', 'Колючий снаружи, пюре внутри.'],
  ['borov', 'Сом-боровик', 'fall', 3, '', 40, 80, 'sleep', 'Прячется под листьями. Грибники его боятся.'],
  ['losos', 'Легендарный лосось', 'fall', 4, '', 70, 130, 'dart', 'Старик у реки говорил, что поймает его однажды. Теперь завидует.'],
  ['karam', 'Карамелька', 'sweet', 1, '', 6, 12, 'dance', 'Фантик не снимать, она стесняется.'],
  ['zhele', 'Желейка', 'sweet', 1, '', 8, 18, 'float', 'Дрожит не от страха. Просто такая консистенция.'],
  ['ponch', 'Рыба-пончик', 'sweet', 2, '', 12, 24, 'calm', 'Дырка посередине для удобства чтения.'],
  ['shok', 'Шоколадный сом', 'sweet', 2, 'n', 30, 70, 'sink', 'Тает в руках, поэтому отпускать надо быстро.'],
  ['tort', 'Рыба-торт', 'sweet', 4, '', 24, 40, 'dance', 'С днём рождения! Чьим? Неважно, загадывай желание.'],
  ['sapog', 'Сапог', '*', 0, '', 27, 27, '', 'Сорок второй размер. Внутри кто-то жил и оставил записку «скоро буду».'],
  ['butyl', 'Бутылка с запиской', '*', 0, '', 24, 24, '', 'Море тоже умеет писать письма.'],
  ['ostrov', 'Рыба-остров', '*', 5, '', 380, 460, 'float', 'Очень старая. Однажды уснула у берега, а проснулась с домиком и деревом на спине. Не возражает.']
]) FISH[id] = { id, n, at, r, tm, a, b, mv, d };
const WATERS = { sky: 'Облачное море', ice: 'Замёрзшее озеро', cave: 'Подземное озеро', fall: 'Осенняя речка', sweet: 'Лимонадная заводь', '*': 'Где угодно' };
const NOTES = ['Кто-то сейчас думает о тебе и улыбается.', 'Сегодня можно ничего не успеть. Море разрешило.', 'Если грустно, съешь мандарин. Если не помогло, съешь второй.', 'Ты справляешься гораздо лучше, чем тебе кажется.', 'Здесь был пузырёк. Он передавал привет.', 'Обними первого, кто пройдёт мимо. Если это чайка, осторожно.', 'Ракушки говорят, что у тебя красивый смех.', 'Записка промокла, но слово «люблю» ещё видно.', 'Рецепт счастья: плед, чай, кто-то рядом. Плед можно не брать.', 'Ищу левый сапог. Окунь.', 'Говорят, у одной рыбы на спине растёт дерево. Кто её видел, тот не спорит.'];
// Кто клюнет: редкие реже, ещё не пойманные чуть чаще
const biteFish = (at, night) => { if (!Visit.on && !isl('fish').ostrov && (S.isl.ofw || Math.random() < .001)) { S.isl.ofw = 1; return FISH.ostrov; } if (Math.random() < .09) return FISH[Math.random() < .5 ? 'sapog' : 'butyl']; const L = Object.values(FISH).filter(f => f.at === at && f.r && !(f.tm === 'n' && !night) && !(f.tm === 'd' && night)), w = L.map(f => [0, 60, 30, 12, 4][f.r] * (isl('fish')[f.id] ? 1 : 1.7) * (f.r > 2 && helper('fish') ? 1.7 : 1) * (f.r > 2 ? Meal.pow('fish') : 1)); let q = Math.random() * w.reduce((a, b) => a + b, 0); return L[w.findIndex(v => (q -= v) < 0)] || L[0]; };
const PAY = [2, 4, 9, 22, 70, 1000];
function keepFish(f, k) { const o = isl('fish')[f.id] ||= { n: 0, best: 0 }, nw = !o.n, cm = Math.round(f.a + (f.b - f.a) * k), rec = !nw && cm > o.best; o.n++; o.best = Math.max(o.best, cm); const c = PAY[f.r] + (nw ? 15 : 0); S.coins += c; if (f.r) addTo('ing', 'fish', f.r > 2 ? 2 : 1); save(); UI.hud(); return { cm, nw, rec, c }; }
const fishPic = f => f.id === 'sapog' ? 'p_boot' : 'fi_' + f.id;
// Вываживание: держишь пробел или мышь, рамка всплывает, отпускаешь, тонет. Держи рыбку внутри рамки
Object.assign(UI, {
  reel(f, done) {
    const b = this.box('reel'), known = !!isl('fish')[f.id], H = 340, first = Object.keys(isl('fish')).length < 3; let zh = H * ([.4, .36, .32, .28, .25, .32][f.r] + (first ? .08 : 0) + (helper('fish') ? .06 : 0) + Meal.pow('fish', 'pull')), zy = 0, zv = 0, fy = H * .3, ty = fy, tt = 0, p = .34, hold = 0, t = 0, last = performance.now(), ok = 1, out = 0, star = null, st = 0, end = 0;
    this.open = 'reel'; World.keys = {}; const TR = Trips?.cur; if (TR) TR.keys = {};
    b.hidden = false; b.innerHTML = `<div class="rl"><div class="wat"><i class="zn"></i><img class="fs ${known ? '' : 'un'}" alt="" data-t="m:${fishPic(f)}"><b class="st" hidden>★</b></div><div class="pr"><i></i></div></div><p><b>${known ? f.n : 'Кто-то незнакомый'}</b><small>${RAR[f.r]}. Держи <kbd>Пробел</kbd> или кнопку мыши: рамка поднимается. ${f.r > 4 ? 'Она никуда не торопится' : 'Не упусти рыбку'}!</small></p>`; b.className = 'r' + f.r;
    const zn = $('.zn', b), fs = $('.fs', b), pr = $('.pr i', b), se = $('.st', b), sp = [0, 1, 1.35, 1.75, 2.15, 1.3][f.r];
    const kd = e => { if (/Space|KeyF|Enter|KeyW|ArrowUp/.test(e.code)) { e.preventDefault(); e.stopPropagation(); hold = 1; } if (e.code === 'Escape') { e.stopPropagation(); fin(0); } }, ku = e => { if (/Space|KeyF|Enter|KeyW|ArrowUp/.test(e.code)) { hold = 0; e.stopPropagation(); } }, pd = e => { hold = 1; e.preventDefault(); e.stopPropagation(); }, pu = () => hold = 0;
    addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); addEventListener('pointerdown', pd, true); addEventListener('pointerup', pu, true); addEventListener('blur', pu);
    const fin = w => { if (end) return; end = 1; removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('pointerdown', pd, true); removeEventListener('pointerup', pu, true); removeEventListener('blur', pu); b.classList.add(w ? 'win' : 'lost'); Sound.play(w ? 'good' : 'bad'); setTimeout(() => { b.hidden = true; b.innerHTML = ''; this.open = null; done(w, { perf: ok, star: st }); }, w ? 420 : 380); };
    this.reelBot = () => { hold = fy + 24 > zy + zh / 2 ? 1 : 0; };
    const go = n => { if (end || !b.isConnected) return; const dt = Math.min(.04, (n - last) / 1000); last = n; t += dt; if (this.reelAuto) this.reelBot();
      zv += (hold ? 620 : -560) * dt; zv *= Math.exp(-dt * 1.5); zy += zv * dt; if (zy < 0) { zy = 0; zv = Math.abs(zv) > 90 ? -zv * .35 : 0; } if (zy > H - zh) { zy = H - zh; zv = Math.min(0, -zv * .2); }
      const m = f.mv; tt -= dt; if (tt < 0) { if (m === 'dart') { ty = rnd(.05, .9) * H; tt = rnd(.45, 1.3) / Math.sqrt(sp); } else if (m === 'sleep') { ty = Math.random() < .3 ? rnd(.05, .9) * H : clamp(fy + rnd(-60, 60), 10, H - 40); tt = rnd(1.2, 2.4); } else if (m === 'float') { ty = rnd(.5, .92) * H; tt = rnd(.9, 1.8); } else if (m === 'sink') { ty = rnd(.02, .45) * H; tt = rnd(.9, 1.8); } else { ty = clamp(fy + rnd(-130, 130), 10, H - 40); tt = rnd(.8, 1.7); } }
      let y = ty; if (m === 'dance') y = H * .44 + Math.sin(t * 1.5 * Math.sqrt(sp)) * H * .3 + Math.sin(t * 3.7) * H * .08; const k = { dart: 6, sleep: 2.6, dance: 5 }[m] || 2.6; fy = clamp(fy + clamp((y - fy) * k, -190 * sp, 190 * sp) * dt, 4, H - 46);
      const inn = fy + 21 > zy - 6 && fy + 21 < zy + zh + 6; p += (inn ? .19 : t < 1.4 ? 0 : -(first ? .13 : .2)) * dt; if (!inn && t > 1.4) { out += dt; if (out > .25) ok = 0; } else out = 0;
      if (f.r > 4) p = Math.max(p, .06); if (!star && !st && t > 2.4 && Math.random() < dt * .35) star = { y: rnd(.1, .85) * H, v: 0, l: 5 }; if (star) { star.l -= dt; const hit = star.y + 14 > zy && star.y + 14 < zy + zh; star.v = clamp(star.v + (hit ? 1.5 : -.5) * dt, 0, 1); se.hidden = false; se.style.bottom = star.y + 'px'; se.style.opacity = Math.min(1, star.l * 2); se.style.transform = `scale(${1 + star.v * .7})`; if (star.v >= 1) { st = 1; star = null; se.hidden = true; Sound.play('coin'); this.count('Звёздочка: +10 монет'); } else if (star.l < 0) { star = null; se.hidden = true; } }
      zn.style.bottom = zy + 'px'; zn.style.height = zh + 'px'; zn.className = 'zn' + (inn ? ' in' : ''); fs.style.bottom = fy + 'px'; fs.style.transform = `rotate(${clamp((fy - (this._fy ?? fy)) * -4, -24, 24) + Math.sin(t * 22) * (inn ? 5 : 1)}deg)`; this._fy = fy; pr.style.height = clamp(p, 0, 1) * 100 + '%'; pr.style.background = p > .66 ? '#79d18b' : p > .33 ? '#ffc857' : '#ff7f8f';
      if (p >= 1) return fin(1); if (p <= 0) return fin(0); requestAnimationFrame(go); }; requestAnimationFrame(go);
  },
  // Карточка улова
  caught(f, q, again) {
    const k = keepFish(f, clamp(rnd(.05, .8) + (q.perf ? .2 : 0), 0, 1)), ex = (q.star ? 10 : 0) + (q.perf && f.r ? 5 : 0); S.coins += ex; if (f.id === 'butyl') { const o = isl('fish').butyl; k.note = NOTES[(o.n - 1) % NOTES.length]; } save(); this.hud();
    const b = this.sheet('', `<div class="center catch r${f.r}"><div class="reveal"></div>${k.nw ? '<span class="tag nw">Новая в альбоме!</span>' : k.rec ? '<span class="tag">Новый рекорд!</span>' : ''}<h2>${f.n}</h2><p class="soft"><b>${RAR[f.r]}</b> · ${k.cm} см${q.perf && f.r ? ' · поймана идеально' : ''}</p><p class="mt">${k.note ? `«${k.note}»` : f.d}</p><p class="mt"><i class="coin"></i> +${k.c + ex}</p><div class="center mt">${f.r > 4 ? '<button class="btn" data-k="0">Поселить в озере</button>' : '<button class="btn g" data-k="0">Хватит</button> <button class="btn" data-k="1">Ещё раз</button>'}</div></div>`, { size: 's', id: 'catch' });
    Show3.item($('.reveal', b), fishPic(f), 400, 230); if (k.nw || f.r > 2) this.confetti?.(f.r > 4 ? 160 : f.r > 2 ? 60 : 24); if (f.r > 4) Sound.play('win'); const t0 = performance.now(), go = a => { removeEventListener('keydown', key, true); this.close(); if (f.r > 4) { delete S.isl.ofw; save(); World.isle.elder(1); return; } if (a) again(); }, key = e => { if (this.open !== 'catch') return removeEventListener('keydown', key, true); if (/Space|Enter|KeyF/.test(e.code)) { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 600 && !e.repeat) go(1); } if (e.code === 'Escape') { e.stopPropagation(); go(0); } }; addEventListener('keydown', key, true); $$('[data-k]', b).forEach(e => e.onclick = () => go(+e.dataset.k));
  }
});
