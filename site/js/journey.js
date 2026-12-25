// The ride to Sintra: loads the land along the line bit by bit, picks what can be seen from the tram, and leads through the chapter from boarding to arrival.
import { landscape, BACK as BEHIND } from './scapework.js';
import { mat, boxIn, frustum } from './gpu.js';
import { Cabin, FLOOR, EYE } from './cabin.js';
import { Riders, BENCH } from './riders.js';
import { Street, CHAT, cast } from './street.js';
import { RideSound } from './ridesound.js';
import { toast } from './ui.js';

const { min, max, hypot, abs, floor } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const SEEN = 1150, SUN = 148, MOST = 1.1e7, FEW = 3.4e6; // how far things are drawn, half the width of the travelling sun map, room for faces on a computer and on a phone
const AHEAD = 36, SOFT = .3; // the zone of fine detail reaches this much further ahead of the tram than to its sides, and over this share of its reach a thing changes from coarse to fine
const WIDE = { reach: 620, step: 70, parts: 10 }; // the wide sun map: half its width, how far the tram goes before the next one, and over how many frames that one is drawn

// ---------- the land along the line ----------
export class Land {
  constructor(world, gpu, small) { this.w = world; this.gpu = gpu; this.small = small; this.models = []; this.tiles = []; this.wait = []; this.state = 0; this.at = null; this.left = null; this.sunAt = null; this.list = []; this.sunList = []; this.wideList = []; this.next = null; this.wide = { data: new Float32Array(16 * 4096), groups: [], count: 0 }; this.out = { data: new Float32Array(16 * 4096), groups: [], count: 0 }; this.sun = { data: new Float32Array(16 * 4096), groups: [], count: 0, lo: [0, 0, 0], hi: [0, 0, 0] }; }
  // Start the work, with the places near `from` first. Asking twice changes nothing.
  load(from) {
    if (this.state) return; this.state = 1; const k = this.w.track, job = this.job = { way: { n: k.n, x: Float64Array.from(k.p, p => p[0]), z: Float64Array.from(k.p, p => p[1]), y: Float32Array.from(k.y), stops: k.stops.map(q => ({ ...q })), inside: k.inside, gh: this.w.gh, town: { ...k.town } }, small: this.small, from }, here = () => { this.worker = null; this.gen = landscape(job); };
    try { const w = this.worker = new Worker(new URL('./scapework.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); w.onmessage = e => { if (e.data.t === 'fail') { console.error('[land]', e.data.why); return; } this.wait.push(e.data); }; w.onerror = e => { e.preventDefault?.(); if (!this.at) here(); }; w.postMessage(job); } catch { here(); }
  }
  // The tram goes on from somewhere else: the work there comes first.
  aim(s) { if (this.state !== 1 || abs(this.job.from - s) < 40) return; this.job.from = s; this.worker?.postMessage({ from: s }); }
  stop() { this.worker?.terminate(); this.worker = this.gen = null; this.wait.length = 0; this.at = null; this.state = 9; }
  // Take over what has arrived: a little per frame while somebody is watching.
  pump(budget) {
    if (this.gen) { const t = performance.now(); while (performance.now() - t < (budget > 2e6 ? 60 : 6)) { const r = this.gen.next(); if (r.done) { this.gen = null; break; } if (r.value) this.wait.push(r.value); } }
    let n = 0; while (this.wait.length && n < budget) { const m = this.wait.shift(); if (m.q) n += m.q.byteLength;
      if (m.t === 'places') { this.at = m; this.box(); this.models.length = m.names.length; this.need = m.names.length; } else if (m.t === 'model') { if (!m.lv.length) { this.models[m.i] = { lv: m.lv }; continue; } const f = this.gpu.roadAdd(m.q, this.small ? FEW : MOST); if (f < 0) { console.error('[land] no room for', m.name); continue; } this.models[m.i] = { r: m.r, lv: m.lv.map(l => ({ ...l, far2: (l.far * (this.small ? .8 : 1)) ** 2, model: { first: f + l.first, count: l.count }, d: new Float32Array(16 * 16), n: 0 })) }; }
      else if (m.t === 'tile') { const f = this.gpu.roadAdd(m.q, this.small ? FEW : MOST); if (f >= 0) this.tiles.push({ model: { first: f, count: m.q.length / 2 }, c: m.c, x: m.x, y: m.y, z: m.z, box: m.box, s: m.at }); } if (m.t === 'near') this.near = m.at; if (m.t === 'done') { this.state = 2; this.worker?.terminate(); this.worker = null; } }
  }
  // Middle and size of every bin of things.
  box() { const { start, f, stride } = this.at; this.bins = []; for (let b = 0; b + 1 < start.length; b++) { if (start[b] === start[b + 1]) continue; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = start[b]; k < start[b + 1]; k++) { const o = k * stride, r = f[o + 6]; for (let q = 0; q < 3; q++) { lo[q] = min(lo[q], f[o + q] - r); hi[q] = max(hi[q], f[o + q] + r); } } this.bins.push({ a: start[b], b: start[b + 1], box: [...lo, ...hi], s: b * this.at.bin }); } }
  // Is everything there that can be seen near this point of the line?
  ready(s) { if (this.state === 2 && !this.wait.length) return true; if (!this.at || !(abs(this.near - s) < 40)) return false; const { m } = this.at; for (const b of this.bins) if (b.s >= this.near - BEHIND && b.s < s + 520) for (let k = b.a; k < b.b; k++) if (!this.models[m[k]]) return false; return true; }
  // Collect everything within `reach` of `eye` and inside the planes `F`. Placed relative to `org`; `less` is the detail level for a sun map, always the same one, so that a shadow keeps its shape. `part` of [this, of so many] takes only some of it.
  collect(to, eye, F, reach, org, less, part, way) {
    const { f, m, stride } = this.at, used = to === this.out ? this.list : to === this.sun ? this.sunList : this.wideList; used.length = 0; const [ex, ey, ez] = eye, sun = less > 0, wx = way ? way[0] : 0, wz = way ? way[1] : 0;
    const put = (l, k, mode) => {
      const o = k * stride, x = f[o], y = f[o + 1], z = f[o + 2]; if (!l.n) used.push(l); if ((l.n + 1) * 16 > l.d.length) { const g = new Float32Array(l.d.length * 2); g.set(l.d); l.d = g; }
      const w = f[o + 3], e = f[o + 4], a = Math.cos(w), c = Math.sin(w), u = Math.cos(e), v = Math.sin(e), t = f[o + 5] * l.s, d = l.d, i = l.n++ * 16, O = l.o; const m0 = a * t, m1 = c * v * t, m2 = c * u * t, m5 = u * t, m6 = -v * t, m8 = -c * t, m9 = a * v * t, m10 = a * u * t;
      d[i] = m0; d[i + 1] = m1; d[i + 2] = m2; d[i + 3] = x - org[0] - m0 * O[0] - m1 * O[1] - m2 * O[2]; d[i + 4] = 0; d[i + 5] = m5; d[i + 6] = m6; d[i + 7] = y - org[1] - m5 * O[1] - m6 * O[2]; d[i + 8] = m8; d[i + 9] = m9; d[i + 10] = m10; d[i + 11] = z - org[2] - m8 * O[0] - m9 * O[1] - m10 * O[2]; d[i + 12] = d[i + 13] = d[i + 14] = 1; d[i + 15] = mode;
    };
    for (let j = 0; j < this.bins.length; j++) { const b = this.bins[j]; if (part && j % part[1] !== part[0]) continue;
      const B = b.box, dx = max(B[0] - ex, 0, ex - B[3]), dz = max(B[2] - ez, 0, ez - B[5]); if (dx * dx + dz * dz > reach * reach || (F && !boxIn(F, ...B))) continue;
      for (let k = b.a; k < b.b; k++) {
        const M = this.models[m[k]]; if (!M?.lv.length) continue; const o = k * stride, x = f[o], y = f[o + 1], z = f[o + 2], r = f[o + 6], X = x - ex, Y = y - ey, Z = z - ez, on = way ? max(0, min(AHEAD, X * wx + Z * wz)) : 0, d2 = (X - on * wx) ** 2 + Y * Y + (Z - on * wz) ** 2, lv = M.lv, end = lv[lv.length - 1].far2, lim = !sun ? min(end, reach * reach) : end > 4e4 ? min(end, (reach + r) * (reach + r)) : less > 1 ? 0 : (Math.sqrt(end) + AHEAD + 14) ** 2; if (d2 > lim) continue; // a small plant is in the sharp sun map before it is seen itself, so its shadow never comes later; the wide one is too coarse for it
        if (F) { let out = false; for (const p of F) if (p[0] * x + p[1] * (y + r * .5) + p[2] * z + p[3] < -r) { out = true; break; } if (out) continue; }
        if (sun) { put(lv[min(lv.length - 1, less)], k, 0); continue; }
        let q = 0; while (q < lv.length - 1 && d2 > lv[q].far2) q++; const edge = lv[q].far2, soft = edge * (1 - SOFT) * (1 - SOFT); if (edge > reach * reach || d2 < soft) { put(lv[q], k, 0); continue; }
        const share = (Math.sqrt(edge) - Math.sqrt(d2)) / (Math.sqrt(edge) * SOFT); put(lv[q], k, .01 + .004 * share); if (q < lv.length - 1) put(lv[q + 1], k, .02 + .004 * share); // on the way from coarse to fine: the shader gives every voxel to one of the two
      }
    }
    let n = 0; for (const l of used) n += l.n; const tl = this.tiles.filter(t => { const B = t.box; if (F) return boxIn(F, ...B); const dx = max(B[0] - ex, 0, ex - B[3]), dz = max(B[2] - ez, 0, ez - B[5]); return (less > 1 ? t.c > 1 && t.c < 16 && this.tiles.indexOf(t) % part[1] === part[0] : t.c < 4) && dx * dx + dz * dz < reach * reach; }); n += tl.length; if (n * 16 > to.data.length) to.data = new Float32Array(n * 24); to.groups.length = 0; let at = 0;
    for (const l of used) { to.data.set(l.d.subarray(0, l.n * 16), at * 16); to.groups.push({ model: l.model, first: at, count: l.n }); at += l.n; l.n = 0; } for (const t of tl) t.d = (t.box[0] + t.box[3]) / 2 - ex, t.d = t.d * t.d + ((t.box[2] + t.box[5]) / 2 - ez) ** 2; tl.sort((a, b) => a.d - b.d);
    for (const t of tl) { to.data.set([t.c, 0, 0, t.x - org[0], 0, t.c, 0, t.y - org[1], 0, 0, t.c, t.z - org[2], t.x / t.c, t.y / t.c, t.z / t.c, -t.c], at * 16); to.groups.push({ model: t.model, first: at++, count: 1 }); } to.count = at; return to;
  }
  // The wide sun map, a part in every frame, so that no single frame is slow. The first one of a ride comes at once, while the screen is still white.
  shade(mid, sunDir, key) {
    const W = this.wide, n = this.next; if (!n) { if (this.wideAt && hypot(mid[0] - this.wideAt[0], mid[2] - this.wideAt[2]) < WIDE.step && key === this.wideKey) return null; const near = this.wideAt && hypot(mid[0] - this.wideAt[0], mid[2] - this.wideAt[2]) < WIDE.step * 3; this.next = { at: [...mid], key, i: 0, dir: [...sunDir], parts: near ? WIDE.parts : 1 }; return this.shade(mid, sunDir, key); }
    this.collect(W, n.at, null, WIDE.reach, [0, 0, 0], 2, [n.i, n.parts]); W.first = n.i === 0; W.last = ++n.i >= n.parts; W.dir = n.dir; W.lo = [n.at[0] - WIDE.reach, n.at[1] - 90, n.at[2] - WIDE.reach]; W.hi = [n.at[0] + WIDE.reach, n.at[1] + 130, n.at[2] + WIDE.reach]; if (W.last) { this.wideAt = n.at; this.wideKey = n.key; this.next = null; } return W;
  }
  // Everything the renderer needs for one frame: `pose` of the eye, `root` matrix of the car, direction to the sun.
  frame(pose, asp, root, mid, sunDir) {
    const dir = pose.dir, rvp = mat.mul(mat.persp(pose.fy, asp, pose.near || .35), mat.look([0, 0, 0], dir, pose.up)), vp = mat.mul(mat.persp(pose.fy, asp, pose.near || .35), mat.look(pose.eye, dir, pose.up)), F = frustum(vp), eye = pose.eye, { W, D, H } = this.w; if (!this.at) return { rvp, car: new Float32Array(12), data: this.out.data, count: 0, groups: [], village: 2, sea: true };
    const far = this.collect(this.out, eye, F, SEEN, eye, 0, null, [root[2], root[10]]), key = sunDir.map(v => v.toFixed(3)).join() + this.models.length + this.tiles.length; let sun = null;
    if (!this.sunAt || hypot(mid[0] - this.sunAt[0], mid[2] - this.sunAt[2]) > 9 || key !== this.sunKey) { this.sunAt = [...mid]; this.sunKey = key; sun = this.collect(this.sun, mid, null, SUN * 1.25, [0, 0, 0], 1); sun.lo = [mid[0] - SUN, mid[1] - 40, mid[2] - SUN]; sun.hi = [mid[0] + SUN, mid[1] + 34, mid[2] + SUN]; }
    const wide = this.shade(mid, sunDir, sunDir.map(v => v.toFixed(3)).join() + this.state);
    const t = [root[3] - eye[0], root[7] - eye[1], root[11] - eye[2]], car = new Float32Array(12); for (let c = 0; c < 3; c++) { car[c * 4] = root[c]; car[c * 4 + 1] = root[4 + c]; car[c * 4 + 2] = root[8 + c]; car[c * 4 + 3] = -(root[c] * t[0] + root[4 + c] * t[1] + root[8 + c] * t[2]); }
    // The detailed drawing of the village changes to the simple one only while nobody looks at it, or when it is far away: seen from the window its skyline would change in one moment.
    const off = hypot(max(-eye[0], 0, eye[0] - W), max(-eye[2], 0, eye[2] - D)), seen = off < 1900 && boxIn(F, 0, 14, 0, W, H, D); if (off < 170) this.fine = true; else if (!seen || off > (this.small ? 620 : 1100)) this.fine = false; return { rvp, vp, car, data: far.data, count: far.count, groups: far.groups, sun, wide, village: this.fine ? 2 : seen ? 1 : 0, sea: off < 1300 };
  }
}

const WINDOWS = [-9.8, -6.6, -3.3, 0, 3.3, 6.6, 9.8]; // the middle of the openings along the car, doors at both ends
// ---------- the chapter ----------
// Phases: 'door' the camera goes to the open door, 'load' white until the land is there, 'in' on the way, 'end' the last page is open.
const BACK = [459.5, 83, 354.5, 1.2], EARS = [0, 1, 1.4, 2, 3, 4, 4.6, 5, 6, 7]; // where the player stands after the ride, and the sound of each stop as a place of ridesound.js
export class Ride {
  constructor(o) { Object.assign(this, o); this.phase = ''; this.riders = new Riders(o.track); this.street = new Street(o.track); this.seed ||= 1; this.slow = 1; this.left = 1; this.zoom = 0; this.snd2 = null; this.dim = document.createElement('div'); this.dim.className = 'dim'; document.getElementById('view').after(this.dim); this.btn = document.getElementById('bSkip'); this.wait = document.createElement('p'); this.wait.textContent = 'Laying the rails to Sintra'; this.veil.classList.add('veil'); this.veil.append(this.wait); } // g, S, cam, land, snd, story, veil, calm, move, mode, keep, track
  get tram() { return this.g.actors.tram; }
  get last() { const l = this.tram.k.stops; return l[l.length - 1]; }
  white(v) { this.veil.style.opacity = v; if (!v) this.wait.classList.remove('on'); }
  begin() { const T = this.tram; this.S.rideT = 0; this.g.ride = true; T.rider = true; T.leave(); T.t = 7; T.hold = true; T.done = false; this.S.car = Object.assign(new Cabin(), { calm: this.calm }); this.team = cast(this.seed, T.k.stops); this.riders.reset(T.s, this.team.riders); this.slow = this.left = 1; this.zoom = 0; this.t = 0; this.told = false; this.quick = false; this.name = ''; this.land.aim(T.s); this.mode('ride'); }
  // Getting on: the camera comes to the door, everything turns white for a moment, and we are inside.
  // `quick` goes straight to Sintra: through the same door, but out at the other end of the line.
  board(quick) { const p0 = this.cam.pose; this.seed = 1 + Math.random() * 1e9 | 0; this.begin(); this.quick = quick; if (quick) this.land.aim(this.last.s); this.phase = 'door'; const [x, y, z] = this.tram.door(); if (!this.calm) this.cam.start(() => p0, p => p, [(p0.eye[0] + x) / 2, max(p0.eye[1], y + 9), (p0.eye[2] + z) / 2], 1.7); }
  // A reload on the way: back into the car, at the place where it was.
  resume(s) { const T = this.tram; this.begin(); T.s = clamp(s, T.k.stop, this.last.s); this.land.aim(T.s); T.t = T.s > T.k.stop + 5 ? 0 : 7; T.pose(); this.riders.reset(T.s); this.white(1); this.phase = 'load'; }
  // The question before the rest of the ride is skipped. The ride goes on until it is answered, and asking again takes it back.
  ask() { if (this.phase !== 'in' || this.tram.done) return; const s = this.story; if (s.still) { s.close(); return; } s.pick('Skip the rest of the ride?', [{ t: 'Go straight to Sintra', f: () => this.skip() }, { t: 'Stay on the tram', f: () => s.close() }], () => this.phase === 'in' && !this.tram.done); }
  skip() { this.story.close(); this.land.aim(this.last.s); this.phase = 'skip'; this.t = 0; this.white(1); this.snd2?.bell(); }
  // Under the white: the tram stands at the last stop, as if it had just come in with everybody on board.
  jump() { const T = this.tram, last = this.last; this.quick = false; this.snd2?.stop(); this.snd2 = null; this.slow = this.left = 1; this.zoom = 0; this.outer = null; this.dim.classList.remove('on'); T.s = last.s; T.v = T.acc = 0; T.t = last.wait; T.done = true; T.pose(); this.riders.reset(last.s - 5); const c = this.S.car = Object.assign(new Cabin(), { calm: this.calm }); c.x = 0; c.z = -7.9; c.look = last.side * 1.05; this.S.rideT = 4; this.told = true; this.name = ''; this.t = 0; this.phase = 'load'; }
  // The one place where every ride ends, whole or skipped: the tram stands in Sintra and nobody is talking. The next chapter starts here instead of the last page.
  arrive() { this.S.over = true; this.phase = 'end'; if (this.sintra) { this.sintra(); return; } this.story.ending(() => this.leave()); }
  enter() { this.phase = 'in'; this.t = 0; this.street.fill(this.team, this.land.at?.stands || []); this.cam.fly = null; this.S.land = true; this.tram.hold = false; this.g.riders = this.riders; this.g.street = this.street; this.snd2 = new RideSound(this.snd); if (this.tram.done) this.snd2.bell(); this.white(0); this.story.goalKey = null; this.story.goal(); this.keep(); }
  // Back to the village, from the last page or on request.
  leave() { if (this.phase === 'out') return; this.phase = 'out'; this.t = 0; this.white(1); this.snd2?.stop(); this.snd2 = null; }
  quit() { this.slow = 1; this.wait.classList.remove('on'); this.dim.classList.remove('on'); this.snd2?.stop(); this.snd2 = null; this.phase = ''; this.S.land = false; this.S.over = false; this.g.ride = false; this.g.riders = this.g.street = null; this.S.kept = 0; }
  pose(asp) {
    const T = this.tram; if (this.phase !== 'door') return this.S.car.pose(T.root(), (asp < 1 ? 1.32 : 1.12) * (1 - .2 * this.zoom)); const [x, y, z] = T.door(), c = Math.cos(T.yaw), s = Math.sin(T.yaw), eye = [x - c * 5.5, y + FLOOR + EYE - .6, z + s * 5.5], d = [T.x + s * 8.6 - eye[0], T.y + FLOOR + 3.6 - eye[1], T.z + c * 8.6 - eye[2]], l = hypot(...d), dir = d.map(v => v / l); return { eye, dir, yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(dir[1]), fy: 1, near: .2 };
  }
  // Whom the player could talk to now: somebody on board, or somebody outside. Who looks out of the window wants to talk to those outside: they are gone in a moment, a passenger stays.
  get near() { const w = this.story.view && this.story.who; if (w) return w.out ? this.street.near === w ? w : null : this.riders.close; const a = this.riders.close, b = this.street.near, c = this.S.car; return b && (!a || abs(Math.sin(c.look)) > .55) ? b : a; }
  // Whose bubble is open.
  get talk() { const w = this.story.view && this.story.who; if (w) return w; const n = this.near; return this.street.byeing || (this.riders.shout > 0 ? this.riders.talk : n?.out ? n : this.riders.talk); }
  person(i) { return this.riders.l[i] || this.street.l[i - this.riders.l.length]; }
  head(r) { return r.out ? this.street.head(r) : this.riders.head(r, this.tram.root()); }
  bye(p) { const late = this.left <= 0; this.street.bye(p, late); this.left = 1; }
  // How far to look past somebody, so that they stand in the part of the screen that the answers leave free: [to the side, down].
  beside(fy) { const t = document.getElementById('talk'), w = innerWidth, h = innerHeight; if (t.hidden) return [0, 0]; const q = t.getBoundingClientRect(), k = Math.tan(fy / 2); if (q.left > w * .4) return [Math.atan((q.left / w - 1) * k * w / h), 0]; const y = clamp(q.top * .72, 150, h * .6); return [0, Math.atan((1 - 2 * y / h) * k)]; }
  // The free bench next to the player, as [x, z].
  bench() { const c = this.S.car; if (this.phase !== 'in' || c.seat) return null; let best = null, bd = 2.1; for (const [i, z] of BENCH.entries()) for (const s of [1, -1]) { if (this.riders.taken(i, s)) continue; const d = hypot(s * 1.5 - c.x, z + .9 - c.z) - .6 * (Math.sin(c.look) * s); if (d < bd) { bd = d; best = [s * 1.95, z + .8]; } } return best; }
  update(dt, raw, open) {
    const T = this.tram, c = this.S.car, R = this.riders, F = this.phase; this.t += dt; this.btn.hidden = F !== 'in' || T.done;
    if (F === 'door') { T.hold = true; const t = this.calm ? 1.9 : 0; if (this.t > 1.62 - t) this.white(1); if (this.t > 1.95 - t && this.t > .35) { this.t = 0; this.cam.fly = null; this.phase = 'load'; if (this.quick) this.jump(); } }
    else if (F === 'skip') { if (this.t > .34) this.jump(); }
    else if (F === 'load') { T.hold = true; if (this.t > .8) this.wait.classList.add('on'); /* a slow machine still builds the land: say so */ if (this.land.ready(T.s) && this.t > .1 || this.t > 25) this.enter(); }
    else if (F === 'out') { if (this.t > .34) { this.quit(); this.g.actors.newTram(); this.move(...BACK); this.mode('play'); this.cam.close(2); this.story.goalKey = null; this.story.goal(); this.keep(); setTimeout(() => this.white(0), 160); } return; }
    if (this.phase === 'in' || this.phase === 'end') {
      const talk = this.story.view && this.story.who?.st ? this.story.who : null, out = talk?.out ? talk : null, who = out ? null : talk; let goal = 1;
      // a talk through the window: the world slows down as they draw level, time runs out for both, and the head goes where the opening of a window gives a free view
      if (out) {
        if (out !== this.outer) { this.outer = out; { const r = (3.2 - CHAT.lean) / max(2, abs(out.side) - CHAT.lean), far = b => abs((b - (out.along + c.z) * r) / (1 - r) - c.z); this.pane = WINDOWS.reduce((a, b) => far(b) < far(a) ? b : a); } /* the opening for which the head has to move least, so no post stands in front of them at the first word */ this.talkT = 0; this.rung = false; this.left = 1; this.loose = 0; this.way = 1e9; } this.talkT += dt; const way = this.way = min(this.way, max(0, out.along - CHAT.level)), rest = min(CHAT.time - this.talkT, T.v > .1 ? (out.along - way - CHAT.end) / CHAT.roll : 99); this.left = min(this.left, clamp(rest / CHAT.time * 1.12, 0, 1)); out.late = this.left < CHAT.hurry; if (out.late && !this.rung) { this.rung = true; this.snd2?.bell(2); out.wave = 9; }
        goal = clamp((CHAT.roll + way * CHAT.close) / max(.1, T.v), CHAT.least, way > 1 ? 1 : CHAT.most); { const r = (3.2 - CHAT.lean) / max(2, abs(out.side) - CHAT.lean); c.reach = [Math.sign(out.side) * CHAT.lean, clamp((this.pane - (out.along + c.z) * r) / (1 - r), max(-10.6, c.z - 3.6), min(10.6, c.z + 3.6))]; } if (raw.look[0] || raw.look[1]) this.loose = 1.4; else this.loose -= dt; const [hx, hy, hz] = this.street.head(out), [sx, sy] = this.beside(1.12), ex = c.x + c.lean, ez = out.along - c.leanZ, d = max(2, hypot(out.side - ex, ez)); if (this.loose <= 0) c.aim = [Math.atan2(out.side - ex, ez) + sx, clamp(Math.atan2(hy - 1.6 - T.y - FLOOR - EYE + c.low * .85, d) - sy, -1, .5)]; if (this.left <= 0) this.story.close();
      } else { this.outer = null; const b = talk ? null : this.street.byeing; if (b?.bye > CHAT.wave && c.reach && !raw.m) goal = clamp(CHAT.roll / max(.1, T.v), CHAT.most, 1); else c.reach = who ? c.reach : null; }
      this.slow += (goal - this.slow) * (1 - Math.exp(-(goal < this.slow ? CHAT.down : CHAT.up) * dt)); if (goal === 1 && this.slow > .995) this.slow = 1; this.zoom += ((out && !this.calm ? 1 : 0) - this.zoom) * (1 - Math.exp(-3 * dt)); this.dim.classList.toggle('on', !!out); const wd = dt * this.slow;
      // a talk on board: the head goes to where the face is free, and the face stays in the part of the screen that the answers leave free, until the player looks around
      if (who) { if (who !== this.faced) { c.reach = R.view(who, c); this.free = false; if (!this.faced) this.before = c.look; } if (raw.look[0] || raw.look[1]) this.free = true; if (!this.free) { const h = R.head(who, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), dx = who.x - c.x - c.lean, dz = who.z - c.z - c.leanZ, [sx, sy] = this.beside(innerWidth < innerHeight ? 1.32 : 1.12); c.aim = [Math.atan2(dx, dz) + sx, clamp(Math.atan2(h[1] - R.chin(who) - FLOOR - EYE + c.low * .85, max(1.2, hypot(dx, dz))) - sy, -1, .5)]; } } this.faced = who;
      if (talk) this.bowed = true; else if (this.bowed && !this.street.byeing) { this.bowed = false; if (!raw.look[1]) c.aim = [this.before != null && !this.free ? this.before : c.look, -.04]; this.before = null; } // and up again afterwards
      const v = T.v * .3, still = { x: 0, z: 0, m: 0, look: raw.look }; c.update(dt, open ? { ...still, look: [0, 0] } : talk ? still : raw, [[1.6, 10.3, .9], ...R.folk]);
      R.update(wd, T, c, this.S.day, who, this.g.actors.ev); this.street.update(wd, dt, T, c, this.S.day, out, this.g.actors.ev); if (!this.told && this.t > 22) { this.told = true; this.story.goal(); }
      let k = 1; const st = T.k.stops; while (k < st.length - 1 && st[k].s < T.s) k++; const u = clamp((T.s - st[k - 1].s) / (st[k].s - st[k - 1].s), 0, 1), at = T.at && T.at !== st[0] && st.includes(T.at) ? T.at.name : '', halt = T.k.halts[0], call = T.s >= halt.s && T.s < halt.s + 110; if (call !== !!this.called) { this.called = call; this.story.goal(); } if (at && at !== this.name) { this.name = at; toast(at, '', 4200); }
      const stood = T.v === 0 && T.t > 1; if (stood !== this.stood) { this.stood = stood; if (this.t > .5) this.snd2?.door(stood); } this.snd2?.update(dt, { speed: v * this.slow, slow: this.slow, accel: this.slow < .9 ? 0 : T.acc * .3, curve: (T.bend || 0) / .3, place: EARS[k - 1] + (EARS[k] - EARS[k - 1]) * u, open: clamp((abs(c.z) - 7.5) / 1.5, .12, .85), night: this.g.night });
      for (const e of this.g.actors.ev) if (e[0] === 'ding') this.snd2?.bell();
      if (T.done && !this.S.over && (this.S.rideT += dt) > 9 && !this.story.view) this.arrive();
    }
  }
}
