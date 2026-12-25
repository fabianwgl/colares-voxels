// Buildings of Sintra: the houses of the plan by type, smaller landmarks, the Volta do Duche with its walls, posts and lamps, and the gates where streets end.
import { M, SOLID } from './materials.js';
import { K } from './sintracolors.js';
import { house } from './village.js';
import { kit } from './sintrakit.js';
import { balcony, seeded, wallFrame, doorAt } from './facade.js';
import { before } from './evening.js';
import { h2 } from './world.js';
import { words, wide } from './font.js';
import { MARKS, HOUSES, ROADS } from './sintraplan.js';
import { palace, clockTower, postOffice, martinho, pillory, misericordia, mourisca, townHall, station, pipa } from './sintramarks.js';

const { abs, max, min, hypot, floor, round, sin, cos, atan2, PI } = Math, at = Object.fromEntries([...MARKS, ...HOUSES].map(h => [h.n, h]));
const SCARF = [M.CLOTHR, M.CLOTHY, M.CLOTHB, M.TEAL, M.ROSE, M.CLOTHW, M.OCHRE];

// ---------- what a street front carries ----------
function awning(F, a, b, v, deep, [m, n]) { for (let k = 0; k < deep; k++) for (let u = a; u < b; u++) F.box(u, v - (k >> 1), -1 - k, u + 1, v - (k >> 1) + 1, -k, (u - a >> 2) & 1 ? m : n); for (let u = a; u < b; u++) F.box(u, v - (deep >> 1) - ((u - a & 3) < 3 ? 3 : 2), -deep, u + 1, v - (deep >> 1) + 1, 1 - deep, (u - a >> 2) & 1 ? m : n); }
// Ground floor in granite with doors and shop windows; every second one has an awning, and in the lanes goods stand outside. Both are models (sintramodels.js), because they go in when the shop closes.
function shopfront(c, T, h, lane) {
  const F = T.wall(h.front, h.x, h.y, h.z, h.x + h.w, h.z + h.d), R = seeded(h.x * 91 + h.z * 7), L = F.L, one = lane ? 26 : 24, n = max(1, floor((L - 6) / (one + 8))), gap = (L - n * one) / (n + 1), door = R() * n | 0;
  if (!lane) { F.box(0, 0, -1, L, 37, 1, R() < .5 ? K.GRAN1 : K.STSTONE); for (let v = 6; v < 37; v += 7) F.box(0, v, -1, L, v + 1, 0, K.GRAN2); } else F.box(0, 0, -1, L, 6 + R() * 6, 0, K.GRAN2); F.box(-1, 37, -2, L + 1, 39, 1, K.GRAN1);
  for (let k = 0; k < n; k++) {
    const u = round(gap + k * (one + gap)), leaf = [M.DGREEN, M.DRED, M.DWOOD, M.WOODD, M.DBLUE][R() * 4.3 | 0], small = k === door;
    if (small) { T.hole(F, u + 5, 0, 14, 30, { kind: R() < .4 ? 'round' : 'flat', fw: 3, deep: 3, fill: leaf, bar: M.WOODD, bars: 10, sill: 0 }); F.box(u + 17, 14, 1, u + 18, 16, 2, M.BRASS); }
    else { T.hole(F, u, 3, one, 26, { kind: 'flat', fw: 3, deep: 5, fill: M.GLASSLIT, bar: leaf, bars: 20, sill: 0 }); for (let a = u + 2; a < u + one - 3; a += 5) F.box(a, 3, 2, a + 3, 5 + R() * 6, 4, SCARF[R() * 7 | 0]); }
    if (R() < (lane ? .7 : .5)) c.props.push({ ...before(h, u - 4, 37), n: `awning${R() * 5 | 0}${lane ? 'b' : 'a'}`, eve: h2(h.x + k, h.z), roll: 1 });
    if (lane && !small && R() < .8) { const a = u + one + 2; if (a + 10 < L) { let n = 0; for (let q = 1; q < 9; q += 2) n += R() * 9 + (R() * 7 | 0); c.props.push({ ...before(h, a, 0), n: `rack${n % 3 | 0}`, eve: h2(h.x + k, h.z) }); } }
  }
  if (lane) { const u = L - 5; F.box(u, 46, -16, u + 1, 47, 0, M.IRON); F.box(u, 34, -15, u + 1, 45, -4, M.WOODD); F.box(u, 36, -13, u + 1, 43, -6, M.CLOTHY); }
  // lantern on an arm
  const u = 3, v = 44; F.box(u, v, -8, u + 1, v + 1, 0, M.IRON); F.box(u - 1, v - 7, -9, u + 2, v - 1, -6, M.GLASSLIT); F.box(u - 1, v - 1, -9, u + 2, v, -6, M.IRON);
}
// Carved boards along steep gables.
function verge(F, T, slope, m) { const L = F.L; for (let u = -4; u < L + 4; u++) { const k = min(u + 4, L + 3 - u) >> 2, v = T + floor(k * slope) * 4; F.box(u, v - ((u & 3) < 2 ? 5 : 2), -5, u + 1, v + 2, -4, m); } }
const rows = (c, T, h, floors, w = 5) => { const F = T.wall(h.front, h.x, h.y, h.z, h.x + h.w, h.z + h.d), n = floor(F.L / 4), s = { R: seeded(h.x) }; for (const k of floors) balcony(F, s, 1, n - 3, k * 9 + 2); };

