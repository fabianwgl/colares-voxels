// What stands in the garden of Quinta da Regaleira: the round tower with its stair outside, the wall of the two guardians, the stepped tower on the great terrace, nine gods and a lion of marble, the fountain with the mosaics, the greenhouse, the old stables, two houses, and tree ferns.
// Drawn after photos, at half of the real size like the garden itself. Every piece is drawn straight in a box of its own (slant.js), in small voxels, and turned into its place.
import { M } from './materials.js';
import { E, R } from './regaleiracolors.js';
import { mason } from './regaleirahouse.js';
import { slant } from './slant.js';

const { floor, round, abs, max, min, hypot, cos, sin, sqrt, atan2, PI } = Math, TAU = 2 * PI, turn = a => (a % TAU + TAU) % TAU;
// The brown granite of the garden: stones of many sizes with dark joints and moss. u: along the wall, h: height.
export const rubble = ({ h2, n2 }) => (u, h) => {
  // the nearest of nine points decides which stone it is, and how near the second one is, where the joint runs
  const U = u / 9 + 90, V = h / 7 + 90, p = floor(U), q = floor(V); let d1 = 9, d2 = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = p + i + .15 + h2(p + i, (q + j) * 3) * .7, y = q + j + .15 + h2((p + i) * 5, q + j) * .7, d = max(abs(U - x), abs(V - y)) * .5 + hypot(U - x, V - y) * .5; if (d < d1) { d2 = d1; d1 = d; id = h2((p + i) * 7, (q + j) * 11); } else if (d < d2) d2 = d; }
  if (n2(u * .05 + 3, h * .06) > .72 && h2(u, h) > .3) return h2(h, u) > .6 ? E.MOSSHI : M.MOSS; if (d2 - d1 < .09) return R.GRANJ; return id > .8 ? R.GRAN3 : id > .5 ? R.GRAN1 : id > .2 ? R.GRAN2 : R.GRAN4; };
// Merlons on a round wall, in small voxels: is there stone at this angle and height?
const tooth = (w, r, h, low) => h < low || floor(turn(w) * r / 7) % 2 === 0;
// Put a finished box into the garden. walk: may one step on this column? roof: nobody may jump on it from the hill.
function put(c, S, { walk = () => 0, roof = 0, room = 3 } = {}) { const { gh, gf, gm, lock, taken, W, roofs } = c; S.stamp((i, x, z, top, low) => { for (let v = -room; v <= room; v++) for (let u = -room; u <= room; u++) taken[i + u + v * W] = 1; if (low > gh[i] + 6) return; gh[i] = gf[i] = max(gh[i], top); gm[i] = M.STONE2; const ok = walk(x, z, top); lock[i] = ok ? 2 : 7; if (roof) roofs.add(i); }); }

// ---------- the round tower, Torre da Regaleira ----------
function tower(c, x, z, y) {
  const S = slant(c, { at: [x, z], along: [1, 0], y, lo: [-44, -60, -44], hi: [44, 124, 44] }), { turned, set, box } = S, rub = rubble(c), a0 = .35, span = 3.85, N = 17, top = N * 4, skin = (r) => (a, h, b, d, w) => rub(w * r, h);
  turned(0, 0, -60, top, () => 22, skin(22));
  for (let b = -38; b < 38; b++) for (let a = -38; a < 38; a++) { const d = hypot(a + .5, b + .5), w = atan2(b + .5, a + .5), s = turn(a0 - w) / span; if (d < 21 || d > 37.4 || s > 1.06) continue; const k = min(N, 1 + floor(s * N / .86)), out = d > 34, h1 = k * 4 + (out ? tooth(w, 36, 0, -1) ? 12 : 9 : 0); for (let h = -60; h < h1; h++) set(a, h, b, h === k * 4 - 1 && !out ? R.GRAN3 : rub(w * d, h)); }
  // the ledge of the platform, not over the stair
  const free = w => { const s = turn(a0 - w) / span; return s > 1.06 || s < .3; }; for (let h = top - 8; h < top; h++) turned(0, 0, h, h + 1, () => 22 + (h - top + 8) * .6, (a, y1, b, d, w) => d < 21 || !free(w) ? S.get(a, y1, b) : h < top - 4 && floor(turn(w) * 5) % 2 ? S.get(a, y1, b) : rub(w * 22, y1));
  for (let b = -28; b < 28; b++) for (let a = -28; a < 28; a++) { const d = hypot(a + .5, b + .5), w = atan2(b + .5, a + .5), f = free(w), r = f ? 26.4 : 22, s = turn(a0 - w) / span; if (d > r || d < r - 3 || s > .84 && s < 1.06) continue; for (let h = top; h < top + 13; h++) if (tooth(w, r, h, top + 7)) set(a, h, b, rub(w * r, h)); }
  turned(0, 0, top - 1, top, () => 21, (a, h, b) => c.h2(a >> 2, b >> 2) > .5 ? R.GRAN3 : R.GRAN3);
  // the thin upper part, away from where the stair comes up
  const ax = 5, az = -2; turned(ax, az, top, 106, () => 10.4, (a, h, b, d, w) => { const front = abs(turn(w - 2.6 + PI) - PI); return front < .36 && h < top + 22 - front * 12 ? E.DARK : abs(turn(w + .4 + PI) - PI) < .2 && h > 88 && h < 98 ? E.DARK : rub(w * 10 + 50, h); }); turned(ax, az, 102, 107, q => 10.4 + q * 3, (a, h, b, d, w) => rub(w * 12, h)); turned(ax, az, 107, 118, () => 13.4, (a, h, b, d, w) => d > 10.5 && tooth(w, 13, h, 112) ? rub(w * 13, h) : 0);
  // slits, a door to the cave below, and a coat of arms
  const at = (w, r) => [round(cos(w) * r), round(sin(w) * r)]; for (const [w, h] of [[1.1, 40], [2.2, 24], [.9, 14]]) { const [a, b] = at(w, 21); box(a - 2, h, b - 2, a + 2, h + 9, b + 2, E.DARK); } for (let u = -7; u < 7; u++) for (let h = 0; h < 25 - round((u + .5) ** 2 / 7); h++) for (let r = 19; r < 23; r++) { const [a, b] = at(1.45 + u / 22, r); set(a, h, b, r < 21 ? E.DARK : 0); }
  put(c, S, { walk: () => 1 });
}

