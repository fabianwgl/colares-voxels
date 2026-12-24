// The Volta machine, which gives money back for empty bottles and cans, and the empties that lie around. For every place on foot: models, spots and the few questions a chapter asks about them.
// Size, colours and spots were studied from photos of the real machines, see tools/volta-guide. Word and sign are our own, the real logo is not ours to use.
import { mk } from './matrix.js';
import { M } from './materials.js';
import { words } from './font.js';
import { slope } from './player.js';

const { sin, cos, PI, hypot, abs, floor, min, max } = Math, S = 1 / 12; // one dot is 2.5 cm, a third of a small voxel of 7.5 cm
// Until one can collect and return something, only the test link (?dev) shows them. This is stricter than DEV in main.js: a local game without ?dev is what a normal player gets. The checks without a browser always see them.
export const SHOWN = typeof location === 'undefined' || /[?&]dev\b/.test(location.search);

// ---------- where they are ----------
// Machine: the middle of its back at the wall, r turns the front, 0 looks south. Empties: k is the kind, r the way they point, up: stands instead of lying.
export const SPOTS = {
  azenhas: {
    machine: { x: 410.5, y: 81, z: 321, r: 0 },
    empties: [
      { k: 'can', x: 251.5, y: 25, z: 430.5, r: .7 }, { k: 'small', x: 221.5, y: 25, z: 419.5, r: 2.2 }, { k: 'soft', x: 271.5, y: 38, z: 408.5, r: 0, up: 1 }, { k: 'large', x: 306.5, y: 38, z: 401.5, r: 1.1 }, { k: 'small', x: 249.5, y: 46, z: 374.5, r: 0, up: 1 },
      { k: 'can', x: 434.5, y: 64, z: 429.5, r: 2.6 }, { k: 'large', x: 253.5, y: 79, z: 326.5, r: 0, up: 1 }, { k: 'soft', x: 306.5, y: 79, z: 326.5, r: -.5 }, { k: 'can', x: 418.5, y: 81, z: 326.5, r: 0, up: 1 }, { k: 'small', x: 462.5, y: 86, z: 386.5, r: -1 },
    ],
  },
};
// What the machine adds to a world: the thing itself, and a little light in front of its screen after dark.
export function install(world, at = SPOTS.azenhas.machine) { if (!SHOWN) return world; const [x, , z] = ahead(at, 2.6); world.props.push({ t: 'model', n: 'volta', ...at }); world.lamps.push([x - .5, at.y + 3.6, z - .5, 1.2]); return world; }
const ahead = (m, d) => [m.x + sin(m.r) * d, m.y, m.z + cos(m.r) * d];
// Where one stands to use it, as [x, y, z, yaw], and whether somebody at p is close enough and in front.
export const stand = m => [...ahead(m, 4.2), m.r + PI];
export const before = (m, p) => { const dx = p[0] - m.x, dz = p[2] - m.z, side = dx * cos(m.r) - dz * sin(m.r), out = dx * sin(m.r) + dz * cos(m.r); return abs(side) < 3 && out > 2 && out < 7 && abs(p[1] - m.y) < 3; };
// The machine is a model without voxels, so stampProps in player.js asks here which cells of the grid it fills. Two of depth and three of width: the round shoulders of the walker keep clear of the rest.
export function body(m, put) { const X = floor(m.x), Z = floor(m.z); for (let x = X - 3; x <= X + 3; x++) for (let z = Z - 3; z <= Z + 3; z++) { const a = (x + .5 - m.x) * cos(m.r) - (z + .5 - m.z) * sin(m.r), b = (x + .5 - m.x) * sin(m.r) + (z + .5 - m.z) * cos(m.r); if (a > -1.7 && a < 1.7 && b > 0 && b < 2.3) for (let y = 0; y < 6; y++) put(x, m.y + y, z); } }

