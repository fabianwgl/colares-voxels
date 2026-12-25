// The plan of Seteais in numbers: the road from Quinta da Regaleira to Monserrate, the lawn between two rows of planes, the arch between two white wings, the lane to the lookout, and the hedge gardens above the valley.
// Drawn after OpenStreetMap, pictures from above and photos. One world of its own, 0.3 m per voxel. x grows to the south-east (140 degrees, the way one looks through the arch to the Pena palace), z to the south-west, y upwards.
// Everything has two thirds of its real size, only the lawn is shorter: 135 voxels instead of 200. x = 178 + 2.22 x (metres before the arch), z = 160 + 2.22 x (metres to the left of it, seen from the lawn).

export const W = 448, H = 200, D = 320;
// Height of the free ground every 32 voxels, first line z 0, first number x 0: from the valley over the ledge with the palace to the wood behind the road.
const ACROSS = [56, 67, 78, 88, 97, 99, 99, 99, 99, 99, 99, 99, 104, 110, 116], ALONG = [-5, -3, -1, 0, 0, 0, 0, 0, 1, 3, 5];
export const GRID = ALONG.map(k => ACROSS.map((y, i) => y + k * (i < 5 ? 1.2 : i > 11 ? 1 : .4)));
// Flat places: polygon [x, z], level, paving, wall below it.
export const PADS = [
  { n: 'Forecourt', p: [[178, 62], [356, 62], [356, 258], [178, 258]], y: 100, top: 'SAND', side: 'STONE2' },
  { n: 'Lawn', p: [[208, 100], [344, 100], [344, 220], [208, 220]], y: 100, top: 'LAWN', side: 'STONE2' },
  { n: 'Palace', p: [[118, 66], [180, 66], [180, 254], [118, 254]], y: 100, top: 'STEP', side: 'STONE2' },
  { n: 'Hedge gardens', p: [[38, 84], [90, 84], [90, 190], [118, 190], [118, 268], [38, 268]], y: 90, top: 'SAND', side: 'STONE2' },
  { n: 'Lookout', p: [[94, 140], [122, 140], [122, 180], [94, 180]], y: 106, top: 'COBBLED', side: 'STONE2' },
];
// Road, lane and stairs: centre line [x, z, y], half width r.
export const ROADS = [
  { n: 'Rua Barbosa du Bocage', kind: 'road', r: 8, top: 'ASPHALT', side: 'STONE2', p: [[374, -8, 97], [375, 30, 98], [373, 70, 99.4], [372, 100, 100], [371, 160, 100], [372, 226, 100], [374, 262, 100.4], [380, 296, 101.4], [386, 330, 102.6]] },
  { n: 'gate from Regaleira', kind: 'drive', over: 1, r: 6, top: 'SAND', side: 'STONE2', p: [[372, 88, 100], [360, 88, 100], [350, 88, 100]] },
  { n: 'gate to Monserrate', kind: 'drive', over: 1, r: 6, top: 'SAND', side: 'STONE2', p: [[372, 238, 100], [360, 238, 100], [350, 238, 100]] },
  { n: 'under the arch', kind: 'path', r: 3.4, top: 'COBBLED', side: 'STONE2', p: [[192, 160, 100], [180, 160, 100], [168, 160, 100]] },
  { n: 'lane', kind: 'path', r: 7.9, top: 'COBBLED', side: 'STONE2', p: [[166, 160, 100.4], [160, 160, 101], [140, 160, 104], [124, 160, 106], [114, 160, 106]] },
  { n: 'steps to the hedges', kind: 'stairs', over: 1, r: 2.9, top: 'STEP', side: 'STONE2', p: [[108, 175, 106], [108, 181, 106], [106.5, 185, 105.6], [103, 186.4, 104], [90, 186.4, 91], [86, 186.4, 90], [80, 186.4, 90]] },
];
// Where the road ends: [kind, middle x z, direction across, half the width, name of the passage].
export const ENDS = [['iron', 374.4, 7, .03, 9, 'seteais'], ['iron', 382.6, 313, -.17, 9, 'monserrate']];
export const ARRIVAL = [374, 98, 25, -.25], CARD = { eye: [338, 118, 192], yaw: -1.78, pitch: -.03 };
export const REGALEIRA = { gate: ENDS[0].slice(1, 5), at: ARRIVAL }, MONSERRATE = { gate: ENDS[1].slice(1, 5), at: [380, 101, 296, Math.PI] };
export const CAVES = [];
// The arch: its middle z, the plane of its front, and how thick it is.
export const ARCH = { x: 179, z: 160, deep: 6 };
