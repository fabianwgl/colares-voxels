// The hill above the old town of Sintra as one sees it from below: its shape after the real heights, the Moorish castle on its true plan, bare granite, a wood of many kinds of trees, and the villas that shine out of it.
// Positions are those of the box of the old town (sintraplan.js), whose x runs to the south and z to the west. Real metres east and north of the town palace become voxels with `at`.
import { M } from './materials.js';
import { h2, n2, fbm, mix, sstep, clamp } from './world.js';

const { max, min, hypot, round, floor, ceil, abs, sin, cos, atan2, PI } = Math;
const TURN = 25 * PI / 180, MID = [706, 528], C0 = [125, -570], SCALE = .974; // the castle stands where one sees it from the square, and one metre there is about one voxel
export const at = (e, n, k = SCALE) => { const a = e - C0[0], b = n - C0[1], r = hypot(a, b), t = atan2(a, b) + TURN; return [MID[0] - cos(t) * r * k, MID[1] - sin(t) * r * k]; };
const up = h => 98 + (h - 220) * SCALE; // metres above the sea to voxels
// Heights in voxels every 100 voxels, x from 300, z from -500. Made with the Copernicus DEM GLO-30 (European Union and ESA), without its trees.
const X0 = 300, Z0 = -500, STEP = 100, GRID = [
  [73, 77, 83, 96, 110, 126, 139, 160, 177, 170, 154, 146, 141, 134, 130], [86, 95, 110, 113, 126, 151, 160, 175, 178, 174, 152, 142, 135, 133, 128], [94, 104, 116, 129, 150, 159, 169, 191, 191, 172, 147, 140, 141, 139, 139],
  [80, 98, 117, 127, 147, 142, 157, 166, 172, 162, 157, 155, 152, 153, 149], [96, 107, 130, 148, 136, 137, 151, 158, 168, 157, 158, 170, 169, 166, 150], [84, 104, 124, 119, 120, 150, 177, 184, 178, 170, 173, 174, 191, 186, 169],
  [91, 72, 94, 110, 135, 135, 178, 222, 226, 190, 171, 178, 198, 212, 201], [57, 86, 120, 142, 162, 156, 175, 237, 257, 242, 213, 198, 208, 214, 211], [66, 107, 159, 215, 226, 211, 172, 230, 273, 277, 263, 252, 244, 229, 202],
  [88, 128, 180, 244, 278, 258, 196, 231, 264, 277, 296, 299, 276, 242, 211], [99, 135, 191, 251, 294, 281, 234, 268, 272, 279, 298, 327, 301, 282, 236], [100, 149, 182, 239, 295, 308, 280, 306, 298, 290, 311, 344, 315, 277, 241],
  [85, 123, 161, 191, 232, 264, 285, 315, 314, 310, 325, 344, 314, 276, 232], [107, 131, 149, 188, 229, 280, 285, 309, 354, 343, 341, 350, 335, 296, 271], [133, 148, 167, 189, 218, 252, 271, 284, 333, 339, 331, 338, 351, 325, 306],
  [169, 179, 196, 207, 197, 221, 252, 263, 297, 315, 305, 333, 352, 342, 331], [182, 200, 218, 245, 253, 256, 270, 274, 272, 282, 298, 318, 348, 371, 358], [177, 204, 220, 247, 262, 281, 285, 289, 287, 289, 297, 309, 328, 366, 363], [193, 199, 226, 245, 272, 280, 280, 282, 297, 292, 298, 301, 311, 330, 326]];
const cubic = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function table(x, z) {
  const u = clamp((x - X0) / STEP, 0, 13.999), v = clamp((z - Z0) / STEP, 0, 17.999), i = floor(u), k = floor(v), p = (a, b) => GRID[clamp(b, 0, 18)][clamp(a, 0, 14)], row = b => cubic(p(i - 1, b), p(i, b), p(i + 1, b), p(i + 2, b), u - i);
  return cubic(row(k - 1), row(k), row(k + 1), row(k + 2), v - k);
}

