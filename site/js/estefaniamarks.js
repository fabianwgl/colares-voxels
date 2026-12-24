// The buildings of Estefânia that one recognises: Vila Alda, the house of the tram, with the end of the rails, the museum MU.SA and the theatre.
import { M } from './materials.js';
import { E } from './estefaniacolors.js';
import { seeded, windowAt } from './facade.js';
import { words } from './font.js';
import { h2 } from './world.js';
import { townModels } from './sintramodels.js';
import { MARKS, ROADS } from './estefaniaplan.js';

const { abs, max, min, floor, round, sqrt, hypot, sin, cos, PI } = Math;
const TILES = [M.TILE1, M.TILE3, M.TILE1, M.STTILE ?? M.TILE2, M.TILE3, M.TILE1, M.TILE2, M.TILE3];

// A small roof of tiles in small voxels over x0..x1, z0..z1 (world voxels, may be fractions), its eave at y. `wall` names the sides where it leans on a house and does not slope. Its lowest row is glazed green.
export function lid(c, x0, z0, x1, z1, y, slope, edge = E.TGREEN, wall = '', horns = 1) {
  const f = c.fine, X0 = round(x0 * 4), X1 = round(x1 * 4), Z0 = round(z0 * 4), Z1 = round(z1 * 4), Y = round(y * 4), far = 999;
  for (let Z = Z0; Z < Z1; Z++) for (let X = X0; X < X1; X++) {
    const w = wall.includes('w') ? far : X - X0, e = wall.includes('e') ? far : X1 - 1 - X, n = wall.includes('n') ? far : Z - Z0, s = wall.includes('s') ? far : Z1 - 1 - Z, k = min(w, e, n, s), alongX = min(n, s) <= min(w, e), g = (alongX ? X : Z) & 3, ridge = abs(min(w, e) - min(n, s)) < 2 && min(w, e) < far && min(n, s) < far, h = floor(k * slope) + (g ? 1 : 0) + (ridge ? 1 : 0), m = k < 5 ? (g ? edge : k < 1 ? M.WHITE : edge) : ridge ? M.RIDGE : g ? TILES[(X >> 2) * 5 + (Z >> 2) * 3 + floor(k / 6) & 7] : M.TILEU;
    f.box(X, Y - 1, Z, X + 1, Y, Z + 1, k < 2 ? M.WHITE : E.STUCCO); f.box(X, Y + (h > 3 ? h - 3 : 0), Z, X + 1, Y + h + 1, Z + 1, m); if (h > 3) f.box(X, Y, Z, X + 1, Y + h - 3, Z + 1, M.TILEU);
  }
  if (horns) for (const [a, b, i, j] of [[X0, Z0, -1, -1], [X1 - 1, Z0, 1, -1], [X0, Z1 - 1, -1, 1], [X1 - 1, Z1 - 1, 1, 1]]) if (!(wall.includes(i < 0 ? 'w' : 'e') || wall.includes(j < 0 ? 'n' : 's'))) { f.box(a, Y + 1, b, a + 1, Y + 3, b + 1, edge); f.box(a + i, Y + 2, b + j, a + i + 1, Y + 5, b + j + 1, edge); } // the corners turn up a little, as on the photo
}
// The lowest tiles of a roof that is already there become glazed green, and the grooves between them white.
function glazed(c, x0, z0, x1, z1, y) {
  const f = c.fine, X0 = x0 * 4 - 4, X1 = x1 * 4 + 4, Z0 = z0 * 4 - 4, Z1 = z1 * 4 + 4;
  for (let Z = Z0; Z < Z1; Z++) for (let X = X0; X < X1; X++) { const k = min(X - X0, X1 - 1 - X, Z - Z0, Z1 - 1 - Z); if (k > 5) { if (X > X0 + 5 && X < X1 - 7 && Z > Z0 + 5 && Z < Z1 - 6) X = X1 - 7; continue; } for (let v = y * 4 - 1; v < y * 4 + 7; v++) { const m = f.get(X, v, Z); if (m >= M.TILE1 && m <= M.TILEU || m === M.RIDGE || m === M.MOSS || m === M.CAP) f.set(X, v, Z, m === M.TILEU && k < 2 ? M.WHITE : (X + Z >> 2) % 5 ? E.TGREEN : E.TGREEN2); } }
}
// White lattice between posts: u0 to u1 along a wall frame, foot v, k its depth. `rise` lets it climb with a stair, in small voxels up for each one along.
export function lattice(F, u0, u1, v, k, rise = 0, h = 13) {
  for (let u = u0; u < u1; u++) { const o = v + round((u - u0) * rise), q = (u - u0) % 14; for (let b = 0; b < h; b++) { const solid = b < 2 || b > h - 3 || q < 3 || b < 4 || b > h - 5 || q === 3 || q === 13; if (solid || (b & 1) || !(q & 1)) F.box(u, o + b, k, u + 1, o + b + 1, k + 2, M.WHITE); } F.box(u, o + h, k - 1, u + 1, o + h + 1, k + 3, q < 3 || !rise ? M.WHITE : E.STUCCO); }
}

