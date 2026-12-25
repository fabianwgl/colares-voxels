// What was built in and around the garden of Quinta da Regaleira: the garden wall with its gates, the walls of the road, the deep well with its winding walk, the tunnel to the lake, and simple blocks in the right size for the buildings that come later.
import { M, SOLID } from './materials.js';
import { mason } from './castlewall.js';
import { garden } from './regaleirawall.js';
import { green } from './regaleiragreen.js';
import { palace, chapel } from './regaleirahouse.js';
import { pieces } from './regaleiragarden.js';
import { shaft, lamps, lake, banks, roofed } from './regaleiragrotto.js';
import { WALL, GATES, WELL, descent } from './regaleiraplan.js';

const { floor, round, hypot, abs, max, min, ceil, sin, cos, atan2, PI } = Math, TAU = 2 * PI;
export function* buildGarden(c) {
  const { I, inb, gh, gf, gm, lock, set, h2, n2, lines, taken, garden: inside } = c, S = mason(c), road = lines[0].q; c.S = S; c.posts = []; // posts: where else an invisible one has to stand
  const stone = (x, y, z) => n2(x * .3 + y * .2, z * .3) > .55 && h2(x * 5 + y * 3, z * 7 + y) > .5 ? M.MOSS : h2(x * 3 + (y >> 1) * 7, z + (y >> 1) * 11) > .5 ? M.STONE2 : M.STONE;
  // A wall of whole voxels along a line of points [x, z], `up` above the highest ground beside it.
  const solid = (p, up, w = 1, skip = () => false) => { const high = new Map(); for (let k = 0; k < p.length - 1; k++) { const [a, b] = p[k], [e, f] = p[k + 1], l = hypot(e - a, f - b), n = ceil(l * 3); for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n, z = b + (f - b) * i / n; let g = 0; for (let v = -4; v <= 4; v += 2) for (let u = -4; u <= 4; u += 2) { const X = floor(x + u), Z = floor(z + v); if (inb(X, Z) && lock[I(X, Z)] !== 7) g = max(g, gh[I(X, Z)]); } for (let v = -w; v <= w; v += .5) for (let u = -w; u <= w; u += .5) { const X = floor(x + u), Z = floor(z + v); if (hypot(u, v) > w || !inb(X, Z) || skip(X, Z)) continue; const j = I(X, Z); high.set(j, max(high.get(j) || 0, g + up)); } } } for (const [i, t] of high) { const x = i % c.W, z = i / c.W | 0; if (lock[i] === 7) continue; for (let y = gh[i]; y < t; y++) set(x, y, z, stone(x, y, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; } };
  c.solid = solid; c.stone = stone;

  // low walls on the edge of the paths, on the side of the valley
  for (const [x, z, y] of c.rails) { const i = I(x, z), t = round(y) + 2; if (lock[i] || gh[i] >= t) continue; for (let v = min(gh[i], t - 1); v < t; v++) set(x, v, z, stone(x, v, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; }

  // --- the road: garden wall on the left, a low wall to the valley on the right, and high walls of other gardens before one gets to Regaleira ---
  const at = (d, a, b) => road.filter(q => q[1] >= a && q[1] <= b).map(([x, z, y, nx, nz]) => [x + nx * d, z + nz * d, y]), gate = ([x, z, r, half]) => (X, Z) => { const u = X + .5 - x, v = Z + .5 - z; return abs(u * cos(r) + v * sin(r)) < half && abs(v * cos(r) - u * sin(r)) < 6; }, main = gate(GATES.main), pal = gate(GATES.palace), st = gate(GATES.stables), door = (X, Z) => main(X, Z) || pal(X, Z) || st(X, Z);
  const right = at(9.4, 4, 636).filter((q, i) => i % 2 === 0), { q: bridge, r: br } = lines.find(l => l.kind === 'bridge'), deck = new Map(), level = c.level = new Map();
  for (const [x, z, y] of bridge) for (let v = -br; v <= br; v += .5) for (let u = -br; u <= br; u += .5) { const d = hypot(u, v); if (d <= br) { const X = floor(x + u), Z = floor(z + v), i = I(X, Z), e = deck.get(i); if (!e || d < e[1]) { deck.set(i, [y, d, X, Z]); level.set(i, round(y)); } } }
  const line = garden(c, S, { road, GATES, deck: level }); green(c, S, line, right); c.build(right, { h: 3.6, out: 1, w: 1.8, seed: 5, moss: .36 }); yield [.35, 'Building the garden'];
  solid(WALL, 9, 1.1, door); yield [.36, 'Building the garden'];
  // the path over the gate, on an arch where the drive runs below
  {
    for (const [i, [y, d, X, Z]] of deck) { const t = round(y); if (gh[i] >= t - 1) continue; const free = lock[i] === 2 || lock[i] === 1; for (let v = free ? t - 3 : gh[i]; v < t; v++) set(X, v, Z, v === t - 1 ? M.PAVE : stone(X, v, Z)); for (let v = t; v < t + 8; v++) set(X, v, Z, 0); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = I(X + a, Z + b); if (!deck.has(j) && gh[j] < t - 3) for (let v = t - 3; v < t + 3; v++) set(X + a, v, Z + b, stone(X + a, v, Z + b)); if (!deck.has(j) && gh[j] < t - 3) for (const y of [t + 3, t + 10]) c.posts.push([X + a, y, Z + b]); } if (!free) { gh[i] = gf[i] = t; gm[i] = M.PAVE; lock[i] = 2; } } }
  well(c); tunnel(c); lake(c); c.late.push(() => shaft(c), () => lamps(c), () => banks(c)); yield [.38, 'Digging the well'];

  // --- the buildings ---
  c.roofs = new Set();
  for (const [f, y] of [[palace, 53], [chapel, 70]]) { yield [.39, 'Carving stones']; const P = f(c); P.stamp((i, x, z, top, low) => { if (low > gh[i] + 6) return; const low1 = top < y + 7; gh[i] = gf[i] = max(gh[i], top); gm[i] = M.STEP; lock[i] = low1 ? 2 : 7; if (!low1) c.roofs.add(i); }); } // what is low is a terrace or a step, and one may walk there
  yield* pieces(c);
  // where the narrow way meets the round terrace: an opening in its low wall, and the wall goes on outside
  c.box(56, 53, 352, 64, 57, 353, 0); for (let x = 56; x < 67; x++) { const z = x < 62 ? 350 : 349; c.box(x, 50, z, x + 1, 56, z + 1, M.STONE2); c.set(x, 56, z, M.CAP); if (x < 63) c.box(x, 50, z + 1, x + 1, 53, 352, M.STEP); } c.box(66, 50, 350, 68, 56, 351, M.STONE2); c.box(69, 40, 352, 74, 56, 356, M.STONE2); c.box(69, 56, 352, 74, 57, 356, M.CAP); // and a buttress fills a hole nobody would get out of
  rim(c); ends(c);
  // a tree beside a closing wall would be a ladder
  for (let i = 0; i < taken.length; i++) if (lock[i] === 7) { const x = i % c.W, z = i / c.W | 0; let edge = 0; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (inb(x + a, z + b) && !inside[I(x + a, z + b)]) edge = 1; if (edge) for (let v = -9; v <= 9; v++) for (let u = -9; u <= 9; u++) if (inb(x + u, z + v) && hypot(u, v) < 9.5) taken[I(x + u, z + v)] = 1; }
  for (const i of c.roofs) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) taken[i + u + v * c.W] = 1;
  // no trees between the bend before the main gate and the palace, and none on the terraces
  for (let z = 300; z < 420; z++) for (let x = 10; x < 200; x++) if (inside[I(x, z)] && h2(x >> 3, z >> 3) > .25) taken[I(x, z)] = 1; for (let z = 5; z < c.D - 5; z++) for (let x = 5; x < c.W - 5; x++) if (hypot(x - WELL.x, z - WELL.z) < 26) taken[I(x, z)] = 1;
}

// The well: a round shaft, a walk that winds down around it three times behind a low wall with pillars, and a ring of rocks around its mouth with one way in.
function well(c) {
  const { I, set, gh, gf, gm, lock, stone } = c, w = WELL, R = ceil(w.r2 + 2), drop = (w.y1 - w.y0) / w.turns, walk = (a, k) => round(descent(((a - w.a + TAU * 9) % TAU) / TAU + k));
  for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
    const x = w.x + u, z = w.z + v, i = I(x, z), d = hypot(u, v), a = atan2(v, u); if (d > w.r2 + 1.2) continue; const t = ((a - w.a + TAU * 9) % TAU);
    for (let y = w.y0; y < w.y1 + 14; y++) set(x, y, z, 0); set(x, w.y0 - 1, z, M.STEP); lock[i] = 4; gh[i] = w.y0; gm[i] = M.STEP;
    if (d <= w.r0) { gh[i] = gf[i] = w.y0; continue; }
    if (d > w.r2) { const way = t < .42 || t > TAU - .12; for (let y = w.y0; y < w.y1 + (way ? 0 : 3); y++) set(x, y, z, stone(x, y, z)); gh[i] = gf[i] = w.y1 + (way ? 0 : 3); gm[i] = M.STONE2; continue; }
    const pillar = d < w.r1 && abs((t + .2) % (TAU / 8) - .2) < .075;
    for (let k = 0; k < w.turns; k++) { const y = walk(a, k), e = d < w.r1; for (let q = max(w.y0, y - 2); q < y; q++) set(x, q, z, q === y - 1 ? M.STEP : M.STONE2); if (e && y > w.y0 + 1) for (let q = y; q < y + 3; q++) set(x, q, z, M.STONE); if (pillar && roofed(t, k)) for (let q = y; q < y + drop && q < w.y1 + 3; q++) set(x, q, z, M.STONE); if (e && !k && roofed(t, 0)) for (let q = w.y1; q < w.y1 + 3; q++) set(x, q, z, M.STONE); }
    if (d < w.r1 && t >= PI) for (let y = w.y0; y < walk(a, w.turns - 1) - 2; y++) set(x, y, z, M.STONE); // below the lowest turn it is too low to walk
    if (d >= w.r1 && t > TAU - .1) for (let y = w.y0 + 14; y < w.y1 + 3; y++) if ((y - w.y0) % drop >= drop - 4 || y >= w.y1) set(x, y, z, M.STONE); // the end of the first turn passes below the way in
    gh[i] = gf[i] = walk(a, 0);
  }
  // rocks around the mouth
  for (let k = 0; k < 11; k++) { const a = w.a + .72 + k / 10 * (TAU - 1.3), h = 6 + c.h2(k, 5) * 6, x0 = w.x + cos(a) * 15.2, z0 = w.z + sin(a) * 15.2; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const x = round(x0 + u), z = round(z0 + v), i = I(x, z), d = (hypot(u, v) / 3.4) ** 3; if (hypot(x - w.x, z - w.z) < w.r2 + 1.2 || d > 1) continue; const t = round(h * (1 - d * .45) + c.h2(x, z) * 1.4); for (let y = w.y1; y < w.y1 + t; y++) set(x, y, z, c.n3(x * .3, y * .3, z * .3) > .55 ? M.MOSS : c.h2(x + y * 3, z) > .5 ? M.BOULDER1 : M.BOULDER2); gh[i] = gf[i] = max(gh[i], w.y1 + t); gm[i] = M.MOSS; lock[i] = 7; } }
}
// The tunnel from the floor of the well: eight wide, ten high, so that the camera has room in the bends, rough walls.
function tunnel(c) {
  const { set, get, axis, I, lock, gh, h2, n3, W } = c, y0 = WELL.y0, seen = new Set();
  for (const [x, z] of axis) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const X = floor(x) + u, Z = floor(z) + v, d = hypot(X + .5 - x, Z + .5 - z), i = I(X, Z); if (hypot(X - WELL.x, Z - WELL.z) < WELL.r0) continue; if (d < 3.9) { seen.add(i); const top = y0 + 10 - (d > 3.1 ? 3 : d > 2.2 ? 1 : 0); if (gh[i] <= y0 + 1 && lock[i] !== 4) continue; for (let y = y0; y < top; y++) set(X, y, Z, 0); set(X, y0 - 1, Z, M.EARTH); } }
  for (const i of seen) { const X = i % W, Z = i / W | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has(i + a + b * W)) for (let y = y0; y < y0 + 11; y++) if (SOLID[get(X + a, y, Z + b)] && hypot(X + a - WELL.x, Z + b - WELL.z) > WELL.r2) set(X + a, y, Z + b, n3(X * .4, y * .4, Z * .4) > .5 ? M.BOULDER1 : M.BOULDER2); }
}
// The edge of the box, where no wall of the plan stands. Nobody gets there.
export function rim({ I, get, set, gh, lock, n2, h2, W, D }) { const put = (x, z, k) => { const i = I(x, z), y = round(gh[i]); if (lock[i]) return; const h = 5 + (n2(k * .13, 2.2) > .5 ? 1 : 0); for (let v = y; v < y + h; v++) if (!SOLID[get(x, v, z)]) set(x, v, z, v === y + h - 1 ? M.MOSS : h2(x + v, z) > .5 ? M.STONE : M.STONE2); }; for (let x = 4; x < W - 4; x++) for (const z of [4, 5, D - 6, D - 5]) put(x, z, x); for (let z = 4; z < D - 4; z++) for (const x of [4, 5, W - 6, W - 5]) put(x, z, z); }

