// The southern edge of the village from the beach and the lookout: from which zoom does the open slit show? DAY as usual.
export const minutes = 8;
export default async ({ js, zz, shot, say }) => {
  await js("document.getElementById('go').click()"); await zz(400); await js("document.getElementById('skip').click()"); await zz(300); await js(`colares.S.day = ${+(process.env.DAY || 1)}; colares.S.k = 1; colares.g.cam.fly = null; colares.story.quiet = -1e9; document.getElementById('dev').style.display = 'none'`);
  for (const [n, x, y, z, yaw] of [['beach', 230, 19, 496, 2.6], ['beachend', 232, 17, 560, 1.6], ['beachend2', 226, 17, 580, 3.1], ['lookout', 236, 93, 622, 3.1], ['lookout2', 236, 93, 622, 2.4], ['path', 262, 94, 612, 2.8]]) for (const w of [58, 92, 130, 170, 240]) {
    await js(`const o = colares.world, X = ${x}, Z = ${z}, t = o.top[Z * o.W + X]; colares.move(X, (Math.abs(t - ${y}) < 8 ? t : ${y}) + 1, Z, ${yaw}); colares.g.cam.want = ${w}`); await zz(1700); await shot(n + '-' + w); say(n, w, await js("const c = colares.g.cam; return colares.g.pl.p.map(v => +v.toFixed(1)).join('/') + ' eye ' + c.eye.map(Math.round).join('/') + ' yaw ' + c.yaw.toFixed(2)")); } };
