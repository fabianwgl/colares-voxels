// Houses for the country outside the village: small models with the same parts as the village houses, in fewer voxels.
// Sizes are in steps of 7.5 cm. `step` is how many of them make one model voxel, as for the trees in grow.js.
import { M } from './materials.js';

const { floor, max, min, round, ceil, hypot, cos, sin } = Math, hash = (a, b) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const ROOF = [M.TILE1, M.TILE2, M.TILE1, M.TILE3, M.TILE2, M.TILE4], EDGE = 14, DEEP = 32;
// w, d: footprint, h: wall height, two: two floors, side: a lower wing on the east side, porch: a tiled roof over the door, vine: bougainvillea on the front
const KINDS = [
  { w: 60, d: 46, h: 38, roof: 'x', wall: M.WHITE, trim: M.BLUE, shut: 0, door: M.DBLUE, vine: 1 },
  { w: 58, d: 50, h: 66, roof: 'hip', wall: M.WHITE, trim: M.STONEF, shut: M.SHUTG, door: M.DGREEN, two: 1, porch: 1 },
  { w: 44, d: 48, h: 40, roof: 'z', wall: M.CREAM, trim: M.WHITE, shut: M.SHUT, door: M.DWOOD, side: 24, vine: 1 },
  { w: 48, d: 44, h: 64, roof: 'x', wall: M.WHITE, trim: M.OCHRE, shut: 0, door: M.DRED, two: 1, side: 22 },
  { w: 64, d: 44, h: 38, roof: 'hip', wall: M.WHITE, trim: M.STONEF, shut: M.SHUT, door: M.DBLUE, porch: 1 },
];
function build(o, step, set) {
  const { w, d, h, wall, trim } = o, box = (x0, y0, z0, x1, y1, z1, m) => { const a = floor((x0 + EDGE) / step), b = floor((y0 + DEEP) / step), c = floor((z0 + EDGE) / step), A = max(a + 1, round((x1 + EDGE) / step)), B = max(b + 1, round((y1 + DEEP) / step)), C = max(c + 1, round((z1 + EDGE) / step)); for (let z = c; z < C; z++) for (let x = a; x < A; x++) for (let y = b; y < B; y++) set(x, y, z, m); };
  // the same box on any wall: u along it, v up, k outwards
  const on = (f, u0, v0, u1, v1, k0, k1, m, W = w) => f === 's' ? box(u0, v0, d + k0, u1, v1, d + k1, m) : f === 'n' ? box(u0, v0, -k1, u1, v1, -k0, m) : f === 'e' ? box(W + k0, v0, u0, W + k1, v1, u1, m) : box(-k1, v0, u0, -k0, v1, u1, m);
  const window = (f, u, v, n, W) => { const lit = hash(u * 7 + v, n) > .45 ? M.GLASSLIT : M.GLASS; if (step < 4) on(f, u - 2, v - 2, u + 10, v + 16, 0, 2, M.STONEF, W); on(f, u, v, u + 8, v + 14, 0, 2, 0, W); on(f, u, v, u + 8, v + 14, -2, 0, lit, W); if (step < 4) { on(f, u + 3, v, u + 5, v + 14, -2, 0, M.MULLION, W); on(f, u, v + 6, u + 8, v + 8, -2, 0, M.MULLION, W); on(f, u - 2, v - 2, u + 10, v, 0, 4, M.CAP, W); } if (o.shut) for (const a of [u - 6, u + 10]) for (let q = 0; q < 14; q += step) on(f, a, v + q, a + 4, v + q + step, 0, 2, step < 4 && q / step % 2 ? (o.shut === M.SHUTG ? M.SHUTGD : M.SHUTD) : o.shut, W); };
  const tiles = (x0, z0, x1, z1, y, kind, slope) => { // rows of round tiles running down the slope, over a pale eave
    for (let z = z0; z < z1; z += step) for (let x = x0; x < x1; x += step) { const zi = min(z - z0, z1 - step - z), xi = min(x - x0, x1 - step - x), across = kind === 'x' || (kind === 'hip' && zi <= xi), run = kind === 'x' ? zi : kind === 'z' ? xi : min(zi, xi), row = floor((across ? x : z) / 4), hump = floor((across ? x : z) / step) % 2 && step < 4 ? step : 0, top = y + floor(run * slope / step) * step, edge = kind === 'x' ? xi === 0 : kind === 'z' ? zi === 0 : false;
      box(x, y, z, x + step, top + step, z + step, edge || (xi > 4 && zi > 4) ? wall : M.EAVE); box(x, top + step, z, x + step, top + 2 * step + hump, z + step, hash(row, floor(run / 6)) > .93 ? M.TILE5 : ROOF[floor(hash(row * 3 + 1, floor(run / 6)) * 6)]); }
  };
  const body = (x0, x1, H) => { box(x0, -DEEP, 0, x1, 4, d, M.STONE); box(x0, 0, 0, x1, H, d, wall); };
  body(0, w, h); if (trim !== M.STONEF) { box(-1, -8, -1, w + 1, 6, d + 1, trim); box(0, 6, 0, w, h, d, wall); }
  for (const x of [-1, w - 3]) for (const z of [-1, d - 3]) box(x, -8, z, x + 4, h, z + 4, trim); if (o.two) box(-2, h / 2 - 1, -2, w + 2, h / 2 + 2, d + 2, trim === M.STONEF ? M.CAP : trim); box(-3, h - 4, -3, w + 3, h, d + 3, M.CAP);
  tiles(-6, -6, w + 6, d + 6, h, o.roof, .5);
  if (o.side) { const s = o.side, W = w + s; box(w, -DEEP, 6, W, 4, d, M.STONE); box(w, 0, 6, W, 32, d, wall); box(W - 4, -8, d - 4, W + 1, 32, d + 1, trim); box(w, 29, 4, W + 2, 32, d + 2, M.CAP); for (let x = 0; x < s + 6; x += step) for (let z = 2; z < d + 5; z += step) { const y = 32 + floor((s + 6 - x) * .4 / step) * step; box(w + x, 32, z, w + x + step, y, z + step, wall); box(w + x, y, z, w + x + step, y + step + (step < 4 && floor(z / step) % 2 ? step : 0), z + step, ROOF[floor(hash(floor(z / 4), floor(x / 6)) * 6)]); } window('s', w + s / 2 - 4, 10, 5); window('e', d / 2, 10, 6, W); }
  const door = round(w * (o.w > 56 ? .5 : .3)) - 6; on('s', door - 3, 0, door + 15, 30, 0, 2, trim === M.WHITE ? M.STONEF : trim); on('s', door, 0, door + 12, 27, 0, 2, 0); on('s', door, 0, door + 12, 27, -2, 0, o.door); if (step < 4) { on('s', door + 2, 20, door + 10, 25, -2, 0, M.GLASSLIT); on('s', door + 5, 0, door + 7, 20, -2, 0, M.WOODD); } on('s', door - 4, -DEEP, door + 16, 2, 0, 8, M.STEP);
  for (let v = 12; v < h - 16; v += h / (o.floors || 2)) { for (const f of ['s', 'n']) for (let u = 9; u < w - 14; u += 19) if (f === 'n' || v > 20 || u > door + 20 || u < door - 16) window(f, u, v, f === 's' ? 1 : 2); for (const f of o.side && v < 20 ? ['w'] : ['e', 'w']) for (const u of [9, d - 17]) window(f, u, v, f === 'e' ? 3 : 4); }
  if (o.porch) { for (let k = 0; k < 14; k += step) { const y = 34 + floor((14 - k) * .4 / step) * step; on('s', door - 8, 32, door + 20, y, k, k + step, M.EAVE); for (let u = door - 8; u < door + 20; u += step) on('s', u, y, u + step, y + step, k, k + step, ROOF[floor(hash(floor(u / 4), k) * 6)]); } for (const u of [door - 7, door + 16]) { on('s', u, 0, u + 3, 32, 10, 13, M.WHITE); on('s', u, -DEEP, u + 3, 0, 10, 13, M.STONE); } }
  if (o.vine) for (let k = 0; k < 180 / step; k++) { const v = hash(k, 5) * 30, u = w - 12 + (hash(k, 9) - .5) * (4 + v * .5); on('s', u, v, u + 3, v + 3, 0, 2 + hash(k, 11) * 3, hash(k, 3) > .45 ? M.BOUGAIN : hash(k, 4) > .5 ? M.BUSH2 : M.BUSH1); }
  const cx = round(w * .22), cz = round(d * .3), top = h + d * .28 + 12; box(cx, h, cz, cx + 8, top, cz + 6, M.WHITE); box(cx - 1, top, cz - 1, cx + 9, top + 2, cz + 7, M.CAP); box(cx + 1, top + 2, cz + 1, cx + 7, top + 5, cz + 5, M.SLATE); box(cx - 1, top + 5, cz - 1, cx + 9, top + 7, cz + 7, M.TILE2);
}
export const HOMES = KINDS.map((o, i) => ({ name: 'home' + i, r: hypot(o.w + (o.side || 0), o.d) / 8 + 1, h: (o.h + o.d * .3 + 20) / 4 }));
export function wildHomes(step) { return KINDS.map((o, i) => { const W = o.w + (o.side || 0); return { name: 'home' + i, size: [ceil((W + 2 * EDGE) / step) + 1, ceil((o.h + DEEP + 48) / step), ceil((o.d + 2 * EDGE) / step) + 1], o: [(W / 2 + EDGE) / step, DEEP / step, (o.d / 2 + EDGE) / step], s: step / 4, fill: set => build(o, step, set) }; }); }

