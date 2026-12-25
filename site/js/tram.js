// The old tram to Sintra: its line, the car and its timetable.
// The line opened in 1904 and ran on to Azenhas do Mar from 1930 until the middle of the 1950s. Old postcards show the car
// standing in the road at the school. The model follows car no. 3: red and cream, arched windows, a raised roof.
import { mk, mul } from './models.js';
import { M } from './materials.js';
import { ROADS, curve, h2 } from './world.js';
import { country } from './land.js';
import { PACE, layLine, climb, soften } from './line.js';
import { words, wide } from './font.js';

const { hypot, atan2, min, max, abs, floor, round, sqrt, sin, cos, sign, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const STOP = [466, 86, 357]; // where people wait
const WEST = 446, AWAY = 560, REACH = 30, WIRE = 18.4;

// ---------- the line ----------
// Points one voxel apart from the end of the line at the school to far outside the village: [x, z, rail height].
export function layTrack(world) {
  const road = curve(ROADS.find(r => r.n === 'main road').p, 1).filter(p => p[0] >= WEST && p[0] < 498.3).reverse().map(p => [p[0], p[1]]), { p, stops, halts, town } = layLine(STOP, road, curve), ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const { W, gf } = world, n = p.length, at = (x, z) => { const X = floor(x - .5), Z = floor(z - .5), u = x - .5 - X, v = z - .5 - Z, g = (a, b) => gf[b * W + a]; return lerp(lerp(g(X, Z), g(X + 1, Z), u), lerp(g(X, Z + 1), g(X + 1, Z + 1), u), v); }, inside = p.findIndex(q => q[0] >= 506);
  // close to the village the rails follow the ground, further out they follow the heights of the line
  const way = [...stops.slice(0, -1), { s: town.from, y: town.y[0] }]; let s = p.map(([x, z], i) => { if (i < inside + 2) return at(x, z); const k = ease(0, 420, i - inside); return lerp(k < 1 ? country(world, x, z, true) : 0, i < town.from ? climb(way, i) : town.y[i - town.from], k); }); s = soften(s, inside, 34, town.from + 12);
  for (let i = inside + 1; i < town.from; i++) s[i] = clamp(s[i], s[i - 1] - .1, s[i - 1] + .125); // a tram climbs gently, so the land gives way
  // nearest point of the line on a 2-voxel raster, only along the line itself
  const X0 = 360, Z0 = 300, nx = 370, nz = 430, D = new Float32Array(nx * nz).fill(99), Y = new Float32Array(nx * nz);
  for (let i = 0; i < n; i += 2) { const [x, z] = p[i], a = (x - X0) >> 1, b = (z - Z0) >> 1, R = REACH >> 1; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const A = a + u, B = b + v; if (A < 0 || B < 0 || A >= nx || B >= nz) continue; const d = hypot(X0 + A * 2 + 1 - x, Z0 + B * 2 + 1 - z), k = B * nx + A; if (d < D[k]) { D[k] = d; Y[k] = s[i]; } } }
  const bed = (x, z) => { const A = (x - X0) >> 1, B = (z - Z0) >> 1; return A < 0 || B < 0 || A >= nx || B >= nz ? 99 : D[B * nx + A]; }, level = (x, z) => Y[((z - Z0) >> 1) * nx + ((x - X0) >> 1)];
  const pos = t => { t = clamp(t, 0, n - 1.001); const i = floor(t), k = t - i; return [lerp(p[i][0], p[i + 1][0], k), lerp(s[i], s[i + 1], k), lerp(p[i][1], p[i + 1][1], k)]; };
  const far = inside + AWAY; // where an empty tram waits out of sight
  const near = (x, z) => { let b = 1e9, k = 0; for (let i = 0; i < far; i++) { const d = (p[i][0] - x) ** 2 + (p[i][1] - z) ** 2; if (d < b) { b = d; k = i; } } const a = pos(k), c = pos(min(n - 2, k + 1)), dx = c[0] - a[0], dz = c[2] - a[2], l = hypot(dx, dz) || 1; return { s: k, d: ((x - a[0]) * dz - (z - a[2]) * dx) / l, x: a[0], z: a[2], nx: dz / l, nz: -dx / l }; };
  let stop = 0; while (p[stop][0] < STOP[0]) stop++;
  return { n, p, y: s, far, stops, halts, town: { at: town.at, from: town.from }, pos, near, bed, level, stop, inside: p.findIndex(q => q[0] >= 512) };
}

