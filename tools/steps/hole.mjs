// The see-through hole around the player, at places where a slope or a cliff stands between the camera and the player. AT=230,19,496,3.14 looks at another place, the last number is the way the player faces.
const P = { praia: [230.5, 19, 496.5, 3.14], praia2: [230.5, 19, 496.5, 2.2], pool: [230, 19, 456, 3.14], cliff: [262, 58, 372, 1.6], stop: [480, 86, 352, 2.4] };
export default async ({ js, zz, shot, say }) => {
  await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(500); if (process.env.TIME) await js(`colares.S.day = ${+process.env.TIME}; colares.S.k = 1`);
  const at = process.env.AT ? { at: process.env.AT.split(',').map(Number) } : P;
  for (const k in at) { await js(`colares.move(${at[k].join(', ')}); colares.g.cam.near = 0; colares.g.cam.hold = 0; colares.g.cam.snap = true`); await zz(3500); await shot(k); say(k, JSON.stringify(await js('const g = colares.g; return { p: g.pl.p, yaw: g.cam.yaw, eye: g.cam.eye }'))); }
};