// ---------- the wall of the guardians, Portal dos Guardiães ----------
function guardians(c, x, z, y) {
  const S = slant(c, { at: [x, z], along: [1, 0], y, lo: [-80, -24, -28], hi: [80, 112, 80] }), T = mason(c, S), { turned, set, box } = S, rub = rubble(c), mid = 1.45, r0 = 50, r1 = 62;
  for (let b = -28; b < 80; b++) for (let a = -80; a < 80; a++) {
    const d = hypot(a + .5, b + .5), w = atan2(b + .5, a + .5); if (w < -.05 || w > 3 || d < 44 || d > r1 + 2) continue; const u = (w - mid) * r0, e = abs(u);
    for (let h = -24; h < 66; h++) {
      let m = 0; const arch = e < 18 ? sqrt(1 - (e / 18) ** 2) * 22 + 12 : 0, side = abs(e - 36), door = side < 5 ? 24 - side * side * .3 : 0;
      if (h < 52) { if (d >= r0 && d < r1) m = d < r1 - 3 && (h > 10 && h < arch || h >= 0 && h < door) ? 0 : rub(w * 56, h); if (!m && d >= r1 - 4 && d < r1) m = E.DARK; if (d >= r0 && d < r0 + 2 && h > 10 && h < arch && arch - h < 5 && floor((atan2(h - 12, u) + 9) * 4.6) % 2) m = R.CLEAN; if (d >= r0 - 2 && d < r0 + 2 && e < 23 && h > 10 && (h >= arch) && hypot(u / 1.0, (h - 12) * .86) < 23) m = T.carved(a, h, b); if (d >= r0 - 1 && d < r0 + 1 && side < 8 && h >= max(0, door) && h < 28 - side * side * .22) m = T.carved(a, h, b); if (d < r0 && d >= r0 - 5 && h < 9 && e > 9) m = h > 6 ? R.CLEAN2 : rub(w * 48, h); }
      else if (d >= r0 - 2 && d < r1 + 2) m = h < 57 ? d >= r0 || floor(w * 9) % 2 ? rub(w * 56, h) : 0 : (d < r0 + 1 || d > r1 - 1) && tooth(w, 56, h, 61) ? rub(w * 56, h) : 0;
      if (h > 46 && h < 52 && d < r0 && d >= r0 - 2 - (h - 47) * .0 && floor(w * 16) % 2) m = R.GRAN3; if (m) set(a, h, b, m);
    }
  }
  // the fountain: two creatures of the sea hold a shell above a basin
  const P = (u, r) => [round(cos(mid + u / r0) * r), round(sin(mid + u / r0) * r)]; { const [a, b] = P(0, 47); box(a - 10, 0, b - 5, a + 10, 15, b + 4, T.carved); box(a - 12, 0, b - 11, a + 12, 5, b - 4, R.CLEAN2); box(a - 10, 4, b - 9, a + 10, 5, b - 5, M.WPOOL);
    for (const k of [-1, 1]) { turned(a + k * 6, b, 14, 22, q => 4.4 - q, R.STATUE); turned(a + k * 5, b, 22, 30, q => 3.4 - q, R.STATUE); turned(a + k * 4, b, 29, 34, q => 2.2, R.STATUE); for (let i = 0; i < 8; i++) box(a + k * (9 + round(sin(i * .7) * 2)), 14 + i, b - 1, a + k * (9 + round(sin(i * .7) * 2)) + 2, 15 + i, b + 2, R.CLEAN); } for (let u = -6; u < 6; u++) { const h = round(sqrt(max(0, 36 - (u + .5) ** 2))); box(a + u, 30, b - 1, a + u + 1, 33 + h, b + 1, u % 3 ? R.STATUE : R.CLEAN2); } box(a, 5, b - 7, a + 1, 13, b - 6, M.WFALL); }
  // a small round temple stands on the wall
  { const [a, b] = P(0, 56); turned(a, b, 52, 58, () => 11, T.old); turned(a, b, 58, 67, () => 10.5, (p, h, q, d, w) => d < 8.6 ? 0 : h > 64 || h < 60 || floor(turn(w) * 6) % 2 ? T.carved(p, h, q) : 0); turned(a, b, 57, 59, () => 10, R.CLEAN2); for (let k = 0; k < 6; k++) { const w = k * TAU / 6; box(round(a + cos(w) * 8) - 1, 59, round(b + sin(w) * 8) - 1, round(a + cos(w) * 8) + 1, 84, round(b + sin(w) * 8) + 1, R.CLEAN); } turned(a, b, 83, 87, () => 11, T.carved); turned(a, b, 87, 95, (q, t) => sqrt(max(0, 1 - q * q)) * 9, T.old); turned(a, b, 94, 100, () => 1, T.old); }
  // the towers at both ends, one large and one small
  const end = (w, r, h1, h2, up) => { const a = round(cos(w) * 57), b = round(sin(w) * 57), g = R1 => (p, h, q, d, t) => rub(t * R1 + 200, h); turned(a, b, -24, h1, () => r, (p, h, q, d, t) => { const f = abs(turn(t - atan2(-b, -a) + PI) - PI) * r; return f < 4.5 && h >= 0 && h < 20 - f ? E.DARK : f < 3 && h > h1 - 22 && h < h1 - 16 ? E.DARK : g(r)(p, h, q, d, t); }); turned(a, b, h1 - 6, h1, q => r + q * 4, (p, h, q, d, t) => d < r || h > h1 - 3 || floor(turn(t) * 6) % 2 ? g(r)(p, h, q, d, t) : 0); turned(a, b, h1, h1 + 11, () => r + 4, (p, h, q, d, t) => d > r + 1 && tooth(t, r + 3, h, h1 + 6) ? rub(t * r, h) : d < up ? rub(t * up, h) : 0); turned(a, b, h1, h2, () => up, (p, h, q, d, t) => abs(t + 1.6) < .4 && h > h1 + 6 && h < h1 + 17 ? E.DARK : rub(t * up + 90, h)); turned(a, b, h2 - 3, h2 + 8, () => up + 2, (p, h, q, d, t) => h < h2 ? rub(t * up, h) : d > up - .5 && tooth(t, up + 2, h, h2 + 3) ? rub(t * up, h) : 0); };
  end(3, 14, 64, 92, 9); end(-.03, 10, 56, 74, 7);
  put(c, S, { roof: 1 });
}

