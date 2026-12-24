// The places for the machine and the empties. x to the east, z to the south, y is the floor. r turns the front: 0 looks to +z (south), -PI/2 to the west. x and z of the machine are the middle of its back, on the wall.
// The first ones lie on the way that everybody walks anyway; `more` are further away. tip: lies on its side, turn: which way.
export const SPOTS = {
  azenhas: {
    machine: { x: 410.5, y: 81, z: 321, r: 0 },
    empties: [
      { k: 'can', x: 251.5, y: 25, z: 430.5, where: 'promenade beside the sea pool, nine voxels from the place where the game begins' },
      { k: 'small', x: 221.5, y: 25, z: 419.5, where: 'promenade, further along, near the straw parasols' },
      { k: 'soft', x: 271.5, y: 38, z: 406.5, where: 'terrace above the restaurant, at the edge of the tables' },
      { k: 'large', x: 315.5, y: 40, z: 412.5, where: 'lower end of the valley road, just past the terrace with the pool' },
      { k: 'small', x: 252.5, y: 46, z: 374.5, where: 'mill terrace, beside the small table' },
      { k: 'can', x: 420.5, y: 60, z: 433.5, where: 'valley road, in the bend above the stream' },
      { k: 'large', x: 249.5, y: 79, z: 323.5, where: 'Rua da Falésia, beside the table under the parasol' },
      { k: 'soft', x: 306.5, y: 79, z: 326.5, where: 'Rua da Falésia, towards the main road, a few steps from the lamp' },
      { k: 'can', x: 426.5, y: 81, z: 324.5, where: 'beside the crates in front of the tiled house, near the machine' },
      { k: 'small', x: 462.5, y: 86, z: 386.5, where: 'school yard, near the lamp' },
      { k: 'large', x: 229.5, y: 18, z: 494.5, where: 'beach, beside a towel', more: 1 },
      { k: 'soft', x: 372.5, y: 116, z: 159.5, where: 'beside the steps of the bandstand', more: 1 },
      { k: 'can', x: 379.5, y: 116, z: 175.5, where: 'in front of the chapel, beside the stone cross', more: 1 },
      { k: 'small', x: 230.5, y: 93, z: 621.5, where: 'viewpoint, beside the bench', more: 1 },
    ],
  },
  sintra: {
    machine: { x: 170, y: 92, z: 411.75, r: -Math.PI / 2 },
    empties: [
      { k: 'small', x: 155.5, y: 88, z: 510.5, where: 'beside the bench at the post office, right after getting off the tram' },
      { k: 'can', x: 122.5, y: 92, z: 423.5, where: 'beside the tables of the blue café' },
      { k: 'soft', x: 240.5, y: 88, z: 350.5, where: 'Largo do Bico, at the edge of the road' },
      { k: 'large', x: 350.5, y: 86, z: 236.5, where: 'small square of the Fonte Mourisca' },
      { k: 'can', x: 103.5, y: 60, z: 152.5, where: 'Largo Virgílio Horta, beside a bench in front of the town hall' },
      { k: 'small', x: 122.5, y: 67, z: 79.5, where: 'pavement in front of the station' },
      { k: 'soft', x: 131.5, y: 92, z: 302.5, where: 'palace yard, beside a bench', more: 1 },
      { k: 'large', x: 123.5, y: 88, z: 542.5, where: 'church square of São Martinho, beside a bench', more: 1 },
      { k: 'can', x: 266.5, y: 107, z: 407.5, where: 'viewpoint in the Rua da Ferraria, a few steps from the benches', more: 1 },
      { k: 'small', x: 232.5, y: 103, z: 465.5, where: 'steep lane above the Rua das Padarias, on a step near the lamp', more: 1 },
      { k: 'soft', x: 103.5, y: 60, z: 180.5, where: 'Largo Virgílio Horta, beside the second bench', more: 1 },
      { k: 'large', x: 184.5, y: 69, z: 32.5, where: 'platform of the station, across from the first bench', more: 1 },
    ],
  },
};
