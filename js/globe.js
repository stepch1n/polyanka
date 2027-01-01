// Дни вместе, платные вещи (пока без оплаты) и стеклянный шар с островом внутри
// ---------- Дни вместе ----------
const Days = {
  get d() { return S.tg?.d; }, day: s => { const [y, m, d] = s.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); },
  today() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, get n() { return this.d ? this.today() - this.day(this.d) : 0; },
  ok(s) { return typeof s === 'string' && /^(19|20)\d\d-\d\d-\d\d$/.test(s) && Number.isFinite(this.day(s)) && this.day(s) <= this.today(); },
  txt(n = this.n) { return new Intl.NumberFormat(LANG.id, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n); },
  set(d) { if (!this.ok(d)) return 0; S.tg = { ...S.tg, d, e: Date.now() }; save(); Pair.touch(300); return 1; },
  // Дату может поставить любой из двоих, побеждает последняя
  take(t) { if (Array.isArray(t) && this.ok(t[0]) && +t[1] > (S.tg?.e || 0) && +t[1] < Date.now() + 864e5) { S.tg = { ...S.tg, d: t[0], e: +t[1] }; return 1; } },
  // Праздники: каждые сто дней и каждая годовщина
  feast() { const n = this.n, t = new Date(); if (!this.d || n < 1) return ''; const [y, m, d] = this.d.split('-').map(Number); if (t.getMonth() + 1 === m && t.getDate() === d && t.getFullYear() > y) return 'y' + (t.getFullYear() - y); return n % 100 ? '' : 'd' + n; },
  check() { if (!S?.char || Keep.off || UI.open || Games.active || World.edit || !World.act3 || window.Trips?.cur || $('#nav').hidden) return; const f = this.feast(); if (!f || S.tg.m === f) return; S.tg.m = f; S.coins += 50; save(); UI.hud(); const p = World.pos(); World.isle.fire(p.x, p.y + 9, p.z - 5, 8); World.fx.hearts(p.x, p.y + 2.6, p.z, 16); World.cheer(); Sound.play('win'); UI.banner(f[0] === 'y' ? 'Годовщина!' : 'Вы вместе', this.txt(), 'И 50 монет на праздник'); },
  row() { return `<div class="days"><i>♥</i>${this.d ? `<b>${this.txt()}</b><span>вместе</span><button class="lnk" data-days>Изменить дату</button>` : '<button class="btn g" data-days>Считать дни вместе</button>'}</div>`; },
  bind(b, back) { $('[data-days]', b)?.addEventListener('click', () => this.ask(back)); },
  ask(back) { const t = new Date(), mx = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`, b = UI.sheet('Дни вместе', `<label>С какого дня считать<input class="field" type="date" min="1950-01-01" max="${mx}" value="${this.d || ''}"></label><div class="row mt"><button class="btn">Сохранить</button><button class="btn g no">Отмена</button></div>`, { size: 's' }); $('.btn', b).onclick = () => { if (!this.set($('input', b).value)) return UI.toast('Выбери день, который уже был'); Sound.play('heart'); back(); }; $('.no', b).onclick = back; }
};
setInterval(() => Days.check(), 6000);
// ---------- Twisle+ : цены в одном месте. Оплаты пока нет, деньги не списываются ----------
const PLUS = {
  sub: { n: 'Подписка «Twisle+»', d: 'Всё из этого списка, пока подписка действует', me: 3.99, mo: 1 },
  globe: { n: 'Мастерская шаров', d: 'Подставки, погода внутри, гравировка и видео', me: 2.99, gift: 1.99 }
};
const Plus = window.Plus = {
  own: 0,
  // У хозяина игры всё открыто. Верим не имени, а базе: список игроков она отдаёт только ему
  async check() { if (this.own || !Admin.on || !S.adm?.key) return this.own; if (this.t0 && Date.now() - this.t0 < 60000) return 0; this.t0 = Date.now(); try { if (await Admin.enter()) return 0; const r = await Admin.db('GET', 'u', undefined, '&shallow=true'); if (r.st === 200) this.own = 1; } catch {} return this.own; },
  has(k) { return !!PLUS[k] && this.own === 1; },
  price: v => new Intl.NumberFormat(LANG.id, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' }).format(v),
  offer(k, back) {
    const p = PLUS[k], s = PLUS.sub, b = UI.sheet(p.n, `<p>${p.d}.</p><div class="plus mt"><div><b>Себе</b><span>${this.price(p.me)}</span></div>${p.gift ? `<div class="gf"><b>В подарок</b><span>${this.price(p.gift)}</span><small>Дарить дешевле</small></div>` : ''}${k === 'sub' ? '' : `<div><b>${s.n}</b><span>${this.price(s.me)}</span><small>в месяц, и всё открыто</small></div>`}</div><p class="soft mt">Оплата ещё не подключена. Сейчас ничего не спишется, и данные карты мы не спрашиваем.${Admin.on ? ' Для хозяина всё станет бесплатным после настройки в разделе «Панель».' : ''}</p><div class="row mt"><button class="btn">Понятно</button></div>`, { size: 'm' }); $('.btn', b).onclick = back || (() => UI.close());
  }
};
// ---------- Стеклянный шар ----------
Object.assign(ITEMS, { myglobe: { n: 'Мой стеклянный шар', cat: 'decor', p: 200, w: 110, h: 150, uq: 1 } });
const GLOBE = { st: [['wood', 'Дерево'], ['gold', 'Золото'], ['ice', 'Лёд'], ['heart', 'Сердечки'], ['moon', 'Луна']], w: [['snow', 'Снег'], ['petal', 'Лепестки'], ['fly', 'Светлячки'], ['star', 'Звёзды']] };
const Globe = window.Globe = {
  get o() { const g = Visit.on ? {} : S.gl || {}, f = Plus.has('globe'); return { a: g.a ? 1 : 0, st: f && GLOBE.st.some(x => x[0] === g.st) ? g.st : 'wood', w: f && GLOBE.w.some(x => x[0] === g.w) ? g.w : 'snow', t: f && typeof g.t === 'string' ? g.t.slice(0, 28) : '' }; },
  put(o) { if (Visit.on) return; S.gl = { ...S.gl, ...o }; save(); },
  text(o = this.o) { return o.t || (Visit.on ? Visit.on.n : Days.d ? Days.txt() : S.name || ''); },
  async open() {
    Plus.check().then(v => v && $('#glb') && this.draw()); const w = Math.min(innerWidth - 60, 760), h = Math.max(260, Math.min(innerHeight - 330, 560)); const b = this.b = UI.sheet(Visit.on ? `Полянка игрока ${esc(Visit.on.n)}` : 'Стеклянный шар', `<div id="glb"></div><div class="gctl"></div>`, { size: 'm glb' }); this.wh = [w, h]; this.v = await Show3.globe($('#glb', b), w, h, { ...this.o, text: this.text() }); this.draw();
  },
  redo() { this.v?.set({ ...this.o, text: this.text() }); this.draw(); },
  draw() {
    const c = $('.gctl', this.b), o = this.o, f = Plus.has('globe'), lk = f ? '' : '<i class="lk" aria-label="Платно">◆</i>', ch = (k, L, v) => L.map((x, i) => `<button class="chip ${v === x[0] ? 'on' : ''}" data-k="${k}" data-v="${x[0]}">${x[1]}${i ? lk : ''}</button>`).join(''); if (!c) return;
    c.innerHTML = `<div class="prow"><button class="btn shk">Потрясти</button><button class="chip ${o.a ? '' : 'on'}" data-k="a" data-v="0">Полянка</button><button class="chip ${o.a ? 'on' : ''}" data-k="a" data-v="1">Вся полянка</button><button class="btn g pic">Сохранить картинку</button>${window.MediaRecorder ? `<button class="btn g vid">Видео${lk}</button>` : ''}</div>${Visit.on ? '' : `<div class="prow">${ch('st', GLOBE.st, o.st)}</div><div class="prow">${ch('w', GLOBE.w, o.w)}<input class="field" maxlength="28" aria-label="Гравировка" placeholder="Гравировка" value="${esc(o.t)}" ${f ? '' : 'readonly'}></div>${Days.row()}`}`;
    const back = () => this.open(), need = () => Plus.offer('globe', back); $('.shk', c).onclick = () => { this.v.shake(); Sound.play('magic'); }; Days.bind(c, back);
    $$('[data-k]', c).forEach(e => e.onclick = () => { const { k, v } = e.dataset; Sound.play('tap'); if (k === 'a') { if (Visit.on) { this.v.set({ ...o, a: +v, text: this.text() }); $$('[data-k=a]', c).forEach(q => q.classList.toggle('on', q === e)); return; } this.put({ a: +v }); return this.redo(); } if (!f && v !== GLOBE[k][0][0]) return need(); this.put({ [k]: v }); this.redo(); });
    const i = $('input.field', c); if (i) { if (!f) i.onclick = need; i.onchange = () => { this.put({ t: i.value.trim() }); this.redo(); }; }
    $('.pic', c).onclick = async () => { const bl = await this.v.shot(); this.save(bl, 'Моя полянка в шаре.png'); };
    const v = $('.vid', c); if (v) v.onclick = async () => { if (!f && !Visit.on) return need(); if (!Plus.has('globe')) return need(); v.disabled = true; v.textContent = 'Снимаю…'; try { const bl = await this.v.film(); this.save(bl, 'Моя полянка в шаре.' + (/mp4/.test(bl.type) ? 'mp4' : 'webm')); } catch { UI.toast('Этот браузер не умеет снимать видео'); } this.draw(); };
  },
  save(bl, n) { const u = URL.createObjectURL(bl), a = el(`<a href="${u}" download="${n}"></a>`); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); Sound.play('good'); UI.toast('Сохранено в загрузки'); }
};
// Один шар получает каждый: он ждёт в запасах
setInterval(() => { if (!S?.char || Keep.off || S.gl?.own || trial() && !S.char) return; S.gl = { ...S.gl, own: 1 }; if (!ownsAny('myglobe')) gain('myglobe'); save(); }, 4000);
