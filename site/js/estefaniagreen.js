// Trees and plants of Estefânia: plane trees along the rails, in the garden and on the road to the station, the wood of the valley, hedges at the edge.
import { M, SOLID } from './materials.js';
import { h2, n2 } from './world.js';
import { grower, TONES } from './grow.js';

const { max, min, hypot, round, floor, ceil, abs, sin, cos } = Math, PLANE = [M.PLEAF3, M.PLEAF1, M.PLEAF1, M.PLEAF2];
const k3 = (x, z) => h2(z, x) * 3 | 0;
export function* plantEstefania(c) {
  const { set, get, I, inb, lock, gh, W, H, fine, topOf, n3 } = c, NEXT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; let cells = new Map();
  const bark = (X, Y, Z) => { const n = n3(X * .16, Y * .11, Z * .16); return n > .58 ? M.PLANE3 : n > .42 ? M.PLANE1 : M.PLANE2; }; // the bark of a plane tree falls off in patches
  const g = grower((X, Y, Z, m, wood) => { X = round(X); Y = round(Y); Z = round(Z); const x = X >> 2, y = Y >> 2, z = Z >> 2; if (!inb(x, z) || y < 0 || y >= H) return; const k = (z * W + x) * H + y, w = get(x, y, z); if (w && SOLID[w] && !cells.has(k)) return; if (!wood && fine.has(x, y, z) && fine.get(X, Y, Z)) return; fine.set(X, Y, Z, m === M.PLANE1 ? bark(X, Y, Z) : m); const e = cells.get(k); if (e) { e.n++; if (wood) e.w++; } else cells.set(k, { n: 1, w: wood ? 1 : 0 }); });
  const done = (leafM, woodM = M.TRUNK, stem) => { for (const [k, e] of cells) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0, root = stem && (x !== stem[0] || z !== stem[2]); if (e.w > 9 && !root) set(x, y, z, woodM); else if (e.n > 7 && !get(x, y, z)) set(x, y, z, leafM); } for (const k of cells.keys()) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0; for (const [a, b, d] of NEXT) if (!get(x + a, y + b, z + d) && !fine.has(x + a, y + b, z + d)) fine.open(x + a, y + b, z + d, true); } cells = new Map(); };
  const foot = (x, z) => [x * 4 + 2, topOf(x, z) * 4 - 1, z * 4 + 2];
  const plane = (x, z, h, r, sd = x * 7 + z) => { const B = foot(x, z); g.crown(B, h * 4, r * 4, sd, { lean: 9, fork: .55, limbs: 4, trunk: 3.2, pad: 1.8, fill: 1.35, rise: .8, under: .35, flat: .72, spot: .1, spotM: M.PLEAFY, tones: PLANE, bark: M.PLANE1 }); done(M.PLEAF1, M.PLANE1, [x, B[1] >> 2, z]); stem(x, (B[1] >> 2) + 1, z, 14, M.PLANE1); }; // all but the middle of the trunk is only drawn: roots and forks would be steps that lead over a wall. It goes up unseen into the crown
  const shrub = (x, y, z, s, T, o, m = M.BUSH2) => { g.shrub(x * 4 + 2, y * 4, z * 4 + 2, s * 4, s * 3, s * 4, round(x * 911 + z * 3571), T, o); done(m, 0); }, stem = (x, y, z, h, m) => { for (let v = y; v < y + h; v++) if (!get(x, v, z) || !SOLID[get(x, v, z)]) { fine.open(x, v, z, true); set(x, v, z, m); } }; // a plant never carries anybody, only the middle of a trunk stops the feet

  // --- plane trees beside the rails, on the road to the station and on the lane of the garden. The last three have high bare trunks, as in reality: one looks under their crowns at the rails and the beam ---
  for (const [x, z, h, r] of [[62, 72, 9, 7], [86, 91, 10, 8], [107, 101, 9, 7], [124, 104, 10, 8], [142, 91, 9, 7], [158, 63, 10, 8], [169, 51, 9, 7], [218, 30, 9, 7], [235, 25, 10, 8], [252, 22, 9, 7], [268, 29, 10, 8], [283, 38, 9, 7], [298, 47, 18, 6], [316, 57, 19, 6], [331, 66, 20, 6]]) if (inb(x, z)) plane(x, z, h, r);
  for (const [x, z, h, r] of [[378, 566, 8, 6], [378, 586, 9, 6], [378, 606, 8, 6], [378, 625, 9, 6], [441, 426, 8, 5], [206, 214, 9, 7], [272, 216, 8, 6]]) plane(x, z, h, r);
  for (const [k, [x, z]] of c.squares.entries()) plane(x, z, 10 + (k * 7 & 3), 7 + (k & 1));
  yield [.73, 'Planting the plane trees'];
  for (const [x, z, y] of c.olives) { g.crown([x * 4 + 2, y * 4 - 1, z * 4 + 2], 13, 13, x * z, { lean: 5, fork: .7, limbs: 3, trunk: 1.5, pad: 1.1, fill: 1.5, rise: .8, under: .3, flat: .8, spot: 0, tones: TONES.olive, bark: M.PLANE3 }); done(M.BUSH3, M.PLANE3); }
  for (const [x, z, y] of c.fruit || []) { g.crown([x * 4 + 2, y * 4 - 1, z * 4 + 2], 12, 11, x * z, { lean: 4, fork: .7, limbs: 3, trunk: 1.4, pad: 1.1, fill: 1.5, rise: .85, under: .35, flat: .85, spot: .06, spotM: k3(x, z) ? M.SALMON : M.FYELLOW, tones: TONES.fresh, bark: M.TRUNK }); done(M.BUSH2, M.TRUNK); } // oranges and lemons in the yards
  // --- the tall Norfolk pine of the small garden, others on the skyline, a palm ---
  const norfolk = (x, z, h) => { const B = foot(x, z); g.norfolk(B, h * 4, x * 31 + z); done(M.NORFOLK, M.TRUNK, [x, B[1] >> 2, z]); stem(x, (B[1] >> 2) + 1, z, 14, M.TRUNK); };
  norfolk(333, 25, 38); norfolk(212, 590, 42); norfolk(470, 150, 34); { const x = 316, z = 460; g.palm(foot(x, z), 44, 77); done(M.PALM, M.PALMTRUNK); }
  yield [.75, 'Planting the wood of the valley'];

  // --- the wood in the valley and the gardens behind the houses: near the streets and below the garden in small voxels, elsewhere in whole ones ---
  const KIND = ['round', 'pine', 'oak', 'round', 'cedar']; let nf = 0;
  for (let j = 0; j < 92; j++) for (let i = 0; i < 74; i++) {
    const x = round(i * 7 + (j & 1) * 3.5 + (h2(i, j) - .5) * 5), z = round(j * 7 + (h2(j, i + 9) - .5) * 5); if (!inb(x, z) || x < 5 || z < 5 || x > W - 6 || z > c.D - 6) continue; const at = I(x, z), f = c.far[at]; if (lock[at] || f < 5) continue;
    const grove = n2(x * .018 + 3, z * .018), valley = z > 556 && x < 378 || x < 250 && z > 250 || x > 452 && z > 470; if (grove < (valley ? .3 : .5) || get(x, round(gh[at]) + 3, z)) continue;
    const r = min(f - 1.5, 4.2 + h2(i * 3, j * 5) * 3.6), y = round(gh[at]), kind = KIND[(i * 2 + j * 3 + (h2(i, j * 3) * 2 | 0)) % 5]; let h = 4 + h2(i * 7, j) * 7; const room = hypot(x - 316, (z - 550) * .7) < 110 && z > 540 ? 62 - y - r * 1.7 : 99; if (r < 3 || room < 3) continue; h = min(h, room); // from the garden one looks over the trees at the old town
    if (nf < 110 && (f < 15 && (z < 130 || z > 480) || z > 556 && z < 612 && x > 250 && x < 376)) { nf++; const B = foot(x, z), S = [x, B[1] >> 2, z]; if (kind === 'pine' && room > 20) { g.pine(foot(x, z), (h + 5) * 4, r * 4.6, i * 91 + j * 17); done(M.UMBRELLA, M.TRUNK, S); } else { g.crown(foot(x, z), h * 4 + r, r * 4, i * 57 + j * 31, { lean: 7, fork: .6, limbs: 3, trunk: 2.4, pad: 2.1, fill: 1.35, rise: kind === 'cedar' ? 1.25 : .95, under: .4, flat: kind === 'cedar' ? .5 : .74, spot: 0, tones: kind === 'oak' ? TONES.olive : kind === 'cedar' ? TONES.pine : kind === 'pine' ? TONES.fresh : TONES.green }); done(kind === 'oak' ? M.BUSH3 : M.BUSH1, M.TRUNK, S); } stem(x, S[1] + 1, z, 14, M.TRUNK); if (nf % 25 === 0) yield [.76, 'Planting the wood of the valley']; }
    else { const m = { round: M.BUSH1, pine: M.UMBRELLA, oak: M.BUSH2, cedar: M.NORFOLK }[kind], q = ceil(r) + 1, top = kind === 'cedar' ? 1.5 : kind === 'pine' ? .55 : 1; for (let v = 0; v < h + r; v++) set(x, y + v, z, M.TRUNK); const cy = y + h + (kind === 'pine' ? 5 : 0) + r * .5; for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) for (let v = -q; v <= q * 1.6; v++) { const e = (a * a + b * b) / (r * r) + (v / (r * (v > 0 ? top : .6))) ** 2 + (n3((x + a) * .45, (cy + v) * .45, (z + b) * .45) - .5) * 1.1; if (e < 1 && inb(x + a, z + b) && !get(x + a, round(cy + v), z + b)) set(x + a, round(cy + v), z + b, c.h3(x + a, v + y, z + b) > .8 ? M.BUSH2 : m); } }
  }
  // undergrowth, tufts and flowers, and ivy on the tall walls that nobody reaches
  for (let k = 0; k < 260; k++) { const x = 6 + h2(k, 3) * (W - 12) | 0, z = 6 + h2(k, 8) * (c.D - 12) | 0, i = I(x, z), f = c.far[i], s = 1.1 + h2(k, 5) ** 2 * 2.2; if (lock[i] || f < 2.5 || f > 24 || get(x, round(gh[i]) + 1, z)) continue; shrub(x, gh[i] + s * .2, z, min(s, f - 1), [TONES.green, TONES.fresh, TONES.olive][k % 3], k % 4 ? {} : { spot: .06, spotM: [M.FRED, M.FWHITE, M.FLILAC][k % 3] }); }
  for (let z = 4; z < c.D - 4; z++) for (let x = 4; x < W - 4; x++) { const i = I(x, z); if (lock[i]) continue; const m = c.gm[i], y = round(gh[i]); if (get(x, y, z) || get(x, y - 1, z) !== m || m === M.PATH || m === M.PATHHI) continue; const r = h2(x * 3 + 1, z * 7 + 5); if (r < .04) set(x, y, z, r < .004 ? [M.FYELLOW, M.FWHITE, M.FLILAC][k3(x, z)] : r < .022 ? M.TUFT : M.BUSH2);
    let hi = 0, ox = 0, oz = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = I(x + a, z + b), h = lock[q] === 1 || lock[q] === 2 || lock[q] === 7 && c.gs[q] === M.STONE ? gh[q] : 0; if (h > hi) { hi = h; ox = a; oz = b; } } if (hi < y + 5) continue; const curtain = n2(x * .09 + 7, z * .09 + (x + z) * .02) > .5, len = 3 + n2(x * .2, z * .2) * 16;
    for (let v = y; v < hi; v++) { const s = get(x + ox, v, z + oz); if (s !== M.STONE && s !== M.STONE2 || get(x, v, z)) continue; const n = n3(x * .16, v * .16, z * .16); if (n > .6) set(x + ox, v, z + oz, M.MOSS); if (curtain && v > hi - len && n > .32 || v < y + 3 && n > .5) set(x, v, z, [M.BUSH1, M.BUSH2, M.BUSH1, M.BUSH3][c.h3(z, v, x) * 4 | 0]); } }
  yield [.78, 'Planting the wood of the valley'];
  // --- beds and tubs ---
  for (const [k, [x, z, y, s = 1.7, all]] of c.beds.entries()) if (all || s < 1.5 || k % 2 === 0) shrub(x, y - .2, z, s, k % 3 ? TONES.fresh : TONES.green, k % 4 ? {} : { spot: .08, spotM: M.FRED });
}
