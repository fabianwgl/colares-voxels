// Everything that moves: the walker, the dog, villagers, cats, gulls, smoke, spray, clouds, boats and the loose tiles.
import { mk, mul } from './models.js';
import { slope } from './player.js';
import { SOLID, WATERY, M } from './materials.js';
import { ROADS, curve, rng } from './world.js';

const { sin, cos, PI, min, max, abs, floor, hypot, atan2 } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => atan2(sin(a), cos(a));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turn = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt)), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// Villagers. Lines are a Portuguese greeting with its meaning, or a hint about a tile.
const FOLK = [
  { id: 'man', x: 190, z: 401, yaw: -.7, say: [['O mar hoje está manso.', 'The sea is calm today.'], ['Vi um azulejo na borda da piscina.', 'I saw a tile on the far wall of the pool.']] },
  { id: 'lady', road: 'terrace lane', y: 79, say: [['Bom dia! Cuidado com os degraus.', 'Good day! Mind the steps.'], ['O vento levou os azulejos. Doze, contei eu.', 'The wind took the tiles. Twelve, I counted.']] },
  { id: 'girl', x: 374, z: 165, yaw: .5, say: [['Já subiste ao coreto?', 'Have you been up on the bandstand?'], ['Há um atrás da capela, também.', 'There is one by the chapel, too.']] },
  { id: 'surfer', x: 233, z: 484, yaw: -1.4, say: [['Boas ondas!', 'Good waves!'], ['Mais a sul, na areia, brilha qualquer coisa.', 'Something shines on the sand, further south.']] },
  { id: 'man', x: 440, z: 120, y: 117, yaw: -2.2, say: [['Estas vinhas crescem na areia.', 'These vines grow in sand.'], ['Do trilho da arriba vê-se tudo.', 'You can see it all from the cliff path.']] },
  { id: 'lady', x: 260, z: 374, yaw: .2, say: [['A azenha deu o nome à terra.', 'The water mill gave the village its name.'], ['Olha bem junto às mós.', 'Look closely around the millstones.']] },
  { id: 'girl', road: 'valley road', y: 77, say: [['Corre comigo até ao mar!', 'Race me to the sea!'], ['Ao pé da escola há um.', 'There is one near the school.']] },
  { id: 'man', road: 'plateau street', y: 114, say: [['Boa tarde!', 'Good afternoon!'], ['Na ponta, o pôr do sol é outro.', 'Sunset is something else from the tip.']] },
];

// Draws one jointed person. Angles in radians, forward is +z.
function person(b, id, q) {
  const amp = q.amp || 0, sw = sin(q.ph || 0) * amp, bob = abs(cos(q.ph || 0)) * amp * .26 + (q.br || 0), cr = q.crouch || 0, hip = 1.76 - cr;
  const root = mk(q.x, q.y, q.z, q.yaw, 1, q.pitch || 0, q.roll || 0), torso = mul(root, mk(0, hip + bob, 0, (q.twist || 0) - sw * .2, 1, q.lean || 0, 0, 1 - cr * .12, 1));
  b.put(id + 'Leg', mul(root, mk(-.45, hip + bob * .7, 0, 0, 1, q.legL ?? -sw, 0, hip / 1.76, 1))); b.put(id + 'Leg', mul(root, mk(.45, hip + bob * .7, 0, 0, 1, q.legR ?? sw, 0, hip / 1.76, 1)));
  b.put(id + 'Body', torso); b.put(id + 'Head', mul(torso, mk(0, 1.88, 0, q.hy || 0, 1, q.hp || 0, q.hr || 0)));
  const al = q.armL || [sw * .85, -.1 - amp * .08], ar = q.armR || [-sw * .85, .1 + amp * .08]; b.put(id + 'Arm', mul(torso, mk(-1.3, 1.62, 0, 0, 1, al[0], al[1]))); b.put(id + 'Arm', mul(torso, mk(1.3, 1.62, 0, 0, 1, ar[0], ar[1])));
}

