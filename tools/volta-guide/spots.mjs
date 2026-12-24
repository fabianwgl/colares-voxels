// The places for the machine and the empties. x to the east, z to the south, y is the floor. r turns the front: 0 looks to +z (south), -PI/2 to the west. x and z of the machine are the middle of its back, on the wall.
// The first ones lie on the way that everybody walks anyway; `more` are further away. tip: lies on its side, turn: which way.
import { SPOTS as GAME } from '../../site/js/volta.js';
export const SPOTS = {
  azenhas: { // the game has its own list since it was built, so the checks look at that one
    machine: GAME.azenhas.machine,
    empties: [
      ...[
        'promenade beside the sea pool, 9 voxels from the place where the game begins',
        'promenade, further along, near the straw parasols',
        'terrace above the restaurant, at the edge of the tables',
        'terrace with the small pool, near its wall to the valley',
        'mill terrace, beside the small table',
        'path above the bend of the valley road',
        'Rua da Falésia, beside the table under the parasol',
        'Rua da Falésia, towards the main road, a few steps from the lamp',
        'pavement in front of the crates, a few steps from the machine',
        'school yard, near the lamp',
      ].map((where, i) => ({ ...GAME.azenhas.empties[i], where })),
      { k: 'large', x: 229.5, y: 18, z: 494.5, where: 'beach, beside a towel', more: 1 },
      { k: 'soft', x: 372.5, y: 116, z: 159.5, where: 'beside the steps of the bandstand', more: 1 },
      { k: 'can', x: 379.5, y: 116, z: 175.5, where: 'in front of the chapel, beside the stone cross', more: 1 },
      { k: 'small', x: 230.5, y: 93, z: 621.5, where: 'viewpoint, beside the bench', more: 1 },
    ],
  },
  sintra: { // the game has the machine and the first six
    machine: GAME.sintra.machine,
    empties: [
      ...[
        'beside the bench at the post office, right after getting off the tram',
        'beside the tables of the blue café',
        'Largo do Bico, at the edge of the road',
        'small square of the Fonte Mourisca',
        'Largo Virgílio Horta, beside a bench in front of the town hall',
        'pavement in front of the station',
      ].map((where, i) => ({ ...GAME.sintra.empties[i], where })),
      { k: 'soft', x: 131.5, y: 92, z: 302.5, where: 'palace yard, beside a bench', more: 1 },
      { k: 'large', x: 123.5, y: 88, z: 542.5, where: 'church square of São Martinho, beside a bench', more: 1 },
      { k: 'can', x: 266.5, y: 107, z: 407.5, where: 'viewpoint in the Rua da Ferraria, a few steps from the benches', more: 1 },
      { k: 'small', x: 232.5, y: 103, z: 465.5, where: 'steep lane above the Rua das Padarias, on a step near the lamp', more: 1 },
      { k: 'soft', x: 103.5, y: 60, z: 180.5, where: 'Largo Virgílio Horta, beside the second bench', more: 1 },
      { k: 'large', x: 184.5, y: 69, z: 32.5, where: 'platform of the station, across from the first bench', more: 1 },
    ],
  },
};
