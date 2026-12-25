// What was built at Seteais: the two white wings, the arch of 1802 between them, the low houses beside the lane, the lookout with its two columns, the fence and the walls of the road, hedges, planes and cypresses.
import { M } from './materials.js';
import { A } from './seteaiscolors.js';
import { TONES } from './grow.js';
import { fresh } from './forest.js';
import { mason } from './castlewall.js';
import { outline } from './outline.js';
import { slant } from './slant.js';
import { kit } from './sintrakit.js';
import { windows } from './penapalace.js';
import { rim, ends } from './regaleiraway.js';
import { ARCH } from './seteaisplan.js';
import { PENA } from './seteaishill.js';

const { floor, round, hypot, abs, max, min, ceil, sin, sqrt, PI } = Math;
export function* buildSeteais(c) {
  const { I, inb, gh, gf, gm, lock, set, h2, n2, taken, W, D } = c, S = c.S = mason(c), T = kit(c); c.posts = []; c.roofs = new Set(); c.level = new Map();
  const stone = c.stone = (x, y, z) => n2(x * .3 + y * .2, z * .3) > .55 && h2(x * 5 + y * 3, z * 7 + y) > .5 ? M.MOSS : h2(x * 3 + (y >> 1) * 7, z + (y >> 1) * 11) > .5 ? M.STONE2 : M.STONE;
  for (const [x, z, y] of c.rails) { const i = I(x, z), t = round(y) + 3; if (lock[i] || gh[i] >= t) continue; for (let v = min(gh[i], t - 1); v < t; v++) set(x, v, z, stone(x, v, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; }
  wings(c); yield [.36, 'Building the palace']; arch(c); yield [.37, 'Building the palace']; lookout(c, T); garden(c, S, T); fence(c, S);
  c.props.push({ t: 'model', ...PENA, out: 1 });
  rim(c); ends(c); green(c, S, T);
}
// ---------- the houses ----------
// White plaster, a little grey where the rain runs, and stone around everything.
const white = ({ h2, n2 }) => (u, v) => { const r = n2(u * .04 + 5, v * .05) * .7 + h2(floor(u / 3), floor(v / 3) * 5) * .3; return n2(u * .21, 7) * .8 + n2(u * .05, v * .02) * .4 > .97 ? A.STAIN : r > .66 ? A.WALL3 : r < .32 ? A.WALL2 : A.WALL1; };
const Y = 100, TOP = 24;
function wings(c) {
  const { h2, late, lock, I } = c, W = white(c), frame = (u, v) => h2(floor(u / 5), floor(v / 7)) > .5 ? A.FRAME : A.FRAME2, flat = { kind: 'flat', frame: A.FRAME, fw: 2 };
  // a wall of a wing: foot and edges of stone, a ledge below the parapet, two rows of windows (three towards the valley), a door in the middle of the front
  const wall = (y0, rows, door) => (e, u, v, k, L) => {
    const low = (Y - y0) * 4, T = low + TOP * 4; if (v >= T) return v < T + 2 && k >= -2 && k < 6 ? frame(u, v) : undefined;
    if (v >= T - 18 && v < T - 14) return k >= (v > T - 17 ? -3 : -2) ? frame(u, v) : undefined; if (v < 4) return k >= -1 ? frame(u, v) : undefined;
    if (door === e) { const p = floor(u - L / 2), q = v - low, a = abs(p + .5); if (q >= 0 && q < 46 && a < 13) { if (a < 6 && q < 32) return k < 2 ? 0 : k < 4 ? (a < 1 || q % 11 === 10 || a > 5 ? A.CYP2 : A.DOORS) : undefined; if (q < 34 && a < 9 || q >= 34 && q < 46 - a * .7) return k >= -2 ? frame(u, v) : undefined; } }
    const w = windows(h2, rows, u, v, k, L, (i, j, n) => !(door === e && i === rows.length - 2 && abs((j + .5) / n - .5) * L < 14)); if (w !== undefined) return w;
    if (k < 0) return undefined; if (k > 5) return undefined; if (u < 4 || u > L - 5) return frame(u, v); return W(u, v); };
  const front = [[9, 10, 25, 24, flat], [54, 10, 13, 24, flat]], valley = [[10, 9, 20, 22, flat], ...front.map(([a, ...r]) => [a + 40, ...r])], plain = [[54, 10, 13, 24, flat]];
  const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], roof = (X, Z) => (X + Z) % 9 ? A.FRAME2 : A.FRAME;
  const house = (p, y0, rows, door) => outline(c, p, y0, Y + TOP, wall(y0, rows, door), { up: 1, out: 3, roof, heart: M.WHITE });
  house(box(152, 67, 178, 129), Y, front, 1); // the east wing; its front is the wall from [178, 67] to [178, 129]
  house(box(152, 191, 178, 253), Y, front, 1); house(box(118, 191, 137, 253), 90, valley, 9); house(box(137, 191, 152, 205), Y, plain, 9); house(box(137, 239, 152, 253), Y, plain, 9); // the west wing stands around a small yard
  // low roofs of old tiles behind the parapets
  const tiles = (x0, z0, x1, z1) => { const P = slant(c, { at: [x0, z0], along: [1, 0], side: 1, y: Y + TOP, lo: [0, 0, 0], hi: [(x1 - x0) * 4, 24, (z1 - z0) * 4] }), a1 = (x1 - x0) * 4, b1 = (z1 - z0) * 4; P.box(0, 0, 0, a1, 24, b1, (a, h, b) => { const d = min(a, a1 - 1 - a, b, b1 - 1 - b), side = min(a, a1 - 1 - a) < min(b, b1 - 1 - b) ? b : a; return h < 1 + d * .42 ? (side % 4 === 0 ? A.TILE2 : h2(side >> 2, d >> 3) > .8 ? A.TILE3 : A.TILE1) : 0; }); P.stamp(); };
  late.push(() => { tiles(154, 69, 176, 127); tiles(154, 193, 176, 251); tiles(120, 193, 136, 251); });
  // the rooms beside the lane have flat pale roofs, and towards the lawn a wall with a green door each and a railing
  for (const [z0, z1] of [[129, 152], [168, 191]]) outline(c, box(122, z0, 176, z1), Y, Y + 12, (e, u, v, k, L) => {
    const lawn = e === 1, top = 48; if (v >= top) { if (v > top + 13 || k < -1 || k > 4) return undefined; const q = v - top; return q < 2 || q > 10 ? frame(u, v) : floor(u) % 40 < 5 ? A.WALL1 : lawn ? (floor(u) % 5 < 3 - (abs(q - 6) > 3 ? 0 : 1) ? A.ARCH1 : 0) : A.WALL1; }
    if (v > top - 4) return k >= -2 ? frame(u, v) : undefined; const a = abs(u - L / 2), arch = lawn || (e === 0 || e === 2) && abs(a - L * .3) < 7; const p = lawn ? a : abs(a - L * .3); // doors: one to the lawn, two to the lane
    if (arch && v < 36) { const r = lawn ? 9 : 6, t = 30 - (1 - sqrt(max(0, 1 - (min(p, r) / r) ** 2))) * r; if (p < r && v < t) return k < 2 ? 0 : k < 4 ? (floor(p) % 5 === 4 ? A.CYP2 : A.DOORS) : undefined; if (p < r + 2 && v < t + 3) return k >= -1 ? frame(u, v) : undefined; }
    return k < 0 || k > 5 ? undefined : W(u, v); }, { up: 4, out: 2, roof: () => A.WALL2, heart: M.WHITE });
  // vases with agaves of green metal on the parapets
  late.push(() => { for (const [z0, z1] of [[67, 129], [191, 253]]) for (let k = 0; k < 4; k++) vase(c, 176.5, Y + TOP + .5, z0 + 1.5 + k * (z1 - z0 - 3) / 3, .8); });
}
// A vase of stone, and in it an agave with pointed leaves of metal
function vase(c, x, y, z, s = 1) {
  const { fine: f } = c, X = round(x * 4), Z = round(z * 4), B = round(y * 4), dot = (a, h, b, m) => f.set(X + a, B + h, Z + b, m), R = [2, 1.4, 1, 1.8, 2.6, 3, 2.6, 2.2].map(r => r * s); for (let h = 0; h < 8; h++) for (let b = -4; b < 4; b++) for (let a = -4; a < 4; a++) if (hypot(a + .5, b + .5) < R[h] + .3) dot(a, h, b, h % 3 ? A.ARCH1 : A.ARCH2);
  for (let k = 0; k < 9; k++) { const w = k * 2.4, l = k % 3 ? 5 : 3; for (let t = 0; t < 8; t++) { const r = t / 8 * l * s * (k % 3 ? 1 : .5); dot(round(Math.cos(w) * r), 8 + t - (k % 3 && t > 6 ? 1 : 0), round(sin(w) * r), A.AGAVE); } }
}

// ---------- the arch ----------
// Drawn straight in small voxels: a along the front (from the east wing to the west wing), h up, b through it, b = 24 is the front.
function arch(c) {
  const { h2, n2, gh, gf, gm, lock } = c, P = slant(c, { at: [ARCH.x - ARCH.deep, ARCH.z - 14], along: [0, 1], side: -1, y: Y, lo: [-8, -8, -8], hi: [120, 180, 36] }), { box } = P;
  const cut = (a, h) => { const r = floor((h + 900) / 11), o = r & 1 ? 9 : 0; return (h + 900) % 11 === 0 || (a + 900 + o) % 19 === 0; }, run = (a, h) => n2(a * .16, 3) * .75 + n2(a * .45, 9) * .3 - ((160 - h) % 48) * .006;
  const skin = (a, h, b) => { if (b < 8 && run(a, h) > .6) return h2(a, h) > .1 ? A.STREAK : A.ARCH2; if (cut(a, h)) return A.ARCH2; const t = h2(floor((a + (floor(h / 11) & 1 ? 9 : 0)) / 19), floor(h / 11)); return t > .7 ? A.ARCH3 : t < .2 ? A.ARCH2 : A.ARCH1; }, edge = (a, h, b) => b < 6 && run(a, h) > .62 ? A.STREAK : h2(a >> 2, h) > .7 ? A.ARCH2 : A.ARCH3;
  box(0, -8, 0, 112, 88, 24, skin);
  box(-3, 0, -2, 115, 6, 27, edge); box(-2, 82, -2, 114, 86, 26, edge); box(-5, 86, -4, 117, 90, 29, edge); box(-7, 90, -5, 119, 92, 31, edge); // foot and main ledge
  // pilasters and between them a tall niche on each side
  for (const s of [0, 1]) { const m = a => s ? 111 - a : a, bar = (a0, h0, b0, a1, h1, b1, f) => box(min(m(a0), m(a1 - 1)), h0, b0, max(m(a0), m(a1 - 1)) + 1, h1, b1, f); for (const a of [2, 26]) { bar(a, 6, 24, a + 8, 78, 26, skin); bar(a - 1, 74, 24, a + 9, 78, 27, edge); bar(a - 1, 6, 24, a + 9, 11, 27, edge); }
    bar(13, 22, 24, 23, 62, 25, edge); for (let a = 14; a < 22; a++) for (let h = 24; h < 60; h++) if (h < 56 + sqrt(max(0, 16 - (a - 17.5) ** 2)) - 4) for (let b = 20; b < 26; b++) P.set(m(a), h, b, b < 21 ? A.ARCH2 : 0); }
  // the opening, eight wide and seventeen high, with a ring of stones and a keystone
  for (let a = 34; a < 78; a++) for (let h = -8; h < 80; h++) { const p = a + .5 - 56, r = h < 52 ? abs(p) : hypot(p, h - 52); if (r < 17) for (let b = -8; b < 36; b++) P.set(a, h, b, h < 0 ? P.get(a, h, b) : 0); else if (r < 21 && h >= 0) for (const b of [-1, 24, 25]) P.set(a, h, b, h >= 52 && floor(Math.atan2(h - 52, p) * 7) % 2 ? A.ARCH2 : A.ARCH3); }
  box(53, 68, 24, 59, 80, 29, edge); box(53, 68, -3, 59, 80, 0, edge);
  // above the ledge: shoulders that swing up to the field with the inscription, and the upper ledge
  for (let h = 92; h < 134; h++) { const t = (h - 92) / 42, w = h < 104 ? 50 : 36 + 14 * max(0, 1 - (h - 104) / 18) ** 2.2; box(round(56 - w), h, 3, round(56 + w), h + 1, 21, skin); } box(5, 102, 1, 107, 105, 23, edge);
  box(30, 108, 21, 82, 131, 22, edge); for (let h = 111; h < 129; h += 3) for (let a = 34; a < 78; a++) if (h2(a >> 1, h) > .3) P.set(a, h, 21, A.FRAME2); // lines nobody can read
  box(16, 134, 0, 96, 137, 24, edge); box(14, 137, -2, 98, 139, 26, edge);
  // on top the round picture between flags and weapons, and the crown
  for (let a = 17; a < 95; a++) { const d = abs(a + .5 - 56), t = 139 + max(0, 11 - d * .2 + (h2(a >> 1, 5) - .5) * 5); for (let h = 139; h < t; h++) for (let b = 7; b < 17; b++) if (h2(a >> 1, h >> 1) > .12 || d < 12) P.set(a, h, b, (a + (a < 56 ? h : -h)) % 5 === 0 ? A.ARCH2 : A.ARCH1); }
  for (const s of [-1, 1]) for (const [turn, long, wide] of [[.42, 40, 5], [.68, 38, 3], [.95, 33, 5], [1.2, 27, 3]]) for (let t = 8; t < long; t++) { const x = 56 + s * Math.cos(turn) * t, y = 141 + sin(turn) * t * .86, w = t > long - 4 ? 1 : t > long * .45 ? wide : 1; for (let q = 0; q < w; q++) for (let b = 9; b < 15; b++) P.set(floor(x), floor(y) - q, b, q === 0 ? A.ARCH3 : (q + (t >> 2)) % 2 ? A.ARCH2 : A.ARCH1); }
  for (let a = 44; a < 68; a++) for (let h = 139; h < 163; h++) { const d = hypot(a + .5 - 56, h + .5 - 150); if (d < 11) for (let b = 5; b < 20; b++) P.set(a, h, b, d > 7.6 ? A.ARCH3 : b > 18 ? 0 : b === 18 ? (hypot(a - 53, h - 151) < 2.6 || hypot(a - 59, h - 151) < 2.6 ? A.ARCH3 : A.PICTURE) : A.ARCH1); }
  P.turned(56, 12, 160, 174, t => t < .25 ? 6 : t < .45 ? 4.6 : t < .8 ? 6.4 * sqrt(max(0, 1 - ((t - .55) / .45) ** 2)) + 1.4 : 1.6, (a, h) => h % 4 === 0 ? A.STREAK : A.FRAME2);
  P.stamp((i, x, z, top, low) => { if (low > gh[i] + 6) return; gh[i] = gf[i] = max(gh[i], top); gm[i] = M.STEP; lock[i] = 7; });
  for (const a of [3, 25]) vase(c, ARCH.x - 3, Y + 26, ARCH.z - 14 + a + .1, 1.25);
}

// ---------- the lookout: a low wall around it, two columns, and between them only sky ----------
function low(c, x0, z0, x1, z1, y, h, m = M.WHITE, cap = M.CAP) { const { I, set, gh, gf, gm, lock } = c; for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); for (let v = min(round(gh[i]), y); v < y + h; v++) set(x, v, z, v === y + h - 1 ? cap : v < y ? M.STONE2 : m); gh[i] = gf[i] = y + h; gm[i] = cap; lock[i] = 7; } }
function lookout(c, T) {
  low(c, 94, 140, 96, 180, 106, 4); low(c, 96, 140, 122, 142, 106, 4); low(c, 96, 178, 105, 180, 106, 4); low(c, 111, 178, 122, 180, 106, 4); low(c, 118, 67, 120, 129, 100, 4); // the opening leads to the stairs
  c.late.push(() => { for (const z of [155, 165]) { c.box(94, 106, z - 1, 96, 111, z + 1, M.CAP); T.column(95, z, 111, 121, .8, A.ARCH1); T.urn(95, z, 121, A.ARCH2, 1.1); } });
  for (const [x, z] of [[136, 153], [136, 167], [164, 153], [164, 167]]) c.lamps.push([x, 100 + (x < 150 ? 11 : 8), z]);
  c.late.push(() => { const { fine: f } = c; for (const [x, z, k] of [[136, 152, 1], [136, 168, -1], [164, 152, 1], [164, 168, -1]]) { const X = x * 4, Z = z * 4 + (k > 0 ? 0 : -1), y = (100 + (x < 150 ? 10 : 7)) * 4; for (let q = 0; q < 6; q++) f.set(X, y + 9 - (q > 4 ? 1 : 0), Z + q * k, A.DOORS); const L = Z + 5 * k; f.box(X - 2, y, L - 2, X + 2, y + 6, L + 2, M.GLASSLIT); for (const [a, b] of [[-3, -3], [2, -3], [-3, 2], [2, 2]]) f.box(X + a, y - 1, L + b, X + a + 1, y + 7, L + b + 1, A.DOORS); f.box(X - 3, y - 1, L - 3, X + 3, y, L + 3, A.DOORS); f.box(X - 3, y + 6, L - 3, X + 3, y + 8, L + 3, A.DOORS); } }); // four lamps at the walls of the lane
}

