// Walking, stairs, jumping and swimming against the voxel grid. No DOM, so the walk test runs in Node.
import { SOLID, WATERY, M } from './materials.js';
import { body } from './volta.js';

export const BLOCK = 255; // invisible collision voxel for furniture, never drawn
SOLID[BLOCK] = 1;

// Furniture and cars are models, so give them collision after the world mesh is built.
export function stampProps(world) {
  const { W, H, D, vox } = world, put = (x, y, z) => { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); if (x > 0 && z > 0 && x < W && z < D && y > 0 && y < H) { const i = (z * W + x) * H + y; if (!SOLID[vox[i]]) vox[i] = BLOCK; } };
  const slab = (p, hx, hz, h) => { const a = Math.cos(p.r || 0), b = Math.sin(p.r || 0), R = Math.ceil(Math.hypot(hx, hz)); for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) { const lx = u * a - v * b, lz = u * b + v * a; if (Math.abs(lx) <= hx && Math.abs(lz) <= hz) for (let y = 0; y < h; y++) put(p.x + .5 + u, p.y + y, p.z + .5 + v); } };
  for (const p of world.props) { if (p.t === 'car') slab(p, 3, 6.6, 5); if (p.t === 'table') slab(p, .8, .8, 2); if (p.t === 'bench') slab({ ...p, r: 0 }, 2.6, .5, 1); if (p.t === 'pot') slab(p, .4, .4, 2); if (p.t === 'lamp') slab({ ...p, x: p.x + .01, z: p.z + .01 }, .3, .3, 9); if (p.t === 'boat') slab(p, 2.4, 7, 2); if (p.n === 'volta' || p.n === 'lisboa') body(p, put); }
}

