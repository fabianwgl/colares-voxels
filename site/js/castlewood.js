// The path in the forest between the first gate and the ruined church of São Pedro: its slabs and steps, the low walls, the second gate in the outer wall of the castle, the rocks, and the trees, ferns and bushes beside it.
// The trees are planted for the camera: it looks down from behind the walker, so no crown may hang into the strip between the path and the lens. `sight` works out that strip, `wood` plants around it. tools/hidden.mjs measures the result.
import { M, SOLID } from './materials.js';
import { E } from './castlecolors.js';
import { KINDS, shapes, copies, fresh } from './forest.js';
import { ROADS, PADS, STONES, LOOKOUTS, WALK } from './castleplan.js';
import { pedro, PLANES } from './castlepedro.js';
import { grower, TONES } from './grow.js';

const { abs, max, min, hypot, floor, ceil, round, sin, cos, sqrt, atan2, PI } = Math, TAU = PI * 2, WOOD = ROADS.filter(r => r.wood), CLIMB = ROADS.find(r => r.n === 'Caminho de Santa Maria');
const STEPS = 'steps to the first bend', QUIET = 'quiet stretch', BACK = 'steps behind the second gate', PIN = 'hairpin at the outer wall', FORK = 'way up to São Pedro', CUT = 'steps in the rock', GAP = 'between the rocks', LAST = 'last steps', ROUND = 'around São Pedro';

