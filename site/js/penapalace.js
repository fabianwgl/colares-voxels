// The Pena palace on its rock, built from 1842 to 1854 for King Ferdinand II around an old monastery: red the old part with the clock tower, yellow the new one with the big round tower, between them a house covered with tiles and the Triton, half man, half fish, above a passage.
// Drawn after photos and the outlines in penaplan.js, at three quarters of the real size. All in small voxels of 7.5 cm; the measures stand on the card of the guide.
import { M } from './materials.js';
import { E, R } from './penacolors.js';
import { outline } from './outline.js';
import { slant } from './slant.js';
import { PADS, ROADS, TUNNELS } from './penaplan.js';

const { floor, round, ceil, abs, max, min, hypot, cos, sin, sqrt, atan2, PI } = Math, TAU = 2 * PI, turn = a => (a % TAU + TAU) % TAU;
const pad = n => PADS.find(p => p.n === n).p, line = n => ROADS.find(r => r.n === n).p;

// ---------- skins and windows ----------
export function skins(c) {
  const { h2, n2 } = c, pick = (t, u, v) => t[floor(h2(u * 3 + 7, v * 5 + 1) * t.length)], big = (u, v, s = 0) => h2(floor(u / 3) * 3 + s, floor(v / 3) * 5);
  // plaster: even, a little lighter and darker in clouds, with grey runs below every ledge
  const plaster = (a, b, d) => (u, v) => { const r = n2(u * .05 + 3, v * .04) * .7 + big(u, v) * .3; return r > .66 ? b : r < .3 ? d : a; };
  const red = plaster(R.RED1, R.RED3, R.RED2), yellow = (u, v) => { const r = n2(u * .05 + 3, v * .04) * .65 + big(u, v) * .35; return r > .68 ? R.YEL3 : r < .24 ? R.YEL4 : r < .42 ? R.YEL2 : R.YEL1; }, cream = plaster(R.CRE1, R.CRE3, R.CRE2), faded = (u, v) => n2(u * .06, v * .05) > .62 ? R.STO2 : h2(floor(u / 2), floor(v / 2)) > .8 ? R.RED3 : R.FADE;
  const stone = (u, v) => { const r = floor((v + 900) / 6), q = floor((u + 900 + (r & 1) * 7 + h2(r, 5) * 6) / 13); if ((v + 900) % 6 === 0 || (u + 900 + (r & 1) * 7 + floor(h2(r, 5) * 6)) % 13 === 0) return h2(u, v) > .4 ? R.STO2 : R.JOI; const t = h2(q * 7, r * 3); return t > .7 ? R.STO3 : t > .3 ? R.STO1 : R.STO2; }, mossy = (u, v) => n2(u * .06, v * .05) > .7 && h2(u, v) > .4 ? M.MOSS : stone(u, v), carved = (u, v) => { const r = n2(u * .09 + 5, v * .07) + (h2(floor(u / 2), floor(v / 2)) - .5) * .16; return r > .74 ? R.STO2 : r > .42 ? R.STO1 : R.STO3; };
  // tiles: squares of 15 cm with a small flower of the other tone; a pale line now and then
  const tiles = (u, v) => { const p = u & 3, q = v & 3; return p === 0 && q === 0 ? R.VIO3 : (p === 2 && q !== 0) !== (q === 2 && p !== 0) || h2(u >> 2, (v >> 2) + 9) > .9 ? R.VIO2 : R.VIO1; }, blue = (u, v) => { const p = u & 3, q = v & 3; return (p + q) % 4 === 0 ? R.BLU1 : p === q ? R.PALE : R.BLU2; };
  // pointed stones, as on the main gate
  const points = (u, v) => { const p = (u % 8 + 8) % 8, q = (v % 8 + 8) % 8; return max(abs(p - 3.5), abs(q - 3.5)) < 1 ? R.CRE3 : p + q < 8 ? (p > q ? R.STO1 : R.CRE1) : p > q ? R.STO2 : R.JOI; };
  return { red, yellow, cream, faded, stone, mossy, carved, tiles, blue, points, pick };
}
// Is (p, q) inside an opening of width w and height h whose top is round, pointed, a horseshoe or flat? p from its left edge, q from its foot. Below 0: how far outside, as a number for frames.
const gap = (p, q, w, h, kind) => { const e = abs(p + .5 - w / 2), r = w / 2, s = h - r; if (q < 0) return -1; if (kind === 'flat') return q < h && e < r ? 1 : -max(e - r, q - h + 1); if (q < s) return e < r ? 1 : r - e; if (kind === 'point') { const t = hypot(e + r * .7, (q + .5 - s) * .86); return t < r * 1.7 ? 1 : (r * 1.7 - t); } if (kind === 'shoe') { const t = hypot(e, q + .5 - s - 1); return t < r + 1.6 ? 1 : r + 1.6 - t; } const t = hypot(e, q + .5 - s); return t < r ? 1 : r - t; };
// A window: glass deep in the wall, a white cross of wood, around it a frame of stone. Answers undefined where the wall goes on.
export const pane = (h2, p, q, k, w, h, { kind = 'round', frame = R.STO3, fw = 3, sill = 1, dark = 0 } = {}) => {
  k = floor(k); const g = gap(p, q, w, h, kind); if (g > 0) { if (k < 2) return 0; if (dark) return k < 6 ? 0 : R.DARK; if (k === 2 && (abs(p + .5 - w / 2) < 1 || q % 9 === 7 || p < 1 || p > w - 2)) return R.PALE; return k < 3 ? 0 : M.GLASSLIT; }
  if (sill && q < 0 && q > -4 && p > -fw - 2 && p < w + fw + 1) return k >= (q > -3 ? -2 : -1) ? frame : undefined; if (g > -fw && q >= 0 && k >= -1) return k < 0 && g > -1 ? undefined : frame; return undefined; };
// Rows of windows on one wall: [height above the foot, width, height, distance from one to the next, {kind ...}]
export const windows = (h2, rows, u, v, k, L, only) => { for (const [i, [at, w, h, step, o = {}]] of rows.entries()) { if (v < at - 5 || v > at + h + 7) continue; const n = o.n || max(1, floor((L - w - 8) / step) + 1); if (L < w + 12) continue; const first = (L - (n - 1) * step - w) / 2, j = min(n - 1, max(0, round((u - first - w / 2) / step))); if (only && !only(i, j, n)) continue; const m = pane(h2, floor(u - round(first + j * step)), floor(v - at), k, w, h, o); if (m !== undefined) return m; } return undefined; };
// Teeth above a wall: stepped, with a small point, or plain
const teeth = (u, q, { w = 9, gap: g = 5, h = 10, kind = 'step', low = 3 } = {}) => { if (q < low) return 1; const p = (floor(u) % (w + g) + w + g) % (w + g); if (p >= w || q >= h) return 0; if (kind === 'plain') return 1; const e = abs(p + .5 - w / 2); return kind === 'point' ? q < h - e * 1.2 : q < h - 3 || e < w / 4; };

