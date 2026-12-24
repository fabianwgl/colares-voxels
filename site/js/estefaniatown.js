// Buildings of Estefânia: the houses of the plan with their shops, the walls between them, and the places where a street ends.
import { M } from './materials.js';
import { K } from './sintracolors.js';
import { house } from './village.js';
import { kit } from './sintrakit.js';
import { MARKS, HOUSES, WALLS, ENDS, ROADS } from './estefaniaplan.js';

const { abs, max, min, hypot, floor, round, sin, cos, PI } = Math;

export function* buildEstefania(c) {
  const T = kit(c); let n = 0;
  walls(c); yield [.42, 'Building the avenue'];
  for (const h of MARKS) T.body(h.x, h.z, h.x + h.w, h.z + h.d, h.y, h.y + h.fl * 12, colour(h.wall));
  for (const h of HOUSES) { house(c, { ...h, wall: name(h.wall), trim: 'STONEF', pil: 1, frame: 'STONEF', gap: 7, roof: h.fl > 3 ? 'flat' : 'gz' }); if (++n % 8 === 0) yield [.42 + .2 * n / HOUSES.length, 'Building the avenue']; }
  ends(c, T);
}
// Colours have the name of the village or the one of sintracolors.js.
const colour = n => M[n] ?? K[n], name = n => n in M ? n : Object.keys(M).find(k => M[k] === K[n]);

// ---------- walls between the houses ----------
// Each line becomes a wall one voxel thick (the one of the garden two), so high that nobody jumps over it, measured from the higher side.
function walls(c) {
  const { I, inb, gh, gm, gf, gs, lock, set, curve } = c;
  for (const w of WALLS) {
    let p = w.p; if (w.along) { const r = curve(ROADS.find(r => r.n === w.along).p, .4); p = []; for (let k = 0; k + 1 < r.length; k++) { const [x, z] = r[k], [a, b] = r[k + 1], l = hypot(a - x, b - z) || 1, q = [x - (b - z) / l * w.off, z + (a - x) / l * w.off]; if (q[0] > w.x[0] && q[0] < w.x[1]) p.push(q); } }
    const seen = new Set(), cells = []; for (let k = 0; k + 1 < p.length; k++) { const [a, b] = p[k], [u, v] = p[k + 1], l = max(1, hypot(u - a, v - b) * 2); for (let s = 0; s <= l; s++) { const x = floor(a + (u - a) * s / l), z = floor(b + (v - b) * s / l); for (const [e, f] of cells.length && abs(x - cells.at(-1)[0]) + abs(z - cells.at(-1)[1]) > 1 ? [[cells.at(-1)[0], z], [x, z]] : [[x, z]]) if (inb(e, f) && !seen.has(I(e, f))) { seen.add(I(e, f)); cells.push([e, f]); } } }
    const base = cells.map(([x, z]) => { let g = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (inb(x + a, z + b) && lock[I(x + a, z + b)] && lock[I(x + a, z + b)] < 7) g = max(g, gh[I(x + a, z + b)]); return g || gh[I(x, z)]; }), m = w.k === 'white' || w.k === 'garden' ? M.WHITE : M.STONE;
    cells.forEach(([x, z], k) => { let y = 0; for (let j = max(0, k - 7); j <= min(cells.length - 1, k + 7); j++) y = max(y, base[j]); const i = I(x, z), g = gh[i], t = y + w.h; for (let v = min(g, y) - 3; v < t - 1; v++) set(x, v, z, m); set(x, t - 1, z, M.CAP); gh[i] = gf[i] = t; gm[i] = M.CAP; gs[i] = m; lock[i] = 7; });
  }
}

// ---------- where streets end ----------
// An iron gate, a street that is being repaired, or a van that unloads. The voxels stop the player, the small ones are what is seen.
function ends(c, T) {
  const { set, topOf, inb } = c;
  for (const [kind, x, z, r, half] of ENDS) {
    const ux = cos(r), uz = sin(r), y = c.gh[c.I(round(x), round(z))]; for (let s = -half; s <= half; s += .5) { const X = floor(x + ux * s), Z = floor(z + uz * s); if (!inb(X, Z)) continue; const g = c.gh[c.I(X, Z)]; for (let v = g; v < g + 7; v++) set(X, v, Z, M.IRON); c.lock[c.I(X, Z)] = 7; }
  }
}
