// World generator of Quinta da Regaleira: the road from the old town along the garden wall, and the steep garden behind it with its paths, flat places, the deep well and the tunnel to the lake.
// Same kind of world as the hill with the castle: pure code, no DOM. The numbers are in regaleiraplan.js, what was built is in regaleiraway.js.
import { M, SOLID } from './materials.js';
import { SEA, heights, rng, h2, h3, n2, n3, fbm, clamp, mix, sstep, curve, inPoly } from './world.js';
import { W, H, D, GRID, PADS, ROADS, ENDS, WELL, TUNNEL, GARDEN, CAVES } from './regaleiraplan.js';
import { parapets } from './village.js';
import { Fine } from './fine.js';
import { furnish } from './pieces.js';
import { forest } from './forest.js';
import { buildGarden, guard } from './regaleiraway.js';

const { floor, round, hypot, abs, max, min, exp } = Math, N = W * D, G = 32, GW = W / G + 1, GD = D / G + 1;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Rua Barbosa du Bocage', t: 'The road to Seteais', x: 312, z: 24, r: 24 },
  { n: 'Quinta da Regaleira', t: 'A garden behind a mossy wall', x: 118, z: 330, r: 26 },
  { n: 'Patamar dos Deuses', t: 'A terrace above the road', x: 180, z: 312, r: 20 },
  { n: 'Terraço dos Mundos Celestes', t: 'High above the trees', x: 316, z: 466, r: 24 },
  { n: 'Poço Iniciático', t: 'A well that goes down in circles', x: 392, z: 513, r: 22 },
];
// The free ground of the plan at a place, as a smooth cloth over the grid. Outside the box its edge goes on.
export function ground(x, z) {
  const a = clamp(x / G, 0, GW - 1), c = clamp(z / G, 0, GD - 1), i = min(GW - 2, floor(a)), j = min(GD - 2, floor(c)), u = a - i, v = c - j, g = (p, q) => GRID[clamp(q, 0, GD - 1)][clamp(p, 0, GW - 1)];
  const cub = (p, q, r, s, t) => q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p))), row = q => cub(g(i - 1, q), g(i, q), g(i + 1, q), g(i + 2, q), u); return cub(row(j - 1), row(j), row(j + 1), row(j + 2), v);
}