export function palace(c) {
  const { h2, n2 } = c, K = skins(c), { red, yellow, cream, faded, stone, carved, tiles, blue, points } = K, W = (rows, u, v, k, L, only) => windows(h2, rows, u, v, k, L, only);
  // the ways through the houses: air for the walker, a lining around it
  const tube = (q, r, high, lining, kind = 'round') => { const p = c.curve(q, .5), near = new Map(); return (x, y, z) => { const at = x * 8 * 8192 + z * 8; let n = near.get(at); if (n === undefined) { let d = 9, f = 0; for (const a of p) { const e = hypot(x - a[0], z - a[1]); if (e < d) { d = e; f = a[2]; } } near.set(at, n = d > r + 1.6 ? null : [d, round(f)]); } if (!n) return -1; const [d, f] = n; const t = min(1, d / r), top = f + high - (kind === 'point' ? t ** 2.4 * high * .46 : (1 - sqrt(max(0, 1 - t * t))) * r * .9); return d < r && y >= f && y < top ? 0 : y >= f - .01 && y < top + 1.2 + (d >= r ? 1.2 : 0) && y < f + high + 1.5 ? (lining.call ? lining(x, y - f, z) : lining) : -1; }; };
  const way = line('way in'), damp = (x, y, z) => { const r = c.n2(x * .35 + y * .2, z * .35 - y * .3); return r > .74 - y * .012 && c.h2(floor(x * 4) + floor(y * 4) * 7, floor(z * 4)) > .3 ? (r > .76 ? R.STO2 : R.STO1) : M.WHITE; }, gate = tube(way.slice(2, 8), 3.4, 11, damp, 'point'), triton = tube(line('passage below the Triton'), 3.2, 10.5, R.BLU2), dark = tube(line('dark stair').slice(0, 6), 3.8, 11.5, R.CRE2);
  // a plain wall with ledges, windows and teeth. o.skin, o.rows, o.teeth, o.bands: heights of the ledges, o.foot: how high the stone at the foot goes, o.edge: stone on the corners
  const front = (H, o) => (e, u, v, k, L) => {
    const T = H * 4, stoneM = o.trim || carved, skin = o.skin; if (o.special) { const m = o.special(e, u, v, k, L); if (m !== undefined) return m; }
    if (v >= T) { const t = o.teeth; if (!t || k >= 5 || k < -(o.over ?? 2)) return undefined; return teeth(u, v - T, t) ? (o.top || stoneM)(u, v) : undefined; }
    if (v >= T - 5 && k < 0) { const q = v - T + 5; return k >= -(o.over ?? 2) && (q > 2 || floor(u) % 6 < 3) ? stoneM(u, v) : undefined; } // the ledge below the teeth, on small stones
    for (const b of o.bands || []) if (v >= b && v < b + 3) return k >= -1 ? stoneM(u, v) : undefined;
    const w = o.rows && (!o.walls || o.walls.includes(e)) ? W(o.rows, u, v, k, L, o.only) : undefined; if (w !== undefined) return w;
    if (k < 0) return o.foot && v < o.foot && k >= -1 ? stoneM(u, v) : undefined; if (k > 5) return undefined; if (o.foot && v < o.foot) return stone(u, v); if (o.edge && (u < (floor(v / 7) & 1 ? 7 : 4) || u > L - (floor(v / 7) & 1 ? 8 : 5))) return stoneM(u, v); return skin(u, v);
  };
  const tiled = (X, Z) => (X >> 2) + (Z >> 2) & 1 ? R.FLO1 : R.FLO2, lead = (X, Z) => X % 16 === 0 || Z % 24 === 0 ? R.STO2 : R.STO3;

  // ---------- red: the old monastery ----------
  const redRows = [[14, 9, 17, 34], [50, 8, 15, 34, { kind: 'point' }]], RT = { w: 8, gap: 5, h: 11, kind: 'point' };
  outline(c, pad('Red palace, east'), 175, 197, front(22, { skin: red, rows: redRows, teeth: RT, bands: [44], edge: 1 }), { roof: tiled });
  outline(c, pad('Red palace, west'), 175, 193, front(18, { skin: red, rows: [[12, 8, 15, 30, { kind: 'point' }], [46, 8, 13, 30]], teeth: RT, bands: [40], edge: 1 }), { roof: tiled });
  // the chapel on the upper court: a gable with a rose window, and its porch below a spire of black and white tiles
  chapel(c, K, front);
  clock(c, K);
  corner(c, K);

  // ---------- yellow: galleries, the house behind them, the corner at the court ----------
  const YT = { w: 9, gap: 6, h: 12, kind: 'step' }, wing = front(33, { skin: yellow, rows: [[14, 9, 16, 34], [84, 9, 18, 30]], teeth: YT, bands: [70], edge: 0 });
  outline(c, pad('Galleries'), 162, 195, wing, { roof: tiled, cut: dark }); outline(c, pad('Yellow corner'), 162, 195, front(33, { skin: yellow, rows: [[12, 9, 18, 26], [52, 9, 16, 26], [92, 9, 15, 26]], teeth: YT, bands: [44, 84], edge: 0 }), { roof: tiled, cut: dark });
  // the terrace of the queen lies on two rows of arches; around it a railing of pierced stone
  const queen = pad("Queen's terrace"); outline(c, queen, 162, 180, (e, u, v, k, L) => {
    const outer = e >= 1 && e <= 5; if (v >= 72) { if (!outer || k < 0 || k > 3) return undefined; const q = v - 72; return q > 11 ? undefined : q < 2 || q > 8 || (floor(u) + floor(q / 2)) % 5 < 2 || floor(u) % 26 < 5 ? carved(u, v) : 0; }
    if (!outer) return k < 6 && k >= 0 ? yellow(u, v) : undefined; if (v > 66 && k >= -2) return v > 68 ? R.PALE : R.FLO1; for (const [at, h] of [[6, 24], [38, 22]]) if (L > 40 && v >= at - 3 && v < at + h + 3 && u > 6 && u < L - 6) { const n = round((L - 12) / 20), s = (L - 12) / n, p = (u - 6) % s, g = gap(floor(p) - 2, floor(v - at), floor(s) - 4, h, 'round'); if (v < at) return k >= -1 ? R.PALE : undefined; if (g > 0) return k < 6 ? 0 : R.DARK; if (g > -1.6 || p < 2.4 || p > s - 2.4) return k >= -1 ? R.PALE : undefined; }
    return k < 0 ? undefined : k < 6 ? yellow(u, v) : undefined; }, { roof: tiled, floor: 1, out: 2 });
  cannon(c, K);
  // the round tower at the corner of that terrace
  round1(c, 248.2, 403, 7.5, 150, 191, { skin: yellow, bands: [168, 180], rows: [[171, 7, 14, 8], [183, 7, 14, 8]], teeth: { w: 7, gap: 5, h: 10 }, roof: R.FLO1 });

  // ---------- the big round tower and its slim neighbour ----------
  round1(c, 337.5, 520, 17.8, 134, 208, { skin: (u, v) => v < 27 * 4 ? (v < 44 ? stone(u, v) : cream(u, v)) : yellow(u, v), bands: [161, 177, 192], rows: [[142, 9, 16, 10], [166, 10, 20, 9], [181, 10, 20, 9], [196, 10, 20, 9]], teeth: { w: 9, gap: 6, h: 12, kind: 'point' }, over: 5, dome: { h: 16, r: 16.4, m: [R.DOM1, R.DOM2], rib: R.RIB, ribs: 16, lantern: 1 } });
  round1(c, 320, 533.5, 7, 140, 214, { skin: yellow, bands: [162, 206], rows: [[172, 6, 14, 5], [188, 6, 14, 5]], teeth: { w: 8, gap: 5, h: 12 }, over: 3, roof: R.STO2 });

  // ---------- the tiled house, and the two towers of the Triton ----------
  const court = [[14, 12, 24, 38, { frame: R.STO1, fw: 5 }], [66, 12, 24, 38, { frame: R.STO1, fw: 5 }]], mid = (u, L) => abs(u - L / 2) < L * .3;
  outline(c, pad('Tiled house'), 162, 194, front(32, { skin: (u, v) => tiles(floor(u), v), rows: court, bands: [54, 112], edge: 1, trim: carved, over: 3, special: (e, u, v, k, L) => {
    if (v >= 128) return k >= -2 && k < 5 && (mid(u, L) && e % 2 === 0 ? v < 142 : teeth(u, v - 128, { w: 7, gap: 5, h: 9, kind: 'point' })) ? carved(u, v) : undefined; if (v > 104 && v < 112 && e % 2 === 0) for (const p of [-28, 0, 28]) { const d = hypot(u - L / 2 - p, v - 108); if (d < 3) return k < 2 ? 0 : R.DARK; if (d < 4.6) return R.PALE; }
    if (e % 2 === 0 && abs(u - L / 2) < 13 && v < 104 && v > 8) { const m = pane(h2, floor(u - L / 2 + 7), v - 62, k, 14, 30, { frame: R.STO3, fw: 5 }); if (m !== undefined) return m; const d = hypot(u - L / 2, v - 34); if (d < 13) return d < 8 ? k < 2 ? 0 : (floor(atan2(v - 34, u - L / 2) * 2.6 + d * .5) & 1 ? carved(u, v) : R.DARK) : k >= -2 ? carved(u, v) : undefined; if (abs(u - L / 2) < 11 - abs((v % 20) - 10) * .3 && v > 48) return k >= -3 ? carved(u, v) : undefined; } return undefined; } }), { roof: lead, cut: triton });
  outline(c, pad('House of the Triton'), 162, 195, front(33, { skin: (u, v) => stone(u, v), rows: [[14, 10, 20, 30], [58, 10, 20, 30], [96, 9, 16, 30]], bands: [46, 88], over: 2, teeth: { w: 7, gap: 5, h: 9, kind: 'point' } }), { roof: lead, cut: triton });
  tritonTowers(c, K, triton);

  arcade(c, K); gates(c, K, gate); walls(c, K); stables(c, K, front);
}

