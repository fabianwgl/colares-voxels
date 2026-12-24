// The landmarks of Sintra, drawn after photos: palace, clock tower, churches, fountain, town hall and railway station. Measures in world voxels of 0.3 m, details in small voxels.
import { M, SOLID } from './materials.js';
import { K } from './sintracolors.js';
import { kit } from './sintrakit.js';

const { abs, max, min, hypot, floor, round, sqrt, PI, sin, cos, atan2 } = Math;
const hash = (a, b) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// ---------- Palácio Nacional ----------
export function palace(c) {
  const { body, wall, cover, hole, twin, crown, blocks, streaks, turned, claim, late, column, urn } = kit(c), W = M.WHITE, y = 92, { set, box, col, lock, gh, gf, gm, I, props } = c, G = K.GRAN1;
  claim(14, 282, 84, 412, y, M.PAVE);
  // the bodies behind, a pile of old roofs
  const mass = (x0, z0, x1, z1, y1, slope = .5, type = 'hip', old = 1) => { body(x0, z0, x1, z1, y, y1, W, M.STONEF); if (type) cover(x0, z0, x1, z1, y1, type, slope, old, W); };
  mass(18, 286, 42, 372, 116); mass(18, 394, 46, 410, 118); mass(28, 300, 66, 340, 116, .18); mass(34, 346, 46, 370, 132, .6); mass(46, 392, 62, 408, 122, .5, 'gx'); mass(20, 370, 44, 394, 142, 1.15);
  mass(44, 392, 80, 410, 114, .5); /* entrance wing */ mass(40, 284, 72, 296, 126, .5); /* loggia */ mass(64, 296, 76, 326, 128, 0, null); mass(42, 340, 76, 392, 128, 0, null); mass(56, 326, 81, 340, 122, .4, 'gz');
  // low roofs behind the crenellations
  cover(44, 342, 74, 390, 127, 'hip', .3, 1, W); cover(65, 298, 75, 324, 127, 'gz', .4, 1, W);
  // terrace, stairs and balustrade
  for (let z = 340; z < 392; z++) for (let x = 76; x < 86; x++) { const i = I(x, z); col(x, z, y, 98, M.STONEF); set(x, 97, z, M.PAVE); gh[i] = gf[i] = 98; gm[i] = M.PAVE; lock[i] = 1; }
  for (let z = 352; z < 380; z++) for (let k = 0; k < 6; k++) for (const x of [86 + k * 2, 87 + k * 2]) { const i = I(x, z), h = 98 - k; col(x, z, y, h, M.STEP); gh[i] = gf[i] = h; gm[i] = M.STEP; lock[i] = 3; }
  late(() => {
    const rail = (x0, z0, x1, z1) => { const F = c.fine, X0 = x0 * 4, Z0 = z0 * 4, X1 = x1 * 4, Z1 = z1 * 4; F.box(X0, 98 * 4, Z0, X1, 98 * 4 + 1, Z1, G); F.box(X0 - 1, 98 * 4 + 10, Z0 - 1, X1 + 1, 98 * 4 + 12, Z1 + 1, G); for (let z = Z0; z < Z1; z += 4) for (let x = X0; x < X1; x += 4) { F.box(x + 1, 98 * 4 + 1, z + 1, x + 3, 98 * 4 + 10, z + 3, W); F.box(x, 98 * 4 + 4, z, x + 4, 98 * 4 + 7, z + 4, W); } };
    for (const [a, b, d, e] of [[85, 340, 86, 352], [85, 380, 86, 392], [76, 340, 85, 341], [76, 391, 85, 392]]) rail(a, b, d, e);
    // main hall: four pointed arches, five double windows, merlons
    const A = wall('e', 42, y, 340, 76, 392); for (let k = 0; k < 4; k++) hole(A, 20 + k * 44, 24, 32, 22, { kind: 'point', frame: G, fw: 3, deep: 9, fill: M.EYE, bar: 0, sill: 0 }); for (let k = 0; k < 5; k++) twin(A, 14 + k * 39, 94, 24, 20, { bars: 7, bar: M.DWOOD }); for (const u of [0, A.L - 9]) A.box(u, 24, -1, u + 9, 140, 0, K.PALOCH); crown(A, 144, W); blocks(A, G, 24, 40); streaks(A, K.RAIN, 90, 60, 140, 5);
    A.box(0, 78, -1, A.L, 80, 0, G); for (const f of 'ns') { const B = wall(f, 42, y, 340, 76, 392); crown(B, 144, W); for (const u of [16, 60, 104]) twin(B, u, 100, 20, 18, { bar: M.DWOOD }); } crown(wall('w', 42, y, 340, 76, 392), 144, W);
    // tribune with its open row of dark red windows
    const T = wall('e', 56, y, 326, 81, 340); for (let k = 0; k < 3; k++) { hole(T, 5 + k * 17, 84, 12, 16, { frame: G, fw: 1, deep: 4, fill: M.EYE, bar: M.DRED, bars: 5 }); if (k !== 1) hole(T, 5 + k * 17, 40, 11, 18, { kind: 'flat', bar: M.DRED }); } T.box(0, 76, -2, T.L, 79, 0, G); hole(T, 21, 0, 14, 22, { frame: G, deep: 7, fill: M.EYE, bar: 0, sill: 0 });
    for (const f of 'ns') hole(wall(f, 56, y, 326, 81, 340), f === 's' ? 80 : 6, 84, 12, 16, { deep: 4, fill: M.EYE, bar: M.DRED });
    // Manueline wing: carved frames with small spires, ochre bands
    const N = wall('e', 64, y, 296, 76, 326); for (const v of [30, 92]) for (let k = 0; k < 3; k++) { const u = 17 + k * 35; twin(N, u, v, 16, 18, { bar: M.DRED }); for (const a of [u - 6, u + 20]) { N.box(a, v - 6, -2, a + 2, v + 32, 0, K.GRAN2); N.box(a, v + 32, -1, a + 1, v + 38, 0, G); } for (let q = 0; q < 6; q++) N.box(u + 2 + q, v + 32 + q, -2, u + 14 - q, v + 33 + q, 0, G); }
    crown(N, 144, W); crown(wall('n', 64, y, 296, 76, 326), 144, W); crown(wall('s', 64, y, 296, 76, 326), 144, W); for (const u of [0, N.L - 12]) N.box(u, 0, -1, u + 12, 140, 0, K.PALOCH); streaks(N, K.RAIN, 36, 60, 138, 9);
    // loggia, looking over the valley as well
    for (const [f, n, s] of [['e', 3, 15], ['n', 7, 17]]) { const L = wall(f, 40, y, 284, 72, 296); for (let k = 0; k < n; k++) for (const v of [16, 94]) hole(L, 4 + k * s, v, 10, 20, { frame: G, fw: 1, deep: 5, fill: M.EYE, bar: 0 }); L.box(0, 84, -2, L.L, 86, 0, G); }
    // entrance wing
    const E = wall('e', 44, y, 392, 80, 410); for (const u of [0, E.L - 12]) E.box(u, 0, -1, u + 12, 84, 0, K.PALOCH); for (const v of [20, 56]) for (const u of [16, 27, 40, 51]) hole(E, u, v, 8, 16, { kind: 'flat', bar: M.DRED, fw: 1 }); hole(E, 32, 0, 10, 12, { fill: M.DRED, bar: 0, sill: 0 });
    const S = wall('s', 44, y, 392, 80, 410); for (const v of [20, 56]) for (let k = 0; k < 6; k++) hole(S, 14 + k * 22, v, 10, 16, { kind: 'flat', bar: M.DRED, fw: 1 }); for (const u of [0, S.L - 12]) S.box(u, 0, -1, u + 12, 84, 0, K.PALOCH);
    // the long sides over the valley
    for (const [f, x0, z0, x1, z1, T1] of [['w', 18, 286, 42, 372, 24], ['w', 18, 394, 46, 410, 26], ['n', 18, 286, 42, 372, 24]]) { const B = wall(f, x0, y, z0, x1, z1); for (let u = 10; u < B.L - 14; u += 24) for (const v of [16, 58]) hole(B, u, v, 11, 18, { kind: v > 40 ? 'round' : 'flat', fw: 1 }); streaks(B, K.RAIN, B.L / 4, 30, T1 * 4 - 4, x0 + z0); }
    for (const f of 'sewn') { const B = wall(f, 20, y, 370, 44, 394); for (const u of [18, 62]) twin(B, u, 154, 18, 20); streaks(B, K.RAIN, 14, 110, 196, 3); }
    for (const f of 'ew') for (const u of [14, 40, 66]) hole(wall(f, 34, y, 346, 46, 370), u, 126, 11, 16, { fw: 1 });
  });
  // The two chimneys of the kitchen, 33 metres high: hollow cones, then three short pipes, each a little thinner.
  for (const [x, z] of [[44, 318], [58, 327]]) late(() => {
    const H = 163 - 115; turned(x, z, 115, 163, (t, q) => { const h = q / 4; if (h < 2) return 8.4; if (h < 35) { const k = (h - 2) / 33; return 2.6 + 5.2 * (1 - k) ** 1.12; } return h < 35.6 ? 3.1 : h < 39 ? 2.5 : h < 39.6 ? 2.6 : h < 43 ? 2 : h < 43.5 ? 2.1 : 1.5; }, (q, a) => { const s = hash(floor((a + PI) * 9), 3), low = q / (H * 4); return hash(floor((a + PI) * 14), q >> 3) < .035 + (s > .8 ? .22 * low : 0) ? K.CONEG : K.CONEW; });
  });
  // the fountain on the forecourt: a wide scalloped basin, a carved stem, an iron globe
  for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = hypot(a, b); if (d > 4.9) continue; const X = 114 + a, Z = 366 + b; col(X, Z, y, y + (d > 3.7 ? 3 : 2), G); if (d <= 3.7) set(X, y + 1, Z, M.WTIDE); lock[I(X, Z)] = 7; }
  late(() => { turned(114.5, 366.5, y + 1, y + 10, (t, q) => t < .2 ? 1.1 : t < .55 ? .55 + .15 * sin(q) : t < .62 ? 1.9 : .4, K.STSTONE); turned(114.5, 366.5, y + 10, y + 13, t => 1.5 * sqrt(max(0, 1 - (2 * t - 1) ** 2)), M.IRON); });
  // a palm and cypresses at the foot of the walls
  props.push({ t: 'pot', x: 84, y: 98, z: 343, k: 1 }, { t: 'pot', x: 84, y: 98, z: 389, k: 1 });
}

