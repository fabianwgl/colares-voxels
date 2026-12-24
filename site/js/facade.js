// House detail in small voxels: windows, shutters, doors, cornices, balconies, tiled roofs, chimneys.
// Each function works on one wall in its own frame: U runs along the wall, V goes up, K goes into it (below zero is outside).
import { M } from './materials.js';

export const seeded = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = (a, b, c = 0) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
const DARK = { [M.SHUT]: M.SHUTD, [M.SHUTG]: M.SHUTGD, [M.DRED]: M.DREDD, [M.DBLUE]: M.SHUTD, [M.DGREEN]: M.SHUTGD, [M.DWOOD]: M.WOODD, [M.WOOD]: M.WOODD };
const LEAVES = [M.BUSH1, M.BUSH2, M.BUSH2, M.LEAFHI], BLOOM = [M.FRED, M.FPINK, M.FWHITE, M.FLILAC, M.FYELLOW, M.BOUGHI];

// One wall of a box given in world voxels. soft leaves solid neighbours alone, so trims never cut into the ground.
export function wallFrame(fine, f, x0, y, z0, x1, z1) {
  const X0 = x0 * 4, X1 = x1 * 4, Y = y * 4, Z0 = z0 * 4, Z1 = z1 * 4, L = f === 's' || f === 'n' ? X1 - X0 : Z1 - Z0;
  const box = f === 's' ? (a, b, k, A, B, K, m) => fine.box(X0 + a, Y + b, Z1 - K, X0 + A, Y + B, Z1 - k, m, k < 0)
    : f === 'n' ? (a, b, k, A, B, K, m) => fine.box(X1 - A, Y + b, Z0 + k, X1 - a, Y + B, Z0 + K, m, k < 0)
    : f === 'e' ? (a, b, k, A, B, K, m) => fine.box(X1 - K, Y + b, Z1 - A, X1 - k, Y + B, Z1 - a, m, k < 0)
    : (a, b, k, A, B, K, m) => fine.box(X0 + k, Y + b, Z0 + a, X0 + K, Y + B, Z0 + A, m, k < 0);
  const at = (u, v, k) => f === 's' ? fine.get(X0 + u, Y + v, Z1 - 1 - k) : f === 'n' ? fine.get(X1 - 1 - u, Y + v, Z0 + k) : f === 'e' ? fine.get(X1 - 1 - k, Y + v, Z1 - 1 - u) : fine.get(X0 + k, Y + v, Z0 + u);
  return { L, f, at, box, dot: (u, v, k, m) => box(u, v, k, u + 1, v + 1, k + 1, m) };
}

