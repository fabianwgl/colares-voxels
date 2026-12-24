// The Volta machine, which gives money back for empty bottles and cans, and the empties that lie around. For every place on foot: models, spots and the few questions a chapter asks about them.
// Size, colours and spots were studied from photos of the real machines, see tools/volta-guide. Word and sign are our own, the real logo is not ours to use.
import { mk } from './matrix.js';
import { M } from './materials.js';
import { words } from './font.js';
import { slope } from './player.js';
import { OPEN } from './purse.js';

const { sin, cos, PI, hypot, abs, floor, min, max } = Math, S = 1 / 12, B = 1 / 11; // one dot of an empty is 2.5 cm, a third of a small voxel of 7.5 cm. Those of the machine are a little larger: it is six whole voxels high, so whoever jumps on its roof stands on it and not above it

// ---------- where they are ----------
// Machine: the middle of its back at the wall, r turns the front, 0 looks south. Empties: k is the kind, r the way they point, up: stands instead of lying.
export const SPOTS = {
  azenhas: {
    machine: { x: 410.5, y: 81, z: 321, r: 0 },
    empties: [
      { k: 'can', x: 251.5, y: 25, z: 430.5, r: .7 }, { k: 'small', x: 212.5, y: 25, z: 418.5, r: 2.2 }, { k: 'soft', x: 272.5, y: 38, z: 409.5, r: 0, up: 1 }, { k: 'large', x: 306.5, y: 38, z: 399.5, r: 1.1 }, { k: 'small', x: 249.5, y: 46, z: 374.5, r: 0, up: 1 },
      { k: 'can', x: 434.5, y: 64, z: 429.5, r: 2.6 }, { k: 'large', x: 253.5, y: 79, z: 326.5, r: 0, up: 1 }, { k: 'soft', x: 306.5, y: 79, z: 326.5, r: -.5 }, { k: 'can', x: 418.5, y: 81, z: 326.5, r: 0, up: 1 }, { k: 'small', x: 462.5, y: 86, z: 386.5, r: -1 },
    ],
  },
  sintra: { // at the square of the old town, between its lamp and a brown door. That a machine stands there is a wish of the game: the real ones are in and beside supermarkets
    machine: { x: 170, y: 92, z: 411.75, r: -PI / 2 }, fare: { x: 139, y: 67, z: 75.5, r: -PI / 2 }, // the board with the price of the train stands beside Sr. Abel, in front of the station
    empties: [
      { k: 'small', x: 155.5, y: 88, z: 510.5, r: 0, up: 1 }, { k: 'can', x: 122.5, y: 92, z: 423.5, r: .9 }, { k: 'soft', x: 240.5, y: 88, z: 350.5, r: -.6 }, { k: 'large', x: 350.5, y: 86, z: 236.5, r: 0, up: 1 }, { k: 'can', x: 103.5, y: 60, z: 152.5, r: 0, up: 1 }, { k: 'small', x: 122.5, y: 67, z: 79.5, r: 1.9 },
    ],
  },
};
// What a place gets: the machine, a little light in front of its screen after dark, and the board with the price where no other sign carries it.
export function install(world, place = 'azenhas') { if (!OPEN) return world; const { machine: at, fare } = SPOTS[place], [x, , z] = ahead(at, 2.6); world.props.push({ t: 'model', n: 'volta', ...at }); if (fare) world.props.push({ t: 'model', n: 'lisboa', ...fare }); world.lamps.push([x - .5, at.y + 3.6, z - .5, 1.2]); return world; }
const ahead = (m, d) => [m.x + sin(m.r) * d, m.y, m.z + cos(m.r) * d];
// Where one stands to use it, as [x, y, z, yaw], and whether somebody at p is close enough and in front.
export const stand = m => [...ahead(m, 4.2), m.r + PI];
export const before = (m, p) => { const dx = p[0] - m.x, dz = p[2] - m.z, side = dx * cos(m.r) - dz * sin(m.r), out = dx * sin(m.r) + dz * cos(m.r); return abs(side) < 3 && out > 2 && out < 7 && abs(p[1] - m.y) < 3; };
// The middle of its round opening, where the empties go in.
export const mouth = m => [m.x + .23 * cos(m.r) + 2.3 * sin(m.r), m.y + 4.64, m.z - .23 * sin(m.r) + 2.3 * cos(m.r)];
// Machine and board are models without voxels, so stampProps in player.js asks here which cells of the grid they fill. Two of depth and three of width for the machine: the round shoulders of the walker keep clear of the rest.
export function body(m, put) { const big = m.n !== 'lisboa', [half, from, to, high] = big ? [1.7, 0, 2.3, 6] : [2.4, -.6, .6, 4], X = floor(m.x), Z = floor(m.z); for (let x = X - 3; x <= X + 3; x++) for (let z = Z - 3; z <= Z + 3; z++) { const a = (x + .5 - m.x) * cos(m.r) - (z + .5 - m.z) * sin(m.r), b = (x + .5 - m.x) * sin(m.r) + (z + .5 - m.z) * cos(m.r); if (a > -half && a < half && b > from && b < to) for (let y = 0; y < high; y++) put(x, m.y + y, z); } }

