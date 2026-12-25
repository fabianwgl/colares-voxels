// World generator: Azenhas do Mar (Colares, Sintra) as a 512 x 176 x 640 voxel grid, 0.3 m per voxel.
// Pure code, no DOM, so it also runs in Node for the reachability tests.
// Axes: x grows east, z grows south, y is up. The ocean is west (low x), the lookout is south (high z).
import { M, SOLID, WATERY } from './materials.js';

// The size of the village. Every place has its own and hands it on with its world as W, H and D: W and D in steps of 32 up to 1024, H in steps of 4 up to 508.
export const W = 512, H = 176, D = 640, SEA = 14;
export const heights = (n, H) => new (H > 255 ? Uint16Array : Uint8Array)(n); // room for one height per column
export const POSTCARD = { eye: [222, 101, 626], yaw: 0, pitch: -10.6 }; // where the reference photo was taken

// ---------- small maths kit ----------
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const h2 = (x, z) => { let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 1440662683) + Math.imul(z, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function n2(x, z) { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = h2(xi, zi), b = h2(xi + 1, zi), c = h2(xi, zi + 1), d = h2(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function n3(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = x - xi, v = y - yi, w = z - zi; const L = (a, b, t) => a + (b - a) * t; const f = (i, j, k) => h3(xi + i, yi + j, zi + k); return L(L(L(f(0, 0, 0), f(1, 0, 0), u), L(f(0, 1, 0), f(1, 1, 0), u), v), L(L(f(0, 0, 1), f(1, 0, 1), u), L(f(0, 1, 1), f(1, 1, 1), u), v), w); }
export const fbm = (x, z, o = 4) => { let s = 0, a = .5, f = 1, t = 0; for (let i = 0; i < o; i++) { s += a * n2(x * f, z * f); t += a; a *= .5; f *= 2.03; } return s / t; };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export function inPoly(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
export function curve(pts, step = 1) { // Catmull-Rom through points of any dimension, evenly sampled
  const o = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, a = t * t, b = a * t; o.push(p1.map((_, d) => .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * a + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * b))); } } o.push(pts[pts.length - 1]); return o; }

// ---------- layout data (measured from the photo, see COAST/PADS/ROADS) ----------
// Top edge of the cliffs, north to south, as [x, z].
export const COAST = [[118, -60], [126, 0], [134, 40], [124, 80], [130, 120], [140, 160], [138, 200], [132, 240], [140, 280], [146, 315], [150, 340], [156, 354], [167, 362], [184, 368], [202, 372], [220, 377], [238, 383], [254, 387], [272, 396], [296, 408], [300, 424], [292, 440], [276, 452], [268, 464], [258, 490], [244, 520], [226, 556], [212, 600], [202, 660], [196, 720]];
// Ground height control points [x, z, y].
const HILL = [[150, 0, 112], [230, 0, 118], [330, 0, 122], [430, 0, 126], [510, 0, 132], [140, 100, 108], [200, 100, 112], [300, 100, 116], [400, 100, 119], [505, 100, 128], [155, 200, 106], [240, 200, 109], [320, 200, 111], [420, 200, 112], [500, 200, 120], [170, 280, 104], [240, 280, 103], [320, 270, 101], [400, 270, 95], [440, 270, 98], [505, 270, 108], [205, 325, 80], [260, 325, 79], [318, 325, 79], [360, 312, 82], [400, 318, 82], [445, 330, 86], [505, 330, 96], [160, 352, 102], [176, 354, 99], [186, 354, 90], [196, 356, 78], [206, 360, 67], [216, 362, 62], [228, 366, 58], [240, 374, 50], [252, 382, 46], [300, 350, 62], [340, 350, 71], [390, 360, 74], [440, 380, 76], [500, 380, 86], [330, 378, 54], [372, 392, 58], [420, 402, 66], [470, 420, 70], [510, 430, 76], [318, 410, 39], [350, 432, 45], [385, 440, 50], [430, 450, 57], [480, 462, 62], [510, 470, 66], [300, 452, 42], [325, 462, 56], [290, 488, 66], [268, 510, 70], [258, 545, 80], [240, 580, 88], [226, 620, 90], [232, 640, 92], [300, 548, 88], [350, 520, 78], [400, 500, 70], [440, 540, 84], [505, 520, 80], [350, 600, 99], [430, 610, 98], [505, 620, 104], [300, 640, 98]];
// Flat terraces: polygon, level, top, side.
const box4 = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
export const DECK = [[262, 387], [284, 387], [284, 373], [326, 373], [328, 398], [314, 405], [300, 411], [284, 415], [270, 414], [261, 407]];
const PADS = [
  { p: [[151, 296], [207, 296], [207, 332], [180, 336], [160, 336], [151, 326]], y: 104, top: 'CALC', side: 'STONE', n: 'tip' },
  { p: box4(207, 294, 323, 333), y: 79, top: 'COBBLE', side: 'WHITE', n: 'rowB' },
  { p: box4(181, 334, 205, 349), y: 86, top: 'COBBLE', side: 'WHITE' }, { p: box4(188, 347, 206, 361), y: 73, top: 'ICE1', side: 'WHITE' },
  { p: box4(204, 331, 251, 352), y: 64, top: 'COBBLE', side: 'WHITE' }, { p: box4(255, 328, 297, 352), y: 60, top: 'COBBLE', side: 'WHITE' },
  { p: box4(240, 353, 278, 370), y: 55, top: 'COBBLE', side: 'WHITE' }, { p: box4(236, 369, 294, 386), y: 46, top: 'PAVE', side: 'STONE' },
  { p: box4(297, 332, 322, 356), y: 56, top: 'COBBLE', side: 'WHITE' }, { p: [[330, 380], [394, 380], [394, 408], [350, 406], [334, 396]], y: 56, top: 'LAWN', side: 'STONE' },
  { p: DECK, y: 38, top: 'PAVE', side: 'STONEF', n: 'deck' },
  { p: box4(358, 126, 412, 184), y: 116, top: 'COBBLE', side: 'WHITE' }, { p: box4(456, 358, 506, 392), y: 86, top: 'COBBLE', side: 'WHITE' }, { p: [[468, 351], [480, 353], [480, 358], [468, 358]], y: 86, top: 'COBBLE', side: 'WHITE' }, /* up to the rails, no ditch at the stop */
  { p: box4(398, 298, 444, 328), y: 81, top: 'COBBLE', side: 'STONE' }, { p: [[208, 617], [246, 613], [262, 622], [252, 640], [206, 640]], y: 93, top: 'PATH', side: 'ROCK2' },
];
// Streets: centre line [x, z, y], half width, top, side, soft shoulders.
export const ROADS = [
  { n: 'coast path', p: [[166, 300, 104], [154, 268, 104], [152, 230, 105], [156, 190, 106], [154, 150, 108], [160, 122, 109]], r: 2.4, top: 'PATH', side: 'ROCK2', soft: 1 },
  { n: 'north loop', p: [[258, 150, 111], [268, 112, 113], [300, 74, 116], [350, 54, 119], [398, 46, 121]], r: 3, top: 'PATH', side: 'ROCK2', soft: 1 },
  { n: 'lookout path', p: [[428, 418, 64], [444, 446, 65], [446, 486, 72], [428, 522, 81], [396, 550, 88], [354, 572, 93], [308, 592, 96], [268, 608, 95], [236, 622, 93]], r: 3.2, top: 'PATH', side: 'ROCK2', soft: 1 },
  { n: 'north road', p: [[450, 238, 105], [432, 206, 112], [425, 170, 116], [420, 120, 118], [406, 74, 120], [398, 30, 121], [398, -8, 123]], r: 4.6, top: 'ASPHALT', side: 'STONE', soft: 1, line: 1 },
  { n: 'hill road', p: [[452, 346, 83], [472, 318, 89], [474, 280, 97], [458, 246, 104], [440, 220, 109]], r: 4.6, top: 'ASPHALT', side: 'STONE', soft: 1, line: 1 },
  { n: 'main road', p: [[514, 354, 91], [482, 351, 87], [450, 345, 83], [420, 337, 80], [390, 328, 78], [362, 323, 77], [338, 324, 78], [322, 326, 79]], r: 5, top: 'ASPHALT', side: 'STONE', soft: 1, line: 1 },
  { n: 'valley road', p: [[432, 340, 81], [447, 366, 77], [444, 396, 70], [428, 416, 64], [400, 424, 57], [370, 420, 50], [346, 412, 44], [332, 405, 39], [322, 401, 38]], r: 3.6, top: 'PAVE', side: 'STONE', soft: 1 },
  { n: 'plateau street', p: [[430, 190, 114], [408, 184, 116], [384, 186, 116], [352, 198, 112], [310, 218, 109], [276, 238, 107], [240, 248, 106], [208, 258, 105], [188, 280, 104], [174, 302, 104], [168, 312, 104]], r: 4, top: 'COBBLE', side: 'WHITE', soft: 1 },
  { n: 'west lane', p: [[310, 218, 109], [286, 182, 111], [258, 150, 111], [220, 132, 110], [184, 122, 109], [158, 118, 109]], r: 3.4, top: 'COBBLE', side: 'WHITE', soft: 1 },
  { n: 'terrace lane', p: [[326, 326, 79], [300, 326, 79], [260, 326, 79], [213, 326, 79]], r: 4.6, top: 'COBBLE', side: 'WHITE' },
  { n: 'upper stairs', p: [[327, 320, 79], [327, 308, 86], [326.5, 296, 93], [320, 276, 101], [311, 250, 106], [303, 226, 109]], r: 3.2, top: 'STEP', side: 'WHITE' },
  { n: 'east stairs', p: [[328, 329, 78], [329, 352, 64], [327, 372, 50], [323, 388, 39], [318, 398, 38]], r: 2.6, top: 'STEP', side: 'WHITE' },
  { n: 'ledge stairs', p: [[250, 326, 79], [250, 338, 69], [250, 346, 63], [250, 353, 59]], r: 2, top: 'STEP', side: 'WHITE' },
  { n: 'middle lane', p: [[226, 349, 64], [240, 349, 64], [250, 351, 60], [262, 353, 58], [282, 354, 57], [300, 357, 56], [316, 358, 57], [328, 360, 58]], r: 2, top: 'COBBLE', side: 'WHITE' },
  { n: 'mill stairs', p: [[238, 350, 63], [237, 358, 57], [237, 368, 49], [244, 377, 46]], r: 2, top: 'STEP', side: 'WHITE' },
  { n: 'deck stairs', p: [[263, 377, 46], [268, 385, 42], [272, 393, 38], [276, 400, 38]], r: 2.4, top: 'STEP', side: 'STONE' },
  { n: 'sea stairs', p: [[314, 400, 38], [310, 410, 33], [302, 424, 27], [292, 434, 25], [282, 438, 25]], r: 2.8, top: 'STEP', side: 'STONE' },
  { n: 'school path', p: [[466, 348, 85], [466, 354, 86], [466, 362, 86]], r: 3.4, top: 'COBBLE', side: 'WHITE' },
  { n: 'beach stairs', p: [[272, 450, 25], [262, 463, 20], [254, 474, 17], [246, 482, 17]], r: 3, top: 'STEP', side: 'STONE' },
];
const PROM = [[161, 381], [178, 376], [205, 380], [262, 384], [292, 410], [299, 426], [291, 442], [274, 455], [260, 456], [250, 447], [238, 438], [212, 424], [188, 409], [164, 398]];
const TIDE = [[151, 393], [161, 392], [186, 408], [211, 424], [238, 439], [256, 452], [250, 460], [231, 465], [205, 463], [186, 453], [168, 428], [155, 406]];
const STREAM = [[514, 476, 63], [480, 470, 60], [450, 462, 56], [420, 453, 52], [390, 445, 48], [360, 437, 43], [334, 431, 38], [320, 430, 36]];

// Place names shown when you walk in. The text never says what the name means, and never repeats what somebody says in Portuguese.
export const PLACES = [
  { n: 'Miradouro', t: 'Where the postcard photo is taken', x: 236, z: 622, r: 34 },
  { n: 'Piscina natural', t: 'The tide fills it twice a day', x: 214, z: 424, r: 40 },
  { n: 'Praia', t: 'Gone when the tide is high', x: 216, z: 502, r: 34 },
  { n: 'Esplanada', t: 'Right above the restaurant', x: 298, z: 392, r: 28 },
  { n: 'Azenha', t: 'It gave the village its name', x: 262, z: 374, r: 16 },
  { n: 'Rua da Falésia', t: 'White houses in a row over the drop', x: 262, z: 326, r: 36 },
  { n: 'Ponta', t: 'From here on, only the Atlantic', x: 172, z: 316, r: 26 },
  { n: 'Capela', t: 'Small, whitewashed and quiet', x: 384, z: 156, r: 36 },
  { n: 'Escola', t: 'The house with the round porch', x: 458, z: 374, r: 30 },
  { n: 'Vinhas de Colares', t: 'Cane fences keep the salt wind out', x: 470, z: 118, r: 44 },
  { n: 'Trilho da Arriba', t: 'North of the last houses, close to the edge', x: 154, z: 190, r: 36 },
];
// The twelve loose tiles to find, as [x, z, floor height if under a roof]; each one sits near something worth the walk.
export const TILES = [[252, 604], [182, 580], [411, 538], [450, 380], [398, 178], [368, 149, 120], [152, 150], [164, 302], [214, 324], [270, 376], [196, 396], [230, 456]];

// ---------- generator ----------
// Yields [progress 0-1, label] so the page can show real progress, then returns the world.
export function* generate() {
  const vox = new Uint8Array(W * H * D), N = W * D, R = rng(20260905);
  const gh = new Float32Array(N), gf = new Float32Array(N), gm = new Uint8Array(N), gs = new Uint8Array(N), lock = new Uint8Array(N), sd = new Float32Array(N), ct = new Float32Array(N), cu = new Float32Array(N), warp = new Float32Array(N);
  const I = (x, z) => z * W + x, inb = (x, z) => x >= 0 && z >= 0 && x < W && z < D;
  const set = (x, y, z, m) => { if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) vox[(z * W + x) * H + y] = m; };
  const get = (x, y, z) => x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H ? vox[(z * W + x) * H + y] : 0;
  const col = (x, z, a, b, m) => { if (inb(x, z)) { a = Math.max(0, a); b = Math.min(H, b); if (b > a) { const i = I(x, z) * H; vox.fill(m, i + a, i + b); } } };
  const box = (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) col(x, z, y0, y1, m); };
  const topOf = (x, z) => { if (!inb(x, z)) return 0; const i = I(x, z) * H; for (let y = H - 1; y >= 0; y--) if (SOLID[vox[i + y]]) return y + 1; return 0; };
  const pick = a => a[R() * a.length | 0], ri = (a, b) => a + (R() * (b - a + 1) | 0);
  const props = [], lamps = [], houses = [];

  // --- 1. height field ---
  yield [.02, 'Raising the cliffs'];
  const G = 8, gw = W / G + 1, gd = D / G + 1, base = new Float32Array(gw * gd);
  for (let j = 0; j < gd; j++) for (let i = 0; i < gw; i++) { let s = 0, t = 0; const x = i * G, z = j * G; for (const p of HILL) { const d2 = (p[0] - x) ** 2 + (p[1] - z) ** 2 + 30, w = 1 / (d2 * Math.sqrt(d2)); s += w * p[2]; t += w; } base[j * gw + i] = s / t; }
  const baseAt = (x, z) => { x = clamp(x / G, 0, gw - 1.001); z = clamp(z / G, 0, gd - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, k = j * gw + i; return mix(mix(base[k], base[k + 1], u), mix(base[k + gw], base[k + gw + 1], u), v); };
  // The slope below the lookout falls away, so the postcard view reaches the tidal pool.
  const sight = (x, z) => { const dx = x - POSTCARD.eye[0], dz = POSTCARD.eye[2] - z; if (dz < 8 || dz > 175 || dx < -80) return 999; const a = Math.atan2(dx, dz); if (a > .62) return 999; const t = a < .17 ? .475 : mix(.475, .16, sstep(.17, .5, a)); return POSTCARD.eye[1] - 3.5 - t * Math.hypot(dx, dz) + (a > .5 ? (a - .5) * 400 : 0); };
  const seg = []; let arc = 0; for (let i = 0; i < COAST.length - 1; i++) { const [ax, az] = COAST[i], [bx, bz] = COAST[i + 1], l = Math.hypot(bx - ax, bz - az); seg.push([ax, az, bx - ax, bz - az, l * l, arc, l]); arc += l; }
  const coastX = z => { for (const s of seg) if (z >= s[1] && z < s[1] + s[3]) return s[0] + s[2] * (z - s[1]) / s[3]; return 200; };
  for (let z = 0; z < D; z++) {
    const wild = z < 336 || z > 466, cx = coastX(z) + (wild ? (n2(z * .07, 4.2) - .5) * 9 + (n2(z * .21, 9.1) - .5) * 4 : 0);
    for (let x = 0; x < W; x++) {
      let best = 1e9, bi = 0, bt = 0; for (let k = 0; k < seg.length; k++) { const s = seg[k]; if (Math.abs(s[1] - z) > 90 && Math.abs(s[1] + s[3] - z) > 90) continue; const px = x - s[0], pz = z - s[1], t = clamp((px * s[2] + pz * s[3]) / s[4], 0, 1), d = (px - s[2] * t) ** 2 + (pz - s[3] * t) ** 2; if (d < best) { best = d; bi = k; bt = t; } }
      const s = seg[bi], i = I(x, z), inside = x > cx; let dist = Math.sqrt(best); if (wild && Math.abs(x - cx) < dist) dist = Math.abs(x - cx);
      sd[i] = inside ? -dist : dist; cu[i] = s[5] + s[6] * bt; warp[i] = (n2(x * .014, z * .014) - .5) * 16 + x * .035 - z * .02 + (n2(x * .06, z * .06) - .5) * 3;
      if (inside) gh[i] = Math.max(24, Math.min(baseAt(x, z) + (fbm(x * .035, z * .035, 3) - .5) * 5, sight(x, z) + (n2(x * .09, z * .09) - .5) * 4)); else { const qx = s[0] + s[2] * bt + 2, qz = s[1] + s[3] * bt; ct[i] = Math.max(24, Math.min(baseAt(qx, qz), sight(qx, qz))); }
    }
    if (z % 160 === 159) yield [.02 + .1 * z / D, 'Raising the cliffs'];
  }
  // natural cover
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = I(x, z); if (sd[i] > 0) continue; const e = -sd[i], a = fbm(x * .03 + 7, z * .03, 3), b = n2(x * .12, z * .12); let m = a > .56 ? M.GRASSDRY : M.GRASS; if (e < 26 + a * 22 && (z < 300 || z > 450)) m = b * .5 + a > .78 ? M.PATH : b > .34 ? M.ICE1 : M.GRASSDRY; if (z > 560 && x < 340 && b > .22 && m !== M.PATH) m = n2(x * .3, z * .3) > .74 ? M.ICE2 : M.ICE1; gm[i] = m; gs[i] = 0; }
  // terraces
  for (const p of PADS) { const xs = p.p.map(q => q[0]), zs = p.p.map(q => q[1]); for (let z = Math.min(...zs); z <= Math.max(...zs); z++) for (let x = Math.min(...xs); x <= Math.max(...xs); x++) if (inb(x, z) && inPoly(p.p, x + .5, z + .5)) { const i = I(x, z); gh[i] = p.y; gm[i] = M[p.top]; gs[i] = M[p.side]; lock[i] = 1; } }
  // streets
  const rd = new Float32Array(N), ry = new Float32Array(N), dash = new Set(); // white dashes in small voxels (detail.js), in whole ones they are zigzags wherever a road is not straight along the grid
  for (const r of ROADS) {
    const pts = curve(r.p), reach = r.r + (r.soft ? 9 : .5), hit = [];
    for (const q of pts) { for (let z = Math.floor(q[1] - reach); z <= q[1] + reach; z++) for (let x = Math.floor(q[0] - reach); x <= q[0] + reach; x++) { if (!inb(x, z)) continue; const d = Math.hypot(x + .5 - q[0], z + .5 - q[1]); if (d > reach) continue; const i = I(x, z); if (rd[i] === 0) { rd[i] = 1e3; hit.push(i); } if (d < rd[i]) { rd[i] = d; ry[i] = q[2]; } } }
    if (r.line) { let s = 0; for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx, bz] = pts[k], l = Math.hypot(bx - ax, bz - az) || 1; for (let t = 0; t < l; t += .12, s += .12) if (s % 9 < 4.5) for (const o of [-.17, 0, .17]) dash.add(Math.floor((az + (bz - az) * t / l + (bx - ax) / l * o) * 4) * 8192 + Math.floor((ax + (bx - ax) * t / l - (bz - az) / l * o) * 4)); } }
    for (const i of hit) { const d = rd[i], y = Math.round(ry[i]); rd[i] = 0; if (d <= r.r) { gh[i] = y; gf[i] = r.top === 'STEP' ? y : ry[i]; let m = M[r.top]; if (r.n === 'main road' && i % W > 447 && d < 2.9) m = M.COBBLE; /* setts around the tram rails */ else if (d > r.r - 1) m = r.top === 'ASPHALT' ? M.CURB : r.top === 'COBBLE' ? M.COBBLED : m; else if (r.top === 'STEP' && d > r.r - 1) m = M.CAP; gm[i] = m; gs[i] = M[r.side]; lock[i] = r.top === 'STEP' ? 3 : 2; } else if (r.soft && !lock[i] && sd[i] < -3) { const k = (d - r.r) * 1.15; gh[i] = clamp(gh[i], y - k, y + k); } }
  }
  yield [.16, 'Laying the streets'];

  // --- 2. rock layers and the solid fill ---
  const LAY = [], LM = [M.ROCK1, M.ROCK2, M.ROCK2, M.ROCK3, M.ROCK1, M.ROCK4]; { let y = 0; while (y < H + 60) { const t = ri(2, 6), h = pick([-1.8, -.7, .3, 1.2, 2.2, 3]), m = h < -1 ? M.ROCK4 : h > 2 ? pick([M.ROCK1, M.ROCK3]) : pick(LM); for (let k = 0; k < t; k++) LAY[y++] = { h, m }; } }
  const lay = (i, y) => LAY[clamp(Math.round(y + warp[i]) + 20, 0, LAY.length - 1)];
  const cliffOff = (i, x, y, z, T, foot) => { const f = clamp((T - y) / Math.max(8, T - foot), 0, 1), south = z > 455, lean = (south ? 24 : 12) * Math.pow(f, south ? .8 : 1.5), n = n2(cu[i] * .1, 3.3 + y * .012); return lean + lay(i, y).h * (south ? .6 : 1) + (n3(x * .13, y * .17, z * .13) - .5) * 5 - sstep(.6, .82, n) * 5; };
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const i = I(x, z), o = i * H, s = sd[i];
      if (s <= 0 || lock[i]) {
        const g = clamp(Math.round(gh[i]), 1, H - 2); if (!lock[i]) { gf[i] = gh[i]; const steep = x < W - 1 && z < D - 1 ? Math.max(Math.abs(gh[i + 1] - gh[i]), Math.abs(gh[i + W] - gh[i])) : 0; if (steep > 1.05 && gm[i] !== M.ICE1 && gm[i] !== M.ICE2) gm[i] = n2(x * .16, z * .16) + n2(x * .5 + 3, z * .5) * .3 > .72 ? M.ICE1 : lay(i, g).m; } gh[i] = g; // too steep for soil: bare rock with plants on it
        if (lock[i]) { const sm = gs[i]; vox.fill(M.ROCK2, o, o + g); vox.fill(sm, o + Math.max(0, g - 46), o + g - 1); if (sm === M.ROCK2) for (let y = Math.max(0, g - 46); y < g - 1; y++) vox[o + y] = lay(i, y).m; vox[o + g - 1] = gm[i]; }
        else { for (let y = Math.max(0, g - 60); y < g; y++) vox[o + y] = lay(i, y).m; vox.fill(M.ROCK2, o, o + Math.max(0, g - 60)); vox[o + g - 1] = gm[i]; if (g > 1) vox[o + g - 2] = M.EARTH; if (g > 2 && s < -6) vox[o + g - 3] = M.EARTH; if (s > -9) for (let y = 18; y < g - 2; y++) if (s >= cliffOff(i, x, y, z, g, 22)) vox[o + y] = 0; }
      } else {
        const T = ct[i], wT = mix(.72, 1, sstep(262, 300, z)) * (1 - sstep(404, 446, z)), foot = 22; // wT: how much rubble lies under the cliff here
        const talus = SEA + 15 * wT * (1 - s / 44) + (fbm(x * .08, z * .08, 3) - .5) * 9 * wT - (1 - wT) * 9, beach = 20.5 - s * .088 + (n2(x * .05, z * .05) - .5) * 1.2 - (1 - sstep(414 - s * .7, 462 + s * .3, z)) * 13 - sstep(586 + s * .25, 632, z + (n2(x * .06, z * .06) - .5) * 14) * 12, bed = Math.max(2, 11.5 - s * .055);
        let e = Math.max(talus, beach, bed); gf[i] = e; e = Math.round(e); gh[i] = e; const sand = beach >= talus && beach >= bed - 1;
        vox.fill(sand ? M.SAND : M.WETROCK, o, o + e); if (sand) { const wet = e <= SEA + 2; gm[i] = wet ? M.SANDWET : M.SAND; vox[o + e - 1] = gm[i]; } else { gm[i] = e > SEA + 3 ? M.BOULDER2 : bed > talus && s > 60 ? M.SANDWET : M.WETROCK; vox[o + e - 1] = gm[i]; }
        if (s < 34 && T > e + 3) for (let y = 12; y < T; y++) if (s < cliffOff(i, x, y, z, T, foot)) vox[o + y] = lay(i, y).m;
      }
    }
    if (z % 80 === 79) yield [.16 + .22 * z / D, 'Stacking the rock layers'];
  }

  // --- 3. masonry on the south cliff, hanging ice plant ---
  const eachSouth = (x0, x1, fn) => { for (let z = 330; z < 412; z++) for (let x = x0; x < x1; x++) { const i = I(x, z); if (sd[i] > -6 && sd[i] < 26) fn(x, z, i, sd[i]); } };
  const BUT = [[178, 72, 2.6], [193, 80, 3.2], [207, 64, 2.6], [223, 56, 3.2], [239, 48, 2.6]];
  eachSouth(168, 262, (x, z, i, s) => {
    if (lock[i]) return; const wallTop = 50 + 9 * n2(cu[i] * .05, 1.7) - (x - 170) * .08;
    for (let y = 20; y < wallTop; y++) if (s < 13 - (y - 22) * .13 && s > -4) set(x, y, z, n2(x * .5 + y, z * .5) > .8 ? M.STONE2 : M.STONE);
    for (const [bx, by, bw] of BUT) { const w = bw + (n2(z * .2, bx) - .5) * 1.6, t = Math.min(by, (ct[i] || gh[i]) - 6) - Math.abs(x - bx) * 2.2 - n2(x * .8, z * .8 + bx) * 9; if (Math.abs(x - bx) < w) for (let y = 20; y < t; y++) if (s > -4 && s < Math.max(14 - (y - 22) * .13, cliffOff(i, x, y, z, ct[i] || gh[i], 22) + 1.1)) set(x, y, z, n2(x * .4 + y * .3, z * .5) > .6 ? M.STONE2 : M.STONE); }
  });
  for (let z = 300; z < 380; z++) for (let x = 130; x < 222; x++) { const i = I(x, z), s = sd[i]; if (s < -2 || s > 14 || lock[i]) continue; const T = Math.round(ct[i] || gh[i]), len = 4 + n2(cu[i] * .13, 8.8) * 19 * sstep(215, 185, x); for (let y = T; y > T - len; y--) if (!get(x, y, z)) { let near = 0; for (let a = -2; a <= 2 && !near; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) <= 2 && get(x + a, y, z + b) && get(x + a, y, z + b) < M.ICE1) { near = 1; break; } if (near && n3(x * .3, y * .12, z * .3) > .25) set(x, y, z, n3(x * .37, y * .3, z * .37) > .64 ? M.ICE2 : M.ICE1); } }
  yield [.42, 'Hanging the ice plant'];

  // --- 4. boulders ---
  const boulder = (cx, cy, cz, a, b, c, rot, tilt, m) => { const co = Math.cos(rot), si = Math.sin(rot), ct2 = Math.cos(tilt), st = Math.sin(tilt), r = Math.ceil(Math.max(a, b, c) * 1.5); for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) { const u = x * co + z * si, w0 = -x * si + z * co, v = y * ct2 - w0 * st, w = y * st + w0 * ct2; if (Math.abs(u) <= a && Math.abs(v) <= b && Math.abs(w) <= c && Math.abs(u) / a + Math.abs(v) / b + Math.abs(w) / c < 2.35) { const X = Math.round(cx + x), Y = Math.round(cy + y), Z = Math.round(cz + z); if (inb(X, Z) && Y > 0 && !lock[I(X, Z)] && !get(X, Y, Z)) set(X, Y, Z, Y <= SEA ? M.WETROCK : Y <= SEA + 2 && h3(X, Y, Z) > .5 ? M.ALGAE2 : m); } } };
  const drop = (n, x0, x1, z0, z1, lo, hi, maxS) => { for (let k = 0; k < n; k++) { const x = mix(x0, x1, R()), z = mix(z0, z1, R()), i = I(x | 0, z | 0); if (!inb(x | 0, z | 0) || sd[i] < 3 || sd[i] > maxS || lock[i] || (inPoly(PROM, x, z) || inPoly(TIDE, x, z))) continue; const big = 1 - sd[i] / maxS * .5, a = mix(lo, hi, R() * R()) * big; boulder(x, gh[i] + a * .3, z, a * mix(.8, 1.4, R()), a * mix(.6, 1, R()), a * mix(.7, 1.3, R()), R() * 3.14, (R() - .5) * 1.1, pick([M.BOULDER1, M.BOULDER2, M.BOULDER3, M.BOULDER1])); } };
  drop(420, 62, 172, 262, 412, 2.2, 8.5, 60); drop(260, 60, 140, 0, 262, 1.8, 7, 44); drop(70, 200, 262, 470, 640, 1.2, 4, 16); drop(26, 150, 200, 440, 640, 1.2, 3, 70);
  // The beach ends at a spit of rocks that runs from the foot of the cliff into the sea. Its own numbers, so nothing else in the village moves.
  for (let k = 0; k < 230; k++) { const r = j => h2(k * 13 + j, 77), z = 612 + r(0) * 27, x = 96 + r(1) * 130, i = I(x | 0, z | 0), s = sd[i]; if (s < 1 || s > 62 || r(2) > 1.15 - s / 70 || z < 612 + s * .16) continue; const a = (2.8 + r(3) * r(4) * 7) * (1 - s / 110); boulder(x, Math.max(gh[i], SEA - 1) + a * .3, z, a * (.8 + r(5) * .6), a * (.6 + r(6) * .5), a * (.7 + r(7) * .6), r(8) * 3.14, (r(9) - .5) * 1.1, [M.BOULDER1, M.BOULDER2, M.BOULDER3][k % 3]); }
  yield [.5, 'Dropping boulders'];

  // --- 5. promenade, tidal pool, stream ---
  const polyEach = (p, fn) => { const xs = p.map(q => q[0]), zs = p.map(q => q[1]); for (let z = Math.min(...zs) - 6; z <= Math.max(...zs) + 6; z++) for (let x = Math.min(...xs) - 6; x <= Math.max(...xs) + 6; x++) if (inb(x, z)) fn(x, z, inPoly(p, x + .5, z + .5)); };
  const edge = (p, x, z, r) => { for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r) return true; } return false; };
  polyEach(TIDE, (x, z, ins) => { const i = I(x, z); if (!ins || inPoly(PROM, x + .5, z + .5)) return; const wall = edge(TIDE, x + .5, z + .5, 4.6), o = i * H; vox.fill(0, o + 1, o + 60); lock[i] = 4;
    if (wall) { col(x, z, 0, 18, M.WETROCK); const n = n2(x * .3, z * .3); set(x, 17, z, n > .5 ? M.ALGAE : M.ALGAE2); set(x, 16, z, M.ALGAE2); gh[i] = 18; }
    else { const f = 9.5 + (x - 160) * .083 + (n2(x * .08, z * .08) - .5) * 1.6, sand = Math.round(clamp(f, 8, 18)); let fl = sand; col(x, z, 0, fl, M.SAND); set(x, fl - 1, z, fl <= 17 ? M.SANDWET : M.SAND); const q = n2(x * .11 + 31, z * .13 + 8) - .64, up = q > 0 && fl < 15 ? Math.min(16 - fl, Math.ceil(q * 16)) : 0; if (up) { col(x, z, fl, fl + up, q > .16 ? M.ALGAE : M.WETROCK); fl += up; } if (fl < 17) col(x, z, fl, 17, M.WTIDE); gh[i] = fl; } });
  polyEach(PROM, (x, z, ins) => { if (!ins) return; const i = I(x, z), o = i * H, keep = lock[i] > 0 && lock[i] < 4; if (keep) return; for (let y = 25; y < 60; y++) { const v = vox[o + y]; if (v && sd[i] > 1.5 && z > 384 + (x < 215 ? 0 : 2)) vox[o + y] = 0; } if (vox[o + 25]) return; col(x, z, 0, 24, M.STONEF); set(x, 24, z, M.CONCRETE); gh[i] = 25; gm[i] = M.CONCRETE; lock[i] = 5; });
  // moss line where the promenade wall meets the pool, and the low parapet
  polyEach(PROM, (x, z, ins) => { if (!ins || lock[I(x, z)] !== 5) return; let sea = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = I(x + a, z + b); if (gh[j] < 22) sea = 1; } if (!sea) return; for (let y = 14; y < 20; y++) if (n2(x * .4, y * .5 + z * .4) > .25) set(x, y, z, y < 18 ? M.ALGAE2 : M.ALGAE); set(x, 25, z, M.STONEF); set(x, 26, z, M.CAP); });
  const st = curve(STREAM, 1); for (const q of st) for (let z = Math.floor(q[1] - 6); z <= q[1] + 6; z++) for (let x = Math.floor(q[0] - 6); x <= q[0] + 6; x++) { if (!inb(x, z)) continue; const i = I(x, z), d = Math.hypot(x + .5 - q[0], z + .5 - q[1]) + (n2(x * .3, z * .3) - .5) * 1.5; if (lock[i] || d > 5.5) continue; const y = Math.round(q[2]), o = i * H; if (d < 2.4) { vox.fill(0, o + y - 1, o + H); set(x, y - 2, z, M.WETROCK); set(x, y - 1, z, M.WSTREAM); gh[i] = y - 1; lock[i] = 6; } else if (gh[i] > y + 1) { const t = Math.round(y + (d - 2.4) * 1.6); if (gh[i] > t && lock[i] !== 6) { vox.fill(0, o + t, o + H); vox[o + t - 1] = n2(x * .4, z * .4) > .45 ? M.GRASS : M.STONE2; gh[i] = t; gm[i] = M.GRASS; } } }
  // waterfall into the pond by the sea stairs
  for (let z = 427; z < 434; z++) for (let x = 306; x < 322; x++) { const i = I(x, z), o = i * H; if (lock[i] === 3) continue; if (x < 319) { vox.fill(0, o + 26, o + H); if (x > 316) { col(x, z, 20, 36, M.WETROCK); if (z > 428 && z < 432) { col(x, z, 24, 36, M.WFALL); set(x, 35, z, M.WSTREAM); } } gh[i] = 25; } lock[i] = 6; }
  for (let z = 424; z < 441; z++) for (let x = 298; x < 319; x++) { const i = I(x, z), d = Math.hypot((x - 309) / 9.5, (z - 433) / 7.5); if (lock[i] === 3) continue; if (d < 1) { col(x, z, 0, 22, M.WETROCK); vox.fill(0, i * H + 22, i * H + H); if (!(x > 316 && z > 428 && z < 432)) { set(x, 22, z, M.WSTREAM); set(x, 23, z, M.WSTREAM); } else col(x, z, 22, 36, M.WFALL); gh[i] = 22; lock[i] = 6; } else if (d < 1.28) { vox.fill(0, i * H + 26, i * H + H); col(x, z, 0, 26, M.STONE); set(x, 25, z, h2(x, z) > .5 ? M.ALGAE : M.STONE2); gh[i] = 26; lock[i] = 6; } }
  yield [.56, 'Filling the tidal pool'];

  const fine = new Fine(W, H, D, vox), late = [];
  const ctx = { fine, late, gf, warp, vox, W, H, D, SEA, I, inb, set, get, col, box, topOf, pick, ri, R, gh, gm, gs, lock, sd, ct, cu, props, lamps, houses, n2, n3, h2, h3, fbm, clamp, mix, sstep, curve, inPoly, edge, polyEach, PROM, TIDE, DECK, ROADS, dash };
  yield* buildStage(ctx);
  return finish(ctx);
}