// ---------- models ----------
const art = (rows, put, ink) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (ink[r[i]]) put(i, rows.length - 1 - j, ink[r[i]]); });
const SMALL = ['.##.', '.##.', '####', '#..#', '#..#', '####', '####', '#..#', '#..#', '####'], LARGE = ['..##..', '..##..', '.####.', '######', '#....#', '#....#', '######', '######', '#....#', '#....#', '#....#', '#....#', '######'], CAN = ['.###.', '#####', '#...#', '#...#', '#...#', '#...#', '#####', '.###.'];
// The sign, 21 dots wide: a bottle goes down and comes back up as a coin.
const SIGN = ['bbbbbbbbbbbbbbbbbbbbb', 'byyywwwwwwwwwwwwwyyyb', 'byywwwwwwwwwwwwwwwyyb', 'bywwwbbwwwwwwwwwwwwyb', 'bwwwwbbwwwwwyyyyywwwb', 'bwwwbbbbwwwyybbbyywwb', 'bwwbbbbbbwwybyyyyywwb', 'bwwbbbbbbwwybbbyyywwb', 'bwwllllllwwybyyyyywwb', 'bwwllllllwwyybbbyywwb', 'bwwbbbbbbwwwyyyyywwwb', 'bwwbbbbbbwwwwwwwwwwwb', 'bwwbbbbbbwwwwwbwwwwwb', 'bwwwwwwwwwwwwbbbwwwwb', 'bwwwwbbwwwwwbbbbbwwwb', 'bwwwwbbwwwwwwwbbwwwwb', 'bwwwwbbwwwwwwwbbwwwwb', 'bywwwbbbbbbbbbbbwwwyb', 'byywwbbbbbbbbbbbwwyyb', 'byyywwwwwwwwwwwwwyyyb', 'bbbbbbbbbbbbbbbbbbbbb'];
function machine(add) {
  const F = 26, V = M.VOLTA, J = M.VOLTAD; // F: the front of the body. Doors and head end at F, what lies deeper is cut into them, what stands out lies in front
  add('volta', [39, 66, 29], [19.5, 0, 0], S, (set, get, box) => {
    for (const x of [2, 34]) for (const z of [2, F - 5]) box(x, 0, z, x + 3, 1, z + 3, M.SLATE); box(2, 1, 1, 37, 3, F - 2, M.KERBK); // feet, and a dark base that lies further in
    box(0, 3, 0, 39, 66, F, V); for (let y = 3; y < 66; y++) for (const x of [0, 38]) set(x, y, F - 1, 0); for (let x = 0; x < 39; x++) set(x, 65, F - 1, 0); for (let z = 0; z < F; z++) for (const x of [0, 38]) set(x, 65, z, 0); // a body with rounded edges
    box(13, 3, F - 1, 14, 57, F, 0); box(13, 3, F - 2, 14, 57, F - 1, J); box(13, 65, 0, 14, 66, F - 1, J); // the upright joint stops below the word and goes on over the top
    box(0, 39, F - 2, 39, 40, F, 0); box(1, 39, F - 3, 38, 40, F - 2, M.KERBK); for (const x of [0, 38]) box(x, 39, 1, x + 1, 40, F - 1, J); // the gap between doors and head
    // what a year at the street does: worn edges, here and there down to the metal, and dust that climbs from the ground
    const h = (x, y, z) => { let v = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
    for (let y = 3; y < 66; y++) for (let z = 0; z < F; z++) for (let x = 0; x < 39; x++) { if (get(x, y, z) !== V || x > 0 && x < 38 && z < F - 1 && y < 65) continue; const edge = (x < 2 || x > 36) && z > F - 3 || y > 63 && z > F - 3, run = h(x, y >> 2, z >> 2), r = h(x, y, z); if (edge && run < .22) set(x, y, z, r < .2 ? M.ZINC : J); else if (y < 10 && r < (10 - y) * (10 - y) * .011) set(x, y, z, M.SAGE); }
    for (const [a, b] of [[1, 13], [14, 38]]) { box(a, 3, F - 1, b, 4, F, J); box(a, 40, F - 1, b, 41, F, J); } // shaded lower edges
    box(1, 44, F - 1, 13, 57, F, M.IRON); box(14, 44, F - 1, 38, 57, F, M.IRON); box(15, 45, F - 1, 37, 56, F, 0); box(15, 45, F - 2, 37, 56, F - 1, M.EYE); // left a dull panel, right black glass in a frame
    box(4, 47, F, 10, 54, F + 1, M.SLATE); box(5, 50, F, 9, 53, F + 1, M.EYE); box(5, 48, F, 9, 49, F + 1, M.ZINC); // a small reader for cards
    // the round opening: a thick ring around a deep dark tube, and low in it the small red light that reads the bar code
    for (let y = 45; y < 56; y++) for (let x = 16; x < 28; x++) { const r = hypot(x - 21.5, y - 50.5); if (r > 5.3) continue; box(x, y, F - 18, x + 1, y + 1, F, M.KERBK); if (r < 3.9) box(x, y, F - 17, x + 1, y + 1, F, 0); else box(x, y, F - 1, x + 1, y + 1, F + (r < 4.8 ? 2 : 1), M.SLATE); } box(21, 47, F - 4, 23, 48, F - 3, M.CLOTHR);
    // the screen: a bottle that points to the opening, and below it the slot with the end of a receipt
    box(28, 48, F - 1, 37, 56, F, M.KERBK); box(29, 49, F - 1, 37, 55, F, M.SCREEN); box(28, 48, F - 1, 29, 56, F, M.KERBK); art(['..bvvb', 'bbbvvb', 'bbbvvb', '..bvvb'], (x, y, m) => set(30 + x, 50 + y, F - 1, m), { b: M.AZB, v: V });
    box(30, 45, F - 1, 37, 47, F, M.ZINC); box(31, 46, F - 1, 36, 47, F, M.EYE); box(32, 45, F, 35, 47, F + 1, M.AZW);
    words('VOLTA', (x, y) => { const k = floor(x / 6), u = 3 + k * 7 + x - k * 6; for (const d of [0, 1]) set(u + d, 58 + y, F - 1, M.IRON); }); // the letters of the game, drawn twice as strong
    for (let k = 0; k < 5; k++) { const x = 17 + k * 4; box(x, 34, F - 1, x + 3, 37, F, M.AZW); set(x + 1, 35, F - 1, [M.AZB, M.IRON, M.AZB, M.IRON, M.AZB][k]); } // small round notes
    for (const [a, b] of [[2, 12], [16, 37]]) { box(a, 30, F + 1, b, 32, F + 2, M.ZINC); for (const x of [a, b - 1]) box(x, 30, F - 1, x + 1, 32, F + 1, M.SLATE); } // handles stand away from the doors
    box(34, 41, F, 36, 43, F + 1, M.ZINC); set(35, 41, F, M.EYE); // the lock of the head
    art(SIGN, (x, y, m) => { set(16 + x, 6 + y, F, m); }, { b: M.AZB, y: M.AZY, w: M.AZW, l: M.AZL }); // a glazed tile on the door
    art(LARGE, (x, y, m) => set(4 + x, 10 + y, F - 1, m), { '#': M.IRON });
    for (const [z, rows] of [[4, SMALL], [10, LARGE], [18, CAN]]) art(rows, (i, y, m) => { set(38, 24 + y, F - 2 - z - i, m); set(0, 24 + y, z + i, m); }, { '#': M.IRON }); // both sides: a small bottle, a large one and a can
    for (let y = 7; y < 16; y += 2) for (const x of [0, 38]) box(x, y, 4, x + 1, y + 1, 12, M.KERBK); // air for the press inside
    for (let x = 18; x < 34; x += 2) box(x, 65, 3, x + 1, 66, 9, J); // vents on top
  });
}
// Empties are turned shapes, two to three times as large as real ones, or nobody would find them from the far camera: the smaller the thing, the more. First how much larger than its dots, then the width, then rows from the foot upwards: how many, radius, material.
const KINDS = {
  can: [1.4, 6, [1, 2.6, 'ZINC'], [2, 3.2, 'TRAMR'], [2, 3.2, 'CLOTHW'], [3, 3.2, 'TRAMR'], [1, 2.6, 'ZINC']],
  small: [1.2, 6, [1, 2.6, 'TILEP'], [3, 3.2, 'TILEP'], [5, 3.2, 'AZB'], [2, 3.2, 'TILEP'], [1, 2.6, 'TILEP'], [2, 1.5, 'TILEP'], [2, 1.5, 'AZB']],
  soft: [1.25, 8, [1, 3.6, 'TILEGR'], [3, 4.2, 'TILEGR'], [1, 4.2, 'CLOTHR'], [6, 4.2, 'CLOTHY'], [1, 4.2, 'CLOTHR'], [1, 3.6, 'TILEGR'], [1, 2.6, 'TILEGR'], [2, 1.5, 'TILEGR'], [2, 2.3, 'CLOTHR']],
  large: [1.1, 8, [2, 4.2, 'TILEP'], [1, 3.6, 'AZL'], [3, 4.2, 'TILEP'], [1, 3.6, 'AZL'], [2, 4.2, 'TILEP'], [5, 4.2, 'AZW'], [1, 4.2, 'AZB'], [1, 4.2, 'TILEP'], [1, 3.6, 'TILEP'], [1, 2.6, 'TILEP'], [3, 1.5, 'TILEP'], [2, 2.3, 'CLOTHB']],
};
const high = k => KINDS[k].slice(2).reduce((n, r) => n + r[0], 0);
export function voltaModels(add) {
  machine(add); for (const [k, [, w, ...rows]] of Object.entries(KINDS)) add('e' + k, [w, high(k), w], [w / 2, 0, w / 2], S, set => { let y = 0; for (const [n, r, m] of rows) for (let i = 0; i < n; i++, y++) for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) if (hypot(x + .5 - w / 2, z + .5 - w / 2) <= r) set(x, y, z, M[m]); });
  add('glint', [7, 7, 1], [3.5, 3.5, .5], 1 / 7, set => { for (let k = 0; k < 7; k++) { set(3, k, 0, M.SCREEN); set(k, 3, 0, M.SCREEN); } for (const x of [2, 4]) for (const y of [2, 4]) set(x, y, 0, M.SCREEN); });
}

