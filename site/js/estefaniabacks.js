// What one sees from above: the backs of the houses with their kitchens, verandas, pipes, cables and washing, the things on flat roofs, the yards behind, and the fronts on Rua Gomes de Amorim, the street on the other side of the row at the garden.
// After pictures from above and from the street, looked at in Google Maps. Which back has what is a guess, except for the row at the garden.
import { M } from './materials.js';
import { E } from './estefaniacolors.js';
import { seeded, windowAt, balcony, drain, antenna, lantern } from './facade.js';

const { max, min, floor, round, hypot } = Math, OPPOSITE = { n: 's', s: 'n', e: 'w', w: 'e' };
const CLOTH = [M.CLOTHR, M.CLOTHW, M.CLOTHB, M.CLOTHY, M.CLOTHW, M.TEAL, M.CLOTHW, M.ROSE], TILES = [M.TILE1, M.TILE2, M.TILE1, M.TILE3, M.TILE2, M.TILE4, M.TILE1, M.TILE5];

// ---------- small things on a wall. F is the wall, u runs along it, v goes up, all in small voxels ----------
function washing(F, a, b, V, R, k = -5) { for (const u of [a, b - 1]) F.box(u, V, k, u + 1, V + 1, 0, M.IRON); hang((u, v, U, v1, m) => F.box(u, v, k, U, v1, k + 1, m), a, b, V, R); }
// Clothes on a line from a to b. put(u, v, U, V, m) draws a box in the plane of the line.
function hang(put, a, b, V, R) { put(a, V, b, V + 1, M.MULLION); for (let u = a + 2; u < b - 4;) { const w = min(b - 2 - u, 3 + floor(R() * 6)), h = 6 + floor(R() * 7), m = CLOTH[floor(R() * 8)]; if (R() < .18) { u += w; continue; } if (w > 5 && R() < .5) { put(u, V - 4, u + w, V, m); put(u + 1, V - h, u + w - 1, V - 4, m); } else put(u, V - h, u + w, V, m); u += w + 1 + floor(R() * 2); } }
function cooler(F, u, v, k = -1) { F.box(u, v, k - 5, u + 11, v + 8, k, M.MULLION); for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) { const d = hypot(a - 3, b - 3); if (d < 3.6) F.dot(u + 1 + a, v + b, k - 5, d > 2.7 || a === 3 || b === 3 ? M.ZINC : M.SLATE); } for (const a of [1, 9]) F.box(u + a, v - 1, k - 5, u + a + 1, v, 0, M.IRON); F.box(u + 10, v + 8, -1, u + 11, v + 14, 0, M.CURTAIN); }
function dish(F, u, v) { F.box(u, v, -3, u + 1, v + 1, 0, M.IRON); for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) { const d = hypot(a, b); if (d < 4.4) F.dot(u + a, v + b, d > 2.6 ? -5 : -4, M.WHITE); } F.box(u, v - 3, -8, u + 1, v - 2, -4, M.ZINC); }
// One thin grey cable from a to b, fixed about every ten voxels, hanging down by one small voxel in between. Black, or two beside each other, it looked like a crack in the wall.
function cable(F, a, b, v, r) { const n = max(1, round((b - a) / (34 + r * 12))), w = (b - a) / n; for (let u = a; u < b; u++) { const t = (u - a) % w / w; F.dot(u, v - (t > .22 && t < .78 ? 1 : 0), -1, M.JOINT); } }
// Where the paint has come off, u and v are the middle.
function patch(c, F, U, V, r, m, wall) { for (let v = -r; v <= r; v++) for (let u = floor(-r * 1.5); u <= r * 1.5; u++) { const d = hypot(u / 1.5, v) / r + (c.n2((U + u) * .16 + 7, (V + v) * .16 + F.L) - .5) * 1.1; if (d < .72 && U + u >= 0 && U + u < F.L && F.at(U + u, V + v, 0) === wall) F.dot(U + u, V + v, 0, m); } }
// A veranda of glass that somebody built onto the wall, as at every second kitchen in Portugal.
function veranda(F, a, b, v, wall, R) {
  const D = 10; F.box(a, v - 2, -D, b, v + 10, 0, wall); F.box(a - 1, v - 3, -D - 1, b + 1, v - 1, 0, M.CAP); F.box(a, v + 10, -D, b, v + 28, 0, R() < .5 ? M.GLASSLIT : M.GLASS); F.box(a - 1, v + 28, -D - 2, b + 1, v + 29, 0, M.ZINC); F.box(a, v + 29, -D + 4, b, v + 30, 0, M.ZINC); for (const u of [a + 2, b - 4]) for (let k = 0; k < 5; k++) F.box(u, v - 3 - k, -8 + k * 2, u + 2, v - 2 - k, 0, M.CAP);
  for (const y of [v + 10, v + 20, v + 27]) F.box(a, y, -D - 1, b, y + 1, -D + 1, M.MULLION); for (let u = a; u < b; u += 6) { const e = min(u, b - 1); F.box(e, v + 10, -D - 1, e + 1, v + 28, -D + 1, M.MULLION); if (R() < .35 && u + 6 < b) F.box(u + 1, v + 11, -D, u + 6, v + 11 + floor(5 + R() * 12), -D + 1, M.CURTAIN); } for (const e of [a, b - 1]) { F.box(e, v + 10, -D, e + 1, v + 28, -D + 2, M.MULLION); F.box(e, v + 20, -D, e + 1, v + 21, 0, M.MULLION); }
}

