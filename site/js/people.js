// The walker, the villagers and the animals, built from 3 cm voxels: rounded heads, woven straw, knitted wool, stitched leather.
import { M } from './materials.js';

const { hypot, abs, round, floor, ceil, max, min, pow, atan2, PI } = Math, S = .11;

export function buildPeople(add) {
  // Brushes for one model. part: an egg or a soft box (k 2 is round, 4 is boxy), where m may be a function of the place.
  const tools = (set, get, [X, Y, Z]) => {
    const part = (cx, cy, cz, rx, ry, rz, m, k = 2) => { for (let z = max(0, floor(cz - rz)); z <= min(Z - 1, ceil(cz + rz)); z++) for (let y = max(0, floor(cy - ry)); y <= min(Y - 1, ceil(cy + ry)); y++) for (let x = max(0, floor(cx - rx)); x <= min(X - 1, ceil(cx + rx)); x++) { if (pow(abs(x - cx) / rx, k) + pow(abs(y - cy) / ry, k) + pow(abs(z - cz) / rz, k) > 1) continue; const v = typeof m === 'function' ? m(x, y, z) : m; if (v !== undefined) set(x, y, z, v); } };
    const tube = (cx, cz, y0, y1, r, m, d = 1) => { for (let y = y0; y < y1; y++) { const q = typeof r === 'function' ? r((y - y0) / max(1, y1 - y0 - 1), y) : r; for (let z = floor(cz - q * d); z <= cz + q * d; z++) for (let x = floor(cx - q); x <= cx + q; x++) if (hypot(x - cx, (z - cz) / d) <= q) { const v = typeof m === 'function' ? m(x, y, z) : m; if (v !== undefined) set(x, y, z, v); } } };
    const front = (x, y, m, out = 0) => { for (let z = Z - 1; z >= 0; z--) if (get(x, y, z)) { set(x, y, z + out, m); return z; } return -1; };
    return { part, tube, front };
  };
  const make = (name, size, o, fill, s = S) => add(name, size, o, s, (set, get, box) => fill({ set, get, box, ...tools(set, get, size) }));

  const person = (id, p) => {
    const skin = p.skin || M.SKIN, skd = p.skin ? M.SKIN2D : M.SKIND, hair = (x, y, z) => (x * 7 + z * 13 + (y >> 2) * 3) % 6 < 1 ? p.hair2 : p.hair, top = (y, x = 0, z = 0) => p.top(y, x, z);
    // head: looks to +z, chin at the bottom
    make(id + 'Head', [36, 34, 38], [18, 1, 17], ({ set, get, box, part, tube, front }) => {
      const cx = 17.5, cz = 17, jaw = y => y < 6 ? (6 - y) * .42 : 0;
      for (let y = 1; y <= 21; y++) part(cx, y, cz, 10.2 - jaw(y) - max(0, y - 17) * .5, .6, 9.8 - jaw(y) * .8 - max(0, y - 17) * .5, skin, 3.4);
      for (const s of [-1, 1]) { const x = cx + s * 10.6; box(round(min(x, x + s)), 7, 15, round(min(x, x + s)) + 2, 12, 19, skin); set(round(x + s * .6), 9, 17, skd); set(round(x + s * .6), 10, 17, skd); }
      // face
      for (const s of [-1, 1]) { const e = s < 0 ? 12 : 22; for (let y = 8; y < 12; y++) for (let x = e; x < e + 2; x++) front(x, y, M.EYE); front(s < 0 ? 12 : 22, 11, M.FWHITE); front(e + (s < 0 ? -1 : 2), 9, M.EYE); for (let x = e - 1; x < e + 3; x++) front(x, 14 + (x === (s < 0 ? e + 2 : e - 1) ? 0 : 0), p.brow || p.hair); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) front((s < 0 ? 9 : 25) + a, 5 + b, p.skin ? skd : M.CHEEK); }
      for (const [x, y] of [[17, 7], [18, 7], [17, 8], [18, 8], [17, 9], [18, 9]]) front(x, y, y === 7 ? skd : skin, 1); if (!p.beard) { for (let x = 15; x < 21; x++) front(x, 4, M.LIP); front(14, 5, M.LIP); front(21, 5, M.LIP); if (p.grin) for (let x = 16; x < 20; x++) front(x, 4, M.FWHITE); }
      // hair hugs the skull; the hem at the neck and the fringe are uneven
      part(cx, 12, cz - .6, 11.4, 11, 10.9, (x, y, z) => { const n = (x * 5 + 3) % 4, side = abs(x - cx) > 8.6; if (z > 21) return y > 15 + (n > 1 ? 1 : 0) - (p.fringe ? (x > 13 && x < 24 ? 0 : 1) : -2) ? hair(x, y, z) : undefined; if (z > 15 && side) return y > (z > 18 ? 11 : 7) ? hair(x, y, z) : undefined; if (z > 15) return y > 13 ? hair(x, y, z) : undefined; return y > (p.nape ?? 3) + (n & 1) && !(side && z > 13 && y < 13 && y > 6) ? hair(x, y, z) : undefined; }, 3);
      if (p.long) for (const s of [-1, 1]) { part(cx + s * 10.5, 5, cz - 3, 2.6, 7, 4.4, (x, y, z) => hair(x, y, z)); }
      if (p.tails) for (const s of [-1, 1]) { part(cx + s * 13.4, 8, cz - 3, 3.2, 6.6, 3.2, (x, y, z) => hair(x, y, z)); part(cx + s * 12.4, 14, cz - 3, 2.4, 1.6, 2.6, M.CLOTHR); for (const d of [-1, 1]) part(cx + s * 13, 15.4, cz - 3 + d * 2.6, 1.3, 1.7, 1.8, M.CLOTHR); }
      if (p.beard) { for (let y = 1; y <= 8; y++) for (let x = 7; x < 29; x++) { if (y > 5 && x > 10 && x < 25) continue; const z = front(x, y, p.hair); if (z > 18) set(x, y, z + 1, (x + y * 3) % 5 ? p.hair : p.hair2); } for (let x = 13; x < 23; x++) { front(x, 6, p.hair, 1); if (x > 14 && x < 21) front(x, 5, p.hair2, 1); } for (let x = 16; x < 20; x++) front(x, 3, M.LIP); tube(cx, 25, 0, 2, 5, p.hair, .5); }
      if (p.hat === 'straw') {
        for (let z = 0; z < 38; z++) for (let x = 0; x < 36; x++) { const r = hypot(x - cx, (z - cz) * .97), a = atan2(z - cz, x - cx); if (r > 17.6) continue; const y = r > 15.8 ? 17 : r > 12.4 ? 18 : 19, w = (floor(r * .8) + floor((a / PI + 1) * r * .62)) & 1; set(x, y, z, r > 16.6 ? M.STRAWD : w ? M.STRAW : M.STRAWL); if (r < 11.2) for (let q = 19; q < 30; q++) { const c = q < 23 ? 11.2 : q < 28 ? 11.2 - (q - 22) * .36 : 8.4 - (q - 28) * 2.4; if (r > c) continue; set(x, q, z, q < 23 ? (q === 19 || q === 22) && p.band2 ? p.band2 : p.band : (floor(q * .9) + floor((a / PI + 1) * 13)) & 1 ? M.STRAW : M.STRAWL); } if (r < 5 && abs(x - cx) < 2.4) { set(x, 29, z, 0); set(x, 28, z, M.STRAWD); } }
        for (const d of [-1, 1]) part(29.4, 20.8, cz + d * 2.6, 1.6, 1.9, 2.4, p.band); set(30, 21, 17, M.LIP); box(29, 16, 15, 30, 20, 17, p.band); box(29, 15, 18, 30, 20, 20, p.band);
      }
      if (p.hat === 'cap') { part(cx, 18.6, cz - .4, 11.9, 6.6, 11.4, (x, y, z) => y < 16 ? undefined : y < 19 ? ((x + z) & 1 ? p.capd : p.capc) : (x + z + y) % 4 ? p.capc : p.capd, 2.6); part(cx, 26, cz, 2, 1.6, 2, p.capd); }
      if (p.hat === 'scarf') { part(cx, 12, cz - .8, 12.2, 12, 11.7, (x, y, z) => { if (z > 22 ? y < 17 : z > 17 && abs(x - cx) < 10 ? y < 15 : false) return undefined; return (x % 5 === 2 && (y + (x % 10 > 4 ? 2 : 0)) % 5 === 2 && z % 5 < 4) || (abs(x - cx) > 10.6 && z % 5 === 2 && y % 5 === 2) ? M.CLOTHW : (z > 22 && y < 18) || (z > 16 && z < 18 && y < 15) ? p.capd : p.capc; }, 3); part(cx, .8, cz + 8, 2.6, 1.6, 2, p.capd); for (const s of [-1, 1]) part(cx + s * 3, 0, cz + 9, 1.6, 2, 1.2, p.capc); part(cx, 3, cz - 11, 4, 4, 2.4, p.capc); }
    });
    // chest, with whatever hangs on it; a skirt reaches below the hips
    const K = p.skirt ? 13 : 0;
    make(id + 'Body', [32, 21 + K, 24], [16, K, 12], ({ set, get, box, part, tube, front }) => {
      const cx = 15.5, cz = 11.5; for (let y = 0; y < 17; y++) { const w = 8.6 + (y > 9 ? .7 : 0) - max(0, y - 14) * 1.5; part(cx, K + y, cz, w, .6, 5.4 - max(0, y - 14) * .6, (x, _, z) => top(y, x, z), 2.8); } tube(cx, cz, K + 16, K + 20, 3.6, skin);
      if (p.vneck) for (const [x, y] of [[15, 13], [16, 13], [14, 14], [15, 14], [16, 14], [17, 14], [13, 15], [14, 15], [15, 15], [16, 15], [17, 15], [18, 15]]) front(x, K + y, skin);
      if (p.skirt) for (let y = 0; y < K + 3; y++) { const r = 8.8 + (K + 3 - y) * .24; for (let z = 0; z < 24; z++) for (let x = 0; x < 32; x++) { const q = hypot(x - cx, (z - cz) * 1.24), a = floor((atan2(z - cz, x - cx) / PI + 1) * 13); if (q < r - (a & 1 ? .8 : 0) && q > r - 3.4) set(x, y, z, y < 2 ? p.hem : a & 1 ? p.skirtd : p.skirt); } }
      if (p.belt) for (let z = 0; z < 24; z++) for (let x = 0; x < 32; x++) if (get(x, K + 1, z)) { set(x, K + 1, z, p.belt); if (abs(x - cx) < 1 && z > 14) set(x, K + 1, z, M.BRASS); }
      if (p.apron) { for (let y = K - 11; y < K + 12; y++) for (let x = 9; x < 23; x++) { if (y > K + 4 && (x < 11 || x > 20)) continue; const e = y === K - 11 || (y < K + 4 && (x === 9 || x === 22)); front(x, y, y === K - 9 ? (x % 3 ? M.CLOTHW : M.CLOTHR) : e ? M.AZL : M.CLOTHW, 1); } for (let x = 13; x < 19; x++) for (let y = K - 5; y < K; y++) if (y === K - 1 || x === 13 || x === 18 || y === K - 5) front(x, y, M.AZL); for (let x = 0; x < 32; x++) for (let z = 0; z < 24; z++) if (get(x, K + 3, z) === p.skirt || get(x, K + 3, z) === p.skirtd) set(x, K + 3, z, M.CLOTHW); part(cx, K + 3, 3.4, 4, 2.2, 1.4, M.CLOTHW); }
      if (p.collar) { for (let z = 0; z < 24; z++) for (let x = 0; x < 32; x++) { const q = hypot(x - cx, (z - cz) * 1.3); if (q < 7.6 && q > 3) set(x, K + 15 - (q > 6 ? 1 : 0), z, p.collar); } for (const x of [13, 14, 17, 18]) front(x, K + 13, p.collar, 0); }
      if (p.kerchief) { for (let z = 0; z < 24; z++) for (let x = 0; x < 32; x++) { const q = hypot(x - cx, (z - cz) * 1.25); if (q < 6.8 && q > 3) { set(x, 15, z, p.kerchief); if (q < 5.8) set(x, 16, z, M.CLOTHRD); } } for (let y = 0; y < 5; y++) for (let x = ceil(cx - 1 - y * 1.25); x <= cx + 1 + y * 1.25; x++) { for (let z = 0; z < 24; z++) if (get(x, 10 + y, z)) { set(x, 10 + y, z - 1, (x + y) % 4 ? p.kerchief : M.CLOTHW); break; } } part(cx, 14, 17.4, 1.7, 1.5, 1.2, M.CLOTHRD); for (const [x, y] of [[14, 13], [14, 12], [13, 12], [13, 11], [17, 13], [17, 12], [18, 12], [18, 11], [18, 10]]) { front(x, y, p.kerchief, 1); } }
      if (p.bag) { for (let y = 1; y < 16; y++) { const x = round(5 + y * 1.02); for (const a of [0, 1]) { front(x + a, y, a ? M.LEATHER : M.LEATHERD, 1); for (let z = 0; z < 24; z++) if (get(x + a, y, z)) { set(x + a, y, z - 1, a ? M.LEATHER : M.LEATHERD); break; } } }
        box(1, 0, 6, 6, 10, 18, M.LEATHER); box(0, 1, 7, 1, 9, 17, M.LEATHER); box(0, 5, 6, 1, 10, 18, M.LEATHERD); box(1, 9, 6, 6, 11, 18, M.LEATHERD); for (let z = 7; z < 18; z += 2) { set(0, 5, z, M.STRAW); } box(0, 3, 11, 1, 6, 13, M.WOODD); set(0, 4, 11, M.BRASS); set(0, 4, 12, M.BRASS); box(1, 0, 18, 6, 9, 19, M.LEATHERD); set(3, 11, 9, M.CLOTHW); box(2, 10, 8, 4, 13, 10, M.CLOTHW); box(2, 11, 8, 4, 12, 10, M.CLOTHB); }
      if (p.braces) for (const x of [10, 11, 20, 21]) for (let y = 0; y < 16; y++) { front(x, y, p.braces); for (let z = 0; z < 24; z++) if (get(x, y, z)) { set(x, y, z, p.braces); break; } }
      if (p.beads) for (let x = 11; x < 21; x++) front(x, K + 14 - (abs(x - cx) < 2 ? 2 : abs(x - cx) < 4 ? 1 : 0), x & 1 ? M.CLOTHW : M.LEATHER, 1);
    });
    make(id + 'Arm', [11, 22, 11], [5.5, 18, 5.5], ({ set, box, part, tube }) => {
      const c = 5, sl = p.sleeve ?? 9; tube(c, c, 4, sl + 1, t => 2.6 + t * .3, skin); part(c, 2.6, c, 2.9, 2.8, 2.9, skin, 2.6); box(4, 1, 7, 6, 4, 9, skin); set(4, 0, 4, skd); set(6, 0, 4, skd); set(5, 0, 6, skd);
      for (let y = sl; y < 20; y++) part(c, y, c, 3.5 - max(0, y - 17) * .7, .6, 3.5 - max(0, y - 17) * .7, (x, _, z) => top(y - 2, x, z), 2.6); tube(c, c, sl, sl + 1, 3.9, p.cuff || top(1)); if (p.watch) { tube(c, c, 5, 6, 3.4, M.LEATHERD); box(4, 5, 8, 7, 7, 9, M.BRASS); }
    });
    make(id + 'Leg', [13, 19, 17], [6.5, 16, 6.5], ({ set, get, box, part, tube }) => {
      const c = 6; tube(c, c, 3, 10, 2.9, p.legs || skin); if (p.sock) { tube(c, c, 3, 6, 3.2, p.sock); if (p.sock2) tube(c, c, 5, 6, 3.3, p.sock2); }
      if (p.bare) { part(c, 1.2, c + 1.4, 3, 1.7, 4.6, skin, 2.6); for (let x = 4; x < 9; x += 2) set(x, 1, 11, skd); } else { part(c, 1.8, c + 1.4, 3.7, 2.2, 5.4, p.shoe, 2.8); tube(c, c, 2, p.boot || 4, 3.5, p.shoe); for (let z = 0; z < 17; z++) for (let x = 0; x < 13; x++) if (get(x, 0, z) || get(x, 1, z)) set(x, 0, z, p.sole || M.WOODD); if (p.lace) for (const z of [9, 10]) for (let x = 5; x < 8; x++) if (get(x, 3, z) || get(x, 2, z)) set(x, get(x, 3, z) ? 3 : 2, z, x === 6 ? p.lace : p.shoe); if (p.toe) for (let z = 10; z < 14; z++) for (let x = 0; x < 13; x++) for (let y = 1; y < 4; y++) if (get(x, y, z)) set(x, y, z, p.toe); }
      if (p.pants) { const h = p.hemAt ?? 8; for (let y = h; y < 18; y++) part(c, y, c, 4.3, .6, 4.5, (x, _, z) => p.pants(y, x, z), 3); if (p.turn) for (let y = h; y < h + 2; y++) part(c, y, c, 4.8, .6, 5, p.turn, 3); }
    });
  };
  const stripes = (a, b) => (y, x) => y < 1 ? a : ((y - 1) >> 1) % 2 ? b : a;
  person('hero', { hair: M.HAIR, hair2: M.HAIR2, top: stripes(M.NAVY, M.CLOTHW), vneck: 0, hat: 'straw', band: M.CLOTHR, band2: M.CLOTHRD, bag: 1, fringe: 1, kerchief: M.CLOTHR, pants: (y, x, z) => y < 17 && x === 2 ? M.SHORTSD : (x === 6 && z > 9) ? M.SHORTSD : M.SHORTS, turn: M.RIDGE, shoe: M.CLOTHW, sole: M.STRAW, toe: M.NAVY, lace: M.CLOTHR, sock: M.CLOTHW, sock2: M.CLOTHR, cuff: M.NAVY, watch: 1, grin: 0 });
  person('man', { hair: M.HAIRG, hair2: M.FUR2, brow: M.HAIRG, skin: M.SKIN2, beard: 1, hat: 'cap', capc: M.NAVY, capd: M.NAVYD, top: (y, x, z) => y < 2 ? ((x + z) & 1 ? M.WOOL : M.WOOLD) : x % 5 === 0 ? M.WOOLD : x % 5 === 2 && y % 3 === 0 ? M.WOOLD : M.WOOL, sleeve: 5, cuff: M.WOOLD, collar: M.WOOL, pants: (y, x) => x === 2 || x === 10 ? M.SLATE : M.DENIM, hemAt: 5, legs: M.DENIM, shoe: M.IRON, boot: 7, sole: M.EYE, braces: 0 });
  person('lady', { hair: M.HAIRG, hair2: M.FUR2, brow: M.GREY, fringe: 1, hat: 'scarf', capc: M.CLOTHR, capd: M.CLOTHRD, top: (y, x, z) => (x * 3 + y * 5 + z) % 11 === 0 ? M.CLOTHW : M.PLUM, sleeve: 7, cuff: M.CLOTHW, collar: M.CLOTHW, skirt: M.PLUM, skirtd: M.PLUMD, hem: M.CLOTHW, apron: 1, legs: M.SLATE, shoe: M.IRON, sole: M.EYE });
  person('girl', { hair: M.HAIR, hair2: M.HAIR2, skin: M.SKIN2, fringe: 1, tails: 1, grin: 1, top: (y, x) => abs(x - 15.5) < 1 && y % 4 === 2 ? M.CLOTHW : M.CLOTHY, sleeve: 13, cuff: M.CLOTHW, collar: M.CLOTHW, skirt: M.CLOTHY, skirtd: M.OCHRED, hem: M.CLOTHW, belt: M.CLOTHR, sock: M.CLOTHW, sock2: M.CLOTHW, shoe: M.CLOTHR, sole: M.CLOTHRD });
  person('surfer', { hair: M.STRAWD, hair2: M.STRAW, brow: M.STRAWD, fringe: 1, long: 1, nape: 0, grin: 1, beads: 1, top: (y, x) => y > 8 && y < 11 ? M.CLOTHY : y > 10 ? M.TEALD : M.TEAL, sleeve: 11, cuff: M.TEALD, pants: (y, x, z) => ((x * 5 + y * 3 + z * 7) % 13 < 2) ? M.CLOTHW : (x * 3 + y * 7 + z * 5) % 17 < 2 ? M.CLOTHY : M.CLOTHB, hemAt: 6, bare: 1 });

  // ---------- a podengo: cinnamon and white, tall ears ----------
  make('dogBody', [16, 17, 28], [8, 1, 13], ({ set, get, part }) => {
    const c = 7.5; part(c, 7, 13, 5.2, 4.8, 11.6, (x, y, z) => y < 4 && z > 3 ? M.FUR2 : y < 5 && z > 17 ? M.FUR2 : (x * 5 + y * 3 + z * 7) % 9 === 0 ? M.FUR1D : M.FUR1, 2.6); part(c, 8, 22.5, 4.2, 5.2, 4, (x, y, z) => z > 23 && abs(x - c) < 3.4 ? M.FUR2 : M.FUR1, 2.3); part(c, 8, 4, 4.8, 4.4, 4, (x, y, z) => (x + y * 3 + z) % 8 === 0 ? M.FUR1D : M.FUR1, 2.4); for (let x = 5; x < 11; x++) set(x, 11, 9, M.FUR1D);
  });
  make('dogHead', [19, 24, 20], [9.5, 3, 3], ({ set, get, box, part, front }) => {
    const c = 9; part(c, 3, 3.5, 4.2, 3.4, 3.2, M.FUR1); for (let z = 0; z < 8; z++) for (let x = 0; x < 19; x++) if (get(x, 2, z) || get(x, 1, z)) { set(x, 2, z, M.CLOTHR); set(x, 1, z, M.CLOTHRD); } set(9, 0, 6, M.BRASS); set(9, 1, 7, M.BRASS); set(8, 0, 6, M.BRASS);
    part(c, 8, 6, 5.4, 4.6, 5, (x, y, z) => abs(x - c) < 1 && z > 7 ? M.FUR2 : (x * 3 + y * 7 + z) % 10 === 0 ? M.FUR1D : M.FUR1, 2.7); part(c, 6, 11.5, 2.9, 2.5, 5.4, (x, y) => y > 6 && abs(x - c) > 1 ? M.FUR1 : M.FUR2, 2.6); box(8, 7, 16, 11, 9, 18, M.EYE); set(8, 8, 17, M.GREY); for (let z = 13; z < 16; z++) { set(6, 5, z, M.LIP); set(12, 5, z, M.LIP); } box(8, 3, 13, 11, 4, 17, M.CHEEK);
    for (const s of [-1, 1]) { const x = s < 0 ? 5 : 12; box(x, 9, 9, x + 2, 11, 12, M.EYE); set(s < 0 ? 5 : 13, 10, 11, M.FWHITE); for (let y = 0; y < 9; y++) { const w = 2.5 - y * .26, q = c + s * (4.2 + y * .22); for (let a = floor(q - w); a <= q + w; a++) { set(a, 12 + y, 4, M.FUR1); set(a, 12 + y, 5, abs(a - q) < w - 1 && y < 7 ? M.CHEEK : y > 7 ? M.FUR1D : M.FUR1); } } }
  });
  make('dogLeg', [5, 11, 6], [2.5, 10, 2.5], ({ set, box, part, tube }) => { tube(2, 2, 0, 11, t => 1.5 + t * .9, (x, y) => y < 4 ? M.FUR2 : M.FUR1); box(1, 0, 3, 4, 2, 5, M.FUR2); set(1, 0, 4, M.EYE); set(3, 0, 4, M.EYE); });
  make('dogTail', [6, 17, 15], [3, 0, 14], ({ part }) => { for (let k = 0; k <= 16; k++) { const t = k / 16, a = t * 2.5; part(2.5, 1 + t * 13, 12.6 - Math.sin(a) * 6.4 + (t > .8 ? 1 : 0), 1.5 + Math.sin(t * PI) * .8, 1.6, 1.6 + Math.sin(t * PI) * .6, t > .62 ? M.FUR2 : (k & 3) ? M.FUR1 : M.FUR1D); } });

  // ---------- sitting cats: tabby, ginger, black ----------
  for (const [n, a, b, d] of [['catA', M.CATG, M.FUR2, M.CATGD], ['catB', M.CATO, M.FUR2, M.CATOD], ['catC', M.EYE, M.EYE, M.IRON]]) make(n, [17, 28, 26], [8, 0, 14], ({ set, get, box, part, tube, front }) => {
    const c = 7.5, fur = (x, y, z) => (y + (abs(x - c) >> 1) + (z >> 2)) % 5 === 0 ? d : a; part(c, 5, 11.5, 5.8, 6.4, 6.8, fur, 2.3); part(c, 9, 14, 4.8, 7.4, 4.4, (x, y, z) => z > 16 && abs(x - c) < 2.6 ? b : fur(x, y, z), 2.2); for (const x of [4, 9]) { box(x, 0, 16, x + 3, 7, 19, a); box(x, 0, 17, x + 3, 2, 20, b); }
    part(c, 18, 15.5, 5.2, 4.8, 4.9, (x, y, z) => z > 17 && y < 17.5 && abs(x - c) < 3.4 ? b : y > 20 && abs(x - c) % 2 < 1 && z < 19 ? d : a, 2.5); for (const s of [-1, 1]) { const e = s < 0 ? 4 : 10; for (let y = 18; y < 20; y++) { front(e, y, M.EYEG); front(e + 1, y, y === 19 && s < 0 ? M.EYEG : M.EYEG); } front(s < 0 ? 5 : 10, 18, M.EYE); front(s < 0 ? 5 : 10, 19, M.EYE); for (let y = 0; y < 4; y++) for (let x = 0; x < 4 - y; x++) { const q = s < 0 ? 3 + x : 12 - x; set(q, 22 + y, 15, a); set(q, 22 + y, 16, x > 0 && x < 3 - y ? M.CHEEK : a); } } front(7, 17, M.CHEEK); front(8, 17, M.CHEEK); front(7, 16, M.CHEEK); front(8, 16, M.CHEEK);
    for (let k = 0; k < 20; k++) { const t = k / 19; part(c + 5 + Math.sin(t * 2.6) * 2.4 - t * 3, 1.4, 5 + t * 14, 1.5, 1.5, 1.5, k % 5 < 2 ? d : t > .8 ? b : a); }
  });

  // ---------- gulls ----------
  make('gullBody', [12, 13, 30], [5.5, 4, 11], ({ set, box, part }) => { const c = 5; part(c, 4.6, 11, 3.4, 3.2, 8.6, M.FUR2, 2.1); part(c, 5, 2.5, 2.2, 1, 3, (x, y, z) => z < 1.5 ? M.EYE : M.FUR2); part(c, 7.4, 19.4, 2.7, 2.7, 3, M.FUR2); box(4, 6, 22, 7, 8, 25, M.BEAK); box(5, 6, 25, 6, 7, 27, M.BEAK); set(5, 6, 24, M.CLOTHR); set(2, 8, 20, M.EYE); set(8, 8, 20, M.EYE); set(3, 8, 21, M.EYE); set(7, 8, 21, M.EYE); });
  make('gullWing', [25, 4, 14], [0, 1, 7], ({ set, box }) => { for (let x = 0; x < 24; x++) { const t = x / 23, w = 9.5 - t * 5.8, z0 = 3 + (t > .5 ? 0 : (.5 - t) * -2), y = t < .4 ? 1 : 2; for (let z = floor(z0 + t * 1.5); z < z0 + w; z++) set(x, y, z, t > .84 ? (x % 4 === 0 ? M.FUR2 : M.EYE) : z > z0 + w - 1.6 ? M.FUR2 : z % 3 === 0 ? M.GREYL : M.GREY); } });
}
