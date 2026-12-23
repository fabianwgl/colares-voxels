// The update bar: the page believes it is v1, then v2 and v3 come online while the game runs. (A stub answers for version.json.)
export const view = { size: '390x844', dpr: 2, touch: true };
export const inject = `() => { const real = window.fetch; window.online = 'v1'; window.fetch = (u, o) => String(u).startsWith('version.json') ? Promise.resolve(new Response(JSON.stringify({ v: window.online }))) : real(u, o); new MutationObserver((_, ob) => { const m = document.querySelector('meta[name=version]'); if (m) { m.content = 'v1'; ob.disconnect(); } }).observe(document, { childList: true, subtree: true }); }`;
export default async ({ js, zz, shot, say, size }) => {
  const look = v => js(`window.online = '${v}'; document.dispatchEvent(new Event('visibilitychange'))`), shown = () => js("const n = document.getElementById('news'), h = document.getElementById('count').getBoundingClientRect(); return !n.hidden + (n.hidden ? '' : ', bar ' + n.offsetHeight + ' high, controls start at ' + Math.round(h.top))");
  await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(700);
  const want = async (n, ok) => { await zz(400); const s = await shown(); say(n, '| shown:', s, String(s).startsWith(String(ok)) ? 'OK' : 'WRONG'); };
  await look('v1'); await want('same version', false); await look('v2'); await want('newer version', true); await shot('phone'); await js("document.getElementById('newsX').click()"); await want('closed with the X', false); await look('v2'); await want('same news again', false); await look('v3'); await want('one more version', true);
  for (const [w, h] of [[320, 640], [740, 360], [1280, 720]]) { await size(w, h, 2, w < 1000); await zz(500); await shot('w' + w); await want(w + ' wide', true); }
};
