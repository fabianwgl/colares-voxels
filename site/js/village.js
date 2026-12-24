// Houses, street walls and hand-built landmarks. Everything here writes voxels into the world grid.
import { M } from './materials.js';
import { dress } from './facade.js';
import { enrich } from './extras.js';
import { carveLandmarks } from './landmarks.js';

// Low walls wherever a street or terrace ends in a drop.
export function parapets(c) {
  const { I, W, D, gh, gs, gm, lock, set, get } = c;
  for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) {
    const i = I(x, z), l = lock[i]; if (l < 1 || l > 3) continue;
    let drop = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (gh[j] < gh[i] - 4 && lock[j] !== 6) drop = 1;
    if (!drop || gm[i] === M.ICE1) continue;
    const y = Math.round(gh[i]), white = gs[i] === M.WHITE, m = white ? M.WHITE : gs[i] === M.ROCK2 ? 0 : M.STONE;
    if (!m) continue; for (let k = 0; k < 3; k++) if (!get(x, y + k, z)) set(x, y + k, z, k === 2 && !white ? M.CAP : m);
  }
}

// ---------- house builder ----------
export function roof(c, x0, z0, x1, z1, y, type, slope, old, wall) {
  const { set } = c, X0 = x0 - 1, Z0 = z0 - 1, X1 = x1 + 1, Z1 = z1 + 1, mx = old ? M.OLDX : M.ROOFX, mz = old ? M.OLDZ : M.ROOFZ, KX = (X1 - X0 - 1) >> 1, KZ = (Z1 - Z0 - 1) >> 1;
  for (let z = Z0; z < Z1; z++) for (let x = X0; x < X1; x++) {
    const kx = Math.min(x - X0, X1 - 1 - x), kz = Math.min(z - Z0, Z1 - 1 - z), inside = x >= x0 && x < x1 && z >= z0 && z < z1;
    let k, m, ridge;
    if (type === 'gx') { k = kz; m = mx; ridge = kz === KZ; } else if (type === 'gz') { k = kx; m = mz; ridge = kx === KX; }
    else if (type === 'shed') { k = z - Z0; m = mx; ridge = false; } else { k = Math.min(kx, kz); m = kx < kz ? mz : mx; ridge = kx === kz || k === Math.min(KX, KZ); }
    const h = Math.floor(k * slope); if (inside) for (let v = 0; v < h; v++) set(x, y + v, z, wall);
    set(x, y + h, z, ridge ? M.RIDGE : m);
    const eave = type === 'gx' || type === 'shed' ? z === Z0 || z === Z1 - 1 : type === 'gz' ? x === X0 || x === X1 - 1 : !inside;
    if (eave) set(x, y - 1, z, M.EAVE);
  }
  return y + Math.floor((type === 'gx' ? KZ : type === 'gz' ? KX : type === 'shed' ? (Z1 - Z0) : Math.min(KX, KZ)) * slope);
}
export function house(c, o) {
  const { set, get, col, box, I, inb, gh, gm, lock, R, pick, houses, lamps } = c, parts = [], chims = [];
  const x0 = o.x, z0 = o.z, x1 = x0 + o.w, z1 = z0 + o.d, y = o.y, fl = o.fl || 1, hh = o.h || fl * 9 + 1, wall = M[o.wall || 'WHITE'], front = o.front || 's';
  for (let z = z0 - 2; z < z1 + 2; z++) for (let x = x0 - 2; x < x1 + 2; x++) { // level the plot
    if (!inb(x, z)) continue; const i = I(x, z), ins = x >= x0 && x < x1 && z >= z0 && z < z1; if (!ins && (lock[i] || Math.abs(gh[i] - y) > 9)) continue;
    col(x, z, y, y + 30, 0); let v = y - 1; for (; v > 0 && (!get(x, v, z) || v > y - 3); v--) set(x, v, z, ins ? wall : M.STONE); if (ins) for (; v > y - 26 && v > 0; v--) set(x, v, z, wall); else set(x, y - 1, z, M.PAVE);
    gh[i] = y; gm[i] = M.PAVE; lock[i] = 7;
  }
  box(x0, y, z0, x1, y + hh, z1, wall);
  const F = { s: [o.w, (u, v, k) => [x0 + u, y + v, z1 - 1 - k]], n: [o.w, (u, v, k) => [x1 - 1 - u, y + v, z0 + k]], e: [o.d, (u, v, k) => [x1 - 1 - k, y + v, z1 - 1 - u]], w: [o.d, (u, v, k) => [x0 + k, y + v, z0 + u]] };
  const put = (f, u, v, k, m) => { const q = F[f][1](u, v, k); set(q[0], q[1], q[2], m); }, look = (f, u, v, k) => { const q = F[f][1](u, v, k); return get(q[0], q[1], q[2]); };
  const open = (f, u, v) => !look(f, u, v, -1) && !look(f, u, v, -2) && !look(f, u, v, -4);
  if (o.trim) { const t = M[o.trim]; for (const f of 'snew') for (let u = 0; u < F[f][0]; u++) { put(f, u, 0, 0, t); put(f, u, 1, 0, t); if (o.pil && (u < 2 || u > F[f][0] - 3)) for (let v = 2; v < hh - 1; v++) put(f, u, v, 0, t); } }
  const frame = M[o.frame || 'FRAME'], shut = o.shut ? M[o.shut] : 0;
  const window_ = (f, u, v, w, h, plain) => {
    if (!open(f, u + (w >> 1), v + 1)) return false; const lit = R() < .62 ? M.GLASSLIT : M.GLASS, part = { t: 'win', f, u, v, w, h, plain, lit: lit === M.GLASSLIT, m: lit, at: F[f][1](u, v, 1) }; parts.push(part);
    if (!plain) for (let a = -1; a <= w; a++) for (let b = -1; b <= h; b++) if (a < 0 || b < 0 || a === w || b === h) put(f, u + a, v + b, 0, frame);
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { put(f, u + a, v + b, 0, 0); put(f, u + a, v + b, 1, (w === 3 && a === 1) || (h > 5 && b === h - 3) ? M.MULLION : lit); }
    if (!shut && v > 2) part.box = R() < .3; return true;
  };
  const door = (f, u) => {
    const m = M[o.doorCol || pick(['DBLUE', 'DGREEN', 'DWOOD', 'DRED', 'DBLUE'])]; parts.push({ t: 'door', f, u, m, at: F[f][1](u, 2, 1) });
    for (let a = -1; a <= 4; a++) for (let b = 0; b <= 8; b++) { if (a < 0 || a === 4 || b === 8) put(f, u + a, b, 0, frame); else { put(f, u + a, b, 0, 0); put(f, u + a, b, 1, b === 7 ? M.GLASSLIT : m); } }
    if (u * 4 + 30 < F[f][0] * 4) lamps.push(F[f][1](u + 5, 6, -1));
  };
  const balcony = (f, u0, u1, v) => { parts.push({ t: 'balc', f, u0, u1, v }); for (let u = u0; u <= u1; u++) for (let k = 1; k <= 3; k++) { put(f, u, v, -k, M.EAVE); if (k === 3 || u === u0 || u === u1) { put(f, u, v + 3, -k, M.IRON); if ((u + k) % 2) { put(f, u, v + 1, -k, M.IRON); put(f, u, v + 2, -k, M.IRON); } } } };
  const step = o.gap || 8;
  for (const f of o.sides ?? 'snew') for (let k = 0; k < fl; k++) {
    if (o.shop && f === front && !k) continue; const L = F[f][0], n = Math.max(1, Math.floor((L - 2) / step)), di = f === front && k === 0 && !o.noDoor ? (o.door ?? (R() * n | 0)) : -1, v = k * 9;
    for (let q = 0; q < n; q++) {
      const mid = (q + .5) * L / n;
      if (q === di) { if (open(f, Math.round(mid), 2)) door(f, Math.round(mid - 2)); }
      else if (o.style === 'tall' && f === front) window_(f, Math.round(mid - 1.5), v + 3, 3, 8);
      else if (k > 0 && f === front && o.balc) window_(f, Math.round(mid - 1.5), v + 1, 3, 7);
      else if (R() < (f === front ? 1 : .8)) window_(f, Math.round(mid - 1.5), v + 3, R() < .2 && f !== front ? 2 : 3, 4, R() < .25);
    }
  }
  if (o.balc) balcony(front, o.balc[0], o.balc[1], 9);
  let top = y + hh;
  if (o.roof === 'flat') { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const e = x === x0 || z === z0 || x === x1 - 1 || z === z1 - 1; set(x, top - 1, z, e ? wall : M.TERRA); if (e) { set(x, top, z, wall); set(x, top + 1, z, wall); } } top += 2; }
  else top = roof(c, x0, z0, x1, z1, top, o.roof || 'gx', o.slope || .5, o.old, wall);
  for (const q of o.chim || (o.roof === 'flat' ? [] : [[R() < .5 ? 3 : o.w - 6, R() < .5 ? 4 : o.d - 7]])) { const cx = x0 + q[0], cz = z0 + q[1], t = top + (q[2] || 4); chims.push({ x: cx, z: cz, t }); box(cx, y + hh - 1, cz, cx + 3, t, cz + 3, M.WHITE); for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) set(cx + a, t - 2, cz + b, M.GLASS); box(cx, t, cz, cx + 3, t + 1, cz + 3, M.RIDGE); c.props.push({ t: 'smoke', x: cx + 1.5, y: t + 1, z: cz + 1.5, on: R() < .3 }); }
  houses.push({ x: x0, z: z0, w: o.w, d: o.d, y, h: hh, front }); c.late.push(() => { const h = { x0, z0, x1, z1, y, hh, wall, parts, chims, o }; dress(c, h); enrich(c, h); });
  return { put, F, top };
}

