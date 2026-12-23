// The ride to Sintra: loads the land along the line bit by bit, picks what can be seen from the tram, and leads through the chapter from boarding to arrival.
import { landscape } from './scapework.js';
import { mat, boxIn, frustum } from './gpu.js';
import { Cabin } from './cabin.js';

const { min, max, hypot, abs, floor } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const SEEN = 1150, SUN = 148, MOST = 3.4e6; // how far things are drawn, half the width of the travelling sun map, room for faces

// ---------- the land along the line ----------
export class Land {
  constructor(world, gpu, small) { this.w = world; this.gpu = gpu; this.small = small; this.models = []; this.tiles = []; this.wait = []; this.state = 0; this.at = null; this.left = null; this.sunAt = null; this.list = []; this.sunList = []; this.out = { data: new Float32Array(16 * 4096), groups: [], count: 0 }; this.sun = { data: new Float32Array(16 * 4096), groups: [], count: 0, lo: [0, 0, 0], hi: [0, 0, 0] }; }
  // Start the work, with the places near `from` first. Asking twice changes nothing.
  load(from) {
    if (this.state) return; this.state = 1; const k = this.w.track, job = { way: { n: k.n, x: Float64Array.from(k.p, p => p[0]), z: Float64Array.from(k.p, p => p[1]), y: Float32Array.from(k.y), stops: k.stops.map(q => ({ ...q })), inside: k.inside, gh: this.w.gh }, small: this.small, from }, here = () => { this.worker = null; this.gen = landscape(job); };
    try { const w = this.worker = new Worker(new URL('./scapework.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); w.onmessage = e => { if (e.data.t === 'fail') { console.error('[land]', e.data.why); return; } this.wait.push(e.data); }; w.onerror = e => { e.preventDefault?.(); if (!this.at) here(); }; w.postMessage(job); } catch { here(); }
  }
  // Take over what has arrived: a little per frame while somebody is watching.
  pump(budget) {
    if (this.gen) { const t = performance.now(); while (performance.now() - t < (budget > 2e6 ? 60 : 6)) { const r = this.gen.next(); if (r.done) { this.gen = null; break; } if (r.value) this.wait.push(r.value); } }
    let n = 0; while (this.wait.length && n < budget) { const m = this.wait.shift(); if (m.q) n += m.q.byteLength;
      if (m.t === 'places') { this.at = m; this.box(); this.models.length = m.names.length; this.need = m.names.length; } else if (m.t === 'model') { const f = this.gpu.roadAdd(m.q, MOST); if (f < 0) { console.error('[land] no room for', m.name); continue; } this.models[m.i] = { r: m.r, lv: m.lv.map(l => ({ ...l, far2: (l.far * (this.small ? .8 : 1)) ** 2, model: { first: f + l.first, count: l.count }, d: new Float32Array(16 * 16), n: 0 })) }; }
      else if (m.t === 'tile') { const f = this.gpu.roadAdd(m.q, MOST); if (f >= 0) this.tiles.push({ model: { first: f, count: m.q.length / 2 }, c: m.c, x: m.x, y: m.y, z: m.z, box: m.box, s: m.at }); } if (m.t === 'tile' || m.t === 'none') this.front = m.at; if (m.t === 'done') { this.state = 2; this.worker?.terminate(); this.worker = null; } }
  }
  // Middle and size of every bin of things.
  box() { const { start, f, stride } = this.at; this.bins = []; for (let b = 0; b + 1 < start.length; b++) { if (start[b] === start[b + 1]) continue; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = start[b]; k < start[b + 1]; k++) { const o = k * stride, r = f[o + 6]; for (let q = 0; q < 3; q++) { lo[q] = min(lo[q], f[o + q] - r); hi[q] = max(hi[q], f[o + q] + r); } } this.bins.push({ a: start[b], b: start[b + 1], box: [...lo, ...hi], s: b * this.at.bin }); } }
  // Is everything there that can be seen near this point of the line?
  ready(s) { if (this.state === 2 && !this.wait.length) return true; if (!this.at || !(this.front > s + 700)) return false; const { m } = this.at; for (const b of this.bins) if (b.s > s - 260 && b.s < s + 520) for (let k = b.a; k < b.b; k++) if (!this.models[m[k]]) return false; return true; }
  // Collect everything within `reach` of `eye` and inside the planes `F`. Placed relative to `org`; `less` takes coarser models, for the sun map.
  collect(to, eye, F, reach, org, less) {
    const { f, m, stride } = this.at, used = to === this.out ? this.list : this.sunList; used.length = 0; const [ex, ey, ez] = eye, sun = less > 0;
    for (const b of this.bins) {
      const B = b.box, dx = max(B[0] - ex, 0, ex - B[3]), dz = max(B[2] - ez, 0, ez - B[5]); if (dx * dx + dz * dz > reach * reach || (F && !boxIn(F, ...B))) continue;
      for (let k = b.a; k < b.b; k++) {
        const M = this.models[m[k]]; if (!M) continue; const o = k * stride, x = f[o], y = f[o + 1], z = f[o + 2], r = f[o + 6], X = x - ex, Y = y - ey, Z = z - ez, d2 = X * X + Y * Y + Z * Z, lv = M.lv, end = lv[lv.length - 1].far2, lim = min(end, sun ? (reach + r) * (reach + r) : reach * reach); if (d2 > lim) continue;
        if (F) { let out = false; for (const p of F) if (p[0] * x + p[1] * (y + r * .5) + p[2] * z + p[3] < -r) { out = true; break; } if (out) continue; }
        let q = 0; while (q < lv.length - 1 && d2 > lv[q].far2) q++; if (sun) q = min(lv.length - 1, q + less); const l = lv[q]; if (!l.n) used.push(l); if ((l.n + 1) * 16 > l.d.length) { const g = new Float32Array(l.d.length * 2); g.set(l.d); l.d = g; }
        let s = f[o + 5]; if (!sun && d2 > lim * .6) s *= clamp((lim - d2) / (lim * .4) * 1.6, .02, 1); // small things grow out of the ground instead of popping up
        const w = f[o + 3], e = f[o + 4], a = Math.cos(w), c = Math.sin(w), u = Math.cos(e), v = Math.sin(e), t = s * l.s, d = l.d, i = l.n++ * 16, O = l.o; const m0 = a * t, m1 = c * v * t, m2 = c * u * t, m5 = u * t, m6 = -v * t, m8 = -c * t, m9 = a * v * t, m10 = a * u * t;
        d[i] = m0; d[i + 1] = m1; d[i + 2] = m2; d[i + 3] = x - org[0] - m0 * O[0] - m1 * O[1] - m2 * O[2]; d[i + 4] = 0; d[i + 5] = m5; d[i + 6] = m6; d[i + 7] = y - org[1] - m5 * O[1] - m6 * O[2]; d[i + 8] = m8; d[i + 9] = m9; d[i + 10] = m10; d[i + 11] = z - org[2] - m8 * O[0] - m9 * O[1] - m10 * O[2]; d[i + 12] = d[i + 13] = d[i + 14] = 1; d[i + 15] = 0;
      }
    }
    let n = 0; for (const l of used) n += l.n; const tl = this.tiles.filter(t => { const B = t.box; if (F) return boxIn(F, ...B); const dx = max(B[0] - ex, 0, ex - B[3]), dz = max(B[2] - ez, 0, ez - B[5]); return t.c < 4 && dx * dx + dz * dz < reach * reach; }); n += tl.length; if (n * 16 > to.data.length) to.data = new Float32Array(n * 24); to.groups.length = 0; let at = 0;
    for (const l of used) { to.data.set(l.d.subarray(0, l.n * 16), at * 16); to.groups.push({ model: l.model, first: at, count: l.n }); at += l.n; l.n = 0; } for (const t of tl) t.d = (t.box[0] + t.box[3]) / 2 - ex, t.d = t.d * t.d + ((t.box[2] + t.box[5]) / 2 - ez) ** 2; tl.sort((a, b) => a.d - b.d);
    for (const t of tl) { to.data.set([t.c, 0, 0, t.x - org[0], 0, t.c, 0, t.y - org[1], 0, 0, t.c, t.z - org[2], t.x / t.c, t.y / t.c, t.z / t.c, -t.c], at * 16); to.groups.push({ model: t.model, first: at++, count: 1 }); } to.count = at; return to;
  }
  // Everything the renderer needs for one frame: `pose` of the eye, `root` matrix of the car, direction to the sun.
  frame(pose, asp, root, mid, sunDir) {
    const dir = pose.dir, rvp = mat.mul(mat.persp(pose.fy, asp, pose.near || .35), mat.look([0, 0, 0], dir, pose.up)), vp = mat.mul(mat.persp(pose.fy, asp, pose.near || .35), mat.look(pose.eye, dir, pose.up)), F = frustum(vp), eye = pose.eye, { W, D, H } = this.w; if (!this.at) return { rvp, car: new Float32Array(12), data: this.out.data, count: 0, groups: [], village: 2, sea: true };
    const far = this.collect(this.out, eye, F, SEEN, eye, 0), key = sunDir.map(v => v.toFixed(3)).join() + this.models.length + this.tiles.length; let sun = null;
    if (!this.sunAt || hypot(mid[0] - this.sunAt[0], mid[2] - this.sunAt[2]) > 9 || key !== this.sunKey) { this.sunAt = [...mid]; this.sunKey = key; sun = this.collect(this.sun, mid, null, SUN, [0, 0, 0], this.small ? 1 : 1); sun.lo = [mid[0] - SUN * .72, mid[1] - 40, mid[2] - SUN * .72]; sun.hi = [mid[0] + SUN * .72, mid[1] + 34, mid[2] + SUN * .72]; }
    const t = [root[3] - eye[0], root[7] - eye[1], root[11] - eye[2]], car = new Float32Array(12); for (let c = 0; c < 3; c++) { car[c * 4] = root[c]; car[c * 4 + 1] = root[4 + c]; car[c * 4 + 2] = root[8 + c]; car[c * 4 + 3] = -(root[c] * t[0] + root[4 + c] * t[1] + root[8 + c] * t[2]); }
    const off = hypot(max(-eye[0], 0, eye[0] - W), max(-eye[2], 0, eye[2] - D)); return { rvp, vp, car, data: far.data, count: far.count, groups: far.groups, sun, village: off < 170 ? 2 : off < 1900 && boxIn(F, 0, 14, 0, W, H, D) ? 1 : 0, sea: off < 1300 };
  }
}