// ---------- openings ----------
const leaf = (F, u0, v0, u1, v1, k, m) => { // a louvred shutter, two voxels thick
  const d = DARK[m] || M.WOODD, mid = (v0 + v1) >> 1; F.box(u0, v0, k + 1, u1, v1, k + 2, d);
  for (let v = v0; v < v1; v++) if (v === v0 || v === v1 - 1 || v === mid) F.box(u0, v, k, u1, v + 1, k + 1, m); else { F.dot(u0, v, k, m); F.dot(u1 - 1, v, k, m); if ((v - v0) % 2 === 0) F.box(u0 + 1, v, k, u1 - 1, v + 1, k + 1, m); }
};
export const flowers = (F, u0, u1, v, k, R, w = 3, wood) => { // a planter with leaves spilling over the edge
  const pot = wood ? M.WOOD : M.TERRA, b1 = BLOOM[R() * BLOOM.length | 0], b2 = R() < .5 ? b1 : BLOOM[R() * BLOOM.length | 0]; F.box(u0, v, k - w, u1, v + 3, k, pot); F.box(u0 + 1, v + 2, k - w + 1, u1 - 1, v + 3, k - 1, M.EARTH);
  for (let u = u0; u < u1; u++) for (let q = 0; q < w; q++) { const h = 1 + R() * 3 | 0; for (let t = 0; t < h; t++) F.dot(u, v + 3 + t, k - 1 - q, LEAVES[R() * 4 | 0]); if (R() < .42) F.dot(u, v + 3 + h, k - 1 - q, R() < .7 ? b1 : b2); }
  for (let u = u0; u < u1; u++) if (R() < .5) { const h = 1 + R() * 4 | 0; for (let t = 0; t < h; t++) F.dot(u, v + 2 - t, k - w - 1, t === h - 1 && R() < .5 ? b1 : LEAVES[R() * 4 | 0]); }
};
const sash = (F, A, B, C, D, lit, R, low) => { // white casement with small panes, glass behind, curtains now and then
  const w = C - A, wood = M.MULLION, mid = A + (w >> 1); F.box(A, B, 3, C, D, 4, lit ? M.GLASSLIT : M.GLASS);
  if (R() < .6) for (let v = B + 1; v < D - 1; v++) { const s = v > D - 5 ? 2 : 1; F.box(A + 1, v, 3, A + 1 + s, v + 1, 4, M.CURTAIN); F.box(C - 1 - s, v, 3, C - 1, v + 1, 4, M.CURTAIN); }
  F.box(A, B, 2, C, B + 1, 3, wood); F.box(A, D - 1, 2, C, D, 3, wood); F.box(A, B, 2, A + 1, D, 3, wood); F.box(C - 1, B, 2, C, D, 3, wood); F.box(mid - 1, B, 2, mid + 1, D, 3, wood);
  if (low) { F.box(A, B, 2, C, B + low, 3, wood); F.box(A + 2, B + 2, 2, mid - 2, B + low - 2, 3, M.FRAME); F.box(mid + 2, B + 2, 2, C - 2, B + low - 2, 3, M.FRAME); }
  for (let v = B + (low || 0) + 5; v < D - 3; v += 5) F.box(A, v, 2, C, v + 1, 3, wood);
};
export function windowAt(F, s, w) {
  const A = w.u * 4, B = w.v * 4, C = A + w.w * 4, D = B + w.h * 4, R = s.R, fr = w.plain ? 0 : s.frame, stone = fr === M.FRAME || fr === M.STONEF || !fr; F.box(A - 4, B - 4, 0, C + 4, D + 4, 4, s.wall);
  if (fr) { F.box(A - 2, B - 1, -1, C + 2, D + 2, 2, fr); if (stone) F.box(A - 3, D + 2, -2, C + 3, D + 3, 0, fr); }
  F.box(A, B, -1, C, D, 4, 0); F.box(A - 3, B - 2, -3, C + 3, B - 1, 0, M.CAP); F.box(A - 2, B - 1, -2, C + 2, B, 2, M.CAP); F.box(A - 2, B - 3, -1, C + 2, B - 2, 0, M.CAP);
  const shut = s.shut, mid = A + (C - A >> 1), room = A >= 9 && C <= F.L - 9;
  if (shut && (w.closed ?? R() < .24)) { F.box(A, B, 2, C, D, 4, M.SLATE); leaf(F, A, B, mid, D, 0, shut); leaf(F, mid, B, C, D, 0, shut); return; }
  sash(F, A, B, C, D, w.lit, R, w.h > 6 ? 8 : 0); if (shut && room && w.w > 2) { const L = (C - A >> 1); leaf(F, A - 2 - L, B, A - 2, D, -2, shut); leaf(F, C + 2, B, C + 2 + L, D, -2, shut); }
  if (w.box) flowers(F, A - 1, C + 1, B, -1, R, 3, R() < .4);
}
const MOTIF = ['..BBBB...BLLLLB.BLWWWWLBBWWBBWWBBWWBBWWBBLWWWWLB.BLLLLB...BBBB..', '........B......BLB..BBL.WLBBYBBL.WLBBBBLLWWLLB.LB..WB..B........', 'WWWBWWWWWWBBWWWWWBBBWLWWBBBBWLLWWWWBWWWWBBBBBBBBWBYBYBBWLLWLLWLL', 'WWWYYWWWWYBBBBYWWBLWWLBWYBWYYWBYYBWYYWBYWBLWWLBWWYBBBBYWWWWYYWWW'];
const TONE = { B: M.AZB, L: M.AZL, W: M.AZW, Y: M.AZY, '.': M.AZW };
export const azulejo = (F, u, v, k, n) => { F.box(u - 1, v - 1, k, u + 9, v + 9, k + 1, M.AZB); for (let i = 0; i < 64; i++) F.dot(u + (i & 7), v + 7 - (i >> 3), k, TONE[MOTIF[n & 3][i]]); };
export const lantern = (F, u, v, k = 0) => { F.box(u, v + 6, k - 4, u + 1, v + 7, k, M.IRON); F.box(u, v + 4, k - 1, u + 1, v + 9, k, M.IRON); F.dot(u, v + 5, k - 2, M.IRON); F.box(u - 1, v, k - 5, u + 2, v + 5, k - 2, M.LAMP); for (const a of [-1, 1]) for (const b of [-5, -3]) F.box(u + a, v, k + b, u + a + 1, v + 5, k + b + 1, M.IRON); F.box(u - 1, v, k - 5, u + 2, v + 1, k - 2, M.IRON); F.box(u - 1, v + 5, k - 5, u + 2, v + 6, k - 2, M.IRON); };
export function doorAt(F, s, d) {
  const A = d.u * 4, C = A + 16, H = (d.h || 8) * 4, R = s.R, m = d.m, dk = DARK[m] || M.WOODD, fr = s.frame || M.FRAME; F.box(A - 4, 0, 0, C + 4, H + 4, 4, s.wall); F.box(A - 3, 0, -1, C + 3, H + 3, 2, fr); F.box(A - 4, H + 3, -2, C + 4, H + 4, 0, fr); F.box(A - 3, 0, -2, C + 3, 5, 0, fr); F.box(A + 7, H, -2, A + 9, H + 3, 0, fr);
  F.box(A, 0, -2, C, H, 4, 0); F.box(A, 0, 0, C, 1, 4, M.CAP); F.box(A - 3, 0, -5, C + 3, 2, 0, M.STEP); F.box(A - 3, 1, -5, C + 3, 2, -4, M.CAP); F.box(A, 1, 3, C, H, 4, dk);
  F.box(A, 1, 2, A + 1, H, 3, m); F.box(C - 1, 1, 2, C, H, 3, m); F.box(A, H - 1, 2, C, H, 3, m); F.box(A, 24, 2, C, 26, 3, m); if (H > 28) F.box(A, 26, 3, C, H - 1, 4, M.GLASSLIT); for (const u of [5, 10]) F.box(A + u, 26, 2, A + u + 1, H - 1, 3, m);
  const style = R() * 3 | 0; for (const u of [1, 8]) { const a = A + u, b = a + 7; F.box(a, 1, 2, a + 1, 24, 3, m); F.box(b - 2, 1, 2, b - 1, 24, 3, m); for (const v of [1, 11, 22]) F.box(a, v, 2, b - 1, v + 2, 3, m); if (style === 0) { F.box(a + 2, 5, 2, b - 3, 9, 3, m); F.box(a + 2, 15, 2, b - 3, 20, 3, m); } else if (style === 1) for (let v = 4; v < 22; v += 2) F.box(a + 1, v, 2, b - 2, v + 1, 3, m); else { F.box(a + 1, 13, 3, b - 2, 22, 4, M.GLASSLIT); F.box(a + 3, 13, 2, a + 4, 22, 3, m); F.box(a, 17, 2, b - 1, 18, 3, m); } }
  F.dot(A + 9, 12, 1, M.BRASS); F.dot(A + 9, 13, 1, M.BRASS); F.dot(A + 5, 18, 1, M.BRASS); F.dot(A + 5, 17, 1, M.BRASS);
  if (C + 14 < F.L) lantern(F, C + 6, 23); if (R() < .55 && A > 14) azulejo(F, A - 14, 18, -1, R() * 4 | 0); else if (A > 9) { F.box(A - 9, 21, -1, A - 5, 25, 0, M.AZB); F.box(A - 8, 22, -1, A - 6, 24, 0, M.AZW); }
}
export function balcony(F, s, u0, u1, v, iron = true) {
  const A = u0 * 4, C = u1 * 4 + 4, V = v * 4, R = s.R; F.box(A, V, -12, C, V + 16, 0, 0); F.box(A - 1, V + 1, -12, C + 1, V + 3, 0, M.CAP); F.box(A, V, -11, C, V + 1, 0, M.EAVE);
  for (let u = A + 2; u < C - 2; u += Math.max(8, Math.floor((C - A - 6) / Math.max(1, Math.round((C - A) / 16))))) { F.box(u, V - 1, -9, u + 2, V, 0, M.CAP); F.box(u, V - 3, -6, u + 2, V - 1, 0, M.CAP); F.box(u, V - 5, -3, u + 2, V - 3, 0, M.CAP); }
  const rail = (put, n) => { for (let i = 0; i < n; i++) { put(i, V + 14, M.IRON); put(i, V + 4, M.IRON); const q = i % 6; if (iron) { if (q % 3 === 0) for (let b = 5; b < 14; b++) put(i, V + b, M.IRON); if (q === 1 || q === 2) { put(i, V + 7, M.IRON); put(i, V + 10, M.IRON); } } else if (q % 3) for (let b = 5; b < 14; b++) if (q % 3 === 1 || (b > 6 && b < 11)) put(i, V + b, M.MULLION); } };
  rail((i, y, m) => F.dot(A + i, y, -12, m), C - A); rail((i, y, m) => F.dot(A, y, -1 - i, m), 12); rail((i, y, m) => F.dot(C - 1, y, -1 - i, m), 12); for (const u of [A, C - 1]) { F.box(u, V + 3, -12, u + 1, V + 16, -11, M.IRON); F.dot(u, V + 16, -12, M.BRASS); }
  for (let u = A + 3; u < C - 8; u += 9 + (R() * 7 | 0)) if (R() < .6) flowers(F, u, u + 6, V + 11, -12, R, 2, R() < .3);
}

