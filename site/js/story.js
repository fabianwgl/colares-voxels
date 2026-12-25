// The way back to Lisbon: talking to people, learning words, and the steps that lead to the tram.
import { WORDS, FOLK, RIDERS, STREET, PEOPLE, GUARD, GIFTS, LINES, REPLIES, SHOW, THOUGHTS, parse, now } from './words.js';
import { $, toast, sheet, shut, sheetOpen, sure, wallet } from './ui.js';
import { STOP } from './tram.js';
import { OPEN, EACH, FARE, GIFT, euros } from './purse.js';
import { SPOTS, before, mouth } from './volta.js';

const { hypot, min, floor, random } = Math, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
// 0 lost, 1 heard of the elétrico, 2 knows it is a tram, 3 heard "escola", 4 knows it is the school, 5 the tram man asks, 6 has a ticket, 7 on the tram
// Whoever has asked for the ticket in Portuguese knows the price from then on (`asked` in purse.js) and stays at step 4 until it is paid.
// Where a line sends the tourist, for the arm of whoever says it: the line, and the places it speaks of, one after the other. A number is a lost tile (`TILES` in world.js), `any` the nearest one that is still missing.
const HERE = 'azenhas', V = SPOTS[HERE].machine, volta = [[V.x, V.y + 4, V.z]], stop = [[STOP[0], STOP[1] + 4, STOP[2]]], said = (i, n) => FOLK[i].say[n];
export const WAYS = new Map([...LINES.stop.map(l => [l, stop]), [said(0, 1), [10]], [said(1, 1), ['any']], [said(2, 1), [4]], [said(3, 1), [1]], [said(5, 1), [9]], [said(6, 1), [3]], [said(7, 1), [7]], ...[LINES.short, said(5, 2), said(6, 2), ...Object.values(GIFTS).map(q => q.done)].map(l => [l, volta])]);
// How wide a text is, to let a long meaning reach over the gaps beside a short word.
let pen; const width = (t, px) => { pen ??= document.createElement('canvas').getContext('2d'); pen.font = `600 ${px}px ${getComputedStyle(document.body).fontFamily}`; return pen.measureText(t).width; };
export class Story {
  constructor({ g, S, snd, keep, save, board, touch, trip, purse }) {
    Object.assign(this, { g, S, snd, keep, board, touch, trip, purse }); g.settles = f => this.settles(f); this.vend = g.actors.w.props.find(p => p.n === 'volta'); this.slot = this.quiz = null; const s = save || {}; this.step = s.step | 0; this.seen = !!s.seen; this.known = new Set((s.known || []).filter(k => WORDS[k])); this.heard = new Set((s.heard || []).filter(k => WORDS[k])); if ((this.step === 4 || this.step === 5) && !purse?.asked) this.step = this.known.has('escola') ? 4 : this.known.has('elétrico') ? (this.heard.has('escola') ? 3 : 2) : +this.heard.has('elétrico'); /* older versions skipped steps */ this.back = this.step; this.view = null; this.who = null; this.quiet = 0; this.th = null; this.peek = null; this.goalKey = ''; this.actKey = ''; this.sayKey = '';
    for (const i of s.met || []) { const f = this.person(i); if (f) f.met = true; } if (this.step === 6) g.actors.tram.call(); this.lay(); this.goal();
    if (!$('say').querySelector('em')) $('say').append(el('em')); $('act').onclick = () => { this.actFn?.(); $('act').blur(); }; $('look').onclick = () => { this.look(); $('look').blur(); };
  }
  state() { return { step: this.step === 5 ? this.back : this.step, seen: this.seen, known: [...this.known], heard: [...this.heard], met: this.all.filter(f => f.met).map(f => f.i) }; }
  get all() { return [...this.g.actors.folk, ...this.trip.riders.l, ...this.trip.street.l]; }
  person(i) { return this.g.actors.folk[i] || this.trip.person(i - FOLK.length); }
  restart() { this.purse?.clear(); this.slot = null; this.step = 0; this.seen = false; this.known.clear(); this.heard.clear(); for (const f of this.all) { f.met = false; f.saying = null; } this.g.actors.tram.keep = false; this.lay(); this.goal(); this.keep(); }
  unknown() { const { folk } = this.g.actors, near = new Set((this.g.ride ? this.all.filter(f => !folk.includes(f)) : folk).flatMap(f => PEOPLE[f.i].teaches)), l = [...this.heard].filter(k => !this.known.has(k) && near.has(k)); /* only what somebody here can explain */ return l[random() * l.length | 0]; }
  learned() { const l = [...this.known]; return l[random() * l.length | 0]; }

