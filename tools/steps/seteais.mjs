// Pictures of Seteais (?dev&seteais) from a free camera: VIEWS=lawn,arch picks some, VIEW='{"name": [[eye], [target], field of view]}' takes others, U=0 to 1 is the time of the day.
// WALK=in: the player walks from the road through the first gate, over the lawn, below the arch to the lookout and down to the hedges. WALK=road: along the road from end to end. BACK=1 turns it around. PHONE=1 --touch --size 390x844 --dpr 3 does it with the settings of a phone.
import { stroll, gallery, inject as coarse } from './regaleira.mjs';
export const query = '?dev&seteais' + (process.env.PHONE ? '&phone' : ''), inject = coarse;
export const minutes = 8, view = { size: '1280x720' };
const V = {
  road: [[374, 107, 20], [371, 100, 90], .95], gate: [[384, 110, 84], [300, 104, 130], .95], lawn: [[326, 107, 160], [178, 116, 160], .8], card: [[338, 118, 192], [178, 114, 156], .85], arch: [[212, 106, 160], [178, 122, 160], 1.05], front: [[222, 112, 214], [178, 108, 222], 1], through: [[130, 110, 160], [178, 110.5, 160], .55], lane: [[186, 106, 160], [96, 114, 160], .95], lookout: [[120, 113, 160], [40, 104, 160], 1], sea: [[92, 125, 160], [-600, 60, 200], .8], hedges: [[101, 104, 188], [66, 88, 236], 1.05], balls: [[86, 102, 176], [58, 90, 112], 1.05], valley: [[44, 99, 262], [130, 106, 200], .95], above: [[20, 190, 60], [150, 95, 170], .95], south: [[366, 107, 252], [250, 106, 150], .95],
};
if (process.env.VIEW) { for (const k in V) delete V[k]; Object.assign(V, JSON.parse(process.env.VIEW)); }
const WAYS = { in: [[372, 60], [371, 86], [350, 88], [330, 130], [250, 158], [196, 160], [160, 160], [122, 160], [108, 166], [108, 181], [102, 186.4], [84, 186.4], [78, 200], [78, 214], [66, 226]], road: [[374, 24], [372, 100], [371, 160], [372, 226], [380, 296]] };
export default async ({ js, shot, zz, say }) => {
  const W = process.env.WALK; if (!W) return gallery({ js, shot }, V); await js("document.getElementById('go').click()"); await zz(1500); await js('colares.g.cam.fly = null; colares.S.mode = "play"');
  const P = []; for (const [k, a] of WAYS[W].entries()) { const b = WAYS[W][k + 1]; if (!b) { P.push(a); break; } const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let i = 0; i < n; i++) P.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }
  const pts = await js(`const w = colares.world; return ${JSON.stringify(P)}.map(([x, z]) => [x, z, w.gh[(z | 0) * w.W + (x | 0)]])`);
  if (process.env.BACK) pts.reverse(); await stroll({ js, shot, say }, W + (process.env.BACK ? '-back' : '') + (process.env.PHONE ? '-phone' : ''), pts, +process.env.EVERY || 45);
};
