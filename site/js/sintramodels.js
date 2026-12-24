// Models that only Sintra needs: the train to Lisbon and the Moorish Castle on its ridge.
import { M } from './materials.js';
import { h2, n2 } from './world.js';
import { words, wide } from './font.js';
import { K } from './sintracolors.js';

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
  // what the player carries, the hands of the tower clock, and a swift
  add('pastry', [22, 12, 16], [11, 0, 8], .085, (set, get, box) => { box(0, 0, 0, 22, 9, 16, M.CLOTHW); box(0, 8, 0, 22, 10, 16, M.CREAM); box(10, 0, 0, 12, 11, 16, M.CLOTHR); box(0, 0, 7, 22, 11, 9, M.CLOTHR); for (const [x, y] of [[7, 11], [8, 11], [13, 11], [14, 11], [6, 10], [15, 10]]) box(x, y, 6, x + 1, y + 1, 10, M.CLOTHR); });
  for (const [n, m] of [['bottle', M.WTIDE], ['bottle0', M.GLASS]]) add(n, [8, 20, 8], [4, 0, 4], .085, (set, get, box) => { for (let y = 0; y < 19; y++) { const r = y < 13 ? 3.4 : y < 16 ? 2.4 : 1.6; for (let z = 0; z < 8; z++) for (let x = 0; x < 8; x++) if (hypot(x - 3.5, z - 3.5) <= r) set(x, y, z, y > 16 ? M.CLOTHB : y > 11 && n === 'bottle' ? M.GLASS : m); } });
  add('hand1', [3, 9, 1], [1.5, 1, .5], .18, (set, get, box) => box(0, 0, 0, 3, 9, 1, M.EYE)); add('hand2', [2, 14, 1], [1, 2, .5], .18, (set, get, box) => box(0, 0, 0, 2, 14, 1, M.EYE));
  add('swift', [15, 2, 9], [7.5, 0, 4], .16, set => { for (let x = 0; x < 15; x++) { const d = abs(x - 7), z = 6 - round(d * d * .1); for (let q = 0; q < (d < 2 ? 3 : d < 6 ? 2 : 1); q++) if (z - q >= 0) set(x, 0, z - q, M.EYE); } for (let z = 0; z < 9; z++) set(7, 1, z, M.EYE); });
  // The palace of the old town from afar, as it is seen from Estefânia: white walls, old roofs, two tall white cones. One model voxel is one world voxel.
  add('palaceFar', [76, 66, 48], [38, 14, 24], 1, (set, get, box) => {
    const hip = (x0, z0, x1, z1, y) => { for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) { const k = min(x - x0 + 1, x1 - x, z - z0 + 1, z1 - z), t = y + floor(k * .45); for (let v = max(y, t - 1); v <= t; v++) set(x, v, z, h2(x + v, z) > .7 ? M.TILE3 : (x + z) & 1 ? M.TILE1 : M.TILE2); } }, wing = (x0, z0, x1, z1, h) => { box(x0, 0, z0, x1, 14 + h, z1, M.WHITE); for (let y = 18; y < 12 + h; y += 7) for (let x = x0 + 2; x < x1 - 2; x += 5) for (const z of [z0, z1 - 1]) box(x, y, z, x + 2, y + 4, z + 1, M.GLASS); for (let y = 18; y < 12 + h; y += 7) for (let z = z0 + 2; z < z1 - 2; z += 5) for (const x of [x0, x1 - 1]) box(x, y, z, x + 1, y + 4, z + 2, M.GLASS); hip(x0, z0, x1, z1, 14 + h); };
    wing(6, 10, 42, 30, 14); wing(40, 14, 70, 40, 18); wing(14, 28, 44, 44, 9); wing(2, 14, 14, 40, 8);
    for (const [cx, cz] of [[22, 20], [35, 27]]) for (let y = 14; y < 64; y++) { const t = (y - 14) / 50, r = y > 60 ? 1.1 : y > 57 ? 1.6 : 6.4 - t * 4.4; for (let z = floor(cz - r); z <= cz + r; z++) for (let x = floor(cx - r); x <= cx + r; x++) if (hypot(x + .5 - cx, z + .5 - cz) < r) set(x, y, z, K.CONEW); }
  });
  // Castelo dos Mouros: two arms of battlements over the bare rocks of the ridge, with square towers. One model voxel is two world voxels.
  add('castle', [120, 74, 46], [60, 26, 23], 2, (set, get, box) => {
    const ridge = x => 26 + 13 * Math.exp(-(((x - 34) / 20) ** 2)) + 17 * Math.exp(-(((x - 84) / 19) ** 2)) - 5 * Math.exp(-(((x - 60) / 9) ** 2)) - abs(x - 60) * .12, line = x => 23 + 7 * sin(x * .07 + .6);
    for (let z = 0; z < 46; z++) for (let x = 0; x < 120; x++) { const e = min(x, 119 - x, z * 2, (45 - z) * 2), t = ridge(x) - ((z - line(x)) / 6) ** 2 * 1.8 + n2(x * .22, z * .22) * 7 - 3.5 - max(0, 9 - e) * 2.4; for (let y = 0; y < t; y++) { const top = y > t - 2, r = h2(x * 7 + y, z * 5); set(x, y, z, n2(x * .16 + 7, z * .16 + y * .05) > .56 ? (r > .7 ? M.BOULDER3 : M.BOULDER1) : top ? (r > .5 ? M.BUSH2 : M.BUSH1) : M.LEAFLO); } }
    let last = 0; for (let x = 8; x < 112; x++) { const z = round(line(x)), t = round(ridge(x)) + 4, m = (x >> 1) & 1; for (let k = 0; k < 2; k++) { for (let y = t - 12; y < t; y++) set(x, y, z + k, h2(x + k, y) > .75 ? M.STONE2 : M.PLANE2); if (m) set(x, t, z + k, M.PLANE1); } last = t; }
    for (const [x, w, h] of [[14, 4, 6], [34, 5, 9], [48, 4, 5], [70, 4, 6], [84, 6, 12], [102, 4, 6]]) { const z = round(line(x)) - (w >> 1), t = round(ridge(x)) + h; box(x - (w >> 1), t - 20, z, x - (w >> 1) + w, t, z + w, M.PLANE2); for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) if ((a === 0 || b === 0 || a === w - 1 || b === w - 1) && (a + b) % 2 === 0) set(x - (w >> 1) + a, t, z + b, M.PLANE1); }
    box(84, 40, round(line(84)), 85, 73, round(line(84)) + 1, M.IRON); box(85, 67, round(line(84)), 91, 71, round(line(84)) + 1, M.CLOTHR);
  });
}
