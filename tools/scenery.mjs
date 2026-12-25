// The land around a place, its trees, houses and models, drawn without a browser for tools/peek.mjs (`land=1`): every face goes into a depth picture. Sun without shadows, and the haze of the distance.
import { dir } from './place.mjs';
const { unpack } = await import(dir + '/mesh.js'), { MATS } = await import(dir + '/materials.js'), { buildLand } = await import(dir + '/land.js'), { buildModels } = await import(dir + '/models.js'), { placeProps } = await import(dir + '/stage.js'), { PLACES, exits } = await import(dir + '/atlas.js');
const { floor, ceil, min, max } = Math, end = g => { let r; while (!(r = g.next()).done); return r.value; }, jit = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
let done;
export async function scenery(w, NAME, small) {
  if (done) return done; const P = PLACES[NAME], keep = [w.hills, w.woods, w.trails]; if (P) { w.hills = P.hills; w.woods = P.woods; w.trails = [...exits(NAME, []), ...(w.trails || [])]; }
  const extra = P ? P.models || (await import(dir + '/sintramodels.js')).townModels : undefined, models = buildModels(extra), land = end(buildLand(w, small)); models.wild(small ? [4, 8] : [2, 4, 8], P?.hills?.grove); const stat = placeProps({ ...w, track: null }, models, land), q = models.done(); [w.hills, w.woods, w.trails] = keep;
  let trees = 0; for (const g of stat.groups) trees += g.count * g.model.count; console.log('faces of the land', land.reduce((s, l) => s + l.q.length / 2, 0), 'of all things with it', trees, 'models', land.trees.length);
  const kinds = {}; for (const t of land.trees) kinds[t[0]] = (kinds[t[0]] || 0) + 1; console.log(Object.entries(kinds).sort().map(e => e.join(' ')).join(', ')); return done = { stat, q };
}
// eye, the three directions of the camera, and `q`, the tangent of half its angle: gives [distance along the view, colour] for a pixel, or null
export function draw({ stat, q }, nx, ny, eye, F, Rt, Up, tan, sun, sky) {
  const Z = new Float32Array(nx * ny).fill(1e9), C = new Float32Array(nx * ny * 3), k = ny / 2 / tan, c = new Float64Array(24), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (const g of stat.groups) for (let n = g.first; n < g.first + g.count; n++) {
    const m = stat.data.subarray(n * 16, n * 16 + 16), cellSize = m[15] < 0 ? -m[15] : 1; if (g.model.r) { const p = [m[3], m[7], m[11]].map((v, i) => v - eye[i]); if (dot(p, F) < -2 * g.model.r) continue; }
    for (let i = g.model.first; i < g.model.first + g.model.count; i++) {
      const [x, y, z, d] = unpack(q[i * 2]), b = q[i * 2 + 1], W = (b & 63) + 1, H = (b >>> 6 & 63) + 1, mat = MATS[b >>> 12 & 255], ax = d >> 1, o = d & 1 ? 0 : 1, s = d & 1 ? -1 : 1, N = [m[ax] * s, m[4 + ax] * s, m[8 + ax] * s], P = []; let near = false;
      for (const [u, v] of [[0, 0], [W, 0], [W, H], [0, H]]) { const l = ax === 0 ? [x + o, y + v, z + u] : ax === 1 ? [x + u, y + o, z + v] : [x + u, y + v, z + o], p = [m[0] * l[0] + m[1] * l[1] + m[2] * l[2] + m[3], m[4] * l[0] + m[5] * l[1] + m[6] * l[2] + m[7], m[8] * l[0] + m[9] * l[1] + m[10] * l[2] + m[11]], e = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], f = dot(e, F); if (f < 1) { near = true; break; } P.push([nx / 2 + dot(e, Rt) / f * k, ny / 2 - dot(e, Up) / f * k, 1 / f, e]); }
      if (near || dot(P[0][3], N) >= 0) continue; const x0 = max(0, floor(min(P[0][0], P[1][0], P[2][0], P[3][0]))), x1 = min(nx - 1, ceil(max(P[0][0], P[1][0], P[2][0], P[3][0]))), y0 = max(0, floor(min(P[0][1], P[1][1], P[2][1], P[3][1]))), y1 = min(ny - 1, ceil(max(P[0][1], P[1][1], P[2][1], P[3][1]))); if (x0 > x1 || y0 > y1) continue;
      const L = Math.hypot(...N), l = max(0, dot(N, sun) / L), away = -dot(P[0][3], N), base = (.42 * (ax === 1 ? 1 : .8) + l * 1.05) , sg = Math.sign((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]));
      for (let j = y0; j <= y1; j++) for (let a = x0; a <= x1; a++) {
        let ok = true; for (let t = 0; t < 4 && ok; t++) { const A = P[t], B = P[(t + 1) % 4]; if (((B[0] - A[0]) * (j + .5 - A[1]) - (B[1] - A[1]) * (a + .5 - A[0])) * sg < 0) ok = false; } if (!ok) continue;
        const r = (a + .5 - nx / 2) / k, u = (ny / 2 - j - .5) / k, D = [F[0] + Rt[0] * r + Up[0] * u, F[1] + Rt[1] * r + Up[1] * u, F[2] + Rt[2] * r + Up[2] * u], t = -away / dot(D, N), i3 = j * nx + a; if (!(t > 0) || t >= Z[i3]) continue; Z[i3] = t;
        const h = [0, 1, 2].map(n => floor((eye[n] + D[n] * t - N[n] / L * .05) / cellSize)), far = t * Math.hypot(...D), v = base * (1 + (jit(...h) - .5) * mat.jit * 1.6), fog = min(.6, far / 3500); for (let n = 0; n < 3; n++) { const e = mat.rgb[n] * v * [1.04, 1, .96][n]; C[i3 * 3 + n] = e + (sky[n] - e) * fog; }
      }
    }
  }
  return (i, j) => { const n = j * nx + i; return Z[n] < 1e9 ? [Z[n], [C[n * 3], C[n * 3 + 1], C[n * 3 + 2]]] : null; };
}
