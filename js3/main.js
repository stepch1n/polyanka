// Запуск: движок, модели, сцены и окна
import { Engine } from './engine.js';
import { Thumbs } from './thumbs.js';
import './models4.js';
import './models5.js';
import './models6.js';
import './models8.js';
import './models9.js';
import './fantasy.js';
import './fantasy2.js';
import './fantasy3.js';
import './house-up.js';
import './home-in.js';
import './fantasy4.js';
import './trip.js';
import './base.js';
import './dungeon.js';
window.Engine3 = Engine; Engine.lazy = () => { const m = $('#modal'); return !m.hidden && m.className !== 'bare'; }; // за открытым окном сцене хватает двадцати кадров
try { Thumbs.init(); await UI.boot(); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => $('#load')?.classList.add('gone'), 150))); setTimeout(() => $('#load')?.remove(), 1800); } catch (e) { console.error(e); $('#load').innerHTML = '<b>Не получилось запустить 3D</b><p>Обнови браузер или открой игру в Safari или Chrome на компьютере.</p>'; }
// ?fps: счётчик кадров для проверки на настоящем устройстве
if (/[?&]fps\b/.test(location.search)) { const e = document.createElement('div'); e.className = 'fps'; document.body.append(e); let l = performance.now(), a = [], t0 = l; const go = t => { requestAnimationFrame(go); a.push([t, t - l]); l = t; if (t - t0 < 500) return; t0 = t; a = a.filter(q => t - q[0] < 1e4); const d = a.map(q => q[1]).sort((x, y) => x - y), E = Engine3, c = E.r.domElement; e.textContent = `${Math.round(1000 * d.length / d.reduce((x, y) => x + y, 0))} FPS · 95%: ${d[Math.floor(d.length * .95)].toFixed(0)} · max ${d.at(-1).toFixed(0)} · ${E.pr.toFixed(2)} / ${E.low} · ${c.width}×${c.height}`; }; requestAnimationFrame(go); }
