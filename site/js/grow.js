// Shapes of trees and shrubs, worked out in 7.5 cm steps. `put(X, Y, Z, material, wood)` decides where a voxel ends up:
// the village writes them into its fine layer, the country outside turns coarser copies into small models.
import { M } from './materials.js';

const TAU = Math.PI * 2, { round: rd, ceil, hypot, sin, cos, max, min, sqrt, PI, imul } = Math;
// Leaf tones from the shaded heart to the sunlit tips, then the rare brightest leaf.
export const TONES = {
  green: [M.LEAFLO, M.BUSH1, M.BUSH2, M.LEAFHI], fresh: [M.BUSH1, M.BUSH2, M.LEAFHI, M.LEAFHI], olive: [M.BUSH1, M.BUSH3, M.LEAFGO, M.LEAFGO],
  pine: [M.LEAFLO, M.UMBRELLA, M.BUSH2, M.LEAFHI], heath: [M.LEAFLO, M.BUSH1, M.BUSH3, M.LEAFGO],
};

export function grower(put) {
  let seed = 1; const rr = () => { seed = imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const t = imul(seed ^ seed >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
  const ball = (X, Y, Z, r, m) => { const q = ceil(r); for (let c = -q; c <= q; c++) for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) if (a * a + b * b + c * c <= r * r + .3) put(X + a, Y + b, Z + c, m, true); };
  // A limb from one point to another, thinner towards its end, sagging or arching by `bow`.
  let bark = M.TRUNK; const limb = (p, q, r0, r1, bow = 0, m = bark) => { const n = max(1, ceil(hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 1.2)), wx = (rr() - .5) * 3, wz = (rr() - .5) * 3; for (let k = 0; k <= n; k++) { const t = k / n, s = sin(t * PI); ball(p[0] + (q[0] - p[0]) * t + wx * s, p[1] + (q[1] - p[1]) * t + bow * s, p[2] + (q[2] - p[2]) * t + wz * s, r0 + (r1 - r0) * t, m); } };
  // One pad of leaves: a loose, dark heart and a skin of small sprigs that stick out, brighter towards the light.
  const pad = (X, Y, Z, rx, ry, T, o = {}) => {
    const { low = -.35, thick = .55, spot = 0, spotM = 0, dim = 0 } = o, core = .64, cx = ceil(rx * core), cy = ceil(ry * core);
    for (let c = -cx; c <= cx; c++) for (let a = -cx; a <= cx; a++) for (let b = -cy; b <= cy; b++) if ((a / rx) ** 2 + (b / ry) ** 2 + (c / rx) ** 2 < core * core && rr() < .82) put(X + a, Y + b, Z + c, T[0]);
    const n = rd(TAU * rx * (rx * .55 + ry * .75) * thick); for (let k = 0; k < n; k++) {
      const u = low + (1 - low) * rr(), a = rr() * TAU, s = sqrt(max(0, 1 - u * u)), dx = s * cos(a), dz = s * sin(a), g = .66 + .42 * rr(), l = u * .75 + (g - .66) * .9 + (rr() - .5) * .75 - dim;
      const m = spot && u > -.1 && rr() < spot ? spotM : l > 1.12 ? T[3] : l > .62 ? T[2] : l > -.02 ? T[1] : T[0]; let x = X + dx * rx * g, y = Y + u * ry * g, z = Z + dz * rx * g;
      const len = 2 + (rr() * 3 | 0); for (let q = 0; q < len; q++) { put(x, y, z, m); const v = rr(); if (v < .4) x += dx > 0 ? 1 : -1; else if (v < .8) z += dz > 0 ? 1 : -1; else y += u > -.1 ? 1 : -1; }
    }
  };
  // Broad tree: a trunk, two or three heavy limbs, thinner branches, and pads of leaves spread evenly over a dome.
  // B is the foot of the tree, H the height of the crown's underside and R its radius, all in small voxels.
  const crown = (B, H, R, sd, o) => {
    seed = sd | 1; bark = o.bark || M.TRUNK; const T = o.tones, w = o.trunk, P4 = o.pad * 4, a0 = rr() * TAU, lx = (rr() - .5) * o.lean, lz = (rr() - .5) * o.lean, F = [B[0] + lx, B[1] + H * o.fork, B[2] + lz], C = [B[0] + lx * 1.4, B[1] + H, B[2] + lz * 1.4], hubs = [];
    limb(B, F, w, w * .8); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + rr(); limb([B[0], B[1] + 5, B[2]], [B[0] + cos(a) * w * 2, B[1] + 1, B[2] + sin(a) * w * 2], w * .6, .8); }
    for (let k = 0; k < o.limbs; k++) { const a = a0 + (k + (rr() - .5) * .4) / o.limbs * TAU, d = R * (.34 + rr() * .14), h = [C[0] + cos(a) * d, C[1] + R * o.rise * .18, C[2] + sin(a) * d]; limb(F, h, w * .7, w * .36, -w * .8); hubs.push(h); }
    const n = max(5, rd((R / P4) ** 2 * o.fill)); for (let k = 0; k < n; k++) {
      const q = sqrt((k + .5) / n), a = k * 2.39996 + rr() * .5, d = q * (R - P4 * .7) * (.9 + rr() * .2), up = o.rise * R * (1 - q * q) * (.8 + rr() * .4) + (rr() - .5) * P4 * .45, s = P4 * (.78 + rr() * .5) * (1 - q * .16), p = [C[0] + cos(a) * d, C[1] + up, C[2] + sin(a) * d];
      if (k % 3 === 0 || q > .72) { let h = hubs[0], e = 1e9; for (const u of hubs) { const v = hypot(u[0] - p[0], u[2] - p[2]); if (v < e) { e = v; h = u; } } limb(h, [p[0], p[1] - s * o.flat * .4, p[2]], w * .3, .6, -w * .5); }
      pad(p[0], p[1], p[2], s, s * o.flat, T, o);
      if (o.under && rr() < .8) pad(C[0] + cos(a + .6) * d * .9, C[1] - o.under * R * (.3 + rr() * .7) * sqrt(max(.1, q)), C[2] + sin(a + .6) * d * .9, s * .84, s * o.flat * .8, T, { ...o, spot: o.spot * .5, dim: .22 }); // the shaded underside
    }
  };
  const pine = (B, H, R, sd) => crown(B, H, R, sd, { lean: 16, fork: .5, limbs: 2 + sd % 2, trunk: 3.6, pad: 2.5, fill: 2, rise: .42, under: .06, flat: .62, low: -.4, thick: .6, spot: 0, tones: TONES.pine });
  const round = (B, H, R, sd) => crown(B, H, R, sd, { lean: 5, fork: .62, limbs: 3, trunk: 2.2, pad: 1.75, fill: 1.8, rise: .9, under: .5, flat: .74, spot: .03, spotM: sd % 2 ? M.FWHITE : M.TILE3, tones: sd % 2 ? TONES.green : TONES.fresh });
  // Low shrub: the same pads heaped on the ground. Radii in small voxels.
  const shrub = (X, Y, Z, rx, ry, rz, sd, T, o = {}) => { seed = sd | 1; const s = min(7.6, max(3.2, rx * .6)), n = max(1, rd(rx * rz / (s * s) * 1.2)); for (let k = 0; k < n; k++) { const q = sqrt((k + .3) / n), a = k * 2.39996 + rr(), g = s * (.8 + rr() * .45); pad(X + cos(a) * q * max(0, rx - s * .7), Y + (1 - q * q) * max(0, ry - s * .5), Z + sin(a) * q * max(0, rz - s * .7), g, g * .8, T, { low: -.5, thick: .5, ...o }); } };
  // Norfolk pine: whorls of straight arms with flat side twigs and tips that turn up.
  const norfolk = ([X, Y, Z], H, sd, low = 20) => { seed = sd | 1; const T = [M.LEAFLO, M.NORFOLK, M.PINEHI]; limb([X, Y - 2, Z], [X, Y + H, Z], 3.6, .7);
    for (let v = low, tier = 0; v < H - 2; tier++) { const t = v / H, L = (1 - t) ** .86 * H * .25 + 3, arms = 6 + (tier % 2); for (let k = 0; k < arms; k++) { const a = (k + tier * .5) / arms * TAU + (rr() - .5) * .2, ca = cos(a), sa = sin(a), l = L * (.86 + rr() * .24); for (let s = 1; s <= l; s++) { const u = s / l, by = Y + v - sin(u * 2.2) * l * .1 + u * u * u * l * .22, bx = X + ca * s, bz = Z + sa * s; put(bx, by, bz, u < .55 ? M.TRUNK : T[1], u < .3); const w = (u < .16 ? 0 : sin(min(1, u * 1.15) * PI) * l * .3 + 1.4) * (.75 + rr() * .5); for (const e of [1, -1]) for (let q = 1; q <= w; q++) put(bx - sa * q * e + ca * q * .55, by + q * .12 + rr() * .8, bz + ca * q * e + sa * q * .55, q > w - 1.4 ? T[2] : rr() < .3 ? T[0] : T[1]); if (u > .2 && rr() < .75) put(bx, by + 1, bz, T[rr() < .4 ? 2 : 1]); } } v += max(5, 11 - t * 6); }
    for (let k = 0; k < 6; k++) put(X, Y + H + k, Z, T[k > 3 ? 2 : 1]); };
  // Canary palm: a full head of arching fronds, every one a rib with hanging leaflets, over a skirt of dry ones.
  const palm = ([X, Y, Z], H, sd) => { seed = sd | 1; for (let v = -2; v < H; v++) { const r = (v < 6 ? 5.4 - v * .25 : 3.6) + (v > H - 9 ? (v - H + 9) * .22 : 0) + (v % 4 === 0 ? .7 : 0); for (let c = -7; c <= 7; c++) for (let a = -7; a <= 7; a++) if (a * a + c * c <= r * r) put(X + a, Y + v, Z + c, v % 4 === 0 && a * a + c * c > (r - 1) ** 2 ? M.TRUNK : M.PALMTRUNK, true); }
    const N = 38; for (let k = 0; k < N; k++) { const f = k / N, dry = k < 6, a = k * 2.39996, ca = cos(a), sa = sin(a), rise = dry ? -.5 : .15 + f * 1.25, L = (dry ? 20 : 37 - f * 9) * (.9 + rr() * .2); for (let s = 0; s <= L; s += .8) { const t = s / L, out = s * cos(rise) * (1 - t * .1), up = s * sin(rise) - t * t * L * (dry ? .5 : .62 - f * .2), bx = X + ca * out, by = Y + H + up, bz = Z + sa * out; put(bx, by, bz, dry ? M.CANE : M.BUSH3); if (t < .12) continue; const w = sin(min(1, t * 1.05 + .08) * PI) ** .6 * (dry ? 4 : 7.5) * (.8 + rr() * .35); for (const e of [1, -1]) for (let q = 1; q <= w; q++) put(bx - sa * q * e * .82 + ca * q * .35, by - q * q * .055 - q * .12, bz + ca * q * e * .82 + sa * q * .35, dry ? (rr() < .5 ? M.CANE : M.TUFTDRY) : q > w - 1.5 ? M.LEAFHI : rr() < .25 ? M.BUSH1 : M.PALM); } } };
  return { pine, round, shrub, norfolk, palm, crown, limb, pad };
}

