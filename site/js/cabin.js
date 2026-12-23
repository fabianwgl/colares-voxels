// Walking inside the car while it moves. Everything here is measured from the middle of the car: x across, z along, in world voxels.
// The car's own matrix turns the result into the world, so bends, slopes and stops carry the walker along by themselves.
const { hypot, sin, cos, max, min, abs, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const FLOOR = 2.75, EYE = 5.1, R = .48; // height of the floor, of the eyes above it, and the walker's radius
const ROWS = [3, 21, 39, 57].map(v => v / 8), BOX = []; // benches and the two driver's stands, as in buildTram()
for (const s of [1, -1]) { for (const z of ROWS) for (const q of [1, -1]) BOX.push([min(q * 1.125, q * 3), min(s * z, s * (z + 1.125)), max(q * 1.125, q * 3), max(s * z, s * (z + 1.125))]); BOX.push([min(s * .37, s * 1.5), min(s * 11.4, s * 12.6), max(s * .37, s * 1.5), max(s * 11.4, s * 12.6)]); }
const nose = x => (104 - max(0, abs(x) * 8 - 9.5) * .82) / 8 - .3; // the rounded front of both platforms
// Is there room for the walker? `folk` are people as [x, z, radius].
export function free(x, z, folk = []) {
  const a = abs(z); if (abs(x) > (a < 8.75 ? 3.05 : 2.9) - R || a > nose(x) - R) return false; if (a > 8.5 - R && a < 8.75 + R && abs(x) > 1 - R * .9) return false; // walls, fronts, the two partitions with their openings
  for (const b of BOX) { const dx = x - clamp(x, b[0], b[2]), dz = z - clamp(z, b[1], b[3]); if (dx * dx + dz * dz < R * R) return false; } for (const [px, pz, r] of folk) if (hypot(x - px, z - pz) < r + R) return false; return true;
}
export class Cabin {
  constructor(x = -1.2, z = -10.4, look = 0) { this.x = x; this.z = z; this.vx = this.vz = 0; this.look = look; this.tilt = -.04; this.step = 0; } // look 0 faces the +z end of the car
  // `inp` is what Input.read(PI - look) gives. Small steps keep the walker from passing through a bench at a low frame rate.
  update(dt, inp, folk) {
    this.look -= inp.look[0]; this.tilt = clamp(this.tilt + inp.look[1], -1.2, 1.1); const sp = inp.run ? 8.5 : 5.6; this.vx = damp(this.vx, inp.x * sp, 12, dt); this.vz = damp(this.vz, inp.z * sp, 12, dt);
    const n = max(1, Math.ceil(hypot(this.vx, this.vz) * dt / .2)); for (let k = 0; k < n; k++) { const x = this.x + this.vx * dt / n, z = this.z + this.vz * dt / n; if (free(x, this.z, folk)) this.x = x; else this.vx = 0; if (free(this.x, z, folk)) this.z = z; else this.vz = 0; } this.step += hypot(this.vx, this.vz) * dt;
  }
  // Eye, direction and up in the world, from the car's 3x4 matrix.
  pose(m, fy) { const p = [this.x, FLOOR + EYE + sin(this.step * 1.9) * .035, this.z], c = cos(this.tilt), d = [sin(this.look) * c, sin(this.tilt), cos(this.look) * c], dir = [0, 4, 8].map(r => m[r] * d[0] + m[r + 1] * d[1] + m[r + 2] * d[2]); return { eye: [0, 4, 8].map(r => m[r] * p[0] + m[r + 1] * p[1] + m[r + 2] * p[2] + m[r + 3]), dir, up: [m[1], m[5], m[9]], yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(clamp(dir[1], -1, 1)), fy, near: .1 }; }
}
