// Keyboard, mouse, touch and gamepad, merged into one walking intent.
const MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');

// Controllers. Browsers put the sticks and buttons of well-known ones into one standard order and say so (mapping "standard"). For the others the player shows once which is which, and this browser remembers it.
const PADS = 'colares-pads', FAR = .5, SIGN = [1, -1, 1, -1]; // a saved stick says which way was asked for: left stick right and forward, right stick right and up
export const STEPS = [['b0', 'Press the button you want to jump with. It also picks an answer'], ['a1', 'Push the left stick forward'], ['a0', 'Push the left stick to the right'], ['a2', 'Push the right stick to the right'], ['a3', 'Push the right stick forward'], ['b2', 'Press the button for talking'], ['b1', 'Press the button for closing'], ['b12', 'Press up on the cross'], ['b13', 'Press down on the cross'], ['b14', 'Press left on the cross'], ['b15', 'Press right on the cross'], ['b9', 'Press the button for the list of controls'], ['b8', 'Press the button for the map'], ['b7', 'Press the button for running'], ['b3', 'Press the button for sitting down, or a closer look at a cat'], ['b4', 'Press the button for the notebook'], ['b5', 'Press the button for the lost tiles']];
const down = p => p.buttons.flatMap((b, i) => b.pressed ? [i] : []);
const pull = (s, p) => { if (s.b !== undefined) return p.buttons[s.b]?.pressed ? 1 : 0; const v = p.axes[s.a] ?? s.rest; if (Math.abs(s.rest) > 1.05) return Math.abs(v - s.v) < .15 ? 1 : 0; return Math.max(-1, Math.min(1, (v - s.rest) / (s.v - s.rest))); }; // some crosses are one axis that rests outside -1 to 1 and has a value for each direction
const same = (a, b) => a.b !== undefined ? a.b === b.b : a.a === b.a && Math.abs(a.v - b.v) < .2;

// One lesson: a step is taken when the button or stick has been let go of again, or has been held for a moment.
export class Lesson {
  constructor() { this.again(); }
  again() { this.i = 0; this.map = {}; this.base = this.held = this.seen = this.wait = null; this.note = ''; }
  get over() { return this.i >= STEPS.length; }
  skip() { if (!this.over) { this.i++; this.note = ''; this.base = this.held = null; } }
  // returns 'keep' when the player has said that all is right
  feed(p, now) {
    const pressed = down(p), axes = [...p.axes], on = s => s.b !== undefined ? pressed.includes(s.b) : Math.abs(axes[s.a] - s.rest) > .25, w = this.wait;
    if (w) { if (on(w.s) && now - w.t < 8000) return; this.wait = null; } // a stick that is still held must not count for the next step
    if (!this.base) { const q = this.seen; if (!q || axes.some((v, i) => Math.abs(v - q.axes[i]) > .15) || pressed.join() !== q.down.join()) this.seen = { axes, down: pressed, t: now }; else if (now - q.t > 250) this.base = { axes, down: new Set(pressed) }; return; } // wait until everything is still
    const b = this.base; for (const i of b.down) if (!pressed.includes(i)) b.down.delete(i);
    let h = this.held;
    if (!h) { const i = pressed.find(i => !b.down.has(i)), a = axes.findIndex((v, k) => Math.abs(v - b.axes[k]) > FAR); if (i !== undefined) this.held = { s: { b: i }, t: now }; else if (a >= 0) this.held = { s: { a, rest: b.axes[a], v: axes[a] }, t: now }; return; }
    const s = h.s; if (s.a !== undefined && Math.abs(s.rest) <= 1.05 && Math.abs(axes[s.a] - s.rest) > Math.abs(s.v - s.rest)) s.v = axes[s.a];
    if (on(s) && now - h.t < 4000) return;
    this.base = this.held = this.seen = null; if (on(s)) this.wait = { s, t: now }; return this.take(s);
  }
  take(s) {
    const jump = this.map.b0; this.note = '';
    if (this.over) { if (jump && same(s, jump)) return 'keep'; if (this.map.b1 && same(s, this.map.b1)) this.again(); return; }
    const key = STEPS[this.i][0]; if (jump && same(s, jump)) { this.skip(); return; }
    if (Object.values(this.map).some(o => same(s, o))) { this.note = 'That one already does something else.'; return; }
    if (key[0] === 'a' && s.a === undefined) { this.note = 'That was a button. Push a stick.'; return; }
    if (key === 'b0' && s.b === undefined) { this.note = 'That was a stick. Press a button.'; return; }
    this.map[key] = s; this.i++;
  }
}

