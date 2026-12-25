// The plan of Quinta da Regaleira in numbers: the road from the old town of Sintra along the garden wall (Rua Barbosa du Bocage), and behind the wall the steep garden with its paths, its flat places and the deep well.
// Drawn after OpenStreetMap, heights of Google Street View, a height model without its trees, and photos. One world of its own, 0.3 m per voxel. x grows to the south, z to the west, y upwards, turned like the old town.
// The guide with map, heights and photos has the same numbers, its drawings are made by tools/west-guide/reg.py. Garden and heights are half as large as in reality, palace and chapel two thirds, the road is a quarter shorter, well and tunnels are as wide as the real ones:
// x = 16 + (-115 - north) / .6, z = 205 + (-362 - east) / .6 in the garden and 205 - (east + 362) x 1.195 along the road, y = 30 + (metres above the sea - 212) / .6.

export const W = 512, H = 252, D = 640;
// Height of the free ground every 32 voxels, first line z 0, first number x 0.
export const GRID = [
  [17, 17, 18, 19, 19, 20, 23, 25, 30, 35, 42, 49, 58, 68, 79, 90, 102],
  [15, 16, 17, 17, 19, 19, 20, 23, 26, 31, 34, 37, 46, 61, 75, 87, 98],
  [13, 14, 15, 16, 18, 19, 20, 20, 21, 23, 25, 29, 41, 63, 79, 93, 103],
  [12, 13, 14, 15, 17, 18, 19, 19, 19, 20, 25, 33, 48, 69, 86, 100, 113],
  [13, 13, 14, 15, 17, 18, 19, 19, 20, 26, 34, 45, 59, 76, 90, 105, 120],
  [15, 15, 16, 17, 18, 19, 20, 22, 28, 36, 48, 60, 70, 81, 94, 109, 124],
  [17, 18, 18, 19, 19, 22, 25, 29, 38, 49, 58, 68, 79, 89, 100, 113, 127],
  [19, 19, 20, 21, 24, 26, 28, 34, 46, 53, 62, 74, 85, 95, 108, 120, 134],
  [20, 24, 26, 29, 28, 29, 29, 37, 46, 56, 67, 80, 92, 105, 117, 130, 144],
  [26, 30, 32, 31, 31, 30, 34, 42, 49, 61, 76, 86, 100, 114, 126, 139, 152],
  [32, 36, 36, 33, 34, 36, 43, 51, 63, 72, 83, 93, 107, 116, 131, 147, 159],
  [39, 40, 42, 42, 43, 44, 55, 66, 76, 80, 88, 98, 111, 122, 139, 153, 163],
  [41, 45, 48, 44, 46, 58, 68, 76, 82, 89, 95, 104, 117, 131, 149, 162, 169],
  [41, 45, 49, 52, 62, 68, 74, 80, 85, 92, 102, 109, 126, 138, 156, 168, 175],
  [39, 46, 52, 56, 65, 71, 75, 81, 89, 100, 113, 123, 134, 144, 158, 170, 178],
  [39, 48, 55, 60, 67, 75, 76, 84, 96, 108, 123, 133, 142, 150, 162, 171, 178],
  [32, 45, 55, 63, 67, 74, 80, 90, 102, 115, 129, 138, 147, 155, 163, 172, 178],
  [33, 46, 60, 67, 70, 76, 80, 94, 104, 117, 130, 145, 151, 158, 165, 172, 179],
  [36, 50, 62, 70, 74, 78, 84, 94, 103, 118, 129, 143, 153, 160, 165, 170, 175],
  [43, 55, 66, 76, 78, 83, 90, 97, 103, 116, 127, 140, 150, 157, 163, 167, 174],
  [51, 59, 69, 74, 80, 86, 92, 96, 101, 110, 121, 135, 144, 150, 156, 164, 171],
];
// Flat places: polygon [x, z], level, paving, wall below it. `water`: how deep it is.
export const PADS = [
  { n: 'Patamar dos Deuses', p: [[121, 344], [196, 294], [207, 285], [217, 271], [236, 223], [244, 227], [250, 232], [241, 241], [233, 260], [228, 273], [229, 284], [238, 303], [226, 305], [214, 301], [209, 303], [136, 351], [126, 355]], y: 44, top: 'OCHRE', side: 'STONE2' },
  { n: 'Palace', p: [[29, 378], [63, 352], [103, 404], [69, 430]], y: 53, top: 'STEP', side: 'STONE2' },
  { n: 'terrace before the palace', p: [[30, 379], [27.4, 372], [27, 365], [30, 359.6], [37, 355], [50, 353], [65, 351.6], [67, 357], [63, 356]], y: 53, top: 'PAVE', side: 'STONE2' },
  { n: 'court of the palace', p: [[69, 430], [103, 404], [113, 414], [110, 432], [100, 446], [86, 450], [76, 442]], y: 53, top: 'PAVE', side: 'STONE2' },
  { n: 'Casa da Renascença', p: [[93, 468], [110, 460], [117, 473], [99, 482]], y: 57, top: 'STEP', side: 'STONE2' },
  { n: 'long house', p: [[107, 493], [117, 486], [140, 518], [131, 525]], y: 64, top: 'STEP', side: 'STONE2' },
  { n: 'square of the chapel', p: [[132, 420], [141, 414], [152, 428], [150, 438], [140, 438]], y: 70, top: 'PAVE', side: 'STONE2' },
  { n: 'Chapel', p: [[141, 416], [162, 397], [172, 408], [151, 427]], y: 70, top: 'STEP', side: 'STONE2' },
  { n: 'Greenhouse', p: [[219, 409], [212, 400], [177, 428], [176, 436], [180, 441]], y: 77, top: 'STEP', side: 'STONE2' },
  { n: 'Cocheiras', p: [[166, 570], [194, 542], [187, 537], [187, 531], [193, 524], [218, 546], [200, 568], [178, 584]], y: 76, top: 'STEP', side: 'STONE2' },
  { n: 'terrace of the tower', p: [[229, 367], [240, 361], [254, 368], [251, 384], [244, 397], [235, 396], [228, 383]], y: 80, top: 'OCHRE', side: 'STONE2' },
  { n: 'Oficina das Artes', p: [[237, 562], [237, 552], [259, 550], [276, 556], [277, 582], [248, 584]], y: 101, top: 'STEP', side: 'STONE2' },
  { n: 'Patamar do Ténis', p: [[363, 283], [387, 291], [371, 327], [365, 344], [341, 356], [337, 356], [344, 340], [344, 327]], y: 105, top: 'OCHRE', side: 'STONE2' },
  { n: 'Terraço dos Mundos Celestes', p: [[287, 473], [326, 435], [334, 439], [346, 455], [333, 468], [316, 485], [306, 498], [293, 487]], y: 125, top: 'PAVE', side: 'STONE2' },
  { n: 'Portal dos Guardiães', p: [[331, 473], [340, 482], [351, 494], [346, 503], [339, 506], [329, 494]], y: 133, top: 'OCHRE', side: 'STONE2' },
  { n: 'Poço Iniciático', p: [[413, 504], [413, 522], [401, 534], [383, 534], [371, 522], [371, 504], [383, 492], [401, 492]], y: 147, top: 'OCHRE', side: 'STONE2' },
  { n: 'Poço Imperfeito', p: [[400, 431], [400, 439], [394, 445], [386, 445], [381, 439], [381, 431], [386, 426], [394, 426]], y: 133, top: 'OCHRE', side: 'STONE2' },
  { n: 'Lago da Gruta do Labirinto', p: [[259, 231], [265, 235], [268, 245], [266, 258], [260, 269], [251, 278], [243, 281], [240, 277], [245, 268], [250, 256], [253, 243]], y: 44, water: 2, top: 'BOULDER2', side: 'BOULDER2' },
  { n: 'Lago da Cascata', p: [[331, 403], [329, 412], [332, 422], [340, 428], [351, 431], [357, 426], [356, 417], [352, 408], [344, 404], [337, 400]], y: 100, water: 2, top: 'BOULDER2', side: 'BOULDER2' },
];
// Road, drives, paths and stairs: centre line [x, z, y], half width r. In the order of a walk from the town.
export const ROADS = [
  { n: 'Rua Barbosa du Bocage', kind: 'road', r: 8, top: 'ASPHALT', side: 'STONE2', p: [[293, -8, 37], [296, 6, 37], [304, 17, 36.8], [318, 24, 36.6], [334, 28, 36.4], [352, 35, 36.2], [368, 45, 36], [377, 56, 36], [378, 68, 36], [371, 80, 35.8], [357, 96, 35.5], [337, 116, 35], [313, 138, 34], [287, 156, 33], [262, 173, 32], [248, 185, 31.6], [239, 197, 31.4], [229, 212, 31.2], [207, 259, 30.2], [199, 273, 30], [187, 284, 30], [149, 309, 31.2], [113, 332, 32.8], [101, 336.5, 33.3], [70, 340, 36], [43, 343, 38.6], [28, 347.5, 40], [19, 356, 41.2], [16, 367, 42.2], [19, 380, 43.6], [30, 395, 45.6], [60, 435, 51], [69, 447, 53], [75, 458, 54.4], [81, 472, 56.4], [97, 510, 63], [120, 541, 69], [126, 551, 70.4], [127, 562, 71.4], [126, 577, 72.6], [121, 617, 76], [118, 648, 78.6]] },
  { n: 'drive from the main gate', kind: 'drive', r: 4, top: 'PAVE', side: 'STONE2', p: [[101, 337, 33.3], [105, 348, 33.4], [108, 359, 34], [112, 371, 35.6], [120, 378.5, 37.6], [129, 379.5, 39.4], [136, 372, 41.2], [145, 363, 43], [166, 356, 45.8], [190, 340, 49.6], [203, 331, 51.8], [212, 330, 53.2], [216, 336, 54.4], [212, 346, 56.2], [200, 359, 58.6], [180, 377, 62], [162, 388, 64.8], [146, 398, 67.4], [135, 409, 69.6], [132, 419, 70]] },
  { n: 'drive to the round tower', kind: 'drive', r: 3.8, top: 'PAVE', side: 'STONE2', p: [[144, 434, 70], [156, 436, 70], [167, 427, 70], [177, 411, 70], [191, 386, 69.6], [208, 371, 69], [227, 354, 69], [239, 346, 69.6], [262, 335, 72.6], [274, 332, 74.4], [288, 336, 76.8], [302, 337, 79.4], [314, 329, 82], [325, 318, 84.4], [331, 307, 86.2], [338, 305, 87], [343, 312, 88], [341, 327, 89.4], [340, 339, 90.2], [335, 352, 90.6], [325, 362, 90], [312, 368, 88.6], [286, 367, 85.2], [266, 367, 82.2], [250, 374, 80]] },
  { n: 'way from the round tower to the lake', kind: 'drive', r: 3.6, top: 'OCHRE', side: 'STONE2', p: [[243, 384, 80], [239, 397, 80.6], [244, 410, 82], [256, 416, 84], [274, 416, 87], [286, 412, 89], [300, 407, 92], [314, 402, 95.4], [326, 396, 99], [336, 391, 102]] },
  { n: 'way from the old stables', kind: 'drive', r: 4, top: 'OCHRE', side: 'STONE2', p: [[127, 575, 72.6], [140, 573, 72.6], [152, 567, 73.6], [165, 548, 75.4], [178, 527, 77], [200, 497, 79], [224, 464, 81], [242, 434, 82.8], [256, 416, 84]] },
  { n: 'ramp to the chapel', kind: 'drive', r: 3.6, top: 'PAVE', side: 'STONE2', p: [[97, 438, 53], [104, 442, 54.4], [114, 442, 57.8], [125, 438, 62.4], [133, 432, 66.6], [139, 427, 70]] },
  { n: 'way in at the palace', kind: 'path', r: 3.4, top: 'PAVE', side: 'STONE2', p: [[69, 447, 53], [80, 442, 53], [88, 438, 53]] },
  { n: 'path below the palace', kind: 'path', r: 3, top: 'OCHRE', side: 'STONE2', p: [[114, 428, 54], [119, 416, 52.4], [114, 403, 50], [105, 391, 47.4], [95, 378, 45.4], [85, 365, 44.4], [80, 357, 44]] },
  { n: 'bends below the palace', kind: 'path', r: 2.7, top: 'OCHRE', side: 'STONE2', p: [[85, 365, 44.4], [92, 366, 42.8], [99, 372, 40.4], [106, 377, 37.6], [111, 373, 35.6]] },
  { n: 'path over the gate', kind: 'bridge', r: 2.6, top: 'PAVE', side: 'STONE2', p: [[126, 346, 44], [120, 348, 46], [113, 350.6, 48], [104, 351.6, 48], [95, 352, 47.4], [86, 354, 45.4], [80, 357, 44]] },
  { n: 'terrace to the drive', kind: 'path', r: 2.8, top: 'OCHRE', side: 'STONE2', p: [[130, 350, 44], [138, 356, 43.6], [146, 363, 43]] },
  { n: 'terrace to the bend', kind: 'path', r: 2.8, top: 'OCHRE', side: 'STONE2', p: [[232, 302, 44], [230, 312, 46.8], [224, 323, 50.4], [215, 331, 53.6]] },
  { n: 'path at the lake of the labyrinth', kind: 'path', r: 2.8, top: 'OCHRE', side: 'STONE2', p: [[245, 229, 44], [254, 219, 46.4], [264, 220, 48.6], [274, 229, 50.4], [277, 244, 51.8], [277, 264, 53], [274, 284, 54.6], [273, 300, 57], [271, 315, 60.4], [260, 324, 63.6], [247, 333, 67.4], [240, 345, 69.6]] },
  { n: 'path from the terrace', kind: 'path', r: 2.8, top: 'OCHRE', side: 'STONE2', p: [[234, 299, 44], [246, 300, 46.6], [257, 294, 49.6], [267, 284, 52], [276, 270, 53.2]] },
  { n: 'steps at the garden wall', kind: 'stairs', r: 2.7, top: 'STEP', side: 'STONE2', p: [[275, 232, 50.6], [288, 238, 55], [312, 252, 64.6], [332, 265, 72.6], [336, 275, 76.4], [334, 290, 82], [333, 304, 86.4]] },
  { n: 'way to the tennis terrace', kind: 'path', r: 3, top: 'OCHRE', side: 'STONE2', p: [[314, 368, 89], [324, 373, 91.4], [338, 366, 95.4], [350, 358, 99.6], [361, 352, 103.4], [368, 342, 105]] },
  { n: 'path to the round tower', kind: 'path', r: 2.7, top: 'OCHRE', side: 'STONE2', p: [[187, 390, 69.8], [196, 389, 70.8], [206, 388, 73.4], [218, 385, 77], [230, 380, 80]] },
  { n: 'path to the stables', kind: 'path', r: 2.8, top: 'OCHRE', side: 'STONE2', p: [[157, 436, 70], [168, 450, 72.2], [180, 474, 75], [190, 494, 77], [194, 505, 78.2]] },
  { n: 'way up to the great terrace', kind: 'drive', r: 3.4, top: 'OCHRE', side: 'STONE2', p: [[274, 416, 87], [281, 432, 91], [280, 447, 94], [272, 460, 96.8], [265, 472, 99.6], [268, 486, 102.8], [276, 508, 107.8], [280, 522, 110.8], [285, 542, 114.8], [288, 566, 118.4], [291, 577, 120], [299, 580, 120.6], [306, 573, 121], [308, 552, 122.4], [307, 530, 124], [311, 512, 125]] },
  { n: 'path to the workshop', kind: 'path', r: 2.7, top: 'OCHRE', side: 'STONE2', p: [[266, 472, 99.4], [257, 482, 100.2], [255, 500, 100.8], [256, 524, 101], [252, 550, 101]] },
  { n: 'from the terrace to the gate of the guardians', kind: 'drive', r: 3.4, top: 'OCHRE', side: 'STONE2', p: [[309, 512, 125], [313, 500, 125.6], [323, 491, 129.6], [334, 486, 133]] },
  { n: 'long bend above the lake', kind: 'path', r: 3.2, top: 'OCHRE', side: 'STONE2', p: [[336, 391, 102], [346, 383, 104.4], [360, 374, 106.6], [376, 362, 109.4], [390, 349, 112], [404, 335, 114.6], [413, 328, 116], [421, 329, 117.2], [424, 337, 118.4], [420, 352, 120.2], [405, 380, 123.8], [390, 405, 126.4], [379, 424, 128.4], [370, 440, 130.2], [355, 463, 132.2], [343, 480, 133]] },
  { n: 'path to the unfinished well', kind: 'path', r: 2.7, top: 'OCHRE', side: 'STONE2', p: [[374, 433, 129.4], [380, 434, 131.4], [386, 435, 133]] },
  { n: 'path to the lake with the waterfall', kind: 'path', r: 3, top: 'OCHRE', side: 'STONE2', p: [[332, 392, 101], [336, 397, 102], [339, 403, 102]] },
  { n: 'stones in the lake', kind: 'path', r: 1.9, top: 'STONE2', side: 'BOULDER1', p: [[358, 411, 102], [351, 412, 102], [344, 408.5, 102], [338.5, 402, 102]] },
  { n: 'way up to the deep well', kind: 'path', r: 3.2, top: 'OCHRE', side: 'STONE2', p: [[310, 514, 125], [318, 528, 128], [319, 547, 131], [323, 557, 132.6], [331, 558, 133.8], [337, 549, 135], [341, 533, 136.8], [351, 514, 138], [363, 496, 139.4], [382, 476, 141], [397, 461, 142], [411, 442, 143.2], [421, 426, 144], [428, 422, 144.4], [431, 429, 144.8], [426, 446, 145.4], [419, 466, 146], [410, 483, 147], [402, 495, 147]] },
  { n: 'way to the upper garden', kind: 'path', r: 3.2, top: 'OCHRE', side: 'STONE2', p: [[376, 526, 147], [364, 531, 147.4], [354, 541, 148.6], [352, 552, 149.8], [360, 561, 151], [380, 553, 152.6], [400, 543, 154], [414, 531, 155.2], [422, 516, 156.2], [429, 513, 157], [429, 524, 157.8], [422, 545, 159.4], [421, 557, 160.4], [430, 564, 161.4], [440, 559, 162.4], [447, 546, 163.4], [451, 524, 164.8], [454, 504, 166], [466, 482, 167.4], [471, 460, 168], [470, 430, 166.6], [463, 408, 163.4], [453, 410, 160.4], [445, 428, 156], [437, 446, 151.4], [428, 460, 147.6], [419, 468, 146]] },
];
// The wall of the garden where no road runs beside it: from the main gate end of the road over the upper garden to the old stables, [x, z].
export const WALL = [[246, 202], [281, 221], [345, 257], [352, 263], [352, 277], [363, 280], [390, 288], [406, 293], [426, 312], [482, 338], [483, 520], [472, 539], [449, 578], [433, 575], [416, 571], [394, 570], [352, 574], [292, 594], [256, 598], [240, 612], [228, 612], [202, 601], [179, 590], [167, 584], [150, 584], [137, 583]];
export const GARDEN = [[187, 290], [205, 276], [228, 224], ...WALL, [137, 566], [130, 545], [103, 508], [90, 474], [84, 455], [68, 430], [27, 385], [25, 366], [31, 355], [60, 350], [104, 346], [120, 340]];
// Gates in the wall: [middle x z, direction of the wall, half the opening, its height].
export const GATES = { main: [105, 346.8, 3.04, 6.2, 11], stables: [138.6, 573.5, Math.PI / 2, 4.6, 9], palace: [77.5, 443.5, 1.12, 3.8, 9] };
// The deep well, Poço Iniciático: middle, level of the way in and of the floor, radii of shaft, inner wall and walk, direction where one comes in (radians from x to z). Going down one turns clockwise, seen from above.
export const WELL = { x: 392, z: 513, y1: 147, y0: 102, r0: 6.5, r1: 7.5, r2: 11.5, a: 245 / 180 * Math.PI, turns: 3 };
// Tunnel from the floor of the well to the lake with the waterfall: [x, z], all at the level of the floor.
export const TUNNEL = [[392, 507], [391.5, 499], [391, 490], [400, 480], [399, 464], [383, 447], [363, 433], [361, 422], [362, 415], [357, 411], [351, 412.5]];
// Buildings of the next cards as simple blocks: outline [x, z], from y to y. Palace and chapel in two thirds of their real size.
export const BLOCKS = [
  { n: 'palace', p: [[31, 378], [63, 354], [101, 404], [69, 428]], y: [45, 82], m: 'CREAM' }, { n: 'palace, spire over the road', at: [35, 377, 3.4], y: [82, 106], tip: 113, m: 'CREAM' }, { n: 'palace, tower with eight sides', at: [84, 409, 8.4], y: [82, 93], tip: 0, m: 'STONEF' }, { n: 'palace, round stair turret', at: [77, 401, 2.6], y: [82, 100], tip: 104, m: 'CREAM' },
  { n: 'chapel', p: [[142, 416], [162, 398], [171, 408], [151, 426]], y: [70, 85], m: 'CREAM' }, { n: 'chapel, bell tower', at: [161, 407, 2.8], y: [85, 93], tip: 98, m: 'CREAM' },
  { n: 'greenhouse', p: [[218, 408], [212, 401], [178, 428], [177, 435], [180, 440]], y: [77, 87], m: 'STONEF' }, { n: 'round tower', at: [235, 373, 5.4], y: [80, 97], tip: 0, m: 'STONE' }, { n: 'round tower, upper part', at: [235, 373, 3.6], y: [97, 108], tip: 0, m: 'STONE' },
  { n: 'Casa da Renascença', p: [[94, 468], [110, 461], [116, 473], [99, 481]], y: [57, 82], m: 'STONE' }, { n: 'long house', p: [[108, 493], [117, 487], [139, 518], [131, 524]], y: [64, 76], m: 'STONEF' },
  { n: 'old stables', p: [[168, 568], [195, 542], [188, 537], [188, 531], [193, 525], [217, 546], [199, 567], [178, 582]], y: [76, 94], m: 'STONE' }, { n: 'old stables, tower', at: [184, 566, 4.6], y: [94, 114], tip: 0, m: 'STONE' }, { n: 'workshop', p: [[238, 561], [238, 553], [260, 551], [275, 557], [276, 581], [248, 583]], y: [101, 114], m: 'STONEF' },
  { n: 'stepped tower', at: [328, 440, 4], y: [125, 134], tip: 0, m: 'STONE' }, { n: 'stepped tower, upper part', at: [328, 440, 2.2], y: [134, 146], tip: 0, m: 'STONE' },
  { n: 'wall of the guardians', p: [[329, 497], [339, 508], [348, 505], [354, 494], [358, 498], [351, 510], [338, 513], [326, 500]], y: [133, 147], m: 'STONE' },
];
// Where the road ends: [kind, middle x z, direction, half the width, name of the passage].
export const ENDS = [['iron', 297, 7, .15, 9, 'pedroso'], ['iron', 119.6, 633, .12, 9, 'seteais']];
// Where one comes in from the old town, and the postcard view.
export const ARRIVAL = [309, 38, 21, 1.1], CARD = { eye: [-40, 150, 300], yaw: -2.2, pitch: -.1 };
export const PEDROSO = { gate: ENDS[0].slice(1, 5), at: ARRIVAL };
// Where the camera has to stay close, because there is a roof or a wall all around: the shaft of the well [x, z, radius], and the line of the tunnel with half its width. y0 to y1: from which height to which.
// `open`: the shaft has a way in at its side, over so many voxels the view changes there. `to`: which way the picture turns near the bottom, so that it looks into the tunnel.
export const CAVES = [{ well: [WELL.x + .5, WELL.z + .5, WELL.r2 + 5.5], open: 5.5, y0: WELL.y0 + 9, y1: WELL.y1 + 1 }, { line: [...TUNNEL.slice(1), [343, 408], [339, 403]], r: 4, y0: WELL.y0 - 2, y1: WELL.y0 + 5 }, { well: [WELL.x + .5, WELL.z + .5, WELL.r2 + .5], to: 0, y0: WELL.y0 - 2, y1: WELL.y0 + 9 }];
