// Cuts the surface of the world into small voxels: rock layers, rubble walls, paving, meadows, leaves, planks.
// Works from the world voxels alone. Anything a builder already cut by hand is left as it is.
import { M, SOLID, WATERY } from './materials.js';
import { GONE } from './fine.js';

const CL = new Uint8Array(256), cls = (k, names) => { for (const n of names.split(' ')) CL[M[n]] = k; };
const ROCK = 1, LEAF = 2, MASON = 3, WALL = 4, FLOOR = 5, STEP = 6, PLANK = 7, THIN = 8, TRUNK = 9, THATCH = 10, ROOF = 11, CANE = 12, TINY = 13, AZU = 14, GLASS = 15, GROUND = 16;
cls(ROCK, 'ROCK1 ROCK2 ROCK3 ROCK4 BOULDER1 BOULDER2 BOULDER3 WETROCK ALGAE ALGAE2 EARTH'); cls(LEAF, 'BUSH1 BUSH2 BUSH3 NORFOLK UMBRELLA PALM BOUGAIN VINE ICE1 ICE2'); cls(MASON, 'STONE STONE2 STONEF'); cls(WALL, 'WHITE CREAM OCHRE ROSE EAVE');
cls(FLOOR, 'COBBLE COBBLED PAVE CONCRETE CALC TERRA CURB'); cls(STEP, 'STEP CAP'); cls(PLANK, 'WOOD WOODD DECK DBLUE DGREEN DRED DWOOD SHUT SHUTG'); cls(THIN, 'IRON LAMP AGAVE'); cls(TRUNK, 'TRUNK PALMTRUNK'); cls(THATCH, 'THATCH'); cls(ROOF, 'ROOFX ROOFZ OLDX OLDZ RIDGE'); cls(CANE, 'CANE'); cls(TINY, 'TUFT TUFTDRY FPINK FYELLOW FWHITE FRED FLILAC'); cls(AZU, 'AZB AZW AZL'); cls(GLASS, 'GLASS GLASSLIT'); cls(GROUND, 'GRASS GRASSDRY LAWN PATH SAND SANDWET');
const FULL = new Uint8Array(256); for (let m = 1; m < 255; m++) FULL[m] = SOLID[m] && CL[m] !== THIN && CL[m] !== CANE ? 1 : 0; for (const k of ['ICE1', 'ICE2']) FULL[M[k]] = 1;
const LUSH = new Uint8Array(256); for (let m = 1; m < 255; m++) LUSH[m] = CL[m] === LEAF ? 1 : 0;
// Leaves come in three tones: deep shade, body, sunlit tip.
const TONE = {}; for (const [k, v] of Object.entries({ BUSH1: 'LEAFLO BUSH1 BUSH2', BUSH2: 'BUSH1 BUSH2 LEAFHI', BUSH3: 'BUSH2 BUSH3 LEAFGO', NORFOLK: 'LEAFLO NORFOLK PINEHI', UMBRELLA: 'LEAFLO UMBRELLA BUSH2', PALM: 'BUSH1 PALM LEAFHI', BOUGAIN: 'BUSH1 BOUGAIN BOUGHI', VINE: 'BUSH1 VINE LEAFHI', ICE1: 'BUSH1 ICE1 ICEHI', ICE2: 'ICE1 ICE2 ICETIP' })) TONE[M[k]] = v.split(' ').map(n => M[n]);

