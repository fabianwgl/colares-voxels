// A save from an older version that lies just inside a wall: the game must put the player beside it, able to walk.
export const inject = () => { if (!localStorage.getItem('colares-voxels-1')) localStorage.setItem('colares-voxels-1', JSON.stringify({ pos: [134.2, 29, 305.8, 0], playing: true, day: 1 })); };
export default async ({ js, zz, shot, say }) => {
  await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(800); await shot('start');
  const at = () => js('const p = colares.g.pl; return { p: [...p.p], hit: p.hit(...p.p), saved: p.saved || 0 }'), a = await at(); let far = 0;
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) { await js(`colares.input.keys.add('${k}')`); await zz(1200); await js('colares.input.keys.clear()'); const b = await at(); far = Math.max(far, Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2])); }
  await shot('end'); const b = await at(); say(`start ${a.p.map(v => v.toFixed(2)).join('/')}, inside rock ${a.hit}, net used ${a.saved} | walked up to ${far.toFixed(1)} voxels away, net used ${b.saved}, inside rock ${b.hit}`);
  if (a.hit || b.hit || a.saved !== 1 || b.saved !== 1 || far < 4) throw new Error('the player is stuck in the rock');
};
