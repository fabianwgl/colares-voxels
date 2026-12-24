// The last seconds of the chapter in Sintra: getting on the train through each of the four doors, by day and in the evening. Pictures of every moment. With --size 390x844 --touch it is a phone.
export const query = '?sintra', minutes = 6;
export default async ({ js, shot, say }) => {
  await js("document.getElementById('go').click(); colares.g.cam.fly = null; window.requestAnimationFrame = () => 0; window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1 / 60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } }; for (const k of ['comboio', 'estação']) { colares.story.heard.add(k); colares.story.known.add(k); } colares.story.heard.add('pôr do sol'); colares.town.told = true; await run(200)");
  say('goal:', await js("return document.getElementById('goal').textContent"));
  for (const [n, u, x, z] of [['day', .1, 186, 62], ['far', .5, 181, 25], ['near', 1.02, 186, 98], ['mid', .8, 180, 54]]) {
    await js(`const T = colares.town; colares.S.mode = 'play'; if (!document.getElementById('sheet').hidden) { [...document.querySelectorAll('#sheetBody button')].at(-1).click(); /* another afternoon: closing the page would go home, and that loads the game again */ await new Promise(r => setTimeout(r, 900)); await run(20); } T.again(); T.u = ${u}; colares.move(${x}, 69, ${z}, 1.57); T.face = 1.57; colares.g.cam.hold = 0; await run(90)`); await shot(n + '0'); const a = await js("return document.getElementById('act').lastElementChild.textContent"); await js("document.getElementById('act').click()"); let t = 0;
    for (const s of [.8, 1.6, 2.4, 3.4, 5, 7, 9, 11, 14]) { await js(`await run(${Math.round((s - t) * 60)})`); t = s; await shot(`${n}-${s}`); } if (a !== 'Get on the train') throw new Error(n + ': the button says ' + a); say(n, a, await js('const T = colares.town; return JSON.stringify({ u: +T.u.toFixed(2), go: T.train.go, off: Math.round(T.train.off), away: +T.away.toFixed(1), walker: !!T.walker })'));
    await js('await run(500)'); say('  page:', await js("return document.getElementById('sheet').hidden ? 'none' : document.getElementById('sheetTitle').textContent"));
  }
};
