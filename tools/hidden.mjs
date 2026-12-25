// Without a browser: how much of the walker do trees, rocks and walls hide on the ways of a place? For every step, in both directions, with the camera of the game behind the walker: on a computer and on a phone held upright.
// node tools/hidden.mjs castle, with OPEN= as in place.mjs. ROAD=<part of a name> picks ways, FROM=<name> starts with one, TURN=.35 also turns the camera to both sides, WORST=20 lists the worst places, LIMIT=3 fails above that many per cent.
// `ahead`: how much of the next 6 to 30 voxels of the way can be seen, because one has to see where it goes.
// WHY=1 names what hides the way ahead.
// The round hole that the picture opens around the player counts, with its soft edge (seeThrough in shaders.js, march.js). `line`: the count of the first test, more than three whole voxels between the lens and the chest, without the hole.
import { w, ROADS, curve, dir } from './place.mjs'; import { pathToFileURL } from 'node:url';
const { MATS } = await import(pathToFileURL(dir + '/materials.js')), why = {};
const { W, H, D, vox, fine, gh } = w, { floor, hypot, min, max, abs, sqrt, sin, cos, tan, PI } = Math, TAN = tan(.42) / tan(.18), ISO = .6155, limit = +(process.env.LIMIT || 3), turn = +(process.env.TURN || 0);
const cell = (x, y, z) => { const k = fine.at(x, y, z); return k < 0 ? 0 : fine.blk[k]; }, full = (x, y, z) => x >= 0 && z >= 0 && y >= 0 && x < W && z < D && y < H && (vox[(z * W + x) * H + y] || cell(x, y, z)) ? 1 : 0;
// what stands on the way from the lens to a point: f(distance) for every small voxel
function shoot(o, d, far, f) {
  let [x, y, z] = o.map(floor); const s = d.map(Math.sign), i = d.map(v => abs(1 / v)), t = [0, 1, 2].map(k => (d[k] > 0 ? [x, y, z][k] + 1 - o[k] : o[k] - [x, y, z][k]) * i[k]); let at = 0;
  while (at < far) {
    if (x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H) { const c = cell(x, y, z); if (c > 0) { const e = at + 1e-5, p = [o[0] + d[0] * e - x, o[1] + d[1] * e - y, o[2] + d[2] * e - z].map(v => v * 4), a = p.map(v => max(0, min(3, floor(v)))), q = [0, 1, 2].map(k => (d[k] > 0 ? a[k] + 1 - p[k] : p[k] - a[k]) * i[k] / 4); let u = 0; while (at + u < far) { if (fine.cell[(c - 1) * 64 + a[0] + (a[1] << 2) + (a[2] << 4)]) { if (f(at + u)) return; break; } const k = q[0] < q[1] && q[0] < q[2] ? 0 : q[1] < q[2] ? 1 : 2; u = q[k]; q[k] += i[k] / 4; a[k] += s[k]; if (a[k] < 0 || a[k] > 3) break; } } else { const m = vox[(z * W + x) * H + y]; if (m && m !== 255 && f(at)) return; } }
    if (t[0] < t[1] && t[0] < t[2]) { at = t[0]; t[0] += i[0]; x += s[0]; } else if (t[1] < t[2]) { at = t[1]; t[1] += i[1]; y += s[1]; } else { at = t[2]; t[2] += i[2]; z += s[2]; }
  }
}
export function hidden(p, yaw, tall) { // 0 free, 1 nothing of the walker is seen; and the line of the first test
  const span = 92 * (tall ? 1.12 : 1), L0 = span * TAN, g = max(1, min(3.4, span / 34)), d = [sin(yaw) * cos(ISO), -sin(ISO), cos(yaw) * cos(ISO)], eye = [p[0] - d[0] * L0, p[1] + 4.4 - d[1] * L0, p[2] - d[2] * L0], a = [p[0] - eye[0], p[1] + 3.6 - eye[1], p[2] - eye[2]], L = hypot(...a); let sum = 0, n = 0;
  for (const u of [-.6, 0, .6]) for (const v of [.8, 2, 3.2, 4.4, 5.6]) {
    const q = [p[0] + cos(yaw) * u, p[1] + v, p[2] - sin(yaw) * u], r = q.map((e, k) => e - eye[k]), l = hypot(...r), D1 = r.map(e => e / l || 1e-9), c = D1.reduce((e, f, k) => e + f * a[k], 0) / L, Q = eye.map((e, k) => floor(e + D1[k] * L / c)), open = !full(...Q); let k = 0; n++;
    shoot(eye, D1, l - .9, t => { let e = 1; if (open && t * c < L - 2.4) { const x = (t * sqrt(max(0, 1 - c * c)) + max(t * c - L + 8 * g, 0) * .6) / g, y = max(0, min(1, (x - 2.4) / 3.6)); e = y * y * (3 - 2 * y); } k = max(k, e); return k > .99; }); sum += k;
  }
  let line = 0; for (let s = 2; s < L - 4; s++) if (full(...eye.map((e, k) => floor(e + (p[k] + (k === 1 ? 3 : 0) - e) * s / L)))) line++; return [sum / n, line > 3];
}
const lockOf = e => { const i = e[2] * W + e[0], k = w.lock[i]; return `${k === 7 ? 'wall' : k ? 'way' : 'wild'} +${min(40, max(-9, 3 * floor((e[1] - gh[i]) / 3)))}`; };
// How much of the way in front of the walker is seen: its middle and both sides.
const ahead = (l, k, back, r, yaw, tall) => { const p = [l[k][0], gh[floor(l[k][1]) * W + floor(l[k][0])], l[k][1]], span = 92 * (tall ? 1.12 : 1), L0 = span * TAN, g = max(1, min(3.4, span / 34)), d = [sin(yaw) * cos(ISO), -sin(ISO), cos(yaw) * cos(ISO)], eye = [p[0] - d[0] * L0, p[1] + 4.4 - d[1] * L0, p[2] - d[2] * L0], a = [p[0] - eye[0], p[1] + 3.6 - eye[1], p[2] - eye[2]], L = hypot(...a); let sum = 0, n = 0;
  for (let j = 6; j <= 30; j += 4) { const i = back ? k - j : k + j; if (i < 1 || i >= l.length - 1) continue; const u = [l[i + 1][0] - l[i - 1][0], l[i + 1][1] - l[i - 1][1]], e = hypot(...u) || 1; for (const s of [-.6, 0, .6]) { const x = l[i][0] - u[1] / e * r * s, z = l[i][1] + u[0] / e * r * s, y = gh[floor(z) * W + floor(x)] + .4, q = [x - eye[0], y - eye[1], z - eye[2]], m = hypot(...q), D1 = q.map(v => v / m || 1e-9), c = D1.reduce((v, f, w) => v + f * a[w], 0) / L, open = !full(...eye.map((v, w) => floor(v + D1[w] * L / c))); let hid = 0; n++; shoot(eye, D1, m - .6, t => { let v = 1; if (open && t * c < L - 2.4) { const X = (t * sqrt(max(0, 1 - c * c)) + max(t * c - L + 8 * g, 0) * .6) / g, y = max(0, min(1, (X - 2.4) / 3.6)); v = y * y * (3 - 2 * y); } if (v > .5 && process.env.WHY) { const e = eye.map((q, w) => floor(q + D1[w] * (t + .02))), m = MATS[vox[(e[2] * W + e[0]) * H + e[1]]]?.name || 'cut', b = `${m} ${lockOf(e)}`; why[b] = (why[b] || 0) + 1; } hid = max(hid, v); return hid > .99; }); sum += 1 - hid; } } return n ? sum / n : 1; };
