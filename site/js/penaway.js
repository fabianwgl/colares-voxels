// What stands along the way to the palace of Pena: mossy walls beside the road, the gate of the park between two low yellow houses, rocks, the edge of the box and what closes the road. The palace itself is in penapalace.js.
import { M, SOLID } from './materials.js';
import { E, R } from './penacolors.js';
import { kit } from './sintrakit.js';
import { slant } from './slant.js';
import { boulder } from './castlehill.js';
import { palace, skins } from './penapalace.js';

const { floor, round, hypot, abs, max, min, ceil, sin, cos, atan2 } = Math;
export function* buildHill(c) {
  const { I, inb, gh, gf, gm, lock, set, h2, n2, lines, taken, W, D } = c, of = n => lines.find(r => r.n === n); c.posts = []; c.roofs = new Set(); c.level = new Map();
  const stone = c.stone = (x, y, z) => n2(x * .3 + y * .2, z * .3) > .5 && h2(x * 5 + y * 3, z * 7 + y) > .4 ? M.MOSS : h2(x * 3 + (y >> 1) * 7, z + (y >> 1) * 11) > .5 ? M.STONE2 : M.STONE;
  // low walls on the edge of the ways, on the side of the valley
  for (const [x, z, y] of c.rails) { const i = I(x, z), t = round(y) + 3; if (lock[i] || gh[i] >= t) continue; for (let v = min(gh[i], t - 1); v < t; v++) set(x, v, z, stone(x, v, z)); gh[i] = gf[i] = t; gm[i] = M.MOSS; lock[i] = 7; }
  // the walk around the palace has teeth on its outer wall
  const walk = of('walk around the walls'); for (const [k, [x, z, y, nx, nz]] of walk.q.entries()) for (const s of [1, -1]) { const X = floor(x + nx * s * (walk.r + 1.9)), Z = floor(z + nz * s * (walk.r + 1.9)), i = I(X, Z), t = round(y) + (k % 9 < 5 ? 5 : 3); if (lock[i] !== 7 || gh[i] > y + 4) continue; for (let v = gh[i]; v < t; v++) set(X, v, Z, k % 4 ? M.STONE2 : M.STONE); gh[i] = gf[i] = max(gh[i], t); }
  // the road runs between two walls with moss on them; they leave out the forest path and end at the gate of the park
  const road = of('Estrada da Pena'), path = of('path from the castle'), drive = of('Rampa da Pena'), near = (q, x, z, r) => q.some(p => hypot(p[0] - x, p[1] - z) < r);
  for (const k of [1, -1]) { const top = new Map(); for (const [x, z, y, nx, nz] of road.q) for (let d = road.r + .6; d < road.r + 2; d += .4) { const X = floor(x + nx * k * d), Z = floor(z + nz * k * d); if (!inb(X, Z) || near(path.q, X, Z, path.r + 1.4) || near(drive.q, X, Z, drive.r + 1.6) || near(road.q, X + .5, Z + .5, road.r)) continue; const i = I(X, Z); top.set(i, max(top.get(i) || 0, round(y) + 5 + (n2(X * .1, Z * .1) > .55 ? 1 : 0))); }
    for (const [i, t] of top) { const x = i % W, z = i / W | 0; for (let y = min(gh[i], t - 1); y < t; y++) set(x, y, z, y === t - 1 ? M.MOSS : stone(x, y, z)); gh[i] = gf[i] = max(gh[i], t); gm[i] = M.MOSS; lock[i] = 7; } }
  yield [.36, 'Building the park gate']; gate(c, drive);
  c.lamps.push([331, 151, 448.6, -.9]); yield [.37, 'Building the palace']; palace(c); yield [.4, 'Building the palace'];
  // rocks of granite: below the walls of the palace, and beside the drive
  const free = (x, z, r) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (inb(x + u, z + v) && lock[I(x + u, z + v)]) return false; return true; };
  for (let k = 0; k < 900; k++) { const x = 14 + floor(h2(k, 1) * (W - 28)), z = 14 + floor(h2(k, 2) * (D - 28)), d = c.inPoly(ROCK, x, z), r = (d ? 3.4 : 2.4) + h2(k, 3) * (d ? 4.5 : 3); if (!d && h2(k, 4) > .22 || !free(x, z, ceil(r * 1.15) + 1) || taken[I(x, z)]) continue; boulder(c, x, z, r, .36); }
  c.props.push({ t: 'model', n: 'castle', x: -314, y: 74, z: 337, s: .9, out: 1 }); // the Moorish castle on its ridge, as the old town has it
  rim(c); ends(c);
  // no trees right before the walls of the palace, and only few on the side where the drive comes, so that one sees it
  for (let z = 370; z < 560; z++) for (let x = 140; x < 470; x++) if (h2(x >> 3, z >> 3) > .45) taken[I(x, z)] = 1; for (let i = 0; i < taken.length; i++) if (lock[i] === 7 || lock[i] === 1) { const x = i % W, z = i / W | 0; if (x > 145 && z > 365) for (let v = -7; v <= 7; v += 2) for (let u = -7; u <= 7; u += 2) if (inb(x + u, z + v)) taken[I(x + u, z + v)] = 1; }
  for (let z = 0; z < c.D; z++) for (let x = 0; x < W; x++) if (n2(x * .05 + 31, z * .05) > .62) taken[I(x, z)] = 1; // glades: the wood is a park, and a crown less is a picture sooner
  for (const [k, [x, z]] of drive.q.entries()) if (k % 3 === 0) for (let b = -13; b <= 13; b++) for (let a = -13; a <= 13; a++) if (inb(x + a | 0, z + b | 0) && hypot(a, b) < (h2(k >> 5, 3) > .35 ? 13 : 8)) taken[I(x + a | 0, z + b | 0)] = 1; // the crowns leave the sky over the drive open
  for (let z = 250; z < 400; z++) for (let x = 228 - (z - 250) * .3 | 0; x < 316 + (z - 250) * .5; x++) taken[I(x, z)] = 1; // the postcard view from the drive up to the palace
  for (let z = 198; z < 400; z++) for (let m = 405 - (z - 200) * .27, r = 11 + (z - 200) * .17, x = m - r | 0; x < m + r; x++) taken[I(x, z)] = 1; // and the first sight of it, from the bend
}
const ROCK = [[150, 380], [270, 376], [360, 380], [420, 440], [420, 540], [330, 556], [200, 530], [140, 450]];

