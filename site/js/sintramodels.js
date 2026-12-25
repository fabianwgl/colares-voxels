// Models that only Sintra needs: the train to Lisbon and the Moorish Castle on its ridge.
import { M } from './materials.js';
import { h2, n2 } from './world.js';
import { words, wide } from './font.js';
import { K } from './sintracolors.js';

const AWN = [[M.CLOTHW, M.CLOTHR], [M.DGREEN, M.DGREEN], [M.CLOTHW, M.SHUTG], [M.DRED, M.DRED], [M.CLOTHW, M.CLOTHW]], SCARF = [M.CLOTHR, M.CLOTHY, M.CLOTHB, M.TEAL, M.ROSE, M.CLOTHW, M.OCHRE];

const { abs, floor, round, hypot, sin, cos, atan2, PI, min, max } = Math;
export const CAR = 46, DOORS = [-15, 15]; // length of a carriage and the middle of its doors, in world voxels
export function townModels(add) {
  // A carriage of the silver trains of 1957: ribbed steel, a red line, wide windows, two pairs of doors on each side. Small voxels of 7.5 cm.
  const L = CAR * 4, HW = 17.5, body = (cab, set, box) => {
    const door = z => DOORS.some(d => abs(z + .5 - L / 2 - d * 4) < 9);
    for (let z = 0; z < L; z++) for (let x = 0; x < 38; x++) {
      const q = x + .5 - 19, a = abs(q), nose = cab ? max(0, 7 - z) : 0, end = z < 1 || z >= L - 1, w = HW - nose * nose * .06; if (a > w || z < nose * .12) continue; const skin = a > w - 1.6 || z < 2 || z >= L - 2;
      if (cab && z < 14) { for (let y = 5; y < 47; y++) { const s0 = max(0, round((y - 25) * .42)), t = 46 - floor((a / 17.5) ** 4 * 5); if (z < s0 || y > t) continue; if (y < 11 ? skin : z < s0 + 2 || a > w - 1.6 || y === t) set(x, y, z, y < 13 ? M.SLATE : z < s0 + 2 && y > 25 && y < 37 && a < 15 ? M.GLASSLIT : K.TRAINR); } continue; } // the red front leans back above the middle
      for (let y = 9; y < 11; y++) set(x, y, z, skin ? M.SLATE : M.SLAT1); if (end && !cab) continue;
      const top = 46 - floor((a / 17.5) ** 4 * 5); set(x, top, z, a > 14 ? M.GREY : M.GREYL); set(x, top - 1, z, skin ? M.GREY : M.CEIL); if (!skin) { if (a < 1 && z % 24 < 14) set(x, top - 2, z, M.LAMP); continue; }
      const side = a > w - 1.6 && z >= 2; for (let y = 11; y < top; y++) {
        if (side && door(z) && y < 39) continue; const glass = y > 24 && y < 36 && (side ? (z - 6) % 22 > 2 && z > 10 && z < L - 6 && !door(z - 2) && !door(z + 2) : cab && a < 14 && a > 1 && y > 23 && y < 37);
        set(x, y, z, glass ? M.GLASSLIT : cab && z < 12 ? (y < 14 ? M.SLATE : K.TRAINR) : y === 21 || y === 22 ? M.CLOTHR : y % 3 === 0 ? M.GREY : M.GREYL); } }
    for (let z = 10; z < L - 8; z += 11) for (const s of [0, 1]) { if (door(z) || door(z + 8)) continue; const x0 = s ? 23 : 4; box(x0, 14, z, x0 + 11, 17, z + 7, M.SEAT1); box(x0, 17, z, x0 + 11, 27, z + 2, M.SEAT2); } // benches
    for (const b of [30, L - 30]) { for (const s of [3, 33]) for (const d of [-9, 9]) for (let y = 0; y < 9; y++) for (let z = -5; z < 5; z++) if (hypot(y - 4.5, z + .5) < 4.7) for (let k = 0; k < 2; k++) set(s + k, y, b + d + z, hypot(y - 4.5, z + .5) > 3.4 ? M.RAIL : M.IRON); box(6, 3, b - 14, 32, 8, b + 14, M.SLATE); } box(8, 4, 60, 30, 9, L - 60, M.SLATE);
    if (cab) { for (const x of [5, 30]) box(x, 16, 0, x + 3, 19, 1, M.LAMP); const t = 'LISBOA', w = wide(t); box(19 - (w >> 1) - 2, 38, 4, 19 + (w >> 1) + 2, 45, 6, M.EYE); }
  };
  add('trainCab', [38, 60, L], [19, 0, L / 2], .25, (set, get, box) => { body(1, set, box); for (const [a, b] of [[70, 90], [110, 90]]) for (let k = 0; k <= 20; k++) { const z = round(a + (b - a) * k / 20), y = round(47 + k * .55); for (const x of [10, 27]) set(x, y, z, M.IRON); } box(8, 58, 89, 30, 59, 91, M.IRON); });
  add('trainCar', [38, 48, L], [19, 0, L / 2], .25, (set, get, box) => body(0, set, box));
  add('trainDoor', [2, 28, 9], [1, 0, 0], .25, (set, get, box) => { box(0, 0, 0, 2, 28, 9, M.GREYL); box(0, 14, 2, 2, 25, 7, M.GLASSLIT); box(0, 11, 0, 2, 13, 9, M.CLOTHR); });
  for (const [n, t] of [['trainTo', 'LISBOA']]) { const w = wide(t); add(n, [w, 10, 1], [w / 2, 0, 0], .1, set => words(t, (x, y) => set(x, y, 0, M.GOLD))); }
  // in front of the shops: awnings that hang from their upper edge (a: at the square, b: in the lanes), racks with scarves, and a lantern for the tables of the café
  for (const [i, [c, d]] of AWN.entries()) for (const [n, L, deep] of [['a', 32, 14], ['b', 34, 12]]) add(`awning${i}${n}`, [L, 11, deep], [0, 11, 0], .25, set => { for (let u = 0; u < L; u++) { const m = (u >> 2) & 1 ? c : d; for (let k = 0; k < deep; k++) set(u, 10 - (k >> 1), k, m); for (let y = 10 - (deep >> 1) - ((u & 3) < 3 ? 3 : 2); y <= 10 - (deep >> 1); y++) set(u, y, deep - 1, m); } });
  for (let i = 0; i < 3; i++) add(`rack${i}`, [10, 24, 1], [0, 0, 0], .25, (set, get, box) => { box(0, 0, 0, 1, 24, 1, M.IRON); box(9, 0, 0, 10, 24, 1, M.IRON); box(0, 23, 0, 10, 24, 1, M.IRON); for (let q = 1; q < 9; q += 2) box(q, 14 - floor(h2(q, i * 7 + 3) * 9), 0, q + 2, 23, 1, SCARF[floor(h2(q * 5 + 1, i + 11) * 7)]); });
  add('lantern', [6, 11, 6], [3, 0, 3], .1, (set, get, box) => { box(0, 0, 0, 6, 1, 6, M.IRON); box(1, 1, 1, 5, 7, 5, M.LAMP); for (const x of [0, 5]) for (const z of [0, 5]) box(x, 1, z, x + 1, 7, z + 1, M.IRON); box(0, 7, 0, 6, 8, 6, M.IRON); box(2, 8, 2, 4, 9, 4, M.IRON); box(2, 9, 2, 3, 11, 3, M.IRON); box(3, 10, 2, 4, 11, 3, M.IRON); });
  // what the player carries, the hands of the tower clock, and a swift
  add('pastry', [22, 12, 16], [11, 0, 8], .085, (set, get, box) => { box(0, 0, 0, 22, 9, 16, M.CLOTHW); box(0, 8, 0, 22, 10, 16, M.CREAM); box(10, 0, 0, 12, 11, 16, M.CLOTHR); box(0, 0, 7, 22, 11, 9, M.CLOTHR); for (const [x, y] of [[7, 11], [8, 11], [13, 11], [14, 11], [6, 10], [15, 10]]) box(x, y, 6, x + 1, y + 1, 10, M.CLOTHR); });
  for (const [n, m] of [['bottle', M.WTIDE], ['bottle0', M.GLASS]]) add(n, [8, 20, 8], [4, 0, 4], .085, (set, get, box) => { for (let y = 0; y < 19; y++) { const r = y < 13 ? 3.4 : y < 16 ? 2.4 : 1.6; for (let z = 0; z < 8; z++) for (let x = 0; x < 8; x++) if (hypot(x - 3.5, z - 3.5) <= r) set(x, y, z, y > 16 ? M.CLOTHB : y > 11 && n === 'bottle' ? M.GLASS : m); } });
  add('hand1', [3, 9, 1], [1.5, 1, .5], .18, (set, get, box) => box(0, 0, 0, 3, 9, 1, M.EYE)); add('hand2', [2, 14, 1], [1, 2, .5], .18, (set, get, box) => box(0, 0, 0, 2, 14, 1, M.EYE));
  add('swift', [15, 2, 9], [7.5, 0, 4], .16, set => { for (let x = 0; x < 15; x++) { const d = abs(x - 7), z = 6 - round(d * d * .1); for (let q = 0; q < (d < 2 ? 3 : d < 6 ? 2 : 1); q++) if (z - q >= 0) set(x, 0, z - q, M.EYE); } for (let z = 0; z < 9; z++) set(7, 1, z, M.EYE); });
  // Castelo dos Mouros: two arms of battlements over the bare rocks of the ridge, with square towers. One model voxel is two world voxels.
  add('castle', [120, 74, 46], [60, 26, 23], 2, (set, get, box) => {
    const ridge = x => 26 + 13 * Math.exp(-(((x - 34) / 20) ** 2)) + 17 * Math.exp(-(((x - 84) / 19) ** 2)) - 5 * Math.exp(-(((x - 60) / 9) ** 2)) - abs(x - 60) * .12, line = x => 23 + 7 * sin(x * .07 + .6);
    for (let z = 0; z < 46; z++) for (let x = 0; x < 120; x++) { const e = min(x, 119 - x, z * 2, (45 - z) * 2), t = ridge(x) - ((z - line(x)) / 6) ** 2 * 1.8 + n2(x * .22, z * .22) * 7 - 3.5 - max(0, 9 - e) * 2.4; for (let y = 0; y < t; y++) { const top = y > t - 2, r = h2(x * 7 + y, z * 5); set(x, y, z, n2(x * .16 + 7, z * .16 + y * .05) > .56 ? (r > .7 ? M.BOULDER3 : M.BOULDER1) : top ? (r > .5 ? M.BUSH2 : M.BUSH1) : M.LEAFLO); } }
    let last = 0; for (let x = 8; x < 112; x++) { const z = round(line(x)), t = round(ridge(x)) + 4, m = (x >> 1) & 1; for (let k = 0; k < 2; k++) { for (let y = t - 12; y < t; y++) set(x, y, z + k, h2(x + k, y) > .75 ? M.STONE2 : M.PLANE2); if (m) set(x, t, z + k, M.PLANE1); } last = t; }
    for (const [x, w, h] of [[14, 4, 6], [34, 5, 9], [48, 4, 5], [70, 4, 6], [84, 6, 12], [102, 4, 6]]) { const z = round(line(x)) - (w >> 1), t = round(ridge(x)) + h; box(x - (w >> 1), t - 20, z, x - (w >> 1) + w, t, z + w, M.PLANE2); for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) if ((a === 0 || b === 0 || a === w - 1 || b === w - 1) && (a + b) % 2 === 0) set(x - (w >> 1) + a, t, z + b, M.PLANE1); }
    box(84, 40, round(line(84)), 85, 73, round(line(84)) + 1, M.IRON); box(85, 67, round(line(84)), 91, 71, round(line(84)) + 1, M.CLOTHR);
  });
}
