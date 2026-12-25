// A dense forest that costs little: a dozen trees are grown from small voxels once, each in four directions, and then set down thousands of times.
// The copies share their small voxels in the store (`fine`), so a hill full of trees needs hardly more memory for them than one tree of each kind.
import { M, SOLID } from './materials.js';
import { grower, TONES } from './grow.js';

const { round } = Math;
export const KINDS = [ // foot to the crown and radius of the crown, in world voxels
  ['oak', 13, 7, TONES.green, M.BUSH1], ['oak', 17, 8, TONES.olive, M.BUSH3], ['oak', 10, 6, TONES.fresh, M.BUSH2], ['oak', 20, 7.5, TONES.green, M.BUSH1], ['pine', 24, 8, 0, M.UMBRELLA], ['pine', 28, 7, 0, M.UMBRELLA], ['cedar', 12, 6.5, TONES.pine, M.NORFOLK], ['cedar', 16, 7, TONES.pine, M.NORFOLK], ['oak', 6, 4.6, TONES.green, M.BUSH2], ['shrub', 0, 3, TONES.green, M.BUSH2], ['shrub', 0, 2.2, TONES.fresh, M.BUSH2], ['shrub', 0, 3.6, TONES.olive, M.BUSH1],
];
// Room for one more cut voxel in the store. Returns its number.
export const fresh = f => { const r = ++f.n; if (r * 64 > f.cell.length) { const n = new Uint8Array(f.cell.length * 2); n.set(f.cell); f.cell = n; } return r; };
// Anything that `draw` makes with a grower around the foot [2, 0, 2], in four directions: [x, y, z, number in the store or 0 for air beside a leaf, material of the whole voxel or 0]. `draw` has to do the same every time.
export function copies(f, draw, leaf) {
  return [0, 1, 2, 3].map(turn => {
    const cells = new Map(), put = (X, Y, Z, m, wood) => { X = round(X); Y = round(Y); Z = round(Z); for (let k = 0; k < turn; k++) [X, Z] = [Z, -X - 1]; const k = `${X >> 2},${Y >> 2},${Z >> 2}`; let e = cells.get(k); if (!e) cells.set(k, e = { d: new Uint8Array(64), n: 0, w: 0 }); const i = (X & 3) + ((Y & 3) << 2) + ((Z & 3) << 4); if (!e.d[i]) { e.n++; if (wood) e.w++; } e.d[i] = m; };
    draw(grower(put), put);
    const out = [], air = new Set(); for (const [k, e] of cells) { const [x, y, z] = k.split(',').map(Number), n = fresh(f); f.cell.set(e.d, (n - 1) * 64); out.push([x, y, z, n, e.w > 9 ? M.TRUNK : e.n > 7 ? leaf : 0]); for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const q = `${x + a},${y + b},${z + c}`; if (!cells.has(q)) air.add(q); } }
    for (const q of air) out.push([...q.split(',').map(Number), 0, 0]); return out;
  });
}
// One kind of tree. `more` changes what grower.crown gets.
export const shapes = (f, [kind, h, r, tones, leaf, more], sd) => copies(f, g => {
  if (kind === 'pine') g.pine([2, -1, 2], h * 4, r * 4, sd); else if (kind === 'shrub') g.shrub(2, r * 1.2, 2, r * 4, r * 3, r * 4, sd, tones, {}); else g.crown([2, -1, 2], h * 4, r * 4, sd, { lean: 7, fork: .6, limbs: 3, trunk: kind === 'cedar' ? 3 : 2.6, pad: 2.1, fill: 1.35, rise: kind === 'cedar' ? 1.3 : .95, under: .4, flat: kind === 'cedar' ? .5 : .74, spot: 0, tones, ...more });
}, leaf);
export function* forest({ W, H, D, vox, gh, far, taken, fine, h2, n2, share = 1 }, a = 0, b = 1) {
  const kinds = [], none = fresh(fine); for (const [k, s] of KINDS.entries()) { kinds.push(shapes(fine, s, 4001 + k * 77)); yield [a + (b - a) * .3 * k / KINDS.length, 'Planting the hill']; }
  const own = fine.n; let trees = 0, cells = 0;
  const put = (s, X, Y, Z) => { for (const [x, y, z, n, m] of s) { const x1 = X + x, y1 = Y + y, z1 = Z + z; if (x1 < 1 || z1 < 1 || y1 < 0 || x1 >= W - 1 || z1 >= D - 1 || y1 >= H - 1) continue; const c = z1 * W + x1, o = c * H + y1; if (far[c] < 3.8 && y1 < gh[c] + 8) continue; /* the path stays free */ if (SOLID[vox[o]] || !n && vox[o]) continue; const k = fine.at(x1, y1, z1, true); if (fine.blk[k] && fine.blk[k] !== none) continue; if (n && !share) { const q = fresh(fine); fine.cell.copyWithin((q - 1) * 64, (n - 1) * 64, n * 64); fine.blk[k] = q; } else fine.blk[k] = n || none; if (n) { cells++; if (m) vox[o] = m; } } trees++; };
  const S = 10, nz = D / S | 0, nx = W / S | 0; for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const x = round(i * S + (j & 1) * S / 2 + h2(i, j) * 6), z = round(j * S + h2(j, i + 9) * 6); if (x < 9 || z < 9 || x > W - 10 || z > D - 10) continue; const at = z * W + x, low = h2(i * 5, j * 3) > .8; if (taken[at] || far[at] < 4.2) continue; const k = low ? 9 + (h2(i, j * 7) * 3 | 0) : far[at] < 7 ? 8 : (n2(x * .02, z * .02) * 9 + h2(i * 3, j) * 8 | 0) % 8;
    if (!low || far[at] > 6) put(kinds[k][h2(i * 7, j) * 4 | 0], x, gh[at], z); const u = x + 5, w = z + 4; if (u < W - 9 && w < D - 9 && h2(i, j * 11) > .55 && far[w * W + u] > 6 && !taken[w * W + u]) put(kinds[9 + (h2(j, i) * 3 | 0)][i + j & 3], u, gh[w * W + u], w);
  } if (j % 8 === 7) yield [a + (b - a) * (.3 + .7 * j / nz), 'Planting the hill']; }
  return { trees, cells, shapes: own };
}
// After planting: gaps between rocks and leaning trees out of which nobody could climb again get stones at the bottom, one layer at a time, until a jump leads out. `near` marks the ground to look at. It only looks as far as `most` places.
export function pits({ W, H, vox, gh, fine }, near, stone, most = 60) {
  const S = (x, y, z) => y < 0 || y < H && SOLID[vox[(z * W + x) * H + y]] === 1, row = (x, z, y) => S(x - 1, y, z - 1) || S(x, y, z - 1) || S(x - 1, y, z) || S(x, y, z), free = (x, z, y) => { for (let v = y; v < y + 6; v++) if (row(x, z, v)) return false; return true; }; let laid = 0;
  const shut = (x, z, y) => { const l = [[x, z, y]], seen = new Set([z * W + x + y * 1e7]); for (let i = 0; i < l.length; i++) { const [x, z, y] = l[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; for (let u = 0; u <= 4; u++) { if (u > 1 && row(x, z, y + 5 + u)) break; if (!free(X, Z, y + u)) continue; let v = y + u; if (!u) while (v > 0 && !row(X, Z, v - 1)) v--; else if (!row(X, Z, v - 1)) break; const k = Z * W + X + v * 1e7; if (!seen.has(k)) { seen.add(k); l.push([X, Z, v]); } break; } if (l.length > most) return null; } } return l; };
  for (let i = 0; i < near.length; i++) { const x = i % W, z = i / W | 0; if (!near[i] || x < 8 || z < 8 || x > W - 9 || z * W > near.length - 9 * W) continue;
    for (let n = 0; n < 5; n++) { let y = Math.max(gh[i], gh[i - 1], gh[i - W], gh[i - W - 1]); const top = y + 9; while (y < top && row(x, z, y)) y++; if (!free(x, z, y)) break; const l = shut(x, z, y); if (!l) break; const low = Math.min(...l.map(q => q[2])); for (const [a, b, c] of l) if (c === low) for (const [p, q] of [[a, b], [a - 1, b], [a, b - 1], [a - 1, b - 1]]) if (!S(p, c, q)) { const k = fine.at(p, c, q); if (k >= 0) fine.blk[k] = 0; vox[(q * W + p) * H + c] = stone; laid++; } } }
  return laid;
}
