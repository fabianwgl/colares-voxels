// The Volta machine and the empties in the village, as the game shows them: from the camera of the player and from close by, by day, at sunset and at night. Fails when one of them is missing, or when the walker can stand inside the machine.
// VIEWS=play,close picks views, DAYS=1,3 the times of day (0 to 3 is morning, afternoon, sunset, night). --touch --size 390x844 --dpr 3 for a phone. PLAIN=1 starts without the test link: then nothing of it may be there.
export const query = process.env.PLAIN ? '' : '?dev';
export const inject = `() => { const raw = window.matchMedia.bind(window); window.matchMedia = q => /pointer: coarse/.test(q) && (navigator.maxTouchPoints > 0 || innerWidth < 900) ? Object.defineProperty(raw(q), 'matches', { value: true }) : raw(q); }`;
// free camera: eye, what it looks at, opening angle
const CLOSE = { front: [[411.6, 86.4, 334], [410.5, 84, 322], .55], side: [[417.5, 87, 329], [410.6, 83.9, 322], .5], head: [[411.8, 86.2, 328.5], [410.9, 85.1, 322], .42], top: [[405, 92, 330], [410.5, 84, 322], .5] };
export default async ({ js, shot, say }) => {
  say(await js("return (colares.land.small ? 'phone version' : 'computer version') + ', test link ' + /dev/.test(location.search)"));
  await js(`colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null; window.requestAnimationFrame = () => 0; const { mat } = await import(new URL('js/gpu.js', document.baseURI)), raw = colares.gpu.render; window.V = null; colares.gpu.render = s => { if (!window.V) return raw(s); const [e, t, fy] = window.V, d = t.map((v, i) => v - e[i]), l = Math.hypot(...d), dir = d.map(v => v / l); raw({ ...s, trace: 1, scale: 1, eye: e, fy, vp: mat.mul(mat.persp(fy, s.w / s.h, .35), mat.look(e, dir)), dir, see: 0 }); };
    window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1 / 60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } }; window.at = (x, y, z, yaw, look) => { colares.move(x, y, z, yaw); const c = colares.g.cam; c.yaw = look; c.near = c.hold = 0; c.snap = true; }`);
  const n = await js("return [colares.world.props.filter(p => p.n === 'volta').length, colares.g.actors.empties.l.length, colares.world.lamps.length]"); say(`machines ${n[0]}, empties ${n[1]}, lamps ${n[2]}`);
  const plain = !!process.env.PLAIN; if (plain ? n[0] || n[1] : n[0] !== 1 || n[1] !== 10) throw new Error('wrong number of things');
  const only = process.env.VIEWS?.split(','), want = v => !only || only.some(o => v.startsWith(o)); let first = true;
  for (const day of (process.env.DAYS || '1,2,3').split(',').map(Number)) {
    await js(`colares.S.day = ${day}; colares.S.k = 1; window.V = null; at(414.6, 81, 326, Math.PI, .35); await run(${first ? 200 : 120})`); first = false; const D = ['morning', 'day', 'sunset', 'night'][day];
    if (want('play')) await shot('play-' + D); if (want('far')) { await js('colares.g.cam.want = 160; await run(60)'); await shot('far-' + D); await js('colares.g.cam.want = 92; await run(40)'); }
    for (const [k, v] of Object.entries(CLOSE)) if (want('close-' + k)) { await js(`window.V = ${JSON.stringify(v)}; await run(50)`); await shot(`close-${k}-${D}`); }
    if (want('empty') && !plain) for (let i = 0; i < 10; i++) { if (process.env.ONLY && !process.env.ONLY.split(',').includes(String(i + 1))) continue; const k = await js(`window.V = null; const e = colares.g.actors.empties.l[${i}], pl = colares.g.pl; let q = null; for (const [a, b] of [[0, 6], [6, 0], [-6, 0], [0, -6], [4, 4], [-4, 4], [4, -4], [-4, -4]]) { const y = colares.g.actors.floor(e.x + a, e.z + b, e.y); if (y !== null && Math.abs(y - e.y) < 2 && !pl.hit(e.x + a, y, e.z + b)) { q = [e.x + a, y, e.z + b]; break; } } at(...q, 0, ${i % 2 ? .6 : -.6}); await run(70); return e.k`); await shot(`empty-${String(i + 1).padStart(2, '0')}-${k}-${D}`); }
  }
};
