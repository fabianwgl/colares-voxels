// Small voxel models. Each entry: quads range in one shared buffer, plus the size of one model voxel in world voxels.
import { M } from './materials.js';
import { meshModel } from './mesh.js';
import { buildPeople } from './people.js';
import { boat as boatPiece } from './pieces.js';
import { wildTrees } from './grow.js';
import { wildHomes } from './homes.js';
import { buildTram } from './tram.js';

// 3x4 matrices, row major: rotation and scale in columns 0-2, translation in column 3
export const mk = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0, sy = s, sz = s) => { const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), e = Math.cos(rz), f = Math.sin(rz); return [(a * e + b * d * f) * s, (b * d * e - a * f) * sy, b * c * sz, x, c * f * s, c * e * sy, -d * sz, y, (a * d * f - b * e) * s, (b * f + a * d * e) * sy, a * c * sz, z]; };
export const mul = (p, q) => { const o = new Array(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = p[r * 4] * q[c] + p[r * 4 + 1] * q[4 + c] + p[r * 4 + 2] * q[8 + c] + (c === 3 ? p[r * 4 + 3] : 0); return o; };

export function buildModels(more) {
  const parts = [], cat = {}; let first = 0;
  // o: origin of the model in its own voxels, s: world size of one model voxel
  const add = (name, size, o, s, fill) => { const q = meshModel(...size, (set, get) => fill(set, get, (x0, y0, z0, x1, y1, z1, m) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) set(x, y, z, m); })); parts.push(q); cat[name] = { id: Object.keys(cat).length, first, count: q.length / 2, o: [o[0] + 1, o[1] + 1, o[2] + 1], s, r: Math.hypot(...size) * s }; first += q.length / 2; };
  const has = n => cat[n], raw = q => { parts.push(q); const m = { first, count: q.length / 2 }; first += q.length / 2; return m; };

  buildPeople(add); buildTram(add); more?.(add);

  // ---------- things that move ----------
  const boat = c => { const n = 'boat:' + c; if (has(n)) return; const p = boatPiece(c); add(n, [p.sx, p.sy, p.sz], [p.ox, 0, p.oz], .25, set => { for (let z = 0; z < p.sz; z++) for (let x = 0; x < p.sx; x++) for (let y = 0; y < p.sy; y++) { const m = p.d[(z * p.sx + x) * p.sy + y]; if (m) set(x, y, z, m); } }); };
  add('wheel', [54, 54, 16], [27, 27, 8], .25, set => { // two rims, eight spokes with cross ties and a bucket on every sixteenth
    for (let y = 0; y < 54; y++) for (let x = 0; x < 54; x++) { const dx = x - 26.5, dy = y - 26.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), off = n => Math.abs(((a / 6.2832 * n) % 1 + 1) % 1 - .5) * -1 + .5, arc = n => off(n) * 6.2832 / n * r;
      for (const z of [2, 3, 12, 13]) { const outer = z === 2 || z === 13; if (r < 4.4) set(x, y, z, M.WOODD); else if (r > 19.4 && r < 22.6) set(x, y, z, arc(16) < .7 ? M.IRON : outer && r > 21.6 ? M.WOODD : M.WOOD); else if (r < 20 && arc(8) < 1.3) set(x, y, z, M.WOOD); else if (outer && Math.abs(r - 12) < .7) set(x, y, z, M.WOODD); }
      if (r < 2.4) for (let z = 0; z < 16; z++) set(x, y, z, r < 1.3 ? M.IRON : M.WOODD);
      if (r > 18.4 && r < 26.6 && arc(16) < .75) for (let z = 3; z < 13; z++) set(x, y, z, z % 4 === 3 || r > 25.6 ? M.WOODD : M.WOOD); if (r > 18.4 && r < 19.4) for (let z = 3; z < 13; z++) set(x, y, z, M.WOODD); }
  });
  add('tile', [30, 30, 4], [15, 15, 2], .085, set => { // azulejo: rosette, vine lozenge and quarter flowers, framed in gold
    for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) { const u = Math.min(x, 29 - x), v = Math.min(y, 29 - y), e = Math.min(u, v), dx = x - 14.5, dy = y - 14.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), petal = 6.4 * (.62 + .38 * Math.abs(Math.cos(a * 2))), q = Math.hypot(u - 2, v - 2), lz = Math.abs(dx) + Math.abs(dy);
      const m = e < 2 ? M.GOLD : e === 2 ? M.AZB : r < 1.7 ? M.AZY : r < petal - 1.3 ? M.AZL : r < petal ? M.AZB : q < 3.2 ? M.AZY : q < 6.6 ? ((u + v) % 3 ? M.AZL : M.AZB) : q < 7.7 ? M.AZB : Math.abs(lz - 13.5) < .8 ? M.AZB : Math.abs(lz - 11) < .6 && Math.min(Math.abs(dx), Math.abs(dy)) > 1.5 ? M.AZL : (Math.abs(dx) < 1 || Math.abs(dy) < 1) && r > 7.5 && r < 11 ? M.AZY : M.AZW;
      for (let z = e < 2 ? 0 : 1; z < (e < 2 ? 4 : 3); z++) set(x, y, z, m); }
  });
  for (const [n, m] of [['cube', M.CLOTHW], ['cloud', M.CLOUD], ['foam', M.FOAM], ['smoke', M.SMOKE], ['wire', M.IRON], ['gold', M.GOLD], ['petal', M.BOUGAIN]]) add(n, [1, 1, 1], [.5, .5, .5], 1, set => set(0, 0, 0, m));
  // clouds: many small balls heaped on a flat base, tallest off-centre, so they read as fair-weather cumulus
  [[52, 22, 26, .4], [40, 26, 26, .56], [62, 17, 28, .3], [32, 17, 22, .5], [48, 24, 30, .64]].forEach(([w, h, d, c], v) => add('cloud' + v, [w, h, d], [w / 2, 0, d / 2], 1, set => {
    const b = []; let r = v * 971 + 13; const R = () => (r = (r * 1103 + 12345) % 65536) / 65536;
    const env = t => h * (.26 + .7 * Math.exp(-(((t - c) / .17) ** 2)) + .26 * Math.exp(-(((t - (c > .5 ? c - .32 : c + .34)) / .11) ** 2)));
    for (let i = 0; i < 52; i++) { const t = .1 + .8 * R(), s = i < 12 ? 4 + R() * 3 : 2.3 + R() * 2.2, y = Math.max(0, env(t) - s) * (i < 12 ? R() * .8 : .35 + R() * .65), k = 1 - y / h, e = 1 - Math.pow(Math.abs(t * 2 - 1), 3); b.push([t * w, y, d / 2 + (R() - .5) * (d - 2 * s - 2) * (.3 + .65 * k) * e, s]); }
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let f = 0; for (const [a, e, c2, s] of b) { const q = ((x - a) ** 2 + (y - e) ** 2 + (z - c2) ** 2) / (s * s); if (q < 1.8) f += (1 - q / 1.8) ** 2; } if (f > .24) set(x, y, z, M.CLOUD); }
  }));
  const wild = steps => { for (const n of steps) for (const t of [...wildTrees(n), ...wildHomes(n)]) add(t.name + '@' + n, t.size, t.o, t.s, t.fill); };
  return { cat, raw, boat, wild, done() { let n = 0; for (const p of parts) n += p.length; const d = new Uint32Array(n); let o = 0; for (const p of parts) { d.set(p, o); o += p.length; } return d; } };
}