// ---------- what stands beside the path ----------
export function woodWay(c, T, S, side) {
  const { I, gh, gf, gm, lock, set, late, h2, fine: f } = c, low = (p, k, o = {}) => S.wall(p, { out: k, h: t => 2.9 + sin(t * .37) * .25, w: 2.3, style: 'mossy', soft: 1.4, ...o }), r = Object.fromEntries(WOOD.map(q => [q.n, q.r + 1.25]));
  // edges of the steps: single low blocks of granite, between them small fitted stones
  for (const q of WOOD) if (q.kind === 'stairs') { const rock = q.top === 'STONE'; for (const [x, z] of cells(c, q)) { const i = I(x, z), g = gh[i], edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const j = I(x + a, z + b); return lock[j] === 3 && gh[j] < g; }); gm[i] = rock ? edge ? M.BOULHI : M.BOULDER3 : edge ? M.CAP : gm[i]; set(x, g - 1, z, gm[i]); } }

  // --- low walls on the side of the valley, stones with moss ---
  low([...side(STEPS, 1, r[STEPS], 70, 125), [24.6, 244.8, 153], [12.4, 249.6, 153], [11.2, 259, 153], [11.2, 268.4, 153], [19.6, 278.4, 153], [34.2, 280.4, 153], [41, 277.4, 154]], 1, { seed: 51 });
  low(side(QUIET, -1, r[QUIET], 22, 92), -1, { seed: 52 }); low(side(QUIET, -1, r[QUIET], 116, 178), -1, { seed: 53 }); low([[196.4, 230.4, 172], [196, 224.4, 172], [200.4, 216.6, 172], [212, 214.2, 172], [223.6, 216.8, 172], [229.4, 224.8, 172.6]], -1, { seed: 54 }); low(side(QUIET, -1, r[QUIET], 212, 235), -1, { seed: 55 });
  low([[262.4, 223.6, 174], ...side(BACK, -1, r[BACK], 3, 18)], -1, { seed: 56 }); low(side(PIN, -1, r[PIN], 66, 184), -1, { seed: 57 }); low(side(FORK, 1, r[FORK], 17, 43), 1, { seed: 58 });
  low([...side(CUT, 1, r[CUT], 0, 5), [264, 294.6, 207]], 1, { seed: 59 }); low([...side(GAP, -1, r[GAP], 4, 18), ...side(LAST, -1, r[LAST], 0, 10), ...side(ROUND, -1, r[ROUND], 0, 34)], -1, { seed: 60 });
  // --- the outer wall of the castle: from below a high wall, from the way behind it only a breastwork with single teeth. At its end it falls to pieces. ---
  const teeth = (t0, h) => t => h + (((t + t0) % 7.4) < 4 ? 2.3 : 0);
  S.wall([[252.6, 241.6, 181.5], ...side(PIN, 1, r[PIN], 3, 66)], { h: teeth(1, 3), style: 'wild', seed: 61, w: 2.7, rough: .5, soft: 1 }); S.wall([[202, 270.6, 189], [197, 276, 191], [193, 284, 193], [191, 293, 195]], { h: t => 6 - t * .16 + sin(t) * .5, style: 'wild', seed: 62, w: 2.6, rough: 1.2, soft: 2 });
  S.wall([[263, 220.4, 172], [272, 217, 172], [286, 216, 173], [300, 215, 176]], { out: -1, h: teeth(3, 9), style: 'wild', seed: 63, w: 2.7, rough: .5, soft: 1 });
  gate(c, S); pedro(c, T, S);
  // where a wall stands on the edge of a square, the ground there belongs to the wall
  for (const p of PADS) if (p.wood) for (let z = min(...p.p.map(q => q[1])); z <= max(...p.p.map(q => q[1])); z++) for (let x = min(...p.p.map(q => q[0])); x <= max(...p.p.map(q => q[0])); x++) { const i = I(x, z); if (lock[i] !== 1) continue; let y = gh[i]; while (SOLID[c.get(x, y, z)]) y++; if (y > gh[i] + 1) { gh[i] = gf[i] = y; lock[i] = 7; } }

  // --- rocks, from the size of a house to the size of a loaf ---
  for (const [x, z, r0, up = 0, tilt = 0, turn = 0, flat = .72] of STONES) stone(c, x, z, r0, { up, tilt, turn, flat });
  // what broke off them, from a loaf to a barrel, on the wild ground around
  for (const [x, z, r0] of STONES) if (r0 > 4.5) for (let k = 0; k < 7; k++) { const a = h2(x * 3 + k, z) * TAU, d = r0 * (1.05 + h2(z + k * 5, x) * .75), X = floor(x + cos(a) * d), Z = floor(z + sin(a) * d), q = .9 + h2(x + k, z * 7) ** 2 * 1.5; let ok = 1; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (lock[I(X + u, Z + v)]) ok = 0; if (ok) stone(c, X, Z, q); }
  // brown leaves on the steps
  late.push(() => { for (const q of WOOD) if (q.kind === 'stairs') for (const [x, z] of cells(c, q)) { const i = I(x, z), r = h2(x * 7, z * 3); if (lock[i] !== 3 || r > .22 || SOLID[c.get(x, gh[i], z)] || f.has(x, gh[i], z)) continue; for (let k = 0; k < 1 + r * 14; k++) { const X = x * 4 + floor(h2(x + k * 3, z) * 4), Z = z * 4 + floor(h2(z + k * 5, x) * 4); f.box(X, gh[i] * 4, Z, X + 1, gh[i] * 4 + 1, Z + 1, h2(X, Z) > .75 ? M.LEAFGO : E.LITTER); } } });

  seat(c);

  // --- two thin green lamps, as they stand along this path: at the second gate and at the church ---
  for (const [x, z] of [[246, 234], [304, 372]]) { const y = gh[I(x, z)], X = x * 4 + 1, Z = z * 4 + 1, Y = y * 4; c.lamps.push([x + .5, y + 10.6, z + .5]); c.props.push({ t: 'lamp', x, y, z }); late.push(() => { f.box(X - 1, Y - 2, Z - 1, X + 3, Y + 5, Z + 3, M.SHUTG); f.box(X, Y + 5, Z, X + 1, Y + 38, Z + 1, M.SHUTG); f.box(X - 1, Y + 38, Z - 1, X + 3, Y + 39, Z + 3, M.SHUTG); f.box(X - 1, Y + 39, Z - 1, X + 3, Y + 44, Z + 3, M.LAMP); for (const a of [-1, 2]) for (const b of [-1, 2]) f.box(X + a, Y + 39, Z + b, X + a + 1, Y + 44, Z + b + 1, M.SHUTG); f.box(X - 2, Y + 44, Z - 2, X + 4, Y + 45, Z + 4, M.SHUTG); f.box(X - 1, Y + 45, Z - 1, X + 3, Y + 46, Z + 3, M.SHUTG); f.box(X, Y + 46, Z, X + 2, Y + 48, Z + 2, M.SHUTG); }); }

  // --- the first bend: a long bench of stone, and a rock that somebody made a seat of ---
  late.push(() => {
    const slab = (x0, z0, x1, z1, y, m) => { const Y = y * 4; f.box(x0, Y + 4, z0, x1, Y + 6, z1, m); for (let k = 0; k < 40; k++) { const X = x0 + floor(h2(k, x0) * (x1 - x0)), Z = z0 + floor(h2(k, z0) * (z1 - z0)); f.box(X, Y + 5, Z, X + 1, Y + 6, Z + 1, k % 3 ? E.LICHO : M.MOSS); } };
    slab(58, 1032, 66, 1072, 153, E.CAST3); for (const z of [1035, 1049, 1063]) f.box(59, 612, z, 65, 616, z + 6, E.CAST4); for (let z = 258; z < 268; z++) for (const x of [14, 15]) set(x, 153, z, M.STONE2);
  });
}
// All cells of a way: [x, z]
const cells = ({ curve, inb }, r) => { const l = new Map(); for (const q of curve(r.p, .5)) for (let z = floor(q[1] - r.r); z <= q[1] + r.r; z++) for (let x = floor(q[0] - r.r); x <= q[0] + r.r; x++) if (inb(x, z) && hypot(x + .5 - q[0], z + .5 - q[1]) <= r.r) l.set(z * 4096 + x, [x, z]); return l.values(); };

