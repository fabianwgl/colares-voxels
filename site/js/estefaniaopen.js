// The open places of Estefânia in small voxels: slabs of the street without cars, the square with the bust and its masts, the garden with its waves, wall and pergola, the railway behind the white wall, and the sleepers of the tram.
import { M } from './materials.js';
import { E } from './estefaniacolors.js';
import { h2 } from './world.js';
import { ROADS, TRACKS } from './estefaniaplan.js';

const { abs, max, min, floor, round, sqrt, hypot, sin, cos, PI } = Math;

// Ground in small voxels over x0..x1, z0..z1. It follows the slope in steps of a quarter. pic(X, Z) says what lies there: a colour, or a colour and how much it stands out, or 0 to leave the whole place alone.
function ground(c, x0, z0, x1, z1, pic) {
  const { gf, gh, lock, I, inb, get } = c, f = c.fine;
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
    if (!inb(x, z)) continue; const i = I(x, z), g = gh[i]; if (lock[i] !== 1 && lock[i] !== 2 || !pic(x * 4 + 1, z * 4 + 1, x, z)) continue; const own = gf[i], at = (a, b) => { const v = inb(x + a, z + b) ? gf[I(x + a, z + b)] : own; return abs(v - own) > 1.25 ? own : v; };
    for (let q = 0; q < 16; q++) {
      const X = x * 4 + (q & 3), Z = z * 4 + (q >> 2), u = ((q & 3) - 1.5) / 4, v = ((q >> 2) - 1.5) / 4, a = u < 0 ? -1 : 1, b = v < 0 ? -1 : 1, U = abs(u), V = abs(v), h = (own * (1 - U) + at(a, 0) * U) * (1 - V) + (at(0, b) * (1 - U) + at(a, b) * U) * V, r = pic(X, Z, x, z) || M.COBBLE, [m, off] = r.length ? r : [r, 0], t = round(h * 4) + off;
      for (let Y = g * 4 - 4; Y < g * 4; Y++) f.set(X, Y, Z, Y < t ? (Y < t - 1 ? M.JOINT : m) : 0); for (let Y = g * 4; Y < t; Y++) f.set(X, Y, Z, m);
    }
  }
}
const SLABS = [E.SLAB1, E.SLAB1, E.SLAB2, E.SLAB3], SETTS = [E.GRAN3, E.GRAN2, E.GRAN3, M.PAVE];
const slab = (X, Z) => { const r = floor(X / 14), Q = Z + (r & 1) * 11; return X % 14 === 0 || Q % 22 === 0 ? M.PAVE : SLABS[h2(r * 7 + 1, floor(Q / 22) * 5) * 4 | 0]; };
const setts = (X, Z) => { const r = floor(X / 3), Q = Z + (r % 2) * 2; return X % 3 === 0 || Q % 5 === 0 ? M.JOINT : SETTS[h2(r * 3 + 2, floor(Q / 5)) * 4 | 0]; };

export function* buildOpen(c, T) {
  T.late(() => { // the street without cars and its square
    ground(c, 380, 246, 442, 447, (X, Z, x, z) => { const m = c.gm[c.I(x, z)]; return m === M.CALC ? slab(X, Z) : m === M.PAVE ? setts(X, Z) : 0; });
  });
  street(c, T); square(c, T); yield [.64, 'Laying black and white waves']; garden(c, T); yield [.66, 'Laying the railway']; railway(c, T); sleepers(c, T);
}

