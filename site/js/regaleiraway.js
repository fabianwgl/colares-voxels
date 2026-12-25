// What was built in and around the garden of Quinta da Regaleira: the garden wall with its gates, the walls of the road, the deep well with its winding walk, the tunnel to the lake, and simple blocks in the right size for the buildings that come later.
import { M, SOLID } from './materials.js';
import { mason } from './castlewall.js';
import { WALL, GATES, WELL, BLOCKS } from './regaleiraplan.js';
import { boulder } from './castlehill.js';

const { floor, round, hypot, abs, max, min, ceil, sin, cos, atan2, PI } = Math, TAU = 2 * PI;
export function* buildGarden(c) {
  const { I, inb, gh, gf, gm, lock, set, get, col, h2, n2, lines, taken, garden } = c, S = mason(c), road = lines[0].q; c.S = S; c.posts = []; // posts: where else an invisible one has to stand
  const stone = (x, y, z) => n2(x * .3 + y * .2, z * .3) > .62 ? M.MOSS : h2(x * 3 + (y >> 1) * 7, z + (y >> 1) * 11) > .5 ? M.STONE2 : M.STONE;
  // A wall of whole voxels along a line of points [x, z], `up` above the highest ground beside it.
  const solid = (p, up, w = 1, skip = () => false) => { const high = new Map(); for (let k = 0; k < p.length - 1; k++) { const [a, b] = p[k], [e, f] = p[k + 1], l = hypot(e - a, f - b), n = ceil(l * 3); for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n, z = b + (f - b) * i / n; let g = 0; for (let v = -4; v <= 4; v += 2) for (let u = -4; u <= 4; u += 2) { const X = floor(x + u), Z = floor(z + v); if (inb(X, Z) && lock[I(X, Z)] !== 7) g = max(g, gh[I(X, Z)]); } for (let v = -w; v <= w; v += .5) for (let u = -w; u <= w; u += .5) { const X = floor(x + u), Z = floor(z + v); if (hypot(u, v) > w || !inb(X, Z) || skip(X, Z)) continue; const j = I(X, Z); high.set(j, max(high.get(j) || 0, g + up)); } } } for (const [i, t] of high) { const x = i % c.W, z = i / c.W | 0; if (lock[i] === 7) continue; for (let y = gh[i]; y < t; y++) set(x, y, z, stone(x, y, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; } };
  c.solid = solid; c.stone = stone;

  // low walls on the edge of the paths, on the side of the valley
  for (const [x, z, y] of c.rails) { const i = I(x, z), t = round(y) + 2; if (lock[i] || gh[i] >= t) continue; let by = 0; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const j = I(x + u, z + v); if (lock[j] > 0 && lock[j] < 4 && abs(gh[j] - y) > 3 && gh[j] < y) by = 1; } if (by && h2(x, z) > 2) continue; for (let v = min(gh[i], t - 1); v < t; v++) set(x, v, z, stone(x, v, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; }

  // --- the road: garden wall on the left, a low wall to the valley on the right, and high walls of other gardens before one gets to Regaleira ---
  const at = (d, a, b) => road.filter(q => q[1] >= a && q[1] <= b).map(([x, z, y, nx, nz]) => [x + nx * d, z + nz * d, y]), gate = ([x, z, r, half]) => (X, Z) => { const u = X + .5 - x, v = Z + .5 - z; return abs(u * cos(r) + v * sin(r)) < half && abs(v * cos(r) - u * sin(r)) < 6; }, main = gate(GATES.main), pal = gate(GATES.palace), st = gate(GATES.stables), door = (X, Z) => main(X, Z) || pal(X, Z) || st(X, Z);
  const left = at(-9.6, 187, 572).filter((q, i) => i % 2 === 0).map(([x, z, y]) => { let g = 0; for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const j = I(floor(x) + u, floor(z) + v); if (garden[j]) g = max(g, gh[j]); } return [x, z, max(y, g - 8)]; }), before = at(-9.6, 5, 188).filter((q, i) => i % 2 === 0), right = at(9.4, 4, 636).filter((q, i) => i % 2 === 0), after = at(-9.6, 582, 636).filter((q, i) => i % 2 === 0);
  const wall = (p, h, o = {}) => { let run = []; const put = () => { if (run.length > 2) S.wall(run, { h, style: 'low', w: 2, out: -1, ...o }); run = []; }; for (const q of p) if (door(floor(q[0]), floor(q[1]))) put(); else run.push(q); put(); };
  wall(left, 13, { seed: 2 }); wall(before, 9, { seed: 3, style: 'wild' }); wall(after, 9, { seed: 4, style: 'wild' }); wall(right, 4, { out: 1, seed: 5, w: 1.6 });
  solid(WALL, 9, 1.1, door); yield [.36, 'Building the garden'];
  arch(c, S, GATES.main, 13, 21); arch(c, S, GATES.stables, 10, 14); arch(c, S, GATES.palace, 10, 13);
  { const { q, r } = lines.find(l => l.kind === 'bridge'), deck = new Map(); for (const [x, z, y] of q) for (let v = -r; v <= r; v += .5) for (let u = -r; u <= r; u += .5) { const d = hypot(u, v); if (d <= r) { const X = floor(x + u), Z = floor(z + v), i = I(X, Z), e = deck.get(i); if (!e || d < e[1]) deck.set(i, [y, d, X, Z]); } } // the path over the gate, on an arch where the drive runs below
    for (const [i, [y, d, X, Z]] of deck) { const t = round(y); if (gh[i] >= t - 1) continue; const free = lock[i] === 2 || lock[i] === 1; for (let v = free ? t - 3 : gh[i]; v < t; v++) set(X, v, Z, v === t - 1 ? M.PAVE : stone(X, v, Z)); for (let v = t; v < t + 8; v++) set(X, v, Z, 0); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = I(X + a, Z + b); if (!deck.has(j) && gh[j] < t - 3) for (let v = t - 3; v < t + 3; v++) set(X + a, v, Z + b, stone(X + a, v, Z + b)); if (!deck.has(j) && gh[j] < t - 3) for (const y of [t + 3, t + 10]) c.posts.push([X + a, y, Z + b]); } if (!free) { gh[i] = gf[i] = t; gm[i] = M.PAVE; lock[i] = 2; } } }
  well(c); tunnel(c); yield [.38, 'Digging the well'];

  // --- the buildings of the next cards as simple blocks ---
  const block = (x, z, y0, y1, m) => { const i = I(x, z); for (let y = min(y0, gh[i]); y < y1; y++) set(x, y, z, M[m]); gh[i] = gf[i] = max(gh[i], y1); gm[i] = M[m]; lock[i] = 7; };
  for (const b of BLOCKS) { if (b.p) { c.over(b.p, (i, x, z) => block(x, z, b.y[0], b.y[1], b.m)); continue; } const [x, z, r] = b.at; for (let v = -ceil(r); v <= r; v++) for (let u = -ceil(r); u <= r; u++) { const d = hypot(u, v); if (d <= r) block(floor(x + u), floor(z + v), b.y[0], b.tip ? round(b.y[1] + (b.tip - b.y[1]) * (1 - d / r)) : b.y[1], b.m); } }
  c.roofs = new Set(); for (const b of BLOCKS) if (b.p) c.over(b.p, i => c.roofs.add(i));
  solid([[62.5, 353], [66.5, 353], [66.5, 358], [64, 359]], 7, .9); rim(c); ends(c);
  // a tree beside a closing wall would be a ladder
  for (let i = 0; i < taken.length; i++) if (lock[i] === 7) { const x = i % c.W, z = i / c.W | 0; let edge = 0; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (inb(x + a, z + b) && !garden[I(x + a, z + b)]) edge = 1; if (edge) for (let v = -9; v <= 9; v++) for (let u = -9; u <= 9; u++) if (inb(x + u, z + v) && hypot(u, v) < 9.5) taken[I(x + u, z + v)] = 1; }
  for (const i of c.roofs) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) taken[i + u + v * c.W] = 1;
  // no trees between the bend before the main gate and the palace, and none on the terraces
  for (let z = 300; z < 420; z++) for (let x = 10; x < 200; x++) if (garden[I(x, z)] && h2(x >> 3, z >> 3) > .25) taken[I(x, z)] = 1; for (let z = 5; z < c.D - 5; z++) for (let x = 5; x < c.W - 5; x++) if (hypot(x - WELL.x, z - WELL.z) < 26) taken[I(x, z)] = 1;
}

