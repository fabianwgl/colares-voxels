// The country around the village, in bigger and bigger blocks: coast, hamlets, pines and the hazy Serra de Sintra.
import { M } from './materials.js';
import { fbm, n2, h2, n3, h3 } from './world.js';
import { meshModel, unpack } from './mesh.js';
import { HOMES, SIDE, garden } from './homes.js';
import { sett } from './detail.js';

// Trees and shrubs of the near country are separate models, placed here as [name, x, y, z, scale, quarter turns, radius, height].

const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
export const COASTX = [[-4200, -500], [-3000, -160], [-2100, 40], [-1500, -60], [-900, 70], [-400, 150], [-60, 118], [700, 200], [860, 300], [1040, 380], [1200, 330], [1420, 150], [1800, 60], [2300, -160], [2900, -420], [3300, -380], [4400, 200]];
export const coastX = z => { for (let i = 0; i < COASTX.length - 1; i++) { const [a, x] = COASTX[i], [b, y] = COASTX[i + 1]; if (z <= b) return mix(x, y, ss(a, b, z)) + (fbm(z * .008, 3.3, 3) - .5) * 70; } return 200; };
// Ground height far from the village: rolling fields, one river mouth, granite hills in the south-east.
export function hills(x, z) {
  const e = x - coastX(z), bay = Math.exp(-(((z - 1040) / 170) ** 2)), roll = (fbm(x * .0021 + 5, z * .0021, 4) - .5) * 190, serra = 900 * Math.exp(-(((x - 2500) / 1050) ** 2 + ((z - 2350) / 700) ** 2)) * (.62 + .6 * fbm(x * .0017, z * .0017 + 8, 4)) + 420 * Math.exp(-(((x - 900) / 900) ** 2 + ((z - 2900) / 520) ** 2));
  return Math.max(16, (118 + roll + Math.max(0, e) * .022 + serra) * (1 - bay * .8 * (1 - ss(0, 1500, e))));
}
// The cliff steps back in ledges instead of standing as one wall. Far away, where the blocks are large, over a wider strip, or every block becomes a pillar with a dark side.
const ledge = (h, e, x, z, wide) => { const w = (12 + 26 * n2(z * .013, 4.2)) * wide, f = Math.min(1, Math.max(0, e / w)), st = 5 + 4 * n2(z * .03, 9.1); if (f >= 1) return h; const v = 15 + (h - 15) * Math.pow(f, .62); return Math.min(h, Math.floor(v / st) * st + (v % st) * .25); };
export const scarp = (h, x, z, wide) => ledge(h, x - coastX(z) + (n2(x * .09, z * .09) - .5) * 10, x, z, wide);
// Beside the village the coast goes on where the village stops: the foot of its cliff at the southern and at the northern edge, drifting over to the coast of the country, which it has reached after 310 voxels, so that the sea and the tram ride find the coast where they expect it.
const FOOT = [115, 183];
export const footX = z => { const s = z > 320 ? 1 : 0, d = s ? z - 640 : -z; return d <= 0 ? FOOT[s] : coastX(z) + (FOOT[s] - coastX(s ? 640 : 0)) * (1 - ss(0, 150, d)) + ((n2(z * .045, 3.7) - .5) * 24 * ss(4, 44, d) + (n2(z * .17, 8.2) - .5) * 9 * ss(2, 18, d)) * (1 - ss(160, 310, d)); };
// The last row of the village on both sides as a height profile, and its layers of rock, read back from the finished cubes.
const brims = new WeakMap(), slope = (x, z) => (n2(x * .014, z * .014) - .5) * 16 + x * .035 - z * .02 + (n2(x * .06, z * .06) - .5) * 3; // the tilt of the layers, as in world.js
function brim(world) {
  let b = brims.get(world); if (b) return b; const { W, H, D, vox, gh, coastDist: sd } = world, n = new Uint16Array(400 * 5), lay = new Uint8Array(400);
  const rows = [0, D - 1].map(z => Float32Array.from({ length: W }, (_, x) => { const i = z * W + x; if (sd[i] <= 0) return gh[i]; let y = H - 1; while (y > 0 && !(vox[i * H + y] >= M.ROCK1 && vox[i * H + y] <= M.EARTH)) y--; return y + 1; }));
  for (const z0 of [0, D - 60]) for (let z = z0; z < z0 + 60; z++) for (let x = 100; x < 260; x++) { const i = z * W + x, o = Math.round(slope(x, z)) + 20, y0 = sd[i] > 0 ? 24 : Math.max(24, gh[i] - 58); for (let y = y0; y < gh[i] - 3 || (sd[i] > 0 && y < 120); y++) { const m = vox[i * H + y], k = y + o; if (m >= M.ROCK1 && m <= M.ROCK4 && k >= 0 && k < 400) n[k * 5 + m - M.ROCK1]++; } }
  for (let k = 0; k < 400; k++) { let best = 0; for (let j = 0; j < 4; j++) if (n[k * 5 + j] > best) { best = n[k * 5 + j]; lay[k] = M.ROCK1 + j; } }
  const jut = new Int8Array(400); for (let k = 0, j = 0, v = 0; k < 400; k++, j--) { if (j <= 0 || lay[k] !== lay[k - 1]) { j = 2 + h2(k, 31) * 5 | 0; v = lay[k] === M.ROCK4 ? -2 : [-1, 0, 1, 2, 3][h2(k, 17) * 5 | 0]; } jut[k] = v; } brims.set(world, b = { rows, lay, jut }); return b; // jut: how far a layer stands out towards the sea, or back
}
// Boulders in the surf at the foot of the cliff, with flat sides like those of the village: the top of the highest one here, or 0.
const rocks = (x, z, e) => { if (e < -46 || e > 12) return 0; let top = 0; const X = Math.floor(x / 9), Z = Math.floor(z / 9); for (let k = Z - 1; k <= Z + 1; k++) for (let i = X - 1; i <= X + 1; i++) { const r = h2(i * 5 + 1, k * 7 + 3); if (r > .8 - Math.max(0, -e) / 46 * .85) continue; const q = h2(i * 11, k * 3 + 5), a = 2.4 + q * q * 6, t = r * 9, u = x - (i + .2 + h2(i, k * 13) * .6) * 9, v = z - (k + .2 + h2(i * 17, k) * .6) * 9, p = Math.abs(u * Math.cos(t) + v * Math.sin(t)), w = Math.abs(v * Math.cos(t) - u * Math.sin(t)) * 1.25, d = Math.max(p, w, (p + w) * .72) / a; if (d < 1) top = Math.max(top, 12.5 + q * 3 + a * .85 * (1 - d * d * d) + (p - w) * .25); } return top; };
// Height of the coast beside the village. At the edge it is the section of the village itself, further out it becomes the ledges of the country. into: how far inland, stone: a boulder lies here.
let into = 0, stone = false;
function shore(world, x, z, d) {
  const { W, D, gh } = world, s = z > D / 2 ? 1 : 0, F = footX(z), e = into = x - F, X = Math.min(W - 3, Math.max(2, x - (F - FOOT[s]) * (1 - ss(60, 220, e)))), row = brim(world).rows[s], q = Math.min(W - 3, Math.max(2, X - .5 + (n2(x * .11, z * .11) - .5) * 11 * ss(1, 11, d)));
  let near = mix(row[q | 0], row[(q | 0) + 1], q % 1); if (e < 2) near = 8 + (near - 8) * (1 - ss(1, 14 + 12 * n2(x * .1, z * .1), d));
  const flat = mix(gh[(s ? D - 3 : 2) * W + (X | 0)], hills(x, z), ss(10, 260, d)), far = e > 0 ? ledge(Math.max(16, flat), e + (n2(x * .09, z * .09) - .5) * 10, x, z, 1.7 - .7 * ss(120, 260, d)) : 0;
  const h = mix(near, far, ss(4, 84, d + (n2(x * .05, z * .05) - .5) * 44 * ss(4, 30, d))), r = rocks(x, z, e) * ss(0, 5, d); stone = r > h; return stone ? r : h < 11 ? 0 : h;
}
// The true slope of the ground inside, between the middles of four voxels.
const level = ({ W, gf, gh }, x, z) => { const g = gf || gh, a = Math.floor(x - .5), b = Math.floor(z - .5), u = x - .5 - a, v = z - .5 - b, i = b * W + a; return mix(mix(g[i], g[i + 1], u), mix(g[i + W], g[i + W + 1], u), v); };
// Ground height at any point outside the village; near the border it follows the village's own ground, and with `near` 2 that of another place without its steps, a little uneven, or each step would run on as a line drawn with a ruler.
export function country(world, x, z, near) { const { W, D, gh, hills: own } = world; into = 999; stone = false; if (near && !own && x < 420 && (z < 0 || z > D)) return shore(world, x, z, z < 0 ? -z : z - D); const cx = Math.min(W - 3, Math.max(2, x)), cz = Math.min(D - 3, Math.max(2, z)), d = Math.hypot(x - cx, z - cz); if (own) return near ? mix(near === 2 ? level(world, cx, cz) + (n2(x * .05, z * .05) - .5) * 1.4 * ss(3, 26, d) : gh[(cz | 0) * W + (cx | 0)], own(x, z), ss(10, own.join || 260, d)) : own(x, z); /* Sintra has its own hills and no coast */ if (!(x > coastX(z) || (d < 60 && x > W / 2))) return 0; const far = scarp(hills(x, z), x, z, near ? 1 : 4); return near ? mix(gh[(cz | 0) * W + (cx | 0)], far, ss(10, 260, d)) : far; }
export const LAY = []; for (let y = 0, k = 0; y < 1400; k++) { const n = 2 + Math.floor(h2(k, 7) * 5), r = h2(k, 13), soft = r < .3; for (let j = 0; j < n; j++) LAY[y++] = { soft, m: soft ? M.ROCK4 : r < .5 ? M.ROCK3 : r < .8 ? M.ROCK2 : M.ROCK1 }; } const clampi = v => Math.max(0, Math.min(1399, Math.round(v)));
// Where a street leads out of a place (`exits` in atlas.js), it runs on in the country in the direction of its last steps, with a soft bend, until it is out of sight. The answer is the ground of its last stretch inside the place, -1 for the verge without trees, `v` wide, and 0 anywhere else.
const trail = ({ W, H, D, vox, gh, trails }) => trails?.length ? (x, z, v = 9) => { for (const { x: ex, z: ez, from: [fx, , fz], half, far = 340 } of trails) { const l = Math.hypot(ex - fx, ez - fz), a = (ex - fx) / l, b = (ez - fz) / l, t = (x - ex) * a + (z - ez) * b; if (t < 0 || t > far) continue; const s = (x - ex) * b - (z - ez) * a + (ex < W / 2 ? 46 : -46) * ss(30, 330, t); if (Math.abs(s) > half + v) continue; if (Math.abs(s) > half) return -1; const i = Math.min(D - 1, Math.max(0, Math.round(ez + b * 3 - a * s))) * W + Math.min(W - 1, Math.max(0, Math.round(ex + a * 3 + b * s))), m = vox[i * H + gh[i] - 1]; return m && m !== 255 ? m : M.PATH; } return 0; } : null;
// Beside such a street the country is finer, so that it does not change its look where the place ends: for the first voxels as fine as the place itself, with the same stones and rails, then with whole voxels, and coarse further out. The answer is [x0, z0, x1, z1, size of a voxel] for each stretch.
const NIGH = 48; // also on a phone, whose upright picture shows more than 24 of them
const verge = ({ W, D, trails }) => (trails || []).filter(t => t.name).flatMap(({ x, z, out: [a, b], from: [fx, , fz], half, far = 340 }) => { const side = Math.abs(a) > Math.abs(b), sgn = side ? Math.sign(a) : Math.sign(b), edge = side ? a > 0 ? W - x : x : b > 0 ? D - z : z, tilt = side ? (z - fz) / Math.abs(x - fx) : (x - fx) / Math.abs(z - fz), end = Math.min(far, 128) + 3 & ~3, l = [];
  for (let p = 0; p < end;) { const fine = p < NIGH, q = Math.min(p + 12, end), c = (side ? z : x) + tilt * edge, w = half * Math.hypot(1, tilt) + (fine ? 3 : 7 + p * .06), lo = Math.floor((c + Math.min(tilt * p, tilt * q) - w) / 4) * 4, hi = Math.ceil((c + Math.max(tilt * p, tilt * q) + w) / 4) * 4, u = side ? sgn > 0 ? W + p : -q : sgn > 0 ? D + p : -q; l.push(side ? [u, lo, u + q - p, hi, fine ? .25 : 1] : [lo, u, hi, u + q - p, fine ? .25 : 1]); p = q; } return l; });
