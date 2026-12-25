// Trees, shrubs, vines and ground flowers.
import { M, SOLID } from './materials.js';
import { POSTCARD } from './world.js';
import { grower, TONES } from './grow.js';

export function plantAll(c) {
  const { set, get, col, I, inb, lock, gh, gm, sd, W, D, R, pick, n2, n3, h2, topOf, props, curve } = c;
  const leaf = (x, y, z, m) => { if (!get(x, y, z)) set(x, y, z, m); };

  // ---------- plants grown from 7.5 cm voxels ----------
  // Fine voxels are the picture. The world grid gets a rough copy of them, for shadows, bounced light and trunks to bump into.
  const { fine } = c, NEXT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let cells = new Map(); // world voxels this plant touches: how many small ones, and how many of them are wood
  const g = grower((X, Y, Z, m, wood) => { X = Math.round(X); Y = Math.round(Y); Z = Math.round(Z); const x = X >> 2, y = Y >> 2, z = Z >> 2; if (!inb(x, z) || y < 0 || y >= 176) return; const k = (z * W + x) * 256 + y, w = get(x, y, z); if (w && SOLID[w] && !cells.has(k)) return; if (!wood && fine.has(x, y, z) && fine.get(X, Y, Z)) return; fine.set(X, Y, Z, m); const e = cells.get(k); if (e) { e.n++; if (wood) e.w++; } else cells.set(k, { n: 1, w: wood ? 1 : 0 }); });
  const done = (leafM, woodM = M.TRUNK) => {
    for (const [k, e] of cells) { const y = k & 255, i = k >> 8, x = i % W, z = i / W | 0; if (e.w > 9) set(x, y, z, woodM); else if (e.n > 7) leaf(x, y, z, leafM); }
    for (const k of cells.keys()) { const y = k & 255, i = k >> 8, x = i % W, z = i / W | 0; for (const [a, b, d] of NEXT) if (!get(x + a, y + b, z + d) && !fine.has(x + a, y + b, z + d)) fine.open(x + a, y + b, z + d, true); } // claimed as air, so nothing fills the gaps in later
    cells = new Map();
  };
  const foot = (x, z) => [x * 4 + 2, topOf(x, z) * 4 - 1, z * 4 + 2];
  const umbrella = (x, z, h, r) => { R(); R(); g.pine(foot(x, z), h * 4, r * 4, x * 7919 + z * 1047); done(M.UMBRELLA); };
  const round = (x, z, h, r) => { g.round(foot(x, z), h * 4 + r * 1.4, r * 4, x * 7919 + z * 1047); done(M.BUSH2); };
  const norfolk = (x, z, h) => { g.norfolk(foot(x, z), h * 4, x * 31 + z); done(M.NORFOLK); };
  const palm = (x, z, h) => { g.palm(foot(x, z), h * 4, x * 17 + z * 5); done(M.PALM, M.PALMTRUNK); };
  const shrub = (x, y, z, rx, ry, rz, T, o, m = M.BUSH2) => { g.shrub(x * 4 + 2, y * 4, z * 4 + 2, rx * 4, ry * 4, rz * 4, Math.round(x * 911 + z * 3571), T, o); done(m); };
  // Agave in small voxels: a rosette of stiff blades, wide at the base, pointed, upright in the middle, the outer ones bent out. A few send up a flower mast.
  const agave = (x, z, spike) => {
    const [cx, cy, cz] = foot(x, z), put = (X, Y, Z, m) => { X = Math.round(X); Y = Math.round(Y); Z = Math.round(Z); if (Y <= cy + 1 && get(X >> 2, Y >> 2, Z >> 2)) return; fine.set(X, Y, Z, m); const k = ((Z >> 2) * W + (X >> 2)) * 256 + (Y >> 2), e = cells.get(k); if (e) e.n++; else cells.set(k, { n: 1, w: 0 }); };
    for (const [n, L, el, bend, o] of [[9, 20, .42, .5, 0], [8, 21, .85, .28, .35], [6, 19, 1.2, .1, .1]]) for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + o + h2(x + k, z) * .3, l = L * (.85 + h2(z, x + k * 3) * .3), ca = Math.cos(a), sa = Math.sin(a); let r = 1.5, y = 0;
      for (let s = 0; s <= l; s += .5) { const f = s / l, e = el - bend * f * f * 1.6, w = f < .55 ? 1.6 : 1.6 * (1 - f) / .45; r += Math.cos(e) * .5; y += Math.sin(e) * .5; for (let u = -w; u <= w; u += .5) put(cx + ca * r - sa * u, cy + 1 + y, cz + sa * r + ca * u, f > .94 ? M.ROCKLO : Math.abs(u) > w - .6 && f > .1 ? M.AGAVEHI : f < .3 ? M.AGAVELO : M.AGAVE); }
    }
    if (spike) { const H = 88; for (let y = 0; y < H; y++) for (let u = 0; u < (y < 60 ? 2 : 1); u++) for (let v = 0; v < (y < 60 ? 2 : 1); v++) put(cx + u, cy + y, cz + v, y > 34 ? M.WOODD : M.REED); /* old masts are thin, dry and dark */ for (let k = 0; k < 11; k++) { const y = 50 + k * 3.6, a = k * 2.4, R1 = 11 * (1 - k / 15); for (let s = 0; s < R1; s += .5) put(cx + Math.cos(a) * s, cy + y + s * s * .02, cz + Math.sin(a) * s, M.WOODD); const tx = cx + Math.cos(a) * R1, tz = cz + Math.sin(a) * R1, ty = cy + y + R1 * R1 * .02 + 1; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (let v = 0; v < 2; v++) if (p * p + q * q < 5 && h2(p * 7 + k, q * 5 + v) > .2) put(tx + p, ty + v, tz + q, v ? M.AGFLOW : M.TUFT); } }
    done(M.AGAVE);
  };
  const free = (x, z, r = 0) => { if (!inb(x - r, z - r) || !inb(x + r, z + r)) return false; for (let b = -r; b <= r; b += Math.max(1, r)) for (let a = -r; a <= r; a += Math.max(1, r)) if (lock[I(x + a, z + b)] || sd[I(x + a, z + b)] > -2) return false; return true; };

  norfolk(330, 166, 46); norfolk(212, 120, 32); // the tall one marks the skyline in the photo
  for (const [x, z, h, r] of [[232, 288, 5, 6], [241, 289, 4, 5], [222, 291, 4, 4], [274, 289, 3, 4]]) round(x, z, h, r);
  for (const [x, z, h] of [[352, 238, 17], [416, 292, 15], [452, 392, 18], [362, 118, 19], [418, 200, 14], [368, 380, 15], [508, 344, 16]]) palm(x, z, h);
  for (const [x, z, h, r] of [[440, 60, 17, 11], [470, 40, 19, 12], [496, 70, 16, 10], [340, 30, 17, 11], [270, 40, 15, 10], [500, 200, 17, 11], [500, 310, 16, 10], [498, 456, 16, 10], [408, 470, 15, 10], [492, 590, 18, 12], [440, 600, 17, 11], [364, 626, 15, 10], [210, 60, 13, 9], [306, 24, 16, 10], [508, 540, 15, 9], [394, 132, 0, 0]]) if (h) umbrella(x, z, h, r);
  for (const [x, z, s] of [[262, 634, 1], [268, 622, 0], [281, 616, 0], [252, 598, 0], [196, 346, 0], [194, 353, 0], [288, 587, 1], [380, 308, 0], [350, 340, 0], [310, 580, 0], [330, 556, 1]]) agave(x, z, s);

  // Bougainvillea spilling over walls: anchor on the wall top and fall down its face
  for (const [x, z, L] of [[208, 319, 9], [261, 319, 8], [303, 319, 8], [298, 351, 7], [398, 324, 9], [442, 322, 8], [206, 351, 7], [270, 211 + 23, 6], [376, 213, 7], [358, 228, 6], [462, 208, 7]]) { const y = topOf(x, z); for (let k = 0; k < 90; k++) { const a = Math.round((R() - .5) * L), b = Math.round((R() - .5) * 3), v = Math.round(R() * R() * 9); if (Math.abs(a) < L * .5 - v * .18 + .8) leaf(x + a, y + v, z + b, R() < .82 ? M.BOUGAIN : M.BUSH2); } }

  // The lookout keeps its view: nothing tall grows inside the wedge the postcard looks through.
  const open = (x, z) => { const a = x - POSTCARD.eye[0], b = POSTCARD.eye[2] - z, q = Math.hypot(a, b); return q < 30 || (b > -14 && q < 150 && a > -90 && Math.atan2(a, Math.max(b, 1)) < 1.02 && (q < 96 || Math.atan2(a, b) < .5)); };
  // Shrubs by zone: [x0,z0,x1,z1,count,size min,size max]
  for (const [x0, z0, x1, z1, n, a, b] of [[326, 330, 398, 400, 130, 2.5, 6], [396, 370, 440, 410, 46, 2.5, 5.5], [300, 430, 440, 520, 150, 2, 5.5], [340, 240, 398, 300, 46, 1.5, 3.5], [150, 0, 420, 100, 90, 2, 5], [150, 110, 300, 210, 34, 1.5, 3.5], [430, 280, 512, 350, 46, 2, 5], [440, 400, 512, 640, 120, 2, 5.5], [210, 540, 440, 640, 120, 1.4, 4], [276, 236, 330, 262, 14, 1.4, 2.6], [404, 210, 470, 300, 40, 2, 4.5], [250, 500, 330, 560, 44, 1.5, 4]]) for (let k = 0; k < n; k++) { const x = x0 + R() * (x1 - x0) | 0, z = z0 + R() * (z1 - z0) | 0, s = a + (b - a) * R() * R(); if (!free(x, z, Math.ceil(s * .7)) || (s > 1.2 && open(x, z))) continue; const hy = s * (.6 + R() * .35), kind = pick([0, 1, 2, 3, 4]); shrub(x, gh[I(x, z)] + s * .25, z, s, hy, s, [TONES.green, TONES.fresh, TONES.pine, TONES.olive, TONES.heath][kind], { spot: kind === 3 ? .05 : kind === 1 ? .02 : 0, spotM: kind === 3 ? M.TILE3 : M.FYELLOW }, kind > 2 ? M.BUSH3 : M.BUSH2); }
  // Cane windbreaks and vines on sand, as the Colares growers do it
  const vines = (x0, z0, x1, z1) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { if (!inb(x, z)) continue; const i = I(x, z); if (lock[i] || sd[i] > -4) continue; const y = Math.round(gh[i]); set(x, y - 1, z, M.PATH); gm[i] = M.PATH; const ex = x === x0 || x === x1 - 1, ez = z === z0 || z === z1 - 1; if (ex || ez) { const gate = ex && Math.abs(z - (z0 + z1) / 2) < 4; if (!gate) { col(x, z, y, y + 2, M.STONE); if (h2(x, z) > .25) col(x, z, y + 2, y + 5 + (h2(z, x) * 3 | 0), M.CANE); } } }
    // The vines are never tied up: they creep over the sand and cover it in flat mats. Short sticks hold the grapes above the hot sand, and low apple bushes stand between them (photos in refs/vineyard).
    const at = (x, z, m = 1) => x > x0 + m && x < x1 - 1 - m && z > z0 + 1 + m && z < z1 - 2 - m && inb(x, z) && !lock[I(x, z)] && sd[I(x, z)] <= -4 && gm[I(x, z)] === M.PATH, bit = (X, Y, Z, m) => { const x = X >> 2, y = Y >> 2, z = Z >> 2; if (get(x, y, z)) return; fine.set(X, Y, Z, m); const k = (z * W + x) * 256 + y; if (!cells.has(k)) cells.set(k, { n: 1, w: 0 }); };
    for (let x = x0 + 4; x < x1 - 3; x += 6) for (let z = z0 + 4; z < z1 - 3; z += 3) { const u = Math.round(x + h2(x, z) * 2 - 1), v = Math.round(z + h2(z, x) * 1.6 - .8); if (!at(u, v) || h2(x + 3, z + 7) < .16) continue; const y = gh[I(u, v)];
      if (h2(x * 5, z * 3) > .965) { shrub(u, y + 1.3, v, 2, 1.7, 2, TONES.pine, { spot: .05, spotM: M.FRED }, M.BUSH2); continue; }
      shrub(u, y + .3, v, 1.5 + h2(x, z + 9) * .8, .62 + h2(x + 9, z) * .3, 1.9 + h2(z, x + 5) * .7, h2(z + 2, x) > .35 ? TONES.fresh : TONES.green, {}, M.VINE);
      for (let k = 0; k < 3; k++) { const a = Math.round((u + (k & 1 ? 2.3 : -1.9)) * 4), b = Math.round((v + (h2(x + k, z) - .5) * 4) * 4), q = I(a >> 2, b >> 2); if (!at(a >> 2, b >> 2, 0)) continue; const g0 = Math.round(gh[q]) * 4; for (let j = 0; j < 5; j++) bit(a + (j > 2 ? 1 : 0), g0 + j, b, M.REED); if (k !== 1) for (let j = 0; j < 7; j++) bit(a + (j & 1) - 1, g0 + 3 - (j >> 2), b + 1 + (j >> 1 & 1), M.PLUMD); }
      done(M.VINE); } };
  vines(446, 86, 506, 118); vines(446, 122, 506, 152); vines(382, 606, 428, 638); vines(154, 16, 200, 50);
  // Dry-stone field walls
  for (const p of [[[340, 312], [366, 300], [396, 296]], [[230, 60], [300, 48], [330, 62]], [[430, 440], [470, 446], [508, 440]], [[360, 540], [420, 500], [500, 508]], [[336, 268], [362, 262], [396, 270]]]) for (const q of curve(p)) { const x = Math.round(q[0]), z = Math.round(q[1]), i = I(x, z); if (inb(x, z) && !lock[i]) { const y = Math.round(gh[i]); col(x, z, y - 1, y + 3 + (h2(x, z) > .6 ? 1 : 0), M.STONE); col(x, z + 1, y - 1, y + 3, M.STONE); } }

  // Ground flowers and tufts
  for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) { const i = I(x, z); if (lock[i] || sd[i] > -1) continue; const m = gm[i], y = Math.round(gh[i]); if (get(x, y, z) || get(x, y - 1, z) !== m) continue; const near = z > 556 && x < 330, r = h2(x * 3 + 1, z * 7 + 5), p = n2(x * .14, z * .14); if (m === M.ICE1 || m === M.ICE2) { if (r < (near ? .16 : .035)) set(x, y, z, r < (near ? .1 : .02) ? pick([M.ICE1, M.TUFT, M.ICE2]) : p > .52 ? M.FPINK : M.FYELLOW); } else if (m === M.GRASS || m === M.GRASSDRY || m === M.LAWN) { if (r < .03 + .05 * (p > .6)) set(x, y, z, r < .006 ? pick([M.FYELLOW, M.FWHITE, M.FRED]) : m === M.GRASSDRY ? M.TUFTDRY : M.TUFT); } }
  // Green ledges on the cliff faces
  for (let z = 0; z < D; z++) for (let x = 60; x < 330; x++) { const i = I(x, z), s = sd[i]; if (s < 1 || s > 26) continue; for (let y = 26; y < 116; y++) { const v = get(x, y, z); if (v && v <= M.ROCK4 && !get(x, y + 1, z)) { const n = n3(x * .1, y * .1, z * .1); if (n > .52) { set(x, y, z, n > .7 ? M.ICE1 : M.GRASS); if (n > .62 && h2(x, z + y) > .6) set(x, y + 1, z, h2(z, x) > .5 ? M.BUSH2 : M.TUFT); } } } }
  // Bushes tucked at the foot of village walls
  for (const [x, z, s] of [[214, 353, 3], [230, 353, 2.5], [300, 330, 2], [299, 360, 3], [306, 362, 3.5], [294, 366, 2.6], [326, 366, 2.5], [338, 372, 4], [352, 376, 4], [235, 291, 3], [318, 290, 3], [250, 289, 3], [262, 290, 2.6], [292, 288, 3]]) { const y = topOf(x, z); if (!lock[I(x, z)] || lock[I(x, z)] === 1) shrub(x, y + s * .3, z, s, s * .8, s, TONES.fresh, { spot: .03, spotM: M.FWHITE }); }

  // A dry-stone wall with a hedge closes the walkable land, wooden gates where a road leaves it
  const rim = (x, z, k) => { const i = I(x, z); if (sd[i] > -2 || lock[i] === 6 || (x > W - 6 && z > 347 && z < 361)) return; /* the tram leaves here */ const y = topOf(x, z); if (lock[i] === 2 || lock[i] === 3) { for (let h = 0; h < 5; h++) if (h === 1 || h === 3 || k % 7 === 0) set(x, y + h, z, M.WOODD); return; } const g = Math.round(gh[i]); if (y - g > 1) return; const h = 4 + (n2(k * .13, 2.2) > .5 ? 1 : 0); col(x, z, g, g + h, h2(x, z) > .5 ? M.STONE : M.STONE2); };
  for (let x = 4; x < W - 4; x++) for (const z of [3, 4, D - 5, D - 4]) rim(x, z, x); for (let z = 5; z < D - 5; z++) for (const x of [W - 5, W - 4]) rim(x, z, z);
  const hedge = (x, z, k) => { const i = I(x, z); if (sd[i] > -4 || lock[i]) return; const s = 1.8 + n2(k * .09, 7.7) * 2.2; shrub(x, Math.round(gh[i]) + 3.4 + s * .3, z, s * 1.15, s, 1.7, k % 5 ? TONES.green : TONES.olive); };
  for (let x = 120; x < W - 6; x += 3) { hedge(x, 1, x); if (x > 250) hedge(x, D - 2, x + 90); } for (let z = 6; z < D - 6; z += 3) hedge(W - 2, z, z + 300);
}