// The second gate, in the outer wall: a block of rough stones as deep as a small house, an opening five wide and eight high with an arch of wedge stones.
function gate(c, S) {
  const { I, gh, gf, gm, lock, n2, h2 } = c, x0 = 250, x1 = 261, z0 = 219, z1 = 242, top = 189, MID = 229 * 4 + 2, R = 12, spring = 4.6 * 4, F = 174 * 4;
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (abs(z + .5 - MID / 4) < 2.95) { gh[i] = gf[i] = 174; lock[i] = 2; gm[i] = M.PAVE; c.set(x, 173, z, M.PAVE); continue; } lock[i] = 7; }
  S.carve(x0, 160, z0, x1, top + 1, z1, (X, Y, Z) => {
    const a = min(X - x0 * 4, x1 * 4 - 1 - X), b = min(Z - z0 * 4, z1 * 4 - 1 - Z), v = Y - F, dz = Z + .5 - MID, up = top * 4 - 3 + round((n2(X * .05, Z * .05) - .5) * 14 + (h2(X * 3, Z * 5) - .5) * 1.9) - (Z > 940 ? min(20, (Z - 940) * .7) : 0);
    if (v < 0 && abs(dz) < R + 1) return M.STONE2; if (abs(dz) < R && v >= 0 && v < spring + sqrt(max(0, R * R - dz * dz)) * 1.1) return 0; if (Y > up) return 0; if (Y > up - 2) { const g = n2(X * .11, Z * .11 + 7) + (h2(X, Z) - .5) * .6; return g > .56 ? M.GRASS : g > .36 ? E.WETMOSS : g > .24 ? M.TUFTDRY : M.EARTH; }
    const ang = atan2(max(0, v - spring), dz), far = hypot(dz, max(0, v - spring) / 1.1) - R; if (a < 1 && far > 0 && far < 6 && v < spring + R + 8) { const w = v < spring ? floor(v / 6) : floor(ang * 5.2) + 40, e = v < spring ? v % 6 < 1 : (ang * 5.2) % 1 < .12; return e ? 0 : [E.CAST3, E.CAST1, E.CAST2][w % 3]; }
    if (a < 1 && dz > 34 && n2(Z * .22, Y * .02) + h2(Z, Y) * .2 > .62) return h2(Z, Y) > .5 ? M.MOSS : E.MOSSHI; // moss runs down the smoother part on the uphill side
    const q = n2(X * .09 + Z * .09, Y * .07 + 4) * .8 + h2(X + Z, Y) * .2, m = q > .6 ? E.CAST2 : q > .55 ? E.CAST4 : S.STYLE.field(a < b ? Z : X + 90, Y, up, 31); return m || (a < 1 || b < 1 ? 0 : M.MORTAR);
  }, M.STONE2);
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (abs(z + .5 - MID / 4) < 2.95) continue; gh[i] = gf[i] = top; gm[i] = M.EARTH; }
}