// Does this side of a house look at a street or a square where people walk?
export function seen(c, h, g) { const L = g === 's' || g === 'n' ? h.w : h.d; let n = 0; for (const t of [.15, .5, .85]) { const q = floor(L * t), x = g === 'e' ? h.x + h.w + 1 : g === 'w' ? h.x - 2 : h.x + q, z = g === 's' ? h.z + h.d + 1 : g === 'n' ? h.z - 2 : h.z + q; if (c.inb(x, z)) { const l = c.lock[c.I(x, z)]; if (l && l < 7) n++; } } return n > 1; }

// ---------- the backs ----------
// Which side of a house looks where: the back into the yards, `street` into Rua Gomes de Amorim, the others beside a neighbour.
export function backs(c, T, h, o, s0, R) {
  const { x, z, w, d, y, fl, front } = h, X = x + w, Z = z + d, V = s0.V;
  for (const g of 'snew') if (g !== front) {
    const G = T.wall(g, x, y, z, X, Z), L = G.L, back = g === OPPOSITE[front], wall = back ? s0.back : s0.side, s = { R, frame: s0.frame, wall, shut: 0 }, used = [];
    const cell = (u, k) => { const q = floor(u / 4); return g === 's' ? [x + q, Z - 1 - k] : g === 'n' ? [X - 1 - q, z + k] : g === 'e' ? [X - 1 - k, Z - 1 - q] : [x + k, z + q]; }, air = (u, v, k) => { const [a, b] = cell(u, k), t = y + floor(v / 4); return !c.get(a, t, b); };
    const free = (a, v, b, t, deep = 1) => { if (a < 5 || b > L - 5 || t > V - 5) return false; for (const q of used) if (a < q[2] && b > q[0] && v < q[3] && t > q[1]) return false; for (let u = a; u < b + 3; u += 4) for (let q = v; q < t + 3; q += 4) for (let k = 1; k <= deep; k++) if (!air(min(u, b - 1), min(q, t - 1), -k)) return false; return true; }, take = (a, v, b, t, deep) => free(a, v, b, t, deep) && used.push([a - 1, v - 1, b + 1, t + 1]);
    const open = u => { const [a, b] = cell(u, -2); return !c.inb(a, b) || !(c.lock[c.I(a, b)] && c.lock[c.I(a, b)] < 7); }; // nobody walks below: here things may stand out from the wall
    G.box(0, 0, -1, L, 4, 0, E.GRAN2);
    if (o.street && back) { street(c, G, h, o, s, V, R); continue; }
    if (o.street && g === 'w') { blind(c, T, G, s, V, R, air); continue; }
    if (seen(c, h, g) || o.street || o.show === g) { // a side on a street is a second front
      const W = L - (o.corner && g === 'n' ? 28 : 0), n = max(1, round(W / 40)), trim = s0.trim; for (const u of W < L ? [0] : [0, L - 5]) G.box(u, 4, -1, u + 5, V - 5, 0, trim); for (let k = 1; k < fl; k++) G.box(0, k * 36 - 1, -1, L, k * 36 + 1, 0, trim); for (let k = 0; k < fl; k++) for (let a = 0; a < n; a++) { const m = round((a + .5) * W / n); if (!air(m, k * 36 + 20, -1)) continue; if (!k && o.ground === 'arches') { T.hole(G, m - 8, 1, 16, 21, { frame: E.STUCCO, fw: 3, deep: 5, bars: 21, bar: M.WOODD, sill: 0 }); G.box(m - 2, 29, -2, m + 2, 35, 0, trim); } else windowAt(G, { ...s, wall: s0.wall }, { u: round(m / 4 - 1.5), v: k * 9 + (k ? 2 : 3), w: 3, h: k ? 5 : 4, lit: R() < .6 }); }
      if (L > 60) drain(G, W - (W < L ? 5 : 10), V); continue;
    }
    T.streaks(G, wall === E.STUCCOD ? M.CAP : E.STUCCOD, floor(L * V / 1100), V * .3, V - 4, x * 7 + z); for (let n = 0; n < (back ? 2 : 3); n++) patch(c, G, floor(R() * L), floor(6 + R() * (V - 12)), 4 + floor(R() * 7), R() < .7 ? E.STUCCOD : M.CAP, wall);
    if (o.flats) { const q = max(1, floor(L / 40)); for (let k = 0; k < fl; k++) for (let a = 0; a < q; a++) { const u = round((a + .5) * L / q) - 7, v = k * 36 + 12; if (take(u - 2, v - 2, u + 16, v + 14)) T.hole(G, u, v, 14, 11, { kind: 'flat', frame: 0, sill: 1, deep: 2, bars: 12, bar: M.WOODD }); } if (take(L - 14, 6, L - 9, V - 6)) drain(G, L - 13, V); continue; }
    if (L > 34 && take(L - 11, 4, L - 6, V - 6)) drain(G, L - 10, V);
    const n = max(1, round(L / (back ? 38 : 50)));
    for (let k = o.ground === 'home' || back ? 0 : 1; k < fl; k++) for (let a = 0; a < n; a++) {
      const m = round((a + .5) * L / n + (R() - .5) * 6), v = k * 36, r = R(), far = open(m);
      if (back && k && far && r < .27 && take(m - 15, v - 8, m + 15, v + 31, 3)) veranda(G, m - 13, m + 13, v + 1, R() < .5 ? wall : E.STUCCO, R);
      else if (back && k && far && r < .47 && take(m - 14, v - 6, m + 14, v + 34, 3)) { const u = round(m / 4 - 1.5); windowAt(G, s, { u, v: k * 9 + 1, w: 3, h: 6, lit: R() < .6 }); balcony(G, s, u - 1, u + 3, k * 9 - .25, false); if (R() < .6) washing(G, m - 12, m + 12, v + 25, R, -9); }
      else if (r < .82 && take(m - 10, v + 9, m + 10, v + 31)) { windowAt(G, { ...s, shut: back && R() < .4 ? s0.shut : 0 }, { u: round(m / 4 - 1.5), v: k * 9 + 3, w: 3, h: 4, lit: R() < .55, plain: R() < .4 }); if (back && far && R() < .55 && air(m, v + 4, -2)) washing(G, max(6, m - 13), min(L - 6, m + 13), v + 7, R); }
      else if (take(m - 6, v + 14, m + 6, v + 28)) { T.hole(G, m - 4, v + 16, 8, 8, { kind: 'flat', frame: M.CAP, fw: 1, deep: 2, bars: 9 }); if (far && take(m + 7, v + 12, m + 11, V - 6)) { G.box(m + 8, v + 14, -2, m + 10, V - 5, 0, M.MULLION); G.box(m + 6, v + 13, -2, m + 10, v + 15, 0, M.MULLION); } }
      if (far && R() < (back ? .4 : .3)) { const u = m + (R() < .5 ? -24 : 13); if (take(u, v + 14, u + 11, v + 30, 2)) cooler(G, u, v + 16); }
    }
    if (open(L >> 1) && take(8, V - 20, 20, V - 8, 2)) dish(G, 14, V - 15);
    if (fl > 1) for (let a = 0, u = 0; u <= L; u++) { const ok = u < L && air(u, 34, -1) && !used.some(q => u >= q[0] && u < q[2] && 36 > q[1] && 31 < q[3]); if (!ok) { if (u - a > 9) { const r = R(); if (u - a > 30) cable(G, a, u, 34, r); } a = u + 1; } }
  }
}
// A front on Rua Gomes de Amorim: a door with its number, a window behind bars, shutters above, white pillars with joints at the corners, a white pipe, and the cables of the whole street along the band between the floors.
function street(c, F, h, o, s, V, R) {
  const L = F.L, W = E.STUCCO, n = 2, S = L / n, shut = M[o.street], ax = k => round((k + .5) * S / 4 - 1.5); s = { ...s, frame: E.GRAN2, shut };
  F.box(0, 0, -1, L, 10, 0, W); F.box(0, 10, -1, L, 11, 0, M.CAP); for (const v of [35, 71]) F.box(0, v, -1, L, v + 3, 0, W); for (const u of [0, L - 5]) for (let v = 11; v < V - 5; v++) F.box(u, v, -1, u + 5, v + 1, 0, v % 9 === 4 ? E.STUCCOD : W);
  for (let k = 0; k < h.fl; k++) for (let a = 0; a < n; a++) {
    const u = ax(a); if (k) { windowAt(F, s, { u, v: k * 9 + 2, w: 3, h: 5, lit: R() < .6 }); continue; }
    if (a === (o.door ^ 1)) { const q = u * 4; F.box(q - 3, 0, -1, q + 15, 34, 1, E.GRAN2); F.box(q, 1, -1, q + 12, 31, 0, 0); F.box(q, 1, 0, q + 12, 31, 2, 0); F.box(q, 1, 2, q + 12, 31, 3, shut); F.box(q + 1, 24, 2, q + 11, 30, 3, M.GLASSLIT); for (const v of [4, 14]) F.box(q + 2, v, 1, q + 10, v + 8, 2, shut); for (const v of [11, 13]) F.box(q + 3, v, 1, q + 9, v + 1, 2, M.ZINC); F.dot(q + 10, 12, 1, M.BRASS); F.box(q - 9, 25, -1, q - 5, 28, 0, M.AZB); F.box(q - 8, 26, -2, q - 6, 27, -1, M.AZW); lantern(F, q + 19, 24); }
    else { windowAt(F, s, { u, v: 3, w: 3, h: 5, lit: 1, closed: a === 0 && R() < .5 }); if (R() < .6) for (let q = 0; q < 12; q += 3) F.box(u * 4 + q, 12, -1, u * 4 + q + 1, 32, 0, M.IRON); }
  }
  F.box(L - 9, 2, -2, L - 7, V - 4, 0, M.MULLION); for (let v = 10; v < V - 8; v += 15) F.box(L - 10, v, -2, L - 6, v + 1, 0, M.CAP); cable(F, 0, L - 10, 36, R()); cable(F, L - 6, L, 36, R()); { const u = round(S) - 5; F.box(u, 0, -5, u + 10, 17, 0, E.PLASTG); F.box(u - 1, 17, -6, u + 11, 18, 0, M.CAP); F.box(u + 5, 1, -6, u + 6, 16, -5, M.ZINC); }
}
// The blank end of the row: cracks that somebody has filled, a window that is walled up, rust and cables.
function blind(c, T, F, s, V, R, air) {
  const L = F.L; if (!air(L >> 1, V >> 1, -1)) return; for (let n = 0; n < 5; n++) { let u = 8 + R() * (L - 16), v = 4 + R() * 12; const t = v + 16 + R() * 26; for (; v < t; v++) { u += (R() - .5) * 1.6; F.dot(round(max(1, min(L - 2, u))), floor(v), 0, n & 1 ? E.STUCCO : E.STUCCOD); } }
  { const u = floor(L * .62), v = 56; F.box(u - 1, v - 1, -1, u + 13, v + 21, 0, E.GRAN2); F.box(u, v, -1, u + 12, v + 20, 0, 0); F.box(u, v, 0, u + 12, v + 20, 1, 0); F.box(u, v, 1, u + 12, v + 20, 2, E.STUCCOD); F.box(u - 2, v - 2, -2, u + 14, v - 1, 0, M.CAP); } // walled up
  T.streaks(F, E.STUCCOD, 26, V * .35, V - 4, 11); for (let v = 0; v < V; v++) for (const [u, k] of [[0, 1], [L - 1, -1]]) { const w = floor(c.n2(v * .09, u + 3) * 7 - 2); for (let a = 0; a < w; a++) F.dot(u + a * k, v, 0, E.STUCCOD); } F.box(0, 26, -1, L, 27, 0, M.CAP); cable(F, 0, L, 47, R());
}

