// World generator of Estefânia: the last tram stop at Vila Alda, the museum, the street without cars and the road to the railway station, as a grid of its own.
// Pure code, no DOM, as sintra.js: it runs in a worker, in the page, and in Node for the checks. The numbers are in estefaniaplan.js.
import { CASTLE } from './serra.js';
import { M, SOLID } from './materials.js';
import { SEA, heights, rng, h2, h3, n2, n3, fbm, clamp, mix, sstep, curve, inPoly } from './world.js';
import { W, H, D, HILL, PADS, ROADS, WAYS, ENDS, STATION, rise } from './estefaniaplan.js';
import { hills as oldHills } from './sintra.js';
import * as old from './sintraplan.js';
import { Fine } from './fine.js';
import { furnish } from './pieces.js';
import { buildEstefania } from './estefaniatown.js';
import { plantEstefania } from './estefaniagreen.js';

const { floor, round, hypot, abs, max, min, sin, PI } = Math;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Vila Alda', t: 'Where the rails of the tram end', x: 338, z: 92, r: 26 },
  { n: 'MU.SA', t: 'The old casino, full of pictures', x: 364, z: 176, r: 30 },
  { n: 'Praça Dr. Francisco Sá Carneiro', t: 'The square of the theatre', x: 246, z: 214, r: 32 },
  { n: 'Avenida Heliodoro Salgado', t: 'Shops, cafés and no cars', x: 392, z: 320, r: 60 },
  { n: 'Largo Afonso de Albuquerque', t: 'The highest point of the way', x: 400, z: 432, r: 20 },
  { n: 'Jardim da Correnteza', t: 'Black and white waves above the valley', x: 316, z: 532, r: 44 },
  { n: 'Avenida Dr. Miguel Bombarda', t: 'The railway behind the white wall', x: 388, z: 590, r: 30 },
];

