// São Pedro de Canaferrim, the ruined church below the castle, after photos: walls of rough stones that have fallen down in a slanting line, a round portal with two columns and four steps,
// and on top of the ruin the shell of upright wooden slats that closes it today. Beside the yard stands the grave that looks like a small castle: a wall with teeth, a seat of stone and a skull on it.
import { M } from './materials.js';
import { E } from './castlecolors.js';

const { abs, max, min, hypot, floor, round, atan2, sqrt, PI } = Math;
const X0 = 270, X1 = 292, Z0 = 345, Z1 = 366, Y = 219, L = (X1 - X0) * 4, D = (Z1 - Z0) * 4, DOOR = 28, SILL = 8, SPRING = 34; // body in world voxels; the rest in small ones: middle of the door, its floor above the yard, where the arch begins
const line = p => u => { let k = 0; while (k < p.length - 2 && u > p[k + 1][0]) k++; const [a, y] = p[k], [b, z] = p[k + 1]; return y + (z - y) * max(0, min(1, (u - a) / (b - a))); };
// How high the old wall still stands on every side, u from the left as somebody sees it who stands in front.
const RUIN = { s: line([[0, 70], [7, 75], [49, 74], [55, 69], [74, 28], [80, 25], [88, 35]]), e: line([[0, 35], [18, 39], [32, 55], [58, 61], [84, 57]]), n: line([[0, 57], [40, 52], [88, 64]]), w: line([[0, 64], [84, 71]]) };

export function pedro(c, T, S) {
  const { I, gh, gf, gm, lock, set, late, h2, n2 } = c, SLATS = [E.CAST4, E.BLANKLO, E.CAST4, E.CAST2, E.CAST4, E.BLANKDK, E.BLANKLO, E.YARD];
  T.body(X0, Z0, X1, Z1, Y, Y + 25, M.STONE2);
  const top = (x, z) => 97 + round(z * .06 + x * .04);
  const portal = (x, v, w) => { // w: how deep behind the face of the wall
    const du = x + .5 - DOOR, dv = v - SILL, r = hypot(du, dv - SPRING), a = abs(du), up = dv >= SPRING; if (dv < 0) return dv > -3 && a < 12 && w < 9 ? E.CAST2 : -1;
    if (a < 9 && dv < 36) return w < 9 ? 0 : M.EYE; if (a < 10.5 && dv < 38) return w < 8 ? M.IRON : -1; // a frame of dark steel, and nothing but black behind it
    const wedge = k => floor((atan2(dv - SPRING, du) + PI) * k) % 3, gap = k => ((atan2(dv - SPRING, du) + PI) * k) % 1 < .1;
    if (a > 13 && a < 24.5 && dv >= SPRING - 3 && dv < SPRING) return w < -2 ? 0 : dv === SPRING - 3 && w < -1 ? 0 : E.CAST3; // the slab on the capital
    if (up && r < 14) return w < 2 ? 0 : h2(x >> 3, v >> 2) > .5 ? E.CAST2 : E.CAST1; if (up && r < 18) return w < 0 ? 0 : gap(3.2) && w < 1 ? E.CAST4 : [E.CASTHI, E.CAST3, E.CASTHI][wedge(3.2)]; if (up && r < 19) return w < 1 ? 0 : E.CAST4; if (up && r < 23.4) return w < -1 ? 0 : gap(2.6) && w < 0 ? E.CAST4 : [E.CAST3, E.CASTHI, E.CAST1][wedge(2.6)];
    if (up || a >= 21) return -1; const col = hypot(a - 16.5, w - .5), cap = dv >= SPRING - 9, foot = dv < 4; if (col < (cap ? 2 + (dv - SPRING + 9) * .28 : foot ? 3.2 : 1.9)) return cap && h2(x, v) > .6 ? E.CAST1 : E.CASTHI; return w < 3 ? 0 : v % 9 === 0 ? E.CAST4 : [E.CAST3, E.CASTHI, E.CAST1][floor(v / 9) % 3];
  };
  late.push(() => {
    const what = (X, V, Z) => {
      const x = X - X0 * 4, z = Z - Z0 * 4, v = V - Y * 4, d = [D - 1 - z, L - 1 - x, z, x], f = d.indexOf(min(...d)), w = d[f], s = 'senw'[f], u = [x, D - 1 - z, L - 1 - x, z][f], t = top(x, z); if (w < -2) return 0;
      if (v >= t) return v < t + 2 && w > -2 && n2(X * .2, Z * .2) + h2(X, Z) * .5 > (v === t ? .45 : .95) ? h2(Z, X) > .4 ? E.LITTER : M.EARTH : 0; // needles and twigs on the flat roof
      if (s === 's') { const p = portal(x, v, w); if (p >= 0) return p; }
      const low = floor(RUIN[s](u) + (n2(u * .16, 3 + f) - .5) * 7); if (v >= low) { if (v < low + 2) return w > -2 ? M.IRON : 0; const k = (u + 300) % 3; return w < 0 ? k < 2 ? SLATS[floor(h2((u + 300) / 3 | 0, f) * 8)] : w < -1 ? 0 : M.DREDD : w > 3 ? M.STONE2 : M.DREDD; }
      if (w < 0) return 0; if (w > 2) return M.STONE2; return S.STYLE.field(f & 1 ? Z : X, v, low + 10, 71 + f) || (w < 1 ? 0 : M.MORTAR);
    };
    S.carve(X0, Y, Z0, X1, Y + 28, Z1, what, M.STONE2); for (const [a, b, d, e] of [[X0 - 1, Z0 - 1, X1 + 1, Z0], [X0 - 1, Z1, X1 + 1, Z1 + 1], [X0 - 1, Z0, X0, Z1], [X1, Z0, X1 + 1, Z1]]) S.carve(a, Y, b, d, Y + 28, e, what, M.STONE2, true);
    // ivy on the arch, as in the photos
    for (const [x, y, s] of [[277.4, 235.6, .62], [272.4, 231.4, .5], [282, 229.6, .7], [281.4, 234, .5]]) S.shrub(x, y, Z1 + .2, s);
  });
  // four steps up to the door, for the eye half as high as for the foot
  for (let z = Z1; z < Z1 + 5; z++) for (let x = 273; x < 282; x++) { const i = I(x, z), up = z < Z1 + 3 ? 2 : 1; for (let y = Y - 1; y < Y + up; y++) set(x, y, z, M.STONE2); gh[i] = gf[i] = Y + up; gm[i] = M.STONE2; lock[i] = 3; }
  late.push(() => S.carve(273, Y, Z1, 282, Y + 2, Z1 + 5, (X, V, Z) => { const v = V - Y * 4, z = Z - Z1 * 4, t = z < 8 ? 8 : 6 - floor((z - 8) / 4) * 2; return v < t ? n2(X * .13, Z * .4) > .74 ? M.MOSS : (X + (z >> 2) * 17) % 13 === 0 ? E.CAST4 : [E.CAST2, E.CAST1, E.CAST4][floor(h2((X + (z >> 2) * 17) / 13 | 0, z >> 2) * 3)] : v < t && 0; }, M.STONE2, true));
  tomb(c, S);
}

