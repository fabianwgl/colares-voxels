// Walking inside the car while it moves. Everything here is measured from the middle of the car: x across, z along, in world voxels.
// The car's own matrix turns the result into the world, so bends, slopes and stops carry the walker along by themselves.
import { ROWS } from './tram.js';

const { hypot, sin, cos, max, min, abs, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const FLOOR = 2.75, EYE = 5.1, R = .48; // height of the floor, of the eyes above it, and the walker's radius
const BOX = []; // benches, controllers and hand wheels, as in buildTram()
for (const s of [1, -1]) { for (const z of ROWS) for (const q of [1, -1]) BOX.push([min(q * 1.125, q * 3), min(s * z, s * (z + 1.125)), max(q * 1.125, q * 3), max(s * z, s * (z + 1.125))]); BOX.push([min(s * .37, s * 1.5), min(s * 11.4, s * 12.6), max(s * .37, s * 1.5), max(s * 11.4, s * 12.6)]); BOX.push([min(-s * .1, -s * 2.05), min(s * 11.2, s * 12.6), max(-s * .1, -s * 2.05), max(s * 11.2, s * 12.6)]); }
const nose = x => (104 - max(0, abs(x) * 8 - 9.5) * .82) / 8 - .3; // the rounded front of both platforms
// Is there room for the walker? `folk` are people as [x, z, radius].
export function free(x, z, folk = []) {
  const a = abs(z); if (abs(x) > (a < 8.75 ? 3.05 : 2.9) - R || a > nose(x) - R) return false; if (a > 8.5 - R && a < 8.75 + R && abs(x) > 1 - R * .9) return false; // walls, fronts, the two partitions with their openings
  for (const b of BOX) { const dx = x - clamp(x, b[0], b[2]), dz = z - clamp(z, b[1], b[3]); if (dx * dx + dz * dz < R * R) return false; } for (const [px, pz, r] of folk) if (hypot(x - px, z - pz) < r + R) return false; return true;
}
// Does the eye at [x, z] see a whole face at `f` = [x, z]? Not through a partition, except well inside its door, and past everybody else in `folk`, as [x, z].
export function sees(x, z, f, folk = []) {
  const dx = f[0] - x, dz = f[1] - z, l = hypot(dx, dz) || 1; for (const s of [-8.62, 8.62]) if ((z - s) * (f[1] - s) < 0) { const u = (s - z) / dz; if (abs(x + dx * u) + .75 * u > .95) return false; }
  for (const [a, b] of folk) { const u = clamp(((a - x) * dx + (b - z) * dz) / (l * l), 0, 1); if (hypot(x + dx * u - a, z + dz * u - b) < .5 + .6 * u) return false; } return true;
}
export class Cabin {
  constructor(x = 0, z = -7.9, look = 0) { this.x = x; this.z = z; this.vx = this.vz = 0; this.look = look; this.tilt = -.04; this.seat = null; this.low = 0; this.aim = null; this.reach = null; this.lean = this.leanZ = 0; } // look 0 faces the +z end of the car
  // Sit on a bench at [x, z], or stand up again into the aisle.
  sit(at) { this.seat = at; this.vx = this.vz = 0; if (at) this.aim = null; else this.up = 1; }
  // `inp` is what Input.read(PI - look) gives. Small steps keep the walker from passing through a bench at a low frame rate. The head neither sways nor bobs: a trembling car is no pleasure.
  update(dt, inp, folk) {
    if (inp.look[0] || inp.look[1]) this.aim = null; this.look -= inp.look[0]; this.tilt = clamp(this.tilt + inp.look[1], -1.2, 1.1); if (this.aim) { const e = Math.atan2(sin(this.aim[0] - this.look), cos(this.aim[0] - this.look)); if (this.calm) { this.look += e; this.tilt = this.aim[1]; } else { this.spin = damp(this.spin || 0, clamp(e * 4.5, -2.6, 2.6), 7, dt); this.look += this.spin * dt; this.tilt = damp(this.tilt, this.aim[1], 5, dt); } /* the head starts to turn gently and never whirls round */ if (abs(e) < .01 && abs(this.tilt - this.aim[1]) < .01) this.aim = null; }
    this.low = damp(this.low, this.seat && !this.reach ? 1 : 0, 5, dt); // a talk makes the one who sits rise a little, or the window sill hides the face outside
    if (!this.aim) this.spin = 0; const k = this.calm ? 60 : this.reach ? 4 : 3; this.lean = damp(this.lean, this.reach ? this.reach[0] - this.x : 0, k, dt); this.leanZ = damp(this.leanZ, this.reach ? this.reach[1] - this.z : 0, k, dt); // over to the window or to a free view of the face, for a talk
    if (this.seat) { this.x = damp(this.x, this.seat[0], 5, dt); this.z = damp(this.z, this.seat[1], 5, dt); if (inp.m > .6 && this.low > .9) this.sit(null); return; }
    if (this.up) { const z = this.z + (abs(this.x) > 1 ? 1.1 : 0); this.x = damp(this.x, 0, 6, dt); if (!free(this.x, this.z)) { this.z = damp(this.z, z, 4, dt); return; } this.up = 0; } // out of the bench first
    const sp = inp.run ? 8.5 : 5.6; this.vx = damp(this.vx, inp.x * sp, 12, dt); this.vz = damp(this.vz, inp.z * sp, 12, dt); const was = folk.filter(([x, z, r]) => hypot(this.x - x, this.z - z) >= r + R); // whoever came too close by himself does not hold the walker
    const n = max(1, Math.ceil(hypot(this.vx, this.vz) * dt / .2)); for (let k = 0; k < n; k++) { const x = this.x + this.vx * dt / n, z = this.z + this.vz * dt / n; if (free(x, this.z, was)) this.x = x; else this.vx = 0; if (free(this.x, z, was)) this.z = z; else this.vz = 0; }
  }
  // Eye, direction and up in the world, from the car's 3x4 matrix.
  pose(m, fy) {
    const p = [this.x + this.lean, FLOOR + EYE - this.low * .85, this.z + this.leanZ], c = cos(this.tilt), d = [sin(this.look) * c, sin(this.tilt), cos(this.look) * c], u = [0, 1, 0], turn = v => [0, 4, 8].map(r => m[r] * v[0] + m[r + 1] * v[1] + m[r + 2] * v[2]), dir = turn(d);
    return { eye: turn(p).map((v, i) => v + m[i * 4 + 3]), dir, up: turn(u), yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(clamp(dir[1], -1, 1)), fy, near: .1 };
  }
}
