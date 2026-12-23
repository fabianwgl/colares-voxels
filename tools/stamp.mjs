// Writes the version into a copy of the site before it is published: node tools/stamp.mjs <site folder> <version>
// Every file gets ?v=<version>, so a reload never mixes old and new files, and version.json tells open games that there is something newer.
import fs from 'node:fs'; import path from 'node:path';
const [dir, v] = process.argv.slice(2); if (!dir || !/^[\w.-]+$/.test(v || '')) { console.error('usage: node tools/stamp.mjs <site folder> <version>'); process.exit(1); }
const edit = (f, pairs) => { const p = path.join(dir, f); let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (!s.match(a)) throw new Error(`${f}: nothing matches ${a}`); s = s.replace(a, b); } fs.writeFileSync(p, s); };
edit('index.html', [[/(<meta name="version" content=")dev"/, `$1${v}"`], [/href="style\.css"/, `href="style.css?v=${v}"`], [/src="js\/main\.js"/, `src="js/main.js?v=${v}"`]]);
let n = 0; for (const f of fs.readdirSync(path.join(dir, 'js'))) { const p = path.join(dir, 'js', f), s = fs.readFileSync(p, 'utf8'), t = s.replace(/(from '\.\/[\w-]+\.js)'/g, (_, a) => (n++, `${a}?v=${v}'`)); if (/(from|import) ?\(?['"]\.\/[\w-]+\.js['"]/.test(t)) throw new Error(`${f}: an import without a version`); fs.writeFileSync(p, t); }
fs.writeFileSync(path.join(dir, 'version.json'), JSON.stringify({ v }) + '\n'); console.log(`version ${v}, ${n} imports`);