export class Pads {
  constructor(list = () => navigator.getGamepads?.() || [], store) { this.list = list; this.store = store; this.seen = new Map(); this.live = []; this.active = null; this.off = new Set(); this.busy = null; this.maps = {}; try { this.store ||= localStorage; this.maps = JSON.parse(this.store.getItem(PADS)) || {}; } catch { /* storage may be blocked */ } }
  save(id, map) { this.maps[id] = map; this.off.delete(id); try { this.store.setItem(PADS, JSON.stringify(this.maps)); } catch { /* storage may be blocked */ } }
  usable(p) { return p.mapping === 'standard' || !!this.maps[p.id]; }
  // The controller that was touched last is the one that counts.
  scan() {
    let found = []; try { found = [...this.list()].filter(p => p && p.connected && (p.axes.length >= 2 || p.buttons.length >= 8)); } catch { /* blocked by the frame */ }
    this.live = found.map((p, i) => ({ p, k: p.index ?? i })); const moved = [];
    for (const { p, k } of this.live) {
      let s = this.seen.get(k); if (!s || s.id !== p.id) this.seen.set(k, s = { id: p.id, base: p.axes.map(v => Math.abs(v) < FAR ? 0 : v), down: new Set(), far: new Set() });
      const pressed = down(p), far = p.axes.flatMap((v, i) => Math.abs(v - s.base[i]) > FAR ? [i] : []); if (pressed.some(i => !s.down.has(i)) || far.some(i => !s.far.has(i))) moved.push(k); s.down = new Set(pressed); s.far = new Set(far);
    }
    for (const k of this.seen.keys()) if (!this.live.some(l => l.k === k)) this.seen.delete(k);
    if (moved.length && !moved.includes(this.active)) this.active = moved[0];
    if (!this.live.some(l => l.k === this.active)) this.active = null;
  }
  // The one in use, as the browser gives it. While nobody has touched one: the first that is at rest and whose order is known.
  raw() { const a = this.live.find(l => l.k === this.active) || this.live.find(({ p }) => this.usable(p) && this.translate(p).axes.slice(0, 4).every(v => Math.abs(v) < FAR)); return a?.p || null; }
  translate(p) {
    const m = p.mapping === 'standard' ? null : this.maps[p.id]; if (!m || m.same) return p;
    const axes = [0, 1, 2, 3].map(k => m['a' + k] ? SIGN[k] * pull(m['a' + k], p) : 0), buttons = Array.from({ length: 17 }, (_, i) => { const v = m['b' + i] ? Math.max(0, pull(m['b' + i], p)) : 0; return { pressed: v > .5, value: v }; });
    return { id: p.id, index: p.index, mapping: 'standard', connected: true, axes, buttons };
  }
  // Always in the standard order, or nothing: a controller that has not been shown yet must not do the wrong thing.
  current() { const p = this.raw(); return p && this.usable(p) && p.id !== this.busy ? this.translate(p) : null; }
}

