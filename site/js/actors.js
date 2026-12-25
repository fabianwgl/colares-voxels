// Everything that moves: the walker, villagers, cats, gulls, smoke, spray, clouds, boats and the loose tiles.
import { mk, mul } from './models.js';
import { Cats } from './cats.js';
import { Tram, STOP } from './tram.js';
import { FOLK } from './words.js';
import { BAGS } from './people.js';
import { SOLID, WATERY, M } from './materials.js';
import { ROADS, curve, rng } from './world.js';
import { Empties } from './volta.js';

const { sin, cos, PI, min, max, abs, floor, hypot, atan2 } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => atan2(sin(a), cos(a));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turn = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt)), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

export const limb = v => [atan2(-v[2], -v[1]), Math.asin(clamp(v[0], -1, 1))]; // the two angles of an arm that points along v, seen from the body
// Draws one jointed person. Angles in radians, forward is +z.
export function person(b, id, q) {
  const amp = q.amp || 0, sw = sin(q.ph || 0) * amp, bob = abs(cos(q.ph || 0)) * amp * .26 + (q.br || 0), cr = q.crouch || 0, hip = 1.76 - cr;
  const root = q.root || mk(q.x, q.y, q.z, q.yaw, q.s || 1, q.pitch || 0, q.roll || 0), put = q.sky ? (n, m) => b.put(n, m, q.tint, 0, false, 'sky' + n) : (n, m) => b.put(n, m, null, q.thin ? .001 : 0), torso = mul(root, mk(0, hip + bob, 0, (q.twist || 0) - sw * .2, 1, q.lean || 0, 0, 1 - cr * .12, 1));
  put(id + 'Leg', mul(root, mk(-.45, hip + bob * .7, 0, 0, 1, q.legL ?? -sw, 0, hip / 1.76, 1))); put(id + 'Leg', mul(root, mk(.45, hip + bob * .7, 0, 0, 1, q.legR ?? sw, 0, hip / 1.76, 1)));
  put(id + 'Body', torso); put((q.sad ? 'sad' : id) + 'Head', mul(torso, mk(0, 1.88, 0, q.hy || 0, 1, q.hp || 0, q.hr || 0)));
  const has = BAGS.has(id), sit = has && q.legL < 0 && q.legL === q.legR ? min(1, q.legL / -1.42) : 0, side = sin(sit * PI); // who sits down swings the bag round to the lap, low and under the lifted arm
  if (has) { const a = sit * PI; put('bag', mul(torso, mk(-.45 * (1 - sit) - side * 1.4, 1.15 + sit * .44 - side * .45, -.57 * cos(a) + side * .15, a, 1, amp * .1 * abs(sw), sw * .05))); }
  const lift = side * 1.8, ease = side * .8, al = has && lift > .01 ? [(q.armL?.[0] || 0) * (1 - ease), -lift + (q.armL?.[1] || 0) * (1 - ease)] : q.armL || [sw * .85, -.1 - amp * .08], ar = q.armR || [-sw * .85, .1 + amp * .08]; put(id + 'Arm', mul(torso, mk(-1.3, 1.62, 0, 0, 1, al[0], al[1]))); const hand = mul(torso, mk(1.3, 1.62, 0, 0, 1, ar[0], ar[1])); put(id + 'Arm', hand); if (q.phone) put(q.phone > 1 ? 'phoneOff' : 'phoneOn', mul(hand, mk(-.1, -2.1, .25, 0, 1, 1.35)));
}