// ---------- the hedge gardens below the lookout ----------
function garden(c, S, T) {
  const { I, set, gh, gf, gm, lock, h2, taken } = c, y = 90;
  low(c, 38, 84, 40, 268, y, 4, M.STONE2); low(c, 40, 84, 90, 86, y, 4, M.STONE2); low(c, 40, 266, 118, 268, y, 4, M.STONE2);
  const cut = new Map(), hedge = (x, z, h) => { const i = I(x, z); if (lock[i] !== 1) return; for (let v = y; v < y + h; v++) set(x, v, z, v === y + h - 1 && h2(x, z) > .4 ? M.BUSH3 : M.BUSH1); gh[i] = gf[i] = y + h; gm[i] = M.BUSH1; lock[i] = 7; cut.set(i, [x, z, h]); };
  // below the west wing: four beds, each with its own lines and rings, and walks between them
  for (let z = 190; z < 264; z++) for (let x = 44; x < 113; x++) {
    const u = x + .5 - 78, v = z + .5 - 228, a = abs(u), b = abs(v); if (a < 3.6 || b < 3.6 || a > 30 || b > 32) { if (hypot(u, v) > 8) continue; } if (hypot(u, v) < 9) continue;
    const p = (a - 17) / 13, q = (b - 18) / 14, d = hypot(p, q); const line = abs(p) > .9 || abs(q) > .9 || abs(d - .52) < .07 || d > .52 && abs(abs(p) - abs(q)) < .075 || hypot(u, v) < 11; if (line) hedge(x, z, 2 + (d < .6 ? 1 : 0)); }
  c.late.push(() => leaves(c, cut, y));
  for (const s of [-1, 1]) for (const t of [-1, 1]) cone(c, T, 78 + s * 17, 228 + t * 18, y, 9, 2.6);
  // below the lookout: hedges cut into balls and blocks, around a small fountain
  for (let k = 0; k < 9; k++) for (let j = 0; j < 7; j++) { const x = 47 + j * 6.4, z = 93 + k * 10.4; if (hypot(x - 66, z - 134) < 12 || abs(z - 134) < 4 || j === 6 && k > 4) continue; const round1 = h2(k, j) > .45, r = 2.5 + h2(j, k) * 1.1, h = 3 + floor(h2(k * 3, j) * 4); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const X = floor(x + a), Z = floor(z + b), d = round1 ? hypot(X + .5 - x, Z + .5 - z) : max(abs(X + .5 - x), abs(Z + .5 - z)); if (d < r) hedge(X, Z, max(1, round1 ? round(h * sqrt(max(.1, 1 - (d / r) ** 2 * .8))) : h)); } }
  c.late.push(() => { T.turned(66, 134, y, y + 2.4, () => 5, (h, a, d) => d > 4.1 ? A.FRAME : h < 7 ? M.WPOOL : 0); T.turned(66, 134, y, y + 6, t => t < .2 ? 1.2 : t < .75 ? .6 : t < .85 ? 1.4 : 2.2, A.ARCH2); });
  for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (hypot(a, b) < 5) { const i = I(66 + a, 134 + b); lock[i] = 7; gh[i] = gf[i] = y + 2; }
}
// Cut hedges: the outermost small voxels are single leaves in four greens, with gaps along the edges, so that a hedge does not look like painted blocks.
function leaves(c, cut, y) {
  const { fine: f, h2, I } = c, G = [M.LEAFHI, M.BUSH3, M.BUSH1, M.BUSH2], none = fresh(f), high = (x, z) => cut.get(I(x, z))?.[2] || 0;
  for (const [x, z, h] of cut.values()) for (let v = 0; v < h; v++) { const open = [high(x - 1, z) <= v, high(x + 1, z) <= v, high(x, z - 1) <= v, high(x, z + 1) <= v, v === h - 1]; if (!open.some(Boolean)) continue;
    for (const [n, [a, u, b]] of [[-1, 0, 0], [1, 0, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0]].entries()) if (open[n] && !c.get(x + a, y + v + u, z + b)) { const k = f.at(x + a, y + v + u, z + b, true); f.blk[k] ||= none; } // the air beside it stays empty: detail.js would let loose leaves and flowers grow there
    for (let q = 0; q < 64; q++) { const a = q & 3, b = q >> 2 & 3, e = q >> 4, X = x * 4 + a, Y4 = (y + v) * 4 + e, Z = z * 4 + b, n = (open[0] && a === 0) + (open[1] && a === 3) + (open[2] && b === 0) + (open[3] && b === 3) + (open[4] && e === 3), r = h2(X * 3 + Y4 * 7, Z * 5 + Y4); f.set(X, Y4, Z, n && r < (n > 1 ? .55 : .16) ? 0 : G[(h2(X + Y4, Z * 3) * 1.7 + (e > 1 ? 0 : .9) + r * .8) | 0] || M.BUSH1); } }
}
// A cypress or a cut cone: thicker below the middle, closed at the top
function cone(c, T, x, z, y, h, r) { c.late.push(() => T.turned(x, z, y, y + h, t => r * max(.12, sin(PI * min(1, .14 + t * .86)) ** .62), (v, a) => c.h2(v >> 1, floor(a * 5)) > .5 ? A.CYP1 : A.CYP2)); const { I, lock, gh, gf } = c; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (hypot(a + .5, b + .5) < r - .3) { const i = I(floor(x) + a, floor(z) + b); lock[i] = 7; gh[i] = gf[i] = y + h; } }