// The gate of the park: two low yellow houses with stone corners and red roofs, between them two posts with an iron gate that stands open, and a board with the name.
function gate(c, drive) {
  const K = skins(c), { h2 } = c, q = drive.q.find(p => p[0] > 206), [x, z, y] = q, S0 = { along: [1, .04], y: round(y) };
  for (const s of [-1, 1]) {
    const S = slant(c, { ...S0, at: [x, z + s * 6.6], side: s, lo: [-6, -30, -4], hi: [66, 76, 52] }), { box, face } = S; // b grows away from the drive
    box(0, -30, 4, 60, 40, 48, (a, h, b) => h < 5 ? K.stone(a + b, h) : (a < 5 || a > 54) && (b < 9 || b > 42) ? K.carved(a + b, h) : K.yellow(a + b, h));
    for (let k = 0; k < 24; k++) box(-3, 40 + round(k * .7), 1 + k, 63, 42 + round(k * .7), 51 - k, (a, h, b) => a % 4 === 0 ? R.FLO2 : R.FLO1);
    for (const [f, u, w, h, v] of [['s', 12, 10, 22, 0], ['s', 36, 12, 14, 12], ['w', 16, 12, 14, 12], ['e', 16, 12, 14, 12]]) { const F = face(f, 0, 0, 4, 60, 48); F.box(u - 2, v ? v - 2 : 0, -1, u + w + 2, v + h + 3, 1, K.carved); F.box(u, v, -1, u + w, v + h, 2, 0); F.box(u, v, 2, u + w, v + h, 3, v ? (p, t) => (p - u) % 5 === 4 || (t - v) % 7 === 6 ? R.PALE : M.GLASSLIT : (p, t) => (p - u) % 5 === 4 ? R.GREEN : R.GREEN2); }
    S.stamp((i, X, Z, top, low) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) c.taken[i + u + v * c.W] = 1; if (low > c.gh[i] + 6) return; c.gh[i] = c.gf[i] = max(c.gh[i], top); c.gm[i] = M.STONE2; c.lock[i] = 7; c.roofs.add(i); });
    const P = slant(c, { ...S0, at: [x - 3, z + s * 6.4], side: s, lo: [-34, -12, -6], hi: [8, 56, 8] }); P.box(-4, -12, -4, 4, 36, 4, K.carved); P.box(-5, 36, -5, 5, 39, 5, R.STO3); P.turned(0, 0, 39, 48, t => 4 * Math.sqrt(1 - t * t) + .4, R.STO1); for (let a = -28; a < -4; a++) for (let h = 1; h < 30; h++) if (a % 3 === 0 && h < 26 + (a & 1) * 3 || h === 3 || h === 22) P.set(a, h, 0, R.GREEN); // the wing of the gate, open along the road
    P.stamp((i, X, Z, top, low) => { if (low > c.gh[i] + 6) return; c.gh[i] = c.gf[i] = max(c.gh[i], top); c.gm[i] = M.STONE2; c.lock[i] = 7; });
  }
}
// The edge of the box. Nobody gets there.
function rim({ I, get, set, gh, lock, n2, h2, W, D }) { const put = (x, z, k) => { const i = I(x, z), y = round(gh[i]); if (lock[i]) return; const h = 5 + (n2(k * .13, 2.2) > .5 ? 1 : 0); for (let v = y; v < y + h; v++) if (!SOLID[get(x, v, z)]) set(x, v, z, v === y + h - 1 ? M.MOSS : h2(x + v, z) > .5 ? M.STONE : M.STONE2); }; for (let x = 4; x < W - 4; x++) for (const z of [4, 5, D - 6, D - 5]) put(x, z, x); for (let z = 4; z < D - 4; z++) for (const x of [4, 5, W - 6, W - 5]) put(x, z, z); }