// A tower that is round. Heights of bands and rows in big voxels of the world; rows: [height, width, height of the window, how many].
function round1(c, x, z, r, y0, y1, { skin, bands = [], rows = [], teeth: t, over = 3, roof = R.STO2, dome, stoneM }) {
  const { h2 } = c, n = ceil(r * 4) + over + 3, H = (y1 - y0) * 4, K = skins(c), S = slant(c, { at: [x, z], along: [1, 0], y: y0, lo: [-n, 0, -n], hi: [n, H + (dome ? (dome.h + 13) * 4 : 20), n] }), R0 = r * 4, { set } = S;
  for (let b = -n; b < n; b++) for (let a = -n; a < n; a++) { const d = hypot(a + .5, b + .5), w = turn(atan2(b + .5, a + .5)), u = w * R0, k = R0 - d; if (k < -over - 1) continue;
    for (let h = 0; h < H + 14; h++) { let m = 0; const Y = y0 + h / 4;
      if (h >= H) { if (k >= -over && k < 5 && teeth(u, h - H, t)) m = K.carved(u, h); }
      else if (k < 0) { if (h > H - 6 && k >= -over && (h > H - 3 || floor(u) % 6 < 3)) m = K.carved(u, h); else for (const q of bands) if (abs(Y - q - .4) < .5 && k >= -1.6) m = K.carved(u, h); }
      else if (h === H - 1) m = roof; else if (k > 9) m = M.STONE2; else { m = k < 6 ? skin(u, h) : M.STONE2; for (const q of bands) if (abs(Y - q - .4) < .5) m = K.carved(u, h); }
      if (h < H - 6 && k > -2 && k < 9) for (const [at, wide, high, many] of rows) { const v = h - (at - y0) * 4; if (v < -4 || v > high + 5) continue; const s = TAU / many, j = round(w / s), p = floor((w - j * s) * R0 + wide / 2), q = pane(h2, p, v, floor(k), wide, high, { frame: R.STO3 }); if (q !== undefined && (q || k >= 0)) m = q; }
      if (m) set(a, h, b, m); } }
  if (dome) { const D = dome.h * 4, base = H + 2, rr = dome.r * 4; for (let h = 0; h < D; h++) { const q = rr * sqrt(max(0, 1 - ((h + .5) / D) ** 2.1)), q2 = rr * sqrt(max(0, 1 - ((h + 2.5) / D) ** 2.1)) - 4; for (let b = -n; b < n; b++) for (let a = -n; a < n; a++) { const d = hypot(a + .5, b + .5); if (d >= q || d < q2 - 3 && h < D - 5) continue; const w = turn(atan2(b + .5, a + .5)) / TAU * dome.ribs, rib = dome.ribs && abs(w - round(w)) * d * TAU / dome.ribs < 1; set(a, base + h, b, rib ? dome.rib : h2(floor(w * 4), h >> 2) > .5 ? dome.m[0] : dome.m[1]); } }
    if (dome.lantern) { S.turned(0, 0, base + D - 3, base + D + 8, () => 6, (a, h, b, d, w) => floor(turn(w) * 6 / PI) & 1 && h > base + D && h < base + D + 6 ? R.DARK : K.carved(a + b, h)); S.turned(0, 0, base + D + 8, base + D + 16, q => 7.5 * sqrt(1 - q * q), R.DOM2); S.turned(0, 0, base + D + 15, base + D + 34, q => q < .3 ? 1.5 + sin(q * 10) * 1.5 : 1, R.STO2); } else S.turned(0, 0, base + D - 2, base + D + 12, q => q < .4 ? 2.2 : 1, R.GOLD2); }
  S.stamp((i, X, Z, top, low) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) c.taken[i + u + v * c.W] = 1; if (low > c.gh[i] + 6) return; c.gh[i] = c.gf[i] = max(c.gh[i], top); c.gm[i] = M.STONE2; c.lock[i] = 7; });
}
const plant = (c, S, { walk = null, room = 2 } = {}) => S.stamp((i, x, z, top, low) => { for (let v = -room; v <= room; v++) for (let u = -room; u <= room; u++) if (c.inb(x + u, z + v)) c.taken[i + u + v * c.W] = 1; if (low > c.gh[i] + 6 || walk && walk(x, z)) return; c.gh[i] = c.gf[i] = max(c.gh[i], top); c.gm[i] = M.STONE2; c.lock[i] = 7; });
// Points of a gold or stone dome like an onion
const onion = (S, a, b, h, r, tall, m) => S.turned(a, b, h, h + tall, q => q < .62 ? r * (.82 + sin(q / .62 * PI) * .3) : r * .82 * (1 - (q - .62) / .38) ** 1.6 + .7, (x, y, z, d, w) => (floor(turn(w) * 5) + (y >> 2)) & 1 ? m[0] : m[1]);

