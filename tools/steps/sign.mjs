// The talk with Sr. Alberto at the stop, reached from four sides: does a post stand in front of anybody?
export default async ({ js, zz, shot }) => {
  await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(500);
  for (const [i, [x, z]] of [[-5, 0], [4.5, -2], [0, -5], [-3.5, 3.5]].entries()) { await js(`colares.story.close(); const A = colares.g.actors, f = A.folk.find(f => /Alberto/.test(f.name)), y = A.floor(f.x + ${x}, f.z + ${z}, Math.round(f.y)) ?? f.y; colares.move(f.x + ${x}, y, f.z + ${z}, 0)`); await zz(2600); await js("document.getElementById('act').click()"); await zz(700); await shot('side' + i); }
};