// ---------- models ----------
const art = (rows, put, ink) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (ink[r[i]]) put(i, rows.length - 1 - j, ink[r[i]]); });
const SMALL = ['.##.', '.##.', '####', '#..#', '#..#', '####', '####', '#..#', '#..#', '####'], LARGE = ['..##..', '..##..', '.####.', '######', '#....#', '#....#', '######', '######', '#....#', '#....#', '#....#', '#....#', '######'], CAN = ['.###.', '#####', '#...#', '#...#', '#...#', '#...#', '#####', '.###.'];
// The sign, 21 dots wide: a bottle goes down and comes back up as a coin.
const SIGN = ['bbbbbbbbbbbbbbbbbbbbb', 'byyywwwwwwwwwwwwwyyyb', 'byywwwwwwwwwwwwwwwyyb', 'bywwwbbwwwwwwwwwwwwyb', 'bwwwwbbwwwwwyyyyywwwb', 'bwwwbbbbwwwyybbbyywwb', 'bwwbbbbbbwwybyyyyywwb', 'bwwbbbbbbwwybbbyyywwb', 'bwwllllllwwybyyyyywwb', 'bwwllllllwwyybbbyywwb', 'bwwbbbbbbwwwyyyyywwwb', 'bwwbbbbbbwwwwwwwwwwwb', 'bwwbbbbbbwwwwwbwwwwwb', 'bwwwwwwwwwwwwbbbwwwwb', 'bwwwwbbwwwwwbbbbbwwwb', 'bwwwwbbwwwwwwwbbwwwwb', 'bwwwwbbwwwwwwwbbwwwwb', 'bywwwbbbbbbbbbbbwwwyb', 'byywwbbbbbbbbbbbwwyyb', 'byyywwwwwwwwwwwwwyyyb', 'bbbbbbbbbbbbbbbbbbbbb'];
function machine(add) {
  const F = 26, V = M.VOLTA, J = M.VOLTAD; // F: the front of the body. Doors and head end at F, what lies deeper is cut into them, what stands out lies in front
  add('volta', [39, 66, 29], [19.5, 0, 0], B, (set, get, box) => {
    for (const x of [2, 34]) for (const z of [2, F - 5]) box(x, 0, z, x + 3, 1, z + 3, M.SLATE); box(2, 1, 1, 37, 3, F - 2, M.KERBK); // feet, and a dark base that lies further in
    box(0, 3, 0, 39, 66, F, V); for (let y = 3; y < 66; y++) for (const x of [0, 38]) set(x, y, F - 1, 0); for (let x = 0; x < 39; x++) set(x, 65, F - 1, 0); for (let z = 0; z < F; z++) for (const x of [0, 38]) set(x, 65, z, 0); // a body with rounded edges
    box(13, 3, F - 1, 14, 57, F, 0); box(13, 3, F - 2, 14, 57, F - 1, J); box(13, 65, 0, 14, 66, F - 1, J); // the upright joint stops below the word and goes on over the top
    box(0, 39, F - 2, 39, 40, F, 0); box(1, 39, F - 3, 38, 40, F - 2, M.KERBK); for (const x of [0, 38]) box(x, 39, 1, x + 1, 40, F - 1, J); // the gap between doors and head
    // what a year at the street does: worn edges, here and there down to the metal, and dust that climbs from the ground
    const h = (x, y, z) => { let v = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683); v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
    for (let y = 3; y < 66; y++) for (let z = 0; z < F; z++) for (let x = 0; x < 39; x++) { if (get(x, y, z) !== V || x > 0 && x < 38 && z < F - 1 && y < 65) continue; const edge = (x < 2 || x > 36) && z > F - 3 || y > 64 && z > F - 4, run = h(x, y >> 2, z >> 2), r = h(x, y, z); if (edge && run < .22) set(x, y, z, r < .2 ? M.ZINC : J); else if (y < 10 && r < (10 - y) * (10 - y) * .011) set(x, y, z, M.SAGE); }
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
// Empties are turned shapes, about three times as large as real ones, or nobody would find them from the far camera and on a phone: the smaller the thing, the more, but the can stays the smallest. First how much larger than its dots, then the width, then rows from the foot upwards: how many, radius, material.
const KINDS = {
  can: [1.75, 6, [1, 2.6, 'ZINC'], [2, 3.2, 'TRAMR'], [2, 3.2, 'CLOTHW'], [3, 3.2, 'TRAMR'], [1, 2.6, 'ZINC']],
  small: [1.5, 6, [1, 2.6, 'TILEP'], [3, 3.2, 'TILEP'], [5, 3.2, 'AZB'], [2, 3.2, 'TILEP'], [1, 2.6, 'TILEP'], [2, 1.5, 'TILEP'], [2, 1.5, 'AZB']],
  soft: [1.5625, 8, [1, 3.6, 'TILEGR'], [3, 4.2, 'TILEGR'], [1, 4.2, 'CLOTHR'], [6, 4.2, 'CLOTHY'], [1, 4.2, 'CLOTHR'], [1, 3.6, 'TILEGR'], [1, 2.6, 'TILEGR'], [2, 1.5, 'TILEGR'], [2, 2.3, 'CLOTHR']],
  large: [1.375, 8, [2, 4.2, 'TILEP'], [1, 3.6, 'AZL'], [3, 4.2, 'TILEP'], [1, 3.6, 'AZL'], [2, 4.2, 'TILEP'], [5, 4.2, 'AZW'], [1, 4.2, 'AZB'], [1, 4.2, 'TILEP'], [1, 3.6, 'TILEP'], [1, 2.6, 'TILEP'], [3, 1.5, 'TILEP'], [2, 2.3, 'CLOTHB']],
};
const high = k => KINDS[k].slice(2).reduce((n, r) => n + r[0], 0);
// What the board under PARAGEM says: where the tram goes, and what that costs.
const PRICE = ['#####.....###...###......###', '#........#...#.#...#....#...', '#........#..##.#..##...####.', '####.....#.#.#.#.#.#....#...', '....#....##..#.##..#...####.', '#...#..#.#...#.#...#....#...', '.###...#..###...###......###', '......#.....................'];
const LISBOA = ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.', '.....'].map((r, i) => r + PRICE[i].slice(5));
function board(add) { // hangs between the posts of the sign, whose 53 dots of width and whose place it takes over (tram.js)
  const W = 53, D = 5, T = 'SINTRA'; add('fare', [W, 84, D], [W / 2, 0, D / 2], .125, set => {
    for (let y = 0; y < 26; y++) for (let x = 6; x < W - 6; x++) { const e = min(x - 6, W - 7 - x, y, 25 - y); for (let z = 0; z < D; z++) set(x, 33 + y, z, e < 1 ? M.STONEF : e < 2 ? M.AZB : M.AZW); } for (const x of [12, W - 14]) for (const z of [2]) for (let y = 59; y < 61; y++) { set(x, y, z, M.IRON); set(x + 1, y, z, M.IRON); }
    let w = 0; words(T, x => { w = max(w, x + 1); }); const a = floor((W - w) / 2), b = floor((W - PRICE[0].length) / 2), both = (x, y, m) => { set(x, y, D - 1, m); set(W - 1 - x, y, 0, m); }; words(T, (x, y) => both(a + x, 48 + y, M.AZB)); art(PRICE, (x, y, m) => both(b + x, 36 + y, m), { '#': M.IRON });
  });
  // The same for the train, on two feet on the pavement: LISBOA, 3,00 €.
  const w = 45, d = 9; add('lisboa', [w, 37, d], [w / 2, 0, d / 2], .125, (set, get, box) => {
    for (let y = 0; y < 37; y++) { const s = min(3, floor((37 - y) / 9)); for (const x of [1, w - 4]) for (const z of [3 - s, 5 + s]) box(x, y, z, x + 3, y + 1, z + 1, M.IRON); } // the feet spread towards the ground
    box(0, 8, 3, w, 37, 6, M.STONEF); for (const z of [6, 2]) for (let y = 9; y < 36; y++) for (let x = 1; x < w - 1; x++) set(x, y, z, min(x - 1, w - 2 - x, y - 9, 35 - y) < 1 ? M.AZB : M.AZW);
    let t = 0; words('LISBOA', x => { t = max(t, x + 1); }); const a = floor((w - t) / 2), b = floor((w - LISBOA[0].length) / 2), both = (x, y, m) => { set(x, y, 6, m); set(w - 1 - x, y, 2, m); }; words('LISBOA', (x, y) => both(a + x, 25 + y, M.AZB)); art(LISBOA, (x, y, m) => both(b + x, 12 + y, m), { '#': M.IRON });
  });
}
export function voltaModels(add) {
  board(add);
  machine(add); for (const [k, [, w, ...rows]] of Object.entries(KINDS)) add('e' + k, [w, high(k), w], [w / 2, 0, w / 2], S, set => { let y = 0; for (const [n, r, m] of rows) for (let i = 0; i < n; i++, y++) for (let z = 0; z < w; z++) for (let x = 0; x < w; x++) if (hypot(x + .5 - w / 2, z + .5 - w / 2) <= r) set(x, y, z, M[m]); });
  add('glint', [7, 7, 1], [3.5, 3.5, .5], 1 / 7, set => { for (let k = 0; k < 7; k++) { set(3, k, 0, M.SCREEN); set(k, 3, 0, M.SCREEN); } for (const x of [2, 4]) for (const y of [2, 4]) set(x, y, 0, M.SCREEN); });
}

// ---------- the empties of one place ----------
export class Empties {
  constructor(world, l = SPOTS.azenhas.empties) {
    this.t = 0; this.fly = null; this.l = !OPEN ? [] : l.map((e, i) => { const s = KINDS[e.k][0], w = KINDS[e.k][1] * S * s, h = high(e.k) * S * s, y = e.y + slope(world, e.x, e.y, e.z); // lying ones rest on their side, with their middle on the spot
      return { ...e, i, got: false, top: y + (e.up ? h : w), at: e.up ? mk(e.x, y, e.z, e.r, s) : mk(e.x - sin(e.r) * h / 2, y + w / 2, e.z - cos(e.r) * h / 2, e.r, s, PI / 2) }; });
  }
  // The nearest one that is still there within `reach` of p, or nothing. take() removes it from the world and gives its kind back.
  near(p, reach = 2.6) { let best = null, d = reach; for (const e of this.l) { const q = e.got ? 1e9 : hypot(p[0] - e.x, p[1] - e.y, p[2] - e.z); if (q < d) { d = q; best = e; } } return best; }
  take(e) { e.got = true; return e.k; }
  // The three nearest ones within fifteen metres of p. A parasol, a roof or a wall may hide them from the camera, so story.js draws their glint on the page, above everything.
  hints(p) { const l = []; for (const e of this.l) { e.star = false; const d = e.got ? 99 : hypot(p[0] - e.x, p[2] - e.z); if (d < 50 && abs(p[1] - e.y) < 12) l.push([d, e]); } return l.sort((a, b) => a[0] - b[0]).slice(0, 3); }
  // A short turquoise glint, the colour of the machine, for whoever is within thirty metres: every three seconds from far away, once a second close by. It is as large as the camera is far, so it can be seen on a phone too, and the thing itself trembles a little for whoever is next to it.
  // `fly` is the one on its way from the hand into the machine, `sign` the place of the sign at the tram stop.
  draw(b, near, t, p, eye, sign) {
    const dt = max(0, min(.1, t - this.t)); this.t = t; if (OPEN && sign && near(sign[0], sign[2], 300)) b.put('fare', mk(...sign, PI)); if (!p) return;
    for (const e of this.l) { if (e.got || !near(e.x, e.z, 260)) continue; const d = hypot(p[0] - e.x, p[1] - e.y, p[2] - e.z), T = 1 + 2.2 * max(0, min(1, (d - 14) / 70)); e.f = ((e.f ?? e.i * .37) + dt / T) % 1; const a = e.f * T / .5, s = a < 1 ? sin(a * PI) : 0; b.put('e' + e.k, d < 22 && s ? shake(e.at, sin(a * PI * 6) * .1 * s) : e.at); if (!s || e.star || d > 110) continue; const dx = eye[0] - e.x, dy = eye[1] - e.top, dz = eye[2] - e.z, l = hypot(dx, dy, dz) || 1, big = max(1.3, min(3.6, l / 62)), o = .5 + big * .25; b.put('glint', mk(e.x + dx / l * o, e.top + big * .25 + dy / l * o, e.z + dz / l * o, Math.atan2(dx, dz), big * s, -Math.asin(dy / l), a * .8), [.4, 1.05, 1.15], 1.45, false); } // the glow stays below 1.5: from there on the shader draws a cloud, dark
    const F = this.fly; if (F) { const u = F.u, k = u * u * (3 - 2 * u), [s, h] = [KINDS[F.k][0], high(F.k) * S], dx = F.to[0] - F.from[0], dz = F.to[2] - F.from[2], r = Math.atan2(dx, dz), tilt = PI / 2 * min(1, u * 2.2), z = s + (.75 - s) * max(0, u - .45) / .55, y = F.from[1] + (F.to[1] - F.from[1]) * k + sin(u * PI) * .9, q = h * z / 2; b.put('e' + F.k, mk(F.from[0] + dx * k * 1.12 - sin(r) * sin(tilt) * q, y - cos(tilt) * q, F.from[2] + dz * k * 1.12 - cos(r) * sin(tilt) * q, r, z, tilt)); }
  }
}
// Turned a little around the upright line through its own foot.
const shake = (m, a) => { const c = cos(a), s = sin(a), o = [...m]; for (let k = 0; k < 3; k++) { o[k] = c * m[k] + s * m[8 + k]; o[8 + k] = c * m[8 + k] - s * m[k]; } return o; };
