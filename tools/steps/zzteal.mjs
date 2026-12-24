export const query = '?sintra', minutes = 5;
export default async ({ js, shot, say }) => {
  await js("document.getElementById('go').click(); colares.g.cam.fly = null; window.requestAnimationFrame = () => 0; window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1 / 60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } }; colares.town.told = true; await run(200)");
  const info = () => js("const c = colares.g.cam, e = c.pose.eye; const w = colares.world, m = w.vox[((e[2]|0)*w.W+(e[0]|0))*w.H+(e[1]|0)]; return JSON.stringify({ eye: e.map(v => +v.toFixed(2)), near: +c.near.toFixed(2), cur: +c.cur.toFixed(1), push: +c.push.toFixed(1), hit: c.hit(...e), tight: c.tight(...e), m, open: c.open })");
  await js("colares.move(186, 69, 62, 1.57); colares.town.face = 1.57; colares.g.cam.hold = 0; await run(30)");
  for (const n of [30, 60, 90, 150, 240, 400]) { await js(`await run(${n === 30 ? 1 : n - { 60: 30, 90: 60, 150: 90, 240: 150, 400: 240 }[n]})`); await shot('t' + n); say(n, await info()); }
  await js("colares.g.cam.pose = null; 0"); say(await js("return Object.keys(colares.world.fine || {}).join() + ' | ' + Object.keys(colares.world).join()"));
};