// ---------- Vila Alda ----------
// White, two floors, with a balcony on arches in front, an outside stair, a chimney with a hat like a pagoda, and roof edges of glazed green tiles.
function vilaAlda(c, T) {
  const { x: x0, z: z0, y, w, d } = MARKS[0], x1 = x0 + w, z1 = z0 + d, W = E.STUCCO, S = E.ROSESTONE, f = c.fine, { set } = c, top = y + 22, R = seeded(7), s = { R, frame: S, wall: W, shut: 0 };
  T.body(x0, z0, x1, z1, y, top, W); T.cover(x0, z0, x1, z1, top, 'hip', .42, 0, W, M.WHITE);
  c.box(x0 + 8, top - 1, z0 + 14, x0 + 12, top + 9, z0 + 18, W); c.box(x1 - 5, top - 2, z0 + 3, x1, top + 13, z0 + 8, W); // two chimneys
  // the stair along the front and the balcony at its end
  const foot = z1 - 3, land = foot - 10, B = y + 10;
  for (let k = 0; k < 10; k++) for (let x = x1; x < x1 + 4; x++) for (let v = y; v <= y + k; v++) set(x, v, foot - 1 - k, W);
  for (let k = 0; k < 10; k++) for (let v = 1; v < 4; v++) set(x1 + 3, y + k + v, foot - 1 - k, W);
  for (let z = z0; z < land; z++) for (let x = x1; x < x1 + 5; x++) { set(x, B - 1, z, W); if (x === x1 + 4 || z === z0) for (let v = 0; v < 3; v++) set(x, B + v, z, W); } for (let x = x1 + 3; x < x1 + 5; x++) for (let v = 0; v < 3; v++) set(x, B + v, land - 1, W);
  for (let x = x1; x < x1 + 5; x++) for (let v = B; v < top - 2; v++) set(x, v, z0, W); // the trellis at the north end
  for (const z of [z0, z0 + 7, land - 1]) for (let v = y; v < B - 1; v++) set(x1 + 4, v, z, W);
  T.late(() => {
    glazed(c, x0, z0, x1, z1, top);
    const F = T.wall('e', x0, y, z0, x1, z1), N = T.wall('n', x0, y, z0, x1, z1), Sd = T.wall('s', x0, y, z0, x1, z1), Wd = T.wall('w', x0, y, z0, x1, z1), L = F.L, U = z => (z1 - z) * 4; // U: place along the front for a z
    for (const G of [F, N, Sd, Wd]) { G.box(-1, 0, -1, G.L + 1, 6, 0, E.STUCCOD); G.box(0, 38, -1, G.L, 40, 0, M.WHITE); }
    // windows: the large one of the salon, four towards the rails with their stone frames, and plain ones behind
    windowAt(F, s, { u: 2, v: 13, w: 5, h: 6, lit: 1 }); for (const [G, us, lo] of [[N, [3, 15, 27, 38], [15, 27, 38]], [Sd, [5, 16, 28, 39], [5, 28, 39]], [Wd, [4, 12, 20], [12]]]) { for (const u of us) windowAt(G, s, { u, v: 13, w: 3, h: 5, lit: R() < .7 }); for (const u of lo) windowAt(G, s, { u, v: 3, w: 3, h: 5, lit: R() < .5 }); }
    // the round gable over the window, striped green and orange
    for (let v = 0; v < 24; v++) for (let u = 0; u < 46; u++) { const a = u - 22.5, r = hypot(a, v + 2), ang = Math.atan2(v + 2, a), back = floor(v / .42) + 6; if (r < 19) F.box(u, 86 + v, -2, u + 1, 87 + v, back, r > 16.5 ? M.WHITE : W); else if (r < 23 && v < 21) F.box(u, 86 + v, -5, u + 1, 87 + v, back, r < 20 ? M.WHITE : floor((ang / PI) * 30) % 4 === 1 ? E.STRED : E.TGREEN); }
    F.box(6, 84, -3, 40, 86, 0, M.WHITE);
    { const u = 32, v = 56; F.box(u, v, -1, u + 19, v + 17, 0, E.STUCCOD); F.box(u + 1, v + 1, -2, u + 18, v + 16, -1, M.WHITE); const S3 = { V: '#.##.##.##.#.#.', I: '###.#..#..#.###', L: '#..#..#..#..###', A: '.#.#.#####.##.#', D: '##.#.##.##.###.' }; for (const [r, t] of ['VILA', 'ALDA'].entries()) for (let n = 0; n < 60; n++) if (S3[t[n / 15 | 0]][n % 15] === '#') F.dot(u + 2 + (n / 15 | 0) * 4 + n % 3, v + 14 - r * 7 - (n % 15 / 3 | 0), -3, E.GRAN3); } // the name of the house
    for (const v of [45, 74]) F.box(0, v, -1, L, v + 1, 0, M.WHITE); for (const u of [0, L - 5]) F.box(u, 7, -1, u + 5, 84, 0, M.WHITE); T.streaks(F, E.STUCCOD, 14, 44, 80, 5); // bands and pillars in the plaster, a little rain
    // door on the balcony, door of the ticket room below
    { const u = U(land - 4) - 9; F.box(u - 3, 40, -1, u + 21, 74, 1, S); T.hole(F, u, 40, 8, 31, { kind: 'flat', frame: 0, sill: 0, bars: 10, deep: 2 }); T.hole(F, u + 10, 40, 8, 31, { kind: 'flat', frame: 0, sill: 0, bars: 10, deep: 2 }); }
    { const u = U(z0 + 9); F.box(u - 2, 0, -1, u + 22, 31, 1, E.GRAN3); T.hole(F, u, 1, 20, 27, { kind: 'flat', frame: 0, sill: 0, bars: 21, deep: 3, bar: E.GRAN3 }); F.box(u + 9, 1, 2, u + 11, 28, 3, E.GRAN3); }
    // stair, balcony and lattice in small voxels
    for (let z = foot - 11; z < foot; z++) for (let x = x1; x < x1 + 5; x++) f.wipe(x, y, z, x + 1, B + 4, z + 1);
    for (let z = z0; z < land; z++) for (let x = x1; x < x1 + 5; x++) f.wipe(x, y, z, x + 1, top, z + 1);
    const X = x1 * 4; for (let k = 0; k < 20; k++) { const Z = (foot - .5 * (k + 1)) * 4; f.box(X, y * 4, Z, X + 14, y * 4 + 2 * (k + 1), Z + 2, W); f.box(X, y * 4 + 2 * k, Z, X + 14, y * 4 + 2 * k + 2, Z + 2, M.STEP); }
    const O = T.wall('e', x0, y, z0, x1 + 4, z1); lattice(O, 12, 52, 2, 0, 1, 13); for (let u = 12; u < 52; u++) O.box(u, 0, 0, u + 1, 2 + u - 12, 2, W);
    f.box(X, B * 4 - 4, z0 * 4, X + 20, B * 4, land * 4, W); f.box(X, B * 4 - 1, z0 * 4, X + 18, B * 4, land * 4, M.STEP); f.box(X, B * 4 - 6, z0 * 4, X + 20, B * 4 - 4, land * 4, M.WHITE);
    const Q = T.wall('e', x0, y, z0, x1 + 5, z1), q0 = U(land), q1 = U(z0); lattice(Q, q0, q1, 40, 0); f.box(X + 14, B * 4, land * 4 - 2, X + 20, B * 4 + 14, land * 4, M.WHITE);
    for (const z of [z0, z0 + 6.5, land - 1]) { f.box(X + 16, y * 4, z * 4, X + 20, B * 4 - 6, z * 4 + 4, W); f.box(X + 15, y * 4, z * 4 - 1, X + 21, y * 4 + 3, z * 4 + 5, E.STUCCOD); for (let k = 0; k < 6; k++) { f.box(X + 17, B * 4 - 7 - k, z * 4 - 6 + k, X + 20, B * 4 - 6 - k, z * 4 + 10 - k, W); f.box(X + 10 + k, B * 4 - 7 - k, z * 4 + 1, X + 16, B * 4 - 6 - k, z * 4 + 3, W); } }
    // the porch: two columns of grey stone, a small roof that leans on the house
    const p0 = land - 9; for (const z of [p0 + 1, land - 1]) { f.box(X + 15, B * 4 + 12, z * 4 - 1, X + 21, B * 4 + 16, z * 4 + 5, M.WHITE); T.turned(x1 + 4.5, z + .5, B + 4, top - 2.5, (t, v) => v < 2 || t > .93 ? .6 : .42, E.GRAN1); }
    f.box(X, top * 4 - 12, p0 * 4, X + 21, top * 4 - 9, land * 4 + 1, M.WHITE); lid(c, x1, p0 - .75, x1 + 6, land + 1, top - 2.25, .55, E.TGREEN, 'w');
    // the trellis with a climbing plant closes the north end
    const G = T.wall('n', x0, y, z0, x1 + 5, z1); for (let u = 0; u < 20; u++) for (let v = 40; v < 78; v++) { const wood = u % 5 === 0 || (v - 40) % 6 === 0; if (wood) G.box(u, v, 0, u + 1, v + 1, 1, M.WHITE); const n = c.n2(u * .17 + 3, v * .11); if (n > .36) G.box(u, v, 1, u + 1, v + 1, n > .5 ? 3 : 2, n > .62 && (u * 7 + v * 3) % 5 === 0 ? M.FWHITE : n > .5 ? M.BUSH2 : M.LEAFHI); }
    // chimneys: a white neck with slots above a hat of green tiles that turns up at its corners
    for (const [a, b, w, t] of [[x1 - 5, z0 + 3, 5, top + 13], [x0 + 8, z0 + 14, 4, top + 9]]) { f.wipe(a, t - 4, b, a + w, t, b + w); f.box(a * 4, t * 4 - 16, b * 4, (a + w) * 4, t * 4 - 8, (b + w) * 4, W); f.box(a * 4 - 1, t * 4 - 20, b * 4 - 1, (a + w) * 4 + 1, t * 4 - 19, (b + w) * 4 + 1, M.WHITE); f.box(a * 4 - 1, t * 4 - 11, b * 4 - 1, (a + w) * 4 + 1, t * 4 - 9, (b + w) * 4 + 1, M.WHITE); lid(c, a - .75, b - .75, a + w + .75, b + w + .75, t - 2, .5); f.box(a * 4 + 3, t * 4 - 8, b * 4 + 3, (a + w) * 4 - 3, t * 4 + 2, (b + w) * 4 - 3, W); f.box(a * 4 + 2, t * 4 + 2, b * 4 + 2, (a + w) * 4 - 2, t * 4 + 4, (b + w) * 4 - 2, M.WHITE); for (let u = 5; u < w * 4 - 5; u += 3) for (const [i, j, I, J] of [[u, 3, u + 1, 4], [u, w * 4 - 4, u + 1, w * 4 - 3], [3, u, 4, u + 1], [w * 4 - 4, u, w * 4 - 3, u + 1]]) f.box(a * 4 + i, t * 4 - 3, b * 4 + j, a * 4 + I, t * 4 + 1, b * 4 + J, M.SLATE); }
  });
}