// ---------- the loggia above the road, at the end of the straight terrace ----------
function loggia(c, x, z, y) {
  const S = slant(c, { at: [x, z], along: [.423, -.906], side: 1, y, lo: [-6, -60, -4], hi: [72, 84, 34] }), T = mason(c, S), { box } = S, rub = rubble(c), g = (a, h, b) => rub(a + b, h), { h2, n2 } = c;
  box(0, -60, 0, 66, 0, 30, (a, h, b) => h === -1 ? (h2(a >> 3, b >> 3) > .5 ? R.CLEAN2 : R.STONE2) : g(a, h, b)); box(0, 0, 0, 40, 8, 3, g); box(0, 8, -1, 40, 10, 4, T.old);
  // the gallery: slim columns, small arches between them, a mossy edge on top
  for (let a = 1; a < 40; a += 9) { box(a, 10, 0, a + 2, 28, 2, R.CLEAN); box(a - 1, 10, -1, a + 3, 12, 3, R.CLEAN2); box(a - 1, 26, -1, a + 3, 28, 3, R.CLEAN2); } for (let a = 0; a < 40; a++) { const e = ((a - 2 + 9) % 9 - 4) / 4.5; box(a, 28 + round(sqrt(max(0, 1 - e * e)) * 5), 0, a + 1, 36, 3, T.carved); } box(-1, 36, -2, 66, 39, 32, (a, h, b) => h > 37 && n2(a * .1, b * .1) > .55 ? M.MOSS : T.old(a, h, b));
  // the back wall with pictures of blue and white tiles: hills, trees, riders of a hunt
  box(0, 0, 27, 66, 36, 30, T.smooth); const land = a => 11 + round(n2(a * .13, 4) * 6), tile = (a, h) => h < 4 || h > 23 ? (a + h & 3) ? M.AZB : M.AZW : a % 22 < 2 ? M.AZB : h < land(a) ? h2(a, h) > .62 ? M.AZB : M.AZL : h < land(a) + 6 && n2(a * .4, 9) > .6 ? M.AZB : h > 19 && n2(a * .2, h * .3) > .62 ? M.AZL : M.AZW; box(2, 3, 26, 64, 25, 27, tile);
  // the room at the end: two leaning piers with points, a wide opening with a curtain of stone, merlons
  box(62, 0, 0, 66, 36, 30, T.smooth); box(61, 3, 3, 62, 25, 26, (a, h, b) => tile(b, h)); for (const a of [40, 62]) { for (let h = -8; h < 46; h++) { const k = round((46 - h) * .06); box(a - k, h, -3, a + 6 + k, h + 1, 5, T.smooth(a, h, 0)); } T.point(a + 3, 1, 46, 26, 4); } for (let a = 46; a < 62; a++) { const e = (a - 53.5) / 8, y1 = 22 + round(sqrt(max(0, 1 - e * e)) * 6) - (a % 4 < 2 ? 2 : 0); box(a, y1, 0, a + 1, 40, 3, T.carved); } box(46, 0, 0, 62, 7, 3, T.smooth); box(46, 7, -1, 62, 9, 4, T.old); for (let a = 40; a < 66; a++) if ((a >> 2) % 2) box(a, 39, -2, a + 1, 46, 1, T.old);
  S.box(52, 26, 13, 55, 31, 16, M.LAMP); box(53, 31, 14, 54, 36, 15, M.IRON); // what was in the way before: the low wall of the terrace and the slope
  for (let a = -14; a < 62; a++) for (let b = 4; b < 27; b++) { const [X, Z] = S.place(a + .5, b + .5), i = c.I(floor(X), floor(Z)); for (let h = y; h < y + 9; h++) c.set(floor(X), h, floor(Z), 0); c.set(floor(X), y - 1, floor(Z), M.OCHRE); if (a < 1) { c.gh[i] = c.gf[i] = y; c.gm[i] = M.OCHRE; c.lock[i] = 2; } }
  put(c, S, { roof: 0 });
  // the floor below the roof is where one walks
  for (let a = 1; a < 60; a += 1) for (let b = 4; b < 25; b += 1) { const [X, Z] = S.place(a + .5, b + .5), i = c.I(floor(X), floor(Z)); c.gh[i] = c.gf[i] = y; c.gm[i] = M.STEP; c.lock[i] = 2; }
}

