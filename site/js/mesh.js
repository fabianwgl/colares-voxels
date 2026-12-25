// Turns voxel grids into merged faces. One face is two u32:
//   a = x | y << 10 | z << 19 | dir << 29         (dir: 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z), so a place may have 1024 x 512 x 1024 voxels
//   b = (w-1) | (h-1) << 6 | material << 12 | ao << 20   (ao: 2 bits per corner, order 00 10 01 11)
// Face axes: x faces use u=z v=y, y faces use u=x v=z, z faces use u=x v=y.
import { M, MATS, SOLID, WATERY } from './materials.js';

// The first number is written and read only here, and in UNPACK in shaders.js.
export const pack = (x, y, z, dir) => x | y << 10 | z << 19 | dir << 29, unpack = a => [a & 1023, a >>> 10 & 511, a >>> 19 & 1023, a >>> 29];
const shift = (x, y, z) => x + y * 1024 + z * 524288; // added to it, moves a face

const DIRS = [0, 1, 2, 3, 4, 5], AO = new Uint8Array(8); // index: side1 | side2 << 1 | corner << 2
for (let i = 0; i < 8; i++) { const a = i & 1, b = i >> 1 & 1, c = i >> 2 & 1; AO[i] = a && b ? 0 : 3 - a - b - c; }
class Buf { constructor(n) { this.d = new Uint32Array(n); this.n = 0; } push(a, b) { if (this.n + 2 > this.d.length) { const e = new Uint32Array(this.d.length * 2); e.set(this.d); this.d = e; } this.d[this.n++] = a; this.d[this.n++] = b; } }
const mask = new Int32Array(64 * 512);

// Greedy pass over one block of a grid stored y-fastest, then x, then z. Ranges must stay one voxel inside the grid.
function block(vox, SX, SH, x0, x1, y0, y1, z0, z1, dir, out, water) {
  const X = SH, Z = SX * SH, ax = dir >> 1, sgn = dir & 1 ? -1 : 1;
  const [dn, du, dv] = ax === 0 ? [X, Z, 1] : ax === 1 ? [1, X, Z] : [Z, X, 1], n = dn * sgn;
  const [s0, s1, u0, u1, v0, v1] = ax === 0 ? [x0, x1, z0, z1, y0, y1] : ax === 1 ? [y0, y1, x0, x1, z0, z1] : [z0, z1, x0, x1, y0, y1];
  const nu = u1 - u0, nv = v1 - v0; if (nu <= 0 || nv <= 0) return;
  for (let s = s0; s < s1; s++) {
    let any = false; const o = s * dn + u0 * du + v0 * dv;
    for (let v = 0; v < nv; v++) {
      let i = o + v * dv, k = v * nu;
      for (let u = 0; u < nu; u++, i += du, k++) {
        const m = vox[i]; let r = 0;
        if (m) {
          const w = WATERY[m], q = i + n, f = vox[q];
          if (water ? (w && !f && (dir === 2 || m === M.WFALL)) : (!w && (f === 0 || WATERY[f]))) {
            if (water) r = m | 0xff << 8 | 1 << 16;
            else {
              const a = vox[q - du] && !WATERY[vox[q - du]] ? 1 : 0, b = vox[q + du] && !WATERY[vox[q + du]] ? 1 : 0, c = vox[q - dv] && !WATERY[vox[q - dv]] ? 1 : 0, d = vox[q + dv] && !WATERY[vox[q + dv]] ? 1 : 0;
              const k0 = vox[q - du - dv], k1 = vox[q + du - dv], k2 = vox[q - du + dv], k3 = vox[q + du + dv], e00 = k0 && !WATERY[k0] ? 4 : 0, e10 = k1 && !WATERY[k1] ? 4 : 0, e01 = k2 && !WATERY[k2] ? 4 : 0, e11 = k3 && !WATERY[k3] ? 4 : 0; // water casts no shade, not across a corner either
              r = m | (AO[a | c << 1 | e00] | AO[b | c << 1 | e10] << 2 | AO[a | d << 1 | e01] << 4 | AO[b | d << 1 | e11] << 6) << 8 | 1 << 16;
            }
            any = true;
          }
        }
        mask[k] = r;
      }
    }
    if (!any) continue;
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu;) {
      const k = v * nu + u, r = mask[k]; if (!r) { u++; continue; }
      const ao = r >> 8 & 255, a00 = ao & 3, a10 = ao >> 2 & 3, a01 = ao >> 4 & 3, a11 = ao >> 6;
      let w = 1, h = 1; // merge only along axes where the corner shading stays constant
      if (a00 === a10 && a01 === a11) while (u + w < nu && w < 64 && mask[k + w] === r) w++;
      if (a00 === a01 && a10 === a11) { grow: while (v + h < nv && h < 64) { for (let j = 0; j < w; j++) if (mask[k + h * nu + j] !== r) break grow; h++; } }
      for (let j = 0; j < h; j++) mask.fill(0, k + j * nu, k + j * nu + w);
      const p = ax === 0 ? [s, v0 + v, u0 + u] : ax === 1 ? [u0 + u, s, v0 + v] : [u0 + u, v0 + v, s];
      out.push(pack(p[0], p[1], p[2], dir), w - 1 | h - 1 << 6 | (r & 255) << 12 | ao << 20);
      u += w;
    }
  }
}

