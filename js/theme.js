// Тема месяца: у каждого месяца свои вещи. Пять разных на острове, и в подарок флажок. Тема ничего не запрещает и на оценки не влияет
Object.assign(ITEMS, { themeflag: { n: 'Флажок темы', cat: 'decor', p: 120, w: 120, h: 200, uq: 1, line: 'Моя полянка поймала настроение месяца!' } });
const THEMES = [
  ['Ледяная сказка', ['icecastle', 'icebear', 'icecrystal', 'wallsnow', 'snowpile', 'igloo', 'ice', 'fir', 'peng', 'snowman', 'sled', 'snowmachine', 'icefount']],
  ['Месяц сердец', ['hearts', 'heartlamp', 'sofapink', 'rose', 'chair', 'bigcactus', 't_rug', 'sakura', 'i_roundpink', 'candyarch', 'giantteddy', 'balloons']],
  ['Чаепитие', ['teapothouse', 'teacups', 'table', 'f_tea', 's_tea', 'giantcake', 'tablecloth', 'clock', 'tulips', 'hedge', 'rabbit', 'picnic']],
  ['Цветущий сад', ['tulips', 'daisy', 'violet', 'rose', 'hydra', 'lavender', 'bedflat', 'greenhouse', 'fountain', 'gazebo', 'sakura', 'i_lilac', 's_hive']],
  ['Лесная поляна', ['mushroom', 'tent', 'campfire', 'stump', 'shrooms', 'i_shroom', 'i_menhir', 'hedgehog', 'squirrel', 'owl', 'tree', 'i_tallpine']],
  ['Берег моря', ['palm', 'beachchair', 'surf', 'sandcastle', 'i_light', 'hammock', 'turtle', 'pond', 'waterfall', 'pearlbed', 'barbecue', 'duck']],
  ['Летняя ярмарка', ['carousel', 'cannon', 'seesaw', 'slide', 'i_tramp', 'balloons', 'bubbler', 'jukebox', 'f_ice', 'f_candy', 'pinwheel', 'teacups']],
  ['Уютная ферма', ['mill', 'well', 's_wheat', 's_cow', 's_coop', 's_wool', 's_berry', 'fence', 'gatewood', 'piggy', 'lamb', 'sunflower', 'apple']],
  ['Рыжая осень', ['i_maple', 'leafarch', 'pumphouse', 'stump', 'shrooms', 'campfire', 'squirrel', 'fox', 'orange', 'gazebo', 'picnictable', 'hedgehog']],
  ['Волшебная ночь', ['castle', 'telescope', 'i_star', 'moonseat', 't_star', 'cloudlamp', 'paperlamps', 'soullantern', 'dragon', 'owl', 'bookcat', 'rocket', 'moonfawn']],
  ['Тёплый плед', ['cottage', 'armchair', 'armmint', 'bookshelf', 'sofa', 'gramophone', 'piano', 'f_knit', 'swingchair', 'hottub', 'yurt', 'cocoa', 'kitten']],
  ['Новогодний городок', ['xmas', 'gifts', 'giantgift', 'nutcracker', 'garland', 'ginger', 'wallginger', 'giantglobe', 'cocoa', 'snowman', 'sled', 'deer', 'fireworkbox']],
];
const Theme = window.Theme = {
  mon() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); },
  get now() { const t = THEMES[new Date().getMonth()]; return { n: t[0], ids: t[1].filter(i => ITEMS[i]) }; },
  count() { const s = new Set(this.now.ids); return new Set(S.placed.map(p => p.id).filter(i => s.has(i))).size; },
  chip() { const n = this.count(), got = S.tm?.[this.mon()]; return `<button class="theme ${window.Edit?.th ? 'on' : ''}" aria-pressed="${!!window.Edit?.th}"><i>★</i> Тема месяца: ${this.now.n} <b>${got ? '✓' : Math.min(n, 5) + ' / 5'}</b></button>`; },
  check() { const m = this.mon(); if (Keep.off || trial() || S.tm?.[m] || this.count() < 5) return; (S.tm ||= {})[m] = 1; S.coins += 60; gain('themeflag'); save(); UI.hud(); UI.found('Полянка в теме месяца!', ['themeflag'], 60, this.now.n); }
};
