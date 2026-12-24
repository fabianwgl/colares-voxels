// The world for the checks that need no browser: the village, or Sintra with the word `sintra` on the command line.
import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const dir = path.join(process.env.SITE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), 'js'), SINTRA = process.argv.includes('sintra');
const { generate, ROADS: village, curve } = await import(dir + '/world.js'), { Player, stampProps } = await import(dir + '/player.js'), plan = SINTRA ? await import(dir + '/sintraplan.js') : null;
const g = SINTRA ? (await import(dir + '/sintra.js')).generateSintra() : generate(); let r; while (!(r = g.next()).done);
export const w = r.value, ROADS = plan ? plan.ROADS : village, args = process.argv.slice(2).filter(a => a !== 'sintra'); stampProps(w); export { curve, Player, plan };
export const GATES = SINTRA ? (await import(dir + '/sintratown.js')).ENDS : [];
