// The player of tools/watch.mjs. It runs inside the page, holds the stick, turns the camera and presses the keys, the way a person would. It never changes the story or the world.
// Everything is timed by the clock of the game, so a pause or a slow computer does no harm.
export default async function bot(o) {
  if (window.watchOn) return; window.watchOn = true;
  const C = window.colares, $ = id => document.getElementById(id), file = f => import(new URL('js/' + f, document.baseURI)), { SOLID, WATERY } = await file('materials.js'), { PEOPLE } = await file('words.js'), { hypot, abs, min, max, round, floor, PI, atan2, sin, cos } = Math, wrap = a => atan2(sin(a), cos(a));
  const tell = (type, data = {}) => { try { window.watchTell(JSON.stringify({ type, ...data })); } catch { /* the window is closing */ } }, wall = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(r)), now = () => C.S.t, sleep = async s => { const t = now(); while (now() - t < s) await wall(40); };
  const text = id => $(id).hidden ? '' : ($(id).querySelector('span') || $(id)).textContent.trim(), act = () => text('act'), sheetOn = () => !$('sheet').hidden, talking = () => !!C.story.view, all = [...new Set(PEOPLE.flatMap(p => p.teaches))], news = f => PEOPLE[f.i].teaches.filter(k => !C.story.known.has(k));
  const key = async code => { dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); await wall(60); dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); await wall(120); };

  // ---------- the strip at the bottom: what is happening, and what has been found ----------
  const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;pointer-events:none;display:flex;gap:12px;justify-content:space-between;padding:4px 10px;background:#0c2348e6;color:#fff;font:600 12px/1.35 system-ui,sans-serif;white-space:nowrap'; const L = document.createElement('span'), R = document.createElement('span'); L.style.cssText = 'overflow:hidden;text-overflow:ellipsis'; R.style.cssText = 'color:#ffd36b'; bar.append(L, R); document.body.append(bar); document.documentElement.style.setProperty('--b', '26px'); // the boxes of the game stay above the strip
  let doing = '', known = -1, tiles = -1; const words = new Set(o.words); const count = () => { const n = C.story.known.size, t = C.town ? tiles : C.g.actors.tiles.filter(q => q.got).length; if (n !== known || t !== tiles) { known = n; tiles = t; const fresh = [...C.story.known].filter(k => !words.has(k)); fresh.forEach(k => words.add(k)); tell('count', { words: [...C.story.known], tiles: t }); } R.textContent = `Round ${o.round} · Tiles ${C.town ? '–' : t + '/12'} · Words ${n} · In all rounds ${words.size}/${all.length}`; };
  const say = t => { if (t === doing) return; doing = t; L.textContent = t; tell('doing', { text: t }); }, trouble = t => tell('trouble', { text: t, at: C.g.pl.p.map(v => +v.toFixed(1)), place: C.town ? 'Sintra' : C.S.mode === 'ride' ? 'tram' : 'Azenhas do Mar' });
  setInterval(() => { count(); tell('alive', { t: now() }); }, 1000);

  // ---------- hands: the stick, in any direction of the world, and slow turns of the camera ----------
  const stick = (x, z, yaw, run) => { const l = hypot(x, z); if (l < 1e-3) { C.input.joy = null; return; } const c = cos(yaw), s = sin(yaw), sx = (c * x + s * z) / l, sy = (s * x - c * z) / l, k = C.input.R * (run ? 1.3 : 1.05); C.input.joy = { id: -99, x: 0, y: 0, dx: sx * k, dy: -sy * k }; }, still = () => { C.input.joy = null; };
  const face = (yaw, k = .05) => { C.input.look[0] += max(-.05, min(.05, wrap(yaw - C.g.cam.yaw) * k)); };

  // ---------- finding the way: over the same blocks that stop the player ----------
  const breathe = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
  const bad = new Set(); // jumps that did not work: the next way goes around them
  const route = async (goal, r, dy, brave) => {
    const { W, H, D, vox, lock, gh, seaOk, SEA } = C.world, solid = (x, z, y) => y < 0 || (y < H && SOLID[vox[(z * W + x) * H + y]] === 1), row = (x, z, y) => solid(x - 1, z - 1, y) || solid(x, z - 1, y) || solid(x - 1, z, y) || solid(x, z, y), free = (x, z, y) => { for (let v = y; v < y + 6; v++) if (row(x, z, v)) return false; return true; }, inn = (x, z) => x > 6 && z > 6 && x < W - 6 && z < D - 6, id = (x, z, y) => (z * W + x) * H + y;
    const step2 = (X, Z, y) => [[X - 1, Z - 1], [X, Z - 1], [X - 1, Z], [X, Z]].every(([i, k]) => { const c = k * W + i; return !solid(i, k, y + 1) || ((lock[c] === 2 || lock[c] === 3) && gh[c] === y + 2); }), wet = (x, z, y) => (seaOk[z * W + x] && y < SEA - 2) || WATERY[vox[id(x, z, min(H - 1, y + 3))]];
    const crowd = C.g.actors.folk.map(f => [f.x + (f.path ? 0 : .5), f.y, f.z + (f.path ? 0 : .5)]), body = (x, z, y) => { for (const f of crowd) { const a = x - f[0], b = z - f[2]; if (a > -5 && a < 5 && b > -5 && b < 5 && a * a + b * b < 23 && y - f[1] < 7.4 && f[1] - y < 5.5) return 30; } return 0; }; // people are solid: go around them
    const p = C.g.pl.p; let s = null; for (let R = 0; R < 4 && !s; R++) for (let a = -R; a <= R && !s; a++) for (let b = -R; b <= R && !s; b++) for (const v of [0, 1, -1, 2]) { const x = round(p[0]) + a, z = round(p[2]) + b; let y = floor(p[1] + .05) + v; if (!inn(x, z) || !free(x, z, y)) continue; while (y > 0 && !row(x, z, y - 1)) y--; s = [x, z, y]; break; } if (!s) return null;
    const far = (x, z) => { const a = max(0, abs(x - goal[0]) - r), b = max(0, abs(z - goal[2]) - r); return (max(a, b) + .414 * min(a, b)) * 1.15; }, G = new Map(), from = new Map(), shut = new Set(), hk = [], hv = []; // a heap of [cost, place]
    const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const q = (i - 1) >> 1; if (hk[q] <= k) break; hk[i] = hk[q]; hv[i] = hv[q]; i = q; } hk[i] = k; hv[i] = v; }, pop = () => { const v = hv[0], k = hk.pop(), w = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = w; } return v; };
    const s0 = id(...s); G.set(s0, 0); push(far(s[0], s[1]), s0); let t = performance.now(), n = 0, end = -1;
    while (hk.length) {
      const k = pop(); if (shut.has(k)) continue; shut.add(k); const y = k % H, c = (k - y) / H, x = c % W, z = (c - x) / W, g = G.get(k); if (hypot(x - goal[0], z - goal[2]) <= r && abs(y - goal[1]) <= dy) { end = k; break; } if (++n > 9e5) break; if (!(n & 127) && performance.now() - t > 5) { await breathe(); t = performance.now(); }
      const add = (X, Z, Y, cost) => { const q = id(X, Z, Y); if (shut.has(q)) return; const v = g + cost * (wet(X, Z, Y) ? 7 : 1) + body(X, Z, Y); if (v < (G.get(q) ?? 1e9)) { G.set(q, v); from.set(q, k); push(v + far(X, Z), q); } }, flat = [];
      for (const [i, [a, b]] of [[1, 0], [0, 1], [-1, 0], [0, -1]].entries()) { const X = x + a, Z = z + b; if (!inn(X, Z)) continue;
        if (free(X, Z, y)) { let v = y; while (v > 0 && !row(X, Z, v - 1)) v--; const fall = y - v; flat[i] = fall < 2; if (fall > (brave ? 60 : 7)) continue; add(X, Z, v, 1 + (fall > 2 ? 4 + fall * 2 : 0)); continue; }
        for (let u = 1; u <= 4; u++) { if (u > 1 && row(x, z, y + 5 + u)) break; if (free(X, Z, y + u)) { if (row(X, Z, y + u - 1)) add(X, Z, y + u, u === 1 ? 1.4 : u === 2 && step2(X, Z, y) ? 1.8 : [0, 0, 25, 70, 140][u] + (bad.has(id(X, Z, y + u)) ? 3000 : 0)); break; }  } }
      if (flat.filter(Boolean).length < 4) G.set(k, g); for (let i = 0; i < 4; i++) { const j = (i + 1) & 3; if (!flat[i] || !flat[j]) continue; const X = x + [1, 0, -1, 0][i] + [1, 0, -1, 0][j], Z = z + [0, 1, 0, -1][i] + [0, 1, 0, -1][j]; if (inn(X, Z) && free(X, Z, y) && row(X, Z, y - 1)) add(X, Z, y, 1.414); }
    }
    if (end < 0) return null; const l = []; for (let k = end; k !== undefined; k = from.get(k)) { const y = k % H, c = (k - y) / H; l.push([c % W, y, (c / W) | 0]); } l.reverse(); for (let i = 1; i < l.length; i++) { const u = l[i][1] - l[i - 1][1]; if (u > 2 || (u === 2 && !step2(l[i][0], l[i][2], l[i - 1][1]))) l[i].jump = true; } return l;
  };
  // Walks along a way. `there` ends it early. Answers 'there', 'stuck' or 'away'.
  const follow = async (l, there) => {
    let i = 0, best = now(), look = 3; for (;;) {
      await frame(); if (C.S.mode !== 'play') { still(); return 'away'; } if (sheetOn() && !await closeSheet()) return 'away'; const { pl, cam } = C.g, p = pl.p; if (there?.()) { still(); return 'there'; }
      let k = i; for (let q = i; q < min(l.length, i + 9); q++) if (hypot(l[q][0] - p[0], l[q][2] - p[2]) < 1.25 && abs(l[q][1] - p[1]) < 5) k = q + 1; if (k > i) { i = k; best = now(); look = 3; } if (i >= l.length) { still(); return 'there'; }
      let e = min(l.length - 1, i + look); for (let q = i; q <= e; q++) if (l[q].jump) { e = q; break; } const a = l[e], f = l[min(l.length - 1, i + 16)], late = now() - best; stick(a[0] - p[0], a[2] - p[2], cam.yaw, l.length - i > 9 && look > 1); if (hypot(f[0] - p[0], f[2] - p[2]) > 3) face(atan2(f[0] - p[0], -(f[2] - p[2])));
      const up = l.slice(i, i + 4).find(q => q.jump); if (pl.ground && up && hypot(up[0] - p[0], up[2] - p[2]) < 2.6 || (late > 1.6 && pl.ground && (now() * 2 | 0) % 2)) C.input.jump = true; if (late > 1.2) look = 0; if (late > 5) { still(); const { W, H } = C.world; for (const q of l.slice(i, i + 12)) if (q.jump) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -1; c <= 1; c++) bad.add(((q[2] + b) * W + q[0] + a) * H + q[1] + c); return 'stuck'; }
    } };
  // Goes to a place [x, y, z]. `at` may be a function, for people who walk about.
  const walk = async (at, r, dy, name, there, tries = 5) => {
    const place = () => typeof at === 'function' ? at() : at; let last = ''; for (let n = 0; n < tries; n++) { if (there?.()) return true; const l = await route(place(), r, dy, n > 1); if (!l) { last = 'no way found'; if (n > 1) break; continue; } const a = await follow(l, there); if (a === 'away') return false; if (a === 'there') { const q = place(), p = C.g.pl.p; if (there ? there() : hypot(q[0] - p[0], q[2] - p[2]) < r + 2.5) return true; last = 'arrived, but it does not count'; if (tries < 9) await sleep(.3); } else last = 'stuck on the way'; }
    trouble(`${name}: ${last}`); // help it over the obstacle, and go on
    const [x, y, z] = place(), { pl } = C.g; for (let d = max(1, r - 2); d < r + 4; d++) for (let k = 0; k < 16; k++) { const X = x + sin(k * .393) * d, Z = z + cos(k * .393) * d, Y = C.g.actors.floor(X, Z, round(y)); if (Y !== null && abs(Y - y) < 3 && !pl.hit(X, Y, Z)) { C.move(X, Y, Z, atan2(x - X, z - Z)); await sleep(.8); return !there || there(); } } return false;
  };

  // ---------- talking ----------
  const closeSheet = async () => { const t = $('sheetTitle').textContent; if (/To Lisbon|train has left|^Sintra$/.test(t)) return false; await wall(2600); if (sheetOn()) $('shut').click(); await wall(200); return true; };
  const options = () => [...document.querySelectorAll('#talk .opts button')], choose = async (re, read = 1.9) => { const b = options().find(b => re.test(b.textContent)); if (!b) return false; b.style.outline = '3px solid #ffc53d'; await wall(420); if (!b.isConnected) return false; b.click(); await sleep(read); return true; };
  const chat = async (f, extra) => {
    if (!talking()) { await sleep(.5); await key('KeyF'); } if (!talking()) return false; const who = C.story.who; say(`Talking to ${PEOPLE[who.i].name}`); await sleep(1.4); if (extra) await extra(who);
    for (let n = 0; n < 4 && talking() && await choose(/^\d?(What does “|How do you say “)/); n++); if (talking()) await choose(/How do I get|Where does the tram stop|Where are you going|What are you doing/, 2.4); if (talking()) await choose(/Goodbye/, .4); return true; };
  const visit = async (f, extra) => { const name = PEOPLE[f.i].name; say(`Walking to ${name}`); const near = () => C.g.actors.talk === f && act() === `Talk to ${name}`; if (!await walk(() => [f.x + .5, f.y, f.z + .5], f.path ? 3 : 4.5, 3, name, near, f.path ? 14 : 5)) { if (C.S.mode === 'play') trouble(`${name}: nobody to talk to`); return false; } still(); return chat(f, extra); };
  const nearest = l => { const p = C.g.pl.p; return l.sort((a, b) => a.d - b.d)[0]; }, dist = (x, y, z) => { const p = C.g.pl.p; return hypot(x - p[0], z - p[2]) + 2.5 * abs(y - p[1]); }, skip = new Set();
  const page = async (code, name, s = 2.6) => { say(name); await key(code); await wall(s * 1000); if (sheetOn()) $('shut').click(); await wall(250); };

  // ---------- 1. the village ----------
  const village = async () => {
    const seen = new Set(), extras = [() => page('KeyM', 'Looking at the map'), () => page('KeyB', 'Reading the notebook'), () => page('KeyK', 'Looking at the lost panel'), async () => { say('Taking a picture of the village'); await key('KeyC'); await wall(6500); if (C.S.mode === 'card') await key('KeyC'); await wall(3500); }]; let n = 0;
    while (C.S.mode === 'play' && !C.town) {
      const A = C.g.actors, l = []; for (const t of A.tiles) if (!t.got && !skip.has('t' + t.i)) l.push({ d: dist(t.x, t.y, t.z), t }); for (const f of A.folk) if (news(f).length && f.i !== 8 && !skip.has('f' + f.i)) l.push({ d: dist(f.x, f.y, f.z), f }); for (const q of C.world.places) if (!seen.has(q.n)) { const y = C.world.top[q.z * C.world.W + q.x]; l.push({ d: dist(q.x, y, q.z) + 12, q, y }); } const w = nearest(l); if (!w) break;
      if (w.t) { say(`Looking for tile ${A.tiles.filter(t => t.got).length + 1} of 12`); if (!await walk([w.t.x, w.t.y, w.t.z], 1.6, 2, `tile ${w.t.i + 1}`, () => w.t.got)) skip.add('t' + w.t.i); else await sleep(1.6); } else if (w.f) { if (!await visit(w.f)) skip.add('f' + w.f.i); } else { seen.add(w.q.n); if (dist(w.q.x, w.y, w.q.z) > 14) { say(`Walking to ${w.q.n}`); const l = await route([w.q.x, w.y, w.q.z], 9, 40); if (l) { if (await follow(l) === 'stuck') trouble(`${w.q.n}: stuck on the way`); } else trouble(`${w.q.n}: no way found`); } }
      if (sheetOn()) await closeSheet(); if (++n % 9 === 0 && C.S.mode === 'play') { say('The time of day changes'); await key('KeyT'); } if (n % 7 === 0 && extras.length && C.S.mode === 'play') await extras.shift()();
    }
    if (C.S.mode !== 'play' || C.town) return; const f = C.g.actors.folk[8]; tell('step', { text: `Azenhas do Mar is done: ${C.g.actors.tiles.filter(t => t.got).length} of 12 tiles, ${C.story.known.size} words` });
    if (C.story.step < 6 && !await visit(f, async () => { await choose(/gato/, 2.6); await choose(/bilhete/i, 2.6); })) return; if (C.story.step < 6) { trouble('Sr. Alberto gave no ticket'); await sleep(2); return; }
    const T = C.g.actors.tram; say('Waiting for the tram'); T.call(); const t0 = now(); while (!T.here && now() - t0 < 120) await wall(200); if (!T.here) { trouble('the tram did not come within two minutes'); return; } await sleep(1); say('Climbing aboard'); if (!await walk(() => T.door(), 6, 5, 'door of the tram', () => act() === 'Climb aboard')) return; still(); await key('KeyF'); await wall(1500); await choose(/Enjoy the ride/, .2); await wall(1500);
  };

  // ---------- 2. the tram ----------
  const tram = async () => {
    say('Riding to Sintra'); const met = new Set(), t0 = performance.now(); let sat = 0, till = 0, aim = null; while (C.S.mode === 'ride' && !C.town) {
      await frame(); const r = C.ride, c = C.S.car; if (sheetOn()) { still(); if (!await closeSheet()) return; } if (r.phase !== 'in' || !c || !r.riders) { still(); await wall(100); continue; } if (performance.now() - t0 > 16 * 6e4) { trouble('the ride took more than 16 minutes'); return; }
      const want = f => !met.has(f.i) && (news(f).length > 0 || (f.job && !r.riders.shown)) || (f.job && !r.riders.shown), near = r.near;
      if (near && want(near) && /^Talk to/.test(act())) { still(); met.add(near.i); await chat(near, async w => { if (w.job && !r.riders.shown) { await choose(/gato/, 2.2); await choose(/Aqui está o bilhete/, 2.4); met.delete(w.i); } }); say('Riding to Sintra'); continue; } if (talking()) { await choose(/Goodbye/, .3); continue; }
      const turn = a => { C.input.look[0] -= max(-.06, min(.06, wrap(a - c.look) * .09)); }, out = r.street.l.filter(p => p.st === 'road' && !p.gone && want(p) && p.s - C.g.actors.tram.s < 95 && p.s - C.g.actors.tram.s > -12).sort((a, b) => a.s - b.s)[0]; if (out) { still(); say(`${PEOPLE[out.i].name} stands beside the line`); turn(out.at.d > 0 ? -1.15 : 1.15); aim = null; continue; }
      if (!aim || now() > till || !want(aim)) { const l = r.riders.l.filter(q => q.here && (q.st === 'seat' || q.job) && want(q)); aim = l.sort((a, b) => abs(a.z - c.z) - abs(b.z - c.z)).find(q => q !== aim) || l[0] || null; till = now() + 14; }
      if (aim) { if (c.seat) await key('KeyZ'); const d = aim.z - c.z, off = abs(d) > 2.2; say(`Walking through the tram to ${PEOPLE[aim.i].name}`); if (off) stick(-c.x * .8, d > 0 ? 1 : -1, PI - c.look, false); else still(); turn(atan2(aim.x - c.x, aim.z - c.z)); } else { say('Looking out of the window'); if (!c.seat && now() - sat > 25 && text('look') === 'Sit down') { sat = now(); await key('KeyZ'); } else if (!c.seat && abs(c.z) > 3) stick(-c.x, -c.z, PI - c.look, false); else still(); turn(sin(now() / 14) > 0 ? 1.2 : -1.2); }
    } still();
  };

  // ---------- 3. Sintra ----------
  const sintra = async () => {
    const T = C.town, by = n => C.g.actors.folk.find(f => f.name === n), last = ['Rita', 'Sr. Abel', 'Dona Júlia'], done = new Set(), end = () => T.end || C.S.mode !== 'play' || sheetOn();
    const extra = async w => { const n = PEOPLE[w.i].name; if (n === 'Dona Aurora' && !T.q.box) { await choose(/Can I help/, 2.6); await choose(/castelo/, 2.2); await choose(/estação/, 2.4); } if (n === 'Sr. Abel') await choose(/This box/, 2.8); if (n === 'Helena') await choose(/Is something wrong/, 2.6); if (n === 'Gonçalo') { await choose(/Are you all right/, 2.6); await choose(/this is for you/, 2.8); } };
    const paint = async () => { say('Finding the missing piece of the painting'); if (!await walk([267, 107, 402], 2.5, 3, 'easel', () => act() === 'Look through the frame')) return; still(); await key('KeyF'); await sleep(1.2); const t0 = now(); while (T.q.view === 1 && T.look && now() - t0 < 45) { await frame(); if (!$('frame')?.classList.contains('on')) C.input.look[0] += .011; } if (T.q.view === 1) { trouble('the painting: the towers were not found in the frame'); if (T.look) await key('KeyF'); done.add('view'); } await sleep(2.5); };
    const water = async () => { say('Filling the bottle at the fountain'); if (!await walk([364, 86, 235], 4, 3, 'fountain', () => /bottle/.test(act()))) { done.add('water'); return; } still(); await key('KeyF'); const t0 = now(); while (T.fill >= 0 && T.fill < .95 && now() - t0 < 9) await wall(30); await key('KeyF'); if (T.q.water !== 2) trouble('the bottle was not full'); };
    while (!end()) {
      if (!T.told && by('Sr. Fausto')) { if (!await visit(by('Sr. Fausto')) && !end()) { await sleep(1); if (done.has('told')) break; done.add('told'); } continue; } const hurry = T.u > .82; if (hurry) break;
      if (T.q.view === 1 && !done.has('view')) { await paint(); continue; } if (T.q.water === 1 && !done.has('water')) { await water(); if (T.q.water === 1) done.add('water'); continue; } if (T.q.water === 2 && !done.has('give')) { done.add('give'); await visit(by('Gonçalo'), extra); continue; }
      const open = f => news(f).length || (f.name === 'Dona Aurora' && !T.q.box) || (f.name === 'Helena' && !T.q.view) || (f.name === 'Gonçalo' && !T.q.water), l = C.g.actors.folk.filter(f => !last.includes(f.name) && !done.has(f.i) && open(f)).map(f => ({ d: dist(f.x, f.y, f.z), f })), w = nearest(l); if (!w) break; done.add(w.f.i); await visit(w.f, extra);
    }
    for (const n of last) { const f = by(n); if (end() || !f || T.u > 1.02 || !(news(f).length || (n === 'Sr. Abel' && T.q.box === 1))) continue; await visit(f, extra); }
    if (!end()) { tell('step', { text: `Sintra is done: ${T.kept.length} of 3 favours, ${C.story.known.size} words, ${round(min(1, T.u) * 100)} % of the light is gone` }); say('Getting on the train to Lisbon'); if (await walk(() => C.g.actors.train.door(C.g.pl.p) || [188, 69, 60], 2.5, 3, 'door of the train', () => act() === 'Get on the train')) { still(); await key('KeyF'); await wall(1200); if (talking()) await choose(/train/i, .5); } }
    const t0 = now(); while (!sheetOn() && now() - t0 < 60) await wall(200); if (!sheetOn()) { trouble('no last page after the train'); if (T.end) tell('round'); return; } const t = $('sheetTitle').textContent; say(t === 'To Lisbon' ? 'On the way to Lisbon. This round is finished' : t); await wall(6000);
    if (t === 'To Lisbon') { tell('round'); await wall(1e7); } if (/has left/.test(t)) { tell('step', { text: 'The train left without the tourist, the afternoon starts again' }); [...document.querySelectorAll('#sheetBody button')].at(-1)?.click(); await wall(2500); } else $('shut').click();
  };

  // ---------- whatever the game is doing right now ----------
  for (;;) {
    try { count(); if (document.body.classList.contains('loading') || C.S.wait || C.S.mode === 'wait') { say('Loading'); await wall(300); continue; } const m = C.S.mode; if (m === 'title') { say('The title'); await wall(3500); $('go').click(); await wall(800); } else if (C.film) { say('The opening film'); await wall(300); } else if (sheetOn()) { if (!await closeSheet()) { await wall(4000); if (sheetOn() && !C.town) { tell('round'); await wall(1e7); } if (sheetOn()) await sintra(); } } else if (C.g.cam.fly) await wall(200); else if (C.town) await sintra(); else if (m === 'ride') await tram(); else if (m === 'play') await village(); else { if (m === 'card') await key('KeyC'); await wall(500); } }
    catch (e) { still(); trouble('the script itself: ' + (e.stack || e.message).slice(0, 400)); await wall(2000); }
  }
}