export class Actors {
  constructor(world, sea, opt = {}) {
    this.w = world; this.sea = sea; this.small = !!opt.mobile; const R = this.R = rng(77), { W, D, top, seaOk, SEA } = world; this.parts = []; this.cap = this.small ? 160 : 900; this.t = 0; this.ev = [];
    this.trail = []; this.dog = { i: 0, x: 0, y: 0, z: 0, yaw: 0, ph: 0, sit: 0, sp: 0 }; this.hero = { hy: 0, hp: 0, land: 0, idle: 0, ph: 0, wave: 0, amp: 0, wet: 0 };
    this.folk = FOLK.map((f, i) => { const o = { ...f, i, ph: 0, amp: 0, hy: 0, near: 0, line: 0, wave: 0, k: 0, dir: 1 }; if (f.road) { const p = curve(ROADS.find(r => r.n === f.road).p, 1); o.path = p.slice(8, p.length - 8); o.k = o.path.length * R() | 0; [o.x, o.z] = o.path[o.k]; o.y = this.floor(o.x, o.z, o.path[o.k][2]); o.yaw = 0; } else o.y = this.floor(o.x + .5, o.z + .5, f.y || top[f.z * W + f.x]); return o; });
    // chimneys: some smoke, some hold a resting gull
    const ch = world.props.filter(p => p.t === 'smoke'); this.smoke = ch.filter(p => p.on).slice(0, this.small ? 14 : 30).map(p => ({ ...p, r: R() })); const rest = ch.filter(p => !p.on && p.z > 200).slice(0, 60);
    this.gulls = []; const ring = [[190, 128, 330, 46], [196, 118, 330, 30], [205, 74, 440, 52], [222, 84, 430, 36], [150, 60, 390, 60], [200, 70, 520, 44], [250, 122, 380, 70], [330, 150, 240, 80], [120, 96, 250, 56]]; ring.slice(0, this.small ? 6 : 9).forEach(([x, y, z, r], i) => this.gulls.push({ x, y, z, r, a: R() * 6, s: (13 + R() * 6) / r * (i % 3 ? 1 : -1), f: R() * 9 }));
    this.perch = []; for (let i = 0; i < 9 && rest.length; i++) { const p = rest.splice(R() * rest.length | 0, 1)[0]; this.perch.push({ x: p.x, y: p.y, z: p.z, yaw: R() * 6, up: 0, k: 0, r: R() }); }
    for (const [x, z] of [[176, 401], [200, 413], [228, 430], [247, 441]]) { const y = top[z * W + x]; if (y > 20 && y < 34) this.perch.push({ x: x + .5, y, z: z + .5, yaw: R() * 6, up: 0, k: 0, r: R() }); }
    this.cats = []; const hs = world.houses.filter(h => h.z > 180 && h.x < 420); for (let tries = 0; tries < 200 && this.cats.length < 9; tries++) { const h = hs[R() * hs.length | 0], x = h.x + 2 + R() * (h.w - 4), z = h.front === 'n' ? h.z - 1.5 : h.z + h.d + 1.5, y = this.floor(x, z, h.y); if (y === null || abs(y - h.y) > 2 || this.cats.some(c => hypot(c.x - x, c.z - z) < 40)) continue; this.cats.push({ x, y, z, yaw: h.front === 'n' ? PI : 0, id: 'cat' + 'ABC'[this.cats.length % 3], r: R() * 6 }); }
    // butterflies over flowers, fireflies in the valley
    this.fly = []; for (let k = 0; k < 9000 && this.fly.length < (this.small ? 8 : 18); k++) { const x = 60 + R() * 440 | 0, z = 20 + R() * 610 | 0, o = (z * W + x) * world.H; let y = top[z * W + x]; const m = world.vox[o + y]; if (m === M.FPINK || m === M.FYELLOW || m === M.BOUGAIN || m === M.FWHITE) this.fly.push({ x, y: y + 1.5, z, r: R() * 9, c: [[1, .95, .8], [1, .62, .25], [.62, .8, 1]][this.fly.length % 3] }); }
    this.glow = []; const vr = curve(ROADS.find(r => r.n === 'valley road').p, 3); for (let k = 0; k < (this.small ? 14 : 34); k++) { const q = vr[R() * vr.length | 0], x = q[0] + (R() - .5) * 26, z = q[1] + (R() - .5) * 26; this.glow.push({ x, y: top[clamp(z | 0, 0, D - 1) * W + clamp(x | 0, 0, W - 1)] + 2 + R() * 4, z, r: R() * 9 }); }
    // rocks that throw spray, picked where deep water touches something high
    this.rock = []; for (let k = 0; k < 40000 && this.rock.length < (this.small ? 22 : 52); k++) { const x = 40 + R() * 170 | 0, z = 60 + R() * 420 | 0, i = z * W + x; if (!seaOk[i] || top[i] > SEA - 2) continue; let n = 0, ax = 0, az = 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (top[i + a + c * W] > SEA + 1) { n++; ax -= a; az -= c; } if (n && !this.rock.some(r => hypot(r.x - x, r.z - z) < 7)) this.rock.push({ x: x + .5, z: z + .5, ax, az, p: 4.5 + R() * 5, t: R() * 9 }); }
    this.boats = [[34, 402, 'CLOTHB'], [6, 330, 'CLOTHR'], [-70, 470, 'CLOTHY']].map(([x, z, c], i) => ({ x, z, c, r: i * 2.1 })); this.wheel = world.props.find(p => p.t === 'wheel');
    // clouds circle slowly at a steady height: a few are placed for the lookout and for the sunset, the rest are scattered
    this.clouds = []; const cl = (a, d, el, v, s) => this.clouds.push({ a, d, y: Math.tan(el) * d, v: 'cloud' + v, s, r: R() * 6.28 }); for (const q of [[-2.02, 5600, .05, 2, 25], [-1.72, 6400, .035, 0, 22], [-1.2, 4300, .082, 1, 15], [-.96, 5200, .05, 4, 24], [-2.46, 4700, .075, 3, 18], [3.02, 6100, .04, 4, 27], [2.72, 5000, .075, 0, 18], [-2.86, 5600, .06, 1, 22]]) cl(...q); for (let k = this.clouds.length, n = this.small ? 14 : 24; k < n; k++) cl(-.6 + (k - 8) / (n - 8) * 3.1 + R() * .12, 3600 + R() * 2800, .045 + R() * R() * .2, k % 5, 14 + R() * 12);
    this.tiles = world.spots.map((s, i) => ({ ...s, i, got: false, r: i * 1.3 }));
  }
  solid(x, y, z) { const { W, H, D, vox } = this.w; x = floor(x); y = floor(y); z = floor(z); return x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= H ? 0 : SOLID[vox[(z * W + x) * H + y]]; }
  floor(x, z, y) { for (let k = 0; k < 9; k++) { for (const s of [k, -k]) { const v = y + s; if (this.solid(x, v - 1, z) && !this.solid(x, v, z) && !this.solid(x, v + 2, z)) return floor(v); } } return null; }
  // The dog trots next to the trail where there is room, so it never hides the walker's legs
  beside(d, x, y, z, dt) {
    const e = this.trail[min(floor(d.i) + 4, this.trail.length - 1)], l = hypot(e[0] - x, e[2] - z); if (l > .4) d.py = d.py === undefined ? atan2(e[0] - x, e[2] - z) : turn(d.py, atan2(e[0] - x, e[2] - z), 6, dt); const a = d.py || 0, ok = o => { const X = x + cos(a) * o, Z = z - sin(a) * o, f = this.floor(X, Z, round(y)); return f !== null && abs(f - y) < 1.6 && !this.solid(X + .7, f + .5, Z) && !this.solid(X - .7, f + .5, Z) && !this.solid(X, f + .5, Z + .7) && !this.solid(X, f + .5, Z - .7) ? f : null; };
    d.s ||= 1; let w = 0; for (const o of [2.9 * d.s, -2.9 * d.s, 1.7 * d.s, -1.7 * d.s]) if (ok(o) !== null && ok(o * .5) !== null) { w = o; break; } if (w) d.s = Math.sign(w); d.off = damp(d.off || 0, w, 4, dt); const f = ok(d.off); return f === null ? null : [x + cos(a) * d.off, z - sin(a) * d.off, f];
  }
  // Loose voxels: dust, splashes, sparks
  puff(m, x, y, z, v, o = {}) { if (this.parts.length >= this.cap) this.parts.shift(); this.parts.push({ m, x, y, z, vx: v[0], vy: v[1], vz: v[2], g: o.g ?? 40, l: 0, L: o.life ?? .6, s: o.s ?? .4, e: o.e ?? 0, r: this.R() * 6, w: (this.R() - .5) * (o.spin ?? 6), c: o.c, em: o.em || 0, d: o.d ?? 0 }); }
  burst(m, n, x, y, z, sp, o = {}) { const R = this.R; for (let k = 0; k < n; k++) { const a = R() * 6.28, q = sp * (.35 + R() * .65), u = o.up ?? 1; this.puff(m, x + (R() - .5) * (o.w ?? .8), y + R() * .4, z + (R() - .5) * (o.w ?? .8), [cos(a) * q, sp * u * (.5 + R() * .7), sin(a) * q], { ...o, s: (o.s ?? .4) * (.6 + R() * .7) }); } }
  place(pl) { // forget the old trail after a jump across the map
    this.trail = []; for (let k = 9; k >= 0; k--) this.trail.push([pl.p[0] - sin(pl.yaw) * k * .5, pl.p[1], pl.p[2] - cos(pl.yaw) * k * .5, 0]); const f = this.floor(this.trail[0][0], this.trail[0][2], pl.p[1]); if (f === null || abs(f - pl.p[1]) > 1.5) for (const q of this.trail) { q[0] = pl.p[0]; q[2] = pl.p[2]; } this.dog.i = 0; }

