// The places for the machine and the empties. x to the east, z to the south, y is the floor. r turns the front: 0 looks to +z.
// The first ones lie on the way that everybody walks anyway; `more` are further away. tip: lies on its side, turn: which way.
export const SPOTS = {
  azenhas: {
    machine: { x: 410.5, y: 81, z: 321, r: 0 },
    empties: [
      { k: 'can', x: 270.5, y: 25, z: 428.5, where: 'beside the lamp and the bench on the promenade, a few steps from the start' },
      { k: 'small', x: 229.5, y: 25, z: 413.5, where: 'promenade, between the parasols' },
      { k: 'soft', x: 278.5, y: 38, z: 405.5, where: 'terrace above the restaurant, between two tables' },
      { k: 'large', x: 319.5, y: 38, z: 393.5, where: 'terrace above the restaurant, beside the loungers' },
      { k: 'small', x: 249.5, y: 46, z: 377.5, where: 'mill terrace, beside the small table' },
      { k: 'can', x: 260.5, y: 58, z: 352.5, where: 'middle lane, below the step with the flower pot' },
      { k: 'large', x: 249.5, y: 79, z: 323.5, where: 'Rua da Falésia, beside the table under the parasol' },
      { k: 'soft', x: 302.5, y: 79, z: 328.5, where: 'Rua da Falésia, at the low wall beside the lamp' },
      { k: 'can', x: 424.5, y: 81, z: 324.5, where: 'beside the crates in front of the tiled house, near the machine' },
      { k: 'small', x: 459.5, y: 86, z: 389.5, where: 'school yard, beside the lamp' },
      { k: 'large', x: 229.5, y: 18, z: 494.5, where: 'beach, beside a towel', more: 1 },
      { k: 'soft', x: 372.5, y: 116, z: 159.5, where: 'beside the steps of the bandstand', more: 1 },
      { k: 'can', x: 379.5, y: 116, z: 175.5, where: 'in front of the chapel, beside the stone cross', more: 1 },
      { k: 'small', x: 230.5, y: 93, z: 621.5, where: 'viewpoint, beside the bench', more: 1 },
    ],
  },
  sintra: {
    machine: { x: 173.5, y: 92, z: 430, r: 0 },
    empties: [
      { k: 'small', x: 154.5, y: 88, z: 508.5, where: 'beside the bench at the post office, right after getting off the tram' },
      { k: 'can', x: 122.5, y: 92, z: 423.5, where: 'beside the tables of the blue café' },
      { k: 'soft', x: 240.5, y: 88, z: 350.5, where: 'Largo do Bico, at the edge of the road' },
      { k: 'large', x: 357.5, y: 86, z: 244.5, where: 'beside the bench at the Fonte Mourisca' },
      { k: 'can', x: 103.5, y: 60, z: 152.5, where: 'Largo Virgílio Horta, beside a bench in front of the town hall' },
      { k: 'small', x: 124.5, y: 67, z: 85.5, where: 'in front of the station, beside a bench' },
      { k: 'soft', x: 131.5, y: 92, z: 302.5, where: 'palace yard, beside a bench', more: 1 },
      { k: 'large', x: 123.5, y: 88, z: 542.5, where: 'church square of São Martinho, beside a bench', more: 1 },
      { k: 'can', x: 270.5, y: 107, z: 399.5, where: 'viewpoint in the Rua da Ferraria, between the benches', more: 1 },
      { k: 'small', x: 232.5, y: 103, z: 465.5, where: 'steep lane above the Rua das Padarias, on a step near the lamp', more: 1 },
      { k: 'soft', x: 103.5, y: 60, z: 180.5, where: 'Largo Virgílio Horta, beside the second bench', more: 1 },
      { k: 'large', x: 180.5, y: 69, z: 31.5, where: 'platform of the station, beside the first bench', more: 1 },
    ],
  },
};
