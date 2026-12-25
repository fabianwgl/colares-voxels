// What was built beside the way from the old town of Sintra to the castle: walls along the street, houses, the green gate, the blank wall of São Miguel with its steps, the first gate in the forest, and the ends of streets.
// The church of Santa Maria is in castlechurch.js, the tools for walls and ivy are in castlewall.js.
import { M } from './materials.js';
import { E } from './castlecolors.js';
import { TONES } from './grow.js';
import { house } from './village.js';
import { kit } from './sintrakit.js';
import { mason } from './castlewall.js';
import { church } from './castlechurch.js';
import { woodWay } from './castlewood.js';
import { ROADS, HOUSES } from './castleplan.js';

const { abs, max, min, hypot, floor, round, sin, cos, sqrt, atan2, PI } = Math;

export function* buildWay(c) {
  const { I, gh, gf, gm, lock, set, col, curve, taken, h2, n2, late } = c, T = kit(c), S = mason(c), at = Object.fromEntries(HOUSES.map(h => [h.n, h]));
  // Points beside a way: name, side (1 right, -1 left, going up), distance from its middle, from and to in voxels along it.
  const ways = Object.fromEntries(ROADS.map(r => { let s = 0; const q = curve(r.p, .5); return [r.n, q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]); return [s, p[0], p[1], p[2], -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; })]; }));
  const side = (n, k, d, a, b) => ways[n].filter(q => q[0] >= a && q[0] <= b).map(([, x, z, y, nx, nz]) => [x + nx * k * d, z + nz * k * d, y]);
  const UP = 'Calçada dos Clérigos', TRI = 'Rua da Trindade', RAMP = 'Rampa do Castelo', PATH = 'Caminho de Santa Maria', WOOD = 'steps to the first bend';

  yield [.35, 'Building the way to the castle']; church(c, T); yield [.36, 'Building the way to the castle'];

  // --- São Miguel: once a church, today a tall blank wall beside eleven steps, and behind it a low building with grass on its roof ---
  { const x0 = 87, x1 = 103, z0 = 129, z1 = 151, y0 = 86, top = 112, X0 = x0 * 4, X1 = x1 * 4, Z0 = z0 * 4, Z1 = z1 * 4, Y1 = top * 4; for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); lock[i] = 7; gh[i] = gf[i] = top; gm[i] = M.GRASS; }
    S.carve(x0, y0, z0, x1, top + 1, z1, (X, Y, Z) => { const a = min(X - X0, X1 - 1 - X), b = min(Z - Z0, Z1 - 1 - Z), up = Y1 - 3 + round((n2(X * .03, Z * .03) - .5) * 9 + (h2(X * 3, Z * 5) - .5) * 1.9) - (min(a, b) < 2 ? 2 : 0); if (Y > up) return 0; if (Y > up - 2) return h2(X, Z) > .5 ? M.GRASS : M.TUFTDRY; if (a > 4 && b > 4) return E.BLANK; const lean = floor((Y1 - Y) * .012); if (min(a, b) < 1 - min(1, lean)) return 0; return a < b ? S.STYLE.blank(Z - Z0, Y - 360, 88, 3) : S.STYLE.blank(X - X0 + 200, Y - 360, 88, 5); }, E.BLANK);
    const h = { x: 91, z: 156, w: 13, d: 13, y: 102 }; T.body(h.x, h.z, h.x + h.w, h.z + h.d, h.y, h.y + 9, M.CREAM, M.STONE2); for (let z = h.z - 1; z <= h.z + h.d; z++) for (let x = h.x - 1; x <= h.x + h.w; x++) { const e = min(x - h.x, h.x + h.w - 1 - x, z - h.z, h.z + h.d - 1 - z); set(x, h.y + 9, z, M.TUFTDRY && M.GRASSDRY); if (e > 1) set(x, h.y + 10, z, M.GRASS); }
    late.push(() => { const F = T.wall('w', h.x, h.y, h.z, h.x + h.w, h.z + h.d), G = T.wall('n', h.x, h.y, h.z, h.x + h.w, h.z + h.d); for (const [q, s] of [[F, 1], [G, 2]]) for (let u = 0; u < q.L; u++) for (let v = 0; v < 36; v++) { const m = n2(u * .07 + s * 9, v * .07); if (v < 5 + n2(u * .2, s) * 8 || m > .72) q.dot(u, v, 0, m > .5 ? E.BLANKLO : E.MARIALO); } for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (hypot(a, b) < 2.4) { F.box(14 + a, 25 + b, 0, 15 + a, 26 + b, 2, 0); F.dot(14 + a, 25 + b, 2, M.EYE); }
      for (let u = 0; u < 60; u++) for (const q of [F, G]) { if (u > q.L + 3) continue; const l = 2 + floor(h2(u, q.L) * 6); for (let v = 0; v < l; v++) q.box(u - 2, 35 - v, -5, u - 1, 36 - v, -3 + (v & 1), h2(u, v) > .5 ? M.TUFTDRY : h2(u, v) > .25 ? M.GRASSDRY : M.LICHEN && E.LICHO); } });
  }

  // small corners between a street and what stands beside it get the height of the street and its stones
  const all = [UP, RAMP].flatMap(n => ways[n]), apron = (x0, z0, x1, z1, m = M.COBBLE, flat = 0) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (lock[i]) continue; let b = 1e9, y = 0; for (const q of all) { const d = (q[1] - x - .5) ** 2 + (q[2] - z - .5) ** 2; if (d < b) { b = d; y = q[3]; } } if (flat) y = flat; const g = round(y), o = gh[i]; for (let v = min(o, g) - 2; v < g; v++) set(x, v, z, M.STONE2); col(x, z, g, max(g, o) + 12, 0); set(x, g - 1, z, h2(x * 3, z) > .8 ? M.GRASS : m); gh[i] = g; gf[i] = y; gm[i] = m; lock[i] = 2; } };
  apron(116, 80, 138, 92); apron(114, 69, 140, 78); apron(44, 68, 63, 74); apron(46, 56, 59, 66); apron(97, 57, 115, 70, M.PATH, 61);
  // --- walls along the way ---
  const grey = 'tall', low = 'low';
  const hillside = [...side(UP, 1, 5.1, 10, 60), [45.6, 74.5, 57.6]], valley = [...side(UP, -1, 5.1, 10, 67.5), [46.2, 61, 59], [47, 56.5, 59], [47.6, 50, 59]];
  S.wall(hillside, { h: 6.4, style: low, seed: 2, w: 2.2 }); S.wall(valley, { out: -1, h: 6.2, style: low, seed: 3, w: 2 });
  const facing = [[61, 77, 57.5], [61.2, 70, 57.8], ...side(UP, 1, 5.3, 81, 113)], bend = [...side(UP, 1, 5.3, 113, 139), [114.8, 80.2, 68.5], [117.2, 81.6, 71], [115.4, 83.8, 73.5], ...side(RAMP, 1, 5.1, 11, 58.5)];
  S.wall(facing, { h: t => 8.6 + sin(t * .2) * .3, style: grey, seed: 4, w: 2 }); S.wall(bend, { h: t => t < 26 ? 9.2 : 7, style: low, seed: 5, w: 2 });
  // the yard of the church: a bench of stone below the plane tree, the wall down to the garden
  S.wall([[99.4, 62.4, 61.6], ...side(UP, -1, 5.1, 122, 132), [113.6, 69.6, 67]], { out: -1, h: 1.7, style: grey, seed: 6, w: 1.6, soft: .4 }); S.wall([[107, 13.8, 61], [114.2, 13.8, 61], [114.2, 51, 61]], { out: -1, h: 6, style: low, seed: 7 });
  // the street to the south
  S.wall([[127, 88.4, 71.5], [122.6, 91.4, 73.4], ...side(RAMP, -1, 5.1, 10, 62), [90.6, 129.4, 89]], { out: -1, h: t => 9 - min(1, t * .03), style: grey, seed: 8, w: 2 }); S.wall([[135.4, 87.6, 71.6], ...side(TRI, 1, 5.3, 12, 72)], { h: t => 8.6 - sin(t * .12) * .8, style: grey, seed: 9, w: 2 });
  S.wall([[137.8, 73.4, 71.5], ...side(TRI, -1, 5.1, 13, 72)], { out: -1, h: 5.4, style: low, seed: 10 });
  yield [.38, 'Building the way to the castle'];
  // beside the steps, the patch of earth, and the wall with moss up to the first gate
  const rail = [[80.7, 133.4, 90], [80.7, 135.5, 90], [80.7, 157.8, 101]]; S.wall(rail, { h: 1.2, style: 'calm', seed: 11, w: 1.7, soft: 1.4 }); S.wall([[74.5, 142, 93.5], [79.2, 141.2, 93.5], [79.2, 157.5, 102], [78.8, 162, 102]], { h: t => 9 + sin(t * .5) * .5, style: 'leaves', seed: 18, w: 2.4, rough: 1.2, soft: 2 });
  S.wall([[84.6, 121.2, 90.6], [82.9, 122.2, 90.6], [73.2, 124, 90.6], [72.4, 139.4, 91], [79.4, 142.4, 91.6]], { out: 1, h: t => 8.6 + min(3, t * .4), style: 'leaves', seed: 12, w: 2.6, rough: 1.2 });
  S.wall([[80.2, 159, 101], ...side(PATH, 1, 4.6, 7, 31), [60, 167, 109]], { h: t => 5.8 + max(0, 6 - t) * .9, style: 'green', seed: 13, w: 2 });
  const slope = [[87.6, 150.5, 98], [88.6, 156, 101], ...side(PATH, -1, 4.6, 2, 29), [62, 180.2, 109]]; S.wall(slope, { out: -1, h: t => t < 14 ? 9.6 : max(6.6, 9.6 - (t - 14) * .4), style: 'bank', seed: 14, w: 3, rough: 1.2, soft: 2 });
  gate(c, S);
  S.wall([[52, 169, 111], ...side(PATH, 1, 4.6, 39, 46), ...side(WOOD, 1, 4.5, 2, 26)], { h: 7, style: 'wild', seed: 15, w: 2, rough: .4 }); S.wall(side(WOOD, 1, 4.6, 23, 64), { h: 8.8, style: 'bank', seed: 16, w: 3, rough: 1.4, soft: 2 });
  S.wall([[52, 179.6, 111], [47, 180.4, 111.5], [43.4, 183, 113], [40.6, 187.4, 115.6], [44.4, 189.8, 118.4], ...side(WOOD, -1, 4.6, 38, 66)], { out: -1, h: 7, style: 'wild', seed: 17, w: 2, rough: .4 });
  // --- houses: the options of house(), and what is added afterwards ---
  const plain = (n, o) => { const h = at[n]; house(c, { ...h, trim: 'STONEF', pil: 0, frame: 'STONEF', gap: 8, old: 1, ...o }); return h; };
  plain('pink house below the church', { wall: 'ROSE', roof: 'hip', old: 0, front: 's', sides: 'se', doorCol: 'DWOOD', chim: [[4, 6, 3], [11, 6, 3]] }); plain('house below the wall', { wall: 'ROSE', roof: 'gz', old: 0, front: 'n', sides: 'nw', chim: [[4, 5, 3]] });
  plain('grey house', { wall: 'YARDD', roof: 'hip', front: 'n', sides: 'nw', gap: 9, doorCol: 'DWOOD' }); plain('villa', { wall: 'CREAM', roof: 'gx', front: 'w' });
  plain('long pink house', { wall: 'OLDROSE', roof: 'gx', front: 'w', sides: 'w', shut: 'WOODD', slope: .4 }); plain('long pink house, upper part', { wall: 'ROSE', roof: 'gx', front: 's', sides: 's', slope: .4, doorCol: 'DGREEN' });
  { const h = plain('house behind the green gate', { wall: 'YARDD', roof: 'gx', front: 'n', sides: 'n', noDoor: 1, chim: [] }); late.push(() => { for (const f of 'snew') { const F = T.wall(f, h.x, h.y, h.z, h.x + h.w, h.z + h.d), L = F.L; for (let u = 0; u < L; u++) for (let v = 0; v < 74; v++) if (F.at(u, v, 0) === M.YARDD) { const m = S.STYLE.blank(u, v, 74, 7 + f.charCodeAt(0)); F.dot(u, v, 0, m); } } }); }
  late.push(() => { // bars of iron before the windows of the grey house, stains on its wall
    const h = at['grey house'], F = T.wall('n', h.x, h.y, h.z, h.x + h.w, h.z + h.d); for (let u = 0; u < F.L; u++) for (let v = 0; v < 74; v++) if (F.at(u, v, 0) === E.PLASTG && n2(u * .06, v * .05) * .8 + h2(u, v) * .2 > .58) F.dot(u, v, 0, E.BLANK); else if (F.at(u, v, 0) === E.PLASTG && n2(u * .2, 3) - (74 - v) * .008 + h2(u, v) * .1 > .55) F.dot(u, v, 0, E.BLANKLO);
    for (let u = 1; u < F.L - 1; u++) for (let v = 6; v < 36; v++) { const m = F.at(u, v, 2) || F.at(u, v, 3); if ((m === M.GLASS || m === M.GLASSLIT || m === M.MULLION) && !F.at(u, v, 0) && (u % 3 === 0 || v % 7 === 0)) F.dot(u, v, 0, M.IRON); }
  });
  // the loose stones in front of the gate, and on the steep earth
  for (const [x, z, r] of [[90, 153.5, 3.6], [89.6, 157.6, 4], [88, 165, 2.2], [60, 184, 3], [48, 184.6, 2.4], [31, 193, 3.4], [40, 204, 3], [62, 206, 3.4], [75, 125, 2]]) c.boulder(x, z, r);
  yield [.39, 'Building the way to the castle']; woodWay(c, T, S, side); ends(c, T, S);

  // --- where no tree of the forest may stand: the gardens, and the view over the roofs to the plain ---
  for (let z = 5; z < 100; z++) for (let x = 5; x < 47; x++) taken[I(x, z)] = 1; for (let z = 5; z < 64; z++) for (let x = 86; x < 124; x++) taken[I(x, z)] = 1; for (let z = 90; z < 130; z++) for (let x = 68; x < 150; x++) if (h2(x >> 3, z >> 3) > .4) taken[I(x, z)] = 1;
  // The wood is thin above the steps of São Miguel and the first gate, so that the sun falls on the way.
  for (let z = 122; z < 216; z++) for (let x = 26; x < 112; x++) if (h2(x >> 3, (z >> 3) + 40) > .3) taken[I(x, z)] = 1;
  const LIT = [M.ICE1, M.BUSH2, M.ICEHI, M.LEAFHI]; // leaves beside the shady lane, light enough to be told apart
  // --- plants: what hangs over the walls, the plane tree, the two tall araucarias behind the church ---
  late.push(() => {
    S.hedge(facing, { out: 1, off: 2.4, every: 2.2, size: 2.3, seed: 21, lift: .2, tones: LIT }); S.hedge(bend.slice(0, 60), { off: 1.2, every: 1.9, size: 2.2, seed: 22, tones: LIT }); S.hedge(bend.slice(60), { off: 1.4, every: 1.8, size: 2.3, seed: 23, spot: .02, spotM: M.FWHITE });
    S.hedge(hillside, { off: 3.4, every: 3, size: 2.4, seed: 24, skip: .25 }); S.hedge(rail.slice(1), { off: 2, every: 1.6, size: 2, seed: 25, lift: -.4, tones: LIT }); S.hedge(side(TRI, -1, 5, 14, 70), { out: -1, off: 2.6, every: 2.6, size: 2.5, seed: 26 }); S.hedge(side(RAMP, -1, 5, 22, 60), { out: -1, off: 2.6, every: 3, size: 2.2, seed: 27, skip: .3, tones: LIT });
    S.hedge(side(PATH, 1, 5, 6, 30), { off: 2.4, every: 2, size: 2.4, seed: 28, tones: LIT }); S.hedge(side(WOOD, 1, 5, 2, 30), { off: 2.2, every: 2, size: 2.3, seed: 29, tones: LIT }); S.hedge(side(WOOD, -1, 5, 40, 66), { out: -1, off: 2.2, every: 2.2, size: 2.2, seed: 30, tones: LIT }); S.hedge(slope, { out: -1, off: 2.4, every: 2.4, size: 1.8, seed: 31, tones: LIT, skip: .3 }); S.hedge([[72.6, 124, 90], [72, 139, 90], [79, 143, 90]], { off: .6, every: 1.6, size: 2.2, seed: 32, tones: LIT }); S.hedge(valley.slice(0, 80), { out: -1, off: 3, every: 3.4, size: 1.6, seed: 33, skip: .4, spot: .05, spotM: M.FPINK });
    S.ivy(facing, { h: 5, seed: 41, much: .42, tones: LIT }); S.ivy(bend, { h: 5, seed: 42, much: .62, tones: LIT }); S.ivy(rail.slice(1), { h: 2.6, seed: 43, much: .72, tones: LIT }); S.ivy(rail, { off: 1.7, side: 1, h: 6, seed: 44, much: .9, tones: LIT }); S.ivy(hillside, { h: 3, seed: 45, much: .38 }); S.ivy([[62.8, 164, 110], [62.8, 186, 110]], { out: 1, h: 4, side: -1, seed: 46, much: .62 });
    // the plane tree beside the tower, with a trunk as thick as a door is wide
    const tree = (x, z, h, r, sd, o) => { S.g.crown([x * 4 + 2, c.topOf(x, z) * 4 - 1, z * 4 + 2], h * 4, r * 4, sd, { lean: 6, fork: .52, limbs: 5, trunk: 5, pad: 1.9, fill: 1.25, rise: .7, under: .2, flat: .7, spot: .05, spotM: M.LEAFGO, tones: TONES.fresh, bark: E.GRAN2, ...o }); S.done(M.BUSH2, E.GRAN2); };
    tree(103, 60, 11, 8, 907); tree(108, 24, 9, 6, 411, { trunk: 3 }); for (const [x, z, h] of [[42, 12, 50], [112, 8, 44]]) { S.g.norfolk([x * 4 + 2, c.topOf(x, z) * 4 - 1, z * 4 + 2], h * 4, x * 31 + z); S.done(M.NORFOLK); }
    for (const [x, z, s, spot] of [[30, 64, 1.6, M.FPINK], [38, 62, 1.8, 0], [18, 84, 1.8, M.FWHITE], [27, 74, 1.5, 0], [26, 70, 1.3, M.FRED], [93, 22, 1.4, 0], [66, 176, 1.4, 0]]) if (lock[I(x, z)] !== 2) S.shrub(x, gh[I(x, z)] + .3, z, s, TONES.fresh, spot ? { spot: .08, spotM: spot } : {});
  });
  things(c, T, S, ways);
}

