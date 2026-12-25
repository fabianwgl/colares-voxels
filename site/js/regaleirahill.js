// World generator of Quinta da Regaleira: the road from the old town along the garden wall, and the steep garden behind it with its paths, flat places, the deep well and the tunnel to the lake.
// The ground is made by slope.js. The numbers are in regaleiraplan.js, what was built is in regaleiraway.js.
import { M } from './materials.js';
import { n2, fbm, sstep } from './world.js';
import * as plan from './regaleiraplan.js';
import { raise } from './slope.js';
import { buildGarden, guard } from './regaleiraway.js';

const { W, D } = plan, { hypot, max, exp } = Math;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Rua Barbosa du Bocage', t: 'The road to Seteais', x: 312, z: 24, r: 24 },
  { n: 'Quinta da Regaleira', t: 'A garden behind a mossy wall', x: 118, z: 330, r: 26 },
  { n: 'Patamar dos Deuses', t: 'A terrace above the road', x: 180, z: 312, r: 20 },
  { n: 'Terraço dos Mundos Celestes', t: 'High above the trees', x: 316, z: 466, r: 24 },
  { n: 'Poço Iniciático', t: 'A well that goes down in circles', x: 392, z: 513, r: 22 },
];

const paint = (r, d, s, k) => d < 5.2 ? M.ASPHALT : d < 6.2 ? M.CURB : s < 0 && d < 7.2 ? (k >> 2 & 1 ? M.COBBLEW : M.COBBLED) : M.COBBLED;
export const generateRegaleira = open => raise({ plan, name: 'regaleira', seed: 19041910, places: PLACES, inside: plan.GARDEN, tunnel: { line: plan.TUNNEL, y: plan.WELL.y0 }, says: ['Raising the garden', 'Stacking the granite', 'Building the garden', 'Carving stones', 'Planting the garden'], build: buildGarden, guard, paint }, open);

// The land around the box: the old town to the east (low z), the plain with Colares to the north (low x), the ridge with the castle and Pena to the south, and Seteais to the west.
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 31, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), out = hypot(x - 256, z - 320);
  return max(16, 18 + roll * (.25 + .9 * sstep(300, 1500, out)) + 170 * g(620, 420, 330, 620) + 230 * g(1000, -260, 420, 420) + 90 * g(700, 1300, 520, 520));
}
hills.homes = (x, z) => (hypot(max(0, -x, x - W), max(0, -z, z - D)) < 300 ? -1 : 0); // no villas in the wood right beside the garden (land.js)
export const woods = (x, z) => .15 + .6 * sstep(-120, 260, x) * (.6 + .4 * n2(x * .006, z * .006));