// The seat of the writer Ferreira de Castro at the first bend, after a photo: a round rock with an armchair for two cut into it, a crack through the middle, yellow moss, white spots, and four lines of letters on the back.
function seat({ I, gh, gf, gm, lock, taken, set, late, fine: f, n2, n3, h2 }) {
  const x0 = 35, z0 = 256, Y = 153, U = 36, V = 25, D = 34, what = (u, v, w) => {
    const du = u + .5 - U / 2, in1 = abs(du) < 11, back = 19 - (v - 9) * .16, e = (abs(du) / 18) ** 2.4 + (max(0, v - 5) / 19) ** 2.4 + (abs(w + .5 - D / 2) / 17) ** 2.4 + (n3(u * .16, v * .16, w * .16) - .5) * .28; if (e > 1 || in1 && (v > 8 && w < back || w < 3)) return 0;
    if (in1 && w < 19 && abs(u - 17 - (v < 8 ? (8 - v) * .3 : 0)) < .8 && (v === 8 || w < 5)) return 0; if (in1 && v < 9 && w < 19) return v === 8 || w < 4 ? n2(u * .2 + v, w * .3 + v * .2) > .66 ? E.WETMOSS : h2(u, w + v) > .8 ? E.CAST4 : E.CAST1 : M.BOULDER1;
    if (in1 && w < back + 1 && v > 10) { const l = { 21: [10, 17], 18: [9, 27], 15: [20, 25], 13: [20, 25] }[v]; if (l && u >= l[0] && u < l[1] && h2(u, v) > .25) return M.BOULDER2; }
    const m = n3(u * .13 + 7, v * .13, w * .13), k = h2(u * 3 + w, v * 5); return m > .7 && k > .3 ? E.CASTHI : m > .38 ? k > .6 ? E.MOSSHI : k > .52 ? M.LEAFGO : E.WETMOSS : k > .7 ? E.CAST2 : E.CAST1; };
  for (let z = z0; z < z0 + U / 4; z++) for (let x = x0; x < x0 + 9; x++) { const i = I(x, z); if (lock[i] === 2 || lock[i] === 3) continue; for (let y = Y; y < Y + 12; y++) set(x, y, z, 0); for (let y = Y - 5; y < Y; y++) set(x, y, z, M.BOULDER2); gh[i] = gf[i] = Y; gm[i] = M.EARTH; set(x, Y - 1, z, M.EARTH); lock[i] = 7; taken[i] = 1; let n = 0; for (let v = V; v >= 0 && !n; v--) if (what((z - z0) * 4 + 2, v, (x - x0) * 4 + 2)) n = v + 1; if (n) gh[i] = gf[i] = Y + round(n / 4); }
  late.push(() => { for (let z = 0; z < U; z++) for (let v = 0; v < V; v++) for (let w = 0; w < D; w++) { const m = what(z, v, w); if (m && lock[I(x0 + (w >> 2), z0 + (z >> 2))] === 7) f.set(x0 * 4 + w, Y * 4 + v, z0 * 4 + z, m); } for (let z = z0; z < z0 + U / 4; z++) for (let x = x0; x < x0 + 9; x++) for (let y = Y; y < Y + 7; y++) { let n = 0; for (let q = 0; q < 64; q++) if (f.get(x * 4 + (q & 3), y * 4 + (q >> 2 & 3), z * 4 + (q >> 4))) n++; if (n > 30) set(x, y, z, M.BOULDER1); } });
}

// One rock: a loaf or a wedge of granite, flat below, with straight breaks, a pale dry top and moss on its ledges and in the shade. It may lean, and lie above the ground on others: `up` lifts its middle.
export function stone(c, x0, z0, r, { up = 0, tilt = 0, turn = 0, flat = .72 } = {}) {
  const { W, H, D, I, inb, get, set, gh, lock, taken, h2, n3 } = c, h = k => h2(x0 * 7 + k * 131, z0 * 5 + k * 17 + r), t = turn || h(1) * TAU, a = r * 1.1, b = r * flat, d = r * (.74 + h(3) * .2), q = ceil(r * 1.2) + 1, C = cos(t), Z1 = sin(t), ct = cos(tilt), st = sin(tilt);
  const cuts = [0, 1, 2].map(k => { const w = h(5 + k) * TAU, u = .05 + h(9 + k) * .6; return [cos(w) * sqrt(1 - u * u), u, sin(w) * sqrt(1 - u * u), .78 + h(13 + k) * .2]; }); let low = 1e9; for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (hypot(u, v) < r * .7 && inb(floor(x0 + u), floor(z0 + v))) low = min(low, gh[I(floor(x0 + u), floor(z0 + v))]); const y0 = (low + gh[I(floor(x0), floor(z0))]) / 2 + b * .42 + up;
  for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) { const X = floor(x0 + u), Z = floor(z0 + v); if (X < 2 || Z < 2 || X >= W - 2 || Z >= D - 2) continue; const i = I(X, Z), way = lock[i] > 0; if (hypot(u, v) < r + 1) taken[i] = 1;
    for (let w = -q; w <= q; w++) { const Y = round(y0 + w); if (Y < 1 || Y >= H || get(X, Y, Z) || way && Y < gh[i] + 9) continue; const px = u * C + v * Z1, lz = v * C - u * Z1, lx = px * ct + w * st, ly = w * ct - px * st, e = (abs(lx) / a) ** 2.3 + (abs(ly) / b) ** 2.3 + (abs(lz) / d) ** 2.3 + (n3(X * .22, Y * .22, Z * .22) - .5) * .45; if (e > 1 || cuts.some(([p, s, k, l]) => lx / a * p + ly / b * s + lz / d * k > l)) continue;
      const k = ly / b, g = n3(X * .17 + 5, Y * .17, Z * .17); set(X, Y, Z, k > .5 ? g > .58 ? E.WETMOSS : M.BOULDER3 : k < .15 && g > .52 ? g > .6 && h2(X, Y + Z) > .5 ? E.MOSSHI : E.WETMOSS : g < .36 ? M.BOULDER1 : M.BOULDER3); } }
}

