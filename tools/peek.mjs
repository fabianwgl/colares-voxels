// A quick picture of a place without a browser and without a graphics card: rays through the voxels, the cut ones included, with sun and shadow. For looking at a building while it is being made; how it really looks, only the game shows.
// node tools/peek.mjs estefania out.png eye=300,120,60 at=330,60,100 fov=60 size=1200x700 [sun=-.5,.8,-.3]     or: top=x0,z0,x1,z1 zoom=2 for a plan from above, map=<file of tools/ways.mjs> colours what can be reached
// cam=x,y,z,yaw is the camera of the game behind a player who stands there and looks along yaw, with the round hole in everything that hides them; span=92 is the zoom. land=1 draws the land around the place too, with its trees and houses (land=2 as on a phone, some seconds more). detail=1 also cuts the ground, the rocks and the leaves into small voxels like the game does (ten seconds more).
// Several pictures at once: node tools/peek.mjs castle "a.png eye=.. at=.." "b.png cam=.."
import fs from 'node:fs'; import zlib from 'node:zlib';
import { w, dir, NAME, args } from './place.mjs';
const { MATS, SOLID } = await import(dir + '/materials.js'), { PLACES } = await import(dir + '/atlas.js'), { W, H, D, vox, fine } = w; if (NAME) (await import(`${dir}/sintracolors.js`)).dye(); PLACES[NAME]?.dye?.();
const JOBS = args.some(a => a.includes(' ')) ? args.filter(a => /\.png/.test(a)).map(a => a.trim().split(/ +/)) : [args], ALL = JOBS.length > 1 || args.some(a => a.includes(' ')) ? args.filter(a => !/\.png/.test(a)) : []; let o = {}, hole = null; const num = (k, d) => (o[k] ? o[k].split(',').map(Number) : d), { floor, hypot, min, max, abs, sqrt, sin, cos, tan } = Math;
const opt = Object.fromEntries(args.flatMap(a => a.split(/ +/)).filter(a => a.includes('=')).map(a => a.split('='))); let LAND = null, cut = null, small = (c, i) => fine.cell[(c - 1) * 64 + i]; // a small voxel of a cut cell
if (opt.detail) { const { refine } = await import(dir + '/fine.js'), g = refine(w, fine); let r; while (!(r = g.next()).done); cut = r.value.mic; small = (c, i) => { const k = (-257 - c) * 8; return cut[k + (i >> 5)] >>> (i & 31) & 1 ? cut[k + 2] >>> (cut[k + 4 + (i >> 4)] >>> (i & 15) * 2 & 3) * 8 & 255 : 0; }; }
const COL = MATS.map(m => m.rgb), GLOW = MATS.map(m => m.glow || 0), GONE = -1000000000; let sun;
const cell = (x, y, z) => { const k = fine.at(x, y, z); return k < 0 ? 0 : fine.blk[k]; }, thru = t => hole && hole.on && t < hole.L - 2.4 && (() => { const c = hole.c, r = t * sqrt(max(0, 1 - c * c)), u = t * c, x = (r + max(u - hole.L + 8 * hole.w, 0) * .6) / hole.w, k = max(0, min(1, (x - 2.4) / 3.6)); return k * k * (3 - 2 * k) <= hole.at; })(); // 255 in the grid is the place that a bench or a table takes, it has no picture
// One ray: [distance, material, side, small cell] or null.
function shoot(ox, oy, oz, dx, dy, dz, far, any) {
  let x = floor(ox), y = floor(oy), z = floor(oz); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = abs(1 / dx), iy = abs(1 / dy), iz = abs(1 / dz); let tx = (dx > 0 ? x + 1 - ox : ox - x) * ix, ty = (dy > 0 ? y + 1 - oy : oy - y) * iy, tz = (dz > 0 ? z + 1 - oz : oz - z) * iz, t = 0, side = 1;
  while (t < far) {
    if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) {
      const c = cell(x, y, z);
      if (c === GONE) ; else if (c < 0 && c > -257) { if (any || !thru(t)) return any ? 1 : [t, -1 - c, side, x * 4, y * 4, z * 4]; }
      else if (c) { // walk through the 4 x 4 x 4 small ones
        const f = 4, e = 1e-5, px = (ox + dx * (t + e) - x) * f, py = (oy + dy * (t + e) - y) * f, pz = (oz + dz * (t + e) - z) * f; let a = max(0, min(3, floor(px))), b = max(0, min(3, floor(py))), q = max(0, min(3, floor(pz))), ax = (dx > 0 ? a + 1 - px : px - a) * ix / f, ay = (dy > 0 ? b + 1 - py : py - b) * iy / f, az = (dz > 0 ? q + 1 - pz : pz - q) * iz / f, u = 0, s = side;
        for (;;) { const m = small(c, a + (b << 2) + (q << 4)); if (m && (any || !thru(t + u))) return any ? 1 : [t + u, m, s, x * 4 + a, y * 4 + b, z * 4 + q]; if (ax < ay && ax < az) { a += sx; u = ax; ax += ix / f; s = 0; } else if (ay < az) { b += sy; u = ay; ay += iy / f; s = 1; } else { q += sz; u = az; az += iz / f; s = 2; } if (a < 0 || b < 0 || q < 0 || a > 3 || b > 3 || q > 3) break; }
      } else { const m = vox[(z * W + x) * H + y]; if (m && m !== 255 && (any ? SOLID[m] : !thru(t))) return any ? 1 : [t, m, side, x * 4, y * 4, z * 4]; }
    } else if ((y < 0 && dy < 0) || (y >= H && dy > 0) || (x < 0 && dx < 0) || (z < 0 && dz < 0) || (x >= W && dx > 0) || (z >= D && dz > 0)) return any ? 0 : null;
    if (tx < ty && tx < tz) { t = tx; tx += ix; x += sx; side = 0; } else if (ty < tz) { t = ty; ty += iy; y += sy; side = 1; } else { t = tz; tz += iz; z += sz; side = 2; }
  }
  return any ? 0 : null;
}
const gam = v => max(0, min(255, 255 * (v <= 0 ? 0 : v < .0031 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055))), jit = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function shade(ox, oy, oz, dx, dy, dz) {
  shade.t = Infinity;
  const h = shoot(ox, oy, oz, dx, dy, dz, hole?.stop || 1400); if (!h && hole?.stop) { const [, m, s] = body([ox, oy, oz], [dx, dy, dz]); return COL[M[m]].map(v => v * [.75, 1.15, .6][s]); } if (!h) { const k = max(0, dy); return [.55 - k * .3, .7 - k * .25, .9 - k * .1]; }
  shade.t = h[0]; const [t, m, s, X, Y, Z] = h, n = [0, 0, 0]; n[s] = -Math.sign([dx, dy, dz][s]); const p = [ox + dx * t + n[0] * .02, oy + dy * t + n[1] * .02, oz + dz * t + n[2] * .02], l = max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]), lit = l > 0 && !shoot(...p, ...sun, 160, true) ? 1 : 0;
  let open = 0; for (const [a, b, c] of [[.5, .7, .4], [-.6, .5, .5], [.3, .5, -.7], [-.3, .9, -.2]]) { const f = n[0] * a + n[1] * b + n[2] * c > 0 ? 1 : 0; if (f && !shoot(...p, a, b, c, 14, true)) open++; } const amb = .2 + open * .1, k = (amb * (s === 1 ? 1 : .85) + l * lit * 1.05) * (1 + (jit(X, Y, Z) - .5) * MATS[m].jit * 1.6), fog = min(.75, t / (LAND ? 3500 : 1500)), c = COL[m];
  return c.map((v, i) => { const e = GLOW[m] ? v * .9 : v * k * [1.04, 1, .96][i]; return e + ([.55, .68, .85][i] - e) * fog; });
}
const { Player } = await import(dir + '/player.js'), TAN = tan(.42) / tan(.18), body = (e, d) => { // a simple figure where the player stands
  let best = null; for (const [y0, y1, r, m] of [[0, 2.4, .7, 'DBLUE'], [2.4, 4.6, .95, 'FRED'], [4.6, 6.2, .8, 'CREAM']]) { const lo = [hole.p[0] - r, hole.p[1] + y0, hole.p[2] - r], hi = [hole.p[0] + r, hole.p[1] + y1, hole.p[2] + r]; let a = 0, b = 1e9, s = 0; for (let k = 0; k < 3; k++) { const u = (lo[k] - e[k]) / d[k], v = (hi[k] - e[k]) / d[k]; if (min(u, v) > a) { a = min(u, v); s = k; } b = min(b, max(u, v)); } if (a < b && (!best || a < best[0])) best = [a, m, s]; } return best; }, { M } = await import(dir + '/materials.js');
