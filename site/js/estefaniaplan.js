// The plan of Estefânia in numbers: from the last tram stop at Vila Alda along the Avenida Heliodoro Salgado to the railway station of Sintra. Drawn after OpenStreetMap, a height model and photos, see tools/estefania-guide.
// One world of its own, 0.3 m per voxel. x grows to the south-east, z to the south-west, both nearly as in the old town (sintraplan.js), and the heights are the same ones: y = 92 + (metres above the sea - 216) / 0.6.
// It joins the old town in the middle of the road: x 386, z 639 here is x 128, z 0 there, both at y 67.

export const W = 512, H = 176, D = 640;
const between = (K, v) => { for (let k = 1; k < K.length; k++) { const [a, p] = K[k - 1], [b, q] = K[k]; if (v <= b) return p + (q - p) * Math.max(0, (v - a) / (b - a)); } return K[K.length - 1][1]; };
// Height of everything that belongs to the long street, by z. It climbs to the Largo Afonso de Albuquerque and falls again to the station.
const RISE = [[0, 47], [26, 51], [52, 54], [94, 54], [118, 57], [140, 60], [176, 64.6], [206, 66], [230, 67], [252, 71], [340, 71], [392, 72], [420, 74], [444, 74], [512, 66], [540, 65], [594, 64], [628, 67], [640, 67]];
export const rise = z => between(RISE, z);

// Height of the free ground: [x, z, y]. After the Copernicus height model, without the trees and houses that it includes.
export const HILL = [[0, 0, 25], [64, -10, 22], [128, 0, 28], [192, 0, 36], [256, 0, 46], [320, 0, 48], [448, 0, 50], [511, 0, 58], [0, 64, 34], [64, 40, 27], [30, 90, 38], [100, 66, 33], [150, 40, 38], [192, 100, 50], [450, 64, 58], [511, 64, 64], [0, 128, 46], [64, 128, 46], [128, 140, 48], [170, 130, 54], [192, 160, 60], [256, 90, 57], [450, 128, 63], [511, 128, 68],
  [0, 192, 52], [64, 192, 54], [128, 192, 55], [180, 192, 60], [256, 226, 66], [320, 226, 68], [448, 192, 67], [511, 192, 68], [0, 256, 54], [64, 256, 52], [128, 256, 52], [192, 256, 58], [256, 256, 68], [330, 256, 72], [448, 256, 68], [511, 256, 60], [0, 320, 56], [64, 320, 54], [128, 320, 54], [192, 320, 60], [256, 320, 72], [330, 320, 74], [448, 320, 68], [511, 320, 60],
  [0, 384, 64], [64, 384, 68], [128, 384, 70], [192, 384, 74], [256, 384, 78], [330, 384, 76], [460, 384, 68], [511, 384, 64], [0, 448, 68], [64, 448, 76], [128, 448, 78], [192, 448, 80], [256, 448, 80], [330, 448, 76], [470, 448, 72], [511, 448, 78], [0, 512, 74], [64, 512, 72], [128, 512, 70], [200, 512, 70], [240, 500, 68], [470, 500, 72], [511, 512, 86],
  [0, 576, 68], [64, 576, 64], [128, 570, 52], [192, 566, 42], [256, 566, 38], [320, 570, 36], [360, 566, 44], [470, 560, 76], [511, 576, 84], [0, 639, 56], [64, 639, 48], [128, 639, 34], [192, 639, 26], [256, 639, 24], [320, 639, 32], [362, 610, 46], [366, 639, 52], [470, 639, 74], [511, 639, 80]];

