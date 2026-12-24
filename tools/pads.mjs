// Which controller counts, and the lesson for one that the browser does not know. Without a browser: node tools/pads.mjs
import { Pads, Lesson, STEPS } from '../site/js/input.js';
let bad = 0; const ok = (name, v) => { console.log(v ? 'ok  ' : 'FAIL', name); if (!v) bad++; };
const pad = (index, id, mapping, nb = 17, na = 4) => ({ index, id, mapping, connected: true, axes: Array(na).fill(0), buttons: Array.from({ length: nb }, () => ({ pressed: false, value: 0 })) }), press = (p, i, on = true) => { p.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
const mem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
let list = []; const store = mem(), pads = new Pads(() => list, store), now = () => { pads.scan(); return pads.current(); };
ok('no controller: nothing', now() === null);
const a = pad(0, 'first', 'standard'), b = pad(1, 'second', 'standard'); list = [a]; ok('a standard one is used as it is', now() === a);
list = [a, b]; ok('connected later, not touched: the first stays', now() === a); press(b, 0); ok('a press on the second makes it count', now() === b); press(b, 0, false); ok('and it still counts after letting go', now() === b);
a.axes[0] = .9; ok('a stick on the first takes over', now() === a); a.axes[0] = 0; list = [a]; ok('the other one is lost', now() === a); list = [null, b]; ok('the used one is lost: the other one', now() === b); list = []; ok('all lost: nothing', now() === null);
// A device that only pretends: one axis stuck, never anything new.
const fake = pad(0, 'fake', 'standard'); fake.axes[1] = -1; const real = pad(1, 'real', 'standard'); list = [fake, real]; ok('a stuck pretender does not walk the player', now() === real); press(real, 2); ok('the pressed one counts', now() === real);
// Not standard: twelve buttons, sticks on other axes, a cross on one axis that rests at 1.29, a trigger that rests at -1.
const odd = pad(0, 'odd', '', 12, 10); odd.axes[9] = 1.29; odd.axes[4] = -1; list = [odd]; pads.seen.clear(); pads.active = null; ok('unknown and untouched: no input', now() === null && pads.raw() === null);
press(odd, 2); ok('unknown and pressed: still no input', now() === null && pads.raw() === odd);
const lesson = new Lesson(); let t = 0, said = null; const step = () => { t += 100; said = lesson.feed(odd, t) || said; }, rest = () => { for (let i = 0; i < 5; i++) step(); };
press(odd, 2, false); rest();
const tap = i => { press(odd, i); step(); press(odd, i, false); step(); rest(); }, push = (k, v) => { const was = odd.axes[k]; odd.axes[k] = v; step(); odd.axes[k] = was; step(); rest(); };
odd.axes[0] = 1; step(); odd.axes[0] = 0; step(); rest(); ok('a stick is not taken for the jumping button', lesson.i === 0);
const plan = { b0: () => tap(2), a1: () => push(1, -1), a0: () => push(0, 1), a2: () => push(3, 1), a3: () => push(2, -1), b2: () => tap(3), b1: () => tap(1), b12: () => push(9, -1), b13: () => push(9, .14), b14: () => push(9, .71), b15: () => push(9, -.43), b9: () => tap(9), b8: () => tap(8), b7: () => push(4, 1), b3: () => tap(0), b4: () => tap(2), b5: () => tap(5) };
for (const [k] of STEPS) { plan[k](); }
ok(`all steps taken (${lesson.i} of ${STEPS.length})`, lesson.over); ok('the jumping button skips a step: the notebook has none', !lesson.map.b4);
tap(2); ok('the jumping button keeps it', said === 'keep'); pads.save('odd', lesson.map);
ok('saved in its own entry', !!JSON.parse(store.getItem('colares-pads')).odd);
const see = () => { pads.scan(); return pads.current(); }, only = (g, i) => g.buttons.map((x, k) => x.pressed ? k : -1).filter(k => k >= 0).join() === String(i);
ok('at rest all is still', see().axes.every(v => v === 0) && see().buttons.every(x => !x.pressed));
odd.axes[1] = -1; ok('forward is forward', see().axes[1] === -1); odd.axes[1] = 1; ok('back is back', see().axes[1] === 1); odd.axes[1] = 0; odd.axes[3] = .5; ok('half a push right on the right stick', see().axes[2] === .5); odd.axes[3] = 0; odd.axes[2] = -1; ok('right stick up', see().axes[3] === -1); odd.axes[2] = 0;
press(odd, 3); ok('talk', only(see(), 2)); press(odd, 3, false);
for (const [v, i, n] of [[-1, 12, 'up'], [.14, 13, 'down'], [.71, 14, 'left'], [-.43, 15, 'right']]) { odd.axes[9] = v; ok(`cross ${n}`, only(see(), i)); } odd.axes[9] = 1.29;
odd.axes[4] = 1; ok('the trigger that rests at -1 runs', only(see(), 7)); odd.axes[4] = -1; ok('and not at rest', !see().buttons[7].pressed);
ok('a new visit remembers it', !!new Pads(() => list, store).maps.odd);
pads.busy = 'odd'; ok('during a lesson it does nothing', see() === null); pads.busy = null;
// A button held from the start and a stick held past the time limit must not count twice.
const two = new Lesson(); press(odd, 2); t = 0; const s2 = () => { t += 100; two.feed(odd, t); }; for (let i = 0; i < 5; i++) s2(); press(odd, 2, false); for (let i = 0; i < 3; i++) s2(); press(odd, 2); s2(); press(odd, 2, false); s2(); ok('a button that was held when the lesson began still works', two.i === 1); for (let i = 0; i < 5; i++) s2(); odd.axes[1] = -1; for (let i = 0; i < 60; i++) s2(); ok('a stick held for long is one step', two.i === 2); odd.axes[1] = 0; for (let i = 0; i < 8; i++) s2(); ok('and letting go is not another', two.i === 2 && !two.map.a0);
console.log(bad ? `${bad} failed` : 'all fine'); process.exit(bad ? 1 : 0);