// ---------- the strip that has to stay free for the camera ----------
// From every point of the path a beam rises to where the lens is when somebody walks there, in both directions, and from the path before and behind them as well, because one wants to see where it goes. In a sharp bend the view swings round within a moment, there only the trees nearby count. In cells of 2 x 4 x 2 voxels.
export function sight(c) {
  const { W, H, D, curve } = c, w = W >> 1, d = D >> 1, h = H >> 2, mask = new Uint8Array(w * d * h), line = [...[CLIMB, ...WOOD].flatMap(r => curve(r.p, 1)), ...WALK.flatMap(([x, z, y], k) => { const q = WALK[k + 1], n = q ? round(hypot(q[0] - x, q[1] - z)) : 1; return Array.from({ length: n }, (_, i) => q ? [x + (q[0] - x) * i / n, z + (q[1] - z) * i / n, y + (q[2] - y) * i / n] : [x, z, y]); })], n = line.length, SLOPE = Math.tan(.6155), way = k => { const a = line[max(0, k - 4)], b = line[min(n - 1, k + 4)]; return atan2(b[0] - a[0], b[1] - a[1]); };
  const mark = (x, z, y) => { x = floor(x) >> 1; z = floor(z) >> 1; if (x < 0 || z < 0 || x >= w || z >= d) return; const o = (z * w + x) * h; for (let v = max(0, y >> 2); v <= min(h - 1, y + 6 >> 2); v++) mask[o + v] = 1; };
  for (let k = 0; k < n; k++) { const seen = new Map(), [x, z, y] = line[k]; for (let j = -30; j <= 30; j += 3) { const i = k + j; if (i < 0 || i >= n) continue; for (const back of [0, 1]) { if (back ? j < -9 : j > 9) continue; const a = way(i) + back * PI, q = round(a * 9), v = way(min(n - 1, i + 9)) - way(max(0, i - 9)), long = abs(atan2(sin(v), cos(v))) < .55 ? 190 : 46; if (seen.get(q) >= long) continue; seen.set(q, long); const s = sin(q / 9), e = cos(q / 9), wide = abs(j) < 10 ? 5 : 3.4; for (let u = -wide; u <= wide; u += 1.6) for (let t = 0; t < long; t += 1.4) { const m = t < 9 ? min(1, .55 + t * .05) : 1; mark(x - s * t + e * u * m, z - e * t - s * u * m, floor(y + t * SLOPE)); } } } }
  for (const [x, z, y, dir] of LOOKOUTS) for (const a of [-.12, 0, .12]) { const s = sin(dir + a), e = cos(dir + a); for (let u = -5; u <= 5; u += 1.6) for (let t = -6; t < 190; t += 1.4) mark(x - s * t + e * u, z - e * t - s * u, floor(y + max(0, t) * SLOPE)); } // and where somebody stands still and looks out
  return { free: (x, y, z) => !mask[((z >> 1) * w + (x >> 1)) * h + (y >> 2)], mask };
}