// ---------- gardens ----------
// What stands around a garden, as in the photos of the real village: a white wall with a pale cap, a wall of rough stones, or a cut hedge on a low wall. One model is one side, 26 voxels long with a pillar at each end, and goes deep into the ground, because each side stands at the height of its own ground. The second model of a kind has a gate.
export const SIDE = 26; const LONG = SIDE * 4, GEDGE = 6, GATE = [44, 60], KIND = ['white', 'stone', 'hedge'];
function fence(kind, gate, step, set) {
  const box = (x0, y0, z0, x1, y1, z1, m) => { const a = floor((x0 + GEDGE) / step), b = floor((y0 + DEEP) / step), c = floor((z0 + GEDGE) / step), A = max(a + 1, round((x1 + GEDGE) / step)), B = max(b + 1, round((y1 + DEEP) / step)), C = max(c + 1, round((z1 + GEDGE) / step)); for (let z = c; z < C; z++) for (let x = a; x < A; x++) for (let y = b; y < B; y++) set(x, y, z, m); };
  const wall = [M.WHITE, M.STONE2, M.WHITE][kind], tall = [16, 14, 8][kind], cap = [M.CAP, M.BOULDER3, M.CAP][kind];
  const run = (a, b) => {
    box(a, -DEEP, -2, b, kind === 1 ? 0 : 3, 2, M.STONE); box(a, kind === 1 ? 0 : 3, -2, b, tall, 2, wall); if (kind !== 1) box(a, tall, -3, b, tall + 2, 3, cap);
    if (kind === 1) for (let x = a; x < b; x += 6) for (let y = 0; y < tall + 4; y += 5) { const r = hash(x * 3 + 1, y); if (y >= tall ? r > .45 : r > .55) box(x, y, -2 - (r > .8 ? 1 : 0), x + 6, min(y + 5, tall + 3), 2 + (r > .7 ? 1 : 0), r > .85 ? M.BOULDER3 : r > .7 ? M.BOULDER1 : M.STONE); }
    if (kind === 2) for (let x = a; x < b; x += step * 2) for (let y = tall + 2; y < 19; y += step * 2) { const r = hash(x + 7, y * 3), q = r > .75 ? 5 : 4; box(x, y, -q, x + step * 2, y + step * 2, q, r > .8 ? M.BUSH2 : r > .35 ? M.BUSH1 : M.LEAFLO); }
  };
  if (gate) { run(0, GATE[0]); run(GATE[1], LONG); for (const x of [GATE[0] - 5, GATE[1]]) { box(x, -DEEP, -3, x + 5, 0, 3, M.STONE); box(x, 0, -3, x + 5, 20, 3, kind === 1 ? M.STONE : M.WHITE); box(x - 1, 20, -4, x + 6, 22, 4, M.CAP); } box(GATE[0], -DEEP, -3, GATE[1], 1, 3, M.STEP); const m = [M.DBLUE, M.WOODD, M.DGREEN][kind]; for (let x = GATE[0]; x < GATE[1]; x += step * 2) box(x, 2, -1, x + step, 15, 1, m); for (const y of [4, 12]) box(GATE[0], y, -1, GATE[1], y + 2, 1, m); } else run(0, LONG);
  for (const x of [-3, LONG - 2]) { box(x, -DEEP, -3, x + 5, 0, 3, M.STONE); box(x, 0, -3, x + 5, tall + 5, 3, kind === 1 ? M.STONE : M.WHITE); box(x - 1, tall + 5, -4, x + 6, tall + 7, 4, cap); }
}
export const wildGardens = step => KIND.flatMap((n, k) => [0, 1].map(g => ({ name: n + (g ? 'Gate' : 'Wall'), size: [ceil((LONG + 2 * GEDGE) / step) + 1, ceil((DEEP + 30) / step), ceil(2 * GEDGE / step) + 1], o: [(LONG / 2 + GEDGE) / step, DEEP / step, GEDGE / step], s: step / 4, fill: set => fence(k, g, step, set) })));
// The four sides around a house that is turned `turn` quarters: kind, middle, turn. The gate is on the side of its door.
export function garden(x, z, turn, kind) { const n = KIND[kind % 3], a = turn * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), H = SIDE / 2, at = (u, v) => [round((x + u * c + v * s) * 4) / 4, round((z - u * s + v * c) * 4) / 4]; return [[0, H + 2, 0, 'Gate'], [0, 2 - H, 0, 'Wall'], [H, 2, 1, 'Wall'], [-H, 2, 1, 'Wall']].map(([u, v, t, g]) => [n + g, ...at(u, v), (turn + t) % 4]); }

