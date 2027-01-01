// Альбом коллекций: страницы собираются сами из рыбалки, вылазок, кухни и тайн
const PAGES = [];
const page = (id, n, pic, list, r, o = {}) => PAGES.push({ id, n, pic, list, r, ...o });
const finds = (k, pic) => () => FINDS[k].map((f, i) => ({ id: k + (i + 1), n: f.n, d: f.d, pic: typeof pic === 'function' ? pic(i) : pic, got: isl('al')[k + (i + 1)] }));
const fishes = at => () => Object.values(FISH).filter(f => f.at === at && f.r || f.r > 4 && at === 'ice' && isl('fish')[f.id]).map(f => { const o = isl('fish')[f.id]; return { id: f.id, n: f.n, d: f.d, pic: 'm:fi_' + f.id, got: o, s: o ? `${RAR[f.r]}<br>рекорд ${o.best} см` : `${RAR[f.r]}${f.tm === 'n' ? ', клюёт ночью' : f.tm === 'd' ? ', клюёт днём' : ''}`, r: f.r }; });
page('sky', 'Рыбы облачного моря', 'm:fi_kotosh', fishes('sky'), [250, ['aquasky']], { w: 'Рыбалка в конце причала' });
page('ice', 'Рыбы ледяного озера', 'm:fi_moroz', fishes('ice'), [200, ['icefount']], { w: 'Лунка на Хрустальном озере' });
page('cave', 'Рыбы подземного озера', 'm:fi_almaz', fishes('cave'), [250, ['cavelamp']], { w: 'Мостки в грибной пещере' });
page('fall', 'Рыбы осенней речки', 'm:fi_losos', fishes('fall'), [200, ['leafarch']], { w: 'Речка на осеннем островке' });
page('sweet', 'Рыбы лимонадной заводи', 'm:fi_karam', fishes('sweet'), [200, ['candyseat']], { w: 'Заводь на конфетном островке' });
page('sf', 'Снежинки великана', 'm:p_snowflake', finds('sf', 'm:p_snowflake'), [150, ['snowglobe']], { w: 'Вылазка на гору с Усачом' });
page('lf', 'Желудята', 'm:p_leafling', finds('lf', i => 'm:p_lf' + (i + 1)), [150, ['leshouse']], { w: 'Вылазка в ночной лес с Мерцалкой' });
page('sh', 'Ракушки глубины', 'm:p_spiral', finds('sh', 'm:p_spiral'), [150, ['shellcrown']], { w: 'Вылазка к кораблю с Капитаном Волной' });
page('cr', 'Поющие нотки', 'm:p_crysnote', finds('cr', 'm:p_crysnote'), [150, ['crysgeode']], { w: 'Спрятаны в грибной пещере' });
page('cu', 'Камешки самоцветной жилы', 'm:p_cu5', finds('cu', i => 'm:p_cu' + (i + 1)), [150, ['cubehouse']], { w: 'Самоцветные камни в глубине пещеры' });
page('li', 'Осенние листья', 'm:p_li1', finds('li', i => 'm:p_li' + (i + 1)), [150, ['pumphouse']], { w: 'На осеннем островке' });
page('sw', 'Забытые конфеты', 'm:p_sw1', finds('sw', i => 'm:p_sw' + (i + 1)), [150, ['lollitree']], { w: 'На конфетном островке' });
page('pl', 'Особый жемчуг', 'm:p_pl2', finds('pl', i => 'm:p_pl' + (i + 1)), [200, ['pearlbed']], { w: 'В ракушках жемчужного рифа' });
page('rc', 'Книга рецептов', 'm:p_cake', () => { const o = isl('rc'); return Object.entries(MADE).map(([k, m]) => ({ id: k, n: m[0], pic: 'm:' + m[1], got: o[k] || have('pan', k), s: ITEMS[m[2]].n, d: o[k] ? `Сделано: ${o[k]}` : 'Уже в запасах' })); }, [300, ['goldcake']], { w: 'Приготовь каждое блюдо в мастерских' });
page('pt', 'Дневник зверушек', 'item:kitten', () => Object.keys(ITEMS).filter(i => ITEMS[i].cat === 'pet').map(i => ({ id: i, n: ITEMS[i].n, pic: 'item:' + i, got: owned(i), d: ITEMS[i].say || '', s: ITEMS[i].uq ? 'Особый друг' : '' })), [500, []], { w: 'Питомцы из магазина, подарков и вылазок' });
page('sec', 'Тайны острова', 'item:owlstat', () => SECRETS.map(a => ({ id: a[0], n: a[1], d: a[2], hint: a[2], pic: 'item:goldchest', got: isl('sec')[a[0]] })), [200, ['owlstat']], { w: 'Ищи, слушай и присматривайся' });
const pageState = p => { const l = p.list(), g = l.filter(q => q.got).length; return { l, g, n: l.length, full: g === l.length, paid: isl('ar')[p.id] }; };
const albumReady = () => PAGES.some(p => { const s = pageState(p); return s.full && !s.paid; });
Object.assign(UI, {
  album(id) {
    if (!id && (S.mem?.nw || this._al === 'mem')) id = 'mem'; const mem = id === 'mem'; if (mem) this._al = 'mem';
    const st = PAGES.map(p => [p, pageState(p)]), tot = st.reduce((a, [, s]) => [a[0] + s.g, a[1] + s.n], [0, 0]); if (mem) id = st[0][0].id; id ||= this._al || (st.find(([, s]) => s.full && !s.paid) || st[0])[0].id; if (!mem) this._al = id; const [p, s] = st.find(([q]) => q.id === id);
    const b = this.sheet('Альбом', `<div class="album"><nav><button class="${mem ? 'on' : ''}" data-p="mem"><img alt="" data-t="m:p_heart"><span>Воспоминания<small>${keysOf(S.mem?.m)}</small></span></button>${st.map(([q, z]) => `<button class="${q.id === id && !mem ? 'on' : ''}" data-p="${q.id}"><img alt="" data-t="${q.pic}"><span>${q.n}<small>${z.g} из ${z.n}${z.full ? z.paid ? ' ✓' : ' · награда!' : ''}</small></span></button>`).join('')}</nav>${mem ? Mem.html() : `<section><header><div><h3>${p.n}</h3><p class="soft">${p.w}</p></div>${s.paid ? '<span class="tag">Страница собрана</span>' : `<div class="rw"><small>Награда</small>${p.r[1].map(i => `<img alt="${thing(i).n}" title="${thing(i).n}" data-t="${ITEMS[i] ? 'item' : 'cloth'}:${i}">`).join('')}<span><i class="coin"></i> ${p.r[0]}</span>${s.full ? '<button class="btn" data-get>Забрать</button>' : ''}</div>`}</header><div class="bar"><i style="width:${s.g / s.n * 100}%"></i></div><div class="cards">${s.l.map(q => `<button class="card ${q.got ? '' : 'un'} ${q.got && q.r ? 'r' + q.r : ''}" data-i="${q.id}"><img alt="" data-t="${q.pic}"><b>${q.got ? q.n : '???'}</b>${q.s ? `<small>${q.s}</small>` : q.hint && !q.got ? `<small>${q.hint}</small>` : ''}</button>`).join('')}</div></section>`}</div>`, { id: 'album', head: `<span class="pill">${tot[0]} из ${tot[1]}</span>` });
    $$('[data-p]', b).forEach(e => e.onclick = () => { Sound.play('tap'); this.album(e.dataset.p); }); if (mem) return Mem.bind(b); $$('.card', b).forEach(e => e.onclick = () => { const q = s.l.find(z => z.id === e.dataset.i); if (!q.got) return this.toast(q.hint || 'Ещё не найдено. ' + p.w); Sound.play('pop'); this.toast(`${q.n}. ${q.d || ''}`); });
    $('[data-get]', b)?.addEventListener('click', () => { if (isl('ar')[p.id]) return; isl('ar')[p.id] = 1; let all = 0;  if (['sky', 'ice', 'cave', 'fall', 'sweet'].every(k => isl('ar')[k]) && !isl('ar').allfish) { isl('ar').allfish = 1; all = 1; } save(); this.hud(); this.nav(); this.confetti(); Sound.play('win'); this.close(); const back = () => this.album(p.id); found('Страница собрана!', p.r[1], p.r[0], `«${p.n}» заполнена целиком.`, all ? () => found('Вся рыба в альбоме!', ['fishhat', 'trophy', 'goldfishstat'], 500, 'Рыбак Пых снимает шапку. А рыбы снимают плавники.', back) : back); });
  }
});
