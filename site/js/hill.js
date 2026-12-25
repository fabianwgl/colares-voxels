// A trial, only for developers: a steep slope with a dense forest and one winding path. It answers how large a place around Sintra may be, see tools/sizes.mjs.
// Same kind of world as the village and the town: pure code, no DOM. Its size stands in one line below, everything here follows from it.
import { M, SOLID } from './materials.js';
import { SEA, heights, rng, h2, h3, n2, n3, fbm, clamp, mix, sstep, curve } from './world.js';
import { Fine } from './fine.js';
import { forest, pits } from './forest.js';

export const W = 512, H = 352, D = 640; // twice as high as the other places, to show that each may have its own size
const { floor, round, hypot, max, min, PI } = Math;
const LOW = 30, HIGH = H - 46, LEGS = 5, HALF = 2.6; // ground at the foot and at the top (the trees need the rest), bends of the path, half its width
const rise = z => LOW + (HIGH - LOW) * sstep(-.05, 1.05, z / D);
// The path: from one side of the slope to the other and back, a little higher each time. [x, z, y]
export const WAY = curve(Array.from({ length: LEGS + 1 }, (_, k) => { const z = 34 + (D - 68) * k / LEGS; return [W * (k % 2 ? .8 : .2), z, rise(z)]; }), .5);
// From three corners of the path a way leads out of the box: from its foot, from its top, and to the side at the first bend.
const out = (x0, z0, x1, z1) => curve([[x0, z0, rise(z0)], [x1, z1, rise(z1)]], .5), LEFT = W * .2, RIGHT = W * .8, BEND = 34 + (D - 68) / LEGS, WAYS = [WAY, out(LEFT, 1, LEFT, 34), out(RIGHT, D - 34, RIGHT, D - 1), out(RIGHT, BEND, W - 1, BEND)];
const spot = (x, z, yaw) => [x, round(rise(z)) + 1, z, yaw];
export const ENDS = { foot: { gate: [LEFT, 6, 0, 4], at: spot(LEFT, 23, 0) }, top: { gate: [RIGHT, D - 7, 0, 4], at: spot(RIGHT, D - 24, PI) }, side: { gate: [W - 7, BEND, PI / 2, 4], at: spot(W - 24, BEND, -PI / 2) } };
export const FOOT = [WAY[8][0], round(WAY[8][2]) + 1, WAY[8][1], 1.2], TOP = (([x, z, y]) => [x, round(y) + 1, z, 3.1])(WAY[WAY.length - 9]);
export const VIEW = { eye: [W * .5, LOW + (HIGH - LOW) * .75, -90], yaw: Math.PI, pitch: -.12 };
export const hills = (x, z) => max(27, rise(clamp(z, 0, D)) + (z < 0 ? z * .1 : z > D ? (z - D) * .16 * sstep(1500, 300, z - D) : 0) + (fbm(x * .004 + 3, z * .004, 4) - .5) * 60 * sstep(0, 300, max(-x, x - W, -z, z - D)));
export const woods = () => .5;

