// Окна и надписи: заставка, выбор героя, лавка, настройки, подсказки поверх сцены
const coin = n => `<i class="coin"></i> ${Home.money(n)}`, CLOAK = ['', '#3b2a6e', '#7a2442', '#1f5a52', '#b06a24', '#2c4a7c', '#57307a', '#2a2433', '#8a8fa8'], CLOAKN = ['Родной плащ', 'Ночной плащ', 'Винный плащ', 'Еловый плащ', 'Янтарный плащ', 'Синий плащ', 'Лиловый плащ', 'Чёрный плащ', 'Серебряный плащ'];
const UI = {
  open: null, closable: true, na: null, after: null,
  // ---------- окна ----------
  toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(this._t); this._t = setTimeout(() => e.classList.remove('on'), 3000); },
  sheet(title, html, o = {}) { const m = $('#modal'); m.hidden = false; m.className = o.bare ? 'bare' : ''; this.open = o.id || 'sheet'; this.closable = !o.lock; m.innerHTML = `<div class="sheet ${o.size || ''}" role="dialog" aria-label="${title || 'Twisle'}">${title ? `<header><h2>${title}</h2>${o.head || ''}${o.lock ? '' : '<button class="x" aria-label="Закрыть">×</button>'}</header>` : ''}<div class="in">${html}</div></div>`; $('.x', m)?.addEventListener('click', () => this.close()); this.prompt(null); return $('.in', m); },
  close() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; m.className = ''; this.open = null; const f = this.after; this.after = null; f?.(); },
  box(id) { return $('#' + id) || document.body.appendChild(el(`<div id="${id}" hidden></div>`)); },
  prompt(t, name, x, y) { const b = this._pr ||= this.box('prompt'); if (!t) { if (!b.hidden) b.hidden = true; this._pt = null; return; } const k = t + (name || ''); if (this._pt !== k) { this._pt = k; b.hidden = false; b.innerHTML = `${name ? `<b>${name}</b>` : ''}<button><kbd>F</kbd>${t}</button>`; $('button', b).onclick = e => { e.currentTarget.blur(); this.na?.fn(this.na); }; } b.style.transform = `translate(-50%,-100%) translate(${clamp(x, 140, innerWidth - 140)}px,${clamp(y, 130, innerHeight - 150)}px)`; },
  banner(small, big, sub) { const b = this.box('banner'); b.hidden = false; b.innerHTML = `<small>${small}</small><h2>${big}</h2>${sub ? `<p>${sub}</p>` : ''}`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(this._bn); this._bn = setTimeout(() => b.hidden = true, 4300); },
  fade(f) { const b = this.box('fade'); b.hidden = false; void b.offsetWidth; b.classList.add('on'); setTimeout(() => { f(); setTimeout(() => { b.classList.remove('on'); setTimeout(() => b.hidden = true, 420); }, 140); }, 330); },
  purse: () => `<div class="pill"><i class="coin"></i> <span class="cn">${Home.money(S.coins)}</span></div>`,
  hud() { $$('.purse').forEach(e => e.innerHTML = `<i class="coin"></i> ${Home.money(S.coins)}`); $$('#modal .cn').forEach(e => e.textContent = Home.money(S.coins)); },
  async copy(t, ok) { try { await navigator.clipboard.writeText(t); this.toast(ok); } catch { prompt(ok, t); } },
  // ---------- заставка ----------
  title() {
    const run = isl('tr').dun?.run, b = this.sheet('', `<div class="title"><h1>Twisle</h1><p>Подземелья, отряд и дом над пропастью</p><button class="btn big go">${S.cls ? 'Продолжить' : 'Начать'}</button>${run ? '<small>Поход в подземелье ждёт у последнего костра</small>' : ''}<button class="lnk lg">${LANG.name}</button></div>`, { lock: 1, bare: 1, id: 'title' });
    $('.go', b).onclick = () => { Sound.wake(); Sound.play('good'); if (S.cls) this.close(); else this.hero(1); }; $('.lg', b).onclick = () => LANG.go();
  },
  // ---------- герой: класс и плащ ----------
  hero(first) {
    let c = S.cls || 'war', w = S.cl || ''; const b = this.sheet(first ? 'Выбери героя' : 'Оружейная', '<div></div>', { size: 'm', lock: first, id: 'hero' }), draw = () => {
      b.innerHTML = `<p class="soft">${first ? 'Класс можно менять сколько угодно: остальные герои ждут у костра во дворе.' : 'Выбери, кем идти в поход, и цвет плаща.'}</p><div class="dcs">${Dun.cards(c)}</div><div class="dss3">${Dun.skills(c)}</div><div class="cloaks">${CLOAK.map((k, i) => `<button data-w="${k}" class="${k === w ? 'on' : ''}" style="--c:${k || 'var(--brass)'}" title="${CLOAKN[i]}" aria-label="${CLOAKN[i]}"></button>`).join('')}</div>${first ? `<label class="nm">Имя героя <input class="field" maxlength="16" value="${esc(S.name)}" placeholder="Странник"></label>` : ''}<div class="row mid"><button class="btn big ok">${first ? 'В путь' : 'Готово'}</button></div>`;
      $$('[data-c]', b).forEach(e => e.onclick = () => { c = e.dataset.c; Sound.play('tap'); keep(); draw(); }); $$('[data-w]', b).forEach(e => e.onclick = () => { w = e.dataset.w; Sound.play('tap'); keep(); draw(); }); $('.ok', b).onclick = () => { keep(); const ch = c !== S.cls, cw = w !== (S.cl || ''); S.cls = c; S.cl = w; S.name ||= 'Странник'; save(); this.close(); if (ch || cw) { const t = Trips.cur, B = Trips.defs.base; Sound.play('magic'); if (t?.id === 'base') { B.redress(t); B.camp(t); } else t?.redress?.(); } if (first) this.banner('Двор отряда', `Добро пожаловать, ${esc(S.name)}`, 'Врата подземелья впереди, дом слева, костёр отряда справа'); };
    }, keep = () => { const n = $('.field', b); if (n) S.name = n.value.trim().slice(0, 16); }; draw();
  },
  // ---------- лавка ----------
  shop(cat = 'furn') {
    const b = this.sheet('Лавка старьёвщика', `<div class="tabs">${Object.entries(CATS).map(([k, v]) => `<button class="tab" data-c="${k}">${v[1]}</button>`).join('')}</div><p class="soft">Купленное ляжет в запасы. Расставить вещи можно внутри дома, клавишей B.</p><div class="grid mt"></div>`, { head: this.purse(), id: 'shop' }), draw = () => {
      $$('.tab', b).forEach(e => e.classList.toggle('on', e.dataset.c === cat)); $('.grid', b).innerHTML = Object.keys(ITEMS).filter(i => ITEMS[i].cat === cat && !ITEMS[i].uq).map(i => { const q = ITEMS[i], n = freeCount(i); return `<button class="thing" data-i="${i}"><img alt="" data-t="item:${i}">${q.n}<span class="price${q.p > S.coins ? ' no' : ''}">${coin(q.p)}</span>${n ? `<span class="cnt" title="В запасах">${n}</span>` : ''}</button>`; }).join('');
      $$('.thing', b).forEach(e => e.onclick = () => { const i = e.dataset.i; if (!Home.pay(ITEMS[i].p)) return; gain(i); save(); this.toast(`${ITEMS[i].n}: лежит в запасах`); draw(); });
    }; $$('.tab', b).forEach(e => e.onclick = () => { cat = e.dataset.c; Sound.play('tap'); draw(); }); draw();
  },
  // ---------- настройки ----------
  settings() {
    const vol = (k, n) => `<label>${n}<input type="range" min="0" max="100" data-v="${k}" value="${Sound.lev(k)}" style="--p:${Sound.lev(k)}%"><output>${Sound.lev(k)}</output></label>`, b = this.sheet('Меню', `<div class="vols">${vol('vs', 'Звуки')}${vol('vm', 'Музыка')}</div><label class="nm">Имя героя <input class="field" maxlength="16" value="${esc(S.name)}"></label><div class="row mt"><button class="btn bk">Вернуться в игру</button><button class="btn g ar">Класс и плащ</button><button class="btn g lg">${LANG.name}</button></div><h3 class="mt">Управление</h3><p class="keysl"><kbd>WASD</kbd> идти <kbd>Shift</kbd> бег <kbd>F</kbd> действие <kbd>Q</kbd><kbd>E</kbd><kbd>R</kbd> умения в бою <kbd>Tab</kbd> другой набор <kbd>Пробел</kbd> перекат <kbd>H</kbd> настойка <kbd>K</kbd> дерево умений <kbd>M</kbd> карта</p><p class="soft mt">Игра сохраняется сама, в этом браузере.</p><button class="lnk wp">Начать игру заново</button>`, { size: 's', id: 'set' });
    $$('[data-v]', b).forEach(e => e.oninput = () => { S[e.dataset.v] = +e.value; e.style.setProperty('--p', e.value + '%'); e.nextElementSibling.textContent = e.value; Sound.wake(); Sound.level(); save(); }); $('.field', b).onchange = e => { S.name = e.target.value.trim().slice(0, 16) || 'Странник'; save(); }; $('.bk', b).onclick = () => this.close(); $('.ar', b).onclick = () => this.hero(); $('.lg', b).onclick = () => LANG.go();
    $('.wp', b).onclick = () => { const c = this.sheet('Начать заново?', '<p>Дом, монеты, вещи и поход исчезнут навсегда. Вернуть их будет нельзя.</p><div class="row mt"><button class="btn bd">Стереть всё</button><button class="btn g no">Оставить как есть</button></div>', { size: 's' }); $('.no', c).onclick = () => this.settings(); $('.bd', c).onclick = async () => { await Keep.wipe(); location.reload(); }; };
  },
  // ---------- запуск ----------
  async boot() { await Keep.load(); S.inv = Object.fromEntries(Object.entries(S.inv).filter(([k]) => ITEMS[k])); Sound.level(); $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && this.closable) this.close(); }); addEventListener('pagehide', () => { if (!Keep.off) { S.t = Date.now(); store.set(SKEY, S); } }); Engine3.init($('#view')); Trips.start('base', 1); }
};
window.UI = UI;