// ---------- walls ----------
export function cornice(F, T, m, line) { F.box(-3, T - 1, -3, F.L + 3, T + 1, 0, m); F.box(-2, T - 2, -2, F.L + 2, T - 1, 0, m); for (let u = 0; u < F.L; u += 4) F.box(u + 1, T - 4, -2, u + 3, T - 2, 0, m); F.box(-1, T - 5, -1, F.L + 1, T - 4, 0, line || m); }
export function plinth(F, m, cut, h = 8) { const put = (a, b) => { if (b > a) { F.box(a, 0, -1, b, h, 1, m); F.box(a, h, -1, b, h + 1, 0, M.CAP); } }; let a = -1; for (const [p, q] of cut) { put(a, p); a = q; } put(a, F.L + 1); }
export function quoins(F, m, v0, v1) { for (let v = v0; v < v1; v++) { const w = Math.floor((v - v0) / 5) % 2 ? 5 : 8; if ((v - v0) % 5 === 4) continue; F.box(-1, v, -1, w, v + 1, 1, m); F.box(F.L - w, v, -1, F.L + 1, v + 1, 1, m); } }
export function drain(F, u, T) { F.box(u, 1, -2, u + 2, T - 4, 0, M.ZINC); F.box(u - 1, T - 6, -3, u + 3, T - 3, 0, M.ZINC); for (let v = 6; v < T - 8; v += 14) F.box(u - 1, v, -2, u + 3, v + 1, 0, M.IRON); F.box(u, 0, -3, u + 2, 2, 0, M.ZINC); }

