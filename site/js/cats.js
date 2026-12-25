// The village cats. Most of the time they mind their own business and keep out of reach.
// Now and then one gets curious, comes over, behaves oddly for a while and leaves as if nothing happened.
import { mk, mul } from './models.js';
import { slope } from './player.js';
import { SOLID } from './materials.js';

const { sin, cos, PI, min, max, abs, hypot, atan2, round, floor } = Math, wrap = a => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turn = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
const TURNS = [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.6];
const ODD = ['rub', 'flop', 'stare', 'zoom', 'hop', 'rub', 'back'];

export class Cats {
  constructor(world, R, ground, n) {
    this.w = world; this.R = R; this.ground = ground; this.l = []; this.wait = 9; this.t = 0; const hs = world.houses;
    for (let k = 0; k < 900 && this.l.length < n; k++) { // near front doors, well apart from each other
      const h = hs[R() * hs.length | 0], x = h.x + 2 + R() * (h.w - 4), z = h.front === 'n' ? h.z - 1.5 : h.z + h.d + 1.5, y = ground(x, z, h.y); if (y === null || abs(y - h.y) > 2 || !this.ok(x, z, y) || this.l.some(c => hypot(c.x - x, c.z - z) < 44)) continue;
      this.l.push({ x, y, z, hx: x, hz: z, yaw: h.front === 'n' ? PI : 0, id: 'cat' + 'ABC'[this.l.length % 3], st: 'sit', t: 2 + R() * 9, sp: 0, ph: 0, up: 0, vy: 0, roll: 0, tail: 0, r: R() * 6, i: this.l.length });
    }
  }
  // A paw fits here: dry ground, at most a wall's height away, with nothing in the way.
  ok(x, z, y) { const { W, D, SEA } = this.w; if (x < 8 || z < 8 || x > W - 8 || z > D - 8) return null; const f = this.ground(x, z, round(y)); if (f === null || abs(f - y) > 2.4 || f < SEA + 2) return null; const i = (floor(z) * W + floor(x)) * this.w.H + f; return SOLID[this.w.vox[i + 1]] ? null : f; }
  go(c, a, sp, dt) { for (const o of TURNS) { const b = a + o, s = sin(b), q = cos(b); if (this.ok(c.x + s * 1.3, c.z + q * 1.3, c.y) === null) continue; const nx = c.x + s * sp * dt, nz = c.z + q * sp * dt, f = this.ok(nx, nz, c.y); if (f === null) continue; c.x = nx; c.z = nz; c.y = f; c.yaw = turn(c.yaw, b, 11, dt); c.sp = sp; return true; } c.sp = 0; return false; }
  set(c, st, t) { c.st = st; c.t = t; c.k = 0; }
  idle(c) { const R = this.R, r = R(); this.set(c, r < .34 ? 'walk' : r < .6 ? 'sit' : r < .78 ? 'wash' : r < .92 ? 'loaf' : 'stare', 4 + R() * 9); if (c.st === 'walk') { const far = hypot(c.x - c.hx, c.z - c.hz) > 34; c.a = far ? atan2(c.hx - c.x, c.hz - c.z) : R() * 6.28; } }
  // Cats go round legs and each other, never through them.
  round(c, x, z, y, r) { const dx = c.x - x, dz = c.z - z, d = hypot(dx, dz); if (d >= r || abs(c.y - y) > 5) return; const a = d > .01 ? atan2(dx, dz) : c.r; for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, PI]) { const nx = x + sin(a + o) * r, nz = z + cos(a + o) * r, f = this.ok(nx, nz, c.y); if (f !== null) { c.x = nx; c.z = nz; c.y = f; return; } } }
  update(dt, pl, ev, tram, folk = [], talk = null) {
    const R = this.R; this.t += dt; let guest = null;
    for (const c of this.l) if (c.guest) guest = c;
    if (!guest && (this.wait -= dt) < 0) { this.wait = 14 + R() * 22; let b = null, bd = 95; for (const c of this.l) { const q = hypot(c.x - pl.p[0], c.z - pl.p[2]) + abs(c.y - pl.p[1]) * 3; if (q < bd && c.st !== 'flee') { bd = q; b = c; } } if (b && !pl.water) { b.guest = 2 + (R() * 3 | 0); this.set(b, 'come', 26); } }
    for (const c of this.l) {
      const dx = pl.p[0] - c.x, dz = pl.p[2] - c.z, q = hypot(dx, dz), level = abs(pl.p[1] - c.y) < 7, me = atan2(dx, dz), was = c.y; c.t -= dt; c.k = (c.k || 0) + dt; c.sp = 0;
      if (!c.guest && c.st !== 'flee' && level && q < (pl.speed > 14 ? 15 : pl.speed > 1 ? 10.5 : 7)) { this.set(c, 'flee', 1.6 + R() * 1.4); c.a = me + PI + (R() - .5) * .9; c.vy = 7; if (R() < .4) ev.push(['meow', c]); }
      if (tram && tram.v > 1 && c.st !== 'flee' && hypot(tram.x - c.x, tram.z - c.z) < 22) { this.set(c, 'flee', 2); c.guest = 0; c.a = atan2(c.x - tram.x, c.z - tram.z); }
      switch (c.st) {
        case 'walk': if (!this.go(c, c.a += (R() - .5) * 1.4 * dt, 4.6, dt) || c.t < 0) this.idle(c); break;
        case 'flee': if (!this.go(c, c.a, 25, dt)) c.a += 1.6; if (c.t < 0) { if (level && q < 17) { c.t = .8; c.a = me + PI; } else this.set(c, 'sit', 3 + R() * 5); c.yaw0 = me; } break;
        case 'come': { if (q > 120 || c.t < 0 || pl.water) { c.guest = 0; this.idle(c); break; } if (q > 4.4 || !level) this.go(c, me, q > 26 ? 21 : q > 11 ? 11 : 6, dt); else { ev.push(['meow', c]); this.odd(c); } break; }
        case 'rub': { // round and round the ankles
          const a = atan2(c.x - pl.p[0], c.z - pl.p[2]) + 1.1, tx = pl.p[0] + sin(a) * 2.1, tz = pl.p[2] + cos(a) * 2.1; if (q > 8) { this.set(c, 'come', 14); break; } this.go(c, atan2(tx - c.x, tz - c.z), 5.4, dt); if (c.t < 0) this.odd(c); break; }
        case 'flop': if (q > 14) this.set(c, 'come', 12); else if (c.t < 0) this.odd(c); break;
        case 'zoom': c.a += (sin(c.k * 5 + c.r) * 5 + (R() - .5) * 9) * dt; if (!this.go(c, c.a, 29, dt)) c.a += 2; if (c.t < 0) { if (c.guest) this.set(c, 'come', 14); else this.idle(c); } break; // chasing nothing at all
        case 'hop': if (c.up <= 0 && c.t > .3) c.vy = 9 + R() * 7; if (c.up > 0) this.go(c, c.yaw + 1.57, 5, dt); c.yaw += sin(c.k * 9) * 2.4 * dt; if (c.t < 0) this.odd(c); break; // sideways, back arched
        case 'back': c.yaw = turn(c.yaw, me + PI, 6, dt); if (c.t < 0) this.odd(c); break; // sits down and ignores you, very close by
        case 'stare': c.yaw = turn(c.yaw, c.guest ? me : c.yaw, 5, dt); if (c.t < 0) { if (c.guest) this.odd(c); else this.idle(c); } break;
        default: if (level && q < 20) c.yaw = turn(c.yaw, me, 2, dt); if (c.t < 0) this.idle(c);
      }
      for (const f of folk) this.round(c, f.x + (f.path ? 0 : .5), f.z + (f.path ? 0 : .5), f.y, f === talk ? 3.6 : 2); // whoever speaks has some room, so that no cat sits in the picture
      for (const o of this.l) if (o !== c) this.round(c, o.x, o.z, o.y, 1.7); this.round(c, pl.p[0], pl.p[2], pl.p[1], 2);
      c.ph += c.sp * dt * 1.5; c.vy -= 52 * dt; c.up += c.vy * dt; if (c.up <= 0) { c.up = 0; c.vy = max(0, c.vy); } const s = c.vis ?? c.y; c.vis = abs(s - c.y) > 5 ? c.y : damp(s, c.y, 13, dt); if (c.y - was > 1.2) c.vy = max(c.vy, 5); // a small jump on to a wall
      c.lift = damp(c.lift || 0, slope(this.w, c.x, round(c.y), c.z), 9, dt); c.roll = damp(c.roll, c.st === 'flop' ? 1.45 : 0, 8, dt); c.tail = damp(c.tail, c.guest ? .1 : c.sp > 15 ? -1.35 : -.75, 5, dt);
    }
  }
  odd(c) { if (--c.guest <= 0) { c.guest = 0; this.set(c, this.R() < .5 ? 'zoom' : 'walk', 2.2); c.a = c.yaw + PI + this.R() - .5; return; } let s = c.last; while (s === c.last) s = ODD[this.R() * ODD.length | 0]; c.last = s; this.set(c, s, { rub: 5.5, flop: 5, stare: 4.5, zoom: 3, hop: 1.8, back: 4 }[s]); if (s === 'zoom') c.a = this.R() * 6.28; }
  draw(b, near) {
    const t = this.t; for (const c of this.l) {
      if (!near(c.x, c.z, 210)) continue; const y = c.vis + c.lift + c.up, moving = c.sp > .5 || c.up > .05;
      if (!moving && (c.st === 'sit' || c.st === 'wash' || c.st === 'stare' || c.st === 'back')) { const w = c.st === 'wash' ? .16 + sin(t * 7 + c.r) * .1 : 0; b.put(c.id, mk(c.x, y, c.z, c.yaw, .92, w, c.st === 'stare' ? sin(t * .9 + c.r) * .16 : sin(t * 1.3 + c.r) * .03, .92 + sin(t * 2 + c.r) * .012)); continue; }
      const run = min(1, c.sp / 20), amp = min(1, c.sp / 7) * (.5 + run * .55), loaf = c.st === 'loaf' && !moving, flop = c.roll / 1.45, arch = c.st === 'hop' ? .3 : 0, hip = loaf ? .42 : .95 * (1 - flop) + .5 * flop, wig = flop * sin(t * 6 + c.r);
      const root = mk(c.x, y + hip + abs(sin(c.ph)) * run * .3 + arch, c.z, c.yaw + wig * .12, .92, run * sin(c.ph * 2) * .12, c.roll + wig * .16); b.put(c.id + 'Body', root);
      b.put(c.id + 'Head', mul(root, mk(0, loaf ? .35 : .62 - run * .25, 1.18, wig * .5 + (c.guest ? 0 : sin(t * .7 + c.r) * .3), 1, loaf ? .3 : -flop * .3))); b.put(c.id + 'Tail', mul(root, mk(0, .3, -1.12, sin(t * (c.guest ? 3 : 1.7) + c.r) * .5, 1, c.st === 'hop' ? -.3 : loaf ? -1.5 : c.tail)));
      if (!loaf) for (const [x, z, k] of [[-.27, .8, 0], [.27, .8, PI], [-.27, -.75, PI], [.27, -.75, 0]]) b.put(c.id + 'Leg', mul(root, mk(x, -.1, z, 0, 1, flop > .3 ? (z > 0 ? -1.1 : 1.1) + sin(t * 8 + k + c.r) * .5 : -sin(c.ph + k) * amp)));
    }
  }
}
