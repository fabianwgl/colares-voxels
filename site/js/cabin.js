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
export class Cabin {
  constructor(x = 0, z = -7.9, look = 0) { this.x = x; this.z = z; this.vx = this.vz = 0; this.look = look; this.tilt = -.04; this.step = 0; this.seat = null; this.low = 0; this.fx = this.fz = 0; this.aim = null; this.reach = null; this.lean = this.leanZ = 0; } // look 0 faces the +z end of the car
  // Sit on a bench at [x, z], or stand up again into the aisle.
  sit(at) { this.seat = at; this.vx = this.vz = 0; if (at) this.aim = null; else this.up = 1; }
  // `inp` is what Input.read(PI - look) gives. Small steps keep the walker from passing through a bench at a low frame rate. `push` is how hard the car speeds up and turns, in m/s2: it sways the head.
  update(dt, inp, folk, push = [0, 0]) {
    if (inp.look[0] || inp.look[1]) this.aim = null; this.look -= inp.look[0]; this.tilt = clamp(this.tilt + inp.look[1], -1.2, 1.1); if (this.aim) { const e = Math.atan2(sin(this.aim[0] - this.look), cos(this.aim[0] - this.look)); this.look = damp(this.look, this.look + e, 5, dt); this.tilt = damp(this.tilt, this.aim[1], 5, dt); if (abs(e) < .01) this.aim = null; }
    this.fx = damp(this.fx, clamp(-push[0] * .05, -.16, .16), 2.6, dt); this.fz = damp(this.fz, clamp(-push[1] * .09, -.14, .14), 2.6, dt); this.low = damp(this.low, this.seat ? 1 : 0, 5, dt);
    const k = this.reach ? 4 : 3; this.lean = damp(this.lean, this.reach ? this.reach[0] - this.x : 0, k, dt); this.leanZ = damp(this.leanZ, this.reach ? this.reach[1] - this.z : 0, k, dt); // over to the window, for a talk with somebody outside
    if (this.seat) { this.x = damp(this.x, this.seat[0], 5, dt); this.z = damp(this.z, this.seat[1], 5, dt); if (inp.m > .6 && this.low > .9) this.sit(null); return; }
    if (this.up) { const z = this.z + (abs(this.x) > 1 ? 1.1 : 0); this.x = damp(this.x, 0, 6, dt); if (!free(this.x, this.z)) { this.z = damp(this.z, z, 4, dt); return; } this.up = 0; } // out of the bench first
    const sp = inp.run ? 8.5 : 5.6; this.vx = damp(this.vx, inp.x * sp, 12, dt); this.vz = damp(this.vz, inp.z * sp, 12, dt); const was = folk.filter(([x, z, r]) => hypot(this.x - x, this.z - z) >= r + R); // whoever came too close by himself does not hold the walker
    const n = max(1, Math.ceil(hypot(this.vx, this.vz) * dt / .2)); for (let k = 0; k < n; k++) { const x = this.x + this.vx * dt / n, z = this.z + this.vz * dt / n; if (free(x, this.z, was)) this.x = x; else this.vx = 0; if (free(this.x, z, was)) this.z = z; else this.vz = 0; } this.step += hypot(this.vx, this.vz) * dt;
  }
  // Eye, direction and up in the world, from the car's 3x4 matrix.
  pose(m, fy) {
    const p = [this.x + this.fx + this.lean, FLOOR + EYE - this.low * .85 + sin(this.step * 1.9) * .035, this.z + this.fz + this.leanZ], c = cos(this.tilt), d = [sin(this.look) * c, sin(this.tilt), cos(this.look) * c], a = this.fx * .16, u = [sin(a), cos(a), 0], turn = v => [0, 4, 8].map(r => m[r] * v[0] + m[r + 1] * v[1] + m[r + 2] * v[2]), dir = turn(d);
    return { eye: turn(p).map((v, i) => v + m[i * 4 + 3]), dir, up: turn(u), yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(clamp(dir[1], -1, 1)), fy, near: .1 };
  }
}
