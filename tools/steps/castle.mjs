// Pictures of the way to the castle (?dev&castle) from a free camera at the height of a walking person: VIEWS=church,steps picks some, VIEW='{"name": [[eye], [target], field of view]}' takes others, U=0 to 1 is the time of the day.
// Every picture waits until the bounce light has been counted eight times. FILL=.6 tries another light from the sky in the shade.
// `walk` stands the player at places on the way instead, with the camera of the game: WALK=1.
export const query = '?dev&castle';
export const minutes = 8, view = { size: '1280x720' };
const V = {
  arrive: [[13, 54.5, 100], [30, 57, 82], .95], street: [[30, 58.5, 82], [52, 60, 64], .95], church: [[63, 62.6, 67.4], [68.5, 74, 56], 1.25], churchfar: [[97, 67.4, 67], [66, 72, 57], 1], down: [[106, 69.8, 69.4], [40, 62, 62], .8], side: [[110, 67, 40], [84, 74, 30], 1.05], yard: [[112, 67, 52], [92, 68, 16], .95],
  corner: [[122, 77.5, 79], [131, 78, 90], .95], ramp: [[122, 78, 84], [100, 86, 108], .9], miguel: [[88, 93.5, 121], [85.5, 98, 142], .95], steps: [[85, 95, 128], [85, 99, 150], .9], path: [[84, 107.5, 160], [66, 109, 175], .95], gate: [[72, 112.5, 174], [56, 114, 174], .9], after: [[50, 117, 175], [36, 118, 186], .95], tree: [[48, 127, 197.5], [68, 129, 200.5], .9], trindade: [[136, 78, 81], [160, 77, 78], .9], north: [[42, 62, 70], [0, 40, 40], .9],
  // upright, from where the photos were taken: VIEWS=photo --size 900x1200
  photofront: [[67, 63.8, 71.4], [67.4, 77.5, 56], 1.36], photodown: [[107, 72.4, 70.6], [70, 71.5, 60], 1.05], photostairs: [[80.6, 94.8, 121.5], [83.4, 98.5, 146], 1.2],
  photoyard: [[112.6, 66.6, 50], [95, 69.5, 18], .95], photoside: [[113, 66.8, 33], [84, 75, 35], 1.15],
  castle: [[120, 330, 250], [250, 285, 480], .9], fromroad: [[285, 232, 372], [262, 262, 430], 1.1], square: [[222, 255, 480], [240, 262, 560], 1.1],
  above: [[-20, 190, 190], [80, 80, 90], .8], hill: [[-160, 170, -60], [230, 170, 330], .8],
};
if (process.env.VIEW) { for (const k in V) delete V[k]; Object.assign(V, JSON.parse(process.env.VIEW)); }
export default async ({ js, shot, zz, say }) => {
  if (process.env.WALK) { await js("document.getElementById('go').click()"); await zz(4000); for (const [n, x, y, z, yaw] of [['arrive', 22, 51, 90, 2.4], ['church', 70, 60, 66, 3], ['corner', 122, 71, 78, 1.2], ['steps', 85, 90, 129, 0], ['gate', 70, 108, 174, -1.57]]) { await js(`colares.move(${x}, ${y}, ${z}, ${yaw})`); await zz(2600); await shot('walk-' + n); say(n, await js('return JSON.stringify(colares.g.pl.p.map(v => +v.toFixed(1)))')); } return; }
  await js("document.getElementById('go').click(); colares.g.cam.fly = null; window.requestAnimationFrame = () => 0; const st = document.createElement('style'); st.textContent = '#hud, #goal, #dev, #place, #say, #think, #acts, #talk, nav { display: none !important }'; document.head.append(st); const { mat } = await import('./js/gpu.js'), raw = colares.gpu.render; window.V = null; colares.gpu.render = s => { const [e, t, fy] = window.V, d = t.map((v, i) => v - e[i]), l = Math.hypot(...d), dir = d.map(v => v / l); raw({ ...s, trace: 1, scale: 1, eye: e, fy, vp: mat.mul(mat.persp(fy, s.w / s.h, .35), mat.look(e, dir)), dir, see: 0, fill: window.F ?? s.fill }); }; window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1/60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } }");
  if (process.env.U) await js(`colares.town.u = ${+process.env.U}; colares.town.long = 1e9`); const only = process.env.VIEWS?.split(','); let first = true; if (process.env.FILL) await js(`window.F = ${+process.env.FILL}`); await js('while (colares.gpu.gi.iter < 8) { colares.gpu.giStep(16384, 16); await colares.gpu.dev.queue.onSubmittedWorkDone(); }');
  for (const k in V) { if (only ? !only.includes(k) && !(only[0] === 'photo' && k.startsWith('photo')) : k.startsWith('photo')) continue; await js(`window.V = ${JSON.stringify(V[k])}; await run(${first ? 170 : 60})`); first = false; await shot(k + (process.env.U ? '-evening' : '')); }
};