// The grave: front to the north, so that it stands ahead of somebody who comes up to the yard. `u` runs from the left as one sees it.
function tomb(c, S) {
  const { I, gh, gf, gm, lock, late, h2, n2 } = c, x0 = 292, x1 = 303, z0 = 380, z1 = 388;
  const shape = (u, v, w) => {
    const back = w >= 16 && w < 30, rock = (a, b, t, s) => n2(a * .1 + s, b * .13) * 1.1 - max(0, t - b) * .008 > .52 ? h2(a, b) > .35 ? M.MOSS : E.MOSSHI : S.FIELD(a, b, s) || M.MORTAR;
    if (back && u >= 9) { const low = u > 34, t = low ? 40 : 50, edge = u < 12 || u > 40 || w < 19 || w > 26; if (v < t) return rock(w > 17 && w < 29 ? w + 50 : u, v, t + 8, 81); if (edge && v < t + 8 && ((w < 19 || w > 26 ? u - 9 : w - 16) % 11) < 6) return rock(u, v, t, 82); }
    if (u < 5 && w >= 4 && w < 26 && v < 26) return h2(u + w, v) > .3 ? M.MOSS : E.MOSSHI; // the side wall of the steps, all moss
    if (u >= 5 && u < 18) { const t = 3 + floor(w / 3) * 3; if (w < 16 && v < min(18, t)) return v === min(18, t) - 1 ? (n2(u * .2, w * .3) > .6 ? M.MOSS : E.CAST2) : rock(u, v, 20, 83); if (w >= 12 && w < 16) { const t2 = 18 + floor((u - 5) / 4) * 4; if (v < t2) return v > t2 - 2 ? M.MOSS : rock(u, v, t2, 84); } }
    if (u >= 18 && w < 16) { if (v < 13) return w >= 1 ? rock(u, v, 13, 85) : 0; if (v < 15) return n2(u * .3, w * .3) > .66 ? E.CAST2 : E.CAST3; }
    if (u >= 20 && u < 42 && w >= 13 && w < 16 && v < 28) { const s = hypot(u - 30.5, v - 24.5); if (w === 13 && s < 2.4) return abs(u - 30.5) === 1.5 && v === 25 ? M.EYE : E.CASTHI; if (w === 13 && v > 18 && v < 27 && abs(abs(u - 30.5) - abs(v - 22) * 1.4) < .8 && abs(u - 30.5) < 6) return E.CASTHI; return w < 14 ? 0 : v < 18 ? E.CAST4 : n2(u * .3, v * .3) > .6 ? E.CAST1 : E.CAST3; }
    if (u >= 26 && u < 36 && w >= 14 && w < 16 && v < 40) return w === 14 && u > 27 && u < 33 && v > 28 ? 0 : u > 27 && u < 33 ? E.CAST4 : n2(u * .3, v * .3) > .6 ? E.CAST2 : E.CAST3;
    return 0;
  };
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z), w = (z - z0) * 4 + 2, u = (x1 - x) * 4 - 2; let t = 0; for (let v = 58; v >= 0 && !t; v--) if (shape(u, v, w)) t = v + 1; if (!t) continue; for (let y = round(gh[i]) - 1; y > Y - 6; y--) c.set(x, y, z, M.STONE2); for (let y = Y; y < gh[i]; y++) c.set(x, y, z, 0); gh[i] = gf[i] = Y + max(1, round(t / 4)); gm[i] = M.STONE2; lock[i] = 7; }
  late.push(() => S.carve(x0, Y, z0, x1, Y + 16, z1, (X, V, Z) => shape(x1 * 4 - 1 - X, V - Y * 4, Z - z0 * 4), M.STONE2, true));
}
// The plane trees around the church: [x, z, foot to crown]. They stand where the camera does not look through their crowns, and their bark is pale, in patches.
export const PLANES = [[258, 372, 26], [262, 384, 38], [266, 351, 32], [276, 394, 32], [280, 341, 38], [290, 397, 32]];
