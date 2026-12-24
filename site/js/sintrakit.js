// Tools for the landmarks of Sintra: bodies, arched openings, crenellations, turned shapes like cones and columns, all in small voxels of 7.5 cm.
import { M } from './materials.js';
import { K } from './sintracolors.js';
import { wallFrame, tiles, cornice } from './facade.js';
import { roof } from './village.js';

const { abs, max, min, hypot, floor, ceil, sqrt, round, atan2 } = Math;
export function kit(c) {
  const { fine, set, get, col, box, inb, I, lock, gh, gf, gm, W, H } = c, late = f => c.late.push(f);
  // Level ground that belongs to a building.
  const claim = (x0, z0, x1, z1, y, m, l = 7) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (inb(x, z)) { const i = I(x, z); col(x, z, y, min(H, y + 60), 0); for (let v = y - 1; v > 0 && (v > y - 4 || !get(x, v, z)); v--) set(x, v, z, M.STONE2); if (m) set(x, y - 1, z, m); gh[i] = gf[i] = y; gm[i] = m || M.STONE2; lock[i] = l; } };
  // A solid block from y0 to y1 with its foundation. A storey that sticks out over the one below has none: foot 0.
  const body = (x0, z0, x1, z1, y0, y1, m, foot = m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (inb(x, z)) { const i = I(x, z); col(x, z, y0, y1, m); if (!foot) continue; for (let v = y0 - 1; v > 0 && (v > y0 - 6 || !get(x, v, z)); v--) set(x, v, z, foot); gh[i] = gf[i] = y0; lock[i] = 7; } };
  const wall = (f, x0, y, z0, x1, z1) => wallFrame(fine, f, x0, y, z0, x1, z1);
  // A roof of tiles over a body whose walls end at y.
  const cover = (x0, z0, x1, z1, y, type, slope, old, m, line) => { const t = roof(c, x0, z0, x1, z1, y, type, slope, old, m); late(() => { for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) if ((x < x0 || z < z0 || x >= x1 || z >= z1) && get(x, y - 1, z) === M.EAVE) fine.wipe(x, y - 1, z, x + 1, y, z + 1); tiles(c, x0, z0, x1, z1, y, type, slope, old, m); for (const f of type === 'gx' ? 'sn' : type === 'gz' ? 'ew' : 'snew') cornice(wall(f, x0, y - 12, z0, x1, z1), 48, line || M.MULLION); }); return t; };
  // Half the width of an opening at height b; g makes it wider all round.
  const reach = (kind, half, h, b, g = 0) => { if (b < -g) return -1; if (kind === 'flat') return b < h + g ? half + g : -1; if (b < h) return half + g; if (kind === 'point') { const R = half * 1.9, d = (R + g) ** 2 - (b - h) ** 2; return d < 0 ? -1 : sqrt(d) - (R - half); } if (kind === 'shoe') { const R = half * 1.22, y = h + sqrt(R * R - half * half), d = (R + g) ** 2 - (b - y) ** 2; return d < 0 ? -1 : sqrt(d); } const d = (half + g) ** 2 - (b - h) ** 2; return d < 0 ? -1 : sqrt(d); };
  // An opening in a wall frame F, all in small voxels: left edge u, bottom v, width w, height h up to where the arch begins. o: kind flat round point shoe, frame, fw its width, deep, fill, bars.
  const hole = (F, u, v, w, h, o = {}) => {
    const { kind = 'round', frame = K.GRAN1, fw = 2, deep = 3, fill = M.GLASSLIT, bars = 6, bar = M.MULLION, sill = 1, step } = o, half = w / 2, cx = u + half, H1 = h + half * 2.6 + fw;
    for (let b = -fw; b < H1; b++) { const g = reach(kind, half, h, b, fw); if (g > 0 && frame) F.box(round(cx - g), v + b, -1, round(cx + g), v + b + 1, 1, step && step(b) || frame); }
    for (let b = 0; b < H1; b++) { const g = reach(kind, half, h, b); if (g <= .3) continue; const a = round(cx - g), d = round(cx + g); F.box(a, v + b, -1, d, v + b + 1, 0, 0); F.box(a, v + b, 0, d, v + b + 1, deep, 0); F.box(a, v + b, deep, d, v + b + 1, deep + 1, fill); if (bar && fill !== M.EYE) { F.box(a, v + b, deep - 1, a + 1, v + b + 1, deep, bar); F.box(d - 1, v + b, deep - 1, d, v + b + 1, deep, bar); if (b === 0 || b % bars === 0) F.box(a, v + b, deep - 1, d, v + b + 1, deep, bar); else if (w > 7) F.box(round(cx) - 1, v + b, deep - 1, round(cx) + 1, v + b + 1, deep, bar); } }
    if (sill && frame) F.box(u - fw - 1, v - fw - 1, -2, u + w + fw + 1, v - fw + 1, 0, frame);
  };
  // Two round arches with a thin column between them, in one stone frame.
  const twin = (F, u, v, w, h, o = {}) => { const s = (w - 2) / 2; F.box(u - 3, v - 3, -1, u + w + 3, v + h + s / 2 + 5, 1, o.frame || K.GRAN1); F.box(u - 4, v + h + s / 2 + 5, -2, u + w + 4, v + h + s / 2 + 6, 1, o.frame || K.GRAN1); for (const a of [u, u + s + 2]) hole(F, a, v, s, h, { ...o, fw: 0, frame: 0, sill: 0 }); F.box(u - 4, v - 4, -2, u + w + 4, v - 2, 0, o.frame || K.GRAN1); };
  // Pointed merlons along the top of a wall: 5 wide, 9 high, 3 apart.
  const crown = (F, T, m, w = 5, gap = 3, tall = 9, from = 0, to = F.L) => { F.box(from, T - 3, -2, to, T - 1, 0, m); const n = floor((to - from + gap) / (w + gap)), o = from + (to - from + gap - n * (w + gap) >> 1); for (let k = 0; k < n; k++) for (let b = 0; b < tall; b++) { const e = max(0, b - (tall - ceil(w / 2))), a = o + k * (w + gap) + e; if (a < a + w - 2 * e) F.box(a, T + b, 0, a + w - 2 * e, T + b + 1, 4, m); } };
  const blocks = (F, m, v0, v1, w = 9, w2 = 6) => { for (let v = v0; v < v1; v++) { const k = floor((v - v0) / 6) % 2 ? w2 : w; if ((v - v0) % 6 === 5) continue; F.box(-1, v, -1, k, v + 1, 1, m); F.box(F.L - k, v, -1, F.L + 1, v + 1, 1, m); } };
  const streaks = (F, m, n, V0, V1, seed) => { let s = seed | 1; const r = () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296); for (let k = 0; k < n; k++) { const u = floor(r() * F.L), t = V1 - floor(r() * r() * (V1 - V0)), l = 6 + r() * 16; for (let b = 0; b < l; b++) if (F.at(u, t - b, 0)) F.box(u, t - b, 0, u + 1, t - b + 1, 1, m); } };
  const METRIC = { round: hypot, oct: (a, b) => max(abs(a), abs(b), (abs(a) + abs(b)) * .7071), square: (a, b) => max(abs(a), abs(b)), hex: (a, b) => max(abs(a), abs(a) * .5 + abs(b) * .866) };
  // A shape turned around an upright axis. Middle x z and heights in world voxels, r(t, y) gives the radius in world voxels for t 0 to 1, mat(y, angle, d) the colour; y counts small voxels from the foot.
  const turned = (cx, cz, y0, y1, r, mat, shape = 'round') => {
    const D = METRIC[shape], X = cx * 4, Z = cz * 4, A = round(y0 * 4), B = round(y1 * 4), rad = []; let most = 0; for (let y = A; y < B; y++) { const q = r((y - A) / max(1, B - A - 1), y - A) * 4; rad.push(q); most = max(most, q); } const paint = typeof mat === 'function' ? mat : () => mat, x0 = floor((X - most) / 4), x1 = floor((X + most) / 4), z0 = floor((Z - most) / 4), z1 = floor((Z + most) / 4);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) for (let y = A >> 2; y <= B - 1 >> 2; y++) {
      if (!inb(x, z) || y < 0 || y >= H) continue; let n = 0; const cell = new Uint8Array(64); for (let q = 0; q < 64; q++) { const a = x * 4 + (q & 3) + .5 - X, b = z * 4 + (q >> 4) + .5 - Z, Y = y * 4 + (q >> 2 & 3); if (Y < A || Y >= B) continue; const d = D(a, b); if (d < rad[Y - A]) { cell[q] = paint(Y - A, atan2(b, a), d / 4); n++; } }
      if (!n) continue; const was = get(x, y, z); if (was && M.EAVE !== was && !fine.has(x, y, z) && n < 64) continue; if (n > 26) set(x, y, z, cell[21] || cell[42] || cell.find(v => v)); const o = fine.open(x, y, z, true); for (let q = 0; q < 64; q++) if (cell[q]) fine.cell[o + q] = cell[q]; }
  };
  const column = (cx, cz, y0, y1, r, m) => turned(cx, cz, y0, y1, (t, y) => y < 2 || y > (y1 - y0) * 4 - 3 ? r + .3 : r, m);
  const urn = (cx, cz, y, m, s = 1) => turned(cx, cz, y, y + 3 * s, t => (t < .15 ? .4 : t < .3 ? .2 : t < .75 ? .25 + sqrt(max(0, 1 - ((t - .52) / .25) ** 2)) * .4 : .18) * s, m);
  // A picture made of small tiles on a wall; pic(a, b) gives the colour or 0.
  const panel = (F, u, v, w, h, k, pic) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const m = pic(a, b); if (m) F.dot(u + a, v + b, k, m); } };
  const lamp = (x, y, z, h = 17) => { c.props.push({ t: 'lamp', x, y, z, h }); c.lamps.push([x, y + h - 2, z]); };
  return { claim, body, wall, cover, hole, twin, crown, blocks, streaks, turned, column, urn, panel, lamp, late };
}
