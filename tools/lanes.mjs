// Without a browser: walks along every street, stair and path in both directions, without jumping, on 13 parallel lines from edge to edge.
// First straight on, then steering around things like anybody would. Every line has to arrive, and on stairs the middle one straight on: the outer ones may touch the zigzag of a parapet. LANE=<part of a name> picks some, SITE=<folder> takes another version.
// `node tools/lanes.mjs sintra` does the same in Sintra, and with the word `estefania` there, up to the gates where the streets end.
import { w, ROADS, curve, Player, PLACE, GATES } from './place.mjs';
const H = Math.hypot, LINES = 13, only = process.env.LANE; let bad = 0;
const MORE = PLACE ? [] : [{ n: 'to the sand', p: [[254, 474, 17], [247, 479, 17], [236, 479, 18], [226, 484, 18]], r: 2.4, top: 'STEP' }]; // the way on from the end of a stair
const shut = q => GATES.some(([, x, z, r, half]) => { const a = q[0] - x, b = q[1] - z; return Math.abs(a * Math.cos(r) + b * Math.sin(r)) < half + 1 && Math.abs(b * Math.cos(r) - a * Math.sin(r)) < 4; }), parts = p => { const l = [[]]; for (const q of p) if (shut(q)) l.push([]); else l.at(-1).push(q); return l.filter(q => q.length > 9); }; // a gate ends the walk, and behind it another one starts
for (const lane of [...ROADS, ...MORE]) for (const mid of parts(curve(lane.p, 1).filter(q => q[0] > 6 && q[2] > 0 && q[0] < w.W - 6 && q[1] > 6 && q[1] < w.D - 6))) {
  if (only && !lane.n.includes(only)) continue; const out = []; let fail = false;
  for (const back of [false, true]) {
    const line = back ? [...mid].reverse() : mid, stops = new Map(); let ok = 0, n = 0, around = 0, middle = false; const stuck = [];
    for (let k = 0; k < LINES; k++) {
      const off = (k / (LINES - 1) * 2 - 1) * (lane.r - 1.1), p = line.map((q, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], l = H(dx, dz) || 1; return [q[0] - dz / l * off, q[1] + dx / l * off, q[2]]; });
      let y = Math.round(p[0][2]) - 1, pl = null; for (let u = 0; u < 3 && !pl; u++) { const t = new Player(w, p[0][0], y + u + .01, p[0][1]); if (!t.hit(...t.p)) pl = t; } if (!pl || w.lock[(p[0][1] | 0) * w.W + (p[0][0] | 0)] === 7) continue; n++; // house ground is not part of the street
      const passed = i => { const a = p[i - 1], b = p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = H(dx, dz) || 1, ux = pl.p[0] - p[i][0], uz = pl.p[2] - p[i][1]; return Math.abs(pl.p[1] - p[i][2]) < 3 && (ux * dx + uz * dz) / l > 0 && Math.abs(ux * dz - uz * dx) / l < lane.r; };
      const start = [...pl.p], walk = steer => {
        pl = new Player(w, ...start); let i = 0, best = 0, still = 0, side = 0, turn = 1, tries = 0; const inp = { x: 0, z: 0, run: false, jump: false };
        while (i < p.length - 2 && still < 90 * (steer ? 14 : 1)) { while (i < p.length - 2 && (H(p[i][0] - pl.p[0], p[i][1] - pl.p[2]) < 2.2 + (steer && tries ? 1.6 : 0) || (steer && tries && i > 0 && passed(i)))) i++; const j = Math.min(p.length - 1, i + (steer > 1 ? Math.min(16, tries >> 1) : 0)), dx = p[j][0] - pl.p[0], dz = p[j][1] - pl.p[2], l = H(dx, dz) || 1; if (side > 0) { side--; inp.x = (dx * .35 - dz * turn) / l; inp.z = (dz * .35 + dx * turn) / l; } else { inp.x = dx / l; inp.z = dz / l; } pl.update(1 / 60, inp, 0); const far = i - Math.min(1, H(p[i][0] - pl.p[0], p[i][1] - pl.p[2]) / 50); if (far > best + .02) { best = far; still = 0; } else if (++still % 30 === 0 && steer) { side = 12 + 9 * (tries >> 1); turn = tries++ % 2 ? -1 : 1; } }
        return i >= p.length - 2;
      };
      if (walk(0)) { ok++; around++; if (k === LINES >> 1) middle = true; } else { const s = pl.p.map(Math.round).join('/'); stops.set(s, (stops.get(s) || 0) + 1); if (walk(1) || walk(2)) around++; else stuck.push(pl.p.map(Math.round).join('/')); }
    }
    const fine = n && around === n && (lane.top !== 'STEP' || middle); if (!fine) { bad++; fail = true; } out.push(`${back ? 'back' : 'there'} ${ok}/${n}, steering ${around}/${n}${stuck.length ? ' BLOCKED at ' + stuck.slice(0, 3).join(', ') : ''}${stops.size ? ' stops at ' + [...stops].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s, c]) => `${s}${c > 1 ? ' x' + c : ''}`).join(', ') : ''}`);
  }
  console.log(fail ? 'FAIL' : 'ok  ', lane.n.padEnd(15), out.join(' | '));
}
process.exit(bad ? 1 : 0);