// ---------- the terrace of Vila Alda and the end of the rails ----------
function lastStop(c, T) {
  const f = c.fine, { set, gh, I, topOf } = c, y = MARKS[0].y, wave = x => round(2.4 * sin((x - 308) * 2.1));
  // the garden wall towards the lane goes up and down like a wave, with a gate under a small green roof
  for (let x = 308; x < 320; x++) for (let v = y; v < y + (x > 311 && x < 318 ? 13 : 6); v++) if (x < 313 || x > 316 || v > y + 8) set(x, v, 116, M.WHITE);
  T.late(() => {
    f.wipe(308, y, 116, 320, y + 13, 117); const S = T.wall('s', 308, y, 116, 320, 117); // u counts from x 308
    for (let u = 0; u < 48; u++) if (u < 14 || u > 38) { const h = 20 + wave(308 + u / 4); S.box(u, -8, 0, u + 1, h, 4, M.WHITE); S.box(u, h, -2, u + 1, h + (u % 4 ? 2 : 1), 6, u % 4 ? E.TGREEN : M.WHITE); }
    S.box(14, -8, -1, 20, 46, 5, M.WHITE); S.box(36, -8, -1, 39, 46, 5, M.WHITE); S.box(14, 34, -1, 39, 46, 5, M.WHITE); for (let u = 20; u < 36; u++) { const a = abs(u - 27.5), h = 28 + sqrt(max(0, 64 - a * a)) * .75; S.box(u, 26, -1, u + 1, round(h), 5, 0); S.box(u, round(h), -1, u + 1, round(h) + 2, 5, E.ROSESTONE); } for (const u of [18, 36]) S.box(u, -4, -2, u + 2, 28, 6, E.ROSESTONE);
    lid(c, 310.75, 114.75, 318.5, 118.25, y + 11.5, .5);
    // steel posts and wires along the edge of the terrace
    for (const [a, b] of [[88, 101], [110, 116]]) f.wipe(319, y, a, 320, y + 4, b);
    for (const [a, b] of [[88, 101], [110, 116]]) { f.box(319 * 4, y * 4 + 12, a * 4, 319 * 4 + 2, y * 4 + 14, b * 4, M.ZINC); for (let z = a; z < b; z += .25) { if (round((z - a) * 4) % 12 === 0) f.box(319 * 4, y * 4, z * 4, 319 * 4 + 2, y * 4 + 12, z * 4 + 1, M.ZINC); else for (const v of [3, 6, 9]) f.box(319 * 4 + 1, y * 4 + v, z * 4, 319 * 4 + 2, y * 4 + v + 1, z * 4 + 1, M.IRON); } }
    // three flags hang down from their poles
    for (const [k, z] of [91.5, 95.5, 99.5].entries()) { const X = 317 * 4, Z = z * 4, A = y * 4; T.turned(317.25, z + .25, y, y + 26, () => .3, M.DGREEN); f.box(X - 1, A + 100, Z - 16, X + 3, A + 101, Z, M.DGREEN); // seen from the street they hang to the right of the pole
      for (let u = 0; u < 14; u++) for (let v = 0; v < 58; v++) { const low = v < 9 + 5 * sin(u * .32 + k), m = k === 0 ? (low ? M.WHITE : E.VIOLET) : k === 1 ? (low ? E.VIOLET : M.WHITE) : low ? M.LEAFHI : E.PALEFLAG, d = round(1.2 * sin(v * .11 + u * .2 + k)); f.box(X + 1 + d, A + 42 + v, Z - 16 + u, X + 2 + d, A + 43 + v, Z - 15 + u, m); }
      if (k === 1) words('COLARES', (a, b) => { const u = 3 + b, v = 15 + a, d = round(1.2 * sin(v * .11 + u * .2 + k)); f.box(X + 1 + d, A + 42 + v, Z - 16 + u, X + 3 + d, A + 43 + v, Z - 15 + u, E.GRAN3); }); }
  });
  for (const [a, b] of [[88, 101], [110, 116]]) for (let z = a; z < b; z++) for (let v = 0; v < 3; v++) set(319, y + v, z, M.ZINC);
  // the wall below the terrace and the sides of its steps are plastered in the same white, with a low grey foot, and a grey plate lies on every step
  for (let z = 84; z < 118; z++) for (let x = 306; x < 325; x++) { const i = I(x, z), g = gh[i], steps = c.lock[i] === 3 || x > 319 && g === y; if (g !== y && !steps) continue;
    for (const [a, b] of [[1, 0], [0, 1], [0, -1]]) { const n = gh[I(x + a, z + b)]; if (n >= g) continue; for (let v = n; v < g - (steps ? 0 : 1); v++) set(x, v, z, M.WHITE); T.late(() => { if (a || c.lock[I(x + a, z + b)] !== 3) f.box(x * 4, n * 4, z * 4, x * 4 + 4, n * 4 + 2, z * 4 + 4, E.GRAN2); if (steps) f.box(x * 4 + (a > 0 ? 4 : 0), g * 4 - 1, z * 4 + (b > 0 ? 4 : b), x * 4 + (a > 0 ? 5 : 4), g * 4, z * 4 + (b > 0 ? 5 : b < 0 ? 0 : 4), E.GRAN2); }); }
    if (steps) T.late(() => f.box(x * 4, g * 4 - 1, z * 4, x * 4 + 4, g * 4, z * 4 + 4, E.GRAN1)); }
  // a long trough with green plants behind the wires, and one more beside the arches
  for (let z = 89; z < 100; z++) set(318, y, z, M.WHITE); T.late(() => { f.box(318 * 4, y * 4 + 3, 89 * 4, 319 * 4, y * 4 + 4, 100 * 4, M.EARTH); f.box(318 * 4 - 1, y * 4 + 3, 89 * 4, 318 * 4, y * 4 + 4, 100 * 4, M.CAP); });

  // the beam across the end of the rails, yellow and black on two iron posts
  const line = ROADS.find(r => r.tram).p, [ex, ez] = line.at(-1), [px, pz] = line.at(-2), l = hypot(ex - px, ez - pz), ux = (ex - px) / l, uz = (ez - pz) / l, G = round(gh[I(floor(ex), floor(ez))]), cells = new Map();
  const at = (s, k) => [ex + ux * (2.2 + k) - uz * s, ez + uz * (2.2 + k) + ux * s];
  for (let s = -5.3; s <= 5.3; s += .2) { const [x, z] = at(s, .4).map(floor); cells.set(x + z * 512, [x, z]); } for (const [x, z] of cells.values()) for (let v = 0; v < 3; v++) set(x, G + v, z, M.KERBY);
  T.late(() => {
    for (const [x, z] of cells.values()) f.wipe(x, G, z, x + 1, G + 3, z + 1);
    for (const s of [-3, 3]) for (let k = 0; k < 1; k += .2) for (let q = -.4; q <= .4; q += .2) { const [x, z] = at(s + q, k); f.box(floor(x * 4), G * 4, floor(z * 4), floor(x * 4) + 1, G * 4 + 15, floor(z * 4) + 1, k < .3 ? M.IRON : M.DREDD); }
    for (let s = -5.3; s <= 5.3; s += .125) for (let k = 0; k < .5; k += .2) for (let v = 0; v < 6; v++) { const [x, z] = at(s, k); f.box(floor(x * 4), G * 4 + 8 + v, floor(z * 4), floor(x * 4) + 1, G * 4 + 9 + v, floor(z * 4) + 1, floor((s + 6) * 1.6 + v * .4) % 2 ? M.KERBK : M.KERBY); }
  });
  // a place beside the rails: t before their end, off to the side, below zero is where one gets off
  const p = c.curve(line, .25), side = (t, off) => { const i = max(0, p.length - 2 - round(t * 4)), [x, z] = p[i], [a, b] = p[i + 1], q = hypot(a - x, b - z) || 1; return [x + (b - z) / q * off, z - (a - x) / q * off]; };
  // dark red posts along the road
  for (let t = 3; t < 118; t += 5.5) { const [X, Z] = side(t, 5.6).map(floor), g = topOf(X, Z), post = () => T.turned(X + .5, Z + .5, g, g + 3.5, (_, v) => v > 11 ? .36 : .28, M.DRED); if (c.lock[I(X, Z)] === 7) continue; for (let v = 0; v < 8; v++) set(X, g + v, Z, M.DRED); T.late(() => { f.wipe(X, g, Z, X + 1, g + 8, Z + 1); post(); }); } // too thin to stand on: from there one could jump over the wall
  // grey masts with one arm carry the wire over the middle of the track
  { // the first of them, beside the beam, carries the only lamp of this square, on a short arm over the road. It is strong, because the evening here ends before the lamps are needed elsewhere
    const [X, Z] = side(1, 6.6).map(floor), [mx, mz] = side(1, 0), g = topOf(X, Z), q = hypot(X - mx, Z - mz), a = (X + .5 - mx) / q, b = (Z + .5 - mz) / q, V = (g + 14) * 4; c.lamps.push([X + a * 3.6, g + 12.6, Z + b * 3.6, 14]);
    T.late(() => { for (let k = 0; k < 20; k++) { const x = floor((X + .5) * 4 + a * k), z = floor((Z + .5) * 4 + b * k), up = round(3 * sin(min(1, k / 10) * PI / 2)); if (k < 11) f.box(x, V + up, z, x + 1, V + up + 1, z + 1, M.MASTG); else { f.box(x - 1, V + 3, z - 1, x + 2, V + 4, z + 2, M.MASTG); f.box(x - 1, V + 2, z - 1, x + 2, V + 3, z + 2, k > 11 && k < 19 ? M.LAMP : M.MASTG); } } });
  }
  const tops = []; for (const t of [1, 40, 80, 120, 160, 200, 240, 280]) { const [X, Z] = side(t, 6.6), g = topOf(floor(X), floor(Z)), [mx, mz] = side(t, 0), q = c.gf[I(floor(mx), floor(mz))] + 18.4; if (mx < 8) break; for (let v = 0; v < 16; v++) set(floor(X), g + v, floor(Z), M.MASTG); T.late(() => { f.wipe(floor(X), g, floor(Z), floor(X) + 1, g + 16, floor(Z) + 1); T.turned(floor(X) + .5, floor(Z) + .5, g, q + 2.4, (_, v) => v < 3 ? .5 : .34, M.MASTG); const n = 40; for (let k = 0; k <= n; k++) { const x = X + (mx - X) * k / n * 1.15, z = Z + (mz - Z) * k / n * 1.15; f.box(floor(x * 4), round(q * 4) + 3, floor(z * 4), floor(x * 4) + 1, round(q * 4) + 4, floor(z * 4) + 1, M.MASTG); if (k < n * .5) f.box(floor(x * 4), round(q * 4 + 8 - k * .25), floor(z * 4), floor(x * 4) + 1, round(q * 4 + 9 - k * .25), floor(z * 4) + 1, M.IRON); } }); tops.push([mx, q, mz]); }
  for (let k = 0; k + 1 < tops.length; k++) { let a = tops[k]; for (let e = 1; e <= 4; e++) { const t = [1, 40, 80, 120, 160, 200, 240, 280], [x, z] = side(t[k] + (t[k + 1] - t[k]) * e / 4, 0), b = [x, tops[k][1] + (tops[k + 1][1] - tops[k][1]) * e / 4 - (e < 4 ? .25 : 0), z]; c.props.push({ t: 'wire', a, b, sag: .004 }); a = b; } }
  // a low bed with thick green leaves beside the rails, a bench, and barrels with plants next to the beam
  const bed = new Map(); for (let t = 21; t < 34; t += .3) for (let o = -5.9; o > -8.2; o -= .4) { const [x, z] = side(t, o).map(floor); if (x > 316 && !c.get(x, topOf(x, z), z)) bed.set(x + z * 512, [x, z]); } for (const [x, z] of bed.values()) { set(x, G, z, E.STUCCOD); const edge = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => !bed.has(x + a + (z + b) * 512)); T.late(() => { f.box(x * 4, G * 4 + 4, z * 4, x * 4 + 4, G * 4 + 6, z * 4 + 4, M.EARTH); for (const [a, b] of edge) f.box(x * 4 + (a > 0 ? 2 : 0), G * 4 + 4, z * 4 + (b > 0 ? 2 : 0), x * 4 + (a < 0 ? 2 : 4), G * 4 + 8, z * 4 + (b < 0 ? 2 : 4), E.STUCCOD); }); // only the lower half stops the feet, or one could jump from here over the wall behind it
    c.lock[I(x, z)] = 7; } c.beds = [...bed.values()].map(q => [...q, G + 2]); for (let z = 89; z < 100; z += 2) c.beds.push([318, z, y + 1, 1.15 + (z * 7 % 5) * .12, 1]);
  { const [x, z] = side(12, -11); c.props.push({ t: 'bench', x: floor(x), y: topOf(floor(x), floor(z)), z: floor(z), r: Math.atan2(-uz, ux) }); }
  for (const s of [-6.6, 6.4]) { const [x, z] = at(s, .4).map(floor), g = topOf(x, z), tub = () => T.turned(x + .5, z + .5, g, g + 2.5, (t, v) => v === 3 || v === 8 ? 1.12 : .86 + .24 * sin(t * PI), (v, a) => v === 3 || v === 8 ? M.IRON : v > 8 ? M.WOODD : floor(a * 4) & 1 ? M.WOOD : M.WOODD); for (let v = 0; v < 2; v++) set(x, g + v, z, M.WOOD); T.late(() => { f.wipe(x, g, z, x + 1, g + 3, z + 1); tub(); }); c.beds.push([x, z, g + 2.4, 1.1]); }
}