const G = 62, JUMP = 23.4;
// Open ground is drawn along its true slope while walking uses whole voxels: how far the drawn ground lies from height y.
export function slope(w, x, y, z) {
  const { W, D, gf, gh, lock } = w, i = Math.floor(z) * W + Math.floor(x); if (x < 2 || z < 2 || x > W - 2 || z > D - 2 || (lock[i] && lock[i] !== 2) || Math.abs(gh[i] - y) > .6) return 0;
  const h = gf[i], X = Math.floor(x - .5), Z = Math.floor(z - .5), u = x - .5 - X, v = z - .5 - Z, q = (a, b) => { const j = b * W + a, e = !lock[j] || lock[j] === 2 ? gf[j] : h; return e < h - 1.25 ? h - 1.25 : e > h + 1.25 ? h + 1.25 : e; };
  return Math.max(-.7, Math.min(.7, (q(X, Z) * (1 - u) + q(X + 1, Z) * u) * (1 - v) + (q(X, Z + 1) * (1 - u) + q(X + 1, Z + 1) * u) * v - y));
}
export class Player {
  constructor(world, x, y, z) { this.w = world; this.p = [x, y, z]; this.v = [0, 0, 0]; this.r = .82; this.h = 5.5; this.ground = false; this.coy = 0; this.yaw = 0; this.vy = y; this.water = 0; this.speed = 0; this.stride = 0; this.safe = [x, y, z]; this.safeT = 0; this.jumpT = 0; this.acc = 0; this.air = 0; this.landed = 0; this.wet = -1; this.lean = 0; this.drift = [0, 0]; }
  cell(x, y, z) { const { W, H, D, vox } = this.w; if (y < 0) return M.ROCK1; if (x < 5 || z < 5 || x >= W - 5 || z >= D - 5) return BLOCK; return y >= H ? 0 : vox[((z | 0) * W + (x | 0)) * H + (y | 0)]; }
  hit(x, y, z) { const r = this.r, x1 = Math.floor(x + r), z1 = Math.floor(z + r), y1 = Math.floor(y + this.h); for (let k = Math.floor(z - r); k <= z1; k++) for (let i = Math.floor(x - r); i <= x1; i++) for (let j = Math.floor(y); j <= y1; j++) if (SOLID[this.cell(i, j, k)]) return true; return false; }
  // Height of the water surface here, or -1
  surface(waveH) { const [x, y, z] = this.p, { W, seaOk, top, SEA } = this.w, i = (z | 0) * W + (x | 0); for (let k = 4; k >= -1; k--) if (WATERY[this.cell(x, y + k, z)] && this.cell(x, y + k, z) !== M.WFALL) return Math.floor(y + k) + .8; if (seaOk[i] && top[i] < SEA && y < SEA + 3) return SEA + (waveH || 0); return -1; }
  under() { const [x, y, z] = this.p; for (const [a, b] of [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]]) { const m = this.cell(x + a, y - .5, z + b); if (SOLID[m] && m !== BLOCK) return m; } return 0; }
  // Safety net: walking never ends inside solid voxels, but an old save can. Then the nearest place that leads somewhere is taken.
  leads(x, y, z) { for (let d = 0; d < 8; d++) { const q = new Player(this.w, x, y, z), i = { x: Math.sin(d * Math.PI / 4), z: Math.cos(d * Math.PI / 4), run: 1, jump: false }; for (let k = 0; k < 120; k++) { i.jump = k % 40 === 20; q.step(1 / 120, i, 0); if (Math.hypot(q.p[0] - x, q.p[2] - z) > 5) return true; } } return false; }
  rescue() {
    const [x, y, z] = this.p, { top, W, H, D } = this.w, ok = (a, b, c) => !this.hit(a, b, c) && this.leads(a, b, c), out = (a, b, c) => b > top[(c | 0) * W + (a | 0)] && (this.hit(a, b - 1.05, c) || new Player(this.w, a, b, c).surface(0) >= 0);
    const put = (a, b, c) => { const far = Math.hypot(a - x, b - y, c - z) > 1; this.p = [a, b, c]; this.v = [0, 0, 0]; if (far) this.vy = b; this.safe = [a, b, c]; this.lean = this.acc = 0; this.saved = (this.saved || 0) + 1; };
    for (const e of [.006, .03, .1, .3, .6, .9]) for (const u of [0, e, 1.001]) for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) if (ok(x + i * e, y + u, z + k * e)) return put(x + i * e, y + u, z + k * e);
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); // further away only outdoors, on the ground or in the water
    for (let R = 1; R <= 24; R++) for (let i = -R; i <= R; i++) for (let k = -R; k <= R; k++) for (let j = -R; j <= R; j++) { const q = i * i + j * j + k * k; if (q > R * R || q <= (R - 1) * (R - 1)) continue; const a = X + i + .5, b = Y + j, c = Z + k + .5; if (a > 6 && c > 6 && a < W - 6 && c < D - 6 && b > 0 && out(a, b, c) && ok(a, b, c)) return put(a, b, c); }
    for (let R = 0; R < W; R += 2) for (let i = -R; i <= R; i += 2) for (let k = -R; k <= R; k += Math.abs(i) === R ? 2 : 2 * R) { const a = Math.max(8, Math.min(W - 9, X + i)) + .5, c = Math.max(8, Math.min(D - 9, Z + k)) + .5, b = Math.max(this.w.SEA, Math.min(H, top[(c | 0) * W + (a | 0)] + 1)); if (ok(a, b, c)) return put(a, b, c); }
  }
  update(dt, inp, waveH) { if (this.hit(this.p[0], this.p[1], this.p[2])) this.rescue(); this.acc = Math.min(.12, this.acc + dt); const S = 1 / 120; while (this.acc >= S) { this.acc -= S; this.step(S, inp, waveH); inp.jump = false; } const k = this.ground ? 16 : 60, y = this.p[1] + (this.ground ? slope(this.w, this.p[0], this.p[1], this.p[2]) : 0); this.vy += (y - this.vy) * (1 - Math.exp(-k * dt)); if (Math.abs(y - this.vy) > 3) this.vy = y + Math.sign(this.vy - y) * 3; }
  move(a, d) {
    const p = this.p, o = p[a]; p[a] += d; if (!this.hit(p[0], p[1], p[2])) return true;
    if (this.ground || this.coy > 0 || this.water) for (const u of this.water ? [1.001, 2.001, 3.001] : [1.001]) if (!this.hit(p[0], p[1] + u, p[2])) { p[1] += u; return true; }
    if (!this.water && (this.ground || this.coy > 0) && this.stair(Math.floor(p[1]) + 2) && !this.hit(p[0], p[1] + 2.001, p[2])) { p[1] += 2.001; return true; }
    // Out of the water over an edge: push against it for a moment and climb, up to 2.6 voxels above the surface.
    if (this.wet > 0) { this.leaned = true; if (this.lean > 14) for (let y = Math.floor(p[1]) + 1.001; y <= this.wet + 2.6; y++) if (!this.hit(p[0], y, p[2])) { p[1] = y; this.v[1] = 0; this.lean = 0; return true; } }
    p[a] = o; this.v[a] = 0; return false;
  }
  // Steep stairs have steps of two voxels, and so have some corners where streets meet. Only the ground of a street or stair counts, so nobody walks up walls, roofs or rock.
  stair(top) { const { W, lock, gh } = this.w, [x, y, z] = this.p, r = this.r; let any = false; if (!lock) return false; for (let k = Math.floor(z - r); k <= Math.floor(z + r); k++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) if (SOLID[this.cell(i, top - 1, k)]) { const c = k * W + i; if ((lock[c] !== 3 && lock[c] !== 2) || gh[c] !== top) return false; any = true; } return any; }
  // Boats at sea drift and turn, so they are no voxels: whoever touches a hull is put back beside it, on the nearest free side.
  hulls() {
    const p = this.p; for (const o of this.w.boats) { const a = Math.cos(o.yaw), b = Math.sin(o.yaw), dx = p[0] - o.px, dz = p[2] - o.z, u = dx * a - dz * b, w = dx * b + dz * a, X = 3.4 + this.r, Z = 8.6 + this.r; if (Math.abs(u) >= X || Math.abs(w) >= Z) continue;
      for (const [q, s] of [[X, w], [-X, w], [u, Z], [u, -Z]].sort((m, n) => Math.hypot(m[0] - u, m[1] - w) - Math.hypot(n[0] - u, n[1] - w))) { const x = o.px + q * a + s * b, z = o.z - q * b + s * a; if (!this.hit(x, p[1], z)) { p[0] = x; p[2] = z; break; } } }
  }
  step(dt, inp, waveH) {
    const p = this.p, v = this.v, m = Math.min(1, Math.hypot(inp.x, inp.z)), sf = this.surface(waveH), depth = sf < 0 ? 0 : sf - p[1]; this.water = depth > 2.6 ? 1 : 0; if (depth > .6) this.wet = sf; else if (this.ground) this.wet = -1; const wade = depth > .6 ? .72 : 1;
    const top = (this.water ? 9 : inp.run ? 22 : 13) * wade, k = 1 - Math.exp(-(this.ground ? 13 : this.water ? 5 : 4) * dt), l = m > .001 ? Math.hypot(inp.x, inp.z) : 1;
    v[0] += (inp.x / l * m * top - v[0]) * k; v[2] += (inp.z / l * m * top - v[2]) * k; this.speed = Math.hypot(v[0], v[2]);
    if (m > .05) { const t = Math.atan2(inp.x, inp.z); let d = t - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-14 * dt)); }
    if (inp.jump) this.jumpT = .13; else this.jumpT -= dt; this.coy = this.ground ? .1 : this.coy - dt; const was = this.ground;
    if (this.jumpT > 0 && (this.coy > 0 || (this.water && depth < 4.4))) { v[1] = this.water ? 19 : JUMP; this.ground = false; this.coy = 0; this.jumpT = 0; this.jumped = true; }
    if (this.water) { v[1] += ((depth - 3.5) * 26 - v[1] * 5) * dt; } else v[1] = Math.max(-72, v[1] - G * dt * (v[1] < 0 ? 1.15 : 1));
    // far out in the sea a current carries the swimmer back: it grows over the last 22 steps before the edge and in the end is as strong as the swimmer
    if (this.water && this.w.seaOk[(p[2] | 0) * this.w.W + (p[0] | 0)]) { const f = q => { const t = Math.max(0, Math.min(1, (30 - q) / 22)); return t * t * (3 - 2 * t) * 10.5; }; this.drift[0] += (f(p[0]) - this.drift[0]) * (1 - Math.exp(-2 * dt)); this.drift[1] += (f(p[2]) - f(this.w.D - p[2]) - this.drift[1]) * (1 - Math.exp(-2 * dt)); for (const a of [0, 2]) { const o = p[a]; p[a] += this.drift[a >> 1] * dt; if (this.hit(p[0], p[1], p[2])) p[a] = o; } /* it never lifts anybody onto a rock */ } else this.drift[0] = this.drift[1] = 0;
    this.leaned = false; if (v[0]) this.move(0, v[0] * dt); if (v[2]) this.move(2, v[2] * dt); if (this.w.boats && p[1] < this.w.SEA + 8) this.hulls(); this.lean = this.leaned ? this.lean + 1 : 0;
    const oy = p[1]; p[1] += v[1] * dt; this.ground = false;
    if (this.hit(p[0], p[1], p[2])) { if (v[1] <= 0) { p[1] = Math.floor(p[1]) + 1; if (this.hit(p[0], p[1], p[2])) p[1] = oy; if (!was && v[1] < -14) this.landed = Math.min(1, -v[1] / 50); this.ground = true; this.jumped = false; } else p[1] = oy; v[1] = 0; }
    else if (was && !this.jumped && v[1] <= 0 && this.hit(p[0], p[1] - 1.05, p[2])) { p[1] = Math.floor(p[1] - 1.05) + 1; if (this.hit(p[0], p[1], p[2])) p[1] = oy; else { this.ground = true; v[1] = 0; } }
    else if (was && !this.jumped && v[1] <= 0 && this.w.lock?.[(p[2] | 0) * this.w.W + (p[0] | 0)] === 3 && this.hit(p[0], p[1] - 2.05, p[2])) { p[1] = Math.floor(p[1] - 2.05) + 1; if (this.hit(p[0], p[1], p[2])) p[1] = oy; else { this.ground = true; v[1] = 0; } } // and down the same steps without falling
    this.air = this.ground || this.water ? 0 : this.air + dt; 
    if (this.ground && !depth) { this.safeT += dt; if (this.safeT > .4) { this.safeT = 0; this.safe = [...p]; } }
  }
}