// ---------- roofs ----------
const NEW = [M.TILE1, M.TILE1, M.TILE2, M.TILE1, M.TILE3, M.TILE2, M.TILE1, M.TILE3, M.TILE1, M.TILE2, M.TILE4, M.TILE1, M.TILE3, M.TILE2, M.TILE1, M.TILE5], OLD = [M.TILE4, M.TILE2, M.TILE4, M.TILE5, M.TILE2, M.TILE4, M.TILE1, M.TILE4, M.TILE2, M.TILE5, M.TILE4, M.TILE1, M.MOSS, M.TILE2, M.TILE4, M.TILE3];
const isRoof = m => m === M.ROOFX || m === M.ROOFZ || m === M.OLDX || m === M.OLDZ || m === M.RIDGE;
// Barrel tiles over a house of world voxels x0..x1, z0..z1 whose walls end at y. Follows the big-voxel roof that is already there.
export function tiles(c, x0, z0, x1, z1, y, type, slope, old, wall) {
  const { fine, get } = c, X0 = (x0 - 1) * 4, X1 = (x1 + 1) * 4, Z0 = (z0 - 1) * 4, Z1 = (z1 + 1) * 4, T = y * 4, MX = (X1 - X0 >> 1) - 1, MZ = (Z1 - Z0 >> 1) - 1, KC = (n0, n1) => (n1 - n0 + 1) >> 1, pal = old ? OLD : NEW, B = new Uint8Array(64 * 24), seed = x0 * 31 + z0;
  for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) {
    const kcx = Math.min(x - x0 + 1, x1 - x), kcz = Math.min(z - z0 + 1, z1 - z), kc = type === 'gx' ? kcz : type === 'gz' ? kcx : type === 'shed' ? z - z0 + 1 : Math.min(kcx, kcz), hc = Math.floor(kc * slope); if (!isRoof(get(x, y + hc, z))) continue;
    const inside = x >= x0 && x < x1 && z >= z0 && z < z1; B.fill(0); let lowS = 1e9, high = 0;
    for (let q = 0; q < 16; q++) {
      const a = q & 3, b = q >> 2, X = x * 4 + a, Z = z * 4 + b, kx = Math.min(X - X0, X1 - 1 - X), kz = Math.min(Z - Z0, Z1 - 1 - Z); let k, u, side, crest = 0;
      if (type === 'gx') { k = kz; u = X - X0; side = kx; crest = MZ - k; } else if (type === 'gz') { k = kx; u = Z - Z0; side = kz; crest = MX - k; } else if (type === 'shed') { k = Z - Z0; u = X - X0; side = kx; crest = 9; } else { const e = kx < kz; k = e ? kx : kz; u = e ? Z - Z0 : X - X0; side = 99; crest = Math.min(MX, MZ) - k; }
      if (side < 2) continue; const S = 1 + Math.floor(k * slope + .01), hip = type === 'hip' ? Math.abs(kx - kz) : 99, run = u + (type === 'hip' ? 0 : 1), g = run & 3, id = run >> 2, row = Math.floor((k + 5) / 6), lip = (k + 5) % 6 === 0; lowS = Math.min(lowS, S);
      let h, m; if (crest < 2 || hip < 2) { const along = crest < 2 ? (type === 'gz' ? Z : type === 'gx' ? X : kx > kz ? X : Z) : k; h = S + 2 + (hip < 2 && hip === 0 ? 1 : 0) + (crest === 0 ? 1 : 0); m = along % 7 === 0 ? M.CAP : (hash(along / 7 | 0, seed) & 3) === 0 ? M.TILE5 : M.RIDGE; }
      else if (side < 5) { h = S + 2; m = k % 6 === 0 ? M.CAP : M.RIDGE; } else { const r = hash(id, row, seed), slip = (r >> 8 & 63) === 0 ? 1 : 0; h = S + (g === 0 ? 0 : g === 2 ? 2 : 1) + (lip && g ? 1 : 0) - (slip && g ? 1 : 0); m = g === 0 ? M.TILEU : pal[r & 15]; if (g === 0 && (r >> 14 & 31) === 0) m = M.MOSS; }
      const lo = inside ? 0 : S - 1; for (let v = lo; v < Math.min(h, 95); v++) B[(v >> 2) * 64 + a + ((v & 3) << 2) + (b << 4)] = v >= S ? m : v > S - 3 ? (inside ? M.TILEU : k < 1 && g ? m : M.TILEU) : wall; if (h > high) high = h;
    }
    const last = Math.max(hc + 1, (high + 3 >> 2)); for (let j = 0; j < last && j < 24; j++) { if (inside && (j + 1) * 4 <= lowS - 3) continue; const o = fine.open(x, y + j, z, true); if (o >= 0) fine.cell.set(B.subarray(j * 64, j * 64 + 64), o); }
  }
}

