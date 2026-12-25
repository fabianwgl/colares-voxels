// Who and what moves in Sintra: people, cats, pigeons and swifts, the train to Lisbon, and in Estefânia the tram that rests at the last stop.
import { Actors, person } from './actors.js';
import { Cats } from './cats.js';
import { mk, mul } from './models.js';
import { ROWS } from './tram.js';
import { BLOCK } from './player.js';
import { SOLID } from './materials.js';
import { TOWNFOLK, FOLK, RIDERS, STREET } from './words.js';
import { ROADS } from './sintraplan.js';
import { TERMINUS } from './estefaniaplan.js';
import { mainWay } from './sintra.js';
import { CAR, DOORS } from './sintramodels.js';
import { Empties, SPOTS } from './volta.js';

const { sin, cos, PI, min, max, abs, hypot, floor, atan2 } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const FIRST = FOLK.length + RIDERS.length + STREET.length; // the number of the first person of Sintra, see PEOPLE

// The tram has done its work for today. It answers everything the game asks a tram.
export class Rest {
  constructor() { [this.x, this.y, this.z, this.yaw] = TERMINUS; this.y += .3; this.dir = 1; this.s = this.v = 0; this.gone = false; this.here = false; this.rider = false; }
  root() { return mk(this.x, this.y, this.z, this.yaw); }
  door() { return null; } call() {} update() {}
  draw(b) { const r = this.root(); b.put('tram', r); b.put('tram', mul(r, mk(0, 0, 0, PI))); for (const u of ROWS) for (const z of [u, -u - 1.25]) { b.put('seatL', mul(r, mk(-3, 2.75, z))); b.put('seatR', mul(r, mk(1.125, 2.75, z))); } for (const e of [0, PI]) { const o = mul(r, mk(0, 0, 0, e)); b.put('tramSeats', mul(o, mk(1.98, 9.34, 8.48, PI)), null, 0, false); b.put('tramNo', mul(o, mk(-1.98, 9.34, 8.48, PI)), null, 0, false); } for (const s of [-1, 1]) b.put('tramName', mul(r, mk(s * 3.375, 36.5 * .125, 0, s * PI / 2))); }
}
// No tram and no train, but whoever asks for one gets an answer.
export const AWAY = { gone: true, here: false, rider: false, x: -9999, y: 0, z: -9999, yaw: 0, s: 0, v: 0, off: 0, dir: 1, door: () => null, call() {}, update() {}, draw() {}, reset() {}, leave() {}, lift() {} };
// Two carriages at platform one. They leave towards low z, into the tunnel.
export const TRACK = { x: 194.6, y: 66.25, z: [38, 38 + CAR + .6] };
export class Train {
  constructor(world) { this.w = world; this.off = 0; this.v = 0; this.open = 1; this.go = false; this.cells = null; this.stand(); world.wagon = (x, y, z) => !this.go && x > 189.6 && x < 199.6 && y > 65 && y < 78 && z > TRACK.z[0] - CAR / 2 - .5 && z < TRACK.z[1] + CAR / 2 + .5; } // the lens stays out of it
  // Solid while it stands: invisible voxels, taken away when it leaves.
  stand() { if (this.cells) return; const { W, H, vox } = this.w; this.cells = []; for (const c of TRACK.z) for (let z = floor(c - CAR / 2); z < c + CAR / 2; z++) for (let x = 190; x < 199; x++) for (let y = 66; y < 78; y++) { const i = (z * W + x) * H + y; if (!SOLID[vox[i]]) { vox[i] = BLOCK; this.cells.push(i); } } }
  lift() { for (const i of this.cells || []) this.w.vox[i] = 0; this.cells = null; }
  reset() { this.off = this.v = 0; this.open = 1; this.go = false; this.stand(); }
  leave() { this.go = true; }
  get gone() { return this.off > 190; }
  // The nearest open door on the platform, as [x, y, z].
  door(p) { if (this.go) return null; let best = null, bd = 1e9; for (const c of TRACK.z) for (const d of DOORS) { const q = hypot(p[2] - c - d, p[0] - 188); if (q < bd) { bd = q; best = [188, 69, c + d]; } } return best; }
  update(dt) { if (!this.go) return; this.open = max(0, this.open - dt / 1.6); if (this.open > 0) return; if (this.cells) this.lift(); this.v = min(34, this.v + 5 * dt); this.off = min(400, this.off + this.v * dt); }
  draw(b) {
    for (const [i, c] of TRACK.z.entries()) { const z = c - this.off; if (z < -CAR / 2 - 8) continue; const r = mk(TRACK.x, TRACK.y, z, i ? PI : 0); b.put(i ? 'trainCar' : 'trainCab', r); // inside the tunnel nobody sees it any more
      for (const d of DOORS) for (const s of [-1, 1]) for (const k of [-1, 1]) { const open = s < 0 ? this.open : 0; b.put('trainDoor', mk(TRACK.x + s * 4.42 + (s < 0 ? .25 : -.25), TRACK.y + 2.75, z + d + k * (1.12 + open * 2.1) - 1.125, 0)); } }
  }
}

