// The Pena palace as one sees it from the Moorish castle: the real outlines of penaplan.js at half the size, so that red, yellow and the towers stand where they stand there. One voxel is a little more than one of the world.
import { M } from './materials.js';
import { inPoly } from './world.js';
import { h2 } from './world.js';
import { PADS } from './penaplan.js';

const { hypot, floor, round, abs, max, sqrt } = Math, X0 = 140, Z0 = 372, Y0 = 100, SX = 150, SY = 76, SZ = 92;
export const PENA = { n: 'penaFar', x: 960, y: 343, z: 670, s: 1.17 }; // beside the castle: shorter away than in reality, and smaller by as much
export function penaFar(add) {
  add('penaFar', [SX, SY, SZ], [SX / 2, 0, SZ / 2], 1, (set, get, box) => {
    const cx = x => X0 + 2 * x + 1, cz = z => Z0 + 2 * z + 1, cy = y => round((y - Y0) / 2), grey = (x, y, z) => h2(x + y * 3, z + y) > .5 ? M.GREY : M.GREYL;
    const red = (x, y, z) => h2(x * 3 + y, z + y * 5) > .95 ? M.DRED : M.CLOTHR, yellow = () => M.CLOTHY, tiles = (x, y, z) => h2(x + y, z * 3 + y) > .5 ? M.GREY : M.STONEF;
    // the rock, wider towards its foot, and the walls on it
    for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { const a = (cx(x) - 265) / 150, b = (cz(z) - 465) / 95, d = hypot(a, b), t = d < .62 ? 31 : 31 - (d - .62) * 76; for (let y = 0; y < t; y++) set(x, y, z, y > 25 && d > .5 ? grey(x >> 1, y >> 1, z >> 1) : h2(x >> 1, (z >> 1) + y) > .5 ? M.LEAFLO : M.BUSH1); }
    const block = (n, y0, y1, skin) => { const p = PADS.find(q => q.n === n).p, a = (x, z) => inPoly(p, cx(x), cz(z)); for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { if (!a(x, z)) continue; const edge = !a(x - 1, z) || !a(x + 1, z) || !a(x, z - 1) || !a(x, z + 1), Y = cy(y1); for (let y = cy(y0) - 6; y < Y; y++) set(x, y, z, edge && (x + z) % 5 === 2 && (Y - y) % 6 > 2 && (Y - y) % 6 < 5 ? M.GLASSLIT : skin(x, y, z)); if (edge && (x + z) % 3 < 2) set(x, Y, z, M.GREYL); } };
    block('Red palace, east', 175, 197, red); block('Red palace, west', 175, 193, red); block('Galleries', 162, 195, yellow); block('Yellow corner', 162, 195, yellow); block("Queen's terrace", 162, 181, yellow); block('House of the Triton', 162, 195, tiles); block('Tiled house', 162, 194, tiles); block('Stables', 135, 156, yellow);
    // towers: where, how thick, from and to, colour, and what sits on top
    const tower = (X, Z, r, y0, y1, skin, cap, square) => { const x0 = (X - X0) / 2, z0 = (Z - Z0) / 2, R = r / 2, d = (x, z) => square ? max(abs(x + .5 - x0), abs(z + .5 - z0)) : hypot(x + .5 - x0, z + .5 - z0); for (let z = floor(z0 - R - 2); z <= z0 + R + 2; z++) for (let x = floor(x0 - R - 2); x <= x0 + R + 2; x++) { const e = d(x, z); if (e < R) for (let y = cy(y0); y < cy(y1); y++) set(x, y, z, e > R - 1.2 && (x + z) % 4 === 1 && (cy(y1) - y) % 7 === 4 ? M.GLASSLIT : skin(x, y, z)); if (e < R + .7 && e > R - 1) { set(x, cy(y1), z, M.GREYL); if ((x + z) % 2) set(x, cy(y1) + 1, z, M.GREYL); } if (cap && e < R) for (let y = 0; y < R * 1.02; y++) if (hypot(e, y) < R * .96) set(x, cy(y1) + y, z, cap); } };
    tower(337.5, 520, 18, 134, 208, yellow, M.SLATE); tower(320, 533.5, 7, 140, 214, yellow); tower(248.2, 403, 7.5, 150, 191, yellow); tower(220, 397.5, 7, 160, 202, red, 0, 1); tower(263.6, 465.4, 6, 162, 201, tiles, M.CLOTHY); tower(283.4, 474.2, 6, 162, 201, tiles, M.CLOTHY); tower(388.6, 451.6, 4.6, 135, 168, yellow, M.CLOTHY);
    tower(180, 458.8, 9, 160, 230, red, 0, 1); { const x = 20, z = 43, y = cy(206); for (const [a, b] of [[-5, -5], [4, -5], [-5, 4], [4, 4]]) { box(x + a - 1, cy(222), z + b - 1, x + a + 2, cy(236), z + b + 2, M.CLOTHR); box(x + a, cy(236), z + b, x + a + 1, cy(242), z + b + 1, M.GREY); } for (const k of [-5, 4]) for (let q = -2; q < 2; q++) for (let v = 0; v < 4; v++) { set(x + k, y + 5 + v, z + q, M.CLOTHW); set(x + q, y + 5 + v, z + k, M.CLOTHW); } }
  });
}