const HOUSES = [
  // headland tip
  { x: 158, z: 316, w: 18, d: 14, y: 104, roof: 'hip', slope: .4, door: 0, doorCol: 'DGREEN', chim: [] }, { x: 177, z: 307, w: 16, d: 21, y: 104, fl: 2, roof: 'hip', shut: 'SHUT', gap: 8, chim: [[12, 3, 6]], door: 1 },
  { x: 193, z: 312, w: 14, d: 17, y: 104, h: 14, roof: 'gz', chim: [[0, 12, 6]], sides: 'swn' }, { x: 209, z: 267, w: 18, d: 21, y: 104, fl: 2, roof: 'gz', front: 'n' },
  { x: 240, z: 264, w: 12, d: 15, y: 103, fl: 2, roof: 'hip', front: 'n', gap: 6 }, { x: 256, z: 266, w: 19, d: 17, y: 102, roof: 'gx', front: 'n' }, { x: 282, z: 262, w: 16, d: 22, y: 101, fl: 2, roof: 'gx', front: 'n' }, { x: 298, z: 267, w: 15, d: 18, y: 100, fl: 2, roof: 'gx', front: 'n', shut: 'SHUTG' },
  // the big row over the terrace lane
  { x: 209, z: 297, w: 28, d: 21, y: 79, h: 15, wall: 'CREAM', trim: 'FRAME', style: 'tall', roof: 'hip', gap: 6, door: 0, chim: [[22, 3, 4]] },
  { x: 238, z: 296, w: 24, d: 22, y: 79, fl: 2, h: 20, roof: 'gx', balc: [2, 21], door: 1, doorCol: 'DWOOD' }, { x: 263, z: 298, w: 16, d: 20, y: 79, fl: 2, h: 20, roof: 'hip', noDoor: 1, sides: 'nw', chim: [[1, 3, 4]] },
  { x: 281, z: 297, w: 19, d: 21, y: 79, fl: 2, h: 20, roof: 'gx', shut: 'SHUT', door: 1, doorCol: 'DBLUE' }, { x: 301, z: 294, w: 20, d: 24, y: 79, fl: 2, h: 22, roof: 'gx', shut: 'SHUT', balc: [6, 14], door: 0 },
  // ledge and middle terraces
  { x: 206, z: 332, w: 13, d: 13, y: 64, roof: 'gx', noDoor: 1, chim: [] }, { x: 219, z: 331, w: 19, d: 14, y: 64, roof: 'gx', doorCol: 'DRED', chim: [[8, 10, 5]] }, { x: 238, z: 332, w: 9, d: 13, y: 64, h: 11, roof: 'gx', noDoor: 1, chim: [] },
  { x: 256, z: 330, w: 20, d: 19, y: 60, h: 13, roof: 'gx', old: 1, chim: [[12, 13, 5]] }, { x: 276, z: 330, w: 20, d: 19, y: 60, h: 15, roof: 'hip', old: 1, chim: [], balc: 0, gap: 7 },
  { x: 243, z: 356, w: 13, d: 12, y: 55, roof: 'gx', noDoor: 1, chim: [[9, 2, 5]] }, { x: 256, z: 356, w: 19, d: 11, y: 55, h: 12, roof: 'gx', front: 'n', chim: [] },
  { x: 273, z: 368, w: 18, d: 15, y: 46, h: 11, roof: 'gz', old: 1, chim: [], door: 0, doorCol: 'DWOOD' }, { x: 299, z: 334, w: 21, d: 18, y: 56, fl: 2, h: 20, roof: 'flat', gap: 6, frame: 'WOOD', door: 0 },
  // plateau
  { x: 246, z: 211, w: 25, d: 22, y: 110, fl: 2, roof: 'gz', balc: [8, 16], chim: [[2, 4, 5]] }, { x: 231, z: 217, w: 14, d: 17, y: 109, roof: 'gx' }, { x: 207, z: 226, w: 20, d: 18, y: 107, roof: 'gx', trim: 'BLUE' }, { x: 182, z: 232, w: 20, d: 18, y: 106, fl: 2, roof: 'hip', front: 'e' },
  { x: 268, z: 194, w: 17, d: 17, y: 110, roof: 'gx', front: 'e' }, { x: 313, z: 182, w: 20, d: 18, y: 112, h: 12, roof: 'flat', gap: 6 }, { x: 336, z: 176, w: 17, d: 15, y: 113, roof: 'gx', trim: 'OCHRE' },
  { x: 322, z: 221, w: 20, d: 17, y: 107, roof: 'gx', front: 'n' }, { x: 346, z: 208, w: 21, d: 18, y: 111, fl: 2, roof: 'hip', front: 'n', trim: 'BLUE', pil: 1 }, { x: 375, z: 196, w: 18, d: 16, y: 114, roof: 'gx', front: 'n' }, { x: 330, z: 246, w: 18, d: 15, y: 104, roof: 'gz', front: 'n', wall: 'OCHRE' },
  { x: 234, z: 166, w: 19, d: 16, y: 111, roof: 'gx', front: 'e' }, { x: 228, z: 189, w: 20, d: 16, y: 110, roof: 'hip', front: 'e', wall: 'CREAM' }, { x: 196, z: 140, w: 18, d: 15, y: 110, roof: 'gx', front: 'n', trim: 'BLUE' }, { x: 222, z: 104, w: 20, d: 16, y: 111, fl: 2, roof: 'gx' }, { x: 188, z: 96, w: 18, d: 15, y: 110, roof: 'hip' },
  { x: 288, z: 142, w: 19, d: 17, y: 113, roof: 'gx', front: 'w' }, { x: 300, z: 102, w: 20, d: 16, y: 116, fl: 2, roof: 'hip', front: 'w', shut: 'SHUTG' }, { x: 318, z: 134, w: 20, d: 17, y: 114, roof: 'gx', trim: 'OCHRE', pil: 1 }, { x: 330, z: 82, w: 18, d: 16, y: 118, roof: 'gz', front: 'n' }, { x: 196, z: 176, w: 19, d: 17, y: 108, roof: 'gx' },
  // north and hill roads
  { x: 437, z: 158, w: 20, d: 17, y: 117, fl: 2, roof: 'gx', front: 'w' }, { x: 446, z: 193, w: 19, d: 16, y: 113, roof: 'hip', front: 'w', wall: 'ROSE' }, { x: 470, z: 230, w: 22, d: 18, y: 107, fl: 2, roof: 'gx', front: 'w' }, { x: 485, z: 268, w: 20, d: 17, y: 101, roof: 'gx', front: 'w', trim: 'BLUE' }, { x: 434, z: 264, w: 18, d: 18, y: 99, roof: 'hip', front: 'e' },
  { x: 427, z: 92, w: 17, d: 18, y: 120, roof: 'gx', front: 'w', trim: 'BLUE', pil: 1 }, { x: 368, z: 88, w: 20, d: 17, y: 119, roof: 'gx', front: 'e' }, { x: 366, z: 18, w: 20, d: 16, y: 121, roof: 'hip', front: 'e' },
  // valley and south side
  { x: 398, z: 351, w: 20, d: 17, y: 78, fl: 2, roof: 'gx', front: 'n' }, { x: 464, z: 402, w: 20, d: 16, y: 80, roof: 'hip', front: 'w', wall: 'CREAM' }, { x: 470, z: 500, w: 20, d: 16, y: 79, roof: 'gx', front: 'w' }, { x: 452, z: 545, w: 21, d: 17, y: 87, fl: 2, roof: 'gx', front: 'w', shut: 'SHUT' }, { x: 396, z: 584, w: 22, d: 17, y: 97, roof: 'gx', front: 'n', trim: 'BLUE' }, { x: 330, z: 602, w: 20, d: 16, y: 98, roof: 'hip', front: 'n' },
];
export function buildHouses(c) { for (const h of HOUSES) house(c, h); }