// ---------- the empties of one place ----------
export class Empties {
  constructor(world, l = SPOTS.azenhas.empties) {
    this.l = !SHOWN ? [] : l.map((e, i) => { const s = KINDS[e.k][0], w = KINDS[e.k][1] * S * s, h = high(e.k) * S * s, y = e.y + slope(world, e.x, e.y, e.z); // lying ones rest on their side, with their middle on the spot
      return { ...e, i, got: false, top: y + (e.up ? h : w), at: e.up ? mk(e.x, y, e.z, e.r, s) : mk(e.x - sin(e.r) * h / 2, y + w / 2, e.z - cos(e.r) * h / 2, e.r, s, PI / 2) }; });
  }
  // The nearest one that is still there within `reach` of p, or nothing. take() removes it from the world and gives its kind back.
  near(p, reach = 2.6) { let best = null, d = reach; for (const e of this.l) { const q = e.got ? 1e9 : hypot(p[0] - e.x, p[1] - e.y, p[2] - e.z); if (q < d) { d = q; best = e; } } return best; }
  take(e) { e.got = true; return e.k; }
  // Every four seconds a short white glint for whoever is within fifteen metres.
  draw(b, near, t, p, eye) { for (const e of this.l) if (!e.got && near(e.x, e.z, 260)) { b.put('e' + e.k, e.at); const a = (t / 4 + e.i * .37) % 1 * 4 / .45; if (a < 1 && hypot(p[0] - e.x, p[1] - e.y, p[2] - e.z) < 48) { const s = sin(a * PI), dx = eye[0] - e.x, dy = eye[1] - e.top, dz = eye[2] - e.z, l = hypot(dx, dy, dz) || 1; b.put('glint', mk(e.x + dx / l * .7, e.top + dy / l * .7, e.z + dz / l * .7, Math.atan2(dx, dz), 1.5 * s, -Math.asin(dy / l), a * .8), null, 1.45, false); } } } // the glow stays below 1.5: from there on the shader draws a cloud, dark
}
