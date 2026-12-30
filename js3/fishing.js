// Рыбалка: удочка, поплавок, тень рыбы, поклёвка. Работает и на острове, и в вылазках
import { T, CLAY, Build, instance, animate } from './engine.js';
import { model } from './models.js';
import { D as M3 } from './models4.js';
const D = n => window.eval(n), lerp = T.MathUtils.lerp, V = (x, y, z) => new T.Vector3(x, y, z);
M3('p_rod', b => { b.cyl('#c98a5a', .05, .07, .6, 0, 0, 0, { b: .02 }).cyl('#e8b98a', .015, .045, 2.1, 0, .55, 0, { b: .01 }).cyl('#ff7f9f', .075, .075, .16, 0, .5, 0, { b: .02 }).tor('#8a93b8', .11, .035, .1, .34, 0, { r: [0, Math.PI / 2, 0] }).ball('#ffd34d', .05, 0, 2.66, 0, { g: .6 }); });
export class Fisher {
  // host: { root, fx, pos(), turn(a), squash(), cheer(), night() }
  constructor(host) {
    this.o = host; const b = new Build({ ao: 0 }); b.ball('#ff5f76', .22, 0, .1, 0).ball('#fff', .21, 0, -.04, 0).cap('#fff', .03, .2, 0, .36, 0); this.bob = new T.Mesh(b.geo(), CLAY); this.line = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 12 }, () => V(0, 0, 0))), new T.LineBasicMaterial({ color: '#fff' })); this.line.frustumCulled = false; this.rod = instance(model('p_rod'), false);
    const s = new T.Shape(); s.absellipse(0, 0, .75, .32, 0, Math.PI * 2); const g1 = new T.ShapeGeometry(s, 20), tl = new T.Shape(); tl.moveTo(-.6, 0); tl.lineTo(-1.15, .34); tl.lineTo(-1, 0); tl.lineTo(-1.15, -.34); const g2 = new T.ShapeGeometry(tl); this.shm = new T.MeshBasicMaterial({ color: '#1d2f55', transparent: true, opacity: 0, depthWrite: false }); this.sh = new T.Group(); for (const g of [g1, g2]) { g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, this.shm); m.renderOrder = 6; this.sh.add(m); }
    host.root.add(this.bob, this.line, this.rod, this.sh); this.hide();
  }
  hide() { this.bob.visible = this.line.visible = this.rod.visible = this.sh.visible = false; this.f = null; }
  label() { return !this.f ? 'Закинуть удочку' : this.f.bite ? 'ТЯНИ!' : 'Ждём…'; }
  // s: { x, z, y, fx, fy, fz, at }
  cast(s) {
    const o = this.o, f = this.f; if (f) { if (f.reel) return; if (!f.bite) { UI.count('Рано! Жди, пока поплавок нырнёт'); f.w = f.t + rnd(1.6, 3); f.nib = rint(0, 2); f.fr = 1; Sound.play('tap'); return; } return this.hook(); }
    const p = o.pos(), a = Math.atan2(s.fx - s.x, s.fz - s.z); o.turn(a); const j = rnd(-1, 1), k = rnd(-.6, 1.4), fx = s.fx + Math.cos(a) * j + Math.sin(a) * k * (s.wide ?? 1), fz = s.fz - Math.sin(a) * j + Math.cos(a) * k * (s.wide ?? 1);
    this.f = { s, fx: s.wide === 0 ? s.fx : fx, fz: s.wide === 0 ? s.fz : fz, t: 0, w: rnd(2.6, 5), nib: rint(0, 3), bite: 0, x0: p.x, z0: p.z, a0: a, sa: rnd(0, 6), fish: D('biteFish')(s.at, o.night()) }; Sound.play('jump'); o.squash();
  }
  drops(n, c = '#cfeeff') { const f = this.f; for (let i = 0; i < n; i++) this.o.fx.emit({ x: f.fx, y: f.s.fy, z: f.fz, vx: rnd(-2, 2), vy: rnd(2, 5), vz: rnd(-2, 2), g: 12, life: .8, s0: .26, s1: .08, sp: 'dot', c }); }
  hook() {
    const f = this.f, s = f.s; f.reel = 1; this.drops(16); Sound.play('pop'); UI.prompt(null); UI.reel(f.fish, (w, q) => { if (this.f !== f) return; if (!w) { UI.count('Уплыла! Ничего, она ещё вернётся'); return this.hide(); } this.drops(30); const g = instance(model(D('fishPic')(f.fish)), false); this.fly = { g, t: 0, x: f.fx, y: s.fy, z: f.fz }; this.o.root.add(g); this.o.cheer(); this.hide(); setTimeout(() => UI.caught(f.fish, q, () => { const p = this.o.pos(); if (Math.hypot(p.x - s.x, p.z - s.z) < 4) this.cast(s); }), 900); });
  }
  tick(dt, t) {
    const y = this.fly; if (y) { y.t += dt; const u = Math.min(1, y.t / .9), p = this.o.pos(); y.g.position.set(lerp(y.x, p.x, u), lerp(y.y, p.y + 3.2, u) + Math.sin(u * Math.PI) * 2.2, lerp(y.z, p.z, u)); y.g.rotation.y = u * 9; y.g.scale.setScalar(1.1); if (y.t > 1.1) { this.o.root.remove(y.g); this.fly = null; } }
    const f = this.f; if (!f) return; const s = f.s, p = this.o.pos(), O = this.o; f.t += dt; if (Math.hypot(p.x - f.x0, p.z - f.z0) > 1.1 || p.y > s.y + 1.4) { this.hide(); return; }
    const u = Math.min(1, f.t * 1.7), L = f.fish, big = .7 + (L.r || .5) * .16 + Math.min(.6, L.b / 220); if (u === 1 && !f.spl) { f.spl = 1; this.drops(12); Sound.play('pop'); O.fx.emit({ x: f.fx, y: s.fy + .06, z: f.fz, s0: .3, s1: 2.4, life: .9, sp: 'ring', c: '#dff6ff', r: 0 }); }
    if (!f.bite && !f.reel) { if (f.nib > 0 && f.t > f.w - f.nib * .7 && f.t > 1.4) { f.nib--; f.dip = .3; Sound.play('tap'); O.fx.emit({ x: f.fx, y: s.fy + .06, z: f.fz, s0: .2, s1: 1, life: .5, sp: 'ring', c: '#dff6ff', r: 0 }); } if (f.t > f.w + .5) { f.bite = 1; f.bt = 0; Sound.play('pop'); this.drops(10); } }
    else if (f.bite && !f.reel) { f.bt += dt; if (Math.random() < dt * 18) O.fx.emit({ x: f.fx, y: s.fy + .05, z: f.fz, s0: .3, s1: 1.8, life: .7, sp: 'ring', c: '#dff6ff', r: 0 }); if (f.bt > 1.7) { f.bite = 0; f.w = f.t + rnd(1.8, 4); f.nib = rint(0, 2); f.fish = D('biteFish')(s.at, O.night()); UI.count('Сорвалась! Ещё попытка'); } } f.dip = Math.max(0, (f.dip || 0) - dt);
    // тень рыбы кружит и подходит к поплавку
    const near = f.bite || f.reel ? 0 : Math.max(.35, Math.min(2.6, (f.w - f.t) * .8 + .3)), al = near ? t * .8 + f.sa : f.sa + t * (f.reel ? 5 : 2), R = near || (f.reel ? .7 : .3); this.sh.visible = s.shadow !== false && u === 1; this.shm.opacity = lerp(this.shm.opacity, u === 1 ? .34 : 0, Math.min(1, dt * 1.5)); const X = f.fx + Math.cos(al) * R, Z = f.fz + Math.sin(al) * R; this.sh.position.set(X, s.fy + .045, Z); this.sh.rotation.y = -al - Math.PI / 2 + Math.sin(t * 9) * .14; this.sh.scale.setScalar(big * (s.wide === 0 ? .45 : 1));
    // удочка в лапках, леска и поплавок
    const a = f.reel ? f.a0 : f.a0, c = Math.cos(a), n = Math.sin(a), hx = p.x + n * .62 + c * .42, hz = p.z + c * .62 - n * .42, hy = p.y + 1.02, up = f.reel ? .62 + Math.sin(t * 26) * .05 : f.bite ? .95 : .85 - Math.sin(Math.min(1, f.t * 3) * Math.PI) * .9; this.rod.visible = this.line.visible = this.bob.visible = true; this.rod.position.set(hx, hy, hz); this.rod.rotation.set(up, a, 0, 'YXZ'); const tx = hx + n * Math.sin(up) * 2.66, ty = hy + Math.cos(up) * 2.66, tz = hz + c * Math.sin(up) * 2.66;
    const bx = lerp(tx, f.fx, u), bz = lerp(tz, f.fz, u), by = lerp(ty, s.fy, u) + Math.sin(u * Math.PI) * 1.6 + (f.reel ? -.3 : f.bite ? -.24 + Math.sin(t * 24) * .08 : -f.dip * .5 + Math.sin(t * 2.4) * .05); this.bob.position.set(bx, by, bz); const q = this.line.geometry.attributes.position, sag = f.reel || f.bite ? 0 : .55; for (let i = 0; i < 12; i++) { const k = i / 11; q.setXYZ(i, lerp(tx, bx, k), lerp(ty, by + .3, k) - Math.sin(k * Math.PI) * sag, lerp(tz, bz, k)); } q.needsUpdate = true;
  }
}
