// Page furniture around the canvas: tile panel, toasts, speech, map and help sheets.
import { MATS } from './materials.js';
import { NAME, sign, symbol } from './logo.js';
import { euros } from './purse.js';
import { around } from './around.js';

export const $ = id => document.getElementById(id);
$('sign').innerHTML = sign();
export const TIME_ICON = {
  morning: '<path d="M4 17h16M6.5 21h11M7.5 17a4.5 4.5 0 0 1 9 0M12 9V4.5M9.8 6.5 12 4.3l2.2 2.2M4.5 11.5l1.4 1M19.5 11.5l-1.4 1"/>',
  afternoon: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  sunset: '<path d="M3 16.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0M5 20.5h14M7.5 13a4.5 4.5 0 0 1 9 0M12 5v1.5M5 8l1.2 1M19 8l-1.2 1"/>',
  night: '<path d="M19.5 14.3A8 8 0 0 1 9.7 4.5a8 8 0 1 0 9.8 9.8z"/>',
};

// Twelve pieces of one picture. Pieces appear when their index is in the set.
export function panel(el, has) { if (!el.children.length) for (let k = 0; k < 12; k++) { const i = document.createElement('i'); i.style.backgroundPosition = `${k % 4 / 3 * 100}% ${(k >> 2) / 2 * 100}%`; const a = k * 2.4; i.style.setProperty('--x', `${Math.cos(a) * 46 + (k % 4 - 1.5) * 18}vw`); i.style.setProperty('--y', `${Math.sin(a) * 40 - 14}vh`); i.style.setProperty('--a', `${k % 2 ? 200 : -240}deg`); i.style.setProperty('--k', k); el.append(i); } [...el.children].forEach((i, k) => i.classList.toggle('on', has(k))); return el; }

let placeT = 0, foundT = 0, waitT = 0;
// The name of a place (`light`) gives way to everything else that is said here: it waits until that has been read, and comes again if something cut it off at once.
let told = 0, lit = 0, cut = false;
export const reading = () => performance.now() < told || $('found').classList.contains('on'), cutOff = () => { const c = cut && !reading(); if (c) cut = false; return c; };
export function toast(name, text, ms = 3600, light) { const now = performance.now(); clearTimeout(waitT); if (light) lit = now; else { if (now - lit < 1600) cut = true; lit = 0; told = now + ms; } if ($('found').classList.contains('on')) { waitT = setTimeout(() => toast(name, text, ms, light), 500); return; } const p = $('place'); p.firstElementChild.textContent = name; p.lastElementChild.textContent = text; p.classList.add('on'); clearTimeout(placeT); placeT = setTimeout(() => p.classList.remove('on'), ms); }
export function found(has, k, n) { panel($('foundPanel'), i => has(i) && i !== k); const f = $('found'); f.lastElementChild.textContent = n === 12 ? 'The panel is whole again' : `Tile ${n} of 12`; $('place').classList.remove('on'); f.classList.add('on'); setTimeout(() => panel($('foundPanel'), has), 420); clearTimeout(foundT); foundT = setTimeout(() => f.classList.remove('on'), 3400); }

// Bag and purse, from the first empty on: how many empties, and how much money in coins. A number that grows hops.
let purseKey = ''; export function wallet(P) { const k = P.used ? `${P.bag.length}|${P.cents}` : ''; if (k === purseKey) return; const [n, c] = purseKey ? purseKey.split('|').map(Number) : [-1, -1]; purseKey = k; const e = $('purse'), [a, b] = e.querySelectorAll('b'); e.hidden = !k; if (!k) return; a.textContent = P.bag.length; b.textContent = euros(P.cents); e.setAttribute('aria-label', `Empties in the bag: ${P.bag.length}. Money: ${euros(P.cents)}`); for (const [q, up] of [[a, P.bag.length > n], [b, P.cents > c]]) if (up && n >= 0) { q.classList.remove('up'); void q.offsetWidth; q.classList.add('up'); } }

