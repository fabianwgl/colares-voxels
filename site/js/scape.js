// The ground along the line to Sintra, from the last house of Azenhas do Mar to the terminus: heights, what grows or lies on it, and its faces.
// Everything is measured from the track: `i` is the point on the line, one voxel apart, `d` how far to the side, positive to the right as seen by somebody who faces Sintra.
// Runs in a worker (scapework.js), so it must not touch the page.
import { M } from './materials.js';
import { n2, fbm, h2, W, D } from './world.js';
import { pack } from './mesh.js';
import { coastX, hills, scarp, LAY } from './land.js';
import { hills as serra } from './estefania.js';
import { W as TW, D as TD } from './estefaniaplan.js';

const { floor, round, abs, min, max, hypot, ceil, exp } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// ---------- what the land is like, stretch by stretch ----------
// from: [stop, voxels after it]. L and R: height over the rails at a distance from the track, as [distance, height]. g: kind of ground. rough: how uneven it is.
export const ZONES = [
  { n: 'coast', from: [0, 0], g: 'dry', rough: 5, L: [[6, -1], [12, -.4], [30, 2], [80, 7], [200, 16]], R: [[6, -1], [12, -1.4], [30, -4], [60, -9], [110, -15], [200, -20]] },
  { n: 'bay', from: [1, -330], g: 'dry', rough: 3, L: [[6, -1], [14, .5], [30, 4], [80, 12], [200, 24]], R: [[6, -1], [33, -1], [40, -4], [62, -13], [90, -19], [150, -21]] },
  { n: 'praia', from: [1, -190], g: 'town', pave: -1, rough: 1, L: [[6, -1], [34, -1], [44, 0], [90, 7], [200, 20]], R: [[6, -1], [35, -1], [39, -5], [56, -14], [86, -19.5], [150, -21]] },
  { n: 'river', from: [1, 190], g: 'field', rough: 3, L: [[6, -1], [16, -3], [50, -4], [120, 4]], R: [[6, -1], [34, -1], [44, -4], [100, -6], [200, 4]] },
  { n: 'pinhal', from: [1, 330], g: 'pine', rough: 5, L: [[6, -1], [10, -.6], [24, 1], [60, 4], [160, 8]], R: [[6, -1], [34, -1], [42, 0], [80, 3], [160, 6]] },
  { n: 'vines', from: [2, 330], g: 'vine', rough: 3, L: [[6, -1], [34, -1], [50, -1], [120, 2]], R: [[6, -1], [12, -.8], [40, 0], [120, 3]] },
  { n: 'banzao', from: [3, -190], g: 'town', rough: 1, L: [[6, -1], [34, -1], [90, 1], [180, 5]], R: [[6, -1], [40, -1], [90, 1], [180, 6]] },
  { n: 'avenue', from: [3, 170], g: 'town', rough: 2, L: [[6, -1], [34, -1], [50, -2], [120, -6]], R: [[6, -1], [40, -1], [90, 3], [180, 14]] },
  { n: 'colares', from: [4, -170], g: 'town', rough: 2, L: [[6, -1], [34, -1], [60, -4], [140, -8]], R: [[6, -1], [47, -1], [64, 4], [140, 26], [240, 60]] },
  { n: 'orchard', from: [4, 210], g: 'field', rough: 3, L: [[6, -1], [12, -1.4], [50, -3], [140, -3]], R: [[6, -1], [34, -1], [44, 1], [100, 10], [200, 40]] },
  { n: 'wood', from: [5, -390], g: 'wood', rough: 6, L: [[6, -1], [9, 1], [14, 4], [40, 12], [140, 24]], R: [[6, -1], [34, -1], [42, -4], [100, -8], [200, 10]] },
  { n: 'galamares', from: [5, -110], g: 'town', rough: 2, L: [[6, -1], [12, -1], [18, 0], [24, 4], [60, 12], [160, 24]], R: [[6, -1], [36, -1], [60, -2], [140, 6]] },
  { n: 'meadow', from: [5, 190], g: 'field', rough: 3, L: [[6, -1], [12, 0], [40, 3], [140, 14]], R: [[6, -1], [34, -1], [44, -4], [90, -7], [200, 16]] },
  { n: 'ponte', from: [6, -170], g: 'wood', rough: 5, L: [[6, -1], [14, -2], [40, -4], [140, 14]], R: [[6, -1], [14, -2], [40, -4], [140, 18]] },
  { n: 'valley', from: [6, 120], g: 'wood', rough: 6, L: [[6, -1], [34, -1], [48, -5], [120, 4]], R: [[6, -1], [9, 1], [13, 4], [40, 16], [120, 42]] },
  { n: 'ribeira', from: [7, -170], g: 'town', rough: 2, L: [[6, -1], [36, -1], [60, 2], [140, 22]], R: [[6, -1], [64, -1], [76, 6], [120, 22], [200, 52]] },
  { n: 'climb', from: [7, 190], g: 'wood', rough: 6, L: [[6, -1], [33, -1], [42, -6], [120, -16]], R: [[6, -1], [7.5, -.6], [9.5, 4], [13, 7], [40, 18], [140, 44]] },
  { n: 'gate', from: [8, 70], g: 'town', rough: 2, L: [[6, -1], [34, -1], [60, 3], [160, 10]], R: [[6, -1], [14, -1], [30, -3], [60, -6], [160, -10]] },
  { n: 'sintra', from: [9, 0], g: 'wood', rough: 1, L: [[6, -1]], R: [[6, -1]] }, // only the land around Estefânia, which has its own ground, see towncut.js
];
// The road beside the line: middle of its 20 voxels at a distance from the track, from [stop, voxels after it] on. It crosses the rails where the sign changes.
const ROAD = [[0, 0, -210], [1, -470, -120], [1, -330, -22], [1, -290, -22], [1, -240, 22], [2, 250, 22], [2, 330, -22], [4, -230, -22], [4, -78, -23], [4, -24, 35], [4, 190, 35], [4, 250, 22], [6, -210, 22], [6, -130, -22], [8, 40, -22], [8, 200, -22], [8, 270, -20]]; // it becomes the avenue beside the rails of Estefânia
export const ROADW = 10;
// Streams under the line: [stop, voxels after it, depth, half width of the water]
export const STREAMS = [[1, 262, 11, 5], [6, 0, 17, 6]];

