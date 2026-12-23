// Film, conversation, word and notebook on a phone.
export const view = { size: '390x844', dpr: 2, touch: true };
export default async ({ js, cmd, zz, shot, say, size }) => {
  await js("document.getElementById('go').click()"); await zz(400); await js("colares.film.next(); colares.film.next(); colares.film.t = 2.4"); await zz(500); await shot('0film'); await js("document.getElementById('skip').click()"); await zz(400);
  await js("const f = colares.g.actors.folk[0]; colares.move(f.x + 4, f.y, f.z + 3, 3.9)"); await zz(3000); await shot('1near'); await js("document.getElementById('act').click()"); await zz(900); await shot('2talk'); await js("[...document.querySelectorAll('#talk button')][1].click(); [...document.querySelectorAll('#talk button')][0].click()"); await zz(400); await shot('3pick'); await js("[...document.querySelectorAll('#talk button')][1].click()"); await zz(400); await shot('4word'); await js("colares.story.close(); colares.story.book()"); await zz(400); await shot('5book');
  say(await js("return JSON.stringify({ over: document.documentElement.scrollWidth - innerWidth, errs: colares.gpu.errs })"));
};
