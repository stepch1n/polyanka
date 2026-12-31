// Другие игроки на острове и дирижабль с самыми красивыми островами месяца
import { T, instance } from './engine.js';
import { model } from './models.js';
import { Hero } from './actor.js';
import { ground, lerp } from './terrain.js';
import { World } from './world3d.js';
const V = (...a) => new T.Vector3(...a), D = n => window.eval(n), cmA = () => World.camera.aspect / 1.6;
export const Crowd = window.Crowd = {
  all: new Map(), MAX: 12,
  see(k, i, p) {
    let g = this.all.get(k); if (i && g && JSON.stringify(g.i) !== JSON.stringify(i)) { this.drop(k); g = null; }
    if (!g) { if (!i || this.all.size >= this.MAX) return; const a = new Hero(i.c, i.w, { n: 8 }), d = document.createElement('div'); d.className = 'nick' + (i.h ? ' own' : ''); d.textContent = i.n; document.body.append(d); g = { i, a, d, x: 0, y: 0, z: 0, r: 0, mv: 0, e: null }; a.g.visible = false; World.scene.add(a.g); this.all.set(k, g); UI.count?.(`${i.n}: ${i.h ? 'хозяин острова здесь' : 'новый гость'}`); }
    if (Array.isArray(p) && p.slice(0, 4).every(Number.isFinite)) { const c = (v, m) => Math.max(-m, Math.min(m, v)), t = { x: c(p[0], 140), y: c(p[1], 120), z: c(p[2], 140), r: p[3], st: p[4] | 0 }; if (!g.t || Math.hypot(t.x - g.x, t.z - g.z) > 14) { g.x = t.x; g.y = t.y; g.z = t.z; g.r = t.r; World.fx.sparkle(t.x, t.y + 1.4, t.z, 24, '#ffd1dc', 1.4); } g.t = t; g.a.g.visible = true; const e = p[5] | 0; if (g.e !== null && e !== g.e) { const E = D('Emo'); g.em = { k: e & 7, t: performance.now() }; E.fx(e & 7, g.x, g.y, g.z); let b = g.d.querySelector('i'); if (!b) { b = document.createElement('i'); g.d.prepend(b); } b.textContent = D('EMOS')[e & 7][0]; b.className = ''; void b.offsetWidth; b.className = 'in'; } g.e = e; }
  },
  drop(k) { const g = this.all.get(k); if (!g) return; this.all.delete(k); World.fx.puff(g.x, g.y + .8, g.z, 12, '#fff', 1.2); World.scene.remove(g.a.g); g.a.free(); g.d.remove(); },
  tick(dt, t) {
    for (const g of this.all.values()) {
      if (!g.t) { g.d.hidden = true; continue; } const q = g.t, dx = q.x - g.x, dz = q.z - g.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 5.5); g.x += dx * k; g.z += dz * k; g.y += (q.y - g.y) * Math.min(1, dt * 9); let a = q.r - g.r; a = Math.atan2(Math.sin(a), Math.cos(a)); g.r += a * Math.min(1, dt * 9); g.mv += ((d > .12 ? 1 : 0) - g.mv) * Math.min(1, dt * 10); const E = D('Emo'); let es = g.em ? (performance.now() - g.em.t) / 1000 : 0; if (g.em && es > E.len(g.em.k)) { g.em = null; g.d.querySelector('i')?.remove(); }
      const A = g.a.g; A.position.set(g.x, g.y, g.z); A.rotation.y = g.r; g.a.pose(dt, { move: q.st ? 0 : g.mv, mood: 'ok', sit: q.st === 1 ? 1 : 0, air: q.st === 2 ? 1 : 0, ...(g.em && g.mv < .3 && !q.st ? E.pose(g.em.k, es) : {}) });
      const v = V(g.x, g.y + 3.3, g.z), far = v.distanceTo(World.camera.position), [x, y] = World.scr(v), on = v.z < 1 && far < 90 && !D('UI').open; g.d.hidden = !on; if (on) g.d.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
    this.fly(dt, t);
  },
  // ---------- Дирижабль ----------
  ship(L, m) {
    if (this.s || World.hero?.room || World.edit) return; const y = World.yaw, rt = V(Math.cos(y), 0, -Math.sin(y)), cm = World.camera, ds = Math.min(24, World.dist * .86), c = V(0, .47, .5).unproject(cm).sub(cm.position).normalize().multiplyScalar(ds).add(cm.position), g = new T.Group(), b = instance(model('airship'), false), sz = ds * .02; g.scale.setScalar(sz); g.add(b); const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const bn = new T.Mesh(new T.PlaneGeometry(12.8, 5, 24, 1), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, fog: false, toneMapped: false })); bn.position.set(0, -4.2, .3); g.add(bn); World.scene.add(g); this.s = { g, b, cv, tx, bn, L, m, c, rt, y, w: ds * .62, sz, h: c.y, t: 0, pg: -1 }; Sound.play('magic'); },
  page(s, n) {
    const g = s.cv.getContext('2d'), W = 1024, H = 400; g.fillStyle = '#fff8ea'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ef6f8f'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14); g.textBaseline = 'middle'; const f = (z, w = 800) => g.font = `${w} ${z}px ui-rounded,"SF Pro Rounded",system-ui,sans-serif`;
    if (!n) { g.textAlign = 'center'; g.fillStyle = '#c93a62'; f(84, 900); g.fillText('Топ-11 островов', W / 2, 150); g.fillStyle = '#5a3a52'; f(56); g.fillText(s.m, W / 2, 262); }
    else { const a = (n - 1) * 4, Q = s.L.slice(a, a + 4); Q.forEach((r, i) => { const y = 60 + i * 93; g.textAlign = 'left'; g.fillStyle = a + i < 3 ? '#d9901c' : '#c93a62'; f(62, 900); g.fillText(a + i + 1, 48, y); g.fillStyle = '#5a3a52'; f(56); g.fillText(r.n, 150, y, 640); g.textAlign = 'right'; g.fillText(r.a.toFixed(1).replace('.', ','), W - 48, y); }); }
    s.tx.needsUpdate = true;
  },
  fly(dt, t) {
    const s = this.s; if (!s) return; s.t += dt / 46; const k = s.t * 2 - 1, e = k * .45 + k * k * k * .55, x = e * s.w * Math.max(1, cmA()); s.g.position.set(s.c.x + s.rt.x * x, s.h + Math.sin(t * .8) * .5 * s.sz, s.c.z + s.rt.z * x); s.g.rotation.y = s.y; s.b.rotation.z = Math.sin(t * .7) * .03; if (s.b.userData.prop) s.b.userData.prop.rotation.x = t * 14; const P = s.bn.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * .7 + t * 2.6) * .16); P.needsUpdate = true;
    const pages = 1 + Math.ceil(s.L.length / 4), pg = Math.floor(t / 4.5) % pages; if (pg !== s.pg) { s.pg = pg; this.page(s, pg); } if (Math.random() < dt * 5) World.fx.sparkle(s.g.position.x, s.g.position.y + .5, s.g.position.z, 1, '#ffe08a', 1.4);
    if (s.t >= 1) { World.scene.remove(s.g); s.tx.dispose(); s.bn.geometry.dispose(); s.bn.material.dispose(); this.s = null; }
  },
  hit(ray) { const s = this.s; if (!s) return null; return ray.intersectsSphere(new T.Sphere(s.g.position.clone().add(V(0, -1.5 * s.sz, 0)), 6 * s.sz)) ? { far: 1, fn: () => D('Visit').open() } : null; }
};
