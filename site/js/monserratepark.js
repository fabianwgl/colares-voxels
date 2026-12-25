// The park of Monserrate: gate and walls of the road, the arch of Vathek, the lake with Beckford's waterfall and its stream, the valley of tree ferns, the ruined chapel in the roots of a fig tree, the ponds, the Mexican garden and the Indian arch.
import { M, SOLID } from './materials.js';
import { Q } from './monserratecolors.js';
import { TONES } from './grow.js';
import { mason } from './castlewall.js';
import { boulder } from './castlehill.js';
import { slant } from './slant.js';
import { copies, fresh } from './forest.js';
import { kit } from './sintrakit.js';
import { rim, ends } from './regaleiraway.js';
import { palace } from './monserratepalace.js';

const { floor, round, hypot, abs, max, min, sin, cos, sqrt, PI } = Math, TAU = PI * 2;
export function* buildMonserrate(c) {
  const { I, gh, gf, gm, lock, set, h2, n2, W } = c, S = c.S = mason(c), T = kit(c); c.posts = []; c.roofs = new Set(); c.level = new Map();
  const stone = c.stone = (x, y, z) => n2(x * .3 + y * .2, z * .3) > .5 && h2(x * 5 + y * 3, z * 7 + y) > .4 ? M.MOSS : h2(x * 3 + (y >> 1) * 7, z + (y >> 1) * 11) > .5 ? M.STONE2 : M.STONE;
  for (const [x, z, y] of c.rails) { const i = I(x, z), t = round(y) + 2; if (lock[i] || gh[i] >= t) continue; for (let v = min(gh[i], t - 1); v < t; v++) set(x, v, z, stone(x, v, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; }
  palace(c, T); yield [.36, 'Building the palace']; vathek(c); water(c); yield [.37, 'Carving stones']; chapel(c, S); indian(c); entrance(c, S, T);
  rim(c); ends(c); yield [.38, 'Planting the park']; plants(c, S, T);
}
// ---------- the road and the gate ----------
function entrance(c, S, T) {
  const { late, fine: f, I, gh, gf, gm, lock, set } = c, q = c.lines[0].q, g = [512, 227], side = (k, d, from, to) => q.filter(p => p[1] >= from && p[1] <= to).filter((p, i) => i % 3 === 0).map(([x, z, h, nx, nz]) => [x + nx * k * d, z + nz * k * d, h]);
  const park = q[60][3] < 0 ? 1 : -1; // on which side of the road the park lies
  S.wall(side(-park, 9.4, 150, 446), { out: -park, h: 6, w: 2, style: 'green', seed: 14 }); const l = side(park, 9.4, 150, 446), a = l.findIndex(p => hypot(p[0] - g[0], p[1] - g[1]) < 9), b = l.findLastIndex(p => hypot(p[0] - g[0], p[1] - g[1]) < 9);
  S.wall(l.slice(0, a), { out: park, h: 6, w: 2, style: 'low', seed: 15 }); S.wall(l.slice(b + 1), { out: park, h: 6, w: 2, style: 'low', seed: 16 });
  // two pale posts with balls, the wings of the iron gate stand open
  for (const p of [l[a - 1], l[b + 1]]) { const x = round(p[0]), z = round(p[1]); for (let v = -2; v <= 1; v++) for (let u = -2; u <= 1; u++) { const i = I(x + u, z + v); for (let y = 117; y < 132; y++) set(x + u, y, z + v, y === 131 || y === 121 ? Q.GREY3 : Q.RUB3); gh[i] = gf[i] = 132; gm[i] = Q.GREY3; lock[i] = 7; } late.push(() => { T.turned(x, z, 132, 135.4, t => 1.7 * sqrt(max(.05, 1 - (t * 2 - 1) ** 2)), Q.GREY3); const dx = -.87, dz = -.5; for (let d = 9; d < 34; d++) for (let v = 1; v < 40; v++) if (d % 3 === 0 || v === 4 || v === 20 || v === 36) f.set(round(x * 4 + dx * d), 480 + v, round(z * 4 + dz * d), M.IRON); }); }
}
// ---------- the arch of Vathek: boulders as large as a house, piled up beside the way and across it ----------
function vathek(c) {
  const { get, set, I, gh, gf, gm, lock, n3, h2, H } = c, lump = (x, y, z, r, a = 1, b = .7) => { const t = h2(x * 7, z * 5) * 6.28, C = cos(t), D = sin(t), q = Math.ceil(r * 1.25); for (let w = -q; w <= q; w++) for (let v = -q; v <= q; v++) for (let u = -q; u <= q; u++) { const lx = (u * C + w * D) / (r * a), lz = (w * C - u * D) / (r * .85), ly = v / (r * b), e = abs(lx) ** 2.6 + abs(ly) ** 2.6 + abs(lz) ** 2.6 + (n3((x + u) * .3, (y + v) * .3, (z + w) * .3) - .5) * .45; if (e > 1) continue; const X = x + u, Y = y + v, Z = z + w; if (Y < 1 || Y >= H || !c.inb(X, Z)) continue; set(X, Y, Z, ly > .45 && n3(X * .3, 2, Z * .3) > .45 ? M.MOSS : n3(X * .2, Y * .2, Z * .2) > .55 ? M.BOULDER3 : h2(X + Y * 3, Z) > .4 ? M.BOULDER1 : M.BOULDER2); } };
  // two piles, the way of 5 voxels between them, and three stones on top. The way runs to the north-west here.
  const m = [430, 249], along = [-.55, -.83], over = [.83, -.55], pile = (d, o, y, r, a, b) => lump(round(m[0] + along[0] * d + over[0] * o), y, round(m[1] + along[1] * d + over[1] * o), r, a, b);
  for (const s of [-1, 1]) { pile(0, s * 8.6, 105, 5.4, 1, .9); pile(3, s * 9.6, 111, 5, 1.05, .8); pile(-6, s * 10, 104, 5, 1, .9); pile(7, s * 11, 103, 4.6, 1, .9); pile(-1, s * 12, 113, 4.4, 1, .8); } pile(0, 0, 118, 6, 1.7, .55); pile(5, 2, 117.6 | 0, 4.4, 1.6, .5); pile(-5, -2, 119, 4, 1.5, .5); pile(1, 4, 122, 3.6, 1.2, .6);
  for (let z = 226; z < 274; z++) for (let x = 406; x < 454; x++) { const i = I(x, z), way = lock[i] === 2 || lock[i] === 3, y = round(gh[i]); if (way) { for (let v = y; v < y + 10; v++) set(x, v, z, 0); continue; } if (lock[i] === 1) continue; let t = 0; for (let v = y; v < y + 24; v++) if (SOLID[get(x, v, z)]) t = v + 1; if (t > y + 1) { gh[i] = gf[i] = t; gm[i] = M.BOULDER3; lock[i] = 7; } }
}
// ---------- the waterfall, the lake, and the stream that runs from it to the ponds ----------
const STREAM = [[401, 274], [396, 281], [385, 266], [366, 256], [348, 247], [331, 232], [317, 222], [300, 220], [283, 226], [268, 240], [252, 250], [238, 256], [226, 266], [219, 276]];
function water(c) {
  const { I, set, get, gh, gf, gm, lock, taken, h2, n3, late, fine: f } = c, cliff = [434, 270];
  // a wall of wet rock behind the lake, and the water that falls over it in two steps
  for (let z = 258; z < 284; z++) for (let x = 427; x < 446; x++) { const i = I(x, z); if (lock[i] === 1 || lock[i] === 2 || lock[i] === 3) continue; const d = hypot((x - cliff[0]) * .8, z - cliff[1]), t = round(113 - d * .5 + (n3(x * .25, 5, z * .25) - .5) * 5); if (d > 13 || t <= gh[i]) continue; for (let v = 94; v < t; v++) set(x, v, z, n3(x * .2, v * .25, z * .2) > .56 ? M.MOSS : h2(x + v, z) > .5 ? M.WETROCK : M.BOULDER2); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; }
  // thin threads of water that part and meet again, with rock between them, and foam where they land
  late.push(() => { const foot = z => { let x = 441; for (; x > 420 && gh[I(x - 1, z)] > 99; x--); return x; }; for (let k = 0; k < 13; k++) { const z0 = 266.2 + h2(k, 71) * 3.8, top = 112.4 - h2(k, 72) * 1.5, long = h2(k, 73) > .3; for (let v = 0; v < 70; v++) { const Y = round(top * 4) - v; if (Y < 384) break; if (!long && v > 34 || h2(k * 5, v >> 1) < .12) continue; const z = z0 + sin(v * .07 + k) * .5, x = foot(floor(z)) * 4 - 1 - (v > 22 ? 1 + (v > 40 ? 1 : 0) : 0); f.set(x, Y, floor(z * 4), M.WFALL); if (h2(k, v) > .6) f.set(x, Y, floor(z * 4) + 1, M.WFALL); } }
    for (let k = 0; k < 60; k++) { const z = 265.5 + h2(k, 81) * 5.5, x = foot(floor(z)) - .3 - h2(k, 82) * 2.4; if (c.wet[I(floor(x), floor(z))]) f.set(floor(x * 4), 384 + (h2(k, 83) > .7 ? 1 : 0), floor(z * 4), Q.WHITE); } });
  // the stream: a narrow bed one step deep, over which one walks where a path crosses it
  const l = c.curve(STREAM.map(p => [...p, 0]), .5); let y = 95; for (const [x, z] of l) for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const X = floor(x) + u, Z = floor(z) + v; if (!c.inb(X, Z)) continue; const i = I(X, Z), r = hypot(X + .5 - x, Z + .5 - z); taken[i] = 1; if (r > 1.4 || lock[i]) continue; const g = round(gh[i]); if (get(X, g - 1, Z) === M.WSTREAM) continue; set(X, g - 1, Z, M.WSTREAM); set(X, g - 2, Z, M.BOULDER2); gh[i] = gf[i] = g - 1; gm[i] = M.BOULDER2; }
  // leaves and flowers of water lilies on the pond, green duckweed at the edge of the lake
  late.push(() => { for (let k = 0; k < 170; k++) { const x = 194 + h2(k, 3) * 33, z = 276 + h2(5, k) * 54, i = I(floor(x), floor(z)); if (!c.wet[i] || c.n2(x * .09, z * .09) < .42) continue; const r = 1.6 + h2(k, k) * 1.8, X = x * 4, Z = z * 4, T = 31 * 4, cut = h2(k, 9) * TAU; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = hypot(a, b), w = Math.atan2(b, a) - cut; if (d > r || d > .8 && abs(Math.atan2(sin(w), cos(w))) < .4) continue; f.set(floor(X + a), T, floor(Z + b), h2(k, 1) > .7 ? M.LEAFHI : Q.LILY); } if (h2(k, 12) > .74) { f.set(floor(X), T + 1, floor(Z), Q.WHITE); f.set(floor(X) + 1, T + 1, floor(Z), Q.PINK3); f.set(floor(X), T + 2, floor(Z), Q.WHITE); } }
    for (let z = 246; z < 281; z++) for (let x = 402; x < 429; x++) if (c.wet[I(x, z)]) for (let q = 0; q < 16; q++) if (c.n2(x * .2 + (q & 3) * .05, z * .2 + (q >> 2) * .05) > .58 && h2(x * 4 + (q & 3), z * 4 + (q >> 2)) > .3) f.set(x * 4 + (q & 3), 96 * 4, z * 4 + (q >> 2), h2(q, x + z) > .5 ? M.LEAFHI : M.BUSH2); });
}
// ---------- the ruined chapel ----------
function chapel(c, S) {
  const { I, gh, gf, gm, lock, h2, n2, fine: f, late, taken } = c, y = 45, P = slant(c, { at: [256, 262], along: [1, 0], side: 1, y, lo: [-8, -8, -8], hi: [184, 144, 120] }), { box } = P;
  const old = (a, h, b) => { const p = n2(a * .05 + b * .05, h * .025), q = n2(a * .3 + b * .3, h * .06); return h > 0 && q > .68 ? Q.RUIN2 : h < 14 + p * 16 && h2(a >> 1, (h >> 1) + b) > .55 ? M.MOSS : p > .6 ? Q.RUIN3 : p < .34 ? Q.RUIN2 : Q.RUIN1; };
  const F = 100, wide = 176, arch = (half, b) => { const R = half * 1.9, d = R * R - b * b; return b < 0 ? half : d <= 0 ? -1 : sqrt(d) - (R - half); };
  // the front, b = 100 to 108: a gable in the middle, lower walls with battlements beside it
  box(0, -8, F, wide, 130, F + 8, (a, h, b) => { const p = abs(a + .5 - 88), top = p < 32 ? 112 - max(0, p - 3) * 1.25 : a % 12 < 7 ? 62 : 56; if (h >= top) return 0; if (b > F + 5 && !(p > 26 && p < 32) && !(p > 82) && !(p < 32 && h > top - 5) && !(h > 50 && h < 54 && p > 32)) { const g = arch(24, h - 56); if (!(p < g && p > g - 3)) return 0; } return old(a, h, b); });
  const hole = (m, v0, half, t) => { for (let h = v0; h < 120; h++) for (let a = -half - 4; a < half + 4; a++) { const p = abs(a + .5), o = h < t ? half : arch(half, h - t), w = h < t ? half + 3 : arch(half + 3, h - t); if (p < o) box(m + a, h, F - 1, m + a + 1, h + 1, F + 9, 0); else if (p < w && P.get(m + a, h, F + 3)) box(m + a, h, F + 5, m + a + 1, h + 1, F + 9, Q.RUIN3); } };
  hole(88, 0, 12, 34); hole(30, 14, 7, 32); hole(146, 14, 7, 32); for (let h = 78; h < 96; h++) for (let a = 78; a < 98; a++) { const p = abs(a + .5 - 88), q = abs(h + .5 - 87), d = max(p, q, (p + q) * .72); if (d < 6.4) box(a, h, F - 1, a + 1, h + 1, F + 9, 0); else if (d < 8.4) P.set(a, h, F + 5, Q.RUIN3); }
  // the side walls and the back, broken off, with a narrow window each
  const broken = (u, k) => 40 + n2(u * .06 + k * 9, 4) * 34 - (h2(u >> 2, k) > .6 ? 4 : 0); box(0, -8, 0, 8, 90, F, (a, h, b) => h < broken(b, 1) ? old(a, h, b) : 0); box(wide - 8, -8, 0, wide, 90, F, (a, h, b) => h < broken(b, 2) ? old(a, h, b) : 0); box(0, -8, 0, wide, 90, 8, (a, h, b) => h < broken(a, 3) - 6 ? old(a, h, b) : 0);
  for (const s of [0, wide - 8]) for (let h = 14; h < 60; h++) for (let b = 42; b < 58; b++) { const p = abs(b + .5 - 50), o = h < 34 ? 6 : arch(6, h - 34); if (p < o) box(s - 1, h, b, s + 9, h + 1, b + 1, 0); }
  P.stamp((i, x, z, top, bottom) => { if (bottom > y + 5) return; gh[i] = gf[i] = top; gm[i] = Q.RUIN1; lock[i] = 7; });
  for (let z = 252; z < 304; z++) for (let x = 246; x < 306; x++) taken[I(x, z)] = 1;
  // the fig tree at the left corner of the front: it stands on the wall, and its roots run down like candle wax
  late.push(() => { const X0 = 256 * 4 + 6, Z0 = 288 * 4 + 6, set = (x, Y, z, m) => { if (!f.at4?.(x, Y, z)) f.set(round(x), round(Y), round(z), m); };
    for (let k = 0; k < 46; k++) { const a = h2(k, 21) * TAU, r0 = 2 + h2(k, 22) * 7, r1 = r0 + 3 + h2(k, 23) * 12, top = y * 4 + 62 + h2(k, 24) * 26, w = .8 + h2(k, 25) * 1.7; for (let t = 0; t <= 1; t += .008) { const Y = top + (y * 4 - top) * t, r = r0 + (r1 - r0) * t * t, b = a + sin(t * 5 + k) * .22, x = X0 + cos(b) * r * 1.2, z = Z0 + sin(b) * r + (cos(b) > .5 ? 2 : 0), R = w * (.8 + t * .7); for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (hypot(u, v) < R) set(x + u, Y, z + v, h2(k, round(Y) >> 3) > .6 ? Q.ROOT2 : Q.ROOT1); } }
    S.g.crown([X0, y * 4 + 60, Z0], 15 * 4, 12 * 4, 977, { lean: 8, fork: .4, limbs: 6, trunk: 7, pad: 2.3, fill: 1.35, rise: .7, under: .3, flat: .66, spot: .02, spotM: M.LEAFGO, tones: TONES.green }); S.done(M.BUSH1); });
  for (let b = -3; b <= 4; b++) for (let a = -5; a <= 3; a++) { const i = I(257 + a, 289 + b); if (hypot(a, b) < 4.6 && lock[i] !== 7) { lock[i] = 7; gh[i] = gf[i] = y + 14; } }
}
// ---------- the Indian arch ----------
function indian(c) {
  const { I, gh, gf, gm, lock, h2, n2, taken } = c, y = 66, P = slant(c, { at: [274, 142], along: [-.37, .93], side: 1, y, lo: [-44, -8, -8], hi: [44, 72, 12] }), { box, turned } = P;
  const red = (a, h, b) => n2(a * .16, h * .16) > .6 ? Q.INDIA2 : h2(a >> 1, h >> 1) > .75 ? Q.GREY2 : Q.INDIA1;
  for (const s of [-1, 1]) { const m = s * 27; box(m - 5, -8, -3, m + 5, 10, 7, red); turned(m, 2, 10, 34, t => 3 + (floor(t * 12) % 3 ? 0 : 1), red, 'oct'); box(m - 5, 34, -3, m + 5, 40, 7, red); box(m - 4, 40, -2, m + 4, 58, 6, red); const o = s * 39; box(o - 3, -8, -1, o + 3, 40, 5, (a, h) => h2(a, h >> 2) > .6 ? Q.INDIA2 : Q.TILE2); }
  for (let a = -24; a < 24; a++) { const t = 38 + 12 * sqrt(max(0, 1 - ((a + .5) / 25) ** 2)) + (abs(a % 6) < 2 ? 1 : 0); box(a, round(t), -1, a + 1, 58, 5, red); } box(-33, 58, -5, 33, 61, 9, red); box(-31, 61, -3, 31, 63, 7, M.MOSS);
  P.stamp((i, x, z, top, bottom) => { if (bottom > gh[i] + 5) return; gh[i] = gf[i] = top; gm[i] = Q.INDIA1; lock[i] = 7; }); for (let z = 130; z < 154; z++) for (let x = 262; x < 286; x++) taken[I(x, z)] = 1;
}
// ---------- plants ----------
function plants(c, S, T) {
  const { W, H, D, I, inb, gh, gm, lock, taken, late, fine, vox, h2, n2, set, get } = c;
  // the lawn is one green, and nothing grows on it
  for (let i = 0; i < W * D; i++) if (gm[i] === M.LAWN && lock[i] === 2) taken[i] = 1; // detail.js draws its even slope
  const clear = (x, z, r) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (inb(floor(x) + u, floor(z) + v) && hypot(u, v) <= r) taken[I(floor(x) + u, floor(z) + v)] = 1; };
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (n2(x * .045 + 17, z * .045) > (x > 330 ? .4 : .46) || h2(x / 9 | 0, z / 9 | 0) < (x > 330 ? .3 : .16)) taken[I(x, z)] = 1; // glades: a park of single old trees, and a crown less is a picture sooner
  // the Mexican garden, the ponds and the terrace stay open to the sky; no tree before the palace as one sees it from the pond
  for (let z = 352; z < 392; z++) for (let x = 84; x < 172; x++) taken[I(x, z)] = 1; for (let z = 268; z < 340; z++) for (let x = 178; x < 236; x++) taken[I(x, z)] = 1; for (let z = 68; z < 150; z++) for (let x = 28; x < 232; x++) taken[I(x, z)] = 1; for (let z = 268; z < 322; z++) for (let x = 246; x < 310; x++) taken[I(x, z)] = 1;
  late.push(() => {
    const dice = s => { let k = s; return () => { k = Math.imul(k ^ k >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const t = Math.imul(k ^ k >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; }; };
    const none = fresh(fine); // the air beside a plant stays empty: detail.js would let loose leaves and flowers grow there
    const put = (q, X, Z, free = 7) => { const Y = gh[I(X, Z)]; for (const [x, y, z, n, m] of q) { const x1 = X + x, y1 = Y + y, z1 = Z + z; if (x1 < 1 || z1 < 1 || y1 < 0 || x1 >= W - 1 || z1 >= D - 1 || y1 >= H - 1) continue; const i = z1 * W + x1, o = i * H + y1; if (lock[i] && lock[i] < 4 && y1 < gh[i] + free || SOLID[vox[o]] || !n && vox[o]) continue; const k = fine.at(x1, y1, z1, true); if (fine.blk[k] && fine.blk[k] !== none) continue; fine.blk[k] = n || none; if (!n) continue; if (m) vox[o] = m; } };
    // Tree ferns: a dark trunk like fur, on top a wide umbrella of fronds, the youngest upright
    const tree = (sd, h) => copies(fine, (g, dot) => { const rr = dice(sd), T4 = h * 4; for (let v = -2; v < T4; v++) { const r = 2.2 - v / T4 * .7; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (hypot(a, b) < r + (rr() - .5)) dot(2 + a, v, 2 + b, rr() > .5 ? M.TRUNK : Q.ROOT2, true); }
      const N = 17; for (let k = 0; k < N; k++) { const a = k * 2.4 + rr() * .3, ca = cos(a), sa = sin(a), up = k < 13 ? .35 + rr() * .3 : 1.1, L = (k < 13 ? 22 : 15) * (.85 + rr() * .3), dry = k === 2; for (let s = 0; s <= L; s += .8) { const t = s / L, o = s * cos(up) * (1 - t * .08), y = T4 + s * sin(up) - t * t * L * (dry ? .9 : .52), w = sin(min(1, t * 1.02 + .1) * PI) ** .7 * 4.4; dot(2 + ca * o, y, 2 + sa * o, dry ? M.CANE : M.STEM); for (const e of [1, -1]) for (let q = 1; q <= w; q += .9) dot(2 + ca * o - sa * q * e, y - q * .2, 2 + sa * o + ca * q * e, dry ? M.TUFTDRY : t > .6 || rr() > .75 ? M.LEAFHI : rr() > .35 ? M.BUSH2 : M.BUSH1); } } }, M.BUSH2);
    const fern = sd => copies(fine, (g, dot) => { const rr = dice(sd), n = 10; for (let k = 0; k < n; k++) { const a = k / n * TAU + rr() * .5, L = 9 * (.75 + rr() * .5), ca = cos(a), sa = sin(a); for (let s = 0; s <= L; s += .7) { const t = s / L, y = sin(min(1, t * 1.15) * 2.3) * L * .42, w = (1 - t) * L * .28 * min(1, t * 5) + .3; dot(2 + ca * s * .9, y, 2 + sa * s * .9, M.STEM); for (const e of [1, -1]) for (let q = .8; q <= w + .8; q += .8) dot(2 + ca * s * .9 - sa * q * e, y - q * .22, 2 + sa * s * .9 + ca * q * e, t > .7 || rr() > .72 ? M.LEAFHI : rr() > .4 ? M.BUSH2 : M.BUSH1); } } }, M.BUSH2);
    // For the dry slope: agaves, some with their tall flower, prickly pears, columns, yuccas
    const agave = (sd, L, spike) => copies(fine, (g, dot) => { const rr = dice(sd), n = 16; for (let k = 0; k < n; k++) { const a = k * 2.4, up = .35 + k / n * 1, ca = cos(a), sa = sin(a); for (let s = 0; s <= L; s += .6) { const t = s / L, w = (1 - t) * 1.7; for (let q = -w; q <= w; q += .7) dot(2 + ca * s * cos(up) - sa * q, s * sin(up), 2 + sa * s * cos(up) + ca * q, abs(q) > w - .7 ? M.LEAFHI : Q.AGAVE); } } if (spike) for (let v = 0; v < spike * 4; v++) { dot(2, v, 2, M.STEM, true); dot(3, v, 2, M.STEM, true); if (v > spike * 2.4 && v % 5 === 0) { const a = v * 1.3, l = 7 * (1.25 - v / spike / 4); for (let s = 1; s < l; s++) { dot(2 + cos(a) * s, v + s * .3, 2 + sin(a) * s, M.STEM); if (s > l - 3) for (let b = -1; b <= 1; b++) dot(2 + cos(a) * s + b, v + s * .3 + 1, 2 + sin(a) * s, Q.BLOOM); } } } }, Q.AGAVE);
    const pear = sd => copies(fine, (g, dot) => { const rr = dice(sd), pad = (x, y, z, a, tilt, r, n) => { for (let q = -r; q <= r; q += .8) for (let p = -r; p <= r; p += .8) if (hypot(p, q * .85) < r) for (const k of [0, 1]) dot(x + cos(a) * p + cos(a + 1.57) * k + tilt * q * .3, y + r + q, z + sin(a) * p + sin(a + 1.57) * k, rr() > .9 ? Q.BLOOM : Q.CACTUS); if (n > 0) for (let k = 0; k < 2 + (rr() > .5 ? 1 : 0); k++) { const o = (rr() - .5) * r * 1.6; pad(x + cos(a) * o, y + r * 1.7, z + sin(a) * o, a + (rr() - .5) * 1.8, (rr() - .5) * 2, r * .82, n - 1); } }; for (let k = 0; k < 3; k++) pad(2 + (rr() - .5) * 9, -1, 2 + (rr() - .5) * 9, rr() * 3, 0, 4.4, 3); }, Q.CACTUS);
    const pole = sd => copies(fine, (g, dot) => { const rr = dice(sd); for (let k = 0; k < 6; k++) { const x = 2 + (rr() - .5) * 11, z = 2 + (rr() - .5) * 11, h = 14 + rr() * 26; for (let v = -1; v < h; v++) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (hypot(a, b) < (v > h - 2 ? 1.4 : 2.3)) dot(x + a, v, z + b, (a + b) & 1 ? Q.CACTUS : M.BUSH1, true); } }, Q.CACTUS);
    const yucca = (sd, h) => copies(fine, (g, dot) => { const rr = dice(sd); for (const [dx, dz, H4] of [[0, 0, h * 4], [5, 3, h * 3], [-4, 4, h * 2.6]]) { for (let v = -1; v < H4; v++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) dot(2 + dx * min(1, v / 12) + a, v, 2 + dz * min(1, v / 12) + b, rr() > .5 ? M.TRUNK : Q.ROOT1, true); for (let k = 0; k < 44; k++) { const a = k * 2.4, up = -.7 + k / 44 * 2.1; for (let s = 1; s < 10; s += .7) dot(2 + dx + cos(a) * cos(up) * s, H4 + sin(up) * s, 2 + dz + sin(a) * cos(up) * s, k < 9 ? M.CANE : rr() > .6 ? M.LEAFHI : M.BUSH3); } } }, M.BUSH3);
    const palm = (sd, h) => copies(fine, g => g.palm([2, -1, 2], h * 4, sd), M.PALM), some = (l, a, b) => { const s = l[h2(a, b) * l.length | 0]; return s[h2(b * 3, a) * 4 | 0]; };
    const free = (x, z, r) => { x = floor(x); z = floor(z); for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (!inb(x + u, z + v) || lock[I(x + u, z + v)]) return null; return [x, z]; };
    // the valley of ferns: tree ferns on both sides of the steps, small ferns below them
    const TREES = [tree(31, 9), tree(32, 12), tree(33, 15), tree(34, 7)], LOW = [fern(41), fern(42), fern(43)], way = c.lines.filter(l => /Fetos|lake/.test(l.n)).flatMap(l => l.q), near = (x, z) => { let d = 99; for (let k = 0; k < way.length; k += 4) d = min(d, hypot(way[k][0] - x, way[k][1] - z)); return d; };
    for (let z = 236; z < 330; z += 7) for (let x = 288; x < 400; x += 7) { const X = x + h2(x, z) * 6, Z = z + h2(z, x) * 6, d = near(X, Z); if (d > 24 || h2(x * 3, z) < .42) continue; const p = free(X, Z, 1); if (!p || p[0] < 306 && p[1] < 304) continue; put(some(TREES, x, z), ...p, 9); clear(...p, 6); }
    for (let z = 232; z < 334; z += 3) for (let x = 284; x < 440; x += 3) { const X = x + h2(x, z * 3) * 3, Z = z + h2(z, x * 3) * 3; if (near(X, Z) > 19 || h2(x, z + 5) < .58) continue; const p = free(X, Z, 0); if (p) put(some(LOW, x, z), ...p, 2); }
    // the Mexican garden: a dry slope between two paths
    const DRY = [agave(51, 11), agave(52, 14), agave(53, 13, 9), pear(54), pear(55), pole(56), pole(57), yucca(58, 4), yucca(59, 6)]; for (let z = 340; z < 402; z += 6) for (let x = 78; x < 184; x += 6) { const X = x + h2(x, z) * 5, Z = z + h2(z, x) * 5, p = free(X, Z, 1); if (!p || h2(x * 7, z) < .28 || z < 352 && x > 150) continue; put(some(DRY, x, z), ...p, 6); clear(...p, 5); }
    for (let z = 350; z < 392; z++) for (let x = 80; x < 176; x++) { const i = I(x, z); if (lock[i] || c.bank[i]) continue; const r = n2(x * .1, z * .1); gm[i] = r > .6 ? M.EARTH : r > .45 ? M.GRASS : M.SAND; set(x, gh[i] - 1, z, gm[i]); }
    const PALMS = [palm(61, 22), palm(62, 28), palm(63, 17)]; for (const [k, [x, z]] of [[110, 360], [126, 366], [142, 360], [96, 376], [160, 354], [134, 374], [76, 340], [230, 96], [232, 126], [30, 84]].entries()) { const p = free(x, z, 1) || free(x + 3, z + 2, 1) || free(x - 3, z - 3, 0); if (p) { put(PALMS[k % 3][k & 3], ...p, 9); clear(...p, 6); } }
    // rhododendrons in flower and reeds at the pond, dark big trees around the lawn
    for (const [k, [x, z]] of [[186, 268], [234, 296], [232, 318], [186, 300], [206, 262], [184, 330], [226, 272]].entries()) { const p = free(x, z, 1); if (p) S.shrub(p[0], gh[I(...p)] + 1, p[1], 2.6 + h2(k, 3) * 1.4, k % 2 ? [M.BUSH1, M.BUSH1, Q.MAUVE, M.BUSH2] : [M.BUSH3, Q.BLOOM, M.LEAFHI, M.BUSH2]); }
    const big = (x, z, h, r, sd, o) => { const p = free(x, z, 2); if (!p) return; S.g.crown([p[0] * 4 + 2, gh[I(...p)] * 4 - 1, p[1] * 4 + 2], h * 4, r * 4, sd, { lean: 8, fork: .5, limbs: 5, trunk: 5, pad: 2.3, fill: 1.4, rise: .8, under: .3, flat: .72, spot: .02, spotM: M.LEAFGO, tones: TONES.green, ...o }); S.done(M.BUSH1); clear(...p, r * .8); };
    big(66, 164, 20, 14, 71, {}); big(204, 176, 18, 13, 72, { tones: TONES.olive }); big(222, 214, 20, 13, 73, {}); big(108, 268, 18, 12, 74, {}); big(238, 158, 16, 11, 75, { tones: TONES.fresh }); big(242, 276, 20, 12, 76, { tones: TONES.olive });
    for (const [x, z, h] of [[214, 246, 62], [102, 232, 54], [246, 196, 58]]) { const p = free(x, z, 1); if (p) { S.g.norfolk([p[0] * 4 + 2, gh[I(...p)] * 4 - 1, p[1] * 4 + 2], h * 4, x * 31 + z, 60); S.done(M.NORFOLK); clear(...p, 6); } }
    // agaves and flowers along the terrace
    for (let x = 52; x < 214; x += 9) for (const z of [82, 137]) { const i = I(x, z); if (lock[i] !== 1 || abs(x - 88) < 8 || abs(x - 142) < 8 || x > 92 && x < 137 && z > 130 || x > 102 && x < 126 && z < 90) continue; const s = some([agave(51, 11), LOW[0]], x, z); void s; }
  });
}
