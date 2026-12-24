// The Volta machine and four empties for the game, drawn as models: the same shape as `add(name, size, o, s, fill)` in site/js/models.js, so a developer can take them over.
// This is the plan. What the game shows was built from it in site/js/volta.js, with more depth and a stronger word.
// One dot is 2.5 cm (a twelfth of a world voxel), a third of a small voxel of 7.5 cm. The body of the machine keeps to steps of three dots; only letters, sign, opening and screen are finer.
// x to the right, y up, the front looks to +z. Origin: middle of the foot for the empties, middle of the BACK for the machine, so that it can be put against a wall.
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'site', 'js');
export const { M, MATS } = await import(dir + '/materials.js'); const { words } = await import(dir + '/font.js');
// Two new colours; everything else is already in the material table. While drawing they get free numbers.
export const NEW = { VOLTA: ['#22bfd6', 'paint of the machine, gloss .25, jitter .03'], VOLTAD: ['#148ea3', 'its joints and shaded edges, gloss .15, jitter .03'] };
export const V = MATS.length, VD = V + 1; MATS.push({ name: 'VOLTA', hex: NEW.VOLTA[0], glow: 0, gloss: .25 }, { name: 'VOLTAD', hex: NEW.VOLTAD[0], glow: 0, gloss: .15 });
export const S = 1 / 12, { hypot } = Math;

// ---------- signs, each in a square of 21 dots: '#' cobalt, 'y' yellow, 'w' white, '.' nothing ----------
const frame = (put) => { for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const u = Math.min(x, 20 - x), v = Math.min(y, 20 - y), e = Math.min(u, v); put(x, y, e === 0 ? M.AZB : u < 3 && v < 3 && u + v < 4 ? M.AZY : M.AZW); } };
const art = (rows, x0, y0, put) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') put(x0 + i, y0 + rows.length - 1 - j, r[i] === 'y' ? M.AZY : r[i] === 'w' ? M.AZW : r[i] === 'l' ? M.AZL : M.AZB); });
const BOTTLE = ['.##.', '.##.', '.##.', '####', '####', 'llll', 'llll', '####', '####', '####'], COIN = ['.yyyy.', 'yy##yy', 'y#yyyy', 'y###yy', 'y#yyyy', 'yy##yy', '.yyyy.'];
export const SIGNS = {
  // A: the bottle goes down and comes back up as a coin. Reads without a word, and the arrow has corners and lies below, unlike the round one of the real sign.
  A: put => { frame(put); art(BOTTLE, 4, 9, put); art(COIN, 11, 11, put); art(['#.......#..', '#......###.', '#.....#####', '#.......#..', '#########..'], 5, 3, put); },
  // B: a bottle between two arrows that point in opposite directions
  B: put => { frame(put); art(BOTTLE, 8, 6, put); art(['..#..', '.###.', '#####', '..#..', '..#..', '..#..', '..#..', '..#..'], 2, 6, put); art(['..#..', '..#..', '..#..', '..#..', '..#..', '#####', '.###.', '..#..'], 14, 6, put); },
  // C: only a large bottle with a yellow band
  C: put => { frame(put); art(['..####..', '..####..', '...##...', '..####..', '.######.', '########', 'yyyyyyyy', 'yyyyyyyy', 'yyyyyyyy', '########', '#l####l#', '########', '#l####l#', '########', '.######.'], 6, 3, put); },
};
export const CHOSEN = 'A';