// ---------- the road: a fence of iron on a low wall, old garden walls ----------
function fence(c, S) {
  const { I, set, gh, gf, gm, lock, late, fine: f, h2 } = c, gates = [88, 238], X = 357, y = 100;
  for (let z = 62; z < 258; z++) { if (gates.some(g => abs(z + .5 - g) < 7)) continue; for (let x = X; x < X + 2; x++) { const i = I(x, z), post = z % 14 < 2 || gates.some(g => abs(z + .5 - g) < 9.5), h = post ? 9 : 3; for (let v = min(round(gh[i]), y); v < y + h; v++) set(x, v, z, v === y + h - 1 ? M.CAP : post ? M.STONE : c.stone(x, v, z)); if (!post) for (let v = y + 3; v < y + 8; v++) set(x, v, z, M.IRON); gh[i] = gf[i] = y + (post ? 9 : 8); gm[i] = M.CAP; lock[i] = 7; } }
  late.push(() => { for (let z = 62; z < 258; z++) { if (gates.some(g => abs(z + .5 - g) < 9.5) || z % 14 < 2) continue; f.wipe(X, y + 3, z, X + 2, y + 8, z + 1); for (let q = 0; q < 4; q++) { const Z = z * 4 + q; for (const v of [2, 16]) f.box(X * 4 + 3, y * 4 + 12 + v, Z, X * 4 + 4, y * 4 + 13 + v, Z + 1, M.IRON); if (Z % 3 === 0) f.box(X * 4 + 3, y * 4 + 12, Z, X * 4 + 4, y * 4 + 31, Z + 1, M.IRON); } }
    for (const g of gates) for (const k of [-1, 1]) for (let d = 0; d < 26; d++) { const Z = round((g + k * 6.8) * 4), x = (X - 1) * 4 - d; for (let v = 1; v < 34 + round(d * .2); v++) if (d % 3 === 0 || v === 4 || v === 18 || v === 30) f.set(x, y * 4 + v, Z, M.IRON); } }); // the wings of the gates stand open
  const side = (k, d, a, b) => c.lines[0].q.filter(p => p[1] >= a && p[1] <= b).filter((p, i) => i % 3 === 0).map(([x, z, h, nx, nz]) => [x + nx * k * d, z + nz * k * d, h]), left = c.lines[0].q[60][3] > 0 ? 1 : -1;
  S.wall(side(left, 9.4, 4, 316), { out: left, h: 7.5, w: 2, style: 'green', seed: 4 }); for (const [a, b] of [[4, 61], [259, 316]]) S.wall(side(-left, 9.4, a, b), { out: -left, h: 6.5, w: 2, style: 'low', seed: 5 });
  S.wall([[180, 60, y], [357, 60, y]], { out: 1, h: 5, w: 2, style: 'low', seed: 6 }); S.wall([[180, 258, y], [357, 258, y]], { out: 1, h: 5, w: 2, style: 'low', seed: 7 });
  // cut hedges in blocks between the lawn and the planes
  const cut = new Map(); for (const z of [93, 225]) for (let k = 0; k < 7; k++) { const x0 = 226 + k * 16, h = 3 + (k % 2); for (let x = x0; x < x0 + 11; x++) for (let q = z; q < z + 4; q++) { const i = I(x, q); if (lock[i] === 7) continue; for (let v = y; v < y + h; v++) set(x, v, q, M.BUSH1); gh[i] = gf[i] = y + h; gm[i] = M.BUSH1; lock[i] = 7; cut.set(i, [x, q, h]); } }
  late.push(() => leaves(c, cut, y));
  // low hedges along the houses and around the lawn
  for (const [a, b] of [[69, 127], [193, 251]]) S.wall([[181, a, y], [181, (a + b) / 2 - 4, y]], { out: 1, h: 2, w: 1.6, style: 'leaves', seed: a }), S.wall([[181, (a + b) / 2 + 4, y], [181, b, y]], { out: 1, h: 2, w: 1.6, style: 'leaves', seed: b });
}