// ---------- stone rails, lamps, flags ----------
// A stone rail with round balusters along a wall frame, u0 to u1, foot v, depth k, with a pier at both ends and every six voxels.
export function balustrade(F, u0, u1, v, k, m = E.STUCCO, h = 14) {
  F.box(u0, v, k - 1, u1, v + 2, k + 3, m); F.box(u0, v + h - 2, k - 1, u1, v + h, k + 3, m); const n = max(1, round((u1 - u0) / 26)), step = (u1 - u0 - 4) / n;
  for (let q = 0; q <= n; q++) { const a = round(u0 + q * step); F.box(a, v, k - 1, a + 4, v + h + 1, k + 3, m); if (q < n) for (let u = a + 5; u < round(u0 + (q + 1) * step) - 1; u += 3) { F.box(u, v + 2, k, u + 1, v + h - 2, k + 2, m); F.box(u - (u > a + 5 ? 1 : 0), v + 4, k, u + 1, v + 7, k + 2, m); } }
}
// A pole with a white globe on it.
function globe(c, T, x, z, h = 9) { const y = c.topOf(floor(x), floor(z)); c.set(floor(x), y, floor(z), M.WHITE); c.lamps.push([x, y + h, z]); T.late(() => { c.fine.wipe(floor(x), y, floor(z), floor(x) + 1, y + 1, floor(z) + 1); T.turned(x, z, y, y + h - .5, (_, v) => v < 3 ? .5 : .2, M.WHITE); T.turned(x, z, y + h - .75, y + h + 1.5, t => sqrt(max(0, 1.12 - (t * 2 - 1) ** 2)) * .95, M.LAMP); c.box(floor(x) - 1, y + h - 1, floor(z) - 1, floor(x) + 2, y + h + 2, floor(z) + 2, 0); }); }
// Three flags on white poles that hang almost still.
function flags(c, T, x, z, dz, list) { const y = c.topOf(floor(x), floor(z)), f = c.fine; T.late(() => { for (const [k, col] of list.entries()) { const Z = z + k * dz; T.turned(x, Z, y, y + 24, () => .2, M.WHITE); for (let u = 0; u < 13; u++) for (let v = 0; v < 16; v++) { const drop = floor(u * .9), d = round(1.4 * sin(u * .7 + k)); f.box(floor(x * 4) + 1 + d, (y + 23) * 4 - v - drop, floor(Z * 4) + 1 + (u >> 1), floor(x * 4) + 2 + d, (y + 23) * 4 - v - drop + 1, floor(Z * 4) + 2 + (u >> 1), col(u, v)); } } }); }

