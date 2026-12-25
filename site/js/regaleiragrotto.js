// Below the garden of Quinta da Regaleira, and where one comes out again. The deep well: arches on slim columns around the shaft, niches in the outer wall, a rose of marble in the floor. Small lamps in the tunnel, which burn all day.
// And the lake at its end, Lago da Cascata: walls of holey limestone, an arch of rock across the water, a ledge from which it falls beside the mouth of the tunnel, and round stones to step on.
import { M } from './materials.js';
import { E, R } from './regaleiracolors.js';
import { rubble } from './regaleiragarden.js';
import { WELL, TUNNEL, ROADS } from './regaleiraplan.js';

const { floor, round, abs, max, min, hypot, cos, sin, sqrt, atan2, PI } = Math, TAU = 2 * PI, turn = a => (a % TAU + TAU) % TAU;
const w = WELL, DROP = (w.y1 - w.y0) / w.turns, BAY = TAU / 8, HIGH = .45 * TAU; // so far down the first turn has room for arches, too
export const roofed = (t, k) => k > 0 || t > HIGH;
const walk = (t, k) => w.y1 - (t / TAU + k) * DROP; // height of the winding walk after k turns and the angle t

// Everything here is only seen: the big voxels under it were set in regaleiraway.js.
export function shaft(c) {
  const f = c.fine, rub = rubble(c), n = 13, cells = new Map(); // which big voxels are drawn anew
  const redo = (x, y, z) => { const k = `${x},${y},${z}`; if (!cells.has(k)) { cells.set(k, 1); f.wipe(x, y, z, x + 1, y + 1, z + 1); } };
  for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) { const x = w.x + u, z = w.z + v, d = hypot(u, v), t = turn(atan2(v, u) - w.a), way = t < .42 || t > TAU - .12;
    if (d >= w.r0 && d < w.r1) for (let y = w.y0; y < w.y1 + 3; y++) { if (way && y > w.y1 - 5) continue; redo(x, y, z); } }
  for (let Z = -n * 4; Z < n * 4 + 4; Z++) for (let X = -n * 4; X < n * 4 + 4; X++) {
    const x = w.x * 4 + X, z = w.z * 4 + Z, p = (X + .5) / 4 - .5, q = (Z + .5) / 4 - .5, d = hypot(p, q), t = turn(atan2(q, p) - w.a), cx = x >> 2, cz = z >> 2, cd = hypot(cx - w.x, cz - w.z), way = t < .42 || t > TAU - .12;
    if (cd >= w.r0 && cd < w.r1) { // the ring with the arches; its big voxels are uneven, the drawn one is round
      const inner = d < w.r0 + .05, u = t * w.r1 * 4, bay = floor(t / BAY), mid = (bay + .5) * BAY, e = (t - mid) * w.r1 * 4, half = BAY * w.r1 * 2;
      for (let Y = w.y0 * 4; Y < (w.y1 + 3) * 4; Y++) { if (!cells.has(`${cx},${Y >> 2},${cz}`)) continue; const y = Y / 4; let k = w.turns - 1; while (k > 0 && walk(t, k - 1) <= y + .01) k--; let base = walk(t, k), h = y - base, m = 0;
        if (h < 0) { base = w.y0; h = y - base; k = w.turns; } const over = k > 0 ? walk(t, k - 1) - 1.6 : w.y1 + 3, parapet = k < w.turns ? 3 : 0;
        if (h < parapet) m = h > 2.45 ? R.OLD1 : rub(u, Y); // the low wall, with a pale stone on top
        else if (k === 0 && t <= HIGH) m = 0;
        else if (y >= over) m = rub(u, Y);
        else { const floorMid = k < w.turns ? walk(mid, k) : w.y0, topMid = k > 0 ? walk(mid, k - 1) - 1.6 : w.y1 + 3, r = half - 2, spring = (topMid - floorMid) * 4 - r - 3, g = Y - floorMid * 4; // one arch for each bay, all upright
          if (topMid - floorMid < 5.5) m = rub(u, Y); else if (g > spring) { const l = sqrt(max(0, r * r - e * e)); m = abs(e) > r || g - spring > l ? g - spring < l + 1.6 && abs(e) < r + 1.6 ? R.OLD1 : rub(u, Y) : 0; } else if (half - abs(e) < (g > spring - 3 || g < parapet * 4 + 2 ? 2.4 : 1.3)) m = R.STONE3; }
        if (m && !inner) f.set(x, Y, z, m); else if (m) f.set(x, Y, z, m); }
      continue; }
    if (cd > w.r2 && cd <= w.r2 + 1.2) { // the outer wall: rough stones, and 23 niches that follow the walk
      const u = t * w.r2 * 4; for (let Y = w.y0 * 4; Y < (w.y1 + 3) * 4; Y++) { const y = Y / 4; if (way && y >= w.y1 - 1 || !c.get(cx, Y >> 2, cz)) continue; let m = rub(u + 40, Y);
        for (let i = 1; i < 24; i++) { const s = i / 23.4 * w.turns * TAU, a = s % TAU, g = (y - walk(a, floor(s / TAU))) * 4 - 6, e = abs(turn(t - a + PI) - PI) * w.r2 * 4; if (e > 7 || g < -1 || g > 27) continue; const top = 17 + sqrt(max(0, 25 - e * e)); if (e < 5 && g >= 0 && g < top) { m = d < w.r2 + .75 ? 0 : E.DARK; break; } if (e < 6.4 && g < top + 1.6) m = R.OLD2; }
        f.set(x, Y, z, m); }
      continue; }
    if (cd <= w.r2) { // the floor: a cross and a compass rose of pale and red marble, in a dark ring
      const a = turn(atan2(q, p) + .4), s = abs(turn(a + PI / 4) % (PI / 2) - PI / 4), along = cos(s) * d, across = sin(s) * d; let m = d > 6.3 ? rub(X, Z) : d > 5.75 ? E.DARK : d < 1 ? R.BRICK : along > 3.1 && along < 5.3 && across < (5.3 - along) * .62 ? R.BRICK : along < 3.1 && across < .35 + along * .24 ? R.STONE3 : (floor(a * 8 / TAU) & 1) ^ (d > 3.4) ? R.MARBLE : R.MARBLE2;
      if (cd < w.r1 + 1.5 || d <= 6.3) f.set(x, w.y0 * 4 - 1, z, m); } }
}