// Fill the gaps along the streets with smaller houses, each one facing its street.
export function fillHouses(c) {
  const { ROADS, curve, R, pick, inb, I, lock, gh, sd } = c; let n = 0;
  const fits = (x0, z0, w, d, y) => { for (let z = z0 - 3; z < z0 + d + 3; z++) for (let x = x0 - 3; x < x0 + w + 3; x++) { if (!inb(x - 6, z - 6) || !inb(x + 6, z + 6) || (z > 480 && x < 345)) return false; const i = I(x, z); if (lock[i] || sd[i] > -14 || Math.abs(gh[i] - y) > 7) return false; } return true; };
  for (const [name, count, gapMin] of [['plateau street', 14, 4], ['west lane', 14, 4], ['north road', 9, 8], ['hill road', 8, 5], ['main road', 7, 5], ['north loop', 8, 10], ['valley road', 5, 8], ['lookout path', 5, 14]]) {
    const r = ROADS.find(q => q.n === name), pts = curve(r.p); let left = count;
    for (let ring = 0; ring < 3 && left > 0; ring++) for (const side of [1, -1]) for (let k = 4; k < pts.length - 4 && left > 0; k += 3) {
      const [px, pz, py] = pts[k], a = pts[k - 3], b = pts[k + 3], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l * side, nz = tx / l * side, alongX = Math.abs(nz) > Math.abs(nx);
      const len = 14 + (R() * 9 | 0), dep = 13 + (R() * 6 | 0), off = r.r + 5 + dep / 2 + ring * 21 + R() * 3, w = alongX ? len : dep, d = alongX ? dep : len, x0 = Math.round(px + nx * off - w / 2), z0 = Math.round(pz + nz * off - d / 2), cy = ring ? Math.round(gh[Math.min(gh.length - 1, Math.max(0, I(x0 + (w >> 1), z0 + (d >> 1))))]) : Math.round(py);
      if (!fits(x0, z0, w, d, cy)) continue;
      const fl = R() < .34 ? 2 : 1, roof = pick(['gx', 'gz', 'hip', 'gx', 'gz', 'hip', 'flat']), tint = R();
      house(c, { x: x0, z: z0, w, d, y: cy, fl, roof, slope: pick([.45, .5, .55]), old: R() < .25, front: alongX ? (nz > 0 ? 'n' : 's') : (nx > 0 ? 'w' : 'e'), wall: tint < .74 ? 'WHITE' : tint < .86 ? 'CREAM' : tint < .93 ? 'OCHRE' : 'ROSE', trim: pick([0, 0, 'SAGE', 'BLUE', 'BLUE', 'OCHRE', 'STONEF']) || undefined, pil: R() < .3 ? 1 : 0, shut: pick([0, 0, 'SHUT', 'SHUTG', 'DRED']) || undefined, balc: fl > 1 && R() < .4 ? [3, Math.max(8, (alongX ? w : d) - 4)] : undefined });
      left--; n++; k += Math.round((alongX ? w : d) / 3) + gapMin / 3 | 0;
    }
  }
  return n;
}

