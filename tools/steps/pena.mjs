// Pictures of the hill of Pena (?dev&pena) from a free camera: VIEWS=gate,court picks some, VIEW='{"name": [[eye], [target], field of view]}' takes others, U=0 to 1 is the time of the day.
// WALK=up: the player walks from the castle path along the road and the drive up to the forecourt. WALK=palace: from there through both gates, the terrace and the courts to the terrace of the queen. WALK=round: the walk around the walls. BACK=1 turns it around. PHONE=1 --touch --size 390x844 --dpr 3 does it with the settings of a phone.
import { stroll, gallery, inject as coarse } from './regaleira.mjs';
export const query = '?dev&pena' + (process.env.PHONE ? '&phone' : ''), inject = coarse;
export const minutes = 9, view = { size: '1280x720' };
const V = {
  road: [[50, 41, 184], [70, 40, 130], .95], park: [[182, 55, 51], [235, 60, 53], .95], bend: [[412, 97, 196], [360, 130, 400], .95], card: [[256, 108, 256], [290, 172, 445], .85], fore: [[440, 117, 408], [360, 140, 410], 1.05], ramp: [[424, 117, 394], [330, 150, 420], .95], arab: [[318, 137, 421], [345, 143, 421], 1.2], square: [[384, 142, 424], [346, 150, 446], 1.05], stables: [[354, 142, 440], [384, 144, 478], 1.1],
  gate: [[366, 143, 442], [342, 148, 450], 1.05], tunnel: [[341, 151, 449], [314, 160, 440], 1.2], way: [[312, 161, 437], [270, 168, 440], 1.1], terrace: [[338, 169, 478], [272, 178, 466], 1.05], triton: [[280, 168, 456], [272, 181, 470], 1], queen: [[290, 170, 456], [250, 178, 420], 1.05], court: [[300, 169, 524], [236, 186, 474], 1.05], arches: [[262, 168, 505], [276, 171, 528], 1.05], tiles: [[250, 168, 514], [310, 182, 505], 1.05], upper: [[238, 182, 488], [200, 200, 466], 1.1], spire: [[232, 181, 482], [212, 194, 482], 1.1], clock: [[252, 187, 424], [182, 226, 458], .95], look: [[252, 187, 412], [290, 183, 470], 1.1], walk: [[158, 171, 402], [156, 172, 470], 1.05], outside: [[470, 200, 330], [300, 175, 460], .95], north: [[60, 260, 420], [250, 175, 450], .95], high: [[300, 330, 640], [280, 165, 460], .95], sea: [[270, 170, 520], [160, 150, 800], 1.05],
};
if (process.env.VIEW) { for (const k in V) delete V[k]; Object.assign(V, JSON.parse(process.env.VIEW)); }
const WAYS = { up: ['path from the castle', 'Estrada da Pena', 'Rampa da Pena'], palace: ['ramp to the palace', 'way in', 'passage below the Triton', 'stairs beside the rock', 'dark stair'], round: ['walk around the walls'] };
export default async ({ js, shot, zz, say }) => {
  const W = process.env.WALK; if (!W) return gallery({ js, shot }, V); await js("document.getElementById('go').click()"); await zz(1500); await js('colares.g.cam.fly = null; colares.S.mode = "play"');
  const pts = await js(`const R = await import('./js/penaplan.js'), { curve } = await import('./js/world.js'); return ${JSON.stringify(WAYS[W])}.flatMap((n, k) => curve(R.ROADS.find(r => r.n === n).p, 3).filter(q => q[0] > 16 && !(n === 'Estrada da Pena' && q[0] < 32)).concat(n === 'ramp to the palace' ? [[362, 430, 135], [372, 440, 135]] : []))`);
  if (process.env.BACK) pts.reverse(); await stroll({ js, shot, say }, W + (process.env.BACK ? '-back' : '') + (process.env.PHONE ? '-phone' : ''), pts, +process.env.EVERY || 45);
};
