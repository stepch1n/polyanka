const FISH = {}, RAR = ['Find', 'Common', 'Uncommon', 'Rare', 'Legendary', 'One in the whole sea'];
for (const [id, n, at, r, tm, a, b, mv, d] of [
  ['karas', 'Cloud crucian', 'sky', 1, '', 12, 28, 'calm', 'Thinks it\'s a bird. The birds don\'t argue.'],
  ['shuba', 'Herring in a fur coat', 'sky', 1, '', 18, 34, 'calm', 'The coat is genuine beetroot. Puts on a second one for the holidays.'],
  ['pilot', 'Pilot fish', 'sky', 1, 'd', 20, 36, 'dart', 'Asks you to fasten your fins and stay seated until we come to a full stop.'],
  ['blin', 'Pancake fish', 'sky', 1, '', 15, 30, 'float', 'The first one never turns out. This is the second.'],
  ['usach', 'Moustache fish', 'sky', 1, '', 22, 45, 'sink', 'A distant relative of Whiskers. By moustache.'],
  ['ugor', 'Scarf eel', 'sky', 2, '', 60, 140, 'dance', 'Warm, if you ask nicely.'],
  ['kotosh', 'Cat fish', 'sky', 2, '', 20, 40, 'sleep', 'Purrs in bubbles. Afraid of water but doesn\'t let on.'],
  ['zefir', 'Marshmallow fish', 'sky', 2, '', 10, 22, 'float', 'Gets even softer when scared.'],
  ['skat', 'Umbrella ray', 'sky', 2, 'd', 40, 90, 'dance', 'Handy in the rain. That rarely comes up under water.'],
  ['zvezd', 'Stargazer fish', 'sky', 3, 'n', 24, 48, 'sleep', 'Has counted three so far. You\'re the fourth star.'],
  ['luna', 'Moonfish', 'sky', 3, 'n', 50, 110, 'float', 'Shines but doesn\'t warm. A good listener, though.'],
  ['drak', 'Little cloud dragon', 'sky', 4, '', 90, 200, 'dart', 'Doesn\'t breathe fire. Breathes cocoa steam.'],
  ['gold', 'Goldfish', 'sky', 4, '', 8, 14, 'dart', 'Grants wishes. Mostly its own: to be let go.'],
  ['okun', 'Perch in mittens', 'ice', 1, '', 14, 30, 'calm', 'The mittens are on a string so they don\'t get lost.'],
  ['ledik', 'Icelet', 'ice', 1, '', 8, 18, 'dart', 'See-through. You can see all its thoughts. There are two.'],
  ['valen', 'Felt boot fish', 'ice', 1, '', 24, 38, 'sink', 'The right one. The left one lives in another lake.'],
  ['pingv', 'Penguin fish', 'ice', 2, '', 20, 44, 'dance', 'Can\'t fly. Never promised to.'],
  ['som', 'Snowy catfish', 'ice', 2, 'n', 50, 120, 'sink', 'Lies on the bottom waiting for spring. Spring is waiting for it.'],
  ['eskimo', 'Popsicle fish', 'ice', 2, 'd', 12, 20, 'float', 'Do not lick. Oh, all right, once.'],
  ['sosul', 'Icicle pike', 'ice', 2, '', 40, 95, 'dart', 'Hung from a roof in spring, changed its mind by autumn.'],
  ['krist', 'Crystal carp', 'ice', 3, 'n', 26, 52, 'calm', 'Rings if you tap it. Better not to tap.'],
  ['moroz', 'Carp Frost', 'ice', 4, '', 60, 130, 'sleep', 'The beard is real. Asks you to recite a poem.'],
  ['fonar', 'Lantern fish', 'cave', 1, '', 12, 26, 'calm', 'Forgot where the switch is.'],
  ['slep', 'Blindkin', 'cave', 1, '', 14, 30, 'sink', 'Sees nothing but hears everything. Shh.'],
  ['slizn', 'Slime fish', 'cave', 2, '', 16, 32, 'dance', 'Bounces even under water. Sometimes drops jelly.'],
  ['kubik', 'Button fish', 'cave', 3, '', 16, 16, 'dart', 'Exactly one block long. Swims only at right angles.'],
  ['solnce', 'Sun bream', 'cave', 3, '', 28, 50, 'float', 'A fishing rod told it about the sun.'],
  ['almaz', 'Gemstone fish', 'cave', 4, '', 10, 20, 'dart', 'Lives at the very bottom. Never dig straight down.'],
  ['list', 'Leaf fish', 'fall', 1, '', 8, 16, 'float', 'Flies south every autumn. By river.'],
  ['zhel', 'Acorn fish', 'fall', 1, '', 6, 12, 'sink', 'Squirrels buried it. It took offence and swam away.'],
  ['tykva', 'Pumpkin ruffe', 'fall', 2, '', 18, 34, 'dart', 'Prickly outside, purée inside.'],
  ['borov', 'Porcini catfish', 'fall', 3, '', 40, 80, 'sleep', 'Hides under leaves. Mushroom pickers fear it.'],
  ['losos', 'Legendary salmon', 'fall', 4, '', 70, 130, 'dart', 'An old man by the river said he\'d catch it one day. Now he\'s jealous.'],
  ['karam', 'Caramel fish', 'sweet', 1, '', 6, 12, 'dance', 'Don\'t take off the wrapper, it\'s shy.'],
  ['zhele', 'Jelly fish', 'sweet', 1, '', 8, 18, 'float', 'Not shaking with fear. That\'s just the texture.'],
  ['ponch', 'Doughnut fish', 'sweet', 2, '', 12, 24, 'calm', 'Hole in the middle for easy reading.'],
  ['shok', 'Chocolate catfish', 'sweet', 2, 'n', 30, 70, 'sink', 'Melts in your hands, so let it go quickly.'],
  ['tort', 'Cake fish', 'sweet', 4, '', 24, 40, 'dance', 'Happy birthday! Whose? Never mind, make a wish.'],
  ['sapog', 'Boot', '*', 0, '', 27, 27, '', 'Size nine. Someone lived inside and left a note saying “back soon”.'],
  ['butyl', 'Message in a bottle', '*', 0, '', 24, 24, '', 'The sea can write letters too.'],
  ['ostrov', 'Island fish', '*', 5, '', 380, 460, 'float', 'Very old. Once fell asleep near the shore and woke up with a house and a tree on her back. She doesn\'t mind.']
]) FISH[id] = { id, n, at, r, tm, a, b, mv, d };
const WATERS = { sky: 'Cloud Sea', ice: 'Frozen lake', cave: 'Underground lake', fall: 'Autumn river', sweet: 'Lemonade cove', '*': 'Anywhere' };
const NOTES = ['Someone is thinking of you right now and smiling.', 'You don\'t have to get everything done today. The sea says so.', 'If you\'re sad, eat a tangerine. If that didn\'t help, eat another.', 'You\'re doing much better than you think.', 'There was a bubble here. It said hi.', 'Hug the first one who walks by. If it\'s a seagull, be careful.', 'The seashells say you have a beautiful laugh.', 'The note got wet, but the word “love” is still readable.', 'Recipe for happiness: a blanket, tea, someone beside you. Blanket optional.', 'Looking for a left boot. Signed, Perch.', 'They say there is a fish with a tree growing on its back. Those who have seen it don\'t argue.'];
const biteFish = (at, night) => { if (!Visit.on && !isl('fish').ostrov && (S.isl.ofw || Math.random() < .001)) { S.isl.ofw = 1; return FISH.ostrov; } if (Math.random() < .09) return FISH[Math.random() < .5 ? 'sapog' : 'butyl']; const L = Object.values(FISH).filter(f => f.at === at && f.r && !(f.tm === 'n' && !night) && !(f.tm === 'd' && night)), w = L.map(f => [0, 60, 30, 12, 4][f.r] * (isl('fish')[f.id] ? 1 : 1.7) * (f.r > 2 && helper('fish') ? 1.7 : 1) * (f.r > 2 ? Meal.pow('fish') : 1)); let q = Math.random() * w.reduce((a, b) => a + b, 0); return L[w.findIndex(v => (q -= v) < 0)] || L[0]; };
const PAY = [2, 4, 9, 22, 70, 1000];
function keepFish(f, k) { const o = isl('fish')[f.id] ||= { n: 0, best: 0 }, nw = !o.n, cm = Math.round(f.a + (f.b - f.a) * k), rec = !nw && cm > o.best; o.n++; o.best = Math.max(o.best, cm); const c = PAY[f.r] + (nw ? 15 : 0); S.coins += c; if (f.r) addTo('ing', 'fish', f.r > 2 ? 2 : 1); save(); UI.hud(); return { cm, nw, rec, c }; }
const fishPic = f => f.id === 'sapog' ? 'p_boot' : 'fi_' + f.id;
Object.assign(UI, {
  reel(f, done) {
    const b = this.box('reel'), known = !!isl('fish')[f.id], H = 340, first = Object.keys(isl('fish')).length < 3; let zh = H * ([.4, .36, .32, .28, .25, .32][f.r] + (first ? .08 : 0) + (helper('fish') ? .06 : 0) + Meal.pow('fish', 'pull')), zy = 0, zv = 0, fy = H * .3, ty = fy, tt = 0, p = .34, hold = 0, t = 0, last = performance.now(), ok = 1, out = 0, star = null, st = 0, end = 0;
    this.open = 'reel'; World.keys = {}; const TR = Trips?.cur; if (TR) TR.keys = {};
    b.hidden = false; b.innerHTML = `<div class="rl"><div class="wat"><i class="zn"></i><img class="fs ${known ? '' : 'un'}" alt="" data-t="m:${fishPic(f)}"><b class="st" hidden>★</b></div><div class="pr"><i></i></div></div><p><b>${known ? f.n : 'A stranger'}</b><small>${RAR[f.r]}. Hold <kbd>Space</kbd> or the mouse button to lift the frame. ${f.r > 4 ? 'She\'s in no hurry' : 'Don\'t lose the fish'}!</small></p>`; b.className = 'r' + f.r;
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
      if (f.r > 4) p = Math.max(p, .06); if (!star && !st && t > 2.4 && Math.random() < dt * .35) star = { y: rnd(.1, .85) * H, v: 0, l: 5 }; if (star) { star.l -= dt; const hit = star.y + 14 > zy && star.y + 14 < zy + zh; star.v = clamp(star.v + (hit ? 1.5 : -.5) * dt, 0, 1); se.hidden = false; se.style.bottom = star.y + 'px'; se.style.opacity = Math.min(1, star.l * 2); se.style.transform = `scale(${1 + star.v * .7})`; if (star.v >= 1) { st = 1; star = null; se.hidden = true; Sound.play('coin'); this.count('Little star: +10 coins'); } else if (star.l < 0) { star = null; se.hidden = true; } }
      zn.style.bottom = zy + 'px'; zn.style.height = zh + 'px'; zn.className = 'zn' + (inn ? ' in' : ''); fs.style.bottom = fy + 'px'; fs.style.transform = `rotate(${clamp((fy - (this._fy ?? fy)) * -4, -24, 24) + Math.sin(t * 22) * (inn ? 5 : 1)}deg)`; this._fy = fy; pr.style.height = clamp(p, 0, 1) * 100 + '%'; pr.style.background = p > .66 ? '#79d18b' : p > .33 ? '#ffc857' : '#ff7f8f';
      if (p >= 1) return fin(1); if (p <= 0) return fin(0); requestAnimationFrame(go); }; requestAnimationFrame(go);
  },
  caught(f, q, again) {
    const k = keepFish(f, clamp(rnd(.05, .8) + (q.perf ? .2 : 0), 0, 1)), ex = (q.star ? 10 : 0) + (q.perf && f.r ? 5 : 0); S.coins += ex; if (f.id === 'butyl') { const o = isl('fish').butyl; k.note = Pair.soft(NOTES[(o.n - 1) % NOTES.length]); } save(); this.hud();
    const b = this.sheet('', `<div class="center catch r${f.r}"><div class="reveal"></div>${k.nw ? '<span class="tag nw">New in the album!</span>' : k.rec ? '<span class="tag">New record!</span>' : ''}<h2>${f.n}</h2><p class="soft"><b>${RAR[f.r]}</b> · ${k.cm} cm${q.perf && f.r ? ' · a perfect catch' : ''}</p><p class="mt">${k.note ? `«${k.note}»` : f.d}</p><p class="mt"><i class="coin"></i> +${k.c + ex}</p><div class="center mt">${f.r > 4 ? '<button class="btn" data-k="0">Settle her in the lake</button>' : '<button class="btn g" data-k="0">Enough</button> <button class="btn" data-k="1">Again</button>'}</div></div>`, { size: 's', id: 'catch' });
    Show3.item($('.reveal', b), fishPic(f), 400, 230); if (k.nw || f.r > 2) this.confetti?.(f.r > 4 ? 160 : f.r > 2 ? 60 : 24); if (f.r > 4) Sound.play('win'); const t0 = performance.now(), go = a => { removeEventListener('keydown', key, true); this.close(); if (f.r > 4) { delete S.isl.ofw; save(); World.isle.elder(1); return; } if (a) again(); }, key = e => { if (this.open !== 'catch') return removeEventListener('keydown', key, true); if (/Space|Enter|KeyF/.test(e.code)) { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 600 && !e.repeat) go(1); } if (e.code === 'Escape') { e.stopPropagation(); go(0); } }; addEventListener('keydown', key, true); $$('[data-k]', b).forEach(e => e.onclick = () => go(+e.dataset.k));
  }
});