  // ---------- text with words that open up as they are learned ----------
  text(box, line) { box.replaceChildren(); const l = parse(line), on = i => l[i] && this.known.has(l[i][1]), close = (i, d) => on(i + d) || (l[i + d]?.[0].length < 3 && on(i + 2 * d)); for (const [i, [t, k]] of l.entries()) { if (!k) box.append(t); else if (this.known.has(k)) { const r = el('ruby', 'w on', t), m = WORDS[k][1], e = Math.min(9, (width(m, 12) - width(t, 17)) / 2 - 2); r.append(el('rt', '', m)); if (e > 0) { if (!close(i, -1)) r.style.marginLeft = -e + 'px'; if (!close(i, 1)) r.style.marginRight = -e + 'px'; } box.append(r); } else box.append(el('i', 'w', t)); } return box; }
  speech(f) { // fills the bubble, returns a key that changes with its content
    const L = now(f.saying || f.say[f.line], this.S.day), key = `${f.i}:${L.word || L}:${this.known.size}`; if (key === this.sayKey) return; this.sayKey = key; const [b, s] = $('say').children;
    if (L.word) { b.textContent = WORDS[L.word][0]; s.textContent = WORDS[L.word][1]; if (WORDS[L.word][2]) s.append(el('small', '', WORDS[L.word][2])); $('say').classList.add('teach'); return; } $('say').classList.remove('teach'); this.text(b, L); const ks = parse(L).map(q => q[1]).filter(Boolean); for (const k of ks) if (!this.heard.has(k)) { this.heard.add(k); this.keep(); } s.textContent = '';
  }

  // Whoever sends the player somewhere points there while the line is on the screen, until the talk is over.
  point(f) {
    const A = this.g.actors, L = f && (f.saying || f.say[f.line]), to = L && this.over !== L && WAYS.get(L); if (this.led && (!to || this.led !== f)) { A.guide(this.led, null); this.led = this.ledTo = null; } if (this.over !== L) this.over = null; if (!to) return;
    if (this.ledTo !== L) { this.ledTo = L; const near = [...A.tiles].filter(s => !s.got).sort((a, b) => hypot(a.x - f.x, a.z - f.z) - hypot(b.x - f.x, b.z - f.z))[0]; this.aims = to.map(p => p === 'any' ? near : A.tiles[p] || p).filter(Boolean).map(p => Array.isArray(p) ? p : [p.x, p.y + 3, p.z]); } if (this.aims.length) { this.led = f; A.guide(f, this.aims); }
  }