// ---------- landmarks ----------
export function buildLandmarks(c) {
  const { set, get, col, box, I, inb, lock, gh, gm, props, lamps, R, polyEach, edge, DECK, h2, n2, clamp, topOf } = c;
  const P = (t, x, y, z, r = 0, o = {}) => props.push({ t, x, y, z, r, ...o });
  const wipe = (x0, y0, z0, x1, y1, z1) => box(x0, y0, z0, x1, y1, z1, 0);
  const claim = (x0, z0, x1, z1, y) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (inb(x, z)) { lock[I(x, z)] = 7; if (y) gh[I(x, z)] = y; } };
  const lampPost = (x, y, z, h = 11) => { c.props.push({ t: 'lamp', x, y, z, h }); lamps.push([x, y + h - 1, z]); };

  // Arch-window house in the big row
  { const x = 263, z = 317, y = 79; for (let u = 0; u < 8; u++) for (let v = 0; v < 7; v++) { set(x + 4 + u, y + v, z, 0); set(x + 4 + u, y + v, z - 1, M.IRON); }
    for (let u = -5; u <= 5; u++) for (let v = 0; v <= 5; v++) { const r = Math.hypot(u, v); if (r < 4.2) { set(x + 8 + u, y + 11 + v, z, 0); set(x + 8 + u, y + 11 + v, z - 1, u === 0 || (v === 2) ? M.MULLION : M.GLASSLIT); } else if (r < 5.4) set(x + 8 + u, y + 11 + v, z, M.TERRA); }
    for (let u = 4; u < 13; u++) { set(x + u, y + 10, z + 1, M.EAVE); set(x + u, y + 10, z + 2, M.EAVE); set(x + u, y + 11, z + 2, M.WHITE); set(x + u, y + 12, z + 2, M.WHITE); } for (let u = 0; u < 16; u++) for (let v = 0; v < 3; v++) if (u < 4 || u > 11) set(x + u, y + v, z, M.STONEF); }
  // Windows on the exposed lower storey of the balcony house, and its deep balcony
  for (const u of [247, 252, 261, 268]) for (let v = 0; v < 4; v++) for (let k = 0; k < 3; k++) set(u + k, 49 + v, 367 - (u > 255 ? 1 : 0), k === 1 ? M.MULLION : M.GLASSLIT);
  box(256, 54, 367, 275, 55, 370, M.EAVE); box(256, 55, 369, 275, 57, 370, M.WHITE); box(256, 55, 367, 257, 57, 370, M.WHITE); box(274, 55, 367, 275, 57, 370, M.WHITE); box(256, 46, 369, 257, 54, 370, M.WHITE); box(274, 46, 369, 275, 54, 370, M.WHITE);

  // Restaurant: curved two-storey front against the cliff
  const front = [[205, 391], [211, 398], [221, 401], [240, 403], [256, 404], [264, 403]];
  const zf = x => { for (let i = 0; i < front.length - 1; i++) if (x <= front[i + 1][0]) { const t = clamp((x - front[i][0]) / (front[i + 1][0] - front[i][0]), 0, 1); return Math.round(front[i][1] + (front[i + 1][1] - front[i][1]) * t * (2 - t) * .5 + (front[i + 1][1] - front[i][1]) * t * .5); } return 403; };
  for (let x = 205; x < 264; x++) { const f = zf(x); for (let z = 380; z < f + 3; z++) {
    if (!inb(x, z)) continue; const i = I(x, z); if (z >= 384) lock[i] = 7; const pil = (x - 207) % 8 < 2;
    for (let y = 25; y < 48; y++) if (z > 383) set(x, y, z, 0);
    if (z < f - 3) { col(x, z, 25, 44, M.STONEF); if (z === f - 4 && !pil) { const bay = ((x - 207) / 8) | 0, k = (x - 207) % 8; for (let y = 29; y < 34; y++) set(x, y, z, k % 2 ? M.WOOD : M.WOODD); if (bay % 2 === 0) for (let y = 25; y < 32; y++) set(x, y, z, k > 2 && k < 7 ? M.DWOOD : M.STONEF); } }
    if (z >= f - 2 && z < f && pil) col(x, z, 25, 34, M.STONE);
    if (z < f + 1 && z > 383) { set(x, 34, z, M.WOODD); set(x, 35, z, z === f ? M.WHITE : M.DECK); }
    if (z === f) { set(x, 36, z, M.WHITE); set(x, 37, z, M.WHITE); set(x, 34, z, M.WHITE); }
    if (z === f - 1 && z > 383) { for (let y = 36; y < 43; y++) set(x, y, z, (x - 205) % 4 === 0 || y === 42 ? M.WOODD : y < 37 ? M.WOOD : M.GLASSLIT); } else if (z < f - 1 && z > 383) col(x, z, 36, 43, M.STONEF);
    if (z > 383) { const back = f + 2 - z, y = 43 + Math.min(3, Math.floor(back / 6)); for (let v = 43; v <= y; v++) set(x, v, z, v === y ? M.THATCH : M.WOODD); }
  } }
  for (let x = 208; x < 262; x += 8) { lamps.push([x + 3, 33, zf(x) - 3]); set(x + 3, 33, zf(x) - 3, M.LAMP); }
  // Round east wing: windows under the pool deck, white parapet on top
  polyEach(DECK, (x, z, ins) => { if (!ins) return; const i = I(x, z), rim = edge(DECK, x + .5, z + .5, 1.3); if (!rim || lock[i] === 3) return; const low = c.gh[I(Math.min(511, x), Math.min(639, z + 2))] < 34 || z > 398; if (!low) return;
    for (let y = 26; y < 38; y++) set(x, y, z, y > 34 ? M.WHITE : y > 29 && y < 34 && x < 306 ? ((x + z) % 5 === 0 ? M.WHITE : M.GLASSLIT) : M.STONEF); for (let y = 38; y < 41; y++) set(x, y, z, M.WHITE); });
  // Swimming pool
  for (let z = 374; z < 397; z++) for (let x = 286; x < 325; x++) { const d = Math.hypot((x - 305) / 13, (z - 384) / 6.4) + (x > 306 ? .05 : -.02), i = I(x, z); if (lock[i] === 3) continue; if (d < 1) { col(x, z, 32, 38, 0); set(x, 33, z, M.TILEP); set(x, 34, z, M.WPOOL); col(x, z, 34, 37, M.WPOOL); gh[i] = 34; lock[i] = 6; } else if (d < 1.13) { col(x, z, 30, 37, M.TILEP); set(x, 37, z, M.AZW); } }
  for (const [x, z] of [[290, 377], [322, 391], [292, 394]]) P('parasol', x, 38, z, 0, { c: 'THATCH' });
  for (let k = 0; k < 4; k++) P('lounger', 296 + k * 5, 38, 394, 0); P('lounger', 288, 38, 384, 1.57); P('parasol', 308, 38, 396, 0, { c: 'CLOTHW' });
  for (const [x, z, k] of [[272, 398, 0], [280, 402, 1], [288, 402, 0], [276, 408, 1], [286, 409, 0]]) { P('table', x, 38, z, k); P('parasol', x, 38, z, 0, { c: k ? 'CLOTHW' : 'CLOTHB' }); }
  // Promenade: posts with a rail, parasols and benches
  const rail = c.curve([[166, 396], [188, 407], [212, 422], [238, 436], [250, 445], [262, 454]], 1); let last = -9, s = 0; const wood = [], posts = []; rail.forEach((q, k) => { if (k) s += Math.hypot(q[0] - rail[k - 1][0], q[1] - rail[k - 1][1]); const x = Math.round(q[0]), z = Math.round(q[1] - 2); if (get(x, 24, z) && !get(x, 27, z)) { wood.push([x, z]); if (s - last > 5) { last = s; posts.push([x, z]); col(x, z, 25, 29, M.WOOD); } else set(x, 28, z, M.WOOD); } }); c.zf = zf; carveLandmarks(c, { wood, posts });
  for (const [x, z] of [[196, 397], [208, 408], [222, 414], [236, 422], [250, 429]]) P('parasol', x, 25, z, 0, { c: 'THATCH' }); for (const [x, z] of [[202, 403], [229, 418], [243, 426]]) P('lounger', x, 25, z, .6); P('bench', 182, 25, 386, .4); P('bench', 268, 25, 432, 0);
  for (const [x, z] of [[190, 392], [226, 410], [268, 424]]) lampPost(x, 25, z, 12);
  // Three little stairs from the promenade into the tidal pool
  for (const [x, z] of [[184, 407], [214, 425], [240, 440]]) for (let k = 0; k < 9; k++) for (let w = 0; w < 3; w++) { const X = x + k, Z = z + (k * .62 | 0) + w - 1, y = 25 - k; if (!inb(X, Z)) continue; for (let v = y; v < 30; v++) set(X, v, Z, 0); col(X, Z, 10, y, M.STONEF); set(X, y - 1, Z, M.STEP); lock[I(X, Z)] = 5; gh[I(X, Z)] = y; }

  // Mill terrace: millstones, tapered chimney, low walls
  const stone = (x, y, z, r) => { for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v++) { const d = Math.hypot(u, v); if (d <= r + .2 && d > .8) set(x + u, y + r + v, z, M.CAP); } };
  stone(247, 46, 371, 3); stone(254, 46, 371, 3); stone(268, 46, 371, 2); for (let y = 44; y < 60; y++) { const r = y < 50 ? 2 : 1; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) set(254 + a, y, 383 + b, M.STONE); }
  P('table', 246, 46, 379, 0); P('pot', 240, 46, 372, 0); P('pot', 270, 46, 381, 0); P('wheel', 313.5, 29, 436.5, 0); box(311, 22, 439, 316, 30, 440, M.WOODD);
  // Small stone storehouse and hut by the sea stairs
  house(c, { x: 283, z: 422, w: 10, d: 9, y: 25, h: 8, wall: 'WOOD', roof: 'gx', old: 1, chim: [], door: 0, doorCol: 'DBLUE', sides: 'w', front: 'w' });

  // Chapel of the village: white, cobalt corners, porch with columns, cross on the gable
  { const x = 380, y = 116; const w = 16; const wing = (x0, z0, x1, z1, h, sl) => { box(x0, y, z0, x1, y + h, z1, M.WHITE); for (let v = 0; v < h; v++) for (const [a, b] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) for (let k = 0; k < 2; k++) { set(a + (a === x0 ? k : -k), y + v, b, M.BLUE); set(a, y + v, b + (b === z0 ? k : -k), M.BLUE); } for (let u = x0; u < x1; u++) for (const b of [z0, z1 - 1]) { set(u, y, b, M.BLUE); set(u, y + 1, b, M.BLUE); } for (let u = z0; u < z1; u++) for (const a of [x0, x1 - 1]) { set(a, y, u, M.BLUE); set(a, y + 1, u, M.BLUE); } return roof(c, x0, z0, x1, z1, y + h, 'gz', sl, 1, M.WHITE); };
    wipe(x - 4, y, 128, x + w + 4, y + 40, 182); const t = wing(x, 134, x + w, 158, 14, .6); wing(x + 2, 130, x + w - 2, 134, 9, .5); wing(x + 1, 158, x + w - 1, 170, 9, .6); claim(x, 130, x + w, 170, y);
    box(x + 5, y, 166, x + 11, y + 7, 170, 0); set(x + 5, y + 6, 169, M.WHITE); set(x + 10, y + 6, 169, M.WHITE); for (let v = 0; v < 7; v++) { set(x + 4, y + v, 169, M.FRAME); set(x + 11, y + v, 169, M.FRAME); } box(x + 6, y, 165, x + 10, y + 7, 166, M.DBLUE);
    for (const z of [140, 148]) for (const a of [x - 0, x + w - 1]) for (let v = 6; v < 10; v++) for (let k = 0; k < 2; k++) set(a, y + v, z + k, M.GLASSLIT);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = Math.hypot(a, b); if (d < 1.3) set(x + 8 + a, y + 16 + b, 157, M.GLASSLIT); else if (d < 2.4) set(x + 8 + a, y + 16 + b, 157, M.BLUE); }
    for (let v = 0; v < 6; v++) set(x + 8, t + 1 + v, 157, M.STONE2); for (let a = -2; a <= 2; a++) set(x + 8 + a, t + 4, 157, M.STONE2); lampPost(376, y, 172); lampPost(401, y, 172);
    // stone cross on steps
    box(370, y, 170, 377, y + 1, 177, M.STEP); box(371, y + 1, 171, 376, y + 2, 176, M.STEP); box(373, y + 2, 173, 374, y + 12, 174, M.STONE2); box(371, y + 9, 173, 376, y + 10, 174, M.STONE2); }
  // Bandstand
  { const x = 361, z = 142, y = 116; box(x, y, z, x + 14, y + 3, z + 14, M.STONE); box(x, y + 3, z, x + 14, y + 4, z + 14, M.TERRA); for (let u = 0; u < 14; u++) for (const [a, b] of [[x + u, z], [x + u, z + 13], [x, z + u], [x + 13, z + u]]) { if (b === z + 13 && u > 4 && u < 9) continue; set(a, y + 2, b, M.BLUE); if (u % 2) { set(a, y + 4, b, M.WHITE); set(a, y + 5, b, M.WHITE); } set(a, y + 6, b, M.BLUE); }
    for (const [a, b] of [[x, z], [x + 13, z], [x, z + 13], [x + 13, z + 13]]) for (let v = 3; v < 14; v++) set(a, y + v, b, v < 7 ? M.WHITE : M.BLUE); roof(c, x, z, x + 14, z + 14, y + 14, 'hip', .5, 0, M.WHITE); box(x + 1, y + 13, z + 1, x + 13, y + 14, z + 13, M.WHITE); claim(x, z, x + 14, z + 14, y); for (let k = 0; k < 3; k++) box(x + 5, y, z + 14 + k, x + 9, y + 3 - k, z + 15 + k, M.STEP); set(x + 6, y + 12, z + 6, M.LAMP); lamps.push([x + 6, y + 12, z + 6]); }
  // School with the round porch
  { const y = 86; house(c, { x: 470, z: 364, w: 32, d: 19, y, h: 13, roof: 'hip', frame: 'STONEF', gap: 7, noDoor: 1, sides: 'sne', chim: [] }); const cx = 470, cz = 373; for (let z = -11; z <= 11; z++) for (let x = -11; x <= 0; x++) { const d = Math.hypot(x, z); if (d > 10.6) continue; const X = cx + x, Z = cz + z; if (x < 0) col(X, Z, y, y + 16, 0); set(X, y - 1, Z, M.STONEF); set(X, y, Z, M.PAVE); if (x < 0 && d > 9.4) { const a = Math.round(Math.atan2(z, x) * 7); if (a % 4 === 0) col(X, Z, y + 1, y + 10, M.FRAME); } col(X, Z, y + 10, y + 12, d > 9 ? M.WHITE : M.EAVE); set(X, y + 12, Z, d > 9 ? M.OCHRE : M.WHITE); const h = Math.floor((10.6 - d) * .5); for (let v = 0; v <= h; v++) set(X, y + 13 + v, Z, v === h ? M.ROOFX : M.WHITE); lock[I(X, Z)] = 7; }
    for (let z = -6; z <= 6; z++) for (let v = 2; v < 8; v++) set(470, y + v, cz + z, Math.abs(z) < 2 ? M.DGREEN : Math.abs(z) > 3 ? ((v + z) % 3 ? M.AZW : M.AZB) : M.WHITE); lampPost(456, 86, 390); }
  // Tile-fronted house with the wavy gables
  { const y = 81; const h = house(c, { x: 401, z: 302, w: 39, d: 19, y, h: 13, roof: 'gx', trim: 'STONEF', gap: 8, door: 4, doorCol: 'DBLUE', chim: [[20, 8, 6]] }); for (const cx of [411, 430]) for (let u = -9; u <= 9; u++) { const t = Math.round(5.5 * Math.cos(u / 9 * 1.45)); for (let v = 0; v <= t; v++) { set(cx + u, y + 13 + v, 321, v === t ? M.RIDGE : M.WHITE); set(cx + u, y + 13 + v, 320, M.WHITE); } if (Math.abs(u) < 7) for (let v = 0; v < t - 1; v++) { const e = Math.abs(u) === 6 || v === 0 || v === t - 2; set(cx + u, y + 13 + v, 321, e ? M.AZB : (u * u + v * 3) % 5 < 2 ? M.AZB : (u + v) % 3 ? M.AZW : M.AZY); } } }
  // Ruin on the rubble slope
  { const y = Math.round(gh[I(372, 300)]); for (let z = 294; z < 308; z++) for (let x = 366; x < 381; x++) { const e = x === 366 || x === 380 || z === 294 || z === 307; col(x, z, y - 4, y, M.STONE); if (e) { const t = 4 + n2(x * .3, z * .3) * 9 | 0; col(x, z, y, y + t, M.CREAM); if (R() < .3) set(x, y + 3, z, 0); } lock[I(x, z)] = 7; } }

  // Lookout: bench, wooden shelter frame, boulders
  { const y = Math.round(gh[I(236, 622)]); P('bench', 226, y, 620, 3.14); const bx = 246, bz = 628; for (const [a, b] of [[0, 0], [9, 0]]) { col(bx + a, bz + b, y, y + 11, M.WOOD); } for (let u = -1; u <= 10; u++) { for (const [b, v] of [[-2, 10], [-1, 11], [0, 12], [1, 11], [2, 10]]) set(bx + u, y + v, bz + b, M.WOODD); if (u > 0 && u < 9) { set(bx + u, y + 7, bz, M.WOOD); set(bx + u, y + 3, bz, M.WOOD); } } }

  // Street furniture: lamps, poles with wires, cars, pots, laundry
  for (const [x, z] of [[224, 330], [262, 330], [300, 330], [340, 329], [384, 333], [432, 346], [468, 344], [398, 190], [340, 206], [292, 232], [226, 256], [270, 170], [226, 138], [440, 224], [428, 126], [412, 62], [452, 420], [404, 552], [260, 616], [318, 594]]) { const i = I(x, z), y = topOf(x, z); if (y < 160 && lock[i] !== 7) lampPost(x, y, z); }
  const poles = [[[196, 292], [232, 252], [280, 248], [322, 212], [356, 192], [410, 194], [440, 210], [462, 250], [480, 290], [474, 330], [430, 330], [388, 318], [352, 314]], [[410, 194], [431, 150], [424, 100], [404, 40], [402, 4]], [[430, 330], [438, 384], [434, 424], [440, 470], [424, 530], [380, 562], [323, 577], [274, 602]]];
  const tops = new Map(); for (const line of poles) { const pts = []; for (const [x, z] of line) { const k = x + ',' + z; if (!tops.has(k)) { const y = topOf(x, z); col(x, z, y, y + 26, M.WOODD); for (let a = -2; a <= 2; a++) set(x + a, y + 24, z, M.WOODD); tops.set(k, [x + .5, y + 25, z + .5]); lock[I(x, z)] = 7; } pts.push(tops.get(k)); } for (let i = 0; i < pts.length - 1; i++) props.push({ t: 'wire', a: pts[i], b: pts[i + 1] }); }
  for (const [x, z, r, cc] of [[384, 334, 1.75, 'CLOTHW'], [402, 338, 1.9, 'CLOTHB'], [356, 317, 1.6, 'CLOTHR'], [451, 329, 2.49, 'CLOTHY'], [404, 200, 1.9, 'CLOTHW'], [420, 96, .2, 'CLOTHR']]) P('car', x, topOf(x, z), z, r, { c: cc });
  for (const [x, z] of [[212, 320], [230, 320], [236, 320], [262, 320], [280, 320], [299, 320], [320, 320], [208, 347], [222, 347], [170, 332], [186, 330], [262, 350], [296, 352], [248, 235], [272, 235], [344, 204], [381, 172], [394, 172], [404, 323], [428, 323]]) { const y = topOf(x, z); if (y < 150) P('pot', x + .5, y, z + .5, R() * 6, { k: R() * 3 | 0 }); }
  P('table', 246, 79, 321, 0); P('parasol', 246, 79, 321, 0, { c: 'CLOTHW' }); P('table', 292, 79, 321, 0); P('laundry', 212, 74, 349, 0, { n: 12 }); P('laundry', 300, 77.5, 345, 0, { n: 10 }); P('laundry', 316, 107, 240, 1.57, { n: 9 });
  // Beach
  for (const [x, z, r, cc] of [[222, 490, .3, 'CLOTHR'], [232, 506, -.2, 'CLOTHB'], [216, 520, .5, 'CLOTHY'], [210, 548, .1, 'CLOTHW']]) { const y = topOf(x, z); P('parasol', x, y, z, 0, { c: cc }); P('towel', x + 5, y, z + 1, r, { c: cc }); }
  P('boat', 242, topOf(242, 486), 486, 2.2, { c: 'CLOTHB' }); P('board', 236, topOf(236, 473), 473, .2); P('board', 238, topOf(238, 483), 483, .1, { c: 'CLOTHY' });
}

