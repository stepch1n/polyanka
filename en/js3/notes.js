import { instance } from './engine.js';
import { model } from './models.js';
const D = n => window.eval(n), MAX = 5;
const Notes = window.Notes = {
  MAX, shown: new Map(), key: () => D('Visit').key('notes'),
  get wait() { return D('store').get(this.key()) || []; },
  write() {
    const v = D('Visit').on, UI = D('UI'); if (!v || v.id !== v.pr) return; if (this.wait.length + (v.nt || 0) >= MAX) return UI.toast(`There are already ${MAX} of your notes on the island. Wait until they are read`); const q = D('World').pos();
    const b = UI.sheet('Leave a note', `<label>What to write<textarea class="field tx" maxlength="200" rows="4"></textarea></label><p class="soft mt">The note will stay where you are standing. ${D('esc')(v.n)} will read it and take it along.</p><div class="row mt"><button class="btn ok">Leave it here</button></div><p class="er" role="alert"></p>`, { size: 's' }), $ = D('$'); $('.tx', b).focus();
    $('.ok', b).onclick = () => { const t = $('.tx', b).value.trim().slice(0, 200); if (!t) { $('.er', b).textContent = 'Write at least a word'; return; } const r = x => Math.round(x * 100) / 100, n = { i: 'n' + Date.now().toString(36), t, x: r(q.x), y: r(q.y), z: r(q.z), at: Date.now(), pr: v.pr }; D('store').set(this.key(), [...this.wait, n]); UI.close(); D('Sound').play('good'); this.show(n, 1); UI.toast('The note is in place. It will arrive once you return home'); };
  },
  show(n, mine) { const W = D('World'), I = W.isle; if (!I || this.shown.has(n.i)) return; const g = instance(model('i_letter')); g.scale.setScalar(.62); g.position.set(n.x, n.y + .5, n.z); I.root.add(g); const a = I.act({ x: n.x, y: n.y, z: n.z, r: 2.4, up: 2, vis: 1, name: 'Note', label: 'Read', fn: () => this.read(n, mine) }); this.shown.set(n.i, { g, a }); },
  hide(i) { const o = this.shown.get(i), I = D('World').isle; if (!o) return; o.g.removeFromParent(); I.acts = I.acts.filter(a => a !== o.a); this.shown.delete(i); },
  read(n, mine) {
    const UI = D('UI'), esc = D('esc'), p = D('S').pair, who = mine ? '' : `<p class="soft mt">${esc(p?.n || '')}, ${new Date(n.at).toLocaleString('en', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>`, b = UI.sheet('Note', `<p class="ntx">${esc(n.t)}</p>${who}<div class="row mt"><button class="btn ok">${mine ? 'Remove' : 'Keep it'}</button></div>`, { size: 's' }); D('Sound').play('pop');
    D('$')('.ok', b).onclick = () => { UI.close(); const q = this.shown.get(n.i)?.g.position; this.hide(n.i); if (q) D('World').fx.sparkle(q.x, q.y + .4, q.z, 24, '#ffb8d0', 1); if (mine) { D('store').set(this.key(), this.wait.filter(o => o.i !== n.i)); return; } if (!p) return; p.nr = [...(p.nr || []), n.i].slice(-60); p.nk = [{ t: n.t, at: n.at }, ...(p.nk || [])].slice(0, 60); p.yn = (p.yn || []).filter(o => o.i !== n.i); D('save')(); D('Pair').touch(300); D('Sound').play('heart'); UI.toast('The note is yours now, in the “Together” window'); };
  },
  tick() {
    const V = D('Visit'), S = D('S'); if (!S?.char || !D('World').isle) return; if (V.on) { for (const n of this.wait) if (n.pr === V.on.id) this.show(n, 1); return; } const p = S.pair; if (!p || p.gone) { for (const i of [...this.shown.keys()]) this.hide(i); return; }
    const w = this.wait.filter(n => n.pr === p.pid); if (w.length && !D('Keep').off) { const has = new Set((p.nt || []).map(n => n.i)); p.nt = [...(p.nt || []), ...w.filter(n => !has.has(n.i)).map(({ pr, ...n }) => n)].slice(-MAX); D('store').set(this.key(), this.wait.filter(n => n.pr !== p.pid)); D('save')(); D('Pair').touch(300); }
    const L = (p.yn || []).filter(n => !(p.nr || []).includes(n.i)), ids = new Set(L.map(n => n.i)); for (const i of [...this.shown.keys()]) if (!ids.has(i)) this.hide(i); let fresh = 0; for (const n of L) if (!this.shown.has(n.i)) { this.show(n); fresh++; } if (fresh) { const say = () => D('UI').open || D('Games').active || D('$')('#nav').hidden ? setTimeout(say, 3000) : D('UI').toast(`${p.n} has left you a note on the island`); setTimeout(say, 1500); }
  }
};
setInterval(() => { try { Notes.tick(); } catch {  } }, 2000);