  // ---------- bag, purse and machine ----------
  // What is different in another town (town.js): its name in SPOTS, what the ticket costs there and whether it is paid, and who has empties to give away.
  get here() { return HERE; } get fare() { return FARE; } get paid() { return this.step >= 6; } get givers() { return Object.keys(GIFTS).map(i => FOLK[i].name); }
  // What lies around is what nobody has picked up yet. Before the ticket there is always enough of it to pay for one.
  lay() { const P = this.purse, l = this.g.actors.empties?.l, H = this.here; if (!P || !l?.length) return; if (!this.paid && P.short(H, l.length, this.givers, this.fare)) P.refill(H, this.givers); for (const e of l) e.got = P.has(H, e.i); }
  // What the map says about the turquoise sign, from the first find on. Not in the words of Sr. Alberto, or it would translate them, until the player has understood him or has used the machine.
  get note() { const P = this.purse; return !P?.used || !this.vend ? '' : P.cents || this.known.has('garrafa') && this.known.has('máquina') ? 'Take empty bottles and cans to the machine, the turquoise sign.' : 'What you have picked up is worth something at the turquoise sign.'; }
  // The price has been named and is not paid yet.
  get owing() { return OPEN && !!this.purse?.asked && this.step < 6; }
  sound(f) { if (this.snd.ctx && this.snd.on) f(this.snd); }
  // Whoever walks over an empty has it. The first one tells what it may be good for.
  gather() {
    const { actors: A, pl } = this.g, P = this.purse, e = P && this.S.mode === 'play' && A.empties?.near(pl.p); if (!e) return; const first = !P.got[this.here], can = e.k === 'can'; A.empties.take(e); if (!P.find(this.here, e.i, e.k)) return;
    A.burst('foam', 7, e.x, e.y + .6, e.z, 5, { s: .14, g: 22, life: .55, up: 1.3 }); this.sound(s => { s.hit(can ? 4200 : 1500, 5, 'bandpass', .3, .07, 1.3); for (const [i, f] of (can ? [2350, 3150] : [780, 1170]).entries()) s.tone(f, .05, .16, 'triangle', .02 + i * .07); }); if (first) toast(can ? 'An empty can' : 'An empty bottle', 'Somebody left it lying here. Into the bag with it.', 4200); this.goal(); this.keep();
  }
  glints(live, vis) {
    const E = this.g.actors.empties, { pl } = this.g; if (!E) return; const l = E.hints(pl.p), box = $('glints').children;
    for (let i = 0; i < box.length; i++) { const [d, e] = live && l[i] || [], q = e && vis([e.x, e.top + .4, e.z]), s = box[i]; if (s.hidden !== !q) s.hidden = !q; if (!q) continue; e.star = true; const c = d < 18 ? 'near' : ''; if (s.className !== c) s.className = c; s.style.transform = `translate(${q[0].toFixed(1)}px, ${q[1].toFixed(1)}px)`; }
  }
  clink() { this.sound(s => { for (let i = 0; i < GIFT; i++) { s.hit(1500, 5, 'bandpass', .3, .07, 1.3, i * .16); s.tone(780 + i * 190, .05, .16, 'triangle', .02 + i * .16); } s.chime(3); }); } // two empties go into the bag
  coins(n) { this.sound(s => { for (let i = 0; i < n; i++) s.tone(1960 + i % 2 * 390, .035, .16, 'square', i * .09); }); }
  gift(f) { const G = GIFTS[f.i]; this.quiz = null; f.saying = G.done; f.met = true; this.sayKey = ''; if (this.purse.gift(f.name, G.gives)) this.clink(); this.goal(); this.keep(); }
  // One press, and the whole bag goes in, one after the other, a little faster each time. Whoever walks away stops it, and the rest stays in the bag.
  // The walker steps to the left of the opening and the camera looks from the right, or the hat would hide where the empties go in.
  feed() { this.S.halt?.(); this.slot = { t: 0, n: 0, sum: 0, rest: 0 }; }
  swallow(dt, live, vis) {
    const Q = this.slot, m = this.vend, { pl, cam, actors: A } = this.g, P = this.purse, e = $('till'), E = A.empties; if (!Q) { if (!e.hidden) e.hidden = true; return; }
    if (!live || !before(m, pl.p) || Q.rest > 1.7) { this.slot = E.fly = null; pl.carry = false; e.hidden = true; if (this.owing) this.goal(); return; }
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hole = mouth(m), to = Math.atan2(hole[0] - pl.p[0], hole[2] - pl.p[2]); pl.yaw += wrap(to - pl.yaw) * min(1, dt * 9); cam.hold = 1; if (!(this.g.inp?.m > .1)) { const c = Math.cos(m.r), s = Math.sin(m.r), dx = m.x - 1.5 * c + 4.3 * s - pl.p[0], dz = m.z + 1.5 * s + 4.3 * c - pl.p[2], l = hypot(dx, dz), k = min(1, 5 * dt / (l || 1)); if (l > .05) { pl.move(0, dx * k); pl.move(2, dz * k); } } if (cam.hand > .8) cam.yaw += wrap(-.75 - m.r - cam.yaw) * (1 - Math.exp(-3.2 * dt)); pl.carry = P.bag.length > 0;
    if (P.bag.length) { const T = Math.max(.24, .56 - Q.n * .04); if (!Q.t) this.sound(s => s.hit(700, 1.2, 'bandpass', .1, .1, 1.2)); Q.t += dt; E.fly = { k: P.bag[0], u: min(1, Q.t / T), from: [pl.p[0] + Math.sin(pl.yaw) * 1.7, pl.vy + 3.3, pl.p[2] + Math.cos(pl.yaw) * 1.7], to: hole }; if (Q.t >= T) { Q.t = 0; Q.n++; P.put(); Q.sum += EACH; E.fly = null; this.sound(s => { s.hit(240, 1.4, 'lowpass', .5, .14, .8); s.hit(2600, 3, 'bandpass', .08, .16, 1.5, .03); const f = 1318 * Math.pow(2, min(12, Q.n) / 12); s.tone(f, .045, .12, 'square', .07); s.tone(f * 1.335, .045, .34, 'square', .14); }); A.burst('gold', 3, hole[0] + .9, hole[1] - .6, hole[2] + .3, 3, { s: .13, g: 26, life: .5, up: 1 }); if (!P.bag.length) this.sound(s => s.chime(4)); this.keep(); } } else Q.rest += dt;
    const q = vis([m.x + Math.sin(m.r), m.y + 7.4, m.z + Math.cos(m.r)]); e.hidden = !q; if (q) { const t = euros(Q.sum); if (e.textContent !== t) { e.textContent = t; e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } e.style.transform = `translate(-50%, -100%) translate(${q[0].toFixed(1)}px, ${q[1].toFixed(1)}px)`; }
  }

