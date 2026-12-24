// Tools for old walls on the hill with the castle: walls that follow a bent line smoothly, masonry of rough stones, plaster with rain and lichen, ivy and bushes on top. All in small voxels of 7.5 cm, with the big ones behind them that stop the player.
import { M, SOLID } from './materials.js';
import { E } from './castlecolors.js';
import { grower, TONES } from './grow.js';

const { floor, round, hypot, abs, max, min } = Math;
export function mason(c) {
  const { fine, I, inb, get, set, gh, gf, gm, lock, h2, n2, W, H } = c;
  // --- surfaces: u along the wall and v up, both in small voxels; the answer is a material, or 0 for a joint that lies deeper ---
  const stones = (T, joint) => (u, v, s = 0) => { const r = floor((v + n2(u * .05, s) * 5) / 5), k = h2(r, s) * 9, w = 7 + floor(h2(r * 3, s + 1) * 5), q = floor((u + k) / w), a = (u + k) - q * w, b = (v + n2(u * .05, s) * 5) - r * 5; if (a < 1 || b < 1) return joint; const t = T[floor(h2(q * 7 + r * 13, r + s) * T.length)]; return h2(u + s * 3, v) > .95 ? E.CASTHI : t; };
  const RUBBLE = stones([E.CAST1, E.CAST2, E.CAST3, E.CAST4, E.CAST2], 0), GRANITE = stones([M.STONE2, E.CAST4, E.GRAN3, E.CAST2], 0), moss = (u, v, s, top) => n2(u * .07 + s, v * .09) * 1.1 - max(0, top - v) * .022;
  // Patches with a torn edge, between 0 and 1: most of it is even, a third of the wall lies above .6.
  const patch = (u, v, s, f = .045) => n2(u * f + s * 7, v * f) * .62 + n2(u * f * 3.7, v * f * 3.7 + s) * .28 + h2(u + s, v) * .1, runs = (u, v, top, s, long) => n2(u * .19, s) * .7 + n2(u * .47, s + 3) * .3 - (top - v) * long + (h2(u, v + s) - .5) * .16;
  const STYLE = {
    // the tall wall across from the church: old grey plaster, black runs from the top, here and there the stones show
    tall: (u, v, top, s) => { if (moss(u, v, s, top) + h2(u, v) * .1 > .84) return M.MOSS; if (patch(u + 40, v, s, .03) > .72) return GRANITE(u, v, s) || M.MORTAR; if (runs(u, v, top, s, .013) > .56) return h2(u, v) > .25 ? E.BLANKDK : E.BLANKLO; if (patch(u + 90, v, s, .08) > .73) return E.LICHO; return patch(u, v, s) > .53 ? E.BLANKLO : E.BLANK; },
    // the side of São Miguel
    blank: (u, v, top, s) => { if (runs(u, v, top, s, .0062) > .48) return h2(u, v) > .3 ? E.BLANKDK : E.BLANKLO; if (v > 20 && patch(u + 60, v, s, .06) > .7) return E.LICHO; const l = patch(u, v, s, .035); return l > .66 ? E.LIME1 : l > .5 ? E.BLANK : E.BLANKLO; },
    // stones without plaster, moss towards the top: the first gate and the walls in the forest
    wild: (u, v, top, s) => moss(u, v, s, top) + h2(u, v) * .1 > .62 ? (h2(u, v) > .3 ? M.MOSS : E.MOSSHI) : RUBBLE(u, v, s),
    // the wall before the gate: nearly all moss
    green: (u, v, top, s) => { const m = n2(u * .14, v * .025 + s) * .7 + n2(u * .4, v * .1) * .3 + (h2(u, v) - .5) * .2; const r = h2(u * 3, v * 7 + s); return m > .5 ? (r > .4 ? E.MOSSHI : M.MOSS) : m > .33 ? (r > .8 ? E.MOSSHI : r < .08 ? M.ICE1 : M.MOSS) : m > .24 ? E.BLANKLO : M.BOULDER1; },
    // a bank of earth with roots, stones and leaves
    bank: (u, v, top, s) => { if (v > top - 3 - h2(u, s) * 4) return h2(u, v) > .4 ? M.MOSS : M.ICE1; const r = patch(u, v, s, .1); return r > .64 ? M.BOULDER1 : r > .59 ? M.BOULDER2 : n2(u * .3, v * .07) > .74 ? M.TRUNK : r < .36 ? M.ICE1 : M.EARTH; },
    // ivy so thick that nothing of the wall is seen
    leaves: (u, v, top, s) => { const r = h2(u * 3 + s, v * 5) * .6 + n2(u * .16, v * .16 + s) * .7; return r > .86 ? M.ICEHI : r > .56 ? M.LAWN : r > .3 ? M.ICE1 : h2(v, u) > .5 ? M.ICE1 : 0; },
  };
  // Walls of single stones, in rows: colours of the stones, and what lies on top.
  const STONY = { calm: [[E.CAST4, E.CAST2, E.CAST1, E.CAST2, E.CAST4], [E.CAST2, E.CAST1]], low: [[M.STONE2, E.CAST4, E.GRAN3, E.CAST2, E.CAST1], [E.CAST2, E.CAST1, E.CASTHI]], wild: [[E.CAST1, E.CAST2, E.CAST3, E.CAST4, E.CAST2], [E.CAST4, E.CAST2]] };
  const COARSE = { low: M.STONE2, calm: M.STONE2, tall: E.BLANK, blank: E.BLANK, wild: M.STONE2, green: M.MOSS, bank: M.EARTH, leaves: M.ICE1 };
  // A line of points [x, z, height of the ground it belongs to] every `step` voxels, with the direction to its outer side.
  const trace = (p, out, step = .2) => { const l = []; for (let k = 0; k < p.length - 1; k++) { const [a, b, y] = p[k], [e, f, g] = p[k + 1], d = hypot(e - a, f - b), n = max(1, round(d / step)); if (d < .01) continue; for (let i = 0; i < n; i++) { const t = i / n; l.push([a + (e - a) * t, b + (f - b) * t, y + (g - y) * t, -(f - b) / d * out, (e - a) / d * out]); } } return l; };
  const built = new Set(); // pieces of walls: where two meet, the higher one counts
  // A wall along such a line. h: height above the ground beside it, a number or a function of the distance; w: thickness; round: the shape of the top.
  const wall = (p, { out = 1, w = 2, h = 5, style = 'low', soft = 1, seed = 1, rough = 0 }) => {
    const l = trace(p, out), S = STYLE[style], cols = new Map(), cells = new Map(), wide = 40, high = i => typeof h === 'function' ? h(i * .2) : h, inner = Y => Y >> 2;
    const ys = l.map(q => q[2]), base = l.map((_, i) => { let a = 0, n = 0; for (let k = max(0, i - wide / 2); k <= min(l.length - 1, i + wide / 2); k += 4) { a += ys[k]; n++; } return max(a / n, ...ys.slice(max(0, i - 13), i + 14)); });
    const add = (X, Z, s, top) => { const x = inner(X), z = inner(Z); if (!inb(x, z)) return; const i = I(x, z); if (lock[i] === 7 && !cells.has(i) && !built.has(i)) return; let e = cells.get(i); if (!e) cells.set(i, e = [x, z, new Set(), 0]); e[2].add(X * 4096 + Z); e[3] = max(e[3], top); };
    // for the player: every big voxel that the line covers for the most part
    for (let i = 0; i < l.length; i++) { const [x, z, , nx, nz] = l[i], top = (base[i] + high(i)) * 4; for (let d = 0; d <= w; d += .2) add(floor((x + nx * d) * 4), floor((z + nz * d) * 4), i, top); }
    // for the eye: blocks along the line, each one square to the grid. A slanting wall gets steps as wide as a stone, not a comb of thin ones.
    const block = (i, len, thick) => { const [x, z, , nx, nz] = l[max(0, min(l.length - 1, round(i)))], sl = abs(nx * nz) * 3.4, hx = (abs(nz) * len + abs(nx) * thick) / 2 - sl * .5, hz = (abs(nx) * len + abs(nz) * thick) / 2 - sl * .5, X = (x + nx * w / 2) * 4, Z = (z + nz * w / 2) * 4; return [round(X - hx), round(Z - hz), round(X + hx), round(Z + hz)]; }, low = b => { let g = 1e9; for (const [X, Z] of [[b[0], b[1]], [b[2] - 1, b[1]], [b[0], b[3] - 1], [b[2] - 1, b[3] - 1]]) if (inb(X >> 2, Z >> 2)) g = min(g, round(gh[I(X >> 2, Z >> 2)]) * 4); return g; };
    // moss that has grown over a stone: small cubes on its upper edge, thick in the middle of a patch and torn at its end
    const grown = (b, t, deep, much) => { for (let Z = b[1]; Z < b[3]; Z++) for (let X = b[0]; X < b[2]; X++) { const a = n2(X * .16 + seed, Z * .16) * .7 + h2(X, Z) * .4; if (a > much) continue; fine.box(X, t - 1 - floor(h2(Z, X) * deep), Z, X + 1, t, Z + 1, h2(X + 5, Z) > .7 ? E.MOSSHI : M.MOSS, true); } };
    if (STONY[style]) {
      const [T, top] = STONY[style], n = l.length, per = .8; // a step of the line is .8 small voxels long
      for (let i = 0; i < n; i += 2) { const b = block(i, 3, w * 4 - 2), t = round((base[i] + high(i)) * 4); fine.box(b[0], low(b), b[1], b[2], t - 3, b[3], M.MORTAR, true); }
      for (let r = 0; r < 60; r++) for (let s = -h2(r, seed) * 9; s < n * per;) { const len = 6 + floor(h2(r * 31 + floor(s), seed) * 6), i = (s + len / 2) / per; s += len; if (i < 0 || i > n - 1) continue; const b = block(i, len - 1, w * 4 + (h2(r, floor(s)) > .7 ? 1 : 0)), g = low(b), t = round((base[round(i)] + high(round(i))) * 4) - 3 - round(rough * 6 * h2(floor(s), seed)), Y = floor(g / 5) * 5 + r * 5 - 5; if (Y >= t) continue; const k = h2(floor(s) * 7 + r * 13, seed + r); fine.box(b[0], max(g, Y), b[1], b[2], min(t, Y + 4), b[3], k > .95 && style !== 'calm' ? E.CASTHI : T[floor(k * 40) % T.length], true); if (n2(s * .06 + seed, r * .5) * 1.1 - (t - Y) * .02 > .68) grown(b, min(t, Y + 4), 3, .62); }
      for (let s = 0; s < n * per; s += 5) { const i = round(s / per), t = round((base[i] + high(i)) * 4), a = n2(s * .05, seed + 4), m = top[floor(h2(s, seed) * top.length)], b = block(i, 6, w * 4), b2 = block(i, 6, w * 4 - 3); fine.box(b[0], t - 4, b[1], b[2], t - 1, b[3], m, true); if (soft) fine.box(b2[0], t - 1, b2[1], b2[2], t, b2[3], m, true); if (a > .5) grown(soft ? b2 : b, soft ? t : t - 1, 2, (a - .5) * 6); }
    } else {
      const len = style === 'leaves' ? 3 : style === 'tall' ? 2 : 5; for (let i = 0; i < l.length; i += floor(len * 1.1)) { const wob = rough ? (n2(i * .09 + seed, 3) - .5) * rough * 4 : 0, b = block(i, len + 1, w * 4 + wob), t = round((base[i] + high(i)) * 4 - (rough ? h2(i, seed) * rough * 4 : 0)); for (let Z = b[1]; Z < b[3]; Z++) for (let X = b[0]; X < b[2]; X++) { const e = min(X - b[0], b[2] - 1 - X, Z - b[1], b[3] - 1 - Z), k = Z * 4096 + X, was = cols.get(k); if (!was || was[3] < t) cols.set(k, [X, Z, i * .8 + (X - b[0] + Z - b[1]) * .5, t - (soft && e < 1 ? 1 : 0), e < 1, round(base[i] * 4)]); } }
      for (const [X, Z, u, t, face, from] of cols.values()) { const x = X >> 2, z = Z >> 2; if (!inb(x, z) || lock[I(x, z)] === 7 && !built.has(I(x, z)) && !cells.has(I(x, z))) continue; for (let v = round(gh[I(x, z)]) * 4; v < t; v++) { const m = S(floor(u), v - from, t - from, seed); if (!m) { if (face) continue; fine.set(X, v, Z, style === 'leaves' ? M.BUSH1 : M.MORTAR); } else fine.set(X, v, Z, m); } }
    }
    for (const [i, [x, z, n, sum]] of cells) { if (n.size < 7) continue; const top = max(gh[i] + 1, round(sum / 4 + .2)); for (let v = round(gh[i]); v < top; v++) set(x, v, z, COARSE[style]); gh[i] = gf[i] = top; gm[i] = COARSE[style]; lock[i] = 7; built.add(i); }
  };
  // Any shape inside a box: what(X, Y, Z) gives the material of a small voxel or 0. Cells that are full and of one colour stay whole.
  const carve = (x0, y0, z0, x1, y1, z1, what, inner, bare) => { const cell = new Uint8Array(64); for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { if (!inb(x, z)) continue; for (let y = y0; y < y1 && y < H; y++) { let n = 0, one = 1; for (let q = 0; q < 64; q++) { const m = cell[q] = what(x * 4 + (q & 3), y * 4 + (q >> 2 & 3), z * 4 + (q >> 4)); if (m) n++; if (m !== cell[0]) one = 0; } if (!n) { if (!bare) { set(x, y, z, 0); } continue; } if (n > 30) set(x, y, z, inner || cell[21] || cell.find(v => v)); else if (!bare) set(x, y, z, 0); if (one && n === 64) { set(x, y, z, cell[0]); continue; } const o = fine.open(x, y, z, true); fine.cell.set(cell, o); } } };
  // --- leaves ---
  const NEXT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; let cells = new Map();
  const g = grower((X, Y, Z, m, wood) => { X = round(X); Y = round(Y); Z = round(Z); const x = X >> 2, y = Y >> 2, z = Z >> 2; if (!inb(x, z) || y < 0 || y >= H) return; const k = (z * W + x) * H + y, was = get(x, y, z); if (was && SOLID[was] && !cells.has(k) && !fine.has(x, y, z)) return; if (!wood && fine.has(x, y, z) && fine.get(X, Y, Z)) return; fine.set(X, Y, Z, m); const e = cells.get(k); if (e) { e.n++; if (wood) e.w++; } else cells.set(k, { n: 1, w: wood ? 1 : 0 }); });
  const done = (leaf, wood = M.TRUNK) => { for (const [k, e] of cells) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0; if (get(x, y, z)) continue; if (e.w > 9) set(x, y, z, wood); else if (e.n > 7) set(x, y, z, leaf); } for (const k of cells.keys()) { const y = k % H, i = k / H | 0, x = i % W, z = i / W | 0; for (const [a, b, d] of NEXT) if (!get(x + a, y + b, z + d) && !fine.has(x + a, y + b, z + d)) fine.open(x + a, y + b, z + d, true); } cells = new Map(); };
  const shrub = (x, y, z, s, T = TONES.green, o = {}, m = M.BUSH2, flat = 1) => { g.shrub(x * 4, y * 4, z * 4, s * 4, s * 3.2 * flat, s * 4, round(x * 911 + z * 3571) | 1, T, o); done(m); };
  // Bushes along a line, `every` voxels one, on whatever is there.
  const hedge = (p, { out = 1, off = 1, every = 2.4, size = 1.9, lift = .3, tones = TONES.green, spot = 0, spotM = 0, skip = 0, seed = 1 }) => { const l = trace(p, out, every); for (let k = 0; k < l.length; k++) { if (h2(k, seed) < skip) continue; const [x, z, , nx, nz] = l[k], X = x + nx * off + (h2(k, seed + 1) - .5), Z = z + nz * off + (h2(k, seed + 2) - .5); if (!inb(floor(X), floor(Z))) continue; shrub(X, gh[I(floor(X), floor(Z))] + lift, Z, size * (.75 + h2(k, seed + 3) * .5), tones, spot ? { spot, spotM } : {}); } };
  // Ivy that hangs down a wall from its top. Leaves lie on the face of the wall, thick at the top and thin below.
  const ivy = (p, { out = 1, off = 0, h = 3, side = -1, seed = 1, much = .5, tones = TONES.green }) => { const l = trace(p, out, .25); for (let k = 0; k < l.length; k++) { const [x, z, , nx, nz] = l[k], d = n2(k * .035 + seed, 3) - (1 - much); if (d <= 0) continue; const X0 = x + nx * off, Z0 = z + nz * off, ci = I(min(W - 1, floor(X0 + nx * -side * .9)), floor(Z0 + nz * -side * .9)), top = gh[ci] * 4, len = min(1, d * 3) * h * 4 * (.5 + h2(k, seed) * .7); for (let v = 1; v > -len; v--) if (h2(k * 3 + v, seed + 5) > .25 - v / len * -.45) { const thick = 1 + (h2(k, v + 9) > .6 ? 1 : 0); for (let q = 0; q < thick; q++) { const X = floor((X0 + nx * side * (.12 + q * .25)) * 4), Z = floor((Z0 + nz * side * (.12 + q * .25)) * 4), Y = top + v; if (Y < 0 || lock[I(X >> 2, Z >> 2)] !== 7 && Y < gh[I(X >> 2, Z >> 2)] * 4) continue; if (!fine.get(X, Y, Z)) fine.set(X, Y, Z, tones[min(3, floor(h2(X + Y, Z) * 3.4))]); } } } };
  return { stones, RUBBLE, GRANITE, STYLE, trace, wall, carve, shrub, hedge, ivy, g, done };
}