// ---------- the villas on the hill of Sintra (serra.js) ----------
const VILLAS = [
  { w: 96, d: 62, h: 92, roof: 'hip', wall: M.ROSE, trim: M.STONEF, shut: M.SHUTG, door: M.DGREEN, two: 1, floors: 3, tower: M.ROSE },
  { w: 74, d: 60, h: 70, roof: 'hip', wall: M.WHITE, trim: M.STONEF, shut: M.SHUTG, door: M.DWOOD, two: 1, side: 24, porch: 1 },
  { w: 66, d: 64, h: 96, roof: 'x', wall: M.OCHRE, trim: M.WHITE, shut: 0, door: M.DRED, two: 1, floors: 3 },
];
export const wildVillas = step => [...VILLAS.map((o, i) => { const W = o.w + (o.side || 0); return { name: 'villa' + i, size: [ceil((W + 2 * EDGE) / step) + 1, ceil((o.h + DEEP + 76) / step), ceil((o.d + 2 * EDGE) / step) + 1], o: [(W / 2 + EDGE) / step, DEEP / step, (o.d / 2 + EDGE) / step], s: step / 4, fill: set => { build(o, step, set); if (o.tower) { const box = (x0, y0, z0, x1, y1, z1, m) => { for (let z = floor((z0 + EDGE) / step); z < (z1 + EDGE) / step; z++) for (let x = floor((x0 + EDGE) / step); x < (x1 + EDGE) / step; x++) for (let y = floor((y0 + DEEP) / step); y < (y1 + DEEP) / step; y++) set(x, y, z, m); }, H = o.h + 34; box(0, 0, 38, 24, H, 62, o.tower); for (const v of [14, 44, 74, 104]) box(8, v, 60, 16, v + 14, 64, M.GLASS); box(-3, H - 3, 35, 27, H, 65, M.CAP); for (let k = 0; k < 15; k += step) box(-3 + k, H + k * 1.3, 35 + k, 27 - k, H + (k + step) * 1.3 + step, 65 - k, k % 8 < 4 ? M.TILE1 : M.TILE2); } } }; }),
  // piles of round granite blocks
  ...[0, 1, 2].map(i => { const R = 30, w = ceil(2 * R / step) + 4; return { name: 'crag' + i, size: [w, ceil(56 / step) + 2, w], o: [w / 2, 16 / step, w / 2], s: step / 4, fill: set => { for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, d = k ? 7 + hash(k, i) * 12 : 0, r = k ? 8 + hash(k, i + 5) * 9 : 17, cx = w / 2 + cos(a) * d / step, cz = w / 2 + sin(a) * d / step, cy = (16 + (k ? hash(k, i + 9) * (26 - d) : 6)) / step, q = r / step, sx = .85 + hash(k, 3 + i) * .4, m = [M.BOULDER3, M.BOULHI, M.BOULDER3, M.BOULDER1][k % 4]; for (let c = -ceil(q * 1.3); c <= q * 1.3; c++) for (let b = -ceil(q); b <= q; b++) for (let e = -ceil(q * 1.3); e <= q * 1.3; e++) if (hypot(e / sx, b * 1.15, c * sx) <= q) set(floor(cx + e), floor(cy + b), floor(cz + c), b < -q * .3 ? M.BOULDER1 : hash(e + k * 31, c * 7 + b) > .93 ? M.MOSS : m); } } }; })];