// The first gate: a thick wall of rough stones across the path, an opening with a round arch, plants hanging over the top. Three steps lead up to it.
function gate(c, S) {
  const { I, gh, gf, gm, lock, n2, h2 } = c, x0 = 52, x1 = 63, z0 = 165, z1 = 187, top = 122, MID = 174 * 4 + 2, floorAt = X => (110.2 - max(0, X / 4 - 56) * .2) * 4;
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z), open = abs(z + .5 - MID / 4) < 2.7; if (open) { if (!lock[i]) { gh[i] = gf[i] = 110; } continue; } lock[i] = 7; }
  const spring = 5.6 * 4, R = 11;
  S.carve(x0, 100, z0, x1, top + 1, z1, (X, Y, Z) => {
    const a = min(X - x0 * 4, x1 * 4 - 1 - X), b = min(Z - z0 * 4, z1 * 4 - 1 - Z), i = I(X >> 2, Z >> 2), y0 = min(gh[i] * 4, 440), v = Y - floorAt(X), dz = Z + .5 - MID, up = top * 4 - 2 + round((n2(X * .05, Z * .05) - .5) * 8);
    if (abs(dz) < R && v < spring + sqrt(max(0, R * R - dz * dz)) && Y >= y0) return 0; if (Y > up) return 0; if (Y > up - 2) return h2(X, Z) > .6 ? M.MOSS : M.EARTH; if (Y < y0 && abs(dz) < R) return M.STONE2;
    const edge = abs(dz) < R + 5 && abs(abs(dz) - R) < 5 && v < spring || abs(hypot(dz, max(0, v - spring)) - R - 2.5) < 2.5 && v >= spring - 1; if (a < 1 && edge) return floor(v < spring ? v / 5 : atan2(v - spring, dz) * 3) % 2 ? E.CAST3 : E.CAST1;
    const m = S.STYLE.wild(a < b ? Z : X + 90, Y, up, 21); return m || (a < 1 || b < 1 ? 0 : M.MORTAR);
  }, M.STONE2);
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (abs(z + .5 - MID / 4) < 2.7) continue; gh[i] = gf[i] = top; gm[i] = M.EARTH; }
  c.late.push(() => { for (let k = 0; k < 90; k++) { const z = z0 + h2(k, 7) * (z1 - z0), x = x0 + h2(k, 8) * (x1 - x0); S.shrub(x, top + .1, z, .7 + h2(k, 9) * 1.1, k % 3 ? TONES.fresh : TONES.olive); } });
}

