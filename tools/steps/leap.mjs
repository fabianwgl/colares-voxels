// The test menu: from the title and from the red signpost straight to Azenhas do Mar, the tram and Sintra, and on from each of them. Every jump has to start playing by itself.
export const query = '?dev';
export const minutes = 9;
export default async ({ js, zz, shot, say }) => {
  const bad = [], check = (ok, ...t) => { say(ok ? 'ok  ' : 'FAIL', ...t); if (!ok) bad.push(t.join(' ')); };
  const up = async () => { const t = Date.now(); await zz(900); while (Date.now() - t < 120000) { if (await js("return !!window.colares && !document.body.classList.contains('loading') && !document.querySelector('.leap:disabled')").catch(() => 0)) return Date.now() - t; await zz(300); } throw new Error('did not start again'); };
  const where = () => js("const c = colares; return { town: !!c.town, mode: c.S.mode, ride: c.town ? '' : c.ride.phase, words: c.story.known.size, at: c.g.pl.p.map(Math.round), search: location.search }");
  const till = async (e, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await js(`return !!(${e})`).catch(() => 0)) return true; await zz(200); } return false; };
  const want = { azenhas: "!colares.town && colares.S.mode === 'play'", tram: "!colares.town && colares.S.mode === 'ride' && colares.ride.phase === 'in'", sintra: "!!colares.town && colares.S.mode === 'play'" };
  const jump = async (to, menu) => { if (menu) { await js("document.getElementById('dev').click()"); await zz(300); await shot('menu-to-' + to); } await js(`document.querySelector('${menu ? '#sheetBody' : '#title'} .leap[data-to=${to}]').click()`); const ms = await up(), ok = await till(want[to]); await zz(2500); await shot('at-' + to + (menu ? '' : '-title')); check(ok, 'to', to, menu ? 'from the menu' : 'from the title', 'in', ms, 'ms', JSON.stringify(await where())); };
  await zz(600); await shot('title'); await js("colares.story.known.add('elétrico')");
  await jump('tram', false); await jump('sintra', true); await jump('tram', true); await jump('azenhas', true); await jump('sintra', true); await jump('azenhas', true);
  check((await where()).words >= 1, 'the words are still there'); check((await where()).search === '?dev', 'the address keeps ?dev');
  if (bad.length) throw new Error(bad.join(' / '));
};