// ---------- on the roof ----------
export function chimney(c, x, z, y0, y1, R, style = R() * 3 | 0) { // three world voxels square, from y0 to y1
  const { fine } = c, X = x * 4, Z = z * 4, A = y0 * 4, H = y1 * 4 + 4, b = (i, v0, v1, m) => fine.box(X + i, v0, Z + i, X + 12 - i, v1, Z + 12 - i, m); for (let v = y0; v <= y1; v++) fine.wipe(x, v, z, x + 3, v + 1, z + 3);
  b(1, A, H - 12, M.WHITE); b(0, H - 13, H - 11, M.WHITE);
  if (style === 0) { b(1, H - 11, H - 4, M.SLATE); for (const i of [1, 4, 7, 10]) for (const k of [1, 4, 7, 10]) if (i === 1 || k === 1 || i === 10 || k === 10) fine.box(X + i, H - 11, Z + k, X + i + 1, H - 4, Z + k + 1, M.WHITE); b(0, H - 4, H - 3, M.WHITE); b(1, H - 3, H - 2, M.TILE1); b(3, H - 2, H - 1, M.TILE2); b(5, H - 1, H, M.TILE1); }
  else if (style === 1) { b(2, H - 11, H - 10, M.CAP); for (const [a, k] of [[2, 4], [7, 4]]) { fine.box(X + a, H - 10, Z + k, X + a + 3, H - 3, Z + k + 3, M.TERRA); fine.box(X + a + 1, H - 4, Z + k + 1, X + a + 2, H - 3, Z + k + 2, M.SLATE); fine.box(X + a, H - 5, Z + k, X + a + 3, H - 4, Z + k + 3, M.TILE3); } }
  else { for (const i of [1, 9]) for (const k of [1, 9]) fine.box(X + i, H - 11, Z + k, X + i + 2, H - 5, Z + k + 2, M.WHITE); b(3, H - 11, H - 7, M.SLATE); b(0, H - 5, H - 3, M.CAP); fine.box(X + 2, H - 3, Z + 2, X + 10, H - 2, Z + 10, M.TILE1); fine.box(X + 4, H - 2, Z + 2, X + 8, H - 1, Z + 10, M.TILE3); }
}
export function antenna(c, X, Y, Z, R) { const { fine } = c, h = 16 + (R() * 10 | 0), z = R() < .5; fine.box(X, Y, Z, X + 1, Y + h, Z + 1, M.IRON); for (let k = 0; k < 3; k++) { const w = 6 - k * 2, v = Y + h - 1 - k * 2; if (z) fine.box(X, v, Z - w, X + 1, v + 1, Z + w + 1, M.ZINC); else fine.box(X - w, v, Z, X + w + 1, v + 1, Z + 1, M.ZINC); } }
export function coping(c, x0, z0, x1, z1, y) { // stone cap around a flat roof, y is the top of the parapet in world voxels
  const { fine } = c, V = y * 4; for (const [a, b, A, B] of [[x0 * 4 - 1, z0 * 4 - 1, x1 * 4 + 1, z0 * 4 + 5], [x0 * 4 - 1, z1 * 4 - 5, x1 * 4 + 1, z1 * 4 + 1], [x0 * 4 - 1, z0 * 4 + 5, x0 * 4 + 5, z1 * 4 - 5], [x1 * 4 - 5, z0 * 4 + 5, x1 * 4 + 1, z1 * 4 - 5]]) fine.box(a, V, b, A, V + 1, B, M.CAP);
}

