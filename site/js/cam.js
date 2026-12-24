// Follow camera: orbit, collision with the voxel grid, and flights to and from the postcard view.
import { SOLID, M, MATS, PAT } from './materials.js';
const LEAFY = MATS.map((m, i) => m.kind === 'p' && m.pat === PAT.LEAF && i !== M.TUFT && i !== M.TUFTDRY); // in Sintra hedges and treetops hang over every lane: there the lens stays out of them as well
const NOBLOCK = new Uint8Array(256); for (const k of ['IRON', 'LAMP', 'TRUNK', 'PALMTRUNK', 'AGAVE', 'WOODD']) NOBLOCK[M[k]] = 1; NOBLOCK[255] = 1;
const SOFT = new Float32Array(256).fill(.08); for (const k of 'ROCK1 ROCK2 ROCK3 ROCK4 BOULDER1 BOULDER2 BOULDER3 WETROCK ALGAE ALGAE2 SAND SANDWET EARTH PATH GRASS GRASSDRY LAWN ICE1 ICE2 STONE STONE2 STONEF'.split(' ')) SOFT[M[k]] = 1; // houses count less than ground
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const dirOf = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Walking is seen from far out at an isometric angle with a flat lens; `near` 1 brings the camera to the walker and whoever speaks.
// Zoom is given as the distance an ordinary lens would need for the same picture. The flat lens stands further back.
export const FAR = 92, NEAREST = 58, FARTHEST = 240, TALK = 17, ISO = -.6155, FLAT = .36, LENS = .84;
const T0 = Math.tan(LENS / 2), lerp = (a, b, t) => a + (b - a) * t;
export class Camera {
  constructor(world) { this.w = world; this.yaw = -1.1; this.pitch = ISO; this.want = FAR; this.span = FAR; this.snap = true; this.push = 0; this.blk = 0; this.turn = null; this.look2 = 0; this.cur = TALK; this.near = 1; this.hold = 0; this.mid = [0, 0, 0]; this.lift = 0; this.t = null; this.eye = [0, 0, 0]; this.dir = [0, 0, -1]; this.fy = .9; this.kick = 0; this.low = 0; this.lowK = 0; this.aside = 0; this.asideK = 0; this.hand = 9; this.fly = null; this.side = 0; this.fit = null; this.fitT = 0; this.open = true; this.fresh = false; this.steps = 5; }
  hit(x, y, z) { const { W, H, D, vox } = this.w, r = .5; if (y < 15.2 || this.shade(x, y, z) || this.tram(x, y, z)) return true; if ((x < 0 || z < 0 || x >= W || z >= D) && this.w.over && y < this.w.over(x, z) + 1.5) return true; for (let k = Math.floor(z - r); k <= Math.floor(z + r); k++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) for (let j = Math.floor(y - r); j <= Math.floor(y + r); j++) { if (i < 0 || k < 0 || i >= W || k >= D || j >= H) continue; const m = j < 0 ? 1 : vox[(k * W + i) * H + j]; if (SOLID[m] && !NOBLOCK[m] || this.w.leafy && LEAFY[m]) return true; } return false; }
  // Posts and railings never stop the camera, and roofs may be just beside it, but close by the lens may not touch one: is there anything solid within 1.5 voxels?
  tight(x, y, z, r = 1.5) { const { W, H, D, vox } = this.w; for (let k = Math.floor(z - r); k <= Math.floor(z + r); k++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) for (let j = Math.floor(y - r); j <= Math.floor(y + r); j++) if (i >= 0 && k >= 0 && i < W && k < D && j >= 0 && j < H) { const m = vox[(k * W + i) * H + j]; if (SOLID[m] || NOBLOCK[m]) return true; } return false; }
  // Parasols are models without voxels, so the camera has to know where their roofs are.
  shade(x, y, z) { for (const p of this.roofs ??= this.w.props.filter(p => p.t === 'parasol')) if (y > p.y + 6 && y < p.y + 12.5 && (x - p.x - .5) ** 2 + (z - p.z - .5) ** 2 < 33) return true; return false; }
  // The tram is no voxel either: where it is, and where it will stand in a moment. `car` comes from outside, because the tram is made anew with every chapter.
  tram(x, y, z) { if (this.w.wagon?.(x, y, z)) return true; const T = this.car?.(); if (!T || T.gone || T.rider || y < T.y - 1 || y > T.y + 13) return false; const inside = (X, Z, yaw) => { const a = x - X, b = z - Z, s = Math.sin(yaw), c = Math.cos(yaw); return Math.abs(a * c - b * s) < 4.4 && Math.abs(a * s + b * c) < 14; }; if (inside(T.x, T.z, T.yaw)) return true; if (!T.near) return false; const q = this.berth ??= (() => { const a = T.k.pos(T.k.stop - 5), b = T.k.pos(T.k.stop + 5); return [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.atan2(b[0] - a[0], b[2] - a[2])]; })(); return inside(...q); }
  free(p, d, max) { for (let t = .6; t < max; t += .4) if (this.hit(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t)) return Math.max(.5, t - .7); return max; }
  look(dx, dy) { this.yaw += dx; this.pitch = clamp(this.pitch + dy, -1.05, -.42); if (dx || dy) { this.hand = 0; this.turn = null; } }
  // How much solid ground or wall lies between a point and the far camera.
  thick(p, d, car) { const { W, H, D, vox } = this.w; let n = 0; for (let t = 5; t < 420; t += 1.5) { const x = p[0] - d[0] * t, y = p[1] - d[1] * t, z = p[2] - d[2] * t; if (y >= H || x < 0 || z < 0 || x >= W || z >= D) break; const m = vox[((z | 0) * W + (x | 0)) * H + (y | 0)]; if (SOLID[m] && !NOBLOCK[m]) n += 1.5 * SOFT[m]; else if (car && this.tram(x, y, z)) n += 1.5; } return n; }
  zoom(f) { this.want = clamp(this.want * f, NEAREST, FARTHEST); }
  close(sec) { this.near = 1; this.hold = sec; this.cur = TALK; this.open = this.fresh = true; } // start beside the walker and stay there for a while
  // Close by: the tilt with the freest view in one direction, as [score, tilt, free share].
  tilt(t, yaw, base, r, steps = 5) { let sc = -1, best = 0, share = 0; for (let k = 0; k < steps; k++) { const a = k * .17, f = this.free(t, dirOf(yaw, Math.max(-1.42, base - a)), r) / r, q = f - k * .07; if (q > sc + .02) { sc = q; best = a; share = f; } if (f > .97) break; } return [sc, best, share]; }
  sees(e, p) { const d = p.map((v, i) => v - e[i]), l = Math.hypot(...d); for (let t = .5; t < l - 1.2; t += .4) if (this.hit(e[0] + d[0] * t / l, e[1] + d[1] * t / l, e[2] + d[2] * t / l)) return false; return true; }
  // Is there room for the close view, and from which side? Both sides of a conversation come first, then steeper angles to it. Without room the far view shows the walker.
  room(pl, who, o, reach, base, turn, least = 10) {
    const g = [pl.p[0] + o[0], Math.max(pl.vy + 4.4 + o[1], 18.5), pl.p[2] + o[2]], head = [[pl.p[0], pl.vy + 4.6, pl.p[2]]]; if (who) head.push([who.x, who.y + (who.vis !== undefined ? 1.5 : 4.6), who.z]); const a = who ? Math.PI - Math.atan2(who.x - pl.p[0], who.z - pl.p[2]) : this.yaw, l = !turn ? [0] : who ? [1.12, -1.12, .75, -.75, 1.6, -1.6, 2.1, -2.1] : [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, 3.1]; let top = -9, was = this.open;
    // Low angles show the faces. Looking down from high above comes only when nothing else is free.
    for (const steps of who ? [3, 5, 7] : [5]) { if (top > 1) break; this.steps = steps; top = -9; for (const [i, q] of l.entries()) { const y = turn ? a + q : this.yaw, [, b, f] = this.tilt(g, y, base, reach, steps), d = dirOf(y, Math.max(-1.42, base - b)), L = f * reach, e = g.map((v, k) => v - d[k] * L + (k === 1 ? clamp(L * .07, .3, 2) : 0)), ok = L > least - (was ? 2 : 0) && (who || !this.tight(...e, was && !turn ? 1.5 : 3.2)) && head.every(h => (who ? [0, 1, -1] : [0]).every(s => this.sees(e, [h[0] + Math.cos(y) * s, h[1], h[2] + Math.sin(y) * s]))), v = (ok ? 2 : 0) + f - b * .3 - (who && i > 1 ? .5 : 0) - Math.abs(wrap(y - this.yaw)) * (who ? .06 : .25) + (this.side === q && who && this.fit === who ? .2 : 0); if (v > top) { top = v; this.open = ok; this.best = q; this.aim = y; } } }
    if (turn && who && !this.open) { let least = 1e9; for (const q of l) { const y = a + q, n = this.thick(head[0], dirOf(y, ISO), true) + this.thick(head[1], dirOf(y, ISO), true) + Math.abs(wrap(y - this.yaw)) - (this.side === q ? 1 : 0); if (n < least) { least = n; this.best = q; } } } // no room close by: at least look from a side where neither tram nor hill hides them
    if (turn) this.side = this.best;
  }
  // Follow the player. Portrait screens step back a little so the street still fits.
  follow(dt, pl, inp, aspect, still, who) {
    // Someone speaks: move in, look at both from the side, and drift back out when the walker leaves.
    this.hold = Math.max(0, this.hold - dt); const o0 = who ? [(who.x - pl.p[0]) / 2, (who.y - pl.p[1]) / 2, (who.z - pl.p[2]) / 2] : [0, 0, 0], rest = inp.m < .2 && this.hand > .6;
    if ((who || this.hold > 0) && ((this.fitT -= dt) < 0 || who !== this.fit || rest !== this.rest || this.fresh)) { this.fitT = .4; this.rest = rest; this.room(pl, who, o0, TALK * (aspect < 1 ? 1.12 : 1), who?.vis !== undefined ? -.5 : -.2, who ? rest : this.fresh, who ? aspect < 1 ? 14 : 12 : 10); this.fit = who; if (this.fresh) { this.fresh = false; if (!who) this.yaw = this.aim; if (!this.open) { this.near = 0; this.snap = true; } } }
    const on = (who || this.hold > 0) && this.open ? 1 : 0; this.near = clamp(this.near + (on - this.near) * (1 - Math.exp(-(on ? 2.6 : 1.5) * dt)) + (on ? .06 : -.03) * dt, 0, 1); const c = this.near * this.near * (3 - 2 * this.near);
    for (let i = 0; i < 3; i++) this.mid[i] = damp(this.mid[i], o0[i], 3, dt);
    if (who && rest && this.side) { const s = Math.PI - Math.atan2(who.x - pl.p[0], who.z - pl.p[2]) + this.side; this.yaw += wrap(s - this.yaw) * (1 - Math.exp(-2.4 * dt)); }
    const g = [pl.p[0] + this.mid[0], Math.max(pl.vy + 4.4 + this.mid[1], 18.5), pl.p[2] + this.mid[2]]; // stays above the waves while swimming
    if (!this.t) this.t = [...g]; const t = this.t; if (Math.hypot(g[0] - t[0], g[1] - t[1], g[2] - t[2]) > 24) this.t = [...g]; t[0] = damp(t[0], g[0], 16, dt); t[2] = damp(t[2], g[2], 16, dt); t[1] = damp(t[1], g[1], 9, dt);
    this.hand += dt;
    const tall = aspect < 1 ? 1.12 : 1, span = this.span = this.want * Math.pow(TALK / this.want, c) * tall, lens = lerp(FLAT, LENS, c), reach = span * T0 / Math.tan(lens / 2), iso = clamp(this.pitch, -1.05, -.42), base = lerp(iso, who?.vis !== undefined ? -.5 : -.2, c);
    // Far out: houses in the way turn see-through, but a whole cliff makes the camera swing round to the nearest open side.
    if (c < .3 && !still) { const th = this.thick(t, dirOf(this.yaw, base)); this.blk = damp(this.blk, th > 7 ? 1 : 0, 3, dt); if ((this.look2 -= dt) < 0 && this.blk > .6 && this.hand > 1.5 && this.turn === null) { this.look2 = .4; for (const a of [.3, -.3, .6, -.6, .9, -.9, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.5, -2.5, 3.1]) if (this.thick(t, dirOf(this.yaw + a, base)) < 3.5 && this.thick(t, dirOf(this.yaw + a * 1.12, base)) < 5) { this.turn = this.yaw + a; this.look2 = 5; break; } } if (this.turn !== null) { const e = wrap(this.turn - this.yaw); this.yaw += clamp(e * 1.6, -.8, .8) * dt; if (Math.abs(e) < .03) this.turn = null; } } else this.turn = null;
    // Close by: tilt up until the view is free, and stop in front of walls.
    const best = c > .02 ? this.tilt(t, this.yaw, base, Math.min(reach, 60), who ? this.steps : 5)[1] * c : 0;
    this.lift = damp(this.lift, best, best > this.lift ? 3.2 : 1.6, dt); const p = Math.max(-1.42, base - this.lift), d = dirOf(this.yaw, p); let f = c > .02 ? lerp(reach, Math.min(reach, this.free(t, d, Math.min(reach, 60)) + (reach > 60 ? reach - 60 : 0)), c * c) : reach;
    if (c > .5) for (let k = 0; k < 9 && f > 9 && this.tight(t[0] - d[0] * f, t[1] - d[1] * f + clamp(f * .07, .3, 2), t[2] - d[2] * f); k++) f -= .6;
    if (this.snap) { this.snap = false; this.cur = f; this.push = 0; } this.cur = f < this.cur ? damp(this.cur, f, 26, dt) : damp(this.cur, f, 3.4 + 9 * (1 - c), dt); if (c > .5 && this.cur - f > 2.5) this.cur = f + 2.5;
    // the eye itself never starts inside a hill or a house: it moves further out while the lens keeps the picture the same size
    let out = 0; if (c < .9) { while (out < 260 && this.hit(t[0] - d[0] * (this.cur + out), t[1] - d[1] * (this.cur + out), t[2] - d[2] * (this.cur + out))) out += 4; } this.push = out > this.push ? out : damp(this.push, out, 1.5, dt); const L = this.cur + this.push;
    this.lowK = damp(this.lowK, this.low, 5, dt); this.asideK = damp(this.asideK, this.aside, 5, dt); // people move up on a phone when the answers cover the lower half, and to the left when they are on the right
    const up = clamp(this.cur * .07, .3, 2) * c; this.kick = damp(this.kick, pl.speed > 17 ? 1 : 0, 3, dt); const o = { eye: [t[0] - d[0] * L, t[1] - d[1] * L + up, t[2] - d[2] * L], yaw: this.yaw + this.asideK * .26 * c, pitch: p - this.lowK * .24, fy: 2 * Math.atan(Math.tan(lens / 2) * (aspect >= 1 ? 1 : lerp(1.35, Math.min(1.16, .84 + (1 - aspect) * .55) / .84, c)) * this.cur / L) + this.kick * .05 * c };
    for (let q = up; q > 0 && this.hit(...o.eye); q -= .35) o.eye[1] -= Math.min(.35, q); // never lift the eye into an eave or a parasol
    if (o.eye[1] < 16) o.eye[1] = 16; return o;
  }
  // Blend between two poses along a curve; from and to are functions so both ends may move.
  start(from, to, mid, sec, done) { this.fly = { from, to, mid, sec, t: 0, done }; }
  // The curve bends over whatever stands in the way: the first middle point without a wall on the way, or else the one with the fewest.
  way(a, b, mid, k0 = .02, cur = mid) { let best = mid, least = 1e9; const back = dirOf(b.yaw, b.pitch), at = (h, r) => [b.eye[0] - back[0] * r, Math.max(mid[1], b.eye[1] + h), b.eye[2] - back[2] * r]; for (const m of [cur, mid, ...[20, 45].map(h => [mid[0], mid[1] + h, mid[2]]), at(30, 0), at(30, 16), at(60, 0), at(60, 30), at(100, 0)]) { let n = 0; for (let k = k0; k < .99; k += .01) { const u = 1 - k, e = b.eye.map((v, i) => u * u * a.eye[i] + 2 * u * k * m[i] + k * k * v); if (this.hit(...e)) n++; } if (n < least) { least = n; best = m; } if (!n) break; } return best; }
  // The end moves as well, so the way ahead is looked at again five times a second.
  apply(dt, pose) {
    const f = this.fly; if (f) { f.t = Math.min(1, f.t + dt / f.sec); const k = ease(f.t), a = f.from(), b = f.to(pose), u = 1 - k, mid = f.mid || a.eye.map((v, i) => (v + b.eye[i]) / 2 + (i === 1 ? 14 : 0)); if ((f.look = (f.look || 0) - dt) < 0 && k < .8) { f.look = .2; f.goal = this.way(a, b, mid, k + .01, f.goal); f.way ??= f.goal; } const m = f.way = f.way.map((v, i) => damp(v, f.goal[i], 3, dt)); pose = { eye: a.eye.map((v, i) => u * u * v + 2 * u * k * m[i] + k * k * b.eye[i]), yaw: a.yaw + wrap(b.yaw - a.yaw) * k, pitch: a.pitch + (b.pitch - a.pitch) * k, fy: a.fy + (b.fy - a.fy) * k }; if (f.t >= 1) { this.fly = null; f.done?.(); } }
    this.eye = pose.eye; this.dir = dirOf(pose.yaw, pose.pitch); this.fy = pose.fy; this.pose = pose; return pose;
  }
}
