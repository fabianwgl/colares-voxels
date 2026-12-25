// The plan of Sintra in numbers: the old town, and the way from the railway station to it. Drawn after OpenStreetMap, a height model and photos.
// One world of its own, 0.3 m per voxel. x grows uphill (in reality south-south-east), z grows towards the old town (west-south-west).
// Ground height y = 92 + (metres above the sea - 216) / 0.6, then smoothed by hand so that every street can be walked.

export const W = 512, H = 176, D = 640; // the size of the old town
// Height of the free ground: [x, z, y].
export const HILL = [[0, 0, 40], [0, 100, 44], [0, 170, 48], [0, 235, 38], [0, 270, 34], [0, 330, 46], [0, 420, 54], [0, 520, 52], [0, 639, 50], [30, 60, 47], [30, 420, 64], [40, 500, 66], [60, 560, 66], [60, 620, 64], [110, 600, 76], [100, 560, 76], [60, 250, 44], [120, 262, 44], [180, 250, 44], [225, 262, 46], [260, 240, 50], [200, 300, 54], [240, 300, 64], [290, 215, 60], [318, 200, 66], [150, 235, 50], [150, -14, 92], [200, -14, 96], [232, -10, 96], [280, 20, 92], [280, 110, 92], [330, 60, 104], [330, 120, 92], [400, 40, 116], [400, 120, 104], [420, 190, 104], [400, 230, 104], [380, 270, 106], [440, 290, 124], [380, 340, 116], [420, 400, 128], [360, 440, 122], [350, 520, 124], [340, 600, 124], [420, 520, 134], [420, 620, 134], [511, 0, 132], [511, 120, 130], [511, 220, 134], [511, 320, 142], [511, 420, 146], [511, 520, 146], [511, 639, 144]];
// Flat places: polygon, level, paving, wall below it.
export const PADS = [
  { n: 'Terreiro', p: [[84, 296], [138, 296], [147, 340], [158, 380], [158, 426], [84, 426]], y: 92, top: 'COBBLE', side: 'STONEF' },
  { n: 'Praça da República', p: [[146, 396], [168, 390], [184, 412], [186, 442], [174, 446], [174, 500], [150, 500], [146, 444]], y: 92, top: 'COBBLED', side: 'STONE2' },
  { n: 'palace', p: [[16, 282], [84, 282], [84, 412], [16, 412]], y: 92, top: 'COBBLE', side: 'STONEF' },
  { n: 'Adro de São Martinho', p: [[112, 504], [158, 504], [158, 592], [112, 592]], y: 88, top: 'CALC', side: 'STONE2' },
  { n: 'Largo Gregório d\'Almeida', p: [[158, 350], [204, 350], [204, 370], [170, 390], [158, 390]], y: 90, top: 'COBBLE', side: 'STONE2' },
  { n: 'Largo do Bico', p: [[222, 336], [262, 312], [290, 326], [262, 366], [226, 372]], y: 88, top: 'COBBLE', side: 'STONE2' },
  { n: 'Miradouro da Ferraria', p: [[262, 394], [288, 394], [288, 412], [262, 412]], y: 107, top: 'CALC', side: 'STONE2' },
  { n: 'Fonte Mourisca', p: [[356, 221], [372, 221], [372, 251], [350, 251]], y: 86, top: 'CALC', side: 'STONE2' },
  { n: 'Largo Virgílio Horta', p: [[86, 132], [122, 132], [122, 196], [86, 200]], y: 60, top: 'CALC', side: 'STONE2' },
  { n: 'station forecourt', p: [[118, 14], [142, 14], [142, 108], [118, 108]], y: 67, top: 'CALC', side: 'STONE2' },
  { n: 'platforms', p: [[142, 10], [232, 10], [232, 112], [142, 112]], y: 67, top: 'PAVE', side: 'STONE2' },
  { n: 'Rio do Porto', p: [[132, 252], [168, 252], [176, 290], [140, 292]], y: 46, top: 'COBBLE', side: 'STONE2' },
];
// Streets: centre line [x, z, y], half width r. Those marked `main` are the way from the square to the railway station. The tram ran on them until the 1950s, today it ends in Estefânia (estefaniaplan.js).
export const ROADS = [
  { n: 'Rua Consiglieri Pedroso', kind: 'road', r: 4.4, top: 'COBBLED', side: 'STONE2', p: [[166, 498, 92], [176, 520, 92], [189, 545, 93], [197, 575, 94], [196, 602, 94], [185, 625, 93], [180, 642, 92]] },
  { n: 'Praça da República', kind: 'road', r: 5, main: 1, top: 'COBBLED', side: 'STONE2', p: [[166, 530, 92], [166, 498, 92], [162, 460, 92], [157, 428, 92], [157, 404, 92], [166, 386, 91], [184, 370, 90]] },
  { n: 'Rua Visconde de Monserrate', kind: 'road', r: 5, main: 1, top: 'COBBLED', side: 'STONE2', p: [[184, 370, 90], [212, 360, 89], [236, 350, 88]] },
  { n: 'Volta do Duche (upper arm)', kind: 'road', r: 5.4, main: 1, top: 'COBBLED', side: 'STONE2', p: [[236, 350, 88], [262, 322, 88], [292, 286, 87], [322, 262, 87], [346, 236, 86], [364, 208, 84], [374, 186, 82]] },
  { n: 'Volta do Duche (hairpin)', kind: 'road', r: 5.4, main: 1, top: 'COBBLED', side: 'STONE2', p: [[374, 186, 82], [372, 168, 80], [356, 157, 78], [334, 158, 76]] },
  { n: 'Volta do Duche (lower arm)', kind: 'road', r: 5.4, main: 1, top: 'COBBLED', side: 'STONE2', p: [[334, 158, 76], [302, 176, 73], [268, 200, 70], [230, 216, 67], [190, 220, 65], [150, 214, 63], [124, 202, 61], [110, 186, 60]] },
  { n: 'Largo and Avenida Miguel Bombarda', kind: 'road', r: 5, main: 1, top: 'COBBLED', side: 'STONE2', p: [[110, 186, 60], [106, 164, 60], [108, 142, 60], [120, 122, 64], [128, 104, 67], [129, 60, 67], [129, 14, 67], [128, -4, 67]] },
  { n: 'Rua Alfredo da Costa', kind: 'road', r: 4, top: 'COBBLED', side: 'STONE2', p: [[104, 140, 60], [90, 122, 57], [80, 100, 54], [77, 60, 52], [77, 14, 51], [77, -4, 51]] },
  { n: 'Rua das Padarias', kind: 'lane', r: 2.8, top: 'COBBLE', side: 'STONE2', p: [[180, 438, 92], [205, 440, 94], [226, 444, 97], [233, 462, 102], [238, 480, 107], [241, 491, 109]] },
  { n: 'Escadinhas Félix Nunes', kind: 'stairs', r: 2.4, top: 'STEP', side: 'STONE2', p: [[172, 498, 92], [186, 497, 92], [206, 497, 102], [224, 496, 108], [241, 494, 110]] },
  { n: 'Arco do Terreirinho', kind: 'stairs', r: 2, top: 'STEP', side: 'STONE2', p: [[228, 446, 98], [240, 443, 103], [254, 440, 109], [262, 432, 110], [272, 428, 111]] },
  { n: 'Rua da Ferraria', kind: 'lane', r: 2.8, top: 'COBBLE', side: 'STONE2', p: [[241, 491, 109], [258, 482, 110], [268, 466, 111], [272, 448, 111], [276, 432, 111], [292, 420, 111], [312, 408, 112], [330, 396, 113]] },
  { n: 'steps to the Miradouro', kind: 'stairs', r: 2.4, top: 'STEP', side: 'STONE2', p: [[288, 422, 111], [282, 414, 108], [278, 408, 107]] },
  { n: 'Escadinhas da Audiência', kind: 'stairs', r: 2.2, top: 'STEP', side: 'STONE2', p: [[264, 402, 107], [254, 398, 103], [246, 388, 97], [240, 376, 90], [236, 366, 88]] },
  { n: 'Rua do Arco do Teixeira', kind: 'lane', r: 1.9, top: 'COBBLE', side: 'STONE2', p: [[190, 438, 92], [189, 424, 92], [189, 410, 92], [202, 408, 93], [208, 396, 92], [214, 382, 90], [218, 364, 89]] },
  { n: 'Beco da Judiaria', kind: 'stairs', r: 1.7, top: 'STEP', side: 'STONE2', p: [[202, 408, 93], [212, 409, 95], [222, 410, 98], [229, 411, 98]] },
  { n: 'Rua da Fonte da Pipa', kind: 'lane', r: 3, top: 'COBBLE', side: 'STONE2', p: [[241, 491, 109], [249, 508, 111], [258, 530, 113], [263, 556, 114], [262, 586, 115], [256, 616, 115], [254, 642, 115]] },
  { n: 'Rua Marechal Saldanha', kind: 'road', r: 4, top: 'COBBLED', side: 'STONE2', p: [[330, 396, 113], [346, 364, 114], [360, 334, 115], [388, 306, 116], [424, 266, 118], [466, 226, 122], [514, 196, 128]] },
  { n: 'Rua da Pendôa', kind: 'lane', r: 2.6, top: 'COBBLE', side: 'STONE2', p: [[156, 431, 92], [140, 431, 92], [134, 437, 92], [134, 466, 90], [124, 474, 88], [98, 482, 83], [84, 494, 80], [84, 514, 78], [96, 536, 79], [106, 556, 82], [114, 574, 88]] },
  { n: 'Calçada do Pelourinho', kind: 'stairs', r: 2.8, top: 'STEP', side: 'STONE2', p: [[154, 372, 90], [154, 350, 86], [152, 326, 73], [148, 306, 60], [146, 286, 46]] },
  { n: 'Escadinhas do Hospital', kind: 'stairs', r: 2.2, top: 'STEP', side: 'STONE2', p: [[212, 358, 89], [211, 344, 86], [208, 326, 76], [198, 310, 67], [182, 298, 56], [168, 284, 46]] },
  { n: 'Rua do Rio do Porto', kind: 'road', r: 3.4, top: 'COBBLED', side: 'STONE2', p: [[150, 274, 46], [128, 262, 46], [104, 254, 48], [86, 240, 51], [82, 224, 54], [90, 206, 58], [98, 190, 60]] },
  { n: 'Caminho do ribeiro', kind: 'path', r: 2.2, top: 'PATH', side: 'EARTH', p: [[166, 268, 46], [190, 258, 46], [220, 254, 48], [252, 240, 52], [280, 226, 58], [302, 230, 61]] },
  { n: 'stairs at the Museu Anjos Teixeira', kind: 'stairs', r: 2, top: 'STEP', side: 'STONE2', p: [[302, 230, 61], [322, 226, 68], [334, 220, 76], [344, 226, 82], [350, 232, 86]] },
  { n: 'Parque da Liberdade', kind: 'path', r: 2.2, top: 'PATH', side: 'EARTH', p: [[380, 180, 83], [394, 176, 90], [408, 186, 97], [406, 204, 102], [420, 220, 106], [440, 212, 110], [446, 190, 113]] },
  { n: 'Escadinhas da Estação', kind: 'stairs', r: 2, top: 'STEP', side: 'STONE2', p: [[122, 56, 67], [112, 56, 63], [98, 56, 56], [84, 56, 52]] },
  { n: 'lane to the old prison', kind: 'lane', r: 2.6, top: 'COBBLE', side: 'STONE2', p: [[134, 116, 66], [158, 124, 70], [190, 124, 78], [222, 122, 86], [234, 108, 89], [240, 90, 90], [240, 40, 91], [240, -4, 92]] },
];
// Buildings: lowest corner x z, width along x, depth along z, ground, floors of nine voxels, front (n low z, s high z, w low x, e high x), type: A town house, B chalet, C villa, D shop in a lane, E whitewashed house, L landmark.
const h = (n, x, z, w, d, y, fl, front, type) => ({ n, x, z, w, d, y, fl, front, type });
export const MARKS = [
  h('Palácio Nacional', 18, 284, 66, 126, 92, 3, 'e', 'L'), h('Torre do Relógio', 150, 476, 8, 8, 92, 0, 'e', 'L'), h('Correios (CTT)', 129, 476, 20, 24, 92, 2, 'e', 'L'),
  h('Igreja de São Martinho', 128, 512, 26, 54, 88, 0, 's', 'L'), h('Turismo', 167, 551, 16, 26, 92, 2, 'w', 'L'), h('Paço dos Ribafrias', 207, 520, 36, 44, 100, 2, 'w', 'L'), h('Misericórdia', 168, 322, 32, 26, 88, 0, 's', 'L'),
  h('Palácio Valenças', 304, 292, 42, 30, 96, 3, 'w', 'L'), h('Casa dos Penedos', 392, 318, 40, 32, 120, 3, 'n', 'L'), h('Museu Anjos Teixeira', 292, 200, 24, 20, 63, 1, 's', 'L'),
  h('Antigo Mercado', 22, 256, 50, 20, 48, 2, 'n', 'L'), h('Câmara Municipal', 24, 132, 60, 64, 60, 2, 'e', 'L'), h('Estação', 142, 20, 34, 80, 67, 1, 'w', 'L'), h('tunnel mouth', 182, 2, 40, 8, 67, 0, 's', 'L'),
  h('old prison', 246, 92, 26, 22, 90, 2, 'w', 'L'), h('apricot hotel', 142, 600, 32, 28, 90, 3, 'e', 'L'),
];
export const HOUSES = [
  h('corner by the square', 170, 392, 15, 18, 92, 3, 'w', 'A'), h('souvenirs', 170, 410, 15, 20, 92, 2, 'w', 'A'), h('pastry shop', 194, 414, 22, 20, 93, 2, 's', 'A'), h('house in the beco', 193, 384, 9, 18, 92, 2, 'w', 'D'),
  h('house in the beco 2', 216, 414, 15, 20, 98, 1, 's', 'D'), h('row to the Volta', 224, 378, 13, 28, 90, 2, 'w', 'A'), h('blue café', 101, 440, 29, 24, 92, 4, 'n', 'A'), h('yellow house', 138, 438, 14, 36, 92, 3, 'e', 'A'),
  h('checked café', 69, 440, 32, 24, 92, 3, 'n', 'A'), h('square south 1', 178, 446, 20, 23, 92, 3, 'w', 'A'), h('square south 2', 178, 469, 20, 22, 92, 3, 'w', 'A'), h('Padarias 1', 198, 448, 25, 22, 96, 2, 'e', 'D'),
  h('lane shop', 198, 470, 31, 22, 101, 2, 'e', 'D'), h('Padarias 2', 242, 450, 20, 14, 104, 2, 'w', 'D'), h('Padarias 3', 246, 464, 11, 12, 108, 2, 'w', 'D'), h('Arco house', 238, 414, 14, 22, 101, 2, 'w', 'D'),
  h('pink hotel', 282, 452, 34, 32, 113, 3, 'w', 'C'), h('Ferraria 1', 298, 424, 22, 18, 113, 2, 'n', 'E'), h('Ferraria 2', 266, 488, 20, 20, 112, 2, 'w', 'A'), h('museum', 252, 366, 34, 22, 92, 3, 'n', 'C'),
  h('hotel on the bend', 292, 336, 34, 30, 92, 3, 'w', 'C'), h('Pipa 1', 272, 520, 20, 20, 114, 2, 'w', 'E'), h('Fonte da Pipa', 269, 548, 5, 14, 114, 0, 'w', 'L'), h('Pipa 2', 270, 572, 20, 22, 115, 2, 'w', 'E'),
  h('Pipa 3', 226, 574, 28, 20, 112, 2, 'e', 'E'), h('Pipa 4', 224, 602, 25, 24, 112, 2, 'e', 'A'), h('Pipa 5', 264, 604, 22, 22, 116, 1, 'w', 'E'), h('Pedroso 1', 206, 572, 20, 22, 95, 3, 'w', 'A'),
  h('Pedroso 2', 204, 600, 20, 28, 95, 3, 'w', 'A'), h('Gil Vicente', 166, 582, 20, 14, 92, 2, 'e', 'D'), h('Pendôa 1', 100, 488, 22, 14, 85, 2, 'n', 'E'), h('Pendôa 2', 58, 476, 20, 24, 78, 2, 'e', 'A'),
  h('Pendôa 3', 58, 508, 20, 22, 76, 2, 'e', 'E'), h('Pendôa 4', 98, 510, 13, 18, 80, 2, 'w', 'E'), h('Pendôa 5', 74, 538, 18, 20, 77, 2, 'e', 'E'), h('Pendôa 6', 45, 446, 22, 20, 80, 2, 's', 'A'),
  h('Rio do Porto 1', 182, 266, 18, 18, 47, 2, 'w', 'E'), h('Rio do Porto 2', 108, 272, 22, 16, 47, 2, 'n', 'E'), h('chalet with dark red gables', 107, 213, 18, 22, 61, 2, 'n', 'B'),
  h('pale blue shop', 125, 217, 15, 20, 62, 2, 'n', 'D'), h('red gable house', 140, 222, 13, 20, 63, 2, 'n', 'E'), h('Casa Pombalina', 214, 266, 26, 20, 50, 2, 'n', 'C'), h('Rio do Porto 4', 182, 232, 20, 16, 49, 1, 's', 'E'),
  h('Casa Mariana', 58, 206, 18, 16, 56, 2, 'e', 'B'), h('Escola Conde Ferreira', 48, 104, 24, 22, 56, 1, 'e', 'C'), h('station street 1', 92, 84, 24, 18, 64, 3, 'e', 'A'), h('station street 2', 92, 62, 24, 22, 64, 3, 'e', 'A'),
  h('station street 3', 92, 32, 24, 18, 64, 3, 'e', 'A'), h('station street 4', 92, 10, 24, 22, 64, 2, 'e', 'B'), h('chalet 1', 46, 74, 22, 20, 52, 2, 'e', 'B'), h('chalet 2', 44, 40, 24, 22, 50, 2, 'e', 'B'),
  h('chalet 3', 46, 8, 22, 20, 50, 2, 'e', 'B'), h('behind the buffers', 142, 132, 26, 22, 66, 2, 'n', 'A'), h('lane 1', 176, 132, 24, 20, 72, 2, 'n', 'B'), h('João de Deus 1', 248, 62, 22, 22, 91, 2, 'w', 'B'),
  h('João de Deus 2', 248, 32, 22, 22, 91, 2, 'w', 'A'), h('João de Deus 3', 248, 4, 22, 20, 92, 2, 'w', 'B'),
];
// Where one comes in, at the street in front of the railway station, and where the train waits: [x, y, z, direction].
export const ARRIVAL = [128.5, 67, 24, 0], STATION = [139, 67, 60], TRAIN = [190, 69, 60];
export const CARD = { eye: [262, 158, 236], yaw: 2.93, pitch: -.24 }; // the picture behind the title: over the valley to the palace