  // ---------- the goal ----------
  // Goals say what to do next, but never what a Portuguese line or an untaught word means. Whoever goes straight to the tram man may know no word at all.
  // While money is missing they name the first word of his answer that is still unknown. Whoever got coins without the words knows what to do and is told no more than that.
  money() { const P = this.purse, k = this.need(), q = this.known.has('garrafa') && this.known.has('máquina'); return this.bill ? 'Sr. Alberto holds out his hand.' : !P.cents && !(this.heard.has('garrafa') && this.heard.has('máquina')) ? 'Sr. Alberto is still waiting for an answer. Talk to him again.' : P.cents >= FARE ? 'You have the money. Go back to Sr. Alberto, by the tracks.' : k && !P.cents ? `What is a “${k}”? Find someone who can teach you that word.` : P.worth >= FARE ? q ? 'Your bag is full enough. Take it to the machine on the main road.' : 'Your bag is full enough. Take it to where the coins came from.' : q ? 'Collect bottles and cans, and take them to the machine on the main road.' : 'It is not enough yet for Sr. Alberto. Look around the village for more.'; }
  goal() {
    const q = k => this.known.has(k), t = this.owing ? this.money() : ['Find a way back to Lisbon. Ask someone.', 'What is an “elétrico”? Find someone who can teach you that word.', 'An elétrico is a tram. Ask where it stops.', 'What is an “escola”? Find someone who can teach you that word.', 'Go to the school on the main road. Someone there can help you.', 'Answer Sr. Alberto in Portuguese.', `${q('bilhete') ? 'You have a ticket.' : 'That was the right answer.'} Wait beside Sr. Alberto, by the tracks.`, this.g.ride && this.trip.called ? (q('estação') ? 'The station! But first, you want to see the old town.' : '“Estação”? You do not know that word, so you stay on board.') : this.g.ride && !this.trip.told ? 'You are on the way to Sintra. Walk around, and talk to the people on board and beside the track.' : ''][this.step];
    const here = this.step === 6 && this.g.actors.tram.here ? 'Time to go. Climb aboard!' : t; if (here === this.goalKey) return; this.goalKey = here; const e = $('goal'); e.hidden = !here; e.textContent = here; e.classList.remove('new'); void e.offsetWidth; e.classList.add('new');
  }
  to(n) { if (n <= this.step) return; this.step = n; if (n === 6) this.g.actors.tram.call(); this.goal(); this.keep(); if (this.snd.ctx && this.snd.on) this.snd.chime(n); }
  learn(k, f) { const fresh = !this.known.has(k); this.known.add(k); this.heard.add(k); f.met = true; f.saying = { word: k }; this.sayKey = ''; this.speech(f); if (fresh && this.snd.ctx && this.snd.on) this.snd.chime(this.known.size % 7); if (this.step === 1 && k === 'elétrico') this.to(2); if (this.step === 3 && k === 'escola') this.to(4); this.count(); this.goal(); this.keep(); }
  count() { $('bookN').textContent = this.known.size || ''; }