// ---------- the stepped tower on the great terrace ----------
function steps(c, x, z, y) {
  const S = slant(c, { at: [x, z], along: [-39, 38], side: -1, y, lo: [-4, -28, -4], hi: [92, 108, 44] }), { box, face } = S, rub = rubble(c), g = (a, h, b) => rub(a + b, h);
  const crown = (a0, b0, a1, b1, h, open = () => 0) => { for (const [p, q, s, t] of [[a0, b0, a1, b0 + 3], [a0, b1 - 3, a1, b1], [a0, b0, a0 + 3, b1], [a1 - 3, b0, a1, b1]]) box(p, h, q, s, h + 11, t, (a, v, b) => open(a, b) || v > h + 6 && (a + b & 15) > 8 ? 0 : g(a, v, b)); };
  box(0, -28, 0, 40, 32, 40, g); box(-1, 26, -1, 41, 32, 41, g); crown(-1, -1, 41, 41, 32, (a, b) => a > 30 && b > 3 && b < 17);
  for (let k = 0; k < 8; k++) box(40, -28, 0, 40 + (8 - k) * 6, (k + 1) * 4, 18, (a, h, b) => h === (k + 1) * 4 - 1 ? R.GRAN3 : g(a, h, b)); for (let a = 41; a < 90; a++) { const h = max(0, 32 - floor((a - 40) / 6) * 4); for (const b of [-1, 16]) box(a, h, b, a + 1, h + (floor(a / 6) % 2 ? 9 : 12), b + 3, g); }
  // open arches below
  const N = face('n', 0, 0, 0, 40, 40), W = face('w', 0, 0, 0, 40, 40), hollow = (F, u, w, h) => { for (let p = 0; p < w; p++) { const t = round(h - w / 2 + sqrt(max(0, (w / 2) ** 2 - (p + .5 - w / 2) ** 2))); F.box(u + p, 0, 0, u + p + 1, t, 9, 0); F.box(u + p, 0, 9, u + p + 1, t, 11, E.DARK); F.box(u + p, t, -1, u + p + 1, t + 3, 1, R.GRAN3); } }; hollow(N, 5, 7, 20); hollow(N, 16, 15, 23); hollow(W, 12, 14, 22);
  box(4, 32, 2, 28, 72, 24, g); crown(3, 1, 29, 25, 72); for (const [F, u, w, h, v] of [[face('n', 4, 0, 2, 28, 24), 4, 6, 14, 34], [face('n', 4, 0, 2, 28, 24), 13, 7, 14, 34], [face('e', 4, 0, 2, 28, 24), 8, 6, 12, 36], [face('w', 4, 0, 2, 28, 24), 8, 6, 12, 50], [face('n', 4, 0, 2, 28, 24), 8, 6, 10, 56]]) { F.box(u, v, 0, u + w, v + h, 3, E.DARK); F.box(u - 1, v + h, -1, u + w + 1, v + h + 2, 1, R.GRAN3); }
  box(5, 72, 3, 17, 94, 15, g); crown(4, 2, 18, 16, 94); face('n', 5, 0, 3, 17, 15).box(3, 78, 0, 8, 87, 3, E.DARK); for (let k = 0; k < 10; k++) box(17, 72 + k, 4 + k, 18 + (10 - k), 73 + k, 14, g);
  put(c, S, { walk: () => 1 });
}

