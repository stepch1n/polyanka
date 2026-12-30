// Запуск: движок, живые витрины и интерфейс
import { T, U, Engine, Show, instance, animate } from './engine.js';
import { model } from './models.js';
import { Hero, Pet, wearGroup } from './actor.js';
import { Parts } from './fx.js';
import { Thumbs } from './thumbs.js';
import './world3d.js';
import './stage.js';
import './models4.js';
import './clothes.js';
import './fish3.js';
import './models5.js';
import './models6.js';
import './trip.js';
import './trip-mount.js';
import './trip-wood.js';
import './trip-ship.js';
import './place-cave.js';
import './place-isles.js';
import './place-reef.js';
window.Engine3 = Engine; Engine.lazy = () => { const m = $('#modal'); return !m.hidden && m.className !== 'bare'; }; // за открытым окном остров размыт, ему хватает двадцати кадров
const V = (...a) => new T.Vector3(...a);
const thing3 = id => { const I = window.eval('ITEMS')[id]; if (I?.pet) { const p = new Pet(id, { n: 12 }); return { g: p.g, tick: dt => p.pose(dt, 0) }; } if (I) { const g = instance(model(id)); return { g, tick: (dt, t) => animate(g, t) }; } if (window.eval('CLOTHES')[id]) return { g: wearGroup(id), tick() {} }; const g = instance(model(id)); return { g, tick: (dt, t) => animate(g, t) }; };
const fitTo = (g, s) => { const b = new T.Box3().setFromObject(g), z = b.getSize(V()), c = b.getCenter(V()), k = s / Math.max(z.x, z.y, z.z), o = new T.Group(); g.position.sub(c); const w = new T.Group(); w.add(g); w.scale.setScalar(k); o.add(w); return o; };
const cam = (m, x, y, z, ty = 0) => { m.cam.position.set(x, y, z); m.cam.lookAt(0, ty, 0); };
window.Show3 = {
  close: () => Show.close(),
  // Предмет на витрине: крутится, вокруг искорки
  item(box, id, w = 460, h = 300) { Show.open(box, w, h, (root, m) => { const t3 = thing3(id), o = fitTo(t3.g, 2.7), fx = new Parts(120); root.add(o, fx.m); cam(m, 0, .9, 9); let p = 0; fx.sparkle(0, 0, .5, 40, '#ffe08a', 1.5); return (dt, t) => { p += (1 - p) * Math.min(1, dt * 5); t3.tick(dt, t); const s = p * (1 + Math.sin(t * 9) * Math.exp(-t * 3) * .25); o.scale.setScalar(s); o.rotation.y = Math.sin(t * .8) * .7 + (1 - p) * 8; o.position.y = Math.sin(t * 1.8) * .08; if (Math.random() < dt * 7) fx.emit({ x: (Math.random() - .5) * 5, y: (Math.random() - .5) * 3, z: -.5 + Math.random(), life: 1, s0: .08, s1: .45, sp: 'glint', c: '#ffdf8a', k: 1.6, add: .3, r: 0 }); fx.tick(dt); }; }); },
  hero(box, w = 270, h = 340) { const S = () => window.eval('S'); let a, key, y = .25, drag = null; Show.open(box, w, h, (root, m) => { const fx = new Parts(100); root.add(fx.m); cam(m, 0, 1.9, 8.6, 1.42); const c = m.r.domElement; c.style.cursor = 'grab'; c.style.touchAction = 'none'; c.onpointerdown = e => { drag = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (drag != null) { y += (e.clientX - drag) * .012; drag = e.clientX; } }; c.onpointerup = () => drag = null; let hap = 0; return (dt, t) => { const k = S().char + JSON.stringify(S().wear); if (k !== key) { if (a) { root.remove(a.g); a.free(); fx.sparkle(0, 1.6, .8, 30, '#ffb3cc', 2); hap = .9; } key = k; a = new Hero(S().char, S().wear, { n: 16 }); a.squash(); root.add(a.g); } hap -= dt; a.pose(dt, { mood: hap > 0 ? 'happy' : 'ok', look: [0, 0], wave: t < 1.6 }); a.g.rotation.y = y; if (drag == null) y += (Math.sin(t * .5) * .35 - y) * dt * .6; fx.tick(dt); }; }); },
  // Конверт, который висит в воздухе
  letter(box, w = 420, h = 280) { Show.open(box, w, h, (root, m) => { const o = fitTo(instance(model('i_letter')), 2.6), fx = new Parts(80); root.add(o, fx.m); cam(m, 0, .4, 8.5); return (dt, t) => { o.position.y = Math.sin(t * 1.7) * .14; o.rotation.set(Math.sin(t * 1.1) * .08, Math.sin(t * .9) * .35, Math.sin(t * 1.3) * .05); o.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4)) ** 8 * .05); if (Math.random() < dt * 4) fx.emit({ x: (Math.random() - .5) * 3, y: -1, z: .5, vy: .9, sw: .5, life: 2, s0: .2, s1: .3, sp: 'heart', c: '#ff7f9f', r: 0 }); fx.tick(dt); }; }); },
  // Три коробки: выбранная подпрыгивает, крышка улетает, из неё вырывается свет
  boxes(box, cols, done, w = 660, h = 320) { let sel = -1, hov = -1, T0 = 0, now = 0, fired = 0; Show.open(box, w, h, (root, m) => { const fx = new Parts(260), pt = new T.PointLight('#ffd98a', 0, 12, 1.4); root.add(fx.m, pt); cam(m, 0, 3, 12, 1.45); const B = cols.map((c, i) => { const g = new T.Group(), b = instance(model('p_giftbox', c[0], c[1])), l = instance(model('p_giftlid', c[0], c[1])); l.position.y = .84; g.add(b, l); g.position.x = (i - 1) * 2.75; g.scale.setScalar(0); root.add(g); return { g, l, s: 0 }; }), c = m.r.domElement, at = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; return Math.min(2, Math.max(0, Math.floor((x - .12) / .76 * 3))); }; c.setAttribute('aria-label', 'Коробки'); c.onpointermove = e => { if (sel < 0) { hov = at(e); c.style.cursor = 'pointer'; } }; c.onpointerleave = () => hov = -1; const go = i => { if (sel >= 0 || now < .4) return; sel = i; T0 = now; c.style.cursor = ''; Sound.play('jump'); }; c.onclick = e => go(at(e)); this.pick = go;
    return (dt, t) => { now = t; B.forEach((b, i) => { const a = Math.max(0, Math.min(1, t * 3 - i * .35)); let s = 1.5 * (1 - (1 - a) ** 3) * (1 + Math.sin(a * 9) * (1 - a) * .3), y = 0, sq = 0; if (sel < 0) { b.s += ((hov === i ? 1 : 0) - b.s) * Math.min(1, dt * 10); y = Math.abs(Math.sin(t * 5)) * .22 * b.s; const wb = Math.max(0, Math.sin(t * 2.2 - i * 1.1)) ** 10; b.g.rotation.z = Math.sin(t * 34) * .06 * wb; b.l.position.y = .84 + wb * .06; b.g.rotation.y = Math.sin(t * .9 + i) * .22; s *= 1 + b.s * .08; } else { const q = t - T0; if (i !== sel) s *= Math.max(0, 1 - q * 3); else { b.g.position.x += (0 - b.g.position.x) * Math.min(1, dt * 9); b.g.rotation.z = q < .75 ? Math.sin(t * 46) * .07 * q : 0; s *= 1.15; sq = q < .75 ? q * .16 : -.2 * Math.exp(-(q - .75) * 6) * Math.cos((q - .75) * 16); if (q > .75) { const z = q - .75; b.l.position.set(z * 1.6, .84 + z * 6.5 - z * z * 5, -z * 1.5); b.l.rotation.set(-z * 4, 0, -z * 5); pt.position.set(0, 2.2, 1); pt.intensity = 40 * Math.exp(-z * 1.4); if (!fired) { fired = 1; Sound.play('magic'); fx.confetti(0, 1.2, .3, 80, .75); fx.sparkle(0, 1.4, .4, 60, '#ffe08a', 1.2); } if (Math.random() < .8) fx.emit({ x: (Math.random() - .5) * .8, y: 1.2, z: .2, vy: 3 + Math.random() * 3, dr: 1, life: .8, s0: .7, s1: .1, sp: 'glint', c: '#ffe9a0', k: 2, add: .4, vr: 3 }); if (z > 1.05 && fired === 1) { fired = 2; done(sel); } } } } b.g.position.y = y; b.g.scale.set(s * (1 + sq), s * (1 - sq), s * (1 + sq)); }); fx.tick(dt); }; }); }
};
try { Thumbs.init(); await UI.boot(); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => $('#load')?.classList.add('gone'), 150))); setTimeout(() => $('#load')?.remove(), 1800); } catch (e) { console.error(e); $('#load').innerHTML = '<b>Не получилось запустить 3D</b><p>Обнови браузер или открой игру в Safari или Chrome на компьютере.</p>'; }
