// The plan of the hill of Pena in numbers: the forest path from the Moorish castle, a piece of the mountain road (Estrada da Pena), the gate of the park, the drive, and the rock with the palace, its gates, terraces and courtyards.
// Drawn after OpenStreetMap, pictures from above, heights of Google Street View and photos. One world of its own, 0.3 m per voxel. x grows to the south, z to the west, y upwards, turned like the old town.
// The guide with plans, measures and colours has the same numbers, its drawings are made by tools/hill-guide/pena.py. The palace has three quarters of its real size: x = 175 + (-1068 - north) x 2.5, z = 492.5 - 2.5 x east, y = 110 + (metres above the sea - 478) x 2.5.
// Road and drive keep their bends and their order, but are only a quarter to a third as long.

export const W = 512, H = 252, D = 640;
// Height of the free ground every 32 voxels, first line z 0, first number x 0.
export const GRID = [
  [18, 21, 23, 26, 29, 34, 39, 43, 47, 52, 56, 60, 64, 68, 72, 77, 82],
  [19, 23, 26, 29, 34, 40, 46, 50, 55, 59, 63, 66, 69, 72, 76, 81, 86],
  [20, 25, 29, 33, 38, 45, 52, 58, 63, 67, 70, 72, 73, 76, 80, 84, 89],
  [21, 27, 32, 37, 42, 49, 57, 64, 71, 75, 77, 77, 78, 80, 83, 88, 93],
  [22, 28, 35, 42, 48, 55, 63, 71, 78, 82, 83, 83, 82, 84, 87, 91, 97],
  [24, 29, 36, 47, 56, 63, 71, 79, 86, 89, 90, 89, 87, 87, 90, 95, 101],
  [26, 30, 38, 51, 62, 72, 80, 87, 92, 95, 96, 94, 91, 90, 93, 99, 105],
  [26, 33, 42, 54, 67, 79, 88, 94, 97, 97, 97, 96, 94, 94, 98, 103, 108],
  [27, 36, 47, 59, 72, 85, 96, 100, 101, 100, 100, 99, 98, 99, 102, 107, 112],
  [29, 40, 53, 66, 81, 94, 103, 107, 106, 104, 104, 103, 103, 103, 106, 110, 115],
  [33, 46, 61, 76, 93, 107, 114, 115, 112, 109, 107, 107, 106, 107, 108, 112, 117],
  [37, 53, 70, 89, 110, 124, 129, 128, 120, 113, 111, 110, 110, 109, 110, 114, 119],
  [41, 58, 77, 99, 129, 146, 149, 143, 131, 119, 117, 118, 115, 111, 110, 114, 119],
  [44, 61, 78, 100, 142, 163, 166, 158, 145, 133, 130, 129, 122, 115, 110, 113, 119],
  [45, 63, 81, 103, 136, 161, 172, 167, 157, 150, 147, 141, 130, 119, 111, 110, 115],
  [44, 62, 81, 100, 125, 149, 163, 165, 161, 159, 158, 148, 135, 122, 111, 107, 110],
  [41, 57, 74, 90, 111, 133, 148, 151, 152, 152, 151, 144, 133, 120, 109, 104, 106],
  [38, 52, 66, 79, 95, 112, 125, 129, 131, 133, 132, 129, 122, 111, 103, 100, 101],
  [34, 46, 57, 67, 78, 89, 98, 102, 104, 106, 106, 105, 100, 94, 91, 92, 95],
  [29, 39, 48, 56, 63, 71, 76, 79, 80, 81, 81, 81, 79, 77, 79, 83, 88],
  [24, 32, 38, 45, 50, 55, 59, 61, 61, 62, 62, 63, 63, 65, 69, 74, 80],
];
// Flat places: polygon [x, z], level, paving, wall below it.
export const PADS = [
  { n: 'Forecourt', p: [[419, 448.7], [417, 428.2], [419.3, 389.6], [421.5, 385.1], [460.2, 405.5], [463, 420], [466, 432], [452, 439.6]], y: 110, top: 'COBBLED', side: 'STONE2' }, // the end of the drive, under trees (A)
  { n: 'Square before the main gate', p: [[372, 474], [357, 462], [349, 456], [349, 442], [343, 429.3], [343, 416], [364.6, 416], [383, 416.7], [392, 438.4], [387.5, 456.7], [380, 470]], y: 135, top: 'COBBLED', side: 'STONE2' }, // (D)
  { n: 'Stables', p: [[361, 512.3], [391, 449], [437.5, 482.8], [421.5, 503.2], [387.5, 526]], y: 135, top: 'STEP', side: 'STONE2' }, // (P)
  { n: 'Terrace of the Triton', p: [[262, 459], [264, 442], [276, 444], [279, 440.7], [298.4, 445.2], [315.6, 450.9], [321.3, 457], [328, 468], [351, 491], [362, 501], [341.8, 500], [325, 494], [300.7, 478.3], [289.3, 470], [273.3, 459]], y: 162, top: 'PAVE', side: 'STONE2' }, // (G)
  { n: 'Pátio dos Arcos', p: [[243.6, 520.6], [233.4, 500], [243.6, 491], [250.5, 497.8], [248, 478], [262, 477], [273.3, 488.6], [287, 498], [314.4, 514.9], [309.9, 533], [284.7, 526.3]], y: 162, top: 'PAVE', side: 'STONE2' }, // (I)
  { n: 'Upper court', p: [[226.5, 502.3], [207, 481.8], [227.7, 468], [243, 491]], y: 175, top: 'PAVE', side: 'BOULDER2' }, // (K)
  { n: "Queen's terrace", p: [[244, 437.2], [244, 404], [248, 396], [254, 398], [254, 409], [261, 429.3], [261, 437.2]], y: 180, top: 'PATH', side: 'STONE2' }, // (M)
  { n: 'Red palace, east', p: [[169, 442], [168, 395], [228.4, 396.4], [231, 404], [231, 456.4], [229.3, 455.5], [214.7, 439.6]], y: 175, top: 'STEP', side: 'STONE2' },
  { n: 'Red palace, west', p: [[199, 496.4], [173.8, 464.6], [171.5, 441.9], [214.7, 439.6], [229.3, 455.5], [208, 471.4]], y: 175, top: 'STEP', side: 'STONE2' },
  { n: 'Yellow corner', p: [[248, 478.3], [231, 468], [231, 459], [257.3, 460], [263, 468]], y: 162, top: 'STEP', side: 'STONE2' },
  { n: 'Galleries', p: [[231, 459], [231, 404.6], [243.6, 404.6], [243.6, 437.2], [260.8, 437.2], [257.3, 459]], y: 162, top: 'STEP', side: 'STONE2' },
  { n: 'House of the Triton', p: [[273.3, 487.5], [260.8, 478.3], [268.8, 465.8], [284.7, 470.4], [297.3, 478.3], [287, 497.8]], y: 162, top: 'STEP', side: 'STONE2' },
  { n: 'Tiled house', p: [[287, 497.8], [298.4, 478.8], [325.8, 493.6], [315.6, 514.9]], y: 162, top: 'STEP', side: 'STONE2' },
  { n: 'Round tower', p: [[337.5, 502], [350, 507.5], [355.4, 520], [350, 532.5], [337.5, 538], [325, 537], [313, 535], [318, 515], [325, 507.5]], y: 162, top: 'STEP', side: 'STONE2' }, // (O)
];
// Road, drive, paths and stairs: centre line [x, z, y], half width r. In the order of a walk from the castle.
export const ROADS = [
  { n: 'path from the castle', kind: 'path', r: 3.4, top: 'PATH', side: 'STONE2', p: [[-8, 275, 30], [2, 268, 30], [12, 260, 30.4], [22, 246, 31.2], [30, 229, 32], [31, 221, 32]] },
  { n: 'Estrada da Pena', kind: 'road', r: 8, top: 'ASPHALT', side: 'STONE2', p: [[-8, 224, 31.4], [8, 222, 31.6], [28, 214, 32], [50, 180, 34], [66, 140, 37], [92, 112, 40], [130, 95, 43], [160, 62, 46], [183, 51, 48.6], [190, 50, 49]] },
  { n: 'Rampa da Pena', kind: 'drive', r: 5.6, top: 'COBBLED', side: 'STONE2', p: [[190, 50, 49], [255, 52, 59], [330, 72, 72], [390, 125, 82], [408, 168, 87.4], [410, 200, 91], [396, 218, 93], [366, 229, 95], [316, 238, 97.4], [272, 241, 99.4], [254, 248, 100], [254, 262, 100.8], [272, 274, 102], [330, 297, 105], [396, 336, 108], [428, 368, 109.8], [431, 390, 110], [430, 402, 110]] },
  { n: 'wooden steps', kind: 'stairs', r: 2.7, top: 'STEP', side: 'STONE2', p: [[415, 197, 91], [421, 206, 91.4], [422, 224, 94], [418, 244, 96.4], [420, 268, 99.4], [425, 292, 102.6], [427, 320, 106], [424, 344, 108.4], [421, 356, 109.4]] }, // the short cut at the bend
  { n: 'ramp to the palace', kind: 'drive', over: 1, r: 5.4, top: 'COBBLED', side: 'STONE2', p: [[424, 395, 110], [401.2, 397.3, 112], [378.3, 390.4, 114.6], [355.5, 382, 117.2], [319, 379.5, 121], [300, 381.5, 123.2], [288.6, 393, 125], [291, 407, 126.8], [305.3, 417, 128.8], [323.6, 421, 131.2], [336, 422, 133.4], [348, 424, 135]] }, // (B), and the arch (C) at its end
  { n: 'way in', kind: 'stairs', over: 1, r: 3.4, top: 'PAVE', side: 'STONE2', p: [[371, 440, 135], [360, 448, 136.6], [350, 450, 140.4], [341.8, 449.3, 143], [332, 448.6, 147], [323.6, 447.2, 150], [313.3, 438.4, 154], [297, 435.6, 158], [281, 432.6, 162], [273, 434, 162], [269, 441, 162], [268, 450, 162]] }, // main gate (E), arcade tunnel (F), up between the two walls
  { n: 'passage below the Triton', kind: 'path', r: 3, top: 'PAVE', side: 'STONE2', p: [[279, 459, 162], [275, 467, 162], [270, 478, 162], [265, 488, 162], [260, 497, 162]] }, // (H)
  { n: 'stairs beside the rock', kind: 'stairs', over: 1, r: 2.8, top: 'STEP', side: 'STONE2', p: [[261, 508, 162], [256, 502, 162], [250, 493, 166.4], [243, 482, 172], [238, 475, 175], [231, 473, 175]] }, // (J)
  { n: 'dark stair', kind: 'stairs', over: 1, r: 3.4, top: 'STEP', side: 'STONE2', p: [[230, 474, 175], [239, 465, 175.6], [246, 455, 177.6], [251, 444, 179.6], [252, 436, 180], [252, 428, 180]] }, // through the yellow house to the terrace of the queen, as nobody walks through the rooms here
  { n: 'walk around the walls', kind: 'path', r: 2.6, top: 'PAVE', side: 'STONE2', p: [[271, 438, 162], [266, 431.5, 162], [264.8, 424, 162], [264.6, 412, 162], [264, 398, 162.4], [256, 389, 163], [240, 384.6, 164], [219, 382, 165], [199, 380, 165], [177, 382.6, 165], [163, 391, 165], [156, 404, 165], [153, 418, 165], [153, 438, 165], [155, 456, 165], [161, 472, 165], [173, 487, 165], [186, 501, 164.6], [200, 514, 163.6], [216, 521, 162.6], [231, 520, 162], [242, 514, 162]] }, // (N)
];
export const TUNNELS = { gate: [[343, 449.3], [332, 448.6], [323.6, 447.2]], stair: [[238, 466], [246, 455], [251, 444], [252, 437]] };
// Where the ways end: [kind, middle x z, direction across, half the width, name of the passage].
export const ENDS = [['stakes', 7, 264.5, 1.0, 5.5, 'pena'], ['bus', 6, 222.4, 1.3, 9], ['park', 464, 425, 1.3, 9]];
// Where one comes in from the castle, and the postcard view.
export const ARRIVAL = [21, 31, 247, 2.7], CARD = { eye: [470, 215, 330], yaw: 2.2, pitch: -.14 };
export const CASTLE = { gate: ENDS[0].slice(1, 5), at: ARRIVAL };
// Where the camera has to stay close, because there is a roof (see regaleiraplan.js).
export const CAVES = [{ line: TUNNELS.gate, r: 5, y0: 140, y1: 156 }, { line: TUNNELS.stair, r: 5, y0: 172, y1: 186 }, { line: [[276, 465], [270, 478], [265, 487]], r: 5, y0: 160, y1: 170 }];