// Flat places and slopes: polygon, level (or `rise` for the height of the long street), what lies on it, wall below it. Later ones lie on top, with `over` also on asphalt.
const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
export const PADS = [
  { n: 'small garden', p: [[312, 8], [386, 8], [386, 44], [366, 44], [340, 40], [312, 24]], y: 53, top: 'LAWN', side: 'STONE2' },
  { n: 'Largo Dr. António José de Almeida', p: box(340, 26, 402, 122), y: rise, top: 'ASPHALT', side: 'STONE2' },
  { n: 'forecourt of the last stop', p: [[316, 68], [334, 74], [352, 66], [360, 72], [360, 117], [316, 117]], y: rise, over: 1, top: 'COBBLE', side: 'STONE2' },
  { n: 'Avenida Heliodoro Salgado', p: [[357, 118], [402, 118], [402, 248], [380, 248], [380, 231], [357, 231]], y: rise, top: 'ASPHALT', side: 'STONE2' },
  { n: 'terrace of the museum', p: box(284, 130, 357, 219), y: 68, top: 'COBBLE', side: 'STONEF' },
  { n: 'lane behind the theatre, and the passage', p: [[196, 116], [290, 116], [290, 196], [276, 196], [276, 134], [196, 134]], y: 63, top: 'COBBLE', side: 'STONE2' },
  { n: 'Praça Dr. Francisco Sá Carneiro', p: [[196, 187], [290, 187], [290, 219], [296, 219], [296, 224], [196, 224]], y: 63, top: 'COBBLE', side: 'STONE2' },
  { n: 'terrace of Vila Alda', p: [[306, 88], [320, 88], [320, 101], [324, 101], [324, 110], [320, 110], [320, 117], [306, 117]], y: 60, top: 'CALC', side: 'STONE2' },
  { n: 'street without cars', p: box(380, 246, 404, 420), y: rise, top: 'CALC', side: 'STONE2' },
  { n: 'Largo Afonso de Albuquerque', p: box(380, 418, 442, 447), y: rise, top: 'CALC', side: 'STONE2' },
  { n: 'Avenida Dr. Miguel Bombarda', p: [[380, 446], [402, 446], [402, 640], [376, 640], [376, 486], [380, 486]], y: rise, top: 'ASPHALT', side: 'STONE2' },
  { n: 'Jardim da Correnteza', p: box(258, 511, 378, 555), y: 66, top: 'COBBLE', side: 'STONE' },
  { n: 'Rua Gomes de Amorim', p: [[262, 472], [352, 472], [352, 488], [276, 488], [276, 503], [262, 503]], y: 66, top: 'COBBLE', side: 'STONE2' }, // behind the row at the garden, only seen from above
  { n: 'railway', p: box(404, 484, 450, 640), y: 66, top: 'BALLAST', side: 'STONE2' },
];
// Streets: centre line [x, z, y], half width r. `tram` are the rails, `walk` the width of the pavement on both sides.
export const ROADS = [
  { n: 'Avenida Nunes de Carvalho', kind: 'road', r: 8, side: 'STONE2', p: [[14, -12, 25], [44, 30, 29], [70, 62, 32], [96, 83, 34], [122, 91, 36], [138, 82, 38], [150, 60, 41], [168, 42, 44], [200, 27, 47], [230, 15, 50], [252, 13, 51], [276, 21, 52], [300, 34, 53], [322, 46, 54], [346, 54, 54], [366, 56, 54]] },
  { n: 'Eléctrico de Sintra', kind: 'track', r: 4.4, tram: 1, side: 'STONE2', p: [[-8, -9, 26], [30, 38, 30], [60, 77, 32], [84, 96, 34], [102, 107, 35], [119, 112, 36], [132, 111, 38], [144, 104, 39], [154, 90, 41], [165, 69, 43], [176, 61, 44], [204, 48, 47], [235, 35, 50], [249, 31, 51], [262, 33, 52], [277, 40, 52.6], [300, 54, 53.6], [316, 64, 54], [345, 83, 54]] },
  { n: 'Avenida Heliodoro Salgado, north', kind: 'road', r: 7, side: 'STONE2', p: [[390, 44, 53], [394, 30, 51.6], [400, 14, 49.4], [406, -6, 47]] },
  { n: 'Rua Veiga da Cunha', kind: 'road', r: 4.4, side: 'STONE2', p: [[400, 55, 54], [430, 55, 55], [462, 53, 57], [490, 46, 59], [514, 40, 60]] },
  { n: 'Rua Tomé de Barros Queirós', kind: 'road', r: 4.6, side: 'STONE2', p: [[400, 113, 56.4], [430, 113, 58], [466, 113, 61], [492, 118, 64], [514, 128, 66]] },
  { n: 'Rua General Alves Roçadas', kind: 'road', r: 6, side: 'STONE2', p: [[362, 124, 58], [346, 124, 59], [320, 124, 61], [300, 124, 63], [270, 124, 63], [236, 124, 63], [200, 124, 63]] },
  { n: 'Rua Câmara Pestana', kind: 'road', r: 5.6, side: 'STONE2', p: [[388, 224.6, 66.9], [366, 224.6, 66.8], [340, 224.8, 66], [312, 226, 64.4], [292, 229, 63.2], [270, 230, 63], [236, 230, 63], [196, 230, 63]] },
  { n: 'Avenida Dr. Desidério Cambournac', kind: 'road', r: 5.4, side: 'STONE2', p: [[392, 241, 69], [404, 241, 69], [440, 241, 69.6], [476, 240, 70], [514, 236, 68]] },
  { n: 'Rua Dr. Alfredo da Costa', kind: 'road', r: 5, side: 'STONE2', p: [[392, 441, 74], [420, 441, 74], [446, 441, 74], [476, 440, 75], [514, 432, 76]] },
  { n: 'Alameda dos Combatentes da Grande Guerra', kind: 'road', r: 3.4, side: 'STONE2', p: [[380, 508, 66.4], [360, 508, 66], [310, 508, 66], [262, 508, 66], [240, 507, 67], [214, 502, 69]] },
  { n: 'stairs of Vila Alda', kind: 'stairs', r: 2, side: 'STONE2', p: [[322, 84, 54], [322, 88, 54], [322, 102, 60], [322, 106, 60]] },
];
// Straight ways that are walked along by the check tools/lanes.mjs, on the places above.
export const WAYS = [
  { n: 'from the stop to the museum', r: 5, p: [[352, 92, 54], [354, 108, 56], [360, 118, 57], [361, 140, 60], [361, 176, 64.6], [361, 206, 66], [366, 218, 66.5]].map(q => [q[0], q[1], rise(q[1])]) },
  { n: 'avenue', r: 6, p: [[388, 120], [388, 176], [390, 230], [392, 252]].map(q => [...q, rise(q[1])]) },
  { n: 'street without cars', r: 11, p: [[392, 250], [392, 300], [392, 350], [392, 416]].map(q => [...q, rise(q[1])]) },
  { n: 'Avenida Dr. Miguel Bombarda', r: 9, p: [[392, 446], [392, 500], [390, 560], [388, 628], [386, 638]].map(q => [...q, rise(q[1])]) },
  { n: 'Jardim da Correnteza', r: 7, p: [[374, 532, 66], [340, 532, 66], [300, 532, 66], [268, 532, 66]] },
  { n: 'passage under the bridge of glass', r: 6, p: [[283, 126, 63], [283, 160, 63], [283, 208, 63]] },
  { n: 'Praça Dr. Francisco Sá Carneiro', r: 6, p: [[283, 217, 63], [250, 217, 63], [214, 217, 63]] },
];
// Where one can go no further, for a reason that is seen: kind, middle x z, direction, half the width. The tram opens those that lie on its rails.
const Q = Math.PI / 2;
export const ENDS = [
  ['works', 213, 31, Q, 19.5], ['works', 402, 9, .28, 7.5], ['van', 461.6, 53, Q, 5], ['works', 468, 113, Q, 5], ['van', 474, 240, Q, 6], ['works', 474, 440, Q, 5.4], ['works', 262.5, 508, Q, 4], ['iron', 405.5, 303.5, Q, 3], ['iron', 198, 124, Q, 6.4], ['works', 204, 230, Q, 6.4],
];
// Middle of the two tracks of the railway, x.
export const TRACKS = [431, 441];
// Walls that close what lies between the houses: kind, points, height above the ground beside it.
export const WALLS = [
  { k: 'stone', h: 6, along: 'Avenida Nunes de Carvalho', off: -9, x: [210, 312] }, { k: 'stone', h: 6, along: 'Eléctrico de Sintra', off: 5.4, x: [209, 313] }, // both sides of the way of the tram
  { k: 'stone', h: 6, p: [[312, 31], [312, 8], [396, 7]] }, { k: 'stone', h: 8, p: [[409, 10], [404, 28]] }, { k: 'stone', h: 8, p: [[403, 85], [403, 89]] },
  { k: 'stone', h: 8, p: [[427, 50], [472, 46]] }, { k: 'stone', h: 8, p: [[427, 60], [472, 58]] }, { k: 'stone', h: 8, p: [[427, 107], [472, 108]] }, { k: 'stone', h: 8, p: [[425, 118], [472, 119]] },
  { k: 'stone', h: 8, p: [[428, 234], [478, 233]] }, { k: 'stone', h: 8, p: [[438, 248], [478, 247]] }, { k: 'stone', h: 8, p: [[438, 417], [443, 417], [443, 435], [478, 434]] }, { k: 'stone', h: 8, p: [[427, 447], [478, 446]] },
  { k: 'stone', h: 7, p: [[404, 480], [404, 495]] }, { k: 'white', h: 7, p: [[404, 495], [404, 625]] },
  { k: 'stone', h: 8, p: [[313, 69], [316, 70], [316, 86]], gate: 78 }, { k: 'white', h: 8, p: [[319, 87], [306, 87], [306, 91]] }, { k: 'stone', h: 6, p: [[197, 116], [264, 116]] }, { k: 'stone', h: 6, p: [[198, 116], [198, 118]] }, { k: 'stone', h: 6, p: [[198, 131], [198, 135]] }, { k: 'stone', h: 7, p: [[197, 186], [197, 238], [212, 238]] }, { k: 'stone', h: 8, p: [[286, 238], [300, 235], [320, 232], [346, 231]] },
  { k: 'white', h: 8, p: [[379, 270], [379, 277]] }, { k: 'white', h: 8, p: [[379, 462], [379, 467]] }, { k: 'stone', h: 6, p: [[379, 484], [379, 486], [375, 486], [375, 504], [358, 504]] }, { k: 'stone', h: 6, p: [[277, 504], [250, 504]] }, { k: 'stone', h: 8, p: [[261, 503], [261, 471], [351, 471]] }, { k: 'stone', h: 8, p: [[352, 485], [352, 488]] },
  { k: 'garden', h: 5, p: [[263, 512], [258, 512], [258, 554], [375, 554]] }, { k: 'stone', h: 6, p: [[375, 555], [375, 639]] },
];
// Buildings: lowest corner x z, width along x, depth along z, ground, floors of nine voxels, front (n low z, s high z, w low x, e high x), wall. The fronts are measured in pictures, depths and backs are guesses.
const h = (n, x0, z0, x1, z1, y, fl, wall, front, o = {}) => ({ n, x: x0, z: z0, w: x1 - x0, d: z1 - z0, y, fl, wall, front, ...o });
export const MARKS = [h('Vila Alda', 262, 90, 308, 117, 60, 2, 'CONEW', 'e'), h('MU.SA', 290, 133, 348, 219, 68, 2, 'HALL', 'e'), h('Centro Cultural Olga Cadaval', 190, 134, 276, 196, 63, 3, 'PALOCH', 's')];
export const HOUSES = [
  // around the last stop and up the avenue, on the left
  h('cream house with three dormers', 402, 28, 428, 50, 53, 3, 'CREAM', 'w'), h('yellow house with the green awning', 402, 60, 428, 86, 54, 2, 'HALL', 'w'), h('white house with the steep roof', 402, 88, 428, 108, 55, 2, 'WHITE', 'w'),
  h('pharmacy', 402, 118, 426, 134, 58, 2, 'CREAM', 'w'), h('orange block', 402, 134, 432, 169, 61, 4, 'FLATS', 'w'), h('bank', 402, 169, 434, 199, 65, 3, 'PLASTG', 'w'), h('cream corner', 402, 199, 430, 235, 66, 3, 'CREAM', 'w'),
  // on the square of the theatre
  h('square 1', 212, 237, 236, 256, 63, 3, 'CREAM', 'n'), h('square 2', 236, 237, 262, 256, 63, 3, 'WHITE', 'n'), h('square 3', 262, 237, 286, 256, 63, 2, 'ROSE', 'n'),
  // the street without cars, on the left
  h('white block with the round corner', 404, 247, 440, 268, 71, 4, 'WHITE', 'w'), h('ochre block', 404, 268, 436, 287, 71, 4, 'OCHRE', 'w'), h('pale blue house', 404, 287, 428, 301, 71, 2, 'SAGE', 'w'), h('pale yellow old house', 404, 306, 428, 318, 71, 2, 'HALL', 'w'),
  h('pink houses', 404, 318, 430, 343, 71, 2, 'ROSE', 'w'), h('cream house with round balconies', 404, 343, 430, 362, 71, 3, 'CREAM', 'w'), h('pink and white corner', 404, 362, 440, 417, 72, 2, 'ROSE', 'w'), h('white block with a stone rail', 404, 448, 428, 481, 72, 3, 'WHITE', 'w'),
  // and on the right
  h('beige block', 346, 231, 380, 249, 68, 3, 'OLDROSE', 'e'), h('cream shop', 350, 249, 380, 271, 71, 2, 'CREAM', 'e'), h('old house with wooden lace', 346, 276, 380, 293, 71, 3, 'PALOCH', 'e'), h('yellow house with the butcher', 346, 293, 380, 314, 71, 3, 'OCHRE', 'e'),
  h('low shop', 352, 314, 380, 329, 71, 1, 'WHITE', 'e'), h('tiled house', 350, 329, 380, 345, 71, 2, 'AZW', 'e'), h('pale green house', 350, 345, 380, 361, 71, 2, 'PALOCH', 'e'), h('concrete grid', 346, 361, 380, 375, 71, 4, 'PLASTG', 'e'),
  h('stone front', 346, 375, 380, 392, 72, 3, 'STSTONE', 'e'), h('white palace front', 330, 392, 380, 419, 72, 1, 'WHITE', 'e'), h('low white shops', 346, 419, 380, 463, 74, 1, 'WHITE', 'e'), h('white house with blue doors', 352, 466, 380, 485, 70, 2, 'WHITE', 'e'),
  // beside the garden, and the goods shed of the station
  h('row 1', 276, 488, 297, 504, 66, 3, 'WHITE', 's'), h('row 2', 297, 488, 318, 504, 66, 3, 'CREAM', 's'), h('row 3', 318, 488, 339, 504, 66, 3, 'AZW', 's'), h('row 4', 339, 488, 360, 504, 66, 3, 'ROSE', 's'), h('goods shed', 404, 624, 424, 639, 67, 1, 'WHITE', 'w'),
  // villas on the slopes of the valley, seen from the garden
  h('villa 1', 296, 606, 314, 624, 33, 2, 'WHITE', 'n'), h('villa 2', 206, 604, 226, 622, 36, 2, 'CREAM', 'e'), h('villa 3', 150, 572, 170, 592, 48, 3, 'ROSE', 'e'), h('villa 4', 96, 596, 114, 612, 54, 2, 'WHITE', 'e'), h('villa 5', 60, 540, 80, 558, 70, 2, 'OCHRE', 'e'), h('slope 1', 470, 500, 490, 518, 76, 2, 'CREAM', 'w'), h('slope 2', 480, 534, 500, 552, 79, 3, 'WHITE', 'w'), h('slope 3', 468, 568, 488, 586, 78, 2, 'ROSE', 'w'), h('slope 4', 478, 604, 498, 622, 78, 2, 'WHITE', 'w'), h('villa 6', 196, 420, 216, 438, 79, 2, 'CREAM', 's'), h('villa 7', 120, 470, 140, 488, 78, 2, 'WHITE', 's'),
  // white flats beside the rails, and houses that are only seen from afar
  h('flats 1', 236, 51, 256, 78, 56, 3, 'WHITE', 'n'), h('flats 2', 256, 58, 276, 84, 57, 3, 'WHITE', 'n'), h('flats 3', 276, 66, 296, 88, 58, 3, 'WHITE', 'n'), h('house by the rails 1', 196, 66, 215, 84, 53, 2, 'CREAM', 'n'), h('house by the rails 2', 168, 80, 186, 98, 50, 2, 'WHITE', 'n'),
  h('flats with green balconies', 128, 126, 180, 148, 53, 3, 'WHITE', 'n'), h('bend 1', 486, 88, 508, 108, 65, 2, 'CREAM', 'w'), h('bend 2', 480, 62, 502, 82, 61, 2, 'WHITE', 'w'), h('bend 3', 484, 252, 506, 272, 67, 2, 'WHITE', 'w'), h('bend 4', 482, 204, 506, 226, 68, 3, 'CREAM', 's'), h('bend 5', 484, 446, 506, 468, 77, 2, 'OCHRE', 'w'),
];
// The middle of the tram at its last stop, its nose just before the beam, as [x, y, z, direction].
export const TERMINUS = [331.4, 54, 74.1, .99];
// Where one arrives by tram, [x, y, z, direction], the end of the street towards the station, as in atlas.js, and the postcard view.
export const ARRIVAL = [351.5, 54, 88, .25], STATION = { gate: [389, 633, 0, 12.5], at: [390, 67, 616, Math.PI] }, CARD = { eye: [376, 84, 34], yaw: -2.47, pitch: -.17 };
// A flat free place of 6 x 6 at the stop, where a machine or a stall could stand, [x, y, z, side it looks to].
export const FREE = [321, 54, 79, 'e'];
