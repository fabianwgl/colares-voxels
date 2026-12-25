// World generator of the hill of Pena: the end of the forest path from the castle, a piece of the mountain road, the drive through the park, and the rock with the palace.
// The ground is made by slope.js. The numbers are in penaplan.js, the walls and gates of the way in penaway.js, the palace in penapalace.js.
import { M } from './materials.js';
import { n2, fbm, sstep } from './world.js';
import * as plan from './penaplan.js';
import { raise } from './slope.js';
import { buildHill } from './penaway.js';
import { guard } from './regaleiraway.js';
import { groveOn, floorOn } from './castlehill.js';

const { W, D } = plan, { hypot, max, exp } = Math;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Estrada da Pena', t: 'A road through the forest', x: 66, z: 140, r: 22 },
  { n: 'Parque da Pena', t: 'Tall trees around a palace', x: 232, z: 52, r: 24 },
  { n: 'Palácio da Pena', t: 'Red and yellow above the trees', x: 440, z: 415, r: 22 },
  { n: 'Terraço do Tritão', t: 'Before a man with a tail', x: 290, z: 456, r: 16 },
  { n: 'Pátio dos Arcos', t: 'Arches with nothing but sky', x: 268, z: 512, r: 18 },
  { n: 'Terraço da Rainha', t: 'The sun used to fire this cannon', x: 250, z: 420, r: 9 },
];

const paint = (r, d, s, k) => d < 6.4 ? M.ASPHALT : d < 7.2 ? M.CURB : M.STONE2;
const all = [[6, 6], [W - 6, 6], [W - 6, D - 6], [6, D - 6]];
export const generatePena = open => raise({ plan, name: 'pena', seed: 18421854, places: PLACES, inside: all, says: ['Raising the hill', 'Stacking the granite', 'Building the palace', 'Carving stones', 'Planting the park'], build: buildHill, guard, paint }, open);

// The land around the box: the ridge with the castle to the north (low x), beyond it the plain to the sea, the high park with its rocks to the south, the forest falling to the east (low z) and to the west.
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 51, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), out = hypot(x - 256, z - 320);
  return max(31, 34 + roll * (.25 + .8 * sstep(300, 1500, out)) + 120 * g(330, 420, 300, 330) + 150 * g(900, 420, 420, 420) + 80 * g(-314, 337, 160, 180));
}
// The park goes on around the box: close wood on the hill itself, thinner towards the plain.
hills.reach = (W, D) => [-512, -256, W + 256, D + 256]; // towards the castle the small cubes go farther
hills.wooded = (x, z) => sstep(600, 360, hypot(x - 300, z - 340)) * .74;
hills.grove = groveOn(hills, W, D);
hills.floor = floorOn(hills);
hills.sharp = (x, z) => hills.wooded(x, z) > .3 ? 40 : 200; // how far from the box a tree is still drawn in small cubes
hills.homes = (x, z) => (hypot(max(0, -x, x - W), max(0, -z, z - D)) < 420 ? -1 : 0);
export const woods = (x, z) => sstep(104, 78, hypot(x + 314, z - 337)) * -2 + (.14 + .4 * sstep(1300, 300, hypot(x - 256, z - 320)) * (.7 + .3 * n2(x * .006, z * .006))); // no trees where the castle stands