// ---------- flat roofs ----------
// Painted or grey, with seams, puddles and what a house needs: coolers, pipes, a hatch, an antenna.
export function deck(c, x0, z0, x1, z1, y, m, R, bare) {
  const f = c.fine, A = x0 * 4, B = z0 * 4, C = x1 * 4, D = z1 * 4, Y = y * 4, dark = m === E.CONC ? E.STUCCOD : m === M.TILE3 ? M.TILE5 : E.CONC, b = (a, v, q, A1, V, C1, k) => f.box(a, v, q, A1, V, C1, k);
  for (let x = A + 14; x < C - 6; x += 18) b(x, Y - 1, B, x + 1, Y, D, dark); for (let n = 0; n < 2 + (C - A) * (D - B) / 5200; n++) { const X = A + 8 + R() * (C - A - 16), Z = B + 8 + R() * (D - B - 16), r = 5 + R() * 9; for (let z = floor(Z - r); z <= Z + r; z++) for (let x = floor(X - r); x <= X + r; x++) if (x > A && z > B && x < C - 1 && z < D - 1 && hypot(x - X, z - Z) / r + (c.n2(x * .14, z * .14) - .5) < .7) b(x, Y - 1, z, x + 1, Y, z + 1, dark); }
  if (bare) return; const spot = (w, d) => [floor(A + 6 + R() * max(1, C - A - w - 12)), floor(B + 6 + R() * max(1, D - B - d - 12))], put = [], place = (w, d) => { for (let t = 0; t < 12; t++) { const [X, Z] = spot(w, d); if (!put.some(q => X < q[0] + q[2] + 4 && X + w + 4 > q[0] && Z < q[1] + q[3] + 4 && Z + d + 4 > q[1])) { put.push([X, Z, w, d]); return [X, Z]; } } };
  const big = place(20, 16); if (big && (C - A) * (D - B) > 9000) { const [X, Z] = big; b(X, Y, Z, X + 20, Y + 22, Z + 16, E.STUCCO); b(X - 1, Y + 22, Z - 1, X + 21, Y + 24, Z + 17, M.CAP); b(X + 5, Y, Z - 1, X + 13, Y + 18, Z, M.ZINC); antenna(c, X + 16, Y + 24, Z + 8, R); } else if (big) antenna(c, big[0], Y, big[1], R);
  for (let n = 0; n < 4; n++) { const q = place(12, 7); if (!q) break; const [X, Z] = q; b(X, Y + 1, Z, X + 11, Y + 10, Z + 6, M.MULLION); b(X, Y, Z + 1, X + 11, Y + 1, Z + 2, M.IRON); b(X, Y, Z + 4, X + 11, Y + 1, Z + 5, M.IRON); for (let a = 0; a < 7; a++) for (let d = 0; d < 7; d++) if (hypot(a - 3, d - 3) < 3.6) b(X + 1 + a, Y + 2 + d, Z - 1, X + 2 + a, Y + 3 + d, Z, a === 3 || d === 3 ? M.ZINC : M.SLATE); }
  for (let n = 0; n < 4; n++) { const q = place(3, 3); if (!q) break; const [X, Z] = q; b(X, Y, Z, X + 2, Y + 7, Z + 2, M.ZINC); b(X - 1, Y + 7, Z - 1, X + 3, Y + 8, Z + 3, M.CAP); } const sky = place(12, 12); if (sky) { const [X, Z] = sky; b(X, Y, Z, X + 12, Y + 2, Z + 12, M.MULLION); b(X + 1, Y + 2, Z + 1, X + 11, Y + 3, Z + 11, M.GLASSLIT); b(X + 3, Y + 3, Z + 3, X + 9, Y + 4, Z + 9, M.GLASSLIT); }
}
// A window in a roof of tiles (see tiles in facade.js): the side of the lower or the higher coordinate, at u along the ridge.
export function rooflight(c, h, y, type, slope, high, u) { const f = c.fine, gx = type === 'gx', Z0 = ((gx ? h.z : h.x) - 1) * 4, Z1 = ((gx ? h.z + h.d : h.x + h.w) + 1) * 4, U = (gx ? h.x : h.z) * 4 + u; for (let k = 10; k < 22; k++) for (let i = 0; i < 9; i++) { const S = y * 4 + 1 + floor(k * slope + .01), w = high ? Z1 - 1 - k : Z0 + k, e = i === 0 || i === 8 || k === 10 || k === 21, put = (v, m) => gx ? f.set(U + i, v, w, m) : f.set(w, v, U + i, m); put(S + 1, e ? M.ZINC : M.GLASSLIT); put(S + 2, e ? M.ZINC : 0); put(S + 3, 0); } }

