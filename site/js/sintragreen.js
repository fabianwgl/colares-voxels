// Trees and plants of Sintra: planes in the squares and along the Volta, a dark wood on every slope, moss and ivy on the walls, hedges at the edge.
// Only what stands near a street is grown from small voxels; further up the slopes crowns are made of whole ones, which is all the eye sees there.
import { M, SOLID } from './materials.js';
import { K } from './sintracolors.js';
import { grower, TONES } from './grow.js';
import { VOLTA } from './sintratown.js';

const { max, min, hypot, round, floor, ceil, abs, sin, cos } = Math;
// Lines that stay open: from the lookout to the two chimneys, from the lower Volta to the palace, and the evening sun on the lookout. [from, to, room on both sides]
const VIEWS = [[[268, 113, 397], [44, 138, 318], 9], [[268, 113, 397], [58, 138, 327], 9], [[214, 72, 221], [52, 132, 322], 14], [[275, 112, 403], [120, 140, 456], 9], [[134, 72, 60], [150, 95, 60], 14]];
export function* plantTown(c) {
  const { set, get, I, inb, lock, gh, gm, far, W, H, D, R, pick, n2, n3, h2, h3, curve, fine, topOf } = c, NEXT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; let cells = new Map();
  const g = grower((X, Y, Z, m, wood) => { X = round(X); Y = round(Y); Z = round(Z); const x = X >> 2, y = Y >> 2, z = Z >> 2; if (!inb(x, z) || y < 0 || y >= H) return; const k = (z * W + x) * H + y, w = get(x, y, z); if (w && SOLID[w] && !cells.has(k)) return; if (!wood && fine.has(x, y, z) && fine.get(X, Y, Z)) return; fine.set(X, Y, Z, m); const e = cells.get(k); if (e) { e.n++; if (wood) e.w++; } else cells.set(k, { n: 1, w: wood ? 1 : 0 }); });
  const done = (leafM, woodM = M.TRUNK) => { for (const [k, e] of cells) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0; if (e.w > 9) set(x, y, z, woodM); else if (e.n > 7 && !get(x, y, z)) set(x, y, z, leafM); } for (const k of cells.keys()) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0; for (const [a, b, d] of NEXT) if (!get(x + a, y + b, z + d) && !fine.has(x + a, y + b, z + d)) fine.open(x + a, y + b, z + d, true); } cells = new Map(); };
  const clear = (x, z, r, top) => VIEWS.every(([a, b, room]) => { const ux = b[0] - a[0], uz = b[2] - a[2], t = max(0, min(1, ((x - a[0]) * ux + (z - a[2]) * uz) / (ux * ux + uz * uz))); return hypot(a[0] + ux * t - x, a[2] + uz * t - z) > r + room * (.3 + t) || top < a[1] + (b[1] - a[1]) * t - 8 - room * t; });
  const foot = (x, z) => [x * 4 + 2, topOf(x, z) * 4 - 1, z * 4 + 2];
  const plane = (x, z, h, r, sd) => { g.crown(foot(x, z), h * 4, r * 4, sd, { lean: 5, fork: .7, limbs: 4, trunk: 3, pad: 1.9, fill: 1.5, rise: .75, under: .3, flat: .72, spot: .05, spotM: M.LEAFGO, tones: TONES.fresh, bark: K.GRAN1 }); done(M.BUSH2, K.GRAN1); };
  const norfolk = (x, z, h) => { g.norfolk(foot(x, z), h * 4, x * 31 + z); done(M.NORFOLK); };
  const shrub = (x, y, z, s, T, o, m = M.BUSH2) => { g.shrub(x * 4 + 2, y * 4, z * 4 + 2, s * 4, s * 3, s * 4, round(x * 911 + z * 3571), T, o); done(m); };
  // is there room for a trunk, and for a crown above the houses next to it
  const free = (x, z, r) => { for (let b = -r; b <= r; b += max(1, r)) for (let a = -r; a <= r; a += max(1, r)) { const X = round(x + a), Z = round(z + b); if (!inb(X, Z) || lock[I(X, Z)]) return false; } return true; };

  // --- marks on the skyline ---
  for (const [x, z, h] of [[318, 440, 34], [362, 306, 38], [98, 548, 30], [262, 130, 32], [388, 470, 40]]) if (clear(x, z, 8, gh[I(x, z)] + h)) norfolk(x, z, h);
  g.palm(foot(88, 290), 52, 1511); done(M.PALM, M.PALMTRUNK);
  // --- planes in the squares ---
  for (const [x, z, h, r] of [[118, 580, 7, 5], [130, 586, 6, 5], [150, 582, 7, 5], [100, 306, 8, 7], [120, 306, 8, 7], [100, 410, 8, 6], [118, 414, 7, 6], [240, 344, 9, 7], [258, 334, 9, 7], [92, 154, 7, 5], [92, 180, 7, 5], [122, 96, 8, 6], [122, 38, 8, 6]]) if (clear(x, z, r, topOf(x, z) + h + r * 1.7) && lock[I(x, z)] === 1) plane(x, z, h, r, x * 7 + z);
  yield [.72, 'Planting the hill'];
  // --- planes on the valley side of the Volta, in groups, with gaps for the palace ---
  const pts = curve(VOLTA, 1); for (let k = 20; k < pts.length - 10; k += 9) { if (k % 70 > 34) continue; const [x, z] = pts[k], [a, b] = pts[k + 1], l = hypot(a - x, b - z) || 1, d = 13 + h2(k, 3) * 4, X = round(x + (b - z) / l * d), Z = round(z - (a - x) / l * d); if (!inb(X, Z) || lock[I(X, Z)]) continue; const h = 9 + h2(k, 5) * 5, r = 7 + h2(k, 7) * 2; if (clear(X, Z, r, gh[I(X, Z)] + h + r * 1.8)) plane(X, Z, h, r, k * 13 + 5); }
  // --- the wall of the Volta carries a clipped hedge ---
  for (let k = 4; k < pts.length - 6; k += 3) { const [x, z] = pts[k], [a, b] = pts[k + 1], l = hypot(a - x, b - z) || 1, X = round(x - (b - z) / l * 7), Z = round(z + (a - x) / l * 7); if (inb(X, Z) && lock[I(X, Z)] === 7 && gm[I(X, Z)] === M.MOSS) shrub(X, topOf(X, Z) + .5, Z, 1.7 + h2(k, 1) * .5, TONES.green, { spot: k % 40 < 8 ? .04 : 0, spotM: M.FRED }); }
  yield [.75, 'Planting the hill'];

  // --- the wood: tops at different heights, no two kinds side by side ---
  const taken = [], KIND = ['round', 'pine', 'oak', 'round', 'cedar']; let nf = 0, nc = 0;
  for (let j = 0; j < 92; j++) for (let i = 0; i < 74; i++) {
    const x = round(i * 7 + (j & 1) * 3.5 + (h2(i, j) - .5) * 5), z = round(j * 7 + (h2(j, i + 9) - .5) * 5); if (!inb(x, z) || x < 7 || z < 7 || x > W - 8 || z > D - 8) continue; const at = I(x, z), f = far[at]; if (lock[at] || f < 5) continue; if ((x > 188 && x < 214 && z > 608) || (x > 484 && z > 200 && z < 230)) continue; // free sight of the signs at the ends of the streets (`SIGNS` in sintratown.js)
    const grove = n2(x * .018 + 3, z * .018), hill = x > 290 || z > 520 || (z < 200 && x > 150); if (grove < (hill ? .2 : .44)) continue; if (z > 176 && z < 250 && x > 384 && x < 456 && grove < .6) continue;
    const r = min(f - 1.5, 4.2 + h2(i * 3, j * 5) * 3.6), h = 4 + h2(i * 7, j) * 7, kind = KIND[(i * 2 + j * 3 + (h2(i, j * 3) * 2 | 0)) % 5], y = round(gh[at]); if (r < 3 || !clear(x, z, r, y + h + r * 2)) continue; taken.push([x, z, r]);
    if (f < 17 && nf < 130) { nf++; if (kind === 'pine') { g.pine(foot(x, z), (h + 5) * 4, r * 4.6, i * 91 + j * 17); done(M.UMBRELLA); } else { g.crown(foot(x, z), h * 4 + r, r * 4, i * 57 + j * 31, { lean: 7, fork: .6, limbs: 3, trunk: 2.4, pad: 2.1, fill: 1.35, rise: kind === 'cedar' ? 1.25 : .95, under: .4, flat: kind === 'cedar' ? .5 : .74, spot: 0, tones: kind === 'oak' ? TONES.olive : kind === 'cedar' ? TONES.pine : TONES.green }); done(kind === 'oak' ? M.BUSH3 : M.BUSH1); } }
    else { nc++; const m = { round: M.BUSH1, pine: M.UMBRELLA, oak: M.BUSH2, cedar: M.NORFOLK }[kind], q = ceil(r) + 1, top = kind === 'cedar' ? 1.5 : kind === 'pine' ? .55 : 1; for (let v = 0; v < h + r; v++) set(x, y + v, z, M.TRUNK); const cy = y + h + (kind === 'pine' ? 5 : 0) + r * .5; for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) for (let v = -q; v <= q * 1.6; v++) { const e = (a * a + b * b) / (r * r) + (v / (r * (v > 0 ? top : .6))) ** 2 + (n3((x + a) * .45, (cy + v) * .45, (z + b) * .45) - .5) * 1.1; if (e < 1 && inb(x + a, z + b) && !get(x + a, round(cy + v), z + b)) set(x + a, round(cy + v), z + b, h3(x + a, v + y, z + b) > .8 ? M.BUSH2 : m); } }
    if (nf % 40 === 0) yield [.76, 'Planting the hill'];
  }
  // --- undergrowth, ferns, camellias ---
  for (let k = 0; k < 230; k++) { const x = 8 + R() * (W - 16) | 0, z = 8 + R() * (D - 16) | 0, f = far[I(x, z)], s = 1.1 + R() * R() * 2.2; if (f < 2 || f > 24 || !free(x, z, ceil(s * .6)) || get(x, round(gh[I(x, z)]) + 1, z) || !clear(x, z, s, gh[I(x, z)] + s * 2)) continue; shrub(x, gh[I(x, z)] + s * .2, z, s, pick([TONES.green, TONES.fresh, TONES.green, TONES.olive]), k % 5 ? {} : { spot: .06, spotM: pick([M.FRED, M.FWHITE, M.FLILAC]) }); }
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i]) continue; const m = gm[i], y = round(gh[i]); if (get(x, y, z) || get(x, y - 1, z) !== m) continue; const r = h2(x * 3 + 1, z * 7 + 5); if (r < (m === M.EARTH || m === M.ICE1 ? .06 : .035)) set(x, y, z, r < .004 ? pick([M.FYELLOW, M.FWHITE, M.FLILAC]) : r < .02 ? M.TUFT : M.BUSH2); }
  yield [.79, 'Planting the hill'];

  // --- moss, ferns and ivy on every tall wall ---
  const OLD = new Uint8Array(256); for (const k of ['STONE', 'STONE2', 'STONEF', 'BOULDER1', 'CAP']) OLD[M[k]] = 1; const leaf = [M.BUSH1, M.BUSH2, M.BUSH1, M.ICE1];
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z), lo = round(gh[i]); if (lock[i] === 3) continue; let hi = 0, ox = 0, oz = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = gh[I(x + a, z + b)]; if (h > hi) { hi = h; ox = a; oz = b; } } if (hi < lo + 4) continue; const T = min(H - 1, round(hi) + 3), len = 2 + n2(x * .2, z * .2) * 11, curtain = n2(x * .11 + 7, z * .11) > .6;
    for (let y = lo; y < T; y++) { if (!OLD[get(x + ox, y, z + oz)] || get(x, y, z)) continue; const n = n3(x * .16, y * .16, z * .16); if (n > .6 || y < lo + 2 && n > .45) set(x + ox, y, z + oz, M.MOSS); const drape = curtain && y > hi - len && n > .3; if (drape || h3(x, y, z) > .975) set(x, y, z, leaf[h3(z, y, x) * 4 | 0]); } }
  // --- the edge of the map: a wall, and a hedge behind it ---
  const rim = (x, z, k) => { const i = I(x, z), y = round(gh[i]); if (lock[i]) return; const h = 4 + (n2(k * .13, 2.2) > .5 ? 1 : 0); for (let v = y; v < y + h; v++) if (!SOLID[get(x, v, z)] || get(x, v, z)) set(x, v, z, h2(x + v, z) > .5 ? M.STONE : M.STONE2); };
  for (let x = 4; x < W - 4; x++) for (const z of [4, 5, D - 6, D - 5]) rim(x, z, x); for (let z = 4; z < D - 4; z++) for (const x of [4, 5, W - 6, W - 5]) rim(x, z, z);
  for (let k = 8; k < max(W, D); k += 4) for (const [x, z] of [[k, 2], [k, D - 3], [2, k], [W - 3, k]]) { if (!inb(x, z) || lock[I(x, z)]) continue; shrub(x, gh[I(x, z)] + 3.6, z, 2.4 + h2(k, x) * 1.4, k % 5 ? TONES.green : TONES.olive, {}); }
}