// ---------- the clock tower, the highest point ----------
function clock(c, K) {
  const { h2 } = c, w = 32, S = slant(c, { at: [180, 458.8], along: [1, 0], y: 175, lo: [-44, -80, -44], hi: [44, 292, 44] }), { box, set, turned, face } = S, H = 218;
  box(-w, -80, -w, w, H, w, (a, h, b) => max(abs(a + .5), abs(b + .5)) < w - 6 ? M.STONE2 : K.red(a + b, h)); // the shaft
  for (const f of 'snew') { const F = face(f, -w, 0, -w, w, w), L = F.L;
    for (let v = -80; v < H; v++) for (const [p, q] of [[0, 5 + (floor(v / 8) & 1) * 3], [L - 5 - (floor(v / 8) & 1) * 3, L]]) F.box(p, v, 0, q, v + 1, 1, K.carved);
    const win = (u, v, a, b, o) => { for (let q = -6; q < b + 7; q++) for (let p = -7; p < a + 7; p++) for (let k = -2; k < 8; k++) { const m = pane(h2, p, q, k, a, b, o); if (m !== undefined && (m || k >= 0)) F.dot(u + p, v + q, k, m); } };
    win(L / 2 - 15, 94, 11, 26, { kind: 'point', frame: R.STO3 }); win(L / 2 + 4, 94, 11, 26, { kind: 'point', frame: R.STO3 }); win(L / 2 - 6, 34, 12, 22, {});
    // the clock: white, with black numbers and hands, in a square of stone
    const cx = L / 2, cy = 172; for (let q = -21; q < 21; q++) for (let p = -21; p < 21; p++) { const d = hypot(p + .5, q + .5), a = turn(atan2(p + .5, q + .5)), n = a / TAU * 12, hand = (t, l, wide) => { const x = (p + .5) * sin(t) + (q + .5) * cos(t), y = (p + .5) * cos(t) - (q + .5) * sin(t); return x > -2 && x < l && abs(y) < wide; }; F.dot(floor(cx + p), cy + q, 0, d < 17 ? hand(.35, 13, .9) || hand(4.35, 9, 1.3) || d < 1.6 || d > 12.4 && d < 15.6 && abs(n - round(n)) * d * .52 < .9 ? R.DARK : R.PALE : d < 19 ? R.STO1 : (p + q) % 5 === 0 ? R.STO3 : K.carved(p, q)); if (d >= 17) F.dot(floor(cx + p), cy + q, -1, K.carved(p, q)); } }
  // two ledges, teeth, and four round turrets at the corners with small stone roofs
  for (const [h, o] of [[134, 3], [138, 5], [H - 6, 3], [H - 3, 5]]) box(-w - o, h, -w - o, w + o, h + 3, w + o, (a, y, b) => max(abs(a + .5), abs(b + .5)) >= w - 1 ? K.carved(a + b, y) : S.get(a, y, b));
  for (const f of 'snew') { const F = face(f, -w - 5, 0, -w - 5, w + 5, w + 5); for (const [T, k0] of [[141, 0], [H, 0]]) F.box(0, T, k0, F.L, T + 13, k0 + 5, (u, v) => teeth(u, v - T, { w: 9, gap: 6, h: 13, kind: 'point' }) ? K.carved(u, v) : 0); }
  box(-w + 5, 141, -w + 5, w - 5, H, w - 5, (a, h, b) => max(abs(a + .5), abs(b + .5)) < w - 9 ? M.STONE2 : K.red(a + b, h)); box(-w, H - 1, -w, w, H, w, R.STO2);
  for (const [a, b] of [[-w, -w], [w, -w], [-w, w], [w, w]]) { turned(a, b, H - 34, H - 22, q => 3 + q * 6, K.carved); turned(a, b, H - 22, H + 24, () => 9, (x, h, z, d, t) => h > H - 20 && h < H + 16 ? (floor(turn(t) * 2) % 2 && h > H && h < H + 12 && abs(turn(t) * 2 % 1 - .5) < .2 ? R.DARK : K.red(x + z, h)) : K.carved(x, h)); turned(a, b, H + 24, H + 48, q => 10 * (1 - q) + .8, (x, h, z) => (h % 5 ? R.STO2 : R.STO1)); }
  plant(c, S);
}

// ---------- the red corner tower towards the way up ----------
function corner(c, K) {
  const { h2 } = c, w = 25, H = 150, S = slant(c, { at: [220, 397.5], along: [1, 0], y: 162, lo: [-40, -90, -40], hi: [40, 200, 40] }), { box, turned, face } = S; box(-w, -90, -w, w, H, w, (a, h, b) => max(abs(a + .5), abs(b + .5)) < w - 6 ? M.STONE2 : h < 6 ? K.faded(a + b, h) : K.red(a + b, h));
  for (const f of 'snew') { const F = face(f, -w, 0, -w, w, w); for (const [v, k] of [[24, 'round'], [66, 'point'], [104, 'round']]) for (let q = -6; q < 28; q++) for (let p = -7; p < 17; p++) for (let d = -2; d < 8; d++) { const m = pane(h2, p, q, d, 10, 21, { kind: k }); if (m !== undefined && (m || d >= 0)) F.dot(floor(F.L / 2) - 5 + p, v + q, d, m); } F.box(-4, H - 5, -4, F.L + 4, H, 1, (u, v, k) => v > H - 3 || floor(u + 90) % 6 < 3 ? K.carved(u, v) : 0); }
  for (const f of 'snew') { const F = face(f, -w - 4, 0, -w - 4, w + 4, w + 4); F.box(0, H, 0, F.L, H + 13, 5, (u, v) => teeth(u, v - H, { w: 8, gap: 6, h: 13, kind: 'point' }) ? K.carved(u, v) : 0); }
  turned(w, -w, 100, 112, q => 2 + q * 6, K.carved); turned(w, -w, 112, H + 18, () => 8, (x, h, z) => K.red(x + z, h)); turned(w, -w, H + 18, H + 38, q => 9 * (1 - q) + .8, R.STO2); plant(c, S);
}

