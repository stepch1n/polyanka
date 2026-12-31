// Компьютер: меню слева, управление с клавиатуры, подсказка по клавишам. На сенсорном экране остаются большие кнопки
const Desk = {
  on: null,
  set(v) { if (this.on === v) return; this.on = v; document.body.classList.toggle('pc', v); this.keys(); },
  init() {
    const m = matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)'), ck = () => this.set(m.matches); m.addEventListener('change', ck); ck();
    // Ноутбук с сенсорным экраном: кто чем пользуется, то и показываем
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.set(false); else if (e.pointerType === 'mouse' && m.matches) this.set(true); }, true);
  },
  keys() {
    let b = $('#keys'); if (!b) document.body.append(b = el('<div id="keys" hidden></div>')); const L = World.edit ? [['Мышь', 'двигать вещь'], ['R', 'повернуть'], ['C', 'ещё такую же'], ['− +', 'размер'], ['Del', 'убрать'], ['Alt', 'не цеплять'], ['Esc', 'готово']] : [['W A S D', 'идти'], ['Shift', 'бежать'], ['Пробел', 'прыжок'], ['F', 'действие'], ['G', 'эмоции'], ['Q E', 'камера']], open = S.hk !== 0; document.body.classList.toggle('slim', !open);
    b.innerHTML = `${open ? L.map(([k, t]) => `<span>${k.split(' ').map(q => `<kbd>${q}</kbd>`).join('')}${t}</span>`).join('') : ''}<button title="${open ? 'Скрыть подсказки' : 'Управление'} (H)" aria-label="${open ? 'Скрыть подсказки' : 'Показать управление'}">${open ? '✕' : '?'}</button>`; b.classList.toggle('open', open); $('button', b).onclick = () => this.flip(); b.hidden = !this.on || $('#hud').hidden;
  },
  flip() { S.hk = S.hk === 0 ? 1 : 0; Sound.play('tap'); save(); this.keys(); }
};
{
  const { show, code, editMode, nav } = UI; UI.show = function (on) { show.call(this, on); if (Desk.on === null) Desk.init(); Desk.keys(); }; UI.editMode = function (on) { editMode.call(this, on); Desk.keys(); };
  UI.nav = function () { nav.call(this); $$('#nav button').forEach((b, i) => { $('kbd', b).textContent = i + 1; }); };
  UI.code = function (c) {
    code.call(this, c); if ($('#hud').hidden || this.ph || Party.cam) return; if (c === 'KeyH') return Desk.flip();
    if (World.edit) { if (World.sel) { if (c === 'KeyC') World.act('copy'); if (c === 'Minus' || c === 'NumpadSubtract') World.act('minus'); if (c === 'Equal' || c === 'NumpadAdd') World.act('plus'); } return; }
    const n = /^(Digit|Numpad)([1-9])$/.exec(c); if (n) $$('#nav button')[n[2] - 1]?.click();
  };
}
