// The palace of Quinta da Regaleira and its chapel, built from 1904 to 1910 after drawings of Luigi Manini, a painter of stage sets. Drawn after photos, in two thirds of the real size: 8.9 small voxels are one metre.
// Heights in small voxels above the court, the measures are on the card of the guide (tools/west-guide/reg.py has the drawing with them).
import { M } from './materials.js';
import { E, R } from './regaleiracolors.js';
import { kit } from './sintrakit.js';
import { slant } from './slant.js';

const { floor, round, abs, max, min, hypot, cos, sin, sqrt, PI } = Math;
export const PALACE = { at: [101, 404], along: [-38, -50], side: -1, y: 53, lo: [-16, -36, -44], hi: [268, 264, 184] }, CHAPEL = { at: [142, 416], along: [20, -18], side: 1, y: 70, lo: [-16, -12, -16], hi: [140, 124, 72] };

// What both houses have in common: stones, windows in carved frames, railings, points and stone animals.
export function mason(c, S) {
  const { hole } = kit(c), { box, face, turned, set, get } = S, { h2, n2 } = c;
  // squared stones with a joint, for walls in every direction; and the same stone cut smooth, with the grey of a hundred winters under every ledge
  const ashlar = (a, h, b) => { const r = floor((h + 600) / 7), u = a + b + 900 + (r & 1 ? 8 : 0) + floor(h2(r, 3) * 5), q = floor(u / 16); if ((h + 600) % 7 === 0 || u % 16 === 0) return R.JOINT; const t = h2(q * 5, r * 3); return n2((a + b) * .05, h * .02) > .72 && h2(a + b, h) > .4 ? R.OLD1 : t > .8 ? R.STONE3 : t > .42 ? R.STONE1 : R.STONE2; };
  const smooth = (a, h, b) => n2((a + b) * .07 + 9, h * .025) > .7 && h2(a + b, h) > .5 ? R.STONE2 : h2(floor((a + b) / 9), floor(h / 9)) > .8 ? R.CLEAN2 : R.CLEAN;
  const old = (a, h, b) => { const r = n2((a + b) * .11, h * .13 + 4) + (h2(a * 3 + b, h * 5) - .5) * .16; return r > .68 ? R.OLD2 : r > .3 ? R.OLD1 : R.CLEAN2; }, carved = (a, h, b) => { const r = n2((a + b) * .16 + 5, h * .16) + (h2(a + b * 3, h * 7) - .5) * .2; return r > .7 ? R.OLD1 : r > .42 ? R.CLEAN2 : R.CLEAN; };
  // A block: a shell of stone around a dull heart, so that no light gets through, and a flat pale roof.
  const block = (a0, h0, b0, a1, h1, b1, stone, roof = 1) => { box(a0, h0, b0, a1, h1, b1, R.STONE2); for (const [p, q, s, t] of [[a0, b0, a1, b0 + 4], [a0, b1 - 4, a1, b1], [a0, b0, a0 + 4, b1], [a1 - 4, b0, a1, b1]]) box(p, h0, q, s, h1, t, stone); if (roof) box(a0, h1 - 1, b0, a1, h1, b1, (a, h, b) => a % 14 === 0 || b % 20 === 0 ? R.ROOF2 : h2(a >> 1, b >> 1) > .86 ? R.ROOF2 : R.ROOF); };
  // A ledge around a block: two steps, with small blocks below like a rope.
  const ledge = (a0, b0, a1, b1, h, out = 3, m = carved) => { for (let k = 0; k < 4; k++) { const o = [1, out - 1, out, out - 1][k]; for (const [p, q, s, t] of [[a0 - o, b0 - o, a1 + o, b0 + 1], [a0 - o, b1 - 1, a1 + o, b1 + o], [a0 - o, b0 - o, a0 + 1, b1 + o], [a1 - 1, b0 - o, a1 + o, b1 + o]]) box(p, h + k, q, s, h + k + 1, t, k ? m : (a, y, b) => (a + b & 3) < 2 ? R.CLEAN2 : get(a, y, b)); } };
  // A pierced railing of stone along a line, with posts. f: what stands on every post.
  const rail = (a0, b0, a1, b1, h, { tall = 11, every = 24, post = 0, m = old } = {}) => { const long = max(abs(a1 - a0), abs(b1 - b0)), da = Math.sign(a1 - a0), db = Math.sign(b1 - b0), n = max(1, round(long / every)), w = da ? [0, 1] : [1, 0]; for (let i = 0; i < long; i++) for (let k = -1; k < 2; k++) for (let v = 0; v < tall; v++) { const e = i % 8, y = v - 3, ring = hypot(e - 3.5, y - (tall - 6) / 2), hit = v < 3 || v > tall - 4 || ring > 1.6 && ring < 3.1 || e === 7; if (hit) set(a0 + da * i + w[0] * k, h + v, b0 + db * i + w[1] * k, m); if (hit) { const A = a0 + da * i + w[0] * k, B = b0 + db * i + w[1] * k; set(A, h + v, B, m(A, h + v, B)); } }
    for (let i = 0; i <= n; i++) { const A = round(a0 + da * long * i / n), B = round(b0 + db * long * i / n); box(A - 3, h, B - 3, A + 3, h + tall + 1, B + 3, m); post && post(A, B, h + tall + 1, i, n); } };
  // The points on every roof edge: a square foot, a slim shaft with buds, a needle. t: height
  const point = (a, b, h, t = 26, w = 3) => { turned(a, b, h, h + 4, () => w + 1, old, 'square'); turned(a, b, h + 4, h + round(t * .34), () => w - .6, carved, 'square'); turned(a, b, h + round(t * .34), h + round(t * .42), q => w + .9 - q, old); turned(a, b, h + round(t * .42), h + t, (q, y) => max(.8, w * (1 - q) ** .9 + (y % 4 === 3 ? .7 : 0)), old); };
  const ball = (a, b, h) => turned(a, b, h, h + 9, q => q < .2 ? 2 : q > .85 ? .8 : sqrt(max(.3, 9 - ((q - .5) * 9) ** 2)), old);
  // A stone animal that leans out over the edge and spits the rain: body, neck, head with ears
  const beast = (a, b, h, da, db) => { for (let k = -4; k < 11; k++) { const y = h + (k > 3 ? round((k - 3) * .5) : 0), r = k < 4 ? 2 : k < 8 ? 1 : 2; box(round(a + da * k) - r, y - r, round(b + db * k) - r, round(a + da * k) + r, y + r + 1, round(b + db * k) + r, old); } const A = round(a + da * 10), B = round(b + db * 10); box(A - 2, h + 6, B - 1, A - 1, h + 8, B + 1, R.OLD2); box(A + 1, h + 6, B - 1, A + 2, h + 8, B + 1, R.OLD2); };
  // A window in a frame like ropes and leaves. fill 'shut': brown shutters, 'glass'; o.lights: so many narrow arches side by side; crest: how much stone sits on top
  const window = (F, u, v, w, h, { fill = 'shut', lights = 1, crest = 1, sill = 1, stained = 0, deep = 3 } = {}) => {
    const top = v + h + round(w / 2); F.box(u - 5, v - 3, -1, u + w + 5, top - round(w / 4), 1, (p, q, k) => { const r = h2(p * 3, q * 5); return r > .8 ? R.OLD1 : r > .35 ? R.CLEAN : R.CLEAN2; });
    for (let p = -5; p < w + 5; p++) { const e = abs(p + .5 - w / 2) / (w / 2 + 5), y = top + round((1 - e ** 1.6) * 5); F.box(u + p, top - round(w / 4) - 2, -1, u + p + 1, y, 1, R.CLEAN2); F.box(u + p, y - 2, -3, u + p + 1, y, 0, h2(p, y) > .5 ? R.OLD1 : R.CLEAN); }
    for (const e of [u - 5, u + w + 3]) for (let q = v - 3; q < top - 1; q++) F.box(e, q, (q % 5 < 3 ? -3 : -2), e + 2, q + 1, 0, q % 5 < 1 ? R.OLD1 : R.CLEAN); // twisted ropes at both sides
    const s = floor((w - (lights - 1) * 2) / lights); for (let i = 0; i < lights; i++) hole(F, u + i * (s + 2), v, s, h + (lights > 1 ? round((w - s) / 2) - 2 : 0), { frame: 0, fw: 0, sill: 0, deep, fill: fill === 'shut' ? R.SHUT : fill === 'dark' ? E.DARK : M.GLASSLIT, bar: 0 });
    for (let q = v; q < top + 2; q++) for (let p = u; p < u + w; p++) if (F.at(p, q, deep) && !F.at(p, q, deep - 1)) { if (fill === 'shut') { if (q % 3 === 0 || abs(p - u - w / 2 + .5) < 1) F.dot(p, q, deep, R.SHUT2); } else if (fill === 'glass') { if (stained) F.dot(p, q, deep, (p - u) % 4 === 0 || (q - v) % 5 === 0 ? E.DARK : [M.GLASSLIT, R.AMBER, M.GLASSLIT, R.RUBY, R.AMBER, M.GLASSLIT][floor(h2(floor((p - u) / 4) * 3, floor((q - v) / 5) * 7) * 6)]); else if ((q - v) % 8 === 0 || abs(p - u - w / 2 + .5) < 1) F.dot(p, q, deep - 1, R.SHUT2); } }
    if (sill) { F.box(u - 6, v - 5, -4, u + w + 6, v - 3, 0, R.CLEAN2); for (const e of [u - 5, u + w + 2]) F.box(e, v - 9, -3, e + 3, v - 5, 0, R.OLD1); }
    if (crest) { const m = u + floor(w / 2); F.box(m - 3, top + 4, -3, m + 3, top + 9, 0, R.OLD1); F.box(m - 1, top + 9, -3, m + 1, top + 14, 0, R.CLEAN2); for (const d of [-7, 5]) F.box(m + d, top + 3, -3, m + d + 2, top + 7, 0, R.CLEAN2); }
  };
  // A buttress on a wall that ends in a point
  const pier = (a0, b0, a1, b1, h0, h1, t = 22) => { box(a0, h0, b0, a1, h1, b1, smooth); box(a0 - 1, h1 - 10, b0 - 1, a1 + 1, h1 - 8, b1 + 1, carved); box(a0 - 1, h1, b0 - 1, a1 + 1, h1 + 2, b1 + 1, carved); point(round((a0 + a1) / 2), round((b0 + b1) / 2), h1 + 2, t); };
  return { ashlar, smooth, old, carved, block, ledge, rail, point, ball, beast, window, pier, hole };
}