// ---------- the museum MU.SA ----------
// The old casino: two yellow wings on a white, banded ground floor, two bays with a large round window, and a middle with a round gable. Along the front u runs from the south end to the north end.
function museum(c, T) {
  const { x: x0, z: z0, y, w, d } = MARKS[1], x1 = x0 + w, z1 = z0 + d, W = E.STUCCO, D = E.STUCCOD, Y = E.MUSA, f = c.fine, { set } = c, top = y + 30, a = z1 - 69, b = z1 - 17, X = x1 + 2, R = seeded(19);
  T.body(x0, z0, x1, z1, y, y + 12, W); T.body(x0, z0, x1, z1, y + 12, top, Y, 0); T.body(x1, a, X, b, y, y + 12, W); T.body(x1, a, X, b, y + 12, top + 2, Y, 0); T.body(x1 - 3, a, x1, b, top, top + 2, Y, 0);
  T.cover(x0, z0, x1 - 3, z1, top, 'hip', .24, 0, Y, W); T.cover(x1 - 3, z0, x1, a, top, 'gz', .3, 0, Y, W); T.cover(x1 - 3, b, x1, z1, top, 'gz', .3, 0, Y, W);
  // the steps from the pavement to the terrace
  for (let z = 166; z < 187; z++) for (let x = 357; x < 361; x++) { const i = c.I(x, z), t = y + 356 - x; if (c.gh[i] < t) { c.col(x, z, c.gh[i], t, M.STEP); c.gh[i] = c.gf[i] = t; c.gm[i] = M.STEP; c.lock[i] = 3; } }
  // the stone rail around the terrace, as high as a chair
  const rails = [[356, 131, 357, 166], [356, 187, 357, 217], [302, 130, 357, 131]]; for (const [p, q, P, Q] of rails) for (let z = q; z < Q; z++) for (let x = p; x < P; x++) for (let v = 0; v < 3; v++) set(x, y + v, z, W);
  T.late(() => {
    for (const [p, q, P, Q] of rails) f.wipe(p, y, q, P, y + 4, Q); for (const [q, Q] of [[131, 166], [187, 217]]) balustrade(T.wall('e', 350, y, q, 357, Q), 0, (Q - q) * 4, 0, 1); balustrade(T.wall('n', 302, y, 130, 357, 135), 0, 220, 0, 1); for (const z of [165, 187]) { const G = T.wall('e', 350, y, z, 357, z + 1); G.box(-1, 0, -2, 5, 20, 5, W); G.box(-2, 20, -3, 6, 22, 6, D); T.urn(355.6, z + .5, y + 5.5, W, .8); c.box(354, y + 4, z - 1, 358, y + 9, z + 2, 0); } // what stands on the rail is only drawn, or it would be a ladder
    const F = T.wall('e', x0, y, z0, x1, z1), C = T.wall('e', x0, y, a, X, b), N = T.wall('n', x0, y, z0, x1, z1), S = T.wall('s', x0, y, z0, x1, z1), B = T.wall('w', x0, y, z0, x1, z1);
    const bands = (G, u0, u1) => { for (let v = 7; v < 44; v += 6) G.box(u0, v, 0, u1, v + 1, 1, D); G.box(u0, 0, -1, u1, 5, 0, D); G.box(u0, 46, -2, u1, 49, 0, W); G.box(u0, 49, -1, u1, 50, 0, D); };
    // a row of tall windows between slim pillars in one white frame
    const gallery = (G, u, v, n, h = 38) => { const L = n * 12 + 2; G.box(u - 3, v - 3, -1, u + L + 3, v + h + 3, 2, W); G.box(u - 4, v - 5, -3, u + L + 4, v - 3, 0, W); G.box(u - 4, v + h + 3, -3, u + L + 4, v + h + 5, 0, W); for (let k = 0; k < n; k++) { T.hole(G, u + 2 + k * 12, v, 10, h, { kind: 'flat', frame: 0, sill: 0, bars: 13, deep: 3 }); if (k) G.box(u + k * 12, v, -2, u + k * 12 + 2, v + h, 0, W); } };
    const arch = (G, u, v, wd, h, o = {}) => T.hole(G, u, v, wd, h, { frame: W, fw: 2, deep: 3, bars: 9, sill: 0, ...o });
    for (const G of [N, S, B]) { bands(G, 0, G.L); T.blocks(G, W, 50, 116, 7, 7); const n = floor(G.L / 38); for (let k = 0; k < n; k++) { const u = round((k + .5) * G.L / n) - 6; arch(G, u, 6, 12, 22); T.hole(G, u, 60, 12, 30, { kind: 'flat', frame: W, fw: 2, bars: 10 }); } }
    // the wings
    for (const o of [0, 276]) { bands(F, o, o + 68); for (const u of o ? [o + 61, o + 9 - 9] : [0, 61]) F.box(u, 50, -1, u + 7, 116, 0, W); for (const u of [8, 28, 48]) arch(F, o + u, 5, 12, 21); gallery(F, o + 9, 57, 4); F.box(o, 112, -1, o + 68, 116, 0, W); }
    // middle and bays: u counts from the south end of the part that stands forward
    bands(C, 0, 208); C.box(0, 118, -3, 208, 121, 0, W); C.box(0, 114, -1, 208, 118, 0, W);
    for (const o of [8, 148]) {
      for (const [u, q] of [[o + 5, 8], [o + 19, 14], [o + 39, 8]]) T.hole(C, u, 3, q, 34, { kind: 'flat', frame: W, fw: 2, sill: 0, bars: 11 });
      const cx = o + 26; for (let v = 0; v < 26; v++) for (let u = 0; u < 52; u++) { const r = hypot(u + .5 - 26, v); if (r < 26 && r > 21) C.box(o + u, 79 + v, r > 24 || r < 22 ? -3 : -2, o + u + 1, 80 + v, 1, r > 24 || r < 22 ? W : D); } for (const u of [o, o + 47]) C.box(u, 50, -2, u + 5, 79, 1, W);
      arch(C, o + 6, 51, 40, 28, { frame: 0, bars: 13, deep: 4 }); for (const u of [o + 17, o + 33]) C.box(u, 51, 1, u + 2, 98, 4, W); C.box(o + 6, 78, 1, o + 46, 81, 4, W); C.box(cx - 4, 100, -4, cx + 4, 108, 0, W); // the great window and its keystone
      for (let u = -4; u < 56; u++) { const q = abs(u + .5 - 26), t = 121 + round(q < 9 ? 15 - q * q * .05 : q < 20 ? 10 + 2 * cos((q - 9) / 11 * PI) - (q - 9) * .5 : 4 + max(0, 24 - q) * .2); C.box(o + u, 118, 0, o + u + 1, t, 5, W); C.box(o + u, t, -2, o + u + 1, t + 2, 6, W); } // the curved top
      for (let v = 0; v < 14; v++) for (let u = -9; u < 9; u++) if (hypot((u + .5) / 8, (v - 6) / 7) < 1) C.box(cx + u, 118 + v, -2, cx + u + 1, 119 + v, 0, hypot((u + .5) / 5, (v - 6) / 4.4) < 1 ? E.BEIGE : W);
    }
    // the middle: three doors between columns of stone, three round windows above
    C.box(70, 1, 0, 138, 40, 9, 0); C.box(70, 1, 9, 138, 40, 10, M.GLASSLIT); C.box(70, 0, 0, 138, 1, 10, M.STEP); C.box(70, 40, 0, 138, 41, 10, W); for (let u = 70; u < 138; u++) if ((u - 70) % 11 === 0 || u > 136) C.box(u, 1, 8, u + 1, 40, 9, E.GRAN3); C.box(70, 27, 8, 138, 29, 9, E.GRAN3); C.box(96, 1, 8, 112, 27, 9, M.GLASS); for (const u of [70, 88, 116, 134]) { C.box(u, 1, 1, u + 4, 40, 5, E.STSTONE); C.box(u - 1, 1, 0, u + 5, 4, 6, D); C.box(u - 1, 36, 0, u + 5, 40, 6, D); }
    for (const u of [76, 98, 120]) arch(C, u, 51, 12, 24, { fw: 3 }); C.box(70, 92, -1, 138, 94, 0, W);
    // balcony of stone along the middle and the bays
    for (const [u, U] of [[4, 64], [72, 136], [144, 204]]) { C.box(u, 41, -10, U, 44, 0, W); C.box(u + 1, 40, -9, U - 1, 41, 0, D); for (let q = u + 4; q < U - 4; q += 16) { C.box(q, 34, -7, q + 3, 40, 0, W); C.box(q, 30, -3, q + 3, 34, 0, W); } balustrade(C, u, U, 44, -9, W, 12); for (const q of [u, U - 2]) C.box(q, 44, -8, q + 2, 56, 0, W); }
    // the round gable with the statue in its window
    for (let v = 0; v < 38; v++) for (let u = 0; u < 72; u++) { const r = hypot(u + .5 - 36, v - 4), i = hypot(u + .5 - 36, v - 12); if (r < 33 || v < 6) { const edge = r > 29, ring = i > 14 && i < 18; C.box(68 + u, 118 + v, edge ? -4 : ring ? -3 : -1, 69 + u, 119 + v, 6, edge || ring ? W : Y); if (i < 14) C.box(68 + u, 118 + v, -1, 69 + u, 119 + v, 5, 0), C.box(68 + u, 118 + v, 5, 69 + u, 119 + v, 6, u === 36 || v === 12 || u === 28 || u === 44 ? W : M.GLASSLIT); } }
    for (const [u, v, U, V] of [[101, 120, 107, 122], [102, 122, 104, 128], [105, 122, 107, 127], [102, 128, 107, 134], [103, 134, 106, 137], [97, 132, 102, 134], [94, 134, 98, 136], [107, 131, 112, 133], [110, 133, 112, 138]]) C.box(u, v, -1, U, V, 2, E.GRAN3);
    // four pillars with urns, and the pink banners in front of them
    for (const u of [0, 60, 140, 200]) { C.box(u, 0, -3, u + 8, 130, 0, W); for (let v = 6; v < 130; v += 6) C.box(u, v, -3, u + 8, v + 1, -2, D); C.box(u - 1, 128, -4, u + 9, 131, 4, W); C.box(u, 131, -3, u + 8, 140, 4, W); C.box(u - 1, 140, -4, u + 9, 142, 5, W); T.urn(X + .25, b - (u + 4) / 4, y + 35.5, D, 1.15); C.box(u, 12, -5, u + 8, 106, -4, E.BANNER); C.box(u, 12, -5, u + 8, 30, -4, E.VIOLET); for (let v = 13; v < 30; v++) for (let q = 0; q < 8; q++) if ((q * 2 + v >> 2) % 3 === 0) C.box(u + q, v, -5, u + q + 1, v + 1, -4, [E.BANNER, M.CLOTHY, M.TEAL][(v >> 2) % 3]); C.box(u, 106, -5, u + 8, 108, -2, M.IRON); words('MUSA', (p, q) => { C.box(u + 7 - q, 68 + p, -6, u + 8 - q, 69 + p, -5, M.WHITE); }); }
  });
  // in front of it: olive trees in white boxes, globes of light, a cube of granite, flags
  c.olives = []; for (const z of [158.5, 193.5]) { const p = 353, q = floor(z); for (let v = 0; v < 2; v++) c.box(p - 1, y, q - 1, p + 2, y + 2, q + 2, M.WHITE); T.late(() => { f.wipe(p - 1, y, q - 1, p + 2, y + 2, q + 2); for (const s of 'snew') { const G = T.wall(s, p - 1, y, q - 1, p + 2, q + 2); G.box(0, 0, 0, 12, 9, 1, M.WHITE); for (let u = 2; u < 10; u++) for (let v = 2; v < 7; v++) if ((u + v) & 1) G.box(u, v, 0, u + 1, v + 1, 1, E.GRAN3); G.box(-1, 8, -1, 13, 9, 1, M.WHITE); } f.box(p * 4 - 3, y * 4 + 1, q * 4 - 3, p * 4 + 7, y * 4 + 8, q * 4 + 7, M.EARTH); }); c.olives.push([p, q, y + 2]); }
  for (const z of [163.5, 189.5]) globe(c, T, 354.5, z); flags(c, T, 354, 200, 3, [(u, v) => hypot(u - 6, v - 8) > 3.4 && hypot(u - 6, v - 8) < 4.6 && (u + v) & 1 ? M.CLOTHY : M.DBLUE, (u, v) => hypot(u - 5, v - 8) < 2.4 ? M.CLOTHY : u < 5 ? M.SHUTG : M.CLOTHR, (u, v) => v < 5 || v > 11 ? E.VIOLET : M.CLOTHW]);
  { const p = 350, q = 139; c.box(p, y, q, p + 4, y + 4, q + 4, E.GRAN2); T.late(() => { const G = T.wall('e', p, y, q, p + 4, q + 4), H = T.wall('n', p, y, q, p + 4, q + 4); for (let u = 0; u < 16; u++) for (let v = 5; v < 15; v++) { if (v - 5 < u - 3 && v < 14) { if ((u + v) & 1) G.box(u, v, 0, u + 1, v + 1, 1, E.GRAN3); G.box(u, v, 0, u + 1, v + 1, (u - v) % 3 ? 2 : 1, 0); } } H.box(0, 5, 0, 16, 6, 1, E.GRAN3); f.box(p * 4 - 1, y * 4, q * 4 - 1, p * 4 + 17, y * 4 + 5, q * 4 + 17, E.GRAN2); }); }
}

