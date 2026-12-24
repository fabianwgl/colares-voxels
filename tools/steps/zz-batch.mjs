// Test only: several steps one after the other in one browser, each with a fresh page and empty storage. BATCH=name of a list.
import fs from 'node:fs';
const LISTS = {
  new: [['bag', { ONLY: 'run', LOOK: 1 }, '520x620'], ['bag', { ONLY: 'run', LOOK: 1 }, '520x620'], ['zz-pad', {}, '1280x720'], ['zz-last4', { TICKET: 1 }, '320x641', 2, true], ['name', {}, '1280x720']],
  village: [['zz-tour', { DAY: 3, SKIPN: 2, OFF: 1, NEARONLY: 1 }, '960x602'], ['zz-near', { DAYS: '1' }, '1280x720']],
};
const list = LISTS[process.env.BATCH || 'new']; export const minutes = 24; export const query = '?dev';
export default async io => { const { js, cmd, zz, grab, say, out, site, size } = io, seen = {};
  for (const [n, env, sz, dpr = 1, touch = false] of list) { const t0 = Date.now(), mod = await import(`./${n}.mjs`), k = seen[n] = (seen[n] || 0) + 1, dir = `${out}/${n}${k > 1 ? '-' + k : ''}`, [w, h] = sz.split('x').map(Number); fs.mkdirSync(dir, { recursive: true }); say(`\n##### ${n} ${k}`, JSON.stringify(env), sz, new Date().toTimeString().slice(0, 8)); let id = null; const old = { ...process.env };
    try { for (const q of ['ONLY', 'LOOK', 'S', 'DAY', 'DAYS', 'SKIPN', 'OFF', 'NEARONLY', 'TICKET', 'CLOSE']) delete process.env[q]; Object.assign(process.env, env);
      await cmd('Page.navigate', { url: 'about:blank' }); await zz(500); await cmd('Storage.clearDataForOrigin', { origin: new URL(site).origin, storageTypes: 'all' }); await size(w, h, dpr, touch); if (mod.inject) id = (await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `(${mod.inject})()` })).result?.identifier;
      await cmd('Page.navigate', { url: site + (mod.query || '') }); for (let i = 0; ; i++) { await zz(400); if (await js("return !!window.colares && !document.body.classList.contains('loading')").catch(() => 0)) break; if (i > 200) throw new Error('the game did not start'); } if (touch) await js("document.body.classList.add('touch')");
      await Promise.race([mod.default({ ...io, out: dir, size: (a, b, c = dpr, d = touch) => cmd('Emulation.setDeviceMetricsOverride', { width: a, height: b, deviceScaleFactor: c, mobile: d }), shot: async f => fs.writeFileSync(`${dir}/${f}.png`, await grab()) }), zz(((mod.minutes || 5)) * 60000).then(() => { throw new Error('took too long'); })]); say('graphics errors', await js('return JSON.stringify(colares.gpu.errs)')); }
    catch (e) { say('##### ENDED WITH', e.message); }
    if (id) await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: id }); for (const q in process.env) if (!(q in old)) delete process.env[q]; Object.assign(process.env, old); say(`##### ${n} took ${Math.round((Date.now() - t0) / 1000)} s`); } };