// Last of all, when every wall and rock stands: small repairs, so nothing that is built by chance moves.
export function mend(c) {
  const { I, H, W, vox, fine, get, gh, gm, h2, lock } = c, put = (x, y, z, m) => { vox[I(x, z) * H + y] = m; const k = fine.at(x, y, z); if (k >= 0) fine.blk[k] = 0; };
  // The beach stairs come out between the rocks: a cleft, narrow at the sand and wider above.
  for (let z = 470; z < 488; z++) for (let x = 236; x < 247; x++) { const i = I(x, z), a = Math.abs(z + .5 - 479); if (vox[i * H + 17] === M.STEP || gh[i] < 18) continue; for (let y = 18; y < 40; y++) if (a < 2.3 + (y - 18) * .22 + h2(x * 3 + (y >> 1), z) * .9) put(x, y, z, 0); if (!get(x, 18, z) && a < 2.6) { for (let y = 14; y < 18; y++) put(x, y, z, M.SAND); gh[i] = 18; gm[i] = M.SAND; } }
  // The slit around the row of houses below the terrace lane is closed. It was two voxels wide, and whoever got in was out of sight under the roofs.
  for (let z = 332; z < 351; z++) for (let x = 297; x < 322; x++) { const i = I(x, z); if ((z > 333 && x > 298 && x < 320) || gh[i] > 60) continue; const e = x === 321 ? Math.max(76, gh[I(322, z)] + 3) : 76; for (let y = 56; y < e; y++) put(x, y, z, y < e - 1 || x === 321 ? M.WHITE : M.TERRA); gh[i] = e; gm[i] = M.TERRA; lock[i] = 7; }
}