export class TownActors extends Actors {
  // Who lives in this place: everybody of TOWNFOLK without `in` in the old town, the others in the place that `in` names. Their numbers stay the same everywhere.
  locals(roads) { const l = TOWNFOLK.flatMap((f, n) => (f.in || 'sintra') === this.w.name ? this.people([f], roads, FIRST + n) : []); for (const f of l) { f.line = -1; f.day = f.say; if (f.path && f.side) f.path = f.path.map((p, i, l) => { const q = l[min(i + 1, l.length - 1)], o = l[max(0, i - 1)], d = hypot(q[0] - o[0], q[1] - o[1]) || 1; return [p[0] - (q[1] - o[1]) / d * f.side, p[1] + (q[0] - o[0]) / d * f.side, p[2]]; }); } return l; }
  settle() {
    const world = this.w, R = this.R, { W, H, D, top } = world; this.walk = []; this.next = 0; this.folk = this.locals(ROADS);
    const ch = world.props.filter(p => p.t === 'smoke'); this.smoke = ch.filter(p => p.on).slice(0, this.small ? 8 : 16).map(p => ({ ...p, r: R() }));
    for (const [x, y, z, r] of [[60, 150, 340, 40], [150, 128, 480, 34], [230, 140, 430, 46], [110, 100, 160, 40]]) this.gulls.push({ x, y, z, r, a: R() * 6, s: (15 + R() * 6) / r * (R() < .5 ? 1 : -1), f: R() * 9 });
    this.cats = new Cats(world, R, (x, z, y) => this.floor(x, z, y), this.small ? 5 : 9); this.tram = { ...AWAY }; this.train = new Train(world); this.sign = null; this.empties = new Empties(world, SPOTS.sintra.empties);
    for (let k = 0; k < 9000 && this.fly.length < (this.small ? 6 : 14); k++) { const x = 60 + R() * 440 | 0, z = 20 + R() * 610 | 0, i = z * W + x, y = top[i], m = world.vox[i * H + y]; if (m && !SOLID[m]) this.fly.push({ x, y: y + 1.5, z, r: R() * 9, c: [[1, .95, .8], [1, .62, .25], [.62, .8, 1]][this.fly.length % 3] }); }
    for (let k = 0; k < 4000 && this.glow.length < (this.small ? 12 : 30); k++) { const x = 90 + R() * 240 | 0, z = 226 + R() * 90 | 0, i = z * W + x; if (world.lock[i]) continue; this.glow.push({ x, y: world.gh[i] + 2 + R() * 4, z, r: R() * 9 }); } this.sky();
  }
  newTram() {}
  // Somebody goes away through a passage. The world may be used once more, so the train takes its invisible voxels along.
  leave() { this.train.lift(); }
  block(t) { const { W, H, vox } = this.w, s = sin(t.yaw), c = cos(t.yaw); for (let z = floor(t.z - 13); z < t.z + 13; z++) for (let x = floor(t.x - 13); x < t.x + 13; x++) if (abs((x + .5 - t.x) * s + (z + .5 - t.z) * c) < 13.3 && abs((x + .5 - t.x) * c - (z + .5 - t.z) * s) < 3.7) for (let y = floor(t.y); y < t.y + 11; y++) { const i = (z * W + x) * H + y; if (!SOLID[vox[i]]) vox[i] = BLOCK; } }
  // Fausto shows with his arm what his words mean: up the street to the station, up to the sun, and down with it.
  point(f, dt, sun, pl) { f.point -= dt; const t = 6.4 - f.point, k = min(1, t * 2.5, max(0, f.point) * 2), road = t < 2.6; if (f.point <= 0) { f.arm = null; return; } let to = road ? .3 : atan2(sun[0], sun[2]); if (pl) { const me = atan2(pl.p[0] - f.x, pl.p[2] - f.z), off = atan2(sin(to - me), cos(to - me)); if (abs(off) < .6) to = me + (off < 0 ? -.6 : .6); } /* past the face of whoever listens */ const d = atan2(sin(to - f.yaw), cos(to - f.yaw)); f.yaw += d * min(1, dt * 7); f.hy = 0; f.arm = [-(road ? 1.5 : t < 4.4 ? 2.35 : 2.35 - (t - 4.4) * .9) * k, 0]; }
  // The later it gets, the more people walk to the station. They only pass by.
  crowd(dt, g) {
    const n = [0, 1, 2, 4, 6][g.stage | 0] || 0, { pl } = g; this.way ??= mainWay(1).filter(p => p[1] > 60 && p[1] < 500).map(p => [...p]); const W = this.way;
    if (this.walk.length < n && (this.wait = (this.wait || 0) - dt) < 0) { this.wait = 5 + this.R() * 8; const k = floor(this.R() * (W.length - 80)); if (hypot(W[k][0] - pl.p[0], W[k][1] - pl.p[2]) > 90) this.walk.push({ id: ['rui', 'andre', 'olivia', 'vasco', 'marta', 'paulo', 'fernanda', 'armando'][this.next = (this.next + 1 | 0) % 8], k, v: 8.5 + this.R() * 2.5 + ((g.stage | 0) > 3 && this.next % 4 === 0 ? 8 : 0), ph: 0, side: 2.4 + this.R() * 1.6, yaw: 0, in: 0 }); }
    for (const f of this.walk) { const end = f.k >= W.length - 3, p = W[min(floor(f.k), W.length - 2)], q = W[min(floor(f.k) + 1, W.length - 1)], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = f.k % 1; let x = p[0] + (q[0] - p[0]) * u - (q[1] - p[1]) / l * -f.side, z = p[1] + (q[1] - p[1]) * u + (q[0] - p[0]) / l * -f.side; if (end) { x += f.in; z = 60 + f.side - 2.4; }
      const me = hypot(x - pl.p[0], z - pl.p[2]), stop = me < 5.5 && me < (f.me ?? 99) + .01; f.me = me; f.go = clamp((f.go ?? 0) + (stop ? -4 : 2) * dt, 0, 1); const v = f.v * f.go; if (f.x !== undefined && v > .1) { const to = atan2(x - f.x, z - f.z), d = atan2(sin(to - f.yaw), cos(to - f.yaw)); f.yaw += d * min(1, dt * 6); } f.x = x; f.z = z; f.y = this.floor(x, z, Math.round(f.y ?? p[2])) ?? f.y ?? p[2]; f.ph += v * dt * .86; f.amp = min(.8, v / 14); if (end) f.in += v * dt; else f.k += v * dt / l; }
    this.walk = this.walk.filter(f => f.in < 30);
  }
  late(n) { if (n === (this.isLate || 0)) return; this.isLate = n; for (const f of this.folk) { const say = n > 1 && f.last || n && f.late || f.day; if (say === f.say) continue; f.say = say; f.line = f.near ? 0 : -1; /* whoever is speaking or stands close by goes on with a new sentence */ } }
  update(dt, g) { const k = super.update(dt, g); this.train.update(dt); if (!g.still) this.crowd(dt, g); for (const f of this.folk) if (f.point > 0) this.point(f, dt, g.sun || [-.35, .71, .61], g.pl); return k; }
  draw(b, g) { this.extra = x => { this.train.draw(x, g.stage > 2); if (g.boarder) person(x, 'hero', g.boarder); this.sights(x, g);
    for (const f of this.walk) if (hypot(f.x - g.pl.p[0], f.z - g.pl.p[2]) < 230) person(x, f.id, { x: f.x, y: f.y, z: f.z, yaw: f.yaw, ph: f.ph, amp: f.amp, hy: 0, br: 0 }); for (const p of g.things || []) x.put(p.n, mk(p.x, p.y + (p.hop ? sin(this.t * 2) * .3 : 0), p.z, p.turn ? this.t * 1.4 : p.r || 0, p.s || 1), p.tint || null, p.em || 0, false); }; return super.draw(b, g); }
  // What moves only here: the hands of the tower clock, and swifts around the chimneys of the palace.
  sights(x, g) {
    { const h = g.hour || 17, r = mk(154.125, 121.65, 480.125, 0); for (let f = 0; f < 4; f++) { const s = mul(r, mk(0, 0, 0, f * PI / 2)); x.put('hand1', mul(s, mk(0, 0, 4.5, 0, 1, 0, -h / 6 * PI))); x.put('hand2', mul(s, mk(0, 0, 4.58, 0, 1, 0, -(h % 1) * 2 * PI))); } } // the tower clock
    if (g.stage > 1 && g.stage < 4) for (let k = 0; k < (this.small ? 7 : 16); k++) { const a = this.t * (.55 + k % 5 * .06) * (k & 1 ? 1 : -1) + k * 1.7, R = 22 + k % 7 * 6, X = 54 + cos(a) * R + sin(this.t * .23 + k) * 14, Z = 340 + sin(a) * R * 1.2, Y = 146 + k % 6 * 4 + sin(this.t * .9 + k) * 5; x.put('swift', mk(X, Y, Z, -a + (k & 1 ? 0 : PI), 1, 0, (k & 1 ? .5 : -.5) + sin(this.t * 2 + k) * .3), null, 0, false); }
  }
}