// ---------- gods of marble ----------
// kind 0 to 3: robe and raised arm, hero beside a stump, robe and both hands at the breast, hero with a staff. 4: a lion, 5: a vase
function statue(c, x, z, y, dir, kind) {
  const S = slant(c, { at: [x, z], along: dir, y, lo: [-9, -8, -9], hi: [9, 46, 9] }), { turned, box, set } = S, W = R.STATUE, W2 = R.CLEAN, shade = (a, h, b) => c.h2(a * 3 + h, b * 5) > .8 ? W2 : W;
  box(-5, -8, -5, 5, 10, 5, (a, h, b) => h === 9 || h < 2 ? R.CLEAN2 : c.n2(a * .3, h * .2) > .6 ? R.OLD1 : R.CLEAN); box(-6, 9, -6, 6, 11, 6, R.CLEAN2); box(-6, -8, -6, 6, 1, 6, R.OLD1);
  const arm = (b, pts) => { for (let k = 0; k < pts.length - 1; k++) for (let s = 0; s <= 6; s++) { const p = pts[k].map((v, i) => round(v + (pts[k + 1][i] - v) * s / 6)); box(p[0] - 1, p[1] - 1, b * p[2] - (b < 0 ? 0 : 1), p[0] + 1, p[1] + 1, b * p[2] + (b < 0 ? 2 : 1), shade); } };
  if (kind === 5) { turned(0, 0, 11, 28, q => q < .12 ? 3.4 : q < .25 ? 1.8 : q < .7 ? 2 + sin((q - .25) * 3.6) * 3.4 : q < .8 ? 2.6 : 3.6, R.CLEAN); turned(0, 0, 27, 34, q => 2.6 - q * 2, R.CLEAN2); }
  else if (kind === 4) { box(-6, 11, -3, 5, 13, 3, R.OLD2); box(-6, 13, -3, 0, 18, 3, R.OLD2); for (const b of [-3, 1]) box(3, 11, b, 5, 21, b + 2, R.OLD2); turned(2, 0, 16, 25, q => 4.2 - q, R.OLD1); turned(4, 0, 22, 29, () => 3.2, R.OLD2); box(6, 23, -1, 9, 26, 1, R.OLD2); }
  else {
    const robe = kind % 2 === 0, lean = h => round(sin((h - 11) / 24 * PI) * .9), body = (h0, h1, ra, rb) => { for (let h = h0; h < h1; h++) { const q = (h - h0) / max(1, h1 - h0 - 1), A = ra(q), B = rb(q), n = 6, o = lean(h); for (let b = -n; b < n; b++) for (let a = -n; a < n; a++) { const e = ((a + .5) / A) ** 2 + ((b + .5 - o) / B) ** 2; if (e < 1) set(a, h, b, robe && h < 25 && floor((atan2(b + .5, a + .5) + 9) * 4 + h * .15) % 3 === 0 ? W2 : shade(a, h, b)); } } };
    if (robe) body(11, 26, q => 3.2 - q * .9, q => 3.9 - q * 1.1); else { box(-1, 11, -3, 1, 22, -1, shade); box(0, 11, 1, 2, 22, 3, shade); box(-1, 11, -3, 3, 12, -1, W); box(0, 11, 1, 4, 12, 3, W); if (kind === 1) turned(-3, -3, 11, 20, () => 1.8, W2); body(21, 26, () => 2.4, () => 3.4); }
    body(26, 33, q => 1.9 + q * .6, q => 2.5 + sin(q * 1.8) * 1.5); body(33, 35, () => 1.2, () => 1.2); body(35, 40, q => 1.6 + sin(q * PI) * .5, q => 1.4 + sin(q * PI) * .4); body(38, 42, q => 1.9 - q * .8, q => 2 - q * .8);
    const arms = [[[[0, 32, 4], [2, 34, 6], [2, 39, 6]], [[0, 32, 4], [1, 27, 5], [1, 23, 4]]], [[[0, 32, 4], [2, 29, 6], [3, 34, 6]], [[0, 32, 4], [-1, 27, 5], [-1, 22, 4]]], [[[0, 32, 4], [2, 27, 5], [3, 30, 1]], [[0, 32, 4], [2, 28, 5], [3, 28, 1]]], [[[0, 32, 4], [2, 30, 7]], [[0, 32, 4], [0, 27, 5], [2, 23, 4]]]][kind]; arm(1, arms[0]); arm(-1, arms[1]); if (kind === 0) box(1, 39, 4, 3, 42, 6, W2); if (kind === 1) box(2, 34, 5, 4, 36, 7, W2); if (kind === 3) box(2, 11, 6, 3, 43, 7, W2);
    if (robe) for (let k = 0; k < 9; k++) box(1, 21 + k, -4 + k, 3, 22 + k, -2 + k, W2);
  }
  put(c, S, { room: 2 });
}
// The straight terrace: white figures and vases on the side of the hill, benches on the side of the valley.
function gods(c) {
  const [a, b] = [[138, 348.6], [208, 302.6]], ux = b[0] - a[0], uz = b[1] - a[1], l = hypot(ux, uz), n = [uz / l, -ux / l], y = 44, order = [0, 1, 5, 2, 3, 0, 5, 1, 2, 5, 3, 0, 4]; order.forEach((k, i) => { const t = (i + .5) / order.length; statue(c, a[0] + ux * t, a[1] + uz * t, y, n, k); });
  for (const t of [.12, .3, .52, .72, .9]) c.props.push({ t: 'bench', x: round(128 + 64 * t), y, z: round(343 - 43 * t), r: atan2(-uz, ux) }); // the iron benches of the photos
}

