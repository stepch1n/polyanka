// Подземелье: окно сбора. Выбрать класс, позвать друга и войти. Само подземелье в js3/dungeon.js
const Dun = window.Dun = {
  // Пока подземелье доделывается, открыть его может только хозяин игры. Остальные заходят по его приглашению и только вместе с ним
  get can() { return !!Acc.me && Acc.me.l === 'admin' && !trial(); },
  go: null, cls: '', rdy: 0, code: '',
  get bows() { return Object.keys(DunInfo.CLS); },
  // Ссылка-приглашение: #k=КОД
  link() { const m = location.hash.match(/^#k=([\w-]+)/); if (!m) return; sessionStorage.setItem('polyanka-dun', Pair.norm(m[1])); history.replaceState(null, '', location.pathname + location.search); },
  async open(code) {
    if (!this.can && (!Acc.me || trial() || (code || sessionStorage.getItem('polyanka-dun') || '').length !== 8)) { sessionStorage.removeItem('polyanka-dun'); return; } if (Visit.on || Games.active || !window.DunInfo) return; const c0 = code || sessionStorage.getItem('polyanka-dun'); sessionStorage.removeItem('polyanka-dun'); this.cls ||= store.get('polyanka-cls') || 'bow'; if (!DunInfo.CLS[this.cls]) this.cls = 'bow'; this.rdy = 0;
    const b = this.view = UI.sheet('Корни под холмом', '<div></div>', { size: 'm', id: 'dun' }); UI.after = () => { if (!this.on) { this.rdy = 0; if (this.room) { this.room = 0; Duo.leave(); } } }; this._h = ''; if (c0?.length === 8) await this.enter(c0); this.draw(); clearInterval(this.iv); this.iv = setInterval(() => { if (!b.isConnected) return clearInterval(this.iv); this.draw(1); }, 400);
  },
  async enter(c) { this.code = c; this.room = 1; await Duo.enter(c, 0); this.put(); },
  get led() { return this.can || !!Duo.pal?.p.s?.b; },
  put() { if (!Duo.R || this.on) return; Duo.out = { g: this.rdy ? 'dun' : '', r: this.rdy, s: { c: this.cls, b: this.can ? 1 : 0 } }; Duo.R.send(1); if (this.led) Duo.meet(); },
  // Классы показаны карточками, снизу способности выбранного
  draw(soft) {
    const b = this.view; if (!b?.isConnected || this.on) return; const D = DunInfo, p = this.room ? Duo.pal : null, c = this.cls, pc = D.CLS[p?.p.s?.c] ? p.p.s.c : '', pr = p?.p.g === 'dun', fr = Friends.ok.filter(k => Friends.on(k)), best = isl('tr').dun?.best2;
    const face = i => `face:${[i.c, i.w?.hat || '', i.w?.face || ''].join('~')}`, card = k => `<button class="dcl${k === c ? ' on' : ''}" data-c="${k}" style="--c:${D.col(k)}" ${this.rdy ? 'disabled' : ''}><i>${D.icon(k, 'atk')}</i><b>${D.CLS[k].n}</b><small>${D.CLS[k].d}</small><u>${['', 'Просто', 'Средне', 'Сложно'][D.CLS[k].hard]}</u>${pc === k ? `<em>${esc(p.i.n)}</em>` : ''}</button>`;
    const sk = ['Q', 'E', 'R'].map((k, n) => `<div><kbd>${k}</kbd>${D.SKILL[c].slice(n * 3, n * 3 + 3).map((s, j) => `<span title="${s.d}"><i style="--c:${D.col(c)}">${D.icon(c, n * 3 + j)}</i>${s.n}</span>`).join('')}</div>`).join(''), run = !this.room && isl('tr').dun?.run, rc = run && D.CLS[run.c] ? run : null;
    const who = !this.room ? `<div class="row">${rc ? `<button class="btn cont">Продолжить поход: ${D.CLS[rc.c].n}</button>` : ''}<button class="btn${rc ? ' g' : ''} solo">${rc ? 'Начать заново' : 'Пойти одному'}</button><button class="btn g mk">Собрать двоих</button></div>` : p ? `<div class="duo2"><div><img alt="" data-t="${face({ c: S.char, w: S.wear })}"><b>${esc(S.name)}</b></div><i>${this.rdy && pr ? '✓' : '+'}</i><div><img alt="" data-t="${face(p.i)}"><b>${esc(p.i.n)}</b></div></div><div class="row" style="justify-content:center"><button class="btn rd" ${this.led ? '' : 'disabled'}>${this.rdy ? 'Подождать' : 'Готово, идём'}</button></div><p class="soft center">${!this.led ? 'Подземелье ещё проверяется, войти можно только вместе с хозяином игры' : this.rdy ? 'Ждём друга' : pr ? `${esc(p.i.n)} уже у входа` : 'Когда готовы оба, подземелье откроется'}</p>` : `<p class="center"><b>${Duo.R?.no && !Duo.R.ok ? Pair.say(Duo.R.no) : 'Ждём друга…'}</b></p>${!this.can ? '' : `${fr.length ? `<div class="row" style="justify-content:center">${fr.slice(0, 6).map(k => `<button class="btn g" data-f="${k}">Позвать: ${esc(Friends.list[k].n)}</button>`).join('')}</div>` : ''}<div class="row" style="justify-content:center"><button class="btn cl">Скопировать ссылку</button><button class="btn g solo">Пойти одному</button></div>`}`;
    const h = `<p>Большое подземелье под холмом: семнадцать залов, тайники и загадки. Три крыла можно пройти в любом порядке, в каждом свой страж, а в конце ждёт Терновый Король. Умения выбираешь сам. Одному поход сохраняется на кострах, а врагов меньше, чем вдвоём.${best ? ` Твой рекорд: ${Math.floor(best / 60)} мин ${best % 60} сек.` : ''}</p><div class="dcs">${this.bows.map(card).join('')}</div><div class="dss3">${sk}</div><div class="dwho">${who}</div>`;
    if (soft && h === this._h) return; this._h = h; b.innerHTML = h; $$('[data-c]', b).forEach(e => e.onclick = () => { this.cls = e.dataset.c; store.set('polyanka-cls', this.cls); Sound.play('tap'); this.put(); this.draw(); }); $('.solo', b)?.addEventListener('click', () => { if (rc) delete isl('tr').dun.run; if (this.room) { this.room = 0; Duo.leave(); } this.enterIn({ cls: [this.cls], me: 0, host: 1, seed: 1 + Math.floor(Math.random() * 2e9) }); });
    $('.cont', b)?.addEventListener('click', () => this.enterIn({ cls: [rc.c], me: 0, host: 1, seed: rc.s || 1, run: rc }));
    $('.mk', b)?.addEventListener('click', async e => { e.target.disabled = true; await this.enter(Duo.code()); this.draw(); }); $('.cl', b)?.addEventListener('click', () => UI.copy(new URL('./', location.href).href.split('#')[0] + '#k=' + this.code, 'Ссылка скопирована')); $('.rd', b)?.addEventListener('click', () => { this.rdy = this.rdy ? 0 : 1 + Math.floor(Math.random() * 2e9); Sound.play('tap'); this.put(); this.draw(); });
    $$('[data-f]', b).forEach(e => e.onclick = async () => { e.disabled = true; const r = await Friends.call(e.dataset.f, 'dun', this.code); UI.toast(r ? Friends.ERR[r] : 'Приглашение отправлено'); });
  },
  // Оба готовы
  begin(q) { const p = Duo.pal, pc = DunInfo.CLS[p?.p.s?.c] ? p.p.s.c : 'bow', me = Duo.me; this.enterIn({ cls: me ? [pc, this.cls] : [this.cls, pc], me, host: me ? 0 : 1, seed: q || 1, pal: { n: p.i.n, c: p.i.c, w: p.i.w } }); },
  enterIn(q) { this.go = q; this.on = 1; UI.after = null; UI.close(); Trips.start('dun'); },
  end() { this.on = null; this.rdy = 0; if (this.room) { this.room = 0; Duo.on = null; Duo.lastR = 0; Duo.leave(); Duo.out = { g: '', r: 0 }; } },
  start() { this.link(); setInterval(() => { if (sessionStorage.getItem('polyanka-dun') && S?.char && !UI.open && !Games.active && !$('#nav').hidden && Acc.me && window.DunInfo && !Visit.on) this.open(); }, 1500); addEventListener('hashchange', () => this.link()); }
};
Dun.start();
