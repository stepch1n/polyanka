Object.assign(SLOTS, { back: 'On the back', hand: 'In the paw', feet: 'Shoes' });
for (const [s, L] of Object.entries({
  hat: [['partyhat', 'Party hat', 45], ['frogcap', 'Frog hat', 75], ['mushcap', 'Toadstool hat', 85], ['pumpkinhat', 'Pumpkin hat', 80], ['piratehat', 'Pirate hat', 105], ['cowboy', 'Cowboy hat', 75], ['halo', 'Halo', 120], ['unicorn', 'Unicorn horn', 125], ['tiara', 'Princess tiara', 140], ['sprout', 'Little sprout', 35], ['earmuffs', 'Fluffy earmuffs', 50], ['turban', 'After-bath towel', 40], ['treehat', 'Fir tree hat', 90], ['beeband', 'Bee antennae', 45], ['berryhat', 'Strawberry hat', 80], ['nightcap', 'Nightcap', 55]],
  face: [['monocle', 'Monocle', 45], ['starglasses', 'Star glasses', 60], ['snorkel', 'Snorkel mask', 70], ['clownnose', 'Red nose', 25], ['stickers', 'Heart stickers', 35], ['ballmask', 'Masquerade mask', 90], ['eyepatch', 'Heart eyepatch', 40], ['sleepmask', 'Sleep mask', 45]],
  neck: [['scarfrainbow', 'Rainbow scarf', 65], ['lightneck', 'Garland necklace', 75], ['medal', '“Best in the world” medal', 90], ['bandana', 'Blue bandana', 30], ['flowerlei', 'Flower lei', 60], ['collar', 'Lace collar', 50]],
  body: [['puffer', 'Puffer jacket', 95], ['raincoat', 'Yellow raincoat', 85], ['kimono', 'Kimono with a bow', 130], ['sailor', 'Sailor suit', 90], ['princess', 'Princess dress', 170], ['starrobe', 'Starry robe', 150], ['beesuit', 'Bee costume', 80], ['berrydress', 'Strawberry dress', 110], ['tuxedo', 'Tuxedo', 120], ['knitdress', 'Knitted dress', 85], ['apron', 'Baker\'s apron', 65], ['stripes', 'Striped sailor shirt', 45], ['leafdress', 'Leaf dress', 115]],
  back: [['angelwings', 'Angel wings', 180], ['butterfly', 'Butterfly wings', 170], ['beewings', 'Bee wings', 70], ['dragonwings', 'Little dragon wings', 190], ['backpack', 'Backpack', 70], ['bigbow', 'Huge bow', 85], ['guitar', 'Guitar', 110], ['shellback', 'Turtle shell', 75], ['bearpack', 'Teddy backpack', 95]],
  hand: [['balloon', 'Heart balloon', 40], ['handlamp', 'Lantern', 60], ['bouquet', 'Bouquet', 65], ['wand', 'Magic wand', 95], ['umbrella', 'Umbrella', 80], ['teddy', 'Plush teddy', 70], ['lollipop', 'Big lollipop', 45], ['cocoa', 'Marshmallow cocoa', 40], ['sparkler', 'Sparkler', 55]],
  feet: [['valenki', 'Felt boots', 50], ['wellies', 'Rubber boots', 45], ['sneakers', 'Sneakers', 55], ['bunnyshoes', 'Bunny slippers', 60], ['iceskates', 'Ice skates', 75], ['ballet', 'Ballet slippers', 65], ['seaboots', 'Buckled boots', 70]]
})) for (const [id, n, p] of L) CLOTHES[id] = { n, s, p };
const LOOKS = [
  ['ny', 'New Year\'s Eve', ['santa', 'snowdress', 'valenki', 'sparkler'], 'flake', '#e8f6ff', 'Snowflakes swirl around'],
  ['mage', 'Starry sorceress', ['wizard', 'starrobe', 'wand', 'sparkle'], 'glint', '#ffe08a', 'Stardust trails behind'],
  ['princess', 'Butterfly princess', ['tiara', 'princess', 'butterfly', 'ballet'], 'heart', '#ff9dc6', 'Hearts at every step'],
  ['rain', 'A walk in the rain', ['frogcap', 'raincoat', 'umbrella', 'wellies'], 'bubble', '#bfe8ff', 'Bubbles, like after a downpour'],
  ['bee', 'Little bee', ['beeband', 'beesuit', 'beewings', 'bouquet'], 'petal', '#ffd34d', 'Petals swirl around'],
  ['pirate', 'Captain of the cloud seas', ['piratehat', 'stripes', 'eyepatch', 'seaboots'], 'spark', '#ffd05a', 'The glitter of pirate gold'],
  ['berry', 'Little strawberry', ['berryhat', 'berrydress', 'lollipop', 'sneakers'], 'heart', '#ff5f75', 'A berry good mood'],
  ['sleepy', 'Dreamland', ['nightcap', 'pajama', 'teddy', 'bunnyshoes'], 'zed', '#dfe4ff', 'Dreams follow close behind'],
  ['forest', 'Mushroom summer', ['mushcap', 'leafdress', 'handlamp', 'backpack'], 'leaf', '#a8e07a', 'Leaves keep up with you'],
  ['skate', 'Winter walk', ['earmuffs', 'puffer', 'cocoa', 'iceskates'], 'flake', '#ffffff', 'Light snowfall'],
  ['angel', 'Guardian angel', ['halo', 'heartshirt', 'angelwings', 'pearls'], 'dot', '#fff3c0', 'A warm glow']
];
const lookOn = L => L[2].every(i => S.wear[CLOTHES[i].s] === i), curLook = () => LOOKS.find(lookOn), dyeOf = i => S.wear.dye?.[i] || 0, clothT = i => `cloth:${i}${dyeOf(i) ? '~' + dyeOf(i) : ''}`;
const looksReady = () => LOOKS.filter(L => L[2].every(ownsAny)).length;
Object.assign(UI, {
  wardrobe(slot = 'hat') {
    const b = this.sheet('Wardrobe', `<div class="ward"><div><div class="me"></div><div class="row mt wbtn"><button class="btn g" data-w="rnd">Random look</button><button class="btn g" data-w="off">Take everything off</button></div></div><div><div class="tabs"><button class="tab" data-s="looks">Looks</button>${Object.entries(SLOTS).map(([k, v]) => `<button class="tab" data-s="${k}">${v}</button>`).join('')}</div><div class="wb"></div></div></div>`), box = $('.wb', b);
    const put = () => { Sound.play('pop'); save(); World.drawChar(); this.hud(); draw(); const L = curLook(), d = isl('looks'); if (L && !d[L[0]]) { d[L[0]] = 1; S.coins += 120; save(); this.hud(); Sound.play('win'); this.confetti(60); this.toast(`The “${L[1]}” look is complete: +120 coins. ${L[5]}`); draw(); } };
    const wear = o => { const dye = S.wear.dye; S.wear = { ...o }; if (dye) S.wear.dye = dye; };
    const looks = () => {
      const my = S.looks || [];
      box.innerHTML = `<h3 class="mt">My outfits</h3><div class="mylooks">${my.map((o, i) => `<div class="thing"><button class="lk" data-m="${i}"><img alt="" data-t="wear:${lookKey(o)}">Put on</button><button class="del" data-d="${i}" aria-label="Delete outfit">✕</button></div>`).join('')}${my.length < 8 ? '<button class="thing add" data-add><b>+</b>Save what you\'re wearing</button>' : ''}</div><h3 class="mt">Complete a whole look</h3><div class="looks">${LOOKS.map(L => { const n = L[2].filter(ownsAny).length, on = lookOn(L); return `<div class="look ${on ? 'on' : ''}"><b>${L[1]}</b><small>${isl('looks')[L[0]] ? L[5] : n + '/' + L[2].length + ', reward 120 coins'}</small><div>${L[2].map(i => `<img alt="${CLOTHES[i].n}" title="${CLOTHES[i].n}" class="${ownsAny(i) ? '' : 'no'}" data-t="cloth:${i}">`).join('')}</div><button class="btn ${n < L[2].length ? 'g' : ''}" data-l="${L[0]}" ${on ? 'disabled' : ''}>${on ? 'Wearing' : n < L[2].length ? 'Find in the shop' : 'Put on'}</button></div>`; }).join('')}</div>`;
      $$('[data-m]', box).forEach(e => e.onclick = () => { const o = my[e.dataset.m]; const q = JSON.parse(JSON.stringify(o)); S.wear = { ...q, dye: { ...S.wear.dye, ...q.dye } }; put(); });
      $$('[data-d]', box).forEach(e => e.onclick = () => { my.splice(e.dataset.d, 1); S.looks = my; save(); draw(); });
      $('[data-add]', box)?.addEventListener('click', () => { if (!Object.keys(SLOTS).some(k => S.wear[k])) return this.toast('Put something on first'); S.looks = [...my, JSON.parse(JSON.stringify(S.wear))]; Sound.play('good'); save(); draw(); });
      $$('[data-l]', box).forEach(e => e.onclick = () => { const L = LOOKS.find(q => q[0] === e.dataset.l); if (!L[2].every(ownsAny)) return this.shop('cloth', L); wear(Object.fromEntries(L[2].map(i => [CLOTHES[i].s, i]))); put(); });
    };
    const draw = () => {
      $$('.tab', b).forEach(t => t.classList.toggle('on', t.dataset.s === slot)); if (slot === 'looks') return looks();
      const ids = S.closet.filter(i => CLOTHES[i]?.s === slot), cur = S.wear[slot], c = cur && dyeOf(cur);
      box.innerHTML = `${cur ? `<div class="dye mt"><span>${CLOTHES[cur].n}:</span><button data-c="0" class="${c ? '' : 'on'}" title="As it was" aria-label="Reset colour">↺</button>${TINT.map((q, i) => `<button data-c="${i + 1}" class="${c === i + 1 ? 'on' : ''}" style="--c:${q}" aria-label="Colour ${i + 1}"></button>`).join('')}<small><i class="coin"></i> 5</small></div>` : ''}<div class="grid mt">${ids.map(i => `<button class="thing${Rar.cl(i)} ${cur === i ? 'on' : ''}" data-i="${i}"><img alt="" data-t="${clothT(i)}">${CLOTHES[i].n}${Rar.tag(i)}</button>`).join('') || '<div class="empty" style="grid-column:1/-1">Nothing yet. Clothes drop in mini-games and are sold in the shop.</div>'}</div><div class="center mt"><button class="btn g" data-shop>More in the shop</button></div>`;
      $$('.thing', box).forEach(t => t.onclick = () => { S.wear[slot] = S.wear[slot] === t.dataset.i ? null : t.dataset.i; put(); });
      $$('.dye button', box).forEach(e => e.onclick = () => { const n = +e.dataset.c; if (n === c) return; if (n && S.coins < 5) return this.toast('Paint costs 5 coins'); if (n) S.coins -= 5; const d = { ...S.wear.dye }; n ? d[cur] = n : delete d[cur]; S.wear = { ...S.wear, dye: d }; put(); });
      $('[data-shop]', box).onclick = () => this.shop('cloth', slot);
    };
    $('[data-w=rnd]', b).onclick = () => { const o = {}; for (const k of Object.keys(SLOTS)) { const L = S.closet.filter(i => CLOTHES[i]?.s === k); if (L.length && Math.random() < (k === 'hat' || k === 'body' ? .95 : .6)) o[k] = pick(L); } wear(o); put(); };
    $('[data-w=off]', b).onclick = () => { wear({}); put(); };
    $$('.tab', b).forEach(t => t.onclick = () => { slot = t.dataset.s; draw(); }); draw(); Show3.hero($('.me', b));
  }
});
const lookKey = o => [S.char, ...Object.keys(SLOTS).map(k => o[k] ? o[k] + (o.dye?.[o[k]] ? '.' + o.dye[o[k]] : '') : '').filter(Boolean)].join('~');