export function* buildMarks(c, T) {
  vilaAlda(c, T); lastStop(c, T); yield [.41, 'Building the avenue']; museum(c, T); yield [.415, 'Building the avenue'];
  theatre(c, T);
}

// ---------- the theatre, Centro Cultural Olga Cadaval ----------
// The old cinema: a pale yellow front with two gables that curl like waves, white pillars between them, the tall white house of the stage on the left, a porch of glass, and before it a gate of dark concrete. A bridge of glass leads over the passage to the museum.
function theatre(c, T) {
  const { x: x0, z: z0, y, w, d } = MARKS[2], x1 = x0 + w, z1 = z0 + d, Y = E.THEATRE, W = E.STUCCO, D = E.STUCCOD, G = E.GRAN3, f = c.fine, R = seeded(61), s = { R, frame: D, wall: Y, shut: 0 };
  // [first x, last x, depth of the front, height]
  const P = { stage: [x0, x0 + 26, z1 - 8, 27], west: [x0 + 26, x0 + 38, z1, 31], mid: [x0 + 38, x0 + 60, z1 - 3, 27], east: [x0 + 60, x0 + 72, z1, 31], side: [x0 + 72, x1, z1 - 1, 23] }, sides = {};
  T.body(x0, z0, x1, z1 - 8, y, y + 23, Y); for (const [k, [a, b, z, h]] of Object.entries(P)) { T.body(a, z0 + 6, b, z, y, y + h, k === 'stage' ? W : Y); for (let q = z0 + 7; q < z - 1; q++) for (let p = a + 1; p < b - 1; p++) c.set(p, y + h - 1, q, G); }
  T.body(x0 + 2, z0 + 8, x0 + 28, z1 - 14, y + 27, y + 43, W, 0); T.body(x0 + 2, z0 + 8, x0 + 44, z1 - 20, y + 27, y + 36, W, 0); // the house of the stage
  // the bridge to the museum
  c.box(x1, y + 11, 176, 290, y + 12, 182, W); c.box(x1, y + 12, 176, 290, y + 18, 182, M.GLASS); c.box(x1, y + 18, 176, 290, y + 19, 182, W);
  // the porch and the gate of concrete
  const px = x0 + 41, gx = x0 + 34, gz = z1 + 7; c.box(px, y, z1 - 3, px + 16, y + 9, z1 + 3, M.GLASS); for (const a of [gx, gx + 11]) for (const b of [gz, gz + 9]) c.box(a, y, b, a + 3, y + 15, b + 3, G); c.box(gx, y + 15, gz, gx + 14, y + 17, gz + 12, G);
  T.late(() => {
    for (const [k, [a, b, z, h]] of Object.entries(P)) sides[k] = T.wall('s', a, y, z0, b, z); const { stage: St, west, mid: C, east, side: Sd } = sides, top = (F, h, m = G) => { F.box(-1, h * 4 - 2, -2, F.L + 1, h * 4, 0, m); F.box(0, h * 4 - 9, -1, F.L, h * 4 - 8, 0, m); };
    // the middle: windows between white pillars that end in a grey capital, the name above
    C.box(0, 0, -1, C.L, 5, 0, G); for (let k = 0; k < 4; k++) for (const v of [10, 18]) windowAt(C, s, { u: 1 + k * 6 - (k > 1 ? 1 : 0), v, w: 3, h: 4, lit: R() < .6 });
    for (let k = 0; k < 3; k++) { const u = 18 + k * 23; C.box(u, 34, -2, u + 6, 82, 0, W); C.box(u + 2, 38, -2, u + 4, 78, -1, M.AZW); C.box(u - 1, 80, -3, u + 7, 88, 0, D); C.box(u + 1, 82, -4, u + 5, 87, -3, G); }
    C.box(0, 91, -2, C.L, 93, 0, D); C.box(0, 106, -3, C.L, 108, 0, W); words('OLGA CADAVAL', (a, b) => C.box(9 + a, 96 + b, -1, 10 + a, 97 + b, 0, M.IRON)); // the name on a clean band of plaster, in metal letters
    // two gables: a frame of two flat pillars carries a hood that curls down at both ends
    for (const F of [west, east]) {
      F.box(0, 0, -1, F.L, 5, 0, G); for (const v of [5, 16]) T.hole(F, 16, v * 4 - (v === 5 ? 4 : 0), 16, 18, { kind: 'flat', frame: v === 5 ? D : E.STUCCOD, fw: 2, bars: 20, deep: 3 });
      for (const u of [6, 37]) { F.box(u, 30, -3, u + 5, 116, 0, W); F.box(u + 2, 34, -4, u + 3, 112, -3, D); F.box(u - 1, 28, -4, u + 6, 34, 0, D); }
      F.box(11, 92, -2, 37, 94, 0, W); F.box(20, 91, -3, 28, 95, 0, W); F.box(22, 86, -3, 26, 91, 0, W); F.box(23, 84, -2, 25, 86, 0, W); // the blank field under the hood ends in a small white ornament
      for (let u = -3; u < F.L + 3; u++) { const a = abs(u + .5 - F.L / 2), t = 118 + round(a < 12 ? 20 - a * a * .055 : a < 21 ? 12 - (a - 12) * .9 : 4 + (a - 21) * .5); F.box(u, 114, 0, u + 1, t, 10, a < 26 ? Y : W); F.box(u, t - (a < 21 ? 4 : 3), -4, u + 1, t + 1, 12, W); if (a < 21 && a > 3) F.box(u, t - 7, -2, u + 1, t - 5, 0, D); if (a < 5) F.box(u, t + 1, -4, u + 1, t + 4, 6, W); }
    }
    // the lower block on the right: a blind white window, two small ones above it
    Sd.box(0, 0, -1, Sd.L, 5, 0, G); top(Sd, 23); Sd.box(12, 14, -1, 43, 62, 0, W); Sd.box(26, 14, -3, 29, 62, -1, W); Sd.box(10, 11, -3, 45, 14, 0, D); for (const u of [13, 30]) T.hole(Sd, u, 63, 12, 14, { kind: 'flat', frame: D, fw: 1, bars: 20 }); Sd.box(10, 78, -2, 45, 80, 0, D);
    { const a = 46, b = 26; Sd.box(a, b, -1, a + 9, b + 8, 0, M.AZB); Sd.box(a + 1, b + 1, -1, a + 8, b + 7, 0, M.AZW); for (let u = 2; u < 7; u += 1) for (const v of [2, 4]) if (u !== 4) Sd.box(a + u, b + v, -1, a + u + 1, b + v + 1, 0, M.AZB); } // the plate with the name of the square
    // the stage: slabs of pale stone, dark edges, a tall window over the side door, the programme on a grey cloth
    const slabs = (F, h) => { for (let v = 7; v < h * 4; v += 8) for (let u = 0; u < F.L; u++) if (F.at(u, v, 0) === W) F.dot(u, v, 0, D); for (let v = 0; v < h * 4; v++) for (let u = (floor(v / 8) & 1) * 9; u < F.L; u += 18) if (F.at(u, v, 0) === W) F.dot(u, v, 0, D); };
    slabs(St, 27); top(St, 27); St.box(8, 8, -1, 34, 100, 0, D); for (let v = 14; v < 94; v += 7) for (let u = 11; u < 32; u++) { const k = floor(v / 7) * 5 + (u > 21 ? 3 : 0); if (u !== 21 && (u - 11) % 10 < 8) St.dot(u, v, -1, (u - 11) % 10 < 2 ? [M.TEAL, M.PLUM, M.CLOTHB, M.OCHRE][k & 3] : R() < .75 ? G : D); } T.hole(St, 60, 1, 22, 26, { kind: 'flat', frame: D, bars: 27, deep: 4, bar: G }); T.hole(St, 64, 36, 14, 58, { kind: 'flat', frame: 0, bars: 14, deep: 3, bar: G }); St.box(58, 29, -10, 86, 31, 0, G); St.box(70, 31, -3, 72, 100, 0, G);
    for (const [g, a, b, c0, d0, h0] of [['s', x0 + 2, z0 + 8, x0 + 28, z1 - 14, 43], ['e', x0 + 2, z0 + 8, x0 + 28, z1 - 14, 43], ['w', x0 + 2, z0 + 8, x0 + 28, z1 - 14, 43], ['n', x0 + 2, z0 + 8, x0 + 28, z1 - 14, 43], ['s', x0 + 2, z0 + 8, x0 + 44, z1 - 20, 36], ['e', x0 + 2, z0 + 8, x0 + 44, z1 - 20, 36]]) { const F = T.wall(g, a, y, b, c0, d0); slabs(F, h0); F.box(-1, h0 * 4 - 3, -2, F.L + 1, h0 * 4, 0, G); }
    // the other sides
    for (const [g, n] of [['n', 6], ['e', 4], ['w', 3]]) { const F = T.wall(g, x0, y, z0, x1, z1 - 8); F.box(0, 0, -1, F.L, 5, 0, G); F.box(-1, 90, -2, F.L + 1, 92, 0, G); F.box(0, 82, -1, F.L, 83, 0, G); for (let k = 0; k < n; k++) { const u = round((k + .5) * F.L / n) - 7; if (g === 'e' && k === 1) continue; for (const v of [10, 46]) T.hole(F, u, v, 14, 22, { kind: 'flat', frame: D, bars: 11, deep: 3 }); } }
    { const F = T.wall('n', x0, y, z0, x1, z1 - 8), u = 150; F.box(u - 3, 0, -1, u + 27, 36, 0, D); T.hole(F, u, 1, 24, 32, { kind: 'flat', frame: 0, sill: 0, bars: 40, deep: 3, fill: M.DREDD, bar: M.DRED }); }
    // the bridge: a floor and a roof of white metal, panes between thin posts
    f.wipe(x1, y + 11, 176, 290, y + 19, 182); f.box(x1 * 4, (y + 11) * 4 + 1, 176 * 4, 290 * 4, (y + 12) * 4, 182 * 4, W); f.box(x1 * 4, (y + 18) * 4, 176 * 4 - 1, 290 * 4, (y + 18) * 4 + 2, 182 * 4 + 1, M.ZINC); for (const Z of [176 * 4, 182 * 4 - 1]) for (let X = x1 * 4; X < 290 * 4; X++) { const post = (X - x1 * 4) % 11 === 0; f.box(X, (y + 12) * 4, Z, X + 1, (y + 18) * 4, Z + 1, post ? W : M.GLASS); for (const v of [0, 9, 17, 23]) f.box(X, (y + 12) * 4 + v, Z, X + 1, (y + 12) * 4 + v + 1, Z + 1, W); }
    // the porch: panes in white metal under a round roof
    f.wipe(px, y, z1 - 3, px + 16, y + 9, z1 + 3); { const A = px * 4, B = A + 64, Z = (z1 + 3) * 4, V = y * 4; for (let X = A; X < B; X++) { const post = (X - A) % 16 < 1 || X === B - 1, bow = round(27 + 7 * sin((X - A) / 63 * PI)); f.box(X, V, Z - 1, X + 1, V + 27, Z, post ? W : M.GLASS); f.box(X, V, Z - 1, X + 1, V + 2, Z, W); f.box(X, V + 26, Z - 2, X + 1, V + 28, Z + 1, W); f.box(X, V + bow, (z1 - 3) * 4, X + 1, V + bow + 1, Z + 1, (X - A) % 8 === 0 ? W : M.ZINC); if (X > A + 2 && X < B - 3 && !post && (X - A & 31) < 14 && (X - A & 31) > 3) f.box(X, V + 6, Z - 3, X + 1, V + 22, Z - 2, [M.PLUM, M.TEAL][X - A >> 5 & 1]); } for (const X of [A, B - 1]) for (let Q = (z1 - 3) * 4; Q < Z; Q++) f.box(X, V, Q, X + 1, V + 27, Q + 1, (Q & 7) === 0 || Q === Z - 1 ? W : M.GLASS); f.box(A, V, (z1 - 3) * 4, B, V + 1, Z, M.STEP); f.box(A + 1, V + 1, (z1 - 3) * 4, B - 1, V + 26, (z1 - 3) * 4 + 1, M.GLASSLIT); }
    // the gate: four slanting pillars of dark concrete, a frame on them, a pointed roof of metal in its middle
    f.wipe(gx, y, gz, gx + 14, y + 17, gz + 12); for (const [a, i] of [[gx, 1], [gx + 11, -1]]) for (const [b, j] of [[gz, 1], [gz + 9, -1]]) for (let v = 0; v < 60; v++) { const t = v < 6 ? 0 : round((v - 6) * .045), A = a * 4 + (i > 0 ? 0 : t), B = b * 4 + (j > 0 ? 0 : t); f.box(A, y * 4 + v, B, A + 12 - t, y * 4 + v + 1, B + 12 - t, (v + a) % 13 === 0 ? E.GRAN2 : G); }
    f.box(gx * 4, y * 4 + 60, gz * 4, (gx + 14) * 4, y * 4 + 66, (gz + 12) * 4, G); f.box((gx + 2) * 4, y * 4 + 60, (gz + 2) * 4, (gx + 12) * 4, y * 4 + 66, (gz + 10) * 4, 0); for (let k = 0; k < 13; k++) { const X = (gx + 2) * 4 + k, Z = (gz + 2) * 4 + k, A = (gx + 12) * 4 - k, B = (gz + 10) * 4 - k; for (const [a, b, A1, B1] of [[X, Z, A, Z + 1], [X, B - 1, A, B], [X, Z, X + 1, B], [A - 1, Z, A, B]]) f.box(a, y * 4 + 66 + k, b, A1, y * 4 + 67 + k, B1, k % 4 === 0 ? M.ZINC : E.CONC); }
  });
}

