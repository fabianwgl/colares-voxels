// World generator of Monserrate: the road from Seteais, the gate, the park that falls to the ponds, and the palace above its lawn.
// The ground is made by slope.js. The numbers are in monserrateplan.js, the palace in monserratepalace.js, the park in monserratepark.js.
import { M } from './materials.js';
import { n2, fbm, sstep } from './world.js';
import * as plan from './monserrateplan.js';
import { raise } from './slope.js';
import { buildMonserrate } from './monserratepark.js';
import { guard } from './regaleiraway.js';

const { W, D } = plan, { hypot, max, exp } = Math;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Parque de Monserrate', t: 'Plants from every part of the world', x: 512, z: 230, r: 22 },
  { n: 'Arco de Vathek', t: 'Huge stones above the way', x: 432, z: 250, r: 14 },
  { n: 'Vale dos Fetos', t: 'Green light and steep steps', x: 340, z: 285, r: 26 },
  { n: 'Capela', t: 'Roots as thick as a person', x: 277, z: 290, r: 20 },
  { n: 'Lagos', t: 'Still water below the lawn', x: 212, z: 330, r: 24 },
  { n: 'Jardim do México', t: 'Dry ground and thorns', x: 130, z: 372, r: 30 },
  { n: 'Palácio de Monserrate', t: 'Three domes above the green', x: 130, z: 140, r: 44 },
  { n: 'Arco Indiano', t: 'A small carved frame', x: 274, z: 142, r: 12 },
];
const all = [[6, 6], [W - 6, 6], [W - 6, D - 6], [6, D - 6]];
const paint = (r, d, s, k) => d < 6.2 ? M.ASPHALT : d < 7.1 ? M.CURB : M.COBBLED;
export const generateMonserrate = open => raise({ plan, name: 'monserrate', seed: 18631858, places: PLACES, inside: all, says: ['Raising the hill', 'Stacking the granite', 'Building the palace', 'Carving stones', 'Planting the park'], build: buildMonserrate, guard, paint }, open);

// The land around the box: the plain to the sea in the north and west (low x), the wooded ridge to the south (high x and high z).
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 91, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), out = hypot(x - 288, z - 240);
  return max(29, 30 + roll * (.15 + .7 * sstep(300, 1500, out)) + 70 * g(520, 160, 260, 300) + 200 * g(980, 420, 380, 520) + 120 * g(700, 1100, 420, 420));
}
hills.reach = (W, D) => [-256, -256, W + 512, D + 384];
hills.homes = (x, z) => hypot(max(0, -x, x - W), max(0, -z, z - D)) < 260 ? -1 : x > W ? -1 : 0;
export const woods = (x, z) => .2 + .72 * sstep(-200, 300, x + z * .4) * (.6 + .4 * n2(x * .006, z * .006));
