// A house on any outline: the walls follow a polygon, whatever its angles are, and are drawn in small voxels of 7.5 cm. Who draws a wall sees it unrolled: u from left to right as one stands before it, v upwards, k into the wall, below 0 out of it. All three in small voxels.
import { M, SOLID } from './materials.js';

const { floor, ceil, min, max, hypot } = Math, DEEP = 8;
// poly: [x, z] in big voxels, y0 to y1 the height. face(e, u, v, k, L): the material on the wall that begins at point e, L long; 0 is a hole, undefined leaves what is there (outside) or the heart (inside).
// out: how far things stand out of the wall. up: how many big voxels of teeth or railing above y1. roof: material or function (X, Z). cut(x, y, z): a passage through the house, 0 for air, a material for its lining, -1 for neither. floor: one walks on its roof.
export function outline(c, poly, y0, y1, face, { out = 4, up = 4, roof = M.STEP, heart = M.STONE2, cut = null, floor: walked = 0 } = {}) {
  const n = poly.length, { fine, W, H, inb, I, gh, gf, gm, lock, taken } = c; let area = 0; for (let i = 0; i < n; i++) { const [a, b] = poly[i], [p, q] = poly[(i + 1) % n]; area += a * q - p * b; }
  const way = area > 0 ? 1 : -1, E = poly.map(([a, b], i) => { const [p, q] = poly[(i + 1) % n], l = hypot(p - a, q - b), ux = (p - a) / l, uz = (q - b) / l; return { a, b, ux, uz, l, nx: -uz * way, nz: ux * way }; }); // n points into the house
  const inside = (x, z) => { let r = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [a, b] = poly[i], [p, q] = poly[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) r = !r; } return r; };
  // the place in front of a wall: which one, u and k. At a corner outside both walls are asked, the nearer one wins.
  const where = (x, z) => { let best = 1e9, r = null; const s = inside(x, z); for (let e = 0; e < n; e++) { const w = E[e], t = (x - w.a) * w.ux + (z - w.b) * w.uz, d = (x - w.a) * w.nx + (z - w.b) * w.nz, over = max(0, -t, t - w.l), q = hypot(over, d); if (q < best - 1e-6) { best = q; r = [e, (way > 0 ? w.l - t : t) * 4, (s ? q : -q) * 4, w.l * 4]; } } return r; };
  const X = poly.map(p => p[0]), Z = poly.map(p => p[1]), m1 = out / 4, top = (y1 - y0) * 4, all = (y1 + up - y0) * 4, col = new Array(16);
  for (let z = floor(min(...Z) - m1); z <= max(...Z) + m1; z++) for (let x = floor(min(...X) - m1); x <= max(...X) + m1; x++) { if (!inb(x, z)) continue; let near = 0, any = 0;
    for (let q = 0; q < 16; q++) { const w = col[q] = where(x + ((q & 3) + .5) / 4, z + ((q >> 2) + .5) / 4); if (w[2] < -out) { col[q] = null; continue; } any = 1; if (w[2] < DEEP) near = 1; } if (!any) continue;
    let high = 0, low = 0; const cell = new Uint8Array(64), i = I(x, z);
    for (let y = y0; y < y1 + up; y++) { if (y < 0 || y >= H) continue; const v0 = (y - y0) * 4; let cnt = 0, held = 0, sum = 0, one = 1; const old = c.vox[i * H + y], was = fine.has(x, y, z) ? fine.open(x, y, z) : -1, rest = SOLID[old] ? old : 0; /* what was there before: `cnt` counts the house alone, `sum` both */ let pass = -1; if (cut) { pass = cut(x + .5, y + .5, z + .5); for (let q = 0; q < 8 && pass < 0; q++) if (cut(x + (q & 1), y + (q >> 1 & 1), z + (q >> 2)) >= 0) pass = 1; }
      if (!near && pass < 0) { if (y < y1) { c.set(x, y, z, y === y1 - 1 ? (typeof roof === 'function' ? roof(x * 4, z * 4) : roof) : heart); if (!low) low = y || 1; high = y + 1; } continue; }
      for (let q = 0; q < 16; q++) for (let e = 0; e < 4; e++) { const w = col[q], v = v0 + e, k = (q & 3) + e * 4 + (q >> 2) * 16; let m; if (w) { m = face(w[0], w[1], v, w[2], w[3]); if (m === undefined && w[2] >= 0 && v < top) m = v === top - 1 ? (typeof roof === 'function' ? roof(x * 4 + (q & 3), z * 4 + (q >> 2)) : roof) : heart; if (cut && w[2] > -out && m) { const p = cut(x + ((q & 3) + .5) / 4, y + (e + .5) / 4, z + ((q >> 2) + .5) / 4); if (p >= 0) m = p; } } if (m === undefined) { held++; m = was < 0 ? rest : fine.cell[was + k]; } else if (m) cnt++; cell[k] = m; if (m) sum++; }
      if (held === 64) continue; if (!sum) { c.set(x, y, z, 0); if (was >= 0) fine.cell.fill(0, was, was + 64); continue; }
      for (let k = 1; k < 64; k++) if (cell[k] !== cell[0]) { one = 0; break; }
      if (cnt > 26) { c.set(x, y, z, cell[21] || cell[42] || cell.find(m => m)); if (!low) low = y || 1; high = y + 1; } else c.set(x, y, z, sum > 26 ? rest || cell.find(m => m) : 0);
      if (one && !fine.has(x, y, z)) continue; const o = fine.open(x, y, z, true); /* may make room, so first */ fine.cell.set(cell, o); }
    if (!high) continue; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (inb(x + u, z + v)) taken[i + u + v * W] = 1; if (low > gh[i] + 6 || cut && cut(x + .5, gh[i] + 2.5, z + .5) === 0) continue; if (walked && high <= y1) { gh[i] = gf[i] = y1; gm[i] = c.get(x, y1 - 1, z); lock[i] = 2; continue; } gh[i] = gf[i] = max(gh[i], high); gm[i] = M.STONE2; lock[i] = 7; if (!walked) c.roofs?.add(i); }
}
