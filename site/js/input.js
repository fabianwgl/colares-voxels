// Keyboard, mouse, touch and gamepad, merged into one walking intent.
const MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');

export class Input {
  constructor(view, stick, jump, on) {
    this.keys = new Set(); this.look = [0, 0]; this.zoom = 1; this.jump = false; this.joy = null; this.eyes = new Map(); this.pinch = 0; this.on = on; this.stick = stick; this.touch = false; this.enabled = false; this.pad = {}; this.R = 52;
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
  gamepad() { try { for (const p of navigator.getGamepads?.() || []) if (p && p.connected && p.axes.length >= 2) return p; } catch { /* blocked by the frame */ } return null; }
  read(yaw, dt) {
    let sx = 0, sy = 0, run = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'); for (const k of this.keys) { const m = MOVE[k]; if (m) { sx += m[0]; sy += m[1]; } }
    const j = this.joy; if (j) { const d = Math.hypot(j.dx, j.dy); if (d > 7) { const m = Math.min(1, (d - 7) / (this.R - 7)); sx += j.dx / d * m; sy -= j.dy / d * m; if (d > this.R * 1.12) run = true; } }
    if (this.keys.has('KeyQ')) this.look[0] -= 2 * dt; if (this.keys.has('KeyE')) this.look[0] += 2 * dt;
    const g = this.gamepad(); if (g) { const dz = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84; sx += dz(g.axes[0]); sy -= dz(g.axes[1]); this.look[0] += dz(g.axes[2] || 0) * 2.6 * dt; this.look[1] -= dz(g.axes[3] || 0) * 1.9 * dt; const b = i => !!g.buttons[i]?.pressed; if (b(0) && !this.pad.a) this.jump = true; this.pad.a = b(0); if (b(1) || b(7) || b(10)) run = true; }
    const l = Math.hypot(sx, sy), m = Math.min(1, l); if (l > 1) { sx /= l; sy /= l; } const c = Math.cos(yaw), s = Math.sin(yaw), o = { x: c * sx + s * sy, z: s * sx - c * sy, m, side: l > 0 ? sx : 0, run, jump: this.jump, look: this.look, zoom: this.zoom }; this.look = [0, 0]; this.zoom = 1; this.jump = false; return o;
  }
}
