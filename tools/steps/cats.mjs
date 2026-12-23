// Face to face with a person, the odd things cats do, and four minutes of cats in the streets.
export default async ({ js, cmd, zz, shot, say, size }) => {
  await js("document.getElementById('go').click()"); await zz(5200);
  // face to face with the mill lady, seen after the camera has settled
  await js("const f = colares.g.actors.folk[5]; colares.move(f.x + 4.5, f.y, f.z + 3, 3.9)"); await zz(3800); await shot('1meet');
  say('meet', await js("const p = colares.g.pl, f = colares.g.actors.folk[5], w = a => Math.atan2(Math.sin(a), Math.cos(a)); return JSON.stringify({ heroOff: +w(Math.atan2(f.x + .5 - p.p[0], f.z + .5 - p.p[2]) - p.yaw).toFixed(2), folkOff: +w(Math.atan2(p.p[0] - f.x, p.p[2] - f.z) - f.yaw).toFixed(2), near: +colares.g.cam.near.toFixed(2) })"));
  // one curious cat, every odd thing it can do, close up
  await js("colares.move(262.5,79,326.5,-1.57); window.requestAnimationFrame = () => 0; const c = colares.g.cam; c.hold = 1e9; c.near = 1; const k = colares.g.actors.cats.l[0]; Object.assign(k, { x: 266, y: 79, z: 327, vis: 79, guest: 3 }); window.K = k; window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1/60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } };");
  for (const s of ['rub', 'flop', 'hop', 'zoom', 'loaf', 'stare']) { await js(`K.guest = 3; Object.assign(K, { x: 259.5, y: 79, z: 325 }); K.yaw = 1.2; K.a = 1; colares.g.actors.cats.set(K, '${s}', 9); await run(${s === 'zoom' ? 14 : 55});`); await shot('c-' + s); }
  // a long simulated walk through the streets: do cats jump, fall through or get stuck?
  say('walk', await js(`const A = colares.g.actors, C = A.cats, pl = colares.g.pl, st = {}; let jump = 0, inside = 0, frames = 0, guests = 0, was = 0, fled = 0; const last = C.l.map(c => [c.x, c.vis, c.z]); const W = colares.world, road = [[262,79,326],[240,79,326],[300,79,326],[340,78,324],[390,78,328],[440,81,343]];
    for (let i = 0; i < 60 * 240; i++) { const a = i / (60 * 240) * (road.length - 1), j = Math.floor(a), f = a - j; if (i % 600 < 400) { pl.p[0] = road[j][0] + (road[j + 1][0] - road[j][0]) * f; pl.p[2] = road[j][2] + (road[j + 1][2] - road[j][2]) * f; pl.p[1] = road[j][1]; pl.speed = 8; } else pl.speed = 0; A.ev.length = 0; C.update(1/60, pl, A.ev); frames++;
      C.l.forEach((c, k) => { st[c.st] = (st[c.st] || 0) + 1; const q = last[k], d = Math.hypot(c.x - q[0], c.z - q[2]); if (d > .7 || Math.abs(c.vis - q[1]) > 1) jump++; last[k] = [c.x, c.vis, c.z]; if (A.solid(c.x, c.y + .5, c.z)) inside++; }); const g = C.l.some(c => c.guest); if (g && !was) guests++; was = g; }
    for (const k in st) st[k] = +(st[k] / frames / C.l.length * 100).toFixed(1); return JSON.stringify({ cats: C.l.length, jump, inside, visits: guests, percent: st, errs: colares.gpu.errs })`));
};
