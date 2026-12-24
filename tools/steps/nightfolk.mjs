// Everybody beside the line at night, one after the other, from the platform of the tram: pictures of them waiting (1), close (2) and waving with their lantern (3), and what they do, say and answer. ONLY=ze,paulo picks some, DAY=1 shows them by day.
// Then the night begins while somebody is in sight: nothing about them may change before the player looks away.
export const minutes = 12;
export const inject = `() => { const raw = window.matchMedia.bind(window); window.matchMedia = q => /pointer: coarse/.test(q) && navigator.maxTouchPoints > 0 ? Object.defineProperty(raw(q), 'matches', { value: true }) : raw(q); }`;
export default async ({ js, zz, shot, say }) => {
  const day = +(process.env.DAY || 3), bad = [], check = (ok, t) => { say((ok ? 'ok     ' : 'WRONG  ') + t); if (!ok) bad.push(t); }, till = async (e, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await js(`return !!(${e})`)) return; await zz(60); } throw new Error('never came: ' + e); };
  say(await js("return colares.land.small ? 'phone version' : 'computer version'")); await js("document.getElementById('go').click()"); await zz(400); await js("document.getElementById('skip').click()"); await zz(300);
  await js(`colares.S.day = ${day}; colares.S.k = 1; colares.move(468, 86, 358, 3); colares.story.step = 6; const T = colares.g.actors.tram; T.call(); T.s = T.k.stop + 60; T.v = 20; T.st = 'in'`); await till('colares.g.actors.tram.here'); await js("const T = colares.g.actors.tram, d = T.door(); colares.move(d[0], 86, 358, 3)"); await zz(500);
  await js("document.getElementById('act').click(); colares.story.view[0]()"); await till("colares.ride.phase === 'in'");
  // the frames are driven by the step from here on, and the tram stands beside whoever is looked at
  await js(`Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); const { ride, S, g } = colares, T = g.actors.tram, pose = ride.pose.bind(ride); ride.riders.shown = true; window.close2 = 0; window.away = 0;
    ride.pose = a => { const p = pose(a), w = window.who; if (!window.close2 || !w) return p; const d = [w.x - p.eye[0], w.y + 3.3 - p.eye[1], w.z - p.eye[2]], l = Math.hypot(...d), dir = d.map(v => v / l); return { ...p, dir, up: [0, 1, 0], yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(dir[1]), fy: 10.5 / l }; };
    window.run = n => { const w = window.who, c = S.car; for (let i = 0; i < n; i++) { T.s = w.at.i - window.back; T.v = 0; T.t = 0; T.done = false; T.pose(); c.seat = null; c.up = 0; c.x = Math.sign(w.at.d) * 1.6; c.z = -7.9; c.tilt = -.05; const a = Math.atan2(w.side - c.x, w.along); c.look = i || n > 1 ? (window.away ? a + Math.PI * .8 : a) : c.look; for (const r of ride.riders.l) { r.near = 0; } colares.step(1 / 60); } };
    window.put = (id, back) => { const { street, team } = ride, f = street.l.find(p => p.id === id).f, w = street.l.find(p => p.id === id), a = colares.land.at.stands.find(q => q.who === street.l.indexOf(w)); if (!a) return 0; street.fill({ riders: team.riders, out: [{ f, n: a.n }, ...team.out.filter(o => o.f !== f)] }); for (const p of street.l) if (p !== w) p.st = 'off'; window.who = w; window.back = back; T.s = a.i - back; T.pose(); colares.land.aim?.(T.s); return 1; };`);
  const ids = (process.env.ONLY || await js("return colares.ride.street.l.map(p => p.id).join()")).split(','); let k = 0;
  for (const id of ids) {
    if (!await js(`return put('${id}', 18)`)) { check(false, id + ' has no place'); continue; } await till('(run(2), colares.land.ready(colares.g.actors.tram.s))', 30000); await js('run(8); who.gone = 1; who.wave = 0; who.hi = 1'); const n = String(++k).padStart(2, '0');
    const q = await js(`run(70); return { name: who.name, st: who.st, act: who.act, was: who.f.act, lamp: who.lamp || '', does: who.does, tonight: who.tonight, side: +who.side.toFixed(1), along: +who.along.toFixed(1) }`); say(`${q.name}: ${q.st}, ${q.act}${q.lamp ? ', lantern ' + q.lamp : ''} | ${q.does} | ${q.tonight.join(' / ')}`);
    if (day === 3) check(q.st === 'home' || !['hoe', 'can', 'easel', 'letter', 'wave', 'basket'].includes(q.act), q.name + ' does nothing of the day'); else check(q.act === q.was && !q.lamp, q.name + ' as always'); if (q.st === 'home') continue;
    await js('window.close2 = 0; run(30)'); await shot(`${n}-${id}-1`); await js('window.close2 = 1; run(2)'); await shot(`${n}-${id}-2`); await js('who.wave = 3; run(26)'); await shot(`${n}-${id}-3`); await js('window.close2 = 0');
  }
  if (!process.env.ONLY && day === 3) for (const id of ['custodio', 'mariana', 'bia', 'paulo']) {
    await js("colares.S.day = 1; colares.S.k = 1"); await js(`put('${id}', 18)`); await till('(run(2), colares.land.ready(colares.g.actors.tram.s))', 30000); const st = () => js("return [who.st, who.act, who.lamp || ''].join(' ')"), a = await js("run(60); return [who.st, who.act, who.lamp || ''].join(' ')"); await shot(`fall-${id}-1day`);
    await js('colares.S.day = 3; colares.S.k = 0'); let same = true; for (let i = 0; i < 12; i++) { await js('run(30)'); same &&= await st() === a; } await shot(`fall-${id}-2night`); check(same, `${id} in sight at nightfall: stays "${a}" for 6 seconds, and says "${await js('return who.does')}"`);
    await js('window.away = 1; run(40); window.away = 0; run(40)'); const b = await st(); check(b !== a, `${id} after a look to the other side: "${b}"`); await shot(`fall-${id}-3later`);
  }
  if (bad.length) throw new Error('nightfolk failed: ' + bad.join(' | '));
};
