// Writes a copy of the game in which the trial hill (hill.js) has another size: node tools/bigbox.mjs 512x200x640 <folder>. At most 1024 x 508 x 1024 voxels. For measuring only.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const SITE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), LINE = /export const W = \d+, H = \d+, D = \d+;/;
export const own = () => fs.readFileSync(path.join(SITE, 'js/hill.js'), 'utf8').match(LINE)[0].match(/\d+/g).join('x'); // the size it has in the game
export function bigbox(size, to) {
  const [W, H, D] = size.split('x').map(Number); if (W % 32 || H % 4 || D % 32 || W > 1024 || H > 508 || D > 1024) throw new Error('size: multiples of 32 x 4 x 32, at most 1024 x 508 x 1024'); fs.cpSync(SITE, to, { recursive: true });
  const p = path.join(to, 'js/hill.js'), s = fs.readFileSync(p, 'utf8'); if (!LINE.test(s)) throw new Error('hill.js: its size was not found'); fs.writeFileSync(p, s.replace(LINE, `export const W = ${W}, H = ${H}, D = ${D};`)); return to;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(bigbox(process.argv[2], process.argv[3]));