// Rails, ballast, masts and the overhead wire. `put(name, matrix, outside)` and `wire(a, b)` place them.
export function dressTrack(tr, put, wire) {
  const seg = (t, L) => { const a = tr.pos(t), b = tr.pos(t + L), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, atan2(dx, dz), -Math.asin(dy / hypot(dx, dy, dz))]; };
  const end = tr.stops[1].s + 60; // from the village the line is seen as far as the next bay, the ride brings its own land
  for (let t = 0; t + 4 < end; t += 4) { const [x, y, z, ry, rx] = seg(t, 4), out = t >= tr.inside - 2; if (out) put(t < tr.inside + 240 ? 'bed' : 'bedFar', mk(x, y, z, ry, 1, rx), true); put('rails', mk(x, y + (out ? 0 : .02), z, ry, 1, rx), out); }
  let last = null; for (let t = 4; t < tr.inside + 420; t += 38) { const [x, y, z, ry] = seg(t, 2), top = [x, y + WIRE, z]; put('mast', mk(x + cos(ry) * 7.4, y - .6, z - sin(ry) * 7.4, ry + PI), t > tr.inside); if (last) for (let k = 0; k < 4; k++) { const f = i => { const c = tr.pos(last.t + (t + 1 - last.t) * i / 4); return i === 0 ? last.top : i === 4 ? top : [c[0], lerp(last.top[1], top[1], i / 4), c[2]]; }; wire(f(k), f(k + 1)); } last = { t: t + 1, top }; }
}

// ---------- models ----------

