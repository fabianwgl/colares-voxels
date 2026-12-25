// What the old town does when the day ends. Everything here follows from `u`, how much of the afternoon is gone (0 to 1), so a saved game shows the same evening again.
// 19:00 (u .5) the first windows are lit, 19:30 (.75) the shops close and the café puts lanterns on its tables, from 19:45 (.88) on the street lamps come on one after another, from the square to the station.
const { min, max } = Math, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
export const CLOSE = .75, LAMPS = .88, FIRST_LAMP = 560, LAST_LAMP = 20; // the lamps follow the road north: from the last houses in the south (z 560) to the platform (z 20)
const PALACE = [51, 347, 72]; // its middle and how far it reaches

// The share of all windows that can be lit: in the end .85, which is about 45 % of all windows in the town.
export const lit = u => u < .5 ? .1 * clamp((u - .3) / .2) : u < .75 ? .1 + .28 * (u - .5) / .25 : .38 + .47 * clamp((u - .75) / .23);
export const lamp = u => u < LAMPS ? 1e6 : u >= .995 ? -1e6 : FIRST_LAMP + (LAST_LAMP - 10 - FIRST_LAMP) * (u - LAMPS) / (.995 - LAMPS);
// For the shaders, see windowOn and lampOn. Elsewhere nothing waits for the hour.
export const PLAIN = [1, 0, -1e6, 0, 0, 0];
export const evening = u => [lit(u), .3, lamp(u), ...PALACE];

// Awnings and racks: how far one of them is out (1) or away (0). Each shop has its own moment, and takes four seconds of the clock for it.
export const out = (k, u) => 1 - clamp((u - CLOSE - k * .05) / .009);
const ANGLE = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
// A thing in front of a wall: u along it, v up, in quarter voxels, `far` how far in front.
export const before = (h, u, v) => { const f = h.front, U = u / 4, x0 = h.x, x1 = h.x + h.w, z0 = h.z, z1 = h.z + h.d; return { t: 'model', y: h.y + v / 4, r: ANGLE[f], x: f === 's' ? x0 + U : f === 'n' ? x1 - U : f === 'e' ? x1 : x0, z: f === 's' ? z1 : f === 'n' ? z0 : f === 'e' ? z1 - U : z0 + U }; };
// Where it is at this moment: an awning rolls up to its upper edge, a rack goes back into the shop. Position, turn and size for mk().
export function place(p, u) { const k = out(p.eve, u), e = k * k * (3 - 2 * k), s = Math.sin(p.r), c = Math.cos(p.r); if (p.roll) return [p.x, p.y, p.z, p.r, 1, 0, 0, .35 + .65 * e, max(.1, e)]; const o = 1.5 - 3.5 * (1 - e); return [p.x + s * o, p.y, p.z + c * o, p.r, 1, 0, 0, 1, 1]; }
export const lantern = u => min(1, max(0, (u - CLOSE) / .006));