// ---------- sheets ----------
let opener = null, onShut = null;
export const sheetOpen = () => !$('sheet').hidden;
// `end` is for the last page of a chapter: its title hangs there as a board of the tram, and the fourth tile of the symbol turns into place.
export function sheet(title, build, shut, end) { opener = document.activeElement; $('sheetTitle').textContent = title; const b = $('sheetBody'); b.replaceChildren(); const c = b.parentElement; c.classList.toggle('end', !!end); c.querySelector('.ring')?.remove(); if (end) c.insertAdjacentHTML('afterbegin', symbol({ right: true })); $('sheetTitle').className = end ? 'board' : ''; $('sheet').hidden = false; build(b); b.scrollTop = 0; onShut = shut; $('shut').focus({ preventScroll: true }); }
export function shut() { if (!sheetOpen()) return; $('sheet').hidden = true; $('sheetBody').replaceChildren(); opener?.blur?.(); onShut?.(); }

// A button that erases something asks once more. The safe answer has the focus, so a second Enter keeps everything.
export function sure(label, text, yes, no, fn) {
  const make = (tag, cls, t) => Object.assign(document.createElement(tag), { className: cls, textContent: t }), box = make('div', 'sure', ''), first = make('button', 'plain', label), q = make('p', '', text), y = make('button', 'plain erase', yes), n = make('button', 'plain', no);
  first.onclick = () => { box.replaceChildren(q, n, y); n.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' }); }; n.onclick = () => { box.replaceChildren(first); first.focus({ preventScroll: true }); }; y.onclick = fn; q.setAttribute('role', 'alert'); box.append(first); return box;
}

const maps = new WeakMap(), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function drawMap(world) { // view from straight above, light from the north west
  if (maps.has(world)) return maps.get(world); const { W, H, D, vox, top, seaOk, coastDist, SEA } = world, c = document.createElement('canvas'); c.width = W; c.height = D; const g = c.getContext('2d'), im = g.createImageData(W, D), d = im.data, hs = new Uint16Array(W * D), RGB = MATS.map(m => hex(m.hex));
  for (let i = 0; i < W * D; i++) { const o = i * H; let y = Math.min(H - 1, top[i] + 30); while (y > 0 && (!vox[o + y] || vox[o + y] === 255)) y--; hs[i] = y; }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = z * W + x, k = i * 4, m = vox[i * H + hs[i]]; let r, gg, b; if (seaOk[i] && hs[i] < SEA) { const t = Math.min(1, Math.max(0, coastDist[i]) / 130), n = Math.sin(x * .2 + Math.sin(z * .06) * 3) * Math.sin(z * .11) > .93 ? 16 : 0; r = 74 - 46 * t + n; gg = 164 - 62 * t + n; b = 186 - 30 * t + n; } else { [r, gg, b] = RGB[m] || [200, 190, 160]; const s = 1 + Math.max(-.42, Math.min(.3, (hs[i] - hs[Math.max(0, i - W - 1)]) * .07)); r *= s; gg *= s; b *= s; } d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255; }
  g.putImageData(im, 0, 0); maps.set(world, c); return c;
}
// `town` is for the places on foot in Sintra: { n: the name of the place, out: the streets that lead on into the next place, here: its short name, open: the places one can go to, for the second map }.
export function mapSheet(world, me, yaw, tiles, go, town, note) {
  const volta = world.props.find(p => p.n === 'volta'); sheet('Map', b => {
    const p = document.createElement('p'); p.textContent = go ? 'Pick a place to go there. There is a lost tile inside each dashed circle.' + (note ? ' ' + note : '') : (world.name === 'sintra' ? 'The old town of Sintra, and the way through it.' : `${town.n}, and the way through it.`) + (note && volta ? ' ' + note : ''); const m = document.createElement('div'); m.className = 'map'; const names = document.createElement('div'); names.className = 'places'; const s = drawMap(world), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); m.append(c);
    const at = (e, x, z) => { e.style.left = `${x / world.W * 100}%`; e.style.top = `${z / world.D * 100}%`; m.append(e); return e; };
    for (const t of tiles) { const e = document.createElement('i'); e.className = t.got ? 'got' : 'area'; const keep = (v, n) => Math.min(Math.max(v, 35), n - 35); /* a whole circle, never cut by the edge */ if (t.got) at(e, t.x, t.z); else at(e, keep(t.x + Math.sin(t.i * 5.1) * 18, world.W), keep(t.z + Math.cos(t.i * 3.7) * 18, world.D)); }
    for (const [i, q] of [...world.places, ...(town ? town.out : [])].entries()) { const e = document.createElement('button'), l = document.createElement('span'), r = document.createElement('button'); r.append(Object.assign(document.createElement('b'), { textContent: i + 1 }), q.n); r.onclick = () => go?.(q); names.append(r); l.dataset.n = i + 1; l.textContent = q.n; e.append(l); e.title = q.t; e.onclick = () => go?.(q); if (!go) { e.disabled = r.disabled = true; e.className = r.className = 'plain'; } /* only a name, nothing happens there */ at(e, Math.min(Math.max(q.x, 60), world.W - 74), Math.min(Math.max(q.z, 14), world.D - 26)); }
    if (volta) at(Object.assign(document.createElement('i'), { className: 'volta', innerHTML: '<svg viewBox="0 0 24 24"><path d="M10 3h4v4.500l2 3V20a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-9.500l2-3zM8 13h8M8 17h8"/></svg>' }), volta.x, volta.z);
    const e = at(document.createElement('i'), me[0], me[2]); e.className = 'me'; e.style.transform = `translate(-50%, -50%) rotate(${yaw}rad)`; b.append(p, m, names); if (town?.open) b.append(Object.assign(document.createElement('h3'), { className: 'near', textContent: 'Around Sintra' }), around(town.open, town.here, me, yaw)); // low screens show numbers on the map and the names next to it
    const M = m.getBoundingClientRect(), me0 = e.getBoundingClientRect(), set = [], done = [{ x0: me0.left, x1: me0.right, y: me0.top, h: me0.height }]; if (volta) { const v = m.querySelector('.volta').getBoundingClientRect(); done.push({ x0: v.left, x1: v.right, y: v.top, h: v.height }); } for (const q of m.querySelectorAll('button')) { let r = q.firstElementChild.getBoundingClientRect(); const dx = Math.max(0, M.left - r.left) - Math.max(0, r.right - M.right); if (dx) { q.style.marginLeft = `${dx}px`; r = q.firstElementChild.getBoundingClientRect(); } set.push({ q, x0: r.left, x1: r.right, y: r.top, h: r.height + 4 }); } // labels that would cover each other step down
    for (const l of set.sort((u, v) => u.y - v.y)) { const y0 = l.y; for (let k = 0; k < 8; k++) { const c = done.find(o => l.x0 < o.x1 + 2 && l.x1 > o.x0 - 2 && l.y < o.y + o.h && l.y + l.h > o.y); if (!c) break; l.y = c.y + c.h; } done.push(l); if (l.y !== y0) l.q.style.marginTop = `${l.y - y0}px`; }
  });
}
export function panelSheet(has, n, reset) {
  sheet(n === 12 ? 'The panel is whole' : 'The lost panel', b => {
    b.append(panel(Object.assign(document.createElement('div'), { className: 'panel big' }), has)); const p = document.createElement('p'); p.textContent = n === 12 ? 'All twelve tiles are back in place. The village is yours to wander, try it at sunset or by lamplight.' : n ? `${n} of 12 tiles found. Look for a slow golden glow, or ask the people you meet.` : 'The old panel has lost all of its tiles. Look for a slow golden glow, or ask the people you meet.'; b.append(p);
    if (n) b.append(sure('Scatter the tiles again', `You have found ${n} of 12 tiles. Start looking for all of them again?`, 'Scatter them', 'Keep my tiles', () => { shut(); reset(); }));
  });
}
export function helpSheet(touch, info, pad, acts, wide, tram) {
  sheet('Controls', b => {
    const town = document.body.classList.contains('town'), rows = (pad || (touch ? [['Left thumb', 'Walk. Push past the ring to run.'], ['Right thumb', 'Look around'], ['Two fingers', 'Pinch to move the camera closer or further'], ['Arrow button', 'Jump, or climb out of the water'], ['Button in the middle', 'Talk to someone, look at a cat, and whatever else it says'], ['Skip', 'On the tram: go straight to Sintra'], ['Gamepad', 'Connect one by Bluetooth or cable and press a button on it.']] : [['W A S D or arrows', 'Walk'], ['Shift', 'Run'], ['Space', 'Jump'], ['Drag', 'Look around (Q and E also turn)'], ['F', 'Talk to someone, ask for a word, and whatever else the button says'], ['1 to 9', 'Pick an answer'], ['B', 'Notebook with the words you know'], ['Z', 'Look closer at a cat that comes by, sit down on the tram'], ['Wheel', 'How far out the camera flies'], ['L', 'Lock the mouse for free look, Esc to release'], ['T', 'Time of day'], ['M', 'Map'], ['K', 'On the tram: skip the rest of the ride'], ['C', 'Postcard view'], ['H', 'Hide the buttons'], ...(wide ? [['G', 'Fill the whole screen, and back. Esc leaves it too.']] : []), ['Gamepad', 'Sticks to walk and look, A to jump, trigger to run, X to talk. The Menu button shows the rest.']])).filter(r => tram || !/^On the tram/.test(r[1])).filter(r => !town || !/^(Time of day|The lost tiles)/.test(r[1])).map(([k, v]) => [k, tram ? v : v.replace(', sit down on the tram', '')]);
    const dl = document.createElement('dl'); dl.className = 'keys'; for (const [k, v] of rows) { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = k; d.textContent = v; dl.append(t, d); }
    const p = document.createElement('p'); p.append(town ? 'Sintra is the town at the foot of the hills, between Azenhas do Mar and Lisbon. This is an artistic model, not a survey, and its shops are invented. Its layout was studied from ' : 'Azenhas do Mar is a village on the cliffs of Colares, in Sintra. This is an artistic model, not a survey. Its layout was studied from '); const a = document.createElement('a'); a.href = `https://commons.wikimedia.org/wiki/Category:${town ? 'Sintra' : 'Azenhas_do_Mar'}`; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'photographs on Wikimedia Commons'; p.append(a, '.'); const q = document.createElement('p'); q.textContent = info; const n = document.createElement('p'); n.className = 'brand'; n.innerHTML = `${symbol({ joint: 0 })}<b lang="pt-PT">${NAME}</b>`; b.append(dl, n, p, q, document.createElement('claude-share')); // drawn by claude.ai, stays empty elsewhere
    if (acts) { const r = document.createElement('div'); r.className = 'padrow'; for (const [label, f] of acts) { const x = document.createElement('button'); x.className = 'plain'; x.textContent = label; x.onclick = () => { const next = f(); if (next) x.textContent = next; }; r.append(x); } b.prepend(r); } // what a controller cannot reach otherwise
  });
}