// ---------- kitchens and yards behind a house ----------
// A low kitchen under a roof that leans on the house, and a yard with a wall around it. Nobody gets here, all of it is for the view from above.
export function yard(c, T, h, o, white, R) {
  const { front, y } = h, X = h.x + h.w, Z = h.z + h.d, side = OPPOSITE[front], along = side === 'e' || side === 'w' ? h.d : h.w, deep = o.yard ?? 13; if (!deep || !(side === 'e' || side === 'w')) return;
  const out = side === 'e' ? 1 : -1, x0 = side === 'e' ? X : h.x - 1, at = k => x0 + out * k, { I, inb, lock, gh, gf, gm, gs, set, col } = c, cells = [], street = (a, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const l = inb(a + u, z + v) && lock[I(a + u, z + v)]; return l && l < 7; }); let sum = 0; for (let k = 0; k < deep; k++) for (let z = h.z; z < Z; z++) if (inb(at(k), z) && !lock[I(at(k), z)] && !street(at(k), z)) { cells.push([at(k), z, k]); sum += gh[I(at(k), z)]; } if (cells.length < along * deep * .8) return;
  const Y = max(y - 4, min(y + 1, round(sum / cells.length))), ground = R() < .5 ? M.CALC : E.CONC, own = new Set(cells.map(q => I(q[0], q[1])));
  for (const [a, z, k] of cells) { const i = I(a, z), edge = k === deep - 1 || z === h.z || z === Z - 1, brick = k === deep - 1 && (h.z & 1), m = edge ? (brick ? M.TERRA : white) : (k > 4 && z > h.z + along * .55 ? M.EARTH : ground), t = edge ? Y + 5 : Y; col(a, z, Y, Y + 40, 0); for (let v = min(Y, gh[i]) - 3; v < t; v++) set(a, v, z, v < Y - 1 ? M.STONE2 : m); if (edge) set(a, t - 1, z, M.CAP); gh[i] = gf[i] = t; gm[i] = edge ? M.CAP : m; gs[i] = white; lock[i] = 7; }
  if (along > 17 && R() < .7) (c.fruit ||= []).push([at(deep - 4), h.z + round(along * .8), Y]);
  // the kitchen
  const n = min(along - 4, 9 + floor(R() * 5)), first = R() < .5, za = first ? h.z + 1 : Z - 1 - n, zb = za + n, dk = 7, a0 = min(at(0), at(dk - 1)), a1 = max(at(0), at(dk - 1)) + 1, top = max(Y, y) + 8; if (o.kitchen !== 0) for (let z = za; z < zb; z++) for (let x = a0; x < a1; x++) if (own.has(I(x, z))) for (let v = Y; v < top; v++) set(x, v, z, white);
  T.late(() => {
    const f = c.fine, G = T.wall(side, a0, Y, za, a1, zb), s = { R, frame: M.MULLION, wall: white, shut: 0 }, H = (top - Y) * 4;
    if (o.kitchen !== 0) {
      { const m = R() < .5 ? M.DGREEN : M.DWOOD; G.box(3, 0, -1, 15, 28, 0, M.MULLION); G.box(5, 1, -1, 13, 26, 0, 0); G.box(5, 1, 0, 13, 26, 1, 0); G.box(5, 1, 1, 13, 26, 2, m); G.box(6, 13, 1, 12, 24, 2, M.GLASSLIT); G.box(3, 0, -4, 15, 1, 0, M.STEP); } windowAt(G, s, { u: 5, v: 3, w: 3, h: 4, lit: 1 }); if (G.L > 42) { G.box(36, 0, -8, 41, 9, 0, E.STUCCOD); G.box(37, 7, -7, 40, 9, -1, M.CLOTHB); }
      const K = T.wall(side, h.x, 0, za, X, zb), D = dk * 4 + 3, q = top * 4; for (let k = 0; k < D; k++) { const v = q + floor((D - k) * .3), lip = k % 6 === 5 || k === D - 1; for (let u = -2; u < K.L + 2; u++) { const e = u + 2 & 3; K.box(u, v - 1, -1 - k, u + 1, v + (e === 0 ? 0 : e === 2 ? 2 : 1) + (lip && e ? 1 : 0), -k, e === 0 ? M.TILEU : TILES[((u + 2 >> 2) * 5 + floor(k / 6) * 3 + h.z) & 7]); } if (k < D - 3) K.box(0, q, -1 - k, K.L, v - 1, -k, white); } K.box(-2, q + floor(D * .3) + 1, -3, K.L + 2, q + floor(D * .3) + 3, 0, M.CAP); { const u = K.L - 7, v = q + 4; K.box(u, v, -16, u + 5, v + 15, -11, M.WHITE); K.box(u - 1, v + 15, -17, u + 6, v + 16, -10, M.CAP); K.box(u + 1, v + 16, -15, u + 4, v + 19, -12, M.TERRA); }
    }
    // the line with the washing, a bed with cabbages, a tub, a chair
    const l0 = first ? zb + 2 : h.z + 2, l1 = first ? Z - 3 : za - 2, lx = at(min(deep - 4, 8)); if (l1 - l0 > 4) { for (const z of [l0, l1]) T.turned(lx + .5, z + .5, Y, Y + 7, () => .22, M.ZINC); hang((u, v, U, V, m) => f.box(lx * 4 + 2, Y * 4 + v, l0 * 4 + u, lx * 4 + 3, Y * 4 + V, l0 * 4 + U, m), 2, (l1 - l0) * 4 + 2, 24, R); }
    for (const [a, z] of cells) if (gm[I(a, z)] === M.EARTH && (a + z) % 3 && !c.get(a, Y, z)) { const q = [M.BUSH2, M.LEAFHI, M.BUSH1][(a * 3 + z) % 3]; f.box(a * 4 + 1, Y * 4, z * 4 + 1, a * 4 + 3, Y * 4 + 2 + (a * z & 1), z * 4 + 3, q); f.box(a * 4, Y * 4 + 1, z * 4, a * 4 + 4, Y * 4 + 2, z * 4 + 4, q); }
    if (h.z & 1) for (const [a, z, k] of cells) if (k === deep - 1 && z > h.z && z < Z - 1) for (let v = Y; v < Y + 4; v++) { const X4 = a * 4, Z4 = z * 4; f.box(X4, v * 4 + 1, Z4 + 1, X4 + 4, v * 4 + 3, Z4 + 3, 0); } // bricks with holes
  });
}
