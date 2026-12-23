// Swimming in the sea, seen from the side.
export default async ({ js, cmd, zz, shot, say, size }) => {
  await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); 
  say(await js("const w = colares.world, W = w.W; let b = null, d = 99; for (let z = 380; z < 600; z += 2) for (let x = 60; x < 210; x += 2) { const i = z * W + x; if (w.seaOk[i] && w.top[i] < d) { d = w.top[i]; b = [x, z]; } } colares.move(b[0], w.SEA - 2, b[1], 1.57); window.W = setInterval(() => { const c = colares.g.cam; c.near = 1; c.hold = 9; c.yaw = Math.PI - colares.g.pl.yaw + 1.3; colares.input.keys.add('KeyD'); }, 30); return JSON.stringify([b, d, w.SEA])")); await zz(1600);
  for (let i = 0; i < 6; i++) { await shot('s' + i); await zz(60); } await js("clearInterval(window.W); colares.input.keys.clear()"); say(await js("return JSON.stringify({ water: colares.g.pl.water, p: colares.g.pl.p.map(Math.round), errs: colares.gpu.errs })"));
};