// ---------- things that stand in a street ----------
// A dark post with a flat lamp like a wing.
function wing(c, T, x, z, to) { const y = c.topOf(x, z); for (let v = 0; v < 8; v++) c.set(x, y + v, z, M.SLATE); c.lamps.push([x + to * 2.4, y + 17.4, z]); T.late(() => { const f = c.fine; f.wipe(x, y, z, x + 1, y + 8, z + 1); T.turned(x + .5, z + .5, y, y + 18, (t, v) => v < 5 ? .5 : .3, M.SLATE); for (let k = 0; k < 15; k++) { const X = x * 4 + 2 + to * k, Y = (y + 18) * 4 - 3 + round(abs(k - 5) * .35); f.box(X, Y, z * 4 - 1, X + 1, Y + 2, z * 4 + 4, M.SLATE); if (k > 5) f.box(X, Y - 1, z * 4, X + 1, Y, z * 4 + 3, M.LAMP); } }); }
// A box of planks with a shrub in it, wide enough to sit beside.
function tub(c, T, x, z, w = 3, m = M.WOOD, s = 2) { const y = c.topOf(x, z), f = c.fine; c.box(x, y, z, x + w, y + 3, z + w, m); T.late(() => { f.wipe(x, y, z, x + w, y + 3, z + w); for (const g of 'snew') { const F = T.wall(g, x, y, z, x + w, z + w); for (let v = 1; v < 10; v++) F.box(0, v, 0, F.L, v + 1, 1, v % 3 === 0 ? M.WOODD : m); for (const u of [0, F.L - 1]) F.box(u, 0, 0, u + 1, 11, 1, M.WOODD); } f.box(x * 4 + 1, y * 4 + 1, z * 4 + 1, (x + w) * 4 - 1, y * 4 + 9, (z + w) * 4 - 1, M.EARTH); }); c.beds.push([x + (w >> 1), z + (w >> 1), y + 2.4, s, 1]); }
function pot(c, x, z, k) { c.props.push({ t: 'pot', x, y: c.topOf(x, z), z, k }); }
const bench = (c, x, z, r) => c.props.push({ t: 'bench', x, y: c.topOf(x, z), z, r });
function cafe(c, x, z, v, col) { const y = c.topOf(x, z); c.props.push({ t: 'table', x, y, z, k: v }, { t: 'parasol', x, y, z, c: col }); }

function street(c, T) {
  for (const [k, z] of [262, 296, 330, 364, 398].entries()) wing(c, T, k & 1 ? 399 : 385, z, k & 1 ? -1 : 1);
  for (const [z, s] of [[276, 0], [312, 1], [346, 0], [380, 1]]) { bench(c, s ? 398 : 386, z, s ? -PI / 2 : PI / 2); pot(c, s ? 399 : 385, z - 6, 1); pot(c, s ? 399 : 385, z + 6, 2); }
  for (const [x, z, v, col] of [[397, 350, 0, 'CLOTHR'], [397, 360, 0, 'CLOTHR'], [388, 368, 1, 'CLOTHB'], [388, 306, 0, 'CLOTHW']]) cafe(c, x, z, v, col);
}

// ---------- Largo Afonso de Albuquerque ----------
function square(c, T) {
  const f = c.fine;
  { const x = 412, z = 426, y = c.topOf(x + 1, z + 1); c.box(x, y, z, x + 3, y + 6, z + 3, E.COOL1); T.late(() => { // the bust of a doctor, in bronze on three blocks of cool grey granite
    f.wipe(x, y, z, x + 3, y + 6, z + 3); const Y = y * 4, B = (a, b, h, n, m) => f.box(x * 4 + a, Y + b, z * 4 + a, x * 4 + 12 - a, Y + h, z * 4 + 12 - a, m, n); B(0, 0, 9, 0, E.COOL1); B(1, 9, 14, 0, E.COOL2); B(0, 14, 19, 0, E.COOL1); for (let q = 0; q < 12; q++) for (let v = 0; v < 19; v++) if (h2(q * 5 + v, v * 3) > .7) for (const s of [0, 11]) { if (v < 9 || v > 13) { f.set(x * 4 + q, Y + v, z * 4 + s, E.COOL2); f.set(x * 4 + s, Y + v, z * 4 + q, E.COOL2); } }
    const cx = x * 4 + 6, cz = z * 4 + 6, put = (rx, ry, rz, oy, ox = 0) => { for (let v = -ry; v <= ry; v++) for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) if (((a + .5) / rx) ** 2 + (v / ry) ** 2 + ((b + .5) / rz) ** 2 < 1) f.set(cx + a + ox, Y + 19 + oy + v, cz + b, ((a + .5) / rx) ** 2 + ((v + 1) / ry) ** 2 + ((b + .5) / rz) ** 2 >= 1 && v > 0 ? E.BRONZEHI : c.n2(a * .3 + 9, v * .3 + b * .2) > .62 ? M.IRON : E.BRONZE); }; put(3.4, 6, 6, 3); put(2, 4, 2.2, 9); put(3, 4, 2.6, 13); f.set(cx - 4, Y + 32, cz - 1, E.BRONZE); f.set(cx - 4, Y + 32, cz, E.BRONZE); }); }
  for (const [x, z] of [[411, 420], [411, 431]]) tub(c, T, x, z); bench(c, 420, 421, 0); bench(c, 420, 432, PI);
  for (const [k, x] of [428, 432, 436].entries()) { const z = 424 + (k & 1) * 4, y = c.topOf(x, z); for (let v = 0; v < 14; v++) c.set(x, y + v, z, M.ZINC); T.late(() => { f.wipe(x, y, z, x + 1, y + 14, z + 1); T.turned(x + .5, z + .5, y, y + 46 - k * 3, (t, v) => v < 4 ? .75 : .42 - t * .12, M.CLOTHW); f.box(x * 4 + 1, (y + 41 - k * 3) * 4, z * 4 + 1, x * 4 + 3, (y + 41 - k * 3) * 4 + 1, z * 4 + 6, M.CLOTHW); }); } // three tall masts
  wing(c, T, 405, 432, -1); pot(c, 440, 420, 1); pot(c, 440, 432, 1);
}

