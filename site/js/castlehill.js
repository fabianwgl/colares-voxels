// World generator of the hill with the Moorish castle: the way from the old town of Sintra past the church of Santa Maria into the forest, and up to the castle.
// Same kind of world as the village and the town: pure code, no DOM. The numbers are in castleplan.js, what was built beside the way is in castleway.js.
import { M, SOLID } from './materials.js';
import { SEA, heights, rng, h2, h3, n2, n3, fbm, clamp, mix, sstep, curve, inPoly } from './world.js';
import { W, H, D, GRID, PADS, ROADS, ROCKS, BOULDERS, ENDS, SHELVES } from './castleplan.js';
import { parapets } from './village.js';
import { Fine } from './fine.js';
import { furnish } from './pieces.js';
import { buildWay, guard } from './castleway.js';
import { wood, hem } from './castlewood.js';
import { fort, ditch } from './castlefort.js';
import { E } from './castlecolors.js';
import { PENA } from './penafar.js';

const { floor, round, hypot, abs, max, min, ceil, sin, cos, sqrt } = Math, N = W * D, G = 32, GW = W / G + 1, GD = D / G + 1;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Calçada dos Clérigos', t: 'The last houses of the town', x: 30, z: 82, r: 22 },
  { n: 'Igreja de Santa Maria', t: 'Yellow walls, and a bell since 1468', x: 72, z: 58, r: 26 },
  { n: 'Rampa do Castelo', t: 'Steep, and paved with small stones', x: 108, z: 98, r: 18 },
  { n: 'São Miguel', t: 'Once a church, now a very high wall', x: 86, z: 146, r: 18 },
  { n: 'Caminho de Santa Maria', t: 'From here on, only trees', x: 60, z: 174, r: 16 },
  { n: 'Ferreira de Castro', t: 'A rock with room for a writer and a friend', x: 24, z: 265, r: 18 },
  { n: 'Penedos', t: 'Something very heavy leans over the path', x: 112, z: 246, r: 20 },
  { n: 'Muralha', t: 'Rough stones, and a low passage', x: 254, z: 229, r: 20 },
  { n: 'Castelo dos Mouros', t: 'Two rings of walls, and one gate', x: 231, z: 398, r: 12 },
  { n: 'Praça de Armas', t: 'An open square behind the north wall', x: 216, z: 494, r: 20 },
  { n: 'Alcáçova', t: 'Rooms without a roof', x: 178, z: 406, r: 12 },
  { n: 'Torre Real', t: 'The highest place of the castle', x: 348, z: 540, r: 12 },
  { n: 'São Pedro de Canaferrim', t: 'No roof for centuries, now a coat of wood', x: 294, z: 366, r: 22 },
];
// The free ground of the plan at a place, as a smooth cloth over the grid. Outside the box its edge goes on.
export function ground(x, z) {
  const a = clamp(x / G, 0, GW - 1), c = clamp(z / G, 0, GD - 1), i = min(GW - 2, floor(a)), j = min(GD - 2, floor(c)), u = a - i, v = c - j, g = (p, q) => GRID[clamp(q, 0, GD - 1)][clamp(p, 0, GW - 1)];
  const cub = (p, q, r, s, t) => q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p))), row = q => cub(g(i - 1, q), g(i, q), g(i + 1, q), g(i + 2, q), u); return cub(row(j - 1), row(j), row(j + 1), row(j + 2), v);
}

