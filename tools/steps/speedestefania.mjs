// Graphics time per frame in Estefânia next to the old town, in the same session, in milliseconds, budget 16.7. Run it alone on the machine. By day and in the evening, from the usual camera, from far, and from eye level, which is the hardest view.
import { inject } from './speedhill.mjs';
// PHONE=1 with --touch --size 844x390 --dpr 3 takes the settings the game has on a phone. The chip is still the one of this computer. TRACE sets the share of rays.
export { inject };
export const query = '?dev&estefania' + (process.env.PHONE ? '&phone' : ''), minutes = 9, view = { size: '2560x1440' };
const VIEWS = {
  estefania: { stop: [351.5, 54, 88, .25, 92], museum: [386, 62, 170, -1.57, 92], street: [392, 71, 300, 0, 92], back: [392, 71, 350, 3.14, 92], largo: [396, 74, 432, 1.2, 92], garden: [330, 66, 532, 0, 92], station: [390, 65, 560, 0, 92], far: [392, 71, 330, 3.14, 240], eyesStreet: [392, 71, 256, 0, 0], eyesValley: [300, 66, 540, .1, 0], eyesNorth: [390, 66, 610, 3.14, 0] },
  sintra: { square: [158, 92, 410, 3, 92], lane: [226, 97, 446, 1.6, 92], volta: [292, 87, 286, 2.5, 92], far: [226, 97, 446, 1.6, 240], eyes: [226, 97, 446, 3.4, 0] },
};
export default async ({ js, say }) => {
  await js("window.requestAnimationFrame = () => 0; const raw = colares.gpu.render; colares.gpu.render = s => raw({ ...s, trace: " + (process.env.TRACE || .85) + " }); document.getElementById('go').click(); colares.g.cam.fly = null; colares.S.mode = 'play'"); const sum = {};
  const at = async (k, n, p) => { const r = await js(`const T = colares.town, C = colares.g.cam; T.frame0 ??= T.frame; colares.S.mode = 'play'; C.fly = null; colares.move(${p.slice(0, 4)}); C.want = ${p[4] || 92}; C.near = 0; C.hold = 0; let turn = 0; T.frame = ${p[4] ? 'T.frame0' : `() => ({ eye: [${p[0]}, ${p[1] + 5}, ${p[2]}], yaw: Math.PI - ${p[3]} + turn, pitch: .04, fy: .84 })`};
    for (let i = 0; i < 50; i++) { colares.step(1/60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } __T.sums = {}; __T.n = 0; __T.cpu = 0; __T.worst = 0; for (let i = 0; i < 40; i++) { C.yaw += .001; turn += .001; await __T.frame(() => colares.step(1/60)); } const o = {}; for (const [q, v] of Object.entries(__T.sums).sort((a, b) => b[1] - a[1])) if (v / __T.n > .4) o[q] = +(v / __T.n).toFixed(1); return { ...o, worst: +__T.worst.toFixed(1), CPU: +(__T.cpu / __T.n).toFixed(1) }`); (sum[k] ??= []).push(r.TOTAL); say(k.padEnd(18), n.padEnd(10), JSON.stringify(r)); };
  const tour = async place => { for (const u of [0, .98]) { await js(`colares.town.long = 1e9; colares.town.u = ${u}`); for (const [n, p] of Object.entries(VIEWS[place])) await at(place + (u ? ' evening' : ' day'), n, p); } };
  await tour('estefania'); say('to the old town', JSON.stringify(await js("return await colares.visit('sintra')"))); await tour('sintra');
  for (const k in sum) say(k, 'mean', (sum[k].reduce((a, b) => a + b, 0) / sum[k].length).toFixed(1), 'slowest place', Math.max(...sum[k]).toFixed(1));
};