// ---------- the chapel, its porch with the black and white spire ----------
function chapel(c, K) {
  const { h2 } = c, S = slant(c, { at: [207, 478], along: [.62, .785], side: 1, y: 175, lo: [-46, -40, -72], hi: [46, 150, 40] }), { box, set, turned } = S, half = 34, H = 66;
  box(-half, -40, -60, half, H, 24, (a, h, b) => max(abs(a + .5) - half, b + .5 - 24, -60 - b - .5) < -6 ? M.STONE2 : K.red(a + b, h));
  for (let k = 0; k < half + 2; k++) { const h = H + round((half - k) * .9); for (const s of [-1, 1]) { const a = s > 0 ? k : -k - 1; box(a, H, -60, a + 1, h, 24, (x, y, b) => b > 18 || b < -54 ? K.red(x + b, y) : M.STONE2); box(a, h, -62, a + 1, h + 3, 27, (x, y, b) => b > 20 ? K.carved(x, y) : (b + 90) % 7 === 0 ? R.FLO2 : R.FLO1); } }
  // the front looks to the court (large b): a rose window, two slim windows, a cross
  for (let q = -14; q < 14; q++) for (let p = -14; p < 14; p++) { const d = hypot(p + .5, q + .5); if (d < 13) for (let b = 20; b < 26; b++) if (b < 24 || d > 9) set(p, 62 + q, b, d < 9 ? b < 22 ? (floor(turn(atan2(q + .5, p + .5)) * 8 / TAU) & 1 ? M.GLASSLIT : R.PALE) : 0 : K.carved(p, q)); }
  for (let q = 0; q < 34; q++) for (let p = -13; p < 13; p++) { const g = gap(p + 9, q, 18, 28, 'point'); if (g > 0) { set(p, q, 23, 0); set(p, q, 22, p === 0 || p % 5 === 4 ? R.DARK : R.DOOR); } else if (g > -4) set(p, q, 24, K.carved(p, q)); } // its door
  for (const s of [-24, 16]) for (let q = -4; q < 26; q++) for (let p = -4; p < 12; p++) for (let k = -2; k < 5; k++) { const m = pane(h2, p, q, k, 8, 20, { kind: 'point' }); if (m !== undefined && (m || k >= 0)) set(s + p, 14 + q, 23 - k, m); }
  box(-1, H + 34, 22, 1, H + 46, 24, R.STO3); box(-4, H + 40, 22, 4, H + 42, 24, R.STO3); plant(c, S);
  // the porch: four pillars with pointed arches, above them the spire
  const P = slant(c, { at: [217.5, 486.2], along: [.62, .785], side: 1, y: 175, lo: [-22, -4, -22], hi: [22, 170, 22] }); P.box(-17, 0, -17, 17, 46, 17, (a, h, b) => { const p = abs(a + .5), q = abs(b + .5), in1 = p < 13 && q < 13; if (in1 && h < 40) return 0; const side = p < 13 ? p : q < 13 ? q : 99; return h < 24 && side < 10 || h >= 24 && side < 10 && hypot(side + 5, (h - 24) * .8) < 15 ? 0 : K.carved(a + b, h); });
  P.box(-19, 46, -19, 19, 50, 19, K.carved); for (let h = 50; h < 150; h++) { const r = 15 * (1 - (h - 50) / 100); for (let b = -16; b < 16; b++) for (let a = -16; a < 16; a++) if (max(abs(a + .5), abs(b + .5), (abs(a + .5) + abs(b + .5)) * .72) < r + .4) P.set(a, h, b, (floor((a + b + 60) / 3) + floor(h / 3)) & 1 ? R.DARK : R.PALE); } P.turned(0, 0, 148, 162, q => q < .4 ? 2 : 1, R.STO2);
  for (const [a, b] of [[-17, -17], [17, -17], [-17, 17], [17, 17]]) P.turned(a, b, 50, 66, q => 2.6 * (1 - q) + .6, R.STO1); plant(c, P);
}