const COLORS = ['WHITE', 'CREAM', 'OCHRE', 'WHITE', 'ROSE', 'CREAM', 'WHITE', 'SALMON', 'OCHRE', 'WHITE', 'ROSE', 'SAGE'];
// Houses with a face of their own: options for house(), and what is added afterwards.
const OWN = {
  'corner by the square': { wall: 'YARDD', roof: 'hip', old: 1, rows: [1, 2] }, souvenirs: { wall: 'WHITE', roof: 'gz', slope: .8, old: 1 }, 'square south 1': { wall: 'WHITE', roof: 'gx', slope: .95, old: 1, verge: 'SLATE' }, 'square south 2': { wall: 'OCHRE', roof: 'hip', old: 0 },
  'yellow house': { wall: 'OCHRE', roof: 'hip', old: 1, sign: 1 }, 'pastry shop': { wall: 'OCHRE', trim: 'STONEF' }, 'blue café': { wall: 'COLBLUE', roof: 'flat', fl: 4, tile: 1 }, 'checked café': { wall: 'YARDD', roof: 'hip', old: 1, check: 1 },
  'pale blue shop': { wall: 'SAGE' }, 'red gable house': { wall: 'SALMON', roof: 'gx', slope: 1.1, old: 1, verge: 'WHITE' }, 'chalet with dark red gables': { wall: 'CREAM', verge: 'DRED' }, 'museum': { wall: 'ROSE' }, 'pink hotel': { wall: 'ROSE' }, 'hotel on the bend': { wall: 'SALMON' }, 'Casa Pombalina': { wall: 'OCHRE' },
};

