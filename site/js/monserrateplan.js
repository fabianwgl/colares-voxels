// The plan of Monserrate in numbers: the road from Seteais, the gate, the way down past the arch of Vathek, the lake, the valley of ferns, the ruined chapel, the ponds, the Mexican garden, the big lawn and the palace.
// Drawn after OpenStreetMap, the visitor map, pictures from above and photos. One world of its own, 0.3 m per voxel. x grows to the south-east (138 degrees, along the palace), z to the south-west, y upwards.
// The park is a little less than half its real size, the palace two thirds, the chapel its real size. From metres east e and north n of the town palace: u = .643 (e + 2609) - .766 (n + 372), v = -.766 (e + 2609) - .643 (n + 372), x = 114 + u / .7, z = 110 + v / .6, y = 28 + (metres above the sea - 143) / .6.

export const W = 576, H = 200, D = 480;
// Heights that are known or follow from the slope between two known places, [x, z, y]. The free ground hangs between them.
const KNOWN = [
  [566, 160, 124], [545, 200, 122], [521, 234, 120], [470, 312, 115], [421, 352, 112], [400, 440, 110], [576, 300, 146], [540, 380, 152], [576, 480, 168], [470, 440, 142], [576, 60, 122], [576, 0, 112], // the road, and the hill above it
  [500, 60, 104], [470, 100, 104], [440, 160, 104], [395, 138, 89], [400, 60, 86], [330, 161, 77], [300, 50, 72], [274, 142, 66], [200, 20, 54], [100, 10, 42], [0, 0, 32], [0, 110, 42], // below the gate and behind the palace
  [114, 110, 59], [215, 110, 60], [126, 150, 56], [150, 200, 49], [174, 250, 41], [185, 290, 35], [50, 208, 53], [95, 260, 47], [0, 220, 40], [40, 270, 44], // palace and lawn
  [210, 305, 32], [186, 350, 32], [124, 351, 41], [82, 336, 43], [125, 392, 31], [60, 400, 30], [0, 340, 34], [0, 480, 29], [120, 470, 29], [220, 470, 34], [230, 390, 38], // ponds and Mexican garden
  [275, 292, 46], [300, 420, 66], [350, 470, 92], [350, 380, 88], [240, 230, 50], [265, 250, 46], [283, 224, 53], [331, 236, 68], [360, 230, 82], [312, 290, 57], [350, 295, 78], [395, 268, 95], [440, 275, 108], [420, 310, 106], [450, 210, 112],
];
const at = (x, z) => { let a = 0, b = 0; for (const [p, q, y] of KNOWN) { const w = 1 / ((x - p) ** 2 + (z - q) ** 2 + 60) ** 1.7; a += w * y; b += w; } return a / b; };
export const GRID = Array.from({ length: D / 32 + 1 }, (_, j) => Array.from({ length: W / 32 + 1 }, (_, i) => at(i * 32, j * 32)));
// Flat places: polygon [x, z], level, paving, wall below it, depth of the water.
export const PADS = [
  { n: 'Palace terrace', p: [[36, 78], [222, 78], [222, 142], [36, 142]], y: 60, top: 'PATH', side: 'STONE2' },
  { n: 'Ruined chapel', p: [[254, 258], [300, 258], [300, 302], [254, 302]], y: 45, top: 'EARTH', side: 'STONE2' },
  { n: 'Lago Hipocrene', p: [[418, 254], [427, 260], [427, 271], [420, 279], [408, 276], [403, 270], [404, 258], [409, 248]], y: 96, water: 2, top: 'BOULDER2', side: 'BOULDER2' },
  { n: 'Lily pond', p: [[204, 279], [198, 299], [194, 314], [194, 325], [200, 331], [212, 326], [221, 321], [226, 311], [225, 300], [219, 288], [216, 277], [209, 275]], y: 31, water: 2, top: 'BOULDER2', side: 'BOULDER2' },
];
// Roads and paths: centre line [x, z, y], half width r. The lawn is a very wide one, so that it falls evenly.
export const ROADS = [
  { n: 'Rua Barbosa du Bocage', kind: 'road', r: 8, top: 'ASPHALT', side: 'STONE2', p: [[584, 128, 125.4], [566, 160, 124], [545, 200, 122], [521, 234, 120], [497, 274, 117.6], [473, 310, 115], [450, 336, 113.4], [430, 354, 112.4], [412, 376, 111.6], [402, 400, 111], [400, 424, 110.4], [404, 452, 110], [412, 490, 109.4]] },
  { n: 'Relvado', kind: 'bridge', r: 45, top: 'LAWN', side: 'EARTH', p: [[126, 152, 57], [138, 186, 52], [152, 220, 46], [166, 252, 40.4], [176, 278, 36.6]] },
  { n: 'gate', kind: 'drive', r: 4.4, top: 'COBBLED', side: 'STONE2', p: [[521, 234, 120], [512, 227, 119.6], [505, 222, 119]] },
  { n: 'way to the arch of Vathek', kind: 'path', r: 2.9, top: 'COBBLED', side: 'STONE2', p: [[505, 222, 119], [499, 240, 117], [488, 256, 114.6], [474, 264, 112], [456, 266, 109], [440, 262, 106], [432, 252, 104], [426, 243, 102]] },
  { n: 'steps at the lake', kind: 'stairs', r: 2.7, top: 'STEP', side: 'STONE2', p: [[426, 243, 102], [416, 237, 100], [404, 239, 98], [397, 248, 97], [394, 260, 96.4], [391, 270, 95]] },
  { n: 'Vale dos Fetos', kind: 'path', r: 2.7, top: 'EARTH', side: 'STONE2', p: [[391, 270, 95], [384, 278, 91.4], [370, 288, 85.6], [356, 297, 80], [348, 297, 78], [347, 288, 76], [352, 276, 73.4], [346, 270, 71.4], [334, 278, 67.6], [322, 296, 62.4], [313, 309, 57.6], [302, 314, 53.4], [288, 313, 48.8], [276, 308, 45.4]] },
  { n: 'way to the pond', kind: 'path', r: 2.9, top: 'COBBLED', side: 'STONE2', p: [[276, 308, 45.4], [262, 310, 42.6], [250, 317, 39.4], [240, 326, 36.4], [230, 336, 33.8], [216, 344, 32.4], [203, 350, 32], [186, 350, 32]] },
  { n: 'Jardim do México', kind: 'path', r: 2.9, top: 'PATH', side: 'STONE2', p: [[186, 350, 32], [176, 360, 31.6], [165, 371, 31], [152, 378, 31], [140, 384, 31], [125, 390, 31], [103, 394, 31.4], [84, 390, 33], [74, 379, 36], [76, 366, 39.4], [84, 355, 42], [93, 349, 43]] },
  { n: 'upper way', kind: 'path', r: 2.7, top: 'PATH', side: 'STONE2', p: [[186, 350, 32], [180, 341, 33.4], [168, 338, 35.4], [151, 344, 37.6], [140, 348, 39], [123, 352, 41], [105, 352, 42.4], [93, 349, 43]] },
  { n: 'way of the roses', kind: 'path', r: 2.9, top: 'PATH', side: 'STONE2', p: [[93, 349, 43], [85, 336, 44], [86, 314, 45], [90, 285, 46.8], [89, 260, 49], [82, 238, 51.4], [68, 219, 53.6], [48, 206, 55.4], [32, 192, 57], [23, 172, 58.6], [20, 148, 59.6], [22, 126, 60], [32, 112, 60], [46, 110, 60]] },
  { n: 'way to the door', kind: 'drive', r: 4.4, top: 'PATH', side: 'STONE2', p: [[214, 110, 60], [226, 113, 60], [240, 124, 61.6], [256, 135, 64], [274, 142, 66], [292, 149, 68.4], [312, 156, 72.4], [330, 161, 76.4], [350, 163, 80.4], [369, 162, 84.4], [384, 150, 87.6], [398, 138, 90.4], [414, 130, 93.4], [431, 125, 96.6], [450, 114, 100.4], [470, 106, 104], [486, 105, 106.8], [495, 114, 109], [494, 128, 111], [482, 146, 113], [468, 166, 114.4], [460, 186, 115.6], [461, 204, 116.6], [472, 217, 117.6], [488, 223, 118.6], [505, 222, 119]] },
  { n: 'path of the scents', kind: 'path', r: 2.6, top: 'PATH', side: 'STONE2', p: [[282, 145, 67], [289, 160, 65.6], [296, 180, 63.4], [309, 204, 60.6], [315, 230, 57], [312, 254, 52.6], [309, 276, 48.6], [304, 292, 46.4], [294, 297, 45]] },
  { n: 'stairs of the terrace, west', kind: 'stairs', over: 1, r: 3.4, top: 'STEP', side: 'STONE2', p: [[88, 136, 60], [88, 141, 60], [88, 147, 57], [89, 154, 56.4]] },
  { n: 'stairs of the terrace, east', kind: 'stairs', over: 1, r: 3.4, top: 'STEP', side: 'STONE2', p: [[142, 136, 60], [142, 141, 60], [142, 147, 57], [142, 154, 56.4]] },
];
// Where the road ends: [kind, middle x z, direction across, half the width, name of the passage].
export const ENDS = [['iron', 563, 165.4, .51, 9, 'monserrate'], ['iron', 405.6, 459, -.18, 9]];
export const ARRIVAL = [555, 123, 181, -.5], CARD = { eye: [196, 66, 262], yaw: -2.76, pitch: .02 };
export const SETEAIS = { gate: ENDS[0].slice(1, 5), at: ARRIVAL };
export const CAVES = [];
// The palace: the middle of its hall, and how far the middles of the two towers lie from it.
export const PALACE = { x: 114, z: 110, y: 60, arm: 50 };