const line2 = (t, a) => { if (a <= t[0][0]) return t[0][1]; for (let k = 1; k < t.length; k++) if (a <= t[k][0]) return mix(t[k - 1][1], t[k][1], (a - t[k - 1][0]) / (t[k][0] - t[k - 1][0])); return t[t.length - 1][1]; };

// ---------- the land as functions of the place ----------
// way: { n, x, z, y } points of the line and height of the rails, `stops` with their place on it, `inside`: where it leaves the village grid, gh: ground of the village
export function survey(way) {
  const { n, x: px, z: pz, y: py, stops, inside, gh } = way, at = ([k, o]) => clamp(round(stops[k].s + o), 0, n - 1), zones = ZONES.map(z => ({ ...z, s: at(z.from) })), roads = ROAD.map(([k, o, c]) => [stops[k].s + o, c]), streams = STREAMS.map(([k, o, deep, w]) => ({ s: at([k, o]), deep, w }));
  zones[0].s = 0; const T = way.town, [tx, ty, tz] = T.at; zones[zones.length - 1].s = T.from;
  // how far a place is from Estefânia, and the ground there; around it the hills are those of the next chapter
  const off = (x, z) => hypot(max(tx - x, 0, x - tx - TW), max(tz - z, 0, z - tz - TD)), old = (x, z) => T.ground().gh[clamp(floor(z - tz), 0, TD - 1) * TW + clamp(floor(x - tx), 0, TW - 1)] + ty;
  // nearest point of the line on a raster of 8 voxels, spread outwards from the line in two sweeps
  const C = 8, X0 = -2400, Z0 = -2400, nx = 1200, nz = 950, idx = new Int32Array(nx * nz).fill(-1), dist = (k, x, z) => (px[k] - x) ** 2 + (pz[k] - z) ** 2;
  for (let i = 0; i < n; i++) { const c = floor((pz[i] - Z0) / C) * nx + floor((px[i] - X0) / C); if (idx[c] < 0) idx[c] = i; }
  for (let pass = 0; pass < 2; pass++) for (const s of [1, -1]) for (let b = 0; b < nz; b++) { const j = s > 0 ? b : nz - 1 - b, z = Z0 + (j + .5) * C; for (const e of [1, -1]) for (let a = 0; a < nx; a++) { const i = e > 0 ? a : nx - 1 - a, k = j * nx + i, x = X0 + (i + .5) * C; let m = idx[k], d = m < 0 ? 1e12 : dist(m, x, z); for (const [u, v] of [[-e, 0], [0, -s], [-1, -s], [1, -s]]) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const q = idx[J * nx + I]; if (q >= 0 && q !== m) { const r = dist(q, x, z); if (r < d) { d = r; m = q; } } } idx[k] = m; } }
  const near = (x, z) => { let k = idx[clamp(floor((z - Z0) / C), 0, nz - 1) * nx + clamp(floor((x - X0) / C), 0, nx - 1)], d = dist(k, x, z); for (const st of [6, 2, 1]) for (;;) { const a = k >= st ? dist(k - st, x, z) : 1e12, b = k + st < n ? dist(k + st, x, z) : 1e12; if (a < d && a <= b) { d = a; k -= st; } else if (b < d) { d = b; k += st; } else break; } const a = max(0, k - 2), b = min(n - 1, k + 2), tx = px[b] - px[a], tz = pz[b] - pz[a], l = hypot(tx, tz) || 1; return { i: k, d: ((x - px[k]) * -tz + (z - pz[k]) * tx) / l, a: Math.sqrt(d) }; };
  // height of the rails, smoothed far to the sides, for the hills around
  const F = 32, fx = nx * C / F, fz = nz * C / F | 0; let lev = new Float32Array(fx * fz), tmp = new Float32Array(fx * fz); for (let j = 0; j < fz; j++) for (let i = 0; i < fx; i++) lev[j * fx + i] = py[max(0, idx[j * 4 * nx + i * 4 + 2])];
  for (let r = 0; r < 3; r++) { for (const [du, dv] of [[1, 0], [0, 1]]) { for (let j = 0; j < fz; j++) for (let i = 0; i < fx; i++) { let s = 0; for (let k = -5; k <= 5; k++) s += lev[clamp(j + k * dv, 0, fz - 1) * fx + clamp(i + k * du, 0, fx - 1)]; tmp[j * fx + i] = s / 11; } [lev, tmp] = [tmp, lev]; } }
  const wide = (x, z) => { const u = clamp((x - X0) / F - .5, 0, fx - 1.01), v = clamp((z - Z0) / F - .5, 0, fz - 1.01), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * fx + i; return mix(mix(lev[k], lev[k + 1], a), mix(lev[k + fx], lev[k + fx + 1], a), b); };
  // which stretch, and how much of the next one is already in it
  const zi = new Uint8Array(n), zk = new Float32Array(n); for (let i = 0, k = 0; i < n; i++) { while (k < zones.length - 1 && i >= zones[k + 1].s) k++; zi[i] = k; const next = zones[k + 1], prev = zones[k]; zk[i] = next && i > next.s - 30 ? .5 * ss(next.s - 30, next.s, i) : k && i < prev.s + 30 ? -(.5 - .5 * ss(prev.s, prev.s + 30, i)) : 0; }
  const zone = i => zones[zi[i]], side = (i, d) => { const k = zi[i], w = zk[i], z = zones[k], s = d < 0 ? 'L' : 'R', a = abs(d), h = line2(z[s], a); return w === 0 ? h : mix(h, line2(zones[k + (w > 0 ? 1 : -1)][s], a), abs(w)); };
  const road = i => { if (i <= roads[0][0]) return roads[0][1]; for (let k = 1; k < roads.length; k++) if (i <= roads[k][0]) return mix(roads[k - 1][1], roads[k][1], ss(roads[k - 1][0], roads[k][0], i)); return roads[roads.length - 1][1]; };
  const roadC = new Float32Array(n); for (let i = 0; i < n; i++) roadC[i] = road(i);
  // hills beyond the first fields: rolling country to the north, the Serra de Sintra rising in the south
  const far = (x, z, d, a) => { const near0 = ss(500, 1300, hypot(x - 300, z - 520)), roll = (fbm(x * .0023 + 5, z * .0023, 4) - .5), south = ss(260, 1500, d) * (70 + 640 * ss(900, 3300, x)) * (.55 + .8 * fbm(x * .0019, z * .0019 + 8, 4)), own = wide(x, z) + roll * 130 * ss(150, 600, a) + south - ss(200, 900, -d) * 14; return near0 >= 1 ? own : mix(hills(x, z), own, near0); };
  const water = (i, a) => { for (const q of streams) if (abs(i - q.s) < 60 && a < 200) return q; return null; };
  // The headland where the village ends in the south: a cliff that falls to the sea in ledges, where the line of the coast would leave a straight wall.
  const bluff = (x, z) => { const b = z - D + 2; if (b < 0 || b > 110 || x < 3 || x > 350) return 0; const g = gh[(D - 3) * W + floor(x)]; if (g < 17) return 0; const w = (14 + 46 * n2(x * .035 + 3, z * .02 + 7) + 12 * n2(x * .13, z * .13)) * (.45 + g / 130) * ss(350, 290, x), f = 1 - b / max(1, w); if (f <= 0) return 0; const st = 5 + 5 * n2(x * .03, 9.1), v = 13 + (g - 13) * f ** .55 + (n2(x * .08, z * .08) - .5) * 9 * ss(0, 12, b); return min(g + 1, max(0, floor(v / st) * st + (v % st) * .3)); };
  // Height of the ground at any place, 0 in the sea. `o` is near(x, z).
  const height = (x, z, o, c = 1) => { // c is the size of a block there: fine ripples only where they can be drawn
    const t = off(x, z); if (t === 0) return old(x, z); const { i, d, a } = o, e = x - coastX(z), cliff = bluff(x, z); if (e <= 0) return cliff; const L = py[i], q = water(i, a); let h = a < 430 ? L + side(i, d) : 0; if (a > 150) { const f = far(x, z, d, a); h = a < 430 ? mix(h, f, ss(150, 420, a)) : f; }
    const rc = roadC[i], rd = abs(d - rc), flat = rd < 16 ? ss(16, ROADW + 1.5, rd) : 0; if (a > 11 && flat < 1) h += (n2(x * .06, z * .06) + n2(x * .021 + 7, z * .021) * 1.6 - 1.3) * zones[zi[i]].rough * ss(11, 60, a) * (1 - flat); if (a > 9 && flat < .5 && !(a < 40 && zones[zi[i]].pave && d * zones[zi[i]].pave > 0)) {
      const near = ss(9, 20, a) * (1 - flat * 2), g = zones[zi[i]].g; h += ((c < 2 ? n2(x * .39 + 3, z * .39) * 1.3 - .65 : 0) + (n2(x * .13, z * .13 + 4) - .5) * (c < 4 ? 1.8 : 1)) * near;
      // rock breaks through on open slopes: ledges of uneven height that begin and end in the grass
      const k = ss(.5, .62, n2(x * .021 + 11, z * .034 + 3) + (n2(x * .1, z * .1) - .5) * .26) * ss(13, 24, a) * (g === 'dry' ? 1 : g === 'wood' || g === 'pine' ? .7 : 0); if (k > 0) { const st = 3.4 + 3.6 * n2(z * .05 + 2, x * .05), v = h + n2(x * .09 + 6, z * .09) * 5, low = floor(v / st) * st; h = mix(h, low + max(0, v - low - st * .72) * 3.4 - 2.2, k); }
    } // rough ground: without it every slope is a flight of stairs
    if (flat > 0) h = mix(h, L - 1, flat * ss(260, 120, a)); if (q) { const v = abs(i - q.s + (n2(d * .05, q.s) - .5) * 8); h = min(h, L - q.deep + max(0, v - q.w) * 1.15 + (v < q.w ? 0 : .6)); }
    if (e < 90) h = a < 40 ? h : scarp(h, x, z, 1); if (h < 17 && e > 2) h = max(h, 14.6 + min(2.6, e * .05)); if (a < 6 && !(q && abs(i - q.s) < 26)) h = L - 1.05;
    const cx = clamp(x, 2, W - 3), cz = clamp(z, 2, D - 3), b = hypot(x - cx, z - cz); if (b < 150 && x > 330) { const g = gh[(cz | 0) * W + (cx | 0)], k = ss(4, 150, b); h = a < 6 ? h : mix(g, h, max(k, ss(1, 26, b) * (1 - ss(40, 130, a)), 1 - ss(6, 30, a))); } if (a > 40) h = max(h, cliff);
    if (t < 1100 && a >= 6) { const own = max(ss(600, 1100, t), i < T.from ? 1 - ss(90, 300, a) : 0) * ss(1, 60, t); if (own < 1) h = mix(mix(old(x, z), serra(x - tx, z - tz) + ty, ss(2, 130, t)) + (n2(x * .06, z * .06) - .5) * 5 * ss(2, 30, t), h, own); } return h; };
  // What lies on top: `r` is a random number of the place.
  const top = (x, z, h, o, r) => {
    const { i, d, a } = o, zn = zones[zi[i]], g = zn.g, rc = roadC[i], rd = abs(d - rc), town = g === 'town', q = water(i, a), e = (r - .5) * .1, t = n2(x * .19 + 5, z * .19); if (q && h < py[i] - q.deep + .5) return M.POND; if (rd < ROADW && a < 230) return rd < .5 && i % 16 < 7 ? M.LINE : M.ASPHALT; if (rd < ROADW + 1 && a < 230) return town ? M.CURB : M.EARTH;
    if (a < 5.6) return town ? (r > .5 ? M.COBBLE : r > .25 ? M.COBBLEG : M.COBBLEW) : M.BALLAST; if (town && a < 9) return r > .93 ? M.TUFT : r > .5 ? M.COBBLE : r > .25 ? M.COBBLEG : M.COBBLEW; if (a < 7.4 + t * 2) return t + e * 3 > .62 ? M.TUFTDRY : t + e * 3 > .34 ? M.EARTH : M.BALLAST;
    if (h < 25 && z < 1700 && x < 700) return h < 16 ? M.SANDWET : M.BAYSAND; const p = n2(x * .045, z * .045), w = n2(x * .013 + 9, z * .013);
    if (a > 330) return w + e > .55 ? M.BUSH2 : p + e > .55 ? M.GRASSDRY : w + e > .34 ? M.GRASS : M.BUSH3;
    if (town && a < 60) return zn.pave && d * zn.pave > 0 && a < 38 ? (a > 15 && a < 32 ? M.ASPHALT : a > 31 && a < 33 ? M.CURB : r > .55 ? M.COBBLE : r > .3 ? M.COBBLEG : M.COBBLEW) : rd < ROADW + 6 && rd > ROADW ? (r > .6 ? M.COBBLEG : r > .2 ? M.COBBLE : M.COBBLEW) : p + e > .6 ? M.PATH : p + e > .4 ? M.LAWN : M.GRASS;
    if (g === 'dry') return p + e > .68 ? (t + e > .6 ? M.PATHHI : M.PATH) : w + p * .4 + e > .62 ? M.GRASSDRY : t + e > .74 ? M.TUFTDRY : p > .3 ? M.GRASSDRY : M.MEADOW;
    if (g === 'pine') return p + e > .58 ? M.PINESAND : t + e > .66 ? M.WOODFLOOR : M.NEEDLE; if (g === 'vine') return p + e > .55 ? M.PINESAND : w + e > .5 ? M.GRASSDRY : M.MEADOW;
    if (g === 'wood') return a < 13 && h > py[i] ? (t + e > .5 ? M.BANK1 : M.BANK2) : r > .95 ? M.FALLEN2 : p + e > .55 ? M.FERN : p + e > .3 ? M.WOODFLOOR : M.BUSH1; return p + e > .62 ? M.GRASSDRY : w + e > .48 ? M.MEADOW : M.GRASS; };
  return { ...way, zones, streams, near, height, top, zone, roadC, wide, at, water, off };
}

