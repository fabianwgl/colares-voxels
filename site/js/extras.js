// What people and weather add to a house: tiled porch roofs, bands of colour, climbing plants, washing, skylights and roof terraces.
// Drawn after photographs of the houses in Azenhas do Mar. Works on the wall frames of facade.js.
import { M } from './materials.js';
import { seeded, wallFrame, azulejo } from './facade.js';

const TILES = [M.TILE1, M.TILE2, M.TILE1, M.TILE3, M.TILE2, M.TILE4, M.TILE1, M.TILE5], CLOTH = [M.CLOTHR, M.CLOTHW, M.CLOTHB, M.CLOTHY, M.MULLION, M.TEAL, M.CLOTHW, M.ROSE], LEAF = [M.BUSH1, M.BUSH2, M.BUSH2, M.LEAFHI];
const BLOOM = [[M.BOUGAIN, M.BOUGHI], [M.BOUGAIN, M.BOUGHI], [M.FWHITE, M.FWHITE], [M.FLILAC, M.FLILAC], [M.FRED, M.FRED], null];

// A small tiled roof on wooden brackets, sloping down and away from the wall.
function lean(F, a, b, V, deep, R) {
  for (let k = 0; k < deep; k++) { const h = V + (deep - k >> 1), lip = k % 5 === 4 || k === deep - 1; for (let u = a; u < b; u++) { const g = u - a & 3, id = u - a >> 2, m = g === 0 ? M.TILEU : TILES[(id * 5 + (k / 5 | 0) * 3 + a) & 7]; F.box(u, h - 1, -1 - k, u + 1, h + (g === 0 ? 0 : g === 2 ? 2 : 1) + (lip && g ? 1 : 0), -k, m); } F.box(a + 1, h - 2, -1 - k, b - 1, h - 1, -k, M.EAVE); }
  F.box(a, V + (deep >> 1) + 1, -2, b, V + (deep >> 1) + 3, 0, M.CAP);
  for (const u of [a + 2, b - 4]) { F.box(u, V - 8, -2, u + 2, V + 2, 0, M.WOODD); for (let j = 0; j < 6; j++) F.box(u, V - 7 + j, -2 - j, u + 2, V - 5 + j, -1 - j, M.WOOD); F.box(u, V - 1, -deep + 1, u + 2, V, 0, M.WOODD); }
}
// A plant that starts at the foot of the wall and leaves windows and doors free.
function climber(F, u0, top, free, R) {
  const ph = R() * 6, drift = (R() - .5) * .25, bl = BLOOM[R() * BLOOM.length | 0], wide = 7 + R() * 9, much = .22 + R() * .3;
  for (let v = 0; v < top; v++) {
    const c = u0 + Math.sin(v * .1 + ph) * 3 + drift * v, half = (v < 7 ? 1 : Math.min(wide, 1.5 + (v - 6) * .34)) * Math.min(1, (top - v) / 9) * (.75 + .5 * Math.abs(Math.sin(v * .23 + ph * 2)));
    if (v < top * .7 && free(Math.round(c), v)) F.box(Math.round(c), v, -1, Math.round(c) + 1, v + 1, 0, M.WOODD);
    for (let u = Math.floor(c - half); u <= c + half; u++) { const e = Math.abs(u - c) / (half + .3); if (R() < e * e * .7 + .03 || !free(u, v)) continue; const t = 1 + (e < .8 ? 1 : 0) + (R() < .45 ? 1 : 0); for (let k = 0; k < t; k++) F.dot(u, v, -1 - k, k === t - 1 && bl && v > 8 && R() < much ? bl[R() * 2 | 0] : k === 0 && t > 1 ? M.BUSH1 : LEAF[R() * 4 | 0]); }
  }
}
function washing(F, a, b, V, R) {
  F.box(a, V, -5, b, V + 1, -4, M.MULLION); for (const u of [a, b - 1]) F.box(u, V, -5, u + 1, V + 1, 0, M.IRON);
  for (let u = a + 2; u < b - 5;) { const w = Math.min(b - 2 - u, 3 + (R() * 5 | 0)), h = 5 + (R() * 7 | 0), m = CLOTH[R() * 8 | 0], shirt = w > 5 && R() < .5; if (shirt) { F.box(u, V - 4, -5, u + w, V, -4, m); F.box(u + 1, V - h, -5, u + w - 1, V - 4, -4, m); } else { F.box(u, V - h, -5, u + w, V, -4, m); if (R() < .4) F.box(u, V - h + 2, -5, u + w, V - h + 3, -4, M.CLOTHW); } F.dot(u + 1, V + 1, -5, M.WOOD); F.dot(u + w - 2, V + 1, -5, M.WOOD); u += w + 1 + (R() * 3 | 0); }
}
// A flat roof is a place to sit: a pergola with a vine, chairs, pots and a railing.
function terrace(fine, x0, z0, x1, z1, y, R) {
  const X0 = x0 * 4 + 5, Z0 = z0 * 4 + 5, X1 = x1 * 4 - 5, Z1 = z1 * 4 - 5, Y = y * 4, b = (a, v, c, A, V, C, m) => fine.box(a, v, c, A, V, C, m), half = Math.round((X1 - X0) * (.42 + R() * .16)), west = R() < .5, A = west ? X0 + 2 : X1 - half - 2, B = A + half;
  for (const x of [A, B - 2]) for (const z of [Z0 + 2, Z1 - 4]) b(x, Y, z, x + 2, Y + 27, z + 2, M.WOOD);
  for (const z of [Z0 + 2, Z1 - 4]) b(A - 2, Y + 27, z, B + 2, Y + 29, z + 2, M.WOODD); for (let x = A; x < B; x += 5) b(x, Y + 29, Z0, x + 1, Y + 30, Z1, M.WOOD);
  for (let z = Z0; z < Z1; z++) for (let x = A - 1; x < B + 1; x++) { const n = Math.sin(x * .31 + z * .17) + Math.sin(z * .27 - x * .11) + R() * 1.6; if (n > .9) { b(x, Y + 30, z, x + 1, Y + 31 + (R() < .3 ? 1 : 0), z + 1, LEAF[R() * 4 | 0]); if (R() < .1) for (let q = 1 + R() * 4 | 0; q > 0; q--) b(x, Y + 30 - q, z, x + 1, Y + 31 - q, z + 1, q === 1 ? M.PLUM : M.VINE); } }
  const cx = A + B >> 1, cz = Z0 + Z1 >> 1; b(cx - 5, Y + 9, cz - 5, cx + 5, Y + 10, cz + 5, M.WOOD); b(cx - 1, Y, cz - 1, cx + 1, Y + 9, cz + 1, M.WOODD); for (const s of [-1, 1]) { const x = cx + s * 9; b(x - 3, Y + 5, cz - 3, x + 3, Y + 6, cz + 3, M.CLOTHB); for (const p of [-3, 2]) for (const q of [-3, 2]) b(x + p, Y, cz + q, x + p + 1, Y + 5, cz + q + 1, M.WOODD); const e = s > 0 ? x + 2 : x - 3; b(e, Y + 6, cz - 3, e + 1, Y + 13, cz + 3, M.CLOTHB); }
  for (let x = west ? B + 5 : X0 + 3; x < (west ? X1 : A) - 7; x += 9 + (R() * 6 | 0)) { const z = R() < .5 ? Z0 + 1 : Z1 - 6, m = R() < .7 ? M.TERRA : M.BLUE; b(x, Y, z, x + 5, Y + 5, z + 5, m); for (let q = 0; q < 46; q++) { const a = x - 1 + (R() * 7 | 0), c = z - 1 + (R() * 7 | 0), v = Y + 5 + (R() * R() * 9 | 0); b(a, v, c, a + 1, v + 1, c + 1, R() < .16 ? M.FRED : LEAF[R() * 4 | 0]); } }
  const T = Y + 9; for (const [a, c, A1, C1] of [[X0 - 4, Z0 - 4, X1 + 4, Z0 - 3], [X0 - 4, Z1 + 3, X1 + 4, Z1 + 4], [X0 - 4, Z0 - 4, X0 - 3, Z1 + 4], [X1 + 3, Z0 - 4, X1 + 4, Z1 + 4]]) { b(a, T + 5, c, A1, T + 6, C1, M.MULLION); for (let x = a; x < A1; x += A1 - a > 1 ? 4 : 1) for (let z = c; z < C1; z += C1 - c > 1 ? 4 : 1) b(x, T, z, x + 1, T + 5, z + 1, M.MULLION); }
}