// ---------- trees ----------
function green(c, S, T) {
  const { I, inb, gh, lock, taken, h2, late, W, D } = c;
  for (const z of [142, 178]) cone(c, T, 186, z, 100, 21, 3.6); // the two cypresses beside the arch
  late.push(() => { for (const [row, z] of [[0, 82], [1, 238]]) for (let k = 0; k < 6; k++) { const x = 206 + k * 25, r = h2(k, row); if (abs(x - 350) < 10) continue; S.g.crown([x * 4 + 2, 100 * 4 - 1, z * 4 + 2], (13 + r * 3) * 4, (9.5 + r * 2) * 4, 311 + k * 17 + row * 91, { lean: 5, fork: .7, limbs: 4, trunk: 3.6, pad: 2, fill: 1.5, rise: .85, under: .3, flat: .72, spot: .04, spotM: M.LEAFGO, tones: k % 3 ? TONES.fresh : TONES.olive }); S.done(M.BUSH2); } });
  // the axis through the arch stays open up to the Pena palace, and nothing stands before the sea
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (c.n2(x * .05 + 31, z * .05) > .56) taken[I(x, z)] = 1; // glades: a crown less is a picture sooner
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (x > 380 && abs(z - 160) < 16 + (x - 380) * .12 || x < 94 && z > 60 && z < 280 || hypot(x - 94, z - 160) < 60) taken[I(x, z)] = 1;
  for (let i = 0; i < taken.length; i++) if (lock[i] === 7) for (let b = -7; b <= 7; b += 2) for (let a = -7; a <= 7; a += 2) { const x = i % W + a, z = (i / W | 0) + b; if (inb(x, z)) taken[I(x, z)] = 1; }
}