  // ---------- conversation ----------
  use() { if (this.view) { this.close(); return; } this.actFn?.(); }
  talk(f) { this.over = null; this.S.halt?.(); this.who = f; this.quiet = 0; this.S.busy = true; if (f.job && !this.trip.riders.shown) f.saying = LINES.check; if (f.i === GUARD && this.step < 6) { this.bill = this.owing; f.saying = this.bill ? LINES.again : LINES.where; this.back = this.step; this.to(5); } this.menu(); }
  close() { if (this.view && this.who?.out) this.trip.bye(this.who); if (this.view && this.who && !this.who.out) this.over = this.who.saying || this.who.say[this.who.line]; this.view = this.who = this.still = this.quiz = null; this.S.busy = false; $('talk').hidden = true; this.bill = false; if (this.step === 5) { this.step = this.back; this.goal(); } } // an open question changes nothing: the walk goes on where it was
  panel(title, items) { const t = $('talk'); t.replaceChildren(); t.append(el('strong', '', title)); this.view = []; let n = 0; const box = el('div', 'opts'); for (const it of items) { const b = el('button'); if (++n <= 9 && !this.touch()) b.append(el('kbd', '', n)); const s = el('span'); if (it.pt) this.text(s, it.pt); else s.textContent = it.t; b.append(s); if (it.hot) b.classList.add('hot'); b.onclick = () => it.f(); this.view.push(it.f); box.append(b); } t.append(box); t.hidden = false; }
  // A question of the game itself, in the same place as a talk. `still` tells how long it makes sense.
  pick(title, items, still) { this.close(); this.S.halt?.(); this.still = still; this.S.busy = true; this.panel(title, items); }
  menu() {
    const f = this.who, o = [], need = this.need(), P = this.purse, G = OPEN && P && GIFTS[f.i]; if (this.quiz === f) { for (const [pt, no] of G.check) o.push({ pt, f: () => { if (no) { f.saying = no; this.sayKey = ''; } else this.gift(f); this.menu(); } }); o.push({ t: 'Goodbye', f: () => this.close() }); this.panel(f.name, o); return; } // the question first: a short list leaves both faces free on a phone
    if (f.i === GUARD && this.step === 5) { if (this.bill) o.push(this.hand()); else for (const [pt, r] of REPLIES) o.push({ pt, f: () => this.reply(r) }); }
    if (f.job && !this.trip.riders.shown) for (const [pt, r] of SHOW) o.push({ pt, f: () => { f.saying = LINES[r]; this.sayKey = ''; if (r === 'shown') { this.trip.riders.shown = true; f.met = true; if (this.snd.ctx && this.snd.on) this.snd.chime(3); } this.menu(); } });
    const check = f.job && !this.trip.riders.shown; /* the ticket first: a short list leaves his face free on a phone */ if (!check) for (const k of PEOPLE[f.i].teaches) if (!this.known.has(k)) o.push({ t: this.heard.has(k) ? `What does “${k}” mean?` : `How do you say “${WORDS[k][1]}”?`, hot: k === need, f: () => { this.learn(k, f); this.menu(); } });
    if (G && !P.gave.includes(f.name)) o.push({ t: 'Can I help you with something?', hot: this.helps(f.i) && !need, f: () => { this.quiz = f; f.saying = G.ask; this.sayKey = ''; this.menu(); } });
    if (f.out) o.push({ t: 'What are you doing?', f: () => { f.saying = f.does; f.met = true; this.sayKey = ''; } }); else if (f.goes) { if (!f.job || this.trip.riders.shown) o.push({ t: 'Where are you going?', f: () => { f.saying = f.goes; this.sayKey = ''; } }); if (f.job && !check) o.push({ t: 'I would like to go back to Azenhas do Mar', f: () => { this.close(); this.trip.leave(); } }); } else if (f.i !== GUARD) { if (this.step < 2) o.push({ t: 'How do I get back to Lisbon?', hot: this.step === 0, f: () => this.ask('lisbon', 1) }); else if (this.step < 6) o.push({ t: 'Where does the tram stop?', hot: this.step === 2, f: () => this.ask('stop', 3) }); } else if (this.step === 6 && !this.g.actors.tram.here) o.push({ t: 'How long do I have to wait?', f: () => { f.saying = LINES.coming; this.sayKey = ''; } });
    o.push({ t: 'Goodbye', f: () => this.close() }); this.panel(PEOPLE[f.i].name, o);
  }
  need() { return this.owing ? ['garrafa', 'máquina'].find(k => this.heard.has(k) && !this.known.has(k)) || '' : this.step === 1 ? 'elétrico' : this.step === 3 ? 'escola' : ''; }
  // People who can help with the next step carry a golden mark: whoever teaches the word, and then whoever has empties to give away.
  helps(i) { const k = this.need(); return k ? PEOPLE[i].teaches.includes(k) : this.owing && !!GIFTS[i] && !this.purse.gave.includes(PEOPLE[i].name) && this.purse.worth < FARE; }
  // Whom the camera comes close to although their word is learned: the tram man when he can be paid, and whoever still has a favour to ask.
  settles(f) { const P = this.purse; return OPEN && !!P && (f.i === GUARD ? this.owing && P.cents >= FARE : !!GIFTS[f.i] && !P.gave.includes(f.name)); }
  ask(what, n) { const f = this.who; f.saying = LINES[what][f.i % 2]; this.sayKey = ''; if (this.step < n) this.to(n); if (this.step === 1 && this.known.has('elétrico')) this.to(2); if (this.step === 3 && this.known.has('escola')) this.to(4); this.speech(f); this.menu(); }
  reply(r) { const f = this.who; f.saying = LINES[r]; this.sayKey = ''; if (r === 'ticket') { f.met = true; if (OPEN && this.purse) { f.saying = LINES.price; this.purse.asked = this.bill = true; this.back = Math.max(this.back, 4); this.goal(); this.keep(); this.sound(s => s.chime(2)); } else this.to(6); } this.menu(); }
  // He holds out his hand: five euros, or the way to the machine.
  hand() { const P = this.purse, k = P.cents >= this.fare; return { t: k ? 'Pay' : P.bag.length ? 'Show him your bag' : P.cents ? 'Show him your coins' : 'Turn out your pockets', hot: k, f: () => this.pay() }; }
  pay() { const f = this.who; this.bill = false; this.sayKey = ''; if (this.purse.pay(FARE)) { f.saying = LINES.ticket; this.coins(5); this.to(6); } else { f.saying = LINES.short; this.step = this.back; this.speech(f); this.goal(); this.keep(); } this.menu(); }
  key(c) { if (c === 'KeyF' || c === 'Enter' && !this.view) { this.use(); return true; } if (c === 'KeyZ') { this.look(); return true; } if (c === 'KeyB') { this.book(); return true; } const n = /^(?:Digit|Numpad)([1-9])$/.exec(c); if (n && this.view) { this.view[n[1] - 1]?.(); return true; } if (c === 'Escape' && this.view) { this.close(); return true; } return false; }