export function enrich(c, h) {
  const { fine, get } = c, { x0, z0, x1, z1, y, hh, parts, chims, o, wall } = h, R = seeded(x0 * 3571 + z0 * 8161 + 5), T = hh * 4, type = o.roof || 'gx', trim = o.trim ? M[o.trim] : 0, front = o.front || 's', tall = hh > 15, faces = {}, F = f => faces[f] ||= wallFrame(fine, f, x0, y, z0, x1, z1);
  const at = (f, u, v, k) => f === 's' ? get(x0 + u, y + v, z1 - 1 - k) : f === 'n' ? get(x1 - 1 - u, y + v, z0 + k) : f === 'e' ? get(x1 - 1 - k, y + v, z1 - 1 - u) : get(x0 + k, y + v, z0 + u);
  const holes = { s: [], n: [], e: [], w: [] }; for (const d of parts) if (d.t === 'win') { const g = o.shut ? d.w * 2 + 4 : 5; holes[d.f].push([d.u * 4 - g, d.v * 4 - 5, (d.u + d.w) * 4 + g, (d.v + d.h) * 4 + 5]); } else if (d.t === 'door') holes[d.f].push([d.u * 4 - 16, 0, d.u * 4 + 28, 37]); else holes[d.f].push([d.u0 * 4 - 2, d.v * 4 - 6, d.u1 * 4 + 6, d.v * 4 + 34]);
  const free = f => (u, v) => { if (u < 0 || u >= F(f).L) return false; for (const q of holes[f]) if (u >= q[0] && u < q[2] && v >= q[1] && v < q[3]) return false; return true; };
  const gaps = (f, v0, v1, k = -1) => { const L = F(f).L, r = []; let a = -1; for (let u = 0; u <= L; u++) { let ok = u < L; if (ok) for (const q of holes[f]) if (u >= q[0] && u < q[2] && v1 > q[1] && v0 < q[3]) { ok = false; break; } if (ok && k) for (let j = -1; j >= k && ok; j--) for (let v = v0 >> 2; v <= v1 >> 2; v++) if (at(f, u >> 2, v, j)) { ok = false; break; } if (ok && a < 0) a = u; else if (!ok && a >= 0) { r.push([a, u]); a = -1; } } return r.sort((p, q) => q[1] - q[0] - p[1] + p[0]); };
  const sides = 'snew'.replace(front, '');
  // corners painted in the colour of the plinth, a band between the floors
  if (trim && !o.pil && R() < .6) for (const f of 'snew') { const L = F(f).L; F(f).box(-1, 9, -1, 6, T - 5, 1, trim); F(f).box(L - 6, 9, -1, L + 1, T - 5, 1, trim); }
  if (tall && R() < .75) { const m = trim || (R() < .5 ? M.CAP : M.STONEF); for (const f of 'snew') for (const [a, b] of gaps(f, 36, 39, 0)) { const A = a ? a : -1, B = b === F(f).L ? b + 1 : b; F(f).box(A, 36, -1, B, 38, 0, m); F(f).box(A, 38, -2, B, 39, 0, wall === M.WHITE ? M.MULLION : M.EAVE); } }
  // porch roofs
  const door = parts.find(d => d.t === 'door'); if (door && hh > 12 && !o.balc && R() < .7 && !at(door.f, door.u + 1, 9, -2)) lean(F(door.f), Math.max(0, door.u * 4 - 8), Math.min(F(door.f).L, door.u * 4 + 24), 37, 11, R);
  if (tall && R() < .5) for (const f of sides) { const g = gaps(f, 35, 45, -3)[0]; if (g && g[1] - g[0] > 30) { const w = 28 + (R() * 3 | 0) * 4, a = g[0] + ((g[1] - g[0] - w) * R() | 0); if (a >= g[0]) { lean(F(f), a, a + w, 37, 9, R); holes[f].push([a, 28, a + w, 46]); } break; } }
  // round window, vent or painted tile in the gable
  if (type === 'gx' || type === 'gz') for (const f of type === 'gx' ? 'ew' : 'sn') { const L = F(f).L, rise = Math.floor(L / 8 * (o.slope || .5)) * 4, u = L >> 1; if (rise < 11 || at(f, u >> 2, hh, -1) || R() > .75) continue; const k = R(), V = T + 2;
    if (k < .55) { const ring = trim || M.FRAME, cross = R() < .5; for (let a = -6; a < 6; a++) for (let b = -6; b < 6; b++) { const d = Math.hypot(a + .5, b + .5); if (d > 5.6) continue; if (d > 3.8) F(f).dot(u + a, V + b, -1, ring); else { F(f).box(u + a, V + b, 0, u + a + 1, V + b + 1, 2, 0); F(f).dot(u + a, V + b, cross && (a === 0 || b === 0) ? 1 : 2, a === 0 || b === 0 ? M.MULLION : M.GLASS); } } }
    else if (k < .8) { for (let b = 0; b < 8; b++) F(f).box(u - 4, V - 4 + b, 0, u + 4, V - 3 + b, 1, b & 1 ? M.WHITE : M.SLATE); F(f).box(u - 5, V - 5, -1, u + 5, V - 4, 0, M.CAP); } else azulejo(F(f), u - 4, V - 5, -1, R() * 4 | 0); }
  // plants up the wall
  for (let n = R() < .55 ? 1 + (R() < .3 ? 1 : 0) : 0; n > 0; n--) { const f = R() < .45 ? front : sides[R() * 3 | 0]; for (let t = 0; t < 8; t++) { const u = 4 + R() * (F(f).L - 8) | 0; if (!free(f)(u, 2) || !free(f)(u + 2, 12) || at(f, u >> 2, 1, -1) || at(f, u >> 2, 4, -1)) continue; climber(F(f), u, T - 8 - (R() * T * .35 | 0), free(f), R); break; } }
  // washing
  if (R() < .34) for (const f of sides) { const V = tall && R() < .6 ? 44 : 32, g = gaps(f, V - 12, V + 2, -2)[0]; if (!g || g[1] - g[0] < 22) continue; const w = Math.min(g[1] - g[0] - 2, 24 + (R() * 18 | 0)), a = g[0] + 1 + ((g[1] - g[0] - 2 - w) * R() | 0); washing(F(f), a, a + w, V, R); break; }
  // rain marks under the sills, vents, the electricity box
  for (const d of parts) if (d.t === 'win' && R() < .6) for (let q = 1 + R() * 3 | 0; q > 0; q--) { const u = d.u * 4 - 2 + (R() * (d.w * 4 + 4) | 0), l = 3 + (R() * 8 | 0); F(d.f).box(u, d.v * 4 - 3 - l, 0, u + 1, d.v * 4 - 3, 1, M.PLAST); }
  if (R() < .6) { const f = sides[R() * 3 | 0], g = gaps(f, 12, 24, 0)[0]; if (g && g[1] - g[0] > 9) { const u = g[0] + 2 + (R() * (g[1] - g[0] - 9) | 0); F(f).box(u, 13, -1, u + 6, 22, 0, M.ZINC); F(f).box(u + 1, 14, -2, u + 5, 21, -1, M.CURTAIN); F(f).dot(u + 4, 17, -2, M.SLATE); F(f).box(u + 2, 22, -1, u + 3, 30, 0, M.ZINC); } }
  // a window in the roof
  if ((type === 'gx' || type === 'gz') && R() < .4) { const gx = type === 'gx', X0 = (gx ? x0 : z0) * 4, L = (gx ? x1 - x0 : z1 - z0) * 4, Z0 = ((gx ? z0 : x0) - 1) * 4, Z1 = ((gx ? z1 : x1) + 1) * 4, near = R() < .5, u = X0 + 12 + (R() * (L - 34) | 0), s = o.slope || .5;
    if (Z1 - Z0 > 52 && !chims.some(q => Math.abs((gx ? q.x : q.z) * 4 + 6 - u - 5) < 16)) for (let k = 9; k < 21; k++) for (let i = 0; i < 10; i++) { const S = y * 4 + T + 1 + Math.floor(k * s + .01), w = near ? Z0 + k : Z1 - 1 - k, e = i === 0 || i === 9 || k === 9 || k === 20, put = (v, m) => gx ? fine.set(u + i, v, w, m) : fine.set(w, v, u + i, m); put(S + 1, e ? M.ZINC : M.GLASSLIT); put(S + 2, e ? M.ZINC : 0); put(S + 3, 0); } }
  if (type === 'flat' && x1 - x0 > 13 && z1 - z0 > 11 && !o.bare) terrace(fine, x0, z0, x1, z1, y + hh, R);
}