// Where the road ends: a gate of iron. The big voxels stop the player, the small ones are what one sees.
export function ends(c) {
  const { I, inb, gh, lock, set, fine: f, late } = c;
  for (const [, x, z, r, half] of c.ends) {
    const ux = cos(r), uz = sin(r), cells = new Map(); let y = 0; for (let s = -half; s <= half; s += .4) { const X = floor(x + ux * s), Z = floor(z + uz * s); if (!inb(X, Z) || lock[I(X, Z)] === 7) continue; cells.set(I(X, Z), [X, Z, round(gh[I(X, Z)])]); y = max(y, round(gh[I(X, Z)])); }
    for (const [X, Z, g] of cells.values()) { for (let v = g; v < y + 7; v++) set(X, v, Z, M.IRON); lock[I(X, Z)] = 7; }
    late.push(() => {
      for (const [X, Z, g] of cells.values()) f.wipe(X, g, Z, X + 1, y + 7, Z + 1); const foot = s => (cells.get(I(floor(x + ux * s), floor(z + uz * s)))?.[2] ?? y) * 4, p = (s, v, h = 1) => { const X = round((x + ux * s) * 4), Z = round((z + uz * s) * 4); f.box(X, v, Z, X + 1, v + h, Z + 1, M.IRON); };
      for (let s = -half; s <= half; s += .25) { const g = foot(s), top = y * 4 + 22 + round(5 * cos(s / half * PI / 2)); if (round(s * 4) % 3 === 0) p(s, g, top - g); for (const v of [y * 4 + 3, y * 4 + 13, top - 3]) p(s, v); }
    });
  }
}

