// Gamepad buttons and the signs that name them. Walking, looking, jumping and running with a gamepad are in input.js.
import { $, sheetOpen } from './ui.js';

const NAMES = [[/054c|playstation|dualshock|dualsense/i, { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', View: 'Create', Menu: 'Options' }], [/057e|nintendo|joy-con/i, { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', View: 'Minus', Menu: 'Plus' }]]; // by the place of the button, not its letter
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, VIEW = 8, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;

export class Pad {
  constructor(input, on) { // on: key(code), help(), tiles(), mode()
    this.input = input; this.do = on; this.on = false; this.was = []; this.sel = 0; this.menu = null; this.id = '';
    const off = () => this.use(false); for (const n of ['keydown', 'pointerdown', 'wheel']) addEventListener(n, off, { capture: true, passive: true });
  }
  use(on) { if (on === this.on) return; this.on = on; document.body.classList.toggle('pad', on); const h = $('hint'); if (on) { this.hint = h.textContent; h.textContent = `Left stick walks, right stick looks, ${this.name('X')} to talk.`; } else h.textContent = this.hint; }
  name(k) { return NAMES.find(n => n[0].test(this.id))?.[1][k] || k; }
  rows() { const n = k => this.name(k); return [['Left stick', 'Walk'], ['Right stick', 'Look around'], [n('A'), 'Jump, or pick the marked answer'], ['Trigger', 'Run'], [n('X'), 'Talk to someone, and whatever else the button says'], ['D-pad up and down', 'Move between the answers'], [n('B'), 'Close a conversation or a sheet'], [n('Y'), 'Look closer at a cat that comes by, sit down on the tram'], [n('LB'), 'Notebook with the words you know'], [n('RB'), 'The lost tiles'], [n('View'), 'Map. The D-pad goes from place to place. On the tram: skip the rest of the ride'], [n('Menu'), 'Controls'], ['D-pad left and right', 'Camera closer or further'], ['D-pad up', 'Postcard view'], ['D-pad down', 'Time of day']]; }

  // Before the walking is read: a press that is used here does not make the walker jump as well.
  update(dt) {
    const g = this.input.gamepad(); if (!g) { this.was = []; this.use(false); return; } this.id = g.id || '';
    const down = g.buttons.map(b => b.pressed), hit = i => down[i] && !this.was[i], any = down.some((d, i) => d && !this.was[i]) || g.axes.slice(0, 4).some(v => Math.abs(v) > .4); if (any) this.use(true);
    const mode = this.do.mode(), key = this.do.key, talk = !$('talk').hidden; let used = true;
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
    const l = [...$('sheet').querySelectorAll('button')].filter(b => b.offsetWidth), now = l.includes(document.activeElement) ? document.activeElement : null; if (hit(A)) { (now || $('shut')).click(); return; }
    const to = hit(UP) ? [0, -1] : hit(DOWN) ? [0, 1] : hit(LEFT) ? [-1, 0] : hit(RIGHT) ? [1, 0] : null; if (!to) return; const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (!now) { $('shut').focus(); return; }
    const c = mid(now); let best = null, bd = 1e9; for (const e of l) { if (e === now) continue; const m = mid(e), dx = m[0] - c[0], dy = m[1] - c[1], f = dx * to[0] + dy * to[1], s = Math.abs(dx * to[1]) + Math.abs(dy * to[0]); if (f > 2 && f + s * 2 < bd) { bd = f + s * 2; best = e; } } best?.focus();
  }

  // After the page has been filled in: every sign shows the button of whatever the player holds.
  sign(b, text) { let k = b.querySelector('kbd'); if (text === null) { k?.remove(); return; } if (!k) { k = document.createElement('kbd'); b.prepend(k); } if (k.textContent !== text) { k.textContent = text; k.style.visibility = text ? '' : 'hidden'; } }
  signs() {
    const on = this.on, keys = !document.body.classList.contains('touch'); for (const [id, p, k] of [['act', 'X', 'F'], ['look', 'Y', 'Z'], ['go', 'A', null], ['skip', 'A', null], ['bSkip', 'View', 'K'], ['back', 'B', null]]) this.sign($(id), on ? this.name(p) : keys ? k : null);
    if (on && sheetOpen()) for (const b of $('sheet').querySelectorAll('button')) b.classList.toggle('at', b === document.activeElement);
    const t = $('talk'); if (t.hidden) { this.menu = null; return; } const l = [...t.querySelectorAll('button')]; if (l[0] !== this.menu) { this.menu = l[0]; this.sel = 0; }
    l.forEach((b, i) => { b.classList.toggle('sel', on && i === this.sel); this.sign(b, on ? (i === this.sel ? this.name('A') : i === l.length - 1 ? this.name('B') : '') : keys && i < 9 ? `${i + 1}` : null); });
  }
}