// ---------- the two towers with gold domes, and the Triton between them ----------
function tritonTowers(c, K, cut) {
  const { h2 } = c, dir = [28.5, 12.5];
  for (const [x, z] of [[263.6, 465.4], [283.4, 474.2]]) { const S = slant(c, { at: [x, z], along: dir, side: 1, y: 162, lo: [-30, -8, -30], hi: [30, 220, 30] }), H = 152, w = 21, oct = (p, q) => max(abs(p), abs(q), (abs(p) + abs(q)) * .74);
    for (let b = -28; b < 28; b++) for (let a = -28; a < 28; a++) { const d = oct(a + .5, b + .5), side = abs(a + .5) > abs(b + .5) ? b : a, u = side + 21; if (d > w + 4) continue; for (let h = -8; h < H + 12; h++) { let m = 0; const band = [48, 96].some(q => h >= q && h < q + 4); if (h >= H) m = d > w - 2 && teeth(u + 4, h - H, { w: 7, gap: 5, h: 11 }) ? K.carved(u, h) : 0; else if (d > w) m = h > H - 6 && (h > H - 3 || floor(u + 90) % 6 < 3) || band && d < w + 1.5 ? K.carved(u, h) : 0; else { m = d < w - 6 ? M.STONE2 : band || side < -13 || side > 12 ? K.carved(u, h) : K.tiles(u, h); if (h === H - 1) m = R.STO2; for (const [v, tall] of [[14, 20], [62, 20], [108, 24]]) { const q = pane(h2, side + 5, h - v, floor(w - d), 10, tall, { frame: R.STO3 }); if (q !== undefined) m = q; } } if (m) S.set(a, h, b, m); } }
    S.turned(0, 0, H, H + 5, () => 15, K.carved); onion(S, 0, 0, H + 5, 16, 34, [R.GOLD1, R.GOLD2]); S.turned(0, 0, H + 37, H + 48, q => q < .3 ? 2 : 1, R.GOLD2); plant(c, S); }
  // the bay between them: a dark passage in a shell, above it the bearded man who carries a tree of stone with a window, on top a flat gold dome
  const S = slant(c, { at: [271.6, 471.4], along: dir, side: 1, y: 162, lo: [-26, -4, -26], hi: [26, 190, 30] }), { box, set, turned } = S, H = 136, front = -14; // b < 0: towards the terrace
  box(-20, 0, front, 20, H, 26, (a, h, b) => { const arch = abs(a + .5) < 12 && h < 30 + sqrt(max(0, 144 - (a + .5) ** 2)); return arch ? 0 : b > front + 5 && b < 20 ? M.STONE2 : K.stone(a + b + 40, h); });
  box(-20, H, front - 1, 20, H + 8, 26, (a, h, b) => b < front + 4 || b > 21 ? teeth(a + 60, h - H, { w: 6, gap: 4, h: 8, kind: 'point' }) ? K.carved(a, h) : 0 : 0); turned(0, 5, H, H + 26, q => 17 * sqrt(1 - q * q), (a, h, b, d, t) => (floor(turn(t) * 5) + (h >> 2)) & 1 ? R.GOLD1 : R.GOLD3);
  triton(c, K, S, front);
  for (let q = -5; q < 34; q++) for (let p = -5; p < 18; p++) for (let k = -2; k < 8; k++) { const m = pane(h2, p, q, k, 13, 28, { frame: R.STO3, fw: 4 }); if (m !== undefined && (m || k >= 0)) set(p - 6, 96 + q, front + k, m); }
  plant(c, S, { walk: (x, z) => cut(x + .5, 164.5, z + .5) >= 0 });
}
// The Triton: shell, two fish tails, body, head with beard, arms that hold up branches of stone. In the box of the bay, before its wall.
function triton(c, K, S, f) {
  const { set } = S, { h3, n3 } = c, ball = (a, h, b, r, m, s = 1) => { for (let k = -ceil(r); k <= r; k++) for (let j = -ceil(r * s); j <= r * s; j++) for (let i = -ceil(r); i <= r; i++) if (hypot(i, j / s, k) < r) { const B = round(b) + k; if (B < f + 1) set(round(a) + i, round(h) + j, B, typeof m === 'function' ? m(i, j, k) : m); } }, skin = (i, j) => h3(i + 9, j + 9, 3) > .72 ? R.STO3 : R.CRE3, dark = (i, j, k) => h3(i + 40, j + 40, k + 40) > .55 ? R.STO2 : R.JOI, leaf = (i, j, k) => h3(i + 20, j + 20, k + 20) > .5 ? R.STO1 : R.STO3;
  const limb = (p, m) => { for (let k = 0; k < p.length - 1; k++) { const [a, b, d, r] = p[k], [e, g, i, s] = p[k + 1], n = ceil(hypot(e - a, g - b, i - d)); for (let t = 0; t <= n; t++) ball(a + (e - a) * t / n, b + (g - b) * t / n, d + (i - d) * t / n, r + (s - r) * t / n, m); } };
  for (let a = -20; a < 20; a++) { const e = abs(a + .5); for (let h = 38; h < 62; h++) { const r = hypot(e / 19, (h - 60) / 22); if (r < 1) for (let k = 1; k < 3 + (1 - r) * 12; k++) set(a, h, f - k, floor(atan2(e, 62 - h) * 9) & 1 ? R.JOI : R.STO2); } } // the shell
  limb([[-4, 62, f - 5, 4], [-12, 57, f - 7, 4], [-16, 66, f - 5, 3], [-19, 76, f - 2, 2]], dark); limb([[4, 62, f - 5, 4], [12, 57, f - 7, 4], [16, 66, f - 5, 3], [19, 76, f - 2, 2]], dark); // the tails
  limb([[0, 60, f - 5, 6], [0, 70, f - 6, 5.4], [0, 77, f - 6, 6]], skin); ball(0, 86, f - 7, 4, skin, 1.15); ball(0, 82, f - 9, 3.2, leaf, 1.5); ball(0, 89, f - 6, 4.4, dark, .7); set(-2, 87, f - 11, R.DARK); set(1, 87, f - 11, R.DARK); // body, head, beard, hair
  limb([[-6, 77, f - 6, 2.8], [-13, 82, f - 7, 2.4], [-12, 92, f - 5, 2.2]], skin); limb([[6, 77, f - 6, 2.8], [13, 82, f - 7, 2.4], [12, 92, f - 5, 2.2]], skin);
  for (let i = 0; i < 9; i++) { const t = i / 8, a = -17 + t * 34; limb([[a * .5, 88, f - 2, 2.4], [a, 94 + sin(t * PI) * 2, f - 3, 2.2], [a * 1.05, 100 + (i & 1) * 3, f - 1, 2]], leaf); } for (const s of [-1, 1]) for (let h = 98; h < 134; h += 4) ball(s * (13 + n3(h, s, 1) * 3), h, f - 1, 2.6, leaf);
}

// ---------- the arches of the court towards the sea ----------
function arcade(c, K) {
  const P = [[246, 521.4], [284.7, 526.9], [310.5, 534.4]]; for (let s = 0; s < 2; s++) { const [a, b] = [P[s], P[s + 1]], L = round(hypot(b[0] - a[0], b[1] - a[1]) * 4), n = round(L / 34), w = L / n, S = slant(c, { at: a, along: [b[0] - a[0], b[1] - a[1]], side: 1, y: 162, lo: [-2, -60, -10], hi: [L + 2, 84, 12] }), H = 68;
    for (let u = -2; u < L + 2; u++) { const p = ((u % w) + w) % w, e = abs(p - w / 2), hole = min(p, w - p); for (let k = -4; k < 4; k++) for (let h = -60; h < H + 12; h++) { let m; const wide = w / 2 - 3;
      if (h < 12) m = h > 9 ? K.carved(u, h) : h < 0 ? K.stone(u, h) : K.yellow(u, h); else if (h < 36) m = w / 2 - e < 3 && abs(k + .5) < 3 ? (h < 15 || h > 32 ? R.JOI : R.STO2) : 0; else if (h < H) { const r = hypot(e, h - 40); m = r < wide + 1 && h >= 36 ? 0 : hypot(hole, h - 58) < 4.4 ? 0 : r < wide + 3 ? R.YEL4 : K.yellow(u, h); if (h < 39 && w / 2 - e < 5) m = R.JOI; } else m = teeth(u, h - H, { w: 9, gap: 5, h: 12 }) ? K.yellow(u, h) : 0; if (h >= H - 2 && h < H + 1) m = K.carved(u, h); if (m) S.set(u, h, k, m); } }
    plant(c, S); }
}

