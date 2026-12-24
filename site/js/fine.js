// The fine layer. Every world voxel (0.3 m) can be cut into 4 x 4 x 4 small ones (7.5 cm), so the village
// has 2048 x 704 x 2560 places for a voxel. Collision and bounced light keep using the big voxels.
import { M, SOLID, WATERY } from './materials.js';
import { detail } from './detail.js';

export const Q = 4; // small voxels per world voxel
const LEAFY = new Uint8Array(256); for (const k of ['TUFT', 'TUFTDRY', 'FPINK', 'FYELLOW', 'FWHITE', 'FRED', 'BUSH1', 'BUSH2', 'BUSH3', 'BOUGAIN', 'VINE', 'CANE', 'PALM', 'NORFOLK', 'UMBRELLA']) LEAFY[M[k]] = 1;

// Sparse store of cut voxels. One cell holds 64 material bytes in the order x + 4y + 16z, 0 is air.
export class Fine {
  constructor(W, H, D, vox) { Object.assign(this, { W, H, D, vox, bx: W >> 2, by: H >> 2, bz: D >> 2 }); this.head = new Int32Array(this.bx * this.by * this.bz); this.blk = new Int32Array(64 * 16384); this.nb = 0; this.cell = new Uint8Array(64 * 65536); this.n = 0; }
  // Where the reference of a world voxel lives, or -1 when its brick holds no cut voxel yet.
  at(x, y, z, make) {
    if (x < 0 || y < 0 || z < 0 || x >= this.W || y >= this.H || z >= this.D) return -1; const b = ((z >> 2) * this.bx + (x >> 2)) * this.by + (y >> 2); let h = this.head[b];
    if (!h) { if (!make) return -1; h = this.head[b] = ++this.nb; if (h * 64 >= this.blk.length) { const n = new Int32Array(this.blk.length * 2); n.set(this.blk); this.blk = n; } }
    return (h - 1) * 64 + (x & 3) + ((y & 3) << 2) + ((z & 3) << 4);
  }
  has(x, y, z) { const k = this.at(x, y, z); return k >= 0 && this.blk[k] !== 0; }
  // Byte offset of the cell for a world voxel. A new cell starts as the solid voxel that is there, or as air.
  open(x, y, z, bare) {
    const k = this.at(x, y, z, true); if (k < 0) return -1; let r = this.blk[k];
    if (!r) { r = this.blk[k] = ++this.n; if (r * 64 > this.cell.length) { const n = new Uint8Array(this.cell.length * 2); n.set(this.cell); this.cell = n; } const m = this.vox[(z * this.W + x) * this.H + y]; if (m && !bare && !WATERY[m] && !LEAFY[m]) this.cell.fill(m, (r - 1) * 64, r * 64); }
    return (r - 1) * 64;
  }
  set(X, Y, Z, m) { const o = this.open(X >> 2, Y >> 2, Z >> 2); if (o >= 0) this.cell[o + (X & 3) + ((Y & 3) << 2) + ((Z & 3) << 4)] = m; }
  get(X, Y, Z) { const k = this.at(X >> 2, Y >> 2, Z >> 2), r = k < 0 ? 0 : this.blk[k]; if (r) return this.cell[(r - 1) * 64 + (X & 3) + ((Y & 3) << 2) + ((Z & 3) << 4)]; if (X < 0 || Y < 0 || Z < 0 || X >= this.W * 4 || Y >= this.H * 4 || Z >= this.D * 4) return 0; const m = this.vox[((Z >> 2) * this.W + (X >> 2)) * this.H + (Y >> 2)]; return WATERY[m] ? 0 : m; }
  // soft: leave solid world voxels alone unless they were cut before.
  box(X0, Y0, Z0, X1, Y1, Z1, m, soft) {
    for (let z = Z0 >> 2; z <= (Z1 - 1) >> 2; z++) for (let x = X0 >> 2; x <= (X1 - 1) >> 2; x++) for (let y = Y0 >> 2; y <= (Y1 - 1) >> 2; y++) {
      if (soft && x >= 0 && y >= 0 && z >= 0 && x < this.W && y < this.H && z < this.D && SOLID[this.vox[(z * this.W + x) * this.H + y]] && !this.has(x, y, z)) continue;
      const o = this.open(x, y, z); if (o < 0) continue; const a0 = Math.max(X0 - x * 4, 0), a1 = Math.min(X1 - x * 4, 4), b0 = Math.max(Y0 - y * 4, 0), b1 = Math.min(Y1 - y * 4, 4), c0 = Math.max(Z0 - z * 4, 0), c1 = Math.min(Z1 - z * 4, 4);
      if (a1 - a0 === 4 && b1 - b0 === 4 && c1 - c0 === 4) { this.cell.fill(m, o, o + 64); continue; } for (let c = c0; c < c1; c++) for (let b = b0; b < b1; b++) { const k = o + b * 4 + c * 16; this.cell.fill(m, k + a0, k + a1); }
    }
  }
  // Empty whole world voxels, so a fine shape can take their place.
  wipe(x0, y0, z0, x1, y1, z1) { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) { const o = this.open(x, y, z, true); if (o >= 0) this.cell.fill(0, o, o + 64); } }
}