  update(dt, g) {
    const { pl, inp, cam, night, still } = g, t = this.t += dt, h = this.hero, d = this.dog, { SEA } = this.w; this.ev.length = 0; if (!this.trail.length) this.place(pl);
    // --- walker ---
    const run = pl.speed > 16, prev = floor(h.ph / PI); h.ph += pl.speed * dt * (run ? .74 : .86); h.amp = damp(h.amp, pl.ground ? clamp(pl.speed / 13, 0, 1) * (run ? .98 : .66) : .25, 12, dt); h.idle = pl.speed > .8 || !pl.ground ? 0 : h.idle + dt; h.land = damp(h.land, 0, 9, dt); h.wave = max(0, h.wave - dt);
    const wet = pl.surface(0) >= 0 && pl.p[1] < pl.surface(0) - .2, sf = pl.surface(this.wave || 0); if (pl.ground && pl.speed > 2 && floor(h.ph / PI) !== prev) { const m = pl.under(), W = pl.w; this.ev.push(['step', wet ? -1 : m, run]); if (wet) this.burst('foam', 6, pl.p[0], sf, pl.p[2], 5, { s: .2, g: 34, life: .5 }); else if (run && (m === M.PATH || m === M.SAND || m === M.GRASSDRY || m === M.SANDWET)) this.burst('smoke', 3, pl.p[0], pl.p[1], pl.p[2], 2.2, { s: .22, g: 4, life: .5, c: [.86, .7, .5] }); }
    if (pl.landed) { h.land = pl.landed; this.ev.push(['land', pl.under()]); this.burst('smoke', 9, pl.p[0], pl.p[1], pl.p[2], 4, { s: .22, g: 6, life: .45, up: .3, c: [.9, .82, .7] }); pl.landed = 0; } if (pl.jumped && !h.j) this.ev.push(['jump']); h.j = pl.jumped;
    if (wet && !h.wet && pl.v[1] < -8) { this.burst('foam', 40, pl.p[0], sf, pl.p[2], 11, { s: .28, g: 44, life: .9 }); this.ev.push(['splash']); } h.wet = wet;
    if (pl.water && pl.speed > 3 && this.R() < dt * 14) this.burst('foam', 1, pl.p[0] - sin(pl.yaw) * 1.6, sf, pl.p[2] - cos(pl.yaw) * 1.6, 3, { s: .34, g: 26, life: .5 });
    const lk = wrap(PI - cam.yaw - pl.yaw); h.hy = damp(h.hy, abs(lk) < 1.5 && !still ? clamp(lk, -.95, .95) : h.idle > 4 ? sin(t * .5) * .6 : 0, 6, dt); h.hp = damp(h.hp, still ? 0 : clamp(-cam.pitch * .35 - .1, -.35, .3), 5, dt);

    // --- dog: walks the walker's own trail, so it never gets stuck ---
    const tr = this.trail, last = tr[tr.length - 1]; if (hypot(pl.p[0] - last[0], pl.p[2] - last[2], (pl.p[1] - last[1]) * .5) > .6) { tr.push([pl.p[0], pl.water ? sf - 1.15 : pl.p[1], pl.p[2], pl.water]); if (tr.length > 260) { tr.shift(); d.i = max(0, d.i - 1); } }
    const gap = (tr.length - 1 - d.i) * .6, wantSp = clamp((gap - (pl.speed > 1 ? 4.6 : 3.6)) * 3.4, 0, 31); d.sp = damp(d.sp, wantSp, 10, dt); d.i = min(tr.length - 1.001, d.i + d.sp * dt / .6); if (d.sp < .4) d.sp = 0;
    { const i = floor(d.i), f = d.i - i, a = tr[i], b = tr[min(i + 1, tr.length - 1)], x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), z = lerp(a[2], b[2], f); if (d.sp > .5) { const e = tr[min(i + 3, tr.length - 1)]; d.yaw = turn(d.yaw, atan2(e[0] - x, e[2] - z), 10, dt); } else d.yaw = turn(d.yaw, atan2(pl.p[0] - x, pl.p[2] - z), 3, dt); d.x = x; d.z = z; const side = b[3] ? null : this.beside(d, x, y, z, dt); if (side) { d.x = side[0]; d.z = side[1]; } const fy = side ? side[2] : y; d.y = damp(d.y || fy, fy, 15, dt); if (abs(d.y - fy) > 4) d.y = fy; d.ph += d.sp * dt * 1.05; d.sit = damp(d.sit, d.sp < .5 && h.idle > 2 && !b[3] ? 1 : 0, 5, dt); d.swim = b[3]; }

