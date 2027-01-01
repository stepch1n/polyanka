// Общие помощники: DOM, случайности, звук, упаковка подарка в ссылку
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rint(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 11 || b > 14) ? few : many; };
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

// Английская версия лежит в en/ и собирается из русской: node i18n/build.mjs
const LANG = { id: 'ru', to: 'en/', name: 'English', go() { if (typeof save === 'function' && S?.char && !Keep.off) save(); location.href = this.to + (/podarok/.test(location.pathname) ? 'podarok.html' : '') + location.hash; } };

// ---------- Звук ----------
const Sound = {
  ac: null, on: true, music: true, timer: null, vs: 1, vm: 1,
  // Все звуки, кроме музыки, идут через один регулятор
  get out() { if (!this._o) { this._o = this.ac.createGain(); this._o.gain.value = this.vs; this._o.connect(this.ac.destination); } return this._o; },
  // Громкость 0–100 хранится в острове: S.vs звуки, S.vm музыка. У старых островов были только кнопки «включить» и «выключить»
  lev: k => clamp(+(S[k] ?? (S[k === 'vm' ? 'music' : 'sound'] ? 100 : 0)) || 0, 0, 100),
  level() { const s = this.lev('vs'), m = this.lev('vm'); this.vs = (s / 100) ** 1.6; this.vm = (m / 100) ** 1.6; this.on = s > 0; if (this._o) this._o.gain.setTargetAtTime(this.vs, this.ac.currentTime, .03); window.Music?.vol(); const was = this.music; this.music = m > 0; if (this.ac && was !== this.music) this.music ? this.startMusic() : this.stopMusic(); },
  wake() {
    if (!this.ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; this.ac = new A(); }
    if (this.ac.state === 'suspended') this.ac.resume();
    if (this.music && !this.timer) this.startMusic();
  },
  tone(f, d = .15, type = 'sine', v = .12, when = 0) {
    if (!this.ac || this.ac.state !== 'running') return;
    const t = this.ac.currentTime + when, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02);
  },
  play(n) {
    if (!this.on) return;
    const T = (...a) => this.tone(...a);
    ({
      tap: () => T(620, .07, 'triangle', .08),
      pop: () => { T(520, .08, 'triangle', .12); T(900, .1, 'sine', .08, .04); },
      good: () => { T(660, .12, 'triangle', .1); T(880, .16, 'triangle', .1, .08); },
      bad: () => { T(220, .18, 'triangle', .12); T(170, .22, 'triangle', .1, .1); },
      jump: () => { T(380, .09, 'triangle', .08); T(560, .1, 'triangle', .07, .05); },
      coin: () => { T(988, .08, 'square', .03); T(1319, .2, 'square', .03, .07); },
      win: () => [523, 659, 784, 1047].forEach((f, i) => T(f, .3, 'triangle', .12, i * .11)),
      lose: () => [440, 392, 330].forEach((f, i) => T(f, .28, 'triangle', .09, i * .16)),
      magic: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => T(f, .5, 'sine', .08, i * .09)),
      heart: () => { T(700, .1, 'sine', .1); T(1050, .16, 'sine', .08, .07); }
    }[n] || (() => {}))();
  },
  startMusic() {}, stopMusic() {} // музыка живёт в music.js
};

// ---------- Подарок в ссылке ----------
const Codec = {
  b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  un64(s) { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); },
  async pipe(u8, S) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(S)).arrayBuffer()); },
  async pack(o) {
    const raw = new TextEncoder().encode(JSON.stringify(o));
    if (window.CompressionStream) try { return 'z' + this.b64(await this.pipe(raw, new CompressionStream('deflate'))); } catch {}
    return 'r' + this.b64(raw);
  },
  async unpack(s) {
    let u = this.un64(s.slice(1));
    if (s[0] === 'z') u = await this.pipe(u, new DecompressionStream('deflate'));
    return JSON.parse(new TextDecoder().decode(u));
  }
};

// ---------- Список мини-игр (общий для игры и страницы подарка) ----------
const GAME_LIST = [
  ['organizer', 'Органайзер', '🧺'], ['memory', 'Найди пару', '🃏'], ['match3', 'Три в ряд', '🍬'], ['catch', 'Лови подарки', '🎁'],
  ['snake', 'Паровозик', '🐥'], ['jump', 'Прыг-скок', '☁️'], ['run', 'Весёлые санки', '🛷'], ['sweet', 'Сладкая полочка', '🧁'],
  ['balloons', 'Лопни шарик', '🎈'], ['simon', 'Лесной хор', '🎵'], ['odd', 'Найди лишнего', '🔍'], ['cake', 'Кондитерская', '🎂'],
  ['fishing', 'Зимняя рыбалка', '🎣'], ['tower', 'Башня подарков', '🏗️'], ['bubbles', 'Ёлочные шары', '🔮'], ['snowballs', 'Снежки', '⛄'],
  ['garland', 'Гирлянда', '💡'], ['words', 'Тёплые слова', '📖'], ['dance', 'Танец пижам', '💃'], ['sort', 'Шарики по баночкам', '🫙'],
  ['clean', 'Уборка в доме', '🧹'], ['cafe', 'Кафе на полянке', '☕'], ['golf', 'Мини-гольф', '⛳'], ['bricks', 'Ледяные кирпичики', '🧊'],
  ['flight', 'Полёт на шариках', '🎈'], ['store', 'Кладовая с подарками', '📦'], ['glow', 'Ночные светлячки', '✨'], ['pack', 'Упаковка подарков', '🎀'],
  ['nono', 'Нонограммы', '🖼️'], ['beam', 'Солнечный зайчик', '🌞'], ['stars', 'Созвездия', '✨']
];
