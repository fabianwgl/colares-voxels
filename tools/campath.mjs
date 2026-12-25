// Without a browser: does another version of cam.js show the same picture as before? One walker with a fixed series of keys goes through every place, both cameras follow, and every frame is compared: eye, direction and lens.
// node tools/campath.mjs <site folder of the old version> [places, village for the first one]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const me = fileURLToPath(import.meta.url), old = process.argv[2], ask = process.argv.slice(3);
if (!old || !fs.existsSync(path.join(old, 'js/cam.js'))) { console.log('Call it like this: node tools/campath.mjs <site folder of the old version> [places]. The folder needs js/cam.js in it.'); process.exit(2); }
if (!process.env.ONE) { let bad = 0; for (const n of ask.length ? ask : ['village', 'sintra', 'estefania', 'castle']) bad |= spawnSync(process.execPath, [me, old, n], { stdio: 'inherit', env: { ...process.env, ONE: '1' } }).status; process.exit(bad); }
const { w, Player, START, NAME } = await import('./place.mjs'), A = (await import(path.resolve(old, 'js/cam.js'))).Camera, B = (await import(path.join(path.dirname(me), '..', 'site/js/cam.js'))).Camera;
let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, pl = new Player(w, ...START.slice(0, 3)), a = new A(w), b = new B(w), inp = { x: 0, z: 0, m: 0, run: 0, jump: false }; pl.yaw = START[3] || 0; let worst = 0, frames = 0, who = null, dir = 0, last = START, turned = 0; for (const c of [a, b]) { c.yaw = Math.PI - pl.yaw; c.close(4); }
for (let f = 0; f < 36000; f++) {
  if (f % 90 === 0) { dir = R() * 6.283; inp.m = R() < .15 ? 0 : 1; inp.run = R() < .6; } inp.x = Math.sin(dir) * inp.m; inp.z = Math.cos(dir) * inp.m; inp.jump = R() < .01; pl.update(1 / 60, inp, 0);
  if (f % 1800 === 1799) { const p = [w.places?.[f / 1800 % w.places.length | 0], 0][0]; if (p?.x !== undefined) { const y = w.top[(p.z | 0) * w.W + (p.x | 0)] + 1; pl.p = [p.x + .5, y, p.z + .5]; pl.vy = y; } }
  if (f % 700 === 300) who = { x: pl.p[0] + 5, y: pl.p[1], z: pl.p[2] + 3 }; if (f % 700 === 480) who = null; const look = R() < .02 ? [(R() - .5) * .6, (R() - .5) * .3] : null, zoom = R() < .004 ? .7 + R() * .7 : 0, aspect = f % 9000 < 4500 ? 16 / 9 : .46, close = R() < .001;
  const o = [a, b].map(c => { if (look) c.look(...look); if (zoom) c.zoom(zoom); if (close) c.close(2); return c.apply(1 / 60, c.follow(1 / 60, pl, inp, aspect, false, who)); }), d = Math.max(...o[0].eye.map((v, i) => Math.abs(v - o[1].eye[i])), Math.abs(o[0].yaw - o[1].yaw), Math.abs(o[0].pitch - o[1].pitch), Math.abs(o[0].fy - o[1].fy)); if (!(d <= worst)) worst = d; frames++;
}
console.log(worst === 0 ? 'ok  ' : 'FAIL', (NAME || 'village').padEnd(10), `${frames} frames, largest difference ${worst}`); process.exit(worst === 0 ? 0 : 1);
