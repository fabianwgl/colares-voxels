// A house that stands at an angle to the grid. It is drawn straight in a box of its own, in small voxels of 7.5 cm, and then turned into its place, so that nobody has to draw slanting windows.
// In the box: a runs along the house, h upwards, b across it. The walls of the box face out like this: 'w' a small, 'e' a large, 's' b small, 'n' b large.
import { M } from './materials.js';

const { floor, ceil, round, hypot, abs, min, max, atan2, sqrt } = Math;
// at: the place in the world of a = 0, b = 0. along: direction of a. side: 1 or -1, on which side b lies. y: height of h = 0. lo and hi: the corners of the box.
export function slant(c, { at: [ox, oz], along: [ax, az], side = 1, y, lo, hi }) {
  const l = hypot(ax, az), A = [ax / l, az / l], B = [-A[1] * side, A[0] * side], S = hi.map((v, i) => v - lo[i]), [NA, NH, NB] = S, v = new Uint8Array(NA * NH * NB), at = (a, h, b) => ((b - lo[2]) * NA + a - lo[0]) * NH + h - lo[1], inside = (a, h, b) => a >= lo[0] && h >= lo[1] && b >= lo[2] && a < hi[0] && h < hi[1] && b < hi[2];
  const get = (a, h, b) => inside(a, h, b) ? v[at(a, h, b)] : 0, set = (a, h, b, m) => { if (inside(a, h, b)) v[at(a, h, b)] = m; };
  // m: a material, 0 for air, or a function of a, h, b. Corners in any order.
  const box = (a0, h0, b0, a1, h1, b1, m) => { const f = typeof m === 'function' ? m : 0, [p0, p1] = a0 < a1 ? [a0, a1] : [a1, a0], [q0, q1] = b0 < b1 ? [b0, b1] : [b1, b0]; for (let b = max(q0, lo[2]); b < min(q1, hi[2]); b++) for (let a = max(p0, lo[0]); a < min(p1, hi[0]); a++) for (let h = max(h0, lo[1]); h < min(h1, hi[1]); h++) v[at(a, h, b)] = f ? f(a, h, b) : m; };
  // A wall of a block as a sheet: u from left to right as one stands before it, v upwards from h0, k into the wall, below 0 out of it. The same form as wallFrame in facade.js, so the tools for windows fit.
  const face = (f, a0, h0, b0, a1, b1) => { const L = f === 's' || f === 'n' ? a1 - a0 : b1 - b0, p = f === 's' ? (u, k) => [side < 0 ? a0 + u : a1 - 1 - u, b0 + k] : f === 'n' ? (u, k) => [side < 0 ? a1 - 1 - u : a0 + u, b1 - 1 - k] : f === 'w' ? (u, k) => [a0 + k, side < 0 ? b1 - 1 - u : b0 + u] : (u, k) => [a1 - 1 - k, side < 0 ? b0 + u : b1 - 1 - u];
    const F = { L, f, box: (u0, v0, k0, u1, v1, k1, m) => { const g = typeof m === 'function'; for (let u = round(u0); u < round(u1); u++) for (let k = round(k0); k < round(k1); k++) { const [a, b] = p(u, k); for (let w = round(v0); w < round(v1); w++) set(a, h0 + w, b, g ? m(u, w, k) : m); } }, at: (u, w, k) => { const [a, b] = p(u, k); return get(a, h0 + w, b); }, dot: (u, w, k, m) => { const [a, b] = p(u, k); set(a, h0 + w, b, m); } }; return F; };
  // A shape turned around an upright axis: r(t, y) gives the radius for t from 0 to 1. shape: round, square, oct
  const D = { round: hypot, oct: (p, q) => max(abs(p), abs(q), (abs(p) + abs(q)) * .7071), square: (p, q) => max(abs(p), abs(q)) };
  const turned = (a, b, h0, h1, r, m, shape = 'round') => { const d = D[shape], g = typeof m === 'function'; for (let h = h0; h < h1; h++) { const R = r((h - h0) / max(1, h1 - h0 - 1), h - h0), n = ceil(R); for (let q = -n; q < n; q++) for (let p = -n; p < n; p++) { const e = d(p + .5, q + .5); if (e < R) set(a + p, h, b + q, g ? m(a + p, h, b + q, e, atan2(q + .5, p + .5)) : m); } } };
  // The small voxel of the world, and back
  const place = (a, b) => [ox + (A[0] * a + B[0] * b) / 4, oz + (A[1] * a + B[1] * b) / 4];
  // Turn it into the world. each(i, x, z, top, bottom) is called for every column of big voxels that holds something, with the heights in big voxels of what stands there.
  const stamp = each => { const { fine, W, H, inb } = c, X = [], Z = []; for (const a of [lo[0], hi[0]]) for (const b of [lo[2], hi[2]]) { const [x, z] = place(a, b); X.push(x); Z.push(z); } const col = new Int32Array(16), cell = new Uint8Array(64);
    for (let z = floor(min(...Z)); z <= max(...Z); z++) for (let x = floor(min(...X)); x <= max(...X); x++) { if (!inb(x, z)) continue; let any = 0;
      for (let q = 0; q < 16; q++) { const u = (x + ((q & 3) + .5) / 4 - ox) * 4, w = (z + ((q >> 2) + .5) / 4 - oz) * 4, a = floor(u * A[0] + w * A[1]), b = floor(u * B[0] + w * B[1]); col[q] = inside(a, lo[1], b) ? at(a, lo[1], b) : -1; if (col[q] >= 0) any = 1; } if (!any) continue;
      let top = -1, low = 0; for (let k = 0; k < NH >> 2; k++) { const Y = y + (lo[1] >> 2) + k; if (Y < 0 || Y >= H) continue; let n = 0, one = 1; for (let q = 0; q < 16; q++) for (let e = 0; e < 4; e++) { const m = col[q] < 0 ? 0 : v[col[q] + k * 4 + e], i = (q & 3) + e * 4 + (q >> 2) * 16; cell[i] = m; if (m) n++; } if (!n) continue; for (let i = 1; i < 64; i++) if (cell[i] !== cell[0]) { one = 0; break; }
        if (n > 26) { c.set(x, Y, z, cell[21] || cell[42] || cell.find(m => m)); if (top < 0) low = Y; top = Y + 1; } if (one) { c.set(x, Y, z, cell[0]); continue; } const o = fine.open(x, Y, z, true); for (let i = 0; i < 64; i++) if (cell[i]) fine.cell[o + i] = cell[i]; }
      if (top > 0) each?.((z * W + x), x, z, top, low); } };
  return { box, get, set, face, turned, place, stamp, lo, hi };
}