export const machine = (sign = CHOSEN) => ({ name: 'volta', size: [39, 66, 27], o: [19.5, 0, 0], s: S, fill(set, get, box) {
  const F = 26; // the first layer in front of the body
  box(1, 0, 1, 38, 2, 24, M.KERBK); box(0, 2, 0, 39, 66, F, V); // plinth 5 cm, body 97.5 x 160 x 65 cm
  box(0, 39, F - 1, 39, 40, F, M.KERBK); box(13, 2, F - 1, 14, 57, F, VD); for (const x of [0, 38]) box(x, 39, 0, x + 1, 40, F, VD); // the doors below, the head above
  box(0, 44, F - 1, 13, 57, F, M.IRON); box(14, 44, F - 1, 39, 57, F, M.EYE); // black band
  box(1, 30, F, 12, 32, F + 1, M.ZINC); box(16, 30, F, 38, 32, F + 1, M.ZINC); // handles
  // round opening, 21 cm wide, its middle 1.27 m above the ground
  for (let y = 45; y < 56; y++) for (let x = 18; x < 29; x++) { const r = hypot(x - 23, y - 50); if (r < 3.4) box(x, y, F - 8, x + 1, y + 1, F, 0); else { box(x, y, F - 8, x + 1, y + 1, F - 1, M.KERBK); if (r < 4.7) box(x, y, F - 1, x + 1, y + 1, F + 1, M.SLATE); } }
  box(19, 46, F - 9, 28, 55, F - 8, M.KERBK); for (let x = 21; x < 26; x++) set(x, 47, F - 6, M.CLOTHR); // a red light inside: it reads the bar code
  // screen, and the slot for the receipt below it
  box(29, 48, F - 1, 38, 54, F, M.CURTAIN); box(30, 50, F - 1, 32, 52, F, M.AZB); box(32, 49, F - 1, 37, 53, F, M.AZB); box(34, 49, F - 1, 35, 53, F, V); // a bottle that points to the opening, as one puts it in
  box(32, 45, F - 1, 37, 46, F, M.ZINC);
  words('VOLTA', (x, y) => set(5 + x, 58 + y, F - 1, M.IRON));
  for (let k = 0; k < 5; k++) box(16 + k * 4, 35, F - 1, 18 + k * 4, 37, F, M.AZW); // the row of small round notes
  SIGNS[sign]((x, y, m) => set(16 + x, 6 + y, F - 1, m));
  // both sides: a small bottle, a large one and a can, as on the real machine
  const pic = [[4, ['.##.', '.##.', '####', '#..#', '#..#', '####', '####', '#..#', '#..#', '####']], [10, ['..##..', '..##..', '.####.', '######', '#....#', '#....#', '######', '######', '#....#', '#....#', '#....#', '#....#', '######']], [18, ['.###.', '#####', '#...#', '#...#', '#...#', '#...#', '#####', '.###.']]];
  for (const [z, rows] of pic) rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { set(38, 24 + rows.length - 1 - j, F - 2 - z - i, M.IRON); set(0, 24 + rows.length - 1 - j, z + i, M.IRON); } });
} });

// ---------- empties: turned shapes, about 1.7 to 2 times as large as real ones, because real ones would be 6 dots of the screen ----------
const turned = (name, w, rows) => ({ name, size: [w, rows.length, w], o: [w / 2, 0, w / 2], s: S, fill(set) { rows.forEach(([r, m, spots], y) => { for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) { const d = hypot(x + .5 - w / 2, z + .5 - w / 2); if (d <= r) set(x, y, z, spots && (x + z & 3) === 0 ? spots : m); } }); } });
const n = (k, r, m, s) => Array.from({ length: k }, () => [r, m, s]);
export const EMPTIES = [
  { ...turned('eCan', 6, [...n(1, 2.6, M.ZINC), ...n(2, 3.2, M.TRAMR), ...n(2, 3.2, M.CLOTHW), ...n(3, 3.2, M.TRAMR), ...n(1, 2.6, M.ZINC)]), say: 'can 33 cl', real: '6.6 x 11.5 cm' },
  { ...turned('eSmall', 6, [...n(4, 3.2, M.TILEP), ...n(5, 3.2, M.AZB), ...n(2, 3.2, M.TILEP), ...n(1, 2.6, M.TILEP), ...n(2, 1.5, M.TILEP), ...n(2, 1.5, M.DBLUE)]), say: 'small water bottle 50 cl', real: '6.5 x 21.7 cm' },
  { ...turned('eSoft', 8, [...n(4, 4.2, M.TILEGR), ...n(1, 4.2, M.CLOTHR), ...n(6, 4.2, M.CLOTHY), ...n(1, 4.2, M.CLOTHR), ...n(1, 3.6, M.TILEGR), ...n(1, 2.6, M.TILEGR), ...n(2, 1.5, M.TILEGR), ...n(2, 2.3, M.CLOTHR)]), say: 'soft drink bottle 1 l', real: '8.0 x 25.9 cm' },
  { ...turned('eLarge', 8, [...n(2, 4.2, M.TILEP), ...n(1, 3.6, M.AZL), ...n(3, 4.2, M.TILEP), ...n(1, 3.6, M.AZL), ...n(2, 4.2, M.TILEP), ...n(5, 4.2, M.AZW), ...n(1, 4.2, M.AZB), ...n(1, 4.2, M.TILEP), ...n(1, 3.6, M.TILEP), ...n(1, 2.6, M.TILEP), ...n(3, 1.5, M.TILEP), ...n(2, 2.3, M.CLOTHB)]), say: 'large water bottle 1.5 l', real: '9.4 x 31.7 cm' },
];
// Turns a model into a small grid of its own.
export const bake = m => { const [X, Y, Z] = m.size, d = new Uint8Array(X * Y * Z), set = (x, y, z, v) => { if (x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z) d[(z * Y + y) * X + x] = v; }; m.fill(set, (x, y, z) => d[(z * Y + y) * X + x], (a, b, c, A, B, C, v) => { for (let z = c; z < C; z++) for (let y = b; y < B; y++) for (let x = a; x < A; x++) set(x, y, z, v); }); return { ...m, d }; };
