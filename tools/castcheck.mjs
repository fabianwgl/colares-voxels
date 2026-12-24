// Counts the words of many rides, without a browser: are they the same people as in an older version, does somebody else say every word that is taught, and which words are said that nobody on the ride or in the village teaches, by day and at night.
// git archive <old commit> site | tar -x -C <folder>, then node tools/castcheck.mjs <folder with the old version> [rides]
import path from 'node:path'; import { w } from './place.mjs';
const old = path.resolve(process.argv[2]), N = +process.argv[3] || 5000, js = '../site/js/', { layTrack } = await import(js + 'tram.js'), S = await import(js + 'street.js'), { parse, LINES, FOLK } = await import(js + 'words.js'), O = await import(old + '/site/js/street.js'), stops = layTrack(w).stops;
const words = l => l.filter(Boolean).flatMap(x => parse(x).map(q => q[1]).filter(Boolean)), ever = new Set(words([LINES.check, LINES.shown, LINES.next, LINES.end, ...LINES.bye, ...LINES.late])), village = new Set(FOLK.flatMap(f => f.teaches));
const say = (f, n, all) => new Set(words([...(n && f.at ? S.tonight(f, all) : n && f.night || f.say).map(q => typeof q === 'string' ? q : q[2]), f.goes, n && f.dark?.does || f.does])), who = o => o.riders.map(r => r.id) + '|' + o.out.map(q => q.f.id + q.n), add = (o, k) => o[k] = (o[k] || 0) + 1;
let same = 0; const only = [{}, {}], none = [{}, {}], sum = [0, 0], out = {};
for (let i = 1; i <= N; i++) {
  const a = S.cast(i * 7919, stops), all = [...a.riders, ...a.out.map(o => o.f)]; if (who(a) === who(O.cast(i * 7919, stops))) same++; add(out, a.out.filter(o => !o.f.dark?.home).length);
  for (const n of [0, 1]) { const l = all.filter(f => !(n && f.dark?.home)), said = l.map(f => say(f, n, all)), t = new Set(l.flatMap(f => f.teaches)); l.forEach((f, k) => { for (const w of f.teaches) if (!ever.has(w) && !said.some((s, j) => j !== k && s.has(w))) add(only[n], w); }); for (const w of new Set([...ever, ...said.flatMap(s => [...s])])) if (!t.has(w) && !village.has(w)) { add(none[n], w); sum[n]++; } }
}
console.log(`${N} rides, the same people as before on ${same}\npeople outside at night: ${JSON.stringify(out)}`); for (const n of [0, 1]) console.log(`${n ? 'night' : 'day  '}  taught, but nobody else says it: ${JSON.stringify(only[n])}\n       said, but nobody teaches it: ${(sum[n] / N).toFixed(2)} words a ride, ${JSON.stringify(none[n])}`);
if (Object.keys(only[1]).length) process.exit(1);
