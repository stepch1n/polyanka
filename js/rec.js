// Код восстановления: открывает аккаунт, когда забылся пароль. Игра хранит его только в зашифрованном виде и показывает один раз.
// g/<адрес кода>: ключ островов и логин, закрытые самим кодом. g/<адрес ключа>: где сейчас аккаунт и какой код действует, закрыто ключом островов.
// Поэтому смена пароля меняет только вторую запись, а код остаётся прежним
const Rec = {
  AB: 'ABCDEFGHJKMNPQRSTVWXYZ2345678', // без похожих букв и цифр
  make() { let s = ''; while (s.length < 20) { const [x] = crypto.getRandomValues(new Uint8Array(1)); if (x < 232) s += this.AB[x % 29]; } return s; },
  show: c => c.match(/.{4}/g).join('-'), clean: t => String(t).toUpperCase().replace(/[^A-Z0-9]/g, ''),
  keys: c => Acc.keys('recovery code', c),
  async path(key) { const r = Acc.raw('recovery'), u = new Uint8Array(32 + r.length); u.set(key); u.set(r, 32); return '/g/' + Acc.hex(await crypto.subtle.digest('SHA-256', u)); },
  async get(p, k, tag) { const r = await Acc.call('GET', p); if (r.st !== 200) return 'net'; return r.o ? JSON.parse(new TextDecoder().decode(await Acc.unlock(k, r.o, tag))) : null; },
  async put(p, k, tag, o) { return (await Acc.call('PUT', p, await Acc.lock(k, Acc.raw(JSON.stringify(o)), tag))).st === 200; },
  // Где аккаунт: { a: адрес, c: адрес записи кода }, null без кода, 'net' не узнать
  async at(key) { return this.get(await this.path(key), key, 'r'); },
  // Новый код, прежний больше не подойдёт
  async create() {
    const m = Acc.me, key = Codec.un64(m.k), old = await this.at(key); if (old === 'net') throw 'net'; const c = this.make(), q = await this.keys(c);
    if (!await this.put('/g/' + q.a, q.k, 'c', { k: m.k, l: m.l })) throw 'net'; if (!await this.put(await this.path(key), key, 'r', { a: m.id, c: q.a })) { await Acc.call('DELETE', '/g/' + q.a); throw 'net'; }
    if (old?.c) await Acc.call('DELETE', '/g/' + old.c); Acc.me = { ...Acc.me, rc: 1 }; return c;
  },
  // Адрес аккаунта сменился вместе с паролем
  async moved(key, a) { const o = await this.at(key); return o === 'net' ? false : !o || this.put(await this.path(key), key, 'r', { ...o, a }); },
  async drop(key) { const o = await this.at(key).catch(() => null); if (!o || o === 'net') return; await Acc.call('DELETE', '/g/' + o.c); await Acc.call('DELETE', await this.path(key)); },
  // ---------- Окна ----------
  async open(first) {
    const had = !!Acc.me.rc, b = UI.sheet('Код восстановления', `<p>Если забудешь пароль, этот код вернёт аккаунт вместе с полянкой. Без него и без пароля открыть полянку не сможет никто, даже мы.</p>${had ? '<p class="mt">Код уже есть. Посмотреть его ещё раз нельзя, но можно получить новый, тогда прежний перестанет действовать.</p>' : ''}<div class="row mt"><button class="btn y">${had ? 'Получить новый код' : 'Показать мой код'}</button><button class="btn g n">${first ? 'Напомнить позже' : 'Назад'}</button></div>`, { size: 's' });
    $('.n', b).onclick = () => first ? (this.later(), UI.close()) : Acc.open();
    $('.y', b).onclick = async e => { e.target.disabled = true; let c; try { c = await this.create(); } catch { e.target.disabled = false; return UI.toast(Acc.say('net')); } if (!b.isConnected) return; this.code(c); };
  },
  code(c) {
    const s = this.show(c), b = UI.sheet('Твой код восстановления', `<p class="rcode">${s}</p><p>Сохрани его там, где не потеряешь: в заметках телефона или на бумаге. Больше игра его не покажет.</p><label class="chk mt"><input type="checkbox"> Код сохранён</label><div class="row mt"><button class="btn cp">Скопировать</button><button class="btn g ok" disabled>Готово</button></div>`, { size: 's', lock: 1 });
    $('input', b).onchange = e => $('.ok', b).disabled = !e.target.checked; $('.cp', b).onclick = () => UI.copy(s, 'Код скопирован'); $('.ok', b).onclick = () => { UI.close(); UI.toast('Отлично, теперь пароль не страшно забыть'); };
  },
  later() { Acc.me = { ...Acc.me, rl: Date.now() + 3 * 864e5 }; },
  // Тем, у кого кода ещё нет, предлагаем сами: спокойно, когда ничего не открыто. Кто входит через Google, обойдётся без него
  async ask() {
    const m = Acc.me; if (!m || m.rc || m.np || Acc.need || Visit.on || trial() || (m.rl || 0) > Date.now()) return; if (UI.open || Games.active || !S.char || $('#nav').hidden || World.edit || window.Trips?.cur || window.Party?.cam || $('#guide:not([hidden])')) return setTimeout(() => this.ask(), 4000);
    const o = await this.at(Codec.un64(m.k)).catch(() => 'net'); if (o === 'net') return; if (o) { Acc.me = { ...Acc.me, rc: 1 }; return; } if (UI.open || Games.active) return setTimeout(() => this.ask(), 4000); this.open(true);
  },
  // Забыли пароль
  form(nick = '') {
    const b = UI.sheet('Вернуть аккаунт', `<form class="acc"><p>Введи код восстановления и придумай новый пароль.</p><label>Код восстановления<input class="field" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" required></label><label>Новый пароль<input class="field" type="password" name="nw" autocomplete="new-password" maxlength="100" required></label><label class="chk"><input type="checkbox"> Показать пароль</label><p class="er" role="alert"></p><div class="row"><button class="btn">Вернуть аккаунт</button><button type="button" class="lnk bk">Назад</button></div><p class="soft">Нет кода? Если игра ещё открыта на другом устройстве, получи его там: «Настройки», «Аккаунт».${Goog.on ? ' А если к аккаунту привязан Google, войди через него, пароль не понадобится.' : ''}</p></form>`, { size: 's', lock: Acc.need }), f = $('form', b), er = t => $('.er', f).textContent = t; f.code.focus();
    $('.chk input', f).onchange = e => f.nw.type = e.target.checked ? 'text' : 'password'; $('.bk', f).onclick = () => Acc.form(false);
    f.onsubmit = async e => { e.preventDefault(); const c = this.clean(f.code.value); if (c.length !== 20) return er('В коде 20 букв и цифр, проверь, всё ли на месте'); if (f.nw.value.length < 8) return er('Пароль: хотя бы 8 символов'); const q = $('.btn', f); q.disabled = true; er('Секунду…'); let r; try { r = await this.back(c, f.nw.value); } catch { r = 'oops'; } if (r && f.isConnected) { q.disabled = false; er(r === 'wrong' ? 'Такого кода нет. Проверь буквы: возможно, позже был получен новый код' : r === 'weak' ? Acc.WEAK : r === 'same' ? 'Это прежний пароль, с ним можно просто войти' : Acc.say(r)); } };
  },
  async back(c, pw) {
    const q = await this.keys(c), d = await this.get('/g/' + q.a, q.k, 'c'); if (d === 'net') return 'net'; if (!d) return 'wrong'; if (Acc.weak(pw, d.l)) return 'weak';
    const key = Codec.un64(d.k), o = await this.at(key); if (o === 'net') return 'net'; if (!o) return 'wrong';
    const r = await Acc.move(key, o.a, d.l, pw); if (r.e) return r.e === 'lost' ? 'wrong' : r.e;
    const e = await Acc.enter(d.l, pw, false); if (!e && Acc.me) Acc.me = { ...Acc.me, rc: 1 }; return e;
  }
};