// ---------- the last stop ----------
export function clockTower(c) {
  const { body, wall, hole, crown, turned, late, urn, claim } = kit(c), G = K.GRAN1, y = 92; body(150, 476, 158, 484, y, 136, K.GRAN1, K.GRAN2); body(149, 475, 159, 485, y, 95, K.GRAN2);
  late(() => { for (const f of 'snew') {
    const F = wall(f, 150, y, 476, 158, 484); for (let v = 12; v < 176; v++) for (let u = 0; u < 32; u++) { const r = hash(u >> 3, (v / 5 | 0) * 7 + f.charCodeAt(0)); if (v % 5 === 4 || r > .55) F.dot(u, v, 0, r > .8 && v % 5 < 4 ? K.STSTONE : v % 5 === 4 && r > .4 ? K.GRAN2 : K.GRAN1); }
    F.box(-2, 102, -2, 34, 105, 0, K.GRAN2); F.box(-2, 132, -2, 34, 134, 0, K.GRAN2);
    for (let b = -11; b <= 11; b++) for (let a = -11; a <= 11; a++) { const d = hypot(a, b); if (d < 11.4) F.box(16 + a, 118 + b, d > 9.4 ? -2 : -1, 17 + a, 119 + b, 0, d > 9.4 ? K.GRAN3 : d > 7 && hash(round(Math.atan2(b, a) / PI * 6), 1) >= 0 && abs((Math.atan2(b, a) / PI * 6 + 12) % 1 - .5) > .36 ? M.EYE : K.STSTONE); }
    hole(F, 10, 138, 12, 22, { frame: K.GRAN2, fw: 2, deep: 12, fill: M.EYE, bar: 0 }); F.box(-4, 176, -4, 36, 179, 0, K.GRAN2); F.box(-5, 179, -5, 37, 184, 0, K.GRAN1); }
    turned(154, 480, 129, 133, t => 1.4 - t * .7, M.BRASS); turned(154, 480, 136, 138, () => 5.2, K.GRAN1, 'square'); turned(154, 480, 138, 142, t => 3.6 * sqrt(max(0, 1 - t * t)) + .4, K.GRAN2); turned(154, 480, 142, 147, () => .15, M.IRON); c.fine.box(154 * 4 - 5, 145 * 4, 480 * 4, 154 * 4 + 6, 145 * 4 + 2, 480 * 4 + 1, M.IRON);
    for (const a of [150, 158]) for (const b of [476, 484]) urn(a, b, 138, K.GRAN2); });
}
export function postOffice(c) {
  const { body, wall, cover, hole, blocks, late } = kit(c), y = 92, S = K.STSTONE; body(129, 484, 149, 504, y, 113, M.OCHRE); cover(129, 484, 149, 504, 113, 'hip', .45, 1, M.OCHRE);
  late(() => {
    const rail = (F, u, v, w) => { F.box(u, v, -4, u + w, v + 1, 0, K.GRAN1); F.box(u, v + 8, -4, u + w, v + 9, -3, M.IRON); for (let a = 0; a < w; a++) if (a % 3 === 0 || a === w - 1) F.box(u + a, v + 1, -4, u + a + 1, v + 8, -3, M.IRON); else if (a % 3 === 1) F.box(u + a, v + 4, -4, u + a + 1, v + 5, -3, M.IRON); };
    // the front: pillars of pale stone, three green doors under a beam, and above each a wide arch with an iron railing
    const F = wall('e', 129, y, 484, 149, 504); F.box(0, 0, 1, F.L, 78, 5, S); F.box(0, 0, -1, F.L, 42, 1, S); for (const u of [0, 27, 50, 73]) { const w = u && u < 73 ? 4 : 7; F.box(u, 0, -2, u + w, 78, 0, S); F.box(u, 0, -3, u + w, 6, 0, K.GRAN1); for (let v = 13; v < 78; v += 7) F.box(u, v, -2, u + w, v + 1, -1, K.GRAN2); }
    F.box(-1, 38, -3, F.L + 1, 42, 0, K.GRAN1); F.box(-1, 78, -2, F.L + 1, 81, 1, K.GRAN1); F.box(-1, 81, -3, F.L + 1, 84, 0, S); F.box(-1, 84, -5, F.L + 1, 95, 3, S); F.box(-1, 95, -6, F.L + 1, 97, 4, K.GRAN1); for (let k = 0; k < 3; k++) F.box(10 + k * 23, 87, -6, 24 + k * 23, 92, -5, K.GRAN1);
    for (const u of [8, 32, 55]) { hole(F, u, 0, 17, 32, { kind: 'flat', fill: M.DGREEN, bar: M.SHUTGD, bars: 9, frame: S, fw: 2, sill: 0 }); for (const a of [2, 10]) F.box(u + a, 15, 2, u + a + 5, 26, 3, M.IRON); hole(F, u, 43, 17, 22, { frame: S, fw: 4, sill: 0 }); F.box(u + 6, 70, -3, u + 11, 78, 0, K.GRAN1); rail(F, u - 1, 43, 19); }
    F.box(74, 18, -5, 79, 26, -2, M.CLOTHR); F.box(75, 23, -6, 78, 24, -5, M.EYE); // the letter box
    // the sides: two rows of round windows in stone frames, railings on the upper ones
    for (const f of 'snw') { const B = wall(f, 129, y, 484, 149, 504); B.box(0, 0, -1, B.L, 5, 0, K.GRAN1); B.box(0, 80, -2, B.L, 84, 0, S); for (const u of [9, 27, 45, 63]) { hole(B, u, 13, 9, 16, { frame: S, fw: 2 }); hole(B, u, 49, 9, 16, { frame: S, fw: 2, sill: 0 }); rail(B, u - 1, 48, 11); } if (f !== 'w') { const a = f === 's' ? B.L - 6 : 0; B.box(a, 0, -1, a + 6, 84, 0, S); } }
  });
}
export function martinho(c) {
  const { body, wall, cover, hole, blocks, streaks, late, turned, urn, claim, column } = kit(c), y = 88, W = M.WHITE; body(128, 512, 154, 566, y, 112, W, M.STONE2); cover(128, 512, 154, 566, 112, 'gz', .42, 1, W, M.MOSS); body(136, 559, 144, 567, 112, 124, W, 0);
  late(() => {
    for (const f of 'snew') { const F = wall(f, 128, y, 512, 154, 566); blocks(F, K.GRAN2, 0, 88, 11, 7); F.box(-1, 0, -1, F.L + 1, 7, 0, K.GRAN3); streaks(F, K.RAIN, F.L / 3, 30, 90, 11 + f.charCodeAt(0)); if (f === 'e' || f === 'w') for (const u of [22, 66, 150, 192]) { hole(F, u, 50, 12, 18, { kind: 'flat', frame: K.GRAN2, fw: 3, deep: 4, bar: M.IRON, bars: 4 }); } }
    const E = wall('e', 128, y, 512, 154, 566); hole(E, 98, 16, 20, 20, { kind: 'point', frame: K.GRAN2, fw: 5, deep: 5, fill: M.DWOOD, bar: M.WOODD, bars: 6, sill: 0 });
    const S = wall('s', 128, y, 512, 154, 566); hole(S, 40, 0, 24, 26, { kind: 'round', frame: K.GRAN2, fw: 5, deep: 5, fill: M.DWOOD, bar: M.WOODD, bars: 6, sill: 0 }); for (const u of [18, 74]) hole(S, u, 50, 11, 15, { kind: 'flat', frame: K.GRAN2, deep: 4, bar: M.IRON });
    for (const f of 'snew') { const T = wall(f, 136, 112, 559, 144, 567); T.box(-2, 45, -2, 34, 49, 0, K.GRAN2); hole(T, 10, 22, 12, 13, { frame: K.GRAN2, deep: 8, fill: M.EYE, bar: 0 }); blocks(T, K.GRAN2, 4, 44, 6, 4); } turned(140, 563, 124, 130, t => 4.2 * (1 - t) + .3, M.TILE4, 'square'); for (const a of [136.5, 143.5]) for (const b of [559.5, 566.5]) urn(a, b, 124, K.GRAN2); turned(140, 563, 118, 121, t => 1.2 - t * .5, M.BRASS); });
  // the churchyard: a cross on round steps
  for (const [r, h] of [[4.6, 1], [3.4, 2], [2.2, 3]]) for (let z = -5; z <= 5; z++) for (let x = -5; x <= 5; x++) if (hypot(x, z) < r) { const i = c.I(136 + x, 582 + z); c.col(136 + x, 582 + z, y, y + h, K.GRAN2); c.gh[i] = c.gf[i] = y + h; c.lock[i] = 3; }
  late(() => { column(136.5, 582.5, 91, 99, .5, K.GRAN1); c.fine.box(136 * 4 + 1, 99 * 4, 582 * 4 + 1, 136 * 4 + 4, 104 * 4, 582 * 4 + 4, K.GRAN1); c.fine.box(136 * 4 + 1, 101 * 4, 582 * 4 - 5, 136 * 4 + 4, 101 * 4 + 3, 582 * 4 + 10, K.GRAN1); });
}
// ---------- the square ----------
export function pillory(c) { const { turned, late, set, col } = { ...c, ...kit(c) }, x = 150, z = 388, y = 92; for (const [r, h] of [[4.2, 1], [3.1, 2], [2, 3]]) for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (max(abs(a), abs(a) * .5 + abs(b) * .866) < r) { const i = c.I(x + a, z + b); col(x + a, z + b, y, y + h, K.GRAN2); c.gh[i] = c.gf[i] = y + h; c.lock[i] = 3; }
  late(() => { // a shaft with carved bands that wind upwards, a wide crown of leaves, a knob, an iron spike and four arms that end in hooks
    const cx = x + .5, cz = z + .5, dark = (q, a) => (floor((a + PI) / PI * 3) + q) % 3 ? K.GRAN2 : K.GRAN3; turned(cx, cz, 95, 96.5, t => 1.5 - t * .5, K.GRAN2, 'hex'); turned(cx, cz, 96.5, 105, t => .72 + (t * 17 % 2 < .5 ? .14 : 0), (q, a) => floor((a + PI) / PI * 2 + q * .16) & 1 ? K.GRAN3 : hash(q, floor(a * 4)) > .8 ? K.GRAN1 : K.GRAN2);
    turned(cx, cz, 105, 106, t => .9 + t * .7, dark, 'hex'); turned(cx, cz, 106, 107.25, t => 1.75 + (t > .5 ? .25 : 0), dark, 'hex'); turned(cx, cz, 107.25, 108.5, t => 1.3 - t * .8, K.GRAN2, 'hex'); turned(cx, cz, 108.5, 109.5, t => .35 + .4 * sin(t * PI), K.GRAN2); turned(cx, cz, 109.5, 112.5, t => .3 * (1 - t) + .1, M.IRON);
    const X = x * 4 + 2, Z = z * 4 + 2, V = 106 * 4 + 1; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { for (let k = 6; k < 17; k++) c.fine.set(X + a * k, V, Z + b * k, M.IRON); c.fine.set(X + a * 16, V + 1, Z + b * 16, M.IRON); c.fine.set(X + a * 15, V + 2, Z + b * 15, M.IRON); c.fine.set(X + a * 11, V - 1, Z + b * 11, M.IRON); } }); }
