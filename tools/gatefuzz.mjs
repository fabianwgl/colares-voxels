// Without a browser: random runners and jumpers at the three ends of the streets (site/js/atlas.js). node tools/gatefuzz.mjs [walkers] [places, such as castle,pena]
// Closed: does anybody get past the line of a gate, at any place beside it? Open: who walks straight out beside the middle of the street and ends at the invisible edge of the box without getting into the next place?
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site', 'js'), { PLACES, PASSAGES, exits, past } = await import(dir + '/atlas.js'), { Player, stampProps } = await import(dir + '/player.js'), ALL = Object.keys(PASSAGES), N = +(process.argv[2] || 400);
const build = (n, open) => { const g = PLACES[n].make({ open }); let r; while (!(r = g.next()).done); stampProps(r.value); return r.value; }; let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const n of process.argv[3]?.split(',') || ['sintra', 'hill']) for (const shut of n !== 'hill' ? [1, 0] : [0]) {
  const w = build(n, shut ? [] : ALL);
  for (const e of exits(n, ALL)) {
    const [u, v] = e.out, pos = q => { const a = q.p[0] - e.x, b = q.p[2] - e.z; return [a * u + b * v, a * v - b * u, q.p[1] - e.from[1]]; };
    if (shut) { let over = [], high = -99; for (let k = 0; k < N; k++) { const q = new Player(w, ...e.from.slice(0, 3)), i = { x: 0, z: 0, run: true, jump: false }; let a = 0; for (let t = 0; t < 60 * 20; t++) { if (t % 20 === 0) a = Math.atan2(u, v) + (R() - .5) * (R() < .3 ? 6 : 2.6); i.x = Math.sin(a); i.z = Math.cos(a); i.jump = R() < .06; q.update(1 / 60, i, 0); const [o, s, h] = pos(q); high = Math.max(high, h); if (o > .9 && Math.abs(s) < 60) { over.push([o, s, h].map(c => +c.toFixed(1))); break; } } }
      console.log(over.length ? 'OVER' : 'ok  ', n, e.name, `closed: ${over.length} of ${N} random runners past the line (20 s each), highest climb ${high.toFixed(1)}`, JSON.stringify(over.slice(0, 5))); continue; }
    const l = []; for (let s = -e.half - 14; s <= e.half + 14; s++) { const x = e.x - u * 14 + v * s, z = e.z - v * 14 - u * s; let y = w.gh[(z | 0) * w.W + (x | 0)]; const q = new Player(w, x, y, z); while (q.hit(...q.p) && q.p[1] < y + 8) q.p[1]++; if (q.hit(...q.p)) { l.push(`${s}:-`); continue; } let r = ''; for (let t = 0; t < 60 * 5 && !r; t++) { q.update(1 / 60, { x: u, z: v, run: false, jump: false }, 0); const d = past(e, q.p[0], q.p[2]); if (d > -3 && d < 9) r = 'in'; } if (!r) r = pos(q)[0] > 0 ? 'EDGE' : `stops at ${pos(q)[0].toFixed(0)}`; l.push(`${s}:${r}`); }
    console.log(n, e.name, `open, half ${e.half}, offset from the middle:`, l.join(' '));
  }
}