const picture = list => {
  o = Object.fromEntries([...ALL, ...list].filter(a => a.includes('=')).map(a => a.split('='))); const out = list.find(a => /\.png$/.test(a)) || 'peek.png', sunv = num('sun', [-.45, .75, -.42]), sl = hypot(...sunv); sun = sunv.map(v => v / sl); hole = null; let nx, ny, ray, view = null; const top = num('top'), map = o.map && fs.readFileSync(o.map), cam = num('cam');
  if (top) { const zoom = +(o.zoom || 2); nx = floor((top[2] - top[0]) * zoom); ny = floor((top[3] - top[1]) * zoom); ray = (i, j) => { const x = top[0] + (i + .5) / zoom, z = top[1] + (j + .5) / zoom, c = shade(x, H + 5, z, 1e-6, -1, 1e-6); return map?.[floor(z) * W + floor(x)] ? [c[0] * .5 + .45, c[1] * .55, c[2] * .55] : c; }; }
  else {
    let eye = num('eye', [256, 120, 0]), at = num('at', [256, 60, 200]), fov = +(o.fov || 60) * Math.PI / 180; [nx, ny] = (o.size || '1200x700').split('x').map(Number);
    if (cam) { const tall = nx < ny, span = +(o.span || 92) * (tall ? 1.12 : 1), L = span * TAN, p = new Player(w, cam[0], cam[1], cam[2]), yaw = Math.PI - cam[3], d = [sin(yaw) * cos(.6155), -sin(.6155), -cos(yaw) * cos(.6155)], t = [p.p[0], p.p[1] + 4.4, p.p[2]]; eye = t.map((v, i) => v - d[i] * L); at = t; fov = 2 * Math.atan(tan(.18) * (tall ? 1.35 : 1)); hole = { p: p.p, ply: [p.p[0], p.p[1] + 3.6, p.p[2]], w: max(1, min(3.4, span / 34)) }; hole.a = hole.ply.map((v, i) => v - eye[i]); hole.L = hypot(...hole.a); }
    const f = at.map((v, i) => v - eye[i]), fl = hypot(...f), F = f.map(v => v / fl), rl = hypot(F[0], F[2]), Rt = [-F[2] / rl, 0, F[0] / rl], Up = [-F[1] * Rt[2], Rt[2] * F[0] - Rt[0] * F[2], F[1] * Rt[0]], q = tan(fov / 2);
    view = [eye, F, Rt, Up, q];
    ray = (i, j) => { const a = (i + .5 - nx / 2) / ny * 2 * q, b = (ny / 2 - j - .5) / ny * 2 * q, d = [0, 1, 2].map(k => F[k] + Rt[k] * a + Up[k] * b), l = hypot(...d), D = d.map(v => v / l || 1e-9); if (!hole) return shade(...eye, ...D);
      hole.c = D.reduce((s, v, k) => s + v * hole.a[k], 0) / hole.L; const y = (i & 3) ^ (j & 3); hole.at = ((y & 1) * 8 + (i & 1) * 4 + (y >> 1 & 1) * 2 + (i >> 1 & 1)) / 16; const far = hole.L / hole.c, Q = eye.map((v, k) => floor(v + D[k] * far)), inside = Q.every((v, k) => v >= 0 && v < [W, H, w.D][k]); hole.on = !(inside && (vox[(Q[2] * W + Q[0]) * H + Q[1]] || cell(...Q) && cell(...Q) !== GONE)); const g = body(eye, D); hole.stop = g ? g[0] : 0; return shade(...eye, ...D); };
  }
  if (o.land && LAND && view) { const [eye, F, Rt, Up, q] = view, far = LAND.draw(LAND.all, nx, ny, eye, F, Rt, Up, q, sun, [.55, .68, .85]), old = ray; ray = (i, j) => { const c = old(i, j), g = far(i, j); if (!g) return c; const a = (i + .5 - nx / 2) / ny * 2 * q, b = (ny / 2 - j - .5) / ny * 2 * q; return g[0] * hypot(1, a, b) < shade.t ? g[1] : c; }; }
  const raw = Buffer.alloc((nx * 3 + 1) * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = ray(i, j), k = j * (nx * 3 + 1) + 1 + i * 3; for (let q = 0; q < 3; q++) raw[k + q] = gam(c[q] * .92); }
const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(nx, 0); head.writeUInt32BE(ny, 4); head[8] = 8; head[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); console.log(out, `${nx} x ${ny}`);
};
if (opt.land) { const { scenery, draw } = await import('./scenery.mjs'); LAND = { all: await scenery(w, NAME, opt.land === '2'), draw }; }
for (const l of JOBS) picture(l);
process.exit(0);
