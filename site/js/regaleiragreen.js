// The plants of Quinta da Regaleira that have a place of their own: the red creeper on the garden wall, the two tall araucarias and the palms behind the main gate, the huge old oak across the road, and ferns, lilies and bushes along the paths. The forest around them comes from forest.js.
import { M } from './materials.js';
import { TONES } from './grow.js';
import { E } from './regaleiracolors.js';

const { floor, hypot } = Math, RED = [E.LITTER, M.DRED, E.LITTER, M.BUSH3], LIT = [M.BUSH1, M.BUSH2, M.LEAFHI, M.ICEHI];
export function green(c, S, wall, right) {
  const { I, inb, gh, lock, taken, lines, h2 } = c, part = (p, a, b) => p.filter(q => q[1] >= a && q[1] <= b);
  // the nearest free ground, and no wild tree beside what stands there
  const free = (x, z, r = 5) => { for (let d = 0; d < 14; d++) for (let k = 0; k < 16; k++) { const X = floor(x + Math.cos(k * .3927) * d), Z = floor(z + Math.sin(k * .3927) * d); if (inb(X, Z) && !lock[I(X, Z)] && [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([a, b]) => !lock[I(X + a, Z + b)])) { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (inb(X + u, Z + v) && hypot(u, v) <= r) taken[I(X + u, Z + v)] = 1; return [X, Z]; } } };
  const foot = (x, z, r) => { const p = free(x, z, r); return p && [p[0] * 4 + 2, gh[I(...p)] * 4 - 1, p[1] * 4 + 2]; }, S4 = 4;
  c.late.push(() => {
    S.ivy(part(wall, 205, 300), { h: 7, seed: 61, much: .5, tones: RED, side: 1 }); S.ivy(part(wall, 200, 330), { h: 4, seed: 62, much: .4, tones: LIT, side: 1 }); S.ivy(part(wall, 395, 565), { h: 5, seed: 63, much: .5, tones: LIT, side: 1 }); S.ivy(right, { h: 2.4, seed: 64, much: .4, tones: LIT, side: -1 });
    S.hedge(part(right, 20, 300), { off: 2.6, every: 4.5, size: 1.9, seed: 65, skip: .35, tones: TONES.green }); S.hedge(part(right, 360, 630), { off: 2.6, every: 4.5, size: 1.9, seed: 66, skip: .35 });
    // the drives and paths: ferns, blue and white lilies, now and then a bush
    for (const [k, l] of lines.entries()) if (l.kind === 'drive' || l.kind === 'path') for (const side of [1, -1]) for (let i = 6; i < l.q.length - 6; i += 5) { if (h2(i, k * 7 + side) < .45) continue; const [x, z, , nx, nz] = l.q[i], X = x + nx * side * (l.r + 2.6), Z = z + nz * side * (l.r + 2.6), j = I(floor(X), floor(Z)); if (!inb(floor(X), floor(Z)) || lock[j]) continue; const q = h2(i * 3, k + 5), spot = q < .3 ? M.FLILAC : q < .42 ? M.FWHITE : 0; S.shrub(X, gh[j] + .1, Z, .7 + h2(k, i) * .8, q > .7 ? TONES.fresh : TONES.green, spot ? { spot: .14, spotM: spot } : {}, M.BUSH2, .8); }
    for (const [x, z, h, low] of [[172, 339, 62, 84], [138, 398, 58], [214, 392, 50], [60, 480, 48]]) { const p = foot(x, z, 9); if (p) { S.g.norfolk(p, h * S4, x * 31 + z, low); S.done(M.NORFOLK); } }
    for (const [x, z, h] of [[122, 364, 9], [96, 366, 7], [126, 392, 10], [104, 372, 8], [70, 366, 8]]) { const p = foot(x, z, 6); if (p) { S.g.palm(p, h * S4, x * 13 + z); S.done(M.PALM, M.PALMTRUNK); } }
    const tree = (x, z, h, r, sd, o) => { const p = foot(x, z, r + 2); if (!p) return; S.g.crown(p, h * S4, r * S4, sd, { lean: 9, fork: .5, limbs: 5, trunk: 5.5, pad: 2.3, fill: 1.4, rise: .75, under: .3, flat: .7, spot: .04, spotM: M.LEAFGO, tones: TONES.green, ...o }); S.done(M.BUSH1); };
    tree(84, 316, 17, 14, 907, {}); tree(214, 226, 13, 9, 411, { tones: TONES.fresh, trunk: 4 }); tree(140, 294, 14, 9, 77, { tones: TONES.fresh, trunk: 4 }); tree(40, 336, 13, 9, 91, { tones: TONES.olive, trunk: 4 });
  });
}
