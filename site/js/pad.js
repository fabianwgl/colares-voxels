// Gamepad buttons and the signs that name them, and what a player with a controller has to be told. Walking, looking, jumping and running with a gamepad, which controller counts and the lesson for unknown ones are in input.js.
import { $, sheetOpen } from './ui.js';
import { Lesson, STEPS } from './input.js';

const NAMES = [[/054c|playstation|dualshock|dualsense/i, { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', View: 'Create', Menu: 'Options', LT: 'L2', RS: 'R3' }], [/057e|nintendo|joy-con/i, { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', View: 'Minus', Menu: 'Plus', LT: 'ZL' }]]; // by the place of the button, not its letter
const kind = id => /054c|playstation|dualshock|dualsense/i.test(id) ? 'PlayStation controller' : /057e|nintendo|joy-con/i.test(id) ? 'Nintendo controller' : /045e|xbox/i.test(id) ? 'Xbox controller' : 'Controller';
const STYLE = '#padbox{position:fixed;left:50%;transform:translateX(-50%);z-index:7;display:flex;flex-direction:column;align-items:center;gap:6px;width:min(440px,calc(100vw - 20px));pointer-events:none;text-align:center}#padbox p{margin:0;padding:6px 14px;border-radius:6px;font-weight:700;font-size:14px;color:#fff;background:rgba(20,50,107,.92)}#padbox [hidden]{display:none}#padlesson{pointer-events:auto;width:100%;max-height:calc(100vh - 80px);overflow:auto;padding:10px 14px 12px;border-radius:10px;background:var(--glaze);box-shadow:inset 0 0 0 3px var(--cobalt),0 8px 26px rgba(8,26,60,.35)}#padlesson b{display:block;font-size:17px;line-height:1.3;color:var(--cobalt)}#padlesson span{display:block;font-size:13.5px;line-height:1.35;margin-top:3px}#padlesson div{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px}#padlesson button{min-height:38px;padding:0 12px;border-radius:6px;font-weight:700;font-size:14px;color:var(--cobalt);background:#fff;box-shadow:inset 0 0 0 1.5px var(--cobalt)}';

const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, VIEW = 8, MENU = 9, RS = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;

