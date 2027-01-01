// Первое знакомство: подарок с бантом и пролёт над островом к героине
import { T, instance, Engine } from './engine.js';
import { model } from './models.js';
import { Parts } from './fx.js';
import { ground, edge } from './terrain.js';
const D = n => window.eval(n), V = (...a) => new T.Vector3(...a), rnd = (a, b) => a + Math.random() * (b - a);
// Камера и точка взгляда: море облаков, маяк и пляж, озеро, гора, лес и домой
const EYE = [[88, 40, 142], [52, 25, 98], [72, 19, 34], [40, 27, 14], [-6, 32, 6], [-34, 24, 22]], EYE_AT = [[14, 8, 40], [18, 4, 46], [56, 2, -14], [22, 14, -50], [-14, 14, -54], [-56, 5, -18]];
export const Fly = {
  on: 0, DUR: 17,
  start(W, done) { this.W = W; this.t = 0; this.on = 1; this.end = done; this.p = null; W.idle = 0; W.free = false; W.center(W.hero.x, W.hero.y); W.tgt.copy(W.ttgt); W.dist = W.tdist = W.D0; W.yaw = W.tyaw = 0; W.po = 0; window.Party.cam = 1; document.body.classList.add('fly'); D('UI').show(false); },
  // Камера после обычного расчёта: сначала запоминаем, где полёт закончится
  camera(c, dt) {
    if (!this.on) return 0; const W = this.W; if (this.on === 1) { this.on = 2; W.tgt.copy(W.ttgt); W.tgt.y = ground(W.tgt.x, W.tgt.z); return 0; }
    if (!this.p) { if ((this.w = (this.w || 0) + 1) < 4) { return 0; } const f = V(0, 0, -1).applyQuaternion(c.quaternion), h = this.W.pos(), k = c.position.distanceTo(h); this.q1 = c.quaternion.clone(); this.p1 = c.position.clone(); this.g1 = W.tgt.clone(); this.p = new T.CatmullRomCurve3([...EYE.map(a => V(...a)), this.p1], false, 'centripetal'); this.a = new T.CatmullRomCurve3([...EYE_AT.map(a => V(...a)), this.p1.clone().addScaledVector(f, k)], false, 'centripetal'); }
    this.t += Math.min(dt, .05); const u = Math.min(1, this.t / this.DUR), e = u * u * (3 - 2 * u) * .72 + u * .28, m = 1 - (1 - e) ** 1.15, P = this.p.getPoint(m), A = this.a.getPoint(m); if (m < .92 && edge(P.x, P.z) < 1) P.y = Math.max(P.y, ground(P.x, P.z) + 6);
    c.position.copy(P); c.lookAt(A); const z = Math.max(0, (m - .84) / .16), s = z * z * (3 - 2 * z); c.quaternion.slerp(this.q1, s); c.fov = 44 + (W.fov - 44) * s; c.updateProjectionMatrix(); W.tgt.set(A.x, edge(A.x, A.z) < 1 ? ground(A.x, A.z) : 0, A.z).lerp(this.g1, s);
    if (Math.random() < dt * 14) { const f = V(0, 0, -1).applyQuaternion(c.quaternion), q = P.clone().addScaledVector(f, rnd(7, 16)); W.fx.emit({ x: q.x + rnd(-5, 5), y: q.y + rnd(-3, 3), z: q.z + rnd(-5, 5), vx: rnd(-.6, .6), vy: rnd(-.5, .2), sw: .8, life: 2.4, s0: .06, s1: .3, sp: Math.random() < .3 ? 'heart' : 'glint', c: Math.random() < .5 ? '#ffe9a8' : '#ffc3d6', k: 1.7, add: .5, r: 0, fin: .3 }); }
    if (u >= 1) this.stop(); return 1;
  },
  stop() { if (!this.on) return; this.on = 0; this.w = 0; const W = this.W, c = W.camera; c.fov = W.fov; c.updateProjectionMatrix(); W.center(W.hero.x, W.hero.y); if (this.g1) W.tgt.copy(this.g1); window.Party.cam = 0; document.body.classList.remove('fly'); const f = this.end; this.end = null; f?.(); }
};
window.Fly = Fly;