// ---------- the fountain with the mosaics, Fonte da Abundância ----------
function fountain(c, x, z, y) {
  const S = slant(c, { at: [x, z], along: [.7, -.71], side: 1, y, lo: [-52, -24, -16], hi: [52, 68, 12] }), T = mason(c, S), { box, turned } = S, rub = rubble(c), { h2 } = c, chip = (p, q) => (a, h, b) => h2(a, h) > .55 ? p : q;
  box(-50, -24, 0, 50, 24, 7, (a, h, b) => h < 4 ? R.CLEAN2 : rub(a, h)); box(-51, 24, -1, 51, 27, 8, T.old);
  for (const k of [-1, 1]) { for (const [p, q] of [[14, 24], [26, 47]]) { const [u, v] = k > 0 ? [p, q] : [-q, -p]; box(u, 5, -1, v, 22, 0, R.CLEAN2); box(u + 1, 6, -1, v - 1, 21, 0, chip(R.ROSE, R.STONE3)); for (let a = u + 1; a < v - 1; a++) { box(a, 17 - round(sin((a - u) / (v - u) * PI) * 4), -2, a + 1, 19 - round(sin((a - u) / (v - u) * PI) * 4), 0, h2(a, 3) > .5 ? R.OLD2 : R.ROSE); box(a, 6, -2, a + 1, 8, 0, a % 4 < 2 ? R.OLD2 : R.STATUE); } } for (const a of [25, 48]) { turned(k * a, 3, 27, 40, q => q < .2 ? 2 : q < .75 ? 2 + sin((q - .2) * 5.5) * 2.6 : 2.4, T.carved); turned(k * a, 3, 40, 43, q => 1.6 - q, T.old); } turned(k * 12, 3, 27, 32, () => 4, T.carved, 'square'); turned(k * 12, 3, 32, 58, q => 3.4 * (1 - q) + .6, T.carved, 'square'); }
  box(-11, -24, -3, 11, 34, 8, T.smooth); for (let a = -11; a < 11; a++) box(a, 34, -3, a + 1, 34 + round(sqrt(121 - (a + .5) ** 2) * 1.05), 8, T.smooth); for (let a = -7; a < 7; a++) { const t = 30 + round(sqrt(49 - (a + .5) ** 2)); box(a, 12, -3, a + 1, t, 0, 0); box(a, 12, 0, a + 1, t, 1, chip(R.STATUE, R.ROSE)); } turned(0, 0, 12, 24, q => 3 - q, R.STATUE); turned(0, 3, 45, 55, q => q < .3 ? 2 : 2 + sin(q * 3) * 2, T.carved); turned(0, -6, -4, 9, q => 2 + q * 6, T.old); turned(0, -6, 8, 9, () => 6, M.WPOOL); box(0, 9, -5, 1, 15, -4, M.WFALL);
  put(c, S, { roof: 1 });
}