// Small lamps on the ground along the wall of the tunnel, now on the left, now on the right
export function lamps(c) {
  const line = c.curve(TUNNEL, 1); let at = 7, side = 1; for (let i = 0; i < line.length - 1; i++) { if (i < at) continue; const [x, z] = line[i], [a, b] = line[i + 1], l = hypot(a - x, b - z) || 1; at += 13; side = -side;
    for (let r = 3.6; r > 2; r -= .2) { const X = x - (b - z) / l * r * side, Z = z + (a - x) / l * r * side, j = c.I(floor(X), floor(Z)); if (c.get(floor(X), w.y0, floor(Z)) || !c.get(floor(X), w.y0 - 1, floor(Z))) continue; const u = floor(X * 4), v = floor(Z * 4), y = w.y0 * 4; c.fine.box(u - 1, y, v - 1, u + 2, y + 1, v + 2, M.IRON); c.fine.box(u - 1, y + 1, v - 1, u + 2, y + 4, v + 2, R.BULB); c.fine.box(u - 1, y + 4, v - 1, u + 2, y + 5, v + 2, M.IRON); c.lamps.push([floor(X), w.y0 + 1.5, floor(Z), -1.3]); break; } }
}

// ---------- the lake ----------
const LAKE = { x0: 324, x1: 364, z0: 398, z1: 438, y: 98 }, FALL = [353, 416], ARCH = [[361, 422, 112], [354, 422, 110.5], [346, 423, 109.5], [338, 424.5, 107], [332, 426, 101.5]], PILLAR = [345.5, 423.5];
// The big voxels: stones with one voxel of water between them instead of a dam, the falling water, the arch.
export function lake(c) {
  const { I, get, set, gh, gf, gm, lock, n3, vox, H } = c, p = c.curve(ROADS.find(r => r.n === 'stones in the lake').p, .5), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); c.steps = [];
  const near = (x, z) => { let d = 9, k = 0; p.forEach((q, i) => { const e = hypot(x + .5 - q[0], z + .5 - q[1]); if (e < d) { d = e; k = i; } }); return [d, s[k]]; }, wet = i => get(i % c.W, LAKE.y, i / c.W | 0) === M.WPOOL;
  const dam = []; for (let z = LAKE.z0; z < LAKE.z1; z++) for (let x = LAKE.x0; x < LAKE.x1; x++) { const i = I(x, z); if (gh[i] !== 102 || (lock[i] !== 2 && lock[i] !== 1)) continue; const [d, k] = near(x, z); if (d > 2.7 || k < 5 || k > s.at(-1) - 3) continue; dam.push([i, x, z, k]); }
  for (const [i, x, z, k] of dam) { const gap = (k - 5) % 4.1 > 3; for (let y = LAKE.y; y < 102; y++) set(x, y, z, 0); if (gap) { set(x, LAKE.y - 1, z, M.BOULDER2); set(x, LAKE.y, z, M.WPOOL); set(x, LAKE.y + 1, z, M.WPOOL); gh[i] = gf[i] = LAKE.y; gm[i] = M.BOULDER2; } else { for (let y = LAKE.y; y < 101; y++) set(x, y, z, M.STONE2); gh[i] = gf[i] = 101; gm[i] = M.STONE2; } }
  const [fx, fz] = FALL; for (const z of [fz, fz + 1]) for (let y = LAKE.y + 2; y < 116; y++) if (!get(fx, y, z)) set(fx, y, z, M.WFALL);
  c.arch = c.curve(ARCH, 2); for (const [x, z, y] of c.arch) for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) for (let q = -2; q <= 1; q++) { const X = floor(x) + u, Z = floor(z) + v, Y = floor(y) + q; if (hypot(X + .5 - x, Z + .5 - z, (Y + .5 - y) * 1.3) < 1.7 && !get(X, Y, Z)) set(X, Y, Z, M.BOULDER2); }
  for (let y = LAKE.y; y < 109; y++) { const r = 1.1 + max(0, 102 - y) * .3; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const X = floor(PILLAR[0]) + u, Z = floor(PILLAR[1]) + v; if (hypot(X + .5 - PILLAR[0], Z + .5 - PILLAR[1]) < r) { set(X, y, Z, M.BOULDER2); lock[I(X, Z)] = 7; } } }
}
// The small ones: limestone full of holes on every steep bank, on the arch and its foot.
export function banks(c) {
  const { I, gh, fine: f, n3, h2, h3, W } = c, { x0, x1, z0, z1, y: low } = LAKE, holey = (x, y, z) => n3(x * .16, y * .13, z * .16) * .62 + n3(x * .37 + 9, y * .31, z * .37) * .38;
  const skin = (x, y, z, q, up) => up && n3(x * .07, y * .05, z * .07) > .5 ? h3(x, y, z) > .5 ? E.MOSSHI : M.MOSS : q < .4 ? R.LIME3 : q > .63 ? R.LIMEHI : n3(x * .21, y * .2, z * .21) > .5 ? R.LIME1 : R.LIME2;
  const water = new Uint8Array(c.gh.length); for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) if (c.get(x, low, z) === M.WPOOL) water[I(x, z)] = 1;
  const free = (x, z) => { for (const [px, pz] of c.dry ??= c.curve(ROADS.find(r => r.n === 'stones in the lake').p, 1)) if (hypot(x - px, z - pz) < 3.1) return false; return true; }, [fx, fz] = FALL;
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (!water[i]) continue; let any = 0; const wall = []; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const j = I(x + u, z + v), g = gh[j]; if (!water[j] && g > low + 5 && hypot(u, v) < 3.7) { wall.push([x + u, z + v, g]); any = 1; } } if (!any) continue;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const X = x * 4 + a, Z = z * 4 + b, px = x + (a + .5) / 4, pz = z + (b + .5) / 4; if (!free(px, pz) || abs(px - fx - .5) < 1 && abs(pz - fz - 1) < 1.5) continue;
      for (let y = low - 1; y < 126; y++) { let d = 9; for (const [wx, wz, g] of wall) if (g > y) d = min(d, hypot(max(wx - px, 0, px - wx - 1), max(wz - pz, 0, pz - wz - 1))); if (d > 2.9) { if (y > low + 2) break; continue; }
        for (let e = 0; e < 4; e++) { const Y = y * 4 + e, q = holey(X, Y, Z), t = .35 + (q - .3) * 6; if (d < t && !(d > .25 && q > .68)) { let up = 1; const q2 = holey(X, Y + 1, Z); if (d < .35 + (q2 - .3) * 6) up = 0; f.set(X, Y, Z, skin(X, Y, Z, d < t - 1.1 ? .3 : q, up)); } } } } }
  // the faces of the banks themselves, where the skin is thin
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1 + 3; x++) { const i = I(x, z); if (water[i] || gh[i] < low + 5) continue; let by = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (water[I(x + u, z + v)]) by = 1; if (!by) continue; for (let y = low; y < gh[i]; y++) { if (!c.get(x, y, z)) continue; for (let e = 0; e < 64; e++) { const X = x * 4 + (e & 3), Z = z * 4 + (e >> 4), Y = y * 4 + ((e >> 2) & 3), q = holey(X, Y, Z); f.set(X, Y, Z, skin(X, Y, Z, q, y === gh[i] - 1 && ((e >> 2) & 3) === 3)); } } }
  // arch and foot
  const blob = (x, y, z, r, flat = 1) => { for (let Z = floor((z - r - 1) * 4); Z < (z + r + 1) * 4; Z++) for (let X = floor((x - r - 1) * 4); X < (x + r + 1) * 4; X++) for (let Y = floor((y - r - 1) * 4); Y < (y + r + 1) * 4; Y++) { const d = hypot(X / 4 + .125 - x, (Y / 4 + .125 - y) * flat, Z / 4 + .125 - z), q = holey(X, Y, Z); if (d < r + (q - .5) * 2.6 && q < .7) f.set(X, Y, Z, skin(X, Y, Z, q, d > r - .3 && Y / 4 > y)); } };
  const done = new Set(), clear = (x, y, z) => { const k = `${x},${y},${z}`; if (!done.has(k) && c.get(x, y, z) === M.BOULDER2) f.wipe(x, y, z, x + 1, y + 1, z + 1); done.add(k); };
  for (const [x, z, y] of c.arch) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) for (let q = -3; q <= 2; q++) clear(floor(x) + u, floor(y) + q, floor(z) + v); for (let y = low; y < 109; y++) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) clear(floor(PILLAR[0]) + u, y, floor(PILLAR[1]) + v);
  for (const [x, z, y] of c.arch) blob(x, y - .3, z, 1.35, 1.25); for (let y = low; y < 109; y += .7) blob(PILLAR[0], y, PILLAR[1], .95 + max(0, 102 - y) * .22 + max(0, y - 106) * .3);
  // the ledge the water comes from
  for (let Z = (fz - 3) * 4; Z < (fz + 5) * 4; Z++) for (let X = (fx - 1) * 4; X < (fx + 8) * 4; X++) { const u = (X / 4 - fx - 4.2) / 4.6, v = (Z / 4 - fz - 1) / 2.6, d = hypot(u, v) + (n3(X * .2, 3, Z * .2) - .5) * .25; if (d < 1) for (let Y = 462; Y < 467; Y++) f.set(X, Y, Z, Y > 465 && abs(v) < .4 ? M.WPOOL : Y === 466 && d > .75 ? E.MOSSHI : Y < 463 && d > .85 ? 0 : R.LIME2); }
  // the stones one steps on: round, a little lower at the edge
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (gh[i] !== 101 || c.get(x, 100, z) !== M.STONE2) continue; for (let e = 0; e < 16; e++) { const X = x * 4 + (e & 3), Z = z * 4 + (e >> 2); for (let Y = low * 4; Y < 404; Y++) f.set(X, Y, Z, Y > 402 && h2(X >> 1, Z >> 1) > .8 ? M.MOSS : Y > 401 ? R.LIME1 : R.LIME3); let edge = 0; for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const s = (u ? (u > 0 ? 3 - (e & 3) : e & 3) : 9), t = (v ? (v > 0 ? 3 - (e >> 2) : e >> 2) : 9); if (min(s, t) < 1 && gh[I(x + u, z + v)] < 101) edge++; } if (edge) for (let Y = 404 - edge * 2; Y < 404; Y++) f.set(X, Y, Z, 0); } }
}
