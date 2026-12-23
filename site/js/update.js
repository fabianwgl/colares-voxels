// Tells the player when a newer version of the game is online. Publishing writes the version into index.html and version.json (tools/stamp.mjs).
const mine = document.querySelector('meta[name=version]')?.content || 'dev', $ = id => document.getElementById(id);
export function watchUpdates(save) {
  if (mine === 'dev') return; let closed = mine;
  const bar = $('news'), fit = () => document.documentElement.style.setProperty('--news', bar.hidden ? '0px' : bar.offsetHeight + 'px');
  const look = async () => { if (document.hidden) return; try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }), v = r.ok && (await r.json()).v; if (v && v !== mine && v !== closed) { closed = v; bar.hidden = false; fit(); } } catch { /* offline: ask again later */ } };
  $('newsX').onclick = () => { bar.hidden = true; fit(); $('newsX').blur(); };
  $('newsGo').onclick = async () => { $('newsGo').disabled = true; save(); try { await fetch(location.href, { cache: 'reload' }); } catch { /* reload anyway */ } location.reload(); };
  addEventListener('resize', fit); document.addEventListener('visibilitychange', look); setInterval(look, 60000); setTimeout(look, 4000);
}