// ---------- houses ----------
// at, along, side: where it stands. L, B, H: its size in small voxels. o: skin of the walls, roof 'flat' with merlons or 'tiles', rows of windows [height, size, distance, arched]
function house(c, at, along, side, y, L, B, H, o) {
  const S = slant(c, { at, along, side, y, lo: [-6, -40, -6], hi: [L + 6, H + (o.tower ? 90 : 48), B + 6] }), T = mason(c, S), { box, face, set } = S, rub = rubble(c), { h2, n2 } = c, lime = (a, h, b) => { const r = n2((a + b) * .09, h * .02) + (h / H) * .24; return r > .82 && h2(a + b, h) > .35 ? R.OLD2 : r > .68 && h2(a, h + b) > .5 ? R.OLD1 : R.STATUE; }, skin = o.white ? (a, h, b) => h < 5 ? rub(a + b, h) : lime(a, h, b) : (a, h, b) => rub(a + b, h);
  box(0, -40, 0, L, H, B, skin); for (const h of o.bands || []) box(-1, h, -1, L + 1, h + 2, B + 1, (a, v, b) => a < 0 || b < 0 || a >= L || b >= B ? R.CLEAN2 : S.get(a, v, b));
  if (o.roof === 'tiles') { const half = B / 2; for (let k = 0; k <= half + 2; k++) { const h = H + round((k - 2) * .55), hip = o.hip ? k - 2 : 0; for (const b of [k - 3, B + 2 - k]) box(-3 + max(0, hip), h - 2, b, L + 3 - max(0, hip), h + 1, b + 1, (a, v) => v === h && a % 4 === 0 ? R.TILEDK : h2(a >> 2, b >> 2) > .75 ? R.TILELT : R.TILE); } if (!o.hip) for (let k = 0; k < half; k++) box(1, H, k, L - 1, H + round(k * .55), B - k, skin); else for (let k = 0; k <= half; k++) box(k, H - 1, k, L - k, H + round(k * .55) - 1, B - k, R.TILE); }
  else { box(1, H - 1, 1, L - 1, H, B - 1, R.ROOF); box(-2, H - 5, -2, L + 2, H, B + 2, (a, h, b) => a >= 0 && b >= 0 && a < L && b < B ? S.get(a, h, b) : h > H - 3 || (a + b) % 8 < 4 ? skin(a, 40, b) : 0); for (const [p, q, s, t] of [[-2, -2, L + 2, 2], [-2, B - 2, L + 2, B + 2], [-2, -2, 2, B + 2], [L - 2, -2, L + 2, B + 2]]) box(p, H, q, s, H + 12, t, (a, h, b) => h < H + 5 || (a + b + 99) % 14 < 8 ? skin(a, h, b) : 0); }
  for (const f of 'snew') { const F = face(f, 0, 0, 0, L, B), n = F.L; for (const [v, w, h, gap, arch, fill] of o.rows || []) { const m = max(1, floor((n - 8) / gap)); for (let k = 0; k < m; k++) { const u = round((n - (m - 1) * gap) / 2 + k * gap - w / 2); if (o.skip?.(f, u, v)) continue; if (arch) { for (let p = -2; p < w + 2; p++) { const e = (p + .5 - w / 2), t = e => round(sqrt(max(0, e * e - (p + .5 - w / 2) ** 2))), o1 = v + h - 2 + t(w / 2 + 2), i1 = abs(e) < w / 2 ? v + h - 2 + t(w / 2) : v; F.box(u + p, v > 4 ? v - 2 : v, -1, u + p + 1, o1 + 1, 1, R.CLEAN2); if (abs(e) >= w / 2) continue; F.box(u + p, v, -1, u + p + 1, i1, 2, 0); for (let q = v; q < i1; q++) F.dot(u + p, q, 2, fill === 'dark' ? E.DARK : fill === 'shut' ? q % 3 ? R.SHUT : R.SHUT2 : p === w >> 1 || (q - v) % 6 === 5 ? R.SHUT : M.GLASSLIT); } if (v > 4) F.box(u - 3, v - 3, -2, u + w + 3, v - 2, 1, R.CLEAN); } else { F.box(u - 2, v - 2, -1, u + w + 2, v + h + 2, 1, R.CLEAN2); F.box(u, v, -1, u + w, v + h, 1, 0); F.box(u, v, 1, u + w, v + h, 2, (p, q) => fill === 'shut' ? q % 3 ? R.SHUT : R.SHUT2 : (p - u) === (w >> 1) || (q - v) % 6 === 5 ? R.SHUT : M.GLASSLIT); } } } }
  o.more?.(S, T, skin, rub); put(c, S, { roof: 1, room: 5 });
}
const square = (S, T, skin, a, b, w, h0, h1, tiles) => { const { turned, box } = S; turned(a, b, h0, h1, () => w, skin, 'square'); for (const v of [h1 - 40, h1 - 20]) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let u = -3; u < 3; u++) box(p ? a + p * w - (p > 0 ? 3 : 0) : a + u, v, p ? b + u : b + q * w - (q > 0 ? 3 : 0), p ? a + p * w + (p > 0 ? 0 : 3) : a + u + 1, v + 13 - abs(u), p ? b + u + 1 : b + q * w + (q > 0 ? 0 : 3), E.DARK); turned(a, b, h1 - 4, h1, () => w + 2, skin, 'square'); turned(a, b, h1, h1 + 11, () => w + 2, (p, h, q, d) => d > w - 1.5 && (h < h1 + 5 || (p + q + 99) % 13 < 7) ? skin(p, h, q) : 0, 'square'); if (tiles) turned(a, b, h1, h1 + 24, q => (w - 1) * (1 - q) + .6, (p, h, q) => h % 3 === 0 ? R.TILEDK : R.TILE, 'square'); };

