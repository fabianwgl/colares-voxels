// Light presets, prop placement, instance batches and the shore map the sea shader reads.
import { dressTrack } from './tram.js';
import { mk } from './models.js';
import { coastX, footX } from './land.js';
import { place } from './evening.js';

// ---------- time of day ----------
export const TIMES = {
  morning: { sunDir: [.72, .46, .5], sunc: [3.3, 2.65, 1.85], zen: [.3, .58, 1.1], hor: [1.36, 1.2, 1.06], gnd: [.13, .16, .17], glow: [1, .78, .52], glowK: .75, haze: .00042, lamp: 0, stars: 0, night: 0, exposure: .43, cloud: .5, tint: [1.02, 1, .97] },
  afternoon: { sunDir: [-.72, .52, .46], sunc: [4.7, 3.75, 2.55], zen: [.05, .34, 1.02], hor: [.82, 1.06, 1.26], gnd: [.12, .17, .19], glow: [1, .84, .58], glowK: .55, haze: .00026, lamp: 0, stars: 0, night: 0, exposure: .44, cloud: .42, tint: [1.02, 1, .97] },
  sunset: { sunDir: [-.93, .17, .32], sunc: [4.6, 2.05, .78], zen: [.17, .25, .56], hor: [1.12, .58, .33], gnd: [.13, .11, .15], glow: [1.5, .62, .22], glowK: 1.15, haze: .0005, lamp: .32, stars: .06, night: .15, exposure: .47, cloud: .3, tint: [1.02, .99, 1] },
  night: { sunDir: [-.5, .62, .6], sunc: [.15, .21, .36], zen: [.006, .014, .042], hor: [.028, .055, .105], gnd: [.006, .011, .02], glow: [.3, .38, .5], glowK: .12, haze: .0004, lamp: 1, stars: 1, night: 1, exposure: 1.55, cloud: .35, tint: [.98, 1, 1.05] },
};
const norm = v => { const l = Math.hypot(...v); return v.map(a => a / l); };
for (const t of Object.values(TIMES)) t.sunDir = norm(t.sunDir);
export function mixTime(a, b, k) { // blend every value, keep the light direction on the sphere
  const o = {}; for (const key of Object.keys(a)) o[key] = Array.isArray(a[key]) ? a[key].map((v, i) => v + (b[key][i] - v) * k) : a[key] + (b[key] - a[key]) * k; o.sunDir = norm([o.sunDir[0], Math.max(.1, o.sunDir[1]), o.sunDir[2]]); return o;
}

// ---------- instances grouped by model ----------
export class Batch {
  constructor(cat) { this.cat = cat; this.l = new Map(); this.data = new Float32Array(16 * 512); this.groups = []; this.count = 0; this.org = [0, 0, 0]; } // org: everything is placed relative to it
  clear(org = [0, 0, 0]) { this.org = org; for (const e of this.l.values()) e.n = 0; }
  put(name, m, tint, mode = 0, shadow = true, key = name) {
    const c = this.cat[name]; let e = this.l.get(key); if (!e) this.l.set(key, e = { c, n: 0, d: new Float32Array(16 * 8), shadow }); if ((e.n + 1) * 16 > e.d.length) { const g = new Float32Array(e.d.length * 2); g.set(e.d); e.d = g; }
    const d = e.d, k = e.n++ * 16, s = c.s, o = c.o; for (let r = 0; r < 3; r++) { const a = m[r * 4] * s, b = m[r * 4 + 1] * s, z = m[r * 4 + 2] * s; d[k + r * 4] = a; d[k + r * 4 + 1] = b; d[k + r * 4 + 2] = z; d[k + r * 4 + 3] = m[r * 4 + 3] - this.org[r] - a * o[0] - b * o[1] - z * o[2]; }
    d[k + 12] = tint ? tint[0] : 1; d[k + 13] = tint ? tint[1] : 1; d[k + 14] = tint ? tint[2] : 1; d[k + 15] = mode;
  }
  build() { let n = 0; for (const e of this.l.values()) n += e.n; if (n * 16 > this.data.length) this.data = new Float32Array(n * 24); this.groups.length = 0; let f = 0; for (const e of this.l.values()) if (e.n) { this.data.set(e.d.subarray(0, e.n * 16), f * 16); this.groups.push({ model: e.c, first: f, count: e.n, shadow: e.shadow, box: e.box, far: e.far, land: e.land }); f += e.n; } this.count = n; return this; }
}

