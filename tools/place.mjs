// The world for the checks that need no browser: the village, or a place of site/js/atlas.js with its name on the command line, for example `sintra`. OPEN=station leaves out the gate of that passage, OPEN=all those of all passages.
import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const dir = path.join(process.env.SITE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), 'js');
const { generate, ROADS: village, curve } = await import(dir + '/world.js'), { Player, stampProps } = await import(dir + '/player.js'), { PLACES, PASSAGES } = await import(dir + '/atlas.js').catch(() => ({ PLACES: { sintra: 1 }, PASSAGES: {} }));
export const NAME = Object.keys(PLACES).find(n => process.argv.includes(n)) || '', SINTRA = NAME === 'sintra', VILLAGE = !NAME, plan = SINTRA ? await import(dir + '/sintraplan.js') : null, P = PLACES[NAME], open = process.env.OPEN === 'all' ? Object.keys(PASSAGES) : (process.env.OPEN || '').split(',').filter(Boolean);
const g = P ? P.make ? P.make({ open }) : (await import(dir + '/sintra.js')).generateSintra() : generate(); let r; while (!(r = g.next()).done); // a version from before the table has only the old town
export const w = r.value, ROADS = P ? w.roads || [] : village, args = process.argv.slice(2).filter(a => a !== NAME); stampProps(w); export { curve, Player };
export const START = P ? P.at || plan.ARRIVAL : w.spawn || [259.5, 25, 434.5], GATES = P ? w.ends || (SINTRA ? (await import(dir + '/sintratown.js')).ENDS : []) : [];