// Yields [progress 0-1, label], then returns the world. `open` names the passages that are open (atlas.js): without `station` the street is closed before the railway station.
// `ground` gets the ground before anything stands on it: the tram ride needs it first (towncut.js).
export function* generateEstefania(open = [], ground) {
  const ends = open.includes('station') ? ENDS : [...ENDS, ['works', ...STATION.gate]];
  const vox = new Uint8Array(W * H * D), N = W * D, R = rng(19040331);
  const gh = new Float32Array(N), gf = new Float32Array(N), gm = new Uint8Array(N), gs = new Uint8Array(N), lock = new Uint8Array(N), sd = new Float32Array(N).fill(-999), warp = new Float32Array(N);
  const I = (x, z) => z * W + x, inb = (x, z) => x >= 0 && z >= 0 && x < W && z < D;
  const set = (x, y, z, m) => { if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) vox[(z * W + x) * H + y] = m; }, get = (x, y, z) => x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H ? vox[(z * W + x) * H + y] : 0;
  const col = (x, z, a, b, m) => { if (inb(x, z)) { a = max(0, a); b = min(H, b); if (b > a) { const i = I(x, z) * H; vox.fill(m, i + a, i + b); } } }, box = (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) col(x, z, y0, y1, m); };
  const topOf = (x, z) => { if (!inb(x, z)) return 0; const i = I(x, z) * H; for (let y = H - 1; y >= 0; y--) if (SOLID[vox[i + y]]) return y + 1; return 0; }, pick = a => a[R() * a.length | 0], ri = (a, b) => a + (R() * (b - a + 1) | 0);
  yield [.02, 'Raising the hills'];

  // --- 1. flat places and streets, then the free ground, which hangs between them like a cloth ---
  const G = 8, gw = W / G + 1, gd = D / G + 1, base = new Float32Array(gw * gd); for (let j = 0; j < gd; j++) for (let i = 0; i < gw; i++) { let s = 0, t = 0; for (const p of HILL) { const w = ((p[0] - i * G) ** 2 + (p[1] - j * G) ** 2 + 60) ** -1.6; s += w * p[2]; t += w; } base[j * gw + i] = s / t; }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const a = x / G, c = z / G, i = min(gw - 2, a | 0), j = min(gd - 2, c | 0), k = j * gw + i; gh[I(x, z)] = mix(mix(base[k], base[k + 1], a - i), mix(base[k + gw], base[k + gw + 1], a - i), c - j); warp[I(x, z)] = (n2(x * .02, z * .02) - .5) * 14; }
  const want = Float32Array.from(gh), rail = new Uint16Array(N), road = new Float32Array(N).fill(99); // `rail`: which small voxels of a column carry a tram rail. `road`: how far a place is from the middle of the tram track
  // streets first, then the squares over them, and the tram over everything
  const lay = r => { const best = new Map(); for (const q of curve(r.p, .5)) for (let z = floor(q[1] - r.r); z <= q[1] + r.r; z++) for (let x = floor(q[0] - r.r); x <= q[0] + r.r; x++) { if (!inb(x, z)) continue; const d = hypot(x + .5 - q[0], z + .5 - q[1]); if (d > r.r) continue; const i = I(x, z), b = best.get(i); if (!b || d < b[0]) best.set(i, [d, q[2]]); }
    for (const [i, [d, y]] of best) { const e = r.r - d, big = r.r > 7, x = i % W; gh[i] = round(y); gf[i] = r.kind === 'stairs' ? round(y) : y; gm[i] = r.kind === 'track' ? (x > 318 ? M.COBBLE : M.PATH) : r.kind === 'stairs' ? (e < .5 ? M.CAP : M.STEP) : e < (big ? 0 : 1.7) ? M.COBBLE : e < (big ? .8 : 2.5) ? M.CURB : M.ASPHALT; gs[i] = M[r.side]; lock[i] = r.kind === 'stairs' ? 3 : 2; if (r.tram) road[i] = d; } };
  for (const r of ROADS) if (r.kind === 'road') lay(r);
  for (const p of PADS) { const xs = p.p.map(q => q[0]), zs = p.p.map(q => q[1]); for (let z = max(0, min(...zs)); z <= max(...zs) && z < D; z++) for (let x = max(0, min(...xs)); x <= max(...xs) && x < W; x++) if (inPoly(p.p, x + .5, z + .5)) { const i = I(x, z), y = p.y === rise ? rise(z + .5) : p.y; if (p.y === rise && !p.over && lock[i] === 2 && gm[i] === M.ASPHALT && p.top !== 'ASPHALT') { gf[i] = y; gh[i] = round(y); continue; } gh[i] = round(y); gf[i] = y; gm[i] = M[p.top]; gs[i] = M[p.side]; lock[i] = p.y === rise ? 2 : 1; } }
  for (const r of ROADS) if (r.kind !== 'road') lay(r);
  surfaces({ I, gm, lock, inb });
  { const line = tramLine(); for (let k = 0; k + 1 < line.length; k++) { const [x, z] = line[k], [u, v] = line[k + 1], l = hypot(u - x, v - z) || 1; for (const s of x > 318 ? [-1.7, -1.6, -1.5, -1.4, -1.3, 1.3, 1.4, 1.5, 1.6, 1.7] : [-1.62, 1.62]) { const X = floor((x - (v - z) / l * s) * 4), Z = floor((z + (u - x) / l * s) * 4); if (X >= 0 && Z >= 0 && X < W * 4 && Z < D * 4) rail[(Z >> 2) * W + (X >> 2)] |= 1 << (X & 3) + ((Z & 3) << 2); } } } // as far apart as the wheels of the tram. Between the white cobbles of the stop they have a groove for the wheel and are twice as wide, as in every paved street
  const strip = new Uint8Array(N); { const line = tramLine(.5); for (let k = 0; k + 1 < line.length; k++) { const [x, z] = line[k], [u, v] = line[k + 1], l = hypot(u - x, v - z) || 1; for (let s = -13; s < 9; s += .5) { const X = floor(x - (v - z) / l * s), Z = floor(z + (u - x) / l * s); if (inb(X, Z) && !lock[I(X, Z)]) strip[I(X, Z)] = s < 0 ? 1 : 2; } } } // gravel between the rails and the road, low plants on the other side
  for (let n = 0; n < 110; n++) for (let q = 0; q < 2; q++) for (let z = 0; z < D; z++) for (let x = (z + q) & 1; x < W; x += 2) { const i = I(x, z); if (lock[i]) continue; const a = (gh[x ? i - 1 : i] + gh[x < W - 1 ? i + 1 : i] + gh[z ? i - W : i] + gh[z < D - 1 ? i + W : i] + want[i] * .012) / 4.012; gh[i] += (a - gh[i]) * 1.6; }
  yield [.2, 'Raising the hills'];
  // how far every place is from the next street, square or house
  const far = new Float32Array(N); for (let i = 0; i < N; i++) far[i] = lock[i] ? 0 : 99; const near = () => { for (let i = 0; i < N; i++) if (lock[i]) far[i] = 0; for (let i = 0; i < N; i++) { const x = i % W; if (x) far[i] = min(far[i], far[i - 1] + 1); if (i >= W) far[i] = min(far[i], far[i - W] + 1, x ? far[i - W - 1] + 1.4 : 99, x < W - 1 ? far[i - W + 1] + 1.4 : 99); } for (let i = N - 1; i >= 0; i--) { const x = i % W; if (x < W - 1) far[i] = min(far[i], far[i + 1] + 1); if (i < N - W) far[i] = min(far[i], far[i + W] + 1, x < W - 1 ? far[i + W + 1] + 1.4 : 99, x ? far[i + W - 1] + 1.4 : 99); } }; near();
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = I(x, z); if (!lock[i]) gh[i] += (fbm(x * .05, z * .05, 3) - .5) * 6 * sstep(2, 16, far[i]); }
  for (let z = 512; z < 582; z++) for (let x = 230; x < 375; x++) { const i = I(x, z), d = hypot(max(0, 258 - x), max(0, z - 554)); if (!lock[i] && d < 28) gh[i] = min(gh[i], 44 + max(0, d - 8) * .7 + (n2(x * .1, z * .1) - .5) * 4); } // the garden stands on a high wall, as in reality

  // --- 2. earth and granite below ---
  const LAY = []; for (let y = 0; y < H + 40;) { const m = pick([M.BOULDER1, M.BOULDER2, M.BOULDER1, M.BOULDER3]); for (let k = ri(4, 11); k > 0; k--) LAY[y++] = m; }
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const i = I(x, z), o = i * H, g = clamp(round(gh[i]), 2, H - 2), wall = lock[i], at = y => LAY[clamp(round(y + warp[i]) + 10, 0, LAY.length - 1)];
      if (!wall) { gf[i] = gh[i]; const steep = x < W - 1 && z < D - 1 ? max(abs(gh[i + 1] - gh[i]), abs(gh[i + W] - gh[i])) : 0, a = n2(x * .06 + 9, z * .06), b = n2(x * .21, z * .21); gm[i] = strip[i] === 1 ? (b > .62 ? M.GRASSDRY : b < .3 ? M.PATHHI : M.PATH) : steep > 1.2 ? (b > .55 ? M.ICE1 : at(g)) : a > .66 ? M.GRASSDRY : a < .3 && b > .4 ? M.EARTH : M.GRASS; }
      gh[i] = g; for (let y = max(0, g - 70); y < g; y++) vox[o + y] = at(y); vox.fill(M.BOULDER2, o, o + max(0, g - 70));
      if (wall) { for (let y = max(0, g - 46); y < g - 1; y++) vox[o + y] = n2(x * .3 + y * .2, z * .3) > .7 ? M.STONE : gs[i]; } else if (g > 3) vox[o + g - 2] = vox[o + g - 3] = M.EARTH; vox[o + g - 1] = gm[i];
    }
    if (z % 160 === 159) yield [.2 + .16 * z / D, 'Stacking the granite'];
  }

  // --- 3. everything that was built or grows ---
  const fine = new Fine(W, H, D, vox), late = [], props = [], lamps = [], houses = [];
  const c = { fine, late, gf, warp, vox, W, H, D, SEA, I, inb, set, get, col, box, topOf, pick, ri, R, gh, gm, gs, lock, sd, ct: new Float32Array(N), cu: new Float32Array(N), road, rail, props, lamps, houses, n2, n3, h2, h3, fbm, clamp, mix, sstep, curve, inPoly, far, near, ROADS, PADS, ends };
  ground?.(c); yield [.4, 'Building the avenue']; yield* buildEstefania(c); near(); props.push({ t: 'model', ...CASTLE, x: CASTLE.x + OLD[0], y: CASTLE.y + 9, z: CASTLE.z + OLD[1], out: 1 }, { t: 'model', n: 'palaceFar', x: 309, y: 92, z: 958, r: .25, out: 1 }, ...[[292.5, 958], [307, 961.5]].map(([x, z]) => ({ t: 'model', n: 'coneFar', x, y: 102, z, r: -.26, out: 1 })), ...oldHouses()); yield [.7, 'Planting the plane trees']; yield* plantEstefania(c); late.push(() => { furnish(c); guard(c); });
  let t = 0; for (const f of late) { f(); if (++t % 8 === 0) yield [.8 + .18 * t / late.length, 'Carving windows and tiles']; }
  for (let i = 0; i < N; i++) if (abs(gf[i] - gh[i]) > .51) gf[i] = gh[i];
  const top = heights(N, H); for (let i = 0; i < N; i++) { const o = i * H; let y = H - 1; while (y > 0 && !SOLID[vox[o + y]]) y--; top[i] = y + 1; }
  return { W, H, D, SEA, vox, top, seaOk: new Uint8Array(N), coastDist: sd, props, lamps, houses, spots: [], gh, gf, gm, fine, warp, places: PLACES, lock, rail, smooth: 1, trails: [{ x: 427, z: 639, from: [427, 0, 600], half: 21, far: 90 }], roads: [...ROADS.filter(r => !r.tram), ...WAYS], ends, name: 'estefania', leafy: 1 };
}