export const CH = 32; // chunk width in voxels
export function* meshWorld(w) {
  const { W, H, D, vox } = w, N = W * D, low = new Uint16Array(N), high = new Uint16Array(N);
  for (let i = 0; i < N; i++) { const o = i * H; let a = 0; while (a < H - 1 && vox[o + a] && !WATERY[vox[o + a]]) a++; low[i] = a; let b = H - 1; while (b > 0 && !vox[o + b]) b--; high[i] = b + 1; }
  const out = new Buf(1 << 20), wat = new Buf(1 << 14), chunks = [], CX = W / CH, CZ = D / CH;
  for (let cz = 0; cz < CZ; cz++) {
    for (let cx = 0; cx < CX; cx++) {
      const x0 = Math.max(1, cx * CH), x1 = Math.min(W - 1, (cx + 1) * CH), z0 = Math.max(1, cz * CH), z1 = Math.min(D - 1, (cz + 1) * CH);
      let lo = H, hi = 0; for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) { const i = z * W + x; if (low[i] < lo) lo = low[i]; if (high[i] > hi) hi = high[i]; }
      lo = Math.max(1, lo - 1); hi = Math.min(H - 1, hi); const c = { x0, z0, x1, z1, y0: lo, y1: hi, d: [] };
      for (const dir of DIRS) { const f = out.n / 2; block(vox, W, H, x0, x1, lo, hi, z0, z1, dir, out, false); c.d.push(f, out.n / 2 - f); }
      const f = wat.n / 2; for (const dir of [2, 0, 1, 4, 5]) block(vox, W, H, x0, x1, lo, hi, z0, z1, dir, wat, true); c.w = [f, wat.n / 2 - f]; chunks.push(c);
    }
    if (cz % 4 === 3) yield (cz + 1) / CZ;
  }
  const inner = out.n; cut(w, out, chunks); return { quads: out.d.slice(0, out.n), water: wat.d.slice(0, wat.n), chunks, inner };
}
// The four sides where the world is cut off, for an eye that looks at it from outside, as from the tram. The outermost voxels are never drawn, but they hide the faces of the next ones, so without this there is no wall under the last plants.
// Each part is a chunk without width: from inside it faces away, and it casts no shadow, so in the world itself nothing changes.
function cut({ W, H, D, vox, SEA }, out, chunks) {
  for (const [dir, n] of [[0, D], [1, D], [4, W], [5, W]]) {
    const across = dir > 1, far = across ? D : W, last = dir % 2 ? 1 : far - 2, base = last - 1, slab = new Uint8Array(3 * n * H), X = across ? n : 3; for (let k = 0; k < 3; k++) { if (k === (dir % 2 ? 0 : 2)) continue; for (let q = 0; q < n; q++) { const o = (across ? (base + k) * W + q : q * W + base + k) * H, t = (across ? k * n + q : q * 3 + k) * H; slab.set(vox.subarray(o, o + H), t); } }
    for (let a = 1; a < n - 1; a += CH - (a === 1)) { const b = Math.min(n - 1, a === 1 ? CH : a + CH), f = out.n / 2; block(slab, X, H, across ? a : 1, across ? b : 2, SEA - 3, H - 1, across ? 1 : a, across ? 2 : b, dir, out, false); const c = out.n / 2 - f; if (!c) continue; for (let i = f * 2; i < out.n; i += 2) out.d[i] += across ? shift(0, 0, base) : base;
      const at = last + (dir % 2 ? 0 : 1), d = [f + c, 0, f, 0, f, 0, f, 0, f, 0, f, 0]; d[dir * 2] = f; d[dir * 2 + 1] = c; chunks.push(across ? { x0: a, x1: b, z0: at, z1: at, y0: SEA - 3, y1: H - 1, d, w: [0, 0] } : { x0: at, x1: at, z0: a, z1: b, y0: SEA - 3, y1: H - 1, d, w: [0, 0] }); }
  }
}

// Small models: fill(set) writes voxels, result is a face list in model space.
export function meshModel(sx, sy, sz, fill) {
  const X = sx + 2, Y = sy + 2, Z = sz + 2, vox = new Uint8Array(X * Y * Z), out = new Buf(256);
  fill((x, y, z, m) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (x >= 0 && y >= 0 && z >= 0 && x < sx && y < sy && z < sz) vox[((z + 1) * X + x + 1) * Y + y + 1] = m; }, (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < sx && y < sy && z < sz ? vox[((z + 1) * X + x + 1) * Y + y + 1] : 0);
  for (const dir of DIRS) for (let z = 1; z < Z - 1; z += 62) for (let x = 1; x < X - 1; x += 62) block(vox, X, Y, x, Math.min(X - 1, x + 62), 1, Y - 1, z, Math.min(Z - 1, z + 62), dir, out, false);
  return out.d.slice(0, out.n);
}