export function palace(c) {
  const S = slant(c, PALACE), T = mason(c, S), { box, face, turned, set } = S, { ashlar, smooth, old, carved, block, ledge, rail, point, ball, beast, window, pier } = T, foot = -36;
  // --- the bodies ---
  block(76, foot, 0, 252, 116, 160, (a, h, b) => h < 10 ? smooth(a, h, b) : ashlar(a, h, b)); // the long part towards the town
  block(0, foot, 0, 80, 116, 104, (a, h, b) => h < 62 ? smooth(a, h, b) : ashlar(a, h, b)); // the part with the tower above the court
  block(-6, foot, 104, 80, 66, 142, smooth); block(20, foot, 142, 80, 55, 164, ashlar); // the lower part beside it, and the entrance
  for (const [a0, b0, a1, b1, h] of [[0, 0, 252, 160, 112]]) { ledge(76, 0, 252, 160, h); ledge(0, 0, 78, 104, h); } ledge(0, 0, 78, 104, 60); ledge(-6, 104, 78, 142, 62); ledge(20, 142, 78, 164, 51, 2); ledge(76, 0, 252, 160, 60, 2);
  // corners that stand out, each with a point
  for (const [a, b] of [[-4, -4], [-4, 98], [70, -4]]) pier(a, b, a + 10, b + 10, foot, 70); for (const [a, b] of [[-10, 101], [-10, 135]]) pier(a, b, a + 9, b + 9, foot, 74, 26); for (const [a, b] of [[246, 154], [150, 154]]) pier(a, b, a + 10, b + 10, foot, 80); pier(246, -4, 256, 6, 40, 80); for (let k = 0; k < 6; k++) box(251 - k, 34 + k, 1 - k, 252 + k, 35 + k, 2 + k, carved); // this one hangs above the narrow way

  // --- roofs: pale terraces with railings, and no two points at the same height ---
  const tips = (big, small) => (a, b, h, i, n) => i % 2 ? ball(a, b, h) : point(a, b, h, i === 0 || i === n ? big : small);
  const R1 = 116; rail(2, 2, 78, 2, R1, { post: tips(28, 20) }); rail(2, 102, 78, 102, R1, { post: tips(30, 22) }); rail(2, 2, 2, 102, R1, { post: tips(26, 24) }); rail(78, 2, 116, 2, R1, { post: tips(24, 20) }); rail(152, 2, 206, 2, R1, { post: tips(26, 18) }); rail(78, 158, 224, 158, R1, { post: tips(24, 18) }); rail(78, 104, 78, 158, R1, { post: tips(30, 20) }); rail(250, 62, 250, 132, R1, { post: tips(22, 28) });
  rail(-4, 106, -4, 140, 66, { post: tips(20, 16) }); rail(-4, 140, 20, 140, 66); rail(22, 162, 78, 162, 55, { post: tips(18, 14) });
  for (const [a, b, da, db] of [[0, 0, -.7, -.7], [0, 104, -1, 0], [252, 0, .7, -.7], [150, 0, 0, -1], [76, 160, -.5, .8], [252, 100, 1, 0], [180, 160, 0, 1], [-6, 142, -.7, .7]]) beast(a, b, a < 0 ? 64 : 113, da, db);
  // the house on the roof with its window towards the garden
  block(118, 116, -3, 150, 146, 44, ashlar); ledge(118, -3, 150, 44, 142); rail(120, -1, 148, -1, 146, { every: 14, post: tips(18, 12) }); rail(120, 42, 148, 42, 146, { every: 28, post: tips(16, 12) }); window(face('s', 118, 116, -3, 150, 44), 10, 7, 12, 11);
  // battlements beside the tall spire
  block(206, 116, 0, 252, 130, 60, ashlar); for (const [p, q, s, t] of [[206, 0, 252, 4], [206, 56, 252, 60], [206, 0, 210, 60], [248, 0, 252, 60]]) box(p, 130, q, s, 138, t, (a, h, b) => (a + b) % 12 < 7 || h < 132 ? ashlar(a, h, b) : 0);
  // chimneys that look like small towers, a pointed roof of stone, a pavilion of glass
  const stack = (a, b, h1, w, t) => { turned(a, b, 116, h1, () => w, ashlar, 'square'); turned(a, b, h1, h1 + 3, () => w + 1.6, old, 'square'); for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) turned(a + p * round(w - 1), b + q * round(w - 1), h1 + 3, h1 + 12, () => 1.6, old, 'square'); turned(a, b, h1 + 3, h1 + t, (q, y) => max(1, (w - .5) * (1 - q)) + (y % 6 === 0 ? 1 : 0), old); };
  stack(98, 24, 140, 6, 22); stack(178, 30, 152, 7, 30); stack(196, 118, 146, 7, 20); stack(110, 138, 138, 5, 26); stack(226, 96, 150, 5, 18);
  turned(142, 84, 116, 150, () => 13, ashlar, 'square'); turned(142, 84, 150, 153, () => 15, carved, 'square'); turned(142, 84, 153, 186, q => 12 * (1 - q) + 2, (a, h, b, d) => h % 8 === 0 || (a + b + (h >> 3) * 5) % 9 === 0 ? R.OLD2 : R.STONE3, 'square'); turned(142, 84, 186, 200, q => 3 * (1 - q) + 1, old); for (const [p, q] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) point(142 + p, 84 + q, 150, 26);
  turned(172, 92, 116, 138, () => 15, (a, h, b, d, w) => d < 12 ? R.STONE2 : (round((w + 9) * 15) % 6 === 0 || (h - 116) % 9 === 0 || h > 135) ? R.SHUT : M.GLASSLIT, 'oct'); turned(172, 92, 138, 146, q => 18 * (1 - q) + 2, R.ROOF, 'oct'); turned(172, 92, 146, 154, q => 2 * (1 - q) + .8, old);

  // --- the tower with eight sides, open like a lantern, and the round stair beside it ---
  const X = 40, Z = 62; turned(X, Z, 116, 160, (q, y) => y < 6 ? 36 : 33, (a, h, b, d, w) => { const s = ((w / PI * 4 + 8.5) % 1), y = h - 116, m = abs(s - .5), open = m < .3 && y > 9 && y < 31 - (m / .3) ** 2 * 7, bar = m < .035 || abs(m - .19) < .02; if (open && d > 27 && !bar) return 0; if (open && d > 27) return R.CLEAN2; if (d > 26 && d <= 28 && open) return E.DARK; return y < 6 ? old(a, h, b) : s < .1 || s > .9 ? old(a, h, b) : y > 33 ? carved(a, h, b) : ashlar(a, h, b); }, 'oct');
  turned(X, Z, 156, 161, () => 36, old, 'oct'); turned(X, Z, 161, 162, () => 34, R.ROOF, 'oct'); turned(X, Z, 161, 172, () => 35, (a, h, b, d, w) => d < 32 ? 0 : (h - 161) % 9 < 3 || floor((w + 9) * 9) % 2 ? old(a, h, b) : 0, 'oct'); turned(X, Z, 161, 162, () => 33, R.ROOF, 'oct');
  for (let k = 0; k < 8; k++) { const w = (k + .5) * PI / 4, r = 35; point(round(X + cos(w) * r), round(Z + sin(w) * r), 156, 34 + (k % 3) * 3); if (k % 2) beast(round(X + cos(w) * 33), round(Z + sin(w) * 33), 154, cos(w), sin(w)); }
  turned(82, 42, 112, 182, (q, y) => y < 8 ? 12.5 : 11, (a, h, b, d, w) => h > 172 && h < 178 ? old(a, h, b) : abs(w) < .22 && (h % 24) < 10 ? E.DARK : smooth(a, h, b)); turned(82, 42, 178, 182, () => 13, old); turned(82, 42, 182, 196, q => 12 * sqrt(max(0, 1 - q * q)) + 1, (a, h, b, d, w) => floor((w + 9) * 5) % 2 ? R.CLEAN2 : R.CLEAN); turned(82, 42, 194, 208, q => 2.6 * (1 - q) + .8, old);

  // --- the tall spire over the road ---
  const P = 246, Q = 146; turned(P, Q, 40, 56, q => 3 + 12 * q, carved); turned(P, Q, 56, 200, (q, y) => (y % 46 < 4 ? 15.4 : 14), (a, h, b, d, w) => (h - 56) % 46 < 4 ? old(a, h, b) : abs(((w * 2 + 12) % PI) - 1.5) < .3 && (h % 46) > 14 && (h % 46) < 30 ? E.DARK : smooth(a, h, b)); turned(P, Q, 196, 203, q => 14 + 5 * q, old);
  turned(P, Q, 203, 210, () => 18.5, (a, h, b, d, w) => d < 16 ? 0 : h > 207 || floor((w + 9) * 6) % 2 ? old(a, h, b) : 0); turned(P, Q, 203, 226, () => 10.5, (a, h, b, d, w) => (floor((w + PI) / PI * 4 + .25) !== floor((w + PI) / PI * 4 - .1)) || h > 221 || h < 206 ? carved(a, h, b) : d < 5 ? E.DARK : 0); turned(P, Q, 226, 230, () => 13, old); turned(P, Q, 230, 256, (q, y) => max(1, 10 * (1 - q) ** 1.1) + (y % 7 === 0 ? 1.2 : 0), carved); turned(P, Q, 256, 263, () => 1, M.IRON); box(P - 5, 259, Q - 1, P + 1, 262, Q + 1, M.IRON);

  // --- windows ---
  // towards the garden, two rows, and an arcade below that carries a terrace
  const G = face('s', 0, 0, 0, 252, 160), gu = a => a; for (const a of [97, 127, 165]) { window(G, gu(a), 72, 13, 17); window(G, gu(a), 20, 13, 17); } for (const a of [8, 32, 56]) { window(G, gu(a), 76, 12, 18, { crest: 0 }); window(G, gu(a), 20, 12, 18, { fill: 'glass', crest: 0 }); }
  window(G, 207, 78, 28, 12, { lights: 3, fill: 'glass' }); G.box(203, 70, -10, 239, 73, 0, R.CLEAN2); rail(203, -9, 239, -9, 73, { every: 12, tall: 9 }); window(G, 208, 14, 26, 18, { fill: 'glass', crest: 1 });
  for (let k = 0; k < 16; k++) { const r = round(sqrt(k / 16) * 12) + 1; G.box(133 - r, 42 + k, -r, 134 + r, 43 + k, 0, k % 5 === 0 ? R.OLD1 : carved); } rail(120, -12, 147, -12, 58, { every: 13, tall: 9 }); rail(120, -11, 120, 0, 58, { every: 12, tall: 9 }); rail(147, -11, 147, 0, 58, { every: 12, tall: 9 });
  // towards the court
  const K = face('w', 0, 0, 0, 80, 104), k0 = (b, w) => 104 - b - w; window(K, k0(60, 24), 20, 24, 16, { fill: 'glass', lights: 2 }); window(K, k0(16, 14), 20, 14, 20, { fill: 'glass' }); window(K, k0(64, 16), 74, 16, 17); window(K, k0(17, 13), 74, 13, 18); for (const u of [28, 79]) { K.box(u - 3, 2, -1, u + 8, 9, 1, R.CLEAN2); K.box(u - 1, 3, -1, u + 6, 8, 2, E.DARK); }
  const L = face('w', -6, 0, 104, 80, 142); window(L, 11, 18, 17, 24, { fill: 'dark', deep: 8 }); L.box(9, 14, -5, 30, 17, 0, R.CLEAN2); // the open hall beside the entrance
  // the entrance with its steps
  const D = face('w', 20, 0, 142, 80, 164); window(D, 5, 8, 12, 20, { fill: 'dark', sill: 0, deep: 4 }); D.box(9, 24, 1, 13, 30, 3, M.LAMP); box(-2, foot, 142, 20, 8, 168, R.CLEAN2); box(-10, foot, 142, -2, 4, 168, R.CLEAN2); box(-2, foot, 166, 20, 20, 170, smooth); point(-1, 168, 20, 16);
  // towards the road and the town
  const N = face('n', 76, 0, 0, 252, 160); for (const u of [28, 58, 118, 146]) { window(N, u, 74, 13, 17, { crest: u % 4 ? 0 : 1 }); window(N, u, 22, 13, 17, { fill: u > 100 ? 'glass' : 'shut' }); window(N, u, -24, 11, 12, { fill: 'dark', crest: 0 }); }
  const O = face('e', 0, 0, 0, 252, 160), ob = b => b; for (const b of [14, 40, 116]) { window(O, ob(b), 76, 13, 17); window(O, ob(b), 20, 13, 17, { fill: b === 40 ? 'glass' : 'shut' }); } window(O, 66, 8, 34, 20, { fill: 'glass', lights: 2 }); window(O, 68, 80, 30, 9, { lights: 3, fill: 'dark' }); O.box(62, 72, -10, 106, 75, 0, R.CLEAN2);
  // the arcade: seven bays on stone posts, a passage behind them, the terrace on top
  const a0 = 14, a1 = 196, out = -24; box(a0, foot, out, a1, foot + 4, 0, R.CLEAN2); box(a0, foot + 4, out, a1, 4, 0, 0); box(a0, 4, out, a1, 8, 0, (a, h, b) => h > 6 ? (a % 12 === 0 || b % 12 === 0 ? R.STONE2 : R.CLEAN2) : a % 10 < 3 ? R.SHUT : R.SHUT2);
  for (let k = 0; k <= 7; k++) { const a = round(a0 + 3 + k * (a1 - a0 - 6) / 7); turned(a, out + 4, foot + 4, 4, (q, y) => y < 4 || q > .86 ? 3.6 : 2.4, R.CLEAN2); if (k < 7) for (let u = 0; u < 26; u++) { const e = abs(u - 12.5) / 13, y = 4 - round(e * e * 11); box(a + u, y, out + 2, a + u + 1, 4, out + 6, carved); } } box(a0 - 6, foot, out, a0, 8, 0, smooth); box(a1, foot, out, a1 + 6, 8, 0, smooth); box(-8, foot, out, a0 - 6, 8, 0, smooth); box(-16, foot, out - 3, -8, 4, 0, R.CLEAN2);
  rail(-6, out + 1, a1 + 5, out + 1, 8, { tall: 13, every: 26, post: (a, b, h) => ball(a, b, h) }); 
  // a narrow way along the wall leads on to the round terrace above the road
  box(a1 + 6, foot, -21, 254, 8, 0, (a, h, b) => h > 6 ? (a % 12 === 0 || b % 12 === 0 ? R.STONE2 : R.CLEAN2) : ashlar(a, h, b)); box(254, foot, -21, 262, 4, 10, (a, h, b) => h > 2 ? R.CLEAN2 : ashlar(a, h, b)); rail(a1 + 5, -20, 256, -20, 8, { tall: 13, every: 26, post: (a, b, h) => ball(a, b, h) }); ledge(a0 - 6, out, a1 + 6, 0, 4, 2);
  // a frieze below the top ledge, and small spikes along it
  for (const [F, L] of [[G, 252], [N, 176], [O, 160]]) for (let u = 4; u < L - 4; u++) { const w = u % 9; F.box(u, 104, -1, u + 1, 104 + [2, 4, 5, 6, 7, 6, 5, 4, 2][w], 0, w === 4 ? R.OLD1 : R.CLEAN2); }
  return S;
}

