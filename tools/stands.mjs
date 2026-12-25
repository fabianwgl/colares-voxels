// Without a browser: does everybody beside the tram line stand on the ground? Compares the height of their feet with the blocks under them, as they are drawn. SMALL=1 takes the land of phones. Prints whoever sinks in or floats.
import { generate } from '../site/js/world.js';
import { layTrack } from '../site/js/tram.js';
import { survey, LEVELS, SMALL } from '../site/js/scape.js';
import { landscape } from '../site/js/scapework.js';
import { STREET } from '../site/js/words.js';
const g = generate(); let r; while (!(r = g.next()).done); const w = r.value, k = layTrack(w), small = !!process.env.SMALL;
const way = { n: k.n, x: Float64Array.from(k.p, p => p[0]), z: Float64Array.from(k.p, p => p[1]), y: Float32Array.from(k.y), stops: k.stops.map(q => ({ ...q })), inside: k.inside, gh: w.gh, town: { ...k.town } };
let at = null; for (const r of landscape({ way, small, from: 0 })) if (r?.t === 'places') { at = r; break; }
const sv = survey(way), levels = small ? SMALL : LEVELS; let bad = 0, n = 0;
const top = (x, z) => { const o = sv.near(x, z), c = (levels.find(l => o.a < l.r) || levels.at(-1)).c, X = (Math.floor(x / c) + .5) * c, Z = (Math.floor(z / c) + .5) * c; return Math.max(1, Math.round(sv.height(X, Z, sv.near(X, Z), c) / c)) * c; };
for (const s of at.stands) { let sink = 0, float = 9; for (const [x, y, z] of s.pts) { n++; const h = [[0, 0], [-.6, 0], [.6, 0], [0, -.6], [0, .6]].map(([a, b]) => top(x + a, z + b)); sink = Math.max(sink, Math.max(...h) - y); float = Math.min(float, y - Math.max(...h)); } if (sink > .5 || float > 1) { bad++; console.log('FAIL', STREET[s.who].name, 'stop', STREET[s.who].at[s.n].join(), 'sinks in', sink.toFixed(2), 'floats', float.toFixed(2)); } }
console.log(`${at.stands.length} places, ${n} points, ${bad} bad`); process.exit(bad ? 1 : 0);
