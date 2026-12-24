// Pictures of Estefânia (?dev&estefania) from the running game. ONLY=stop,street,eye-musa picks views, those with eye- are taken by a free camera from the height of a walking person (EYE=1: all of them), U=.5,.98 the light of the evening, one after the other (1 would be too late, the train leaves), PHONE=1 with --touch --size 844x390 --dpr 3 the settings of a phone.
// Each view: x, y, z where the player stands, the direction, how far the camera is behind, and how steep it looks down.
import { inject as weigh } from './hill.mjs';
export const inject = weigh, query = '?dev&estefania' + (process.env.PHONE ? '&phone' : ''), minutes = 12, view = { size: '1600x900' };
const { PI } = Math, VIEWS = {
  arrival: [351.5, 54, 88, .25, 92], stop: [353, 54, 93, -1.95, 60, .12], rails: [336, 54, 77, -2.1, 40, .1], alda: [338, 54, 104, -1.75, 60, .05], terrace: [315, 60, 100, 1.9, 40, .1], museum: [386, 62, 170, -PI / 2, 92, .05], avenue: [388, 57, 124, 0, 92, .1],
  street: [392, 71, 300, 0, 92, .1], back: [392, 71, 350, PI, 92, .1], square: [396, 74, 432, 1.2, 92, .15], garden: [330, 66, 536, -.6, 92, .12], valley: [300, 66, 540, 0, 60, .2], station: [390, 65, 560, 0, 92, .1], home: [390, 66, 610, PI, 92, .1], theatre: [240, 63, 124, 0, 92, .05], gate: [214, 47, 52, 1.1, 60, .1],
};
// The free camera: eye, what it looks at, field of view. The lens stays sharp around it, as it does around the tourist in the game.
const EYES = {
  bust: [[404, 78.6, 419], [414, 78.4, 428], .7], palace: [[288, 74, 548], [306, 98, 958], .22], rowwall: [[318, 96, 440], [318, 80, 486], .8], // the bust, the old town through a long lens, the cables behind the row
  row: [[300, 135, 425], [312, 68, 486], .96], yards: [[480, 140, 330], [415, 78, 325], 1], yardsright: [[285, 140, 345], [365, 78, 345], 1], alda2: [[352, 62, 104], [312, 66, 102], 1], // from above: the street behind the row at the garden, the backs of the avenue
  alda: [[343, 60.4, 101], [306, 66, 99], .95], stop: [[372, 60, 60], [318, 60, 92], .8], rails: [[352, 59.4, 90], [300, 57, 52], .9], musa: [[399, 70.6, 176], [346, 81, 176], 1.02], theatre: [[262, 68.5, 226], [230, 76, 190], 1], bridge: [[268, 68, 214], [285, 72, 176], .9], front: [[258, 69, 222], [236, 81, 196], 1.1],
  street: [[392, 76.5, 256], [392, 77, 330], .8], streetback: [[394, 77, 372], [391, 78, 300], .8], largo: [[396, 79.4, 420], [424, 79, 432], .95], garden: [[362, 71.5, 531], [270, 69, 530], .8], valley: [[288, 71.5, 545], [312, 73, 700], .9], wall: [[290, 72, 548], [350, 82, 700], .95], road: [[388, 72, 516], [388, 69, 620], .8], station: [[388, 72.6, 612], [392, 71, 520], .8], over: [[250, 120, 690], [330, 60, 520], .8], town: [[316, 84, 520], [330, 92, 900], .5],
};
if (process.env.VIEW) { for (const k in EYES) delete EYES[k]; Object.assign(EYES, JSON.parse(process.env.VIEW)); } // VIEW='{"name": [[eye], [target], field of view]}'
const free = async (names, { js, shot }, us) => {
  await js("colares.g.cam.fly = null; window.requestAnimationFrame = () => 0; const st = document.createElement('style'); st.textContent = '#hud, #goal, #dev, #place, #say, #think, #acts, #talk, nav { display: none !important }'; document.head.append(st); const { mat } = await import('./js/gpu.js'), raw = colares.gpu.render; window.V = null; colares.gpu.render = s => { if (!window.V) return raw(s); const [e, t, fy] = window.V, d = t.map((v, i) => v - e[i]), l = Math.hypot(...d), dir = d.map(v => v / l); raw({ ...s, trace: 1, scale: 1, focus: [...e, 1], eye: e, fy, vp: mat.mul(mat.persp(fy, s.w / s.h, .35), mat.look(e, dir)), dir, see: 0 }); }; window.run = async n => { for (let i = 0; i < n; i++) { colares.step(1/60); if (i % 4 === 0) await colares.gpu.dev.queue.onSubmittedWorkDone(); } }");
  for (const u of us) { let first = true; if (u) await js(`colares.town.long = 1e9; colares.town.u = ${u}`); for (const k of names) { await js(`window.V = ${JSON.stringify(EYES[k])}; await run(${first ? 170 : 60})`); first = false; await shot('eye-' + k + (u ? '-u' + u : '')); } }
};
export default async ({ js, zz, shot, say }) => {
  const all = process.env.VIEW || process.env.EYE ? Object.keys(EYES).map(k => 'eye-' + k) : process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(VIEWS), names = all.filter(n => !n.startsWith('eye-')), eyes = all.filter(n => n.startsWith('eye-')).map(n => n.slice(4)), us = process.env.U ? process.env.U.split(',') : ['']; await js("document.getElementById('go').click()"); await zz(3500);
  for (const u of us) { if (u) await js(`colares.town.long = 1e9; colares.town.u = ${u}`); for (const n of names) { const [x, y, z, r, want, pitch] = VIEWS[n]; await js(`const { g, S } = colares; S.mode = 'play'; g.cam.fly = null; colares.move(${x}, ${y}, ${z}, ${r}); g.cam.near = 0; g.cam.hold = 0; g.cam.want = ${want}; ${pitch === undefined ? '' : `g.cam.pitch = ${-pitch};`}`); await zz(2600); await shot(n + (u ? '-u' + u : '')); } }
  say(await js('return JSON.stringify({ at: colares.g.pl.p.map(v => +v.toFixed(1)), quads: colares.gpu.stats.quads, u: colares.town.u })'));
  if (eyes.length) await free(eyes, { js, shot }, us);
};
