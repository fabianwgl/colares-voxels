// Without a browser: how many steps do the rays of the picture take? The same walk through the three grids as march() in march.js, counted for every place of a list. Shows what makes a place slow before anybody measures it.
// SITE=<other version>/site node tools/marchcost.mjs castle "name=x,z,yaw,span" ... ; WHY=1 names the materials whose cut cubes the rays pass without a hit.
import { w, dir, args } from './place.mjs';
const { refine } = await import(dir + '/fine.js'), { MATS, M } = await import(dir + '/materials.js'), { Player } = await import(dir + '/player.js'), g = refine(w, w.fine); let r; while (!(r = g.next()).done);
const { bx, by, bz, top, brk, rec, mic, stats } = r.value, { W, H, D } = w, { floor, abs, min, max, hypot, sin, cos, tan } = Math, pop = v => { v -= v >>> 1 & 0x55555555; v = (v & 0x33333333) + (v >>> 2 & 0x33333333); return Math.imul(v + (v >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };
console.log('bricks', stats.bricks, 'cells', stats.cells, 'cut', stats.cut, 'packed', mic.length / 8 | 0);
let n, why = {}; const recAt = (k, b) => { const one = 1 << (b & 31), hi = b >= 32; return rec[brk[k + 2] + pop(brk[k + (hi ? 1 : 0)] & one - 1) + (hi ? pop(brk[k]) : 0)]; };
function march(o, d0, far) {
  const d = d0.map(v => abs(v) < 1e-6 ? 1e-6 : v), inv = d.map(v => 1 / v), pos = d.map(v => v > 0), st = pos.map(p => p ? 1 : -1), up = pos.map(p => p ? 1 : 0), S = [W, H, D]; let t = 0, te = far, ax = 0;
  for (let k = 0; k < 3; k++) { const a = -o[k] * inv[k], b = (S[k] - o[k]) * inv[k]; if (min(a, b) > t) { t = min(a, b); ax = k; } te = min(te, max(a, b)); } if (t >= te) return null;
  let v = o.map((q, k) => max(0, min(S[k] - 1, floor(q + d[k] * t))));
  for (let i = 0; i < 160; i++) {
    if (v.some((q, k) => q < 0 || q >= S[k])) return null; n[0]++;
    const b = v.map(q => q >> 2), e = top[(b[2] * by + b[1]) * bx + b[0]];
    if (e < 256) { const q = max(e & 127, 1) - 1, l = b.map(x => (x - q) * 4), u = b.map(x => (x + q + 1) * 4), tp = [0, 1, 2].map(k => ((pos[k] ? u[k] : l[k]) - o[k]) * inv[k]); ax = tp[0] < tp[1] && tp[0] < tp[2] ? 0 : tp[1] < tp[2] ? 1 : 2; t = min(...tp); if (t >= te) return null; v = o.map((x, k) => k === ax ? (pos[k] ? u[k] : l[k] - 1) : max(l[k], min(u[k] - 1, floor(x + d[k] * t)))); continue; }
    const k0 = (e - 256) * 4, lb = b.map(q => q * 4), tm = v.map((q, k) => (q + up[k] - o[k]) * inv[k]);
    for (let j = 0; j < 12; j++) {
      n[1]++; const q = v.map((x, k) => x - lb[k]), bit = q[0] | q[1] << 2 | q[2] << 4;
      if (brk[k0 + (bit >> 5)] >>> (bit & 31) & 1) {
        const c = recAt(k0, bit); if (!(c & 0x80000000)) return [t, ax, c];
        const A = (c & 0x7fffffff) * 8, fo = o.map((x, k) => (x - v[k]) * 4), u = fo.map((x, k) => max(0, min(3, floor(x + d[k] * 4 * t)))), tu = u.map((x, k) => (x + up[k] - fo[k]) * inv[k] * .25); let tt = t, mm = ax; n[3]++;
        for (let s = 0; s < 10; s++) { n[2]++; const ub = u[0] | u[1] << 2 | u[2] << 4; if (mic[A + (ub >> 5)] >>> (ub & 31) & 1) return [tt, mm, mic[A + 2] >>> (mic[A + 4 + (ub >> 4)] >>> (ub & 15) * 2 & 3) * 8 & 255]; mm = tu[0] < tu[1] && tu[0] < tu[2] ? 0 : tu[1] < tu[2] ? 1 : 2; tt = tu[mm]; tu[mm] += abs(inv[mm]) * .25; u[mm] += st[mm]; if (u[mm] < 0 || u[mm] > 3) break; }
        const m = MATS[mic[A + 3] >>> 8 & 255]?.name, z = floor(mic[A + 3] & 255) >> 4; why[`${m} ${z * 16}`] = (why[`${m} ${z * 16}`] || 0) + 1;
      }
      ax = tm[0] < tm[1] && tm[0] < tm[2] ? 0 : tm[1] < tm[2] ? 1 : 2; t = tm[ax]; if (t >= te) return null; tm[ax] += abs(inv[ax]); v[ax] += st[ax]; if (v[ax] < lb[ax] || v[ax] > lb[ax] + 3) break;
    }
  }
  return null;
}
const TAN = tan(.42) / tan(.18), SUN = process.env.SUN ? process.env.SUN.split(',').map(Number) : [-.35, .71, .61], sl = hypot(...SUN), sun = SUN.map(v => v / sl), NX = 192, NY = 108;
for (const a of args.filter(q => /=/.test(q))) {
  const [name, v] = a.split('='), [x, z, face, span] = v.split(',').map(Number), p = new Player(w, x, w.gh[(z | 0) * W + (x | 0)], z).p, eyes = !span, L = span * TAN, yaw = Math.PI - face, pt = eyes ? .04 : -.6155, d = [sin(yaw) * cos(pt), sin(pt), -cos(yaw) * cos(pt)], eye = eyes ? [x, p[1] + 5, z] : [p[0] - d[0] * L, p[1] + 4.4 - d[1] * L, p[2] - d[2] * L], Rt = [-d[2], 0, d[0]], rl = hypot(...Rt), R = Rt.map(q => q / rl), U = [-d[1] * R[2], R[2] * d[0] - R[0] * d[2], d[1] * R[0]], f = eyes ? tan(.42) : tan(.18), sum = [[0, 0, 0, 0], [0, 0, 0, 0]]; why = {};
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const s = (i + .5 - NX / 2) / NY * 2 * f, q = (NY / 2 - j - .5) / NY * 2 * f, e = [0, 1, 2].map(k => d[k] + R[k] * s + U[k] * q), l = hypot(...e), E = e.map(k => k / l); n = sum[0]; const h = march(eye, E, 1e5); if (!h) continue; n = sum[1]; const nn = [0, 0, 0]; nn[h[1]] = -Math.sign(E[h[1]]); if (nn[0] * sun[0] + nn[1] * sun[1] + nn[2] * sun[2] > 0 || /LEAF|BUSH|PINE|TUFT/.test(MATS[h[2]]?.name)) march(eye.map((k, m) => k + E[m] * h[0] + nn[m] * .012 + sun[m] * .004), sun, 1000); }
  const c = sum.map(q => q.map(k => k / NX / NY)); console.log(name.padEnd(12), 'eye rays: bricks', c[0][0].toFixed(1), 'cubes', c[0][1].toFixed(1), 'small', c[0][2].toFixed(1), 'cut cubes', c[0][3].toFixed(1), '| sun rays:', c[1].map(k => k.toFixed(1)).join(' '), process.env.WHY ? '\n    ' + Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => `${k}: ${(v / NX / NY).toFixed(2)}`).join('  ') : '');
}
