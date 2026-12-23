// What stands where along the line to Sintra. Every place is given as [stop, voxels after it] and the distance from the track, right of it positive.
// Order: the places themselves, then fences, trees and masts, then whatever grows in between. Runs in a worker.
import { M } from './materials.js';
import { STREAMS, ROADW, LEVELS, SMALL } from './scape.js';

const { floor, round, abs, min, max, hypot, atan2, asin, sign, imul, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hash = (a, b, c = 0) => { let h = imul(a | 0, 374761393) + imul(b | 0, 668265263) + imul(c | 0, 1440662683) | 0; h = imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const BIN = 64, STRIDE = 7; // points of the line per bin; x y z yaw pitch scale radius of one thing

// Houses and landmarks: [name, stop, offset, distance of the front from the track, turn].
const HOUSES = [
  // Azenhas do Mar: a small house with two gables in the fields, farms further away
  ['gabled', 0, 262, -30], ['casa2', 0, 150, -62, .3], ['casa5', 0, 356, -96, -.4], ['casa0', 0, 470, -58, .2], ['villa1', 0, 560, -120, .5], ['casa3', 0, 640, -46],
  // Praia das Maçãs: houses on the left, the beach on the right
  ['praiaHip', 1, -196, -37], ['casa1', 1, -156, -36], ['chapel', 1, -112, -33], ['praiaFlat', 1, -72, -36], ['cafe', 1, -30, -35], ['praiaBlue', 1, 26, -36], ['praiaTall', 1, 68, -37], ['casa3', 1, 102, -36], ['villa0', 1, 142, -38], ['casa4', 1, 180, -40],
  ['praiaFlat', 1, -130, -86, .1], ['praiaTall', 1, -50, -88], ['villa2', 1, 8, -92], ['praiaHip', 1, 60, -90], ['villa3', 1, 120, -92, -.1], ['villa1', 1, -184, -92], ['casa5', 1, 330, -40, .2], ['casa0', 1, 372, 44],
  // Pinhal da Nazaré: garden houses under the pines
  ['villa2', 2, -120, -38], ['casa1', 2, -40, 46], ['villa0', 2, 44, -44], ['casa4', 2, 120, 48], ['villa3', 2, 206, -40], ['casa2', 2, 270, 46],
  // Banzão: tram yard and the cooperative cellar, the pink shop across the road
  ['casa5', 3, -168, 20], ['casa3', 3, -130, -36], ['yard', 3, -20, 15], ['winery', 3, 66, 16], ['winery', 3, -62, 66], ['rose', 3, -52, -36], ['villa1', 3, -8, -37], ['casa1', 3, 34, -36], ['casa4', 3, 70, -36], ['villa2', 3, 118, -38], ['casa0', 3, 134, 20],
  // the avenue with the Adega Regional
  ['adega', 4, -232, -34], ['casa2', 4, -186, 20], ['casa3', 4, -150, -36], ['rose', 4, -330, 22], ['casa5', 4, -290, 24],
  // Colares
  ['salmon', 4, -108, 22], ['tilehouse', 4, -70, -34], ['casa1', 4, -62, 20], ['colares', 4, -4, -11, 0], ['casa0', 4, 40, -36], ['villa0', 4, 74, -38], ['casa3', 4, 34, 22], ['villa2', 4, 78, 26], ['casa5', 4, 118, 22], ['tilehouse', 4, 126, -36], ['casa4', 4, 162, -36], ['villa3', 4, -30, 58], ['villa1', 4, 14, 74], ['casa1', 4, 60, 88], ['casa2', 4, 104, 76], ['villa0', 4, -84, 70], ['casa4', 4, 150, 64],
  // orchards on the way to Galamares
  ['casa5', 4, 300, -46], ['casa2', 4, 420, 44], ['villa1', 4, 520, -60, .2], ['casa3', 4, 660, 50], ['casa0', 4, 790, -52], ['casa1', 5, -470, 46], ['villa3', 5, -330, 46],
  ['galamares', 5, 2, -9, 0], ['villa1', 5, -72, 38], ['casa3', 5, -30, 38], ['villa0', 5, 46, 40], ['casa1', 5, 96, 38], ['villa2', 5, 70, -44], ['casa4', 5, 142, 38], ['casa5', 5, 300, -40, .1], ['villa3', 5, 420, 42], ['casa2', 6, 160, -42], ['casa3', 6, 330, -40],
  // Ribeira de Sintra: the old depot
  ['depotWall', 7, -106, 15], ['depotWall', 7, -46, 15], ['depot', 7, 20, 22], ['blackarch', 7, -58, -39], ['casa4', 7, -112, -40], ['villa1', 7, 70, -40], ['casa1', 7, 118, -38], ['casa5', 7, -4, -62], ['shed', 7, 90, 20], ['villa2', 7, 150, 34],
  ['villa3', 8, -110, -40], ['casa2', 8, 40, -40], ['villa0', 8, 150, -42], ['villa2', 8, -20, -44],
  // Sintra
  ['station', 9, 2, 11, 0], ['flats0', 9, -6, -36], ['flats1', 9, -66, -36], ['flats1', 9, 48, -36], ['villa2', 9, -120, -38], ['rose', 9, -160, -38], ['villa0', 9, -210, -38], ['villa3', 9, -70, 24], ['salmon', 9, -112, 24], ['tilehouse', 9, -156, 24], ['flats0', 9, 58, 26],
];
// Rows along the track: [stop, from, stop, to, distance, models, share of it that is there, gap in voxels]
const ROWS = [
  [0, 78, 0, 128, 11.5, ['low0']], [0, 60, 0, 120, -11, ['field0', 'field2', 'field1']], [0, 140, 0, 214, 10.5, ['canes0', 'canes1']], [0, 178, 0, 228, -10.5, ['canes0', 'canes1']], [0, 300, 0, 372, -10, ['field1', 'field0', 'field2']], [0, 430, 0, 520, -11, ['field2', 'field1']], [0, 520, 0, 566, 11, ['canes1', 'canes0']], [0, 600, 0, 672, -11, ['field0', 'field1']],
  [1, -330, 1, -210, -11, ['white0', 'white0', 'white1']], [1, -262, 1, 80, 9.2, ['kerbY']], [1, -210, 1, 190, -9.6, ['kerb']], [1, -196, 1, 40, 35.5, ['low0']], [1, 90, 1, 200, 9.4, ['kerb']],
  [1, 330, 1, 470, -10.5, ['white0', 'field1', 'white0', 'canes0']], [1, 380, 1, 520, 34.5, ['field0', 'field1']], [2, -100, 2, 60, -10.5, ['hedge1', 'white0', 'white0', 'field0']], [2, 90, 2, 310, 10, ['white0', 'white2', 'hedge0', 'field1']], [2, 110, 2, 240, -34.5, ['white0', 'hedge1']],
  [2, 380, 2, 470, -34.5, ['field0', 'field1']], [2, 520, 2, 640, 10, ['field2', 'field0', 'canes1']], [3, -190, 3, -60, 9.4, ['white2', 'white0', 'hedge0']], [3, -190, 3, 150, -10, ['kerb']],
  [3, 180, 4, -340, 10.5, ['white0', 'field0', 'hedge0']], [4, -170, 4, -80, 9, ['field0', 'field1', 'high1']], [4, -170, 4, -94, -34.5, ['field1', 'white0']], [4, 20, 4, 200, 9.2, ['hedge1', 'white0', 'hedge1', 'field1']], [4, 10, 4, 60, -11, ['kerb']],
  [4, 215, 4, 470, -9.6, ['field3', 'field1', 'field0', 'field3', 'hedge0']], [4, 280, 4, 560, 34.5, ['field1', 'field3', 'field0']], [4, 600, 4, 820, -10, ['field0', 'field1', 'canes0']], [5, -380, 5, -250, 34.5, ['field3', 'field1']], [5, -96, 5, -24, 35, ['white0', 'hedge0']], [5, 30, 5, 180, -9.4, ['field3', 'field1']], [5, 60, 5, 200, 35, ['field1', 'white0', 'hedge0']],
  [5, 230, 5, 420, -10, ['field0', 'field1']], [6, 60, 6, 190, 8.8, ['field3', 'field1']], [6, 230, 6, 400, -34.5, ['field1', 'field0']], [7, -170, 7, 60, -10.4, ['kerb']], [7, 120, 7, 190, 9.4, ['high0', 'high1']], [8, -300, 8, 60, -34.5, ['field1', 'field3']], [8, 90, 9, -290, -34.5, ['field1', 'field0', 'field3']],
  [9, -262, 9, 40, 9.4, ['hedge2']], [9, -262, 9, 40, -10.4, ['kerb']],
];
// Trees in rows: [stop, from, stop, to, distance, spacing, models]
const AVENUES = [
  [3, 176, 4, -176, -10.6, 23, ['plane0', 'plane1']], [3, 188, 4, -176, 11.4, 24, ['plane0', 'plane0', 'plane1']], [3, -30, 3, 150, -34.4, 26, ['plane1']], [4, -26, 4, 4, -30.5, 15, ['plane0']], [4, 60, 4, 200, -10.6, 27, ['plane1']],
  [4, 330, 4, 900, 10.4, 25, ['plane1', 'plane1', 'plane0']], [5, -380, 5, -20, 10.4, 21, ['plane1']], [5, 26, 5, 420, 10.4, 26, ['plane1', 'plane0']], [6, 150, 7, -180, -10.6, 24, ['plane1', 'plane0']], [7, 200, 9, -280, -10.4, 9.4, ['plane2']], [9, -262, 9, 44, -11, 21, ['plane0', 'plane1']], [9, -250, 9, -20, 12.6, 24, ['plane1']],
];
// Single things: [name, stop, offset, distance, turn, height over the ground]
const THINGS = [
  ['kiosk', 0, 236, -12], ['agave1', 0, 112, 15], ['agave0', 0, 126, 19], ['agave1', 0, 402, 17], ['agave0', 0, 410, 13], ['agave1', 0, 584, 18], ['agave1', 1, -128, -30], ['agave0', 1, -98, -29], ['potR', 1, -119, -31], ['potL', 1, -105, -31], ['heap', 1, 286, 15],
  ['board:PRAIA DAS MAÇÃS', 1, -22, -9], ['bench', 1, -26, -13], ['bench', 1, 12, -13], ['bin', 1, -18, -12.4], ['bin', 1, 36, -12.4], ['bench', 1, -30, 37.6, PI], ['bench', 1, -58, 37.6, PI], ['signPraia', 1, 74, -11.6],
  ['bathing', 1, -52, 62, PI], ['bathing', 1, -98, 64, PI], ['palm', 1, -140, -28], ['palm', 1, 92, -28], ['norfolk', 1, -86, -62],
  ['heap', 2, -20, 17], ['gate0', 2, -120, -34], ['gate1', 2, 44, -34.4], ['gate2', 2, 206, -34.4],
  ['board:BANZÃO', 3, -6, -9.2], ['bin', 3, 14, -11.8], ['signAdega', 3, 40, -11.6], ['heap', 3, -96, 16], ['crates', 3, 24, 12], ['crates', 3, 27, 13, .4], ['palm', 3, -100, -32], ['cross', 3, 158, 9.6],
  ['signAdega', 4, -196, -11.6], ['cross', 4, -166, -11.4], ['norfolk', 4, 34, -58], ['palm', 4, 56, -32], ['potR', 4, -18, -9.8], ['potL', 4, 12, -9.8], ['potB', 4, 16, -9.8], ['potR', 4, 22, 9.4], ['potL', 4, -12, 9.4], ['bench', 4, 22, -12.8], ['board:COLARES', 4, 6, 8.8], ['carW', 4, -46, -29], ['cypress', 4, 92, 16], ['cypress', 4, 100, 17],
  ['signGala', 5, -34, -9.4], ['board:GALAMARES', 5, 22, -8.8], ['bin', 5, -14, -9.6], ['cross', 5, 182, 9.4], ['bench', 5, 22, 12.4, PI],
  ['board:RIBEIRA DE SINTRA', 7, 10, -9.2], ['bin', 7, -20, -9.6], ['bench', 7, -30, 12.6], ['agave0', 7, -72, 13], ['bloom', 7, -100, -36], ['bloom', 7, 44, -36], ['heap', 7, 64, 14], ['board:MONTE SANTOS', 8, 0, -8.6], ['bench', 8, 10, -13],
  ['board:SINTRA', 9, 34, 9.2], ['signSintra', 9, -240, -11.6], ['bench', 9, -20, 12.4], ['bench', 9, -34, 12.4], ['bin', 9, -27, 12.2], ['potR', 9, 16, 12], ['potL', 9, -12, 12], ['bench', 9, -8, -13.4], ['bin', 9, 6, -12.4],
];
// Low plants for each kind of ground: [model, chance on a raster of 6 voxels, nearest and furthest distance, smallest and largest scale]
const PLANTS = {
  dry: [['dry0', .24, 6.6, 46, .8, 1.5], ['dry1', .13, 7.5, 46, .8, 1.4], ['grass1', .08, 7, 40, .8, 1.2], ['bloom1', .05, 7, 34, .8, 1.2], ['ice0', .05, 8, 30, .9, 1.5], ['ice1', .05, 8, 30, .9, 1.5], ['stones0', .03, 8, 40, .8, 1.5], ['fennel0', .02, 9, 30, .8, 1.2], ['bush0', .03, 12, 60, .7, 1.2], ['bush2', .02, 14, 60, .7, 1.1], ['cane1', .012, 11, 30, .8, 1.1], ['agave0', .006, 12, 40, .8, 1.2]],
  town: [['grass0', .05, 11, 60, .7, 1.1], ['bloom0', .03, 36, 70, .7, 1.1], ['bush1', .03, 38, 80, .7, 1.1], ['bloom', .012, 38, 80, .7, 1], ['bush3', .02, 40, 90, .8, 1.2]],
  field: [['grass0', .2, 6.8, 46, .8, 1.4], ['grass1', .16, 7, 44, .8, 1.4], ['bloom0', .06, 7, 40, .8, 1.2], ['dry0', .06, 7, 40, .8, 1.3], ['fennel1', .035, 8, 30, .8, 1.3], ['bush1', .03, 11, 60, .7, 1.2], ['bush3', .02, 12, 60, .7, 1.2], ['cane0', .012, 11, 40, .8, 1.1], ['damp0', .06, 7, 40, .8, 1.2]],
  pine: [['needles0', .26, 6.4, 46, .9, 1.5], ['dry0', .08, 7, 40, .8, 1.2], ['bush0', .06, 9, 60, .7, 1.2], ['bush2', .04, 10, 60, .7, 1.1], ['grass0', .05, 7, 40, .7, 1.1], ['fern0', .03, 9, 40, .8, 1.1], ['stones0', .02, 8, 40, .7, 1.2]],
  vine: [['dry0', .12, 6.8, 40, .8, 1.3], ['grass0', .12, 6.8, 40, .8, 1.3], ['bloom1', .05, 7, 34, .8, 1.2], ['fennel0', .025, 8, 24, .8, 1.2], ['cane0', .01, 34, 60, .9, 1.1]],
  wood: [['fern0', .2, 6.8, 40, .8, 1.5], ['fern1', .2, 6.8, 40, .8, 1.5], ['leaves0', .24, 1, 40, .9, 1.5], ['damp0', .14, 7, 40, .8, 1.4], ['bush3', .07, 9.5, 60, .7, 1.3], ['stones1', .04, 7.5, 34, .8, 1.5], ['grass0', .06, 7, 30, .8, 1.2]],
};
// Trees for each kind of ground on a raster of 15 voxels: [models, chance, nearest distance]
const WOODS = { dry: [['pine1', 'pine0', 'bush2'], .07, 62], town: [['wood1', 'plane1', 'pine2', 'palm', 'wood0', 'bloom'], .2, 62], field: [['fruit0', 'fruit1', 'fruit0', 'wood1'], .2, 13], pine: [['pine0', 'pine1', 'pine2', 'pine0', 'pine1'], .42, 12], vine: [['fruit0', 'pine2', 'wood1'], .06, 60], wood: [['wood0', 'wood1', 'wood0', 'wood1', 'plane1'], .62, 13] };

// size: [half width, half depth, radius, height] of every model. Returns all things sorted by their bin along the line.
export function places(sv, size, small) {
  const names = [], ids = new Map(), out = [], n = sv.n, step = 4, taken = new Map(), key = (x, z) => (x >> 2) * 65536 + (z >> 2), levels = small ? SMALL : LEVELS;
  const id = name => { let k = ids.get(name); if (k === undefined) { if (!size[name]) throw new Error('no model ' + name); ids.set(name, k = names.length); names.push(name); } return k; };
  const dirs = i => { const a = clamp(i - 3, 0, n - 7), b = a + 6, l = hypot(sv.x[b] - sv.x[a], sv.z[b] - sv.z[a]) || 1; return [(sv.x[b] - sv.x[a]) / l, (sv.z[b] - sv.z[a]) / l]; }; // direction of travel
  const spot = (i, d) => { const k = clamp(floor(i), 0, n - 2), f = i - k, [tx, tz] = dirs(k), x = sv.x[k] + (sv.x[k + 1] - sv.x[k]) * f, z = sv.z[k] + (sv.z[k + 1] - sv.z[k]) * f; return { x: x - tz * d, z: z + tx * d, tx, tz, y: sv.y[k] + (sv.y[k + 1] - sv.y[k]) * f }; };
  const ground = (x, z) => { const o = sv.near(x, z), h = sv.height(x, z, o); let c = levels[levels.length - 1].c; for (const l of levels) if (o.a < l.r) { c = l.c; break; } return max(1, round(h / c)) * c; };
  const add = (name, i, x, y, z, yaw, pitch = 0, sc = 1) => { out.push([clamp(floor(i / BIN), 0, floor(n / BIN)), id(name), x, y, z, yaw, pitch, sc, size[name][2] * sc]); };
  const free = (x, z, r) => { for (let b = z - r; b <= z + r + 3; b += 4) for (let a = x - r; a <= x + r + 3; a += 4) if (taken.has(key(a, b))) return false; return true; };
  const village = (x, z) => x > -2 && x < 516 && z > -2 && z < 642;
  const face = (p, d, turn = 0) => atan2(p.tz * sign(d), -p.tx * sign(d)) + turn; // the front looks at the track
  // houses, with their ground taken
  for (const [name, k, off, d, turn = 0] of HOUSES) { const [w, dep, r] = size[name], i = sv.stops[k].s + off, D = d + sign(d) * (dep - 1.5), p = spot(i, D); if (village(p.x, p.z)) continue; const yaw = face(p, d, turn), c = Math.cos(yaw), s = Math.sin(yaw); let hit = false; const cells = []; for (let b = -dep; b <= dep; b += 3) for (let a = -w; a <= w; a += 3) { const x = p.x + a * c + b * s, z = p.z - a * s + b * c, o = sv.near(x, z); cells.push(key(x, z)); if (taken.has(key(x, z)) || o.a < 8) hit = true; } if (hit) { (sv.lost ||= []).push(name + ' ' + k + ' ' + off); continue; } for (const q of cells) taken.set(q, 1); const f = spot(i, d); add(name, i, p.x, ground(f.x, f.z), p.z, yaw); }
  const thing = (name, k, off, d, turn = 0, up = 0, sc = 1) => { const i = sv.stops[k].s + off, p = spot(i, d); if (village(p.x, p.z)) return; add(name, i, p.x, ground(p.x, p.z) + up, p.z, face(p, d, turn), 0, sc); const r = min(6, size[name][0]); for (let b = -r; b <= r; b += 3) for (let a = -r; a <= r; a += 3) taken.set(key(p.x + a, p.z + b), 1); };
  for (const t of THINGS) thing(...t);
  // pieces of a wall or kerb, end to end along a line beside the track
  const run = (i0, i1, d, f, gap) => { let i = i0, k = 0; while (i < i1) { const a = spot(i, d); let j = i + gap * .5, b = spot(j, d); while (hypot(b.x - a.x, b.z - a.z) < gap && j < i1 + gap * 2) { j += .25; b = spot(j, d); } f(a, b, (i + j) / 2, k++); i = j; } };
  for (const [k0, a, k1, b, d, list, share = 1] of ROWS) { let part = 0, left = 0; run(sv.stops[k0].s + a, sv.stops[k1].s + b, d, (p, q, i, k) => { if (left-- <= 0) { part++; left = 3 + (hash(part, k0, d) * 3 | 0); } const x = (p.x + q.x) / 2, z = (p.z + q.z) / 2, name = list[(part + (hash(part, d, 5) * 2 | 0)) % list.length], kerb = name.startsWith('kerb'), rc = sv.roadC[round(i)]; if (village(x, z) || hash(k, d, 3) > share || (!kerb && !free(x, z, 1)) || (abs(d - rc) < ROADW + .5) || sv.water(round(i), abs(d)) && abs(i - sv.water(round(i), abs(d)).s) < 30) return; const h0 = ground(p.x, p.z), h1 = ground(q.x, q.z), y = kerb ? (p.y + q.y) / 2 - 1.35 : abs(d) < 14 ? (h0 + h1) / 2 - .1 : min(h0, h1);
    add(name, i, x, y, z, atan2(-(q.z - p.z), q.x - p.x) + (d > 0 ? PI : 0)); if (!kerb) { taken.set(key(x, z), 1); taken.set(key((x + p.x) / 2, (z + p.z) / 2), 1); taken.set(key((x + q.x) / 2, (z + q.z) / 2), 1); } }, 11.9); }
  // rows of planes
  for (const [k0, a, k1, b, d, gap, list] of AVENUES) { let k = 0; for (let i = sv.stops[k0].s + a; i < sv.stops[k1].s + b; i += gap, k++) { const j = i + (hash(k, d, 1) - .5) * gap * .25, D = d + (hash(k, d, 2) - .5) * .9, p = spot(j, D); if (abs(D - sv.roadC[round(j)]) < ROADW + .6 || !free(p.x, p.z, 1) || sv.near(p.x, p.z).a < 8.4 || STREAMS.some(([q, o]) => abs(j - sv.stops[q].s - o) < 22)) continue; add(list[hash(k, d, 4) * list.length | 0], j, p.x, ground(p.x, p.z), p.z, list[0] === 'plane2' ? face(p, d, (hash(k, 3) - .5) * .5) : hash(k, d, 5) * 6.28, 0, .9 + hash(k, d, 6) * .25); taken.set(key(p.x, p.z), 1); } }
  // the track: rails, ballast or cobbles, masts and wire
  const street = [[1, -205, 1, 100], [3, -120, 3, 160], [4, -60, 4, 40], [5, -30, 5, 34], [7, -150, 7, 90], [9, -262, 9, 60]].map(([a, b, c, d]) => [sv.stops[a].s + b, sv.stops[c].s + d]);
  const seg = (i, L) => { const a = spot(i, 0), b = spot(i + L, 0), l = hypot(b.x - a.x, b.z - a.z) || 1; return [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, atan2(b.x - a.x, b.z - a.z), -asin((b.y - a.y) / hypot(l, b.y - a.y))]; }, first = sv.inside - 2;
  for (let i = first, k = 0; i + step < n; i += step, k++) { const [x, y, z, ry, rx] = seg(i, step), rc = abs(sv.roadC[round(i)]); add(rc < ROADW + 6 ? 'bedX' : street.some(q => i > q[0] && i < q[1]) ? 'bedC' + (k & 1) : 'bed' + (hash(k, 1) * 3 | 0), i, x, y, z, ry, rx); add('rails', i, x, y, z, ry, rx); }
  for (const [k, o, deep] of STREAMS) { const i = sv.stops[k].s + o, [x, y, z, ry, rx] = seg(i - 4, 8); add(deep > 14 ? 'bridge1' : 'bridge0', i, x, y, z, ry, rx); const rc = sv.roadC[round(i)], p = spot(i, rc); add('bridgeR', i, p.x, round(y - 1), p.z, ry, 0); }
  const right = i => { const s = k => sv.stops[k].s; return (i > s(4) - 60 && i < s(4) + 210) || (i > s(7) + 170 && i < s(9) - 270) || (i > s(5) - 60 && i < s(5) + 60) ? 1 : -1; };
  let last = null; for (let i = first + 26; i < n - 4; i += 38) { const e = right(i), p = spot(i, e * 7.5), c = spot(i, 0); add('mastS', i, p.x, c.y - .9, p.z, atan2(e > 0 ? p.tx : -p.tx, e > 0 ? p.tz : -p.tz)); if (last !== null) for (let k = 0; k < 4; k++) { const [x, y, z, ry, rx] = seg(last + k * 9.5, 9.5); add('wire', last + k * 9.5, x, y + 17.4, z, ry, rx); } last = i; }
  // a second row of wooden poles with its cables, on the other side
  let pole = null; for (let i = first + 60, k = 0; i < n - 60; i += 52, k++) { const e = -right(i), rc = sv.roadC[round(i)], D = e * (sign(rc) === e && abs(rc) < 30 ? 33.6 : 12.6), p = spot(i, D), zn = sv.zone(round(i)).g; if (!free(p.x, p.z, 0) || village(p.x, p.z) || sv.water(round(i), 9) && abs(i - sv.water(round(i), 9).s) < 26) { pole = null; continue; } const y = ground(p.x, p.z); add((zn === 'wood' || zn === 'field') && hash(k, 8) > .45 ? 'poleC' : 'poleW', i, p.x, y, p.z, atan2(p.tx, p.tz)); taken.set(key(p.x, p.z), 1); if (pole && pole.e === D) for (const q of [-1.9, 1.9]) { const a = [pole.x - p.tz * q, pole.y + 25, pole.z + p.tx * q], b = [p.x - p.tz * q, y + 25, p.z + p.tx * q], parts = 6; for (let s = 0; s < parts; s++) { const w = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * 2.4, a[2] + (b[2] - a[2]) * t], u = w(s / parts), v = w((s + 1) / parts), l = hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]); add('wire', i - 26, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2, atan2(v[0] - u[0], v[2] - u[2]), -asin((v[1] - u[1]) / l), l / 9.5 * 1.02); } } pole = { x: p.x, y, z: p.z, e: D }; }
  // road furniture: lamps, cars at the kerb, posts at Ribeira, sunshades on the beach
  for (const [k0, a, b, d, gap] of [[1, -200, 200, 34, 44], [3, -180, 160, -34, 46], [4, -160, 200, -33.6, 48], [5, -60, 120, 34, 46], [7, -160, 160, -34, 44], [9, -260, 60, -34, 42]]) for (let o = a; o < b; o += gap) { const p = spot(sv.stops[k0].s + o, d); if (free(p.x, p.z, 1)) thing('lamp', k0, o, d); }
  const cars = ['carR', 'carB', 'carW', 'carY', 'carW']; for (const [k0, a, b, d] of [[1, -180, 190, 29], [1, -190, 170, -27], [2, -80, 200, -29], [3, -150, 150, -29], [4, -160, 180, -29], [5, -60, 160, 29], [7, -140, 150, -29], [9, -250, 60, -29]]) for (let o = a, k = 0; o < b; o += 17, k++) if (hash(k, k0, d) > .55) thing(cars[hash(k, d, 9) * 5 | 0], k0, o, d, PI / 2 + (hash(k, 6) > .5 ? PI : 0));
  for (let o = -118; o < 40; o += 6) thing('post', 7, o, -9.4);
  for (let k = 0; k < 90; k++) { const o = -150 + hash(k, 1, 7) * 210, d = 50 + hash(k, 2, 7) * 34, p = spot(sv.stops[1].s + o, d), y = ground(p.x, p.z); if (y < 16 || y > 27 || !free(p.x, p.z, 3)) continue; thing(k % 3 ? 'shadeY' : k % 2 ? 'shadeB' : 'shadeR', 1, o, d, hash(k, 4) * 6); const q = spot(sv.stops[1].s + o + 3, d); add('lounger', sv.stops[1].s + o, q.x, ground(q.x, q.z), q.z, face(q, -1, hash(k, 9) * .6)); }
  // rows of vines on the open fields
  for (const [k0, a, k1, b, d0, d1] of [[2, 340, 3, -200, 14, 66], [2, 360, 3, -230, -88, -40], [1, 480, 2, -140, -72, -40], [0, 380, 0, 450, -56, -18], [5, 200, 5, 330, -60, -16]]) for (let d = d0; d < d1; d += 8.5) run(sv.stops[k0].s + a, sv.stops[k1].s + b, d, (p, q, i, k) => { const x = (p.x + q.x) / 2, z = (p.z + q.z) / 2; if (hash(k, d, 2) < .06 || !free(x, z, 3) || abs(sv.near(x, z).i - i) > 14 || sv.near(x, z).a < abs(d) - 2) return; add(k + round(d) & 1 ? 'vine0' : 'vine1', i, x, min(ground(p.x, p.z), ground(q.x, q.z)), z, atan2(-(q.z - p.z), q.x - p.x)); for (const t of [.2, .5, .8]) taken.set(key(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t), 1); }, 11.6);
  // canes at the streams, ferns under the bridge
  for (const [k, o] of STREAMS) for (let q = 0; q < 46; q++) { const d = (hash(q, k, 1) - .5) * 130, i = sv.stops[k].s + o + (hash(q, k, 2) - .5) * 34, p = spot(i, d); if (abs(d) < 10 || abs(d - sv.roadC[round(i)]) < 12 || !free(p.x, p.z, 1)) continue; const y = ground(p.x, p.z); add(k === 6 ? (q % 3 ? 'fern0' : 'bush3') : q % 2 ? 'cane0' : 'cane1', i, p.x, y, p.z, q, 0, .8 + hash(q, 5) * .4); }
  // trees, then low plants, on rasters along the track; a place belongs to the point of the line that is nearest to it
  const scatter = (cell, reach, f) => { for (let i = first; i < n - 2; i += cell) for (let d = -reach; d < reach; d += cell) { const k = round(i), a = i + hash(k, d, 11) * cell, e = d + hash(k, d, 12) * cell, p = spot(min(n - 2, a), e), o = sv.near(p.x, p.z); if (abs(o.i - a) > cell || village(p.x, p.z)) continue; f(p, o, hash(k, d, 13), hash(k, d, 14), hash(k, d, 15), a); } };
  const reach = small ? 170 : 330; scatter(15, reach, (p, o, r, q, t, i) => { const zn = sv.zone(o.i), a = o.a, [list, chance, near] = WOODS[zn.g], far = a > 130, wild = far || (zn.g === 'field' && a > 58), l = wild ? (zn.g === 'dry' ? WOODS.dry[0] : zn.g === 'pine' || zn.g === 'vine' ? ['pine0', 'pine1', 'wood1', 'bush2'] : WOODS.wood[0]) : list, c = wild ? (zn.g === 'dry' ? .05 : .26 * (.4 + 1.2 * hash(p.x / 90, p.z / 90, 3))) : chance; if (r > c || a < near) return; const y = sv.height(p.x, p.z, o); if (y < 27) return; const name = l[q * l.length | 0], w = min(5, size[name][0] * .5); if (abs(o.d - sv.roadC[o.i]) < ROADW + 3 && a < 230 || !free(p.x, p.z, name.startsWith('fruit') ? 3 : a < 60 ? w : 2) || sv.water(o.i, a) && abs(o.i - sv.water(o.i, a).s) < 16) return; add(name, i, p.x, ground(p.x, p.z), p.z, t * 6.28, 0, .8 + hash(o.i, a, 5) * .45); if (a < 80) taken.set(key(p.x, p.z), 1); });
  scatter(small ? 8 : 6, small ? 34 : 60, (p, o, r, q, t, i) => { const zn = sv.zone(o.i), a = o.a; let c = 0; for (const [name, share, d0, d1, s0, s1] of PLANTS[zn.g]) { c += share; if (r > c) continue; if (a < d0 || a > d1 || (a > 40 && q > .5) || abs(o.d - sv.roadC[o.i]) < ROADW + 2 || !free(p.x, p.z, 0)) return; const w = sv.water(o.i, a), y = sv.height(p.x, p.z, o); if (y < 28 || w && y < sv.y[o.i] - w.deep + 1.5 || (w && a < 7 && abs(o.i - w.s) < 28)) return; add(name, i, p.x, ground(p.x, p.z) - .05, p.z, t * 6.28, 0, s0 + (s1 - s0) * q); return; } });
  // leaves between the rails under the planes
  for (const [k0, a, k1, b] of [[3, 180, 4, -180], [5, -380, 5, -20], [7, 200, 9, -20]]) for (let i = sv.stops[k0].s + a, k = 0; i < sv.stops[k1].s + b; i += 5, k++) if (hash(k, 77) > .35) { const p = spot(i, (hash(k, 78) - .5) * 9), d = abs((hash(k, 78) - .5) * 9); add('leaves0', i, p.x, p.y - (d > 3 ? .45 : .02), p.z, hash(k, 79) * 6.28, 0, .8 + hash(k, 80) * .5); }
  out.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const bins = floor(n / BIN) + 2, start = new Uint32Array(bins + 1), m = new Uint16Array(out.length), f = new Float32Array(out.length * STRIDE); out.forEach((o, k) => { start[o[0] + 1]++; m[k] = o[1]; for (let q = 0; q < STRIDE; q++) f[k * STRIDE + q] = o[q + 2]; }); for (let k = 0; k < bins; k++) start[k + 1] += start[k]; return { names, start, m, f, count: out.length, lost: sv.lost || [] };
}