export function chapel(c) {
  const S = slant(c, CHAPEL), T = mason(c, S), { box, face, turned, set } = S, { block, ledge, rail, point, window, hole, beast } = T, { h2, n2 } = c, foot = -12;
  const wall = (a, h, b) => n2((a + b) * .08, h * .03) > .68 && h2(a + b, h) > .45 ? R.CHAPEL2 : (h + 60) % 12 === 0 && h2(floor((a + b) / 11), floor(h / 12)) > .3 ? R.CHAPEL2 : R.CHAPEL;
  block(0, foot, 0, 32, 47, 57, wall); block(32, foot, 3, 96, 38, 54, wall); // the front and the nave
  turned(96, 28, foot, 31, () => 24, wall, 'oct'); turned(96, 28, 31, 33, () => 26, T.carved, 'oct'); turned(96, 28, 33, 42, q => 25 * (1 - q) + 2, R.ROOF, 'oct'); // the round end with its flat cone
  ledge(0, 0, 32, 57, 43); ledge(32, 3, 96, 54, 34, 2); box(-2, foot, -2, 34, 5, 59, (a, h, b) => a > 0 && a < 32 && b > 0 && b < 57 ? R.STONE2 : R.CHAPEL2);
  const comb = (a0, b0, a1, b1, h) => { const da = Math.sign(a1 - a0), db = Math.sign(b1 - b0); for (let i = 0; i < max(abs(a1 - a0), abs(b1 - b0)); i++) { const e = i % 6, t = [2, 4, 6, 6, 4, 2][e]; for (let k = 0; k < 2; k++) for (let v = 0; v < t; v++) set(a0 + da * i + (db ? k : 0), h + v, b0 + db * i + (da ? k : 0), v < 2 ? R.OLD1 : T.old(a0 + i, v, k)); } }; // leaves of stone along the edge of the roof
  comb(0, 0, 32, 0, 47); comb(0, 55, 32, 55, 47); comb(0, 0, 0, 57, 47); comb(30, 0, 30, 57, 47); comb(32, 3, 96, 3, 38); comb(32, 52, 96, 52, 38);
  for (const [a, b] of [[-3, -3], [-3, 51], [26, -3], [26, 51]]) { box(a, foot, b, a + 9, 45, b + 9, wall); box(a - 1, 20, b - 1, a + 10, 22, b + 10, T.carved); point(a + 4, b + 4, 47, a < 0 ? 32 : 24, 3); }
  box(-1, 47, 25, 1, 66, 28, R.OLD1); box(-1, 57, 20, 1, 60, 33, R.OLD1); // the cross
  // the front: a door in a deep arch, the coronation of Mary above it, a saint in a niche at each side
  const F = face('w', 0, 0, 0, 32, 57); window(F, 21, 2, 15, 20, { fill: 'dark', sill: 0, deep: 5, crest: 1 }); F.box(16, 0, -3, 20, 34, 0, R.CHAPEL2); F.box(37, 0, -3, 41, 34, 0, R.CHAPEL2);
  for (let v = -8; v < 8; v++) for (let u = -8; u < 8; u++) { const d = hypot(u + .5, v + .5); if (d < 5.4) F.box(28 + u, 38 + v, 0, 29 + u, 39 + v, 2, 0), F.dot(28 + u, 38 + v, 2, M.GLASSLIT); else if (d < 7.6) F.box(28 + u, 38 + v, -2, 29 + u, 39 + v, 0, T.carved); } F.box(26, 34, -1, 31, 40, 2, R.STATUE); F.box(27, 40, -1, 30, 42, 1, R.STATUE);
  for (const u of [7, 47]) { hole(F, u - 3, 14, 9, 13, { frame: R.CHAPEL2, fw: 1, sill: 0, deep: 3, fill: R.CHAPEL2, bar: 0 }); F.box(u, 14, -1, u + 4, 24, 2, R.STATUE); F.box(u + 1, 24, -1, u + 3, 27, 1, R.STATUE); F.box(u - 4, 11, -4, u + 8, 14, 0, T.carved); F.box(u - 2, 30, -3, u + 5, 34, 0, T.old); F.box(u, 34, -3, u + 3, 38, 0, T.old); F.box(u - 4, 0, -6, u + 8, 5, 0, R.CHAPEL2); }
  // the sides: narrow windows of coloured glass, a brown door towards the hill
  for (const f of ['s', 'n']) { const A = face(f, 0, 0, 0, 32, 57), B = face(f, 32, 0, 3, 96, 54), m = f === 'n' ? u => u : u => 64 - u; window(A, 12, 15, 8, 17, { fill: 'glass', stained: 1, crest: 1 }); window(B, m(26) - 9, 12, 18, 8, { fill: 'glass', stained: 1, lights: 2 }); for (const u of [8, 44]) window(B, m(u) - 2, 12, 5, 11, { fill: 'glass', stained: 1, crest: 0 }); if (f === 's') { window(B, 2, 2, 9, 17, { fill: 'dark', sill: 0 }); B.box(2, 2, 2, 11, 22, 4, (u, v) => u % 4 === 0 || v % 7 === 0 ? R.SHUT : R.DOOR); } }
  // the open bell tower: a square foot, four slim posts with arches, a needle full of buds
  const X = 80, Z = 47; turned(X, Z, 34, 46, () => 10, wall, 'square'); turned(X, Z, 46, 49, () => 12, T.old, 'square'); for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(X + p * 8 - 2, 49, Z + q * 8 - 2, X + p * 8 + 2, 74, Z + q * 8 + 2, T.carved); point(X + p * 9, Z + q * 9, 74, 20, 2); }
  for (const k of [-8, 7]) for (let u = -8; u < 8; u++) { const y = 74 - round((abs(u + .5) / 8) ** 2 * 9); box(X + u, y, Z + k - 1, X + u + 1, 76, Z + k + 1, T.old); box(X + k - 1, y, Z + u, X + k + 1, 76, Z + u + 1, T.old); } turned(X, Z, 56, 66, q => q < .3 ? 4 : 3, M.BRASS); box(X - 1, 66, Z - 1, X + 1, 76, Z + 1, M.IRON);
  turned(X, Z, 76, 80, () => 11, T.old, 'square'); turned(X, Z, 80, 112, (q, y) => max(1, 8.5 * (1 - q) ** 1.15) + (y % 6 === 0 ? 1.4 : 0), T.carved, 'square'); turned(X, Z, 112, 122, () => .9, T.old); turned(X, Z, 114, 117, () => 2, T.old);
  return S;
}