// The surface of its first stretch: [material, how far it lies lower] of a small voxel, or nothing beside the street. The stones get lost little by little.
const surface = (world, lead) => { const { W, D, rail, trails } = world, NAMED = trails.filter(t => t.name); return (x, z) => { let m = lead(x, z, 0); if (m <= 0) return null; const X = Math.floor(x * 4), Z = Math.floor(z * 4), out = Math.max(-x, x - W, -z, z - D), worn = n2(x * .3, z * .3) < ss(NIGH * .55, NIGH, out);
  if (rail) for (const { x: ex, z: ez, out: [a, b], half } of NAMED) { const u = Math.floor((Math.abs(a) > .5 ? ex + a * 3 : x) * 4), v = Math.floor((Math.abs(a) > .5 ? z : ez + b * 3) * 4); if (Math.abs((x - ex) * b - (z - ez) * a) <= half && u >= 0 && v >= 0 && u < W * 4 && v < D * 4 && rail[(v >> 2) * W + (u >> 2)] >> (u & 3) + (v & 3) * 4 & 1) return [M.RAIL, 0]; }
  if (m !== M.COBBLE && m !== M.COBBLED && m !== M.PAVE || worn) return [m, 0]; const s = sett(m, X, Z); return s ? [s, 0] : [M.JOINT, 1]; }; };