const from = ROADS.findIndex(r => process.env.FROM && r.n.includes(process.env.FROM)), all = {}, worst = [];
if (process.argv[1].endsWith('hidden.mjs')) {
  for (const [i, r] of ROADS.entries()) {
    if (i < from || process.env.ROAD && !process.env.ROAD.split(',').some(n => r.n.includes(n))) continue; const l = curve(r.p, 1).filter(q => q[0] > 7 && q[1] > 7 && q[0] < W - 7 && q[1] < D - 7), out = [];
    for (const [name, back, tall] of [['up, computer', 0, 0], ['down, computer', 1, 0], ['up, phone', 0, 1], ['down, phone', 1, 1]]) for (const t of turn ? [-turn, 0, turn] : [0]) {
      let sum = 0, bad = 0, line = 0, n = 0, see = 0; for (let k = 0; k < l.length; k++) { const a = l[max(0, k - 4)], b = l[min(l.length - 1, k + 4)], yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) + back * PI + t, c = floor(l[k][1]) * W + floor(l[k][0]), [h, e] = hidden([l[k][0], gh[c], l[k][1]], yaw, tall); sum += h; if (h > .35) bad++; see += ahead(l, k, back, r.r, yaw, tall); if (e) line++; n++; if (h > .1) worst.push([h, r.n, name + (t ? ` ${t > 0 ? '+' : ''}${t}` : ''), l[k].map(v => +v.toFixed(0)).join('/')]); }
      const q = all[name + (t ? ' turned' : '')] ??= [0, 0, 0, 0, 0]; q[4] += see; q[0] += sum; q[1] += bad; q[2] += line; q[3] += n; if (!t) out.push(`${name.split(',')[0]}${tall ? ' phone' : ''} ${(sum / n * 100).toFixed(1)} %${bad ? ` (${bad} steps)` : ''}, line ${(line / n * 100).toFixed(0)} %, ahead ${(see / n * 100).toFixed(0)} %`);
    }
    if (out.length) console.log(r.n.padEnd(28), out.join(' | '));
  }
  if (process.env.WHY) console.log(Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 24).map(e => e.join(': ')).join(' | ')); let fail = 0; for (const [n, [s, b, l, c, e]] of Object.entries(all)) { const v = s / c * 100; if (v > limit && !n.includes('turned')) fail = 1; console.log(v > limit ? 'FAIL' : 'ok  ', n.padEnd(22), `${v.toFixed(1)} % of the walker is hidden, on ${b} of ${c} steps (${(b / c * 100).toFixed(1)} %) more than a third, line ${(l / c * 100).toFixed(1)} %, ${(e / c * 100).toFixed(0)} % of the way ahead is seen`); }
  if (process.env.WORST) for (const [h, ...q] of worst.sort((a, b) => b[0] - a[0]).slice(0, +process.env.WORST)) console.log('    ', (h * 100).toFixed(0) + ' %', ...q); process.exit(fail);
}
