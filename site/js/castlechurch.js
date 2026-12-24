// The church of Santa Maria above the old town of Sintra, after photos: yellow walls with black runs of rain, a wide pointed portal of grey stone with a dark red door in two halves,
// above it one window and a curved gable with a cross, on the right the tower with its bell. At the side a second portal, two slits of green glass, and a low sacristy with a cross of tiles.
import { M } from './materials.js';
import { E } from './castlecolors.js';

const { abs, max, min, hypot, floor, round, sqrt, atan2, PI } = Math;
const X0 = 48, X1 = 88, Z0 = 8, Z1 = 56, Y = 59, EAVE = 22, TX = 75, TZ = 40, TH = 34; // body, floor, height of the side wall, corner and height of the tower up to the bell

export function church(c, T) {
  const { col, fine, late, h2, n2, set, I, lock, gh, gm } = c, YEL = E.MARIA;
  T.body(X0, Z0, X1, Z1 - 3, Y, Y + EAVE, YEL, M.STONE2); T.body(X0, Z1 - 3, X1, Z1, Y, Y + EAVE, YEL, M.STONE2);
  T.cover(X0, Z0, X1, Z1 - 3, Y + EAVE, 'gz', .38, 1, YEL, E.MARIALO);
  // Outline of the front in small voxels: two sides that sink outwards, the middle with its curved gable.
  const L = 160, MID = 74, out = u => { if (u < 44) return u < 9 ? 104 : round(101 + 18 * ((u - 9) / 35) ** 1.9); if (u >= 104) { const t = (u - 104) / 46; return t > 1 ? 104 : round(101 + 18 * (1 - t) ** 1.9); } const d = abs(u + .5 - MID); return 121 + round(d < 7 ? 25 : d < 19 ? 25 - ((d - 7) / 12) ** 1.4 * 15 : d < 21 ? 9 : 9 + sqrt(max(0, 25 - (d - 25.5) ** 2)) * .9); };
  for (let x = X0; x < X1; x++) { const u = (x - X0) * 4, h = min(out(u), out(u + 1), out(u + 2), out(u + 3)) >> 2; for (let z = Z1 - 3; z < Z1; z++) col(x, z, Y + EAVE, Y + h, YEL); }
  // the tower: solid up to the bells, open above
  for (let z = TZ; z < TZ + 13; z++) for (let x = TX; x < X1; x++) { col(x, z, Y + EAVE, Y + TH, YEL); const e = min(x - TX, X1 - 1 - x, z - TZ, TZ + 12 - z); col(x, z, Y + TH, Y + TH + 9, e < 2 ? YEL : 0); col(x, z, Y + TH + 9, Y + TH + 10, YEL); }
  // sacristy: low, at the far end of the yard
  T.body(X1, 8, 106, 20, Y + 2, Y + 13, YEL, M.STONE2); T.cover(X1, 8, 106, 20, Y + 13, 'hip', .45, 1, YEL, E.MARIALO);
  // the portal stands out from the wall; its sides stop the player
  for (let x = 58; x < 75; x++) { if (x > 63 && x < 69) continue; for (let y = Y; y < Y + 15; y++) set(x, y, Z1, E.LIME1); lock[I(x, Z1)] = 7; }
  late.push(() => {
    fine.wipe(57, Y, Z1, 76, Y + 26, Z1 + 3); const F = T.wall('s', X0, Y, Z0, X1, Z1);
    for (let u = 0; u < L; u++) { const t = out(u), b = (min(out(u & ~3), out(u | 1), out(u | 2), out(u | 3), t) >> 2) * 4; if (t > b) F.box(u, b, 0, u + 1, t, 12, YEL); F.box(u, t, -2, u + 1, t + 2, 13, u > 44 && u < 104 && h2(u, 1) > .7 ? E.LIME2 : E.LIME3); }
    weather(F, 0, L, 118, 13, 5, u => out(u) - 1, [50, 98]);
    // corner stones, two flat pillars, the long ledge
    blocks(F, 0, 9, 0, 98, -1, [E.LIME1, E.LIME2]); blocks(F, L - 10, L, 0, 98, 1, [E.GRAN3, E.GRAN2, M.STONE2]);
    for (const u of [44, 98]) { for (let v = 60; v < 118; v++) F.box(u, v, -1, u + 6, v + 1, 1, v % 13 === 0 ? E.LIME2 : E.LIME1); F.box(u - 1, 114, -2, u + 7, 117, 0, E.LIME2); }
    F.box(41, 117, -3, 107, 120, 0, E.LIME2); F.box(40, 120, -4, 108, 121, 0, E.LIME3); for (const [a, b] of [[0, 11], [149, 160]]) { F.box(a - 1, 98, -3, b + 1, 101, 0, E.LIME2); F.box(a - 1, 101, -4, b + 1, 102, 0, E.LIME3); }
    // scrolls: on the slopes of the sides, at the feet of the gable, and the ornament with the year of the earthquake and after
    for (const [u, v, r, s] of [[38, 116, 5, 1], [14, 105, 4.6, -1], [111, 116, 5, -1], [145, 105, 4.6, 1], [MID - 25, 127, 5, 1], [MID + 25, 127, 5, -1], [MID - 11, 135, 5, -1], [MID + 11, 135, 5, 1], [MID - 13, 126, 3.4, 1], [MID + 13, 126, 3.4, -1]]) scroll(F, u, v, r, s);
    F.box(MID - 4, 123, -1, MID + 4, 129, 1, E.LIME1); for (const a of [-3, -1, 1]) F.box(MID + a, 125, -2, MID + a + 1, 128, -1, E.LIME3); for (let b = 0; b < 12; b++) { const w = round(sqrt(1 - (b / 12) ** 2) * 4); F.box(MID - w, 131 + b, -2, MID + w, 132 + b, 0, b % 3 ? E.LIME1 : E.LIME2); }
    // cross, and urns on the corners
    F.box(MID - 5, 146, 1, MID + 5, 149, 8, E.LIME2); F.box(MID - 3, 149, 2, MID + 3, 152, 7, E.LIME3); F.box(MID - 1, 152, 3, MID + 2, 170, 6, E.LIME3); F.box(MID - 7, 161, 3, MID + 8, 164, 6, E.LIME3);
    for (const [x, y] of [[X0 + 1.6, 26.3], [X1 - 1.6, 26.3], [X0 + 11.6, 30.4], [X0 + 25.9, 30.4]]) T.urn(x, Z1 - 1.5, Y + y, E.LIME2, .9);
    portal(F, MID, 0, { half: [26, 22, 18, 14], deep: [-6, -3, 0, 3, 6], door: 38, spring: 50, wide: 34, shoulder: 62, tip: 92, two: 1, cols: 3 }, c); for (const [k, v] of [[-15, 1], [-11, 2]]) F.box(MID - 24 - (k < -12 ? 4 : 0), 0, k, MID + 22, v, k + 5, h2(k, 2) > .5 ? E.LIME2 : E.GRAN2); F.box(MID - 20, 0, -7, MID + 20, 3, 0, E.LIME2);
    lead(F, MID - 8, 95, 16, 16, 3, 4);

    // --- the tower ---
    for (const f of 'snew') {
      const G = T.wall(f, TX, Y, TZ, X1, TZ + 13), W = G.L, seen = f === 'e' ? 0 : EAVE * 4 + 8; if (f === 'e' || f === 's') weather(G, 0, W, TH * 4 - 2, seen, 9, () => TH * 4 - 2);
      G.box(-2, 133, -3, W + 2, 136, 0, E.LIME2); G.box(-3, 136, -4, W + 3, 137, 0, E.LIME3); for (const u of [0, W - 8]) { for (let v = 137; v < 170; v++) G.box(u, v, -1, u + 8, v + 1, 1, v % 11 === 0 ? E.LIME2 : E.LIME1); G.box(u - 1, 137, -2, u + 9, 141, 1, E.LIME2); if (f === 'e') blocks(G, u ? W - 9 : 0, u ? W : 9, 8, 132, u ? 1 : -1, [E.GRAN2, E.GRAN3, E.LIME2]); }
      const a0 = (W - 20) / 2, sp = 155, r = 10; for (let v = 140; v < sp + r + 4; v++) { const w = v < sp ? r : sqrt(max(0, r * r - (v - sp) ** 2)), q = v < sp ? r + 4 : sqrt(max(0, (r + 4) ** 2 - (v - sp) ** 2)); if (q > 0) G.box(round(W / 2 - q), v, -1, round(W / 2 + q), v + 1, 1, E.LIME1); if (w > 0) { G.box(round(W / 2 - w), v, -1, round(W / 2 + w), v + 1, 0, 0); G.box(round(W / 2 - w), v, 0, round(W / 2 + w), v + 1, 8, 0); } } G.box(a0 - 6, sp - 2, -2, a0, sp, 1, E.LIME2); G.box(a0 + 20, sp - 2, -2, a0 + 26, sp, 1, E.LIME2); G.box(a0 - 4, 138, -2, a0 + 24, 140, 1, E.LIME2);
      G.box(-1, 170, -2, W + 1, 173, 0, E.LIME2); G.box(-3, 173, -4, W + 3, 175, 0, E.LIME3);
    }
    T.turned(TX + 6.5, TZ + 6.5, Y + 43.75, Y + 47.5, t => 6.4 * (1 - t ** 2.4 * .62) - t * 1.6, (y, a) => n2(a * 4, y * .2) > .6 ? E.LICHO : y > 11 ? E.LIME2 : E.LIME3, 'square'); for (const x of [TX + 1.1, X1 - 1.1]) for (const z of [TZ + 1.1, TZ + 11.9]) T.turned(x, z, Y + 43.75, Y + 47.6, t => t < .12 ? 1.1 : t < .22 ? .6 : t < .5 ? .55 + sqrt(max(0, 1 - ((t - .4) / .2) ** 2)) * .5 : t < .58 ? .45 : max(.1, sqrt(max(0, 1 - ((t - .78) / .22) ** 2)) * .95), E.LIME2);
    // the bell of 1468 on its red beam
    T.turned(TX + 6.5, TZ + 6.5, Y + 35.8, Y + 38.6, t => t < .1 ? 1.75 : 1.5 - t * .6 - (t > .85 ? (t - .85) * 3 : 0), E.BELL); fine.box((TX + 1) * 4, (Y + 38) * 4 + 3, (TZ + 6) * 4, (X1 - 1) * 4, (Y + 39) * 4 + 2, (TZ + 7) * 4, M.DRED); fine.box((TX + 6) * 4, (Y + 39) * 4 + 2, (TZ + 6) * 4, (TX + 7) * 4, (Y + 40) * 4 + 1, (TZ + 7) * 4, M.DRED);

    // --- the side towards the yard, whose ground lies 8 small voxels higher ---
    const G = T.wall('e', X0, Y, Z0, X1, Z1); damp(G, 12, 144, 8); weather(G, 14, 62, 130, 60, 7, () => 128); blocks(G, 0, 11, 8, 98, -1, [E.GRAN2, E.GRAN3, E.LIME2]);
    for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) { const lobe = min(hypot(abs(a) - 2.6, b), hypot(a, abs(b) - 2.6)); if (lobe < 5) G.box(37 + a, 56 + b, lobe < 3 ? 0 : -1, 38 + a, 57 + b, lobe < 3 ? 2 : 1, lobe < 3 ? 0 : E.LIME2); if (lobe < 3) G.dot(37 + a, 56 + b, 2, abs(a) < 1 || abs(b) < 1 ? E.LIME2 : M.EYE); }
    for (const u of [82, 130]) { for (let v = 50; v < 80; v++) { G.box(u, v, 0, u + 4, v + 1, 2, 0); G.box(u, v, 2, u + 4, v + 1, 3, (v + u) % 5 < 1 ? M.IRON : (v >> 2) % 3 ? E.TILEG : E.OLDGREEN); } G.box(u + 1, 80, 0, u + 3, 81, 2, 0); G.box(u + 1, 80, 2, u + 3, 81, 3, E.TILEG); }
    portal(G, 106, 8, { half: [16, 12, 9], deep: [-3, 0, 2, 4], door: 30, spring: 34, wide: 19, shoulder: 34, tip: 58, cols: 1, side: 1 }, c);
    // the yard: brown sand trodden flat, dark where the rain stays
    for (let z = 9; z < 64; z++) for (let x = 88; x < 114; x++) { const i = I(x, z), y = gh[i]; if (lock[i] !== 1 || gm[i] !== M.PATH || fine.has(x, y - 1, z)) continue; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const X = x * 4 + a, Z = z * 4 + b, n = n2(X * .035, Z * .05 + 4) * .75 + n2(X * .17, Z * .17) * .25 + h2(X, Z) * .08; fine.box(X, y * 4 - 4, Z, X + 1, y * 4, Z + 1, n > .72 ? E.STAIN : n > .62 ? E.LICHO : h2(Z, X) > .9 ? M.PATHHI : M.PATH); } }
    // sacristy
    const A = T.wall('s', X1, Y + 2, 8, 106, 20), Q = A.L; damp(A, 0, Q, 0); damp(T.wall('e', X1, Y + 2, 8, 106, 20), 0, 48, 0); blocks(A, Q - 9, Q, 0, 38, 1, [E.GRAN3, E.GRAN2]); blocks(T.wall('e', X1, Y + 2, 8, 106, 20), 0, 7, 0, 38, -1, [E.GRAN3, E.GRAN2]);
    T.hole(A, 32, 0, 11, 23, { kind: 'flat', fw: 3, deep: 3, fill: M.DRED, bar: M.DREDD, bars: 9, frame: E.GRAN2, sill: 0 }); for (const u of [12, 55]) T.hole(A, u, 21, 6, 14, { kind: 'flat', fw: 2, deep: 4, fill: M.EYE, bar: 0, frame: E.GRAN2, sill: 0 });
    for (const [u, v, w, h, k] of [[32, 0, 11, 23, 3], [12, 21, 6, 14, 4], [55, 21, 6, 14, 4]]) { for (const q of [u - 1, u + w]) A.box(q, v, 1, q + 1, v + h + 1, k + 1, E.GRAN2); A.box(u, v + h, 1, u + w, v + h + 1, k + 1, E.GRAN2); if (v) A.box(u, v - 1, 1, u + w, v, k + 1, E.GRAN2); } // the stone goes round into the opening
    const tile = (u, v) => (u + v) % 3 === 0 ? E.OLDGREEN : (u + v) & 1 ? E.LIME2 : E.LICHO; for (let v = 27; v < 41; v++) A.dot(37, v, -1, tile(37, v)); for (let u = 33; u < 42; u++) for (const v of [36, 37]) A.dot(u, v, -1, tile(u, v)); for (let b = 0; b < 3; b++) for (let u = 34 + b; u < 41 - b; u++) A.dot(u, 27 + b, -1, tile(u, b)); for (const v of [38, 39, 40]) A.dot(38, v, -1, tile(38, v));
    for (let x = 88; x < 107; x++) fine.box(x * 4, (Y + 2) * 4, 80, x * 4 + 4, (Y + 2) * 4 + 1, 85, E.LIME2); // a row of flat stones along the walls
    for (let z = 20; z < 53; z++) fine.box(352, (Y + 2) * 4, z * 4, 357, (Y + 2) * 4 + 1, z * 4 + 4, z & 1 ? E.LIME2 : E.GRAN1);
  });

  // Rain: narrow dark runs from the ledges down, black where the water leaves the stone, olive further down, and each one as long as it likes. Between u = calm[0] and calm[1] there are few.
  function weather(F, u0, u1, top, bottom, seed, line, calm = [0, 0]) {
    for (let j = floor(u0 / 5); j * 5 < u1; j++) { if (h2(j, seed) < (j * 5 >= calm[0] && j * 5 < calm[1] ? .86 : .42)) continue; const c0 = floor(j * 5 + h2(j, seed + 1) * 4), wide = 1 + floor(h2(j, seed + 2) * 3.4), long = (.2 + h2(j, seed + 3) ** 1.5 * .75) * (top - bottom);
      for (let q = 0; q < wide; q++) { const u = c0 + q; if (u < u0 || u >= u1) continue; const core = wide < 3 || q > 0 && q < wide - 1, len = long * (core ? 1 : .4 + h2(u, seed) * .35), t = line(u); for (let v = t; v > max(bottom, t - len); v--) { if (F.at(u, v, 0) !== YEL) continue; const k = (t - v) / len; if (k > .7 && h2(u, v >> 1) < (k - .7) * 2.6) continue; F.dot(u, v, 0, core && k < .45 ? E.SOOT : k < .78 ? E.STAIN : E.MARIALO); } } }
    for (let u = u0; u < u1; u++) for (let v = line(u), n = 1 + h2(u >> 1, seed + 7) * 4; n > 0; v--) { if (F.at(u, v, 0) === YEL) { F.dot(u, v, 0, E.STAIN); n--; } else n -= .25; }
  }
  // Damp that climbs from the ground, highest where the water stands, and a few spots where the paint has gone.
  function damp(F, u0, u1, v0) { for (let u = u0; u < u1; u++) { const h = 2 + n2(u * .09, 5) * 10 + h2(u, 2) * 2.5; for (let v = v0; v < v0 + h; v++) if (F.at(u, v, 0) === YEL) { const k = (v - v0) / h; F.dot(u, v, 0, k < .4 ? (h2(u, v) > .3 ? E.SOOT : E.STAIN) : k < .75 ? E.STAIN : E.MARIALO); } for (let v = v0; v < 86; v++) if (F.at(u, v, 0) === YEL && n2(u * .05, v * .05 + 9) * .74 + n2(u * .21, v * .21) * .22 > .74) F.dot(u, v, 0, E.MARIALO); } }
  // Corner stones, long and short in turn; s: the side where their ends are ragged.
  function blocks(F, u0, u1, v0, v1, s, C) { for (let v = v0; v < v1; v++) { const k = floor((v - v0) / 6), cut = k & 1 ? 3 : 0, m = (v - v0) % 6 === 5 ? (C[0] === E.LIME1 ? E.LIME2 : M.MORTAR) : C[floor(h2(k, u0 + 3) * C.length)]; F.box(s < 0 ? u0 - 1 : u0 + cut, v, -1, s < 0 ? u1 - cut : u1 + 1, v + 1, 1, m); } }
  function scroll(F, u, v, r, s) { for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = hypot(a, b), w = atan2(b, a * s) / (2 * PI) + .5; if (d > r) continue; const line = d > r - 1.3 || abs(d - (r - 1.3) * (1 - w) * .8) < .75; F.box(u + a, v + b, line ? -2 : -1, u + a + 1, v + b + 1, 2, line ? E.LIME1 : E.LIME3); } }
  // A window of small panes in lead, set in stone, with a flat arch.
  function lead(F, u, v, w, h, fw, deep) { const rise = a => round(2.4 * (1 - ((a - w / 2 + .5) / (w / 2)) ** 2)); for (let a = -fw; a < w + fw; a++) { const t = h + rise(max(0, min(w - 1, a))); F.box(u + a, v - 2, -2, u + a + 1, v + t + fw, 0, h2(a, 3) > .7 ? E.LIME2 : E.LIME1); F.box(u + a, v - 2, 0, u + a + 1, v + t + fw, 1, h2(a, 3) > .7 ? E.LIME2 : E.LIME1); } for (let a = 0; a < w; a++) for (let b = 0; b < h + rise(a); b++) { F.box(u + a, v + b, -2, u + a + 1, v + b + 1, 0, 0); F.box(u + a, v + b, 0, u + a + 1, v + b + 1, deep, 0); F.dot(u + a, v + b, deep, (a + b) % 5 === 0 || (a - b + 50) % 5 === 0 ? M.IRON : [E.TILEG, E.TILEB, E.OLDGREEN, M.GLASSLIT][floor(h2((a + b) / 5 | 0, (a - b + 50) / 5 | 0) * 4)]); } }
}

