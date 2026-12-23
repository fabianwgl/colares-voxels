// The top bar on eight screen sizes: where every control sits, and a picture of each.
export const view = { size: '390x844', dpr: 2, touch: true };
export default async ({ js, cmd, zz, shot, say, size }) => {
  await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(700);
  for (const [w, h] of [[320, 640], [360, 740], [390, 844], [430, 932], [667, 375], [740, 360], [844, 390], [1280, 720]]) {
    await size(w, h, 2, w < 1000); await zz(700);
    for (const st of ['a', 'b']) { await js(st === 'a' ? "document.getElementById('bookN').textContent = ''" : "document.getElementById('bookN').textContent = '12'; document.getElementById('countText').textContent = '11 / 12'"); await zz(120);
      console.log(w + 'x' + h, st, await js("const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round).join(','); }, n = [...document.querySelectorAll('#hud nav button')].filter(b => b.offsetWidth); return JSON.stringify({ count: r(document.getElementById('count')), nav: n.map(r), goal: r(document.getElementById('goal')), dev: r(document.getElementById('dev')), count2: document.getElementById('countText').getClientRects().length, rows: new Set(n.map(b => Math.round(b.getBoundingClientRect().top))).size, over: document.documentElement.scrollWidth - innerWidth })")); }
    await shot('w' + w);
  }
};