// Where a run-up from something higher beside it, a stair or a meadow, would lead over a closing wall, posts that nobody sees stand on that wall: stampProps in player.js gives a lamp nine voxels to bump into.
// They come after everything was drawn, so no lamp appears. tools/jumps.mjs finds such places. [x0, z0, x1, z1]
const HIGHER = [[306, 84, 320, 88], [394, 6, 410, 12]];
function guard({ inb, I, lock, topOf, props }) { for (const [x0, z0, x1, z1] of HIGHER) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (inb(x, z) && lock[I(x, z)] === 7) for (const v of [0, 9]) props.push({ t: 'lamp', x, y: topOf(x, z) + v, z }); }

// What lies on the long street: pavements, kerbs, lanes, the cobbled strip between the lanes, crossings.
function surfaces({ I, gm, lock }) {
  const put = (x0, z0, x1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (lock[I(x, z)]) gm[I(x, z)] = M[m]; }, line = (x, z0, z1, m) => put(x, z0, x + 1, z1, m);
  // the avenue in front of the museum
  put(357, 122, 363, 219, 'COBBLE'); line(363, 122, 219, 'CURB'); put(377, 128, 382, 214, 'COBBLE'); line(376, 128, 214, 'CURB'); line(382, 128, 214, 'CURB'); put(376, 127, 383, 128, 'CURB'); put(376, 214, 383, 215, 'CURB');
  put(396, 122, 402, 235, 'COBBLE'); line(395, 122, 235, 'CURB'); put(357, 218, 363, 219, 'CURB'); put(357, 230, 380, 231, 'CURB');
  // the square of the theatre: bands of pale stone cross its cobbles
  for (let z = 196; z < 224; z++) for (let x = 197; x < 296; x++) if (gm[I(x, z)] === M.COBBLE && lock[I(x, z)] === 1) { const a = (x + z * 1.6) % 26, b = (x - z * 1.6 + 520) % 26; if (a < 1.3 || b < 1.3 || z === 223) gm[I(x, z)] = M.CALC; }
  put(276, 132, 277, 196, 'CURB'); put(289, 134, 290, 219, 'CURB'); for (let z = 170; z < 182; z++) for (const x of [364, 366, 368, 370, 372, 374, 384, 386, 388, 390, 392, 394]) if (x !== 394) put(x, z, x + 1, z + 1, 'LINE');
  // the square: an oval island, a pavement in front of the houses
  for (let z = 56; z < 104; z++) for (let x = 364; x < 394; x++) { const d = hypot((x + .5 - 379) / 11, (z + .5 - 80) / 22); if (d < 1) gm[I(x, z)] = d > .9 ? M.CURB : M.COBBLE; }
  for (const [a, b] of [[28, 50], [60, 108]]) { put(397, a, 402, b, 'COBBLE'); line(396, a, b, 'CURB'); }
  // street without cars: grey strips along the houses
  put(380, 250, 383, 420, 'PAVE'); put(401, 250, 404, 420, 'PAVE');
  // the street behind the row
  put(265, 474, 350, 484, 'ASPHALT'); put(265, 484, 273, 502, 'ASPHALT'); line(264, 474, 502, 'CURB'); put(264, 473, 350, 474, 'CURB'); put(273, 484, 350, 485, 'CURB'); line(273, 485, 502, 'CURB');
  // the road to the station
  put(380, 447, 385, 486, 'COBBLE'); line(385, 447, 486, 'CURB'); put(376, 486, 382, 504, 'COBBLE'); line(382, 486, 504, 'CURB'); put(376, 512, 382, 640, 'COBBLE'); line(382, 512, 640, 'CURB'); put(399, 447, 402, 640, 'COBBLE'); line(398, 447, 640, 'CURB');
}
// The middle of the track, evenly spaced, as [x, z, y].
export function tramLine(step = .25) { return curve(ROADS.find(r => r.tram).p, step); }

