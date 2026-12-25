// Builds a whole place of the table in atlas.js away from the page: ground, houses, light tables, models and the hills around. The tram ride, or the walk towards it, hides the time this takes.
// As a worker it answers with messages; without workers the page takes the same steps itself, a few at a time.
import { PLACES, exits } from './atlas.js';
import { meshWorld, bricks } from './mesh.js';
import { refine } from './fine.js';
import { buildModels } from './models.js';
import { buildLand, canopy, over } from './land.js';
import { placeProps } from './stage.js';
import { stampProps } from './player.js';
import { townModels } from './sintramodels.js';
import { dye } from './sintracolors.js';

function* part(g, a, b, text) { let r; while (!(r = g.next()).done) { const v = r.value; yield [a + (b - a) * (Array.isArray(v) ? v[0] : v), Array.isArray(v) ? v[1] : text]; } return r.value; }
const paint = place => PLACES[place].dye || dye; // the colours of a place
// `how` goes to the builder: { open }, the names of the passages without a gate.
export function* town(small, place = 'sintra', how) {
  paint(place)(); const { make, hills, woods } = PLACES[place], world = yield* part(make({ open: [], ...how }), 0, .45); world.hills = hills; world.woods = woods; world.trails = [...exits(place, how?.open || []), ...(world.trails || [])]; const mesh = yield* part(meshWorld(world), .45, .52, 'Cutting the voxels'), light = bricks(world, mesh); yield [.55, 'Tracing the light'];
  const { bx, by, bz, top, brk, rec, mic } = yield* part(refine(world, world.fine), .55, .8, 'Cutting the fine detail'); world.fine = null; const models = buildModels(PLACES[place].models || townModels); yield [.86, 'Drawing the hills behind'];
  const land = yield* part(buildLand(world, small), .86, .97, 'Drawing the hills behind'); models.wild(small ? [4, 8] : [2, 4, 8], hills?.grove); const stat = placeProps(world, models, land), modelQuads = models.done(); stampProps(world); world.over = canopy(land).map; world.hills = world.woods = null; yield [.99, 'Drawing the hills behind'];
  return { world, mesh, light, fine: { bx, by, bz, top, brk, rec, mic: mic.slice() }, modelQuads, cat: models.cat, stat: { data: stat.data.slice(0, stat.count * 16), groups: stat.groups, moves: stat.moves } };
}
// Everything a message can hand over without a copy.
const buffers = (o, l = new Set()) => { if (ArrayBuffer.isView(o)) l.add(o.buffer); else if (o && typeof o === 'object' && !(o instanceof ArrayBuffer)) for (const v of Array.isArray(o) ? [] : Object.values(o)) buffers(v, l); return l; };
const ready = (d, place) => { d.world.over = over(d.world.over, d.world.W); d.paint = paint(place); return d; };
// The page asks for a place, `say` hears how far it is, as (0-1, text). The answer has a `stop` for somebody who turned back: then nothing more comes.
export function makeTown(small, say = () => {}, place = 'sintra', how) {
  let w, off = false; const here = async () => { const g = town(small, place, how); let r, t = performance.now(); while (!(r = g.next()).done) { if (off) return new Promise(() => {}); say(...r.value); if (performance.now() - t > 24) { await new Promise(q => setTimeout(q)); t = performance.now(); } } return ready(r.value, place); };
  const p = new Promise((yes, no) => { const alone = e => { if (e) console.warn('[town] building it in the page:', e); w?.terminate(); here().then(yes, no); }; try { w = new Worker(new URL('./townwork.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); w.onmessage = ({ data: m }) => { if (m.say) say(...m.say); else if (m.town) { w.terminate(); yes(ready(m.town, place)); } else alone(m.fail); }; w.onerror = e => { e.preventDefault?.(); alone(e.message || 'no worker'); }; w.postMessage({ small, place, how }); } catch (e) { alone(e.message); } }); p.stop = () => { off = true; w?.terminate(); }; return p;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => { try { const g = town(e.data.small, e.data.place, e.data.how); let r; while (!(r = g.next()).done) postMessage({ say: r.value }); postMessage({ town: r.value }, [...buffers(r.value)]); } catch (x) { postMessage({ fail: x.message }); } };