export function* buildTown(c) {
  const { R, pick } = c, T = kit(c), late = c.late; let n = 0;
  volta(c, T); palace(c); clockTower(c); postOffice(c); martinho(c); yield [.44, 'Building the old town']; pillory(c); misericordia(c); mourisca(c); townHall(c); station(c); yield [.5, 'Building the old town'];
  const plain = (name, o) => house(c, { ...at[name], trim: 'STONEF', pil: 1, frame: 'STONEF', gap: 7, old: 1, roof: 'hip', ...o });
  plain('Turismo', { wall: 'WHITE' }); plain('Paço dos Ribafrias', { wall: 'ROSE', gap: 9 }); plain('Museu Anjos Teixeira', { wall: 'CREAM', roof: 'gx' }); plain('Antigo Mercado', { wall: 'WHITE' }); plain('apricot hotel', { wall: 'CREAM', shut: 'DGREEN' });
  // Palácio Valenças with an open hall of five arches and two corner towers
  { const h = at['Palácio Valenças']; plain('Palácio Valenças', { wall: 'SALMON', sides: 'nse', shop: 1 }); late.push(() => { const F = T.wall('w', h.x, h.y, h.z, h.x + h.w, h.z + h.d); for (let k = 0; k < 5; k++) { T.hole(F, 9 + k * 22, 0, 14, 24, { fw: 3, deep: 6, fill: M.EYE, bar: 0, sill: 0 }); T.hole(F, 10 + k * 22, 46, 12, 22, { fw: 2, frame: K.STSTONE }); T.hole(F, 11 + k * 22, 84, 10, 16, { kind: 'flat', frame: K.STSTONE }); } });
    for (const z of [h.z, h.z + h.d - 7]) { T.body(h.x - 1, z, h.x + 7, z + 7, h.y, h.y + 40, M.SALMON, M.STONE2); late.push(() => { T.turned(h.x + 3, z + 3.5, h.y + 40, h.y + 50, t => 5.2 * (1 - t) + .2, M.TILE4, 'square'); for (const f of 'wns') { const F = T.wall(f, h.x - 1, h.y, z, h.x + 7, z + 7); T.blocks(F, K.STSTONE, 0, 156, 6, 4); for (const v of [50, 88, 126]) T.hole(F, F.L / 2 - 4, v, 8, 14, { frame: K.STSTONE }); } }); } }
  // Casa dos Penedos, two pointed cones between road and castle
  { const h = at['Casa dos Penedos']; plain('Casa dos Penedos', { wall: 'ROSE' }); for (const x of [h.x + 5, h.x + h.w - 5]) { late.push(() => { T.turned(x, h.z - 1, h.y - 8, h.y + 30, () => 5, M.ROSE); T.turned(x, h.z - 1, h.y + 30, h.y + 42, t => 6.3 * (1 - t) + .1, (q, a) => (q & 3) === 3 ? M.TILEU : [M.TILE1, M.TILE2, M.TILE3][floor((a + PI) * 7) % 3]); for (let k = 0; k < 6; k++) { const a = -PI + k * PI / 5; T.turned(x + cos(a) * 5, h.z - 1 + sin(a) * 5, h.y + 18, h.y + 24, () => .9, M.GLASSLIT); } }); } }
  // the toy castle above the platforms
  { const h = at['old prison'], y = h.y; T.claim(h.x - 2, h.z - 2, h.x + h.w + 2, h.z + h.d + 2, y, M.PAVE, 1); T.body(h.x, h.z, h.x + h.w, h.z + h.d, y, y + 18, M.OCHRE, M.STONE2); T.body(h.x + 8, h.z + 5, h.x + 18, h.z + 16, y + 18, y + 30, M.OCHRE); late.push(() => { for (const f of 'snew') { const F = T.wall(f, h.x, y, h.z, h.x + h.w, h.z + h.d); T.crown(F, 72, M.OCHRE, 6, 4, 7); for (let u = 10; u < F.L - 14; u += 24) for (const v of [10, 44]) T.hole(F, u, v, 10, 14, { kind: 'point', frame: K.STSTONE }); const B = T.wall(f, h.x + 8, y + 18, h.z + 5, h.x + 18, h.z + 16); T.crown(B, 48, M.OCHRE, 5, 3, 7); T.hole(B, B.L / 2 - 4, 16, 9, 14, { kind: 'point', frame: K.STSTONE }); } for (const a of [h.x, h.x + h.w]) for (const b of [h.z, h.z + h.d]) { T.turned(a, b, y + 10, y + 23, t => min(2.3, t * 9), M.OCHRE); T.turned(a, b, y + 23, y + 24, () => 2.6, K.STSTONE); } }); }
  // the white turret with its blue balcony by the lookout
  late.push(() => { const x = 293.5, z = 399.5, y = c.gh[c.I(293, 399)]; T.turned(x, z, y - 4, y + 18, () => 3.4, M.WHITE, 'hex'); T.turned(x, z, y + 18, y + 19, () => 4.6, M.MULLION, 'hex'); T.turned(x, z, y + 19, y + 24, () => 2.9, (q, a) => floor((a + PI) / PI * 9) % 3 ? M.GLASSLIT : M.MULLION, 'hex'); T.turned(x, z, y + 24, y + 30, t => 4.2 * (1 - t) + .15, M.TILE1, 'hex'); for (let k = 0; k < 60; k++) { const a = k / 60 * 2 * PI, r = 4.4 / max(abs(cos(a)), abs(cos(a)) * .5 + abs(sin(a)) * .866); c.fine.box(round((x + cos(a) * r) * 4), (y + 19) * 4, round((z + sin(a) * r) * 4), round((x + cos(a) * r) * 4) + 1, (y + 19) * 4 + 10, round((z + sin(a) * r) * 4) + 1, M.DBLUE); } });
  for (const h of HOUSES) {
    if (h.type === 'L') continue; const own = OWN[h.n] || {}, wall = own.wall || COLORS[(n * 5 + (h.x >> 4)) % 12], lane = h.type === 'D', town = h.type === 'A', o = { ...h, trim: 'STONEF', pil: 1, frame: 'STONEF', gap: 7, wall, old: n % 4 !== 1, doorCol: pick(['DGREEN', 'DRED', 'DWOOD', 'DGREEN', 'DBLUE']) };
    if (town) Object.assign(o, { style: 'tall', shop: 1, fl: h.fl, roof: pick(['hip', 'gx', 'gz']) }); else if (lane) Object.assign(o, { shop: 1, roof: pick(['gx', 'gz']) }); else if (h.type === 'B') Object.assign(o, { roof: n & 1 ? 'gx' : 'gz', slope: 1.15, trim: undefined, pil: 0, frame: 'FRAME', verge: pick(['DRED', 'DRED', 'WHITE']), wall: own.wall || pick(['CREAM', 'SAGE', 'ROSE', 'WHITE']) }); else if (h.type === 'C') Object.assign(o, { roof: 'hip' }); else Object.assign(o, { roof: pick(['gx', 'gz', 'hip']), pil: 0, wall: own.wall || pick(['WHITE', 'WHITE', 'CREAM']) });
    Object.assign(o, own); house(c, o);
    late.push(() => {
      const F = f => T.wall(f, h.x, h.y, h.z, h.x + h.w, h.z + h.d), top = (o.fl * 9 + 1) * 4, face = F(h.front);
      if (h.n === 'pastry shop') doorAt(F('w'), { wall: M[o.wall] || M.WHITE, R: seeded(3), frame: M.STONEF }, { u: 10, m: M.DBLUE, h: 8 }); // the blue door beside which Benedita waits
      if (o.shop) shopfront(c, T, h, lane); if (o.rows) rows(c, T, { ...h }, o.rows); else if (town && n % 3 === 0) rows(c, T, h, [1]);
      if (o.verge) for (const f of o.roof === 'gx' ? 'ew' : 'sn') verge(F(f), top, o.slope || .5, M[o.verge]);
      if (o.wall === 'WHITE' || o.wall === 'CREAM') for (const f of 'snew') T.streaks(F(f), o.wall === 'WHITE' ? K.RAIN : M.PLAST, F(f).L >> 3, 40, top - 6, h.x * 7 + h.z);
      if (o.tile || o.check) for (const f of 'snew') { const G = F(f); for (let v = 40; v < top - 4; v++) for (let u = 8; u < G.L - 8; u++) if (G.at(u, v, 0) === M[o.wall]) G.dot(u, v, 0, o.tile ? (u >> 1) + (v >> 1) & 1 ? K.AZUL1 : K.AZUL2 : (u >> 2) + (v >> 2) & 1 ? M.WHITE : K.PLASTG); }
      if (o.tile) { awning(face, 0, face.L, 39, 16, [M.DRED, M.DRED]); for (const f of 'snew') { const G = F(f), V = top + 8; for (let u = 0; u < G.L; u += 4) G.box(u + 1, V, 1, u + 3, V + 8, 3, K.STSTONE); G.box(-1, V + 8, 0, G.L + 1, V + 11, 4, K.STSTONE); } }
      if (o.sign) { const G = F('n'); T.panel(G, G.L / 2 - 12, 40, 24, 16, -1, (a, b) => a < 1 || a > 22 || b < 1 || b > 14 ? M.AZB : abs(sin(a * .6) * 3 + 7.5 - b) < 1 && (a < 5 || a > 18) ? M.AZL : a > 5 && a < 18 && (b === 6 || b === 9) && a % 3 ? M.AZB : M.AZW); }
    });
    if (++n % 10 === 0) yield [.5 + .18 * n / HOUSES.length, 'Building the old town'];
  }
  pipa(c); gates(c, T); estates(c, T); signs(c, T); street(c, T);
}