export function* generateCastle(open = []) {
  const vox = new Uint8Array(W * H * D), R = rng(11470821);
  const gh = new Float32Array(N), gf = new Float32Array(N), gm = new Uint8Array(N), gs = new Uint8Array(N), lock = new Uint8Array(N), sd = new Float32Array(N).fill(-999), ct = new Float32Array(N), cu = new Float32Array(N), warp = new Float32Array(N), rocky = new Uint8Array(N), taken = new Uint8Array(N);
  const I = (x, z) => z * W + x, inb = (x, z) => x >= 0 && z >= 0 && x < W && z < D;
  const set = (x, y, z, m) => { if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) vox[(z * W + x) * H + y] = m; }, get = (x, y, z) => x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H ? vox[(z * W + x) * H + y] : 0;
  const col = (x, z, a, b, m) => { if (inb(x, z)) { a = max(0, a); b = min(H, b); if (b > a) { const i = I(x, z) * H; vox.fill(m, i + a, i + b); } } }, box = (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) col(x, z, y0, y1, m); };
  const topOf = (x, z) => { if (!inb(x, z)) return 0; const i = I(x, z) * H; for (let y = H - 1; y >= 0; y--) if (SOLID[vox[i + y]]) return y + 1; return 0; }, pick = a => a[R() * a.length | 0], ri = (a, b) => a + (R() * (b - a + 1) | 0);
  yield [.02, 'Raising the hills'];

  // --- 1. flat places and ways, then the free ground, which hangs between them like a cloth ---
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { gh[I(x, z)] = ground(x, z); warp[I(x, z)] = (n2(x * .02, z * .02) - .5) * 14; }
  const want = Float32Array.from(gh);
  for (const p of PADS) { const xs = p.p.map(q => q[0]), zs = p.p.map(q => q[1]); for (let z = max(0, min(...zs)); z <= max(...zs) && z < D; z++) for (let x = max(0, min(...xs)); x <= max(...xs) && x < W; x++) if (inPoly(p.p, x + .5, z + .5)) { const i = I(x, z); gh[i] = gf[i] = p.y; gm[i] = M[p.top]; gs[i] = M[p.side]; lock[i] = 1; } }
  const rank = { stairs: 0, path: 1, lane: 2, road: 3 };
  for (const r of [...ROADS].sort((a, b) => rank[a.kind] - rank[b.kind])) {
    const best = new Map(); for (const q of curve(r.p, .5)) for (let z = floor(q[1] - r.r); z <= q[1] + r.r; z++) for (let x = floor(q[0] - r.r); x <= q[0] + r.r; x++) { if (!inb(x, z)) continue; const d = hypot(x + .5 - q[0], z + .5 - q[1]); if (d > r.r) continue; const i = I(x, z), b = best.get(i); if (!b || d < b[0]) best.set(i, [d, q[2]]); }
    if (!r.rough) for (const q of curve(r.p, .5)) for (let z = floor(q[1] - r.r - 1.3); z <= q[1] + r.r + 1.3; z++) for (let x = floor(q[0] - r.r - 1.3); x <= q[0] + r.r + 1.3; x++) { if (!inb(x, z) || lock[I(x, z)] === 1) continue; const d = hypot(x + .5 - q[0], z + .5 - q[1]), i = I(x, z), b = best.get(i); if (d < r.r + 1.3 && (!b || d < b[0])) best.set(i, [d, q[2]]); } // grass between the last stones, up to the foot of the walls
    for (const [i, [d, y]] of best) { const e = r.r - d; if (lock[i] && (e < 0 || lock[i] === 1 && r.kind !== 'path')) continue; gh[i] = round(y); gf[i] = r.kind === 'stairs' ? round(y) : y; if (e < 0) { const v = h2(i % W * 3, i / W | 0); gm[i] = r.wood ? (v > .78 ? M.ICE1 : v > .7 ? M[r.top] : M.EARTH) : v > .45 ? M.GRASS : M[r.top] === M.STEP ? M.STONE2 : M[r.top]; gs[i] = M[r.side]; lock[i] = r.kind === 'stairs' ? 3 : 2; continue; } gm[i] = r.wood ? M[r.top] : r.kind === 'stairs' ? (e < 1 ? M.CAP : M.STEP) : e < 1 && r.kind !== 'path' ? M.COBBLED : M[r.top]; gs[i] = M[r.side]; lock[i] = r.kind === 'stairs' ? 3 : 2; }
  }
  // Strips of ground beside a way that keep their height until the cloth hangs, so that a wall can stand upright above them.
  for (const [r, l] of SHELVES) for (const [x, z, y] of curve(l, .5)) for (let b = floor(z - r); b <= z + r; b++) for (let a = floor(x - r); a <= x + r; a++) { const i = I(a, b); if (inb(a, b) && !lock[i] && hypot(a + .5 - x, b + .5 - z) <= r) { gh[i] = y; lock[i] = 9; } }
  // how far every place is from the next way, square or house
  const far = new Float32Array(N), near = () => { for (let i = 0; i < N; i++) far[i] = lock[i] ? 0 : 99; for (let i = 0; i < N; i++) { const x = i % W; if (x) far[i] = min(far[i], far[i - 1] + 1); if (i >= W) far[i] = min(far[i], far[i - W] + 1, x ? far[i - W - 1] + 1.4 : 99, x < W - 1 ? far[i - W + 1] + 1.4 : 99); } for (let i = N - 1; i >= 0; i--) { const x = i % W; if (x < W - 1) far[i] = min(far[i], far[i + 1] + 1); if (i < N - W) far[i] = min(far[i], far[i + W] + 1, x < W - 1 ? far[i + W + 1] + 1.4 : 99, x ? far[i + W - 1] + 1.4 : 99); } }; near();
  const hold = new Float32Array(N); for (let i = 0; i < N; i++) hold[i] = mix(.012, .5, sstep(4, 34, far[i]));
  for (let n = 0; n < 90; n++) for (let q = 0; q < 2; q++) for (let z = 0; z < D; z++) for (let x = (z + q) & 1; x < W; x += 2) { const i = I(x, z); if (lock[i]) continue; const k = hold[i], a = (gh[x ? i - 1 : i] + gh[x < W - 1 ? i + 1 : i] + gh[z ? i - W : i] + gh[z < D - 1 ? i + W : i] + want[i] * k) / (4 + k); gh[i] += (a - gh[i]) * 1.5; }
  for (let i = 0; i < N; i++) if (lock[i] === 9) lock[i] = 0;
  yield [.2, 'Raising the hills'];
  for (const r of ROCKS) { const xs = r.p.map(q => q[0]), zs = r.p.map(q => q[1]); for (let z = max(0, min(...zs)); z <= max(...zs) && z < D; z++) for (let x = max(0, min(...xs)); x <= max(...xs) && x < W; x++) if (inPoly(r.p, x + .5, z + .5) && !lock[I(x, z)]) rocky[I(x, z)] = 1; }
  const deep = new Float32Array(N); for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) { const i = I(x, z); deep[i] = rocky[i] ? min(deep[i - 1], deep[i - W], deep[i - W - 1], deep[i - W + 1]) + 1 : 0; } for (let i = N - 1; i >= 0; i--) if (deep[i]) deep[i] = min(deep[i], deep[i + 1] + 1, deep[i + W] + 1);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = I(x, z); if (lock[i]) continue; gh[i] += ditch(x, z); const f = sstep(2, 16, far[i]); gh[i] += (fbm(x * .05, z * .05, 3) - .5) * 7 * f; if (deep[i]) gh[i] += sstep(0, 5, deep[i]) * f * (2 + abs(fbm(x * .045 + 7, z * .045, 3) - .5) * 26 + (n2(x * .16, z * .16) > .62 ? 2 : 0)); }

  // --- 2. earth and granite below ---
  const LAY = []; for (let y = 0; y < H + 40;) { const m = pick([M.BOULDER1, M.BOULDER2, M.BOULDER1, M.BOULDER3]); for (let k = ri(4, 11); k > 0; k--) LAY[y++] = m; }
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const i = I(x, z), o = i * H, g = clamp(round(gh[i]), 2, H - 2), wall = lock[i], lay = y => LAY[clamp(round(y + warp[i]) + 10, 0, LAY.length - 1)];
      if (!wall) { gf[i] = gh[i]; const steep = x < W - 1 && z < D - 1 ? max(abs(gh[i + 1] - gh[i]), abs(gh[i + W] - gh[i])) : 0, b = n2(x * .21, z * .21) + (h2(x * 5, z * 3) - .5) * .3, a = n2(x * .06 + 9, z * .06) + (b - .5) * .45; gm[i] = deep[i] > 1 ? (b > .66 ? h2(x, z * 7) > .35 ? E.WETMOSS : M.MOSS : lay(g)) : steep > 1.3 ? (b > .5 ? M.ICE1 : lay(g)) : b > .74 ? M.ICE1 : a > .7 ? M.GRASS : M.EARTH; }
      gh[i] = g; vox.fill(M.BOULDER2, o, o + max(0, g - 40)); for (let y = max(0, g - 40); y < g; y++) vox[o + y] = lay(y);
      if (wall) { if (gs[i] !== M.EARTH) for (let y = max(0, g - 24); y < g - 1; y++) vox[o + y] = n2(x * .3 + y * .2, z * .3) > .7 ? M.STONE : gs[i]; } else if (g > 3 && !deep[i]) vox[o + g - 2] = vox[o + g - 3] = M.EARTH; vox[o + g - 1] = gm[i];
    }
    if (z % 160 === 159) yield [.2 + .1 * z / D, 'Stacking the granite'];
  }

  // --- 3. everything that was built, the rocks, and the forest ---
  const fine = new Fine(W, H, D, vox), late = [], props = [], lamps = [], houses = [], ends = ENDS.filter(e => !open.includes(e[5]));
  const c = { fine, late, gf, warp, vox, W, H, D, SEA, I, inb, set, get, col, box, topOf, pick, ri, R, gh, gm, gs, lock, sd, ct, cu, props, lamps, houses, n2, n3, h2, h3, fbm, clamp, mix, sstep, curve, inPoly, far, near, ROADS, PADS, ends, taken };
  c.boulder = (x, z, r) => boulder(c, x, z, r); for (const [x, z, r] of BOULDERS) boulder(c, x, z, r);
  for (let k = 0; k < 900; k++) { const x = 14 + R() * (W - 28) | 0, z = 14 + R() * (D - 28) | 0, big = deep[I(x, z)] > 2, s = R(), r = s > .93 ? 5 + R() * 5 : s > .68 ? 3 + R() * 2.4 : 1.4 + R() * 1.4; if (!big && k % 3 || far[I(x, z)] < r * 1.3 + 2.5 || taken[I(x, z)]) continue; boulder(c, x, z, r); }
  parapets(c); yield [.34, 'Building the way to the castle']; yield* buildWay(c); rim(c); fort(c); late.push(() => { furnish(c); guard(c); hem(c); }); let t = 0; for (const f of late) { f(); if (++t % 4 === 0) yield [.4 + .2 * t / late.length, 'Carving windows and tiles']; }
  // The trees share their small voxels, so nothing may be cut after them: it would show on every tree of the hill.
  near(); yield [.6, 'Planting the hill']; for (let i = 0; i < N; i++) { if (lock[i] === 1 || lock[i] > 3 || deep[i] > 3) taken[i] = 1; }
  const stats = yield* wood(c, .6, .98);
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i] || deep[i] > 1) continue; const o = i * H + gh[i]; if (vox[o] || fine.has(x, gh[i], z)) continue; const r = h3(x, 1, z); if (r < .05) vox[o] = r < .025 ? M.TUFT : M.BUSH2; }
  for (let i = 0; i < N; i++) if (abs(gf[i] - gh[i]) > .51) gf[i] = gh[i];
  const top = heights(N, H); for (let i = 0; i < N; i++) { const o = i * H; let y = H - 1; while (y > 0 && !SOLID[vox[o + y]]) y--; top[i] = y + 1; }
  props.push({ t: 'model', ...PENA, out: 1 }, { t: 'model', n: 'palaceFar', x: TOWN[0], y: hills(...TOWN) + 13, z: TOWN[1], r: 1.3, out: 1 }, ...[[4, -3], [8, 15]].map(([a, b]) => ({ t: 'model', n: 'coneFar', x: TOWN[0] + a, y: hills(...TOWN) + 24, z: TOWN[1] + b, r: .2, out: 1 }))); // the palace on the next hill, and the one of the old town deep below
  return { W, H, D, SEA, vox, top, seaOk: new Uint8Array(N), coastDist: sd, props, lamps, houses, spots: [], gh, gf, gm, fine, warp, places: PLACES, lock, roads: ROADS, ends, name: 'castle', leafy: 1, flags: c.flags || [], stats };
}

