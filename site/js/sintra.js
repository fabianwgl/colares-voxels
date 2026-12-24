// World generator of the second chapter: the old town of Sintra, the Volta do Duche and the railway station, as a grid of its own.
// Pure code, no DOM: it runs in a worker during the tram ride, in Node for the tests, and in the page when a reload starts here.
import { M, SOLID } from './materials.js';
import { SEA, heights, rng, h2, h3, n2, n3, fbm, clamp, mix, sstep, curve, inPoly } from './world.js';
import { W, H, D, HILL, PADS, ROADS } from './sintraplan.js';
import { parapets } from './village.js';
import { Fine } from './fine.js';
import { furnish } from './pieces.js';
import { buildTown, widen, ENDS } from './sintratown.js';
import { install, SPOTS } from './volta.js';
import { plantTown } from './sintragreen.js';

const { floor, round, hypot, abs, max, min, ceil } = Math;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Vila Velha', t: 'Where the rails end, below the clock tower', x: 168, z: 498, r: 26 },
  { n: 'Palácio Nacional', t: 'Two chimneys, 33 metres each', x: 116, z: 352, r: 40 },
  { n: 'Rua das Padarias', t: 'Scarves, sugar and very little sky', x: 222, z: 452, r: 24 },
  { n: 'Miradouro da Ferraria', t: 'Above the roofs of the old town', x: 276, z: 402, r: 16 },
  { n: 'Volta do Duche', t: 'A long bend between wall and trees', x: 322, z: 262, r: 34 },
  { n: 'Fonte Mourisca', t: 'A stone horseshoe arch from 1922', x: 360, z: 236, r: 16 },
  { n: 'Rio do Porto', t: 'The bottom of the valley', x: 152, z: 272, r: 26 },
  { n: 'Câmara Municipal', t: 'The tower with the painted spire', x: 104, z: 164, r: 34 },
  { n: 'Estação', t: 'Red and white stripes, since 1887', x: 152, z: 60, r: 48 },
  { n: 'São Martinho', t: 'The church below the last stop', x: 120, z: 560, r: 26 },
  { n: 'Fonte da Pipa', t: 'Four pictures in blue and white, and a basin', x: 258, z: 556, r: 18 },
];

