// Auto: the game plays itself, for whoever wants to watch and collect feedback. Only with ?dev, or on the own machine, and loaded only when it is asked for. The window of tools/watch.mjs uses the same file.
// It holds the stick, turns the camera and presses the keys, the way a person would, and never changes the story or the world. Whoever touches the controls has them at once: whatever Auto was doing is thrown away, and afterwards it looks anew at what the game is doing and finds a new way.
// Everything is timed by the clock of the game, so a pause, a slow phone or the double speed does no harm.
import { SOLID, WATERY } from './materials.js';
import { PEOPLE, GIFTS } from './words.js';
import { FARE } from './purse.js';
import { stand } from './volta.js';
const { hypot, abs, min, max, round, floor, PI, atan2, sin, cos } = Math, wrap = a => atan2(sin(a), cos(a));

// ---------- finding the way: over the same blocks that stop the player ----------
// The places that have been reached, what it cost to get there and from where. Plain numbers in one table: a phone has no room for a Map with a million entries.
class Reached {
  constructor(bits = 16) { this.make(bits); }
  make(bits) { const n = 1 << bits; this.bits = bits; this.n = 0; this.k = new Int32Array(n).fill(-1); this.g = new Float32Array(n); this.from = new Int32Array(n); this.shut = new Uint8Array(n); }
  seek(k) { const m = this.k.length - 1; let i = Math.imul(k, 0x9E3779B1) >>> (32 - this.bits); while (this.k[i] !== -1 && this.k[i] !== k) i = (i + 1) & m; return i; }
  slot(k) { let i = this.seek(k); if (this.k[i] === k) return i; if (this.n > this.k.length * .6) { const o = { k: this.k, g: this.g, from: this.from, shut: this.shut }; this.make(this.bits + 1); for (let j = 0; j < o.k.length; j++) if (o.k[j] !== -1) { const q = this.seek(o.k[j]); this.k[q] = o.k[j]; this.g[q] = o.g[j]; this.from[q] = o.from[j]; this.shut[q] = o.shut[j]; this.n++; } i = this.seek(k); } this.n++; this.k[i] = k; this.g[i] = 1e9; this.from[i] = -1; return i; }
}
// From p to within r of the goal [x, y, z]. `brave` also drops from high walls, `bad` holds jumps that did not work, `crowd` is where people stand. `breathe` lets the page draw a picture after every `slice` milliseconds.
export async function findWay(world, p, goal, r, dy, { brave, bad = new Set(), crowd = [], breathe = () => {}, slice = 5, most = 9e5 } = {}) {
  const { W, H, D, vox, lock, gh, seaOk, SEA } = world, solid = (x, z, y) => y < 0 || (y < H && SOLID[vox[(z * W + x) * H + y]] === 1), row = (x, z, y) => solid(x - 1, z - 1, y) || solid(x, z - 1, y) || solid(x - 1, z, y) || solid(x, z, y), free = (x, z, y) => { for (let v = y; v < y + 6; v++) if (row(x, z, v)) return false; return true; }, inn = (x, z) => x > 6 && z > 6 && x < W - 6 && z < D - 6, id = (x, z, y) => (z * W + x) * H + y;
  const step2 = (X, Z, y) => [[X - 1, Z - 1], [X, Z - 1], [X - 1, Z], [X, Z]].every(([i, k]) => { const c = k * W + i; return !solid(i, k, y + 1) || ((lock[c] === 2 || lock[c] === 3) && gh[c] === y + 2); }), wet = (x, z, y) => (seaOk[z * W + x] && y < SEA - 2) || WATERY[vox[id(x, z, min(H - 1, y + 3))]];
  const body = (x, z, y) => { for (const f of crowd) { const a = x - f[0], b = z - f[2]; if (a > -5 && a < 5 && b > -5 && b < 5 && a * a + b * b < 23 && y - f[1] < 7.4 && f[1] - y < 5.5) return 30; } return 0; }; // people are solid: go around them
  const deep = (x, z, y) => { if (!free(x, z, y)) return false; for (let v = y - 1; v >= y - 3; v--) if (row(x, z, v)) return false; return true; }, by = (x, z, y, d) => deep(x + d, z, y) || deep(x - d, z, y) || deep(x, z + d, y) || deep(x, z - d, y), brink = (x, z, y) => by(x, z, y, 1) ? 4 : by(x, z, y, 2) ? 1 : 0; // whoever runs along the edge of a wall falls off
  let s = null; for (let R = 0; R < 4 && !s; R++) for (let a = -R; a <= R && !s; a++) for (let b = -R; b <= R && !s; b++) for (const v of [0, 1, -1, 2]) { const x = round(p[0]) + a, z = round(p[2]) + b; let y = floor(p[1] + .05) + v; if (!inn(x, z) || !free(x, z, y)) continue; while (y > 0 && !row(x, z, y - 1)) y--; s = [x, z, y]; break; } if (!s) return null;
  const far = (x, z) => { const a = max(0, abs(x - goal[0]) - r), b = max(0, abs(z - goal[2]) - r); return (max(a, b) + .414 * min(a, b)) * 1.15; }, T = new Reached(), hk = [], hv = []; // a heap of [cost, place]
  const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const q = (i - 1) >> 1; if (hk[q] <= k) break; hk[i] = hk[q]; hv[i] = hv[q]; i = q; } hk[i] = k; hv[i] = v; }, pop = () => { const v = hv[0], k = hk.pop(), w = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = w; } return v; };
  const s0 = id(...s); T.g[T.slot(s0)] = 0; push(far(s[0], s[1]), s0); let t = performance.now(), n = 0, end = -1;
  while (hk.length) {
    const k = pop(), i0 = T.slot(k); if (T.shut[i0]) continue; T.shut[i0] = 1; const y = k % H, c = (k - y) / H, x = c % W, z = (c - x) / W, g = T.g[i0]; if (hypot(x - goal[0], z - goal[2]) <= r && abs(y - goal[1]) <= dy) { end = k; break; } if (++n > most) break; if (!(n & 127) && performance.now() - t > slice) { await breathe(); t = performance.now(); }
    const add = (X, Z, Y, cost) => { const q = id(X, Z, Y), i = T.slot(q); if (T.shut[i]) return; const v = g + cost * (wet(X, Z, Y) ? 7 : 1) + body(X, Z, Y) + brink(X, Z, Y); if (v < T.g[i] - 1e-4) { T.g[i] = v; T.from[i] = k; push(v + far(X, Z), q); } }, flat = [];
    for (const [i, [a, b]] of [[1, 0], [0, 1], [-1, 0], [0, -1]].entries()) { const X = x + a, Z = z + b; if (!inn(X, Z)) continue;
      if (free(X, Z, y)) { let v = y; while (v > 0 && !row(X, Z, v - 1)) v--; const fall = y - v; flat[i] = fall < 2; if (fall > (brave ? 60 : 7)) continue; add(X, Z, v, 1 + (fall > 2 ? 4 + fall * 2 : 0)); continue; }
      for (let u = 1; u <= 4; u++) { if (u > 1 && row(x, z, y + 5 + u)) break; if (free(X, Z, y + u)) { if (row(X, Z, y + u - 1)) add(X, Z, y + u, u === 1 ? 1.4 : u === 2 && step2(X, Z, y) ? 1.8 : [0, 0, 25, 70, 140][u] + (bad.has(id(X, Z, y + u)) ? 3000 : 0)); break; } } }
    for (let i = 0; i < 4; i++) { const j = (i + 1) & 3; if (!flat[i] || !flat[j]) continue; const X = x + [1, 0, -1, 0][i] + [1, 0, -1, 0][j], Z = z + [0, 1, 0, -1][i] + [0, 1, 0, -1][j]; if (inn(X, Z) && free(X, Z, y) && row(X, Z, y - 1)) add(X, Z, y, 1.414); }
  }
  if (end < 0) return null; const l = []; for (let k = end; k !== -1; k = T.from[T.slot(k)]) { const y = k % H, c = (k - y) / H; l.push([c % W, y, (c / W) | 0]); } l.reverse(); for (let i = 1; i < l.length; i++) { const u = l[i][1] - l[i - 1][1]; if (u > 2 || (u === 2 && !step2(l[i][0], l[i][2], l[i - 1][1]))) l[i].jump = true; if (brink(l[i][0], l[i][2], l[i][1])) l[i].edge = true; } return l;
}
// Feet for such a way: once a frame it says where to push the stick. `end` is 'there' or 'stuck'. No page and no camera here, so it also runs in node.
export class Feet {
  constructor(l, t) { this.l = l; this.i = 0; this.best = t; this.look = 3; }
  step(pl, t) {
    const l = this.l, p = pl.p; let k = this.i; for (let q = this.i; q < min(l.length, this.i + 9); q++) if (hypot(l[q][0] - p[0], l[q][2] - p[2]) < 1.25 && (pl.water ? abs(l[q][1] - p[1]) < 16 : l[q][1] - p[1] < 1.3 && p[1] - l[q][1] < 5)) k = q + 1; if (k > this.i) { this.i = k; this.best = t; this.look = 3; } const i = this.i; if (i >= l.length) return { end: 'there' };
    const n = l[min(l.length - 1, i + 3)], back = (l[i][0] - p[0]) * (n[0] - l[i][0]) + (l[i][2] - p[2]) * (n[2] - l[i][2]) < 0; let e = min(l.length - 1, i + (back || l.slice(i, i + 4).some(q => q.edge) ? min(1, this.look) : this.look)); for (let q = i; q <= e; q++) if (l[q].jump) { e = q; break; } const a = l[e], f = l[min(l.length - 1, i + 16)], late = t - this.best, up = l.slice(i, i + 4).find(q => q.jump), o = { x: a[0] - p[0], z: a[2] - p[2], run: l.length - i > 9 && this.look > 1 && !l.slice(i, i + 7).some(q => q.edge || q.jump), jump: (pl.ground && up && hypot(up[0] - p[0], up[2] - p[2]) < 2.6) || (late > 1.6 && (pl.ground || pl.water) && (t * 2 | 0) % 2 === 1), see: hypot(f[0] - p[0], f[2] - p[2]) > 3 ? atan2(f[0] - p[0], -(f[2] - p[2])) : null };
    if (late > 1.2) this.look = 0; if (late > 5 || (late > .4 && pl.ground && p[1] < l[i][1] - 6) || (late > 2.6 && pl.ground && !l[i].jump && p[1] < l[i][1] - 2.4)) o.end = 'stuck'; return o; // stuck, or fallen off the way
  }
  // The jumps that lie just ahead: they did not work, so the next way goes around them.
  shun(bad, { W, H }) { for (const q of this.l.slice(this.i, this.i + 12)) if (q.jump) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -1; c <= 1; c++) bad.add(((q[2] + b) * W + q[0] + a) * H + q[1] + c); }
}