// A pointed portal in the wall frame F, middle c, foot v0. half: half widths of the arches from outside in; deep: how far back each layer lies (below 0: in front of the wall); the stone body around is `wide` and ends in a hood.
function portal(F, c, v0, o, { h2 }) {
  const { half, deep, door, spring, wide, shoulder, tip, two, cols } = o, n = half.length, inner = half[n - 1];
  const arch = (h, v) => { if (v < spring) return h; const R = h * 1.3, d = R * R - (v - spring) ** 2; return d < 0 ? -1 : sqrt(d) - (R - h); }, hood = v => v < shoulder ? wide : v > tip ? -1 : o.side ? arch(half[0] + 3, min(v, tip)) : wide * (1 - ((v - shoulder) / (tip - shoulder)) ** 1.25), head = a => two ? [4, 4, 3, 3, 3, 2, 1, 0][min(7, floor(abs(a - inner / 2 - .5)))] : [5, 4, 3, 3, 3, 3, 2, 1, 0][min(8, floor(a))];
  for (let v = 0; v < tip + 2; v++) for (let a = 0; a <= wide + 2; a++) {
    const w = hood(v), edge = v >= shoulder && (o.side ? a > w - 2.4 : a > hood(v + 2.2)), top = v >= shoulder - 1; if (a > w + (v < 8 ? 1 : 0)) continue; let k = 0; while (k < n && a < arch(half[k], v)) k++; const d = deep[k], ragged = o.side && v < spring && a > half[0] - 1 && h2(floor(v / 5), 7) < (a - half[0]) * .28; if (ragged) continue;
    for (const u of [c + a, c - 1 - a]) {
      const stone = h2(floor((v + (k & 1) * 3) / 6) * 5 + k, floor(a / 9) + (u < c ? 9 : 0)) > .62 ? E.LIME2 : E.LIME1, joint = (v + (k & 1) * 3) % 6 === 0 && h2(a >> 2, v) > .3 ? E.LIME2 : stone;
      if (a < inner && v < door + head(a) && v >= (two ? 3 : 1)) { // the door: dark red, raised panels with a dark edge
        F.box(u, v0 + v, deep[0] - 2, u + 1, v0 + v + 1, 0, 0); F.box(u, v0 + v, 0, u + 1, v0 + v + 1, d + 2, 0); const x = two ? (a - 1) % (inner - 1) : a, x1 = two ? inner - 3 : inner - 2, y = (v - 4) % 11, field = v > 4 && x > 1 && x < x1 && y > 0 && y < 10, gem = abs(x - (1 + x1) / 2) / ((x1 - 1) / 2) + abs(y - 5) / 4.6; F.dot(u, v0 + v, d + 2, x < 1 || field && gem >= .8 ? M.DREDD : M.DRED); if (field && gem < .8) F.dot(u, v0 + v, d + 1, M.DRED); if (field && gem < .34) F.dot(u, v0 + v, d, M.DRED); continue; }
      const front = edge ? deep[0] - 2 : v < 8 && a > inner ? d - 2 : d; if (d > 0) F.box(u, v0 + v, 0, u + 1, v0 + v + 1, d, 0); if (front < 0) F.box(u, v0 + v, front, u + 1, v0 + v + 1, 0, edge ? E.LIME3 : joint); F.box(u, v0 + v, max(0, front), u + 1, v0 + v + 1, deep[n - 1] + 4, edge ? (h2(a, v) > .3 ? E.LIME3 : E.LIME2) : top && k === 0 && h2(a, v) > .93 ? E.LIME3 : v < 8 && v % 4 === 3 ? E.LIME2 : joint);
    }
  }
  if (two) for (const u of [c - 1]) { F.box(u, v0 + 3, deep[n] - 1, u + 2, v0 + door + 1, deep[n] + 2, M.STSTONE || E.STSTONE); F.box(u - 1, v0 + door - 3, deep[n] - 2, u + 3, v0 + door + 1, deep[n] + 2, E.LIME1); F.box(u - 1, v0 + 3, deep[n] - 2, u + 3, v0 + 7, deep[n] + 2, E.LIME1); }
  // thin round columns in the corners of the layers, with capitals, and a ledge over them
  for (let k = 0; k < cols; k++) for (const s of [-1, 1]) { const a = half[k] - 2, u = s > 0 ? c + a - 1 : c - a - 1, d = deep[k + 1] - 2; F.box(u, v0 + 8, d, u + 2, v0 + spring - 6, d + 2, E.STSTONE); F.box(u - 1, v0 + spring - 7, d - 1, u + 3, v0 + spring - 2, d + 2, E.LIME1); F.box(u - 1, v0 + spring - 5, d - 1, u + 3, v0 + spring - 4, d + 2, E.LIME2); F.box(u - 1, v0 + 6, d - 1, u + 3, v0 + 9, d + 2, E.LIME2); }
  for (let a = inner; a <= wide + 1; a++) { let k = 0; while (k < n && a < half[k]) k++; for (const u of [c + a, c - 1 - a]) F.box(u, v0 + spring - 2, deep[k] - 2, u + 1, v0 + spring, max(1, deep[k]), E.LIME3); }
}
