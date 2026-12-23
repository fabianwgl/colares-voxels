// The line from Azenhas do Mar to Sintra: how fast the tram runs, where it goes, how high, and where it stops.
// The real line is 13.6 km long. This one keeps its order of places and its broad bends at about one sixth of the length.
// All lengths are world voxels of 0.3 m, times are seconds. x points east, z points south.
export const PACE = { speed: 22, curve: 16, start: 2.8, brake: 3.4 }; // top speed, speed in tight bends, how it pulls away and slows down
// Every stretch leads to the next stop. `k` makes a stretch longer or shorter: the places after it move along.
// `via` are the bends on the way, measured from the stop before. `y` is the height of the rails (the sea lies at 14).
// `side` is where people get on and off: 1 is the left, -1 the right. Without `wait` the tram passes and nobody gets off, except at the last stop.
export const LEGS = [
  { to: 'Praia das Maçãs', y: 38, wait: 9, side: 1, via: [[82, 1], [122, 23], [142, 67], [140, 129], [118, 213], [66, 303], [-20, 378], [-78, 443], [-92, 512], [-70, 583], [-28, 653], [20, 716]] },
  { to: 'Pinhal', y: 60, wait: 0, via: [[40, 72], [44, 150], [0, 240], [-46, 320], [-60, 410], [-46, 490], [-40, 540]] },
  { to: 'Banzão', y: 46, wait: 8, side: 1, via: [[20, 90], [80, 180], [180, 280], [290, 390], [380, 500], [450, 600], [500, 670]] },
  { to: 'Colares', y: 50, wait: 9, side: -1, k: 1.35, via: [[50, 60], [110, 104], [180, 140], [250, 190], [330, 240]] },
  { to: 'Galamares', y: 64, wait: 7, side: 1, k: 1.3, via: [[80, 44], [170, 60], [270, 40], [360, -20], [450, -100], [560, -160], [660, -170], [760, -130], [860, -60], [960, 0], [1020, 26]] },
  { to: 'Ponte Redonda', y: 76, wait: 0, via: [[80, 26], [170, 36], [270, 10], [390, -6], [500, 8], [600, -20], [690, -76], [725, -100]] },
  { to: 'Ribeira de Sintra', y: 90, wait: 9, side: 1, via: [[70, -36], [160, -72], [260, -76], [360, -46], [440, -8], [480, 10]] },
  { to: 'Monte Santos', y: 122, wait: 6, side: 1, via: [[80, 24], [150, 0], [180, -70], [162, -150], [182, -230], [250, -276], [340, -276], [382, -262]] },
  { to: 'Sintra', y: 150, wait: 0, side: -1, via: [[70, 42], [96, 120], [140, 180], [210, 190], [270, 160], [350, 156], [440, 170]] },
];
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// Bends as points on the map, and the stops they lead to. `at` is where people wait at the school.
export function route(at) {
  const path = [], stops = [{ name: 'Azenhas do Mar', x: at[0], z: at[2], y: at[1], wait: 0, side: -1 }]; let [x, , z] = at;
  for (const l of LEGS) { const k = l.k || 1; for (const [a, b] of l.via) path.push([x + a * k, z + b * k]); [x, z] = path[path.length - 1]; stops.push({ name: l.to, x, z, y: l.y, wait: l.wait, side: l.side || 1 }); }
  return { path, stops };
}
// Height of the rails at each point between two stops.
export const climb = (stops, i) => { let k = 1; while (k < stops.length - 1 && stops[k].s < i) k++; const a = stops[k - 1], b = stops[k]; return a.y + (b.y - a.y) * ss(a.s, b.s, i); };
// Points one voxel apart.
export const even = raw => { const p = [raw[0]]; for (const q of raw) { let l = p[p.length - 1], d = Math.hypot(q[0] - l[0], q[1] - l[1]); while (d >= 1) { l = [l[0] + (q[0] - l[0]) / d, l[1] + (q[1] - l[1]) / d]; p.push(l); d = Math.hypot(q[0] - l[0], q[1] - l[1]); } } return p; };
// Moving average of points or numbers that leaves everything before `from` as it is.
export const soften = (v, from, r) => v.map((o, i) => { if (i <= from) return o; const q = Math.min(r, i - from, v.length - 1 - i); if (!Array.isArray(o)) { let s = 0; for (let k = -q; k <= q; k++) s += v[i + k]; return s / (2 * q + 1); } let a = 0, b = 0; for (let k = -q; k <= q; k++) { a += v[i + k][0]; b += v[i + k][1]; } return [a / (2 * q + 1), b / (2 * q + 1)]; });
// The whole way as points, with the place of every stop on it. `road` is the part that lies in the street of the village.
export function layLine(at, road, curve) {
  const { path, stops } = route(at); let p = even([...road, ...curve([[498.3, 352.7], [512, 353.9], ...path], 1)]); const from = p.findIndex(q => q[0] >= 516); p = even(soften(soften(p, from, 13), from, 13));
  for (const q of stops) { let b = 1e9; p.forEach(([x, z], i) => { const d = Math.hypot(x - q.x, z - q.z); if (d < b) { b = d; q.s = i; } }); } stops[stops.length - 1].s = p.length - 40; return { p, stops };
}
// How long the ride takes with these speeds, stops included.
export const minutes = stops => { let t = 0; for (let i = 1; i < stops.length; i++) t += (stops[i].s - stops[i - 1].s) / PACE.speed + stops[i].wait + (stops[i].wait ? PACE.speed / 2 * (1 / PACE.start + 1 / PACE.brake) : 0); return t / 60; };
