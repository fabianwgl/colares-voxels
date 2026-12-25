// Without a browser: does every colour that the code names exist? node tools/names.mjs. A name with a mistake in it is no error in JavaScript: M.SHUTB is just undefined, and the thing has a hole.
// It looks at every import of a table (M, PAT, or the tables of a place such as E in castlecolors.js) and at each NAME in capitals that is asked of it.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const js = path.join(process.env.SITE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), 'js'), load = f => import(pathToFileURL(path.join(js, f))), files = fs.readdirSync(js).filter(f => f.endsWith('.js')), bad = []; let n = 0;
for (const f of files) {
  const text = fs.readFileSync(path.join(js, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, ' ');
  for (const [, list, from] of text.matchAll(/^import \{([^}]*)\} from '\.\/([\w-]+\.js)'/gm)) for (const one of list.split(',')) {
    const [out, here = out] = one.trim().split(/\s+as\s+/); if (!/^[A-Z][A-Z0-9]*$/.test(here)) continue; const asked = [...text.matchAll(new RegExp(`(?<![\\w.$'])${here}\\.([A-Z][A-Z0-9_]*)\\b(?!\\s*(?:=[^=]|\\())`, 'g'))].map(q => q[1]); if (!asked.length) continue;
    const table = (await load(from))[out]; if (!table || typeof table !== 'object') { bad.push(`${f}: ${from} has no table ${out}`); continue; } for (const k of new Set(asked)) { n++; if (!(k in table)) bad.push(`${f}: ${here}.${k} is not in ${from}`); }
  }
}
console.log(bad.length ? `FAIL\n  ${bad.join('\n  ')}` : `ok   ${n} names of colours in ${files.length} files, all there`); process.exit(bad.length ? 1 : 0);
