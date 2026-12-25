// The palace of Monserrate: one long narrow house of golden rubble, a round tower at each end, a square hall with the great dome in the middle, in front of it the grey arcade towards the lawn and the porch with the main door.
import { M } from './materials.js';
import { Q } from './monserratecolors.js';
import { outline } from './outline.js';
import { slant } from './slant.js';
import { PALACE } from './monserrateplan.js';

const { floor, round, hypot, abs, max, min, sin, cos, sqrt, PI } = Math;
// Half the width of a pointed arch, `h` wide on each side, at the height b above its springing.
const point = (h, b) => { const R = h * 1.9, d = R * R - b * b; return b < 0 ? h : d <= 0 ? -1 : sqrt(d) - (R - h); };
const lace = (a, b) => { const p = (a % 6 + 6) % 6 - 2.5, q = (b % 6 + 6) % 6 - 2.5, r = hypot(p, q); return r > .9 && r < 2; }; // small rings: stone cut through
export function palace(c, T) {
  const { h2, late } = c, { x: X, z: Z, y: Y, arm } = PALACE;
  // rubble in flat courses, each stone in one of four colours
  const rubble = (u, v) => { const r = floor(v / 3), k = floor((u + h2(r, 5) * 9) / (5 + h2(r, 1) * 3)), q = h2(k * 7 + r, r * 3); return q > .82 ? Q.RUB3 : q > .5 ? Q.RUB1 : q > .16 ? Q.RUB2 : Q.RUB4; };
  const pink = (u, v) => h2(floor(u / 4), floor(v / 5)) > .6 ? Q.PINK3 : Q.PINK1;
  // A window: two pointed lights with a thin column between them, stone lace above, all below one wide pointed frame. a from its middle, b above its sill, h half its width, t the height where the arch begins.
  const light = (a, b, k, h, t) => {
    const p = abs(a + .5), o = point(h, b - t), f = b < t ? h + 3 : point(h + 3, b - t); if (b < -2 || p > f || f < 0) return undefined; if (b < 0) return k >= -2 ? Q.PINK3 : undefined;
    if (p > o || o < 0) return k >= (p > f - 1 ? -1 : -2) ? pink(a, b) : undefined; if (k > 6) return undefined;
    const s = (h - 1) / 2, q = abs(p - s - 1), i = point(s, b - t + 3); if (q < i && i > 0) return k < 4 ? 0 : (q < 1 && b % 8 !== 7 ? Q.GLASS : b % 8 === 7 || q > i - 1.2 ? Q.DOORS : Q.GLASS);
    if (p < 1.2 && b < t) return k > 0 && k < 4 ? Q.WHITE : k < 1 ? 0 : Q.GLASS; return k < 1 ? 0 : k < 3 ? (b > t && lace(a, b) ? 0 : Q.PINK3) : Q.GLASS; };
  // The wide eaves on a row of brackets like a crown, and the band of carved stone below them. top: where they end, out: how far they reach, m: their stone
  const eaves = (u, v, k, top, out, [m1, m2, m3] = [Q.PINK1, Q.PINK2, Q.PINK3]) => {
    if (v >= top || v < top - 20) return undefined; if (v >= top - 2) return k >= -out ? (v === top - 1 ? m3 : m1) : undefined; const d = (v - (top - 16)) / 14; if (v >= top - 16 && k < -1) return floor(u) % 7 < 3 && -k < 2 + d * d * (out - 3) + d * 2 ? (floor(u) % 7 === 1 ? m1 : m2) : undefined;
    return k >= -1 ? (v < top - 16 ? (floor(u + v) % 4 < 2 ? m3 : m2) : v < top - 14 ? m3 : m1) : undefined; };
  const house = (p, h, wins, more = {}) => outline(c, p, Y, Y + h, (e, u, v, k, L) => {
    const t = h * 4, a = eaves(u, v, k, t, 13); if (a !== undefined) return a; if (v >= t) return undefined; const w = more.at?.(e, u, v, k, L); if (w !== undefined) return w;
    for (const [on, every, v0, hw, sp, off = 0] of wins) { if (on && !on.includes(e)) continue; const n = max(1, floor(L / every)), s = L / n, j = floor(u / s); if (off && (j < off || j >= n - off)) continue; const r = light(floor(u - (j + .5) * s), v - v0, k, hw, sp); if (r !== undefined) return r; }
    if (v < 4) return k >= -1 ? Q.RUB4 : undefined; if (more.band && v >= more.band && v < more.band + 5) return k >= -1 ? (v % 5 === 0 || v % 5 === 4 ? Q.PINK3 : floor(u) % 5 < 3 ? Q.PINK2 : Q.PINK1) : undefined;
    if (k < 0 || k > 5) return undefined; if (more.corner && (u < 4 || u > L - 5)) return Q.PINK1; return rubble(u, v); }, { up: 0, out: 14, roof: Q.TILE2, heart: M.STONE2 });
  const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ring = (x, z, r, n = 32) => Array.from({ length: n }, (_, k) => [x + cos((k + .5) / n * 2 * PI) * r, z + sin((k + .5) / n * 2 * PI) * r]);
  house(box(X - arm, Z - 9, X + arm, Z + 9), 14, [[[0, 2], 24, 7, 8, 17]]);
  house(box(X - 19, Z - 19, X + 19, Z + 19), 30, [[null, 36, 8, 8, 20], [null, 36, 62, 7, 16], [null, 18, 96, 2.4, 4, 1]], { corner: 1, band: 56 });
  // the towers: the wall is drawn once around, so windows count along the whole ring
  for (const s of [-1, 1]) { const x = X + s * arm, n = 32, R = 13, step = 2 * PI * R * 4 / n; outline(c, ring(x, Z, R, n), Y, Y + 24, (e, u, v, k, L) => {
    const w = e * L + (L - u), A = eaves(w, v, k, 96, 13); if (A !== undefined) return A; if (v >= 96) return undefined; const around = 2 * PI * R * 4, g = around / 8, j = floor(w / g), a = floor(w - (j + .5) * g);
    const l = light(a, v - 7, k, 8, 17) ?? light(a, v - 46, k, 6, 11) ?? (v > 72 && v < 82 && abs(a + .5) < 5 && abs(a + .5) > 1 ? (k < 0 ? undefined : k < 4 ? 0 : Q.GLASS) : undefined); if (l !== undefined) return l;
    if (v < 4) return k >= -1 ? Q.RUB4 : undefined; if (v >= 39 && v < 44) return k >= -1 ? (v % 5 === 4 || v % 5 === 3 ? Q.PINK3 : floor(w) % 5 < 3 ? Q.PINK2 : Q.PINK1) : undefined; return k < 0 || k > 5 ? undefined : rubble(w, v); }, { up: 0, out: 14, roof: Q.TILE2, heart: M.STONE2 }); }
  late.push(() => {
    const tile = (h, r, side) => side % 5 === 0 ? Q.TILE2 : h2(floor(side / 5), floor(r / 6)) > .72 ? Q.TILE3 : Q.TILE1;
    // low roofs of tiles on the hall and the wings
    const roof = (x0, z0, x1, z1, y, slope) => { const w = (x1 - x0) * 4, d = (z1 - z0) * 4, P = slant(c, { at: [x0, z0], along: [1, 0], side: 1, y, lo: [0, 0, 0], hi: [w, 28, d] }); P.box(0, 0, 0, w, 28, d, (a, h, b) => { const e = min(a, w - 1 - a, b, d - 1 - b), side = min(a, w - 1 - a) < min(b, d - 1 - b) ? b : a; return h < 1 + e * slope && h > e * slope - 5 ? tile(h, e, side) : 0; }); P.stamp(); };
    roof(X - arm + 11, Z - 12, X - 19, Z + 12, Y + 14, .28); roof(X + 19, Z - 12, X + arm - 11, Z + 12, Y + 14, .28); roof(X - 22, Z - 22, X + 22, Z + 22, Y + 30, .22);
    // A dome: dark red shells between white ribs, on a ring with small pointed openings, above it a lantern, a second little dome and a white tip
    const dome = (x, z, y, r, n, tall) => {
      T.turned(x, z, y, y + r * .34, () => r, (v, a, d) => { const u = (a / PI + 1) * n * .5 % 1, p = abs(u - .5) * 9; return v < 1 ? Q.WHITE : d < r - .8 ? M.STONE2 : p < 2.4 && v < r * 1.36 - 1 - p ? Q.GLASS : Q.PINK1; });
      const y1 = y + r * .34, y2 = y1 + r * tall; T.turned(x, z, y1, y2, t => r * .97 * max(.36, sqrt(max(0, 1 - (t * .95) ** 2.3))), (v, a, d) => { const u = (a / PI + 1) * n * .5 % 1, rim = v < 2; return rim ? Q.WHITE : min(u, 1 - u) * r * 2 * PI / n < .34 ? Q.WHITE : h2(v >> 1, floor(a * 6)) > .7 ? Q.DOME3 : h2(v, floor(a * 9)) > .3 ? Q.DOME1 : Q.DOME2; });
      const s = r * .37; T.turned(x, z, y2, y2 + s * .9, t => t < .15 || t > .85 ? s * 1.15 : s, (v, a) => floor((a / PI + 1) * 6) % 2 && v > 1 && v < s * 3.6 - 3 ? Q.GLASS : Q.WHITE); T.turned(x, z, y2 + s * .9, y2 + s * 2, t => s * 1.2 * sqrt(max(0, 1 - t * t * .96)), (v, a) => ((a / PI + 1) * n * .5) % 1 < .2 ? Q.WHITE : Q.DOME1);
      T.turned(x, z, y2 + s * 1.95, y2 + s * 1.95 + r * .42, t => t < .3 ? .8 : t < .6 ? .45 : .5 * (1 - t) + .15, Q.WHITE); };
    dome(X, Z, Y + 33, 11.5, 12, .92);
    for (const s of [-1, 1]) { const x = X + s * arm; T.turned(x, Z, Y + 24, Y + 28.5, t => 16.2 - t * 11, (v, a, d) => tile(v, d * 4, floor((a + PI) * 34))); T.turned(x, Z, Y + 23.5, Y + 24.25, () => 16.4, Q.GREY3); dome(x, Z, Y + 27.5, 5, 10, .5); }
    // a small pale chimney at every corner of the hall
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = X + a * 17, z = Z + b * 17; T.turned(x, z, Y + 30, Y + 37, t => t < .1 ? 1.7 : 1.2, (v) => v % 9 === 8 ? Q.PINK2 : Q.GREY3, 'square'); T.turned(x, z, Y + 37, Y + 40, () => 1.9, (v, q) => floor((q / PI + 1) * 4) % 2 && v > 1 && v < 10 ? Q.GLASS : Q.GREY3, 'oct'); T.turned(x, z, Y + 40, Y + 42, t => 2.3 * (1 - t) + .2, Q.DOME1); }
  });
  arcade(c, T, light); railing(c, T);
}
// Grey stone cut like lace: an arcade on thin columns with a flat roof on brackets. f: walls that are open, u0 the first arch, n arches, w wide.
function open(c, p, y, h, walls, w, back) {
  const { h2 } = c, g = (u, v) => h2(floor(u / 5), floor(v / 6)) > .55 ? Q.GREY3 : Q.GREY1, top = h * 4;
  outline(c, p, y, y + h, (e, u, v, k, L) => {
    if (v >= top - 2) return k >= -9 ? (v === top - 1 ? Q.GREY3 : Q.GREY2) : undefined; if (v >= top - 9 && k < -1) return floor(u) % 6 < 3 && -k < 2 + (v - top + 9) * .9 ? Q.GREY2 : undefined; if (v >= top - 11) return k >= -1 ? Q.GREY1 : undefined;
    if (!walls.includes(e)) return k < 0 ? undefined : back; if (k < 0) return undefined; if (k > 5) return v < top - 12 ? 0 : undefined; const n = round((L - 8) / w), s = (L - 8) / n, q = u - 4, j = floor(q / s), a = abs(q - (j + .5) * s), t = 26, o = point(s / 2 - 1.8, v - t); if (q < 0 || q >= s * n) return g(u, v);
    if (v < t) return a < s / 2 - 1.8 ? 0 : k > 0 && k < 5 ? (v < 3 || v > t - 5 ? Q.GREY3 : Q.GREY1) : v < 3 || v > t - 5 ? Q.GREY2 : 0; if (a < o) return k < 2 || k > 3 ? 0 : a > o - 1.5 ? Q.GREY1 : v > t + 5 && !lace(q, v) ? Q.GREY3 : 0; return k < 1 ? (lace(q, v) ? Q.GREY2 : g(u, v)) : g(u, v); }, { up: 0, out: 10, roof: Q.GREY1, heart: 0 });
}
function arcade(c, T, light) {
  const { x: X, z: Z, y: Y, arm } = PALACE, { h2, set, gh, gf, gm, lock, I } = c, box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  // towards the lawn: seven arches, one walks behind them
  open(c, box(X - 19, Z + 19, X + 19, Z + 27), Y, 16, [1, 2, 3], 21, 0); open(c, box(X + arm + 11, Z - 8, X + arm + 23, Z + 8), Y, 15, [0, 1, 2], 20, 0); open(c, box(X - 9, Z - 26, X + 9, Z - 19), Y, 13, [0, 1, 3], 22, 0);
  // below these roofs one walks: the floor is free wherever nothing stands on it
  for (const [x0, z0, x1, z1] of [[X - 20, Z + 18, X + 20, Z + 28], [X + arm + 9, Z - 9, X + arm + 24, Z + 9], [X - 10, Z - 27, X + 10, Z - 18]]) for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); let free = 1; for (let v = 0; v < 6; v++) if (c.get(x, Y + v, z)) free = 0; if (!free) continue; gh[i] = gf[i] = Y; lock[i] = 1; gm[i] = M.CAP; set(x, Y - 1, z, (x + z) & 1 ? M.CAP : M.STEP); }
  // doors of dark wood behind them, in pink frames
  c.late.push(() => { const { fine: f } = c, door = (put, half, t) => { for (let v = 0; v < 48; v++) for (let a = -half - 5; a < half + 5; a++) { const p = abs(a + .5), o = v < t ? half : point(half, v - t), w = v < t ? half + 4 : point(half + 4, v - t); if (p < o) put(a, v, v > t && lace(a, v) ? Q.PINK3 : p < .6 || v % 12 === 11 || p > o - 1.2 ? Q.GLASS : Q.DOORS); else if (p < w) put(a, v, p > w - 1 ? Q.PINK2 : Q.PINK1); } };
    for (const s of [-10, 0, 10]) door((a, v, m) => f.set((X + s) * 4 + a, Y * 4 + v, (Z + 19) * 4, m), 6, 22); door((a, v, m) => f.set((X + arm + 13) * 4, Y * 4 + v, Z * 4 + a, m), 7, 24); door((a, v, m) => f.set(X * 4 + a, Y * 4 + v, (Z - 19) * 4 - 1, m), 6, 20); });
  c.lamps.push([X + arm + 18, Y + 10, Z], [X - 8, Y + 11, Z + 23], [X + 8, Y + 11, Z + 23], [X, Y + 50, Z]);
}
// The railing of pierced stone around the terrace, with vases, and the fountain with the Triton before the main door
function railing(c, T) {
  const { I, set, gh, gf, gm, lock, late, fine: f, h2 } = c, y = PALACE.y, gaps = [[88, 142, 4], [142, 142, 4], [36, 110, 4], [222, 112, 6]], line = [];
  for (let x = 36; x < 222; x++) for (const z of [78, 141]) line.push([x, z, 0]); for (let z = 79; z < 141; z++) for (const x of [36, 221]) line.push([x, z, 1]);
  const at = line.filter(([x, z]) => !gaps.some(([a, b, r]) => hypot(x + .5 - a, z + .5 - b) < r)), post = (x, z, t) => gaps.some(([a, b, r]) => hypot(x + .5 - a, z + .5 - b) < r + 1.5) || (t ? z : x) % 12 === 0;
  for (const [x, z, t] of at) { const i = I(x, z), h = post(x, z, t) ? 4 : 3; for (let v = min(gh[i], y); v < y + h; v++) set(x, v, z, v < y ? M.STONE2 : Q.GREY1); gh[i] = gf[i] = y + h; gm[i] = Q.GREY1; lock[i] = 7; }
  late.push(() => { for (const [x, z, t] of at) { if (post(x, z, t)) { f.box(x * 4, y * 4 + 14, z * 4, x * 4 + 4, y * 4 + 16, z * 4 + 4, Q.GREY3); if ((x + z) % 24 < 12) T.turned(x + .5, z + .5, y + 4, y + 5.6, q => q < .2 ? .6 : q < .4 ? .35 : 1.1, Q.GREY3); continue; }
    f.wipe(x, y, z, x + 1, y + 3, z + 1); for (let q = 0; q < 4; q++) for (let v = 0; v < 12; v++) { const u = (t ? z : x) * 4 + q, r = hypot(u % 8 - 3.5, v - 5.5), hole = v > 1 && v < 10 && (r < 1.2 || r > 2.4 && r < 3.6); if (hole) continue; const wide = v < 2 || v > 9; for (let k = wide ? 0 : 1; k < (wide ? 4 : 3); k++) t ? f.set(x * 4 + k, y * 4 + v, u, v > 9 ? Q.GREY3 : Q.GREY2) : f.set(u, y * 4 + v, z * 4 + k, v > 9 ? Q.GREY3 : Q.GREY2); } } });
  const X = 206, Z = 110; late.push(() => { T.turned(X, Z, y, y + 2, () => 6, (v, a, d) => d > 5 ? Q.GREY1 : v < 6 ? M.WPOOL : 0); T.turned(X, Z, y, y + 6, t => t < .3 ? 1.6 : t < .7 ? .9 : 1.4, Q.RUB3); T.turned(X, Z, y + 6, y + 7.2, t => 1.5 + t * 2.6, (v, a, d) => v > 3 && d < 3.4 ? M.WPOOL : Q.RUB3); T.turned(X, Z, y + 7, y + 10, t => t < .25 ? 1.1 : t < .7 ? .75 : t < .8 ? .4 : .62, Q.WHITE); for (let k = 0; k < 8; k++) f.set(X * 4 + 3 + (k >> 2), (y + 9) * 4 + k - 2, Z * 4, Q.WHITE); });
  for (let b = -6; b < 6; b++) for (let a = -6; a < 6; a++) if (hypot(a + .5, b + .5) < 6) { const i = I(X + a, Z + b); lock[i] = 7; gh[i] = gf[i] = y + 2; }
}
