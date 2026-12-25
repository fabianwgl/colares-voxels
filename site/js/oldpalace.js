// The palace of the old town of Sintra with its two white chimneys, as one sees it from far away: from the garden in Estefânia and from the walls of the castle. One voxel of the model is one of the world.
import { M } from './materials.js';
import { h2 } from './world.js';

const { min, max, abs, floor } = Math;
export function oldPalace(add, wall, white) {
  add('palaceFar', [76, 66, 48], [38, 14, 24], 1, (set, get, box) => {
    const hip = (x0, z0, x1, z1, y) => { for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) { const k = min(x - x0 + 1, x1 - x, z - z0 + 1, z1 - z), t = y + floor(k * .45); for (let v = max(y, t - 1); v <= t; v++) set(x, v, z, h2(x + v, z) > .7 ? M.TILE3 : (x + z) & 1 ? M.TILE1 : M.TILE2); } }, wing = (x0, z0, x1, z1, h) => { box(x0, 0, z0, x1, 14 + h, z1, wall); for (let y = 18; y < 12 + h; y += 7) for (let x = x0 + 2; x < x1 - 2; x += 5) for (const z of [z0, z1 - 1]) box(x, y, z, x + 2, y + 4, z + 1, M.GLASS); for (let y = 18; y < 12 + h; y += 7) for (let z = z0 + 2; z < z1 - 2; z += 5) for (const x of [x0, x1 - 1]) box(x, y, z, x + 1, y + 4, z + 2, M.GLASS); hip(x0, z0, x1, z1, 14 + h); };
    wing(6, 10, 42, 30, 14); wing(40, 14, 70, 40, 18); wing(14, 28, 44, 44, 9); wing(2, 14, 14, 40, 8);
  });
  // one of the two chimneys of its kitchen, a pointed white cone. Its sides are flat and cut only at the corners: a round one in cubes is full of dark grooves, and from far away it turned grey
  add('coneFar', [28, 64, 28], [14, 0, 14], .5, set => { for (let y = 0; y < 64; y++) { const r = 14 - y * .1975; for (let z = 0; z < 28; z++) for (let x = 0; x < 28; x++) { const a = abs(x - 13.5), b = abs(z - 13.5); if (max(a, b) < r && a + b < r * 1.75) set(x, y, z, white); } } });
}