    // --- villagers ---
    let best = null, bd = 9; for (const f of this.folk) {
      const dx = pl.p[0] - f.x, dz = pl.p[2] - f.z, q = hypot(dx, dz, (pl.p[1] - f.y) * 1.4), close = q < 8.5; if (f.path && !close) { const sp = 4.4; f.k += f.dir * sp * dt; if (f.k <= 0 || f.k >= f.path.length - 2) { f.dir *= -1; f.k = clamp(f.k, 0, f.path.length - 2); } const i = floor(f.k), a = f.path[i], b = f.path[i + 1], x = lerp(a[0], b[0], f.k - i), z = lerp(a[1], b[1], f.k - i), y = this.floor(x, z, round(f.y)); f.yaw = turn(f.yaw, atan2(x - f.x, z - f.z), 7, dt); f.x = x; f.z = z; if (y !== null) f.y = damp(f.y, y, 14, dt); f.ph += sp * dt * 1.05; f.amp = damp(f.amp, .5, 6, dt); } else f.amp = damp(f.amp, 0, 9, dt);
      if (close) { if (!f.near) { f.near = 1; f.wave = 1.7; f.line = (f.line + 1) % f.say.length; this.ev.push(['hello', f.id]); } f.hy = damp(f.hy, clamp(wrap(atan2(dx, dz) - f.yaw), -1.1, 1.1), 7, dt); if (f.path || abs(wrap(atan2(dx, dz) - f.yaw)) > 1) f.yaw = turn(f.yaw, atan2(dx, dz), 4, dt); if (q < bd) { bd = q; best = f; } } else { if (q > 13) f.near = 0; f.hy = damp(f.hy, f.path ? 0 : sin(t * .4 + f.i) * .5, 3, dt); if (!f.path) f.yaw = turn(f.yaw, FOLK[f.i].yaw, 2, dt); } f.wave = max(0, f.wave - dt);
    } this.talk = best;