export function* generateRegaleira(open = []) {
  const vox = new Uint8Array(W * H * D), R = rng(19041910);
  const gh = new Float32Array(N), gf = new Float32Array(N), gm = new Uint8Array(N), gs = new Uint8Array(N), lock = new Uint8Array(N), sd = new Float32Array(N).fill(-999), ct = new Float32Array(N), cu = new Float32Array(N), warp = new Float32Array(N), taken = new Uint8Array(N), bank = new Uint8Array(N), wet = new Uint8Array(N);
  const I = (x, z) => z * W + x, inb = (x, z) => x >= 0 && z >= 0 && x < W && z < D;
  const set = (x, y, z, m) => { if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) vox[(z * W + x) * H + y] = m; }, get = (x, y, z) => x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H ? vox[(z * W + x) * H + y] : 0;
  const col = (x, z, a, b, m) => { if (inb(x, z)) { a = max(0, a); b = min(H, b); if (b > a) { const i = I(x, z) * H; vox.fill(m, i + a, i + b); } } }, box = (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) col(x, z, y0, y1, m); };
  const topOf = (x, z) => { if (!inb(x, z)) return 0; const i = I(x, z) * H; for (let y = H - 1; y >= 0; y--) if (SOLID[vox[i + y]]) return y + 1; return 0; }, pick = a => a[R() * a.length | 0], ri = (a, b) => a + (R() * (b - a + 1) | 0);
  yield [.02, 'Raising the garden'];

  // --- 1. flat places and ways, then the free ground, which hangs between them like a cloth ---
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { gh[I(x, z)] = ground(x, z); warp[I(x, z)] = (n2(x * .02, z * .02) - .5) * 14; }
  const want = Float32Array.from(gh), over = (p, f) => { const xs = p.map(q => q[0]), zs = p.map(q => q[1]); for (let z = max(0, floor(min(...zs))); z <= max(...zs) && z < D; z++) for (let x = max(0, floor(min(...xs))); x <= max(...xs) && x < W; x++) if (inPoly(p, x + .5, z + .5)) f(I(x, z), x, z); };
  const garden = new Uint8Array(N); over(GARDEN, i => { garden[i] = 1; });
  for (const p of PADS) over(p.p, i => { gh[i] = p.y - (p.water || 0); gf[i] = gh[i]; gm[i] = M[p.top]; gs[i] = M[p.side]; lock[i] = 1; wet[i] = p.water || 0; });
  const lines = ROADS.map(r => { const q = curve(r.p, .5); return { ...r, q: q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [...p, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }) }; }); // [x, z, y, direction to the right]
  const rank = { bridge: 0, stairs: 1, path: 2, drive: 3, road: 4 };
  for (const r of [...lines].sort((a, b) => rank[a.kind] - rank[b.kind])) {
    const best = new Map(), e1 = r.kind === 'road' ? 2.6 : 1.3; for (const [k, q] of r.q.entries()) for (let z = floor(q[1] - r.r - e1); z <= q[1] + r.r + e1; z++) for (let x = floor(q[0] - r.r - e1); x <= q[0] + r.r + e1; x++) { if (!inb(x, z)) continue; const d = hypot(x + .5 - q[0], z + .5 - q[1]); if (d > r.r + e1) continue; const i = I(x, z), b = best.get(i); if (!b || d < b[0]) best.set(i, [d, q[2], (x + .5 - q[0]) * q[3] + (z + .5 - q[1]) * q[4], k]); }
    for (const [i, [d, y, s, k]] of best) { const e = r.r - d; if (lock[i] && (e < 0 || lock[i] === 1 && r.kind !== 'path')) continue; wet[i] = 0; gh[i] = round(y); gf[i] = r.kind === 'stairs' ? round(y) : y; gs[i] = M[r.side]; lock[i] = r.kind === 'stairs' ? 3 : 2; if (e < 0) { gm[i] = h2(i % W * 3, i / W | 0) > .45 ? M.GRASS : M[r.top] === M.STEP || r.kind === 'road' ? M.STONE2 : M[r.top]; continue; } if (r.kind === 'road') { gm[i] = d < 5.2 ? M.ASPHALT : d < 6.2 ? M.CURB : s < 0 && d < 7.2 ? (k >> 2 & 1 ? M.COBBLEW : M.COBBLED) : M.COBBLED; continue; } gm[i] = r.kind === 'stairs' ? (e < 1 ? M.CAP : M.STEP) : e < 1 && r.kind === 'drive' ? M.COBBLED : M[r.top]; }
  }
  // how far every place is from the next way, square or house
  const far = new Float32Array(N), near = () => { for (let i = 0; i < N; i++) far[i] = lock[i] ? 0 : 99; for (let i = 0; i < N; i++) { const x = i % W; if (x) far[i] = min(far[i], far[i - 1] + 1); if (i >= W) far[i] = min(far[i], far[i - W] + 1, x ? far[i - W - 1] + 1.4 : 99, x < W - 1 ? far[i - W + 1] + 1.4 : 99); } for (let i = N - 1; i >= 0; i--) { const x = i % W; if (x < W - 1) far[i] = min(far[i], far[i + 1] + 1); if (i < N - W) far[i] = min(far[i], far[i + W] + 1, x < W - 1 ? far[i + W + 1] + 1.4 : 99, x ? far[i + W - 1] + 1.4 : 99); } }; near();
  // Beside a way the garden is held by walls: on the side of the hill the ground begins as high as the wall, on the side of the valley a low one stands on the edge. Where another way or a flat place is near there is none.
  const pin = new Uint8Array(N), rails = []; for (const r of lines) { if (r.kind === 'bridge' || r.kind === 'road') continue; for (const [x, z, y, nx, nz] of r.q) for (const k of [1, -1]) {
    const at = d => [floor(x + nx * k * d), floor(z + nz * k * d)], [a, b] = at(r.r + 9); if (!inb(a, b) || a < 8 || b < 8 || a > W - 9 || b > D - 9) continue; const up = want[I(a, b)] - y;
    if (up > 2.2) for (const d of [r.r + 1.9, r.r + 2.6, r.r + 3.3]) { const [u, v] = at(d), i = I(u, v), h = y + clamp(up * .72, 2.6, 8); if (lock[i] || pin[i] && gh[i] >= h) continue; pin[i] = 1; bank[i] = 1; gh[i] = h; }
    else if (up < -2) { const [u, v] = at(r.r + 1.9), i = I(u, v); if (!lock[i]) rails.push([u, v, y]); }
  } }
  // The roof of the tunnel: enough ground above it, except at its mouth beside the lake.
  const axis = curve(TUNNEL.map(p => [...p, 0]), .5), mouth = axis.length - 14; for (const [k, q] of axis.entries()) { if (k > mouth) break; for (let z = -7; z <= 7; z++) for (let x = -7; x <= 7; x++) { const i = I(floor(q[0]) + x, floor(q[1]) + z); if (hypot(x, z) > 7 || lock[i]) continue; want[i] = max(want[i], WELL.y0 + 14); if (hypot(x, z) < 5 && !pin[i]) { pin[i] = 1; gh[i] = max(gh[i], WELL.y0 + 13); } } }
  const hold = new Float32Array(N); for (let i = 0; i < N; i++) hold[i] = mix(.012, .5, sstep(4, 34, far[i]));
  for (let n = 0; n < 90; n++) for (let q = 0; q < 2; q++) for (let z = 0; z < D; z++) for (let x = (z + q) & 1; x < W; x += 2) { const i = I(x, z); if (lock[i] || pin[i]) continue; const k = hold[i], a = (gh[x ? i - 1 : i] + gh[x < W - 1 ? i + 1 : i] + gh[z ? i - W : i] + gh[z < D - 1 ? i + W : i] + want[i] * k) / (4 + k); gh[i] += (a - gh[i]) * 1.5; }
  yield [.2, 'Raising the garden'];
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = I(x, z); if (lock[i] || pin[i]) continue; gh[i] += (fbm(x * .05, z * .05, 3) - .5) * 6 * sstep(4, 18, far[i]); }

  // --- 2. earth and granite below ---
  const LAY = []; for (let y = 0; y < H + 40;) { const m = pick([M.BOULDER1, M.BOULDER2, M.BOULDER1, M.BOULDER3]); for (let k = ri(4, 11); k > 0; k--) LAY[y++] = m; }
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const i = I(x, z), o = i * H, g = clamp(round(gh[i]), 2, H - 2), wall = lock[i], lay = y => LAY[clamp(round(y + warp[i]) + 10, 0, LAY.length - 1)];
      if (!wall) { gf[i] = gh[i]; const steep = x < W - 1 && z < D - 1 ? max(abs(gh[i + 1] - gh[i]), abs(gh[i + W] - gh[i])) : 0, a = n2(x * .06 + 9, z * .06), b = n2(x * .21, z * .21); gm[i] = bank[i] ? (b > .5 && h2(x * 3, z * 5) > .4 ? M.MOSS : M.STONE2) : steep > 1.3 ? (b > .5 ? M.ICE1 : lay(g)) : b > .7 ? M.ICE1 : a > .62 ? M.GRASS : M.EARTH; }
      gh[i] = g; vox.fill(M.BOULDER2, o, o + max(0, g - 40)); for (let y = max(0, g - 40); y < g; y++) vox[o + y] = lay(y);
      if (wall || bank[i]) { const s = bank[i] ? M.STONE2 : gs[i]; for (let y = max(0, g - 24); y < g - 1; y++) { const q = n2(x * .3 + y * .2, z * .3); vox[o + y] = q > .7 ? M.STONE : bank[i] && q < .46 && h2(x * 5 + y * 3, z * 7 + y) > .55 ? M.MOSS : s; } } else if (g > 3) vox[o + g - 2] = vox[o + g - 3] = M.EARTH; vox[o + g - 1] = gm[i]; if (wet[i]) vox.fill(M.WPOOL, o + g, o + g + wet[i]);
    }
    if (z % 160 === 159) yield [.2 + .1 * z / D, 'Stacking the granite'];
  }

  // --- 3. everything that was built, and the trees ---
  const fine = new Fine(W, H, D, vox), late = [], props = [], lamps = [], houses = [], ends = ENDS.filter(e => !open.includes(e[5]));
  const c = { fine, late, gf, warp, vox, W, H, D, SEA, I, inb, set, get, col, box, over, topOf, pick, ri, R, gh, gm, gs, lock, sd, ct, cu, props, lamps, houses, n2, n3, h2, h3, fbm, clamp, mix, sstep, curve, inPoly, far, near, ROADS, PADS, ends, taken, garden, bank, wet, lines, rails, axis };
  parapets(c); yield [.34, 'Building the garden']; yield* buildGarden(c); late.push(() => { furnish(c); guard(c); }); let t = 0; for (const f of late) { f(); if (++t % 4 === 0) yield [.4 + .2 * t / late.length, 'Carving stones']; }
  // The trees share their small voxels, so nothing may be cut after them: it would show on every tree of the garden.
  near(); yield [.6, 'Planting the garden']; for (let i = 0; i < N; i++) { if (lock[i] === 1 || lock[i] > 3) taken[i] = 1; far[i] += 2.6; } // the forest counts from the middle of a way
  const stats = yield* forest(c, .6, .98); for (let i = 0; i < N; i++) far[i] -= 2.6;
  // One walks among these trees, so only the foot of a trunk stops the player. With solid branches they would be ladders over every wall.
  for (let i = 0; i < N; i++) if (!lock[i]) for (let y = gh[i] + 7, o = i * H; y < min(H, gh[i] + 40); y++) if (vox[o + y] === M.TRUNK) vox[o + y] = M.BUSH1;
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i] || bank[i]) continue; const o = i * H + gh[i]; if (vox[o] || fine.has(x, gh[i], z)) continue; const r = h3(x, 1, z); if (r < .05) vox[o] = r < .025 ? M.TUFT : M.BUSH2; }
  for (let i = 0; i < N; i++) if (abs(gf[i] - gh[i]) > .51) gf[i] = gh[i];
  const top = heights(N, H); for (let i = 0; i < N; i++) { const o = i * H; let y = H - 1; while (y > 0 && !SOLID[vox[o + y]]) y--; top[i] = y + 1; }
  return { W, H, D, SEA, vox, top, seaOk: new Uint8Array(N), coastDist: sd, props, lamps, houses, spots: [], gh, gf, gm, fine, warp, places: PLACES, lock, roads: ROADS.filter(r => r.kind !== 'bridge'), ends, name: 'regaleira', leafy: 1, caves: CAVES, stats };
}

// The land around the box: the old town to the east (low z), the plain with Colares to the north (low x), the ridge with the castle and Pena to the south, and Seteais to the west.
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 31, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), out = hypot(x - 256, z - 320);
  return max(16, 18 + roll * (.25 + .9 * sstep(300, 1500, out)) + 170 * g(620, 420, 330, 620) + 230 * g(1000, -260, 420, 420) + 90 * g(700, 1300, 520, 520));
}
hills.homes = (x, z) => (hypot(max(0, -x, x - W), max(0, -z, z - D)) < 300 ? -1 : 0); // no villas in the wood right beside the garden (land.js)
export const woods = (x, z) => .15 + .6 * sstep(-120, 260, x) * (.6 + .4 * n2(x * .006, z * .006));
