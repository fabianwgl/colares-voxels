// From the village into Sintra without a reload, then a reload in Sintra, then the way back: times, memory and what the save says.
export const query = '?sintra=ride';
export const minutes = 8;
export default async ({ js, cmd, zz, shot, say, site }) => {
  const heap = async l => { await cmd('HeapProfiler.enable'); await cmd('HeapProfiler.collectGarbage'); const m = (await cmd('Runtime.getHeapUsage')).result; say(l, 'memory in MB', Math.round((m.usedSize + (m.backingStorageSize || 0)) / 1e6)); };
  const up = async () => { for (let i = 0; i < 300; i++) { await zz(300); if (await js("return !!window.colares && !document.body.classList.contains('loading')").catch(() => 0)) return; } throw new Error('did not start'); };
  await js("colares.story.step = 7; colares.story.seen = true; for (const k of ['sol', 'comboio']) colares.story.known.add(k); document.getElementById('go').click()"); await zz(1500); await heap('village');
  const t = await js("const t = performance.now(); let worst = 0, last = t; const id = setInterval(() => { const n = performance.now(); worst = Math.max(worst, n - last); last = n; }, 10); await colares.cross(); clearInterval(id); return [Math.round(performance.now() - t), Math.round(worst)]"); say('crossing took', t[0], 'ms, longest pause of the page', t[1], 'ms'); await zz(1500); await heap('Sintra'); await shot('arrived');
  say('save', await js("const s = JSON.parse(localStorage.getItem('colares-voxels-1')); return JSON.stringify({ ...s, story: { ...s.story, heard: 0 } })"));
  await js("colares.move(150, 92, 410, 1); colares.town.u = .3"); await zz(600); await cmd('Page.navigate', { url: site }); await zz(500); await up(); say('after a reload', await js("return JSON.stringify([!!colares.town, colares.town?.u, colares.state().town.pos, [...colares.story.known]])")); await heap('Sintra, started directly');
  await js("document.getElementById('go').click(); colares.town.home()"); await zz(1500); await up(); say('back home', await js("return JSON.stringify([!!colares.town, colares.state().pos, colares.state().town, [...colares.story.known], colares.story.step])")); await shot('home');
};
