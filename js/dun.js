// Подземелье: окно сбора у врат. Выбрать класс и войти. Само подземелье в js3/dungeon.js
const Dun = window.Dun = {
  go: null, on: null,
  cards: (c, tag = {}) => Object.entries(DunInfo.CLS).map(([k, q]) => `<button class="dcl${k === c ? ' on' : ''}" data-c="${k}" style="--c:${DunInfo.col(k)}"><img alt="" data-t="hero:${k}"><b>${q.n}</b><small>${q.d}</small><u>${['', 'Просто', 'Средне', 'Сложно'][q.hard]}</u>${tag[k] ? `<em>${esc(tag[k])}</em>` : ''}</button>`).join(''),
  skills: c => ['Q', 'E', 'R'].map((k, n) => `<div><kbd>${k}</kbd>${DunInfo.SKILL[c].slice(n * 3, n * 3 + 3).map((s, j) => `<span title="${s.d}"><i style="--c:${DunInfo.col(c)}">${DunInfo.icon(c, n * 3 + j)}</i>${s.n}</span>`).join('')}</div>`).join(''),
  get run() { const r = isl('tr').dun?.run; return r && DunInfo.CLS[r.c] ? r : null; },
  open() { this.view = UI.sheet('Корни под холмом', '<div></div>', { size: 'm', id: 'dun' }); this.draw(); },
  draw() {
    const b = this.view, c = S.cls, r = this.run, best = isl('tr').dun?.best2, B = Home.perks();
    b.innerHTML = `<p>Большое подземелье под холмом: семнадцать залов, тайники и загадки. Три крыла можно пройти в любом порядке, в каждом свой страж, а в конце ждёт Терновый Король.${best ? ` Твой рекорд: ${Math.floor(best / 60)} мин ${best % 60} сек.` : ''}</p><div class="dcs">${this.cards(c)}</div><div class="dss3">${this.skills(c)}</div>${B.length ? `<p class="perks"><b>Дом помогает в походе:</b> ${B.join(', ')}</p>` : '<p class="soft">Построй в доме комнаты: каждая помогает в походе.</p>'}<div class="row mid">${r ? `<button class="btn big cont">Продолжить поход: ${DunInfo.CLS[r.c].n}</button>` : ''}<button class="btn big${r ? ' g' : ''} solo">${r ? 'Начать заново' : 'Войти'}</button></div>`;
    $$('[data-c]', b).forEach(e => e.onclick = () => { if (e.dataset.c === S.cls) return; S.cls = e.dataset.c; save(); Sound.play('tap'); const t = Trips.cur; if (t?.id === 'base') { t.def.redress(t); t.def.camp(t); } this.draw(); });
    $('.solo', b).onclick = () => { delete isl('tr').dun?.run; S.brewOn = S.brew; S.brew = {}; S.runs++; this.enterIn({ cls: [S.cls], me: 0, host: 1, seed: 1 + Math.floor(Math.random() * 2e9) }); };
    $('.cont', b)?.addEventListener('click', () => { S.cls = r.c; this.enterIn({ cls: [r.c], me: 0, host: 1, seed: r.s || 1, run: r }); });
  },
  enterIn(q) { this.go = q; this.on = 1; save(); UI.after = null; UI.close(); Trips.start('dun'); },
  end() { this.on = null; }
};