// For testing, only with ?dev in the address or on the own machine: the way straight to a part of the game.
const LEAPS = [
  ['azenhas', 'Azenhas do Mar', '<path d="M5 14V8.500L9 5.500l4 3V14M13 14v-3.500l3-2 3 2V14M3 18c1.500-1.300 3-1.300 4.500 0s3 1.300 4.500 0 3-1.300 4.500 0 3 1.300 4.500 0"/>'],
  ['tram', 'The tram ride', '<path d="M5.500 7h13v10h-13zM5.500 12h13M12 7v5M9 7l3-3.500L15 7"/><circle cx="8.500" cy="19" r="1.300"/><circle cx="15.500" cy="19" r="1.300"/>'],
  ['sintra', 'Sintra', '<path d="M4 19V11h16v8zM6.500 11 8.500 3.500 10.500 11M13.500 11l2-7.500 2 7.500M10.500 19v-3.500a1.500 1.500 0 0 1 3 0V19"/>'],
];
export const leaps = go => LEAPS.map(([id, name, d]) => { const b = document.createElement('button'); b.className = 'leap'; b.dataset.to = id; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg><span>${name}</span>`; b.onclick = () => { for (const o of document.querySelectorAll('.leap')) o.disabled = true; go(id); }; return b; });
export const leapSheet = (go, again, text) => sheet('Jump to', b => { const p = document.createElement('p'), l = document.createElement('div'), r = document.createElement('button'); p.textContent = 'For testing. Your words and tiles stay, a jump to Sintra starts its afternoon anew, at the last tram stop.'; l.className = 'leaps'; l.append(...leaps(go)); r.className = 'plain'; r.textContent = text; r.onclick = again; b.append(p, l, r); });
