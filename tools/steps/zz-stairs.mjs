import { kit } from './zz-lib.mjs';
// Real keys on the stairs. Each case starts at the foot and holds the direction of the stairs for a while, like somebody who sees them and goes up.
export default async io => { const { js, zz, shot, say } = io, k = await kit(io); await js("document.getElementById('go').click()"); await zz(400); await js("document.getElementById('skip').click()"); await zz(300); await js("colares.g.cam.fly = null; colares.story.quiet = -999");
  const hold = async (n, pts, sec = 8) => { await js(`colares.move(${pts[0].join()}, 0); colares.g.cam.close(0)`); await zz(1600); let i = 1, still = 0, last = null; const t0 = Date.now(); while (Date.now() - t0 < sec * 1000 && i < pts.length) { const [p, yaw] = await js('return [colares.g.pl.p, colares.g.cam.yaw]'), dx = pts[i][0] - p[0], dz = pts[i][2] - p[2], d = Math.hypot(dx, dz); if (d < 2.2) { i++; continue; } const c = Math.cos(yaw), s = Math.sin(yaw), a = Math.round(Math.atan2((dx * c + dz * s) / d, (dx * s - dz * c) / d) / (Math.PI / 4)) * Math.PI / 4, kx = Math.round(Math.sin(a) * 1.2), ky = Math.round(Math.cos(a) * 1.2); for (const [b, code] of [[ky > 0, 'KeyW'], [ky < 0, 'KeyS'], [kx > 0, 'KeyD'], [kx < 0, 'KeyA']]) await (b ? k.down : k.up)(code); if (last && Math.hypot(p[0] - last[0], p[2] - last[2]) < .15) still++; else still = 0; last = p; if (still > 24) break; await zz(45); }
    const p = await js('return colares.g.pl.p.map(v => +v.toFixed(1))'); await shot(n); await k.release(); say(n, i >= pts.length ? 'arrived' : 'STOPPED', p.join(', '), ((Date.now() - t0) / 1000).toFixed(1) + ' s'); };
  await hold('east-stairs-up', [[318.5, 38, 398.5], [323.5, 39, 388.5], [327.5, 50, 372.5], [329.5, 64, 352.5], [328.5, 78, 329.5]], 14);
  await hold('ledge-stairs-up', [[250.5, 59, 353.5], [250.5, 63, 346.5], [250.5, 69, 338.5], [250.5, 79, 326.5]]);
  await hold('mill-stairs-up', [[244.5, 46, 377.5], [237.5, 49, 368.5], [237.5, 57, 358.5], [238.5, 63, 350.5]]);
  await hold('middle-lane-east', [[250.5, 60, 351.5], [262.5, 58, 353.5], [282.5, 57, 354.5], [300.5, 56, 357.5], [316.5, 57, 358.5], [328.5, 58, 360.5]], 12);
  await hold('beach-stairs-down', [[272.5, 25, 450.5], [262.5, 20, 463.5], [254.5, 17, 474.5], [246.5, 17, 482.5], [233, 18, 484]], 14);
  await zz(300); await shot('beach-stairs-end'); for (let i = 0; i < 6; i++) { await k.tap('Space', ' '); await zz(300); } say('after jumping', await js('return colares.g.pl.p.map(v => +v.toFixed(1)).join()'));
  await hold('beach-stairs-up', [[246.5, 17, 480.5], [254.5, 17, 474.5], [262.5, 20, 463.5], [272.5, 25, 450.5]], 9);
};