export function buildTram(add) {
  const U = .125, C = 32, RED = M.TRAMR, REDD = M.TRAMRD, CRM = M.TRAMC, FR = M.TRAMW;
  // One half of the car from the middle to the front. The other half is the same model turned round.
  add('tram', [64, 98, 111], [C, 0, 0], U, (set, get, box) => {
    const hw = z => z < 70 ? 27 : 25.5, zf = q => 104 - max(0, abs(q) - 9.5) * .82, inside = (q, z, e = 0) => abs(q) + e <= hw(z) && z + 1 + e <= zf(q), arch = (u, w, top) => top - floor((u / w) ** 2 * 3.4);
    for (let z = 0; z < 108; z++) for (let x = 0; x < 64; x++) {
      const q = x + .5 - C, a = abs(q); if (!inside(q, z)) { if (inside(q, z, -1) && !(z > 70 && z < 86 && a > 20)) for (const y of [47, 48]) set(x, y, z, CRM); // moulding under the windows
        if (z > 88 && z + 1 <= zf(q) + 4 && a < 25) for (let y = 12; y < 19; y++) set(x, y, z, y === 18 || y === 12 ? M.IRON : M.SLATE); continue; } // bumper
      const shell = !inside(q, z, 2), side = a + 2 > hw(z), face = shell && !side, door = side && z >= 72 && z < 85; for (let y = 19; y < 22; y++) set(x, y, z, shell ? REDD : y < 21 ? M.SLAT2 : x % 3 ? M.SLAT1 : 0); // slats along the car
      const cove = 79 - floor((a / 25) ** 4 * 6), rib = z % 40 > 17 && z % 40 < 20, beam = a > 11 && a < 14.5; for (let y = 80; y < 82; y++) set(x, y, z, M.EAVE); for (let y = cove; y < 80; y++) set(x, y, z, M.CEIL); if (!shell && z < 68) { if (rib) set(x, cove - 1, z, M.VARN2); if (beam) for (let y = cove - 2; y < cove; y++) set(x, y, z, M.VARN2); if (a < 1 && z % 40 < 1) for (let y = 74; y < cove; y++) set(x, y, z, M.RAIL); if (a < 1) set(x, 73, z, M.RAIL); }
      if (!shell) { if (z >= 68 && z < 70) for (let y = 22; y < 79; y++) { const door = a < 8 && y < 71, p = a - 16, pane = abs(p) <= 5.5 && y > 49 && y <= arch(p, 6.5, 71), trim = (a >= 8 && a < 9.5) || (y > 70 && a < 9.5) || (abs(p) <= 6.8 && y > 47 && y <= arch(p, 7.5, 73)) || y === 47 || y === 22 || (y < 46 && y > 25 && (abs(abs(p) - 5) < .6 && y < 44 && y > 27 || abs(p) < 5.5 && (y === 28 || y === 43))); if (!door && !pane) set(x, y, z, trim ? M.VARN3 : y > 73 ? M.VARN2 : M.VARN1); } continue; }
      const inner = inside(q, z, 1);
      for (let y = 22; y < 80; y++) {
        if (door && y < 75) continue; let m = y < 47 ? RED : CRM;
        if (y >= 49 && y < 75) { // window openings with a dark red frame, arched at the top
          let u = 99, w = 1; if (face) { const p = a < 10 ? q : a - 17; w = a < 10 ? 8 : 5.5; u = p; } else if (z < 67) { const k = floor((z + .5 + 13.2) / 26.4); u = z + .5 - k * 26.4; w = 10.6; if (k > 2) u = 99; } else if (z >= 87) { u = z - 89.5; w = 1.5; }
          if (abs(u) <= w + 1) { const top = arch(u, w + 1, 74); if (y <= top) { if (abs(u) <= w && y > 49 && y < top) { if (inner && y === 65) set(x, y, z, M.VARN2); continue; } m = FR; } }
        }
        if (y < 47) { // gold lines on the red panels
          if (side && z < 66) { if (y === 45 || y === 35 || y === 23) m = y === 23 ? REDD : M.STRAW; else if (y < 35 && z % 13 === 6) m = REDD; } if (face && a < 22.5 && ((y === 44 || y === 25) || (a > 21 && y > 25 && y < 44))) m = M.STRAW; }
        if (inner) m = z < 70 ? (m === FR ? M.VARN3 : y > 74 || y === 47 || y === 48 ? M.VARN2 : y < 46 && y > 24 && z % 13 === 6 ? M.VARN3 : M.VARN1) : m === FR ? M.VARN2 : y < 45 ? REDD : CRM; // varnished wood inside, paint on the platforms
        if (y < 79) set(x, y, z, m);
      }
    }
    // steps under the doors, brass rails, bumper board and lifeguard slats
    for (const s of [-1, 1]) { const X = q => floor(C + s * q - (s < 0 ? 1 : 0)); for (let z = 71; z < 86; z++) { for (let q = 24; q < 31; q++) set(X(q), 8, z, q > 28 ? M.STRAWD : FR); for (let y = 9; y < 19; y++) set(X(24 + (y < 12 ? 0 : 1)), y, z, FR); } for (const z of [70, 87]) for (let y = 30; y < 64; y++) set(X(hw(z) + 1.5), y, z, M.BRASS); for (const z of [70, 87]) for (const y of [30, 63]) set(X(hw(z) + .5), y, z, M.BRASS); }
    for (let q = -20; q < 20; q += 3) for (let y = 3; y < 11; y++) set(C + q, y, 97 - floor(y / 3), M.WOODD); box(C - 21, 10, 93, C + 21, 12, 96, M.IRON);
    // truck: wheels, frame, springs and axle boxes
    for (const s of [-1, 1]) for (let z = 0; z < 50; z++) for (let y = 0; y < 19; y++) { const r = hypot(z - 26, y - 8.5); for (let k = 0; k < 3; k++) { const x = floor(C + s * (13 + k) - (s < 0 ? 1 : 0)); if (r < 8.6) set(x, y, z, r > 7 ? M.RAIL : r < 2.5 ? M.IRON : k === 2 && (abs(z - 26) < 1 || abs(y - 8.5) < 1) ? M.SLATE : FR); } const o = floor(C + s * 19 - (s < 0 ? 1 : 0)); if (y > 9 && y < 13 && z < 44) { set(o, y, z, FR); set(o + s, y, z, M.IRON); } if (r < 3.4) { set(o, y, z, M.IRON); set(o + s, y, z, M.SLATE); set(o + 2 * s, y, z, r < 1.6 ? M.BRASS : M.SLATE); } if ((abs(z - 13) < 3 || abs(z - 39) < 3) && y > 12 && y < 19) set(o, y, z, y % 2 ? M.IRON : M.SLATE); }
    box(C - 12, 8, 25, C + 12, 10, 27, M.IRON); box(C - 14, 6, 0, C + 14, 17, 12, M.SLATE); box(C - 18, 16, 0, C + 18, 19, 90, M.IRON);
    // curved roof with a gutter, then the raised part with its row of small windows
    for (let z = 0; z < 110; z++) for (let x = 0; x < 64; x++) { const q = x + .5 - C, a = abs(q); if (!inside(q, z, -3.4)) continue; const edge = !inside(q, z, -2.2), y = 82 + round(3.4 * (1 - (a / 30) ** 2) * min(1, (zf(q) + 4 - z) / 10)); set(x, 81, z, edge ? FR : M.EAVE); for (let k = 82; k <= max(82, y); k++) set(x, k, z, edge ? FR : a % 9 < 1 ? M.BARN : M.WOOL); }
    for (let z = 0; z < 82; z++) for (let x = 0; x < 64; x++) { const q = x + .5 - C, a = abs(q); if (a > 15) continue; const drop = max(0, z - 72), top = 92 - floor((a / 15) ** 2 * 2.4) - floor(drop * drop * .06); if (a < 13.6 && z < 78) for (let y = 84; y < top - 1; y++) { const wall = a > 12 || z > 76; set(x, y, z, wall ? (y > 85 && y < 89 && (z > 76 ? a < 10 && floor(a) % 6 > 0 : z % 9 > 1)) ? M.GLASSLIT : CRM : 0); } if (top > 84) { set(x, top - 1, z, a > 13.5 || z > 79 ? FR : M.WOOL); set(x, top, z, a > 13.5 || z > 79 ? 0 : a < 1 ? M.BARN : M.WOOL); } }
    // route board
    for (let x = -20; x < 20; x++) for (let y = 84; y < 96; y++) for (let z = 96; z < 99; z++) set(C + x, y, z, x === -20 || x === 19 || y === 84 || y === 95 ? FR : M.EYE); const w = wide('SINTRA'); words('SINTRA', (x, y) => set(C - (w >> 1) + x, 86 + y, 98, M.CLOTHW));
    // headlight, numbers, seats, lamps and the driver's stand
    const skin = (x, y, m, out = 0) => { for (let z = 108; z > 60; z--) if (get(x, y, z)) { set(x, y, z + out, m); return z; } }; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const r = hypot(x, y); if (r > 5.2) continue; for (let k = 1; k < (r > 3.6 ? 4 : 3); k++) set(C + x, 33 + y, 103 + k, r > 3.6 ? M.BRASS : M.LAMP); }
    for (const q of [-18, 14]) words('3', (x, y) => skin(C + q + x, 35 + y, M.CLOTHW)); for (const [x, y] of [[-20, 15], [19, 15]]) box(C + x - 1, y - 1, 96, C + x + 2, y + 2, 98, M.CLOTHR);
    // lamps under flat white shades on both beams, the controller with its crank, the hand wheel of the brake
    for (const z of [0, 40]) for (const s of [-1, 1]) { const x0 = C + s * 12.75; for (let c = -5; c <= 5; c++) for (let a = -5; a <= 5; a++) { const r = hypot(a, c); if (z + c < 0 || r > 5.2) continue; set(x0 + a, r > 2.6 ? 72 : 73, z + c, M.CAP); if (r < 2.7) set(x0 + a, 72, z + c, M.LAMP); if (r < 1.7) for (let y = 74; y < 77; y++) set(x0 + a, y, z + c, M.BRASS); } }
    for (let z = -4; z <= 4; z++) for (let x = -5; x <= 5; x++) if (hypot(x, z * 1.15) < 5.2) for (let y = 22; y < 44; y++) set(C + 8 + x, y, 95 + z, y > 41 ? M.BRASS : y === 41 || y === 24 ? M.IRON : M.SLATE); box(C + 7, 44, 94, C + 9, 47, 96, M.IRON); box(C + 2, 46, 94, C + 9, 48, 96, M.BRASS); box(C + 2, 48, 94, C + 4, 51, 96, M.VARN2);
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const r = hypot(x, y); if ((r < 8.3 && r > 6.4) || (r < 6.6 && (abs(x) < 1 || abs(y - x * .4) < .9)) || r < 2) set(C - 8 + x, 39 + y, 92 + round(y * -.25), M.RAIL); } box(C - 9, 36, 93, C - 7, 40, 100, M.IRON); box(C - 9, 22, 97, C - 7, 38, 99, M.SLATE);
  });
  // a leather bench for two, facing forward, with its chrome handle at the aisle; the other side of the aisle uses it mirrored by `seatR`
  for (const [name, hand] of [['seatL', 13], ['seatR', 1]]) add(name, [15, 30, 10], [0, 0, 0], U, (set, get, box) => { box(0, 6, 2, 15, 9, 10, M.SEAT1); box(1, 9, 2, 14, 10, 9, M.SEAT1); box(0, 6, 9, 15, 7, 10, M.VARN3); box(0, 7, 0, 15, 24, 2, M.SEAT1); box(1, 24, 0, 14, 25, 2, M.SEAT2); for (let y = 9; y < 24; y++) { set(0, y, 1, M.SEAT2); set(14, y, 1, M.SEAT2); } for (let x = 0; x < 15; x++) { set(x, 8, 9, M.SEAT2); set(x, 9, 2, M.SEAT2); } box(2, 10, 0, 13, 22, 1, M.SEAT2); for (const x of [2, 12]) { box(x, 0, 2, x + 1, 6, 4, M.IRON); box(x, 0, 7, x + 1, 6, 9, M.IRON); } box(hand - 1, 25, 0, hand, 28, 1, M.RAIL); box(hand + 1, 25, 0, hand + 2, 28, 1, M.RAIL); box(hand - 1, 27, 0, hand + 2, 28, 1, M.RAIL); });
  add('tramChain', [1, 6, 13], [0, 0, 0], U, set => { for (let z = 0; z < 13; z++) set(0, 3 - round(sin((z + .5) / 13 * PI) * 3), z, M.IRON); }); // across a door while the car moves
  for (const [name, t] of [['tramSeats', '24 LUGARES'], ['tramNo', 'N.º 3']]) { const w = wide(t); add(name, [w, 11, 1], [w / 2, 0, 0], .031, set => words(t, (x, y) => set(x, y, 0, M.STRAW))); }
  const text = 'ELÉTRICO DE SINTRA', tw = wide(text); add('tramName', [tw, 10, 1], [tw / 2, 0, 0], U, set => words(text, (x, y) => set(x, y, 0, M.STRAW)));
  add('rails', [32, 5, 33], [16, 4, 16], U, (set, get, box) => { for (const x of [2, 28]) { box(x, 0, 0, x + 2, 4, 33, M.TRAMW); box(x, 4, 0, x + 2, 5, 33, M.RAIL); } });
  const bed = stones => (set, get, box) => { for (let z = 0; z < 17; z++) for (let x = 0; x < 36; x++) { const a = abs(x + .5 - 18), t = 12 - max(0, ceil3(a - 11)), r = h2(x * 3 + 1, (z % 16) * 7 + 2); for (let y = 0; y < t + (stones && r > .72 ? 1 : 0); y++) set(x, y, z, !stones ? M.PEB1 : r > .55 ? M.PEB1 : r > .25 ? M.CAP : M.PEB2); } for (const z of [2, 10]) box(8, 11, z, 28, 13, z + 3, M.WOODD); }; const ceil3 = v => Math.ceil(v * .9);
  add('bed', [36, 14, 17], [18, 14, 8], .25, bed(true)); add('bedFar', [36, 14, 17], [18, 14, 8], .25, bed(false));
  // iron mast with a scrolled bracket that carries the wire over the middle of the track
  add('mast', [36, 84, 8], [3.5, 0, 4], .25, (set, get, box) => { box(0, 0, 0, 7, 5, 8, M.CAP); box(2, 5, 2, 5, 80, 6, M.IRON); box(1, 5, 1, 6, 9, 7, M.IRON); box(1, 30, 1, 6, 32, 7, M.IRON); box(1, 79, 1, 6, 81, 7, M.IRON); box(3, 81, 3, 4, 84, 5, M.IRON); box(5, 77, 3, 34, 78, 5, M.IRON); for (let k = 0; k < 60; k++) { const t = k / 59; set(5 + t * 18, 66 + Math.sqrt(t) * 11, 4, M.IRON); const a = t * 9, r = 4.2 * (1 - t * .8); set(12 + cos(a) * r, 72 + sin(a) * r, 4, M.IRON); } box(33, 73, 3, 34, 77, 5, M.PEB1); });
  // tiled board at the stop
  const sw = wide('PARAGEM'); add('stopSign', [sw + 12, 84, 5], [(sw + 12) / 2, 0, 2.5], U, (set, get, box) => { for (const x of [4, sw + 5]) { box(x, 0, 1, x + 3, 62, 4, M.IRON); box(x - 1, 0, 0, x + 4, 3, 5, M.CAP); } for (let y = 0; y < 22; y++) for (let x = 0; x < sw + 12; x++) { const e = min(x, sw + 11 - x, y, 21 - y); box(x, 61 + y, 0, x + 1, 62 + y, 5, e < 1 ? M.STONEF : e < 2 ? M.AZB : e < 4 ? ((x + y) % 4 < 2 ? M.AZY : M.AZW) : e < 5 ? M.AZB : M.AZW); } words('PARAGEM', (x, y) => { set(6 + x, 68 + y, 4, M.AZB); set(sw + 5 - x, 68 + y, 0, M.AZB); }); });
}

