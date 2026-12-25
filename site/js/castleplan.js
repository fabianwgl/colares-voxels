// The plan of the hill with the Moorish castle in numbers: the way from the old town past the church of Santa Maria into the forest, and the ground of the whole hill up to the castle.
// Drawn after OpenStreetMap, a height model without its trees, and photos. One world of its own, 0.3 m per voxel. x grows to the south, z to the west, y upwards, turned like the old town.
// The guide with map, heights and measures has the same numbers. Shortened: the castle about 1 : 2, the forest 1 : 2.8, the streets at the church 1 : 3.4, heights 1 : 2.3 (y = 30 + (metres above the sea - 262) x 1.476).

export const W = 512, H = 352, D = 640;
// Height of the free ground every 32 voxels, first line z 0, first number x 0.
export const GRID = [
  [30, 39, 43, 42, 39, 39, 43, 54, 69, 76, 85, 102, 122, 144, 158, 170, 188],
  [28, 42, 55, 56, 57, 52, 50, 55, 65, 68, 74, 85, 104, 126, 144, 159, 177],
  [31, 48, 61, 65, 69, 65, 60, 60, 63, 63, 65, 71, 84, 105, 130, 151, 168],
  [37, 56, 65, 73, 80, 82, 76, 71, 66, 66, 65, 65, 71, 86, 113, 137, 156],
  [56, 70, 82, 93, 100, 109, 105, 99, 93, 89, 84, 78, 75, 78, 97, 119, 140],
  [74, 88, 103, 116, 127, 133, 134, 132, 127, 122, 115, 109, 99, 87, 92, 112, 132],
  [94, 112, 125, 132, 142, 150, 155, 156, 147, 145, 142, 132, 120, 104, 99, 116, 134],
  [110, 131, 147, 150, 159, 169, 168, 170, 170, 167, 164, 152, 136, 119, 111, 125, 141],
  [121, 141, 160, 167, 177, 187, 183, 189, 191, 188, 183, 171, 154, 133, 123, 132, 149],
  [128, 149, 170, 188, 198, 204, 204, 208, 204, 197, 194, 188, 173, 150, 135, 142, 155],
  [129, 154, 182, 207, 222, 230, 231, 226, 214, 206, 206, 206, 194, 168, 146, 150, 162],
  [123, 152, 185, 214, 238, 258, 256, 242, 226, 216, 218, 222, 214, 193, 169, 166, 178],
  [118, 148, 183, 215, 245, 269, 267, 242, 237, 229, 230, 233, 228, 216, 201, 193, 194],
  [114, 143, 179, 211, 243, 268, 267, 243, 241, 241, 241, 244, 242, 235, 225, 211, 205],
  [113, 140, 176, 204, 236, 262, 264, 253, 248, 254, 250, 256, 256, 249, 242, 227, 217],
  [113, 138, 169, 197, 228, 254, 258, 257, 264, 274, 275, 279, 274, 265, 258, 245, 235],
  [111, 133, 161, 188, 216, 236, 245, 252, 266, 280, 294, 304, 296, 284, 277, 267, 262],
  [107, 129, 156, 179, 202, 223, 236, 246, 265, 284, 298, 305, 296, 290, 279, 270, 271],
  [101, 123, 148, 170, 191, 213, 229, 245, 268, 281, 288, 287, 282, 278, 267, 261, 266],
  [92, 112, 135, 159, 181, 205, 223, 248, 266, 267, 270, 267, 262, 257, 250, 249, 255],
  [83, 103, 124, 147, 171, 193, 212, 232, 247, 249, 249, 245, 239, 234, 231, 233, 238]
];
// Flat places: polygon (its lowest x and z have to be whole numbers), level, paving, wall below it.
export const PADS = [
  { n: 'Igreja de Santa Maria', p: [[48, 6], [88, 6], [88, 60], [62, 60], [58, 60.6], [58, 57], [48, 57]], y: 59, top: 'COBBLE', side: 'STONE2' },
  { n: 'yard of the church', p: [[88, 14], [114, 14], [114, 58], [100, 60], [98, 62.5], [88, 60.5]], y: 61, top: 'PATH', side: 'STONE2' },
  { n: 'earth beside the steps', p: [[73, 125], [83, 123], [82, 135], [80, 141], [74, 139]], y: 88, top: 'PATH', side: 'STONE2' },
  { n: 'first bend', p: [[14, 257], [21, 253], [31, 258], [41, 264], [44, 275], [34, 279], [20, 277], [12, 268]], y: 153, top: 'PAVE', side: 'STONE2', wood: 1 }, // room for the bench, the rock seat and the view (6)
  { n: 'second view', p: [[197, 225], [201, 218], [212, 215.5], [223, 218], [228, 225], [226, 229], [199, 231]], y: 172, top: 'PATH', side: 'STONE2', wood: 1 }, // a clearing over the valley (8)
  { n: 'yard of São Pedro', p: [[266, 368], [292, 366], [304, 362], [307, 372], [303, 384], [288, 388], [268, 384]], y: 219, top: 'COBBLE', side: 'STONE2', wood: 1 }, // in front of the door (12)
  { n: 'Alcáçova', p: [[172, 393], [188, 394], [192, 404], [188, 420], [178, 423], [172, 419]], y: 270, top: 'PATH', side: 'STONE2' }, // the ruined rooms (H)
  { n: 'terrace with the well', p: [[233, 412], [256, 411], [258, 433], [236, 436], [230, 424]], y: 239, top: 'PATH', side: 'STONE2' }, // (B)
  { n: 'Praça de Armas', p: [[197, 476], [214, 468], [242, 474], [246, 492], [232, 514], [225, 521], [222, 541], [204, 527], [191, 504], [188, 495], [197, 491]], y: 249, top: 'PATH', side: 'STONE2' },
];
// Streets and ways in the order of the walk: centre line [x, z, y], half width r. A letter or number in the name of a point is its place in the guide.
// `wood`: the path in the forest, slabs of granite between banks, low walls and rocks, see castlewood.js. `rough`: laid out only so that the heights are right and one can walk up; what comes next gives it its walls and gates.
export const ROADS = [
  { n: 'Calçada dos Clérigos', kind: 'road', r: 4, top: 'COBBLE', side: 'STONE2', p: [[-6, 105, 45], [8, 101, 47], [23, 89, 50.5], [36, 75, 54], [48, 66, 57], [62, 62.5, 58], [78, 62.5, 59], [94, 65, 61], [110, 71.5, 65.5], [126, 80, 71]] },
  { n: 'Rua da Trindade', kind: 'road', r: 4, top: 'COBBLE', side: 'STONE2', p: [[126, 80, 71], [142, 81, 72], [170, 77, 71], [200, 75, 68], [232, 73, 65], [262, 62, 63], [286, 42, 62], [299, 20, 62], [302, -6, 62]] },
  { n: 'Rampa do Castelo', kind: 'lane', r: 3.8, top: 'COBBLE', side: 'STONE2', p: [[126, 80, 71], [116, 90, 74], [105, 102, 78.2], [95, 114, 82.6], [87.5, 124, 86.6], [84, 133, 90]] },
  { n: 'Escadinhas de São Miguel', kind: 'stairs', r: 2.7, top: 'STEP', side: 'STONE2', p: [[84, 133, 90], [84, 135, 90], [84, 157, 101], [84, 159, 101]] }, // the 11 steps
  { n: 'Caminho de Santa Maria', kind: 'path', r: 3.4, top: 'COBBLE', side: 'STONE2', p: [[84, 159, 101], [82, 165, 102], [74, 171, 104.5], [66, 174, 107], [56, 174, 110], [47, 175, 111]] }, // through the first gate (4)
  { n: 'steps to the first bend', kind: 'stairs', wood: 1, r: 3.2, top: 'COBBLE', side: 'STONE2', p: [[47, 175, 111], [38, 180, 113], [35, 188, 116], [42, 195, 119], [56, 198, 123.5], [70, 201, 128], [78, 208, 131.5], [72, 217, 135], [56, 228, 141], [40, 242, 147.5], [29, 254, 152], [27, 262, 153]] }, // the 151 steps (5)
  { n: 'quiet stretch', kind: 'path', wood: 1, r: 3.5, top: 'PAVE', side: 'STONE2', p: [[27, 262, 153], [33, 270, 153.4], [46, 271, 155], [62, 266, 157], [86, 256, 160], [109, 247, 163], [149, 240, 167], [184, 236, 170], [211, 231, 172], [240, 229, 173], [262, 229, 174]] }, // first bend (6), rocks (7), second view (8), second gate (9)
  { n: 'steps behind the second gate', kind: 'stairs', wood: 1, r: 3, top: 'COBBLE', side: 'STONE2', p: [[262, 229, 174], [267, 231, 174.6], [270, 236, 176], [267, 242.5, 179], [260, 246, 181], [253, 246.5, 181]] }, // the 13 steps
  { n: 'hairpin at the outer wall', kind: 'path', wood: 1, r: 3.2, top: 'PAVE', side: 'STONE2', p: [[253, 246.5, 181], [232, 248, 182], [213, 250, 183.5], [203, 254, 185], [199, 261, 187], [206, 267, 188.5], [222, 268, 190.5], [248, 269, 194], [270, 272, 197.5], [298, 281, 201], [313, 289, 203], [318, 297, 204.5]] }, // hairpin (10)
  { n: 'way up to São Pedro', kind: 'path', wood: 1, r: 3.2, top: 'PAVE', side: 'STONE2', p: [[318, 297, 204.5], [309, 303, 205], [292, 302, 205.8], [276, 299, 206.5]] }, // the fork to Pena
  { n: 'steps in the rock', kind: 'stairs', wood: 1, r: 2.9, top: 'STONE', side: 'STONE2', p: [[276, 299, 206.5], [268, 299.5, 207], [263.5, 304, 208.6], [265, 311, 211.4], [271, 316, 212.4]] }, // the first 8 steps cut into the rock (11)
  { n: 'between the rocks', kind: 'path', wood: 1, r: 3, top: 'PAVE', side: 'STONE2', p: [[271, 316, 212.4], [279, 320, 213.6], [284, 327, 215]] },
  { n: 'last steps', kind: 'stairs', wood: 1, r: 2.9, top: 'STONE', side: 'STONE2', p: [[284, 327, 215], [288, 336, 219]] }, // the other 7
  { n: 'around São Pedro', kind: 'path', wood: 1, r: 3.2, top: 'PAVE', side: 'STONE2', p: [[288, 336, 219], [297, 344, 219], [301, 354, 219], [300, 366, 219], [292, 376, 219]] }, // church (12)
  { n: 'way to the castle gate', kind: 'path', wood: 1, r: 3.4, top: 'PAVE', side: 'STONE2', p: [[278, 377, 219], [271, 373, 221], [264, 367, 224], [254, 357, 228], [244, 354, 230], [237, 364, 232], [232, 382, 234.4], [231, 393, 235], [231, 408, 235]] }, // gate (A)
  { n: 'way to the square', kind: 'path', wood: 1, r: 3.4, top: 'PATH', side: 'STONE2', p: [[231, 408, 235], [229, 420, 238], [226, 440, 242.5], [223, 460, 247], [221, 482, 249]] }, // well (B), square (C)
  { n: 'steps to the north wall', kind: 'stairs', wood: 1, r: 2.9, top: 'STONE', side: 'STONE2', p: [[200, 484, 249], [196, 484.6, 249], [178.6, 487, 257.6], [176, 487.4, 258]] }, // steps in the rock (E)
  { n: 'steps at the small gate', kind: 'stairs', wood: 1, r: 2.9, top: 'STONE', side: 'STONE2', p: [[226, 516, 249], [230, 526, 249], [236, 544, 257.6], [236, 547, 258]] }, // Porta da Traição (J)
  { n: 'winding path below the royal tower', kind: 'path', wood: 1, r: 3, top: 'PATH', side: 'STONE2', p: [[333, 547, 304], [327, 538, 302.4], [329, 526, 300], [323, 516, 297], [314, 522, 294], [313, 534, 291], [304, 543, 288.5], [293, 530, 284.5], [298, 504, 278], [305, 487, 273.5], [297, 480, 271], [284, 492, 267], [274, 494, 264], [270, 482, 261], [258, 482, 256], [246, 494, 250.5], [238, 497, 249]] }, // through trees and rocks (N)
  { n: 'way to Pena', kind: 'path', rough: 1, r: 3.4, top: 'PATH', side: 'STONE2', p: [[318, 297, 204.5], [336, 302, 202], [360, 312, 198], [380, 322, 194], [402, 335, 190], [418, 343, 188], [434, 357, 190], [446, 376, 197], [456, 396, 205], [468, 418, 213], [480, 434, 219], [492, 448, 224], [502, 458, 226], [520, 474, 227]] }, // guard's house (13), tower with a passage (14)
];
// Strips of ground that keep their height beside a way: half their width, and their line. The foot of the outer wall stands on the first one, so that it rises straight from the lower way to the upper one.
export const SHELVES = [[1.6, [[204, 238, 172.4], [212, 236.6, 172.6], [232, 235.4, 173.2], [250, 235.4, 174]]]];
// Bare rock on the map, as outlines [x, z]. `y`: how far it stands out of the ground around it.
export const ROCKS = [
  { p: [[177, 291], [188, 279], [159, 274], [160, 283]], y: 4 }, { p: [[130, 374], [147, 369], [162, 345], [152, 340], [143, 349], [112, 335], [90, 302], [61, 330], [67, 338], [89, 338], [92, 352], [53, 385], [50, 400], [61, 409], [81, 404], [108, 384], [119, 363]], y: 5 },
  { p: [[175, 495], [162, 467], [147, 457], [141, 400], [124, 395], [106, 432], [111, 438], [130, 432], [133, 456], [125, 475], [146, 498], [156, 549], [172, 545]], y: 6 }, { p: [[126, 529], [120, 509], [111, 527]], y: 4 }, { p: [[315, 171], [309, 181], [297, 181], [304, 170]], y: 4 },
  { p: [[227, 537], [243, 550], [246, 603], [290, 595], [323, 556], [342, 556], [336, 540], [358, 531], [351, 524], [362, 529], [386, 490], [360, 425], [310, 428], [258, 440], [262, 486], [240, 526]], y: 3 },
  { p: [[341, 602], [326, 594], [315, 607], [297, 593], [252, 612], [237, 602], [238, 587], [213, 586], [208, 640], [313, 640]], y: 4 }, { p: [[436, 599], [441, 565], [455, 537], [433, 525], [419, 542], [408, 607], [416, 637], [434, 640], [441, 626]], y: 5 }, { p: [[340, 640], [345, 624], [357, 632], [354, 640]], y: 4 }, { p: [[511, 588], [502, 585], [492, 640], [511, 640]], y: 4 },
];
// Single rocks beside the lower part of the way: [x, z, radius]. The first 12 are on the map between the houses and the lane, the last one lies at the first gate.
export const BOULDERS = [[64, 100, 4], [69, 107, 4.4], [84, 97, 2.4], [65, 112, 2.6], [57, 117, 2.6], [58, 108, 1.8], [50, 101, 1.8], [40, 118, 2.4], [47, 127, 5.4], [27, 123, 3.2], [20, 118, 3.2], [77, 183, 8.4]];
// Rocks beside the path in the forest: [x, z, half their length, how far they are lifted, tilt, turn, how flat]. At the rocks of the quiet stretch (7) a large one lies on two others and hangs over the edge of the path. Places are a guess, sizes and shapes are from photos.
export const STONES = [
  [49, 257, 5], [21, 284, 4], [48, 284, 5.4, 0, .2], [55, 280, 2.8], [68, 238, 5], [58.5, 238, 2.9], [43.4, 248, 3.4], [47, 221, 5], [28, 235, 6], [84, 226, 6.4, 0, .15], // stairs and first bend
  [74, 273, 4.6], [88, 269, 6], [66, 254.6, 2.6], [97, 260.6, 5.4], [107, 263, 6], [101.6, 259, 8.4, 9.5, .22, .3, .6], [118, 262.5, 12, 0, .1, .2], [131, 257, 7, 0, .2], [139, 252.6, 4], [118, 234.4, 6.4], [109, 238.4, 4.4], [127.6, 233, 5], // the quiet stretch
  [152, 250.6, 4.6], [163, 249, 3.4], [177, 247.4, 4.2], [192, 243.6, 3.6], [150, 228, 4.4], [178, 225, 5], [190, 221.6, 3], [236, 219, 4], [244, 214, 6],
  [214, 259, 4], [222, 258.4, 3], [238, 258.4, 4.8], [252, 257, 3.6], [214, 282, 6], [230, 281, 7.5, 0, .2], [243, 283.6, 5], [262, 283, 4.6], [281, 289.6, 5.2], [300, 292, 4], [327, 288, 4], // the hairpin
  [272.4, 307, 5], [253.6, 300, 7.4, 0, .2], [255.6, 312, 8.4], [256.8, 306.2, 7.8, 10, -.24, 1.2, .62], [262, 322.4, 6.4], [270.6, 327.4, 6], [276, 333.4, 3.6], [266.6, 290, 5.6], [285.6, 313.6, 4.8], [291.6, 321, 3.8], // the steps in the rock
  [261, 349, 6], [258, 360, 7, 0, .15], [313, 372, 5], [308, 390, 6], [283, 394, 4.6],
];
// Places from which one looks out over the land: x, z, height, direction, half the angle, how far trees stay below the view. The first bend over the plain in the north, the second view over the valley in the east.
export const LOOKOUTS = [[17, 262, 153, -Math.PI / 2, 1.2, 70], [212, 222, 172, Math.PI, .6, 224], [348, 538, 321, Math.PI / 2, .5, 150, .24], [170, 428, 272, -Math.PI / 2, .75, 40, .3]]; // and from the royal tower over to Pena, from the second tower over the town. The last number: how steeply the tops of the trees fall away, half as much as they are distant if it is missing
// The wall of the castle on which one walks, from the keep over the north side to the royal tower: [x, z, height of the way on it]. The land lies to the right of somebody who walks up to the royal tower, the castle to the left.
export const WALK = [[171, 396, 270], [173, 406, 270], [174, 416, 270], [174, 422, 271], [174, 442, 271], [168, 451, 270], [162, 460, 267], [163, 470, 262], [171, 485, 258], [191, 504, 256], [204, 527, 256], [219, 541, 257], [230, 550, 258], [234, 568, 262], [236, 588, 267], [250, 606, 272], [273, 605, 278], [290, 597, 284], [308, 580, 292], [329, 557, 301], [340, 543, 307]];
// What stands on it and beside it. walls: only to be seen. towers: at the way near [x, z], half their width along the wall, how far they stand out. gaps: here the inner edge is open, [x, z, half the width]. doors: in the inner face of the wall, [x, z, y, width, height, kind].
export const FORT = {
  walls: [[[224, 399, 249], [225, 380, 256], [213, 389, 260], [196, 385, 268], [180, 378, 275]], [[238, 400, 251], [267, 402, 248], [297, 414, 246], [313, 411, 245]]],
  gate: { x: 231, z: 400, y: 235, half: 8.5, deep: 7, top: 254 },
  towers: [{ n: 'Torre de menagem', kind: 'keep', x: 170, z: 396, end: -1, half: 7.5, deep: 13, high: 9, off: 0 }, { n: 'second tower', kind: 'tower', x: 174, z: 428, half: 8.5, deep: 16, high: 16, door: 1 }, { n: 'small tower', kind: 'deck', x: 163, z: 471, half: 5.5, deep: 9 }, { n: 'tower with the rail', kind: 'deck', x: 203, z: 525, half: 7.5, deep: 11, rail: 1 }, { n: 'west tower', kind: 'tower', x: 249, z: 605, half: 6.5, deep: 13, high: 11, door: 1 }, { n: 'Torre Real', kind: 'royal', x: 340, z: 543, end: 1, half: 10.5, deep: 21, off: 0 }],
  gaps: [[173, 405, 4.6], [174.5, 489.5, 4.8], [233, 549, 3.6], [335, 549, 4.4]],
  doors: [[208, 531, 249, 5, 6.4, 'iron']],
  rooms: [[[182, 396, 270], [181, 404, 270], [187, 408, 270]], [[179, 411, 270], [186, 413, 270]], [[190, 398, 270], [191, 404, 270], [189, 411, 270]]],
  rocks: [[218, 391, 8.5, 2, .12, .4], [217, 386, 7, 9, -.2, 1.4, .6], [219, 404, 5], [159, 446, 6], [153, 456, 7], [246, 619, 8, 0, .1], [236, 612, 7], [256, 622, 6, 4], [284, 610, 7], [303, 592, 7.5, 0, .2], [322, 574, 7], [342, 561, 8, 0, .1], [354, 561, 9, 1, .15, .6], [366, 552, 8], [368, 540, 7], [362, 526, 7.5, 0, .1], [350, 524, 5], [262, 594, 7, 0, .1], [280, 584, 8, 0, .15], [250, 584, 5.5], [296, 566, 7], [310, 558, 6], [187, 476, 5.5], [181, 477, 4.5], [186, 494, 3.4], [240, 541, 4.4], [230, 532, 3], [320, 540, 6, 0, .1], [288, 510, 6], [281, 482, 5], [262, 494, 5.6], [316, 498, 7]],
  well: [247, 424], benches: [[209, 508, 0], [204, 499, 1], [240, 484, 1], [214, 477, 0]], flags: [[169, 385, 18, 'today'], [166, 428, 14, 'cross'], [155, 473, 14, 'shield'], [196, 531, 14, 'green'], [292, 603, 13, 'shield'], [360, 533, 13, 'cross']],
};
// Where streets end: [kind, middle x z, direction, half the width, name of the passage]. The street to the south is being paved. In the forest a fence of chestnut stakes closes the way to Pena at the fork, which is not built yet.
export const ENDS = [['iron', 7, 101.5, Math.PI / 2, 6, 'saldanha'], ['works', 154, 79.5, Math.PI / 2, 6], ['stakes', 334, 301.4, Math.PI / 2 + .3, 5.5, 'pena'], ['iron', 499, 455, Math.PI / 4, 5]];
// Houses beside the street: corner x z, size, floor, number of floors. Places from the map, sides that no picture shows are a guess.
export const HOUSES = [
  { n: 'pink house below the church', x: 22, z: 44, w: 18, d: 16, y: 55, fl: 1 }, { n: 'house below the wall', x: 8, z: 60, w: 15, d: 20, y: 39, fl: 1 }, { n: 'grey house', x: 46, z: 73, w: 15, d: 16, y: 57, fl: 2 },
  { n: 'long pink house', x: 114, z: 50, w: 11, d: 19, y: 61, fl: 2 }, { n: 'long pink house, upper part', x: 125, z: 55, w: 13, d: 18, y: 70, fl: 1 }, { n: 'house behind the green gate', x: 127, z: 92, w: 18, d: 15, y: 73, fl: 2 }, { n: 'villa', x: 70, z: 100, w: 13, d: 15, y: 74, fl: 1 },
];
// Where one comes in from the old town, and the postcard view.
export const ARRIVAL = [22, 51, 90, 2.4], CARD = { eye: [-60, 150, 40], yaw: -2.5, pitch: -.05 };
export const SALDANHA = { gate: ENDS[0].slice(1, 5), at: ARRIVAL };
export const PENA = [317, 205, 296.5, -2.1]; // where one stands who comes from Pena