export class Input {
  constructor(view, stick, jump, on) {
    this.keys = new Set(); this.look = [0, 0]; this.zoom = 1; this.jump = false; this.joy = null; this.eyes = new Map(); this.pinch = 0; this.on = on; this.stick = stick; this.touch = false; this.enabled = false; this.pad = {}; this.pads = new Pads(); this.R = 52;
    addEventListener('keydown', e => { if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return; const btn = document.activeElement?.tagName === 'BUTTON'; if (btn && (e.code === 'Space' || e.code === 'Enter')) return; if (this.enabled && (MOVE[e.code] || e.code === 'Space')) e.preventDefault(); if (!e.repeat) { if (e.code === 'Space') this.jump = true; else on.key?.(e.code); } this.keys.add(e.code); });
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => this.clear()); document.addEventListener('visibilitychange', () => document.hidden && this.clear());
    view.addEventListener('contextmenu', e => e.preventDefault());
    view.addEventListener('pointerdown', e => {
      if (!this.enabled) return; e.preventDefault(); try { view.setPointerCapture(e.pointerId); } catch { /* synthetic pointers cannot be captured */ } document.activeElement?.blur?.();
      if (e.pointerType === 'mouse') { this.eyes.set(e.pointerId, [e.clientX, e.clientY, .0046]); return; } if (!this.touch) { this.touch = true; on.touch?.(); }
      if (!this.joy && e.clientX < innerWidth * .46 && e.clientY > innerHeight * .22) { this.joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; this.show(); } else this.eyes.set(e.pointerId, [e.clientX, e.clientY, .0072]);
    });
    view.addEventListener('pointermove', e => {
      const j = this.joy; if (document.pointerLockElement === view) { this.look[0] += e.movementX * .0028; this.look[1] -= e.movementY * .0024; return; }
      if (j && j.id === e.pointerId) { j.dx = e.clientX - j.x; j.dy = e.clientY - j.y; const d = Math.hypot(j.dx, j.dy), m = this.R * 1.5; if (d > m) { const k = 1 - m / d; j.x += j.dx * k; j.y += j.dy * k; j.dx -= j.dx * k; j.dy -= j.dy * k; } this.show(); return; }
      const p = this.eyes.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
      if (this.eyes.size === 1) { this.look[0] += dx * p[2]; this.look[1] -= dy * p[2] * .82; } p[0] = e.clientX; p[1] = e.clientY;
      if (this.eyes.size === 2) { const [a, b] = [...this.eyes.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (this.pinch) this.zoom *= this.pinch / Math.max(d, 20); this.pinch = d; }
    });
    const up = e => { if (this.joy?.id === e.pointerId) { this.joy = null; this.show(); } this.eyes.delete(e.pointerId); this.pinch = 0; };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(n, up);
    view.addEventListener('wheel', e => { if (!this.enabled) return; e.preventDefault(); this.zoom *= Math.exp(Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 16 : 1))) * (e.ctrlKey ? .008 : .0016)); }, { passive: false });
    // Browsers send no click for a second finger, so buttons would be dead while a thumb rests on the screen: tap them here. A click that comes after all is dropped, so one tap never counts twice.
    const taps = new Map(); let done = -1e9; addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; done = -1e9; for (const t of taps.values()) t.more = true; taps.set(e.pointerId, { b: e.target.closest?.('button'), more: taps.size > 0 }); }, true);
    addEventListener('pointercancel', e => taps.delete(e.pointerId), true); addEventListener('pointerup', e => { const t = taps.get(e.pointerId), b = t?.b; taps.delete(e.pointerId); if (!t?.more || !b || b === jump || !b.isConnected || !b.contains(document.elementFromPoint(e.clientX, e.clientY))) return; done = performance.now(); b.click(); }, true);
    addEventListener('click', e => { if (e.isTrusted && performance.now() - done < 600) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    jump.addEventListener('pointerdown', e => { e.preventDefault(); this.jump = true; if (e.pointerType !== 'mouse' && !this.touch) { this.touch = true; on.touch?.(); } }); jump.addEventListener('click', () => { this.jump = true; }); jump.addEventListener('contextmenu', e => e.preventDefault());
  }
  clear() { this.keys.clear(); this.joy = null; this.eyes.clear(); this.pinch = 0; this.show(); }
  show() { const j = this.joy, s = this.stick; s.classList.toggle('on', !!j); if (!j) { s.classList.remove('run'); s.style.transform = ''; s.firstElementChild.style.transform = ''; return; } const d = Math.hypot(j.dx, j.dy), k = Math.min(1, this.R / Math.max(d, 1)); s.style.transform = `translate(${j.x - 60}px, ${j.y - 60}px)`; s.firstElementChild.style.transform = `translate(${j.dx * k}px, ${j.dy * k}px)`; s.classList.toggle('run', d > this.R * 1.12); }
  gamepad() { this.pads.scan(); return this.pads.current(); }
  read(yaw, dt) {
    let sx = 0, sy = 0, run = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'); for (const k of this.keys) { const m = MOVE[k]; if (m) { sx += m[0]; sy += m[1]; } }
    const j = this.joy; if (j) { const d = Math.hypot(j.dx, j.dy); if (d > 7) { const m = Math.min(1, (d - 7) / (this.R - 7)); sx += j.dx / d * m; sy -= j.dy / d * m; if (d > this.R * 1.12) run = true; } }
    if (this.keys.has('KeyQ')) this.look[0] -= 2 * dt; if (this.keys.has('KeyE')) this.look[0] += 2 * dt;
    const g = this.gamepad(); if (g) { const dz = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84; sx += dz(g.axes[0]); sy -= dz(g.axes[1]); this.look[0] += dz(g.axes[2] || 0) * 2.6 * dt; this.look[1] -= dz(g.axes[3] || 0) * 1.9 * dt; const b = i => !!g.buttons[i]?.pressed; if (b(0) && !this.pad.a) this.jump = true; this.pad.a = b(0); if (b(1) || b(7) || b(10)) run = true; }
    const l = Math.hypot(sx, sy), m = Math.min(1, l); if (l > 1) { sx /= l; sy /= l; } const c = Math.cos(yaw), s = Math.sin(yaw), o = { x: c * sx + s * sy, z: s * sx - c * sy, m, side: l > 0 ? sx : 0, run, jump: this.jump, look: this.look, zoom: this.zoom }; this.look = [0, 0]; this.zoom = 1; this.jump = false; return o;
  }
}