// ---------- the car on the line ----------
const HALF = 13.2, SIDE = 4.5; export const ROWS = [3, 27, 51].map(v => v / 8);
export class Tram {
  constructor(track) { this.k = track; this.s = track.far; this.v = 0; this.st = 'away'; this.t = 6; this.dir = -1; this.ding = 0; this.roll = 0; this.keep = false; this.rider = false; this.acc = this.bend = 0; this.pose(); }
  // Bring it here soon, and hold it at the stop until someone gets on.
  call() { this.keep = true; if (this.st === 'away') this.t = 0; }
  leave() { this.keep = false; this.st = 'out'; this.dir = 1; this.t = 0; this.ding = 0; this.rang = 0; }
  // Where the car stands, or would stand with its middle at `s`.
  put(s) { this.s = s; this.pose(); return this; }
  pose() { const a = this.k.pos(this.s - 5), b = this.k.pos(this.s + 5), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; this.x = (a[0] + b[0]) / 2; this.y = (a[1] + b[1]) / 2 + .06; this.z = (a[2] + b[2]) / 2; this.yaw = atan2(dx, dz); this.pitch = -atan2(dy, hypot(dx, dz)); }
  get here() { return this.st === 'stop'; }
  get gone() { return this.st === 'away'; }
  door() { const a = this.yaw, q = 5.6, l = 9.7 * (this.here ? 1 : this.dir); return [this.x + sin(a) * l - cos(a) * q, this.y, this.z + cos(a) * l + sin(a) * q]; } // on the side of the school, and at a stop at once at the end that will be the front, where the driver is on the way to
  update(dt, pl, ev) {
    const k = this.k; if (this.st === 'away') { this.v = 0; if ((this.t -= dt) < 0) { this.st = 'in'; this.dir = -1; this.s = k.far; this.v = 20; } return; }
    if (this.rider) { this.drive(dt, ev); return; }
    const goal = this.st === 'in' ? k.stop : this.rider ? k.stops[k.stops.length - 1].s : k.far, left = abs(goal - this.s), fast = this.s > k.inside + 60 ? 46 : 24; let top = this.st === 'stop' ? 0 : min(fast, this.st === 'in' ? sqrt(max(0, 2 * 7 * (left - .02))) : 99), brake = 9;
    const q = pl ? k.near(pl.p[0], pl.p[2]) : null, high = pl ? pl.p[1] - this.y : 99, ds = q ? (q.s - this.s) * this.dir : 0; const on = q && !this.rider && this.st !== 'stop' && abs(high) < 9 && abs(q.d) < SIDE - .05 && hypot(q.x - pl.p[0], q.z - pl.p[2]) < 9 && ds > 0 && ds < HALF + 30;
    // Somebody on the rails, not beside them: brake, ring and say so. Whoever stays is led off gently, to the other side if there is no room, and after ten seconds the tram creeps on and pushes.
    if (on) { const gap = ds - HALF - 3; top = min(top, this.held > 10 ? 5 : sqrt(max(0, 2 * 14 * gap))); brake = 60; if ((this.rang -= dt) < 0 || this.rang === undefined) { this.rang = 1.5; ev.push(['ding', this]); } if (this.v < 1 || this.held > 10) { if (!this.held) { this.held = 0; this.lead = q.d < 0 ? -1 : 1; ev.push(['rails', this]); } this.held += dt; if (this.held > 2.5) { const m = (this.held > 6 ? -4 : 4) * this.lead * dt; pl.move(0, q.nx * m); pl.move(2, q.nz * m); } } } else this.held = 0;
    this.v = this.v < top ? min(top, this.v + 5 * dt) : max(top, this.v - brake * dt); if (this.st === 'in' && left < 40 && this.v > top) this.v = top; this.s += this.v * this.dir * dt; this.roll += this.v * dt;
    if (this.st === 'in') { if (!this.near && left < 150) { this.near = 1; ev.push(['ding', this]); } if (left < .12) { this.s = k.stop; this.v = 0; this.st = 'stop'; this.t = 16; this.near = 0; ev.push(['ding', this]); } }
    else if (this.st === 'stop') { if (this.t < 14) this.dir = 1; if ((this.t -= dt) < 0 && !this.keep) { this.leave(); ev.push(['ding', this]); } } // the driver walks to the other end
    else if (left < 2) { this.st = 'away'; this.t = 34; this.rider = false; }
    this.pose(); if (floor(this.roll / 9) !== this.clk) { this.clk = floor(this.roll / 9); if (this.v > 1) ev.push(['clack', this]); }
    if (q && !this.rider && high > -5 && high < 10.4) { const along = (q.s - this.s), off = abs(q.d); if (abs(along) < HALF + .8 && off < SIDE && hypot(q.x - pl.p[0], q.z - pl.p[2]) < 7) { if (abs(along) > HALF - 1 && off < SIDE - 1.6) { const e = sign(along) * (HALF + .85 - abs(along)); pl.move(0, sin(this.yaw) * e); pl.move(2, cos(this.yaw) * e); } else { const e = (SIDE - off) * (q.d < 0 ? -1 : 1); pl.move(0, q.nx * e); pl.move(2, q.nz * e); } } }
  }
  // With the player on board: from stop to stop, slower in bends, and it stays at the last one.
  drive(dt, ev) {
    const k = this.k, l = k.stops, last = l[l.length - 1]; let i = 1; while (i < l.length - 1 && (l[i].s <= this.s + .01 || !l[i].wait)) i++; let next = l[i]; for (const q of k.halts) if (q.s > this.s + .01 && q.s < next.s) next = q; const left = next.s - this.s; this.next = next; this.at = null; for (const q of [...l, ...k.halts]) if (abs(q.s - this.s) < 40) this.at = q;
    const v0 = this.v; if (this.t > 0 && this.v === 0) { this.t = this.hold ? max(this.t, .9) : this.t - dt; if (this.t <= 0) ev.push(['ding', this]); } else if (!this.done) {
      const a = k.pos(this.s + 6), b = k.pos(this.s + 20), c = k.pos(this.s + 34), h = atan2(c[0] - b[0], c[2] - b[2]) - atan2(b[0] - a[0], b[2] - a[2]), turn = atan2(sin(h), cos(h)), bend = min(1, abs(turn) / .22), top = min(lerp(PACE.speed, PACE.curve, bend), sqrt(max(0, 2 * PACE.brake * (left - .02)))); this.v = this.v < top ? min(top, this.v + PACE.start * dt) : max(top, this.v - 5 * dt); if (left < 1.2) this.v = max(this.v, .7); this.s = min(next.s, this.s + this.v * dt); this.roll += this.v * dt;
      if (next.s - this.s < .03) { this.s = next.s; this.v = 0; this.t = next.wait; ev.push(['ding', this]); if (next === last) this.done = true; } this.bend = turn / 14;
    } this.acc = (this.v - v0) / max(dt, .001); this.dir = 1; this.pose(); if (floor(this.roll / 9) !== this.clk) { this.clk = floor(this.roll / 9); if (this.v > 1) ev.push(['clack', this]); }
  }
  root() { return mk(this.x, this.y, this.z, this.yaw, 1, this.pitch); } // no swaying: the ride is smooth
  draw(b) {
    if (this.st === 'away') return; const r = this.root(), back = -this.dir; b.put('tram', r); b.put('tram', mul(r, mk(0, 0, 0, PI))); for (const z of ROWS) for (const q of [z, -z - 1.25]) { b.put('seatL', mul(r, mk(-3, 2.75, q))); b.put('seatR', mul(r, mk(1.125, 2.75, q))); } for (const e of [0, PI]) { const o = mul(r, mk(0, 0, 0, e)); b.put('tramSeats', mul(o, mk(1.98, 9.34, 8.48, PI)), null, 0, false); b.put('tramNo', mul(o, mk(-1.98, 9.34, 8.48, PI)), null, 0, false); if (this.v > .5) for (const x of [-3.12, 3]) b.put('tramChain', mul(o, mk(x, 4.9, 9)), null, 0, false); } for (const s of [-1, 1]) b.put('tramName', mul(r, mk(s * 3.375, 36.5 * .125, 0, s * PI / 2)));
    const y0 = 11.7, y1 = WIRE - .1, l = 8.5, a = atan2(y1 - y0, l), len = hypot(l, y1 - y0); b.put('wire', mul(r, mk(0, (y0 + y1) / 2, back * (1 + l / 2), 0, .2, -a * back, 0, .2, len))); b.put('cube', mul(r, mk(0, y0, back, 0, .9, 0, 0, .5, 1.6)), [.12, .12, .13]); b.put('cube', mul(r, mk(0, y1, back * (1 + l), 0, .34, 0, 0, .4, .5)), [.6, .45, .2]);
  }
}