// ---------- Jardim da Correnteza ----------
function garden(c, T) {
  const f = c.fine, y = 66, Z0 = 521 * 4, Z1 = 542 * 4;
  T.late(() => ground(c, 262, 519, 375, 544, (X, Z, x, z) => { // rows of black waves, each like a lying S with round ends, in white stones between two rows of slabs
    if (Z < Z0 || Z >= Z1) { const q = X % 18; return q === 0 || Z === Z0 - 1 || Z === Z1 ? M.PAVE : SLABS[h2(floor(X / 18), Z < Z0 ? 3 : 4) * 4 | 0]; } if (x < 264 || x > 372) return slab(X, Z);
    const v = (Z - Z0) % 28 + .5, k = min(1, max(0, (v - 9.5) / 9)), w = ((X / 21 - .5 * k * k * (3 - 2 * k)) % 1 + 1) % 1, e = min(v, 28 - v) - .4, dark = e > 0 && abs(w - .25) < .25 * (e < 5 ? sqrt(1 - (1 - e / 5) ** 2) : 1), s = h2(X >> 1, Z >> 1); return dark ? (s > .7 ? E.BASALTHI : E.BASALT) : s > .7 ? M.COBBLEW : s < .14 ? M.COBBLEB : M.COBBLE; }));
  // the wall: piers, a rail, and between them two rows of triangles that one can look through
  const pierced = F => { const n = max(1, round(F.L / 44)), S = F.L / n; F.box(0, 0, 0, F.L, 5, 4, E.STUCCO); F.box(0, 17, -1, F.L, 20, 5, E.STUCCO); F.box(0, 5, 1, F.L, 17, 3, E.STUCCO); F.box(0, 0, -1, F.L, 2, 5, E.STUCCOD);
    for (let k = 0; k <= n; k++) { const u = min(F.L - 6, max(0, round(k * S) - 3)); F.box(u, 0, -1, u + 6, 21, 5, E.STUCCO); F.box(u - 1, 21, -2, u + 7, 22, 6, E.STUCCOD); if (k === n) break; const a = u + 8, w = round(S) - 9, m = floor(w / 9); for (let q = 0; q < m; q++) for (let r = 0; r < 2; r++) for (let v = 0; v < 5; v++) { const up = (q + r) & 1 ? v : 4 - v, o = a + q * 9 + (w - m * 9 >> 1); F.box(o + 4 - up, 6 + r * 6 + v, 0, o + 5 + up, 7 + r * 6 + v, 4, 0); } } };
  T.late(() => { f.wipe(258, y, 512, 259, y + 5, 555); f.wipe(258, y, 554, 375, y + 5, 555); pierced(T.wall('s', 258, y, 550, 375, 555)); pierced(T.wall('w', 258, y, 512, 262, 554)); });
  // black lamps with three globes on the piers
  for (const x of [274, 304, 366]) { const z = 552, Y = y; for (let v = 0; v < 8; v++) c.set(x, Y + v, z, M.IRON); c.lamps.push([x, Y + 14, z]); T.late(() => { f.wipe(x, Y, z, x + 1, Y + 8, z + 1); T.turned(x + .5, z + .5, Y, Y + 13, (t, v) => v < 3 ? .8 : v < 8 ? .55 : v % 16 < 2 ? .42 : .28, M.IRON); const ball = (a, h) => T.turned(x + .5 + a, z + .5, Y + h, Y + h + 1.75, t => sqrt(max(0, 1.05 - (t * 2 - 1) ** 2)) * .82, M.LAMP); ball(0, 13); for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) f.box(x * 4 + 2 + s * k, (Y + 11) * 4 + round(2.4 * sin(k * .55)), z * 4 + 1, x * 4 + 3 + s * k, (Y + 11) * 4 + 1 + round(2.4 * sin(k * .55)), z * 4 + 3, M.IRON); ball(s * 1.75, 11.25); } }); }
  // the pergola: white columns, dark beams, a climbing plant
  const xs = [318, 326, 334, 342, 350]; for (const x of xs) for (const z of [547, 551]) { for (let v = 0; v < 12; v++) c.set(x, y + v, z, M.WHITE); T.late(() => { f.wipe(x, y, z, x + 1, y + 12, z + 1); T.turned(x + .5, z + .5, y, y + 11, (t, v) => v < 3 || v > 40 ? .75 : .56 - t * .08, E.STUCCO); T.turned(x + .5, z + .5, y + 11, y + 12, () => .8, E.STUCCO, 'square'); }); }
  T.late(() => { const top = (y + 12) * 4; for (const z of [547, 551]) f.box(315 * 4, top, z * 4 + 1, 354 * 4, top + 3, z * 4 + 3, M.IRON); for (let x = 316; x < 354; x += 2) { f.box(x * 4, top + 3, 544 * 4, x * 4 + 2, top + 5, 554 * 4, M.IRON); for (const z of [544 * 4 - 1, 554 * 4]) f.box(x * 4, top + 4, z, x * 4 + 2, top + 5, z + 1, M.IRON); }
    for (let X = 315 * 4; X < 354 * 4; X++) for (let Z = 544 * 4; Z < 554 * 4; Z++) { const n = c.n2(X * .045 + 3, Z * .06 + 7); if (n < .55) continue; const h = round((n - .55) * 16), r = h2(X, Z); if (r > .42) f.box(X, top + 5, Z, X + 1, top + 6 + round(h * r), Z + 1, r > .94 ? M.FLILAC : r > .7 ? M.LEAFHI : M.BUSH2); if (n > .66 && r > .9) f.box(X, top - 3 - round(r * 40 % 9), Z, X + 1, top + 3, Z + 1, r > .97 ? M.FLILAC : M.BUSH2); } });
  for (const x of [286, 310, 338, 360]) bench(c, x, 517, 0); for (const x of [294, 303]) bench(c, x, 539, PI); // fifteen steps away from the wall, or one could jump from here to its top
  // beds for the plane trees, framed by stone
  c.squares = [[276, 515], [292, 515], [308, 515], [324, 515], [340, 515], [356, 515]]; for (const [x, z] of c.squares) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const i = c.I(x + a, z + b); c.gm[i] = a || b ? M.CURB : M.EARTH; c.set(x + a, y - 1, z + b, c.gm[i]); }
  // the memorial of the soldiers of the Great War at the entrance: a high block, on it a man in a long coat with helmet and rifle
  { const x = 368, z = 514; c.box(x, y, z, x + 4, y + 9, z + 4, E.GRAN1); T.late(() => { f.wipe(x, y, z, x + 4, y + 9, z + 4); const X = x + 2, Z = z + 2, m = (v, a, d) => h2(round(v * 1.7), round(a * 9)) > .82 ? E.GRAN2 : E.GRAN1, sq = (a, b, r) => T.turned(X, Z, y + a, y + b, () => r, m, 'square'); sq(0, 1, 2.4); sq(1, 7.5, 1.9); sq(7.5, 8.25, 2.3);
    T.turned(X, Z, y + 8.25, y + 14, t => 1.3 - t * .35, m); T.turned(X, Z, y + 14, y + 17.5, t => .95 + .25 * sin(t * PI), m); T.turned(X, Z, y + 17.5, y + 18, () => .4, m); T.turned(X, Z, y + 18, y + 20, t => .62 * sqrt(max(0, 1.1 - (t * 2 - 1) ** 2)), m); T.turned(X, Z, y + 19.25, y + 20.5, t => t < .3 ? 1.05 : .75 * sqrt(max(0, 1.2 - t * t)), E.GRAN2); f.box((X - 1.4) * 4, (y + 8.25) * 4, Z * 4 - 5, (X - 1.4) * 4 + 1, (y + 19) * 4, Z * 4 - 4, E.GRAN3); for (const s of [-1, 1]) T.turned(X + s * 1.15, Z - .3, y + 13, y + 17, () => .38, m); });
    for (let b = 511; b < 520; b++) for (let a = 365; a < 375; a++) { const i = c.I(a, b), d = hypot((a + .5 - 370) / 5, (b + .5 - 516) / 4.4); if (d < 1 && c.lock[i] === 1) { c.gm[i] = d > .78 ? M.CURB : M.LAWN; c.set(a, y - 1, b, c.gm[i]); } } }
  // the plate of tiles with the name of the avenue on the wall by the corner
  T.late(() => { const F = T.wall('s', 358, 60, 500, 375, 505), v = 34; F.box(20, v, -1, 48, v + 17, 0, M.AZB); F.box(21, v + 1, -1, 47, v + 16, 0, M.AZW); F.box(29, v + 17, -1, 39, v + 20, 0, M.AZW); F.box(31, v + 18, -1, 37, v + 21, 0, M.DRED); for (const [q, a, b] of [[12, 28, 40], [9, 27, 41], [6, 24, 44], [3, 29, 39]]) for (let u = a; u < b; u++) if (u % 4) F.box(u, v + q, -1, u + 1, v + q + 2, 0, M.AZB); for (let u = 22; u < 46; u++) for (const q of [1, 15]) if (u % 3) F.dot(u, v + q, -1, u % 2 ? M.AZY : M.AZL); });
  digger(c, T, 247, 508);
}
// A yellow digger in the lane that is being repaired, as it stood there on the photo.
function digger(c, T, x, z) {
  const f = c.fine; T.late(() => { const Y = c.topOf(x, z) * 4, X = x * 4, Z = z * 4, b = (a, v, d, A, V, D, m) => f.box(X + a, Y + v, Z + d, X + A, Y + V, Z + D, m);
    for (const d of [-11, 6]) { b(-14, 0, d, 14, 7, d + 5, M.IRON); for (let k = -13; k < 13; k += 5) b(k, 1, d - (d < 0 ? 1 : -5), k + 4, 6, d + (d < 0 ? 0 : 6), M.SLATE); } b(-9, 7, -7, 9, 9, 7, M.SLATE); b(-13, 9, -9, 8, 18, 9, M.KERBY); b(-15, 10, -8, -13, 17, 8, M.KERBK); b(-3, 18, -9, 8, 31, 0, M.KERBY); b(-2, 20, -10, 7, 29, -9, M.GLASS); b(8, 20, -8, 9, 30, -1, M.GLASS); b(-2, 20, 0, 7, 29, 1, M.GLASS);
    for (let k = 0; k < 26; k++) b(8 + k, 14 + round(22 * sin(k / 26 * 2.1)), 2, 11 + k, 18 + round(22 * sin(k / 26 * 2.1)), 6, M.KERBY); for (let k = 0; k < 20; k++) b(33 + (k >> 2), 32 - k, 2, 36 + (k >> 2), 34 - k, 6, M.KERBY); b(32, 4, -1, 41, 13, 9, M.SLATE); b(33, 6, 0, 41, 13, 8, 0); for (const d of [0, 3, 6]) b(38, 2, d, 40, 4, d + 1, M.ZINC); });
}