// The same for a piece cut out of something bigger: `vox` holds a rim of `p` voxels of what lies around it, so no face is made where the next piece goes on. Faces count from one voxel before the piece, as in meshModel.
export function meshPiece(vox, X, Y, Z, p, up = 0) { // `up`: how far above the bottom of the piece the grid begins
  const out = new Buf(4096); for (const dir of DIRS) for (let z = p; z < Z - p; z += 62) for (let x = p; x < X - p; x += 62) block(vox, X, Y, x, Math.min(X - p, x + 62), p, Y - p, z, Math.min(Z - p, z + 62), dir, out, false);
  const q = out.d.slice(0, out.n), o = p - 1; for (let i = 0; i < q.length; i += 2) q[i] += shift(-o, up - o, -o); return q;
}

// Light-tracing data: one bit per voxel in 4x4x4 bricks, plus an average surface colour per brick.
export const BR = 4;
const TINY = new Uint8Array(256); for (const k of ['TUFT', 'TUFTDRY', 'FPINK', 'FYELLOW', 'FWHITE', 'FRED']) TINY[M[k]] = 1;
export function bricks(w, mesh) {
  const { W, H, D, vox } = w, bx = W / BR, by = H / BR, bz = D / BR, occ = new Uint32Array(bx * by * bz * 2);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const o = (z * W + x) * H, b0 = ((z >> 2) * bx + (x >> 2)) * by, hiw = (z & 3) >> 1, sh = (x & 3) + ((z & 1) << 4); let y = 0; for (; y < H; y++) { const m = vox[o + y]; if (m && !WATERY[m] && !TINY[m]) occ[(b0 + (y >> 2)) * 2 + hiw] |= 1 << sh + ((y & 3) << 2); } }
  const n = bx * by * bz, acc = new Float32Array(n * 5), act = new Uint8Array(n), q = mesh.quads, end = mesh.inner ?? q.length;
  const mark = (x, y, z) => { x = Math.floor(x / 4 - .5); y = Math.floor(y / 4 - .5); z = Math.floor(z / 4 - .5); for (let c = 0; c < 2; c++) for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const X = x + a, Y = y + b, Z = z + c; if (X >= 0 && Y >= 0 && Z >= 0 && X < bx && Y < by && Z < bz) act[(Z * bx + X) * by + Y] = 1; } };
  for (let i = 0; i < end; i += 2) {
    const b = q[i + 1], [x, y, z, d] = unpack(q[i]), wd = (b & 63) + 1, ht = (b >>> 6 & 63) + 1, m = MATS[b >>> 12 & 255], ax = d >> 1, s = d & 1 ? -1 : 1;
    for (let v = 0; v < ht; v += 4) for (let u = 0; u < wd; u += 4) {
      const aw = Math.min(4, wd - u), ah = Math.min(4, ht - v), cu = u + aw / 2, cv = v + ah / 2, area = aw * ah;
      const px = ax === 0 ? x + .5 : x + cu, py = ax === 1 ? y + .5 : y + cv, pz = ax === 0 ? z + cu : ax === 1 ? z + cv : z + .5;
      const k = (((pz >> 2) * bx + (px >> 2)) * by + (py >> 2)) * 5; acc[k] += m.rgb[0] * area; acc[k + 1] += m.rgb[1] * area; acc[k + 2] += m.rgb[2] * area; acc[k + 3] += m.glow * area; acc[k + 4] += area;
      const f = 2.1 * s; mark(px + (ax === 0 ? f : 0), py + (ax === 1 ? f : 0), pz + (ax === 2 ? f : 0));
    }
  }
  const col = new Uint8Array(bx * by * bz * 4); // texture order x, y, z
  for (let z = 0; z < bz; z++) for (let y = 0; y < by; y++) for (let x = 0; x < bx; x++) { const k = ((z * bx + x) * by + y) * 5, o = ((z * by + y) * bx + x) * 4, t = acc[k + 4]; if (t) { for (let c = 0; c < 3; c++) col[o + c] = Math.sqrt(acc[k + c] / t) * 255; col[o + 3] = Math.min(255, acc[k + 3] / 16 * 255); } else { col[o] = col[o + 1] = 170; col[o + 2] = 150; } }
  const cells = []; for (let z = 0; z < bz; z++) for (let x = 0; x < bx; x++) for (let y = 0; y < by; y++) if (act[(z * bx + x) * by + y]) cells.push(x | y << 8 | z << 16);
  return { bx, by, bz, occ, col, cells: new Uint32Array(cells) };
}