// ---------- the player ----------
const AGAIN = Symbol('look anew'), OVER = Symbol('over'), OWN = 'Auto plays on a copy. Your own game stays as it is.';
const WIND = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
// h: C the game (window.colares), key(code) presses a key of the game, sign() the button to name on the strip, flag(v) remembers beyond a reload whether it plays ('run') or waits ('hold'), back() returns to the own game, fresh() begins the whole game anew. `hold` starts it waiting.
// From tools/watch.mjs: tell(type, data), round, words.
export default function play(h) {
  const { C } = h, $ = id => document.getElementById(id), tell = (type, data = {}) => { try { h.tell?.(type, data); } catch { /* the window is closing */ } }, now = () => C.S.t, touch = () => document.body.classList.contains('touch');
  let paused = !!h.hold, dead = false, over = false, turn = 0, seen = 0, wake = [], by = '', speed = 1, mem; const troubles = [], forget = () => { mem = { met: new Set(), seen: new Set(), skip: new Set(), done: new Set(), v: {}, n: 0, extras: 0 }; }; forget();
  // Every wait goes through this gate: it holds while the player has the controls, and then ends whatever was going on.
  const raw = ms => new Promise(r => setTimeout(r, ms)), gate = async () => { if (dead) throw OVER; if (turn === seen) return; await play_(); throw dead ? OVER : AGAIN; }, play_ = async () => { while (paused && !dead) await new Promise(r => wake.push(r)); };
  const wall = ms => raw(ms).then(gate), frame = () => new Promise(r => requestAnimationFrame(r)).then(gate), sleep = async s => { const t = now(); while (now() - t < s) await wall(40); };
  const text = id => $(id).hidden ? '' : ($(id).querySelector('span') || $(id)).textContent.trim(), act = () => text('act'), sheetOn = () => !$('sheet').hidden, sheetName = () => $('sheetBody').querySelector('.lead')?.textContent || $('sheetTitle').textContent, talking = () => !!C.story.view, all = [...new Set(PEOPLE.flatMap(p => p.teaches))], news = f => PEOPLE[f.i].teaches.filter(k => !C.story.known.has(k)), key = async code => { h.key(code); await wall(180); };

  // ---------- the strip: what is happening, what has been found, and the buttons ----------
  const el = (tag, cls, t) => Object.assign(document.createElement(tag), { className: cls || '', textContent: t || '' }), bar = el('div'), line = el('p'), L = el('b'), R = el('span'), root = document.documentElement; bar.id = 'auto'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Auto: the game plays itself'); line.append(L, R);
  const button = (cls, label, f) => { const b = el('button', cls); b.append(el('i'), el('span')); b.title = label; b.setAttribute('aria-label', label); b.onclick = () => { b.blur(); f(); }; return b; }, name = (b, t) => { const s = b.lastChild; if (s.textContent !== t) s.textContent = t; }, set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  const bGo = button('go', 'Pause, or let the game play on', () => toggle()), bStop = button('stop', 'Stop, and go back to your own game', () => stop()); const bFast = button('fast', 'Play twice as fast, or at normal speed', () => { speed = speed === 1 ? 2 : 1; if (!paused) C.S.speed = speed; name(bFast, speed + '×'); }), bNote = button('note', 'Copy the place on the screen, with a link that leads there', () => jot()); bar.append(line, bGo, bFast, bNote, ...(h.tell ? [] : [bStop])); name(bStop, 'Stop'); name(bNote, 'Note'); name(bFast, '1×'); document.body.append(bar); document.body.classList.add('auto');
  const fit = () => root.style.setProperty('--auto', bar.offsetHeight + 'px'), size = new ResizeObserver(fit); size.observe(bar); fit();
  let doing = '', hint = h.hint || (h.tell || h.hold ? '' : OWN), hintT = performance.now() + 7000, known = -1, tiles = -1; const words = new Set(h.words);
  const count = () => { const n = C.story.known.size, t = C.town ? tiles : C.g.actors.tiles.filter(q => q.got).length; if (n !== known || t !== tiles) { known = n; tiles = t; for (const k of C.story.known) words.add(k); tell('count', { words: [...C.story.known], tiles: t }); } return `${h.round ? `Round ${h.round} · ` : ''}${C.town ? `Favours ${C.town.kept?.length || 0}/3` : `Tiles ${t}/12`} · Words ${n}/${all.length}${h.round ? ` · In all rounds ${words.size}` : ''}`; };
  const paint = () => { const s = h.sign(), k = bGo.firstChild; bar.classList.toggle('hold', paused); set(L, hint && performance.now() < hintT ? hint : paused ? over ? 'That was the whole game' : 'Paused. You have the controls' : doing); set(R, paused && !over && !h.tell ? 'Your own game is safe' : count()); name(bGo, over ? 'Again' : paused ? 'Go on' : 'Pause'); set(k, s); k.hidden = !s; };
  const say = t => { if (t === doing) return; doing = t; paint(); tell('doing', { text: t }); }, tick = setInterval(() => { paint(); tell('alive', { t: now() }); }, 500), note = (t, ms = 4000) => { hint = t; hintT = performance.now() + ms; paint(); };
  const trouble = t => { const o = { text: t, at: C.g.pl.p.map(v => +v.toFixed(1)), place: C.town ? C.town.place : C.S.mode === 'ride' ? 'tram' : 'Azenhas do Mar' }; troubles.push(o); tell('trouble', o); };

  // ---------- a note: where the picture on the screen is, in words and as a link that opens the test version there ----------
  const spot = () => {
    const T = C.town, S = C.S, n = v => +v.toFixed(1), yaw = PI - C.g.cam.yaw, to = +wrap(yaw).toFixed(2), wind = WIND[(round(C.g.cam.yaw / (PI / 4)) % 8 + 8) % 8], day = ['morning', 'afternoon', 'sunset', 'night'][S.day], by = C.world.places.map(q => [hypot(q.x - C.g.pl.p[0], q.z - C.g.pl.p[2]) / q.r, q.n]).sort((a, b) => a[0] - b[0])[0], near = by ? `, ${by[0] < 1 ? 'at' : 'near'} ${by[1]}` : '', p = C.g.pl.p.map(n);
    if (S.mode === 'ride' && !T) { const t = C.g.actors.tram, l = t.k.stops, i = l.findLastIndex(q => q.s <= t.s + 1), k = S.car?.look || 0; return [`Tram ride, ${i < 0 ? 'before the first stop' : i + 1 < l.length ? `between ${l[i].name} and ${l[i + 1].name}` : `at ${l[i].name}`}`, `${round(t.s)} blocks along the line, looking ${abs(k) < .6 ? 'ahead' : abs(k) > 2.5 ? 'back' : k > 0 ? 'to the left' : 'to the right'}, ${day}`, `tram,${round(t.s)},${S.day}`]; }
    if (T) { const m = round(T.u * 100); return [`${C.world.name === 'sintra' ? 'Sintra' : `Sintra, ${C.world.name}`}${near}`, `Position ${p.join(' / ')}, looking ${wind}, ${m} % of the afternoon is gone`, `${C.world.name},${p},${to},${+T.u.toFixed(3)}`]; } return [`Azenhas do Mar${near}`, `Position ${p.join(' / ')}, looking ${wind}, ${day}`, `azenhas,${p},${to},${S.day}`];
  };
  const jot = async () => { const [a, b, link] = spot(), t = [a, b, `Auto: ${paused ? 'paused' : doing}`, `Version ${document.querySelector('meta[name=version]')?.content || 'dev'}`, `${location.origin}${location.pathname}?dev&at=${link}`].join('\n'); api.noted = t; box?.remove(); box = null; try { await navigator.clipboard.writeText(t); note('Copied. Paste it on a card'); } catch { box = el('textarea'); box.readOnly = true; box.rows = 5; box.value = t; bar.append(box); box.focus(); box.select(); note('Copy this text and paste it on a card', 9000); } }; let box = null; // some browsers do not let a page copy: then the text stands there to be copied by hand
  // ---------- who has the controls ----------
  const pause = why => { if (paused || dead) return; paused = true; by = why || ''; hintT = 0; turn++; still(); C.S.speed = 1; h.flag('hold'); paint(); };
  const go = () => { box?.remove(); box = null; if (over) { over = false; forget(); h.fresh(); } else if (!paused) return; paused = false; by = ''; turn++; C.S.speed = speed; hintT = 0; h.flag('run'); paint(); const l = wake; wake = []; for (const f of l) f(); };
  const toggle = () => paused ? go() : pause(), stop = () => { end(); h.back(); };
  const end = () => { dead = true; still(); C.S.speed = 1; clearInterval(tick); size.disconnect(); for (const [n, f] of hear) removeEventListener(n, f, true); bar.remove(); document.body.classList.remove('auto'); root.style.removeProperty('--auto'); const l = wake; wake = []; for (const f of l) f(); };
  // Buttons that do not need the hands of the tourist leave it playing: skipping the film, the sound, the time of day. A lone Shift or a picture of the screen (Cmd, Ctrl) is no touch either.
  const api = { toggle, pause, go, stop, forget, troubles, noted: '', get by() { return by; }, get paused() { return paused; }, get doing() { return doing; }, get over() { return over; } }, hear = [
    ['pointerdown', e => { if (!e.isTrusted || bar.contains(e.target) || e.target.closest?.('#skip, #bSound, #bTime, #bAuto, #news')) return; pause(e.target.closest?.('#dev') ? 'jump' : ''); }],
    ['wheel', e => { if (e.isTrusted && !bar.contains(e.target)) pause(); }],
    ['keydown', e => { if (!e.isTrusted || e.metaKey || e.ctrlKey || e.altKey || e.code === 'KeyP' || !/^(Key|Digit|Numpad|Arrow|Space|Enter|Escape)/.test(e.code) || bar.contains(document.activeElement)) return; pause(e.code === 'KeyJ' ? 'jump' : ''); }],
  ]; for (const [n, f] of hear) addEventListener(n, f, { capture: true, passive: true });
  { let was = null; const watch = () => { if (dead) return; requestAnimationFrame(watch); const p = C.input.pads.current(), d = p && [...p.buttons.map((b, i) => i !== 11 && b.pressed), ...p.axes.slice(0, 4).map(v => abs(v) > .4)]; if (d && was && d.some((v, i) => v && !was[i])) pause(); was = d; }; requestAnimationFrame(watch); } // a controller

  // ---------- hands: the stick, in any direction of the world, and slow turns of the camera ----------
  const stick = (x, z, yaw, run) => { const l = hypot(x, z); if (l < 1e-3) { still(); return; } const c = cos(yaw), s = sin(yaw), sx = (c * x + s * z) / l, sy = (s * x - c * z) / l, k = C.input.R * (run ? 1.3 : 1.05); C.input.joy = { id: -99, x: 0, y: 0, dx: sx * k, dy: -sy * k }; };
  function still() { if (C.input.joy?.id === -99) C.input.joy = null; } // never the stick of the player
  const face = (yaw, k = .05) => { const m = .05 * speed; C.input.look[0] += max(-m, min(m, wrap(yaw - C.g.cam.yaw) * k * speed)); };

  const breathe = touch() ? frame : () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }).then(gate), bad = { v: new Set(), of: null };
  const route = (goal, r, dy, brave) => { const w = C.world; if (bad.of !== w) { bad.of = w; bad.v = new Set(); } return findWay(w, C.g.pl.p, goal, r, dy, { brave, bad: bad.v, crowd: C.g.actors.folk.map(f => [f.x + (f.path ? 0 : .5), f.y, f.z + (f.path ? 0 : .5)]), breathe, slice: touch() ? 6 : 5 }); };
  // Walks along a way. `there` ends it early. Answers 'there', 'stuck' or 'away'.
  const follow = async (l, there) => {
    const f = new Feet(l, now()); for (;;) {
      await frame(); if (C.S.mode !== 'play') { still(); return 'away'; } if (sheetOn() && !await closeSheet()) return 'away'; const { pl, cam } = C.g; if (cam.fly) { still(); f.best = now(); continue; } if (there?.()) { still(); return 'there'; }
      const o = f.step(pl, now()); if (o.end) { still(); if (o.end === 'stuck') f.shun(bad.v, C.world); return o.end; } stick(o.x, o.z, cam.yaw, o.run); if (o.see !== null) face(o.see); if (o.jump) C.input.jump = true;
    } };
  // Goes to a place [x, y, z]. `at` may be a function, for people who walk about.
  const walk = async (at, r, dy, name, there, tries = 5) => {
    const place = () => typeof at === 'function' ? at() : at; let last = ''; for (let n = 0; n < tries; n++) { if (there?.()) return true; const l = await route(place(), r, dy, n > 1); if (!l) { last = 'no way found'; if (n > 1) break; continue; } const a = await follow(l, there); if (a === 'away') return false; if (a === 'there') { const q = place(), p = C.g.pl.p; if (there ? there() : hypot(q[0] - p[0], q[2] - p[2]) < r + 2.5) return true; last = 'arrived, but it does not count'; if (tries < 9) await sleep(.3); } else last = 'stuck on the way'; }
    trouble(`${name}: ${last}`); note('Auto got stuck and is moved on. That is no mistake of the game', 6000); // help it over the obstacle, and go on
    const [x, y, z] = place(), { pl } = C.g; for (let d = max(1, r - 2); d < r + 4; d++) for (let k = 0; k < 16; k++) { const X = x + sin(k * .393) * d, Z = z + cos(k * .393) * d, Y = C.g.actors.floor(X, Z, round(y)); if (Y !== null && abs(Y - y) < 3 && !pl.hit(X, Y, Z)) { C.move(X, Y, Z, atan2(x - X, z - Z)); await sleep(.8); return !there || there(); } } return false;
  };

  // ---------- talking ----------
  const closeSheet = async () => { if (/To Lisbon|train has left|^Sintra$/.test(sheetName())) return false; await wall(2600); if (sheetOn()) $('shut').click(); await wall(200); return true; };
  const options = () => [...document.querySelectorAll('#talk .opts button')], choose = async (re, read = 1.9) => { const b = typeof re === 'number' ? options()[re] : options().find(b => re.test(b.textContent)); if (!b) return false; b.style.outline = '3px solid #ffc53d'; await wall(420); if (!b.isConnected) return false; b.click(); await sleep(read); return true; };
  // What there is to say to somebody besides asking for words: the ticket, and the three favours of Sintra.
  const extra = async w => {
    const n = PEOPLE[w.i].name, T = C.town; if (!T) { const P = C.story.purse, G = P && GIFTS[w.i]; if (w.i === 8 && C.story.step < 6) { if (!C.story.bill) { await choose(/gato/, 2.6); await choose(/bilhete/i, 2.6); } await choose(/^\d?(Pay|Show him|Turn out)/, 3.2); } if (G && !P.gave.includes(n) && await choose(/Can I help/, 2.8)) { const yes = G.check.findIndex(q => !q[1]); await choose(yes ? 0 : 1, 2.8); await choose(yes, 2.8); } if (w.job && !C.ride.riders.shown) { await choose(/gato/, 2.2); await choose(/Aqui está o bilhete/, 2.4); mem.met.delete(w.i); } return; }
    if (n === 'Dona Aurora' && !T.q.box) { await choose(/Can I help/, 2.6); await choose(/castelo/, 2.2); await choose(/estação/, 2.4); } if (n === 'Sr. Abel') { await choose(/This box/, 2.8); if (!C.story.paid) { if (!C.story.bill) { await choose(/go to Lisbon/, 2.4); await choose(/castelo/, 2.8); await choose(/bilhete para/, 2.6); } await choose(/^\d?(Pay|Show him|Turn out)/, 3.2); } } if (n === 'Helena') await choose(/Is something wrong/, 2.6); if (n === 'Gonçalo') { await choose(/Are you all right/, 2.6); await choose(/this is for you/, 2.8); } };
  const chat = async () => {
    if (!talking()) { await sleep(.5); await key('KeyF'); } if (!talking()) return false; const who = C.story.who; if (!who) { await choose(/Enjoy the ride|Stay on the tram/, .4); if (talking()) await key('Escape'); return true; } // a question of the game itself
    say(`Talking to ${PEOPLE[who.i].name}`); await sleep(1.4); await extra(who);
    for (let n = 0; n < 4 && talking() && await choose(/^\d?(What does “|How do you say “)/); n++); if (talking()) await choose(/How do I get|Where does the tram stop|Where are you going|What are you doing/, 2.4); if (talking()) await choose(/Goodbye/, .4); if (talking()) await key('Escape'); return true; };
  const visit = async f => { const name = PEOPLE[f.i].name; say(`Walking to ${name}`); const near = () => C.g.actors.talk === f && act() === `Talk to ${name}`; if (!await walk(() => [f.x + .5, f.y, f.z + .5], f.path ? 6 : 4.9, 3, name, near, f.path ? 14 : 5)) { if (C.S.mode === 'play' && !sheetOn()) trouble(`${name}: nobody to talk to`); return false; } still(); return chat(); };
  const nearest = l => l.sort((a, b) => a.d - b.d)[0], dist = (x, y, z) => { const p = C.g.pl.p; return hypot(x - p[0], z - p[2]) + 2.5 * abs(y - p[1]); };
  const page = async (code, name, s = 2.6) => { say(name); if (code === 'help') $('bHelp').click(); else if (code === 'panel') $('count').click(); else await key(code); await wall(s * 1000); if (sheetOn()) $('shut').click(); await wall(250); }, read = { map: () => page('KeyM', 'Looking at the map'), book: () => page('KeyB', 'Reading the notebook') };

  // Everything out of the bag and into the machine. Answers whether the bag is empty now.
  const bring = async () => { const P = C.story.purse, m = C.story.vend; if (!P?.bag.length || !m) return true; const [x, y, z] = stand(m), full = () => act() === 'Put the empties in'; say(`Taking ${P.bag.length} empties to the machine`); if (!await walk([x, y, z], 1.8, 3, 'the machine', full)) { trouble('the machine: no button'); return false; } still(); await sleep(.4); await key('KeyF'); const t0 = now(); while (P.bag.length && now() - t0 < 25) await wall(150); await sleep(2.2); if (P.bag.length) trouble(`the machine: ${P.bag.length} empties stay in the bag`); return !P.bag.length; };

  // ---------- 1. the village ----------
  const village = async () => {
    const extras = [read.map, read.book, () => page('panel', 'Looking at the lost panel'), async () => { say('Taking a picture of the village'); await key('KeyC'); await wall(6500); if (C.S.mode === 'card') await key('KeyC'); await wall(3500); }, () => page('help', 'Reading the controls')];
    while (C.S.mode === 'play' && !C.town) {
      const A = C.g.actors, l = []; for (const t of A.tiles) if (!t.got && !mem.skip.has('t' + t.i)) l.push({ d: dist(t.x, t.y, t.z), t }); const P = C.story.purse, more = f => A.empties.l.length > 0 && GIFTS[f.i] && !P.gave.includes(PEOPLE[f.i].name), price = f => f.i === 8 && C.story.step < 6 && !P.asked && A.empties.l.length > 0 && P.worth < FARE; for (const e of A.empties.l) if (!e.got && !mem.skip.has('e' + e.i)) l.push({ d: dist(e.x, e.y, e.z), e }); for (const f of A.folk) if ((news(f).length && f.i !== 8 || more(f) || price(f)) && !mem.skip.has('f' + f.i)) l.push({ d: dist(f.x, f.y, f.z), f }); for (const q of C.world.places) if (!mem.seen.has(q.n)) { const y = C.world.top[q.z * C.world.W + q.x]; l.push({ d: dist(q.x, y, q.z) + 12, q, y }); } const w = nearest(l); if (!w) break;
      if (w.t) { say(`Looking for tile ${A.tiles.filter(t => t.got).length + 1} of 12`); if (!await walk([w.t.x, w.t.y, w.t.z], 1.6, 2, `tile ${w.t.i + 1}`, () => w.t.got)) mem.skip.add('t' + w.t.i); else await sleep(1.6); } else if (w.e) { say('Picking up an empty bottle or can'); if (!await walk([w.e.x, w.e.y, w.e.z], 1.4, 2, `empty ${w.e.i + 1}`, () => w.e.got)) mem.skip.add('e' + w.e.i); else await sleep(.8); } else if (w.f) { if (!await visit(w.f) || (mem.v[w.f.i] = (mem.v[w.f.i] || 0) + 1) > 2) mem.skip.add('f' + w.f.i); } else { if (dist(w.q.x, w.y, w.q.z) > 14) { say(`Walking to ${w.q.n}`); const l = await route([w.q.x, w.y, w.q.z], 9, 40); if (l) { if (await follow(l) === 'stuck') trouble(`${w.q.n}: stuck on the way`); } else trouble(`${w.q.n}: no way found`); } mem.seen.add(w.q.n); }
      if (sheetOn()) await closeSheet(); if (++mem.n % 9 === 0 && C.S.mode === 'play') { say('The time of day changes'); await key('KeyT'); } if (mem.n % 5 === 0 && mem.extras < extras.length && C.S.mode === 'play') await extras[mem.extras++]();
    }
    if (C.S.mode !== 'play' || C.town) return; const f = C.g.actors.folk[8]; if (!mem.told) { mem.told = true; tell('step', { text: `Azenhas do Mar is done: ${C.g.actors.tiles.filter(t => t.got).length} of 12 tiles, ${C.story.known.size} words` }); }
    if (C.story.step < 6 && !await bring()) { await sleep(2); return; } if (C.story.step < 6 && !await visit(f)) return; if (C.story.step < 6) { trouble(`Sr. Alberto gave no ticket, ${C.story.purse?.cents} cents in the purse`); await sleep(2); return; }
    const T = C.g.actors.tram; if (!T.here) { say('Walking to the stop'); if (dist(474, 86, 361) > 14) await walk([474, 86, 361], 4, 3, 'the tram stop'); } say('Waiting for the tram'); T.call(); const t0 = now(); while (!T.here && now() - t0 < 120) await wall(200); if (!T.here) { trouble('the tram did not come within two minutes'); return; } await sleep(1); say('Climbing aboard'); if (!await walk(() => T.door(), 6, 5, 'door of the tram', () => act() === 'Climb aboard')) return; still(); await key('KeyF'); await wall(1500); await choose(/Enjoy the ride/, .2); await wall(1500);
  };

  // ---------- 2. the tram ----------
  const tram = async () => {
    say('Riding to Sintra'); const met = mem.met, t0 = now(); let sat = 0, till = 0, aim = null; while (C.S.mode === 'ride' && !C.town) {
      await frame(); const r = C.ride, c = C.S.car; if (sheetOn()) { still(); if (!await closeSheet()) return; } if (r.phase !== 'in' || !c || !r.riders) { still(); await wall(100); continue; } if (now() - t0 > 16 * 60) { trouble('the ride took more than 16 minutes'); return; }
      const want = f => !met.has(f.i) && (news(f).length > 0 || (f.job && !r.riders.shown)) || (f.job && !r.riders.shown), near = r.near;
      if (near && want(near) && /^Talk to/.test(act())) { still(); met.add(near.i); try { await chat(); } catch (e) { met.delete(near.i); throw e; } say('Riding to Sintra'); continue; } if (talking()) { await chat(); continue; }
      const turn = a => { C.input.look[0] -= max(-.06, min(.06, wrap(a - c.look) * .09)) * speed; }, out = r.street.l.filter(p => p.st === 'road' && !p.gone && want(p) && p.s - C.g.actors.tram.s < 95 && p.s - C.g.actors.tram.s > -12).sort((a, b) => a.s - b.s)[0]; if (out) { still(); say(`${PEOPLE[out.i].name} stands beside the line`); turn(out.at.d > 0 ? -1.15 : 1.15); aim = null; continue; }
      if (!aim || now() > till || !want(aim)) { const l = r.riders.l.filter(q => q.here && (q.st === 'seat' || q.job) && want(q)); aim = l.sort((a, b) => abs(a.z - c.z) - abs(b.z - c.z)).find(q => q !== aim) || l[0] || null; till = now() + 14; }
      if (aim) { if (c.seat) await key('KeyZ'); const d = aim.z - c.z, off = abs(d) > 2.2; say(`Walking through the tram to ${PEOPLE[aim.i].name}`); if (off) stick(-c.x * .8, d > 0 ? 1 : -1, PI - c.look, false); else still(); turn(atan2(aim.x - c.x, aim.z - c.z)); } else { say('Looking out of the window'); if (!c.seat && now() - sat > 25 && text('look') === 'Sit down') { sat = now(); await key('KeyZ'); } else if (!c.seat && abs(c.z) > 3) stick(-c.x, -c.z, PI - c.look, false); else still(); turn(sin(now() / 14) > 0 ? 1.2 : -1.2); }
    } still();
  };

  // ---------- 3. Sintra ----------
  // From the last stop of the tram in Estefânia down the avenue to the railway station, where the old town begins.
  const stop9 = async () => {
    const T = C.town, done = mem.done, away = () => C.world.name !== 'estefania' || C.S.wait || T.end; for (const f of [...C.g.actors.folk].sort((a, b) => (b.name === 'Sr. Fausto') - (a.name === 'Sr. Fausto'))) { if (away() || done.has(f.i)) continue; done.add(f.i); await visit(f); } if (away()) return;
    say('Walking to the railway station'); for (const [x, z] of [[361, 160], [390, 250], [392, 400], [392, 540]]) { if (away()) return; const y = C.world.top[z * C.world.W + x]; if (C.g.pl.p[2] < z - 20) await walk([x, y, z], 6, 6, `the avenue at ${z}`, null, 3); } if (!away()) await walk([389.5, 67, 636], 2, 4, 'the street to the station', away, 3); await wall(1500);
  };
  const sintra = async () => {
    if (C.world.name === 'estefania') { await stop9(); return; } if (C.world.name !== 'sintra') { say('Auto does not know this place yet'); await wall(1000); return; } const T = C.town, done = mem.done, who = n => C.g.actors.folk.find(f => f.name === n), last = ['Rita', 'Sr. Abel', 'Dona Júlia'], ends = () => T.end || C.S.mode !== 'play' || sheetOn(), pages = [read.map, read.book];
    const picture = async () => { say('Finding the missing piece of the painting'); if (!T.look) { if (!await walk([267, 107, 402], 2.5, 3, 'easel', () => act() === 'Look through the frame')) { done.add('view'); return; } still(); await key('KeyF'); await sleep(1.2); } const t0 = now(); while (T.q.view === 1 && T.look && now() - t0 < 45) { await frame(); C.input.look[1] += (-.6155 - C.g.cam.pitch) * .05; if (!$('frame')?.classList.contains('on')) C.input.look[0] += .011 * speed; } if (T.q.view === 1) { trouble('the painting: the towers were not found in the frame'); if (T.look) await key('KeyF'); done.add('view'); } await sleep(2.5); };
    const water = async () => { say('Filling the bottle at the fountain'); if (T.fill < 0) { if (!await walk([364, 86, 235], 4, 3, 'fountain', () => /bottle/.test(act()))) { done.add('water'); return; } still(); await key('KeyF'); } const t0 = now(); while (T.fill >= 0 && T.fill < .93 && now() - t0 < 9) await wall(30); if (T.fill >= 0) await key('KeyF'); if (T.q.water !== 2) { trouble('the bottle was not full'); done.add('water'); } };
    while (!ends()) {
      if (!T.told && who('Sr. Fausto')) { if (!await visit(who('Sr. Fausto')) && !ends()) { await sleep(1); if (done.has('told')) break; done.add('told'); } continue; } if (T.u > .82) break; // time for the train
      if (T.q.view === 1 && !done.has('view')) { await picture(); continue; } if (T.q.water === 1 && !done.has('water')) { await water(); continue; } if (T.q.water === 2 && !done.has('give')) { await visit(who('Gonçalo')); done.add('give'); continue; }
      // First everybody who has a word or a favour, then the others while there is time.
      const open = f => news(f).length || (f.name === 'Dona Aurora' && !T.q.box) || (f.name === 'Helena' && !T.q.view) || (f.name === 'Gonçalo' && !T.q.water), l = C.g.actors.folk.filter(f => !last.includes(f.name) && !done.has(f.i)).map(f => ({ d: dist(f.x, f.y, f.z) + (open(f) ? 0 : 5000), f })); for (const e of C.g.actors.empties?.l || []) if (!e.got && !done.has('e' + e.i)) l.push({ d: dist(e.x, e.y, e.z), e }); const w = nearest(l); if (!w || (w.d > 5000 && T.u > .62)) break; if (w.e) { say('Picking up an empty bottle or can'); done.add('e' + w.e.i); if (await walk([w.e.x, w.e.y, w.e.z], 1.4, 2, `empty ${w.e.i + 1}`, () => w.e.got)) await sleep(.8); continue; } await visit(w.f); done.add(w.f.i); if (++mem.n % 4 === 0 && !ends() && mem.pages !== pages.length) { mem.pages = (mem.pages || 0) + 1; await pages[mem.pages - 1](); }
    }
    // The machine first, on the way to the station: the ticket has its price.
    if (!ends() && !C.story.paid && C.story.purse.cents < C.story.fare) await bring();
    for (const n of last) { const f = who(n); if (ends() || !f || done.has(n) || T.u > 1.02 || !(news(f).length || (n === 'Sr. Abel' && (T.q.box === 1 || !C.story.paid)))) continue; await visit(f); done.add(n); }
    if (!ends() && !C.story.paid) { trouble(`Sr. Abel gave no ticket, ${C.story.purse.cents} cents in the purse`); mem.done = new Set(last); await sleep(2); return; }
    if (!ends()) { if (!mem.off) { mem.off = true; tell('step', { text: `Sintra is done: ${T.kept.length} of 3 favours, ${C.story.known.size} words, ${round(min(1, T.u) * 100)} % of the light is gone` }); } say('Getting on the train to Lisbon'); if (await walk(() => C.g.actors.train.door(C.g.pl.p) || [188, 69, 60], 2.5, 3, 'door of the train', () => act() === 'Get on the train')) { still(); await key('KeyF'); await wall(1200); if (talking()) await choose(/train/i, .5); } }
    const t0 = now(); while (!sheetOn() && now() - t0 < 60) await wall(200); if (!sheetOn()) { trouble('no last page after the train'); return; } const t = sheetName(); if (!/To Lisbon|has left/.test(t)) { await closeSheet(); return; } say(t === 'To Lisbon' ? 'On the way to Lisbon' : 'The train has left'); await wall(6000);
    if (t === 'To Lisbon') await finish(); else { tell('step', { text: 'The train left without the tourist, the afternoon starts again' }); mem.done = new Set(); [...document.querySelectorAll('#sheetBody button')].at(-1)?.click(); await wall(2500); }
  };
  const finish = async () => { tell('round'); if (h.tell) await wall(1e7); over = true; pause(); await gate(); };

  // ---------- whatever the game is doing right now ----------
  (async () => {
    if (paused) paint(); while (!dead) {
      await play_(); if (dead) return; seen = turn;
      try { const m = C.S.mode; if (document.body.classList.contains('loading') || C.S.wait || m === 'wait') { say('Loading'); await wall(300); } else if (C.S.hide) await key('KeyH'); else if (m === 'title') { say('The start screen'); await wall(h.tell ? 3500 : 1200); $('go').click(); await wall(800); } else if (C.film) { say('The opening film'); await wall(300); } else if (sheetOn()) { if (!await closeSheet()) { if (C.town) await sintra(); else { await wall(4000); if (sheetOn()) await finish(); } } } else if (C.g.cam.fly) await wall(200); else if (talking()) await chat(); else if (C.town) await sintra(); else if (m === 'ride') await tram(); else if (m === 'play') await village(); else { if (m === 'card') await key('KeyC'); await wall(500); } await wall(60); }
      catch (e) { still(); if (e === OVER) return; if (e !== AGAIN) { trouble('the script itself: ' + (e.stack || e.message).slice(0, 400)); await raw(2000); } }
    }
  })();
  if (!paused) { h.flag('run'); C.S.speed = speed; }
  return api;
}