// ---------- noise and pattern tables, all of them tile ----------
const T3 = 64 * 64 * 64, NZ = new Float32Array(T3), HS = new Uint8Array(T3); let RUB, COB, FLAG;
const BAND = new Float32Array(1024), BMAT = new Uint8Array(1024);
function tables() {
  let s = 987654321; const rnd = () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; let t = Math.imul(s ^ s >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
  for (let i = 0; i < T3; i++) HS[i] = rnd() * 256;
  for (const [per, amp] of [[8, .52], [16, .3], [32, .18]]) { const st = 64 / per, L = new Float32Array(per ** 3).map(rnd), q = per - 1, F = new Float32Array(st); for (let k = 0; k < st; k++) { const t = k / st; F[k] = t * t * (3 - 2 * t); }
    for (let z = 0; z < 64; z++) { const k = z / st | 0, w = F[z % st], k1 = (k + 1 & q) * per * per, k0 = k * per * per; for (let y = 0; y < 64; y++) { const j = y / st | 0, v = F[y % st], j0 = j * per, j1 = (j + 1 & q) * per; for (let x = 0; x < 64; x++) { const i = x / st | 0, u = F[x % st], i1 = i + 1 & q, a = L[k0 + j0 + i] * (1 - u) + L[k0 + j0 + i1] * u, b = L[k0 + j1 + i] * (1 - u) + L[k0 + j1 + i1] * u, c = L[k1 + j0 + i] * (1 - u) + L[k1 + j0 + i1] * u, d = L[k1 + j1 + i] * (1 - u) + L[k1 + j1 + i1] * u; NZ[x | y << 6 | z << 12] += amp * ((a * (1 - v) + b * v) * (1 - w) + (c * (1 - v) + d * v) * w); } } } }
  for (let i = 0; i < T3; i++) NZ[i] = Math.min(1, Math.max(0, (NZ[i] - .5) * 1.55 + .5));
  // irregular stones: nearest jittered seed, with a joint where two stones meet
  const stones = (cw, ch, jit, gap) => { const nx = 128 / cw, ny = 128 / ch, P = []; for (let k = 0; k < nx * ny; k++) P.push([.5 + (rnd() - .5) * jit, .5 + (rnd() - .5) * jit, 1 + (rnd() * 254 | 0)]); const o = new Uint8Array(128 * 128); for (let v = 0; v < 128; v++) for (let u = 0; u < 128; u++) { const gx = u / cw | 0, gy = v / ch | 0; let a = 1e9, b = 1e9, id = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const c = P[(gy + q + ny) % ny * nx + (gx + p + nx) % nx], dx = (gx + p + c[0]) * cw - u - .5, dy = (gy + q + c[1]) * ch - v - .5, d = Math.hypot(dx * (ch / cw) ** .5, dy * (cw / ch) ** .5); if (d < a) { b = a; a = d; id = c[2]; } else if (d < b) b = d; } o[v * 128 + u] = b - a < gap ? 0 : id; } return o; };
  RUB = stones(8, 4, .7, .85); COB = stones(4, 4, .55, .8); FLAG = stones(8, 8, .8, .95);
  for (let y = 0; y < 1024;) { const t = 2 + (rnd() * rnd() * 11 | 0), h = rnd(), e = h < .2 ? -.42 : h < .45 ? -.16 : h < .8 ? 0 : .16, m = h < .2 ? (rnd() < .5 ? M.ROCK4 : M.ROCK3) : [M.ROCK1, M.ROCK2, M.ROCK1, M.ROCK3, M.ROCK2][rnd() * 5 | 0]; for (let k = 0; k < t && y < 1024; k++, y++) { BAND[y] = e; BMAT[y] = m; } }
}
// Depth of each small voxel below the open faces of its cell, for all 64 sets of open faces (+x -x +y -y +z -z).
const DEP = new Uint8Array(4096), DE2 = new Uint8Array(4096), FAC = new Uint8Array(4096);
for (let e = 0; e < 64; e++) for (let i = 0; i < 64; i++) { const a = i & 3, b = i >> 2 & 3, c = i >> 4, d = [e & 1 ? 3 - a : 9, e & 2 ? a : 9, e & 4 ? 3 - b : 9, e & 8 ? b : 9, e & 16 ? 3 - c : 9, e & 32 ? c : 9], v = [Math.min(d[0], d[1]), Math.min(d[2], d[3]), Math.min(d[4], d[5])]; let f = v[0] <= v[1] ? 0 : 1; if (v[2] < v[f]) f = 2; DEP[e << 6 | i] = v[f]; FAC[e << 6 | i] = f; DE2[e << 6 | i] = Math.min(v[(f + 1) % 3], v[(f + 2) % 3]); }
// Trilinear weights of the 27 world voxels around a cell for each small voxel.
const TI = new Uint8Array(512), TW = new Float32Array(512);
for (let i = 0; i < 64; i++) { const p = [i & 3, i >> 2 & 3, i >> 4].map(v => (v + .5) / 4 - .5); for (let k = 0; k < 8; k++) { let w = 1; const n = p.map((v, q) => { const far = k >> q & 1; w *= far ? Math.abs(v) : 1 - Math.abs(v); return far ? Math.sign(v) : 0; }); TI[i * 8 + k] = (n[0] + 1) + (n[1] + 1) * 3 + (n[2] + 1) * 9; TW[i * 8 + k] = w; } }