// ---------- props that never move ----------
export function placeProps(world, models, land) {
  const all = new Batch(models.cat), b = { put(name, m, tint, mode, shadow = true) { // one group per model and 64-voxel square, so whole squares can be skipped
    const key = `${name}@${m[3] >> 6},${m[11] >> 6}`; all.put(name, m, tint, mode, shadow, key); const e = all.l.get(key), r = models.cat[name].r * Math.max(1, Math.hypot(m[1], m[5], m[9])) + 1, o = e.box ||= [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < 3; i++) { o[i] = Math.min(o[i], m[i * 4 + 3] - r); o[i + 3] = Math.max(o[i + 3], m[i * 4 + 3] + r); } e.far = 0; } };
  const moves = []; for (const p of world.props) {
    if (p.t === 'model') { const m = p.eve === undefined ? mk(p.x, p.y, p.z, p.r || 0, p.s || 1) : mk(...place(p, 0)); b.put(p.n, m); if (p.eve !== undefined) { const e = all.l.get(`${p.n}@${m[3] >> 6},${m[11] >> 6}`); moves.push({ e, i: e.n - 1, p, n: p.n }); } if (p.out) all.l.get(`${p.n}@${p.x >> 6},${p.z >> 6}`).land = true; }
    if (p.t === 'wire') { const n = 9; let q = p.a; for (let k = 1; k <= n; k++) { const t = k / n, L = Math.hypot(p.b[0] - p.a[0], p.b[2] - p.a[2]), w = [0, 1, 2].map(i => p.a[i] + (p.b[i] - p.a[i]) * t); w[1] -= Math.sin(t * Math.PI) * L * (p.sag ?? .055); const d = [0, 1, 2].map(i => w[i] - q[i]), l = Math.hypot(...d); b.put('wire', mk((q[0] + w[0]) / 2, (q[1] + w[1]) / 2, (q[2] + w[2]) / 2, Math.atan2(d[0], d[2]), .13, -Math.asin(d[1] / l), 0, .13, l + .1), null, 0, false); q = w; } }
  }
  if (world.track) dressTrack(world.track, (n, m, out) => { b.put(n, m, null, 0); if (out) all.l.get(`${n}@${m[3] >> 6},${m[11] >> 6}`).land = true; }, (a, c) => { const d = c.map((v, i) => v - a[i]), l = Math.hypot(...d); b.put('wire', mk((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2, Math.atan2(d[0], d[2]), .1, -Math.asin(d[1] / l), 0, .1, l + .1), null, 0, false); });
  for (const [name, x, y, z, s, turn, r, h] of land?.trees || []) { // background trees, grouped in 128-voxel squares
    const far = name.endsWith('@16'), key = far ? `${name}@${x >> 11},${z >> 11}` : `${name}@${x >> 7},${z >> 7}`; all.put(name, mk(x, y, z, turn * Math.PI / 2, s), null, 0, !far, key); /* far away in larger squares, and nobody sees their shadow */ const e = all.l.get(key), o = e.box ||= [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; e.land = true; [x - r * 1.3, y - 2, z - r * 1.3].forEach((v, i) => o[i] = Math.min(o[i], v)); [x + r * 1.3, y + h * 1.2, z + r * 1.3].forEach((v, i) => o[i + 3] = Math.max(o[i + 3], v)); }
  all.build(); { let f = 0; const at = new Map(); for (const e of all.l.values()) { at.set(e, f); f += e.n; } all.moves = moves.map(({ e, i, p, n }) => ({ i: at.get(e) + i, p, n })); } // what goes in when the shops close, and where it is in the list
  for (const l of land || []) { const k = all.count++; if ((k + 1) * 16 > all.data.length) { const g = new Float32Array(all.data.length * 2); g.set(all.data); all.data = g; } all.data.set([l.cell, 0, 0, l.x - l.cell, 0, l.cell, 0, l.y - l.cell, 0, 0, l.cell, l.z - l.cell, 1, 1, 1, -l.cell], k * 16); // a negative mode is the size of one land voxel: the shader adds grass to it
    all.groups.push({ model: models.raw(l.q), first: k, count: 1, shadow: l.cell === 1 && !world.hills, box: l.box, land: true }); }
  return all;
}

// ---------- shore map ----------
// Channels: sea bed height, distance to the nearest rock or sand, the same distance smoothed for wave fronts, sea mask.
// The coast to the south, past the village, for the sea shader: 512 columns of 2 voxels from x = -200, 160 rows of 6 voxels from z = 640. The bay of the tram ride has its own beach, so waves break there as well.
export function southMap() {
  const { max, min, hypot } = Math;
  const o = new Float32Array(512 * 160 * 4), line = Array.from({ length: 300 }, (_, i) => { const z = 640 + (i - 60) * 6; return z > 640 && z < 960 ? footX(z) : z > 640 ? coastX(z) : footX(641); }); for (let r = 0; r < 160; r++) for (let c = 0; c < 512; c += 2) {
    const x = -198 + c * 2, z = 643 + r * 6, e = line[r + 60] - x; let d = 0; if (e > 0) { d = e; for (let k = max(0, r + 30); k < min(300, r + 90); k++) { const u = line[k] - x, v = (k - 60 - r) * 6; if (u < d) d = min(d, hypot(max(0, u), v)); } } const sand = z > 1046 && z < 1212 ? 1 : 0, y = e > 0 ? max(0, 13.2 - d * (sand ? .055 : .12)) : 15;
    for (const q of [0, 4]) { const i = (r * 512 + c) * 4 + q; o[i] = y; o[i + 1] = min(200, sand ? d + 40 : d); o[i + 2] = d; o[i + 3] = 1; } } return o;
}
export function shoreMap(world) {
  const { W, D, top, seaOk, SEA } = world, N = W * D, d = new Float32Array(N), o = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) d[i] = seaOk[i] && top[i] <= SEA ? 1e4 : 0;
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = z * W + x; let v = d[i]; if (x) v = Math.min(v, d[i - 1] + 1); if (z) { v = Math.min(v, d[i - W] + 1); if (x) v = Math.min(v, d[i - W - 1] + 1.414); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 1.414); } d[i] = v; }
  for (let z = D - 1; z >= 0; z--) for (let x = W - 1; x >= 0; x--) { const i = z * W + x; let v = d[i]; if (x < W - 1) v = Math.min(v, d[i + 1] + 1); if (z < D - 1) { v = Math.min(v, d[i + W] + 1); if (x) v = Math.min(v, d[i + W - 1] + 1.414); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 1.414); } d[i] = v; }
  let a = Float32Array.from(d), b = new Float32Array(N); const R = 11; // three box blurs are close to a gaussian
  for (let k = 0; k < 3; k++) { for (let z = 0; z < D; z++) { let s = 0; const g = x => a[z * W + (x < 0 ? 0 : x >= W ? W - 1 : x)]; for (let x = -R; x <= R; x++) s += g(x); for (let x = 0; x < W; x++) { b[z * W + x] = s / (2 * R + 1); s += g(x + R + 1) - g(x - R); } } for (let x = 0; x < W; x++) { let s = 0; const g = z => b[(z < 0 ? 0 : z >= D ? D - 1 : z) * W + x]; for (let z = -R; z <= R; z++) s += g(z); for (let z = 0; z < D; z++) { a[z * W + x] = s / (2 * R + 1); s += g(z + R + 1) - g(z - R); } } }
  for (let i = 0; i < N; i++) { o[i * 4] = Math.min(top[i], 60); o[i * 4 + 1] = Math.min(d[i], 200); o[i * 4 + 2] = Math.max(0, a[i] - 3); o[i * 4 + 3] = seaOk[i] ? 1 : 0; }
  // coarse sums answer "is there any sea in this square" fast
  const C = 16, cw = W / C, cd = D / C, any = new Uint8Array(cw * cd); for (let i = 0; i < N; i++) if (seaOk[i]) any[((i / W | 0) >> 4) * cw + (i % W >> 4)] = 1;
  const has = (x0, z0, x1, z1) => { if (x0 < 0 || z0 < 0 || x1 > W || z1 > D) return true; for (let z = z0 >> 4; z <= (z1 - 1) >> 4; z++) for (let x = x0 >> 4; x <= (x1 - 1) >> 4; x++) if (any[z * cw + x]) return true; return false; };
  return { data: o, has };
}
