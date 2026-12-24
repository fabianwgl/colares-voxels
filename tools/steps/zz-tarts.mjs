import { start, board } from './zz-aboard.mjs';
// Talks with the people who have something in front of them (stall, easel), in real time, with a picture every 2.2 s. WHO=name part, from four places in the car.
export const minutes = 6;
export default async io => { const { js, zz, shot, say } = io; await start(io); await board(io); const who = process.env.WHO || 'Piedade';
  say('there', await js(`return JSON.stringify(colares.ride.street.l.map(p => p.name))`));
  for (const [n, x, z, seat] of [['aisle', 0, 0, 0], ['seat', 1, 3, 1], ['back', 0, -7.9, 0], ['front', 0, 6, 0]]) {
    const ok = await js(`const { ride, S, g } = colares, T = g.actors.tram, c = S.car, p = ride.street.l.find(q => q.name.includes('${who}')); if (!p) return 'not in this ride'; colares.story.close(); for (const q of ride.riders.l) if (!q.job) { q.st = 'gone'; q.way = null; } ride.riders.shown = true; ride.riders.roam = 1e9; ride.riders.boss.z = ${z} > 0 ? -10.4 : 10.4; for (const q of ride.street.l) q.gone = q === p ? 0 : 1; Object.assign(p, { gone: 0, hi: 0, late: 0, bye: 0 }); const side = p.at.d > 0 ? -1 : 1; T.s = p.s - 52; T.v = 20; T.t = 0; T.done = false; T.pose(); c.reach = c.aim = null; c.lean = c.leanZ = 0; c.seat = null; c.x = ${x} * side; c.z = ${z}; if (${seat}) c.sit([side * 1.95, ${z}]); c.look = side * 1.2; c.tilt = -.04; return 'd ' + p.at.d`); say(n, ok); if (ok.startsWith('not')) return;
    for (let i = 0; i < 40 && !(await js(`return colares.ride.near?.name?.includes('${who}')`)); i++) await zz(60); await js(`colares.story.talk(colares.ride.street.l.find(q => q.name.includes('${who}')))`);
    for (let i = 0; i < 7; i++) { await zz(2000); if (!(await js('return !!colares.story.view'))) break; await shot(n + i); } } };