// Everything the big-voxel builder noted down about one house, now in small voxels.
export function dress(c, h) {
  const { fine, get } = c, { x0, z0, x1, z1, y, hh, wall, parts, o } = h, R = seeded(x0 * 7919 + z0 * 104729), T = hh * 4, white = wall === M.WHITE ? M.MULLION : M.EAVE, frame = o.frame ? M[o.frame] : o.trim && R() < .7 ? M[o.trim] : R() < .72 ? M.FRAME : R() < .5 ? M.MULLION : 0, s = { wall, R, frame, shut: o.shut ? M[o.shut] : 0 };
  const faces = {}, F = f => faces[f] ||= wallFrame(fine, f, x0, y, z0, x1, z1), type = o.roof || 'gx', trim = o.trim ? M[o.trim] : 0; let cut = { s: [], n: [], e: [], w: [] };
  for (const d of parts) if (d.t === 'door') cut[d.f].push([d.u * 4 - 4, d.u * 4 + 20]);
  if (type !== 'flat') { for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) if ((x < x0 || z < z0 || x >= x1 || z >= z1) && get(x, y + hh - 1, z) === M.EAVE) fine.wipe(x, y + hh - 1, z, x + 1, y + hh, z + 1); tiles(c, x0, z0, x1, z1, y + hh, type, o.slope || .5, o.old, wall); for (const f of type === 'gx' ? 'sn' : type === 'gz' ? 'ew' : 'snew') cornice(F(f), T, white, trim); }
  else coping(c, x0, z0, x1, z1, y + hh + 2);
  if (trim) for (const f of 'snew') { plinth(F(f), trim, cut[f]); if (o.pil) quoins(F(f), trim, 9, T - 6); } else if (R() < .6) for (const f of 'snew') plinth(F(f), R() < .5 ? M.STONEF : M.CAP, cut[f], 5);
  for (const d of parts) if (d.at && get(...d.at) === d.m) { if (d.t === 'win') windowAt(F(d.f), s, d); else if (d.t === 'door') doorAt(F(d.f), s, d); }
  for (const d of parts) if (d.t === 'balc') balcony(F(d.f), s, d.u0, d.u1, d.v, R() < .7);
  if (type !== 'flat' && !o.bare) { const f = type === 'gx' ? 's' : type === 'gz' ? 'e' : 's'; drain(F(f), R() < .5 ? 3 : F(f).L - 5, T); }
  for (const q of h.chims) if (get(q.x + 1, q.t, q.z + 1) === M.RIDGE) chimney(c, q.x, q.z, y + hh, q.t, R); if (h.chims.length && R() < .4) { const q = h.chims[0]; antenna(c, q.x * 4 + (R() < .5 ? 14 : -3), (y + hh) * 4 + 6, q.z * 4 + 5, R); }
}
