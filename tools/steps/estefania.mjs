// Pictures of Estefânia (?dev&estefania) from the running game. ONLY=stop,street picks views, U=0.98 the light of the evening, PHONE=1 with --touch --size 844x390 --dpr 3 the settings of a phone.
// Each view: x, y, z where the player stands, the direction, how far the camera is behind, and how steep it looks down.
import { inject as weigh } from './hill.mjs';
export const inject = weigh, query = '?dev&estefania' + (process.env.PHONE ? '&phone' : ''), minutes = 9, view = { size: '1600x900' };
const { PI } = Math, VIEWS = {
  arrival: [351.5, 54, 88, .25, 92], stop: [353, 54, 93, -1.95, 60, .12], rails: [336, 54, 77, -2.1, 40, .1], alda: [338, 54, 104, -1.75, 60, .05], terrace: [315, 60, 100, 1.9, 40, .1], museum: [386, 62, 170, -PI / 2, 92, .05], avenue: [388, 57, 124, 0, 92, .1],
  street: [392, 71, 300, 0, 92, .1], back: [392, 71, 350, PI, 92, .1], square: [396, 74, 432, 1.2, 92, .15], garden: [330, 66, 536, -.6, 92, .12], valley: [300, 66, 540, 0, 60, .2], station: [390, 65, 560, 0, 92, .1], home: [390, 66, 610, PI, 92, .1], theatre: [240, 63, 124, 0, 92, .05], gate: [214, 47, 52, 1.1, 60, .1],
};
export default async ({ js, zz, shot, say }) => {
  const names = (process.env.ONLY || Object.keys(VIEWS).join(',')).split(','), u = process.env.U; await js("document.getElementById('go').click()"); await zz(3500); if (u) await js(`colares.town.long = 1e9; colares.town.u = ${u}`);
  for (const n of names) { const [x, y, z, r, want, pitch] = VIEWS[n]; await js(`const { g, S } = colares; S.mode = 'play'; g.cam.fly = null; colares.move(${x}, ${y}, ${z}, ${r}); g.cam.near = 0; g.cam.hold = 0; g.cam.want = ${want}; ${pitch === undefined ? '' : `g.cam.pitch = ${-pitch};`}`); await zz(2600); await shot(n + (u ? '-evening' : '')); }
  say(await js('return JSON.stringify({ at: colares.g.pl.p.map(v => +v.toFixed(1)), quads: colares.gpu.stats.quads, u: colares.town.u })'));
};
