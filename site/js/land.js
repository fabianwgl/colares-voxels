// The country around the village, in bigger and bigger blocks: coast, hamlets, pines and the hazy Serra de Sintra.
import { M } from './materials.js';
import { fbm, n2, h2 } from './world.js';
import { meshModel } from './mesh.js';

const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const COASTX = [[-4200, -500], [-3000, -160], [-2100, 40], [-1500, -60], [-900, 70], [-400, 150], [-60, 118], [700, 200], [860, 300], [1040, 380], [1200, 330], [1420, 150], [1800, 60], [2300, -160], [2900, -420], [3300, -380], [4400, 200]];
const coastX = z => { for (let i = 0; i < COASTX.length - 1; i++) { const [a, x] = COASTX[i], [b, y] = COASTX[i + 1]; if (z <= b) return mix(x, y, ss(a, b, z)) + (fbm(z * .008, 3.3, 3) - .5) * 70; } return 200; };
// Ground height far from the village: rolling fields, one river mouth, granite hills in the south-east.
function hills(x, z) {
  const e = x - coastX(z), bay = Math.exp(-(((z - 1040) / 170) ** 2)), roll = (fbm(x * .0021 + 5, z * .0021, 4) - .5) * 190, serra = 900 * Math.exp(-(((x - 2500) / 1050) ** 2 + ((z - 2350) / 700) ** 2)) * (.62 + .6 * fbm(x * .0017, z * .0017 + 8, 4)) + 420 * Math.exp(-(((x - 900) / 900) ** 2 + ((z - 2900) / 520) ** 2));
  return Math.max(16, (118 + roll + Math.max(0, e) * .022 + serra) * (1 - bay * .8 * (1 - ss(0, 1500, e))));
}
// One square ring of country. Heights are worked out first, so trees and houses may cross from one tile of the mesh to the next.
const ring = (world, cell, x0, z0, nx, nz, hole, near) => {
  const { W, D, gh } = world, out = [], P = 60, E = 9, T = new Int16Array(nx * nz), { round, hypot, max, min, abs, ceil, floor } = Math;
  const h = (x, z) => { const cx = min(W - 3, max(2, x)), cz = min(D - 3, max(2, z)), d = hypot(x - cx, z - cz), land = x > coastX(z) || (d < 60 && x > W / 2); if (!land) return 0; const far = hills(x, z); return near ? mix(gh[(cz | 0) * W + (cx | 0)], far, ss(10, 260, d)) : far; };
  const inHole = (x, z) => x + cell > hole[0] && x < hole[2] && z + cell > hole[1] && z < hole[3];
  for (let Z = 0; Z < nz; Z++) for (let X = 0; X < nx; X++) { const x = x0 + X * cell, z = z0 + Z * cell; T[Z * nx + X] = inHole(x, z) ? 0 : ceil(h(x + cell / 2, z + cell / 2) / cell); }
  const at = (X, Z) => X < 0 || Z < 0 || X >= nx || Z >= nz ? 0 : T[Z * nx + X], close = cell <= 4, tiny = cell <= 2, k1 = 4 / cell;
  // sizes below are in cells, so every ring gets shapes that suit its own blocks
  const house = (set, i, t, k, r, wide) => {
    const a = round((tiny ? 6 : 3) + r * 733 % 2), b = round((tiny ? 7 : 4) + r * 977 % 3), f = tiny ? 4 + (r * 577 % 2 | 0) : 2, w = [M.WHITE, M.WHITE, M.CREAM, M.WHITE][r * 3571 % 4 | 0], old = r * 1999 % 1 > .6, turned = r * 91 % 1 > .5, n = turned ? a : b, m = turned ? b : a, put = (u, y, v, q) => turned ? set(i + v, y, k + u, q) : set(i + u, y, k + v, q);
    for (let v = 0; v < n; v++) for (let u = 0; u < m; u++) { for (let y = -2; y < f; y++) put(u, t + y, v, w); const g = min(u, m - 1 - u), top = f + round(g * .7); for (let y = f; y < top; y++) put(u, t + y, v, v === 0 || v === n - 1 ? w : M.TILEU); put(u, t + top, v, old ? (v + u) % 3 ? M.TILE2 : M.TILE4 : (v + u * 2) % 5 ? M.TILE1 : M.TILE3); }
    if (tiny) { for (let v = 1; v < n - 1; v += 3) for (const u of [0, m - 1]) { put(u, t + 2, v, M.GLASS); if (r * 311 % 1 > .5) { put(u, t + 2, v + 1, M.SHUT); } } for (const v of [0, n - 1]) { put(1, t + 2, v, M.GLASS); put(m - 2, t + 2, v, M.GLASS); put(m >> 1, t, v, M.DBLUE); put(m >> 1, t + 1, v, M.DBLUE); } for (let y = 0; y < 4; y++) put(1, t + f + 1 + y, 2, y === 3 ? M.TILE2 : M.WHITE); }
  };
  const blob = (set, get, x, y, z, rx, ry, tones, salt) => { for (let v = -ceil(rx); v <= rx; v++) for (let u = -ceil(rx); u <= rx; u++) for (let q = -ceil(ry); q <= ry; q++) { const d = hypot(u / rx, q / ry, v / rx) + (h2(u * 7 + salt, v * 11 + q * 5) - .5) * .5; if (d > 1 || get(x + u, y + q, z + v)) continue; set(x + u, y + q, z + v, tones[q > ry * .25 ? 2 : q < -ry * .35 ? 0 : 1]); } };
  const PINE = [M.LEAFLO, M.UMBRELLA, M.BUSH2], OAK = [M.LEAFLO, M.BUSH1, M.BUSH2], OLIVE = [M.BUSH2, M.BUSH3, M.LEAFGO];
  for (let pz = 0; pz < nz; pz += P) for (let px = 0; px < nx; px += P) {
    const w = min(P, nx - px), d = min(P, nz - pz); let hi = 0, lo = 999; for (let k = -E; k < d + E; k++) for (let i = -E; i < w + E; i++) { const t = at(px + i, pz + k); if (t && i >= -1 && k >= -1 && i <= w && k <= d) { hi = max(hi, t); lo = min(lo, t); } }
    if (!hi) continue; const y0 = max(0, lo - 4), H2 = min(250, hi - y0 + (close ? 26 : 8));
    const q = meshModel(w, H2, d, (put, look) => {
      const set = (x, y, z, m) => put(x, y - y0, z, m), get = (x, y, z) => look(x, y - y0, z);
      for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
        const t = at(px + i, pz + k); if (!t) continue; const X = px + i, Z = pz + k, x = x0 + X * cell, z = z0 + Z * cell, dry = fbm(x * .004, z * .004 + 3, 3), high = t * cell > 330, r = h2(X * 7 + 3, Z * 11);
        for (let y = y0; y < t; y++) { const l = (floor((y * cell) / 6) + round(n2(x * .02, z * .02) * 3)) % 5; set(i, y, k, y > t - 1 - k1 ? M.GRASSDRY : [M.ROCK1, M.ROCK2, M.ROCK3, M.ROCK2, M.ROCK4][l]); }
        const wood = n2(x * .012 + 9, z * .012), e = (r - .5) * .07; set(i, t - 1, k, t * cell < 24 ? M.SAND : high ? (wood + e > .34 ? (r > .6 ? M.BUSH2 : M.BUSH1) : n2(x * .02, z * .02 + 5) + e > .6 ? M.ROCK4 : M.BUSH3) : wood + e > .62 ? M.BUSH2 : dry + e > .56 ? (r > .8 ? M.PATHHI : M.GRASSDRY) : dry + e > .44 ? (r > .75 ? M.LEAFHI : M.GRASS) : r > .7 ? M.BUSH3 : M.ICE1);
        if (tiny && !high && t * cell > 40 && past(x, z) > 30) { const p = n2(x * .011 + 60, z * .011 + 30); if (p > .66 && dry < .6 && Z % 4 === 0 && r > .16) { set(i, t, k, r > .5 ? M.VINE : M.BUSH2); if (r > .4) set(i, t + 1, k, r > .7 ? M.LEAFHI : M.VINE); } else if (r > .93) set(i, t, k, r > .965 ? M.LEAFGO : M.TUFT); } // vines in rows, loose grass elsewhere
      }
      for (let k = -E; k < d + E; k++) for (let i = -E; i < w + E; i++) { // whatever stands on the ground
        const X = px + i, Z = pz + k, t = at(X, Z); if (!t || t * cell <= 26) continue; const x = x0 + X * cell, z = z0 + Z * cell, r = h2(X * 3 + cell, Z * 5), high = t * cell > 330; if ((r < .9 && r > .06) || past(x, z) < 40) continue; const wood = n2(x * .012 + 9, z * .012);
        if (high) { if (wood > .5 && r > .9) blob(set, get, i, t, k, close ? 2 * k1 : 1.1, close ? 1.6 * k1 : 1, OAK, X); continue; }
        const town = n2(x * .0042 + 20, z * .0042) + (abs(z - 1060) < 330 && x < 900 ? .2 : 0), dens = tiny ? .0032 : close ? .011 : .05;
        if (r < dens && town > (close ? .46 : .55) && t * cell < 250) { if (close) { let ok = true; for (let v = 0; v < 8 && ok; v += 3) for (let u = 0; u < 8; u += 3) if (abs(at(X + u, Z + v) - t) > 2) ok = false; if (ok) house(set, i, t, k, r); } else { set(i, t, k, M.WHITE); set(i, t + 1, k, r * 7919 % 1 > .5 ? M.TILE1 : M.TILE2); set(i + 1, t, k, M.WHITE); set(i + 1, t + 1, k, M.TILE1); } continue; }
        if (!close) { if (r > .965 || (wood > .6 && r > .9)) blob(set, get, i, t, k, 1.2, 1.1, OAK, X); continue; }
        const lim = tiny ? .9983 : .9935, low = tiny ? .991 : .965; if (r > lim || (wood > .6 && r > low)) { const c = r * 5000 % 1, g = round((2.6 + c * 1.6) * k1), R = (2.3 + r * 777 % 1.5) * k1; for (let y = 0; y < g; y++) { set(i, t + y, k, M.TRUNK); if (tiny && y < 2) set(i + 1, t + y, k, M.TRUNK); } blob(set, get, i, t + g + round(R * .2), k, R, R * .42, PINE, X); if (R > 5) blob(set, get, i + round(R * .4), t + g + round(R * .45), k, R * .5, R * .3, PINE, Z); }
        else if (r > (tiny ? .986 : .95) && wood > .36) blob(set, get, i, t, k, (.7 + r * 333 % 1) * k1, (.6 + r * 555 % .6) * k1, r * 99 % 1 > .5 ? OLIVE : OAK, Z);
      }
    });
    out.push({ q, x: x0 + px * cell, y: y0 * cell, z: z0 + pz * cell, cell, box: [x0 + px * cell, y0 * cell, z0 + pz * cell, x0 + (px + w) * cell, (y0 + H2) * cell, z0 + (pz + d) * cell] });
  }
  return out;
};
// How far a point lies outside the walkable village: the strip next to the border wall stays plain meadow.
function past(x, z) { return Math.max(-x, x - 512, -z, z - 640); }
export function* buildLand(world, mobile) {
  if (mobile) { const a = ring(world, 4, -192, -512, 320, 416, [0, 0, 512, 640], true); yield .6; return a.concat(ring(world, 32, -1024, -2816, 176, 208, [-192, -512, 1088, 1152], false)); }
  const a = ring(world, 2, -64, -256, 416, 576, [0, 0, 512, 640], true); yield .4;
  a.push(...ring(world, 4, -192, -512, 320, 416, [-64, -256, 768, 896], true)); yield .7;
  return a.concat(ring(world, 16, -1024, -2816, 352, 416, [-192, -512, 1088, 1152], false));
}