  // ---------- notebook ----------
  book() { sheet('My notebook', b => { const n = this.known.size; b.append(el('p', '', n ? `${n} of ${new Set([...this.known, ...[...FOLK, ...RIDERS, ...STREET].flatMap(f => f.teaches)]).size} words, the way they are said in Portugal. They show their meaning when people use them.` : 'No words yet. Everyone you meet can teach you one or two.')); const l = el('dl', 'words'); for (const k of this.known) { l.append(el('dt', '', WORDS[k][0]), el('dd', '', WORDS[k][1])); } b.append(l); if (this.step || n) b.append(sure('Start the story again', n ? `The story goes back to the beginning, and your notebook will be empty (${n} ${n === 1 ? 'word' : 'words'}). Start again?` : 'The story goes back to the beginning. Start again?', 'Start again', 'Keep playing', () => { shut(); this.restart(); this.count(); this.S.replay?.(); })); }); }

  // ---------- a closer look at a cat ----------
  look() { if (this.sit) { this.sit(); return; } const c = this.peek ? null : this.cat; this.peek = c || null; }

  // ---------- every frame ----------
  // A line under the bubble and over the answers gets shorter while somebody outside drifts away. `v` is what is left, 1 to 0.
  hurry(v, late) { const k = v === null ? -1 : Math.round(v * 200); if (k === this.lineK) return; this.lineK = k; const s = document.body; s.classList.toggle('fast', v !== null); s.classList.toggle('late', !!late); if (v !== null) for (const e of [$('say'), $('talk')]) e.style.setProperty('--left', v.toFixed(3)); }
  update(dt, live, vis) {
    if (this.purse) { this.gather(); this.swallow(dt, live && !this.view, vis); this.glints(live && !this.view && this.S.mode === 'play', vis); wallet(this.purse); } const { actors: A, pl } = this.g, riding = !!this.g.ride, f = !live ? null : riding ? this.g.riders && this.trip.near : A.talk, T = A.tram; if (this.view && (!live || (this.still ? !this.still() : f !== this.who))) this.close(); const far = this.view && this.who?.out ? this.trip : null; this.hurry(far ? far.left : null, far && this.who.late);
    this.point(riding ? null : f); const [label, fn] = live && !this.view ? this.offer(f, riding) : ['', null], key = 'F';
    this.actFn = fn; if (label !== this.actKey) { this.actKey = label; const a = $('act'); a.hidden = !label; if (label) { a.replaceChildren(); if (!this.touch()) a.append(el('kbd', '', key)); a.append(el('span', '', label)); } }
    // cats
    let c = null, cd = this.peek ? 30 : 17; for (const q of A.cats.l) { const d = hypot(q.x - pl.p[0], q.z - pl.p[2]) + Math.abs(q.y - pl.p[1]); if (d < cd && (!this.peek || q === this.peek)) { cd = d; c = q; } } if (!live || f || riding || this.view) c = null; /* an open question comes first */ this.cat = c; if (this.peek && !c) this.peek = null; const car = riding && live && !this.view ? this.S.car : null, bench = car && this.trip.bench(); this.sit = car && (car.seat || bench) ? () => car.sit(car.seat ? null : bench) : null; const lk = this.sit ? (car.seat ? 'Stand up' : 'Sit down') : c ? (this.peek ? 'Step back' : 'Look closer') : ''; if (lk !== this.lookKey) { this.lookKey = lk; const b = $('look'); b.hidden = !lk; if (lk) { b.replaceChildren(); if (!this.touch()) b.append(el('kbd', '', 'Z')); b.append(el('span', '', lk)); } }
    if (this.step === 6 && A.folk[GUARD]) { const m = A.folk[GUARD]; if (T.here && (m.saying === LINES.ticket || m.saying === LINES.coming)) m.saying = LINES.here; this.goal(); if (T.here !== this.stood) { this.stood = T.here; if (this.view && this.who === m) this.menu(); } } this.think(dt, live && !riding && !f && !this.peek, vis);
  }
  // What the big button does here: [its text, what happens].
  offer(f, riding) { const T = this.g.actors.tram, { pl } = this.g, d = T.here && !riding ? T.door() : null; if (this.step >= 6 && d && hypot(d[0] - pl.p[0], d[2] - pl.p[2]) < 10 && Math.abs(d[1] - pl.p[1]) < 7) return ['Climb aboard', () => this.door()]; return !riding && this.till(f) || (f ? [`Talk to ${PEOPLE[f.i].name}`, () => this.talk(f)] : ['', null]); }
  // The same in front of the machine, or nothing when it is out of reach.
  till(f) { const v = this.vend && this.purse && before(this.vend, this.g.pl.p); return this.slot ? ['', null] : v && this.purse.bag.length ? ['Put the empties in', () => this.feed()] : v && !f ? ['Look at the screen', () => this.screen()] : null; }
  screen() { toast(euros(0), 'It shows a bottle, an arrow and a coin.', 3600); }
  get thoughts() { return THOUGHTS; }
  hush() { this.th = null; $('think').hidden = true; } // before this story makes room for another one
  // Thoughts hang in the air where they were said, trail after the walker and fade.
  think(dt, live, vis) {
    const { pl } = this.g, e = $('think'); this.quiet = live ? this.quiet + dt : 0; if (!this.th) { if (this.quiet > 12 && pl.speed > 3 && !$('place').classList.contains('on')) { let t = ''; for (let k = 0; k < 24 && !t; k++) { const l = this.thoughts, q = l[random() * l.length | 0], v = q(this); if (v && v !== this.last) t = v; } if (t) { this.last = t; this.th = { p: [pl.p[0], pl.vy + 7.6, pl.p[2]], l: 0, L: 3.6 + t.length * .055 }; e.textContent = t; e.hidden = false; } this.quiet = -4 - random() * 9; } return; }
    const h = this.th; h.l += dt; const k = 1 - Math.exp(-(.35 + h.l * .16) * dt), to = [pl.p[0], pl.vy + 7.6, pl.p[2]]; for (let i = 0; i < 3; i++) h.p[i] += (to[i] - h.p[i]) * k; h.p[1] += dt * .12; const far = hypot(h.p[0] - to[0], h.p[2] - to[2]); if (far > 42) h.L = min(h.L, h.l + .7); if (!live) h.L = min(h.L, h.l + .3); const q = vis(h.p);
    if (q && (q[0] < -40 || q[1] < 20 || q[0] > innerWidth + 40 || q[1] > innerHeight + 20)) h.L = min(h.L, h.l + .4); if (h.l > h.L || !q) { this.th = null; e.hidden = true; return; } e.style.opacity = min(1, h.l / .35, (h.L - h.l) / 1.1).toFixed(3); e.style.transform = `translate(-50%, -100%) translate(${q[0].toFixed(1)}px, ${(q[1] - 6).toFixed(1)}px)`;
  }
  door() { const T = this.g.actors.tram, { pl } = this.g; this.pick('The tram to Sintra', [{ t: 'Enjoy the ride, about 8 minutes', f: () => this.ride() }, { t: 'Go straight to Sintra', f: () => this.ride(true) }, { t: 'Stay here', f: () => this.close() }], () => { const d = T.here && T.door(); if (d) T.t = Math.max(T.t, 3); return d && hypot(d[0] - pl.p[0], d[2] - pl.p[2]) < 12; }); } // it waits for the answer
  ride(quick) { this.close(); this.to(7); this.g.actors.folk[GUARD].saying = null; this.actKey = ''; $('act').hidden = true; this.board(quick); }
  ending(done) { const n = this.known.size; sheet('Sintra', b => { b.append(el('p', '', 'The end of the line. You came all the way from Azenhas do Mar to Sintra, and you did it in Portuguese. Lisbon is not far now, but that is another story.')); b.append(el('p', '', n ? `You take ${n} ${n === 1 ? 'word' : 'words'} with you: ${[...this.known].slice(0, 14).join(', ')}${n > 14 ? ' and more' : ''}.` : 'You did it without learning a single word. Impressive.')); const r = el('button', 'plain', 'Back to Azenhas do Mar'); r.onclick = () => shut(); b.append(r); }, done, true); }
  marker() { if (this.owing && !this.bill && this.purse.cents < FARE) return this.vend && (this.known.has('máquina') || this.purse.cents) ? [this.vend.x, this.vend.y, this.vend.z + 1] : null; return this.step === 4 || this.step === 5 || this.step === 6 ? [STOP[0] + 8, 86, STOP[2] + 2] : null; }
}
