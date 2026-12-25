// The chapter in Sintra: the light runs from afternoon to sunset, people help and ask for help, and the last train leaves when the sun is down.
import { listen, below } from './air.js';
import { WORDS, TOWNFOLK, QUESTS, TOWN_THOUGHTS, LINES, BUY } from './words.js';
import { $, sheet, shut, toast, sure } from './ui.js';
import { Story, WAYS } from './story.js';
import { TIMES, mixTime, Batch } from './stage.js';
import { mk } from './matrix.js';
import { evening, out, place, lantern } from './evening.js';
import { FIRST, TRACK } from './townfolk.js';
import { PLACES, START } from './atlas.js';
import { OPEN, TRAIN, euros } from './purse.js';
import { SPOTS } from './volta.js';

const { hypot, min, max, abs, floor, sin, cos, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// How long the afternoon lasts, in seconds of walking about: talking and reading stop this clock. After the last light the train still waits for `grace`.
// `late` says what happens to somebody who misses it: 'leaves' (the train goes, and the afternoon starts again) or 'waits' (the light stands still, and so does the train).
export const RULES = { light: 480, grace: 150, late: 'leaves' };
export const LATE = .5, LAST = .9; // from here on people speak of the evening, and of the train that is about to leave
const DUSK = mixTime(TIMES.afternoon, TIMES.sunset, .75), GOLD = mixTime(TIMES.afternoon, TIMES.sunset, .4), HIGH = { ...TIMES.afternoon, sunDir: [-.35, .71, .61] };
const STEPS = [[HIGH, .3, 1.08], [TIMES.afternoon, .3, 1.1], [GOLD, .33, 1.2], [DUSK, .35, 1.32], [TIMES.sunset, .36, 1.42]].map(([t, fill, e]) => ({ ...t, fill, exposure: t.exposure * e, zen: t.zen.map((v, i) => v * [1, 1.06, 1.12][i]) })), HOURS = [17, 18.25, 19, 19.5, 20]; // the clock on the tower tells the same time as the light
const EASEL = [269.5, 107, 402.5], POT = [369, 86, 236], CONES = [[44, 318], [58, 327]], WARM = 240; // Helena's easel, the basin of the fountain, the two towers of the kitchen, how long pastry stays warm

// The day here never jumps: its light is a function of how much of the time is gone.
export function light(u) { const k = min(1, floor(u * 1400) / 1400) * 4, i = min(3, floor(k)); return mixTime(STEPS[i], STEPS[i + 1], ss(0, 1, k - i)); }
export const hour = u => { const k = min(1, u) * 4, i = min(3, floor(k)); return HOURS[i] + (HOURS[i + 1] - HOURS[i]) * (k - i); };

// The ticket of the train: who sells it, who asks for it at the doors, and the machine that pays for it. The arms of people point there. A favour has its own name in the purse, such as `sintra:box`.
const SELLER = 'Sr. Abel', DOOR = 'Dona Júlia', V = SPOTS.sintra.machine, GIVES = Object.keys(QUESTS), gifts = k => `sintra:${k}`;
const says = (n, k) => TOWNFOLK.find(f => f.name === n).say[k], UP = [361, 61, 165], AVENUE = [392, 74, 420];
for (const [l, ...p] of [[LINES.far, [V.x, V.y + 4, V.z]], [says('Benedita', 1), [V.x, V.y + 4, V.z]], [LINES.none, [138, 71, 69]],
  // The way to the train, from the last stop of the tram to the platform. Two places in one sentence come one after the other.
  [says('Sr. Fausto', 1), UP, AVENUE], [says('Dona Emília', 0), [346, 56, 83], UP], [says('Dona Emília', 1), UP], [says('Dona Otília', 0), [95, 98, 350]], [says('Dona Palmira', 2), [157, 95, 404], [236, 92, 350]],
  [says('Sr. Domingos', 1), [374, 88, 186]], [says('Gonçalo', 1), [190, 69, 220]], [says('Rita', 2), [142, 71, 60]], [says('Miguel', 1), [269, 118, 555]], [QUESTS.water.again, [373, 90, 236]], [QUESTS.view.again, [50, 135, 322]]]) WAYS.set(l, p);

// Favours that are still open, for the notebook: who asked, and what of their own words is still true. The last sentence goes when the pastry is cold or the bottle is full, and the picture shows the full bottle: a line in English would give the sentence away.
const cut = l => l.replace(/([.!?]) [^.!?]+[.!?]$/, '$1'), { box: BOX, view: VIEW, water: WATER } = QUESTS;
export const owed = (q, heat) => [q.box === 1 && { k: 'box', who: BOX.who, pt: heat > 0 ? BOX.ask : cut(BOX.ask) }, q.view === 1 && { k: 'view', who: VIEW.who, pt: VIEW.ask }, (q.water === 1 || q.water === 2) && { k: q.water === 2 ? 'full' : 'empty', who: q.by === WATER.from ? WATER.from : WATER.who, pt: q.by === WATER.from ? WATER.give : q.water === 2 ? cut(WATER.ask) : WATER.ask }].filter(Boolean);
// Small pictures of them, in steps like everything else. None shows what an unknown word means: the painting only has a bare patch.
const BOTTLE = 'M6 1h4v2h-1v2h1v1h1v9h-6v-9h1v-1h1v-2h-1z', ICON = {
  box: '<path fill="#f6ecd6" d="M1 4h14v10H1z"/><path fill="#d9c9a6" d="M1 12h14v2H1z"/><path fill="#c8362c" d="M7 4h2v10H7zM1 8h14v2H1zM4 2h3v2H4zM9 2h3v2H9z"/>',
  view: '<path fill="#7a4f2a" d="M0 1h16v14H0z"/><path fill="#8fb8de" d="M2 3h12v10H2z"/><path fill="#2f5a34" d="M2 11h2v-1h3V9h4v1h3v3H2z"/><path fill="#f8f6f0" d="M8 4h4v4H8z"/><path fill="#c9c3b4" d="M8 4h1v1H8zM10 4h1v1h-1zM11 5h1v1h-1zM8 6h1v1H8zM11 7h1v1h-1zM9 7h1v1H9z"/>',
  empty: `<path fill="#c3d3e6" d="${BOTTLE}"/><path fill="#f8f6f0" d="M7 4h2v2h1v8H6V6h1z"/><path fill="#1f4fa3" d="M6 0h4v2H6z"/>`,
  full: `<path fill="#c3d3e6" d="${BOTTLE}"/><path fill="#3f8fd0" d="M7 4h2v2h1v8H6V6h1z"/><path fill="#8cc4ee" d="M7 6h1v7H7z"/><path fill="#1f4fa3" d="M6 0h4v2H6z"/>`,
};

export class Town {
  constructor(o) { this.place = 'sintra'; Object.assign(this, o); this.clock = PLACES[this.place].clock; const { came, ...s } = this.save || {}; this.save = s; this.came = came; this.warned = !!came?.warned; this.u = came ? clamp(came.u, 0, 1 + (RULES.grace - 2) / RULES.light) : clamp(+s.u || 0, 0, 1); this.riders = { l: [], shown: true }; this.street = { l: [] }; this.told = !!s.told || this.place !== START; /* nobody in the old town tells about the last train, that is done at the stop */ this.q = { ...(s.q || {}) }; this.heat = clamp(+s.heat || 0, 0, WARM); this.kept = (s.kept || []).filter(k => QUESTS[k]); this.end = ''; this.t = 0; this.slow = 1; this.phase = ''; this.done = !!s.done; this.look = 0; this.fk = 0; this.fill = -1; this.stage = this.part; this.day(); } // g, S, cam, snd, veil, calm, move, mode, keep, save, home, spot, place: its name in atlas.js, visit
  get part() { return min(4, floor(this.u * 4 + 1e-6)); }
  get card() { return PLACES[this.place].card; }
  // What is saved, and what goes along through a passage. What another place or a newer version has put there stays in it.
  state() { return { ...this.save, on: 1, place: this.place, u: +this.u.toFixed(4), pos: [...this.g.pl.safe, +this.g.pl.yaw.toFixed(2)], told: this.told, q: this.q, heat: Math.round(this.heat), kept: this.kept, done: this.done }; }
  // The same for a walk through a passage, with what no saved game keeps: the last train goes on waiting where it was, its warning does not sound again, and the goal is not news. Whoever opens a saved game after sunset gets the whole `grace` again.
  along() { return { ...this.state(), came: { u: this.u, warned: !!this.warned, goal: this.story.goalKey } }; }
  person(i) { return this.g.actors.folk.find(f => f.i === i); }
  get talk() { return null; }
  get train() { return this.g.actors.train; }
  bye() {} quit() {} ask() {}
  day() { this.S.day = this.u < LATE ? 1 : 2; this.S.k = 1; }
  sky() { const s = this.S.mode === 'title' && this.u < .02 ? light(.45) : light(this.u), k = PLACES[this.place].fill; return { ...s, coast: PLACES[this.place].sea ? 1 + (PLACES[this.place].sea % 1) : 0, eve: evening(this.u), fill: s.fill * (k || 1) }; }
  // The shops close: awnings roll up, racks go inside, one shop after the other. Only what has moved is written again.
  shops() { const l = this.g.moves; if (!l) return; this.hands ??= new Batch(this.g.cat); for (const q of l) { const k = out(q.p.eve, this.u); if (k === (q.k ?? 1)) continue; q.k = k; this.hands.clear(); this.hands.put(q.n, mk(...place(q.p, this.u))); this.g.shift(q.i, this.hands.build().data.subarray(0, 16)); } }
  // Everything back to the arrival, except what the player has learned and done for others.
  again() { this.u = this.stage = 0; this.shown = this.warned = false; /* only now: a moment earlier the last page would open once more */ this.face = undefined; this.end = ''; this.heat = this.look = this.fk = 0; this.fill = -1; this.t = 0; this.g.actors.late(0); this.train.reset(); for (const k in this.q) if (!this.kept.includes(k)) delete this.q[k]; this.day(); if (this.place !== START) { this.visit(START); return; } this.story.lay(); this.move(...PLACES[START].at); this.mode('play'); this.cam.close(3); this.story.goalKey = null; this.story.goal(); this.keep(); setTimeout(() => this.veil.style.opacity = 0, 200); }
  white(f) { this.veil.style.opacity = 1; setTimeout(f, this.calm ? 0 : 320); }
  // ---------- the train ----------
  // The traveller walks to the nearest door and gets in. Whoever is early finds a seat, and the light runs on to the sunset within a few seconds, because the train leaves only then.
  board() {
    if (this.end) return; const { pl, actors: A } = this.g, d = this.train.door(pl.p); this.story.close(); this.S.halt?.(); this.stop(); this.end = 'aboard'; this.t = this.away = this.gaze = 0; this.done = true; this.gate = d[2]; this.early = clamp(1 - this.u, 0, 1); this.mode('leave'); this.keep();
    const block = [...A.folk.filter(f => abs(f.y - 69) < 3).map(f => [f.x + .5, f.z + .5, 2]), ...Array.from({ length: 10 }, (_, k) => [183, 24 + k * 8, 1.7])], way = (a, b, n) => { for (const [x, z, r] of n ? block : []) { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = (x - a[0]) * ux + (z - a[1]) * uz, s = (x - a[0]) * uz - (z - a[1]) * ux; if (t > .5 && t < l - .5 && abs(s) < r) { const g = (s > 0 ? -1 : 1) * (r + .3), m = [min(188.6, x + uz * g), z - ux * g]; return [...way(a, m, n - 1), ...way(m, b, n - 1).slice(1)]; } } return [a, b]; };
    this.path = [...way([pl.p[0], pl.p[2]], [d[0] + .6, d[2]], 3), [TRACK.x - .3, d[2]]]; this.walker = { x: pl.p[0], y: pl.vy, z: pl.p[2], yaw: pl.yaw, ph: 0, amp: 0, go: 0 }; if (this.calm) { this.path = this.walker = null; this.leaving(); } this.stand(block);
  }
  // Where the camera stands, always between the columns and the train and never inside somebody who waits on the platform. From close by it glides there in a straight line, otherwise it cuts: a flight would take it through the roof or far away over the houses.
  stand(block) {
    const g = this.gate, l = block.filter(b => b[0] > 184 && b[1] > g + 6 && b[1] < 114).map(b => b[1]), wall = min(111, ...l) - (l.length ? 3.6 : 0); this.near = wall; this.aisle = block.some(b => b[0] > 184 && b[1] > g - 3 && b[1] < g + 9) ? 187.2 : 184.7; /* past whoever stands beside this door */ this.back = min(g + 21, 108, wall);
    const a = this.cam.pose, b = this.view(innerWidth / innerHeight), e = b.eye, d = e.map((v, i) => v - a.eye[i]), q = hypot(...d), clear = ([x, z, r]) => { const t = clamp(((x - a.eye[0]) * d[0] + (z - a.eye[2]) * d[2]) / (d[0] ** 2 + d[2] ** 2 || 1), 0, 1); return hypot(a.eye[0] + d[0] * t - x, a.eye[2] + d[2] * t - z) > r; };
    if (!this.calm && q < 30 && a.eye[1] < 80 && block.every(clear) && this.cam.sees(a.eye, e)) this.cam.start(() => a, p => p, a.eye.map((v, i) => v + d[i] / 2), 1.1);
  }
  leaving() { if (this.early > .02 && this.u < 1) toast('You find a seat by the window', 'Outside, the evening comes.', 5200); } // nothing here explains what somebody said
  walk(dt) { const w = this.walker, P = this.path; if (P) { let l = 9 * dt * min(1, this.t * 1.6); while (l > 0 && P.length > 1) { const dx = P[1][0] - w.x, dz = P[1][1] - w.z, q = hypot(dx, dz); if (q <= l) { w.x = P[1][0]; w.z = P[1][1]; l -= q; P.shift(); } else { w.x += dx / q * l; w.z += dz / q * l; w.to = Math.atan2(dx, dz); l = 0; } } w.y += (69 - w.y) * min(1, dt * 12); w.ph += 9 * dt * .86; w.amp = min(.62, this.t); if (P.length < 2) { this.path = null; w.to = -PI / 2; this.leaving(); } } else { w.amp = max(0, w.amp - dt * 3); if (this.train.go && !this.train.open) this.walker = null; } const d = (w.to ?? w.yaw) - w.yaw; w.yaw += Math.atan2(sin(d), cos(d)) * min(1, dt * 9); }
  miss() { this.stop(); this.end = 'missed'; this.t = 0; this.train.leave(); this.whistle(); }
  whistle() { const s = this.snd; if (s.ctx && s.on) { s.tone(620, .5, .1, 'square'); s.tone(466, .8, .1, 'square', .1); } }
  // What the sound needs to know: the waiting train, and the hour.
  air(ear, dt) {
    this.hear ??= listen(this.g.world || this.cam.w, this.place); { const to = below(this.cam.w, ear, this.cam.cave(ear)), d = this.deep || 0; this.deep = d + clamp(to - d, -dt * .9, dt * .9); }
    return { hum: this.hum(ear), hush: this.end ? 1 : this.part / 4, ...this.hear(ear, this.cam.yaw, this.deep, dt) };
  }
  hum(ear) { return this.train.gone ? 0 : clamp(1 - hypot(ear[0] - TRACK.x, ear[2] - clamp(ear[2], 20, 90)) / 60, 0, 1); }
  // The camera on the platform: it goes behind the traveller to the door, and then back to look along the train.
  view(asp) {
    const g = this.gate, w = this.path && this.walker, k = ss(0, 1, this.gaze), mix = (a, b, t) => a + (b - a) * t, x = w ? min(w.x, 189) : 189, z = w ? w.z : g, back = this.back, a = [this.aisle, 75.6, clamp(z + 9, min(g + 12, this.near), this.near)], b = [186.6, 75, back];
    const eye = a.map((v, i) => mix(v, b[i], k)), at = [mix(x, 189, .5), 72.2, mix(z, g, .5)].map((v, i) => mix(v, [193, 73.5, back - 70 - min(18, this.train.off * .12)][i], k)), d = at.map((v, i) => v - eye[i]), l = hypot(...d); return { eye, yaw: Math.atan2(d[0], -d[2]), pitch: Math.asin(d[1] / l), fy: asp < 1 ? 1.15 : .84 };
  }
  // The last page of the chapter. Its board hangs on the platform and names the place, and only for somebody who caught the train the ring closes.
  page(title, text, b1, f1, b2, f2) { let f = f1; sheet('Sintra', b => { b.append(el('h3', 'lead', title)); for (const t of text) b.append(el('p', '', t)); if (this.kept.length) b.append(this.shelf()); const r = el('button', 'plain', b1); r.onclick = () => shut(); b.append(r); if (b2) { const s = el('button', 'plain', b2); s.onclick = () => { f = f2; shut(); }; b.append(s); } }, () => f(), true); if (this.end === 'missed') document.querySelector('.end .odd').classList.add('lost'); }
  shelf() { const l = el('ul', 'kept'); for (const k of this.kept) { const i = el('li'); i.append(el('i', `k-${k}`), el('span', '', QUESTS[k].keep)); l.append(i); } return l; }
  words() { const n = this.story.known.size; return `${n} ${n === 1 ? 'word' : 'words'}`; }
  update(dt, live) {
    this.t += dt; const { pl, actors: A } = this.g, on = !this.end && live && !this.story.view && this.S.mode === 'play', last = 1 + (this.long ? 0 : RULES.grace / RULES.light);
    if (on && this.clock) { this.u += dt / (this.long || RULES.light); if (this.u >= last) { this.u = last; if (RULES.late === 'leaves') this.miss(); } if (this.q.box === 1) this.heat = max(0, this.heat - dt); }
    if (this.end === 'aboard') { if (this.walker) this.walk(dt); if (!this.path) { this.gaze = min(1, this.gaze + dt / (this.calm ? .01 : 2.4)); if (this.u < 1) { this.u = min(1, this.u + this.early * dt / (this.calm ? 3 : 2 + 4.5 * this.early)); this.S.k = min(this.S.k, .6); /* the walls take on the new light as fast as they can */ } else if (!this.train.go) { this.train.leave(); this.whistle(); for (const f of A.folk) if (f.x > 184 && abs(f.y - 69) < 3 && f.z < 114) f.wave = 6; } else this.away += dt; } }
    if ((this.u < LATE ? 1 : 2) !== this.S.day) this.day(); A.late((this.u > LATE) + (this.u > LAST)); if (this.part !== this.stage) { const n = this.stage = this.part, bell = v => { if (this.snd.ctx && this.snd.on) this.snd.bell(v); }; if (n && !this.end) for (let k = 0; k < (n === 4 ? 8 : 1); k++) setTimeout(() => !this.end && this.part === n && this.g.actors === A && bell(clamp(.16 - hypot(pl.p[0] - 154, pl.p[2] - 480) / 3400, .05, .16)), k * 1700); }
    this.shops(); if (!this.warned && this.u > 1 + (last - 1) * .6 && !this.end) { this.warned = true; this.whistle(); }
    this.g.first = this.fk > .3 || this.end === 'aboard' || !!this.story?.call?.see; this.g.boarder = this.end === 'aboard' ? this.walker : null; this.g.stage = this.end === 'missed' ? 0 : this.part; this.g.hour = hour(this.u); this.fk = clamp(this.fk + (this.look && !this.end ? dt : -dt) / (this.calm ? .01 : .7), 0, 1); if (this.look && (!live || hypot(pl.p[0] - EASEL[0], pl.p[2] - EASEL[2]) > 12)) this.stop(); if (this.look) { this.cam.hand = 0; if (this.fk >= 1) this.seek(dt); }
    if (this.fill >= 0) this.pour(dt, live); pl.carry = this.q.box === 1 || !!this.story.slot && this.story.purse.bag.length > 0; this.g.things = this.things();
    if (this.end === 'aboard' && !this.shown && this.away > (this.calm ? 3 : 8)) { this.shown = true; this.page('To Lisbon', [`The doors close, and Sintra slips away behind the trees. The tram, the station, the last train: you found the way in Portuguese${this.story.known.size ? `, with ${this.words()} in your notebook` : ''}.`, this.kept.length ? 'And you do not leave with empty hands.' : 'There were people in the old town who could have used some help. Maybe next time.'], 'Back to Azenhas do Mar', () => this.home(), 'Another afternoon in Sintra', () => this.white(() => this.again())); }
    if (this.end === 'missed' && !this.shown && this.train.gone && !this.story.view && live) { this.shown = true; this.page('The train has left', ['The sun is down, and the rails are empty. The people of Sintra will not let you sleep on a bench, and tomorrow there is another last train.', `You keep ${this.story.known.size ? `your ${this.words()}` : 'your notebook'}, everything in your bag and your purse, and everything you were given.`], 'Try again from the tram stop', () => this.white(() => this.again())); }
  }
  // ---------- the painting: look through its frame until both towers of the kitchen are in it ----------
  // Dona Júlia on the platform, as the walker sees her (they are not drawn, the eye may be inside them), between the train and the thin columns at x = 183, which are neither solid nor in the way of `sees`. `at` is what the picture is about: the lens is sharp there, and nothing thins out for the walker.
  shout(f) { const x = f.x + .5, z = f.z + .5, eye = [x + .4, f.y + 6.6, z + Math.sign(this.g.pl.p[2] - z || 1) * (innerWidth < innerHeight ? 13 : 9.3)], v = [x - eye[0], f.y + (innerHeight < 460 ? 6.2 : 4.5) - eye[1], z - eye[2]]; return { eye, yaw: Math.atan2(v[0], -v[2]), pitch: Math.atan2(v[1], hypot(v[0], v[2])), fy: .85, at: [x, f.y, z] }; }
  frame(fol) { const k = this.fk, call = this.story?.call; if (call?.see) return this.shout(call.f); if (!k) return fol; const e = k * k * (3 - 2 * k), { pl } = this.g, c = this.cam, eye = [EASEL[0] - 2.6, EASEL[1] + 7.4, EASEL[2] - 3.4], yaw = c.yaw, pitch = clamp(c.pitch + .76, -.32, .36), mix = (a, b) => a + (b - a) * e; return { eye: fol.eye.map((v, i) => mix(v, eye[i])), yaw: mix(yaw + Math.atan2(sin(fol.yaw - yaw), cos(fol.yaw - yaw)), yaw), pitch: mix(fol.pitch, pitch), fy: mix(fol.fy, innerWidth < innerHeight ? .95 : .7) }; }
  start() { this.story.close(); this.look = 1; this.hold = 0; this.cam.yaw += 1.1; this.box().hidden = false; document.body.classList.add('looking'); }
  stop() { this.look = 0; this.box().hidden = true; document.body.classList.remove('looking'); }
  box() { let e = $('frame'); if (!e) { e = el('div'); e.id = 'frame'; e.append(el('i')); $('hud').before(e); } return e; }
  seek(dt) {
    const e = this.box(), r = e.firstChild.getBoundingClientRect(), inside = CONES.every(([x, z]) => [[126, 0], [163, 0]].every(([y]) => { const p = this.spot([x, y, z]); return p && p[0] > r.left && p[0] < r.right && p[1] > r.top && p[1] < r.bottom; }));
    this.hold = inside ? this.hold + dt : max(0, this.hold - dt * 2); e.style.setProperty('--k', min(1, this.hold).toFixed(2)); e.classList.toggle('on', inside); if (this.hold < 1) return;
    this.stop(); const f = this.g.actors.folk.find(q => q.name === QUESTS.view.who); f.saying = QUESTS.view.done; this.story.sayKey = ''; this.story.earn('view'); this.story.gain('view'); this.g.pl.yaw = Math.atan2(f.x - this.g.pl.p[0], f.z - this.g.pl.p[2]); this.cam.yaw = PI - this.g.pl.yaw;
  }
  // ---------- the bottle under the spout: take it away when it is full, not later ----------
  pour(dt, live) { const a = $('act'); this.fill += dt / 3.4; if (!live) { this.fill = -1; return; } a.style.setProperty('--fill', clamp(this.fill, 0, 1).toFixed(3)); if (this.fill > 1.22) { this.fill = -1; toast('Too much', 'It runs over your shoes. Empty it and try again.', 3200); if (this.snd.ctx && this.snd.on) this.snd.event(['splash', .4]); } }
  // What lies around because somebody needs it, and what the player carries.
  things() { const s = lantern(this.u), l = [...s && this.place === 'sintra' ? this.tables ??= (this.g.actors.w.props.filter(p => p.t === 'table')) : []].map(p => ({ n: 'lantern', x: p.x - .35, y: p.y + 2.75, z: p.z + .1, r: p.x, s })); l.push({ n: 'pEasel', x: EASEL[0], y: EASEL[1], z: EASEL[2], r: 1.2, s: 1 }); return this.end === 'aboard' || this.story?.call?.see ? l : [...l, ...this.carried()]; }
  carried() {
    const l = [], { pl } = this.g, sn = sin(pl.yaw), cs = cos(pl.yaw), s = this.q;
    if (s.box === 1 && !this.look) { const down = !!this.story.slot /* on the ground beside them while both hands are at the machine */, x = pl.p[0] + (down ? -cs * 1.9 : sn * 1.75), z = pl.p[2] + (down ? sn * 1.9 : cs * 1.75), y = pl.vy + (down ? 0 : 2.7 + abs(sin(this.t * 5)) * .1 * min(1, pl.speed / 10)); l.push({ n: 'pastry', x, y, z, r: pl.yaw }); const h = this.heat / WARM; for (let k = 0; k < 5; k++) { const t = (this.t * .5 + k / 5) % 1; if (h > .04) l.push({ n: 'smoke', x: x + sin(t * 5 + k * 2) * .35, y: y + 1.1 + t * 2.8, z: z + cos(t * 4 + k) * .3, r: k + t, s: (.12 + t * .3) * (.35 + .65 * h) * (1 - t * .7) }); } }
    if (this.fill >= 0) l.push({ n: 'bottle', x: POT[0] + 4.2, y: POT[1] + 2.4, z: POT[2], r: 0, s: 1 }); else if (s.water > 0 && s.water < 9) l.push({ n: s.water === 2 ? 'bottle' : 'bottle0', x: pl.p[0] - sn * .9 + cs * .5, y: pl.vy + 2.3, z: pl.p[2] - cs * .9 - sn * .5, r: pl.yaw }); return l;
  }
}

export class TownStory extends Story {
  constructor(o) { super(o); const q = this.trip.q; if (q.water && !q.by) q.by = this.all.find(f => f.name === WATER.who)?.met ? WATER.who : WATER.from; } // older saves do not say who asked
  get all() { return this.g.actors.folk; }
  get here() { return 'sintra'; } get fare() { return TRAIN; } get paid() { return !OPEN || !this.purse || this.purse.ticket; } get givers() { return GIVES.map(gifts); }
  get owing() { return !this.paid && this.purse.train === 2; }
  // Saves from before the ticket: whoever has caught the train already has one, and whoever has done a favour gets its empties now.
  lay() { const P = this.purse, T = this.trip; if (OPEN && P) { P.train ??= T.done ? 4 : 0; this.late = GIVES.filter(k => (T.kept.includes(k) || k === 'box' && T.q.box === 1) && P.gift(gifts(k), QUESTS[k].gives)).length; } super.lay(); }
  person(i) { return this.trip.person(i); }
  get thoughts() { return TOWN_THOUGHTS; }
  state() { const s = super.state(); return { ...s, step: 7, seen: true, met: [...(this.before || []), ...s.met] }; }
  // Goals use only words that the player knows, and never explain a line.
  goal() {
    const T = this.trip, q = k => this.known.has(k), miss = ['comboio', 'pôr do sol', 'estação'].find(k => this.heard.has(k) && !q(k)); let t;
    const P = this.purse, near = T.g.pl && T.place === 'sintra' && hypot(T.g.pl.p[0] - 186, T.g.pl.p[2] - 60) < 44, own = OPEN && P?.ticket && (q('bilhete') ? 'You have a ticket. ' : P.train === 4 ? ' ' : 'That was the right answer. ');
    if (T.look) t = 'Turn until the missing piece is inside the frame.'; else if (!T.told) t = 'The end of the line, but Lisbon is still far away. Talk to the people at the stop.'; else if (this.owing) t = this.money(); else if (own) t = `${own}${!q('comboio') ? 'What does “comboio” mean?' : near ? 'Get on the train.' : q('estação') ? 'Go to the station and catch the train.' : 'Catch the last train.'}`.trim(); else if (!this.paid && P.train === 1) t = q('bilhete') ? 'You need a ticket. Sr. Abel sells them, out on the street.' : 'What does “bilhete” mean? Find someone who can teach you that word.'; else if (near && q('comboio')) t = this.paid ? 'Get on the train.' : 'There is the train. Talk to the people here.'; else if (q('comboio') && q('estação')) t = q('pôr do sol') ? 'Go to the station and catch the last train before sunset.' : this.heard.has('pôr do sol') ? 'Go to the station. And what does “pôr do sol” mean?' : 'Go to the station, where the train is.'; else t = miss ? `What does “${miss}” mean? Find someone who can teach you that word.` : 'Which way to Lisbon? Ask the people around you.';
    if (!T.clock && !T.look) t = 'Take your time and look around. The sun waits until you are back in the town.'; if (T.end) t = ''; if (T.came) { this.goalKey = T.came.goal; T.came = null; } if (t === this.goalKey) return; this.goalKey = t; const e = $('goal'); e.hidden = !t; e.textContent = t; e.classList.remove('new'); void e.offsetWidth; e.classList.add('new');
  }
  // The same for the money, once Sr. Abel has named the price.
  money() { const P = this.purse, k = this.need(), q = this.known.has('garrafa') && this.known.has('máquina'); return this.bill ? 'Sr. Abel holds out his hand.' : P.cents >= TRAIN ? 'You have the money. Go back to Sr. Abel.' : !P.cents && !(this.heard.has('garrafa') && this.heard.has('máquina')) ? 'Sr. Abel is still waiting for an answer. Talk to him again.' : k && !P.cents ? `What does “${k}” mean? Find someone who can teach you that word.` : P.worth >= TRAIN ? q ? 'Your bag is full enough. Take it to the machine in the old town.' : 'Your bag is full enough. Take it to where the coins came from.' : q ? 'Collect bottles and cans, and take them to the machine in the old town.' : 'It is not enough yet for Sr. Abel. Look around the town for more.'; }
  need() { const P = this.purse; if (!this.trip.told || this.owing && P.cents >= TRAIN) return ''; return (this.owing ? ['garrafa', 'máquina'] : P?.ticket ? ['comboio'] : [...!this.paid && P.train === 1 ? ['bilhete'] : [], 'comboio', 'pôr do sol', 'estação']).find(k => this.heard.has(k) && !this.known.has(k)) || ''; }
  // A golden mark: Sr. Fausto at first, then whoever teaches the word that is needed, whoever has empties to give, and Sr. Abel when it is time to buy.
  helps(i) { const k = this.need(), p = TOWNFOLK[i - FIRST], P = this.purse; if (!this.trip.told) return i === FIRST; if (k) return p.teaches.includes(k); if (this.paid || !P.train) return false; if (p.name === SELLER) return P.train === 1 || P.cents >= TRAIN; return this.owing && P.worth < TRAIN && GIVES.some(q => QUESTS[q].who === p.name && !P.gave.includes(gifts(q))); }
  settles(f) { const P = this.purse, q = this.trip.q, n = TOWNFOLK[f.i - FIRST]?.name; return !!this.trip.told && (n === SELLER ? q.box === 1 || !this.paid && (P.train < 2 || P.cents >= TRAIN) : n === QUESTS.box.who ? !q.box : n === QUESTS.view.who ? !q.view : n === QUESTS.water.who && (!q.water || q.water === 2)); }
  talk(f) { this.over = this.call = null; this.S.halt?.(); this.who = f; this.quiet = 0; this.S.busy = true; if (this.owing && f.name === SELLER) { this.bill = true; f.saying = LINES.waits; this.sayKey = ''; this.speech(f); this.goal(); } if (f.i === FIRST && !this.trip.told) { f.saying = f.say[0]; f.point = 6.4; this.trip.told = true; this.sayKey = ''; this.speech(f); this.goal(); this.keep(); } this.menu(); }
  says(f, line, then) { f.saying = line; f.met = true; this.sayKey = ''; this.speech(f); if (then !== false) this.menu(); }
  gain(k) { const T = this.trip; T.q[k] = 9; if (!T.kept.includes(k)) T.kept.push(k); toast(QUESTS[k].keep, 'Yours to keep. Your notebook lists it.', 4200); if (this.snd.ctx && this.snd.on) this.snd.chime(5); this.keep(); }
  // The two empties that come with a favour, once.
  earn(k) { const ok = OPEN && !!this.purse?.gift(gifts(k), QUESTS[k].gives); if (ok) this.clink(); return ok; }
  // Sr. Abel names the price, and takes the money or shows the way to the machine.
  price(f) { this.quiz = null; this.purse.train = 2; this.bill = true; this.sound(s => s.chime(2)); this.says(f, LINES.train); this.goal(); this.keep(); }
  pay() { const f = this.who, P = this.purse; this.bill = false; if (P.pay(TRAIN)) { P.train = 3; this.coins(3); this.sound(s => s.chime(6)); this.says(f, LINES.aboard); } else this.says(f, LINES.far); this.goal(); this.keep(); }
  // Without a ticket nobody gets on: Dona Júlia calls it over the platform. Roofs hide her from afar, so the picture shows her until the walker goes on.
  refuse() { const f = this.all.find(q => q.name === DOOR), P = this.purse; P.train = max(P.train, 1); this.S.halt?.(); this.call = f && { f, t: 0 }; if (f) f.wave = 1.7; this.sound(s => s.tone(392, .06, .22, 'square')); this.goal(); this.keep(); }
  calls(dt, live) {
    const c = this.call, { actors: A, pl, cam, inp } = this.g; if (!c) return; const f = c.f, x = f.x + .5 - pl.p[0], z = f.z + .5 - pl.p[2], d = hypot(x, z); c.t += dt; if (!live || this.view || c.t > 5.5 || d > 70) { this.call = null; f.saying = null; return; }
    A.talk = f; f.saying = LINES.none; c.see = d > 9 && !c.gone && !cam.fly; if (inp?.m > .2) c.gone = true; if (d > 9) { const w = Math.atan2(-x, -z) - (c.yaw ??= f.yaw); f.yaw = c.yaw += Math.atan2(sin(w), cos(w)) * (1 - Math.exp(-6 * dt)); }
  }
  screen() { if ([1, 2].includes(this.trip.q.water)) toast(euros(0), 'The bottle you carry belongs to somebody. The machine does not get it.', 3600); else super.screen(); }
  // A favour begins. Once the talk is over, a line on the screen says where to look it up.
  take(k, line, who) { const q = this.trip.q; q[k] = 1; if (k === 'water') q.by = who; this.fresh = who; this.says(this.who, line); this.keep(); }
  menu() {
    const f = this.who, p = TOWNFOLK[f.i - FIRST], T = this.trip, P = this.purse, q = T.q, o = [], need = this.need(); if (!p) return; const bye = () => { o.push({ t: 'Goodbye', f: () => this.close() }); this.panel(p.name, o); };
    if (this.quiz === f) { for (const [pt, no] of BUY) o.push({ pt, f: () => no ? this.says(f, no) : this.price(f) }); bye(); return; } if (this.bill) o.push(this.hand());
    for (const k of p.teaches) if (!this.known.has(k)) o.push({ t: this.heard.has(k) ? `What does “${k}” mean?` : `How do you say “${WORDS[k][1]}”?`, hot: k === need, f: () => { this.learn(k, f); this.menu(); } });
    const say = (l, then) => this.says(f, l, then), end = (k, l) => { say(l, false); if (k !== 'box') this.earn(k); this.gain(k); this.menu(); };
    // the warm box
    if (p.name === QUESTS.box.who && q.box !== 9) { const B = QUESTS.box; if (this.asked) for (const [pt, ok] of B.check) o.push({ pt, f: () => { if (!ok) { say(B.wrong); return; } this.asked = false; T.heat = WARM; this.take('box', this.earn('box') ? `${B.again} ${B.gift}` : B.again, p.name); } }); else if (q.box) o.push({ t: 'Where does the box go again?', f: () => say(B.wrong.replace(/^.*?! /, '')) }); else o.push({ t: 'Can I help you with something?', f: () => { this.asked = true; say(B.ask); } }); }
    if (p.name === QUESTS.box.to && q.box === 1) o.push({ t: 'This box is for you', hot: true, f: () => end('box', T.heat > 0 ? QUESTS.box.warm : QUESTS.box.cold) });
    // the painting
    if (p.name === QUESTS.view.who && q.view !== 9) o.push(q.view ? { t: 'What is missing?', f: () => say(QUESTS.view.again) } : { t: 'Is something wrong with your painting?', f: () => this.take('view', QUESTS.view.ask, p.name) });
    // water
    if (p.name === QUESTS.water.who && q.water !== 9) { if (q.water === 2) o.push({ t: 'Here, this is for you', hot: true, f: () => end('water', QUESTS.water.done) }); else o.push(q.water && q.by === p.name ? { t: 'Where can I fill it?', f: () => say(QUESTS.water.again) } : { t: 'Are you all right?', f: () => this.take('water', QUESTS.water.ask, p.name) }); } // also for whoever has the bottle from the man at the fountain
    if (p.name === QUESTS.water.from && !q.water) o.push({ t: 'The people down there look hot', f: () => this.take('water', QUESTS.water.give, p.name) });
    if (p.name === SELLER && !this.paid) { if (!this.owing) o.unshift({ t: 'I would like to go to Lisbon', hot: P.train === 1 && !need, f: () => { this.quiz = f; this.says(f, LINES.where); } }); }
    else if (['Sr. Fausto', 'Dona Emília', 'Dona Palmira', 'Sr. Domingos', 'Gonçalo', 'Rita', SELLER].includes(p.name)) o.push({ t: 'How do I get to Lisbon?', f: () => say({ 'Sr. Fausto': p.say[1 + ((this.way = (this.way | 0) + 1) + 1 & 1)], 'Dona Emília': p.say[(this.n = (this.n | 0) + 1) & 1], 'Dona Palmira': p.say[2], 'Sr. Domingos': p.say[1], 'Gonçalo': p.say[1], 'Rita': p.say[2], 'Sr. Abel': (T.u > LAST ? p.last : p.say)[0] }[p.name]) });
    bye();
  }
  close() { this.asked = false; super.close(); if (this.fresh && !this.trip.end) toast(this.fresh, 'You can read it again in your notebook', 4200); this.fresh = ''; }
  // What stands around and can be used.
  offer(f, riding) {
    const T = this.trip, { pl, actors: A } = this.g, p = pl.p, near = (q, r) => hypot(q[0] - p[0], q[2] - p[2]) < r && abs(q[1] - p[1]) < 5; if (T.end) return ['', null];
    const d = A.train.door(p); if (pl.speed > 2 && this.g.inp.m > .2) T.face = pl.yaw; /* not while they glide to a stop: then they already turn to whoever speaks */ const way = T.face ?? pl.yaw, to = (x, z) => { x -= p[0]; z -= p[2]; const q = hypot(x, z) || 1; return q * (1.6 - (x * sin(way) + z * cos(way)) / q); }; // a person next to an open door: first comes what is closer and what the player walked towards. Where they look says nothing, because everybody who stands still turns to the people around them.
    if (d && near(d, p[0] > 182 ? 17 : 9) && !(f && to(f.x + .5, f.z + .5) < to(190.5, d[2]))) return this.call ? ['', null] : ['Get on the train', () => this.paid ? T.board() : this.refuse()];
    if (T.look) return ['Step back', () => T.stop()]; if (T.q.view === 1 && near([EASEL[0] - 2, EASEL[1], EASEL[2]], 5.5)) return ['Look through the frame', () => T.start()];
    if (T.fill >= 0) return ['Take it away', () => { const v = T.fill; T.fill = -1; if (v < .86) toast('Not full yet', 'Only a few sips. Try again.', 2800); else { T.q.water = 2; toast('Full to the brim', 'And cold. Somebody will be glad.', 3000); if (this.snd.ctx && this.snd.on) this.snd.chime(4); this.keep(); } }];
    if (T.q.water === 1 && near(POT, 9)) return ['Hold the bottle under the water', () => { T.fill = 0; }];
    return this.till(f) || (f && !(this.call && hypot(f.x - p[0], f.z - p[2]) > 9) ? [`Talk to ${TOWNFOLK[f.i - FIRST].name}`, () => this.talk(f)] : ['', null]);
  }
  key(c) { if (c === 'Escape' && this.trip.look) { this.trip.stop(); return true; } return super.key(c); }
  update(dt, live, vis) { this.calls(dt, live); this.goal(); super.update(dt, live, vis); if (this.late && live && !this.view && this.S.mode === 'play') { this.late = 0; toast('Something clinks', 'The people you helped have put empties into your bag.', 5200); this.keep(); } $('act').classList.toggle('pour', this.trip.fill >= 0); const n = this.due().length; if (n !== this.dueN) { this.dueN = n; document.body.classList.toggle('due', n > 0); $('bBook').setAttribute('aria-label', `Notebook with the words you know${n ? `, and ${n} open ${n === 1 ? 'favour' : 'favours'}` : ''}`); } }
  due() { return owed(this.trip.q, this.trip.heat); }
  dues(l) { const u = el('ul', 'dues'); for (const { k, who, pt } of l) { const i = el('li'), d = el('div'), b = el('b'); i.innerHTML = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${ICON[k]}</svg>`; b.lang = 'pt-PT'; d.append(el('strong', '', who), this.text(b, pt)); i.append(d); u.append(i); } return u; }
  marker() { const P = this.purse; if (this.trip.end) return null; if (this.owing && P.cents < TRAIN) return this.known.has('máquina') || P.cents ? [V.x - 1, V.y, V.z] : null; return this.known.has('estação') || OPEN && P?.train ? [137, 72, 60] : null; }
  book() { sheet('My notebook', b => { const n = this.known.size, T = this.trip, open = this.due(); if (open.length) b.append(el('h3', '', open.length === 1 ? 'An open favour' : 'Open favours'), this.dues(open)); b.append(el('p', '', n ? `${n} of ${Object.keys(WORDS).length} words, the way they are said in Portugal. They show their meaning when people use them.` : 'No words yet. Everyone you meet can teach you one or two.')); if (T.kept.length) b.append(el('h3', '', 'Things you were given'), T.shelf()); const l = el('dl', 'words'); for (const k of this.known) l.append(el('dt', '', WORDS[k][0]), el('dd', '', WORDS[k][1])); b.append(l);
    b.append(sure('Back to the last tram stop', 'The afternoon in Sintra starts again. You keep your words, your bag and your purse, and what you were given. Go back to the stop?', 'Start the afternoon again', 'Keep playing', () => { shut(); T.white(() => T.again()); }), sure('Back to Azenhas do Mar', 'The village by the sea is built again, which takes a moment. The tram will bring you back here. Leave Sintra?', 'Leave Sintra', 'Stay', () => { shut(); T.home(); })); }); }
}