// ---------- Volta do Duche ----------
// One side of the road is the hill, held by an old wall with a hedge on it; on the other a pavement, round posts, and the drop to the valley.
export const VOLTA = ROADS.filter(r => r.n.startsWith('Volta')).flatMap((r, k) => k ? r.p.slice(1) : r.p);
export function widen(c) { // before the parapets are built
  const { I, inb, gh, gf, gm, gs, lock, col, set, curve } = c, pts = curve(VOLTA, .5), put = (x, z, y, m) => { const i = I(x, z), g = gh[i]; if (g < y) col(x, z, g - 2, y, M.STONE2); else col(x, z, y, g + 8, 0); set(x, y - 1, z, m); gh[i] = gf[i] = y; gm[i] = m; gs[i] = M.STONE2; lock[i] = 2; };
  for (let k = 4; k < pts.length - 4; k++) { const [x, z, y] = pts[k], [a, b] = pts[k + 1], l = hypot(a - x, b - z) || 1, nx = (b - z) / l, nz = -(a - x) / l; for (let d = 5; d < 9; d += .4) { const X = floor(x + nx * d), Z = floor(z + nz * d); if (inb(X, Z) && !lock[I(X, Z)]) put(X, Z, round(y), d < 5.9 ? M.CURB : M.COBBLEW); } }
}
function volta(c, T) {
  const { I, inb, gh, lock, col, set, get, curve, n2, h2 } = c, pts = curve(VOLTA, .5), seen = new Set();
  for (let k = 4; k < pts.length - 4; k++) {
    const [x, z, y] = pts[k], [a, b] = pts[k + 1], l = hypot(a - x, b - z) || 1, nx = -(b - z) / l, nz = (a - x) / l, tall = 6 + floor(n2(k * .03, 4) * 4);
    for (let d = 5.4; d < 8; d += .4) { const X = floor(x + nx * d), Z = floor(z + nz * d), i = I(X, Z); if (!inb(X, Z) || lock[i] || seen.has(i)) continue; seen.add(i); const g = round(y), t = max(g + tall, round(gh[i])); for (let v = min(g, round(gh[i])) - 3; v < t; v++) set(X, v, Z, h2(X * 3 + v, Z * 5 + v * 7) > .7 ? M.STONE : h2(X + v * 3, Z) > .4 ? M.STONE2 : M.BOULDER1); if (h2(X, Z) > .3) set(X, t - 1, Z, M.MOSS); gh[i] = c.gf[i] = t; c.gm[i] = M.MOSS; lock[i] = 7; }
    if (k % 10 === 0) { const X = x - nx * 5.6, Z = z - nz * 5.6; if (inb(X | 0, Z | 0)) T.late(() => { T.turned(X, Z, y, y + 3, t => t > .8 ? .55 : .42, K.GRAN2); }); }
    if (k % 90 === 40) { const X = round(x - nx * 7.6), Z = round(z - nz * 7.6); if (inb(X, Z)) T.lamp(X, round(y), Z, 18); }
  }
  T.late(() => { const x = 222, z = 226, y = c.topOf(x, z); T.turned(x + .5, z + .5, y, y + 1.5, () => 1.6, K.GRAN3, 'square'); T.turned(x + .5, z + .5, y + 1.5, y + 11, (t, q) => 1.1 * (1 - t) + .2 + sin(q * .35) * .22, (q, a) => floor((a + PI) * 1.3 + q * .18) & 1 ? M.WOOD : M.WOODD); });
}

