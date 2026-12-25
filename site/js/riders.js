// The people on the tram: they sit, look out, chat, get up at their stop and get off, while others get on. Sr. Vítor checks the ticket and calls out the stops.
// Everything inside is measured in the car, like the walker in cabin.js: x across (left is +), z along (forward is +).
import { mk, mul } from './models.js';
import { person, limb } from './actors.js';
import { Tram, ROWS } from './tram.js';
import { FLOOR, sees } from './cabin.js';
import { FOLK, RIDERS, LINES } from './words.js';

const { hypot, sin, cos, min, max, abs, sign, atan2, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ss = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const BENCH = [...ROWS.map(z => -z - 1.25).reverse(), ...ROWS]; // where the benches begin, from the back
const SIZE = { tiago: .54, lurdes: .64, cobrador: .78 }, big = r => SIZE[r.id] || .68, SEAT = .82, DOOR = 9.7, WALK = 5.4;
// Whoever speaks of something outside shows it with an arm: the line, and where the thing is, as [stop, how far after it, how far to the left of the rails]. Without a stop it lies beside the tram all along, a little ahead.
const said = (id, start) => { const r = RIDERS.find(q => q.id === id); return [...r.say, ...(r.night || [])].map(q => typeof q === 'string' ? q : q[2]).find(l => l.startsWith(start)); };
const SHOWS = new Map([[said('marta', 'Olhe o {mar}'), [null, 30, -160]], [said('marta', 'Ouve o {mar}'), [null, 30, -160]], [said('tiago', 'Olha, da {janela}'), [1, 0, -120]], [said('armando', 'Ali é a Adega'), [4, -212, 34]], [said('armando', 'O {rio} corre'), [6, 0, -30]]]);
export class Riders {
  constructor(track) { this.k = track; this.team = RIDERS; this.l = RIDERS.map((r, k) => ({ ...r, home: r.seat, i: FOLK.length + k, lines: r.say, say: [''], line: 0, hy: 0, ph: 0, amp: 0, wave: 0, sit: 1, yaw: 0, x: 0, z: 0, y: FLOOR })); this.boss = this.l.find(r => r.job); this.at = {}; this.talk = null; this.t = 0; }
  // The car as it stands at a stop: whoever waits there is placed from it.
  root(j) { return this.at[j] ||= Object.assign(Object.create(Tram.prototype), { k: this.k, roll: 0, v: 0 }).put(this.stops[j].s).root(); }
  get stops() { return this.k.stops; }
  // Does somebody get off here, or have they missed their stop?
  out(r, j) { return r.off <= j; }
  bench(r) { return [r.seat[1] * 1.85, BENCH[r.seat[0]] + SEAT]; }
  // Everybody in place for a tram at `s`. `team` are the people of this ride, see `cast` in street.js.
  reset(s, team = this.team) {
    this.team = team; this.roam = 14;    this.stop = -1; this.said = -1; this.last2 = 0; this.shout = 0; this.talk = null; this.t = 0; this.shown = s > this.k.stops[1].s; const stops = this.k.stops;
    for (const r of this.l) { r.here = team.some(q => q.id === r.id); r.seat = r.home; r.way = null; r.saying = null; r.near = 0; r.amp = 0; r.sit = +!r.job; r.yaw = 0; r.y = FLOOR; r.end = 0; if (r.job) { r.st = 'job'; r.asked = 0; r.x = 0; r.z = 7.6; r.yaw = PI; r.sit = 0; continue; } r.st = !r.here ? 'gone' : s < stops[r.on].s - 1 ? 'wait' : s < stops[r.off].s - 1 ? 'seat' : 'gone'; if (r.st === 'seat') [r.x, r.z] = this.bench(r); else if (r.st === 'wait') this.place(r); }
  }
  place(r) { const q = this.k.stops[r.on].side; r.x = q * 7.4; r.z = -DOOR + 3 + (r.i % 3) * 2.4; r.y = -1; r.yaw = -q * PI / 2; r.sit = 0; r.j = r.on; }
  get folk() { return this.l.filter(r => r.st === 'job' || r.way && abs(r.x) < 3.2).map(r => [r.x, r.z, .5]); }
  taken(b, side) { return this.l.some(r => r.seat && r.seat[0] === b && r.seat[1] === side && (r.st === 'seat' || r.st === 'in' || r.st === 'move')); }
  // Which end do they use? The one without the player, so that nobody has to squeeze past.
  door(r, z, car, side) { if (side < 0 && this.boss.z > 8.5) return -1; return car.z > z ? -1 : 1; }
  off(r, car, j, late) { const side = this.stops[j].side, e = this.door(r, r.z, car, side); r.st = 'out'; r.j = j; r.late = late; r.stuck = 0; r.way = [[0, BENCH[r.seat[0]] + 2.05], [0, e * DOOR], [side * 3.1, e * DOOR], [side * 7, e * DOOR], [side * (8.6 + r.i % 2), e * (DOOR - 2 - r.i % 3)]]; }
  // Is the player on this bench?
  sat(b, side, car) { return !!car.seat && abs(car.seat[1] - BENCH[b] - .8) < .5 && sign(car.seat[0]) === side; }
  // A bench that nobody has, and that nobody of this ride will look for.
  spare(r, car) { const l = []; for (let b = 0; b < BENCH.length; b++) for (const side of [1, -1]) if (!this.taken(b, side) && !this.sat(b, side, car) && !this.l.some(q => q !== r && q.here && q.home && q.home[0] === b && q.home[1] === side && q.st === 'wait')) l.push([b, side]); return l[Math.random() * l.length | 0]; }
  // Up and over to another window while the tram runs.
  move(r, car) { const to = this.spare(r, car); if (!to) return; const z = BENCH[r.seat[0]] + 2.05; r.seat = to; r.st = 'move'; r.late = 0; r.stuck = 0; r.way = [[0, z], [0, BENCH[to[0]] + 2.05], this.bench(r)]; }
  on(r, car, j, late) { if (this.sat(...r.seat, car)) r.seat = this.spare(r, car) || r.seat; const side = this.k.stops[j].side, [x, z] = this.bench(r), e = this.door(r, z, car, side); r.st = 'in'; r.late = late; r.stuck = 0; r.way = [[side * 7, e * DOOR], [side * 3.1, e * DOOR], [0, e * DOOR], [0, BENCH[r.seat[0]] + 2.05], [x, z]]; }
  walk(r, dt, car) {
    if ((r.late -= dt) > 0) return; r.sit = damp(r.sit, 0, 7, dt); if (r.sit > .35) return; const [tx, tz] = r.way[0], dx = tx - r.x, dz = tz - r.z, l = hypot(dx, dz), d = min(l, WALK * dt), nx = r.x + (l ? dx / l * d : 0), nz = r.z + (l ? dz / l * d : 0), gap = hypot(nx - car.x, nz - car.z);
    if (abs(r.x) < 3.2 && r.stuck < 4 && gap < 1.25 && gap < hypot(r.x - car.x, r.z - car.z)) { r.stuck += dt; r.amp = damp(r.amp, 0, 9, dt); return; } // the player stands in the way: wait a little, then squeeze past
    r.x = nx; r.z = nz; r.ph += d * 1.15; r.amp = damp(r.amp, .5, 9, dt); r.y = FLOOR - (FLOOR + 1) * ss((abs(r.x) - 3) / 2); if (l > .3) r.yaw += wrap(atan2(dx, dz) - r.yaw) * (1 - Math.exp(-9 * dt)); if (l < .12) { r.way.shift(); if (!r.way.length) { r.way = null; if (r.st === 'in' || r.st === 'move') { r.st = 'seat'; } else { r.st = 'left'; r.end = 1; } } }
  }
  // Sr. Vítor: along the aisle first, then to the side.
  go(r, x, z, dt) { const far = abs(z - r.z) > .3, tx = far ? 0 : x, dx = tx - r.x, dz = far && abs(r.x) > .25 ? 0 : z - r.z, l = hypot(dx, dz), d = min(l, 4.6 * dt); if (l < .05) { r.amp = damp(r.amp, 0, 9, dt); return true; } r.x += dx / l * d; r.z += dz / l * d; r.ph += d * 1.15; r.amp = damp(r.amp, .45, 9, dt); if (l > .2) r.yaw += wrap(atan2(dx, dz) - r.yaw) * (1 - Math.exp(-8 * dt)); return false; }
  // One frame. `keep` is somebody in a conversation; `day` is 0 to 3.
  update(dt, tram, car, day, keep, ev) {
    this.t += dt; this.kept = keep; const { stops } = this.k, B = this.boss, stand = tram.v === 0 && tram.at && abs(tram.at.s - tram.s) < .1, j = stand ? this.stops.indexOf(tram.at) : -1; let leg = 0; while (leg < stops.length - 2 && stops[leg + 1].s <= tram.s + 1) leg++; const way = leg + clamp((tram.s - stops[leg].s) / (stops[leg + 1].s - stops[leg].s), 0, .999); // 2.5 is halfway between the second and the third stop
    this.leg = leg;
    if (j > 0 && j !== this.stop) { this.stop = j; let late = .8; for (const r of this.l) if ((r.st === 'seat' || r.st === 'move') && this.out(r, j) && r !== keep) { this.off(r, car, j, late); late += .9; } for (const r of this.l) if (r.st === 'wait' && r.on === j) { this.on(r, car, j, late); late += .9; } } else if (j > 0) for (const r of this.l) if (r.st === 'seat' && this.out(r, j) && r !== keep) this.off(r, car, j, .3); // whoever was held up by a talk leaves right after it, or at the next stop
    for (const r of this.l) { if (r.way) this.walk(r, dt, car); else { if (r.st === 'seat') { const [x, z] = this.bench(r); r.x = damp(r.x, x, 8, dt); r.z = damp(r.z, z, 8, dt); r.yaw += wrap(-r.yaw) * (1 - Math.exp(-8 * dt)); r.sit = damp(r.sit, 1, 5, dt); r.y = FLOOR; } if (!r.job) r.amp = damp(r.amp, 0, 8, dt); } r.wave = max(0, r.wave - dt); }
    tram.hold = this.l.some(r => r.way && r.st !== 'move' && (r.st === 'in' || abs(r.x) < 6));
    if (tram.v > 8 && !keep && (this.roam -= dt) < 0) { this.roam = 16 + Math.random() * 14; let n = leg + 1; while (n < stops.length - 1 && !stops[n].wait) n++; const l = this.l.filter(r => r.st === 'seat' && r.id !== 'nunes' && r.id !== 'lurdes' && hypot(r.x - car.x, r.z - car.z) > 3); if (stops[n].s - tram.s > 240 && l.length) this.move(l[Math.random() * l.length | 0], car); } // somebody wants to see the other side
    // the conductor: first the ticket, then his place on the platform of his side of the car
    const want = !this.shown && tram.v > 3 && this.t > 5, front = B.z > car.z; if (keep === B) B.amp = damp(B.amp, 0, 9, dt); else if (want) { const z = clamp(car.z + (front ? 3.3 : -3.3), -9.6, 9.6); if (this.go(B, 0, z, dt) || abs(B.z - car.z) < 3.6) { if (!B.asked) { B.asked = 1; B.saying = LINES.check; this.shout = 7; } } } else { const home = car.z < -7.5 ? 10.2 : -10.2, shut = abs(car.x) < 1.2 && (car.z - B.z) * (home - car.z) > 0 || keep && (keep.z - B.z) * (home - keep.z) > 0; this.go(B, -2.2, shut ? (front ? 10.2 : -10.2) : home, dt); } // his place is the platform where the player is not, and he never walks through a talk
    if (tram.v > 6 && this.said !== leg && !(want && B.asked) && keep !== B) { this.said = leg; let n = leg + 1; while (n < stops.length - 1 && !stops[n].wait) n++; if (this.last2 !== n) { this.last2 = n; B.saying = n === stops.length - 1 ? '{Próxima|próxima} {paragem}: Sintra, a última.' : LINES.next + stops[n].name + '.'; this.shout = 6; } } if (tram.done && B.end !== 1) { B.end = 1; B.saying = LINES.end; this.shout = 8; }
    // who is close, and in view
    const L = car.look, near = r => { const dx = r.x - car.x, dz = r.z - car.z, d = hypot(dx, dz); return r === keep ? d - 3 : (r.st === 'seat' || r.st === 'job') && d < (r.job ? 4 : 3.4) && (dx * sin(L) + dz * cos(L)) / (d || 1) > .45 ? d : 99; }; let best = null, bd = 98; for (const r of this.l) { const d = near(r); if (d < bd) { bd = d; best = r; } }
    for (const r of this.l) { const dx = car.x - r.x, dz = car.z - r.z, d = hypot(dx, dz), me = r === best, lx = r === keep ? car.lean : 0, lz = r === keep ? car.leanZ : 0; if (me) { if (!r.near) { r.near = 1; r.wave = r.st === 'job' ? 1.2 : 1.5; r.turn = 0; ev.push(['hello', FOLK[r.i % 5].id]); this.pick(r, way, day); } else if ((r.turn += dt) > 8 && keep !== r && !r.saying) { r.turn = 0; this.pick(r, way, day); } } else if (d > 5) { if (r.near && !r.job) r.saying = null; r.near = 0; }
      const see = clamp(wrap(atan2(dx + lx, dz + lz) - r.yaw), -1.25, 1.25); r.hy = damp(r.hy, me || d < 2.4 && !r.way ? see : r.way ? 0 : r.seat ? r.seat[1] * (.45 + .5 * sin(this.t * .23 + r.i * 2)) : sin(this.t * .4) * .5, 4, dt); this.shows(r, dt, tram); }
    this.shout = max(0, this.shout - dt); if (this.shout <= 0 && B.saying && B.saying !== LINES.check && keep !== B) B.saying = null; if (!this.shown && this.shout <= 0 && B.asked && best === B) B.saying = LINES.check; this.talk = best && !(this.shout > 0 && best !== B && !keep) ? best : this.shout > 0 ? B : null; this.close = best;
  }
  pick(r, way, day) { const pool = (day === 3 && r.night || r.lines).filter(q => typeof q === 'string' || way >= q[0] && way < q[1]).map(q => typeof q === 'string' ? q : q[2]); r.say = [pool[r.turns = ((r.turns ?? -1) + 1) % pool.length]]; }
  // From where in the car the face of `r` is seen well: far enough away, never from behind, and with nothing in between. Best from the aisle in front; on the last bench the partition stands there, so from the other side of the car.
  view(r, car) {
    const dx = car.x - r.x, dz = car.z - r.z, d = hypot(dx, dz), f = [r.x, r.z], folk = this.l.filter(q => q !== r && (q.st === 'seat' || q.st === 'job' || q.way && abs(q.x) < 3.2)).map(q => [q.x, q.z]), ok = ([x, z]) => sees(x, z, f, folk);
    if (r.st === 'job') { const k = max(d, 3.4) / (d || 1), l = [d < .1 ? [0, r.z + 3.4] : [clamp(r.x + dx * k, -1.2, 1.2), clamp(r.z + dz * k, -11, 11)], [-(sign(r.x) || 1) * 1.2, r.z * .93], [0, r.z + 3.4], [0, r.z - 3.4]].filter(q => abs(q[1]) <= 11); return l.find(ok) || l[0]; }
    if (dz > 1.4 && d > 3.1 && abs(car.x) < 1 && ok([car.x, car.z])) return [car.x, car.z]; const s = sign(r.x) || 1, l = [[0, r.z + 2.8], [-s * .5, r.z + 2.4], [-s * 1.3, r.z + .8], [-s * 1.3, r.z + 1.6], [0, r.z + 3.4]].filter(q => abs(abs(q[1]) - 8.62) > .6); return l.find(ok) || l[0];
  }
  // The middle of the face is this far below the point over the hat.
  chin(r) { return 1.9 * big(r) + .15; }
  // The arm of somebody who shows something outside. It rises after the hello and sinks when the line changes, and it stays inside the car: close to the wall it points past the window frame, and the head turns the rest of the way.
  shows(r, dt, tram) {
    const l = r.near && r.wave <= .3 && r.sit > .95 && !r.way && SHOWS.get(r.saying || r.say[0]), k = 1 - Math.exp(-7 * dt), p = r.arm ||= { v: [0, -1, .1], s: 1, on: 0, hy: 0 }; p.on = l ? 1 : max(0, p.on - dt * 1.5); let to = [0, -1, .1], hy = 0;
    if (l) {
      const n = this.k.n - 2, i = clamp(Math.round((l[0] === null ? tram.s : this.stops[l[0]].s) + l[1]), 0, n), [a, b] = this.k.p[i], [c, d] = this.k.p[i + 1], q = hypot(c - a, d - b) || 1, x = a + (d - b) / q * l[2] - tram.x, z = b - (c - a) / q * l[2] - tram.z, w = tram.yaw, X = x * cos(w) - z * sin(w) - r.x, Z = x * sin(w) + z * cos(w) - r.z, me = wrap(atan2(X, Z) - r.yaw); p.s = me > 0 ? 1 : -1;
      const side = p.s * cos(r.yaw) > 0 ? 1 : -1, room = (3.15 - side * r.x) / (2.6 * big(r) / .68) - .5, far = Math.asin(clamp(room, .3, 1)), e = .12; const m = p.s * min(abs(me), side === sign(sin(me + r.yaw)) ? far : 1.35); to = [sin(m) * cos(e), sin(e), cos(m) * cos(e)]; hy = clamp(me, -1, 1);
    }
    const v = p.v.map((o, j) => o + (to[j] - o) * k), h = hypot(...v) || 1; p.v = v.map(o => o / h); p.hy = damp(p.hy, hy, 5, dt); p.t = l ? (p.t || 0) + dt : 0;
  }
  // Head of somebody in the world, for the speech bubble.
  head(r, root) { const y = r.y + 6.5 * big(r) - (1.76 * big(r) - 1.34) * r.sit + .15; return [0, 4, 8].map(k => root[k] * r.x + root[k + 1] * y + root[k + 2] * r.z + root[k + 3]); }
  draw(b, tram, car) {
    const t = this.t, { stops } = this.k, root = tram.root();
    for (const r of this.l) {
      const inside = r.st === 'seat' || r.st === 'job' || r.way; if (r.st === 'gone' || !inside && abs(this.stops[r.j].s - tram.s) > 330) continue; const s = big(r), k = ss(r.sit), nap = r.id === 'nunes' && !r.near ? k : 0, up = .02 * k;
      const q = { thin: r !== this.kept, root: mul(inside ? root : this.root(r.j), mk(r.x, r.y - (1.76 * s - 1.34) * k + up, r.z, r.yaw, s)), ph: r.ph, amp: r.amp * (1 - k), hy: r.hy * (1 - nap), hp: nap * (.42 + sin(t * 1.1) * .05), br: sin(t * 1.7 + r.i) * .03, lean: r.sit > .02 && r.sit < .98 ? sin(k * PI) * .5 : 0 };
      if (k > .05) { q.legL = q.legR = -1.42 * k; q.armL = [-.62 * k, .12]; q.armR = [-.62 * k, -.12]; } if (r.wave > 0 && !r.way) q.armR = [0, 2.3 + sin(t * 12) * .35]; else if (r.job && r.amp < .1) q.armL = [-1.1, .5]; if (r.arm?.on > 0) { q[r.arm.s > 0 ? 'armR' : 'armL'] = limb(r.arm.v); if (r.arm.t > 0 && r.arm.t < 1.6) q.hy = r.arm.hy; } person(b, r.id, q);
    }
  }
}
