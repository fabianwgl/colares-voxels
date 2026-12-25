// Builds the land along the line to Sintra away from the page, so the game never waits for it: models, places and ground tiles, the nearest first.
// As a worker it answers with messages; without workers the page takes the same steps itself, a few at a time.
import { survey, plan, tile, LEVELS, SMALL } from './scape.js';
import { wayside } from './wayside.js';
import { minis } from './minis.js';
import { places, BIN, STRIDE } from './places.js';
import { Cut, pieces } from './towncut.js';
import { W, H, D } from './estefaniaplan.js';

export const BACK = 200; // so far behind the tram everything is built first as well
import { meshModel } from './mesh.js';

const fillBox = set => (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) set(x, y, z, m); };
// The same model in voxels twice or four times as big: each takes the material that fills most of it.
function coarser(o, f) {
  const [w, h, d] = o.size, W = Math.ceil(w / f), H = Math.ceil(h / f), D = Math.ceil(d / f), v = new Uint8Array(w * h * d), n = new Uint16Array(256); o.fill((x, y, z, m) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (x >= 0 && y >= 0 && z >= 0 && x < w && y < h && z < d) v[(z * w + x) * h + y] = m; }, (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < w && y < h && z < d ? v[(z * w + x) * h + y] : 0, null);
  return { size: [W, H, D], o: o.o.map(a => a / f), s: o.s * f, fill: set => { const seen = []; for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { let full = 0, best = 0; for (let c = z * f; c < Math.min(d, z * f + f); c++) for (let a = x * f; a < Math.min(w, x * f + f); a++) for (let b = y * f; b < Math.min(h, y * f + f); b++) { const m = v[(c * w + a) * h + b]; if (m) { full++; if (!n[m]++) seen.push(m); if (n[m] > n[best]) best = m; } } for (const m of seen) n[m] = 0; seen.length = 0; if (full * 3 >= f * f * f) set(x, y, z, best); } } };
}
// job: { way, small, from: point of the line where the player is }. `from` may change while the work goes on: the rest is then sorted anew. `near` is the answer that all around that point is ready.
export function* landscape(job) {
  const { way, small } = job, { town } = way, [tx, ty, tz] = town.at, rails = []; for (let i = town.from; i < way.n; i++) rails.push([way.x[i] - tx, way.z[i] - tz, way.y[i] - ty]);
  const cut = new Cut(rails, small), cuts = town.pieces = pieces(rails, W, D, H, small); let built = false; town.ground = () => cut.ground(); town.open = (x, z) => cut.open(x - tx, z - tz);
  const levels = small ? SMALL : LEVELS, sv = survey(way), out = new Map(), size = {}, house = new Set(); yield null;
  const put = (name, far, o) => { let l = out.get(name); if (!l) out.set(name, l = []); l.push([far, o]); };
  for (const [name, far, o] of wayside(small)) { put(name, far, o); size[name] ||= [o.size[0] * o.s / 2, o.size[2] * o.s / 2, Math.hypot(...o.size) * o.s * .55, o.size[1] * o.s]; }
  const houses = minis(); for (const o of houses) { size[o.name] = [o.size[0] * o.s / 2, o.size[2] * o.s / 2, Math.hypot(...o.size) * o.s * .55, o.size[1] * o.s]; house.add(o.name); }
  const big = new Map(houses.map(o => [o.name, o])), at = places(sv, size, small); yield { t: 'places', bin: BIN, stride: STRIDE, ...at };
  // what is needed first
  const tiles = plan(sv, levels), sort = (from, rest) => { const need = new Float64Array(at.names.length).fill(1e9); for (let b = 0; b + 1 < at.start.length; b++) for (let k = at.start[b]; k < at.start[b + 1]; k++) { const s = b * BIN - from, d = s < -BACK ? 5e4 - s : Math.abs(s); if (d < need[at.m[k]]) need[at.m[k]] = d; }
  for (const j of rest) { if (!j.tile) { j.at = need[j.i] - 400; continue; } const s = j.tile.s - from; j.at = (s < -500 ? 5e4 - s : Math.max(0, s)) + j.tile.l; } return rest.sort((a, b) => b.at - a.at); };
  let from, told, jobs = [...at.names.map((name, i) => ({ name, i })), ...tiles.map(tile => ({ tile }))];
  while (jobs.length) {
    if (from !== job.from) { from = job.from; jobs = sort(from, jobs); told = false; } if (!told && jobs[jobs.length - 1].at > 700) { told = true; yield { t: 'near', at: from }; } const j = jobs.pop();
    if (!j.tile && j.name.startsWith('town:')) {
      if (!built) { yield* cut.build(); built = true; } const p = cuts[+j.name.slice(5)], lv = [], parts = []; let n = 0; for (const [s, far] of cut.levels(p)) { const q = cut.mesh(p, s); if (!q?.length) continue; parts.push(q); lv.push({ far, first: n, count: q.length / 2, s: 1 / s, o: [p.s / 2 * s + 1, 1, p.s / 2 * s + 1] }); n += q.length / 2; }
      const q = new Uint32Array(n * 2); let k = 0; for (const v of parts) { q.set(v, k); k += v.length; } yield { t: 'model', i: j.i, name: j.name, lv, q, r: size[j.name][2] }; continue;
    }
    if (j.tile) { const o = tile(sv, levels, j.tile); yield o ? { t: 'tile', at: j.tile.s, ...o } : { t: 'none', at: j.tile.s }; continue; }
    const l = house.has(j.name) ? (o => (small ? [[80, 2], [1e9, 4]] : [[125, 1], [300, 2], [1e9, 4]]).map(([far, f]) => [far, f === 1 ? o : coarser(o, f)]))(big.get(j.name)) : out.get(j.name), parts = [], lv = []; let n = 0;
    for (const [far, o] of l) { const q = meshModel(...o.size, (set, get) => o.fill(set, get, fillBox(set))); parts.push(q); lv.push({ far, first: n, count: q.length / 2, s: o.s, o: o.o.map(v => v + 1) }); n += q.length / 2; } const q = new Uint32Array(n * 2); let k = 0; for (const p of parts) { q.set(p, k); k += p.length; } yield { t: 'model', i: j.i, name: j.name, lv, q, r: size[j.name][2] };
  }
  yield { t: 'done' };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let job, work; const go = () => { try { const t = performance.now(); while (performance.now() - t < 40) { const { value: m, done } = work.next(); if (done) return; if (m) postMessage(m, m.q ? [m.q.buffer] : []); } setTimeout(go); } catch (x) { postMessage({ t: 'fail', why: x.message }); } }; // in short portions, so that a new `from` gets through
  onmessage = e => { if (job) { job.from = e.data.from; return; } job = e.data; work = landscape(job); go(); };
}