// A gate in the wall: two pillars and an arch between them. inner: height of the opening, high: of the whole thing.
function arch(c, S, [x, z, r, half], inner, high) {
  const { I, inb, gh, gf, gm, lock, set, get } = c, ux = cos(r), uz = sin(r), foot = round(gh[I(floor(x), floor(z))]);
  for (let s = -half - 3.5; s <= half + 3.5; s += .4) for (let d = -1.6; d <= 1.6; d += .4) { const X = floor(x + ux * s - uz * d), Z = floor(z + uz * s + ux * d); if (!inb(X, Z)) continue; const i = I(X, Z), a = abs(s), y0 = a >= half ? gh[i] : foot + round(inner - 3 + 3 * Math.sqrt(max(0, 1 - (a / half) ** 2))); for (let y = y0; y < foot + high; y++) set(X, y, Z, y > foot + high - 2 ? M.CAP : c.stone(X, y, Z)); c.posts.push([X, foot + high, Z]); if (a >= half && lock[i] !== 7) { gh[i] = gf[i] = foot + high; gm[i] = M.CAP; lock[i] = 7; } }
}

// The well: a round shaft, a walk that winds down around it three times behind a low wall with pillars, and a ring of rocks around its mouth with one way in.
function well(c) {
  const { I, set, gh, gf, gm, lock, stone } = c, w = WELL, R = ceil(w.r2 + 2), drop = (w.y1 - w.y0) / w.turns, walk = (a, k) => w.y1 - round(((a - w.a + TAU * 9) % TAU + TAU * k) / TAU * drop);
  for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
    const x = w.x + u, z = w.z + v, i = I(x, z), d = hypot(u, v), a = atan2(v, u); if (d > w.r2 + 1.2) continue; const t = ((a - w.a + TAU * 9) % TAU);
    for (let y = w.y0; y < w.y1 + 14; y++) set(x, y, z, 0); set(x, w.y0 - 1, z, M.STEP); lock[i] = 4; gh[i] = w.y0; gm[i] = M.STEP;
    if (d <= w.r0) { gh[i] = gf[i] = w.y0; continue; }
    if (d > w.r2) { const way = t < .42 || t > TAU - .12; for (let y = w.y0; y < w.y1 + (way ? 0 : 3); y++) set(x, y, z, stone(x, y, z)); gh[i] = gf[i] = w.y1 + (way ? 0 : 3); gm[i] = M.STONE2; continue; }
    const pillar = d < w.r1 && abs((t + .2) % (TAU / 8) - .2) < .13;
    for (let k = 0; k < w.turns; k++) { const y = walk(a, k), e = d < w.r1; for (let q = max(w.y0, y - 3); q < y; q++) set(x, q, z, q === y - 1 ? M.STEP : M.STONE2); if (e && y > w.y0 + 1) for (let q = y; q < y + (k || t > .3 ? 3 : 3); q++) set(x, q, z, M.STONE); if (pillar) for (let q = y; q < y + drop && q < w.y1 + 3; q++) set(x, q, z, M.STONE); }
    if (d >= w.r1 && t > TAU - .1) for (let y = w.y0 + 14; y < w.y1 + 3; y++) if ((y - w.y0) % drop >= drop - 4 || y >= w.y1) set(x, y, z, M.STONE); // the end of the first turn passes below the way in
    gh[i] = gf[i] = walk(a, 0);
  }
  // rocks around the mouth
  for (let k = 0; k < 11; k++) { const a = w.a + .72 + k / 10 * (TAU - 1.3), h = 6 + c.h2(k, 5) * 6, x0 = w.x + cos(a) * 15.2, z0 = w.z + sin(a) * 15.2; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const x = round(x0 + u), z = round(z0 + v), i = I(x, z), d = (hypot(u, v) / 3.4) ** 3; if (hypot(x - w.x, z - w.z) < w.r2 + 1.2 || d > 1) continue; const t = round(h * (1 - d * .45) + c.h2(x, z) * 1.4); for (let y = w.y1; y < w.y1 + t; y++) set(x, y, z, c.n3(x * .3, y * .3, z * .3) > .55 ? M.MOSS : c.h2(x + y * 3, z) > .5 ? M.BOULDER1 : M.BOULDER2); gh[i] = gf[i] = max(gh[i], w.y1 + t); gm[i] = M.MOSS; lock[i] = 7; } }
}
// The tunnel from the floor of the well: five wide, nine high, rough walls.
function tunnel(c) {
  const { set, get, axis, I, lock, gh, h2, n3, W } = c, y0 = WELL.y0, seen = new Set();
  for (const [x, z] of axis) for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const X = floor(x) + u, Z = floor(z) + v, d = hypot(X + .5 - x, Z + .5 - z), i = I(X, Z); if (hypot(X - WELL.x, Z - WELL.z) < WELL.r0) continue; if (d < 2.9) { seen.add(i); const top = y0 + 9 - (d > 2 ? 2 : 0); if (gh[i] <= y0 + 1 && lock[i] !== 4) continue; for (let y = y0; y < top; y++) set(X, y, Z, 0); set(X, y0 - 1, Z, M.EARTH); } }
  for (const i of seen) { const X = i % W, Z = i / W | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has(i + a + b * W)) for (let y = y0; y < y0 + 10; y++) if (SOLID[get(X + a, y, Z + b)] && hypot(X + a - WELL.x, Z + b - WELL.z) > WELL.r2) set(X + a, y, Z + b, n3(X * .4, y * .4, Z * .4) > .5 ? M.BOULDER1 : M.BOULDER2); }
}
// The edge of the box, where no wall of the plan stands. Nobody gets there.
function rim({ I, get, set, gh, lock, n2, h2, W, D }) { const put = (x, z, k) => { const i = I(x, z), y = round(gh[i]); if (lock[i]) return; const h = 5 + (n2(k * .13, 2.2) > .5 ? 1 : 0); for (let v = y; v < y + h; v++) if (!SOLID[get(x, v, z)]) set(x, v, z, v === y + h - 1 ? M.MOSS : h2(x + v, z) > .5 ? M.STONE : M.STONE2); }; for (let x = 4; x < W - 4; x++) for (const z of [4, 5, D - 6, D - 5]) put(x, z, x); for (let z = 4; z < D - 4; z++) for (const x of [4, 5, W - 6, W - 5]) put(x, z, z); }