// ---------- the castle ----------
// The ring of walls in real metres, clockwise from the peak in the south-west, with the heights of its ground every 50 m. A quarter bigger than real, or its teeth could not be seen from the square.
const BIG = 1.25 * SCALE, RING = [[75, -608], [73, -618], [85, -628], [91, -630], [116, -644], [158, -628], [162, -603], [167, -593], [163, -588], [174, -569], [175, -550], [185, -544], [178, -536], [183, -523], [189, -513], [183, -506], [164, -503], [141, -504], [122, -510], [110, -525], [91, -535], [77, -550], [63, -545], [49, -551], [41, -560], [43, -573], [48, -584], [57, -595], [75, -608]];
const TALL = [458, 449, 440, 428, 426, 430, 435, 430, 419, 415, 415, 424, 442, 458], line = []; // [x, z, ground]
{ const P = RING.map(([e, n]) => at(e, n, BIG)), len = P.slice(1).map((p, i) => hypot(p[0] - P[i][0], p[1] - P[i][1])), all = len.reduce((a, b) => a + b); let s = 0; for (let i = 0; i < len.length; i++) for (let q = 0; q < len[i]; q += .7) { const t = q / len[i], f = (s + q) / all * (TALL.length - 1), k = min(TALL.length - 2, floor(f)); line.push([mix(P[i][0], P[i + 1][0], t), mix(P[i][1], P[i + 1][1], t), up(mix(TALL[k], TALL[k + 1], f - k))]); if (q + .7 >= len[i]) s += len[i]; } }
const SPARSE = line.filter((_, i) => i % 24 === 0); // enough of it for the shape of the ground
const near = (x, z) => { let d = 1e9; for (const p of SPARSE) d = min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.sqrt(d); };
const crown = (x, z) => { let s = 0, w = 0; for (const [a, b, y] of SPARSE) { const k = 1 / ((a - x) ** 2 + (b - z) ** 2 + 40) ** 1.5; s += y * k; w += k; } return s / w; };
const middle = (x, z) => hypot(x - MID[0], z - MID[1]);
// Height of the hill, only meant for x over 400: further north the old town has its own ground.
export function serra(x, z) {
  const far = sstep(1700, 2600, max(x, 1700)) + sstep(1300, 2000, z) + sstep(-500, -1200, z), wild = (fbm(x * .011 + 3, z * .011, 3) - .5) * 26 + (n2(x * .07 + 5, z * .07) - .5) * 9 * sstep(420, 560, x), m = middle(x, z); let y = mix(table(x, z) + wild, 150 + wild * 2, min(1, far));
  if (m < 190) { const d = near(x, z); y = mix(y, crown(x, z) + (m > 60 ? -max(0, d - 9) * .5 : 0), sstep(74, 22, d)) + (n2(x * .11, z * .11 + 7) - .5) * 9 * sstep(8, 26, d); } return y;
}