// One square ring of country. Heights are worked out first, so trees and houses may cross from one tile of the mesh to the next.
const ring = (world, cell, x0, z0, nx, nz, holes, near, trees, seam) => {
  const past = border(world), woods = world.woods || 0, close = cell <= 4, lead = close ? trail(world) : null, near4 = cell < 1, out = [], P = 60, E = 9, T = new Int16Array(nx * nz), { round, hypot, max, min, abs, ceil, floor } = Math;
  const tr = world.track, rail = (x, z) => tr ? tr.bed(x, z) : 99, h = (x, z) => { let v = country(world, x, z, seam ? 2 : near); const q = close && v ? rail(x, z) : 99; return q < 26 ? mix(tr.level(x, z) - cell - .3, v, ss(5.5, 24, q)) : v; };
  const inHole = (x, z) => holes.some(o => x + cell > o[0] && x < o[2] && z + cell > o[1] && z < o[3]), coast = close && !world.hills, layer = coast && brim(world).lay, jut = coast && brim(world).jut, top = near4 && lead ? surface(world, lead) : () => null, skin = new Uint8Array(near4 ? nx * nz : 0), land = new Uint16Array(coast ? nx * nz : 0), rocky = new Uint8Array(coast ? nx * nz : 0);
  for (let Z = 0; Z < nz; Z++) for (let X = 0; X < nx; X++) { const x = x0 + X * cell, z = z0 + Z * cell; T[Z * nx + X] = inHole(x, z) ? 0 : near4 ? ceil(h(floor(x) + .5, floor(z) + .5)) / cell : ceil(h(x + cell / 2, z + cell / 2) / cell); if (near4) { const s = top(x + cell / 2, z + cell / 2); if (s) { T[Z * nx + X] = round(country(world, x + cell / 2, z + cell / 2, 2) / cell) - s[1]; skin[Z * nx + X] = s[0]; } } if (seam && (!X || !Z || X === nx - 1 || Z === nz - 1) && T[Z * nx + X]) T[Z * nx + X]--; if (coast && T[Z * nx + X]) { land[Z * nx + X] = max(0, min(999, into)); rocky[Z * nx + X] = stone ? 1 + (h2(floor(x / 7), floor(z / 7)) * 3 | 0) : 0; } }
  const at = (X, Z) => X < 0 || Z < 0 || X >= nx || Z >= nz ? 0 : T[Z * nx + X], tiny = cell <= 2, k1 = 4 / cell;
  const blob = (set, get, x, y, z, rx, ry, tones, salt) => { for (let v = -ceil(rx); v <= rx; v++) for (let u = -ceil(rx); u <= rx; u++) for (let q = -ceil(ry); q <= ry; q++) { const d = hypot(u / rx, q / ry, v / rx) + (h2(u * 7 + salt, v * 11 + q * 5) - .5) * .5; if (d > 1 || get(x + u, y + q, z + v)) continue; set(x + u, y + q, z + v, tones[q > ry * .25 ? 2 : q < -ry * .35 ? 0 : 1]); } };
  const OAK = [M.LEAFLO, M.BUSH1, M.BUSH2];
  // Where a pine, an oak or a shrub stands on the near rings, and which ground lies in its shade.
  const shade = new Uint8Array(close ? nx * nz : 0), built = new Uint8Array(close ? nx * nz : 0), taken = (X, Z, R) => { const q = ceil(R / cell); for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (X + u >= 0 && Z + v >= 0 && X + u < nx && Z + v < nz && built[(Z + v) * nx + X + u]) return true; return false; }, plant = (X, Z, t, r) => {
    const x = x0 + X * cell, z = z0 + Z * cell, high = t * cell > 330, wood = n2(x * .012 + 9, z * .012) + (woods && woods(x, z)), c = r * 5000 % 1; let kind = '', R = 0;
    if (high) { if (wood > .5 && r > .9) { kind = 'oak' + (c * 2 | 0); R = 5 + c * 2; } }
    else if (r > (tiny ? .9983 : .9935) || (wood > .6 && r > (tiny ? .991 : .965))) { const o = c > .84; kind = o ? 'oak' + (r * 7e4 % 2 | 0) : 'pine' + (r * 7e4 % 3 | 0); R = o ? 5.5 + r * 777 % 2 : 9.5 + r * 777 % 5; }
    else if (r > (tiny ? .986 : .95) && (wood > .36 || (tiny && past(x, z) < 40))) { kind = 'bush' + (r * 7e4 % 3 | 0); R = 2.6 + r * 333 % 2.4; }
    if (!kind || rail(x, z) < R + 5 || taken(X, Z, R * .8) || lead && lead(x, z, R + 1)) return; if (coast && R > 5) for (const [u, v] of [[-8, 0], [8, 0], [0, -8], [0, 8], [-4, 0]]) if (abs(at(X + round(u / cell), Z + round(v / cell)) - t) * cell > 7 && !inHole(x + u, z + v)) return; /* no tree on the face of the cliff */ const own = { pine0: 13, pine1: 10.5, pine2: 11, oak0: 6.5, oak1: 5, bush0: 3.4, bush1: 3, bush2: 4.6 }[kind]; trees.push([kind, x + cell / 2, t * cell - .5, z + cell / 2, R / own, r * 9e4 % 4 | 0, R, kind[0] === 'p' ? R * 2 : R * 1.9]);
    const q = ceil(R * .8 / cell); for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (u * u + v * v <= q * q && X + u >= 0 && Z + v >= 0 && X + u < nx && Z + v < nz) shade[(Z + v) * nx + X + u] = 1;
  };
  const homes = (X, Z, t, r) => { if (cell < 2) return false; const x = x0 + X * cell, z = z0 + Z * cell; if (rail(x, z) < 26 || lead && lead(x, z, 22)) return false; const more = world.hills?.homes?.(x, z) || 0, town = n2(x * .0042 + 20, z * .0042) + (abs(z - 1060) < 330 && x < 900 ? .2 : 0) + more * .5; return r < (tiny ? .0032 : close ? .011 : .05) * (1 + more * 5) && town > (close ? .46 : .55) && t * cell < 250; };
  const fields = []; // where the houses stand, for their gardens
  // Houses of the near rings are models too (homes.js). They stand apart from each other, on fairly level ground.
  if (close) for (let Z = 0; Z < nz; Z++) for (let X = 0; X < nx; X++) {
    const t = T[Z * nx + X], r = h2(X * 3 + cell, Z * 5), x = x0 + X * cell, z = z0 + Z * cell; if (!t || r > .06 || t * cell <= 26 || past(x, z) < 40 || !homes(X, Z, t, r)) continue; const o = HOMES[r * 7e5 % HOMES.length | 0], q = ceil(8 / cell); let lo = 999, hi = 0; for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) { const g = at(X + u, Z + v); lo = min(lo, g); hi = max(hi, g); }
    if (!lo || (hi - lo) * cell > 8 || taken(X, Z, o.r)) continue; trees.push([o.name, x + cell / 2, (lo + hi) / 2 * cell, z + cell / 2, 1, r * 9e6 % 4 | 0, o.r, o.h]); for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (X + u >= 0 && Z + v >= 0 && X + u < nx && Z + v < nz) built[(Z + v) * nx + X + u] = 1;
    fields.push([x + cell / 2, z + cell / 2, r * 9e6 % 4 | 0, r * 3e8 % 3 | 0, X, Z]);
  }
  // Walls and hedges around their gardens, where the ground is level enough and nothing is in the way. Each side stands at the height of its own ground.
  for (const [x, z, turn, kind, X, Z] of fields) {
    const l = garden(x, z, turn, kind), q = ceil((SIDE / 2 + 3) / cell), own = ceil(8 / cell), ys = []; let ok = true;
    for (let v = -q; v <= q && ok; v++) for (let u = -q; u <= q; u++) { const a = X + u, b = Z + v; if (!at(a, b) || abs(at(a, b) - at(X, Z)) * cell > 7 || (max(abs(u), abs(v)) > own && built[b * nx + a]) || rail(x + u * cell, z + v * cell) < 9 || past(x + u * cell, z + v * cell) < 22 || lead && lead(x + u * cell, z + v * cell, 3)) { ok = false; break; } }
    if (!ok) continue; for (const [n, a, b, t] of l) { const along = t % 2, g = []; for (let k = -12; k <= 12; k += 4) g.push(at(floor((along ? a : a + k) / cell - x0 / cell), floor((along ? b + k : b) / cell - z0 / cell)) * cell); const y = g.reduce((p, w) => p + w) / g.length; if (max(...g) - min(...g) > 6) { ok = false; break; } ys.push(round(max(y, max(...g) - 2.5))); }
    if (!ok) continue; l.forEach(([n, a, b, t], i) => trees.push([n, a, ys[i], b, 1, t, SIDE / 2 + 1, 6])); for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) built[(Z + v) * nx + X + u] = 1;
  }
  // A place may have a wood of its own (`grove`): there no tree grows by chance.
  const { grove, wooded, floor: litter } = world.hills || {}; if (grove && close && !near4) for (const [n, x, z, R, up, size, turn, solid] of grove(x0, z0, x0 + nx * cell, z0 + nz * cell)) {
    const X = floor((x - x0) / cell), Z = floor((z - z0) / cell), t = at(X, Z); if (!t || past(x, z) < R + 4 || rail(x, z) < R + 5 || lead && lead(x, z, R + 1) || taken(X, Z, solid ? 2 : R * .25)) continue; let lo = t; if (solid) { const q = ceil(R * .6 / cell); for (const [u, v] of [[-q, 0], [q, 0], [0, -q], [0, q]]) lo = min(lo, at(X + u, Z + v) || t); }
    trees.push([n, x, (n[0] === 'v' ? t : lo) * cell - .5, z, size, turn, R * size, up * size]); if (solid) { const q = ceil((n[0] === 'c' ? R * .4 : R) / cell); for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) if (X + u >= 0 && Z + v >= 0 && X + u < nx && Z + v < nz) built[(Z + v) * nx + X + u] = 1; }
  }
  if (close && !near4) for (let Z = 0; Z < nz; Z += cell < 2 ? 2 : 1) for (let X = 0; X < nx; X += cell < 2 ? 2 : 1) { const t = T[Z * nx + X], r = h2(X * 3 + cell, Z * 5); const far = past(x0 + X * cell, z0 + Z * cell); if (t && t * cell > 26 && r > .9 && far >= 40 && !(wooded && wooded(x0 + X * cell, z0 + Z * cell) > .5)) plant(X, Z, t, r); else if (tiny && t * cell > 26 && far > 7 && far < 40 && r > .988) plant(X, Z, t, .9861 + (r - .988) * .16); }
  // Far away the same houses stand in their coarsest form, 1.2 m for each voxel: walls, a roof, windows and coloured corners can still be told apart.
  if (!close) for (let Z = 0; Z < nz; Z++) for (let X = 0; X < nx; X++) { const t = T[Z * nx + X], r = h2(X * 3 + cell, Z * 5), x = x0 + X * cell, z = z0 + Z * cell; if (!t || t * cell <= 26 || r >= .06 || past(x, z) < 40 || !homes(X, Z, t, r)) continue; const o = HOMES[r * 7e5 % HOMES.length | 0]; trees.push([o.name + '@16', x + cell / 2, t * cell, z + cell / 2, 1, r * 9e6 % 4 | 0, o.r, o.h]); }
  const rim = coast ? 4 : 1; for (let pz = 0; pz < nz; pz += P) for (let px = 0; px < nx; px += P) {
    const w = min(P, nx - px), d = min(P, nz - pz); let hi = 0, lo = 999; for (let k = -E; k < d + E; k++) for (let i = -E; i < w + E; i++) { const t = at(px + i, pz + k); if (i >= -rim && k >= -1 && i <= w - 1 + rim && k <= d) { if (t) hi = max(hi, t); if (t || !near4) lo = min(lo, t); } }
    if (!hi) continue; const y0 = max(0, lo - 4), H2 = min(250, hi - y0 + (close ? 26 : 8));
    const q = meshModel(w, H2, d, (put, look) => {
      const set = (x, y, z, m) => put(x, y - y0, z, m), get = (x, y, z) => look(x, y - y0, z);
      for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
        const t = at(px + i, pz + k); if (!t) continue; const X = px + i, Z = pz + k, x = x0 + X * cell, z = z0 + Z * cell; if (near4 && skin[Z * nx + X]) { for (let y = y0; y < t; y++) set(i, y, k, y === t - 1 ? skin[Z * nx + X] : M.JOINT); continue; } const dry = fbm(x * .004, z * .004 + 3, 3), high = t * cell > 330, r = near4 ? h2(floor(x) * 7 + 3, floor(z) * 11) : h2(X * 7 + 3, Z * 11);
        const beside = (a, b) => coast && (X + a < 0 || Z + b < 0 || X + a >= nx || Z + b >= nz || inHole(x + a * cell, z + b * cell)) ? t : at(X + a, Z + b), low = close ? min(beside(-1, 0), beside(1, 0), beside(0, -1), beside(0, 1)) : t;
        if (coast) { // rock and plants as in the village, so that nothing changes where it ends
          const from = past(x, z), e = land[Z * nx + X], o = slope(x, z) + 20, big = rocky[Z * nx + X], fine = cell < 4 && !big; let up = t; if (fine) for (let u = -3; u <= 3; u++) up = max(up, beside(u, 0));
          for (let y = y0, was = true; y < up; y++) { const v = y * cell, q = max(0, min(399, round(v + o))), m = v < 17 && h3(x, y, z) < 1.2 - (v - 13) * .22 ? M.WETROCK : big ? M.BOULDER1 + big - 1 : layer[q] || LAY[clampi(v + n2(x * .02, z * .02) * 14)].m; let on = y < t; // each layer is the cliff moved forwards or back a little, so hard ones stand out and soft ones are washed out, as in the village. The first two rows only stand out: behind them one would look into the village, which is hollow
            if (fine && v > 18) { const w = n3(x * .09, v * .13, z * .09), g = beside(max(-3, min(3, round((jut[q] + (w > .62 ? 1 : w < .36 ? -1 : 0)) / cell))), 0); if (abs(g - t) * cell > 3) on = y < g || (from < 3 && on); }
            if (on) set(i, y, k, m); else if (was && fine && y !== t && v > 19 && n2(x * .05 + z * .03, z * .05 + v * .04) > .72 - .16 * ss(0, 24, from)) { const g = h2(X + y, Z); set(i, y - 1, k, g > .85 ? M.BUSH1 : g > .4 ? M.ICE1 : M.GRASS); if (g > .8) set(i, y, k, M.ICE1); } was = on; } // plants on the backs of the ledges
          if (t * cell < 17 || big) continue; const a = fbm(x * .03 + 7, z * .03, 3), b = n2(x * .12, z * .12), wild = n2(x * .06 + 3, z * .06) > ss(20, 150, from) * 1.2 - .1, drop = (t - low) * cell; let m = a > .56 ? M.GRASSDRY : M.GRASS; if (e < 26 + a * 22 && (z < 300 || z > 450)) m = b * .5 + a > .78 ? M.PATH : b > .34 ? M.ICE1 : M.GRASSDRY; if (z > 560 && x < 340 && b > .22 && m !== M.PATH) m = n2(x * .3, z * .3) > .74 ? M.ICE2 : M.ICE1;
          if (drop > cell && n2(x * .05 + z * .03, z * .05) + n2(x * .3, z * .3) * .35 < .62) continue; // steep: bare rock, with green running down between the ledges
          if (wild || drop > cell) { set(i, t - 1, k, m); if (cell < 2 && (m === M.ICE1 || m === M.ICE2) && from > 1 && n2(x * .35 + 40, z * .35) > .52) set(i, t, k, h2(X, Z) > .8 ? M.ICE2 : h2(X, Z) > .3 ? M.ICE1 : M.BUSH2); if (shade[Z * nx + X]) set(i, t - 1, k, h2(X, Z) > .6 ? M.BUSH1 : M.ICE1); continue; }
        }
        const own = litter && litter(x, z, r, t - low); if (own) { for (let y = y0; y < t; y++) set(i, y, k, y === t - 1 ? own : litter(x + y * 3, z + y, h2(X + y * 5, Z), t - low) || own); continue; } const dip = close ? n2(x * .02, z * .02) * 14 : n2(x * .004, z * .004) * 14; if (!coast) for (let y = y0; y < t; y++) { const L = LAY[clampi(y * cell + dip)]; if (close && !near4 && y >= low && y < t - 2 && y * cell > 18 && L.soft) continue; set(i, y, k, y > t - 1 - k1 ? M.GRASSDRY : L.m); }
        const wood = n2(x * .012 + 9, z * .012) + (woods && woods(x, z)), e = (r - .5) * .07; set(i, t - 1, k, t * cell < 24 ? M.SAND : high ? (wood + e > .34 ? (r > .6 ? M.BUSH2 : M.BUSH1) : n2(x * .02, z * .02 + 5) + e > .6 ? M.ROCK4 : M.BUSH3) : wood + e > .62 ? M.BUSH2 : dry + e > .56 ? (r > .8 ? M.PATHHI : M.GRASSDRY) : dry + e > .44 ? (r > .75 ? M.TUFT : M.GRASS) : r > .7 ? M.BUSH3 : M.GRASS); if (close && shade[Z * nx + X] && t * cell >= 24) set(i, t - 1, k, r > .6 ? M.BUSH1 : M.ICE1); if (lead) { const m = lead(x + cell / 2, z + cell / 2, 0); if (m > 0) { set(i, t - 1, k, m); continue; } }
        if (cell === 2 && !high && t * cell > 40 && past(x, z) > 30 && rail(x, z) > 8) { const p = n2(x * .011 + 60, z * .011 + 30); if (p > .66 && !built[Z * nx + X] && dry < .6 && Z % 4 === 0 && r > .16) { set(i, t, k, r > .5 ? M.VINE : M.BUSH2); if (r > .4) set(i, t + 1, k, r > .7 ? M.LEAFHI : M.VINE); } } // vines in rows
      }
      if (!near4) for (let k = -E; k < d + E; k++) for (let i = -E; i < w + E; i++) { // whatever stands on the ground
        const X = px + i, Z = pz + k, t = at(X, Z); if (!t || t * cell <= 26) continue; const x = x0 + X * cell, z = z0 + Z * cell, r = h2(X * 3 + cell, Z * 5), high = t * cell > 330; if ((r < .9 && r > .06) || past(x, z) < 40) continue; const wood = n2(x * .012 + 9, z * .012) + (woods && woods(x, z));
        if (high) { if (!close && wood > .5 && r > .9) blob(set, get, i, t, k, 1.1, 1, OAK, X); continue; }
        if (homes(X, Z, t, r)) continue;
        if (!close && wooded && wooded(x, z) > .5) { if (r > .9 || r < .06) blob(set, get, i, t, k, 1.1, .9, r > .95 ? OAK : [M.LEAFLO, M.LEAFLO, M.BUSH1], X); continue; }
        if (!close) { if (r > .965 || (wood > .6 && r > .9)) blob(set, get, i, t, k, 1.2, 1.1, OAK, X); continue; }
      }
    });
    out.push({ q, x: x0 + px * cell, y: y0 * cell, z: z0 + pz * cell, cell, box: [x0 + px * cell, y0 * cell, z0 + pz * cell, x0 + (px + w) * cell, (y0 + H2) * cell, z0 + (pz + d) * cell] });
  }
  return out;
};
// How far a point lies outside the walkable place: the strip next to the border wall stays plain meadow.
const border = ({ W, D }) => (x, z) => Math.max(-x, x - W, -z, z - D);
export function* buildLand(world, mobile) {
  const { W, D } = world, past = border(world), trees = [], V = [0, 0, W, D], near = world.hills?.reach?.(W, D) || [-192, -512, W + 576, D + 512], wide = [(near[2] - near[0]) / 4, (near[3] - near[1]) / 4], strips = world.hills ? verge(world) : [[60, -64, 260, 0], [132, D, 332, D + 64]]; let a = []; // where the cliffs of the village run on, the first 64 voxels are as fine as its own. `reach`: a place that looks far down into a valley may ask for more land in small cubes
  for (const [x0, z0, x1, z1, c = 1] of strips) { const o = world.hills ? c : 0; a.push(...ring(world, c, x0 - o, z0 - o, (x1 - x0 + 2 * o) / c, (z1 - z0 + 2 * o) / c, [V], true, trees, o > 0)); } // `o`: a seam below the ground of the neighbours, or thin dark lines show where two pieces meet
  yield .1;
  if (mobile) { a.push(...ring(world, 4, near[0], near[1], ...wide, [V, ...strips], true, trees)); yield .6; a.push(...ring(world, 32, -1024, -2816, 176, 208, [near], false, trees)); }
  else { a.push(...ring(world, 2, -64, -256, (W + 320) / 2, (D + 512) / 2, [V, ...strips], true, trees)); yield .4; a.push(...ring(world, 4, near[0], near[1], ...wide, [[-64, -256, W + 256, D + 256], ...strips], true, trees)); yield .7; a.push(...ring(world, 16, -1024, -2816, 352, 416, [near], false, trees)); }
  // finer models close to the village, plain ones where they are a few pixels tall
  for (const t of trees) { if (t[0].includes('@')) continue; const p = past(t[1], t[3]); t[0] += mobile ? (p < 90 ? '@4' : '@8') : p < 84 && !/^(wood|spire|gum|villa|crag)/.test(t[0]) ? '@2' : p < (world.hills?.sharp?.(t[1], t[3]) ?? 260) ? '@4' : '@8'; } a.trees = trees; a.W = W; a.D = D; return a;
}
// Highest point of the near country on a 4-voxel raster, trees and roofs included, so the camera can stay above it outside the place.
const EDGE = 320, C = 4; // how far the raster reaches beyond the place, and its step
export function canopy(land) {
  const X0 = -EDGE, Z0 = -EDGE, nx = (land.W + 2 * EDGE) / C, nz = (land.D + 2 * EDGE) / C, top = new Float32Array(nx * nz);
  for (const l of land) { if (l.cell > 4) continue; for (let k = 0; k < l.q.length; k += 2) { const [X, Y, Z, dir] = unpack(l.q[k]), b = l.q[k + 1]; if (dir !== 2) continue; // faces that look up
    const x = l.x + (X - 1) * l.cell, z = l.z + (Z - 1) * l.cell, y = l.y + Y * l.cell, x1 = x + ((b & 63) + 1) * l.cell, z1 = z + ((b >>> 6 & 63) + 1) * l.cell;
    for (let j = Math.max(0, Math.floor((z - Z0) / C)), j1 = Math.min(nz, Math.ceil((z1 - Z0) / C)); j < j1; j++) for (let i = Math.max(0, Math.floor((x - X0) / C)), i1 = Math.min(nx, Math.ceil((x1 - X0) / C)); i < i1; i++) if (top[j * nx + i] < y) top[j * nx + i] = y; } }
  for (const [, x, y, z, , , r, h] of land.trees || []) for (let j = Math.floor((z - r - Z0) / C); j <= (z + r - Z0) / C; j++) for (let i = Math.floor((x - r - X0) / C); i <= (x + r - X0) / C; i++) if (i >= 0 && j >= 0 && i < nx && j < nz) top[j * nx + i] = Math.max(top[j * nx + i], y + h);
  return over(top, land.W);
}
export function over(top, W) { const nx = (W + 2 * EDGE) / C, nz = top.length / nx, f = (x, z) => { const i = Math.floor((x + EDGE) / C), j = Math.floor((z + EDGE) / C); return i < 0 || j < 0 || i >= nx || j >= nz ? 0 : top[j * nx + i]; }; f.map = top; return f; }