// ---------- faces ----------
// Four sizes of block, each up to a distance from the track. Fixed for every place, so nothing changes size while somebody watches.
export const LEVELS = [{ c: 1, r: 68 }, { c: 2, r: 190 }, { c: 4, r: 560 }, { c: 16, r: 2300 }], SMALL = [{ c: 2, r: 60 }, { c: 4, r: 280 }, { c: 16, r: 2000 }];
const P = 64;
const even = m => m === M.ASPHALT || m === M.LINE || m === M.COBBLE || m === M.COBBLEG || m === M.COBBLEW; // paved ground: its small steps stay invisible
class Out { constructor() { this.d = new Uint32Array(4096); this.n = 0; } push(a, b) { if (this.n + 2 > this.d.length) { const g = new Uint32Array(this.d.length * 2); g.set(this.d); this.d = g; } this.d[this.n++] = a; this.d[this.n++] = b; } }
// All tiles of the land, nearest to the start of the line first: { l: level, X, Z in blocks, s: first point of the line it belongs to }
export function plan(sv, levels) {
  const out = []; let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9; for (let i = 0; i < sv.n; i++) { ax = min(ax, sv.x[i]); bx = max(bx, sv.x[i]); az = min(az, sv.z[i]); bz = max(bz, sv.z[i]); }
  levels.forEach(({ c, r }, l) => { const S = P * c, half = S * .71; for (let Z = floor((az - r) / S); Z * S < bz + r; Z++) for (let X = floor((ax - r) / S); X * S < bx + r; X++) { const o = sv.near((X + .5) * S, (Z + .5) * S); if (o.a > r + half + 16 || (l && o.a + half * 1.5 < levels[l - 1].r - 16)) continue; out.push({ l, X: X * P, Z: Z * P, s: max(0, o.i - half) }); } }); return out.sort((a, b) => a.s - b.s || a.l - b.l);
}
// One tile. A block belongs to this level when the block of the next level around it is near enough, and no finer level has it.
export function tile(sv, levels, t) {
  const { c, r } = levels[t.l], up = levels[t.l + 1]?.c || c, fine = t.l ? levels[t.l - 1].r : -1, N = P + 2, H = new Int16Array(N * N), T = new Uint8Array(N * N), S = new Uint8Array(N * N), own = new Uint8Array(N * N); let lo = 32000, any = 0;
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const X = (t.X + x - 1) * c, Z = (t.Z + z - 1) * c, cx = X + c / 2, cz = Z + c / 2, k = z * N + x, o = sv.near(cx, cz), u = up === c ? o.a : sv.near(floor(X / up) * up + up / 2, floor(Z / up) * up + up / 2).a, h = sv.height(cx, cz, o, c); own[k] = h > 0 && u < r && o.a >= fine && !(cx > 0 && cx < W && cz > 0 && cz < D) && sv.off(cx, cz) > 0 ? 1 : 0;
    H[k] = h > 0 ? max(1, round(h / c)) : 0; if (own[k]) { any = 1; lo = min(lo, H[k]); const q = h2(X / c * 7 + 3, Z / c * 11); T[k] = sv.top(cx, cz, h, o, q); S[k] = o.a < 60 && T[k] !== M.POND ? 1 : 0; } }
  if (any && c < 4) for (let z = 1; z <= P; z++) for (let x = 1; x <= P; x++) { const k = z * N + x, m = T[k]; if (!own[k] || S[k] > 1 || even(m) || m === M.CURB || m === M.POND || m === M.BAYSAND || m === M.SANDWET || m === M.BALLAST) continue; const y = H[k], drop = (y - min(H[k - 1] || y, H[k + 1] || y, H[k - N] || y, H[k + N] || y)) * c, X = t.X + x, Z = t.Z + z; if (drop >= 2.5 && h2(X * 3, Z * 5) > .22 || drop >= 4) T[k] = LAY[clamp(y * c, 0, 1399)].m === M.ROCK4 ? M.ROCK3 : LAY[clamp(y * c, 0, 1399)].m; }
  if (!any) return null; const skirt = ceil(7 / c) + 1; for (let k = 0; k < N * N; k++) if (!own[k] && H[k]) H[k] = max(0, H[k] - (H[k] * c > 26 ? skirt : 2)); for (let z = 1; z <= P; z++) for (let x = 1; x <= P; x++) for (const q of [z * N + x - 1, z * N + x + 1, z * N - N + x, z * N + N + x]) if (own[z * N + x]) lo = min(lo, max(H[q], H[z * N + x] - 200)); lo = max(0, lo - 1);
  const out = new Out(), key = new Int32Array(P * P), h = (x, z) => H[z * N + x]; let hi = 0;
  // looking up
  for (let z = 0; z < P; z++) for (let x = 0; x < P; x++) { const k = (z + 1) * N + x + 1; if (!own[k]) { key[z * P + x] = 0; continue; } const y = H[k], sill = y + (even(T[k]) ? 1 : 0), f = q => H[q] > sill ? 1 : 0, w = f(k - 1), e = f(k + 1), n = f(k - N), s = f(k + N), ao = (a, b, d) => a && b ? 0 : 3 - a - b - d; hi = max(hi, y); key[z * P + x] = 1 + T[k] + (ao(w, n, f(k - N - 1)) | ao(e, n, f(k - N + 1)) << 2 | ao(w, s, f(k + N - 1)) << 4 | ao(e, s, f(k + N + 1)) << 6) * 256; }
  for (let z = 0; z < P; z++) for (let x = 0; x < P;) { const k0 = z * P + x, v = key[k0]; if (!v) { x++; continue; } const y = h(x + 1, z + 1), ao = v - 1 >> 8, same = (X, Z) => key[Z * P + X] === v && h(X + 1, Z + 1) === y; let w = 1, d = 1; if (ao === 255) { while (x + w < P && same(x + w, z)) w++; grow: while (z + d < P) { for (let q = 0; q < w; q++) if (!same(x + q, z + d)) break grow; d++; } } for (let b = 0; b < d; b++) key.fill(0, k0 + b * P, k0 + b * P + w); out.push(pack(x, y - lo - 1, z, 2), w - 1 | d - 1 << 6 | (v - 1 & 255) << 12 | ao << 20); x += w; }
  // the four sides of every step: the first block in the colour of its top, rock or earth below, darker at the foot
  for (const [dir, dx, dz] of [[0, 1, 0], [1, -1, 0], [4, 0, 1], [5, 0, -1]]) for (let a = 0; a < P; a++) for (let b = 0; b < P;) {
    const at = q => dx ? (q + 1) * N + a + 1 : (a + 1) * N + q + 1, k = at(b), y1 = H[k], y0 = H[k + dx + dz * N]; if (!own[k] || y0 >= y1) { b++; continue; } let w = 1; while (b + w < P && own[at(b + w)] && H[at(b + w)] === y1 && H[at(b + w) + dx + dz * N] === y0 && T[at(b + w)] === T[k]) w++;
    const face = (v, n, m, ao) => { const [X, Z] = dx ? [a, b] : [b, a]; out.push(pack(X, v - lo, Z, dir), w - 1 | n - 1 << 6 | m << 12 | ao << 20); }, low = 1 | 1 << 2 | 3 << 4 | 3 << 6, step = 2 | 2 << 2 | 3 << 4 | 3 << 6, m1 = T[k], soil = S[k] ? (m1 === M.ASPHALT || m1 === M.LINE ? M.ASPHALT : m1 === M.CURB || m1 === M.COBBLE || m1 === M.COBBLEG || m1 === M.COBBLEW ? M.CURB : m1 === M.BANK1 || m1 === M.BANK2 ? M.BANK2 : M.EARTH) : 0; let v = max(y0, lo); if (c > 2 && (y1 - v) <= 2) face(v, y1 - v, m1, low); else if (y1 - v === 1) face(v, 1, soil && soil !== M.EARTH && !even(m1) ? soil : m1, even(m1) ? 255 : step); else { const ly = v; for (; v < y1 - 1;) { const L = LAY[clamp(round(v * c), 0, 1399)]; let n = 1; if (v > ly) while (v + n < y1 - 1 && n < 60 && LAY[clamp(round((v + n) * c), 0, 1399)].m === L.m) n++; face(v, n, soil && y1 - v < 3 ? soil : L.m, v === ly ? low : 255); v += n; } face(v, 1, m1, 255); } b += w; }
  return { q: out.d.slice(0, out.n), c, x: t.X * c, y: lo * c, z: t.Z * c, box: [t.X * c, lo * c, t.Z * c, (t.X + P) * c, (hi + 1) * c, (t.Z + P) * c], s: t.s };
}