// ---------- packing ----------
// Packed cell, 8 words: which small voxels exist (2), four materials (1), mean cover (1), a 2 bit material choice per voxel (4).
class Pack {
  constructor() { this.d = new Uint32Array(8 * 131072); this.n = 0; this.over = 0; this.pal = new Uint8Array(4); this.cnt = new Uint8Array(4); }
  // Returns -1 for nothing left, 0-255 for a whole cube of one material, or 256 + the index of the packed cell.
  add(s, o) {
    let lo = 0, hi = 0, np = 0, n = 0, s0 = 0, s1 = 0, s2 = 0, s3 = 0; const p = this.pal, c = this.cnt; c.fill(0);
    for (let i = 0; i < 64; i++) {
      const m = s[o + i]; if (!m) continue; n++; let k = 0; while (k < np && p[k] !== m) k++; if (k === np) { if (np < 4) p[np++] = m; else { k = 3; this.over++; } } c[k]++;
      if (i < 32) lo |= 1 << i; else hi |= 1 << i - 32; const v = k << (i & 15) * 2; if (i < 16) s0 |= v; else if (i < 32) s1 |= v; else if (i < 48) s2 |= v; else s3 |= v;
    }
    if (!n) return -1; if (n === 64 && np === 1) return p[0]; const w = this.n++ * 8; if (w + 8 > this.d.length) { const g = new Uint32Array(this.d.length * 2); g.set(this.d); this.d = g; }
    let best = 0; for (let k = 1; k < np; k++) if (c[k] > c[best]) best = k; const d = this.d; d[w] = lo; d[w + 1] = hi; d[w + 2] = p[0] | (np > 1 ? p[1] : p[0]) << 8 | (np > 2 ? p[2] : p[0]) << 16 | (np > 3 ? p[3] : p[0]) << 24; d[w + 3] = n | p[best] << 8; d[w + 4] = s0; d[w + 5] = s1; d[w + 6] = s2; d[w + 7] = s3; return 255 + this.n;
  }
}