// One granite rock of Sintra: a loaf or a wedge, not a ball. Flat below, a few straight breaks, a pale dry top, moss on ledges and on the shaded lower half.
export function boulder({ I, inb, get, set, gh, lock, taken, h2, n3 }, x0, z0, r, deep = .3) {
  const h = k => h2(x0 * 7 + k * 131, z0 * 5 + k * 17), t = h(1) * 6.283, a = r * 1.12, b = r * (.62 + h(2) * .16), d = r * (.68 + h(3) * .3), tilt = (h(4) - .5) * .5, q = ceil(r * 1.3) + 1, C = cos(t), S = sin(t), cuts = [0, 1, 2].map(k => { const w = h(5 + k) * 6.283, u = .1 + h(8 + k) * .5; return [cos(w) * sqrt(1 - u * u), u, sin(w) * sqrt(1 - u * u), r * (.62 + h(11 + k) * .22)]; });
  let low = 1e9; for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (hypot(u, v) < r * .8 && inb(x0 + u, z0 + v)) low = min(low, gh[I(x0 + u, z0 + v)]); const y0 = low + b * (1 - deep * 2);
  for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) { const X = x0 + u, Z = z0 + v; if (X < 2 || Z < 2 || X >= W - 2 || Z >= D - 2) continue; const i = I(X, Z); if (lock[i]) continue; if (hypot(u, v) < r + 1) taken[i] = 1;
    for (let w = -q; w <= q; w++) { const Y = round(y0 + w); if (Y < 1 || Y >= H || get(X, Y, Z)) continue; const lx = u * C + v * S, lz = v * C - u * S, ly = w - lx * tilt, e = (abs(lx) / a) ** 2.5 + (abs(ly) / b) ** 2.5 + (abs(lz) / d) ** 2.5 + (n3(X * .3, Y * .3, Z * .3) - .5) * .5; if (e > 1 || cuts.some(([p, s, k, l]) => lx * p + ly * s + lz * k > l)) continue; const up = ly / b; set(X, Y, Z, up > .5 ? n3(X * .4, 2, Z * .4) > .6 ? M.MOSS : M.BOULDER3 : up < 0 && n3(X * .25, Y * .25, Z * .25) > .52 ? M.MOSS : h2(X + Y * 3, Z) > .55 ? M.BOULDER3 : M.BOULDER1); } }
}
// The edge of the box: the old wall of the park with moss on it. Nobody gets over it.
function rim({ I, get, set, gh, lock, n2, h2 }) { const put = (x, z, k) => { const i = I(x, z), y = round(gh[i]); if (lock[i]) return; const h = 5 + (n2(k * .13, 2.2) > .5 ? 1 : 0); for (let v = y; v < y + h; v++) if (!SOLID[get(x, v, z)]) set(x, v, z, v === y + h - 1 ? M.MOSS : h2(x + v, z) > .5 ? M.STONE : M.STONE2); }; for (let x = 4; x < W - 4; x++) for (const z of [4, 5, D - 6, D - 5]) put(x, z, x); for (let z = 4; z < D - 4; z++) for (const x of [4, 5, W - 6, W - 5]) put(x, z, z); }