    // --- animals ---
    for (const c of this.cats) { const q = hypot(pl.p[0] - c.x, pl.p[2] - c.z); if (q < 14 && abs(pl.p[1] - c.y) < 6) { c.yaw = turn(c.yaw, atan2(pl.p[0] - c.x, pl.p[2] - c.z), 3, dt); if (!c.n) { c.n = 1; this.ev.push(['meow', c]); } } else if (q > 26) c.n = 0; }
    for (const p of this.perch) { const q = hypot(pl.p[0] - p.x, pl.p[2] - p.z, (pl.p[1] - p.y) * .6); if (!p.up && q < 11) { p.up = 1; p.k = 0; p.a = atan2(p.x - pl.p[0], p.z - pl.p[2]); this.ev.push(['gull', p]); } if (p.up) { p.k += dt / 13; if (p.k >= 1) { if (q > 24) { p.up = 0; } else p.k = 1; } } }

    // --- spray where swell meets rock ---
    for (const r of this.rock) { r.t -= dt; if (r.t < 0) { r.t = r.p * (.7 + this.R() * .7); if (hypot(r.x - cam.eye[0], r.z - cam.eye[2]) < 330) { const y = SEA + this.sea.height(r.x, r.z, t), n = this.small ? 6 : 18; for (let k = 0; k < n; k++) this.puff('foam', r.x + (this.R() - .5) * 4, y, r.z + (this.R() - .5) * 4, [r.ax * 4 + (this.R() - .5) * 7, 11 + this.R() * 15, r.az * 4 + (this.R() - .5) * 7], { g: 34, life: 1 + this.R() * .5, s: .2 + this.R() * .45 }); } } }
    for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.l += dt; if (p.l > p.L) { this.parts.splice(i, 1); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.d) { const k = Math.exp(-p.d * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.r += p.w * dt; }

    // --- tiles ---
    let got = -1, nd = 1e9; for (const s of this.tiles) { if (s.got) continue; const q = hypot(pl.p[0] - s.x, pl.p[1] + 1.5 - s.y - 1.5, pl.p[2] - s.z); if (q < nd) nd = q; if (q < 3.1 && !still) { s.got = true; got = s.i; this.burst('gold', 44, s.x, s.y + 3, s.z, 12, { s: .2, g: 26, life: 1.1, em: 1.4, up: 1.1 }); this.burst('petal', 26, s.x, s.y + 3, s.z, 8, { s: .2, g: 9, life: 1.6, d: 1.4, c: [.6, .8, 1.6] }); h.wave = 1.1; } } this.tileDist = nd; return got;
  }