// Where the way ends: gates of iron, a street that is being paved, and a fallen tree on the forest stairs. The big voxels stop the player, the small ones are what one sees.
function ends(c, T, S) {
  const { I, inb, gh, lock, set, fine: f, h2, late } = c;
  for (const [kind, x, z, r, half] of c.ends) {
    const ux = cos(r), uz = sin(r), cells = new Map(); let y = 0; for (let s = -half; s <= half; s += .4) for (const k of kind === 'tree' ? [-1, -.5, 0, .5, 1] : [0]) { const X = floor(x + ux * s - uz * k), Z = floor(z + uz * s + ux * k); if (!inb(X, Z) || lock[I(X, Z)] === 7) continue; cells.set(I(X, Z), [X, Z, round(gh[I(X, Z)])]); y = max(y, round(gh[I(X, Z)])); }
    for (const [X, Z, g] of cells.values()) { for (let v = g; v < y + 7; v++) set(X, v, Z, M.IRON); lock[I(X, Z)] = 7; }
    late.push(() => {
      for (const [X, Z, g] of cells.values()) f.wipe(X, g, Z, X + 1, y + 7, Z + 1); const foot = s => (cells.get(I(floor(x + ux * s), floor(z + uz * s)))?.[2] ?? y) * 4, p = (s, v, m, w = 1, h = 1) => { const X = round((x + ux * s) * 4), Z = round((z + uz * s) * 4); f.box(X, v, Z, X + w, v + h, Z + w, m); };
      if (kind === 'iron') {
        for (let s = -half; s <= half; s += .25) { const g = foot(s), top = y * 4 + 22 + round(5 * cos(s / half * PI / 2)); if (round(s * 4) % 3 === 0) p(s, g, M.IRON, 1, top - g); for (const v of [y * 4 + 3, y * 4 + 13, top - 3]) p(s, v, M.IRON); }
        for (const s of [-half - .6, half + .6]) { const X = x + ux * s, Z = z + uz * s; T.turned(X, Z, y - 4, y + 8, () => 1.2, E.GRAN1, 'square'); T.turned(X, Z, y + 8, y + 8.75, () => 1.6, E.GRAN2, 'square'); T.urn(X, Z, y + 8.75, E.GRAN2, 1); }
      } else if (kind === 'works') { // boards in red and white, and behind them the street without its stones: sand, and the stones in a heap
        for (let s = -half; s <= half; s += .25) { const u = round((s + half) * 4), g = foot(s); if (u % 24 < 2) p(s, g, M.WOODD, 2, 21); for (const v0 of [6, 14]) for (let v = 0; v < 5; v++) p(s, g + v0 + v, (u + v >> 2) & 1 ? M.CLOTHR : M.CLOTHW); }
        for (let k = 0; k < 150; k++) { const a = h2(k, 1) * 6.283, d = sqrt(h2(k, 2)) * 3.4, X = floor((x + 7 + cos(a) * d) * 4), Z = floor((z - 1.4 + sin(a) * d * .8) * 4), Y = c.topOf(X >> 2, Z >> 2) * 4 + floor(max(0, 1 - d / 3.4) * 7 * h2(k, 3)); f.box(X, Y, Z, X + 2, Y + 2, Z + 2, [M.COBBLE, M.COBBLEW, M.COBBLEG][k % 3]); }
        for (let a = -12; a <= 12; a++) for (let b = -10; b <= 10; b++) { const h = round(6 * (1 - hypot(a / 12, b / 10)) + h2(a + 40, b + 40) * 1.4); if (h > 0) { const X = floor((x + 6) * 4) + a, Z = floor((z + 3) * 4) + b, Y = c.topOf(X >> 2, Z >> 2) * 4; f.box(X, Y, Z, X + 1, Y + h, Z + 1, M.PATHHI); } }
      } else if (kind === 'stakes') { // split chestnut stakes on two wires, as they stand around every place in the forest that is being worked on
        for (let s = -half; s <= half; s += .25) { const u = round((s + half) * 4), g = foot(s); if (u % 3 < 2) { const l = 17 + floor(h2(u, 3) * 4); for (let v = 0; v < l; v += 4) p(s, g + v, h2(u, v) > .6 ? M.WOOD : M.WOODD, 1, min(4, l - v)); } for (const v of [5, 13]) p(s, g + v, E.GRAN3); }
      } else { // the tree: a trunk with ivy from bank to bank, its broken branches, and a tape in red and white
        const Y = y * 4, A = [x * 4 - ux * (half + 3) * 4, z * 4 - uz * (half + 3) * 4], B = [x * 4 + ux * (half + 3) * 4, z * 4 + uz * (half + 3) * 4], P = t => [A[0] + (B[0] - A[0]) * t, Y + 9 + t * 7, A[1] + (B[1] - A[1]) * t]; S.g.limb(P(0), P(1), 5.6, 4.4, 1.5, M.TRUNK); for (let k = 0; k < 9; k++) { const t = .12 + k * .1, q = P(t), a = h2(k, 5) * 6.283, l = 8 + h2(k, 6) * 12; S.g.limb(q, [q[0] + cos(a) * l, q[1] + 3 + h2(k, 7) * 12, q[2] + sin(a) * l], 1.7, .6, 1); }
        for (let k = 0; k < 14; k++) { const q = P(.06 + k * .068); S.g.pad(q[0] + (h2(k, 1) - .5) * 5, q[1] + 3 + h2(k, 2) * 4, q[2] + (h2(k, 3) - .5) * 5, 5 + h2(k, 4) * 3, 4, k % 3 ? TONES.green : TONES.olive); } S.done(M.BUSH2, M.BUSH2);
        const nx = -uz * 2.6, nz = ux * 2.6; for (let s = -half - .4; s <= half + .4; s += .2) { const X = round((x - nx + ux * s) * 4), Z = round((z - nz + uz * s) * 4), V = Y - 8 + 17 - round(2.5 * cos(s / half * PI / 2)); f.box(X, V, Z, X + 1, V + 2, Z + 1, round(s * 1.7 + 40) & 1 ? M.CLOTHR : M.CLOTHW); }
      }
    });
  }
}