// The land around the grid. In the south-west lies the old town with the wooded ridge of the castle behind it, in the north-west the plain and the sea.
// The south is the country of sintra.js, moved by the place of its box, so that the castle and the palace stand where they stand there. Inside that box the ground follows the streets, squares and heights of its plan: the old town on its hill, and before it the deep green valley.
const OLD = [258, 635]; let ground = null;
function oldGround(x, z) {
  const S = 16, N = old.W / S + 1, K = old.D / S + 1;
  if (!ground) { const P = [...old.HILL, ...old.PADS.flatMap(q => [...q.p, q.p.reduce((s, v) => [s[0] + v[0] / q.p.length, s[1] + v[1] / q.p.length], [0, 0])].map(([a, b]) => [a, b, q.y])), ...old.ROADS.flatMap(r => curve(r.p, 12).map(([a, b, y]) => [a, b, y])), ...old.HOUSES.map(h => [h.x + h.w / 2, h.z + h.d / 2, h.y])]; ground = new Float32Array(N * K); for (let b = 0; b < K; b++) for (let a = 0; a < N; a++) { let s = 0, w = 0; for (const [u, v, y] of P) { const k = 1 / ((u - a * S) ** 2 + (v - b * S) ** 2 + 60) ** 2; s += y * k; w += k; } ground[b * N + a] = s / w; } }
  const a = clamp(x / S, 0, N - 1.001), b = clamp(z / S, 0, K - 1.001), i = a | 0, k = b | 0, q = k * N + i; return mix(mix(ground[q], ground[q + 1], a - i), mix(ground[q + N], ground[q + N + 1], a - i), b - k);
}
const inside = (x, z) => sstep(0, 60, min(x - OLD[0], OLD[0] + old.W - x, z - OLD[1] + 40, OLD[1] + old.D - z)); // how far one is in the old town, 0 to 1
// The wooded ridge that closes the view from the garden behind the old town, from the hill of the castle down to the plain in the west: how steeply one looks up at it from the wall, for each direction in degrees, 0 is south and below zero west. Drawn after the photos of the garden.
const RIDGE = [[-72, 0], [-60, .04], [-48, .082], [-38, .124], [-30, .112], [-22, .137], [-10, .166], [3, .182], [12, .195], [24, .212], [40, .24], [52, .2], [62, 0]], LOOK = [288, 71.5, 545];
function ridge(x, z) {
  const a = x - LOOK[0], b = z - LOOK[2], r = hypot(a, b); if (b < 60 || r < 620 || r > 1700) return 0; const t = Math.atan2(a, b) * 180 / PI, i = RIDGE.findIndex(q => q[0] > t); if (i < 1) return 0;
  const [u, s] = RIDGE[i - 1], [v, e] = RIDGE[i], up = mix(s, e, sstep(u, v, t)), crest = 930 + 60 * sin(t * .13); return up ? LOOK[1] + (up + (n2(t * .21 + 9, 2.7) - .5) * .022 + (n2(x * .013, z * .013) - .5) * .012) * crest * sstep(640, crest, r) * sstep(1700, crest, r) - 40 * (1 - sstep(640, 1050, r)) : 0;
}
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 11, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => Math.exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), k = sstep(380, 720, z), north = 46 + roll * (.3 + .9 * sstep(200, 1400, hypot(x - 256, z - 320))) + 24 * sstep(300, 700, x) - 14 * g(-160, 200, 220, 260), t = inside(x, z);
  const far = t < 1 ? max(20, ridge(x, z), north * (1 - k) + k * oldHills(x - OLD[0], z - OLD[1])) : 0; return t ? mix(far, oldGround(x - OLD[0], z - OLD[1]) - 1, t) : far;
}
export const woods = (x, z) => .26 + .2 * n2(x * .006, z * .006) + .22 * sstep(520, 640, z) * (1 - inside(x, z) * .7) + .4 * sstep(560, 700, hypot(x - LOOK[0], z - LOOK[2])) * sstep(700, 900, z) * (1 - inside(x, z)); // the ridge is all wood
const FROM = 765; // nearer than this the small models would look coarse from the garden, and the camera would hang between their roofs
hills.homes = (x, z) => z > FROM && inside(x, z) > .3 || z > 800 && hypot(x - LOOK[0], z - LOOK[2]) > 620 ? -2 : sstep(520, 250, hypot(x - 420, z - 760)) * .2; // more houses near the town, none by chance inside it (land.js), where those of its plan stand, and none in the wood on the ridge
// The houses of the old town, as many as its plan has, drawn with the small models of the country.
const oldHouses = () => [...old.HOUSES, ...old.MARKS.filter(m => m.w > 24 && m.n !== 'Palácio Nacional' && m.n !== 'tunnel mouth')].filter(h => h.z + OLD[1] > FROM).map((h, k) => { const [x, z] = [h.x + h.w / 2 + OLD[0], h.z + h.d / 2 + OLD[1]], side = 'senw'.indexOf(h.front); return { t: 'model', n: `home${h.fl > 1 ? [1, 3][k & 1] : [0, 2, 4][k % 3]}@${z < 900 ? 4 : 8}`, x, y: h.y, z, r: side * PI / 2, s: max(1, min(1.6, (h.w + h.d) / 27)), out: 1 }; });