// Parapets, village and plants live in their own files to keep each one readable.
import { parapets, buildHouses, buildLandmarks, fillHouses, mend } from './village.js';
import { plantAll } from './plants.js';
import { Fine } from './fine.js';
import { furnish } from './pieces.js';
import { install } from './volta.js';
function* buildStage(c) {
  parapets(c); yield [.6, 'Building the houses'];
  buildHouses(c); yield [.7, 'Building the houses'];
  buildLandmarks(c); fillHouses(c); yield [.76, 'Setting the tables'];
  plantAll(c); c.late.push(() => furnish(c), () => mend(c)); yield [.8, 'Planting the hills'];
  let t = 0; for (const f of c.late) { f(); if (++t % 12 === 0) yield [.8 + .16 * t / c.late.length, 'Carving windows and tiles']; }
}

// Surface map, sea mask and distance-to-shore field used by the ocean, the minimap and physics.
function finish(c) {
  const { vox, sd } = c, N = W * D; for (let i = 0; i < N; i++) if (Math.abs(c.gf[i] - c.gh[i]) > .51) c.gf[i] = c.gh[i];
  const top = heights(N, H), seaOk = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const o = i * H; let y = H - 1; while (y > 0 && !SOLID[vox[o + y]]) y--; top[i] = y + 1; }
  // ocean = columns reached from the west edge without crossing anything above sea level
  const q = new Int32Array(N); let a = 0, b = 0; for (let z = 0; z < D; z++) { const i = z * W; if (top[i] <= SEA) { seaOk[i] = 1; q[b++] = i; } }
  while (a < b) { const i = q[a++], x = i % W, z = (i / W) | 0; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, z > 0 ? i - W : -1, z < D - 1 ? i + W : -1]) if (j >= 0 && !seaOk[j] && top[j] <= SEA + 2 && c.lock[j] !== 4) { seaOk[j] = 1; if (top[j] <= SEA) q[b++] = j; } }
  return install({ W, H, D, SEA, vox, top, seaOk, coastDist: sd, props: c.props, lamps: c.lamps, houses: c.houses, spots: TILES.map(([x, z, y]) => ({ x: x + .5, y: y || top[z * W + x], z: z + .5 })), gh: c.gh, gf: c.gf, gm: c.gm, fine: c.fine, warp: c.warp, dash: c.dash, places: PLACES, lock: c.lock });
}