// ---------- the railway behind the white wall ----------
// Two tracks with sleepers of concrete, wires on masts between them, a silver train that waits, and a slope with houses on the far side. It is only looked at.
function railway(c, T) {
  const f = c.fine, { gh, I } = c, y = 66, [z0, z1] = [486, 640], [A, B] = TRACKS;
  T.late(() => { for (const [x, e] of [[A, z1], [B, z1], [415, 619]]) { for (let z = z0; z < e; z += 2.25) f.box((x - 4) * 4, y * 4, round(z * 4), (x + 4) * 4, y * 4 + 2, round(z * 4) + 3, e < z1 ? M.WOODD : E.CONC); for (const s of [-2.8, 2.55]) f.box(round((x + s) * 4), y * 4 + 2, z0 * 4, round((x + s) * 4) + 1, y * 4 + 4, e * 4, M.RAIL); } // the third is an old siding, it ends at the goods shed
    f.box(411 * 4, y * 4 + 8, 618 * 4, 419 * 4, y * 4 + 13, 618 * 4 + 3, M.DRED); for (const x of [412, 417]) { f.box(x * 4, y * 4, 618 * 4 + 1, x * 4 + 3, y * 4 + 8, 619 * 4, M.RAIL); f.box(x * 4, y * 4, 619 * 4, x * 4 + 3, y * 4 + 4, 620 * 4, M.RAIL); }
    for (let z = 497; z < 625; z += 11) { const b = c.topOf(403, z) * 4, t = gh[I(404, z)] * 4; f.box(404 * 4 - 1, b, z * 4, 404 * 4, t - 4, z * 4 + 5, E.STUCCO); f.box(404 * 4 - 2, t - 4, z * 4 - 1, 404 * 4 + 5, t + 1, z * 4 + 6, E.STUCCOD); } // the long wall: pillars, a darker foot, rain marks below the coping
    for (let Z = 495 * 4; Z < 624 * 4; Z++) { const z = Z >> 2, b = c.topOf(403, z) * 4, t = gh[I(404, z)] * 4 - 4, foot = 3 + round(2 * c.n2(Z * .06, 3)), run = c.n2(Z * .11, 9) > .6 ? round(h2(Z, 5) * 9) : 0; for (let v = b; v < t; v++) if (v < b + foot || v >= t - run) f.set(404 * 4, v, Z, h2(Z, v) > .3 ? E.STUCCOD : E.CONC); }
    for (let z = z0; z < z1; z++) for (let x = 406; x < 448; x++) if (h2(x * 3, z * 7) > .6) f.box(x * 4 + (h2(x, z) * 3 | 0), y * 4, z * 4 + (h2(z, x) * 3 | 0), x * 4 + 2 + (h2(x, z) * 3 | 0), y * 4 + 1, z * 4 + 2 + (h2(z, x) * 3 | 0), h2(z, x * 5) > .5 ? M.PEB2 : E.GRAN2); });
  const mid = (A + B) / 2, tops = []; for (const z of [500, 536, 572, 608, 636]) { T.late(() => { T.turned(mid, z, y, y + 25, (t, v) => v < 4 ? .7 : .42, M.MASTG, 'square'); f.box((A - 1) * 4, (y + 22) * 4, z * 4 - 1, (B + 1) * 4, (y + 22) * 4 + 1, z * 4 + 1, M.MASTG); for (const s of [-1, 1]) for (let k = 0; k < 14; k++) f.box(round(mid * 4 + s * k * 1.1), (y + 24) * 4 - round(k * .5), z * 4, round(mid * 4 + s * k * 1.1) + 1, (y + 24) * 4 - round(k * .5) + 1, z * 4 + 1, M.IRON); }); tops.push(z); }
  for (const x of TRACKS) for (let k = 0; k + 1 < tops.length; k++) c.props.push({ t: 'wire', a: [x, y + 22, tops[k]], b: [x, y + 22, tops[k + 1]], sag: .006 });
  const train = z => { c.props.push({ t: 'model', n: 'trainCar', x: B, y: y + 1, z, r: 0 }); for (const d of [-15, 15]) for (const s of [-1, 1]) for (const k of [-1, 1]) c.props.push({ t: 'model', n: 'trainDoor', x: B + s * 4.42 + (s < 0 ? .25 : -.25), y: y + 3.75, z: z + d + k * 1.12 - 1.125, r: 0 }); }; train(557); train(604);
}
// Wooden sleepers and gravel under the rails of the tram, where they do not lie in a pavement.
function sleepers(c, T) {
  const f = c.fine, line = c.curve(ROADS.find(r => r.tram).p, .25), wood = new Set(); let along = 0; for (let k = 0; k + 1 < line.length; k++) { const [x, z] = line[k], [u, v] = line[k + 1], l = hypot(u - x, v - z) || 1; along += l; if (along % 2.3 > .8) continue; for (let s = -2.7; s <= 2.7; s += .12) wood.add(floor((x - (v - z) / l * s) * 4) + ',' + floor((z + (u - x) / l * s) * 4)); }
  T.late(() => ground(c, 0, 0, 318, 130, (X, Z, x, z) => { const i = c.I(x, z); if (!(c.road[i] < 3.9)) return 0; if (c.rail[i] >> (X & 3) + ((Z & 3) << 2) & 1) return [M.RAIL, 1]; const r = h2(X, Z); return wood.has(X + ',' + Z) ? (r > .8 ? M.WOOD : M.WOODD) : [r < .3 ? M.PATHHI : r < .6 ? M.PATH : r < .8 ? M.PEB2 : r < .95 ? E.GRAN2 : M.EARTH, r * 97 % 1 > .7 ? 1 : 0]; }));
}