const ROOM = 4.4; // from the middle of one person to the middle of the next, so that heads and hat brims stay apart
export class Actors {
  constructor(world, sea, opt = {}) {
    this.w = world; this.sea = sea; this.small = !!opt.mobile; this.R = rng(77); this.parts = []; this.cap = this.small ? 160 : 900; this.t = 0; this.ev = [];
    this.hero = { hy: 0, hp: 0, land: 0, idle: 0, ph: 0, wave: 0, amp: 0, wet: 0 }; this.gulls = []; this.perch = []; this.fly = []; this.glow = []; this.rock = []; this.boats = []; this.clouds = []; this.tiles = []; this.smoke = [];
    this.settle(opt);
  }
  // Places people: `road` lets them walk to and fro on a street.
  people(l, roads, first = 0) { const { W, top } = this.w, R = this.R; return l.map((f, n) => { const i = first + n; const o = { ...f, i, ph: 0, amp: 0, hy: 0, near: 0, line: 0, wave: 0, k: 0, dir: 1, yaw0: f.yaw }; if (f.road) { const p = curve(roads.find(r => r.n === f.road).p, 1); o.path = p.slice(8, p.length - 8); o.k = o.path.length * R() | 0; [o.x, o.z] = o.path[o.k]; o.y = this.floor(o.x, o.z, o.path[o.k][2]); o.yaw = 0; } else o.y = this.floor(o.x + .5, o.z + .5, f.y || top[f.z * W + f.x]); return o; }); }
  sky() {
    // clouds circle slowly at a steady height: a few are placed for the lookout and for the sunset, the rest are scattered
    const cl = (a, d, el, v, s) => this.clouds.push({ a, d, y: Math.tan(el) * d, v: 'cloud' + v, s, r: this.R() * 6.28 }); for (const q of [[-2.02, 5600, .05, 2, 25], [-1.72, 6400, .035, 0, 22], [-1.2, 4300, .082, 1, 15], [-.96, 5200, .05, 4, 24], [-2.46, 4700, .075, 3, 18], [3.02, 6100, .04, 4, 27], [2.72, 5000, .075, 0, 18], [-2.86, 5600, .06, 1, 22]]) cl(...q); for (let k = this.clouds.length, n = this.small ? 14 : 24; k < n; k++) cl(-.6 + (k - 8) / (n - 8) * 3.1 + this.R() * .12, 3600 + this.R() * 2800, .045 + this.R() * this.R() * .2, k % 5, 14 + this.R() * 12);
  }
  // Everything that lives in the village only. The town has its own, see townfolk.js.
  settle() {
    const world = this.w, R = this.R, { W, D, top, seaOk, SEA } = world; this.folk = this.people(FOLK, ROADS);
    // chimneys: some smoke, some hold a resting gull
    const ch = world.props.filter(p => p.t === 'smoke'); this.smoke = ch.filter(p => p.on).slice(0, this.small ? 14 : 30).map(p => ({ ...p, r: R() })); const rest = ch.filter(p => !p.on && p.z > 200).slice(0, 60);
    const ring = [[190, 128, 330, 46], [196, 118, 330, 30], [205, 74, 440, 52], [222, 84, 430, 36], [150, 60, 390, 60], [200, 70, 520, 44], [250, 122, 380, 70], [330, 150, 240, 80], [120, 96, 250, 56]]; ring.slice(0, this.small ? 6 : 9).forEach(([x, y, z, r], i) => this.gulls.push({ x, y, z, r, a: R() * 6, s: (13 + R() * 6) / r * (i % 3 ? 1 : -1), f: R() * 9 }));
    for (let i = 0; i < 9 && rest.length; i++) { const p = rest.splice(R() * rest.length | 0, 1)[0]; this.perch.push({ x: p.x, y: p.y, z: p.z, yaw: R() * 6, up: 0, k: 0, r: R() }); }
    for (const [x, z] of [[176, 401], [200, 413], [228, 430], [247, 441]]) { const y = top[z * W + x]; if (y > 20 && y < 34) this.perch.push({ x: x + .5, y, z: z + .5, yaw: R() * 6, up: 0, k: 0, r: R() }); }
    this.cats = new Cats(world, R, (x, z, y) => this.floor(x, z, y), this.small ? 8 : 15);
    this.newTram(); this.sign = [STOP[0] + 27, this.floor(STOP[0] + 27, STOP[2] + 2.5, STOP[1]) ?? STOP[1], STOP[2] + 2.5]; // away from Sr. Alberto, so no post stands in the talk with him
    // butterflies over flowers, fireflies in the valley
    for (let k = 0; k < 9000 && this.fly.length < (this.small ? 8 : 18); k++) { const x = 60 + R() * 440 | 0, z = 20 + R() * 610 | 0, o = (z * W + x) * world.H; let y = top[z * W + x]; const m = world.vox[o + y]; if (m === M.FPINK || m === M.FYELLOW || m === M.BOUGAIN || m === M.FWHITE) this.fly.push({ x, y: y + 1.5, z, r: R() * 9, c: [[1, .95, .8], [1, .62, .25], [.62, .8, 1]][this.fly.length % 3] }); }
    const vr = curve(ROADS.find(r => r.n === 'valley road').p, 3); for (let k = 0; k < (this.small ? 14 : 34); k++) { const q = vr[R() * vr.length | 0], x = q[0] + (R() - .5) * 26, z = q[1] + (R() - .5) * 26; this.glow.push({ x, y: top[clamp(z | 0, 0, D - 1) * W + clamp(x | 0, 0, W - 1)] + 2 + R() * 4, z, r: R() * 9 }); }
    // rocks that throw spray, picked where deep water touches something high
    for (let k = 0; k < 40000 && this.rock.length < (this.small ? 22 : 52); k++) { const x = 40 + R() * 170 | 0, z = 60 + R() * 420 | 0, i = z * W + x; if (!seaOk[i] || top[i] > SEA - 2) continue; let n = 0, ax = 0, az = 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (top[i + a + c * W] > SEA + 1) { n++; ax -= a; az -= c; } if (n && !this.rock.some(r => hypot(r.x - x, r.z - z) < 7)) this.rock.push({ x: x + .5, z: z + .5, ax, az, p: 4.5 + R() * 5, t: R() * 9 }); }
    this.boats = [[34, 402, 'CLOTHB'], [6, 330, 'CLOTHR'], [-70, 470, 'CLOTHY']].map(([x, z, c], i) => ({ x, z, c, r: i * 2.1, px: x, yaw: i * 2.1 })); world.boats = this.boats; this.wheel = world.props.find(p => p.t === 'wheel');
    this.sky();
    this.tiles = world.spots.map((s, i) => ({ ...s, i, got: false, r: i * 1.3 })); this.empties = new Empties(world);
  }
  // People are solid: the walker stops at talking distance and slides round them, and never ends up inside anyone.
  apart(pl) {
    for (const f of this.folk) {
      const o = f.path ? 0 : .5, gap = () => hypot(pl.p[0] - f.x - o, pl.p[2] - f.z - o); let d = gap(); if (d >= ROOM || pl.p[1] - f.y > 7.4 || f.y - pl.p[1] > 5.5) continue;
      const nx = d > .01 ? (pl.p[0] - f.x - o) / d : sin(f.yaw), nz = d > .01 ? (pl.p[2] - f.z - o) / d : cos(f.yaw), e = ROOM - d, was = [...pl.p], into = pl.v[0] * nx + pl.v[2] * nz; if (into < 0) { pl.v[0] -= nx * into; pl.v[2] -= nz * into; }
      pl.move(0, nx * e); pl.move(2, nz * e); d = gap();
      if (d < ROOM - .05) { let best = [...pl.p], bd = d; for (const s of [1, -1]) { pl.p = [...was]; pl.move(0, -nz * s * e); pl.move(2, nx * s * e); if (gap() > bd) { bd = gap(); best = [...pl.p]; } } pl.p = best; if (bd < ROOM - .4 && this.free) { const q = hypot(this.free[0] - f.x - o, this.free[2] - f.z - o); if (q > bd && q < ROOM + 3) pl.p = [...this.free]; } }
    }
    this.free = [...pl.p];
  }
  // How far the ground stays walkable to one side of a lane.
  side(x, z, y, nx, nz) { let r = 0; for (; r < 9; r += .5) { const h = this.floor(x + nx * (r + .5), z + nz * (r + .5), round(y)); if (h === null || abs(h - y) > 1.6) break; } return r; }
  newTram() { this.tram = new Tram(this.w.track); }
  solid(x, y, z) { const { W, H, D, vox } = this.w; x = floor(x); y = floor(y); z = floor(z); return x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= H ? 0 : SOLID[vox[(z * W + x) * H + y]]; }
  floor(x, z, y) { for (let k = 0; k < 9; k++) { for (const s of [k, -k]) { const v = y + s; if (this.solid(x, v - 1, z) && !this.solid(x, v, z) && !this.solid(x, v + 2, z)) return floor(v); } } return null; }
  // Loose voxels: dust, splashes, sparks
  puff(m, x, y, z, v, o = {}) { if (this.parts.length >= this.cap) this.parts.shift(); this.parts.push({ m, x, y, z, vx: v[0], vy: v[1], vz: v[2], g: o.g ?? 40, l: 0, L: o.life ?? .6, s: o.s ?? .4, e: o.e ?? 0, r: this.R() * 6, w: (this.R() - .5) * (o.spin ?? 6), c: o.c, em: o.em || 0, d: o.d ?? 0 }); }
  burst(m, n, x, y, z, sp, o = {}) { const R = this.R; for (let k = 0; k < n; k++) { const a = R() * 6.28, q = sp * (.35 + R() * .65), u = o.up ?? 1; this.puff(m, x + (R() - .5) * (o.w ?? .8), y + R() * .4, z + (R() - .5) * (o.w ?? .8), [cos(a) * q, sp * u * (.5 + R() * .7), sin(a) * q], { ...o, s: (o.s ?? .4) * (.6 + R() * .7) }); } }
  update(dt, g) {
    const { pl, inp, cam, night, still } = g, t = this.t += dt, h = this.hero, { SEA } = this.w; this.ev.length = 0;
    // --- walker ---
    const run = pl.speed > 16, prev = floor(h.ph / PI); h.ph += pl.speed * dt * (run ? .74 : .86); h.amp = damp(h.amp, pl.ground ? clamp(pl.speed / 13, 0, 1) * (run ? .98 : .66) : .25, 12, dt); h.idle = pl.speed > .8 || !pl.ground ? 0 : h.idle + dt; h.land = damp(h.land, 0, 9, dt); h.wave = max(0, h.wave - dt);
    const wet = pl.surface(0) >= 0 && pl.p[1] < pl.surface(0) - .2, sf = pl.surface(this.wave || 0); if (pl.ground && pl.speed > 2 && floor(h.ph / PI) !== prev) { const m = pl.under(), W = pl.w; this.ev.push(['step', wet ? -1 : m, run]); if (wet) this.burst('foam', 6, pl.p[0], sf, pl.p[2], 5, { s: .2, g: 34, life: .5 }); else if (run && (m === M.PATH || m === M.SAND || m === M.GRASSDRY || m === M.SANDWET)) this.burst('smoke', 3, pl.p[0], pl.p[1], pl.p[2], 2.2, { s: .22, g: 4, life: .5, c: [.86, .7, .5] }); }
    if (pl.landed) { h.land = pl.landed; this.ev.push(['land', pl.under()]); this.burst('smoke', 9, pl.p[0], pl.p[1], pl.p[2], 4, { s: .22, g: 6, life: .45, up: .3, c: [.9, .82, .7] }); pl.landed = 0; } if (pl.jumped && !h.j) this.ev.push(['jump']); h.j = pl.jumped;
    if (wet && !h.wet && pl.v[1] < -8) { this.burst('foam', 40, pl.p[0], sf, pl.p[2], 11, { s: .28, g: 44, life: .9 }); this.ev.push(['splash']); } h.wet = wet;
    if (pl.water && pl.speed > 3 && this.R() < dt * 14) this.burst('foam', 1, pl.p[0] - sin(pl.yaw) * 1.6, sf, pl.p[2] - cos(pl.yaw) * 1.6, 3, { s: .34, g: 26, life: .5 });
    const who = this.talk && !still && inp.m < .2 ? this.talk : null, lk = wrap(PI - cam.yaw - pl.yaw); if (who) pl.yaw = turn(pl.yaw, atan2(who.x + (who.path ? 0 : .5) - pl.p[0], who.z + (who.path ? 0 : .5) - pl.p[2]), 5, dt); // stand face to face
    h.hy = damp(h.hy, who ? 0 : abs(lk) < 1.5 && !still && cam.near > .5 ? clamp(lk, -.95, .95) : h.idle > 4 ? sin(t * .5) * .6 : 0, 6, dt); h.hp = damp(h.hp, still || who || cam.near < .5 ? 0 : clamp(-cam.pitch * .35 - .1, -.35, .3), 5, dt);

    // --- villagers ---
    let best = null, bd = 9; for (const f of this.folk) {
      const dx = pl.p[0] - f.x, dz = pl.p[2] - f.z, q = hypot(dx, dz, (pl.p[1] - f.y) * 1.4), close = q < 8.5, lead = this.lead(f, dt, atan2(dx, dz), pl, cam); if (f.path && !close) { const sp = 4.4; f.k += f.dir * sp * dt; if (f.k <= 0 || f.k >= f.path.length - 2) { f.dir *= -1; f.k = clamp(f.k, 0, f.path.length - 2); } const i = floor(f.k), a = f.path[i], b = f.path[i + 1], x = lerp(a[0], b[0], f.k - i), z = lerp(a[1], b[1], f.k - i), y = this.floor(x, z, round(f.y)); f.yaw = turn(f.yaw, atan2(x - f.x, z - f.z), 7, dt); const off = f.off = damp(f.off || 0, 0, 1.2, dt); f.x = x + cos(atan2(b[0] - a[0], b[1] - a[1])) * off; f.z = z - sin(atan2(b[0] - a[0], b[1] - a[1])) * off; if (y !== null) f.y = damp(f.y, y, 14, dt); f.ph += sp * dt * 1.05; f.amp = damp(f.amp, .5, 6, dt); } else {
        let step = 0; if (f.path && !still && q < 5.8 && inp.m > .2) { // in a narrow lane they step aside to let the walker through
          const i = floor(f.k), a = f.path[i], b = f.path[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, cx = lerp(a[0], b[0], f.k - i), cz = lerp(a[1], b[1], f.k - i), s = (pl.p[0] - cx) * nx + (pl.p[2] - cz) * nz >= (f.off || 0) ? 1 : -1, mine = this.side(cx, cz, f.y, -nx * s, -nz * s), yours = this.side(cx, cz, f.y, nx * s, nz * s);
          const need = ROOM + 1.1 - yours, want = -s * clamp(max(need, ROOM + .4 - s * ((pl.p[0] - cx) * nx + (pl.p[2] - cz) * nz)), 0, max(0, mine - 1)), was = f.off || 0, off = damp(was, want, 5, dt); let k = f.k, X = cx + nx * off, Z = cz + nz * off;
          if (need > mine - .9) { k = clamp(f.k + (dx * (b[0] - a[0]) + dz * (b[1] - a[1]) > 0 ? -1 : 1) * 8 * dt, 0, f.path.length - 2.01); const j = floor(k), c = f.path[j], d = f.path[j + 1]; X += lerp(c[0], d[0], k - j) - cx; Z += lerp(c[1], d[1], k - j) - cz; } // no room at all: they walk ahead to a wider place
          const now = hypot(pl.p[0] - X, pl.p[2] - Z); if (now >= min(ROOM, hypot(dx, dz))) { step = hypot(X - f.x, Z - f.z); f.off = off; f.k = k; f.x = X; f.z = Z; const y = this.floor(X, Z, round(f.y)); if (y !== null) f.y = damp(f.y, y, 14, dt); } }
        f.ph += step * 1.2; f.amp = damp(f.amp, step > .01 ? .4 : 0, 9, dt); }
      if (close) { if (!f.near) { f.near = 1; f.zoom = !f.met; f.wave = 1.7; f.line = (f.line + 1) % f.say.length; this.ev.push(['hello', f.id]); } f.zoom ||= !!g.settles?.(f); f.hy = damp(f.hy, lead?.[1] ?? clamp(wrap(atan2(dx, dz) - f.yaw), -1.1, 1.1), 7, dt); f.yaw = turn(f.yaw, lead ? lead[0] : atan2(dx, dz), 4, dt); if (q < bd) { bd = q; best = f; } } else { if (q > 13) { f.near = 0; f.saying = null; } f.hy = damp(f.hy, f.path ? 0 : sin(t * .4 + f.i) * .5, 3, dt); if (!f.path) f.yaw = turn(f.yaw, f.yaw0, 2, dt); } f.wave = max(0, f.wave - dt);
    } this.talk = best; this.meet = best?.zoom ? best : null; // the camera only comes close until this person's word is learned, and as long as there is something to settle with them

    // --- animals ---
    this.tram.update(dt, still ? null : pl, this.ev); this.cats.update(dt, pl, this.ev, this.tram, this.folk, this.talk); if (!still) this.apart(pl); else this.free = null;
    for (const p of this.perch) { const q = hypot(pl.p[0] - p.x, pl.p[2] - p.z, (pl.p[1] - p.y) * .6); if (!p.up && q < 11) { p.up = 1; p.k = 0; p.a = atan2(p.x - pl.p[0], p.z - pl.p[2]); this.ev.push(['gull', p]); } if (p.up) { p.k += dt / 13; if (p.k >= 1) { if (q > 24) { p.up = 0; } else p.k = 1; } } }

    // --- spray where swell meets rock ---
    for (const r of this.rock) { r.t -= dt; if (r.t < 0) { r.t = r.p * (.7 + this.R() * .7); if (min(hypot(r.x - cam.eye[0], r.z - cam.eye[2]), hypot(r.x - pl.p[0], r.z - pl.p[2])) < 330) { const y = SEA + this.sea.height(r.x, r.z, t), n = this.small ? 6 : 18; for (let k = 0; k < n; k++) this.puff('foam', r.x + (this.R() - .5) * 4, y, r.z + (this.R() - .5) * 4, [r.ax * 4 + (this.R() - .5) * 7, 11 + this.R() * 15, r.az * 4 + (this.R() - .5) * 7], { g: 34, life: 1 + this.R() * .5, s: .2 + this.R() * .45 }); } } }
    for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.l += dt; if (p.l > p.L) { this.parts.splice(i, 1); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.d) { const k = Math.exp(-p.d * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.r += p.w * dt; }

    // --- tiles ---
    let got = -1, nd = 1e9; for (const s of this.tiles) { if (s.got) continue; const q = hypot(pl.p[0] - s.x, pl.p[1] + 1.5 - s.y - 1.5, pl.p[2] - s.z); if (q < nd) nd = q; if (q < 3.1 && !still) { s.got = true; got = s.i; this.burst('gold', 44, s.x, s.y + 3, s.z, 12, { s: .2, g: 26, life: 1.1, em: 1.4, up: 1.1 }); this.burst('petal', 26, s.x, s.y + 3, s.z, 8, { s: .2, g: 9, life: 1.6, d: 1.4, c: [.6, .8, 1.6] }); h.wave = 1.1; } } this.tileDist = nd; return got;
  }

  // Somebody shows the way: `at` is a list of places, [x, y, z] each, pointed at one after the other, the last one for as long as it lasts. null lets the arm sink.
  guide(f, at) { if (!at) { if (f.hint) f.hint.off = true; } else if (f.hint?.at !== at || f.hint.off) f.hint = { at, t: 0, n: -1, arms: f.hint?.arms || [[-.1, -1, 0], [.1, -1, 0]], s: 0, turn: 0, up: 0, w: 0 }; }
  // Which arm, how far the body turns away from the listener (at angle `to`), and how high the arm goes, so that it meets no wall and not the listener either, and can be seen: the arm nearer to the camera comes first. s is 1 for the arm on the side of growing angles.
  reach(f, X, Z, to, q, pl) {
    const g = f.hint; let best = 1e9; for (const s of [1, -1]) { let r = s * wrap(atan2(q[0] - X, q[2] - Z) - to); if (r < -.6) r += 2 * PI; for (const out of [clamp(r * .5, .12, 1.35), .12, .7, 1.35]) { const turn = wrap(s * (r - out)), yaw = to + turn, sx = X + s * 1.3 * cos(yaw), sz = Z - s * 1.3 * sin(yaw), a = atan2(q[0] - sx, q[2] - sz), el = clamp(atan2(q[1] - f.y - 3.4, hypot(q[0] - sx, q[2] - sz)), -.35, .2);
      for (const up of [0, .35, .7]) { let hit = 0; const e = min(el + up, 1); for (let d = .9; d < 2.5; d += .3) { const x = sx + sin(a) * cos(e) * d, y = f.y + 3.4 + sin(e) * d, z = sz + cos(a) * cos(e) * d; for (const h of [-.3, .3]) if (this.solid(x, y + h, z) || this.solid(x + cos(a) * h, y, z - sin(a) * h)) hit = max(hit, 6); const m = hypot(x - pl.p[0], z - pl.p[2]); if (m < 2.4 && y > pl.p[1] && y < pl.p[1] + 7.5) hit = max(hit, m < 1.9 ? 8 : 1.5); }
        let hid = 0; for (const d of [1.5, 2.5]) { const x = sx + sin(a) * cos(e) * d - X, z = sz + cos(a) * cos(e) * d - Z, low = 1 - clamp((sin(e) * d - .8) / 1.2, 0, 1), behind = (u, v, r) => u * g.see[0] + v * g.see[1] < 0 ? clamp(1 - abs(u * g.see[1] - v * g.see[0]) / r, 0, 1) : 0; hid += max(behind(x, z, 2) * low, behind(x + X - pl.p[0], z + Z - pl.p[2], 1.6)); } // forearm and hand behind their own body or behind the listener, seen from the camera
        const c = abs(turn) * .8 + up * 1.6 + hit + hid * 1.6 - (g.s === s ? .5 : 0) - s * (cos(yaw) * g.see[0] - sin(yaw) * g.see[1]) * .5; if (c < best) { best = c; g.next = [s, turn, up]; } } } }
    [g.s, g.turn, g.up] = g.next;
  }
  // Moves the arms of somebody who shows the way. Gives back where the body and the head turn to, or nothing when both are free again.
  lead(f, dt, to, pl, cam) {
    const g = f.hint; if (!g || !g.off && f.wave > .8) return null; /* first the hello */ const X = f.x + (f.path ? 0 : .5), Z = f.z + (f.path ? 0 : .5), k = 1 - Math.exp(-7 * dt), goal = [[-.1, -1, 0], [.1, -1, 0]]; if (f.wave > 0 && !g.t) g.arms[1] = [.67, .74, 0]; let r = null; f.wave = g.off ? f.wave : 0;
    if (!g.off) {
      g.t += dt; const n = min(g.at.length - 1, floor(g.t / 2.6)), q = g.at[n]; if (n !== g.n || (g.w -= dt) < 0) { if (n !== g.n) { g.n = n; g.t0 = g.t; const y = this.meet === f && cam.aim || cam.yaw; g.see = [-sin(y), cos(y)]; } g.w = .5; this.reach(f, X, Z, to, q, pl); }
      const s = g.s, sx = X + s * 1.3 * cos(f.yaw), sz = Z - s * 1.3 * sin(f.yaw), a = s * clamp(s * wrap(atan2(q[0] - sx, q[2] - sz) - f.yaw), -.3, 1.45), e = min(1, clamp(atan2(q[1] - f.y - 3.4, hypot(q[0] - sx, q[2] - sz)), -.35, .2) + g.up); if (abs(wrap(to + g.turn - f.yaw)) < .5) goal[s > 0 ? 1 : 0] = [sin(a) * cos(e), sin(e), cos(a) * cos(e)]; r = [to + g.turn, g.t - g.t0 < 1.3 ? clamp(wrap(atan2(q[0] - X, q[2] - Z) - f.yaw), -1.1, 1.1) : null]; // first they look there, then back at the listener
    }
    g.arms = g.arms.map((v, i) => { const o = v.map((c, j) => lerp(c, goal[i][j], k)), l = hypot(...o) || 1; return o.map(c => c / l); }); if (g.off && g.arms.every(v => v[1] < -.985)) f.hint = null; return r;
  }

  draw(b, g) {
    b.clear(g.org); const { pl, cam, night, still } = g, t = this.t, h = this.hero, eye = cam.eye, near = (x, z, r) => hypot(x - eye[0], z - eye[2]) < r || hypot(x - pl.p[0], z - pl.p[2]) < r; // the camera can be far behind the walker
    // walker
    const q = { x: pl.p[0], y: pl.vy, z: pl.p[2], yaw: pl.yaw, ph: h.ph, amp: h.amp, hy: h.hy, hp: h.hp, lean: clamp(pl.speed / 22, 0, 1) * .24 * (pl.ground ? 1 : .4), crouch: h.land * .55, br: h.amp < .1 ? sin(t * 2.1) * .035 : 0 };
    if (pl.water) { const mv = clamp(pl.speed / 7, 0, 1), sf = pl.surface(this.wave || 0); q.y = sf - 3.5 + mv * 2.2 + sin(t * 2.4) * .12; q.pitch = mv * 1.15; q.hp = -mv * .8; q.lean = 0; q.br = 0; q.amp = 0; q.legL = sin(t * 9) * .45; q.legR = -q.legL; q.armL = mv > .4 ? [t * 5.5 % 6.283, -.15] : [-.5 + sin(t * 3) * .3, -1.25]; /* front crawl: over the water to the front, back under it */ q.armR = mv > .4 ? [(t * 5.5 + PI) % 6.283, .15] : [-.5 - sin(t * 3) * .3, 1.25]; }
    else if (pl.air > .12) { const u = clamp(pl.v[1] / 20, -1, 1); q.armL = [-.4, -1.2 - u * .7]; q.armR = [-.4, 1.2 + u * .7]; q.legL = -.75; q.legR = .5; q.amp = 0; }
    else if (pl.carry) { q.armL = [-1.12, .06]; q.armR = [-1.12, -.06]; } else if (h.wave > 0) q.armR = [0, 2.5 + sin(t * 13) * .35]; else if (h.idle > 9) { q.armL = [.35, -.38]; q.armR = [.35, .38]; }
    if (g.cast) { const c = g.cast; Object.assign(q, c, { hy: c.hy || 0, amp: 0, armR: c.armR && [c.armR[0] + sin(t * 1.7) * .03, c.armR[1]], hr: (c.hr || 0) + sin(t * .9) * .03 }); } // a scene of the opening
    if (g.poster) person(b, 'hero', { ...g.poster, sky: 1, sad: 1, phone: 2, hy: sin(t * .35) * .16, hp: .13, hr: .13 + sin(t * .5) * .04, br: sin(t * 1.4) * .04, armL: [-2.78 + sin(t * .8) * .05, .04], armR: [-1.3, -.2] });
    if ((!g.poster || g.poster.left) && !g.ride && !g.first && (cam.cur === undefined || cam.fly || g.cast || cam.cur > 3.4)) person(b, 'hero', q);
    if (!this.tram.gone) person(b, 'guarda', { root: mul(this.tram.root(), mk(1.6 * this.tram.dir, 2.7, 10.3 * this.tram.dir, this.tram.dir > 0 ? 0 : PI, .84)), armL: [-.7, .1], armR: [-1.1 + sin(t * .7) * .1, -.25], hy: sin(t * .31) * .25, thin: !!g.riders });
    if (!still) for (const f of this.folk) { const help = g.helps?.(f.i); if ((!f.met || help) && f !== this.talk && !(this.meet && hypot(f.x - this.meet.x, f.z - this.meet.z) < 18) /* nobody calls into the talk of somebody else */ && near(f.x, f.z, help ? 400 : 260)) { const x = f.x + (f.path ? 0 : .5), z = f.z + (f.path ? 0 : .5); b.put('mark', mk(x, f.y + 7.6 + sin(t * 2.2 + f.i) * .3, z, atan2(eye[0] - x, eye[2] - z), clamp(cam.span / 62, .8, 2.4) * (help ? 1.35 : 1)), help ? [1.25, .92, .3] : null, 1.4, false); } }
    if (g.mark && !still) b.put('here', mk(g.mark[0], g.mark[1] + 15 + sin(t * 2) * .8, g.mark[2], t * 1.4, 3), null, 1.4, false);
    for (const f of this.folk) if (near(f.x, f.z, 230)) person(b, f.id, { x: f.x + (f.path ? 0 : .5), y: f.y, z: f.z + (f.path ? 0 : .5), yaw: f.yaw, ph: f.ph, amp: f.amp, hy: f.hy, br: sin(t * 1.8 + f.i) * .03, armL: f.hint ? limb(f.hint.arms[0]) : null, armR: f.arm || f.wave > 0 ? f.arm || [0, 2.4 + sin(t * 12) * .4] : f.hint ? limb(f.hint.arms[1]) : null });
    this.cats.draw(b, near); this.tram.draw(b); if (this.sign && near(this.sign[0], this.sign[2], 300)) b.put('stopSign', mk(...this.sign, PI));
    const gull = (x, y, z, yaw, roll, flap, s = 1.15) => { const root = mk(x, y, z, yaw, s, 0, roll); b.put('gullBody', root); if (flap === null) { b.put('gullWing', mul(root, mk(.25, .3, .1, 1.35, .72, 0, -.2))); b.put('gullWing', mul(root, mk(-.25, .3, .1, PI - 1.35, .72, 0, -.2))); return; } b.put('gullWing', mul(root, mk(.3, .35, 0, 0, 1, 0, flap))); b.put('gullWing', mul(root, mk(-.3, .35, 0, PI, 1, 0, flap))); };
    for (const u of this.gulls) { const a = u.a + t * u.s, x = u.x + cos(a) * u.r, z = u.z + sin(a) * u.r * .8, y = u.y + sin(t * .4 + u.f) * 7, dir = Math.sign(u.s), fl = max(0, sin(t * .7 + u.f)), yaw = atan2(-sin(a) * dir, cos(a) * .8 * dir); gull(x, y, z, yaw, dir * -.32, fl > .35 ? sin(t * 10 + u.f) * .6 * fl : .1 + sin(t * 1.3 + u.f) * .06); }
    for (const p of this.perch) { if (!near(p.x, p.z, 260)) continue; if (!p.up) { gull(p.x, p.y + .42, p.z, p.yaw + sin(t * .3 + p.r * 9) * .5, 0, null); continue; } const k = p.k, e = sin(k * PI), a = p.a + k * 6.8, r = e * 34, x = p.x + sin(a) * r, z = p.z + cos(a) * r, y = p.y + .4 + e * 24, k2 = min(1, k + .01), e2 = sin(k2 * PI), a2 = p.a + k2 * 6.8; gull(x, y, z, atan2(p.x + sin(a2) * e2 * 34 - x, p.z + cos(a2) * e2 * 34 - z), -.3 * e, sin(t * 14 + p.r * 5) * (k < .3 || k > .85 ? .75 : .2)); }
    if (night < .6) for (const f of this.fly) if (near(f.x, f.z, 90)) { const x = f.x + sin(t * .7 + f.r) * 3 + sin(t * 2.3 + f.r) * .8, z = f.z + cos(t * .6 + f.r * 2) * 3, y = f.y + 1 + sin(t * 1.9 + f.r) * .9, a = abs(sin(t * 15 + f.r)) * 1.2, w = t * .8 + f.r; const o = mk(x, y, z, w); b.put('cube', mul(o, mk(.17, 0, 0, 0, .34, 0, a, .05, .36)), f.c); b.put('cube', mul(o, mk(-.17, 0, 0, 0, .34, 0, -a, .05, .36)), f.c); }
    if (night > .35) for (const f of this.glow) if (near(f.x, f.z, 150)) { const k = max(0, sin(t * 1.1 + f.r * 3)); if (k > .1) b.put('gold', mk(f.x + sin(t * .5 + f.r) * 4, f.y + sin(t * .8 + f.r) * 1.4, f.z + cos(t * .4 + f.r) * 4, t, .16 + k * .1), [.9, 1.2, .5], 1.45, false); }
    for (const s of this.smoke) if (near(s.x, s.z, 420)) for (let k = 0; k < 14; k++) { const a = (t * .14 + k / 14 + s.r) % 1, w = 1 - ss(.6, 1, a), e = k * 2.4; b.put('smoke', mk(s.x + a * a * 9 + sin(a * 7 + s.r * 9) * .5 + cos(e) * a * 1.1, s.y + a * 11 + sin(e) * a * .6, s.z - a * 3 + sin(e * 1.7) * a, a * 3 + k, (.2 + a * .75) * w), null, 0, false); }
    if (this.wheel) b.put('wheel', mk(this.wheel.x, this.wheel.y, this.wheel.z, 0, 1, 0, -t * .7));
    for (const o of this.boats) { const y = this.w.SEA + this.sea.height(o.x, o.z, t), f = this.sea.height(o.x, o.z - 5, t) - this.sea.height(o.x, o.z + 5, t), s = this.sea.height(o.x + 3, o.z, t) - this.sea.height(o.x - 3, o.z, t); b.put('boat:' + o.c, mk(o.px = o.x + sin(t * .05 + o.r) * 6, y - .9, o.z, o.yaw = o.r + sin(t * .08 + o.r) * .4, 1, f * .06, s * .08)); }
    for (const c of this.clouds) { const a = c.a + t * .00045, o = b.cat[c.v].o; b.put(c.v, mk((g.org ? g.org[0] : 256) + cos(a) * c.d, c.y, (g.org ? g.org[2] : 320) + sin(a) * c.d, c.r - a, c.s), [0, o[0], o[2]], 2, false); }
    for (const p of this.parts) { const k = p.l / p.L, s = lerp(p.s, p.e, k * k); if (s > .02) b.put(p.m, mk(p.x, p.y, p.z, p.r, s, p.r * .7), p.c, p.em, false); }
    for (const s of this.tiles) if (!s.got && near(s.x, s.z, 260)) { b.put('tile', mk(s.x, s.y + 3 + sin(t * 1.8 + s.r) * .35, s.z, t * 1.5 + s.r, 1.2), null, 1.4); for (let k = 0; k < 5; k++) { const a = (t * .35 + k / 5) % 1, e = k * 2.4 + t * 1.2; b.put('gold', mk(s.x + cos(e) * 1.5, s.y + .5 + a * 11, s.z + sin(e) * 1.5, e, .22 * (1 - a)), null, 1.45, false); } }
    this.empties?.draw(b, near, t, still ? null : pl.p, eye, this.sign); g.riders?.draw(b, this.tram); g.street?.draw(b, this.tram); this.extra?.(b); return b.build();
  }
}
const round = Math.round;