// A run-up downhill leads over a wall of six voxels. Where the highest ground beside a closing wall is less than 14 voxels below its top, posts that nobody sees stand on it
// (stampProps in player.js gives a lamp nine voxels to bump into). Where the garden rises steeply behind the wall, they stand higher. They come after everything else was drawn, so no lamp appears.
// Where a run-up led out of the garden, found with tools/jumps.mjs: [x0, z0, x1, z1] are low walls, with a height at the end anything else that nobody may stand on.
const LEAPS = { regaleira: [[250, 212, 260, 215], [62, 349, 67, 350, 57], [130, 483, 133, 487, 69]] }; // the wall above the lake, the corner of the terrace before the palace, the boulder beside the long house
export function guard({ I, inb, lock, gh, props, garden, W, D, lines, posts, roofs, level, name }) {
  for (const [x0, z0, x1, z1, y] of LEAPS[name] || []) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (y || lock[I(x, z)] === 7) for (const up of [0, 9]) props.push({ t: 'lamp', x, y: (y || gh[I(x, z)]) + up, z }); // two on top of each other, so that nobody lands on them either
  // the same on the edges of flat roofs, where the hill behind a house is nearly as high as its roof
  for (const i of roofs) { const x = i % W, z = i / W | 0; if ([1, -1, W, -W].every(d => roofs.has(i + d))) continue; let foot = 0; for (let b = -16; b <= 16; b++) for (let a = -16; a <= 16; a++) { const j = I(x + a, z + b); if (hypot(a, b) < 17 && inb(x + a, z + b) && lock[j] !== 7) foot = max(foot, gh[j]); } for (let y = gh[i]; y < foot + 14; y += 9) props.push({ t: 'lamp', x, y, z }); }
  for (const [x, y, z] of posts) props.push({ t: 'lamp', x, y, z });
  const road = new Uint8Array(W * D); for (const [x, z] of lines[0].q) for (let v = -13; v <= 13; v++) for (let u = -13; u <= 13; u++) { const X = floor(x + u), Z = floor(z + v); if (hypot(u, v) < 13 && X >= 0 && Z >= 0 && X < W && Z < D) road[I(X, Z)] = 1; }
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i] !== 7) continue; let foot = 0, edge = road[i], out = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const j = I(x + a, z + b); if (lock[j] !== 7) foot = max(foot, gh[j], level.get(j) || 0); if (!garden[j]) out = 1; } if (!(edge || out) || !foot) continue; let hill = 0; for (let b = -18; b <= 18; b += 3) for (let a = -18; a <= 18; a += 3) { const X = x + a, Z = z + b; if (hypot(a, b) < 19 && inb(X, Z) && lock[I(X, Z)] !== 7) hill = max(hill, gh[I(X, Z)]); } for (let y = gh[i], up = 0; y < foot + 14 || y < hill + 11; y += 9) if (++up < 5) props.push({ t: 'lamp', x, y, z }); }
}