// Trees for the country outside the village, as fillers for small models. `step` is how many small voxels make one model voxel.
// Returns [name, size in model voxels, foot of the tree, fill, crown top and radius in world voxels].
export function wildTrees(step) {
  const out = [], q = 4 / step, make = (name, R, H, draw) => { const w = 2 * ceil(R * q * 1.16) + 4, h = ceil(H * q) + 4, c = w * step / 2; out.push({ name, size: [w, h, w], o: [w / 2, 3, w / 2], s: 1 / q, r: R, h: H, fill: set => draw(grower((X, Y, Z, m) => set(Math.floor(X / step), Math.floor(Y / step) + 3, Math.floor(Z / step), m)), c) }); };
  for (const [k, H, R] of [[0, 13, 13], [1, 15, 10.5], [2, 11, 11]]) make('pine' + k, R, H + R * .8, (g, c) => g.pine([c, 0, c], H * 4, R * 4, 4001 + k * 77));
  for (const [k, H, R] of [[0, 5, 6.5], [1, 4, 5]]) make('oak' + k, R, H + R * 1.9, (g, c) => g.round([c, 0, c], H * 4 + R * 1.4, R * 4, 911 + k * 2));
  for (const [k, R, T] of [[0, 3.4, TONES.olive], [1, 3, TONES.green], [2, 4.6, TONES.heath]]) make('bush' + k, R, R * 1.5, (g, c) => g.shrub(c, R * 1.1, c, R * 4, R * 3.1, R * 4, 71 + k * 13, T, { spot: k ? 0 : .04, spotM: M.TILE3 }));
  return out;
}