function greenhouse(c) {
  const L = 172, B = 34, S = slant(c, { at: [212, 401], along: [-34, 27], side: -1, y: 77, lo: [-4, -24, -4], hi: [L + 4, 72, B + 10] }), { box } = S, rub = rubble(c), g = (a, h, b) => rub(a + b, h); box(0, -24, B, L, 46, B + 6, g); box(0, 46, B, L, 56, B + 6, (a, h, b) => h < 50 || a % 14 < 8 ? g(a, h, b) : 0); box(0, -24, 0, L, 6, B, (a, h, b) => b < 3 || a < 3 || a > L - 4 ? g(a, h, b) : M.EARTH);
  for (let a = 0; a < L; a++) { const bar = a % 10 === 0 || a > L - 2, pale = floor(a / 20) % 3 === 0; box(a, 6, 0, a + 1, 17, 1, bar ? R.STATUE : M.GLASS); for (let b = 0; b < B; b++) { const h = 17 + round(sqrt(b / B) * 25); box(a, h, b, a + 1, h + (b < 3 ? 3 : 2), b + 1, bar || b % 11 === 0 ? R.STATUE : pale ? R.CLEAN2 : M.GLASS); if (a < 1 || a > L - 2) box(a, 6, b, a + 1, h, b + 1, b % 10 === 0 ? R.STATUE : M.GLASS); } }
  for (let a = 8; a < L - 6; a += 9) for (let k = 0; k < 26; k++) { const p = a + round(c.h2(a, k) * 6), b = 8 + round(c.h2(k, a) * 18); S.set(p, 6 + (k % 9), b, k % 5 ? M.BUSH2 : M.LEAFHI); } put(c, S, { roof: 1 });
}

// ---------- tree ferns ----------
export function treefern(c, x, z, h, r, seed = 1) {
  const S = slant(c, { at: [x + .5, z + .5], along: [cos(seed), sin(seed)], y: round(c.gh[c.I(floor(x), floor(z))]), lo: [-r - 2, -4, -r - 2], hi: [r + 2, h + 14, r + 2] }), { turned, set } = S; turned(0, 0, -4, h, q => 2.6 - q * .6, (a, y, b) => (y + a) % 3 ? M.TRUNK : M.FALLEN2);
  for (let k = 0; k < 13; k++) { const w = k / 13 * TAU + c.h2(k, seed * 9) * .3, up = 5 + c.h2(seed * 5, k) * 4, len = r * (.8 + c.h2(k, k + seed) * .2); for (let s = 1; s < len; s++) { const t = s / len, y = h + round(up * sin(t * 2.2) * 1.1 - t * t * 5), wide = round(3.2 * sin(min(1, t * 1.15 + .12) * PI)); for (let e = -wide; e <= wide; e++) { if ((s + abs(e)) % 3 === 2 && abs(e) > 1) continue; set(round(cos(w) * s - sin(w) * e), y - (abs(e) > 1 ? 1 : 0), round(sin(w) * s + cos(w) * e), e === 0 || (s + k) % 4 === 0 ? M.FERNHI : M.FERN); } } }
  S.stamp((i) => { c.taken[i] = 1; });
}

export function* pieces(c) {
  const { gh, lock, I } = c;
  tower(c, 235, 373, 80); yield [.39, 'Carving stones']; guardians(c, 341, 494.5, 133); steps(c, 330, 438.4, 125); loggia(c, 238, 222.5, 44); yield [.39, 'Carving stones']; gods(c); fountain(c, 317.6, 333.6, 82); greenhouse(c); yield [.4, 'Carving stones'];
  house(c, [94, 468], [16, -7], 1, 57, 70, 54, 84, { bands: [28, 56], rows: [[8, 10, 12, 22, 1], [36, 9, 12, 20, 1, 'shut'], [62, 9, 11, 20, 1]], more: (S, T, skin) => { square(S, T, skin, 12, 12, 13, 84, 116); T.point(66, 50, 96, 24); T.point(66, 4, 96, 20); T.point(4, 50, 96, 22); } });
  house(c, [108, 493], [23, 31], -1, 64, 154, 42, 44, { white: 1, roof: 'tiles', bands: [40], rows: [[10, 9, 14, 22, 0]] });
  house(c, [168, 568], [27, -26], 1, 76, 148, 62, 70, { white: 1, bands: [34], rows: [[4, 16, 16, 30, 1, 'dark'], [44, 9, 11, 22, 1]], more: (S, T, skin, rub) => { square(S, T, (a, h, b) => rub(a + b, h), 40, 31, 17, 40, 140); for (const [a, b] of [[2, 2], [146, 2], [146, 60], [2, 60]]) T.point(a, b, 81, 26); } }); yield [.4, 'Carving stones'];
  house(c, [193, 525], [24, 21], 1, 76, 126, 44, 56, { white: 1, bands: [30], rows: [[4, 14, 14, 28, 1, 'dark'], [38, 8, 9, 20, 1]], more: (S, T, skin) => { square(S, T, skin, 96, 22, 18, 56, 92, 1); } });
  house(c, [239, 553], [1, 0], 1, 101, 144, 108, 38, { white: 1, roof: 'tiles', hip: 1, bands: [34], rows: [[8, 9, 15, 24, 0]] });
  // tree ferns behind the gods, on the square of the guardians and beside the lower paths
  let n = 0; for (let k = 0; k < 15; k++) { const t = (k + .3) / 15, x = 138 + 70 * t + 3.4 + c.h2(k, 2) * 4, z = 348.6 - 46 * t + 4.5 + c.h2(k, 5) * 3, i = I(floor(x), floor(z)); if (!lock[i]) { treefern(c, x, z, 12 + round(c.h2(k, 7) * 16), 17 + round(c.h2(k, 9) * 6), k + 1); n++; } } treefern(c, 336, 485, 14, 20, 3); treefern(c, 344, 489, 9, 16, 5);
}
