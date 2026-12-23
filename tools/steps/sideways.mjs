// A conversation on a phone held sideways: the panel may not cover the two people.
export const view = { size: '740x360', dpr: 2, touch: true };
export default async ({ js, zz, shot, say, size }) => {
  await js("document.getElementById('go').click()"); await zz(400); await js("document.getElementById('skip').click()"); await zz(400);
  for (const [w, h] of [[740, 360], [667, 375], [844, 390], [932, 430]]) { await size(w, h, 2, true); await js("const f = colares.g.actors.folk[5]; f.met = false; colares.story.close(); colares.move(f.x + 4.5, f.y, f.z + 3, 3.9)"); await zz(3000); await js("document.getElementById('act').click()"); await zz(500); await shot('w' + w);
    say(w + 'x' + h, await js("const r = document.getElementById('talk').getBoundingClientRect(), s = document.getElementById('say').getBoundingClientRect(), b = document.getElementById('count').getBoundingClientRect(); return JSON.stringify({ panel: [r.left, r.top, r.width, r.height].map(Math.round), bubble: [s.left, s.right].map(Math.round), clear: s.right <= r.left || s.bottom <= r.top, inside: r.top >= b.bottom && r.bottom <= innerHeight })")); }
};
