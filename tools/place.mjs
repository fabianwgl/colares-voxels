// The world for the checks that need no browser: the village, or another place with its word on the command line: `sintra` or `estefania`.
import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const dir = path.join(process.env.SITE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), 'js'), PLACE = ['sintra', 'estefania'].find(p => process.argv.includes(p)), SINTRA = PLACE === 'sintra';
const { generate, ROADS: village, curve } = await import(dir + '/world.js'), { Player, stampProps } = await import(dir + '/player.js'), plan = PLACE ? await import(`${dir}/${PLACE}plan.js`) : null;
const g = SINTRA ? (await import(dir + '/sintra.js')).generateSintra() : PLACE ? (await import(dir + '/estefania.js')).generateEstefania() : generate(); let r; while (!(r = g.next()).done);
export const w = r.value, ROADS = plan ? [...plan.ROADS, ...plan.WAYS || []] : village, args = process.argv.slice(2).filter(a => a !== PLACE); stampProps(w); export { curve, Player, plan };
export const GATES = SINTRA ? (await import(dir + '/sintratown.js')).ENDS : plan?.ENDS || [];