  draw(b, g) {
    b.clear(); const { pl, cam, night } = g, t = this.t, h = this.hero, d = this.dog, eye = cam.eye, near = (x, z, r) => hypot(x - eye[0], z - eye[2]) < r;
    // walker
    const q = { x: pl.p[0], y: pl.vy, z: pl.p[2], yaw: pl.yaw, ph: h.ph, amp: h.amp, hy: h.hy, hp: h.hp, lean: clamp(pl.speed / 22, 0, 1) * .24 * (pl.ground ? 1 : .4), crouch: h.land * .55, br: h.amp < .1 ? sin(t * 2.1) * .035 : 0 };
    if (pl.water) { const mv = clamp(pl.speed / 7, 0, 1), sf = pl.surface(this.wave || 0); q.y = sf - 3.5 + mv * 2.2 + sin(t * 2.4) * .12; q.pitch = mv * 1.15; q.hp = -mv * .8; q.lean = 0; q.br = 0; q.amp = 0; q.legL = sin(t * 9) * .45; q.legR = -q.legL; q.armL = mv > .4 ? [-t * 7 % 6.283, -.15] : [-.5 + sin(t * 3) * .3, -1.25]; q.armR = mv > .4 ? [(-t * 7 + PI) % 6.283, .15] : [-.5 - sin(t * 3) * .3, 1.25]; }
    else if (pl.air > .12) { const u = clamp(pl.v[1] / 20, -1, 1); q.armL = [-.4, -1.2 - u * .7]; q.armR = [-.4, 1.2 + u * .7]; q.legL = -.75; q.legR = .5; q.amp = 0; }
    else if (h.wave > 0) q.armR = [0, 2.5 + sin(t * 13) * .35]; else if (h.idle > 9) { q.armL = [.35, -.38]; q.armR = [.35, .38]; }
    if (cam.cur === undefined || cam.fly || cam.cur > 3.4) person(b, 'hero', q);
    // dog
    { const bob = abs(sin(d.ph)) * clamp(d.sp / 12, 0, 1) * .4, amp = clamp(d.sp / 14, 0, 1) * .8, s = d.sit, y = d.y + (d.swim ? 0 : 1 + (d.lift = lerp(d.lift || 0, slope(this.w, d.x, Math.round(d.y), d.z), .2))) + bob, root = mk(d.x, y, d.z, d.yaw, 1, -s * .55 + (d.sp > 14 ? sin(d.ph * 2) * .1 : 0)), pant = d.sp < .5 ? sin(t * 9) * .03 : 0; b.put('dogBody', root);
      b.put('dogHead', mul(root, mk(0, 1.02 + pant, 1.12, clamp(s ? sin(t * .8) * .35 : 0, -1, 1), 1, s * .5 + sin(d.ph) * amp * .1))); b.put('dogTail', mul(root, mk(0, .92, -1.05, sin(t * (d.sp < .5 ? 13 : 8)) * .55, 1, .15))); if (!d.swim) for (const [x, z, k] of [[-.38, .95, 0], [.38, .95, PI], [-.38, -.85, PI], [.38, -.85, 0]]) b.put('dogLeg', mul(mk(d.x, y, d.z, d.yaw), mk(x, z > 0 ? .12 + s * .5 : .12 - s * .42, z, 0, 1, z < 0 ? -s * 1.1 - sin(d.ph + k) * amp : -sin(d.ph + k) * amp))); }
    for (const f of this.folk) if (near(f.x, f.z, 230)) person(b, f.id, { x: f.x + (f.path ? 0 : .5), y: f.y, z: f.z + (f.path ? 0 : .5), yaw: f.yaw, ph: f.ph, amp: f.amp, hy: f.hy, br: sin(t * 1.8 + f.i) * .03, armR: f.wave > 0 ? [0, 2.4 + sin(t * 12) * .4] : null });
    for (const c of this.cats) if (near(c.x, c.z, 130)) b.put(c.id, mk(c.x, c.y, c.z, c.yaw, .92, 0, sin(t * 1.3 + c.r) * .03, .92 + sin(t * 2 + c.r) * .012));
    const gull = (x, y, z, yaw, roll, flap, s = 1.15) => { const root = mk(x, y, z, yaw, s, 0, roll); b.put('gullBody', root); if (flap === null) { b.put('gullWing', mul(root, mk(.25, .3, .1, 1.35, .72, 0, -.2))); b.put('gullWing', mul(root, mk(-.25, .3, .1, PI - 1.35, .72, 0, -.2))); return; } b.put('gullWing', mul(root, mk(.3, .35, 0, 0, 1, 0, flap))); b.put('gullWing', mul(root, mk(-.3, .35, 0, PI, 1, 0, flap))); };
    for (const u of this.gulls) { const a = u.a + t * u.s, x = u.x + cos(a) * u.r, z = u.z + sin(a) * u.r * .8, y = u.y + sin(t * .4 + u.f) * 7, dir = Math.sign(u.s), fl = max(0, sin(t * .7 + u.f)), yaw = atan2(-sin(a) * dir, cos(a) * .8 * dir); gull(x, y, z, yaw, dir * -.32, fl > .35 ? sin(t * 10 + u.f) * .6 * fl : .1 + sin(t * 1.3 + u.f) * .06); }
    for (const p of this.perch) { if (!near(p.x, p.z, 260)) continue; if (!p.up) { gull(p.x, p.y + .42, p.z, p.yaw + sin(t * .3 + p.r * 9) * .5, 0, null); continue; } const k = p.k, e = sin(k * PI), a = p.a + k * 6.8, r = e * 34, x = p.x + sin(a) * r, z = p.z + cos(a) * r, y = p.y + .4 + e * 24, k2 = min(1, k + .01), e2 = sin(k2 * PI), a2 = p.a + k2 * 6.8; gull(x, y, z, atan2(p.x + sin(a2) * e2 * 34 - x, p.z + cos(a2) * e2 * 34 - z), -.3 * e, sin(t * 14 + p.r * 5) * (k < .3 || k > .85 ? .75 : .2)); }
    if (night < .6) for (const f of this.fly) if (near(f.x, f.z, 90)) { const x = f.x + sin(t * .7 + f.r) * 3 + sin(t * 2.3 + f.r) * .8, z = f.z + cos(t * .6 + f.r * 2) * 3, y = f.y + 1 + sin(t * 1.9 + f.r) * .9, a = abs(sin(t * 15 + f.r)) * 1.2, w = t * .8 + f.r; const o = mk(x, y, z, w); b.put('cube', mul(o, mk(.17, 0, 0, 0, .34, 0, a, .05, .36)), f.c); b.put('cube', mul(o, mk(-.17, 0, 0, 0, .34, 0, -a, .05, .36)), f.c); }
    if (night > .35) for (const f of this.glow) if (near(f.x, f.z, 150)) { const k = max(0, sin(t * 1.1 + f.r * 3)); if (k > .1) b.put('gold', mk(f.x + sin(t * .5 + f.r) * 4, f.y + sin(t * .8 + f.r) * 1.4, f.z + cos(t * .4 + f.r) * 4, t, .16 + k * .1), [.9, 1.2, .5], 1.45, false); }
    for (const s of this.smoke) if (near(s.x, s.z, 420)) for (let k = 0; k < 14; k++) { const a = (t * .14 + k / 14 + s.r) % 1, w = 1 - ss(.6, 1, a), e = k * 2.4; b.put('smoke', mk(s.x + a * a * 9 + sin(a * 7 + s.r * 9) * .5 + cos(e) * a * 1.1, s.y + a * 11 + sin(e) * a * .6, s.z - a * 3 + sin(e * 1.7) * a, a * 3 + k, (.2 + a * .75) * w), null, 0, false); }
    if (this.wheel) b.put('wheel', mk(this.wheel.x, this.wheel.y, this.wheel.z, 0, 1, 0, -t * .7));
    for (const o of this.boats) { const y = this.w.SEA + this.sea.height(o.x, o.z, t), f = this.sea.height(o.x, o.z - 5, t) - this.sea.height(o.x, o.z + 5, t), s = this.sea.height(o.x + 3, o.z, t) - this.sea.height(o.x - 3, o.z, t); b.put('boat:' + o.c, mk(o.x + sin(t * .05 + o.r) * 6, y - .9, o.z, o.r + sin(t * .08 + o.r) * .4, 1, f * .06, s * .08)); }
    for (const c of this.clouds) { const a = c.a + t * .00045, o = b.cat[c.v].o; b.put(c.v, mk(256 + cos(a) * c.d, c.y, 320 + sin(a) * c.d, c.r - a, c.s), [0, o[0], o[2]], 2, false); }
    for (const p of this.parts) { const k = p.l / p.L, s = lerp(p.s, p.e, k * k); if (s > .02) b.put(p.m, mk(p.x, p.y, p.z, p.r, s, p.r * .7), p.c, p.em, false); }
    for (const s of this.tiles) if (!s.got && near(s.x, s.z, 260)) { b.put('tile', mk(s.x, s.y + 3 + sin(t * 1.8 + s.r) * .35, s.z, t * 1.5 + s.r, 1.2), null, 1.4); for (let k = 0; k < 5; k++) { const a = (t * .35 + k / 5) % 1, e = k * 2.4 + t * 1.2; b.put('gold', mk(s.x + cos(e) * 1.5, s.y + .5 + a * 11, s.z + sin(e) * 1.5, e, .22 * (1 - a)), null, 1.45, false); } }
    return b.build();
  }
}
const round = Math.round;