// ---------- the gates ----------
function gates(c, K, tube) {
  const { h2 } = c;
  // the Arab gate over the ramp: pale yellow with stone corners, a large horseshoe filled with tiles, a smaller one below it
  { const S = slant(c, { at: [345.5, 408], along: [0, 1], side: -1, y: 134, lo: [-6, -40, -14], hi: [128, 124, 14] }), mid = 60, H = 100; for (let a = -6; a < 124; a++) for (let b = -13; b < 13; b++) for (let h = -40; h < H + 12; h++) { const e = abs(a + .5 - mid), wall = e < 44; let m = 0; if (!wall) { if (h < 44 && abs(b) < 9) m = h > 40 ? K.carved(a, h) : K.stone(a + b, h); else if (h < 54 && abs(b) < 5 && teeth(a, h - 44, { h: 10 })) m = K.carved(a, h); if (m) S.set(a, h, b, m); continue; }
      const big = gap(a - mid + 30, h, 60, 78, 'shoe'), small = gap(a - mid + 19, h, 38, 50, 'shoe'), out = abs(b + .5); if (h >= H) { if (out > 8 && teeth(a, h - H, { w: 10, gap: 6, h: 12, kind: 'plain' })) m = K.carved(a, h); } else if (h > H - 6) m = out < 13 ? K.carved(a, h) : 0; else if (out > 11) m = big <= 0 && big > -8 && h >= 0 ? K.carved(a, h) : 0; else if (h < 0) m = K.stone(a, h); else if (small > 0) m = 0; else if (big > 0) m = out < 5 ? (small > -5 ? K.carved(a, h) : K.blue(a, h)) : 0; else m = e > 38 && (floor(h / 7) & 1 || e > 41) ? K.carved(a, h) : big > -4 ? (floor(atan2(h - 40, a - mid) * 14) & 1 ? R.STO3 : R.STO2) : K.cream(a, h); if (m) S.set(a, h, b, m); }
    plant(c, S, { walk: (x, z) => abs(z + .5 - 408 - mid / 4) < 4.4 }); }
  // the main gate: a wall of pointed stones with two round turrets, behind it the arcade of white vaults
  outline(c, PADSgate, 135, 164, (e, u, v, k, L) => { if (v >= 116) { return k >= 0 && k < 5 && teeth(u, v - 116, { w: 8, gap: 5, h: 12 }) ? K.cream(u, v) : undefined; } if (v > 110 && k < 0) return k >= -3 ? K.carved(u, v) : undefined; if (k < 0) return undefined; if (k > 5) return undefined; if (e === 2) { if (v < 84) return v > 78 ? K.carved(u, v) : K.points(floor(u), v); } else { const w = windows(h2, [[70, 9, 18, 30]], u, v, k, L); if (w !== undefined) return w; } return K.cream(u, v); }, { cut: tube, roof: M.STEP });
  for (const [x, z] of [[343.8, 443.4], [342.6, 456]]) { const S = slant(c, { at: [x, z], along: [1, 0], y: 135, lo: [-16, 0, -16], hi: [16, 124, 16] }); S.turned(0, 0, 44, 58, q => 3 + q * 8, K.carved); S.turned(0, 0, 58, 98, () => 11, (a, h, b, d, w) => h > 78 && h < 90 && abs(turn(w * 3) - PI) < .5 ? R.DARK : K.points(floor(w * 11 + 40), h)); S.turned(0, 0, 98, 102, () => 13, K.carved); S.turned(0, 0, 102, 118, q => 12 * sqrt(1 - q * q) + .6, R.STO2); S.turned(0, 0, 116, 123, () => 1.4, R.STO1); plant(c, S); }
  { const [x, y, z] = [334, 168, 450]; (c.flags ??= []).push([x, y + 9, z]); c.fine.box(x * 4, y * 4, z * 4, x * 4 + 2, y * 4 + 44, z * 4 + 2, R.PALE); for (let h = 0; h < 14; h++) for (let k = 0; k < 24; k++) { const s = round(sin(k * .5) * 1.3); c.fine.set(x * 4 + 2 + s, y * 4 + 28 + h, z * 4 + 2 + k, k < 9 ? R.GREEN : R.RED3); } } // the flag of today, green and red
}
const PADSgate = [[322, 459.6], [322, 437], [343.4, 441], [341.6, 461.4]];

// ---------- walls between the terraces ----------
function walls(c, K) {
  const { h2 } = c;
  // A thick wall along a line [x, z], from y0 up to y1, with pointed arches in it and teeth on top. at: where the teeth begin
  const curtain = (P, y0, y1, { side = -1, arch = 0, teeth: T = { w: 9, gap: 6, h: 14 }, skin = K.mossy, up = 3 } = {}) => { let run = 0; const H = (y1 - y0) * 4 + up * 4; for (let s = 0; s < P.length - 1; s++) { const a = P[s], b = P[s + 1], L = round(hypot(b[0] - a[0], b[1] - a[1]) * 4), at = run; run += L; const S = slant(c, { at: a, along: [b[0] - a[0], b[1] - a[1]], side, y: y0, lo: [-3, 0, -5], hi: [L + 3, H + 16, 10] });
    for (let u = -3; u < L + 3; u++) for (let k = -4; k < 9; k++) for (let h = 0; h < H + 16; h++) { const p = (at + u + 440) % 44, g = arch ? gap(floor(p) - 7, h - (H - arch - 14), 30, arch, 'point') : 0, low = h > H - arch - 14; let m = h < H ? (arch && k > 5 && h < H - 12 ? K.stone(u + at + 20, h) : arch && g > 0 && k > -4 ? (k > 2 ? R.DARK : 0) : k >= -3 && (k < 5 || h < H - 12) ? (arch && g > -3 && low ? K.carved(u, h) : skin(u + at, h)) : 0) : k > -3 && k < 4 && teeth(u + at, h - H, T) ? K.carved(u + at, h) : 0; if (h > H - 4 && h < H && k >= -4 && k < 5) m = K.carved(u, h); if (m) S.set(u, h, k, m); }
    plant(c, S, { room: 1 }); } };
  // the grey wall over the ramp, and four pale turrets on top
  curtain([[272, 425.6], [279, 424.6], [295, 429.6], [312, 434.2], [323, 437.6]], 120, 162, { arch: 74 });
  curtain([[322, 459.4], [329, 468.6], [351, 491.4], [359, 499]], 134, 162, { arch: 74, side: 1 }); // below the terrace of the Triton, over the square
  curtain([[343.4, 435], [343.4, 430]], 128, 135, { side: -1 }); // from the Arab gate to the rock
  curtain([[383, 416.4], [392.4, 438.4], [390, 446]], 126, 135, { side: 1 }); // the edge of the square, high over the ramp
  curtain([[440, 395.7], [460, 405.8], [463.4, 420], [466.2, 432], [452, 440], [419, 449]], 104, 110, { side: 1, teeth: { w: 12, gap: 8, h: 7, kind: 'plain' }, up: 2 });
  curtain([[227.6, 502], [207.4, 482]], 160, 175, { side: 1, up: 3 }); curtain([[243, 491], [227, 502.4]], 158, 175, { side: 1, skin: K.yellow });
  for (const [x, z] of [[272, 424.8], [283, 424.6], [295, 428.6], [312, 433.4]]) { const S = slant(c, { at: [x, z], along: [1, 0], y: 150, lo: [-18, 0, -18], hi: [18, 110, 18] }); S.turned(0, 0, 24, 40, q => 3 + q * 9, K.carved); S.turned(0, 0, 40, 72, () => 12, (a, h, b, d, w) => abs(turn(w * 2.5) - PI) < .35 && h > 52 && h < 64 ? R.DARK : K.cream(floor(w * 12), h)); S.turned(0, 0, 72, 76, () => 14, K.carved); S.turned(0, 0, 76, 86, () => 13, (a, h, b, d, w) => d > 9 && floor(turn(w) * 13 / 6) % 2 ? R.PALE : 0); plant(c, S, { room: 0 }); }
  // small round watch houses of dark stone with ribbed roofs, on the walk around the walls
  for (const [x, z, y] of [[157.4, 390, 165], [149, 436, 165], [168, 490, 165], [213, 524, 163]]) { const S = slant(c, { at: [x, z], along: [1, 0], y: y - 8, lo: [-14, 0, -14], hi: [14, 100, 14] }); S.turned(0, 0, 0, 30, q => 4 + q * 6, K.carved); S.turned(0, 0, 30, 64, () => 10, (a, h, b, d, w) => abs(turn(w * 3) - PI) < .5 && h > 42 && h < 56 ? R.DARK : K.stone(floor(w * 10 + 60), h)); S.turned(0, 0, 64, 68, () => 13, K.carved); S.turned(0, 0, 68, 82, q => 12.5 * sqrt(1 - q * q) + .5, (a, h, b, d, w) => floor(turn(w) * 5) & 1 ? R.STO2 : R.STO1); S.turned(0, 0, 80, 88, q => q < .4 ? 2 : 1, R.STO2); plant(c, S, { room: 1 }); }
  // chimneys of yellow plaster that look like little towers
  for (const [x, z, y] of [[241, 470, 195], [237, 420, 195], [398, 506, 156], [404, 512, 156], [381, 498, 156]]) { const S = slant(c, { at: [x, z], along: [1, .5], y, lo: [-10, 0, -10], hi: [10, 44, 10] }); S.turned(0, 0, 0, 6, () => 6, K.carved, 'oct'); S.turned(0, 0, 6, 28, () => 4.6, (a, h, b) => K.yellow(a + b, h), 'oct'); S.turned(0, 0, 28, 34, q => 5 + q * 3, K.carved, 'oct'); S.turned(0, 0, 34, 39, () => 7.6, (a, h, b, d, w) => d > 4 && (h < 36 || floor(turn(w) * 4 / PI * 2) & 1) ? K.carved(a, h) : 0, 'oct'); plant(c, S, { room: 0 }); }
  // the red wall with its round front between the way up and the terrace
  const Q = [[269, 444.4], [276, 443.6], [279, 440.4], [298.4, 444.6], [315.4, 450.4]]; for (let s = 1; s < Q.length - 1; s++) { const a = Q[s], b = Q[s + 1], L = round(hypot(b[0] - a[0], b[1] - a[1]) * 4), S = slant(c, { at: a, along: [b[0] - a[0], b[1] - a[1]], side: 1, y: 150, lo: [-3, 0, -4], hi: [L + 3, 70, 5] }); for (let u = -3; u < L + 3; u++) for (let k = -4; k < 4; k++) for (let h = 0; h < 62; h++) { const m = h > 58 ? K.carved(u, h) : h > 55 && k > -4 ? K.carved(u, h) : k > -4 ? K.red(u, h) : 0; if (m) S.set(u, h, k, m); } plant(c, S, { room: 0 }); }
}