// Setts and slabs for the streets that run on outside a place (land.js), with the same stones as inside: the material of a small voxel, 0 for a joint. Only after `detail`, which draws the tables.
export const sett = (m, X, Z) => { const slab = m === M.PAVE, t = COB && (slab ? FLAG : COB)[(Z & 127) * 128 + (X & 127)], q = slab ? t * 5 & 15 : t * 7 & 15; return !COB ? m : !t ? 0 : slab ? (q < 8 ? M.PAVE : q < 11 ? M.COBBLEB : q < 14 ? M.STONEF : M.CAP) : m === M.COBBLED ? (q < 9 ? M.COBBLED : M.COBBLEG) : q < 7 ? M.COBBLE : q < 11 ? M.COBBLEW : q < 14 ? M.COBBLEG : M.COBBLEB; };
export function* detail(world, fine, pack) {
  tables(); const { W, H, D, SEA, vox, gh, gf, lock, warp, seaOk, rail, dash } = world, N = W * D, DX = H, DZ = W * H, s = new Uint8Array(64), O = new Float32Array(27), S = new Uint8Array(64 * 6);
  const nz = (X, Y, Z) => NZ[X & 63 | (Y & 63) << 6 | (Z & 63) << 12], hs = (X, Y, Z) => HS[X & 63 | (Y & 63) << 6 | (Z & 63) << 12];
  const taken = (x, y, z) => { const k = fine.at(x, y, z); return k >= 0 && fine.blk[k] !== 0; };
  const store = (x, y, z, a, off, air) => { const p = pack.add(a, off); if (p < 0 && air) return; const k = fine.at(x, y, z, true); if (k >= 0) fine.blk[k] = p < 0 ? GONE : -1 - p; };
  const gather = (p, t) => { let n = 0; for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) O[n++] = t[vox[p + a * DX + b + c * DZ]]; };
  const dens = i => { const k = i * 8; return O[TI[k]] * TW[k] + O[TI[k + 1]] * TW[k + 1] + O[TI[k + 2]] * TW[k + 2] + O[TI[k + 3]] * TW[k + 3] + O[TI[k + 4]] * TW[k + 4] + O[TI[k + 5]] * TW[k + 5] + O[TI[k + 6]] * TW[k + 6] + O[TI[k + 7]] * TW[k + 7]; };

  // ---------- open ground: meadows, sand, paths and streets follow the true slope, not the 30 cm steps ----------
  const KIND = new Uint8Array(256); for (const [k, v] of Object.entries({ GRASS: 1, GRASSDRY: 1, LAWN: 1, ICE1: 2, ICE2: 2, PATH: 3, EARTH: 3, SAND: 4, SANDWET: 4, COBBLE: 5, COBBLED: 5, PAVE: 6, CONCRETE: 7, ASPHALT: 8, LINE: 8, CURB: 9, CALC: 10 })) KIND[M[k]] = v;
  const FLOW = [M.FYELLOW, M.FWHITE, M.FPINK, M.FLILAC, M.FRED, M.FWHITE, M.FYELLOW, M.FPINK], nb = new Float32Array(9), topH = new Int32Array(16), bloom = [];
  const plant = (kind, x, z, base) => { // a former 30 cm plant voxel becomes a tuft or a few flowers
    const r0 = hs(x * 5, 3, z * 7), grass = kind === M.TUFT || kind === M.TUFTDRY; for (let k = 0; k < (grass ? 8 : 3); k++) { const r = hs(x + k * 11, k, z + k * 5), a = r & 3, c = r >> 2 & 3, h = grass ? 2 + (r >> 4 & 3) : 2 + (r >> 5 & 3), t = topH[c * 4 + a]; for (let b = 0; b < h; b++) if (t + b < 24) S[(t + b >> 2) * 64 + a + ((t + b & 3) << 2) + (c << 4)] = grass ? (kind === M.TUFT ? (b > 1 ? M.LEAFHI : M.TUFT) : b > 1 ? M.LEAFGO : M.TUFTDRY) : M.STEM; if (!grass && t + h < 24) for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = a + u, C = c + v; if (A >= 0 && C >= 0 && A < 4 && C < 4) S[(t + h >> 2) * 64 + A + ((t + h & 3) << 2) + (C << 4)] = u || v ? kind : kind === M.FYELLOW ? M.OCHRE : M.FYELLOW; } }
  };
  for (let z = 1; z < D - 1; z++) {
    for (let x = 1; x < W - 1; x++) {
      const i = z * W + x, L = lock[i]; if (L > 2 && L !== 5 && L !== 7) continue; const o = i * H, g = gh[i] | 0; if (g < 3 || g > H - 6) continue; const m = vox[o + g - 1], k = KIND[m]; if (!k) continue; const up = vox[o + g]; if (up && CL[up] !== TINY) continue; if (seaOk[i] && g <= SEA) continue; if (taken(x, g - 1, z)) continue;
      const wild = L === 0, h0 = wild || L === 2 ? gf[i] : g; if (!wild && L !== 2) nb.fill(g); else for (let c = -1; c <= 1; c++) for (let a = -1; a <= 1; a++) { const j = i + a + c * W, q = wild || lock[j] === 2 ? gf[j] : h0; nb[(c + 1) * 3 + a + 1] = q < h0 - 1.25 ? h0 - 1.25 : q > h0 + 1.25 ? h0 + 1.25 : q; }
      S.fill(0); bloom.length = 0; const Y0 = (g - 2) * 4, under = vox[o + g - 2], soil = k < 5 ? (k === 4 ? m : M.EARTH) : M.JOINT; let low = 99, high = 0;
      for (let c = 0; c < 4; c++) for (let a = 0; a < 4; a++) {
        const X = x * 4 + a, Z = z * 4 + c, fx = (a - 1.5) / 4, fz = (c - 1.5) / 4, ax = fx < 0 ? -fx : fx, az = fz < 0 ? -fz : fz, ix = fx < 0 ? 0 : 2, iz = fz < 0 ? 0 : 6;
        const hb = (nb[4] * (1 - ax) + nb[3 + ix] * ax) * (1 - az) + (nb[iz + 1] * (1 - ax) + nb[iz + ix] * ax) * az, n1 = nz(X, 9, Z), n2 = nz(X >> 2, 33, Z >> 2), r = hs(X, 1, Z), r2 = hs(X, 2, Z);
        let off = 0, m0 = m, grow = 0, gm0 = 0, tip = 0;
        switch (k) {
          case 1: { off = (n1 > .62 ? 1 : 0) - (n1 < .34 ? 1 : 0); const dry = m === M.GRASSDRY; m0 = r < 120 ? m : r < 168 ? M.TUFT : r < 206 ? (dry ? M.TUFTDRY : M.GRASSDRY) : r < 232 ? (n2 > .5 ? M.LEAFHI : M.BUSH3) : n2 < .36 ? M.EARTH : m; if (r2 < 34 + n2 * 70) { grow = 1 + (r & 1) + (r2 < 9 ? 1 : 0); gm0 = dry || n2 > .7 ? (r & 2 ? M.TUFTDRY : M.LEAFGO) : r & 2 ? M.TUFT : M.LEAFHI; } const p = nz(X >> 1, 51, Z >> 1); if (p > .72 && r2 > 238) { grow = 1 + (r & 1); gm0 = M.STEM; tip = FLOW[hs(X >> 5, 5, Z >> 5) & 7]; } break; }
          case 2: { // ice plant: mats of stubby fingers in soft mounds, red where the sun burns them, a few open flowers
            const red = m === M.ICE2, mound = nz(X >> 3, 27, Z >> 3) * .6 + n2 * .4; off = (n1 > .5 ? 1 : 0) - (n1 < .3 ? 1 : 0) + (mound > .56 ? 1 : 0); m0 = r < 120 ? M.BUSH1 : r < 190 ? M.ICE1 : r < 224 ? M.LEAFLO : red ? M.ICE2 : M.BUSH2;
            if (r2 < 70 + mound * 120) { grow = 1 + (r2 & 1) + (mound > .5 && r & 1 ? 1 : 0) + (mound > .62 && r & 4 ? 1 : 0); gm0 = r < 150 ? M.ICE1 : r < 210 ? M.BUSH2 : M.TUFT; const burn = nz(X >> 2, 61, Z >> 2); tip = burn > (red ? .4 : .7) && r2 & 2 ? M.ICETIP : r2 & 4 ? M.ICEHI : gm0; }
            const p = nz(X >> 2, 21, Z >> 2); if (p > .62 && r2 > 253) { grow = 3; gm0 = M.STEM; tip = FLOW[2 + (hs(X >> 5, 7, Z >> 5) % 3) * 4 & 7]; bloom.push(a, c); } break; }
          case 3: { off = n1 < .3 ? -1 : 0; m0 = r < 130 ? m : r < 180 ? M.PATHHI : r < 214 ? M.PATH : M.EARTH; if (r2 < 9) { grow = 1; gm0 = r & 1 ? M.PEB1 : M.PEB2; } else if (wild && r2 > 249) { grow = 1 + (r & 1); gm0 = M.TUFTDRY; } break; }
          case 4: { off = Math.sin((X + Z * .35) * .34 + n2 * 7) > .8 && n1 > .3 ? 1 : 0; m0 = r < 236 ? m : m === M.SAND ? M.PATHHI : M.SAND; if (r2 < 2) { grow = 1; gm0 = r & 1 ? M.PEB1 : M.PEB2; } break; }
          case 5: { const t = COB[(Z & 127) * 128 + (X & 127)]; if (!t) { off = -1; m0 = M.JOINT; } else { const q = t * 7 & 15; m0 = m === M.COBBLED ? (q < 9 ? M.COBBLED : M.COBBLEG) : q < 7 ? M.COBBLE : q < 11 ? M.COBBLEW : q < 14 ? M.COBBLEG : M.COBBLEB; if (q === 15 && r < 128) off = -1; } if (!t && r2 < 20 && L !== 2) { m0 = M.MOSS; off = 0; } break; }
          case 6: { const t = FLAG[(Z & 127) * 128 + (X & 127)]; if (!t) { off = -1; m0 = r2 < 40 ? M.MOSS : M.JOINT; } else { const q = t * 5 & 15; m0 = q < 8 ? M.PAVE : q < 11 ? M.COBBLEB : q < 14 ? M.STONEF : M.CAP; if (r2 < 5) off = -1; } break; }
          case 7: { // herringbone brick: every brick is two units long, laid at right angles to its neighbours
            const U = Math.floor(X / 3), V = Math.floor(Z / 3), q = U - V & 3, u = X - U * 3, v = Z - V * 3, flat = q < 2, end = flat ? (q === 1 && u === 2) : (q === 2 && v === 2), side = flat ? v === 2 : u === 2, bu = flat && q === 1 ? U - 1 : U, bv = !flat && q === 2 ? V - 1 : V, t = hs(bu, 71, bv); if (end || side) { off = -1; m0 = r < 36 && wild ? M.MOSS : M.JOINT; } else { m0 = t < 96 ? M.CONCRETE : t < 150 ? M.PAVE : t < 196 ? M.COBBLEB : t < 232 ? M.CAP : M.STONEF; if (t % 23 === 0) off = -1; } break; }
          case 8: { const crack = !world.smooth && Math.abs(nz(X >> 1, 40, Z >> 1) - .5) < .011; if (crack) { off = -1; m0 = M.COBBLED; } else if (r < 14) m0 = M.COBBLED; break; }
          case 9: { off = 1; if ((X + Z) % 11 === 0) { off = 0; m0 = M.JOINT; } else if (r < 40) m0 = M.CAP; break; }
          case 10: { if ((X & 1) + (Z & 1) === 0 && r < 60) off = -1; break; }
        }
        if (k === 8 && dash?.has(Z * 8192 + X)) { off = 0; m0 = M.LINE; } // the white dashes of the roads
        if (rail && rail[i] >> a + c * 4 & 1) { off = 0; m0 = M.RAIL; }
        let t = Math.round(hb * 4 + off) - Y0; if (t < 1) t = 1; if (t > 19) t = 19; topH[c * 4 + a] = t; if (t < low) low = t; if (t > high) high = t;
        for (let b = 0; b < t; b++) S[(b >> 2) * 64 + a + ((b & 3) << 2) + (c << 4)] = b === t - 1 || (k === 1 && b === t - 2 && r > 90) ? m0 : b < 4 ? under : b >= t - 2 && k > 3 ? (off < 0 ? m0 : m) : soil;
        for (let q = 0; q < grow; q++) S[(t + q >> 2) * 64 + a + ((t + q & 3) << 2) + (c << 4)] = tip && q === grow - 1 ? tip : gm0;
      }
      for (let q = 0; q < bloom.length; q += 2) { const a = bloom[q], c = bloom[q + 1], b = topH[c * 4 + a] + 2, o = S[(b >> 2) * 64 + a + ((b & 3) << 2) + (c << 4)]; if (!o) continue; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = a + u, C = c + v; if (A >= 0 && C >= 0 && A < 4 && C < 4) S[(b >> 2) * 64 + A + ((b & 3) << 2) + (C << 4)] = o; } S[(b >> 2) * 64 + a + ((b & 3) << 2) + (c << 4)] = o === M.FYELLOW ? M.OCHRE : M.FYELLOW; } // petals around a coloured heart
      if (up) plant(up, x, z);
      if (low < 4 && under && !WATERY[under]) store(x, g - 2, z, S, 0); store(x, g - 1, z, S, 64); for (let j = 2; j < 6; j++) { const y = g - 2 + j, v = vox[o + y]; if (v && !(j === 2 && up)) break; if (!taken(x, y, z)) store(x, y, z, S, j * 64, !v); }
    }
    if (z % 64 === 63) yield .45 * z / D;
  }

  // ---------- everything else, by kind of material ----------
  const lowY = new Uint16Array(N), hiY = new Uint16Array(N); for (let i = 0; i < N; i++) { const o = i * H; let a = 0; while (a < H - 1 && FULL[vox[o + a]]) a++; lowY[i] = a; let b = H - 1; while (b > 0 && !vox[o + b]) b--; hiY[i] = b + 1; }
  const F4 = [M.STONE, M.STONE, M.STONE2, M.STONEF], F5 = [M.STONEF, M.STONEF, M.CAP, M.STONE], F6 = [M.STONE2, M.STONE2, M.STONE, M.ROCK4];
  const BOU = { [M.BOULDER1]: [M.BOULDER1, M.BOULDER3, M.BOULDER2], [M.BOULDER2]: [M.BOULDER2, M.BOULDER1, M.ROCK4], [M.BOULDER3]: [M.BOULDER3, M.BOULDER1, M.ROCK3], [M.WETROCK]: [M.WETROCK, M.BOULDER2, M.WETROCK], [M.ALGAE]: [M.ALGAE, M.WETROCK, M.ALGAE2], [M.ALGAE2]: [M.ALGAE2, M.WETROCK, M.ALGAE], [M.EARTH]: [M.EARTH, M.PATH, M.ROCK2] };
  const rock = (x, y, z, p, m, e, air) => { // layered cliffs and tumbled boulders
    gather(p, FULL); const lay = m <= M.ROCK4, wp = Math.round((warp[z * W + x] || 0) * 4) + 512, B = BOU[m]; let any = 0;
    for (let i = 0; i < 64; i++) { const X = x * 4 + (i & 3), Y = y * 4 + (i >> 2 & 3), Z = z * 4 + (i >> 4), n = nz(X, Y, Z), q = nz(X >> 2, Y >> 2, Z >> 2), r = hs(X, Y, Z), b = Y + wp & 1023; const D0 = dens(i), crack = Math.abs(nz(X + (Y >> 4), Y >> 3, Z + 23) - .5), split = lay ? 0 : Math.abs(nz(X >> 1, Y >> 1, (Z >> 1) + 41) - .5), pit = nz(X * 2 + 11, Y * 2 + 5, Z * 2 + 31); let d = D0 + (n - .5) * .62 + (q - .5) * .4 + (lay ? BAND[b] : 0);
      if (r < 7) d -= .3; if (crack < (lay ? .022 : .014)) d -= .42; if (!lay && split < .02) d -= .4; if (pit > .84) d -= .34; if (d <= (air ? .56 : .5)) { s[i] = 0; continue; } any = 1;
      const deep = D0 + (r / 255 - .5) * (lay ? .16 : .05) + (q - .5) * (lay ? .14 : .3) + (n - .5) * .1; // hollows are dark, corners are worn pale
      if (deep > .9) s[i] = m === M.EARTH ? M.ROCK3 : r < 150 ? M.ROCKLO : lay ? M.ROCK4 : M.BOULDER2; else if (deep < (lay ? .56 : .5) && y > SEA + 4 && r < 215) s[i] = lay ? M.ROCKHI : m === M.EARTH ? M.PATHHI : M.BOULHI;
      else if (lay) { s[i] = r > 236 ? (r & 1 ? M.ROCK3 : M.LICHEN) : BMAT[b]; } else s[i] = q > .62 ? B[1] : r < 40 ? B[2] : B[0];
      if (e & 4 && (i >> 2 & 3) === 3 && d < .95 && y > SEA + 6) { if (n > .66) s[i] = r < 128 ? M.MOSS : M.LICHEN; } else if (!lay && y < SEA + 6 && n > .7) s[i] = y < SEA + 3 ? (r < 150 ? M.ALGAE2 : M.ALGAE) : r < 60 ? M.BARN : s[i]; }
    if (any || !air) store(x, y, z, s, 0, air);
  };
  const leaf = (x, y, z, p, m, air) => { // clumps with bright tips and a dark heart
    gather(p, LUSH); const tone = TONE[m], ice = m === M.ICE1 || m === M.ICE2, amp = m === M.NORFOLK || m === M.PALM ? .55 : .8, fl = !ice && m !== M.NORFOLK && m !== M.UMBRELLA && m !== M.PALM ? hs(x >> 3, y >> 3, z >> 3) : 255; let any = 0; for (let k = 0; k < 27; k++) if (FULL[vox[p + (k % 3 - 1) * DX + (k / 3 | 0) % 3 - 1 + ((k / 9 | 0) - 1) * DZ]]) O[k] = Math.max(O[k], .55);
    for (let i = 0; i < 64; i++) { const X = x * 4 + (i & 3), Y = y * 4 + (i >> 2 & 3), Z = z * 4 + (i >> 4), n = nz(X * 2, Y * 2, Z * 2), r = hs(X, Y, Z), D0 = dens(i), d = D0 + (n - .5) * amp + (r / 255 - .5) * .5; if (d < (air ? .52 : .46)) { s[i] = 0; continue; } any = 1; const l = (r & 63) / 63 * .55 + (.8 - D0) * .7 + (i >> 2 & 3) * .06 + (n - .5) * .4; s[i] = l > .62 ? tone[2] : l > .2 ? tone[1] : tone[0]; if (fl < 90 && D0 < .7 && r > 243) s[i] = FLOW[fl & 7]; }
    if (any || !air) store(x, y, z, s, 0, air);
  };
  const thin = (x, y, z, p, m, w) => { // rails, posts and wires: a slim core that reaches out to its neighbours
    s.fill(0); const lo = w === 1 ? 2 : 1, hi = 3, same = q => vox[q] === m || (CL[vox[q]] === THIN && CL[m] === THIN), fill = (a0, a1, b0, b1, c0, c1) => { for (let c = c0; c < c1; c++) for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) s[a + (b << 2) + (c << 4)] = m; }; fill(lo, hi, lo, hi, lo, hi);
    if (same(p + DX)) fill(lo, 4, lo, hi, lo, hi); if (same(p - DX)) fill(0, hi, lo, hi, lo, hi); if (same(p + DZ)) fill(lo, hi, lo, hi, lo, 4); if (same(p - DZ)) fill(lo, hi, lo, hi, 0, hi); if (same(p + 1)) fill(lo, hi, lo, 4, lo, hi); if (same(p - 1) || FULL[vox[p - 1]]) fill(lo, hi, 0, hi, lo, hi); store(x, y, z, s, 0);
  };
  for (let z = 1; z < D - 1; z++) {
    for (let x = 1; x < W - 1; x++) {
      const i = z * W + x, o = i * H, y0 = Math.max(1, Math.min(lowY[i], lowY[i - 1], lowY[i + 1], lowY[i - W], lowY[i + W]) - 1), y1 = Math.min(H - 2, Math.max(hiY[i], hiY[i - 1], hiY[i + 1], hiY[i - W], hiY[i + W]) + 1), sea = seaOk[i];
      for (let y = sea ? Math.max(y0, 11) : y0; y <= y1; y++) {
        const p = o + y, m = vox[p]; if (WATERY[m]) continue; const a = vox[p + DX], b = vox[p - DX], c = vox[p + 1], d = vox[p - 1], f = vox[p + DZ], h = vox[p - DZ];
        if (!m) { // air next to leaves or in a rock corner
          const ca = CL[a], cb = CL[b], cc = CL[c], cd = CL[d], cf = CL[f], ch = CL[h]; const lf = ca === LEAF ? a : cb === LEAF ? b : cd === LEAF ? d : cf === LEAF ? f : ch === LEAF ? h : cc === LEAF ? c : 0;
          if (lf && lf !== M.ICE1 && lf !== M.ICE2) { if (!taken(x, y, z)) leaf(x, y, z, p, lf, true); continue; }
          const n = (ca === ROCK || cb === ROCK ? 1 : 0) + (cf === ROCK || ch === ROCK ? 1 : 0) + (cd === ROCK ? 1 : 0); if (n > 1 && !taken(x, y, z)) rock(x, y, z, p, ca === ROCK ? a : cb === ROCK ? b : cf === ROCK ? f : ch === ROCK ? h : d, 0, true); continue;
        }
        const e = (FULL[a] ? 0 : 1) | (FULL[b] ? 0 : 2) | (FULL[c] ? 0 : 4) | (FULL[d] ? 0 : 8) | (FULL[f] ? 0 : 16) | (FULL[h] ? 0 : 32), k = CL[m]; if (!e && k !== LEAF) continue; if (k === LEAF && LUSH[a] && LUSH[b] && LUSH[c] && LUSH[d] && LUSH[f] && LUSH[h]) continue; if (!k || taken(x, y, z)) continue;
        const X0 = x * 4, Y0 = y * 4, Z0 = z * 4;
        switch (k) {
          case ROCK: rock(x, y, z, p, m, e, false); break;
          case LEAF: leaf(x, y, z, p, m, false); break;
          case GROUND: { rock(x, y, z, p, m === M.SAND || m === M.SANDWET || m === M.PATH ? M.EARTH : M.ROCK2, e, false); if (!(e & 4)) break; // a green ledge: turf on top and a few blades
            const r = fine.at(x, y, z), q = -fine.blk[r] - 257; if (q >= 0) { const w = q * 8, L0 = pack.d[w], L1 = pack.d[w + 1]; for (let t = 0; t < 64; t++) { const on = (t < 32 ? L0 >>> t : L1 >>> t - 32) & 1, b1 = t >> 2 & 3; s[t] = !on ? 0 : b1 >= 2 ? (hs(X0 + (t & 3), Y0 + b1, Z0 + (t >> 4)) < 150 ? m : M.TUFT) : M.EARTH; } pack.n = q === pack.n - 1 ? pack.n - 1 : pack.n; store(x, y, z, s, 0); }
            if (!c && !taken(x, y + 1, z)) { s.fill(0); let n = 0; for (let t = 0; t < 16; t++) { const v = hs(X0 + (t & 3), Y0, Z0 + (t >> 2)); if (v < 70) { const g = 1 + (v & 1); for (let q = 0; q < g; q++) s[(t & 3) + (q << 2) + (t >> 2 << 4)] = v & 2 ? M.TUFT : M.LEAFHI; n = 1; } } if (n) store(x, y + 1, z, s, 0, true); } break; }
          case MASON: { const F = m === M.STONE ? F4 : m === M.STONEF ? F5 : F6; for (let i = 0; i < 64; i++) { const q = e << 6 | i, dp = DEP[q]; if (dp > 1) { s[i] = m; continue; } const fc = FAC[q], X = X0 + (i & 3), Y = Y0 + (i >> 2 & 3), Z = Z0 + (i >> 4), t = RUB[((fc === 1 ? Z : Y) & 127) * 128 + ((fc === 0 ? Z : X) + (fc === 0 ? 41 : 0) & 127)]; if (!t) s[i] = dp ? M.MORTAR : 0; else { const w = t * 11 & 15; s[i] = dp === 0 && (w === 3 || (DE2[q] === 0 && hs(X, Y, Z) < 110)) ? 0 : F[t * 7 >> 3 & 3]; if (dp === 0 && s[i] && e & 4 && fc === 1 && hs(X, Y, Z) < 26) s[i] = M.MOSS; } } store(x, y, z, s, 0); break; }
          case WALL: { const hor = (e & 3 ? 1 : 0) + (e & 48 ? 1 : 0), edge = hor + (e & 12 ? 1 : 0) > 1, worn = nz(x * 3, y * 3, z * 3) > .86 && hs(x, y, z) < 90; if (!edge && !worn) break; const top = (e & 4) !== 0; for (let i = 0; i < 64; i++) { const q = e << 6 | i, dp = DEP[q], d2 = DE2[q], X = X0 + (i & 3), Y = Y0 + (i >> 2 & 3), Z = Z0 + (i >> 4), n = nz(X, Y, Z), r = hs(X, Y, Z); s[i] = m; if (dp === 0 && d2 === 0 && (top && (e & 51) && (i >> 2 & 3) === 3 ? r < 170 : n > .6 && r < 170)) s[i] = 0; else if (dp === 0 && d2 === 1 && n > .7 && r < 60) s[i] = 0; else if (dp + d2 === 1 && n > .66 && r < 90) s[i] = M.PLAST; if (worn && dp === 0 && nz(X * 2, Y * 2, Z * 2) > .6) s[i] = 0; else if (worn && dp === 1 && nz(X * 2, Y * 2, Z * 2) > .55) s[i] = r < 90 ? M.BRICK : M.PLAST; } store(x, y, z, s, 0); break; }
          case FLOOR: { if (!(e & 4)) break; const T = m === M.PAVE || m === M.CONCRETE ? FLAG : COB; for (let i = 0; i < 64; i++) { const dp = 3 - (i >> 2 & 3), X = X0 + (i & 3), Z = Z0 + (i >> 4); if (dp > 1) { s[i] = m; continue; } let t = T[(Z & 127) * 128 + (X & 127)]; if (m === M.TERRA) t = (X & 3) && (Z & 3) ? 1 + ((X >> 2) * 7 + (Z >> 2) * 13 & 63) : 0; if (m === M.CALC) t = 7; s[i] = !t ? (dp ? M.JOINT : 0) : m === M.COBBLE ? [M.COBBLE, M.COBBLEW, M.COBBLE, M.COBBLEG][t & 3] : m === M.PAVE ? [M.PAVE, M.COBBLEB, M.PAVE, M.STONEF][t & 3] : m; } store(x, y, z, s, 0); break; }
          case STEP: { const g = [a, b, f, h].map((v, q) => !FULL[v] && FULL[vox[p + [DX, -DX, DZ, -DZ][q] - 1]]), half = m === M.STEP && e & 4 && lock[i] === 3; for (let i = 0; i < 64; i++) { const A = i & 3, B = i >> 2 & 3, C = i >> 4, q = e << 6 | i, X = X0 + A, Z = Z0 + C, r = hs(X, Y0 + B, Z); s[i] = r < 26 ? M.CAP : r < 40 ? M.PAVE : m; if (half && B > 1 && ((g[0] && A > 1) || (g[1] && A < 2) || (g[2] && C > 1) || (g[3] && C < 2))) s[i] = 0; else if (DEP[q] === 0 && DE2[q] === 0 && r < 70) s[i] = 0; else if (DEP[q] === 0 && ((X + Z) % 13 === 0)) s[i] = M.JOINT; } store(x, y, z, s, 0); break; }
          case PLANK: { const n = (e & 1) + (e >> 1 & 1) + (e >> 2 & 1) + (e >> 3 & 1) + (e >> 4 & 1) + (e >> 5 & 1); if (n >= 4 && m !== M.DECK) { thin(x, y, z, p, m, 2); break; } for (let i = 0; i < 64; i++) { const q = e << 6 | i, fc = FAC[q], X = X0 + (i & 3), Z = Z0 + (i >> 4), u = fc === 0 ? Z : X; s[i] = DEP[q] === 0 && (u & 3) === 0 ? 0 : DEP[q] === 1 && (u & 3) === 0 ? M.WOODD : m; } store(x, y, z, s, 0); break; }
          case THIN: if (m === M.LAMP) { for (let i = 0; i < 64; i++) { const A = i & 3, B = i >> 2 & 3, C = i >> 4; s[i] = A > 0 && C > 0 && B < 3 ? (B === 0 ? M.IRON : M.LAMP) : 0; } store(x, y, z, s, 0); } else thin(x, y, z, p, m, m === M.AGAVE ? 2 : 1); break;
          case TRUNK: { for (let i = 0; i < 64; i++) { const q = e << 6 | i, X = X0 + (i & 3), Y = Y0 + (i >> 2 & 3), Z = Z0 + (i >> 4); s[i] = m; if (DEP[q] === 0 && (DE2[q] === 0 || (m === M.PALMTRUNK ? Y % 3 === 0 : nz(X * 2, Y >> 1, Z * 2) > .66))) s[i] = 0; } store(x, y, z, s, 0); break; }
          case THATCH: { for (let i = 0; i < 64; i++) { const q = e << 6 | i, X = X0 + (i & 3), Y = Y0 + (i >> 2 & 3), Z = Z0 + (i >> 4), r = hs(X, Y >> 1, Z >> 1); s[i] = DEP[q] === 0 ? (r < 120 ? 0 : r < 170 ? M.TUFTDRY : m) : r < 40 ? M.WOOD : m; } store(x, y, z, s, 0); break; }
          case ROOF: { const zz = m === M.ROOFZ || m === M.OLDZ, old = m === M.OLDX || m === M.OLDZ; for (let i = 0; i < 64; i++) { const q = e << 6 | i, X = X0 + (i & 3), Z = Z0 + (i >> 4), u = zz ? Z : X, v = zz ? X : Z, dp = 3 - (i >> 2 & 3), gap = (u & 3) === 0, t = hs(u >> 2, 9, (v + (u >> 2 & 1) * 3) / 6 | 0); s[i] = e & 4 && dp === 0 && gap ? 0 : gap ? M.TILEU : t < 100 ? (old ? M.TILE4 : M.TILE1) : t < 165 ? M.TILE2 : t < 215 ? M.TILE3 : old ? M.TILE5 : M.TILE4; } store(x, y, z, s, 0); break; }
          case CANE: { s.fill(0); const zz = vox[p + DZ] === m || vox[p - DZ] === m, top = c !== m; for (let i = 0; i < 64; i++) { const A = i & 3, B = i >> 2 & 3, C = i >> 4, u = zz ? Z0 + C : X0 + A, v = zz ? A : C, y4 = Y0 + B, r = hs(u, 77, zz ? x : z); if (v === 1 && r > 30 && (!top || B < 1 + (r & 3))) s[i] = r < 60 ? M.WOODD : r < 130 ? M.POLEW : r < 160 ? M.TUFTDRY : M.REED; else if (v === 2 && y4 % 7 === 3 && !top) s[i] = M.WOODD; } store(x, y, z, s, 0); break; }
          case TINY: { s.fill(0); const grass = m === M.TUFT || m === M.TUFTDRY; for (let t = 0; t < (grass ? 8 : 4); t++) { const r = hs(X0 + t, Y0, Z0 + t * 3), A = r & 3, C = r >> 2 & 3, g = 2 + (r >> 4 & 1) + (grass ? r >> 5 & 1 : 0); for (let b = 0; b < g; b++) s[A + (b << 2) + (C << 4)] = grass ? (b ? (m === M.TUFT ? M.LEAFHI : M.LEAFGO) : m) : b === g - 1 ? m : M.STEM; } store(x, y, z, s, 0); break; }
          case AZU: { for (let i = 0; i < 64; i++) { const q = e << 6 | i, fc = FAC[q], u = (fc === 0 ? Z0 + (i >> 4) : X0 + (i & 3)) & 7, v = (Y0 + (i >> 2 & 3)) & 7, pu = Math.abs(u - 3.5), pv = Math.abs(v - 3.5); s[i] = pu + pv < 1.5 ? M.AZY : Math.abs(pu + pv - 3.5) < .8 ? M.AZB : pu > 3 && pv > 3 ? M.AZB : pu > 3 || pv > 3 ? M.AZL : M.AZW; } store(x, y, z, s, 0); break; }
          case GLASS: { for (let i = 0; i < 64; i++) { const q = e << 6 | i, dp = DEP[q], u = FAC[q] === 0 ? Z0 + (i >> 4) : X0 + (i & 3), v = Y0 + (i >> 2 & 3); s[i] = dp === 0 ? 0 : dp === 1 && (u % 8 === 0 || v % 8 === 0) ? M.MULLION : m; } store(x, y, z, s, 0); break; }
        }
      }
    }
    if (z % 32 === 31) yield .45 + .55 * z / D;
  }
}
