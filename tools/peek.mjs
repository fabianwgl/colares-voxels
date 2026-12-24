// A quick picture of a place without a browser and without a graphics card: rays through the voxels, the cut ones included, with sun and shadow. For looking at a building while it is being made; how it really looks, only the game shows.
// node tools/peek.mjs estefania out.png eye=300,120,60 at=330,60,100 fov=60 size=1200x700 [sun=-.5,.8,-.3]     or: top=x0,z0,x1,z1 zoom=2 for a plan from above, map=<file of tools/ways.mjs> colours what can be reached
import fs from 'node:fs'; import zlib from 'node:zlib';
import { w, dir, NAME, args } from './place.mjs';
const { MATS, SOLID } = await import(dir + '/materials.js'), { PLACES } = await import(dir + '/atlas.js'), { W, H, D, vox, fine } = w; if (NAME) (await import(`${dir}/sintracolors.js`)).dye(); PLACES[NAME]?.dye?.();
const o = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('='))), num = (k, d) => (o[k] ? o[k].split(',').map(Number) : d), out = args.find(a => /\.png$/.test(a)) || 'peek.png', { floor, hypot, min, max, abs, sqrt } = Math;
const COL = MATS.map(m => m.rgb), GLOW = MATS.map(m => m.glow || 0), sunv = num('sun', [-.45, .75, -.42]), sl = hypot(...sunv), sun = sunv.map(v => v / sl);
const cell = (x, y, z) => { const k = fine.at(x, y, z); return k < 0 ? 0 : fine.blk[k]; }; // 255 in the grid is the place that a bench or a table takes, it has no picture
// One ray: [distance, material, side, small cell] or null.
function shoot(ox, oy, oz, dx, dy, dz, far, any) {
  let x = floor(ox), y = floor(oy), z = floor(oz); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = abs(1 / dx), iy = abs(1 / dy), iz = abs(1 / dz); let tx = (dx > 0 ? x + 1 - ox : ox - x) * ix, ty = (dy > 0 ? y + 1 - oy : oy - y) * iy, tz = (dz > 0 ? z + 1 - oz : oz - z) * iz, t = 0, side = 1;
  while (t < far) {
    if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) {
      const c = cell(x, y, z);
      if (c) { // walk through the 4 x 4 x 4 small ones
        const f = 4, e = 1e-5, px = (ox + dx * (t + e) - x) * f, py = (oy + dy * (t + e) - y) * f, pz = (oz + dz * (t + e) - z) * f; let a = max(0, min(3, floor(px))), b = max(0, min(3, floor(py))), q = max(0, min(3, floor(pz))), ax = (dx > 0 ? a + 1 - px : px - a) * ix / f, ay = (dy > 0 ? b + 1 - py : py - b) * iy / f, az = (dz > 0 ? q + 1 - pz : pz - q) * iz / f, u = 0, s = side;
        for (;;) { const m = fine.cell[(c - 1) * 64 + a + (b << 2) + (q << 4)]; if (m) return any ? 1 : [t + u, m, s, x * 4 + a, y * 4 + b, z * 4 + q]; if (ax < ay && ax < az) { a += sx; u = ax; ax += ix / f; s = 0; } else if (ay < az) { b += sy; u = ay; ay += iy / f; s = 1; } else { q += sz; u = az; az += iz / f; s = 2; } if (a < 0 || b < 0 || q < 0 || a > 3 || b > 3 || q > 3) break; }
      } else { const m = vox[(z * W + x) * H + y]; if (m && m !== 255 && (!any || SOLID[m])) return any ? 1 : [t, m, side, x * 4, y * 4, z * 4]; }
    } else if ((y < 0 && dy < 0) || (y >= H && dy > 0) || (x < 0 && dx < 0) || (z < 0 && dz < 0) || (x >= W && dx > 0) || (z >= D && dz > 0)) return any ? 0 : null;
    if (tx < ty && tx < tz) { t = tx; tx += ix; x += sx; side = 0; } else if (ty < tz) { t = ty; ty += iy; y += sy; side = 1; } else { t = tz; tz += iz; z += sz; side = 2; }
  }
  return any ? 0 : null;
}
const gam = v => max(0, min(255, 255 * (v <= 0 ? 0 : v < .0031 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055))), jit = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function shade(ox, oy, oz, dx, dy, dz) {
  const h = shoot(ox, oy, oz, dx, dy, dz, 1400); if (!h) { const k = max(0, dy); return [.55 - k * .3, .7 - k * .25, .9 - k * .1]; }
  const [t, m, s, X, Y, Z] = h, n = [0, 0, 0]; n[s] = -Math.sign([dx, dy, dz][s]); const p = [ox + dx * t + n[0] * .02, oy + dy * t + n[1] * .02, oz + dz * t + n[2] * .02], l = max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]), lit = l > 0 && !shoot(...p, ...sun, 160, true) ? 1 : 0;
  let open = 0; for (const [a, b, c] of [[.5, .7, .4], [-.6, .5, .5], [.3, .5, -.7], [-.3, .9, -.2]]) { const f = n[0] * a + n[1] * b + n[2] * c > 0 ? 1 : 0; if (f && !shoot(...p, a, b, c, 14, true)) open++; } const amb = .2 + open * .1, k = (amb * (s === 1 ? 1 : .85) + l * lit * 1.05) * (1 + (jit(X, Y, Z) - .5) * MATS[m].jit * 1.6), fog = min(.75, t / 1500), c = COL[m];
  return c.map((v, i) => { const e = GLOW[m] ? v * .9 : v * k * [1.04, 1, .96][i]; return e + ([.55, .68, .85][i] - e) * fog; });
}
let nx, ny, ray; const top = num('top'), map = o.map && fs.readFileSync(o.map);
if (top) { const zoom = +(o.zoom || 2); nx = floor((top[2] - top[0]) * zoom); ny = floor((top[3] - top[1]) * zoom); ray = (i, j) => { const x = top[0] + (i + .5) / zoom, z = top[1] + (j + .5) / zoom, c = shade(x, H + 5, z, 1e-6, -1, 1e-6); return map?.[floor(z) * W + floor(x)] ? [c[0] * .5 + .45, c[1] * .55, c[2] * .55] : c; }; }
else { const eye = num('eye', [256, 120, 0]), at = num('at', [256, 60, 200]), fov = +(o.fov || 60) * Math.PI / 180; [nx, ny] = (o.size || '1200x700').split('x').map(Number); const f = at.map((v, i) => v - eye[i]), fl = hypot(...f), F = f.map(v => v / fl), rl = hypot(F[0], F[2]), Rt = [-F[2] / rl, 0, F[0] / rl], Up = [-F[1] * Rt[2], Rt[2] * F[0] - Rt[0] * F[2], F[1] * Rt[0]], q = Math.tan(fov / 2); ray = (i, j) => { const a = (i + .5 - nx / 2) / ny * 2 * q, b = (ny / 2 - j - .5) / ny * 2 * q, d = [0, 1, 2].map(k => F[k] + Rt[k] * a + Up[k] * b), l = hypot(...d); return shade(...eye, d[0] / l || 1e-9, d[1] / l || 1e-9, d[2] / l || 1e-9); }; }
const raw = Buffer.alloc((nx * 3 + 1) * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = ray(i, j), k = j * (nx * 3 + 1) + 1 + i * 3; for (let q = 0; q < 3; q++) raw[k + q] = gam(c[q] * .92); }
const crc = b => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(nx, 0); head.writeUInt32BE(ny, 4); head[8] = 8; head[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); console.log(out, `${nx} x ${ny}`);
process.exit(0);
