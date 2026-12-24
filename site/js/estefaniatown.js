// Buildings of Estefânia: the houses of the plan with their shops, the walls between them, and the places where a street ends.
import { M } from './materials.js';
import { E as K } from './estefaniacolors.js';
import { house } from './village.js';
import { kit } from './sintrakit.js';
import { townHouse } from './estefaniafronts.js';
import { buildMarks } from './estefaniamarks.js';
import { buildOpen } from './estefaniaopen.js';
import { MARKS, HOUSES, WALLS, ROADS } from './estefaniaplan.js';

const BUILT = [...MARKS, ...HOUSES], { abs, max, min, hypot, floor, round, sin, cos, PI } = Math;

export function* buildEstefania(c) {
  const T = kit(c); let n = 0;
  walls(c); yield [.42, 'Building the avenue'];
  yield* buildMarks(c, T);
  for (const h of HOUSES) { if (!townHouse(c, T, h)) house(c, { ...h, wall: name(h.wall), trim: 'STONEF', pil: 1, frame: 'STONEF', gap: 7, roof: h.fl > 3 ? 'flat' : 'gz' }); if (++n % 8 === 0) yield [.42 + .2 * n / HOUSES.length, 'Building the avenue']; }
  for (const [x, z, r, col] of [[340, 478, PI / 2, 'CLOTHW'], [312, 478, -PI / 2, 'CLOTHB'], [270, 494, 0, 'CLOTHR']]) c.props.push({ t: 'car', x, y: 66, z, r, c: col }); T.lamp(292, 66, 473); // Rua Gomes de Amorim behind the row
  yield* buildOpen(c, T); ends(c, T);
}
// Colours have the name of the village or the one of estefaniacolors.js.
const name = n => n in M ? n : Object.keys(M).find(k => M[k] === K[n]);

// ---------- walls between the houses ----------
// Each line becomes a wall one voxel thick (the one of the garden two), so high that nobody jumps over it, measured from the higher side.
function walls(c) {
  const { I, inb, gh, gm, gf, gs, lock, set, curve } = c;
  for (const w of WALLS) {
    let p = w.p; if (w.along) { const r = curve(ROADS.find(r => r.n === w.along).p, .4); p = []; for (let k = 0; k + 1 < r.length; k++) { const [x, z] = r[k], [a, b] = r[k + 1], l = hypot(a - x, b - z) || 1, q = [x - (b - z) / l * w.off, z + (a - x) / l * w.off]; if (q[0] > w.x[0] && q[0] < w.x[1]) p.push(q); } }
    const seen = new Set(), cells = []; for (let k = 0; k + 1 < p.length; k++) { const [a, b] = p[k], [u, v] = p[k + 1], l = max(1, hypot(u - a, v - b) * 2); for (let s = 0; s <= l; s++) { const x = floor(a + (u - a) * s / l), z = floor(b + (v - b) * s / l); for (const [e, f] of cells.length && abs(x - cells.at(-1)[0]) + abs(z - cells.at(-1)[1]) > 1 ? [[cells.at(-1)[0], z], [x, z]] : [[x, z]]) if (inb(e, f) && !seen.has(I(e, f))) { seen.add(I(e, f)); cells.push([e, f]); } } }
    const base = cells.map(([x, z]) => { let g = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (inb(x + a, z + b) && lock[I(x + a, z + b)] && lock[I(x + a, z + b)] < 7) g = max(g, gh[I(x + a, z + b)]); for (const h of BUILT) if (x > h.x - 6 && x < h.x + h.w + 5 && z > h.z - 6 && z < h.z + h.d + 5) g = max(g, h.y); return g || gh[I(x, z)]; }), m = w.k === 'white' || w.k === 'garden' ? M.WHITE : M.STONE;
    cells.forEach(([x, z], k) => { let y = 0; for (let j = max(0, k - 7); j <= min(cells.length - 1, k + 7); j++) y = max(y, base[j]); const i = I(x, z), g = gh[i], t = y + w.h; for (let v = min(g, y) - 3; v < t - 1; v++) set(x, v, z, m); set(x, t - 1, z, M.CAP); gh[i] = gf[i] = t; gm[i] = M.CAP; gs[i] = m; lock[i] = 7; });
  }
}

