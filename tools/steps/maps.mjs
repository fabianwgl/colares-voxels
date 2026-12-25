// The two maps on foot in Sintra: the place itself, and everything around it, with the spot of the player on both. Pictures from the old town, Estefânia and the way to the castle; the sheet is scrolled down for the second one.
export const query = '?dev&sintra';
export const minutes = 5;
export default async ({ js, shot, say }) => {
  const zz = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (n, v, x = '') => { say(v ? 'ok  ' : 'FAIL', n, v ? '' : x); if (!v) bad++; };
  await js("document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(1500);
  for (const n of ['sintra', 'estefania', 'castle', 'regaleira', 'pena', 'seteais', 'monserrate']) {
    if (await js(`return colares.world.name !== '${n}'`)) { await js(`await colares.visit('${n}')`); await zz(1200); }
    await js("document.getElementById('bMap')?.click(); if (document.getElementById('sheet').hidden) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM' }))"); await zz(900); await shot(n + '-map');
    const r = await js(`const a = document.querySelector('.map.around'); if (!a) return null; a.scrollIntoView({ block: 'end' }); const R = a.getBoundingClientRect(), l = [...a.querySelectorAll('button span')].map(e => [e.textContent, e.getBoundingClientRect()]), hit = []; for (let i = 0; i < l.length; i++) for (let k = 0; k < i; k++) { const [p, q] = [l[i][1], l[k][1]]; if (p.left < q.right && p.right > q.left && p.top < q.bottom && p.bottom > q.top) hit.push(l[i][0] + ' on ' + l[k][0]); } return { names: l.map(e => e[0]), out: l.filter(e => e[1].left < R.left - 1 || e[1].right > R.right + 1).map(e => e[0]), hit, me: a.querySelector('.me')?.style.cssText, size: [R.width, R.height].map(Math.round) }`); await zz(300); await shot(n + '-around');
    ok(n + ': the second map is there, no name lies on another or outside', r && !r.out.length && !r.hit.length && r.me, JSON.stringify(r)); say(JSON.stringify(r)); await js("document.getElementById('shut').click()"); await zz(400);
  }
  if (bad) throw new Error(bad + ' failed');
};