// ---------- things that stand in the streets ----------
function things(c, T, S, ways) {
  const { fine: f, I, inb, gh, lock, set, late, topOf, h2, n2 } = c, UP = ways['Calçada dos Clérigos'], ground = (x, z) => topOf(floor(x), floor(z)) * 4;
  late.push(() => {
    // poles of wood with a lamp on an arm, and one cable from pole to pole that crosses in front of the church
    const poles = [[33.5, 83.4, 26, 1], [57.2, 70.4, 30, 1], [98.6, 73.2, 30, 0], [119.2, 78.8, 30, 1]], tops = poles.map(([x, z, h, lamp]) => { const X = floor(x * 4), Z = floor(z * 4), Y = ground(x, z), t = Y + h * 4 - 24; f.box(X, Y, Z, X + 2, t, Z + 2, E.GRAN3); f.box(X - 3, t - 5, Z, X + 5, t - 4, Z + 1, E.GRAN3); if (lamp) { f.box(X, t - 12, Z - 9, X + 1, t - 11, Z, E.PLASTG); f.box(X - 1, t - 12, Z - 14, X + 2, t - 10, Z - 8, E.PLASTG); f.box(X - 1, t - 13, Z - 13, X + 2, t - 12, Z - 9, M.LAMP); c.lamps.push([x, (t - 14) / 4, z - 3]); } return [X, t - 3, Z]; });
    for (let k = 0; k < tops.length - 1; k++) { const [a, b, d] = tops[k], [e, g, h] = tops[k + 1], n = Math.ceil(hypot(e - a, h - d)); for (let i = 0; i <= n; i++) { const t = i / n; f.box(round(a + (e - a) * t), round(b + (g - b) * t - sin(t * PI) * n * .035), round(d + (h - d) * t), round(a + (e - a) * t) + 1, round(b + (g - b) * t - sin(t * PI) * n * .035) + 1, round(d + (h - d) * t) + 1, M.EYE); } }
    // signs: boards at the wall across from the church, an arrow of wood where the lane to the castle begins, the plate of the church
    const post = (x, z, h, m) => { const X = floor(x * 4), Z = floor(z * 4), Y = ground(x, z); f.box(X, Y, Z, X + 1, Y + h, Z + 1, m); return [X, Y, Z]; };
    { const [X, Y, Z] = post(83, 67.4, 26, M.EYE); for (const v of [14, 18, 22]) { f.box(X - 9, Y + v, Z, X, Y + v + 3, Z + 1, M.CLOTHW); f.box(X - 7, Y + v + 1, Z - 1, X - 1, Y + v + 2, Z, M.IRON); } }
    { const [X, Y, Z] = post(114.9, 85.1, 15, M.WOODD); for (let k = 0; k < 12; k++) f.box(X - 9 + k, Y + 11 - (k > 1 ? 0 : -1), Z - 1, X - 8 + k, Y + 14 - (k > 1 ? 0 : 1), Z, M.WOOD); f.box(X - 11, Y + 12, Z - 1, X - 9, Y + 13, Z, E.LICHO); }
    { const [X, Y, Z] = post(124.6, 88.2, 24, M.ZINC); for (const v of [16, 20]) { f.box(X - 12, Y + v, Z, X + 2, Y + v + 3, Z + 1, M.CLOTHW); for (const s of [0, 1]) f.box(X - 10, Y + v + 1, Z - 1 + s * 2, X - 1, Y + v + 2, Z + s * 2, M.IRON); } }
    { const [X, Y, Z] = post(92.4, 60.8, 11, E.TRAINR); f.box(X - 1, Y, Z - 1, X + 2, Y + 8, Z + 2, E.TRAINR); f.box(X - 2, Y + 5, Z, X + 3, Y + 7, Z + 1, E.TRAINR); f.box(X, Y + 8, Z, X + 1, Y + 10, Z + 1, E.TRAINR); } // hydrant
    // green containers below the church
    for (const x of [48.4, 51.6]) { const X = floor(x * 4), Z = 57 * 4, Y = gh[I(floor(x + 1), 58)] * 4; f.box(X, Y + 2, Z, X + 11, Y + 13, Z + 10, M.SHUTG); f.box(X - 1, Y + 13, Z - 1, X + 12, Y + 15, Z + 11, M.DGREEN); for (const a of [1, 9]) for (const b of [1, 8]) f.box(X + a, Y, Z + b, X + a + 1, Y + 2, Z + b + 1, M.EYE); }
    // edges of the steps: flat stones, worn in the middle
    for (let k = 0; k < 11; k++) { const z = 135 + k * 2; for (let x = 82; x < 87; x++) if (h2(x, k) > .4) f.box(x * 4, (90 + k + 1) * 4 - 1, z * 4 + 4, x * 4 + 1, (90 + k + 1) * 4, z * 4 + 8, M.JOINT); }
    // leaves of the trees: on the patch of earth, in the corners of the steps and along both sides of the way
    for (let z = 112; z < 206; z++) for (let x = 24; x < 104; x++) { const i = I(x, z); if (lock[i] < 1 || lock[i] > 3) continue; const at = (a, b) => inb(x + a, z + b) && lock[I(x + a, z + b)] === 7, e = at(1, 0), w = at(-1, 0), s = at(0, 1), t = at(0, -1), n = (e || w || s || t ? n2(x * .13, z * .13) * 5 + h2(x, z + 5) : lock[i] === 1 ? n2(x * .13, z * .13) * 2 : 0) | 0, in4 = (r, far, near) => far ? 3 - (r * r * 4 | 0) : near ? r * r * 4 | 0 : r * 4 | 0; // the wind has swept them to the foot of the walls
      for (let k = 0; k < n; k++) { const X = x * 4 + in4(h2(x + k * 7, z), e, w), Z = z * 4 + in4(h2(x, z + k * 7), s, t); if (!f.get(X, gh[i] * 4, Z)) f.box(X, gh[i] * 4, Z, X + 1, gh[i] * 4 + 1, Z + 1, [E.LITTER, E.LITTER, M.EARTH, M.EARTH, E.LICHO, E.LITTER, M.LEAFGO][h2(X, Z) * 7 | 0]); } }
    greenGate(c, T, S);
  });
  // the wall with the green gate, for the player
  for (let x = 126; x < 136; x++) for (let z = 88; z < 90; z++) { const i = I(x, z); for (let v = gh[i]; v < 82; v++) set(x, v, z, E.BLANK); lock[i] = 7; gh[i] = c.gf[i] = 82; }
  void inb; void UP; void S;
}
// The walls beside the way are as low as the real ones, and from a slope somebody with a run-up could jump on them and leave the way. So posts that nobody sees stand on every wall
// beside it (stampProps in player.js gives a lamp nine voxels to bump into). They come after everything else was drawn, so no lamp appears.
export function guard({ I, lock, gh, props }) {
  for (let z = 44; z < 400; z++) for (let x = 6; x < 360; x++) { const i = I(x, z); if (lock[i] !== 7) continue; let foot = 1e9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const j = I(x + a, z + b); if (lock[j] > 0 && lock[j] < 4) foot = Math.min(foot, gh[j]); } if (gh[i] < foot + 14) props.push({ t: 'lamp', x, y: gh[i], z }); }
}
// A gate of old green boards between two pillars with points, under a little roof of tiles. Behind it stands the grey house.
function greenGate(c, T, S) {
  const F = T.wall('n', 126, 71, 88, 136, 90), L = F.L, y0 = 4; for (let u = 0; u < L; u++) for (let v = 0; v < 44; v++) F.dot(u, v, 0, S.STYLE.tall(u, v, 44, 8));
  F.box(6, y0, 0, 34, 34, 3, 0); for (let u = 6; u < 34; u++) for (let v = y0; v < 34; v++) { const leaf = u === 6 || u === 33 || u === 19 || u === 20, rail = v === y0 || v === 33 || v === 18 || v === 12; F.dot(u, v, 3, leaf || rail ? M.SHUTG : (u % 4 === 0 ? M.DGREEN : c.h2(u, v >> 2) > .8 ? E.TILEG : E.OLDGREEN)); if (leaf || rail) F.dot(u, v, 2, M.SHUTG); } F.box(18, 17, 1, 19, 19, 2, M.IRON);
  for (const u of [1, 34]) { F.box(u, 0, -2, u + 5, 42, 1, E.GRAN2); for (let v = 5; v < 42; v += 7) F.box(u, v, -2, u + 5, v + 1, -1, E.GRAN3); F.box(u - 1, 42, -3, u + 6, 44, 2, E.GRAN1); for (let k = 0; k < 6; k++) F.box(u + (k >> 1), 44 + k * 2, -2 + (k >> 1), u + 5 - (k >> 1), 46 + k * 2, 3 - (k >> 1), E.GRAN3); }
  for (let k = 0; k < 5; k++) for (let u = 5; u < 35; u++) { const m = u % 5 === 0 ? M.TILEU : [M.TILE1, M.TILE2, M.TILE3][(u / 5 + k * 2 | 0) % 3]; F.box(u, 35 + k, -4 + k, u + 1, 36 + k + (u % 5 === 2 ? 1 : 0), -2 + k, m); }
}