// The walls and towers, one voxel for each voxel of the world.
const SIZE = [230, 120, 230], BASE = 256, LOW = [MID[0] - 115, BASE, MID[1] - 115];
export const CASTLE = { n: 'castle', x: MID[0], y: BASE, z: MID[1] };
export function castleModel(add) {
  add('castle', SIZE, [115, 0, 115], 1, (set, get, box) => {
    const stone = (x, y, z) => { const r = h2((x + z >> 1) * 5 + (y >> 1) * 3, (y >> 1) * 7 + (x - z >> 2)); return r > .88 ? M.STONE2 : r > .62 ? M.BOULDER3 : r < .06 ? M.MOSS : M.STONEF; }, put = (x, y, z) => set(x, y, z, stone(floor(x), floor(y), floor(z)));
    // the top of the wall climbs in steps
    const tops = line.map((_, i) => { let s = 0; for (let k = -9; k <= 9; k++) s += line[(i + k + line.length) % line.length][2]; return s / 19; });
    line.forEach(([X, Z, g], i) => { const x = X - LOW[0], z = Z - LOW[2], n = line[(i + 3) % line.length], l = hypot(n[0] - X, n[1] - Z) || 1, a = (n[1] - Z) / l, b = -(n[0] - X) / l, y1 = round(tops[i] / 2) * 2 + 8 - BASE, tooth = floor(i * .7 / 2.6) % 2; for (let w = -1.5; w <= 1.5; w += .5) for (let y = round(g) - 22 - BASE; y < y1 + (abs(w) > 1 && tooth ? 2 : 0); y++) put(round(x + a * w), y, round(z + b * w)); });
    const tower = (e, n, w, h, o = {}) => { const [X, Z] = at(e, n, BIG), x = round(X - LOW[0]), z = round(Z - LOW[2]), g = round(crown(X, Z)) - BASE, y1 = g + h, r = w / 2; for (let c = -ceil(r); c <= r; c++) for (let a = -ceil(r); a <= r; a++) { const d = o.round ? hypot(a, c) : max(abs(a), abs(c)); if (d > r) continue; const rim = d > r - 1.6; for (let y = g - 22; y < y1 - (rim ? 0 : 3); y++) put(x + a, y, z + c); if (rim && (o.round ? floor((atan2(c, a) + PI) * r / 2) % 2 : (a + c & 3) < 2)) { put(x + a, y1, z + c); put(x + a, y1 + 1, z + c); } }
      if (o.door) for (let y = 4; y < 9; y++) for (const s of [-1, 0, 1]) { set(x - floor(r), g + h - 12 + y, z + s, M.LEAFLO); } if (o.flag) { for (let y = 0; y < 18; y++) set(x, y1 + y - 3, z, M.MASTG); for (let a = 1; a < 8; a++) for (let y = 0; y < 5; y++) set(x, y1 + 9 + y - (a > 4 ? 1 : 0), z - a, o.flag(a, y)); } };
    // the same flags on the same towers as in the castle that one can walk through (FORT.flags in castleplan.js)
    const today = a => a < 4 ? M.DGREEN : M.CLOTHR, cross = (a, y) => y === 2 || a === 4 ? M.DBLUE : M.CLOTHW, shield = (a, y) => a > 2 && a < 6 && y > 0 && y < 4 ? M.DBLUE : M.CLOTHW;
    tower(182, -509, 13, 24, { door: 1, flag: today }); tower(157, -506, 9, 16, { door: 1, flag: cross }); tower(129, -508, 7, 13); tower(174, -555, 8, 14); tower(75, -608, 14, 20, { door: 1, flag: cross }); tower(44, -563, 9, 13, { round: 1, flag: shield }); tower(95, -533, 7, 11, { flag: () => M.SHUTG }); tower(116, -644, 8, 12);
  });
}