// The land around the box: the old town and the plain to the north (low x), the new parts of Sintra to the east (low z), the ridge with Pena to the south, and the Serra falling to the sea in the west.
export const floorOn = hills => (x, z, r, steep) => hills.wooded(x, z) < .5 ? 0 : steep > 3.2 && n2(x * .06 + 8, z * .06) > .5 ? (r > .6 ? M.BOULDER3 : r > .25 ? M.BOULDER1 : M.BOULDER2) : r > .8 ? M.BUSH2 : r > .55 ? M.BUSH1 : r > .3 ? M.LEAFLO : M.EARTH; // what lies below that wood
// A close wood around a box of W x D: big trees crown beside crown, bushes on the very edge.
export const groveOn = (hills, W, D) => function* (x0, z0, x1, z1) {
  const S = 11; for (let k = Math.floor(z0 / S); k <= z1 / S; k++) for (let i = Math.floor(x0 / S); i <= x1 / S; i++) {
    const r = h2(i * 5 + 11, k * 3), x = (i + .15 + .7 * h2(i, k * 7 + 1)) * S, z = (k + .15 + .7 * h2(i * 9 + 4, k)) * S; if (x < x0 || z < z0 || x >= x1 || z >= z1 || h2(k, i + 77) > hills.wooded(x, z)) continue;
    const out = max(-x, x - W, -z, z - D), t = (r * 977 | 0) % 4; if (out < 13) { if (r < .7) yield ['bush' + (r * 700 | 0) % 3, x, z, 4.5, 6, 1 + r * .5, t]; continue; }
    const kind = r > .95 ? 'gum0' : r > .86 ? 'pine' + (r * 700 | 0) % 3 : r > .81 ? 'spire0' : 'wood' + (r * 50 | 0) % 3; yield [kind, x, z, { w: 8.5, s: 5, g: 6, p: 11 }[kind[0]] * .9, { w: 17, s: 30, g: 28, p: 21 }[kind[0]], .78 + h2(i, k + 5) * .45, t];
  }
};
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 11, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => Math.exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), out = hypot(x - 256, z - 320);
  return max(26, 27 + roll * (.25 + .9 * sstep(300, 1500, out)) + 150 * g(560, 560, 420, 520) + 222 * g(975, 675, 260, 300) + 120 * g(1100, 200, 420, 420) + 120 * g(500, 1100, 420, 520));
}
const TOWN = [-300, 350], bare = (x, z) => sstep(84, 108, hypot(x - PENA.x, z - PENA.z)) * sstep(44, 60, hypot(x - TOWN[0], z - TOWN[1])); // no trees where the two palaces stand
export const woods = (x, z) => bare(x, z) * max(.1 + .6 * sstep(-120, 260, x) * sstep(-300, 100, z) * (.6 + .4 * n2(x * .006, z * .006)), .62 * sstep(-170, -70, x) * sstep(110, 210, z)); // the forest goes on below the first bend, down to the town
// Right behind the castle, to the south and the east, the wood stands as close as inside the box, crown beside crown, with old leaves and ferns below. In front of the first bend it stays as it is, because one looks out over the town there.
hills.wooded = (x, z) => max(sstep(430, 520, z), sstep(330, 470, x) * sstep(-60, 80, z)) * sstep(1500, 1000, hypot(x - 256, z - 320)) * .96 * bare(x, z);
hills.grove = groveOn(hills, W, D);
hills.floor = floorOn(hills);
// More houses in the far land: the old town at the foot of the hill, villages in the plain behind it, the new town in the valley to the east, and none in the woods of the ridge.
hills.reach = (W, D) => [-576, -512, W + 576, D + 320]; // to the palace of Pena on the next hill, and from the first bend one looks west over the town and the plain, so the small cubes go farther there (land.js)
hills.sharp = (x, z) => hills.wooded(x, z) > .5 ? 96 : 260; // how far from the box a tree is still drawn in small cubes: behind the castle the wood is so dense that its trees become coarser sooner
hills.homes = (x, z) => woods(x, z) > .5 && x > -120 || hypot(x - TOWN[0], z - TOWN[1]) < 52 ? -2 : .4 * sstep(300, 90, hypot(x - TOWN[0], z - TOWN[1])) + .42 * sstep(420, 160, hypot(x + 190, z - 60)) + .4 * sstep(420, 150, hypot(x + 60, z + 520)) + .3 * sstep(-140, -200, x) * sstep(-1500, -900, x);
