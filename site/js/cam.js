// Follow camera: orbit, collision with the voxel grid, and flights to and from the postcard view.
import { SOLID, M } from './materials.js';
const NOBLOCK = new Uint8Array(256); for (const k of ['IRON', 'LAMP', 'TRUNK', 'PALMTRUNK', 'AGAVE', 'WOODD']) NOBLOCK[M[k]] = 1; NOBLOCK[255] = 1;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const dirOf = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export class Camera {
  constructor(world) { this.w = world; this.yaw = -1.1; this.pitch = -.24; this.want = 28; this.cur = 28; this.lift = 0; this.t = null; this.eye = [0, 0, 0]; this.dir = [0, 0, -1]; this.fy = .9; this.kick = 0; this.hand = 9; this.fly = null; }
  hit(x, y, z) { const { W, H, D, vox } = this.w, r = .5; if (y < 15.2) return true; for (let k = Math.floor(z - r); k <= Math.floor(z + r); k++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) for (let j = Math.floor(y - r); j <= Math.floor(y + r); j++) { if (i < 0 || k < 0 || i >= W || k >= D || j >= H) continue; const m = j < 0 ? 1 : vox[(k * W + i) * H + j]; if (SOLID[m] && !NOBLOCK[m]) return true; } return false; }
  free(p, d, max) { for (let t = .6; t < max; t += .4) if (this.hit(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t)) return Math.max(.5, t - .7); return max; }
  look(dx, dy) { this.yaw += dx; this.pitch = clamp(this.pitch + dy, -1.35, .42); this.hand = 0; }
  zoom(f) { this.want = clamp(this.want * f, 8, 74); }
  // Follow the player. Portrait screens step back a little so the street still fits.
  follow(dt, pl, inp, aspect, still) {
    const g = [pl.p[0], Math.max(pl.vy + 4.4, 18.5), pl.p[2]]; // stays above the waves while swimming
    if (!this.t) this.t = [...g]; const t = this.t; if (Math.hypot(g[0] - t[0], g[1] - t[1], g[2] - t[2]) > 24) this.t = [...g]; t[0] = damp(t[0], g[0], 16, dt); t[2] = damp(t[2], g[2], 16, dt); t[1] = damp(t[1], g[1], 9, dt);
    this.hand += dt; if (this.hand > 1 && inp.m > .2 && !still) this.yaw += inp.side * inp.m * Math.min(1, pl.speed / 12) * 1.05 * dt * Math.min(1, this.hand - 1);
    const far = this.want * (aspect < 1 ? 1.12 : 1); let best = 0, sc = -1; for (let k = 0; k < 5; k++) { const a = k * .17, q = this.free(t, dirOf(this.yaw, Math.max(-1.42, this.pitch - a)), far) / far - k * .07; if (q > sc + .02) { sc = q; best = a; } if (q > .97) break; }
    this.lift = damp(this.lift, best, best > this.lift ? 3.2 : 1.6, dt); const p = Math.max(-1.42, this.pitch - this.lift), d = dirOf(this.yaw, p), f = this.free(t, d, far); this.cur = f < this.cur ? damp(this.cur, f, 26, dt) : damp(this.cur, f, 3.4, dt); if (this.cur - f > 2.5) this.cur = f + 2.5;
    const up = clamp(this.cur * .07, .3, 2); this.kick = damp(this.kick, pl.speed > 17 ? 1 : 0, 3, dt); const o = { eye: [t[0] - d[0] * this.cur, t[1] - d[1] * this.cur + up, t[2] - d[2] * this.cur], yaw: this.yaw, pitch: p, fy: (aspect >= 1 ? .84 : Math.min(1.16, .84 + (1 - aspect) * .55)) + this.kick * .06 };
    for (let q = up; q > 0 && this.hit(...o.eye); q -= .35) o.eye[1] -= Math.min(.35, q); // never lift the eye into an eave or a parasol
    if (o.eye[1] < 16) o.eye[1] = 16; return o;
  }
  // Blend between two poses along a curve; from and to are functions so both ends may move.
  start(from, to, mid, sec, done) { this.fly = { from, to, mid, sec, t: 0, done }; }
  apply(dt, pose) {
    const f = this.fly; if (f) { f.t = Math.min(1, f.t + dt / f.sec); const k = ease(f.t), a = f.from(), b = f.to(pose), m = f.mid || a.eye.map((v, i) => (v + b.eye[i]) / 2 + (i === 1 ? 14 : 0)); const u = 1 - k; pose = { eye: a.eye.map((v, i) => u * u * v + 2 * u * k * m[i] + k * k * b.eye[i]), yaw: a.yaw + wrap(b.yaw - a.yaw) * k, pitch: a.pitch + (b.pitch - a.pitch) * k, fy: a.fy + (b.fy - a.fy) * k }; if (f.t >= 1) { this.fly = null; f.done?.(); } }
    this.eye = pose.eye; this.dir = dirOf(pose.yaw, pose.pitch); this.fy = pose.fy; this.pose = pose; return pose;
  }
}
