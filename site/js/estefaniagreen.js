// Trees and plants of Estefânia: plane trees along the rails, in the garden and on the road to the station, the wood of the valley, hedges at the edge.
import { M, SOLID } from './materials.js';
import { grower, TONES } from './grow.js';

const { max, min, hypot, round, floor, ceil, abs, sin, cos } = Math, PLANE = [M.PLEAF3, M.PLEAF1, M.PLEAF1, M.PLEAF2];
export function* plantEstefania(c) {
  const { set, get, I, inb, lock, gh, W, H, fine, topOf, n3 } = c, NEXT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; let cells = new Map();
  const bark = (X, Y, Z) => { const n = n3(X * .16, Y * .11, Z * .16); return n > .58 ? M.PLANE3 : n > .42 ? M.PLANE1 : M.PLANE2; }; // the bark of a plane tree falls off in patches
  const g = grower((X, Y, Z, m, wood) => { X = round(X); Y = round(Y); Z = round(Z); const x = X >> 2, y = Y >> 2, z = Z >> 2; if (!inb(x, z) || y < 0 || y >= H) return; const k = (z * W + x) * H + y, w = get(x, y, z); if (w && SOLID[w] && !cells.has(k)) return; if (!wood && fine.has(x, y, z) && fine.get(X, Y, Z)) return; fine.set(X, Y, Z, m === M.PLANE1 ? bark(X, Y, Z) : m); const e = cells.get(k); if (e) { e.n++; if (wood) e.w++; } else cells.set(k, { n: 1, w: wood ? 1 : 0 }); });
  const done = (leafM, woodM = M.TRUNK, stem) => { for (const [k, e] of cells) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0, root = stem && (x !== stem[0] || z !== stem[2]); if (e.w > 9 && !root) set(x, y, z, woodM); else if (e.n > 7 && !get(x, y, z)) set(x, y, z, leafM); } for (const k of cells.keys()) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0; for (const [a, b, d] of NEXT) if (!get(x + a, y + b, z + d) && !fine.has(x + a, y + b, z + d)) fine.open(x + a, y + b, z + d, true); } cells = new Map(); };
  const foot = (x, z) => [x * 4 + 2, topOf(x, z) * 4 - 1, z * 4 + 2];
  const plane = (x, z, h, r, sd = x * 7 + z) => { const B = foot(x, z); g.crown(B, h * 4, r * 4, sd, { lean: 9, fork: .55, limbs: 4, trunk: 3.2, pad: 1.8, fill: 1.35, rise: .8, under: .35, flat: .72, spot: .1, spotM: M.PLEAFY, tones: PLANE, bark: M.PLANE1 }); done(M.PLEAF1, M.PLANE1, [x, B[1] >> 2, z]); for (let y = (B[1] >> 2) + 1; y < (B[1] >> 2) + 15; y++) if (!get(x, y, z) || !SOLID[get(x, y, z)]) { fine.open(x, y, z, true); set(x, y, z, M.PLANE1); } }; // all but the middle of the trunk is only drawn: roots and forks would be steps that lead over a wall. It goes up unseen into the crown
  const shrub = (x, y, z, s, T, o, m = M.BUSH2) => { g.shrub(x * 4 + 2, y * 4, z * 4 + 2, s * 4, s * 3, s * 4, round(x * 911 + z * 3571), T, o); done(m); };

  // --- plane trees beside the rails, on the road to the station and on the lane of the garden ---
  for (const [x, z, h, r] of [[62, 72, 9, 7], [86, 91, 10, 8], [107, 101, 9, 7], [124, 104, 10, 8], [142, 91, 9, 7], [158, 63, 10, 8], [169, 51, 9, 7], [218, 30, 9, 7], [235, 25, 10, 8], [252, 22, 9, 7], [268, 29, 10, 8], [283, 38, 9, 7], [298, 47, 10, 8], [316, 57, 10, 8], [331, 66, 11, 9]]) if (inb(x, z)) plane(x, z, h, r);
  for (const [x, z, h, r] of [[378, 566, 8, 6], [378, 586, 9, 6], [378, 606, 8, 6], [378, 625, 9, 6], [441, 426, 8, 5], [206, 214, 9, 7], [272, 216, 8, 6]]) plane(x, z, h, r);
  for (const [k, [x, z]] of c.squares.entries()) plane(x, z, 10 + (k * 7 & 3), 7 + (k & 1));
  yield [.73, 'Planting the plane trees'];
  for (const [x, z, y] of c.olives) { g.crown([x * 4 + 2, y * 4 - 1, z * 4 + 2], 13, 13, x * z, { lean: 5, fork: .7, limbs: 3, trunk: 1.5, pad: 1.1, fill: 1.5, rise: .8, under: .3, flat: .8, spot: 0, tones: TONES.olive, bark: M.PLANE3 }); done(M.BUSH3, M.PLANE3); }
  // --- beds and tubs ---
  for (const [k, [x, z, y, s = 1.7, all]] of c.beds.entries()) if (all || s < 1.5 || k % 2 === 0) shrub(x, y - .2, z, s, k % 3 ? TONES.fresh : TONES.green, k % 4 ? {} : { spot: .08, spotM: M.FRED });
}
