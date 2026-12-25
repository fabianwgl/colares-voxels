// Pictures of any places from the camera of the player, to look at with the eye. SPOTS='{"pond":[299.3,26,433.4,0],"stop":[482,86,354.5,3.1,58,"talk"]}': x, y, z, direction, distance of the camera (92), and what to do there: `talk` speaks to whoever stands close, `carry` leaves the game there and comes back with "Carry on".
// DAY=0 to 3, PLACE=estefania opens another place, TRACE=.6 OUT=.7 set the share of the rays and the size of the picture, as the game does on a slow device, SEEN=1 also counts how much of the player is hidden behind solid things.
export const query = '?dev' + (process.env.PLACE ? '&' + process.env.PLACE : ''), minutes = 8;
export const inject = `() => { const raw = window.matchMedia.bind(window); window.matchMedia = q => /pointer: coarse/.test(q) && navigator.maxTouchPoints > 0 && innerWidth < 1100 ? Object.defineProperty(raw(q), 'matches', { value: true }) : raw(q); }`;
export default async ({ js, cmd, zz, shot, say }) => {
  const spots = JSON.parse(process.env.SPOTS || '{"start":[259.5,25,434.5,-2.08]}'), up = async () => { for (let i = 0; i < 300; i++) { await zz(200); if (await js("return !!window.colares && !document.body.classList.contains('loading')").catch(() => 0)) return; } throw new Error('did not start'); };
  const go = () => js("document.getElementById('go').click()"), ready = async () => { await js("colares.story.seen = true"); await go(); await zz(500); await js("document.getElementById('skip')?.click(); colares.g.cam.fly = null"); await zz(200); };
  say(await js("return colares.land.small ? 'phone version' : 'computer version'")); await ready(); if (process.env.DAY) await js(`colares.S.day = ${+process.env.DAY}; colares.S.k = 1`);
  if (process.env.TRACE) await js(`const raw = colares.gpu.render; colares.gpu.render = s => raw({ ...s, trace: ${process.env.TRACE}, scale: ${process.env.OUT || 1} * s.scale / colares.pace.out })`);
  for (const [n, [x, y, z, yaw = 0, far = 92, act]] of Object.entries(spots)) {
    await js(`colares.S.mode = 'play'; colares.g.cam.fly = null; if (colares.story.view) colares.story.close(); colares.move(${x}, ${y}, ${z}, ${yaw}); const c = colares.g.cam; c.want = ${far}; c.near = 0; c.hold = 0`); await zz(2600);
    if (act === 'talk') { await js('colares.story.use()'); await zz(2600); }
    if (act === 'carry') { await js("dispatchEvent(new Event('pagehide')); colares.keep?.()"); await zz(300); await cmd('Page.reload'); await zz(600); await up(); await zz(600); await go(); await zz(5200); }
    const s = await js("const c = colares.g.cam, e = c.pose?.eye || c.eye, p = colares.g.pl, a = (e[1] - p.p[1] - 4) / Math.hypot(e[0] - p.p[0], e[2] - p.p[2]); return `camera ${Math.hypot(e[0] - p.p[0], e[1] - p.p[1] - 4, e[2] - p.p[2]).toFixed(1)} away, looks down ${(Math.atan(a) * 57.3).toFixed(0)} degrees, player at ${p.p.map(v => v.toFixed(1))}`"); say(n, s); await shot(n);
  }
};