// ---------- where streets end ----------
// Pillars with an iron gate, a locked wooden door in a wall, or a street that is being repaired. The voxels stop the player, the small ones are what is seen.
// Three of them have the name of a passage (atlas.js): where that is open there is no gate, and the street leads on into the next place.
export const ENDS = [ // kind, middle x z, direction, half the width, name of the passage
  ['iron', 182, 633, 0, 7, 'pedroso'], ['iron', 254.5, 633, 0, 6], ['iron', 505, 201, PI / 2, 7, 'saldanha'], ['iron', 77, 6, 0, 7], ['iron', 240, 6, 0, 5], ['iron', 128.5, 6, 0, 8, 'station'], // the edges of the map
  ['works', 154, 367, 0, 5], ['works', 212, 353, 0, 4.5], ['works', 97.5, 199, 0, 6], ['works', 348, 229, PI / 2, 4], ['iron', 384, 179, PI / 2, 4.5], // the valley and the park open later
];
function gates(c, T) {
  const { set, topOf, col, inb } = c;
  for (let x = 180; x < 206; x++) for (let z = 229; z < 231; z++) for (let y = c.gh[c.I(x, z)]; y < 63; y++) if (!c.get(x, y, z)) set(x, y, z, M.STONE2); // the slit between the wall of the Volta and the house below it: whoever fell in stayed there
  for (const [kind, x, z, r, half] of c.ends) {
    const ux = cos(r), uz = sin(r), y = topOf(round(x), round(z)); for (let s = -half; s <= half; s += .5) { const X = floor(x + ux * s), Z = floor(z + uz * s); if (!inb(X, Z)) continue; const g = c.gh[c.I(X, Z)]; for (let v = g; v < y + 7; v++) set(X, v, Z, M.IRON); c.lock[c.I(X, Z)] = 7; }
    T.late(() => {
      const f = c.fine, base = y * 4; for (let s = -half; s <= half; s += .5) { const X = floor(x + ux * s), Z = floor(z + uz * s); if (!inb(X, Z)) continue; for (let v = min(y, c.gh[c.I(X, Z)]); v < y + 7; v++) if (c.get(X, v, Z) === M.IRON) f.wipe(X, v, Z, X + 1, v + 1, Z + 1); }
      const p = (s, v, m, w = 1) => { const X = round((x + ux * s) * 4), Z = round((z + uz * s) * 4); f.box(X, base + v, Z, X + w, base + v + 1, Z + w, m); };
      if (kind === 'iron') { for (let s = -half; s <= half; s += .25) { const bar = round(s * 4) % 3 === 0, arch = 22 + round(5 * cos(s / half * PI / 2)); if (bar) for (let v = -6; v < arch; v++) p(s, v, M.IRON); for (const v of [3, 13, arch - 3]) p(s, v, M.IRON); } for (const s of [-half - .5, half + .5]) { const X = x + ux * s, Z = z + uz * s; T.turned(X, Z, y - 3, y + 9, () => 1.1, K.GRAN1, 'square'); T.turned(X, Z, y + 9, y + 9.75, () => 1.4, K.GRAN2, 'square'); T.urn(X, Z, y + 9.75, K.GRAN2, 1); } }
      else for (let s = -half; s <= half; s += .25) { const u = round((s + half) * 4), post = u % 28 < 2; for (let v = -6; v < (post ? 20 : 0); v++) p(s, v, M.WOODD, 2); for (const v0 of [6, 14]) for (let v = 0; v < 5; v++) p(s, v0 + v, (u + v >> 2) & 1 ? M.CLOTHR : M.CLOTHW, 1); }
    });
  }
}
// ---------- walls of the estates beside the streets that lead out ----------
// Rua Marechal Saldanha really runs along a tall wall of rough brown stones with ivy in its joints. Here such walls stand on both sides of an end of a street, where the low wall around the map could be climbed: whoever wants to go on has to take the street. How long they are is a guess.
// [the edge they stand on: x or z, its first row of voxels, from, to]. They leave out the streets, end at a pillar where nothing else stops them, and come after the plants, which grow as if they were not there.
const TALL = 9, WALLS = [['x', 506, 126, 286], ['z', 634, 112, 248]];
function estates(c, T) {
  const { I, W, D, inb, gh, lock, set, get, fine: f, n2, h2 } = c, RUBBLE = [M.BOULDER1, M.STONE, K.GRAN3, M.STONE, M.BOULDER3, M.STONE2, K.GRAN3];
  T.late(() => { for (const [axis, row, from, to] of WALLS) {
    const X = axis === 'x', at = (a, d) => X ? [row + d, a] : [a, row + d], g = (a, d) => round(gh[I(...at(min((X ? D : W) - 1, max(0, a)), d))]), way = a => [0, 1].some(d => lock[I(...at(a, d))]), floorAt = a => max(...[-2, -1, 0, 1, 2].map(k => max(g(a + k, -1), g(a + k, 0), g(a + k, 1))));
    const vox = (a, y, d, m) => { const [x, z] = at(a, d); set(x, y, z, m); if (f.has(x, y, z)) { const o = f.open(x, y, z); f.cell.fill(m, o, o + 64); } }, dot = (u, v, d, m) => { const s = row * 4 + d; if (X) f.set(s, v, u, m); else f.set(u, v, s, m); }, clear = (u, v, d) => { const s = row * 4 + d; return !(X ? f.get(s, v, u) : f.get(u, v, s)); };
    // where somebody can stand in front of the wall, on the ground or on what lies there: a running jump from there, up to 16 voxels away, has to end below the top
    const stand = a => { let y = 0; for (let d = -6; d < 0; d++) { const [x, z] = at(a, d); if (inb(x, z)) for (let v = g(a, d); v < g(a, d) + TALL; v++) if (!SOLID[get(x, v, z)] && SOLID[get(x, v - 1, z)]) y = max(y, v); } return y; }, high = []; for (let a = from - 16; a < to + 16; a++) high.push(stand(a));
    const top = new Map(), end = a => a - from < 3 || to - a <= 3; for (let a = from; a < to; a++) if (!way(a)) top.set(a, max(floorAt(a) + TALL, max(...high.slice(a - from, a - from + 33)) + 6) + (end(a) ? 4 : 0));
    for (const [a, t] of top) for (const d of [0, 1]) for (let y = g(a, d) - 1; y < t; y++) vox(a, y, d, y === t - 1 ? M.CAP : M.STONE);
    // stones in rows on both faces, one small voxel deep joints, remains of plaster, moss below the coping
    for (const [a, t] of top) for (let u = a * 4; u < a * 4 + 4; u++) for (const [d, foot, side] of [[0, g(a, -1), 0], [7, g(a, 2), 9]]) for (let v = foot * 4 - 1; v < t * 4 - 3; v++) {
      const V = v + n2(u * .06, side) * 5 + n2(u * .19, v * .15 + side) * 3, r = floor(V / 4), k = h2(r, side) * 9 + n2(v * .3, u * .1 + side) * 3, w = 5 + floor(h2(r * 3, side + 1) * 5), q = floor((u + k) / w), joint = u + k - q * w < 1 || V - r * 4 < 1, old = n2(u * .04 + side, v * .06) > .72, moss = n2(u * .09, v * .11 + side) - (t * 4 - v) * .012 > .5;
      dot(u, v, d, moss ? M.MOSS : old ? (h2(u, v) > .2 ? K.PLASTG : K.GRAN2) : joint ? 0 : RUBBLE[floor(h2(q * 7 + r * 13, r + side) * RUBBLE.length)]); if (joint && !old && !moss) dot(u, v, d ? 6 : 1, M.MORTAR); }
    // ivy that hangs over the coping, and tufts that sit in the joints
    for (const [a, t] of top) for (let u = a * 4; u < a * 4 + 4; u++) for (const [d, foot, side, out] of [[0, g(a, -1), 0, -1], [7, g(a, 2), 9, 1]]) {
      const l = (n2(u * .035, side + 3) - .5) * 70 + h2(u, side) * 7; for (let v = 2; v > -l && t * 4 + v > foot * 4; v--) if (h2(u * 3 + v, side) > .3 + max(0, 4 - l - v) * .1) for (let q = 0; q < (h2(u, v + 50) > .55 ? 2 : 1); q++) if (clear(u, t * 4 + v, d + out * (q + 1))) dot(u, t * 4 + v, d + out * (q + 1), h2(u + v, v * 3) > .75 ? M.LEAFHI : h2(v, u) > .4 ? M.BUSH2 : M.BUSH1);
      if (l > 0) for (let q = 0; q < 4; q++) if (h2(u, q + side) > .35) dot(u, t * 4 + (h2(q, u) > .6 ? 1 : 0), d + -out * q, h2(u, q) > .5 ? M.BUSH2 : M.BUSH1);
      if (h2(u, side + 20) > .955) { const V = t * 4 - 8 - floor(h2(u, 21) * 20); if (V > foot * 4 + 3) for (let b = -2; b <= 2; b++) for (let e = -2; e <= 2; e++) if (abs(b) + abs(e) < 3 + h2(b + u, e) && h2(u + b, V + e) > .2 && top.has(u + b >> 2)) dot(u + b, V + e, d + out, h2(e, b + u) > .5 ? M.LEAFHI : M.BUSH2); } }
  } });
}
// ---------- signs to the famous places ----------
// A panel of tiles in the wall beside the end of a street, as old roads in Portugal have them: where the way goes, with an arrow. It is there only when that way is open.
// name of the passage, the wall it hangs on (its axis and first row), the end where the text begins, in which direction it runs along the wall, foot, lines, arrow: 1 points on along the text, -1 back
const SIGNS = [['pedroso', 'z', 634, 208, -1, 96, ['QUINTA DA', 'REGALEIRA'], 1], ['saldanha', 'x', 506, 210, 1, 132, ['CASTELO', 'DOS MOUROS'], -1]];
function signs(c, T) {
  const shut = new Set(c.ends.map(e => e[5])), f = c.fine;
  T.late(() => { for (const [name, axis, row, from, way, foot, lines, arrow] of SIGNS) {
    if (shut.has(name)) continue; const w = max(...lines.map(wide)) + 24, h = lines.length * 11 + 7, put = (u, v, m, out = 1) => { const a = from * 4 + way * u; for (let q = 1; q <= out; q++) if (axis === 'x') f.set(row * 4 - q, foot * 4 + v, a, m); else f.set(a, foot * 4 + v, row * 4 - q, m); };
    for (let u = -1; u <= w; u++) for (let v = -1; v <= h; v++) { const e = min(u, v, w - 1 - u, h - 1 - v); put(u, v, e < 0 ? M.CAP : e === 0 ? M.AZB : e === 1 ? ((u + v) % 4 < 2 ? M.AZL : M.AZW) : e === 2 ? M.AZL : M.AZW, 2); if (e >= 0) for (let q = 3; q < 12; q++) { const X = axis === 'x' ? row * 4 - q : from * 4 + way * u, Z = axis === 'x' ? from * 4 + way * u : row * 4 - q, L = f.get(X, foot * 4 + v, Z); if ([M.LEAFHI, M.LEAFLO, M.BUSH1, M.BUSH2, M.BUSH3, M.MOSS].includes(L)) f.set(X, foot * 4 + v, Z, 0); } } // no ivy over the letters
    lines.forEach((t, i) => words(t, (x, y) => put(x + (arrow > 0 ? 5 : 18), (lines.length - 1 - i) * 11 + 5 + y, M.AZB, 2)));
    const o = arrow > 0 ? w - 14 : 5, mid = h >> 1; for (let k = 0; k < 9; k++) put(o + k, mid, M.AZB, 2); for (let k = 1; k < 4; k++) for (const s of [-1, 1]) put(arrow > 0 ? o + 8 - k : o + k, mid + s * k, M.AZB, 2);
  } });
}
// ---------- things that stand in the streets ----------
function street(c, T) {
  const P = c.props, put = (t, x, z, o = {}) => { const y = c.topOf(x | 0, z | 0); P.push({ t, x, y, z, ...o }); };
  for (const [x, z] of [[108, 433], [115, 433], [122, 433], [112, 426], [120, 426], [78, 434], [86, 434], [94, 434]]) put('table', x, z, { r: x & 1 }); for (const [x, z] of [[112, 429], [82, 431]]) put('parasol', x, z, { c: 'CLOTHW' });
  for (const [x, z, r] of [[152, 505, PI / 2], [120, 540, PI / 2], [120, 556, PI / 2], [266, 398, PI], [276, 397, PI], [128, 300, 0], [100, 150, PI / 2], [100, 178, PI / 2], [122, 30, PI / 2], [122, 88, PI / 2], [360, 246, 0]]) put('bench', x, z, { r });
  for (const [x, z] of [[168, 408], [92, 300], [92, 420], [130, 330], [130, 390], [122, 508], [122, 586], [196, 436], [230, 470], [250, 478], [272, 438], [308, 414], [262, 520], [262, 574], [92, 138], [120, 190], [121, 20], [121, 48], [121, 74], [121, 102], [172, 355]]) { const y = c.topOf(x, z); if (y < c.gh[c.I(x, z)] + 2) T.lamp(x, y, z, 16); }
  for (const [x, z] of [[104, 134], [118, 134], [88, 146], [88, 184], [178, 432]]) put('pot', x, z, { k: x & 1 });
}