// Where the road ends: a gate of iron. The big voxels stop the player, the small ones are what one sees.
function ends(c) {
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
// (stampProps in player.js gives a lamp nine voxels to bump into). They come after everything else was drawn, so no lamp appears.
export function guard({ I, inb, lock, gh, props, garden, W, D, lines, posts, roofs }) {
  // the same on the edges of flat roofs, where the hill behind a house is nearly as high as its roof
  for (const i of roofs) { const x = i % W, z = i / W | 0; if ([1, -1, W, -W].every(d => roofs.has(i + d))) continue; let foot = 0; for (let b = -16; b <= 16; b++) for (let a = -16; a <= 16; a++) { const j = I(x + a, z + b); if (hypot(a, b) < 17 && inb(x + a, z + b) && lock[j] !== 7) foot = max(foot, gh[j]); } for (let y = gh[i]; y < foot + 14; y += 9) props.push({ t: 'lamp', x, y, z }); }
  for (const [x, y, z] of posts) props.push({ t: 'lamp', x, y, z });
  const road = new Uint8Array(W * D); for (const [x, z] of lines[0].q) for (let v = -13; v <= 13; v++) for (let u = -13; u <= 13; u++) { const X = floor(x + u), Z = floor(z + v); if (hypot(u, v) < 13 && X >= 0 && Z >= 0 && X < W && Z < D) road[I(X, Z)] = 1; }
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i] !== 7) continue; let foot = 0, edge = road[i], out = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const j = I(x + a, z + b); if (lock[j] !== 7) foot = max(foot, gh[j]); if (!garden[j]) out = 1; } if ((edge || out) && foot && gh[i] < foot + 14) props.push({ t: 'lamp', x, y: gh[i], z }); }
}