// ---------- trees and undergrowth ----------
// Tall ones for the forest around the path, as in the photos: a long bare trunk and the crown high above. [kind, foot to crown, radius of the crown, tones, leaf, more]
const SLIM = { limbs: 3, trunk: 2.1, fork: .8, lean: 16, under: .22 }, HIGH = [
  ['oak', 24, 6.4, TONES.green, M.BUSH1, SLIM], ['oak', 29, 7, TONES.olive, M.BUSH3, SLIM], ['oak', 33, 7.4, TONES.green, M.BUSH1, SLIM], ['oak', 26, 5, TONES.fresh, M.BUSH2, { ...SLIM, lean: 22 }], ['oak', 31, 5.4, TONES.green, M.BUSH1, { ...SLIM, lean: 24 }], ['pine', 32, 7.4, 0, M.UMBRELLA], ['cedar', 25, 5.6, TONES.pine, M.NORFOLK, { ...SLIM, trunk: 2.6 }],
  ['ivy', 27, 6.2, TONES.green, M.BUSH1, SLIM], ['ivy', 31, 6.6, TONES.olive, M.BUSH3, { ...SLIM, lean: 20 }], ['pale', 35, 5.2, [M.BUSH1, M.NORFOLK, M.BUSH3, M.LEAFHI], M.NORFOLK, { ...SLIM, lean: 18, trunk: 2.3 }],
];
// Two more looks of a tree: the trunk wrapped in ivy up to the middle, one in four here, and the tall eucalyptus with its pale, peeling bark.
const BARK = p => p > .7 ? E.CASTHI : p > .5 ? E.CAST3 : p > .36 ? E.CAST1 : E.CAST2;
const special = (f, [kind, h, r, tones, leaf, more], sd, { h2, n2 }) => copies(f, (g, dot) => {
  const wood = new Map(); grower((X, Y, Z, m, k) => { X = round(X); Y = round(Y); Z = round(Z); if (m === M.TRUNK && Y < h * 2.5) wood.set(X * 4e6 + Y * 2e3 + Z, [X, Y, Z]); dot(X, Y, Z, m === M.TRUNK && kind === 'pale' ? BARK(n2(X * .3 + Z * .3, Y * .11 + sd)) : m, k); }).crown([2, -1, 2], h * 4, r * 4, sd, { lean: 7, fork: .6, limbs: 3, trunk: 2.6, pad: 2.1, fill: 1.35, rise: .95, under: .4, flat: .74, spot: 0, tones, ...more });
  if (kind === 'ivy') for (const [X, Y, Z] of wood.values()) for (let k = 0; k < 7; k++) { const a = h2(X * 7 + k, Y * 3 + Z) * TAU, w = n2(X * .1 + Y * .09, a) * (3.4 - Y / h * .9) + .6, x = round(X + cos(a) * w), z = round(Z + sin(a) * w), y = Y - (k & 1); if (!wood.has(x * 4e6 + y * 2e3 + z)) dot(x, y, z, k < 2 ? M.LEAFLO : k < 5 ? M.BUSH1 : k < 6 ? M.ICE1 : M.BUSH2); }
}, leaf);
// Low plants, two or three of each: ferns with some brown fronds, glossy dark bushes, mats of ivy, young shoots.
function herbs(f, least) {
  const dice = s => { let k = s; return () => { k = Math.imul(k ^ k >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const t = Math.imul(k ^ k >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; }; }, DARK = [M.LEAFLO, M.LEAFLO, M.BUSH1, M.BUSH2];
  const fern = (sd, L0) => copies(f, (g, dot) => { const rr = dice(sd), n = 11; for (let k = 0; k < n; k++) { const a = k / n * TAU + rr() * .5, L = L0 * (.75 + rr() * .4), dry = k === 3 || sd % 2 && k === 7, ca = cos(a), sa = sin(a), rise = .75 + rr() * .5; for (let s = 0; s <= L; s += .7) { const t = s / L, u = s * (.55 + t * .4), y = sin(min(1, t * 1.15) * 2.3) * L * .42 * rise, w = (1 - t) * L * .26 * min(1, t * 5) + .3; dot(2 + ca * u, y, 2 + sa * u, dry ? E.LITTER : M.STEM); for (const e of [1, -1]) for (let q = .8; q <= w + .8; q += .8) dot(2 + ca * u - sa * q * e, y - q * .22, 2 + sa * u + ca * q * e, dry ? (rr() > .5 ? E.LITTER : M.TUFTDRY) : t > .7 || rr() > .72 ? M.LEAFHI : rr() > .4 ? M.BUSH2 : M.BUSH1); } } }, M.BUSH2).map(q => trim(f, q, least));
  const bush = (sd, r, y, T, m) => copies(f, g => g.shrub(2, r * 4 * y * .4, 2, r * 4, r * 4 * y, r * 4, sd, T, {}), m).map(q => trim(f, q, least));
  return { fern: [fern(11, 9), fern(12, 11), fern(14, 7.4), fern(17, 12)], glossy: [bush(21, 2.6, .95, DARK, M.BUSH1), bush(22, 3.3, 1, DARK, M.BUSH1), bush(23, 2, 1.2, DARK, M.BUSH1)], ivy: [bush(31, 2.4, .4, [M.LEAFLO, M.BUSH1, M.ICE1, M.ICEHI], M.BUSH1), bush(32, 1.8, .45, TONES.green, M.BUSH1)], young: [bush(41, 1.5, 1.7, TONES.fresh, M.BUSH2), bush(42, 1.7, 1.2, TONES.olive, M.BUSH3)] };
}
// Crumbs at the edge of a crown cost the rays more than they show: a cube with fewer than `least` of its 64 small voxels becomes air.
const trim = (f, q, least = 8) => q.map(e => { if (!e[3] || e[4] === M.TRUNK) return e; const o = (e[3] - 1) * 64; let n = 0; for (let i = 0; i < 64; i++) if (f.cell[o + i]) n++; return n < least ? [e[0], e[1], e[2], 0, 0] : e; });
export function* wood(c, a, b) {
  const { W, H, D, vox, gh, taken, fine, h2, n2, lock, far, I } = c, none = fresh(fine), view = sight(c), stats = { trees: 0, cells: 0, cut: 0, left: 0 }, kinds = []; yield [a, 'Planting the hill'];
  for (const [k, s] of [...KINDS, ...HIGH].entries()) { const l = (s[0] === 'ivy' || s[0] === 'pale' ? special : shapes)(fine, s, 4001 + k * 77, c).map(q => trim(fine, q, k < KINDS.length ? 16 : 9)); kinds.push(l.map(q => ({ q, probe: q.filter((e, i) => e[3] && i % 5 === 0), top: max(...q.map(e => e[1])) }))); if (k % 3 === 0) yield [a + (b - a) * .4 * k / 22, 'Planting the hill']; }
  // how far every place is from the path in the forest, and from the edge of anything one walks on
  const walk = new Uint8Array(W * D), dist = new Float32Array(W * D).fill(99); for (let i = 0; i < W * D; i++) if (lock[i] > 0 && lock[i] < 4) walk[i] = 1; for (const r of [CLIMB, ...WOOD]) for (const [x, z] of cells(c, r)) dist[I(x, z)] = 0; for (const p of PADS) if (p.wood) for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) if (c.inPoly(p.p, x + .5, z + .5)) dist[I(x, z)] = 0; chamfer(dist, W, D);
  const put = ({ q }, X, Y, Z, all) => { for (const [x, y, z, n, m] of q) { const x1 = X + x, y1 = Y + y, z1 = Z + z; if (x1 < 1 || z1 < 1 || y1 < 0 || x1 >= W - 1 || z1 >= D - 1 || y1 >= H - 1) continue; const i = z1 * W + x1, o = i * H + y1; if (!all && n && m !== M.TRUNK && !view.free(x1, y1, z1)) { stats.cut++; continue; } if (walk[i] && (all ? y1 > gh[i] + 1 : y1 < gh[i] + 12) || SOLID[vox[o]] || !n && vox[o]) continue; const k = fine.at(x1, y1, z1, true); if (fine.blk[k] && fine.blk[k] !== none) continue; fine.blk[k] = n || none; if (n) { stats.cells++; if (m) vox[o] = m; } } };
  const share = (s, X, Y, Z) => { let n = 0; for (const [x, y, z] of s.probe) { const x1 = X + x, y1 = Y + y, z1 = Z + z; if (x1 > 0 && z1 > 0 && x1 < W && z1 < D && y1 < H && !view.free(x1, y1, z1)) n++; } return n / s.probe.length; };
  // the highest a tree may be so that it does not close a view
  const limit = (x, z) => { let y = 1e9; if (x > 130 && z > 370) for (const [X, Z, Y] of WALK) { const d = hypot(x - X, z - Z); if (d < 26) y = min(y, Y + 1); } for (const [X, Z, Y, dir, half, reach, fall = .5] of LOOKOUTS) { const d = hypot(x - X, z - Z), e = atan2(x - X, z - Z) - dir; if (d < reach && abs(atan2(sin(e), cos(e))) < half) y = min(y, Y + 5 - d * fall); } return y; };
  // plane trees at São Pedro, with patches of pale bark
  const plane = (sd, h) => copies(fine, (g, dot) => grower((X, Y, Z, m, k) => { const p = n2(X * .3 + Z * .3, Y * .11 + sd); dot(X, Y, Z, m === M.TRUNK ? BARK(p) : m, k); }).crown([2, -1, 2], h * 4, 28, 611 + sd * 7, { lean: 14, fork: .42, limbs: 3, trunk: 2.7, pad: 1.8, fill: 1.1, rise: 1.1, under: .12, flat: .7, spot: 0, tones: TONES.fresh }), M.BUSH2).map(q => trim(fine, q, 9)).map(q => ({ q, probe: q.filter((e, i) => e[3] && i % 5 === 0), top: max(...q.map(e => e[1])) }));
  for (const [k, [x, z, h]] of PLANES.entries()) { const l = plane(k, h).map(s => [share(s, floor(x), gh[I(floor(x), floor(z))], floor(z)), s]).sort((p, q) => p[0] - q[0])[0]; stats.planes = [...stats.planes || [], +l[0].toFixed(3)]; put(l[1], floor(x), gh[I(floor(x), floor(z))], floor(z)); for (let v = -6; v <= 6; v++) for (let u = -6; u <= 6; u++) taken[I(floor(x) + u, floor(z) + v)] = 1; }
  const S = 10, nz = D / S | 0, nx = W / S | 0; for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) {
    const x = round(i * S + (j & 1) * S / 2 + h2(i, j) * 6), z = round(j * S + h2(j, i + 9) * 6); if (x < 9 || z < 9 || x > W - 10 || z > D - 10) continue; const at = I(x, z); if (taken[at] || far[at] < 1.6) continue; const y = gh[at], d = dist[at], top = limit(x, z), tall = d < 36 ? 1 : 0, low = h2(i * 5, j * 3) > .8;
    if (!tall) { const k = low ? 9 + (h2(i, j * 7) * 3 | 0) : far[at] < 4.4 ? 8 : (n2(x * .02, z * .02) * 9 + h2(i * 3, j) * 8 | 0) % 8, s = kinds[k][h2(i * 7, j) * 4 | 0]; if ((!low || far[at] > 3.4) && y + s.top <= top && share(s, x, y, z) < .035) { put(s, x, y, z); stats.trees++; } const u = x + 5, w = z + 4, q = I(u, w); if (u < W - 9 && w < D - 9 && h2(i, j * 11) > .55 && far[q] > 3.4 && !taken[q]) put(kinds[9 + (h2(j, i) * 3 | 0)][i + j & 3], u, gh[q], w); continue; }
    if (far[at] < 2.6) continue; const first = tall ? KINDS.length + (h2(i * 3, j * 7) * HIGH.length | 0) : (n2(x * .02, z * .02) * 9 + h2(i * 3, j) * 8 | 0) % 8;
    let best = null, least = .035; for (let k = 0; k < HIGH.length + 9 && !best; k++) { const n = k < HIGH.length ? KINDS.length + (first - KINDS.length + k) % HIGH.length : k === HIGH.length + 8 ? 8 : (first + k) % 8, l = kinds[n], t0 = h2(i * 7, j) * 4 | 0; if (k >= HIGH.length && d < 8) break; for (let t = 0; t < 4; t++) { const s = l[t0 + t & 3]; if (y + s.top > top || y + s.top > H - 2) continue; const v = share(s, x, y, z); if (v < least) { best = s; least = v; } if (!v) break; } }
    if (best) { put(best, x, y, z); stats.trees++; } else { stats.left++; const s = kinds[9 + (h2(i, j * 7) * 3 | 0)][i + j & 3]; if (d > 5 && share(s, x, y, z) === 0) put(s, x, y, z); }
  } if (j % 8 === 7) yield [a + (b - a) * (.4 + .4 * j / nz), 'Planting the hill']; }
  // beside the path: ferns, dark bushes, ivy. They stand close to it, so that one sees where it ends.
  const H4 = herbs(fine, 5), used = new Uint8Array(W * D), room = (x, z, r) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (used[I(x + u, z + v)]) return false; return true; };
  for (let z = 8; z < D - 8; z++) for (let x = 8; x < W - 8; x++) { const i = I(x, z), d = dist[i]; if (d > 34 || d === 0 || lock[i] || SOLID[vox[i * H + gh[i]]] || c.wild && !c.wild(x, z)) continue; const p = h2(x * 5 + 3, z * 3), t = n2(x * .06 + 3, z * .06), q = h2(z, x * 3 + 1); if (p > (d < 2 ? .6 : d < 5 ? .3 : d < 15 ? .12 : .035) || !room(x, z, d < 2 ? 1 : 2)) continue; used[i] = 1;
    const set = t > .62 && d > 2 ? H4.glossy : t < .34 ? H4.ivy : q > .86 && d > 2.5 ? H4.young : q > .72 && d > 2 ? H4.glossy : H4.fern; const s = set[q * 97 % 1 * set.length | 0][h2(x, z * 7) * 4 | 0]; put({ q: s }, x, gh[i], z, d < 3); }
  yield [b, 'Planting the hill']; return stats;
}
// Distance to the nearest place that is 0, in two sweeps.
function chamfer(f, W, D) { const N = W * D; for (let i = 0; i < N; i++) { const x = i % W; if (x) f[i] = min(f[i], f[i - 1] + 1); if (i >= W) f[i] = min(f[i], f[i - W] + 1, x ? f[i - W - 1] + 1.4 : 99, x < W - 1 ? f[i - W + 1] + 1.4 : 99); } for (let i = N - 1; i >= 0; i--) { const x = i % W; if (x < W - 1) f[i] = min(f[i], f[i + 1] + 1); if (i < N - W) f[i] = min(f[i], f[i + W] + 1, x < W - 1 ? f[i + W + 1] + 1.4 : 99, x ? f[i + W - 1] + 1.4 : 99); } }

// Nobody leaves the path in the forest: beyond the ferns the ground is wild, and somebody could get stuck between rocks and trees. Posts that nobody sees stand in the first row of plants, as they do on the low walls (see `guard` in castleway.js).
export function hem({ W, D, I, lock, gh, props, inb }) {
  const way = i => lock[i] > 0 && lock[i] < 4;
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i]) continue; let y = -1; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const j = I(x + a, z + b); if (way(j)) y = max(y, gh[j]); } if (y < 0) continue; y = max(gh[i], y - 1); props.push({ t: 'lamp', x, y, z });
    let top = 0; for (let b = -15; b <= 15; b++) for (let a = -15; a <= 15; a++) if (inb(x + a, z + b) && way(I(x + a, z + b))) top = max(top, gh[I(x + a, z + b)]); if (top + 5 > y + 9) props.push({ t: 'lamp', x, y: y + 9, z }); } // a second one where somebody could jump down from a higher bend
}
