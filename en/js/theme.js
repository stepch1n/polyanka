Object.assign(ITEMS, { themeflag: { n: 'Theme Flag', cat: 'decor', p: 120, w: 120, h: 200, uq: 1, line: 'My island caught the mood of the month!' } });
const THEMES = [
  ['Ice Fairy Tale', ['icecastle', 'icebear', 'icecrystal', 'wallsnow', 'snowpile', 'igloo', 'ice', 'fir', 'peng', 'snowman', 'sled', 'snowmachine', 'icefount']],
  ['Month of Hearts', ['hearts', 'heartlamp', 'sofapink', 'rose', 'chair', 'bigcactus', 't_rug', 'sakura', 'i_roundpink', 'candyarch', 'giantteddy', 'balloons']],
  ['Tea party', ['teapothouse', 'teacups', 'table', 'f_tea', 's_tea', 'giantcake', 'tablecloth', 'clock', 'tulips', 'hedge', 'rabbit', 'picnic']],
  ['Blooming Garden', ['tulips', 'daisy', 'violet', 'rose', 'hydra', 'lavender', 'bedflat', 'greenhouse', 'fountain', 'gazebo', 'sakura', 'i_lilac', 's_hive']],
  ['Forest Glade', ['mushroom', 'tent', 'campfire', 'stump', 'shrooms', 'i_shroom', 'i_menhir', 'hedgehog', 'squirrel', 'owl', 'tree', 'i_tallpine']],
  ['Seaside', ['palm', 'beachchair', 'surf', 'sandcastle', 'i_light', 'hammock', 'turtle', 'pond', 'waterfall', 'pearlbed', 'barbecue', 'duck']],
  ['Summer Fair', ['carousel', 'cannon', 'seesaw', 'slide', 'i_tramp', 'balloons', 'bubbler', 'jukebox', 'f_ice', 'f_candy', 'pinwheel', 'teacups']],
  ['Cosy Farm', ['mill', 'well', 's_wheat', 's_cow', 's_coop', 's_wool', 's_berry', 'fence', 'gatewood', 'piggy', 'lamb', 'sunflower', 'apple']],
  ['Amber Autumn', ['i_maple', 'leafarch', 'pumphouse', 'stump', 'shrooms', 'campfire', 'squirrel', 'fox', 'orange', 'gazebo', 'picnictable', 'hedgehog']],
  ['Magic Night', ['castle', 'telescope', 'i_star', 'moonseat', 't_star', 'cloudlamp', 'paperlamps', 'soullantern', 'dragon', 'owl', 'bookcat', 'rocket', 'moonfawn']],
  ['Warm Blanket', ['cottage', 'armchair', 'armmint', 'bookshelf', 'sofa', 'gramophone', 'piano', 'f_knit', 'swingchair', 'hottub', 'yurt', 'cocoa', 'kitten']],
  ['New Year Town', ['xmas', 'gifts', 'giantgift', 'nutcracker', 'garland', 'ginger', 'wallginger', 'giantglobe', 'cocoa', 'snowman', 'sled', 'deer', 'fireworkbox']],
];
const Theme = window.Theme = {
  mon() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); },
  get now() { const t = THEMES[new Date().getMonth()]; return { n: t[0], ids: t[1].filter(i => ITEMS[i]) }; },
  count() { const s = new Set(this.now.ids); return new Set(S.placed.map(p => p.id).filter(i => s.has(i))).size; },
  chip() { const n = this.count(), got = S.tm?.[this.mon()]; return `<button class="theme ${window.Edit?.th ? 'on' : ''}" aria-pressed="${!!window.Edit?.th}"><i>★</i> Theme of the month: ${this.now.n} <b>${got ? '✓' : Math.min(n, 5) + ' / 5'}</b></button>`; },
  check() { const m = this.mon(); if (Keep.off || trial() || S.tm?.[m] || this.count() < 5) return; (S.tm ||= {})[m] = 1; S.coins += 60; gain('themeflag'); save(); UI.hud(); UI.found('Your island fits the monthly theme!', ['themeflag'], 60, this.now.n); }
};