// Where the ways end: a fence of stakes, a small green bus that stands across the road, and the iron gate to the rest of the park. The big voxels stop the player, the small ones are what one sees.
function ends(c) {
  const { I, inb, gh, lock, set, fine: f, late, h2 } = c;
  for (const [kind, x, z, r, half] of c.ends) {
    const ux = cos(r), uz = sin(r); if (kind === 'bus') { bus(c, x, z, r); continue; }
    const cells = new Map(); let y = 0; for (let s = -half; s <= half; s += .4) { const X = floor(x + ux * s), Z = floor(z + uz * s); if (!inb(X, Z) || lock[I(X, Z)] === 7) continue; cells.set(I(X, Z), [X, Z, round(gh[I(X, Z)])]); y = max(y, round(gh[I(X, Z)])); }
    for (const [X, Z, g] of cells.values()) { for (let v = g; v < y + 7; v++) set(X, v, Z, M.IRON); lock[I(X, Z)] = 7; }
    late.push(() => {
      for (const [X, Z, g] of cells.values()) f.wipe(X, g, Z, X + 1, y + 7, Z + 1); const foot = s => (cells.get(I(floor(x + ux * s), floor(z + uz * s)))?.[2] ?? y) * 4, p = (s, v, m, h = 1) => { const X = round((x + ux * s) * 4), Z = round((z + uz * s) * 4); f.box(X, v, Z, X + 1, v + h, Z + 1, m); };
      for (let s = -half; s <= half; s += .25) { const g = foot(s), u = round((s + half) * 4); if (kind === 'stakes') { if (u % 3 < 2) { const l = 17 + floor(h2(u, 3) * 4); for (let v = 0; v < l; v += 4) p(s, g + v, h2(u, v) > .6 ? M.WOOD : M.WOODD, min(4, l - v)); } for (const v of [5, 13]) p(s, g + v, M.IRON); } else { const top = y * 4 + 24; if (u % 3 === 0) p(s, g, R.GREEN, top - g); for (const v of [3, 14, 22]) p(s, y * 4 + v, R.GREEN); } }
    });
  }
}
// The little green bus that takes visitors up the drive. It is parked across the road for good.
function bus(c, x, z, r) {
  const { I, gh } = c, y = round(gh[I(floor(x) + 3, floor(z))]), S = slant(c, { at: [x, z], along: [cos(r), sin(r)], side: 1, y, lo: [-38, 0, -13], hi: [38, 44, 13] }), { box, turned } = S;
  box(-36, 4, -11, 36, 38, 11, (a, h, b) => { const side = b < -10 || b > 9, end = a < -34 || a > 33; if (h > 35) return R.PALE; if (h > 18 && h < 32 && (side || end)) return (side ? (a + 36) % 14 < 2 : abs(b) > 9) ? R.GREEN : M.GLASS; if (h > 14 && h < 17) return R.PALE; return side || end || h < 6 ? h < 6 ? R.DARK : R.GREEN2 : 0; });
  for (const a of [-22, 22]) for (const b of [-11, 8]) for (let q = -5; q < 5; q++) for (let p = -5; p < 5; p++) { const d = hypot(p + .5, q + .5); if (d < 5) for (let k = 0; k < 3; k++) S.set(a + p, 5 + q, b + k, d < 2.2 ? R.STO3 : R.DARK); }
  for (const b of [-8, 6]) { box(-37, 9, b, -35, 12, b + 3, R.PALE); box(35, 9, b, 37, 12, b + 3, R.RED3); }
  S.stamp((i, X, Z, top) => { c.gh[i] = c.gf[i] = max(c.gh[i], top); c.gm[i] = M.STONE2; c.lock[i] = 7; });
}