// What stands far away: the castle and the train of Sintra, and the palace of the old town, white walls and old roofs. One model voxel is one world voxel.
export function estefaniaModels(add) {
  townModels(add);
  add('palaceFar', [76, 66, 48], [38, 14, 24], 1, (set, get, box) => {
    const hip = (x0, z0, x1, z1, y) => { for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) { const k = min(x - x0 + 1, x1 - x, z - z0 + 1, z1 - z), t = y + floor(k * .45); for (let v = max(y, t - 1); v <= t; v++) set(x, v, z, h2(x + v, z) > .7 ? M.TILE3 : (x + z) & 1 ? M.TILE1 : M.TILE2); } }, wing = (x0, z0, x1, z1, h) => { box(x0, 0, z0, x1, 14 + h, z1, E.FARWALL); for (let y = 18; y < 12 + h; y += 7) for (let x = x0 + 2; x < x1 - 2; x += 5) for (const z of [z0, z1 - 1]) box(x, y, z, x + 2, y + 4, z + 1, M.GLASS); for (let y = 18; y < 12 + h; y += 7) for (let z = z0 + 2; z < z1 - 2; z += 5) for (const x of [x0, x1 - 1]) box(x, y, z, x + 1, y + 4, z + 2, M.GLASS); hip(x0, z0, x1, z1, 14 + h); };
    wing(6, 10, 42, 30, 14); wing(40, 14, 70, 40, 18); wing(14, 28, 44, 44, 9); wing(2, 14, 14, 40, 8);
  });
  // one of the two chimneys of its kitchen, a pointed white cone. Its sides are flat and cut only at the corners: a round one in cubes is full of dark grooves, and from far away it turned grey
  add('coneFar', [28, 64, 28], [14, 0, 14], .5, set => { for (let y = 0; y < 64; y++) { const r = 14 - y * .1975; for (let z = 0; z < 28; z++) for (let x = 0; x < 28; x++) { const a = abs(x - 13.5), b = abs(z - 13.5); if (max(a, b) < r && a + b < r * 1.75) set(x, y, z, E.FARWHITE); } } });
}
