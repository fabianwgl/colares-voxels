// The old town of Sintra as the tram ride sees it: the same town that the next chapter plays in, cut into pieces for the renderer of the ride. So the last stop, its houses and trees are exactly where they are afterwards.
// Everything is measured in the town's own voxels, see sintraplan.js. Runs in a worker.
import { M, MATS, PAT, SOLID, WATERY, hexLin } from './materials.js';
import { DYES, NEW } from './sintracolors.js';
import { generateSintra } from './sintra.js';
import { MARKS, HOUSES } from './sintraplan.js';
import { ENDS } from './sintratown.js';
import { meshPiece } from './mesh.js';

const BUILT = [...MARKS, ...HOUSES], { floor, round, min, max, hypot, abs, ceil, sin, cos, PI } = Math;
export const C = 32, V = 48, LOW = 32, FAR = 64; // width and height of a piece, where the lowest begins, width of the big pieces far from the rails
const ROOM = 720000; // cut voxels that the town may have at first (it has 585000). With the room there from the start nothing is copied while it grows, which would need twice the memory for a moment
const NEAR = 24, MID = 100; // up to these distances from the rails there are small voxels, and whole ones

// The ride has the colours of the village, so every colour of the town takes the one that is closest to it. Leaves stay leaves, and nothing begins to shine.
export function twin() {
  const lab = ([r, g, b]) => { const l = Math.cbrt(.4122 * r + .5363 * g + .0883 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; };
  const to = Uint8Array.from(MATS, (m, i) => i), all = MATS.map(m => lab(m.rgb)), flat = p => p === PAT.PLAIN || p === PAT.LIME, odd = m => m.glow > 0 || m.pat === PAT.GLASS || m.pat === PAT.GLOW || m.pat === PAT.WATER || m.pat === PAT.CLOUD;
  for (const [id, hex, pat] of [...Object.entries(DYES).map(([k, h]) => [M[k], h, MATS[M[k]].pat]), ...NEW.map(([, k, h, , p]) => [M[k], h, p])]) { const a = lab(hexLin(hex)); let d = 9; MATS.forEach((m, i) => { if (!i || odd(m) || (m.pat === PAT.LEAF) !== (pat === PAT.LEAF)) return; const b = all[i], e = hypot(a[0] - b[0], (a[1] - b[1]) * 1.6, (a[2] - b[2]) * 1.6) + (m.pat === pat ? 0 : flat(m.pat) && flat(pat) ? .012 : .035); if (e < d) { d = e; to[id] = i; } }); }
  return to;
}

// Which pieces there are. `rails` are points of the line one voxel apart, as [x, z, y].
export function pieces(rails, W, D, H, small) {
  const l = [], off = (x0, z0, s) => { let d = 1e9; for (const [x, z] of rails) d = min(d, hypot(max(x0 - x, 0, x - x0 - s), max(z0 - z, 0, z - z0 - s))); return d; };
  const rise = (x, z) => { let d = 1e9, h = 0; for (const [a, b, y] of rails) { const e = hypot(a - x, b - z); if (e < d) { d = e; h = y + 8; } } return h; }; // how high the eye on the tram is there
  for (let z = 0; z < D; z += FAR) for (let x = 0; x < W; x += FAR) { if (off(x, z, FAR) > MID) { l.push({ x, z, y: 0, s: FAR, h: H, far: 1 }); continue; } for (const b of [z, z + C]) for (const a of [x, x + C]) { const d = off(a, b, C); for (let y = LOW; y < H; y += V) l.push({ x: a, z: b, y, s: C, h: V, near: d < NEAR, up: small && d < NEAR ? rise(a + C / 2, b + C / 2) - y : 0 }); } }
  return l;
}

// Builds the town, then answers for every piece with its faces. The town is there once, whatever is asked.
export class Cut {
  constructor(rails, small) { this.rails = rails; this.small = small; }
  // The ground alone, for the land around the town: { gh, gm, lock }. Most of the work comes later.
  ground() { if (!this.g) { this.g = generateSintra(c => { this.land = { gh: Float32Array.from(c.gh), gm: c.gm, lock: c.lock }; this.fine = c.fine; }); while (!this.land) this.g.next(); } return this.land; }
  *build() { this.ground(); const { g, fine } = this, room = (old, n) => { const v = new old.constructor(n); v.set(old); return v; }; fine.cell = room(fine.cell, 64 * ROOM); fine.blk = room(fine.blk, 64 * 32768); this.fine = null; let r; while (!(r = g.next()).done) yield null; this.g = null; const w = this.w = r.value; this.to = twin(); this.n = new Uint16Array(256); this.bed(); this.clock(); yield null; yield* this.look(); w.fine.head = Int32Array.from(w.fine.head); }
  // Can somebody stand here? On a street or a square, and in no house.
  open(x, z) { const { lock } = this.ground(); for (const [a, b] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) { const X = floor(x + a), Z = floor(z + b); if (X < 0 || Z < 0 || X >= 512 || Z >= 640 || lock[Z * 512 + X] !== 1 && lock[Z * 512 + X] !== 2 || BUILT.some(h => X >= h.x && X < h.x + h.w && Z >= h.z && Z < h.z + h.d)) return false; } return true; }
  // The street of the ride is a smooth one, in place of the steps between whole voxels: room for it, and above it for the tram.
  // What ends the walk in the next chapter, a gate or a street under repair, stands open for the tram, and a lamp or a pot in its way is not there at all.
  bed() {
    const { w, rails } = this, { W, H, D, vox, fine } = w, clear = (X, v, Z) => { if (X < 0 || Z < 0 || X >= W || Z >= D || v < 0 || v >= H) return; const o = (Z * W + X) * H + v; if (vox[o] || fine.has(X, v, Z)) { vox[o] = 0; if (fine.has(X, v, Z)) fine.wipe(X, v, Z, X + 1, v + 1, Z + 1); } };
    const by = (x, z, r) => rails.find(q => hypot(q[0] - x, q[1] - z) < r), away = (x, z, r, y, h) => { for (let Z = floor(z - r); Z <= z + r; Z++) for (let X = floor(x - r); X <= x + r; X++) for (let v = round(y); v < y + h; v++) clear(X, v, Z); };
    for (const [, x, z, turn, half] of ENDS) { const q = by(x, z, half); if (q) for (let s = -half + .5; s <= half - .5; s += .5) for (let v = round(q[2]); v < q[2] + 9; v++) for (const k of [0, 1]) clear(floor(x + cos(turn) * s + sin(turn) * k), v, floor(z + sin(turn) * s + cos(turn) * k)); }
    for (const p of w.props) if ((p.t === 'lamp' || p.t === 'pot') && by(p.x + .5, p.z + .5, 5.4)) away(p.x, p.z, p.t === 'lamp' ? 3 : 2, p.y, (p.h || 7) + 4);
    for (const [x, z, y] of rails) for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = hypot(floor(x) + a + .5 - x, floor(z) + b + .5 - z); if (d > 5.4) continue; for (let v = round(y - 1); v < y + (d < 4.6 ? 14 : 3); v++) clear(floor(x) + a, v, floor(z) + b); }
  }
  // The hands of the tower clock are models of the next chapter. When the tram comes in, it is five o'clock there.
  clock() { const { fine } = this.w, put = (x, y, z) => { const a = x >> 2, b = y >> 2, c = z >> 2; if (!fine.has(a, b, c)) fine.open(a, b, c, true); fine.set(x, y, z, M.EYE); }; for (const [turn, long, wide] of [[PI * 5 / 6, 6, 1], [0, 10, 0]]) for (let k = -1; k <= long; k += .5) for (let w = 0; w <= wide; w++) { const u = sin(turn) * k + cos(turn) * w, v = cos(turn) * k - sin(turn) * w, y = floor(486.6 + v); for (const s of [1, -1]) { put(floor(616.5 + u * s), y, 1920 + 18 * s); put(616 + 18 * s, y, floor(1920.5 - u * s)); } } }
  solid(x, y, z) { const { W, H, D, vox, fine } = this.w; return x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H && SOLID[vox[(z * W + x) * H + y]] && !fine.has(x, y, z); }
  // What an eye on the tram can see: from every open voxel near the rails back to some places on the line. What nobody sees stays coarse.
  *look() {
    const { W, H, D, vox, fine } = this.w, { rails } = this, seen = this.seen = new Uint8Array(W * D * H >> 3), R = NEAR + C + 14, eye = rails.filter((p, i) => i % 4 === 0), best = new Int16Array(W * D).fill(-1), dist = this.dist = new Float32Array(W * D).fill(R); eye.forEach(([x, z], i) => { for (let b = max(0, floor(z - R)); b <= min(D - 1, z + R); b++) for (let a = max(0, floor(x - R)); a <= min(W - 1, x + R); a++) { const d = hypot(a + .5 - x, b + .5 - z), k = b * W + a; if (d < dist[k]) { dist[k] = d; best[k] = i; } } });
    const free = (x, y, z, e) => { const dx = e[0] - x, dy = e[2] + 7.6 - y, dz = e[1] - z, n = ceil(max(abs(dx), abs(dy), abs(dz)) * 1.4); let a = floor(x), b = floor(y), c = floor(z); for (let k = 1; k < n; k++) { const t = k / n, X = floor(x + dx * t), Y = floor(y + dy * t), Z = floor(z + dz * t); if (X === a && Y === b && Z === c) continue; a = X; b = Y; c = Z; if (Y < H && this.solid(X, Y, Z)) return false; } return true; };
    for (let z = 1; z < D - 1; z++) { for (let x = 1; x < W - 1; x++) { const i = z * W + x, e = best[i]; if (e < 0) continue; const o = i * H; for (let y = LOW; y < H - 1; y++) { const m = vox[o + y]; if (!m && !fine.has(x, y, z)) continue; if (this.solid(x, y, z) && this.solid(x - 1, y, z) && this.solid(x + 1, y, z) && this.solid(x, y - 1, z) && this.solid(x, y + 1, z) && this.solid(x, y, z - 1) && this.solid(x, y, z + 1)) continue; for (const j of [e, e - 4, e + 4, e - 9, e + 9, e - 15, e + 15]) { const p = eye[j]; if (p && hypot(p[0] - x, p[1] - z) < 90 && free(x + .5, y + .5, z + .5, p)) { seen[(o + y) >> 3] |= 1 << (o + y & 7); break; } } } } if (z % 16 === 0) yield null; }
  }
  // One world voxel as f x f x f blocks of one colour, written k voxels wide into the piece. f is 1, 2 or 4 small voxels.
  most(get, a, b, c, f) { const { n } = this; let full = 0, best = 0; const met = []; for (let r = 0; r < f; r++) for (let q = 0; q < f; q++) for (let p = 0; p < f; p++) { const m = get[a + p + (b + q << 2) + (c + r << 4)]; if (m) { full++; if (!n[m]++) met.push(m); if (n[m] > n[best]) best = m; } } for (const m of met) n[m] = 0; return full * 3 >= f * f * f ? best : 0; }
  // Faces of one piece. s: voxels per world voxel, 4 2 1 or .5.
  mesh(p, s) {
    const { W, H, D, vox, fine } = this.w, { to } = this; if (s < 1) return this.wide(p); const cell = new Uint8Array(64), full = new Uint16Array(p.h + 2), some = new Uint8Array(p.h + 2);
    // only the layers in which something begins or ends
    for (let z = -1; z <= p.s; z++) for (let x = -1; x <= p.s; x++) { const X = p.x + x, Z = p.z + z; if (X < 0 || Z < 0 || X >= W || Z >= D) continue; const o = (Z * W + X) * H; for (let y = -1; y <= p.h; y++) { const v = p.y + y, m = v < H ? vox[o + v] : 0; if (v < H && fine.has(X, v, Z)) some[y + 1] = 1; else if (m && !WATERY[m]) { some[y + 1] = 1; full[y + 1]++; } } }
    let lo = 0, hi = p.h + 1; while (hi > 0 && !some[hi]) hi--; if (!hi && !some[0]) return null; while (lo < hi && full[lo] === (p.s + 2) ** 2) lo++; lo = max(-1, lo - 4); hi = min(p.h, hi); const N = p.s * s + 2 * s, Y = (hi - lo + 1) * s, a = new Uint8Array(N * N * Y); let any = false;
    for (let z = -1; z <= p.s; z++) for (let x = -1; x <= p.s; x++) { const X = p.x + x, Z = p.z + z, rim = x < 0 || z < 0 || x === p.s || z === p.s; if (X < 0 || Z < 0 || X >= W || Z >= D) continue; const o = (Z * W + X) * H; for (let y = lo; y <= hi; y++) {
      const v = p.y + y; if (v < 0 || v >= H) continue; const cut = fine.has(X, v, Z), m = vox[o + v]; if (!cut && (!m || WATERY[m])) continue; const at = ((z + 1) * s * N + (x + 1) * s) * Y + (y - lo) * s; if (rim && s < 4 && !(vox[o + v + 1] && vox[o + v + 2])) continue; // a skirt at the edge: the next piece may be drawn coarser
      any = true; if (!cut) { for (let c = 0; c < s; c++) for (let b = 0; b < s; b++) { const i = at + (c * N + b) * Y; a.fill(to[m], i, i + s); } continue; }
      const k = (fine.blk[fine.at(X, v, Z)] - 1) * 64; for (let q = 0; q < 64; q++) cell[q] = fine.cell[k + q]; const seen = this.seen[(o + v) >> 3] >> (o + v & 7) & 1, leaf = MATS[m || cell[21] || cell[42]].pat === PAT.LEAF, f = max(4 / s, !seen ? 4 : leaf && this.dist[Z * W + X] > 17 ? 2 : 1), w = f * s / 4;
      for (let c = 0; c < 4; c += f) for (let b = 0; b < 4; b += f) for (let d = 0; d < 4; d += f) { const t = f === 1 ? cell[b + (d << 2) + (c << 4)] : this.most(cell, b, d, c, f); if (t) for (let r = 0; r < w; r++) for (let e = 0; e < w; e++) { const i = at + ((c * s / 4 + r) * N + b * s / 4 + e) * Y + d * s / 4; a.fill(to[t], i, i + w); } }
    } }
    return any ? meshPiece(a, N, Y, N, s, (lo + 1) * s) : null;
  }
  // Far from the rails: blocks of two voxels.
  wide(p) { const { W, H, D, vox } = this.w, N = p.s / 2 + 2, Y = p.h / 2 + 2, a = new Uint8Array(N * N * Y), n = this.n; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) for (let y = 1; y < Y - 1; y++) { let full = 0, best = 0; const met = []; for (let q = 0; q < 8; q++) { const X = p.x + (x - 1) * 2 + (q & 1), Z = p.z + (z - 1) * 2 + (q >> 1 & 1), v = (y - 1) * 2 + (q >> 2); if (X < 0 || Z < 0 || X >= W || Z >= D) continue; const m = vox[(Z * W + X) * H + v]; if (m) { full++; if (!n[m]++) met.push(m); if (n[m] > n[best]) best = m; } } for (const m of met) n[m] = 0; if (full > 3) a[(z * N + x) * Y + y] = this.to[best]; } return meshPiece(a, N, Y, N, 1); }
  // All levels of a piece, as [voxels per world voxel, up to which distance]. The distance is taken from the bottom of a piece, which may lie far below the street: on a phone, where the first change is close, `up` makes good for that (journey.js takes .8 of it).
  levels(p) { return p.far ? [[.5, 1e9]] : this.small ? (p.near ? [[2, hypot(90, p.up / .8)], [1, 1e9]] : [[1, 1e9]]) : p.near ? [[4, 70], [2, 190], [1, 1e9]] : [[2, 190], [1, 1e9]]; }
}