export function* generateHill({ share = 1 } = {}) {
  const N = W * D, vox = new Uint8Array(W * H * D), R = rng(20261224), I = (x, z) => z * W + x, gh = new Float32Array(N), gf = new Float32Array(N), gm = new Uint8Array(N), lock = new Uint8Array(N), far = new Float32Array(N).fill(99), py = new Float32Array(N), warp = new Float32Array(N); yield [.02, 'Raising the hills'];
  for (const [x, z, y] of WAYS.flat()) for (let c = max(0, floor(z - 16)); c <= min(D - 1, z + 16); c++) for (let a = max(0, floor(x - 16)); a <= min(W - 1, x + 16); a++) { const d = hypot(a + .5 - x, c + .5 - z), i = I(a, c); if (d < far[i]) { far[i] = d; py[i] = y; } }
  yield [.1, 'Raising the hills'];
  const LAY = []; for (let y = 0; y < H + 60;) { const m = [M.BOULDER1, M.BOULDER2, M.BOULDER1, M.BOULDER3][R() * 4 | 0]; for (let k = 4 + (R() * 8 | 0); k > 0; k--) LAY[y++] = m; }
  for (let z = 0; z < D; z++) { for (let x = 0; x < W; x++) {
    const i = I(x, z), free = rise(z) + (fbm(x * .012, z * .012, 4) - .5) * 26 + (n2(x * .07, z * .07) - .5) * 4, way = far[i] <= HALF, h = far[i] < 16 ? mix(py[i], free, sstep(HALF + 1, 16, far[i])) : free, g = clamp(round(way ? py[i] : h), 3, H - 2), o = i * H; warp[i] = (n2(x * .02, z * .02) - .5) * 14;
    const a = n2(x * .06 + 9, z * .06), b = n2(x * .21, z * .21); gm[i] = way ? M.PATH : b > .7 ? M.ICE1 : a > .6 ? M.GRASS : M.EARTH; gf[i] = way ? py[i] : h; gh[i] = g; lock[i] = way ? 2 : 0;
    for (let y = 0; y < g - 3; y++) vox[o + y] = LAY[clamp(round(y + warp[i]) + 10, 0, LAY.length - 1)]; vox[o + g - 3] = vox[o + g - 2] = M.EARTH; vox[o + g - 1] = gm[i]; }
    if (z % 128 === 127) yield [.1 + .2 * z / D, 'Stacking the granite']; }
  // granite rocks, like those beside the path to the castle, some as large as a cottage
  const taken = new Uint8Array(N); for (let k = 0; k < N / 1500; k++) { const x = 14 + R() * (W - 28) | 0, z = 14 + R() * (D - 28) | 0, r = 2 + R() ** 3 * 9; if (far[I(x, z)] < r + HALF + 1.5) continue; const cy = gh[I(x, z)] + r * .25, q = r + 2 | 0; for (let c = -q; c <= q; c++) for (let a = -q; a <= q; a++) { if (x + a < 1 || z + c < 1 || x + a >= W - 1 || z + c >= D - 1) continue; const j = I(x + a, z + c); if (hypot(a, c) < r + 1) taken[j] = 1; for (let v = -q; v <= q; v++) { const y = round(cy + v); if (y > 0 && y < H && hypot(a, v * 1.35, c) + (n3((x + a) * .22, y * .22, (z + c) * .22) - .5) * r * .7 < r && !vox[j * H + y]) vox[j * H + y] = v > r * .4 && h2(x + a, z + c) > .4 ? M.MOSS : M.BOULDER2; } } }
  yield [.32, 'Planting the hill'];
  const fine = new Fine(W, H, D, vox), stats = yield* forest({ W, H, D, vox, gh, far, taken, fine, h2, n2, share }, .32, .9);
  // nobody gets stuck between a rock and a tree that leans over it
  { const near = new Uint8Array(N); for (let z = 4; z < D - 4; z++) for (let x = 4; x < W - 4; x++) if (taken[I(x, z)]) for (let v = -3; v <= 3; v++) near.fill(1, I(x - 3, z + v), I(x + 4, z + v)); stats.laid = pits({ W, H, vox, gh, fine }, near, M.BOULDER2); }
  for (let z = 6; z < D - 6; z++) for (let x = 6; x < W - 6; x++) { const i = I(x, z); if (lock[i]) continue; const o = i * H + gh[i]; if (vox[o] || fine.has(x, gh[i], z)) continue; const r = h3(x, 1, z); if (r < .05) vox[o] = r < .035 ? M.TUFT : M.BUSH2; }
  const top = heights(N, H); for (let i = 0; i < N; i++) { const o = i * H; let y = H - 1; while (y > 0 && !SOLID[vox[o + y]]) y--; top[i] = y + 1; }
  return { W, H, D, SEA, vox, top, seaOk: new Uint8Array(N), coastDist: new Float32Array(N).fill(-999), props: [], lamps: [], houses: [], spots: [], gh, gf, gm, fine, warp, places: [{ n: 'Serra', t: 'Trial', x: FOOT[0], z: FOOT[2], r: 26 }], lock, roads: [], name: 'hill', leafy: 1, stats };
}
