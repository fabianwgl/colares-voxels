// The Moorish castle itself: the wall one walks on from the ruined rooms to the royal tower, its teeth, towers, doors and flags, the gate, the well and the rocks it stands on. Where everything lies is in castleplan.js (WALK, FORT).
// It is drawn as a map of heights in small voxels: every column of 7.5 cm knows how high it is and what it belongs to. Only the faces that somebody can see are then cut into stones, everything behind them stays whole.
import { M } from './materials.js';
import { E } from './castlecolors.js';
import { WALK, FORT } from './castleplan.js';
import { stone } from './castlewood.js';

const { abs, max, min, floor, ceil, round, hypot, sqrt, sin, cos } = Math;
const X0 = 136, Z0 = 340, XN = 252, ZN = 292, Q = XN * 4, QZ = ZN * 4; // the part of the hill that is looked at, and its size in small voxels
const IN = 3.5, EDGE = 1, OUT = 2; // half the way on the wall, the low inner edge, the thick outer one

// A bent line as points every quarter voxel: [x, z, height, direction x z]. `steps` turns its slope into flights of steps, one up and two on, with flat pieces between them.
export function line(p, steps = false) {
  const l = []; for (let k = 0; k < p.length - 1; k++) { const [a, b, y] = p[k], [e, f, g] = p[k + 1], d = hypot(e - a, f - b), n = max(1, round(d * 4)); for (let i = 0; i < n; i++) { const t = i / n; l.push([a + (e - a) * t, b + (f - b) * t, y + (g - y) * t, 0, 0]); } } l.push([...p[p.length - 1], 0, 0]);
  const soft = l.map((q, i) => { let x = 0, z = 0, n = 0; for (let k = max(0, i - 14); k <= min(l.length - 1, i + 14); k++) { x += l[k][0]; z += l[k][1]; n++; } return i < 15 || i > l.length - 16 ? [q[0], q[1]] : [x / n, z / n]; }); // no sharp corners
  for (let i = 0; i < l.length; i++) { [l[i][0], l[i][1]] = soft[i]; const a = soft[max(0, i - 6)], b = soft[min(l.length - 1, i + 6)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; l[i][3] = (b[0] - a[0]) / d; l[i][4] = (b[1] - a[1]) / d; }
  if (steps) { let y = l[0][2], go = 0, run = 9; const last = l[l.length - 1][2], line0 = l.map(q => q[2]), ahead = i => line0[min(l.length - 1, i + 40)]; for (let i = 0; i < l.length; i++) { const e = l[i][2] - y, left = l.length - i, need = (last - y) * 8; run++; if (!go && abs(e) > 1.5 || abs(need) > left - 12 && need) go = Math.sign(abs(need) > left - 12 ? need : e); else if (go && (e * go < -1.2 || e * go <= .2 && (ahead(i) - y) * go < 1.6)) go = 0; if (go && y !== last - 0 && run >= 8) { y += go; run = 0; } else if (go && y === last && abs(e) < 1) go = 0; l[i][5] = l[i][2]; l[i][2] = y; } }
  else for (const q of l) q[5] = q[2];
  return l;
}
export function fort(c) {
  const { I, get, set, gh, gf, gm, lock, taken, fine, late, h2, n2, props } = c, STONES = M.STONE2;
  const T = new Int16Array(Q * QZ), K = new Uint8Array(Q * QZ), U = new Int16Array(Q * QZ), HOLE = new Uint8Array(Q * QZ), holes = [null], j = (X, Z) => (Z - Z0 * 4) * Q + X - X0 * 4, inside = (X, Z) => X >= X0 * 4 && Z >= Z0 * 4 && X < (X0 + XN) * 4 && Z < (Z0 + ZN) * 4;
  const FACE = 1, FLOOR = 2, POLE = 3, RUIN = 4, IVY = 5; // what a column belongs to: masonry, something to walk on, wooden poles, low broken walls
  const put = (X, Z, top, kind, u) => { if (!inside(X, Z)) return; const k = j(X, Z); T[k] = round(top); K[k] = kind; U[k] = round(u); };
  // A tooth: three wide, two apart, with a cap that rises to its middle. `e`: small voxels to the next edge.
  const tooth = (s, w) => { const a = (s % 20 + 20) % 20; if (a >= 12) return 0; const e = min(a, 11 - a, w); return 12 + min(3, floor(e) + (h2(floor(s / 20), 5) > .3 ? 0 : -1)); };
  // ---------- walls along a line ----------
  const along = (l, lo, hi, what) => { const R = max(-lo, hi) + .5, best = new Map(); for (let i = 0; i < l.length; i++) { const [x, z] = l[i], X1 = floor((x + R) * 4), Z1 = floor((z + R) * 4); for (let Z = floor((z - R) * 4); Z <= Z1; Z++) for (let X = floor((x - R) * 4); X <= X1; X++) { if (!inside(X, Z)) continue; const k = j(X, Z), d = ((X + .5) / 4 - x) ** 2 + ((Z + .5) / 4 - z) ** 2, b = best.get(k); if (!b || d < b[0]) best.set(k, [d, i, X, Z]); } }
    for (const [, i, X, Z] of best.values()) { const [x, z, , dx, dz] = l[i], a = (X + .5) / 4 - x, b = (Z + .5) / 4 - z, t = a * dx + b * dz, d = -a * dz + b * dx; if ((i === 0 && t < -.2) || (i === l.length - 1 && t > .2) || d < lo || d > hi) continue; what(X, Z, i, d); } };
  const walk = line(WALK, true), near = (x, z) => { let k = 0, b = 1e9; for (let i = 0; i < walk.length; i++) { const d = (walk[i][0] - x) ** 2 + (walk[i][1] - z) ** 2; if (d < b) { b = d; k = i; } } return k; }, smooth = i => { let s = 0, n = 0; for (let k = max(0, i - 24); k <= min(walk.length - 1, i + 24); k += 4) { s += walk[k][5]; n++; } return max(s / n, walk[i][2] - .6); };
  const gaps = FORT.gaps.map(([x, z, r]) => [near(x, z), r * 4]), open = i => gaps.some(([k, r]) => abs(i - k) < r), level = (i, w = 10) => { const p = floor(i / 20) * 20; let y = 0; for (let k = p; k < p + 20; k += 2) y = max(y, walk[min(walk.length - 1, k)][2]); return y; };
  // walls that are only seen: teeth on both the outer edge and nothing to walk on
  for (const p of FORT.walls) { const l = line(p); along(l, -1.9, 1.9, (X, Z, i, d) => { const y = l[min(l.length - 1, floor(i / 20) * 20)][2]; put(X, Z, y * 4 + (d > -.1 ? 6 + tooth(i, (1.9 - abs(d - .9) - .9) * 4) : -8), FACE, i); }); }
  along(walk, -IN - EDGE, IN + OUT, (X, Z, i, d) => {
    if (d < -IN && !open(i)) return put(X, Z, (smooth(i) + 2) * 4 + n2(i * .11, 4) * 2 - (d < -IN - .75 ? 1 : 0), FACE, i);
    if (d <= IN) return put(X, Z, walk[i][2] * 4, FLOOR, i);
    put(X, Z, (level(i) + 3) * 4 + tooth(i, min(d - IN, IN + OUT - d) * 4), FACE, i);
  });
  // ---------- towers and look-outs, square to the wall they stand on ----------
  // `f`: [x, z, direction x z] of the middle of the side that touches the way; a runs along the wall, b away from it.
  const frame = (x, z, o = {}) => { const q = walk[near(x, z)], t = o.end ? [q[3] * o.end, q[4] * o.end] : [-q[4], q[3]]; return { x: q[0] + t[0] * (o.off ?? IN), z: q[1] + t[1] * (o.off ?? IN), nx: t[0], nz: t[1], y: q[2] }; };
  const block = (f, half, deep, what) => { const R = hypot(half, deep) + 1; for (let Z = floor((f.z - R) * 4); Z <= (f.z + R) * 4; Z++) for (let X = floor((f.x - R) * 4); X <= (f.x + R) * 4; X++) { const u = (X + .5) / 4 - f.x, v = (Z + .5) / 4 - f.z, b = u * f.nx + v * f.nz, a = u * f.nz - v * f.nx; if (abs(a) < half && b > 0 && b < deep) what(X, Z, a, b); } };
  const uOf = (a, b, half, deep) => min(b, deep - b) < half - abs(a) ? a * 4 + 400 : b * 4 + 800;
  // an opening: everything between y0 and y1 is taken out, with a round top if `arch` is half its width; `m` fills it again a little deeper, as a door or a grating
  const cut = (f, a0, a1, b0, b1, y0, y1, o = {}) => { holes.push({ y0: y0 * 4, y1: y1 * 4, ...o }); const n = holes.length - 1, mid = (a0 + a1) / 2; block({ ...f, x: f.x - f.nx * 20, z: f.z - f.nz * 20 }, 60, 70, (X, Z, a, b) => { b -= 20; if (a < a0 || a >= a1 || b < b0 || b >= b1 || !inside(X, Z)) return; const e = abs(a - mid) * 4, r = (a1 - a0) * 2; HOLE[j(X, Z)] = n; if (o.arch) { arch.set(j(X, Z), round(sqrt(max(0, r * r - e * e)) - r)); } }); }, arch = new Map();
  const teeth = (half, deep, top) => (X, Z, a, b) => { const e = min(half - abs(a), b, deep - b), side = min(b, deep - b) < half - abs(a), u = (side ? a + half : b) * 4; return e < 1.8 ? top * 4 + 4 + tooth(u + 4, min(e, 1.8 - e) * 4) : top * 4; };
  for (const t of FORT.towers) {
    const f = frame(t.x, t.z, t), { half, deep } = t, y = f.y; let what;
    if (t.kind === 'deck') { const p = teeth(half, deep, y + 2); block(f, half, deep, (X, Z, a, b) => { const e = min(half - abs(a), deep - b); if (e < 1.9) put(X, Z, p(X, Z, a, b), FACE, uOf(a, b, half, deep)); else put(X, Z, y * 4, FLOOR, 0); }); }
    else if (t.kind === 'tower') { const p = teeth(half, deep, y + t.high); block({ ...f, x: f.x + f.nx * .3, z: f.z + f.nz * .3 }, half, deep, (X, Z, a, b) => put(X, Z, p(X, Z, a, b), FACE, uOf(a, b, half, deep))); }
    else if (t.kind === 'keep') block(f, half, deep, (X, Z, a, b) => { const e = min(half - abs(a), b, deep - b); if (e < 2 && !(b < 2.4 && abs(a - 1) < 2.4)) put(X, Z, (y + t.high) * 4 + (n2(a * .5 + 9, b * .5) - .5) * 14 - max(0, a) * 1.4, FACE, uOf(a, b, half, deep)); else put(X, Z, y * 4, FLOOR, 0); });
    else if (t.kind === 'royal') { // open to the sky; steps along one side lead to a ledge behind the teeth, on the two sides with the great view
      const s = y + 1, up = s + 11, p = teeth(half, deep, up + 2), st = half - 2; block(f, half, deep, (X, Z, a, b) => { const e = min(half - abs(a), b, deep - b); if (e < 1.9) return put(X, Z, p(X, Z, a, b), FACE, uOf(a, b, half, deep)); if (b > deep - 7 || a < -st + 4.4 && b > 9) return put(X, Z, up * 4, FLOOR, 0); if (a > st - 4 && b > 4) return put(X, Z, min(up, s + ceil((b - 4) * 11 / (deep - 11))) * 4, FLOOR, 0); put(X, Z, s * 4, FLOOR, 0); });
      cut(f, -2.5, 2.5, 0, 2.2, s, s + 8.4, { arch: 0 }); for (const a of [6]) cut(f, a - 1, a + 1, 0, 1.9, s + 7, s + 9.4);
    }
    if (t.door) { cut(f, -2, 2, 0, .9, y, y + 7, { m: 'door' }); for (const a of [-4.4, 4.4]) cut(f, a - 1, a + 1, 0, 1.6, y + t.high - 5.4, y + t.high - 3, { m: 'dark' }); }
    if (t.rail) along(walk, -IN - EDGE, -IN, (X, Z, i) => { if (abs(i - near(t.x, t.z)) < half * 4) put(X, Z, i % 3 ? y * 4 + 22 + h2(i, 3) * 3 : y * 4 + 2, i % 3 ? POLE : FACE, i); });
  }
  // ---------- the gate: a block in the wall, as tall as three men, with a round arch ----------
  { const g = FORT.gate, f = { x: g.x, z: g.z - g.deep / 2, nx: 0, nz: 1 }; block(f, g.half, g.deep, (X, Z, a, b) => { const l = b < g.deep - 1.9 && b > 1.9; put(X, Z, l ? g.top * 4 : g.top * 4 + 4 + (b <= 1.9 ? tooth(a * 4 + 2, min(b, 1.9 - b) * 4) : 0) - (abs(b - .6) < .13 ? 0 : 0), FACE, uOf(a, b, g.half, g.deep)); }); cut(f, -3, 3, -1, g.deep + 1, g.y, g.y + 9, { arch: 3 }); }
  // ---------- the rooms: walls that somebody has taken half away ----------
  for (const [k, p] of FORT.rooms.entries()) { const l = line(p); along(l, -.9, .9, (X, Z, i) => put(X, Z, (l[i][2] + 4.6 + (n2(i * .055, k * 3) - .4) * 7) * 4 + floor(h2(i >> 2, k) * 4), RUIN, i)); }
  for (const [x, z, y, w, h, m] of FORT.doors) { const f = frame(x, z, { off: -IN - EDGE }); f.nx *= 1; cut(f, -w / 2, w / 2, 0, .6, y, y + h, { arch: w / 2, m }); }

  // ---------- from the map of heights to voxels ----------
  const GRAIN = [E.CAST1, E.CAST3, E.CAST2, E.CAST4, E.CAST1, STONES], JOINT = E.CAST4, dark = M.EYE;
  // Stones as they were found: every place belongs to the nearest of many scattered points, and between two runs a joint.
  const stones = (u, v, s) => { const a = u / 6.4, b = v / 4.6, p = floor(a), q = floor(b); let d1 = 9, d2 = 9, k = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const i = p + x, n = q + y, d = hypot((i + .15 + h2(i * 3 + s, n * 7) * .7 - a) * 1.2, n + .15 + h2(n * 5 + s, i * 11) * .7 - b); if (d < d1) { d2 = d1; d1 = d; k = h2(i * 13 + s, n * 17); } else if (d < d2) d2 = d; } return d2 - d1 < .13 ? 0 : k; };
  const gone = (k, Y) => { const n = HOLE[k]; if (!n) return 0; const o = holes[n], top = o.y1 + (arch.get(k) ?? 0); return Y >= o.y0 && Y < top ? o : 0; }, NONE = -1;
  const top = (X, Z) => inside(X, Z) && K[j(X, Z)] ? T[j(X, Z)] : NONE, bare = (X, Y, Z) => { if (!inside(X, Z)) return true; const k = j(X, Z); if (!K[k]) return Y >= gh[I(X >> 2, Z >> 2)] * 4; return Y >= T[k] || gone(k, Y) !== 0; };
  const way = i => lock[i] > 0 && lock[i] < 4, floors = new Map(), cells = [];
  for (let z = Z0; z < Z0 + ZN; z++) for (let x = X0; x < X0 + XN; x++) {
    let n = 0, fl = 0, sum = 0, hi = 0; const mid = j(x * 4 + 2, z * 4 + 2), seen = new Map(); for (let q = 0; q < 16; q++) { const k = j(x * 4 + (q & 3), z * 4 + (q >> 2)); if (!K[k]) continue; n++; hi = max(hi, T[k]); if (K[k] === FLOOR) { fl++; seen.set(T[k], (seen.get(T[k]) || 0) + 1); } else sum += T[k]; }
    if (!n) continue; cells.push([x, z, hi, n, fl, n > fl ? sum / (n - fl) : 0]); if (fl) { const y = K[mid] === FLOOR && fl > 8 ? T[mid] : [...seen].sort((a, b) => b[1] - a[1])[0][0]; for (let q = 0; q < 16; q++) { const k = j(x * 4 + (q & 3), z * 4 + (q >> 2)); if (K[k] === FLOOR) T[k] = y; } floors.set(z * 4096 + x, y / 4); }
  }
  const ground = new Map(cells.map(([x, z]) => [z * 4096 + x, round(gh[I(x, z)])]));
  const least = new Map(); for (const [x, z] of cells) { let a = 1e9; for (let q = 0; q < 16; q++) { const k = j(x * 4 + (q & 3), z * 4 + (q >> 2)); a = min(a, K[k] ? T[k] : ground.get(z * 4096 + x) * 4); } least.set(z * 4096 + x, a); }
  const low = (x, z) => least.get(z * 4096 + x) ?? round(gh[I(x, z)]) * 4;
  const face = (X, Y, Z, k, foot) => {
    const o = HOLE[k] ? holes[HOLE[k]] : 0, above = Y + 1 >= T[k], nx = bare(X - 1, Y, Z) || bare(X + 1, Y, Z), nz = bare(X, Y, Z - 1) || bare(X, Y, Z + 1); if (K[k] === POLE && Y > T[k] - 27) return h2(U[k], 1) > .5 ? M.TRUNK : E.YARD;
    if (!above && !nx && !nz) return JOINT; const kind = K[k], u = kind === RUIN || U[k] < 400 && kind === FACE || true ? U[k] : nx ? Z : X, moss = n2(X * .06 + Z * .05, Y * .05 + 7) + max(0, 1 - (Y - foot) / 26) * .34 + h2(X + Z * 3, Y) * .1; void o;
    if (kind === FLOOR && !above) return JOINT; if (moss > (above ? .86 : .93)) return h2(X * 3 + Z, Y) > .4 ? M.MOSS : E.MOSSHI; const s = stones(u, Y, kind); if (!s) return above || !(nx || nz) ? JOINT : 0; const r = h2(X * 7 + Z, Y * 3); return r > .93 ? E.CASTHI : r < .014 ? M.LEAFGO : above && r > .7 ? E.CAST3 : GRAIN[floor(s * 6)];
  };
  const cell = new Uint8Array(64); let cutCells = 0;
  for (const [x, z, hi, n, fl, avg] of cells) {
    const i = I(x, z), key = z * 4096 + x, g = ground.get(key), around = min(low(x, z), low(x - 1, z), low(x + 1, z), low(x, z - 1), low(x, z + 1)), holed = [0, 3, 12, 15, 5].some(q => HOLE[j(x * 4 + (q & 3), z * 4 + (q >> 2))]) || HOLE[j(x * 4 - 1, z * 4 + 1)] || HOLE[j(x * 4 + 4, z * 4 + 1)] || HOLE[j(x * 4 + 1, z * 4 - 1)] || HOLE[j(x * 4 + 1, z * 4 + 4)], base = floors.get(key); let topmost = g;
    const passage = holed && way(i) && gone(j(x * 4 + 2, z * 4 + 2), (g + 3) * 4) && !gone(j(x * 4 + 2, z * 4 + 2), (g + 3) * 4).m;
    for (let y = passage ? g : min(g, (base ?? g)) - 1; y * 4 < hi; y++) {
      if (base === undefined && y < g) continue; if (base !== undefined && fl === 16 && y >= base) { set(x, y, z, 0); continue; }
      if (y * 4 + 4 <= around && !holed) { set(x, y, z, STONES); topmost = y + 1; continue; }
      if (base !== undefined && y === base - 1 && fl > 8) { set(x, y, z, STONES); topmost = y + 1; continue; }
      let full = 0; for (let q = 0; q < 64; q++) { const X = x * 4 + (q & 3), Y = y * 4 + (q >> 2 & 3), Z = z * 4 + (q >> 4), k = j(X, Z); let m = 0; if (K[k] && Y < T[k]) { const o = gone(k, Y); if (o && o.m) { const deep = !gone(j(X, Z), Y) ? 0 : 1; m = deep && o.m === 'door' ? (U[k] % 5 ? [E.CAST4, E.CAST2, M.BOULDER2][floor(h2(U[k] / 5 | 0, 7) * 3)] : dark) : o.m === 'dark' ? dark : ((X + Z) % 4 && (Y % 5) ? dark : M.IRON); } else if (!o) m = face(X, Y, Z, k, g * 4); } cell[q] = m; if (m) full++; }
      if (!full) { if (y >= g) set(x, y, z, 0); continue; } set(x, y, z, full > 30 ? STONES : 0); if (full > 30) topmost = y + 1; const o = fine.open(x, y, z, true); fine.cell.set(cell, o); cutCells++;
    }
    if (passage) { continue; }
    if (base !== undefined && fl > 8) { const e = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => floors.get((z + b) * 4096 + x + a)), step = e.some(v => v !== undefined && v !== base && abs(v - base) < 3), edge = e.some(v => v !== undefined && v < base && v > base - 3); for (let y = g; y < base; y++) if (!get(x, y, z)) set(x, y, z, STONES); gh[i] = gf[i] = base; gm[i] = edge ? M.CAP : step ? M.COBBLE : M.PAVE; set(x, base - 1, z, gm[i]); lock[i] = step ? 3 : 2; }
    else if (topmost > g || n > 7) { gh[i] = gf[i] = max(topmost, g); gm[i] = STONES; lock[i] = 7; void avg; }
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) taken[I(x + a, z + b)] = 1;
  }
  // Nobody jumps over the teeth or from tower to tower: posts that nobody sees stand on every wall that somebody could land on with a run-up, as beside the way in the forest (`guard` in castleway.js).
  // Where the floor nearby is higher, two or three stand on top of each other, so that nobody lands on the posts either.
  for (const [x, z] of cells) { const i = I(x, z); if (lock[i] !== 7) continue; let hi = -99; for (let b = -14; b <= 14; b++) for (let a = -14; a <= 14; a++) { const y = floors.get((z + b) * 4096 + x + a); if (y > hi) hi = y; } for (let y = gh[i], n = 0; n < 3 && y < hi + 5; y += 9, n++) props.push({ t: 'lamp', x, y, z }); }
  fort.stats = { cells: cells.length, cut: cutCells, holes: holes.length - 1 };

  // ---------- the rocks it stands on, the well, benches, flags ----------
  for (const [x, z, r, up = 0, tilt = 0, turn = 0, flat = .72] of FORT.rocks) stone(c, x, z, r, { up, tilt, turn, flat });
  const [wx, wz] = FORT.well, wy = round(gh[I(wx, wz)]); for (let z = wz - 4; z <= wz + 4; z++) for (let x = wx - 4; x <= wx + 4; x++) { const d = hypot(x - wx, z - wz); if (d < 2.6) { for (let y = wy; y < wy + 3; y++) set(x, y, z, STONES); lock[I(x, z)] = 7; gh[I(x, z)] = gf[I(x, z)] = wy + 3; } }
  late.push(() => {
    for (let z = (wz - 3) * 4; z < (wz + 4) * 4; z++) for (let x = (wx - 3) * 4; x < (wx + 4) * 4; x++) { const d = hypot(x - wx * 4 - 1.5, z - wz * 4 - 1.5); for (let y = 0; y < 13; y++) fine.set(x, wy * 4 + y, z, d > 10.6 || y === 12 && d > 9.8 || d < 6.4 && y > 2 ? 0 : d < 6.4 ? dark : n2(x * .2 + y * .1, z * .2) > .5 ? h2(x + y, z) > .4 ? M.MOSS : E.MOSSHI : y % 5 === 0 && d > 9.6 ? E.CAST4 : [E.CAST1, E.CAST2, E.CAST3][floor(h2(floor(Math.atan2(z - wz * 4, x - wx * 4) * 4), y / 5 | 0) * 3)]); }
    for (const [x, z, turn] of FORT.benches) { const y = round(gh[I(x, z)]), a = turn ? 3 : 8, b = turn ? 8 : 3; fine.box(x * 4 - a, y * 4, z * 4 - b, x * 4 + a, y * 4 + 5, z * 4 + b, M.TRUNK); fine.box(x * 4 - a, y * 4 + 5, z * 4 - b, x * 4 + a, y * 4 + 6, z * 4 + b, E.YARDHI); for (let v = -(b >> 2); v < b / 4; v++) for (let u = -(a >> 2); u < a / 4; u++) set(x + u, y, z + v, M.TRUNK); }
    for (const [x, z, high, look] of FORT.flags) { let y = 0; for (let v = c.H - 1; v > 0; v--) if (get(x, v, z)) { y = v + 1; break; } (c.flags ??= []).push([x, y + high, z]); const X = x * 4 + 2, Z = z * 4 + 2, Y = y * 4, h = high * 4; fine.box(X, Y, Z, X + 1, Y + h, Z + 1, M.WHITE); fine.box(X - 1, Y, Z - 1, X + 2, Y + 3, Z + 2, M.IRON);
      for (let u = 1; u < 25; u++) for (let v = 0; v < 15; v++) { const w = round(sin(u * .34 + v * .06) * (u * .09)), t = u / 24, d = floor(u * .12), W2 = M.WHITE, B = M.POSTBLUE === undefined ? M.SHUTB : M.SHUTB; const m = look === 'green' ? M.SHUTG : look === 'cross' ? (abs(v - 7) < 2 || abs(u - 11) < 2 ? B : W2) : look === 'today' ? (abs(u - 10) < 3 && abs(v - 7) < 3 ? M.FYELLOW : t < .4 ? M.DGREEN : M.CLOTHR) : hypot(u - 12, v - 7) < 4 ? B : W2; fine.set(X + round(u * .8), Y + h - 16 + v - d, Z + w - round(u * .5), m); } }
  });
  void cos;
}
// How far the ground is dug away on the outer side of the wall, so that it stands as high above the trees as the real one.
export function ditch(x, z) { if (x < X0 || z < Z0 || x > X0 + XN) return 0; ditch.l ||= line(WALK); let b = 1e9, q = null; for (let i = 0; i < ditch.l.length; i += 8) { const p = ditch.l[i], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; q = p; } } const d = -(x - q[0]) * q[4] + (z - q[1]) * q[3], r = sqrt(b); if (d < 4 || r > 34) return 0; return -5.5 * min(1, (d - 4) / 3) * (1 - max(0, r - 12) / 22); }