// ---------- the old stables with the terrace on their roof, the onion tower of gold and the tower with a needle ----------
function stables(c, K, front) {
  outline(c, pad('Stables'), 135, 156, front(21, { skin: K.yellow, rows: [[12, 11, 22, 40, { frame: R.STO1, fw: 4 }], [48, 11, 20, 40, { frame: R.STO1, fw: 4 }]], bands: [40], teeth: { w: 9, gap: 6, h: 13, kind: 'step' }, edge: 0, foot: 6, special: (e, u, v, k, L) => { if (e !== 0) return undefined; const p = floor(u - L / 2) + 9, g = gap(p, v, 18, 32, 'shoe'); return g > 0 ? (k < 4 ? 0 : R.DARK) : g > -5 && v < 40 ? (k >= -1 ? K.carved(u, v) : undefined) : undefined; } }), { roof: (X, Z) => (X + Z) % 9 === 0 ? R.STO2 : R.STO3 });
  { const S = slant(c, { at: [388.6, 451.6], along: [1, 0], y: 135, lo: [-26, 0, -26], hi: [26, 220, 26] }), { turned, box } = S; turned(0, 0, 0, 100, () => 16, (a, h, b, d, w) => h > 92 || h > 38 && h < 42 ? K.carved(a, h) : K.yellow(floor(w * 16), h)); turned(0, 0, 100, 104, () => 19, K.carved); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU; turned(round(cos(w) * 14), round(sin(w) * 14), 104, 126, q => q < .12 || q > .88 ? 2.6 : 1.7, R.CRE3); } turned(0, 0, 104, 126, () => 4, R.CRE2); turned(0, 0, 126, 132, q => 17 + q * 3, (a, h, b, d, w) => h < 129 && floor(turn(w) * 8) & 1 ? 0 : R.CRE3); onion(S, 0, 0, 132, 20, 42, [R.GOLD1, R.GOLD3]); turned(0, 0, 172, 186, q => q < .3 ? 2 : 1, R.STO2); plant(c, S); }
  { const S = slant(c, { at: [386.5, 531.5], along: [1, 0], y: 108, lo: [-34, 0, -34], hi: [34, 290, 34] }), { turned } = S; turned(0, 0, 0, 170, () => 26, (a, h, b, d, w) => d < 20 ? M.STONE2 : K.stone(floor(w * 26 + 90), h)); turned(0, 0, 166, 172, () => 29, K.carved); turned(0, 0, 172, 182, () => 28, (a, h, b, d, w) => d > 23 && (h < 175 || floor(turn(w) * 4.6) & 1) ? K.carved(a, h) : 0); turned(0, 0, 170, 206, () => 14, (a, h, b, d, w) => abs(turn(w * 3) - PI) < .5 && h > 178 && h < 196 ? R.DARK : K.carved(a, h)); turned(0, 0, 206, 210, () => 17, K.carved); turned(0, 0, 210, 236, q => 11 - q * 4, K.carved, 'oct'); turned(0, 0, 236, 280, q => 6 * (1 - q) + 1, (a, h) => h % 7 < 2 ? R.STO3 : R.STO2); plant(c, S); }
  { const S = slant(c, { at: [411, 494.2], along: [1, 0], y: 156, lo: [-42, 0, -42], hi: [42, 80, 42] }), { turned } = S; turned(0, 0, 0, 28, () => 36, (a, h, b, d, w) => d < 30 ? M.STONE2 : abs(turn(w * 5) - PI) < .8 && h > 8 && h < 22 ? M.GLASSLIT : K.yellow(floor(w * 36 + 90), h)); turned(0, 0, 26, 30, () => 39, K.carved); turned(0, 0, 30, 41, () => 38, (a, h, b, d, w) => d > 33 && teeth(turn(w) * 36, h - 30, { w: 9, gap: 6, h: 11 }) ? K.carved(a, h) : h < 31 ? R.FLO1 : 0); plant(c, S); }
}
// The small glass box on a post, which holds the cannon that the sun fired at noon (a guess of the guide), and stone vases on the railing.
function cannon(c, K) { const S = slant(c, { at: [250, 419], along: [1, 0], y: 180, lo: [-8, 0, -8], hi: [8, 40, 8] }); S.turned(0, 0, 0, 14, q => q < .2 || q > .85 ? 4 : 3, K.carved); S.box(-5, 14, -5, 5, 15, 5, R.STO3); S.box(-4, 15, -4, 4, 22, 4, (a, h, b) => max(abs(a + .5), abs(b + .5)) > 3 ? M.GLASS : h < 18 && abs(b + .5) < 1 ? R.GOLD2 : 0); S.box(-5, 22, -5, 5, 23, 5, R.STO1); plant(c, S, { room: 0 }); }
