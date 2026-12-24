// The coast beside the village, where the detailed rock ends. First from the player's own camera at six places and five zooms, then all the way round, then from a free camera.
// PART=zoom,round,free picks parts, TIME=0 to 3 is morning, afternoon, sunset, night, ZOOMS and VIEWS pick some.
export const minutes = 9;
const P = [['beach', 230, 19, 496, 2.6], ['beachend', 232, 17, 560, 1.6], ['beachend2', 226, 17, 580, 3.1], ['lookout', 236, 93, 622, 3.1], ['lookout2', 236, 93, 622, 2.4], ['path', 262, 94, 612, 2.8]];
const V = { north: [[70, 30, 60], [130, 48, -40], .9], northfar: [[-120, 70, 190], [170, 50, -120], .8], northtop: [[60, 190, 60], [150, 90, -40], .8], northback: [[40, 90, -190], [140, 60, 10], .8], southcoast: [[40, 34, 590], [190, 40, 690], .9], southfar: [[-60, 90, 420], [180, 40, 760], .8], southtop: [[110, 210, 600], [215, 60, 680], .8], southback: [[70, 90, 820], [200, 50, 650], .8], southsea: [[60, 22, 660], [190, 50, 660], .8], seam: [[150, 60, 640], [200, 60, 641], .8], az12: [[300, 118, 700], [190, 50, 900], .8] };
export default async ({ js, zz, shot, say }) => {
  const parts = (process.env.PART || 'zoom,round,free').split(','), pick = (l, e) => e ? l.filter(k => e.split(',').includes(String(k))) : l, day = +(process.env.TIME || 1);
  await js("document.getElementById('go').click()"); await zz(400); await js("document.getElementById('skip').click()"); await zz(300); await js(`colares.S.day = ${day}; colares.S.k = 1; colares.g.cam.fly = null; colares.story.quiet = -1e9; const st = document.createElement('style'); st.textContent = '#dev, #place { display: none !important }'; document.head.append(st)`);
  const stand = ([, x, y, z], yaw, w) => js(`const o = colares.world, X = ${x}, Z = ${z}, t = o.top[Z * o.W + X]; colares.move(X, (Math.abs(t - ${y}) < 8 ? t : ${y}) + 1, Z, ${yaw}); colares.g.cam.want = ${w}`);
  if (parts.includes('zoom')) for (const p of P) for (const w of pick([58, 92, 130, 170, 240], process.env.ZOOMS)) { await stand(p, p[4], w); await zz(1500); await shot(`${p[0]}-${w}`); }
  if (parts.includes('round')) for (const p of [P[0], P[3]]) for (const w of [92, 240]) for (let a = 0; a < 8; a++) { await stand(p, a * Math.PI / 4, w); await zz(1300); await shot(`round-${p[0]}-${w}-${a}`); }
  if (parts.includes('free')) {
    await js("window.requestAnimationFrame = () => 0; const st = document.createElement('style'); st.textContent = '#ui, #hud, .bar, #goal, #say, #think, #acts, #talk, header, nav { display: none !important }'; document.head.append(st); const { mat } = await import('./js/gpu.js'), raw = colares.gpu.render; colares.gpu.render = s => { const [e, t, fy] = window.V, d = t.map((v, i) => v - e[i]), l = Math.hypot(...d), dir = d.map(v => v / l); raw({ ...s, trace: 1, scale: 1, eye: e, fy, vp: mat.mul(mat.persp(fy, s.w / s.h, .35), mat.look(e, dir)), dir, see: 0 }); }; window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1/60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } }");
    let first = true; for (const k of pick(Object.keys(V), process.env.VIEWS)) { await js(`window.V = ${JSON.stringify(V[k])}; colares.move(${V[k][1][0]}, 60, ${Math.min(630, Math.max(10, V[k][1][2]))}, 0); await run(${first ? 150 : 70})`); first = false; await shot(k); }
  }
  say('time', day, 'pictures taken');
};