export class Pad {
  constructor(input, on) { // on: key(code), help(), tiles(), mode()
    this.input = input; this.do = on; this.on = false; this.was = []; this.sel = 0; this.menu = null; this.id = '';
    const off = e => { this.use(false); if (e.type === 'pointerdown' && this.hid) { this.hid = false; this.do.hide(false); } }; for (const n of ['keydown', 'pointerdown', 'wheel']) addEventListener(n, off, { capture: true, passive: true });
    this.hid = false; this.known = new Map(); this.lesson = null; this.shown = ''; this.until = this.touched = this.hold = this.quiet = this.retry = 0; this.redo = null; this.lock = null; this.asking = this.warned = false;
    const style = document.createElement('style'), box = this.box = document.createElement('div'); style.textContent = STYLE; document.head.append(style); box.id = 'padbox'; box.innerHTML = '<p id="padnews" role="status" hidden></p><p id="padsound" role="status" hidden></p><div id="padlesson" role="dialog" aria-label="Set up this controller" hidden><b></b><span></span><div></div></div>'; document.body.append(box); [this.news, this.mute, this.card] = box.children;
    // Browsers allow sound after a touch, a click or a key, and may not count a controller button: the first of these wakes it.
    for (const n of ['pointerup', 'touchend', 'mousedown', 'keydown']) addEventListener(n, () => { const s = window.colares?.snd; if (s?.ctx && s.ctx.state !== 'running' && !document.hidden) s.start(); }, { capture: true, passive: true });
  }
  tell(text, now = performance.now(), ms = 4000) { this.news.textContent = text; this.news.hidden = false; this.until = now + ms; }
  // Connected and lost. A browser shows a controller to the page only once one of its buttons has been pressed.
  hello(pads, now) {
    for (const { p, k } of pads.live) if (!this.known.has(k) && (p.buttons.length >= 4 || k === pads.active)) { this.known.set(k, p.id); this.tell(`${kind(p.id)} connected`, now); }
    for (const [k, id] of this.known) if (!pads.live.some(l => l.k === k)) { this.known.delete(k); this.tell(`${kind(id)} lost`, now); }
  }
  // A controller whose order the browser does not know is shown once, step by step. Holding one button for a while starts that again.
  teach(pads, now) {
    const p = pads.raw(), id = p?.id, strange = p && p.mapping !== 'standard';
    if (strange && (pads.maps[id] || pads.off.has(id)) && !this.lesson) { const still = p.buttons.filter(b => b.pressed).length === 1 && (pads.off.has(id) || pads.translate(p).axes.every(v => Math.abs(v) < .3)); this.hold = still ? this.hold || now : 0; if (this.hold && now - this.hold > (pads.off.has(id) ? 3000 : 8000)) { this.hold = 0; this.redo = id; pads.off.delete(id); } }
    const want = strange && !pads.off.has(id) && (!pads.usable(p) || this.redo === id);
    if (!want) { if (this.lesson) this.done(pads); return; }
    if (this.lesson?.id !== id) { this.lesson = new Lesson(); this.lesson.id = id; this.shown = ''; this.news.hidden = true; }
    pads.busy = id; if (this.lesson.feed(p, now) === 'keep') return this.keep(pads); this.page(pads);
  }
  keep(pads, map = this.lesson.map) { pads.save(this.lesson.id, map); this.done(pads); this.tell('Controller set up'); }
  done(pads) { this.lesson = null; this.redo = pads.busy = null; this.card.hidden = true; this.shown = ''; this.was = []; }
  page(pads) {
    const l = this.lesson, key = `${l.i} ${l.note}`; if (key === this.shown) return; this.shown = key; const [title, text, row] = this.card.children, button = (label, f) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { b.blur(); f(); }; return b; };
    if (l.over) { title.textContent = 'All set?'; text.textContent = 'Press the jumping button to keep it, or the closing button to start again. To do this again later, hold any one button for eight seconds.'; row.replaceChildren(button('Keep', () => this.keep(pads)), button('Start again', () => l.again())); }
    else { title.textContent = STEPS[l.i][1]; text.textContent = `${l.note ? l.note + ' ' : ''}${l.i ? 'No such thing on yours? Press the jumping button to skip.' : 'This controller is new here. Show it once, and this browser remembers.'} (${l.i + 1} of ${STEPS.length})`; row.replaceChildren(...l.i ? [button('Skip this one', () => l.skip())] : [], button('Buttons are already right', () => this.keep(pads, { same: true })), button('Not now', () => { pads.off.add(l.id); this.done(pads); this.tell('Controller off. Hold one of its buttons for three seconds to set it up.', performance.now(), 6000); })); }
    this.card.hidden = false;
  }
  // The screen of a phone stays on while a controller is in use: nobody touches it then.
  screen(want, now) {
    if (!want || document.hidden) { this.lock?.release().catch(() => {}); this.lock = null; return; }
    if (this.lock || this.asking || now < this.retry) return;
    if (!navigator.wakeLock) { if (!this.warned && document.body.classList.contains('touch')) { this.warned = true; this.tell('This phone may go dark. Touch the screen now and then.', now, 6000); } return; }
    this.asking = true; navigator.wakeLock.request('screen').then(l => { this.lock = l; l.addEventListener('release', () => { if (this.lock === l) this.lock = null; }); }).catch(() => { this.retry = now + 20000; }).finally(() => { this.asking = false; });
  }
  care(pads, mode, any, now) {
    const p = pads.raw(); if (any || this.lesson && p?.buttons.some(b => b.pressed)) this.touched = now;
    this.screen(!!p && !!this.touched && (now - this.touched < 300000 || mode === 'ride' || mode === 'film'), now);
    const snd = window.colares?.snd; if (this.on && snd && !snd.ctx && mode !== 'title') snd.start(); // a part that was opened again starts without a button
    const silent = this.on && snd?.on && snd.ctx && snd.ctx.state !== 'running' && !document.hidden; if (silent && any) snd.ctx.resume?.().catch?.(() => {}); if (!silent) this.quiet = 0; else if (!this.quiet || this.scene !== mode) { this.quiet = now; this.scene = mode; }
    const age = this.quiet ? now - this.quiet : 0, late = age > 1200 && age < 13200; if (late && this.mute.hidden) this.mute.textContent = document.body.classList.contains('touch') ? 'Tap the screen once for sound' : 'Click or press a key once for sound'; this.mute.hidden = !late; // shown long enough to be read, then out of the way of what people say
    const page = !$('sheet').hidden; this.news.style.visibility = page ? 'hidden' : ''; if (page && !this.news.hidden) this.until = now + 4000; // a page is open: the message waits until it is closed
    if (!this.news.hidden && now > this.until) this.news.hidden = true;
    if (this.news.hidden && this.mute.hidden && this.card.hidden) return; // below whatever stands at the top of the screen
    let y = 0; if (document.body.classList.contains('play')) for (const id of ['goal', 'count', 'bHelp', 'place', 'found']) { const e = $(id); if (e && !e.hidden && (id !== 'place' && id !== 'found' || e.classList.contains('on'))) y = Math.max(y, e.getBoundingClientRect().bottom); }
    this.box.style.top = y ? `${y + 8}px` : 'calc(12px + var(--t))';
  }
  use(on) { if (on === this.on) return; this.on = on; document.body.classList.toggle('pad', on); const h = $('hint'); if (on) { this.hint = h.textContent; h.textContent = `Left stick walks, right stick looks, ${this.name('X')} to talk.`; } else h.textContent = this.hint; }
  name(k) { return NAMES.find(n => n[0].test(this.id))?.[1][k] || k; }
  fullSet() { return this.input.pads.raw()?.mapping === 'standard'; } // one that the player has set up has no trigger and no stick press for the bar about a new version: the page of the controls does it there
  rows() { const n = k => this.name(k); return [['Left stick', 'Walk'], ['Right stick', 'Look around'], [n('A'), 'Jump, or pick the marked answer'], ['Right trigger', 'Run'], [n('X'), 'Talk to someone, and whatever else the button says'], ['D-pad up and down', 'Move between the answers'], [n('B'), 'Close a conversation or a sheet'], [n('Y'), 'Look closer at a cat that comes by, sit down on the tram'], [n('LB'), 'Notebook with the words you know'], [n('RB'), 'The lost tiles'], [n('View'), 'Map. The D-pad goes from place to place. On the tram: skip the rest of the ride'], [n('Menu'), 'Controls, sound, and hiding the buttons'], ...(this.fullSet() ? [[`Hold ${n('LT')}, or press ${n('RS')}`, 'Load the new version, or close the message, when a bar says there is one']] : []), ['D-pad left and right', 'Camera closer or further'], ['D-pad up', 'Postcard view'], ['D-pad down', 'Time of day']]; }

  // The buttons on the page of the controls, for what has no button of its own on a controller.
  extras() {
    const snd = () => window.colares?.snd, label = () => `Sound: ${snd()?.on === false ? 'off' : 'on'}`, list = [[label(), () => { $('bSound').click(); return label(); }]], p = this.input.pads.raw();
    list.push(this.do.hidden() ? ['Show the buttons', () => { this.hid = false; $('shut').click(); this.do.hide(false); }] : ['Hide the buttons', () => { this.hid = true; $('shut').click(); this.do.hide(true, this.name('Menu')); }]);
    if (this.do.auto) list.push(['Auto: the game plays itself', () => { $('shut').click(); this.do.auto(); }]);
    if (!$('news').hidden) list.push(['Load the new version', () => $('newsGo').click()], ['Close that message', () => { $('newsX').click(); $('shut').click(); }]);
    if (p && p.mapping !== 'standard') list.push(['Set up the buttons again', () => { $('shut').click(); this.redo = p.id; this.input.pads.off.delete(p.id); }]);
    return list;
  }

  // Before the walking is read: a press that is used here does not make the walker jump as well.
  update(dt) {
    const g = this.input.gamepad(), pads = this.input.pads, now = performance.now(), mode0 = this.do.mode(); this.hello(pads, now); this.teach(pads, now);
    if (!g) { this.was = []; this.use(false); this.care(pads, mode0, false, now); return; } this.id = g.id || '';
    const down = g.buttons.map(b => b.pressed), hit = i => down[i] && !this.was[i], any = down.some((d, i) => d && !this.was[i]) || g.axes.slice(0, 4).some(v => Math.abs(v) > .4); if (any) this.use(true); this.care(pads, mode0, any, now);
    const mode = this.do.mode(), key = this.do.key, talk = !$('talk').hidden; let used = true;
    // The bar about a new version, in every part of the game. The left trigger has to be held for a second: whoever looks for the one that runs must not load the game again by accident.
    if (!down[LT] || $('news').hidden) this.held = 0; else this.held ||= now; const load = this.held && now - this.held > 1000; if (load) this.held = Infinity;
    if (!$('news').hidden && (load || hit(RS))) { $(load ? 'newsGo' : 'newsX').click(); this.was = down; return; }
    if (hit(RS) && this.do.auto) { this.do.auto(); this.was = down; return; } // only with ?dev
    if (sheetOpen()) this.sheet(g, dt, hit);
    else if (mode === 'title' || mode === 'film') { if (hit(A) || hit(MENU) || (mode === 'film' && hit(B))) key('Enter'); }
    else if (mode === 'card') { if (hit(A) || hit(B) || hit(UP)) key('Escape'); }
    else if (mode !== 'play' && mode !== 'ride') { /* nothing to press */ }
    else if (talk) { const l = $('talk').querySelectorAll('button'); if (hit(DOWN)) this.sel = (this.sel + 1) % l.length; if (hit(UP)) this.sel = (this.sel + l.length - 1) % l.length; if (hit(A)) l[this.sel]?.click(); else if (hit(B) || hit(X)) key('Escape'); else if (hit(VIEW) && mode === 'ride') key('KeyK'); }
    else { used = false; for (const [i, c] of [[X, 'KeyF'], [Y, 'KeyZ'], [LB, 'KeyB'], [VIEW, mode === 'ride' ? 'KeyK' : 'KeyM'], [UP, 'KeyC'], [DOWN, 'KeyT']]) if (hit(i)) { key(c); break; } if (hit(RB)) this.do.tiles(); if (hit(MENU)) this.do.help(); if (down[LEFT]) this.input.zoom *= Math.exp(-1.3 * dt); if (down[RIGHT]) this.input.zoom *= Math.exp(1.3 * dt); }
    if (used && down[A]) this.input.pad.a = true; this.was = down;
  }
  // Sheets: the D-pad goes to the nearest button in that direction, both sticks scroll.
  sheet(g, dt, hit) {
    if (hit(B) || hit(MENU)) { $('shut').click(); return; } if (hit(LB)) { this.do.key('KeyB'); return; } if (hit(VIEW)) { this.do.key('KeyM'); return; } const v = [g.axes[1] || 0, g.axes[3] || 0].sort((a, b) => Math.abs(b) - Math.abs(a))[0]; if (Math.abs(v) > .2) $('sheetBody').scrollTop += v * 900 * dt;
    const l = [...$('sheet').querySelectorAll('button:not(:disabled)')].filter(b => b.offsetWidth), now = l.includes(document.activeElement) ? document.activeElement : null; if (hit(A)) { (now || $('shut')).click(); return; }
    const to = hit(UP) ? [0, -1] : hit(DOWN) ? [0, 1] : hit(LEFT) ? [-1, 0] : hit(RIGHT) ? [1, 0] : null; if (!to) return; const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (!now) { $('shut').focus(); return; }
    const c = mid(now); let best = null, bd = 1e9; for (const e of l) { if (e === now) continue; const m = mid(e), dx = m[0] - c[0], dy = m[1] - c[1], f = dx * to[0] + dy * to[1], s = Math.abs(dx * to[1]) + Math.abs(dy * to[0]); if (f > 2 && f + s * 2 < bd) { bd = f + s * 2; best = e; } } best?.focus();
  }

  // After the page has been filled in: every sign shows the button of whatever the player holds.
  sign(b, text) { let k = b.querySelector('kbd'); if (text === null) { k?.remove(); return; } if (!k) { k = document.createElement('kbd'); b.prepend(k); } if (k.textContent !== text) { k.textContent = text; k.style.visibility = text ? '' : 'hidden'; } }
  signs() {
    const on = this.on, keys = !document.body.classList.contains('touch'); for (const [id, p, k] of [['act', 'X', 'F'], ['look', 'Y', 'Z'], ['go', 'A', null], ['skip', 'A', null], ['bSkip', 'View', 'K'], ['back', 'B', null]]) this.sign($(id), on ? this.name(p) : keys ? k : null);
    if (!$('news').hidden) { const has = on && this.fullSet(); this.sign($('newsGo'), has ? `Hold ${this.name('LT')}` : null); this.sign($('newsX'), has ? this.name('RS') : null); }
    if (on && sheetOpen()) for (const b of $('sheet').querySelectorAll('button')) b.classList.toggle('at', b === document.activeElement);
    const t = $('talk'); if (t.hidden) { this.menu = null; return; } const l = [...t.querySelectorAll('button')]; if (l[0] !== this.menu) { this.menu = l[0]; this.sel = 0; }
    l.forEach((b, i) => { b.classList.toggle('sel', on && i === this.sel); this.sign(b, on ? (i === this.sel ? this.name('A') : i === l.length - 1 ? this.name('B') : '') : keys && i < 9 ? `${i + 1}` : null); });
  }
}
