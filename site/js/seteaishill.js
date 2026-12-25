// World generator of Seteais: the road from Regaleira, the lawn, the arch between two white wings, the lookout and the hedge gardens above the valley.
// The ground is made by slope.js. The numbers are in seteaisplan.js, everything that was built in seteaishouse.js.
import { M } from './materials.js';
import { n2, fbm, sstep } from './world.js';
import * as plan from './seteaisplan.js';
import { raise } from './slope.js';
import { buildSeteais } from './seteaishouse.js';
import { guard } from './regaleiraway.js';

const { W, D } = plan, { hypot, max, exp, abs } = Math;
// Names shown when you walk in. They never say what the name means.
export const PLACES = [
  { n: 'Rua Barbosa du Bocage', t: 'The road to Monserrate', x: 374, z: 34, r: 24 },
  { n: 'Seteais', t: 'Two white houses and one arch', x: 272, z: 160, r: 52 },
  { n: 'Arco de Seteais', t: 'A frame around a hill', x: 182, z: 160, r: 14 },
  { n: 'Penedo da Saudade', t: 'All the land down to the sea', x: 106, z: 160, r: 15 },
  { n: 'Jardim de buxo', t: 'Hedges cut into patterns', x: 78, z: 226, r: 30 },
];
const all = [[6, 6], [W - 6, 6], [W - 6, D - 6], [6, D - 6]];
const paint = (r, d, s, k) => d < 6.2 ? M.ASPHALT : d < 7.1 ? M.CURB : M.COBBLED;
export const generateSeteais = open => raise({ plan, name: 'seteais', seed: 17831802, places: PLACES, inside: all, says: ['Raising the hill', 'Stacking the granite', 'Building the palace', 'Carving stones', 'Planting the garden'], build: buildSeteais, guard, paint }, open);

// The Pena palace on its hill, exactly in the axis of the arch: the real way there is 1270 m, here it is shorter, and the palace smaller by as much.
export const PENA = { n: 'penaFar', x: 1080, y: 151, z: 160, s: .5, r: -.7 };
// The land around the box: the plain to the sea in the north-west (low x), the ridge with the Pena palace to the south-east, the wood on its slope.
export function hills(x, z) {
  const roll = (fbm(x * .0023 + 71, z * .0023, 4) - .5) * 60, g = (a, b, s, t) => exp(-(((x - a) / s) ** 2 + ((z - b) / t) ** 2)), out = hypot(x - 224, z - 160);
  return max(29, 31 + roll * (.15 + .7 * sstep(300, 1500, out)) + 72 * g(380, 160, 300, 460) + 104 * g(1080, 160, 230, 200) + 130 * g(960, 640, 380, 330) + 120 * g(980, -380, 380, 330));
}
hills.reach = (W, D) => [-192, -320, W + 832, D + 320];
hills.homes = (x, z) => hypot(max(0, -x, x - W), max(0, -z, z - D)) < 260 ? -1 : x > W ? -1 : 0;
// No trees where Pena stands, and none that would hide it from somebody behind the arch.
export const woods = (x, z) => max(sstep(70, 45, hypot(x - PENA.x, z - PENA.z)), x > W ? sstep(18 + (x - W) * .05, 8 + (x - W) * .05, abs(z - 160)) : 0) * -2 + .12 + .75 * sstep(60, 420, x) * (.6 + .4 * n2(x * .006, z * .006));