// Yields [progress 0-1, label], then returns the world. `ground` gets the shape of the ground as soon as it is there, `open` names the passages that have no gate.
export function* generateSintra(ground, open = []) {
  const vox = new Uint8Array(W * H * D), N = W * D, R = rng(19040331);
  const gh = new Float32Array(N), gf = new Float32Array(N), gm = new Uint8Array(N), gs = new Uint8Array(N), lock = new Uint8Array(N), sd = new Float32Array(N).fill(-999), ct = new Float32Array(N), cu = new Float32Array(N), warp = new Float32Array(N);
  const I = (x, z) => z * W + x, inb = (x, z) => x >= 0 && z >= 0 && x < W && z < D;
  const set = (x, y, z, m) => { if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) vox[(z * W + x) * H + y] = m; }, get = (x, y, z) => x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H ? vox[(z * W + x) * H + y] : 0;
  const col = (x, z, a, b, m) => { if (inb(x, z)) { a = max(0, a); b = min(H, b); if (b > a) { const i = I(x, z) * H; vox.fill(m, i + a, i + b); } } }, box = (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) col(x, z, y0, y1, m); };
  const topOf = (x, z) => { if (!inb(x, z)) return 0; const i = I(x, z) * H; for (let y = H - 1; y >= 0; y--) if (SOLID[vox[i + y]]) return y + 1; return 0; }, pick = a => a[R() * a.length | 0], ri = (a, b) => a + (R() * (b - a + 1) | 0);
  yield [.02, 'Raising the hills'];

  // --- 1. flat places and streets, then the free ground, which hangs between them like a cloth ---
  const G = 8, gw = W / G + 1, gd = D / G + 1, base = new Float32Array(gw * gd); for (let j = 0; j < gd; j++) for (let i = 0; i < gw; i++) { let s = 0, t = 0; for (const p of HILL) { const w = ((p[0] - i * G) ** 2 + (p[1] - j * G) ** 2 + 60) ** -1.6; s += w * p[2]; t += w; } base[j * gw + i] = s / t; }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const a = x / G, c = z / G, i = min(gw - 2, a | 0), j = min(gd - 2, c | 0), k = j * gw + i; gh[I(x, z)] = mix(mix(base[k], base[k + 1], a - i), mix(base[k + gw], base[k + gw + 1], a - i), c - j); warp[I(x, z)] = (n2(x * .02, z * .02) - .5) * 14; }
  const want = Float32Array.from(gh);
  for (const p of PADS) { const xs = p.p.map(q => q[0]), zs = p.p.map(q => q[1]); for (let z = max(0, min(...zs)); z <= max(...zs) && z < D; z++) for (let x = max(0, min(...xs)); x <= max(...xs) && x < W; x++) if (inPoly(p.p, x + .5, z + .5)) { const i = I(x, z); gh[i] = gf[i] = p.y; gm[i] = M[p.top]; gs[i] = M[p.side]; lock[i] = 1; } }
  const rank = { stairs: 0, path: 1, lane: 2, road: 3 }, rail = new Uint16Array(N); // which small voxels of a column carry a tram rail
  for (const r of [...ROADS].sort((a, b) => rank[a.kind] - rank[b.kind])) {
    const best = new Map(), pts = curve(r.p, .5); for (const q of pts) for (let z = floor(q[1] - r.r); z <= q[1] + r.r; z++) for (let x = floor(q[0] - r.r); x <= q[0] + r.r; x++) { if (!inb(x, z)) continue; const d = hypot(x + .5 - q[0], z + .5 - q[1]); if (d > r.r) continue; const i = I(x, z), b = best.get(i); if (!b || d < b[0]) best.set(i, [d, q[2]]); }
    for (const [i, [d, y]] of best) { gh[i] = round(y); gf[i] = r.kind === 'stairs' ? round(y) : y; const e = r.r - d; gm[i] = r.kind === 'road' ? (e < 1.2 ? M.PAVE : M.COBBLED) : r.kind === 'lane' ? (e < 1 ? M.COBBLED : M.COBBLE) : r.kind === 'stairs' ? (e < 1 ? M.CAP : M.STEP) : M.PATH; gs[i] = M[r.side]; lock[i] = r.kind === 'stairs' ? 3 : 2; }
  }
  { // the rails lie flush in the setts, as far apart as the wheels of the tram
    const line = tramLine(); for (let k = 0; k + 1 < line.length; k++) { const [x, z] = line[k], [u, v] = line[k + 1], l = hypot(u - x, v - z) || 1; for (const s of [-1.62, 1.62]) { const X = floor((x - (v - z) / l * s) * 4), Z = floor((z + (u - x) / l * s) * 4); if (X >= 0 && Z >= 0 && X < W * 4 && Z < D * 4) rail[(Z >> 2) * W + (X >> 2)] |= 1 << (X & 3) + ((Z & 3) << 2); } } }
  for (let n = 0; n < 110; n++) for (let q = 0; q < 2; q++) for (let z = 0; z < D; z++) for (let x = (z + q) & 1; x < W; x += 2) { const i = I(x, z); if (lock[i]) continue; const a = (gh[x ? i - 1 : i] + gh[x < W - 1 ? i + 1 : i] + gh[z ? i - W : i] + gh[z < D - 1 ? i + W : i] + want[i] * .012) / 4.012; gh[i] += (a - gh[i]) * 1.6; }
  yield [.2, 'Raising the hills'];
  // how far every place is from the next street, square or house
  const far = new Float32Array(N); for (let i = 0; i < N; i++) far[i] = lock[i] ? 0 : 99; const near = () => { for (let i = 0; i < N; i++) if (lock[i]) far[i] = 0; for (let i = 0; i < N; i++) { const x = i % W; if (x) far[i] = min(far[i], far[i - 1] + 1); if (i >= W) far[i] = min(far[i], far[i - W] + 1, x ? far[i - W - 1] + 1.4 : 99, x < W - 1 ? far[i - W + 1] + 1.4 : 99); } for (let i = N - 1; i >= 0; i--) { const x = i % W; if (x < W - 1) far[i] = min(far[i], far[i + 1] + 1); if (i < N - W) far[i] = min(far[i], far[i + W] + 1, x < W - 1 ? far[i + W + 1] + 1.4 : 99, x ? far[i + W - 1] + 1.4 : 99); } }; near();
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = I(x, z); if (!lock[i]) gh[i] += (fbm(x * .05, z * .05, 3) - .5) * 6 * sstep(2, 16, far[i]); }

  // --- 2. earth and granite below ---
  const LAY = []; for (let y = 0; y < H + 40;) { const m = pick([M.BOULDER1, M.BOULDER2, M.BOULDER1, M.BOULDER3]); for (let k = ri(4, 11); k > 0; k--) LAY[y++] = m; }
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const i = I(x, z), o = i * H, g = clamp(round(gh[i]), 2, H - 2), wall = lock[i], lay = y => LAY[clamp(round(y + warp[i]) + 10, 0, LAY.length - 1)];
      if (!wall) { gf[i] = gh[i]; const steep = x < W - 1 && z < D - 1 ? max(abs(gh[i + 1] - gh[i]), abs(gh[i + W] - gh[i])) : 0, a = n2(x * .06 + 9, z * .06), b = n2(x * .21, z * .21); gm[i] = steep > 1.2 ? (b > .55 ? M.ICE1 : lay(g)) : far[i] < 3 + a * 5 ? (b > .72 ? M.PATH : M.GRASS) : z < 250 && z > 176 && x > 384 && x < 456 ? M.LAWN : a > .62 ? M.GRASSDRY : a < .36 || (x > 340 && b > .42) ? M.EARTH : M.GRASS; }
      gh[i] = g; for (let y = max(0, g - 70); y < g; y++) vox[o + y] = lay(y); vox.fill(M.BOULDER2, o, o + max(0, g - 70));
      if (wall) { if (gs[i] !== M.EARTH) for (let y = max(0, g - 46); y < g - 1; y++) vox[o + y] = n2(x * .3 + y * .2, z * .3) > .7 ? M.STONE : gs[i]; } else if (g > 3) vox[o + g - 2] = vox[o + g - 3] = M.EARTH; vox[o + g - 1] = gm[i];
    }
    if (z % 160 === 159) yield [.2 + .16 * z / D, 'Stacking the granite'];
  }

  // --- 3. everything that was built or grows ---
  const fine = new Fine(W, H, D, vox), late = [], props = [], lamps = [], houses = [], ends = ENDS.filter(e => !open.includes(e[5]));
  const c = { fine, late, gf, warp, vox, W, H, D, SEA, I, inb, set, get, col, box, topOf, pick, ri, R, gh, gm, gs, lock, sd, ct, cu, props, lamps, houses, n2, n3, h2, h3, fbm, clamp, mix, sstep, curve, inPoly, far, near, ROADS, PADS, ends };
  props.push({ t: 'model', n: 'castle', x: 706, y: 300, z: 528, r: -1.45, out: 1 }); // the ridge of the castle, outside the grid
  widen(c); near(); parapets(c); ground?.(c); yield [.4, 'Building the old town']; yield* buildTown(c); near(); yield [.7, 'Planting the hill']; yield* plantTown(c); late.push(() => furnish(c));
  let t = 0; for (const f of late) { f(); if (++t % 8 === 0) yield [.8 + .18 * t / late.length, 'Carving windows and tiles']; }
  for (let i = 0; i < N; i++) if (abs(gf[i] - gh[i]) > .51) gf[i] = gh[i];
  const top = heights(N, H); for (let i = 0; i < N; i++) { const o = i * H; let y = H - 1; while (y > 0 && !SOLID[vox[o + y]]) y--; top[i] = y + 1; }
  return install({ W, H, D, SEA, vox, top, seaOk: new Uint8Array(N), coastDist: sd, props, lamps, houses, spots: [], gh, gf, gm, fine, warp, places: PLACES, lock, rail, roads: ROADS, ends, name: 'sintra', leafy: 1 }, SPOTS.sintra.machine);
}

// The middle of the track from the last stop to the station, evenly spaced, as [x, z, y].
export function tramLine(step = .25) { const p = []; for (const r of ROADS) if (r.tram) for (const q of r.p) { const l = p[p.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) p.push(q); } return curve(p, step); }

// The land around the grid: the valley opens to the plain in the north-west, the Serra rises behind the old town, with the ridge of the castle in front.
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 11, z * .0023, 4) - .5) * 60, up = sstep(-160, 520, x), g = (a, b, s, t) => Math.exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2));
  return max(20, 44 + roll * (.4 + .9 * sstep(200, 1400, hypot(x - 256, z - 320))) + up * 92 + 128 * g(730, 540, 170, 330) + 300 * g(1230, 980, 420, 520) + 210 * sstep(560, 1500, x) * g(1500, 700, 1400, 1700) - 26 * g(-140, 250, 260, 120) + 34 * g(120, -260, 330, 240));
}
export const woods = (x, z) => (.34 * sstep(380, 560, x) + .2 * sstep(620, 760, z)) * (.55 + n2(x * .006, z * .006));
