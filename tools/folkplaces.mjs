// Without a browser: does everybody who may stand beside the line have a free place there? node tools/folkplaces.mjs [small]     small: the land as a phone draws it
import { w, dir, args } from './place.mjs';
const { layTrack } = await import(dir + '/tram.js'), { landscape } = await import(dir + '/scapework.js'), { STREET } = await import(dir + '/words.js'), { cast, lonely } = await import(dir + '/street.js'), k = layTrack(w); let bad = 0;
for (const small of args.includes('small') ? [true] : [false, true]) {
  const g = landscape({ way: { n: k.n, x: Float64Array.from(k.p, p => p[0]), z: Float64Array.from(k.p, p => p[1]), y: Float32Array.from(k.y), stops: k.stops.map(q => ({ ...q })), inside: k.inside, gh: w.gh, town: { ...k.town } }, small, from: 0 }); let at = null; while (!at) { const r = g.next(); if (r.done) break; if (r.value?.t === 'places') at = r.value; }
  const none = STREET.flatMap((f, who) => f.at.map((a, n) => at.stands.some(q => q.who === who && q.n === n) ? null : `${f.name} [${a}]`).filter(Boolean)); if (none.length) bad = 1;
  console.log(none.length ? 'FAIL' : 'ok  ', small ? 'phone   ' : 'computer', `${at.stands.length} places beside the line, without room: ${none.join(', ') || 'none'}`, at.lost.length ? 'houses left out: ' + at.lost.join(', ') : '');
}
const l = []; for (let i = 1; i <= 4000; i++) { const o = cast(i * 7919, k.stops); l.push(...lonely([...o.riders, ...o.out.map(q => q.f)])); } console.log(l.length ? 'FAIL' : 'ok  ', `4000 rides, words without a second speaker: ${l.length}`); process.exit(bad || l.length ? 1 : 0);