// ---------- where streets end ----------
// An iron gate, a street that is being repaired, or a van that unloads across the lane. The voxels stop the player, the small ones are what is seen.
function ends(c, T) {
  const { set, inb, gh, lock, I } = c, f = c.fine;
  for (const [kind, x, z, r, half] of c.ends) {
    const ux = cos(r), uz = sin(r), deep = kind === 'van' ? 7 : 1, cells = new Map(); let y = 0, low = 999;
    for (let s = -half - 3; s <= half + 3; s += .5) for (const k of [-3, 0, 3]) { const X = floor(x + ux * s - uz * k), Z = floor(z + uz * s + ux * k); if (inb(X, Z) && lock[I(X, Z)] < 4) { y = max(y, gh[I(X, Z)]); low = min(low, gh[I(X, Z)]); } }
    for (let s = -half; s <= half; s += .5) for (let k = deep >> 1; k >= -(deep >> 1); k--) { const X = floor(x + ux * s - uz * k), Z = floor(z + uz * s + ux * k); if (inb(X, Z)) cells.set(I(X, Z), [X, Z, gh[I(X, Z)]]); }
    for (const [X, Z, g] of cells.values()) { for (let v = g; v < y + 7; v++) set(X, v, Z, M.IRON); lock[I(X, Z)] = 7; }
    T.late(() => {
      for (const [X, Z, g] of cells.values()) f.wipe(X, g, Z, X + 1, y + 7, Z + 1);
      const at = s => { const X = floor(x + ux * s), Z = floor(z + uz * s); return inb(X, Z) ? c.topOf(X, Z) : y; }, p = (s, v, m, w = 1, h = 1) => { const X = round((x + ux * s) * 4), Z = round((z + uz * s) * 4); f.box(X, v, Z, X + w, v + h, Z + w, m); };
      const foot = s => (cells.get(I(floor(x + ux * s), floor(z + uz * s)))?.[2] ?? y) * 4;
      if (kind === 'iron') {
        for (let s = -half; s <= half; s += .25) { const g = foot(s), top = y * 4 + 22 + round(5 * cos(s / half * PI / 2)); if (round(s * 4) % 3 === 0) p(s, g, M.IRON, 1, top - g); for (const v of [y * 4 + 3, y * 4 + 13, top - 3]) p(s, v, M.IRON); }
        for (const s of [-half - .5, half + .5]) { const X = x + ux * s, Z = z + uz * s; T.turned(X, Z, y - 3, y + 8, () => 1.1, M.WHITE, 'square'); T.turned(X, Z, y + 8, y + 8.75, () => 1.4, K.GRAN1, 'square'); T.turned(X, Z, y + 8.75, y + 10, t => 1 - t * .9, K.GRAN1, 'square'); }
      } else if (kind === 'works') { // the fence of a building site, with red and white boards on it
        for (let s = -half; s <= half; s += .25) { const u = round((s + half) * 4), g = foot(s), post = u % 44 < 1 || s >= half - .25; if (post) p(s, g, M.ZINC, 2, 27); else { for (let v = 2; v < 26; v += 6) p(s, g + v, M.ZINC); if (u % 4 === 0) p(s, g + 2, M.ZINC, 1, 24); } p(s, g + 25, M.ZINC); if (u % 44 > 3 && u % 44 < 41) for (let v = 0; v < 5; v++) p(s, g + 13 + v, (u + v >> 2) & 1 ? M.CLOTHR : M.CLOTHW); if (u % 44 === 0) { const X = round((x + ux * s) * 4), Z = round((z + uz * s) * 4); f.box(X - 3, g, Z - 3, X + 4, g + 3, Z + 4, K.GRAN2); } } // the foot is only drawn: as a step it would lead over the fence
      } else van(f, x, y, z, ux, uz, half);
    });
  }
}
// A small delivery van, 2 m high, standing across the street. It is as long as the street is wide.
function van(f, x, y, z, ux, uz, half) {
  const L = round(half * 8), T = 26, Y = y * 4, box = (l0, v0, t0, l1, v1, t1, m) => { const X = round((x - ux * half + uz * 3) * 4), Z = round((z - uz * half - ux * 3) * 4), a = [X + ux * l0 - uz * t0, Z + uz * l0 + ux * t0], b = [X + ux * l1 - uz * t1, Z + uz * l1 + ux * t1]; f.box(round(min(a[0], b[0])), Y + v0, round(min(a[1], b[1])), round(max(a[0], b[0])), Y + v1, round(max(a[1], b[1])), m); }, B = M.WHITE, cab = 15;
  box(1, 4, 0, L - 1, 14, T, B); box(1, 14, 1, L - 5, 26, T - 1, B); box(2, 26, 2, L - 7, 27, T - 2, B); for (let k = 0; k < 8; k++) box(L - 6 + (k >> 1), 14, 1, L - 5 + (7 - k >> 1), 15 + 7 - k, T - 1, B);
  for (const t of [0, T - 1]) { box(L - cab, 15, t, L - 7, 23, t + 1, M.EYE); box(L - cab - 1, 5, t, L - cab, 24, t + 1, K.PLASTG); box(2, 9, t, L - cab - 1, 11, t + 1, M.DBLUE); for (const l of [5, L - 13]) { box(l, 0, t ? T - 4 : 0, l + 8, 7, t ? T : 4, M.EYE); box(l + 2, 2, t ? T - 1 : 0, l + 6, 5, t ? T : 1, M.ZINC); } }
  box(L - 5, 15, 3, L - 4, 23, T - 3, M.EYE); box(0, 6, 1, 1, 9, 5, M.DRED); box(0, 6, T - 5, 1, 9, T - 1, M.DRED); box(L - 1, 8, 2, L, 11, 6, M.CLOTHW); box(L - 1, 8, T - 6, L, 11, T - 2, M.CLOTHW); box(0, 3, 0, 1, 5, T, K.GRAN3); box(L - 1, 3, 0, L, 5, T, K.GRAN3); box(0, 14, 3, 1, 23, T - 3, M.EYE);
}
