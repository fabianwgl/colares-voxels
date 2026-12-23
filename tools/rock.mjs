// Without a browser: nobody stays inside solid rock, and the safety net in player.js never steps in during normal play.
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site', 'js'), { generate } = await import(dir + '/world.js'), { Player, stampProps } = await import(dir + '/player.js'), { Actors } = await import(dir + '/actors.js');
const g = generate(); let r; while (!(r = g.next()).done); const w = r.value; stampProps(w); let seed = 7, bad = 0; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, H = Math.hypot, N = +process.argv[2] || 3000;
const say = (n, t, ok) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n.padEnd(34), t); };
const start = () => { for (;;) { const x = 16 + R() * 480 | 0, z = 20 + R() * 600 | 0, y = Math.max(w.SEA, w.top[z * w.W + x] + 1), q = new Player(w, x + .5, y, z + .5); if (!q.hit(...q.p)) return q; } };
const walks = p => { for (let d = 0; d < 16; d++) { const q = new Player(w, ...p), i = { x: Math.sin(d * Math.PI / 8), z: Math.cos(d * Math.PI / 8), run: 0, jump: false }; for (let k = 0; k < 180; k++) { i.jump = k % 40 === 0; q.update(1 / 60, i, 0); } if (H(q.p[0] - p[0], q.p[2] - p[2]) > 4) return true; } return false; };
// Normal play: random keys, waves, uneven frames up to a quarter of a second, people who push, and pushes as hard as those of the tram.
const saves = []; let steps = 0, saved = 0, inside = 0;
for (let n = 0; n < N; n++) { const q = start(), i = { x: 0, z: 0, run: 0, jump: false }, crowd = { folk: [], free: null }; for (let f = 0; f < 240; f++) { if (f % 40 === 0) { const a = R() * 6.283, m = R() < .15 ? 0 : 1; i.x = Math.sin(a) * m; i.z = Math.cos(a) * m; i.run = R() < .5; if (n % 3 === 0) crowd.folk = [{ x: q.p[0] + i.x * 6, y: q.p[1], z: q.p[2] + i.z * 6, yaw: 0, path: 1 }]; } i.jump = R() < .04; q.update(R() < .05 ? R() * .25 : 1 / 60, i, Math.sin(f * .03) * .6); if (crowd.folk.length) Actors.prototype.apart.call(crowd, q); if (n % 3 === 1 && R() < .02) { q.move(0, (R() - .5) * 12); q.move(2, (R() - .5) * 12); } steps++; if (q.hit(...q.p)) inside++; } saved += q.saved || 0; saves.push([...q.safe], [...q.p]); }
say('normal play', `${N} runs, ${steps} frames: inside rock ${inside}, net used ${saved}`, !inside && !saved);
// Saves of older versions had two decimals.
let into = 0, far = 0, still = 0, stuck = 0; for (const s of saves) { const o = s.map(v => +v.toFixed(2)), q = new Player(w, ...o); if (!q.hit(...o)) continue; into++; const t = performance.now(); q.update(1 / 60, { x: 0, z: 0, run: 0, jump: false }, 0); if (q.hit(...q.p)) still++; if (H(q.p[0] - o[0], q.p[2] - o[2]) > .2) far++; if (!walks(q.p)) stuck++; }
say('old saves, rounded', `${saves.length} saves, ${into} inside a wall: still inside ${still}, cannot walk away ${stuck}, moved more than .2 voxels ${far}`, into && !still && !stuck);
// The place that was reported, and places deep inside.
const deep = [[134.2, 29, 305.8]]; while (deep.length < 200) { const x = 16 + R() * 480, z = 20 + R() * 600, y = 1 + R() * 120; if (new Player(w, x, y, z).hit(x, y, z)) deep.push([x, y, z]); } let left = 0, no = 0, ms = 0;
for (const p of deep) { const q = new Player(w, ...p), t = performance.now(); q.update(1 / 60, { x: 0, z: 0, run: 0, jump: false }, 0); ms = Math.max(ms, performance.now() - t); if (q.hit(...q.p)) left++; if (!walks(q.p)) no++; if (p === deep[0]) console.log('     reported place', p.join('/'), 'becomes', q.p.map(v => +v.toFixed(3)).join('/')); }
say('deep inside the rock', `${deep.length} places: still inside ${left}, cannot walk away ${no}, slowest rescue ${ms.toFixed(0)} ms`, !left && !no);
{ const q = start(), t = performance.now(); for (let k = 0; k < 1e6; k++) q.hit(...q.p); console.log(`     cost of the check: ${((performance.now() - t) / 1e3).toFixed(2)} microseconds, once per frame`); }
process.exit(bad ? 1 : 0);