export function misericordia(c) {
  const { body, wall, cover, hole, blocks, streaks, late } = kit(c), y = 88; body(168, 322, 200, 348, y, 104, M.ROSE, M.STONE2); cover(168, 322, 200, 348, 104, 'gz', .36, 1, M.ROSE, K.GRAN1); body(194, 344, 200, 349, y, 112, M.ROSE);
  late(() => { const F = wall('s', 168, y, 322, 200, 348); blocks(F, K.GRAN1, 0, 62); F.box(0, 0, -1, F.L, 6, 0, K.GRAN2); hole(F, 56, 0, 18, 32, { kind: 'flat', frame: K.GRAN1, fw: 4, deep: 4, fill: M.DRED, bar: M.DREDD, bars: 8, sill: 0 }); // the portal: pilasters, a beam, a curved gable with an urn on each side, a barred window and a crest above
      for (const u of [48, 78]) { F.box(u, 0, -2, u + 4, 34, 0, K.GRAN1); F.box(u - 1, 0, -3, u + 5, 4, 0, K.GRAN2); F.box(u - 1, 34, -3, u + 5, 36, 0, K.GRAN2); F.box(u, 41, -2, u + 4, 43, 0, K.GRAN1); F.box(u - 1, 43, -2, u + 5, 47, 0, K.GRAN1); F.box(u + 1, 47, -1, u + 3, 49, 0, K.GRAN1); } F.box(45, 36, -3, 85, 39, 0, K.GRAN1); F.box(44, 39, -4, 86, 41, 0, K.GRAN2);
      for (let b = 0; b < 7; b++) { const g = round(12 * sqrt(1 - (b / 7) ** 2)) + 1; F.box(65 - g, 41 + b, -2, 65 + g, 42 + b, 0, b > 4 ? K.GRAN2 : K.GRAN1); } hole(F, 57, 52, 16, 13, { kind: 'flat', frame: K.GRAN1, fw: 3, bar: M.IRON, bars: 3 }); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const d = hypot(a, b); if (d < 5.4 && (d > 3.6 || abs(a) < 1 || abs(b) < 1)) F.box(65 + a, 76 + b, -1, 66 + a, 77 + b, 0, K.GRAN1); } for (const u of [12, 90]) hole(F, u, 12, 14, 18, { kind: 'flat', frame: K.GRAN1 }); streaks(F, K.RAIN, 18, 20, 60, 21);
    for (const f of 'nwe') { const B = wall(f, 168, y, 322, 200, 348); blocks(B, K.GRAN1, 0, 62); for (let u = 14; u < B.L - 16; u += 28) hole(B, u, 26, 12, 16, { kind: 'flat', frame: K.GRAN1 }); }
    const T = wall('s', 194, y, 344, 200, 349); hole(T, 7, 74, 10, 10, { frame: K.GRAN1, deep: 12, fill: M.EYE, bar: 0 }); T.box(-2, 95, -2, 26, 98, 20, K.GRAN1); c.fine.box(184 * 4 - 1, 110 * 4, 347 * 4, 184 * 4 + 2, 114 * 4, 347 * 4 + 3, K.GRAN1); c.fine.box(184 * 4 - 5, 112 * 4, 347 * 4, 184 * 4 + 6, 112 * 4 + 3, 347 * 4 + 3, K.GRAN1); });
}
// ---------- Fonte Mourisca, 1922 ----------
export function mourisca(c) {
  const { body, wall, hole, crown, turned, late, column } = kit(c), y = 86, x0 = 370, x1 = 379, z0 = 224, z1 = 248; body(x0, z0, x1, z1, y, y + 24, K.STSTONE, M.STONE2);
  for (let z = 228; z < 244; z++) for (let x = x0; x < x0 + 5; x++) for (let v = 0; v < 17; v++) { const a = abs(z + .5 - 236), open = v < 8 && a < 6.4 || hypot(a + 2.5, v - 7) < 10.3; if (open) c.set(x, y + v, z, 0); } for (let z = 230; z < 242; z++) for (let x = x0; x < x0 + 5; x++) { const i = c.I(x, z); c.lock[i] = 1; c.gm[i] = M.PAVE; c.set(x, y - 1, z, M.PAVE); }
  // basin with water
  for (let z = 233; z < 239; z++) for (let x = 372; x < 375; x++) { c.col(x, z, y, y + 2, x === 374 || z === 233 || z === 238 || x === 372 ? K.GRAN2 : M.STONE); if (z > 233 && z < 238 && x === 373) c.set(x, y + 1, z, M.WTIDE); c.lock[c.I(x, z)] = 7; }
  late(() => {
    const F = wall('w', x0, y, z0, x1, z1), L = F.L, half = 48, tile = (a, b, m, w) => (a >> 1) + (b >> 1) & 1 ? m : hash(a >> 1, b >> 1) > .8 ? M.AZL : w;
    // one wide arch, slightly pointed and drawn in at the foot, with a scalloped inner edge: lobes between small cusps
    for (let b = 0; b < 84; b++) for (let a = 14; a < L - 14; a++) { const d = abs(a + .5 - half) + 10, m = hypot(d, b - 30), th = atan2(b - 30, d), edge = 36.4 + 4.8 * abs(sin(((1.33 - th) / 2.05 * 8 + .5) * PI)) ** .6; if (m > 44.6) F.box(a, b, 0, a + 1, b + 1, 3, b < 6 ? K.STSTONE : tile(a, b, K.TILEB, M.AZW)); else if (m > edge) { F.box(a, b, -2, a + 1, b + 1, 0, m > 43.4 ? K.GRAN1 : K.STSTONE); F.box(a, b, 0, a + 1, b + 1, 4, K.STSTONE); } else if (m > 35) F.box(a, b, 0, a + 1, b + 1, 20, 0); }
    for (const s of [0, 1]) { const u = s ? L - 12 : 4; F.box(u - 2, 0, -5, u + 10, 12, 0, K.GRAN1); F.box(u, 12, -4, u + 8, 66, 0, K.STSTONE); F.box(u - 2, 66, -5, u + 10, 72, 0, K.GRAN1); } F.box(-2, 84, -4, L + 2, 88, 1, K.GRAN1); F.box(-3, 88, -5, L + 3, 92, 1, K.STSTONE);
    for (let k = 0; k < 11; k++) { const a = 1 + round(k * (L - 8) / 10); for (let b = 0; b < 4; b++) F.box(a - 1 + b, 92 + b * 2, -4, a + 7 - b, 94 + b * 2, 3, K.STSTONE); }
    // behind it a wall of pale tiles on three small horseshoe arches, and through them the room: dark tiles, a ledge of stone, brick above
    const B = wall('w', x0 + 5, y, 226, x1, 246); for (let b = 0; b < 76; b++) for (let a = 0; a < B.L; a++) B.dot(a, b, 0, tile(a, b, K.TILEG, M.AZW)); for (const u of [10, 32, 54]) { hole(B, u, 2, 16, 21, { kind: 'shoe', frame: K.STSTONE, fw: 2, deep: 9, fill: M.EYE, bar: 0, sill: 0 }); for (let b = 0; b < 42; b++) for (let a = u - 3; a < u + 19; a++) if (B.at(a, b, 9) === M.EYE) B.dot(a, b, 9, b < 20 ? tile(a, b, K.TILEB, K.TILEG) : b < 24 ? K.GRAN1 : (b + (a >> 3) * 2) % 4 === 0 ? M.MORTAR : M.BRICK); }
    for (const u of [5, 26, 48, 70]) { B.box(u, 0, -3, u + 6, 9, 0, K.STSTONE); B.box(u + 1, 9, -2, u + 5, 22, 0, K.GRAN1); B.box(u, 22, -3, u + 6, 25, 0, K.STSTONE); } B.box(36, 44, -1, 44, 52, 0, K.STSTONE); B.box(39, 15, 0, 41, 17, 9, M.BRASS); B.box(39, 15, -4, 41, 17, 0, M.BRASS); B.box(39, 13, -4, 41, 15, -3, M.BRASS);
  });
  for (const z of [227, 232, 240, 245]) { c.col(365, z, y, y + 3, K.GRAN2); } late(() => { for (const [a, b] of [[227, 232], [240, 245]]) for (let q = 4; q < (b - a) * 4; q++) { const s = q / ((b - a) * 4); c.fine.set(365 * 4 + 2, y * 4 + 10 - round(sin(s * PI) * 5), a * 4 + q, M.IRON); } });
}
// ---------- Câmara Municipal ----------
export function townHall(c) {
  const { body, wall, cover, hole, twin, crown, blocks, turned, late, urn, column, claim } = kit(c), y = 60, m = K.HALL, G = K.STSTONE; claim(24, 130, 86, 198, y, M.PAVE);
  body(36, 150, 84, 180, y, 86, m); cover(36, 150, 84, 180, 86, 'gz', .55, 0, m); body(40, 132, 84, 150, y, 90, m); cover(40, 132, 84, 150, 90, 'gx', .7, 0, m); body(69, 180, 84, 195, y, 98, m); body(67, 178, 86, 197, 98, 107, m, 0); body(30, 136, 42, 190, y, 82, m); cover(30, 136, 42, 190, 82, 'gz', .5, 0, m);
  late(() => {
    const W1 = wall('e', 36, y, 150, 84, 180); W1.box(0, 50, -1, W1.L, 53, 0, G); W1.box(0, 0, -1, W1.L, 8, 0, K.GRAN2); for (let k = 0; k < 4; k++) { twin(W1, 8 + k * 28, 14, 18, 18, { frame: G }); twin(W1, 8 + k * 28, 60, 16, 24, { kind: 'point', frame: G }); W1.box(6 + k * 28, 98, -2, 28 + k * 28, 100, 0, K.GRAN1); } crown(W1, 104, M.SHUTG, 3, 3, 5);
    const E = wall('e', 40, y, 132, 84, 150); for (let k = 0; k < 3; k++) { hole(E, 5 + k * 23, 0, 16, 26, { frame: G, fw: 3, deep: 11, fill: M.EYE, bar: 0, sill: 0 }); hole(E, 7 + k * 23, 58, 12, 24, { kind: 'point', frame: G, fw: 3 }); E.box(12 + k * 23, 50, -10, 13 + k * 23, 86, -9, M.WOODD); E.box(12 + k * 23, 76, -9, 22 + k * 23, 84, -8, [M.SHUTG, M.CLOTHB, M.CLOTHR][k]); } E.box(0, 48, -4, E.L, 52, 0, G); blocks(E, G, 4, 112);
    for (let b = 0; b < 44; b++) { const g = 36 - b * .8; E.box(round(36 - g), 120 + b, -2, round(36 + g), 121 + b, 3, b > 38 || g < 4 ? G : abs(g) > 0 && b % 11 === 0 ? G : m); } E.box(28, 128, -3, 44, 146, -2, G); E.box(31, 131, -4, 41, 143, -3, M.AZB); E.box(34, 134, -5, 38, 140, -4, M.CLOTHR); for (const u of [0, 70]) for (let b = 0; b < 26; b++) E.box(u - 1 + (b >> 3), 118 + b, -3, u + 4 - (b >> 3), 119 + b, 0, G);
    for (const f of 'snew') {
      const T = wall(f, 69, y, 180, 84, 195); blocks(T, G, 0, 150, 8, 5); for (const v of [16, 58]) twin(T, 21, v, 18, 22, { frame: G }); for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const d = hypot(a, b); if (d < 9.4) T.box(30 + a, 128 + b, d > 7 ? -2 : 0, 31 + a, 129 + b, d > 7 ? 1 : 2, d > 7 ? G : d > 6 || !a || !b ? M.MULLION : M.GLASSLIT); }
      const U = wall(f, 67, 98, 178, 86, 197); U.box(-1, -4, -1, U.L + 1, 0, 2, G); U.box(-2, 0, -2, U.L + 2, 3, 0, G); for (let k = 0; k < 6; k++) hole(U, 9 + k * 10, 12, 6, 12, { frame: G, fw: 1, sill: 0 }); U.box(-1, 33, -2, U.L + 1, 36, 0, G); crown(U, 36, G, 4, 3, 7);
    }
    // the spire: white tiles with blue zigzags and a red dot here and there, an armillary sphere on top
    const pic = (q, a) => { const u = floor((a + PI) / PI * 24), v = q % 16, z = abs((u % 6) - 3) * 2; return abs(v - z - 2) < 1.6 || abs(v - (14 - z)) < 1.2 ? M.AZB : v === 8 && u % 12 === 0 ? M.CLOTHR : M.AZW; };
    turned(76.5, 187.5, 107, 121, t => 6.9 * (1 - t) ** .92 + .5, pic, 'oct'); turned(76.5, 187.5, 121, 122, () => 1, K.GRAN1); for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) for (let d = -7; d <= 7; d++) { const r = hypot(a, b, d); if (r > 5.4 && r < 6.6 && (abs(a) < 1 || abs(b) < 1 || abs(d) < 1 || abs(a - d) < 1)) c.fine.set(306 + a, 495 + b, 750 + d, M.BRASS); } turned(76.5, 187.5, 125, 127.5, () => .15, M.BRASS);
    for (const a of [67.5, 85.5]) for (const b of [178.5, 196.5]) { turned(a, b, 94, 108, t => t < .12 ? 1 + t * 9 : 2.1, m, 'round'); turned(a, b, 107.5, 108.5, () => 2.5, G); turned(a, b, 108.5, 115, t => 2.2 * (1 - t) + .15, pic, 'oct'); }
  });
  // fountain with a twisted column
  const X = 116, Z = 168; for (const [r, h] of [[6, 1], [5, 2]]) for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) if (max(abs(a), abs(b)) < r) { const i = c.I(X + a, Z + b); c.col(X + a, Z + b, y, y + h, K.ROSESTONE); c.gh[i] = c.gf[i] = y + h; c.lock[i] = 3; }
  for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = hypot(a, b); if (d < 3.7) { c.col(X + a, Z + b, y + 2, y + 4, K.ROSESTONE); if (d < 2.6) c.set(X + a, y + 3, Z + b, M.WTIDE); c.lock[c.I(X + a, Z + b)] = 7; } }
  late(() => { turned(X + .5, Z + .5, 62, 74, () => .6, (q, a) => floor((a + PI) / PI * 2 + q * .2) & 1 ? K.ROSESTONE : K.GRAN1); turned(X + .5, Z + .5, 74, 75.5, t => 1.1 - t * .5, K.ROSESTONE); c.fine.box(X * 4 + 1, 302, Z * 4 + 1, X * 4 + 3, 316, Z * 4 + 3, K.ROSESTONE); c.fine.box(X * 4 + 1, 308, Z * 4 - 3, X * 4 + 3, 310, Z * 4 + 7, K.ROSESTONE); });
}
// ---------- the railway station, 1887 ----------
export function station(c) {
  const { body, wall, cover, hole, turned, late, column, claim } = kit(c), y = 67, W = M.WHITE, { col, set, box, I, gh, gf, gm, lock, fine } = c, S = K.STSTONE, R = K.STRED;
  body(144, 46, 176, 74, y, 92, W); body(144, 20, 176, 46, y, 81, W); body(144, 74, 176, 100, y, 81, W); cover(144, 20, 176, 46, 81, 'gz', .5, 1, W); cover(144, 74, 176, 100, 81, 'gz', .5, 1, W); cover(144, 46, 176, 74, 92, 'gz', .62, 1, W); cover(144, 48, 160, 72, 92, 'gx', .8, 1, W); // the ridge runs along the street, and a second gable looks out over the door
  // the way through the middle: a hall with ticket windows on its long sides
  for (let z = 56; z < 65; z++) for (let x = 144; x < 176; x++) { col(x, z, y, y + 11, 0); const i = I(x, z), h = x < 170 ? y : min(69, y + (x - 168 >> 1)); col(x, z, y, h, M.PAVE); set(x, h - 1, z, M.PAVE); gh[i] = gf[i] = h; gm[i] = M.PAVE; lock[i] = 1; } for (let x = 150; x < 162; x++) for (const z of [52, 53, 54, 55, 65, 66, 67]) { col(x, z, y, y + 11, 0); set(x, y - 1, z, M.PAVE); const i = I(x, z); lock[i] = 1; gm[i] = M.PAVE; }
  for (const x of [148, 158, 168]) c.lamps.push([x, y + 9, 60]);
  const stripe = b => floor(b / 5) & 1 ? R : S, eye = (F, u, v, h) => { for (let b = -h - 4; b <= h + 4; b++) { const g = h * .62 + 3 - abs(b) * .62, i = h * .62 - abs(b) * .62; if (g < 0) continue; F.box(round(u - g), v + b, -1, round(u + g) + 1, v + b + 1, 1, abs(b) < 3 ? R : S); if (i > 0) { F.box(round(u - i), v + b, -1, round(u + i) + 1, v + b + 1, 0, 0); F.box(round(u - i), v + b, 0, round(u + i) + 1, v + b + 1, 1, b === 0 || i < .7 ? M.MULLION : M.GLASSLIT); } } }; // the narrow window high in a gable
  late(() => {
    const quoin = (F, v0, v1) => { for (let v = v0; v < v1; v++) { const k = floor(v / 5) & 1 ? 9 : 6, m = stripe(v); F.box(-1, v, -1, k, v + 1, 1, m); F.box(F.L - k, v, -1, F.L + 1, v + 1, 1, m); } }, arch = (F, u, v, w, h, o = {}) => hole(F, u, v, w, h, { frame: S, fw: 4, step: stripe, sill: 0, ...o });
    const foot = F => { F.box(0, 0, -1, F.L, 8, 0, K.GRAN2); F.box(0, 8, -1, F.L, 32, 0, K.STTILE); for (let u = 0; u < F.L; u += 4) F.box(u, 8, -1, u + 1, 32, 0, M.TILEU); F.box(0, 32, -2, F.L, 34, 0, S); };
    const tiles = (F, u, v) => { for (let b = 0; b < 24; b++) for (let a = 0; a < 12; a++) { const e = a < 2 || a > 9 || b < 2 || b > 21; F.dot(u + a, v + b, -2, e ? (a + b >> 1) & 1 ? M.AZL : M.AZW : (a === 5 || a === 6) && b % 4 < 2 ? R : hash(a, b) > .86 ? M.BUSH3 : M.AZY); } };
    for (const [z0, z1] of [[20, 46], [74, 100]]) for (const f of 'ew') { const F = wall(f, 144, y, z0, 176, z1); foot(F); quoin(F, 0, 54); for (let k = 0; k < 4; k++) { arch(F, 7 + k * 25, k % 3 ? 0 : 12, 13, k % 3 ? 30 : 18, k % 3 ? { fill: M.DGREEN, bar: M.MULLION, bars: 9 } : {}); if (k < 3 && f === 'w') tiles(F, 21 + k * 25 + 1, 12); } }
    const F = wall('w', 144, y, 46, 176, 74), B = wall('e', 144, y, 46, 176, 74); for (const G of [F, B]) { foot(G); quoin(G, 0, 98); G.box(0, 50, -2, G.L, 53, 0, S); for (let k = 0; k < 5; k++) arch(G, 8 + k * 21, 60, 11, 22, {}); for (const u of [12, 86]) arch(G, u, 0, 14, 28, { fill: M.DGREEN, bar: M.MULLION, bars: 9 }); } // the door in the middle stays open
    for (const G of [F, B]) { const o = G === F ? 40 : 36; for (let b = 0; b < 48; b++) { const h = 18; for (const s of [-1, 1]) { const g = b < 30 ? h : sqrt(max(0, h * h - (b - 30) ** 2)), a = o + h + s * g; G.box(round(a) - (s < 0 ? 4 : 0), b, -1, round(a) + (s < 0 ? 0 : 4), b + 1, 1, stripe(b)); } if (b >= 30) { const g = sqrt(max(0, h * h - (b - 30) ** 2)); G.box(o, b, 0, round(o + h - g), b + 1, 5, W); G.box(round(o + h + g), b, 0, o + 2 * h, b + 1, 5, W); } } }
    F.box(40, 0, -2, 76, 30, 1, 0); B.box(36, 0, -2, 72, 30, 1, 0); for (const [G, o] of [[F, 40], [B, 36]]) for (let v = 30; v < 48; v++) { const g = sqrt(max(0, 18 * 18 - (v - 30) ** 2)); G.box(round(o + 18 - g), v, -2, round(o + 18 + g), v + 1, 0, 0); }
    // gable over the front, a wide one at each end
    for (let b = 0; b < 34; b++) { const g = 45 - b * 1.25; for (const s of [-1, 1]) F.box(round(56 + s * g) - 3, 98 + b, -1, round(56 + s * g) + 3, 100 + b, 0, stripe(b)); } eye(F, 56, 112, 6);
    for (const f of 'ns') { const G = wall(f, 144, y, 46, 176, 74); quoin(G, 58, 98); for (let b = 0; b < 40; b++) { const g = 64 - b * 1.6; for (const s of [-1, 1]) G.box(round(64 + s * g) - 3, 99 + b, -2, round(64 + s * g) + 3, 101 + b, 0, stripe(b)); } eye(G, 64, 114, 7); const E = wall(f, 144, y, f === 'n' ? 20 : 74, 176, f === 'n' ? 46 : 100); foot(E); quoin(E, 0, 54); for (const u of [24, 58, 92]) arch(E, u, 12, 14, 18); }
    // canopy on iron brackets
    const Y = (y + 12) * 4; for (let z = 46 * 4; z < 74 * 4; z++) for (let x = 0; x < 34; x++) fine.box(144 * 4 - x, Y + (x >> 3) * -1 + ((z >> 1) & 1), z, 144 * 4 - x + 1, Y + 1 - (x >> 3) + ((z >> 1) & 1), z + 1, x > 31 ? M.IRON : M.ZINC); for (const z of [47, 56, 64, 72]) for (let k = 0; k < 24; k++) fine.box(144 * 4 - k, Y - 26 + round(24 * sin(k / 24 * PI / 2)), z * 4, 144 * 4 - k + 2, Y - 24 + round(24 * sin(k / 24 * PI / 2)), z * 4 + 2, M.IRON);
    // inside: painted tiles and two ticket windows, the clock above them
    for (const [z, f] of [[52, 's'], [68, 'n']]) { const G = f === 's' ? wall('s', 150, y, 48, 162, 52) : wall('n', 150, y, 68, 162, 71); for (let u = 0; u < 48; u++) { const a = u < 24 ? u : 47 - u, top = 27 + round(4 * sin(a / 24 * PI / 2) ** 3); for (let v = 2; v < top; v++) { const n = sin(a * .55 + v * .3) + sin(v * .5 - a * .22), e = v < 4 || v > top - 3; G.dot(u, v, -1, e ? M.AZB : n > .95 ? M.AZY : n > .7 ? M.WOOD : n < -1.35 ? M.BUSH3 : n < -1.1 ? M.AZL : M.EAVE); } } for (const u of [8, 28]) hole(G, u, 14, 12, 12, { frame: M.WOODD, deep: 3, fill: M.GLASSLIT, bar: M.BRASS, bars: 20 }); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = hypot(a, b); if (d < 5.4) G.dot(24 + a, 37 + b, -1, d > 4.2 ? M.GREY : (a === 0 && b > 0) || (b === 0 && a > 0 && a < 4) ? M.EYE : M.AZW); } }
  });
  // platforms, tracks, buffers
  const raise = (x0, x1) => { for (let z = 10; z < 106; z++) for (let x = x0; x < x1; x++) { const i = I(x, z), e = x === x0 && x0 > 180 || x === x1 - 1; col(x, z, y - 3, 69, M.CONCRETE); set(x, 68, z, e ? M.CAP : M.PAVE); gh[i] = gf[i] = 69; gm[i] = e ? M.CAP : M.PAVE; lock[i] = 1; } }; raise(176, 190); raise(206, 218);
  for (let z = 106; z < 112; z++) for (let x = 176; x < 190; x++) { const i = I(x, z), h = 69 - (z - 105 >> 1); col(x, z, y - 2, h, M.PAVE); gh[i] = gf[i] = h; lock[i] = 3; gm[i] = M.PAVE; }
  for (const [a, b] of [[190, 206], [218, 232]]) for (let z = 10; z < 108; z++) for (let x = a; x < b; x++) { const i = I(x, z); col(x, z, 66, 70, 0); set(x, 65, z, M.BALLAST); gh[i] = gf[i] = 66; gm[i] = M.BALLAST; lock[i] = 7; }
  late(() => { for (const x of [194.6, 201, 225]) { for (let z = 10 * 4; z < 106 * 4; z += 6) fine.box(round(x * 4) - 13, 66 * 4 - 1, z, round(x * 4) + 13, 66 * 4 + 1, z + 3, M.WOODD); for (const s of [-9, 8]) fine.box(round(x * 4) + s, 66 * 4 + 1, 40, round(x * 4) + s + 1, 66 * 4 + 3, 424, M.RAIL); fine.box(round(x * 4) - 14, 66 * 4, 426, round(x * 4) + 14, 66 * 4 + 14, 432, M.GREY); for (const s of [-10, 6]) fine.box(round(x * 4) + s, 66 * 4 + 8, 422, round(x * 4) + s + 5, 66 * 4 + 13, 426, M.CLOTHY); }
    // flat roofs with a toothed edge on white columns
    for (const x of [183, 212]) { for (let z = 24; z < 102; z += 8) column(x, z, 69, 81, .5, M.MULLION); fine.box((x - 5) * 4, 324, 80, (x + 5) * 4, 327, 416, M.CONCRETE); for (let z = 80; z < 416; z++) { const t = abs(z % 8 - 4); for (const s of [(x - 5) * 4, (x + 5) * 4 - 1]) fine.box(s, 324 - 2 - t, z, s + 1, 327, z + 1, M.MULLION); } } });
  for (const x of [183, 212]) { box(x - 5, 81, 20, x + 5, 82, 104, M.CONCRETE); for (let z = 30; z < 100; z += 16) c.lamps.push([x, 79, z]); } for (let z = 28; z < 100; z += 22) c.props.push({ t: 'bench', x: 179, y: 69, z, r: PI / 2 });
  // tunnel with two round arches
  body(186, 2, 234, 10, 62, 92, M.STONE2); for (const x of [197.8, 225]) for (let a = -8; a <= 8; a++) for (let v = 0; v < 15; v++) if (v < 7 ? abs(a) < 6.5 : hypot(a, v - 7) < 6.7) for (let z = 3; z < 10; z++) c.set(round(x) + a, 66 + v, z, z < 4 ? M.EYE : 0);
  late(() => { const F = wall('s', 186, 62, 2, 234, 10); for (const x of [197.8, 225]) for (let k = 0; k <= 60; k++) { const a = k / 60 * PI, u = (x - 186) * 4 + cos(a) * 28, v = 44 + sin(a) * 28; F.box(round(u) - 3, round(v) - 3, -1, round(u) + 3, round(v) + 3, 2, k % 8 < 1 ? M.MORTAR : K.GRAN2); } F.box(0, 116, -2, F.L, 120, 0, K.GRAN1); });
}
export function pipa(c) { const { body, wall, late, urn, panel, hole } = kit(c), y = 114; body(269, 548, 273, 562, y, y + 9, K.ROSESTONE, M.STONE2); for (let z = 552; z < 558; z++) for (let x = 265; x < 269; x++) { c.col(x, z, y, y + 2, K.GRAN1); if (x > 265 && z > 552 && z < 557) c.set(x, y + 1, z, M.WTIDE); c.lock[c.I(x, z)] = 7; }
  for (const [a, b] of [[548, 551], [559, 562]]) for (let z = a; z < b; z++) for (let x = 266; x < 269; x++) { c.col(x, z, y, y + 1, K.GRAN2); c.gh[c.I(x, z)] = c.gf[c.I(x, z)] = y + 1; }
  late(() => { const F = wall('w', 269, y, 548, 273, 562), P = K.ROSESTONE, S = K.STSTONE;
    // outside two figures on yellow pedestals, inside two trees whose panels bend around the middle
    const MAN = ['...##...', '..#++#..', '...##...', '.######.', '##+##+##', '#.#++#.#', '#.####.+', '..#+#+..', '.##+#+#.', '.#+#+##.', '..#..#..', '..#..#..', '.##..##.'], TREE = ['..##..', '.#++#.', '#+##+#', '##+#+#', '#+##+#', '.#++#.', '.+#+..', '..##..', '..#...', '..##..', '..#...', '.###..'], pic = (P, a, b) => ({ '#': M.AZB, '+': M.AZL })[P[P.length - 1 - b]?.[a]];
    for (const [d, u] of [[0, 2], [1, 41]]) panel(F, u, 7, 13, 26, -1, (a, b) => { const q = d ? 12 - a : a, foot = b < 3 || b > 6 ? 5 : 4; return a < 1 || a > 11 || b < 1 || b > 24 ? M.AZB : b > 1 && b < 9 && abs(a - 6) < foot ? (b === 2 || b === 7 ? M.WOOD : M.AZY) : pic(MAN, q - 2, b - 10) || (q === 10 && b > 12 ? M.AZL : M.AZW); });
    for (const [d, u] of [[0, 17], [1, 31]]) panel(F, u, 14, 8, 19, -1, (a, b) => { const q = d ? a : 7 - a; if (b < 8 && q < (8 - b) * .6) return 0; return a === 7 || a === 0 || b === 18 || b === 0 ? M.AZB : pic(TREE, a - 1, b - 4) || M.AZW; });
    // the middle: volutes, a crest, the spout and the trough
    for (const s of [-1, 1]) for (let b = 0; b < 12; b++) { const g = round(5 + 5 * (1 - b / 12) ** 2); F.box(28 + s * g - (s < 0 ? 1 : 0), 7 + b, -2, 28 + s * g + (s < 0 ? 0 : 1), 8 + b, 0, S); } for (const s of [-1, 1]) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (hypot(a, b) < 2.4 && hypot(a, b) > .8) F.box(28 + s * 9 + a, 7 + b, -3, 29 + s * 9 + a, 8 + b, 0, S);
    for (let b = -5; b <= 5; b++) for (let a = -3; a <= 3; a++) if (hypot(a / 3.4, b / 5.4) < 1) F.box(28 + a, 30 + b, abs(a) < 2 && abs(b) < 3 ? -3 : -2, 29 + a, 31 + b, 0, abs(a) < 2 && abs(b) < 3 ? (a || b % 2 ? S : K.GRAN1) : S);
    F.box(26, 9, -4, 30, 13, 0, S); F.box(27, 10, -6, 29, 12, -4, M.BRASS); for (const u of [0, 15, 40, 54]) F.box(u, 0, -1, u + 2, 36, 0, P); F.box(-1, 0, -1, F.L + 1, 4, 0, K.GRAN1); F.box(-2, 36, -3, F.L + 2, 39, 0, S); F.box(-1, 34, -2, F.L + 1, 36, 0, P); // a cornice, and five urns on it
    for (const [z, q] of [[548.8, 1], [551.6, 1], [555, 1.35], [558.4, 1], [561.2, 1]]) urn(270.8, z, y + 9.5, q > 1 ? S : P, q); }); }