// ---------- final tables for the ray marcher ----------
// top: one entry per 4x4x4 world voxels, either 256 + its index in brk or, for a brick that is not kept, the distance to the next kept one, plus 128 when it is solid ground buried on all sides.
// brk: occupied voxels (2 words) and where their entries start in rec. rec: material of a whole cube, or a packed cell.
export function* compile(world, fine, pack, mask) {
  const { W, H, D, vox, seaOk, top: topY } = world, { bx, by, bz, head, blk } = fine, N = bx * by * bz, any = new Uint32Array(N * 2), full = new Uint32Array(N * 2);
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const i = z * W + x, o = i * H, b0 = ((z >> 2) * bx + (x >> 2)) * by, wd = (z & 3) >> 1, sh = (x & 3) + ((z & 1) << 4), sea = seaOk[i] && topY[i] <= 13, h = mask ? mask[i] : H;
      for (let y = sea ? topY[i] : 0; y < h; y++) { const m = vox[o + y]; if (m && !WATERY[m]) { const k = (b0 + (y >> 2)) * 2 + wd, bit = 1 << sh + ((y & 3) << 2); any[k] |= bit; full[k] |= bit; } }
    }
    if (z % 160 === 159) yield .1 + .2 * z / D;
  }
  // cut voxels: not full any more, gone when nothing is left of them
  for (let b = 0; b < N; b++) { const h = head[b]; if (!h) continue; for (let i = 0; i < 64; i++) { const r = blk[(h - 1) * 64 + i]; if (!r) continue; const k = b * 2 + (i >> 5), bit = 1 << (i & 31); if (r < 0 && r > -257) { any[k] |= bit; full[k] |= bit; } else if (r === -1000000000) { any[k] &= ~bit; full[k] &= ~bit; } else { any[k] |= bit; full[k] &= ~bit; } } }
  yield .4;
  // a brick matters when it holds something and is not buried on all six sides
  const X0 = 0x11111111, X3 = 0x88888888 | 0, Y0 = 0x000f000f, Y3 = 0xf000f000 | 0, Z0 = 0xffff, Z3 = 0xffff0000 | 0, sx = by, sz = bx * by, top = new Uint32Array(N), idx = new Int32Array(N); let nb = 0, nr = 0;
  const pop = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return Math.imul(v + (v >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };
  for (let z = 0; z < bz; z++) for (let x = 0; x < bx; x++) for (let y = 0; y < by; y++) {
    const b = (z * bx + x) * by + y, a = any[b * 2] | 0, c = any[b * 2 + 1] | 0; if (!(a | c)) continue;
    if ((full[b * 2] | 0) === -1 && (full[b * 2 + 1] | 0) === -1) { const F = (q, m, w) => (full[q * 2 + w] & m) === m, two = (q, m) => F(q, m, 0) && F(q, m, 1); if ((x === 0 || two(b - sx, X3)) && (x === bx - 1 || two(b + sx, X0)) && (y === 0 || two(b - 1, Y3)) && (y === by - 1 || two(b + 1, Y0)) && (z === 0 || F(b - sz, Z3, 1)) && (z === bz - 1 || F(b + sz, Z0, 0))) continue; }
    idx[b] = ++nb; nr += pop(a) + pop(c);
  }
  yield .55;
  const brk = new Uint32Array(nb * 4), rec = new Uint32Array(nr); let r = 0, plain = 0, cut = 0;
  for (let z = 0; z < bz; z++) for (let x = 0; x < bx; x++) for (let y = 0; y < by; y++) {
    const b = (z * bx + x) * by + y, q = idx[b]; if (!q) continue; const k = (q - 1) * 4; brk[k] = any[b * 2]; brk[k + 1] = any[b * 2 + 1]; brk[k + 2] = r; const h = head[b];
    for (let i = 0; i < 64; i++) { if (!(any[b * 2 + (i >> 5)] >>> (i & 31) & 1)) continue; const v = h ? blk[(h - 1) * 64 + i] : 0; if (v < -256) { rec[r++] = 0x80000000 + (-v - 257); cut++; } else { rec[r++] = v < 0 ? -v - 1 : vox[(((z << 2) + (i >> 4)) * W + (x << 2) + (i & 3)) * H + (y << 2) + (i >> 2 & 3)]; plain++; } }
  }
  yield .7;
  // Chebyshev distance between bricks, two sweeps
  const FAR = 60, dist = new Uint8Array(N); for (let b = 0; b < N; b++) dist[b] = idx[b] ? 0 : FAR;
  const nbr = []; for (let c = -1; c <= 1; c++) for (let a = -1; a <= 1; a++) for (let q = -1; q <= 1; q++) if (c < 0 || (c === 0 && (a < 0 || (a === 0 && q < 0)))) nbr.push([a, q, c, (c * bx + a) * by + q]);
  for (const s of [1, -1]) for (let zz = 0; zz < bz; zz++) { const z = s > 0 ? zz : bz - 1 - zz; for (let xx = 0; xx < bx; xx++) { const x = s > 0 ? xx : bx - 1 - xx, inner = x > 0 && x < bx - 1 && z > 0 && z < bz - 1; for (let yy = 0; yy < by; yy++) { const y = s > 0 ? yy : by - 1 - yy, b = (z * bx + x) * by + y; let d = dist[b]; if (!d) continue; for (let k = 0; k < 13; k++) { const n = nbr[k], q = y + n[1] * s; if (q < 0 || q >= by) continue; if (!inner) { const X = x + n[0] * s, Z = z + n[2] * s; if (X < 0 || Z < 0 || X >= bx || Z >= bz) continue; } const v = dist[b + n[3] * s] + 1; if (v < d) d = v; } dist[b] = d; } } }
  yield .9;
  for (let z = 0; z < bz; z++) for (let y = 0; y < by; y++) for (let x = 0; x < bx; x++) { const b = (z * bx + x) * by + y; top[(z * by + y) * bx + x] = idx[b] ? 255 + idx[b] : dist[b] + (any[b * 2] || any[b * 2 + 1] ? 128 : 0); }
  return { bx, by, bz, top, brk, rec, mic: pack.d.subarray(0, Math.max(8, pack.n * 8)), stats: { bricks: nb, cells: nr, plain, cut, over: pack.over } };
}
export const GONE = -1000000000;

// Turn the byte cells into packed ones and hand back everything the renderer needs.
export function* refine(world, fine) {
  const pack = new Pack(), cuts = detail(world, fine, pack); for (let r; !(r = cuts.next()).done;) yield r.value * .75;
  const { blk, cell } = fine, once = new Int32Array(fine.n + 1); for (let i = 0, n = fine.nb * 64; i < n; i++) { const r = blk[i]; if (r <= 0) continue; if (!once[r]) { const p = pack.add(cell, (r - 1) * 64); once[r] = p < 0 ? GONE : -1 - p; } blk[i] = once[r]; } // copies of a tree share their cells
  const end = compile(world, fine, pack); let r; while (!(r = end.next()).done) yield .75 + r.value * .25; return r.value;
}
