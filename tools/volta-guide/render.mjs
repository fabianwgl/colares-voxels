// A slow picture of the world and of models, calculated without a browser: light, one shadow and the colours of the material table. No textures, no people, no bounced light: it shows place, size and shape, not the final look.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import { MATS } from './models.mjs';
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, enc = v => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); };
const rgb = () => MATS.map(m => [1, 3, 5].map(i => lin(parseInt(m.hex.slice(i, i + 2), 16) / 255)));
const { floor, abs, hypot, sin, cos, tan, min, max } = Math;
// placed models: p foot, r turn about y, tip: lies on its side
export const place = (g, x, y, z, r = 0, tip = false) => { const c = cos(r), s = sin(r); let R = [[c, 0, s], [0, 1, 0], [-s, 0, c]]; if (tip) R = R.map(q => [q[0], -q[2], q[1]]); /* the model's up looks along the ground */ const h = tip ? g.size[2] / 2 * g.s : 0; return { g, R, t: [x, y + h, z] }; };
function dda(o, d, max0, solid, size, tMax) { // unit grid, returns [t, cell, axis]
  let t = 0, ax = -1; const lo = [0, 0, 0]; for (let i = 0; i < 3; i++) { const a = (lo[i] - o[i]) / d[i], b = (size[i] - o[i]) / d[i], n = min(a, b); if (n > t) { t = n; ax = i; } tMax = min(tMax, max(a, b)); } if (t >= tMax) return null; t += 1e-6;
  const c = [0, 1, 2].map(i => min(size[i] - 1, max(0, floor(o[i] + d[i] * t)))), st = d.map(v => v > 0 ? 1 : -1), dt = d.map(v => abs(1 / v)), nx = [0, 1, 2].map(i => ((d[i] > 0 ? c[i] + 1 : c[i]) - o[i]) / d[i]);
  for (let k = 0; k < max0; k++) { const m = solid(c[0], c[1], c[2]); if (m) return [t, m, ax]; ax = nx[0] < nx[1] ? (nx[0] < nx[2] ? 0 : 2) : nx[1] < nx[2] ? 1 : 2; t = nx[ax]; if (t > tMax) return null; c[ax] += st[ax]; nx[ax] += dt[ax]; if (c[ax] < 0 || c[ax] >= size[ax]) return null; } return null;
}
export function scene(w, objs) { // w may be null
  const near = (o, d, tm) => { let best = null, bt = tm;
    if (w) { const { W, H, D, vox, fine } = w, coarse = dda(o, d, 4000, (x, y, z) => { const m = vox[(z * W + x) * H + y], cut = fine.has(x, y, z); if (!m && !cut) return 0; if (!cut) return m; const L = [(o[0] - x) * 4, (o[1] - y) * 4, (o[2] - z) * 4]; const q = dda(L, d, 16, (a, b, c) => fine.get(x * 4 + a, y * 4 + b, z * 4 + c), [4, 4, 4], 1e9); if (!q) return 0; hitIn = q; return -1; }, [W, H, D], tm); if (coarse) { if (coarse[1] === -1) { best = [hitIn[0] / 4, hitIn[1], hitIn[2]]; if (hitIn[2] < 0) best[2] = 1; } else best = coarse; bt = best[0]; best.n = [0, 0, 0]; if (best[2] >= 0) best.n[best[2]] = d[best[2]] > 0 ? -1 : 1; } }
    for (const { g, R, t } of objs) { const p = [o[0] - t[0], o[1] - t[1], o[2] - t[2]], inv = v => [0, 1, 2].map(i => R[0][i] * v[0] + R[1][i] * v[1] + R[2][i] * v[2]), l = inv(p).map((v, i) => v / g.s + g.o[i]), e = inv(d).map(v => (abs(v) < 1e-9 ? 1e-9 : v) / g.s), [X, Y] = g.size, q = dda(l, e, 400, (x, y, z) => g.d[(z * Y + y) * X + x], g.size, bt); if (q && q[0] < bt) { bt = q[0]; const k = [0, 0, 0]; if (q[2] >= 0) k[q[2]] = e[q[2]] > 0 ? -1 : 1; best = [q[0], q[1], q[2]]; best.n = R.map(r => r[0] * k[0] + r[1] * k[1] + r[2] * k[2]); best.own = true; } }
    return best; }; let hitIn; return near;
}
const nrm = v => { const l = hypot(...v); return v.map(a => a / l); };
export const LIGHT = { afternoon: { sun: nrm([-.72, .52, .46]), sc: [1.5, 1.32, 1.02], sky: [.42, .5, .62], bg: [.45, .68, .9], glow: .25 }, sunset: { sun: nrm([-.93, .17, .32]), sc: [1.6, .85, .42], sky: [.34, .32, .42], bg: [.85, .6, .45], glow: .5 }, night: { sun: nrm([-.5, .62, .6]), sc: [.1, .14, .24], sky: [.05, .07, .12], bg: [.02, .03, .07], glow: 1.1 }, flat: { sun: nrm([.35, .75, .8]), sc: [1, 1, .95], sky: [.6, .6, .62], bg: [.9, .9, .88], glow: 0 } };
// cam: { at, yaw, pitch, dist, fov, w, h, ortho } as in cam.js: dir = [sin yaw cos pitch, sin pitch, -cos yaw cos pitch]
export function shot(near, cam, L = LIGHT.afternoon, ss = 2) {
  const C = rgb(), { at, yaw = 0, pitch = -.3, dist = 20, fov = .84, w, h, ortho } = cam, d = [sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)], r = nrm([cos(yaw), 0, sin(yaw)]), u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]], eye = at.map((v, i) => v - d[i] * dist), k = tan(fov / 2), out = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = [0, 0, 0]; for (let q = 0; q < ss * ss; q++) {
    const sx = (2 * (x + (q % ss + .5) / ss) / w - 1) * w / h, sy = 1 - 2 * (y + (floor(q / ss) + .5) / ss) / h; let o = eye, e = nrm([0, 1, 2].map(i => d[i] + (r[i] * sx + u[i] * sy) * k)); if (ortho) { o = eye.map((v, i) => v + (r[i] * sx + u[i] * sy) * ortho / 2); e = [...d]; } e = e.map(v => abs(v) < 1e-7 ? 1e-7 : v);
    const c = near(o, e, 1e4); if (!c) { for (let i = 0; i < 3; i++) a[i] += L.bg[i]; continue; } const p = o.map((v, i) => v + e[i] * c[0] + c.n[i] * .004), lam = max(0, c.n[0] * L.sun[0] + c.n[1] * L.sun[1] + c.n[2] * L.sun[2]), lit = lam > 0 && !near(p, L.sun, 90) ? lam : 0, sky = .62 + .38 * c.n[1] + .1 * c.n[2], m = C[c[1]] || [.5, .5, .5], g = (MATS[c[1]]?.glow || 0) * L.glow;
    for (let i = 0; i < 3; i++) a[i] += m[i] * (L.sc[i] * lit * .62 + L.sky[i] * sky + g); }
    for (let i = 0; i < 3; i++) out[(y * w + x) * 3 + i] = enc(a[i] / (ss * ss)); }
  return { w, h, d: out };
}
export function save(file, { w, h, d }) { const t = file + '.ppm'; fs.writeFileSync(t, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), d])); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', t, ...(file.endsWith('.jpg') ? ['-q:v', '2'] : []), file]); fs.unlinkSync(t); }