// ---------- the wood ----------
// How much of the ground is wood, 0 to 1: from the last gardens of the town up to the ridge and behind it, thinner towards the plain and in the new town in the east.
export const wooded = (x, z) => sstep(470, 560, x + (n2(x * .02, z * .02) - .5) * 70) * sstep(-330, -120, z + (x - 600) * .12) * (1 - sstep(1500, 2100, x));
const bald = (x, z) => middle(x, z) < 190 ? near(x, z) : 999, inRing = (x, z) => { let c = false; for (let i = 0, k = SPARSE.length - 1; i < SPARSE.length; k = i++) { const [a, b] = SPARSE[i], [u, v] = SPARSE[k]; if (b > z !== v > z && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; };
// Bare granite after the map: under the walls in the north and west, and lone rocks in the wood. [east, north, how far it reaches, how many]
const CLIFFS = [[34, -560, 26, 14], [-2, -619, 24, 10], [-31, -606, 26, 8], [-23, -562, 24, 9], [59, -681, 20, 6], [130, -488, 24, 13], [100, -508, 20, 11], [165, -490, 18, 9], [66, -530, 22, 12], [205, -500, 20, 8], [205, -456, 34, 10], [272, -511, 22, 4], [173, -398, 14, 2], [-59, -590, 18, 6], [230, -340, 20, 2], [20, -470, 26, 3]];
// Where the real houses on the slope stand, [name, x, z, quarter turns]: Palácio da Gandarinha, Casa dos Penedos' neighbours, Villa Nordica, Villa de São Miguel, the houses at Santa Maria, and those above the Volta.
const VILLAS = [['villa0', 599, 158, 3], ['villa1', 640, 92, 3], ['villa2', 679, 131, 3], ['villa1', 704, 217, 3], ['villa2', 594, 92, 3], ['villa0', 716, 60, 3], ['villa1', 560, -62, 3], ['villa2', 622, -66, 3], ['villa0', 568, 662, 3], ['villa2', 556, 742, 3]];
// All trees and rocks of a rectangle: [kind, x, z, radius of the crown in voxels, how high for the camera, size]. One tree for each square of 9.4 voxels, moved a little, so the crowns touch.
export function* grove(x0, z0, x1, z1) {
  for (const [n, x, z, t] of VILLAS) if (x >= x0 && z >= z0 && x < x1 && z < z1) yield [n, x, z, 13, 26, 1, t, true];
  for (let q = 0; q < CLIFFS.length; q++) { const [e, n, r, k] = CLIFFS[q]; const [a, b] = at(e, n, e > 30 && e < 190 && n < -480 && n > -700 ? BIG : SCALE); for (let i = 0; i < k; i++) { const d = r * Math.sqrt((i + .4) / k), t = i * 2.4 + q, x = a + cos(t) * d, z = b + sin(t) * d; if (x >= x0 && z >= z0 && x < x1 && z < z1 && !(bald(x, z) < 9)) { const g = .7 + h2(i * 3, q) ** 2 * 1.3; yield ['crag' + (i + q) % 3, x, z, 4 * g, 8, g, i % 4, true]; }; } }
  const S = 9.4; for (let k = floor(z0 / S); k <= z1 / S; k++) for (let i = floor(x0 / S); i <= x1 / S; i++) {
    const r = h2(i * 5 + 11, k * 3), x = (i + .15 + .7 * h2(i, k * 7 + 1)) * S, z = (k + .15 + .7 * h2(i * 9 + 4, k)) * S; if (x < x0 || z < z0 || x >= x1 || z >= z1) continue; if (h2(k, i + 77) > wooded(x, z)) continue;
    const b = bald(x, z), type = n2(x * .013 + 31, z * .013), t = (r * 977 | 0) % 4; if (b < 11 || inRing(x, z) && r > .3) continue;
    if (b < 19 || r < .06) { yield ['bush' + (r * 700 | 0) % 3, x, z, 4.5, 6, 1 + r, t]; continue; } // low growth below the walls, so that they stay free
    const kind = type > .6 ? (r > .95 ? 'gum0' : r > .5 ? 'wood1' : r > .3 ? 'wood2' : 'spire' + (r * 90 | 0) % 2) : type > .42 ? (r > .9 ? 'spire1' : r > .78 ? 'pine' + (r * 700 | 0) % 3 : 'wood' + (r * 70 | 0) % 3) : r > .94 ? 'gum0' : r > .86 ? 'pine1' : r > .8 ? 'spire0' : 'wood' + (r * 50 | 0) % 3;
    yield [kind, x, z, { w: 8.5, s: 5, g: 6, p: 11 }[kind[0]] * .9, { w: 17, s: 30, g: 28, p: 21 }[kind[0]], .78 + h2(i, k + 5) * .45 - (b < 34 ? .24 : 0), t];
  }
}
// What lies on the ground between the trees: moss, ferns and old leaves, and granite where it is too steep for them (`steep`: how many of its own steps the ground falls).
export const floorOf = (x, z, r, steep) => { if (wooded(x, z) < .5) return 0; const b = bald(x, z), g = n2(x * .06 + 8, z * .06); if (b < 60 ? steep > 3.2 || g > .6 : steep > 5 && g > .5) return r > .6 ? M.BOULDER3 : r > .25 ? M.BOULDER1 : M.BOULDER2; return r > .86 ? M.BUSH2 : r > .55 ? M.BUSH1 : r > .3 ? M.LEAFLO : M.EARTH; };
