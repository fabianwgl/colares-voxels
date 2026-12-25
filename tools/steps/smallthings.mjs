// Small things in the village that once went wrong: the text about the first can has to stay long enough to be read, the name of the pool still comes, and the question at the door of the tram stays open when somebody is there the moment it stops.
export const minutes = 4, query = '?dev';
export default async ({ js, cmd, zz, shot, say }) => {
  const bad = [], check = (ok, ...t) => { say(ok ? 'ok  ' : 'FAIL', ...t); if (!ok) bad.push(t.join(' ')); }, key = (type, code, k) => cmd('Input.dispatchKeyEvent', { type, code, key: k, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
  const till = async (e, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await js(`return !!(${e})`)) return Date.now() - t || 1; await zz(30); } return 0; };
  say(await js("return colares.land.small ? 'phone version' : 'computer version'"));
  // what stands on the line for names, and for how long
  await js("window.__L = []; const p = document.getElementById('place'); let was = ''; setInterval(() => { const on = p.classList.contains('on'), t = on ? p.firstElementChild.textContent : ''; if (t !== was) { __L.push([t, performance.now()]); was = t; } }, 16)");
  await js("document.getElementById('go').click()"); await zz(400); await js("document.getElementById('skip')?.click(); colares.g.cam.fly = null; colares.story.seen = true"); await zz(300);
  for (const [n, from] of [['walking', [259.5, 25, 434.5, -2.08]], ['already in the pool area', [247, 25, 428, 1.05]]]) {
    await js(`const P = colares.story.purse, A = colares.g.actors; P.read({}); colares.story.lay?.(); document.getElementById('place').classList.remove('on'); colares.S.place = ''; colares.S.placeT = .4; colares.move(${from}); __L.length = 0`); await zz(n === 'walking' ? 100 : 2200); await js('__L.push(["go", performance.now()])');
    const e = await js("const e = colares.g.actors.empties.l.find(e => Math.hypot(e.x - 251.5, e.z - 430.5) < 3); return e && [e.x, e.y, e.z]"); if (!e) { check(false, n, 'no can there'); continue; }
    await js(`colares.g.cam.yaw = Math.PI - Math.atan2(${e[0]} - ${from[0]}, ${e[2]} - ${from[2]})`); await key('keyDown', 'KeyW', 'w'); const got = await till("colares.story.purse.bag.length === 1", 6000); await key('keyUp', 'KeyW', 'w'); await zz(900); await shot('first-can-' + n.split(' ')[0]); await zz(7000);
    const l = await js('__L.push(["end", performance.now()]); return __L'), i = l.findIndex(q => /^An empty/.test(q[0])), stay = i < 0 ? 0 : l[i + 1][1] - l[i][1]; check(got && stay > 4000, n, `text about the can stays ${Math.round(stay)} ms`, l.map(q => q[0] || '-').join(' > ')); check(l.some(q => /Piscina/.test(q[0])), n, 'the name of the pool comes too');
  }
  // at the door the moment the tram stops
  await js("const S = colares.story, T = colares.g.actors.tram; S.step = 6; S.goal(); T.call(); T.st = 'in'; T.dir = -1; T.s = T.k.stop + 40; T.v = 12"); if (!await till('colares.g.actors.tram.here')) check(false, 'the tram did not come');
  await js("const d = colares.g.actors.tram.door(); window.__D = d; colares.move(d[0], d[1], d[2] - 1, 0)"); const there = await till("/Climb/.test(document.getElementById('act').textContent) && !document.getElementById('act').hidden", 3000); check(there, 'the sign is there after', there, 'ms'); await js('colares.story.use()'); await zz(300);
  let open = 0; for (let i = 0; i < 25; i++) { if (await js("return !document.getElementById('talk').hidden")) open++; await zz(200); } await shot('door'); check(open === 25, 'the question stayed open for five seconds', `${open} of 25`); const d = await js('const d = colares.g.actors.tram.door(); return Math.hypot(d[0] - __D[0], d[2] - __D[2])'); check(d < .5, 'the door did not move', d.toFixed(2));
  if (bad.length) throw new Error('wrong: ' + bad.join('; ')); say('all right');
};