// The wood on the hill of Sintra (serra.js): broad oaks and chestnuts in three greens, tall dark cedars and cypresses, and eucalyptus trees with bare trunks.
export function woodTrees(step) {
  const out = [], q = 4 / step, make = (name, R, H, draw) => { const w = 2 * ceil(R * q * 1.16) + 4, h = ceil(H * q) + 4, c = w * step / 2; out.push({ name, size: [w, h, w], o: [w / 2, 3, w / 2], s: 1 / q, fill: set => draw(grower((X, Y, Z, m) => set(Math.floor(X / step), Math.floor(Y / step) + 3, Math.floor(Z / step), m)), c) }); };
  const dark = [M.LEAFLO, M.LEAFLO, M.BUSH1, M.NORFOLK], broad = { lean: 6, fork: .6, limbs: 3, trunk: 3, pad: 2.3, fill: 1.7, rise: .8, under: .4, flat: .72, spot: 0 };
  for (const [k, H, R, tones] of [[0, 6, 8.5, TONES.green], [1, 5, 7.6, [M.BUSH1, M.BUSH3, M.BUSH2, M.LEAFGO]], [2, 7, 8, [M.LEAFLO, M.BUSH1, M.UMBRELLA, M.BUSH2]]]) make('wood' + k, R, H + R * 1.7, (g, c) => g.crown([c, 0, c], H * 4, R * 4, 6101 + k * 53, { ...broad, tones }));
  for (const [k, H, R] of [[0, 29, 4.6], [1, 24, 6.4]]) make('spire' + k, R, H + 1, (g, c) => { g.limb([c, -2, c], [c, H * 3.6, c], 3, 1); const n = 11; for (let i = 0; i < n; i++) { const t = i / (n - 1), r = R * 4 * (1 - t) ** (k ? .8 : .55) * .8 + 4; for (let a = 0; a < (r > 10 ? 4 : 1); a++) { const w = a * 1.57 + i * .8, d = r > 10 ? r * .42 : 0; g.pad(c + cos(w) * d, 12 + t * (H * 4 - 18), c + sin(w) * d, r > 10 ? r * .66 : r, k ? 5 : 9, dark, { thick: .5 }); } } });
  make('gum0', 6, 29, (g, c) => g.crown([c, 0, c], 80, 24, 7717, { ...broad, bark: M.PLANE3, trunk: 1.8, fork: .7, pad: 1.7, rise: 1.3, under: .9, tones: [M.BUSH1, M.BUSH3, M.BUSH3, M.LEAFHI] }));
  return out;
}
