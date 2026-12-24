// Boot, game loop and the glue between world, renderer, controls and page.
import { generate, POSTCARD as COAST } from './world.js';
import { meshWorld, bricks } from './mesh.js';
import { buildModels } from './models.js';
import { buildLand, canopy } from './land.js';
import { layTrack, STOP } from './tram.js';
import { Story } from './story.js';
import { Film } from './film.js';
import { TIMES, mixTime, Batch, placeProps, shoreMap, southMap } from './stage.js';
import { Fine, refine } from './fine.js';
import { createGpu, mat } from './gpu.js';
import { Player, stampProps } from './player.js';
import { Actors } from './actors.js';
import { Camera } from './cam.js';
import { Land, Ride } from './journey.js';
import { Input } from './input.js';
import { Pad } from './pad.js';
import { Sound } from './audio.js';
import { Sea } from './waves.js';
import { watchUpdates } from './update.js';
import { makeTown } from './townwork.js';
import { TownActors } from './townfolk.js';
import { CARD } from './town.js';
import { ARRIVAL } from './sintraplan.js';
import { TRIAL, KINDS, EDGE } from './trial.js';
import { NAME } from './logo.js';
import { $, TIME_ICON, panel, toast, found, sheet, shut, sheetOpen, mapSheet, panelSheet, helpSheet, leaps, leapSheet } from './ui.js';

const OPEN = /[?&](sintra|dev)\b/.test(location.search); // until the town is ready for everybody: ?sintra starts there, ?sintra=ride and ?dev go on there after the tram ride
const DEV = /^(localhost|127\.|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.(localhost|local|test)$/.test(location.hostname) || /[?&]dev\b/.test(location.search); // on this machine, or with ?dev in the address
const KEY = 'colares-voxels-1', clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches, mobile = coarse && Math.min(screen.width, screen.height) < 900;
const DAY = [['morning', 'Manhã'], ['afternoon', 'Tarde'], ['sunset', 'Pôr do sol'], ['night', 'Noite']]; // the sky says what the words mean
const POSTER = a => a < 1 ? { x: 214, y: 118 - clamp(a - .4, 0, .6) * 75, z: -760, yaw: .02, s: 52 } : { x: 128 + Math.max(0, a - 1.6) * 190, y: 84 - Math.max(0, a - 1.8) * 34, z: -760, yaw: .1, s: 66 };
const SPAWN = [259.5, 25, 434.5, -2.08]; // on the promenade, tidal pool to the left, cliff ahead
const GO = { Miradouro: [236, 93, 622, 3.1], 'Piscina natural': [222, 25, 410, -.6], Praia: [230, 19, 496, -2.4], Esplanada: [284, 38, 404, -1.6], Azenha: [259, 46, 373, .2], 'Rua da Falésia': [262, 79, 326, -1.57], Ponta: [160, 104, 303, -1.8], Capela: [386, 116, 177, 3.1], Escola: [466, 86, 357, 0], 'Vinhas de Colares': [440, 117, 120, .4], 'Trilho da Arriba': [154, 106, 190, 3.1] };

const paint = () => new Promise(r => setTimeout(r)), stage = (k, text) => { panel($('loadPanel'), i => i < Math.floor(k * 12 + .001)); if (text) $('loadText').textContent = text; };
async function run(gen, a, b, text) { let r, t = performance.now(); while (!(r = gen.next()).done) { const v = r.value; stage(a + (b - a) * (Array.isArray(v) ? v[0] : v), Array.isArray(v) ? v[1] : text); if (performance.now() - t > 24) { await paint(); t = performance.now(); } } return r.value; }
const fail = m => { $('fail').textContent = m; $('fail').hidden = false; };
// Auto (auto.js) and the places of notes play on a copy of the progress, so that the own one stays as it is. This tab remembers that beyond a reload: 'run' while Auto plays, 'hold' while the player has the controls.
const COPY = 'colares-voxels-auto', tab = { get now() { try { return DEV && sessionStorage.getItem(COPY) || ''; } catch { return ''; } }, set(v) { try { if (v) sessionStorage.setItem(COPY, v); else { sessionStorage.removeItem(COPY); localStorage.removeItem(COPY); } } catch { /* storage may be blocked */ } } };
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }; let slot = tab.now ? COPY : KEY; const recall = () => read(slot) || read(KEY) || {};
// The link of a note (`Note` in auto.js) opens the game at that place: ?dev&at=azenhas,x,y,z,yaw,day or sintra,x,y,z,yaw,light or tram,way,day.
const AT = (() => { const l = DEV ? /[?&]at=([^&#]+)/.exec(location.search)?.[1].replace(/%2C/gi, ',').split(',') : null, n = l?.slice(1).map(Number); return l && n.every(Number.isFinite) && n.length === { azenhas: 5, sintra: 5, tram: 2 }[l[0]] ? [l[0], ...n] : null; })();
const placed = (s, [to, ...n]) => { const day = clamp(n.at(-1) | 0, 0, 3), o = { ...s, playing: true, leap: 'at', ride: 0, town: { ...s.town, on: 0 }, story: { ...s.story, seen: true } }; if (to === 'azenhas') return { ...o, day, pos: n.slice(0, 4) }; o.story.step = 7; if (to === 'tram') return { ...o, day, ride: Math.max(1, n[0]) }; return { ...o, town: { q: {}, heat: 0, kept: [], ...s.town, on: 1, told: true, pos: n.slice(0, 4), u: clamp(n[4], 0, 1) } }; };

// No graphics device: show the finished panel with a way forward instead of an empty page.
const stop = text => { panel($('loadPanel'), () => true); $('load').classList.add('stop'); $('loadText').textContent = text; };
async function boot(kept) {
  let ok = null; try { ok = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); } catch { /* treated as missing */ }
  if (!ok) { stop(navigator.gpu ? 'WebGPU is there, but it gave no graphics device. Turn on graphics acceleration in the browser settings, then reload.' : 'This village is drawn with WebGPU, and this browser does not have it. Open the page in a current Chrome or Edge, or in Safari 26 on an iPhone, iPad or Mac.'); return; }
  let save = { ...recall(), ...(kept || {}) }; if (AT) { save = placed(save, AT); slot = COPY; tab.set('hold'); } const view = $('view'); stage(0, 'Raising the cliffs'); await paint();
  if (save.town?.on || TRIAL || /[?&]sintra(?!=)\b/.test(location.search)) { // the game was left in Sintra: only Sintra is built
    stage(0, 'Raising the hills'); const d = await makeTown(mobile, (k, t) => stage(k * .8, t), TRIAL ? 'hill' : 'sintra'); let gpu; try { gpu = await createGpu(view, d, { shadow: mobile ? 2048 : 4096, mobile, progress: (k, t) => stage(k, t), onError: m => console.error(m), onLost: () => { keep(); fail('The graphics device stopped. Reload the page and you will carry on where you were.'); } }); } catch (e) { console.error(e); stop(`The graphics device refused the town: ${e.message}`); return; }
    start({ world: d.world, models: d, gpu, light: d.light, save, view, there: true }); return; }
  const world = await run(generate(), 0, .5); world.track = layTrack(world); const mesh = await run(meshWorld(world), .5, .64, 'Cutting the voxels'); stage(.66, 'Tracing the light'); await paint();
  const light = bricks(world, mesh), models = buildModels(); for (const c of ['CLOTHB', 'CLOTHR', 'CLOTHY']) models.boat(c); stage(.7, 'Drawing the hills behind'); await paint();
  const fine = await run(refine(world, world.fine || new Fine(world.W, world.H, world.D, world.vox)), .66, .7, 'Cutting the fine detail'), land = await run(buildLand(world, mobile), .7, .78, 'Drawing the hills behind'), stat = (models.wild(mobile ? [4, 8] : [2, 4, 8]), placeProps(world, models, land)), shore = shoreMap(world), modelQuads = models.done(); stage(.8, 'Letting the sea in'); await paint();
  const data = { world, mesh, light, fine, modelQuads, stat, sea: shore.data, south: southMap(), seaTiles: shore.has }, opts = { shadow: mobile ? 2048 : 4096, mobile, progress: (k, t) => stage(k, t), onError: m => console.error(m), onLost: () => { keep(); fail('The graphics device stopped. Reload the page and you will carry on where you were.'); } };
  let gpu; try { gpu = await createGpu(view, data, opts); } catch (e) { console.error(e); stop(`The graphics device refused the village: ${e.message}`); return; }
  stampProps(world); world.over = canopy(land); start({ world, models, gpu, light, sea: new Sea(shore.data, world.W, world.D), save, view: $('view') });
}

let keep = () => {};
// Nothing of the village is there while the game is in Sintra.
const NOLAND = { at: null, pump() {}, load() {}, aim() {} };
async function start({ world, models, gpu, light, sea, save, view, there }) {
  const from = there ? TRIAL ? KINDS.hill.at : save.town?.pos?.length === 4 ? save.town.pos : ARRIVAL : save.pos?.length === 4 ? save.pos : SPAWN, pl = new Player(world, from[0], from[1], from[2]); pl.yaw = from[3]; let actors = new (TRIAL ? KINDS.hill.Folk : there ? TownActors : Actors)(world, sea, { mobile }), batch = new Batch(models.cat), land = there ? NOLAND : new Land(world, gpu, mobile), town = null, home = there ? save : null; const cam = new Camera(world), snd = new Sound(); cam.yaw = Math.PI - from[3]; cam.car = () => actors.tram; if (save.found) actors.tiles.forEach((t, i) => t.got = !!(save.found >> i & 1)); snd.on = save.sound !== false;
  const g = { pl, cam, actors, night: 0, inp: null, still: false }, S = { mode: 'title', day: DAY[save.day] ? save.day : 1, fromDay: 0, k: 1, t: 0, place: '', placeT: 0, hide: false, frames: 0 }, got = i => !!actors.tiles[i]?.got, count = () => actors.tiles.filter(t => t.got).length;
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#f8f6f0;opacity:0;pointer-events:none;transition:opacity .28s;z-index:3'; document.body.append(veil); let ride, story;
  const parts = { g, S, cam, snd, veil, calm, move: (...a) => move(...a), mode: m => mode(m), keep: () => keep(), spot: p => spot(p) };
  // The chapter in Sintra takes the place of the ride and of the story in the village. `home` is what the village looked like, for the way back.
  const touch = () => document.body.classList.contains('touch'), settle = (s, K = KINDS.sintra) => { ride = town = new K.Chapter({ ...parts, save: s, home: () => leave() }); story = town.story = new K.Words({ trip: town, g, S, snd, keep: () => keep(), save: { ...home.story, step: 7 }, touch, board() {} }); story.before = (home.story?.met || []).filter(i => !town.person(i)); document.body.classList.add('town'); if (TRIAL) gate(K.door); };
  const gate = ([[x, , z], text, to]) => { const offer = story.offer; story.offer = function (...a) { const q = offer.apply(this, a); return q[1] || Math.hypot(pl.p[0] - x, pl.p[2] - z) > 14 ? q : [text, () => visit(to)]; }; };
  if (there) settle(save.town, TRIAL ? KINDS.hill : KINDS.sintra); else { ride = new Ride({ ...parts, land, track: world.track, seed: save.seed, sintra: OPEN && (() => cross()) }); story = ride.story = new Story({ trip: ride, g, S, snd, keep: () => keep(), save: save.story?.step === 7 && save.ride === undefined ? { ...save.story, step: 6 } : save.story, touch, board: q => ride.board(q) }); }
  let film = null; const input = new Input(view, $('stick'), $('jump'), { touch: () => document.body.classList.add('touch'), key: c => key(c) }); if (coarse) document.body.classList.add('touch');
  keep = () => { try { localStorage.setItem(slot, JSON.stringify(state())); } catch { /* storage may be blocked */ } }; const state = () => town ? { ...home, sound: snd.on, playing: S.mode !== 'title', ride: 0, story: story.state(), town: town.state() } : ({ town: save.town && { ...save.town, on: 0 }, pos: [...pl.safe, +pl.yaw.toFixed(2)], found: actors.tiles.reduce((s, t, i) => s | (t.got ? 1 << i : 0), 0), day: S.day, sound: snd.on, playing: S.mode !== 'title', ride: S.mode === 'title' ? S.kept : S.mode === 'ride' && !S.over ? Math.round(actors.tram.s) : 0, seed: ride.seed, story: story.state() });
  try { window.claude?.hot?.snapshot?.(state); } catch { /* not hosted */ } addEventListener('pagehide', () => keep()); document.addEventListener('visibilitychange', () => snd.rest(document.hidden));

  // ---------- sizes and pace ----------
  let vw = 1, vh = 1, dpr = 1, cap = 1; const pace = { s: mobile ? .72 : .8, out: 1, sum: 0, n: 0, hold: 0 };
  const fit = () => { vw = Math.max(1, view.clientWidth); vh = Math.max(1, view.clientHeight); dpr = Math.min(devicePixelRatio || 1, 2); cap = Math.min(1, Math.sqrt((mobile ? 1.15e6 : 2.9e6) / (vw * vh * dpr * dpr))); }; fit(); new ResizeObserver(fit).observe(view);
  // Lower the ray resolution only when the graphics chip is what holds the frame back: some browsers cap the frame rate on their own.
  const LOW = mobile ? .5 : .6, tune = (ms, now) => {
    if (ms > 160) return; pace.sum += ms; if (++pace.n < 18) return; const a = pace.sum / pace.n, busy = gpu.ms; pace.sum = pace.n = 0;
    if (a > 17.8 && busy > 11) { if (pace.s > LOW) pace.s = Math.max(LOW, pace.s * clamp(Math.sqrt(13 / Math.min(a, busy)), .8, .95)); else if (pace.out > .7) pace.out = Math.max(.7, pace.out - .15); /* fewer rays first, then a smaller picture */ pace.hold = now + 9000; }
    else if (busy < 10.5 && a < 17.2 && now > pace.hold && (pace.s < 1 || pace.out < 1)) { if (pace.out < 1) pace.out = Math.min(1, pace.out + .15); else pace.s = Math.min(1, pace.s * 1.06); pace.hold = now + 1500; }
  };

  // ---------- light ----------
  const sky = () => { if (town) return town.sky(); if (S.k >= 1) return TIMES[DAY[S.day][0]]; const a = DAY[S.fromDay][0], b = DAY[S.day][0], k = ease(mobile ? Math.round(S.k * 26) / 26 : S.k), o = mixTime(TIMES[a], TIMES[b], k); if (a !== 'night' && b !== 'night') return o; const u = TIMES[k < .5 ? a : b], f = Math.abs(1 - 2 * k), y = .06 + (u.sunDir[1] - .06) * f, l = Math.hypot(u.sunDir[0], y, u.sunDir[2]); o.sunDir = [u.sunDir[0] / l, y / l, u.sunDir[2] / l]; o.sunc = u.sunc.map(v => v * f * f); o.glow = u.glow.map(v => v * f); o.glowK = u.glowK; return o; };
  const setDay = (d, quiet) => { if (d === S.day || town) return; S.fromDay = S.day; S.day = d; S.k = calm ? .999 : 0; $('iTime').innerHTML = TIME_ICON[DAY[d][0]]; if (!quiet) { toast(DAY[d][1], '', 2400); snd.ctx && snd.on && snd.bell(.1); } keep(); }; $('iTime').innerHTML = TIME_ICON[DAY[S.day][0]];

  // ---------- views ----------
  const post = () => { const a = vw / vh, t = S.t, POSTCARD = card0(); let fy = a >= 1.334 ? 2 * Math.atan(.382 * Math.pow(1.334 / a, .55)) : Math.min(1.08, 2 * Math.atan(.5096 / a)); const s = calm ? 0 : 1; return { eye: [POSTCARD.eye[0] + Math.sin(t * .13) * 1.1 * s, POSTCARD.eye[1] + Math.sin(t * .19) * .5 * s, POSTCARD.eye[2] + Math.cos(t * .11) * .9 * s], yaw: town ? POSTCARD.yaw : a < 1 ? .045 : a > 1.334 ? .02 : 0, pitch: town ? POSTCARD.pitch : (a < 1 ? -11.5 : POSTCARD.pitch) * Math.PI / 180, fy }; };
  // The title looks a little higher than the postcard: the lost traveller stands in the sky behind the village.
  const cover = () => { if (town) return post(); const o = post(), a = vw / vh; return { ...o, pitch: (a < 1 ? -4 : -.8) * Math.PI / 180, fy: o.fy * (a < 1 ? 1 : 1.16) }; }, front = () => S.mode === 'title' ? cover() : post();
  const mode = m => { S.mode = m; document.body.classList.toggle('film', m === 'film'); document.body.classList.toggle('title', m === 'title'); document.body.classList.toggle('ride', m === 'ride'); document.body.classList.toggle('play', m === 'play' && !S.hide); $('back').hidden = m !== 'card'; input.enabled = m === 'play' || m === 'ride'; document.body.classList.toggle('play', (m === 'play' || m === 'ride') && !S.hide); if (m !== 'play') input.clear(); };
  const arc = (a, b) => [(a[0] + b[0]) / 2 - 24, Math.max(a[1], b[1]) + 16, (a[2] + b[2]) / 2];
  // A reload on the way: back into the car, at the place where it was. Older saves without that place get the ticket back.
  S.kept = save.ride ? Math.max(save.ride, actors.tram?.k?.stop || 0) : 0; const leapt = save.leap; delete save.leap;
  const go = () => { snd.start(); if (town) { mode('play'); cam.close(calm ? 1.5 : 4); if (!calm) cam.start(cover, p => p, arc(card0().eye, pl.p), 3.6, () => S.place = ''); return; } if (story.step === 7 && S.kept > 0) { ride.resume(S.kept); return; } if (!story.seen && story.step === 0) { play(); return; } mode('play'); cam.close(calm ? 1.5 : 7); if (calm) return; const near = Math.hypot(pl.p[0] - SPAWN[0], pl.p[2] - SPAWN[2]) < 60; cam.start(cover, p => p, near ? [196, 82, 500] : arc(COAST.eye, pl.p), near ? 4.6 : 3.8, () => S.place = ''); };
  // The opening film, then the walk begins close to the character.
  const play = () => { const cap = $('film').querySelector('p'); mode('film'); film = new Film({ actors, calm, move: (x, y, z, a) => { move(x, y, z, a); }, veil: v => { veil.style.opacity = v; }, caption: t => { cap.textContent = t; }, board: on => $('film').classList.toggle('stage', on), sound: () => { if (snd.ctx && snd.on) { snd.tone(520, .09, .16, 'square'); snd.tone(330, .09, .4, 'square', .17); } }, done: () => { film = null; story.seen = true; move(...SPAWN); mode('play'); cam.close(calm ? 1.5 : 6); veil.style.opacity = 0; keep(); } }); };
  const skip = () => film?.end(); $('skip').onclick = skip; S.replay = play; S.halt = () => input.clear();
  const card = on => { if (on) { shut(); const p0 = cam.pose; mode('card'); if (!calm) cam.start(() => p0, p => p, arc(p0.eye, card0().eye), 3.4); toast(town ? 'Sintra' : NAME, town ? 'Vila Velha, Portugal' : 'Azenhas do Mar, Portugal', 4200); } else { mode('play'); if (!calm) cam.start(post, p => p, arc(card0().eye, pl.p), 3); } }, card0 = () => town ? town.card || CARD : COAST;
  const move = (x, y, z, yaw) => { pl.p = [x, y, z]; pl.v = [0, 0, 0]; pl.vy = y; pl.yaw = yaw; pl.safe = [x, y, z]; pl.acc = 0; cam.yaw = Math.PI - yaw; cam.pitch = -.6155; cam.t = null; cam.turn = null; cam.lift = 0; cam.near = 0; cam.hold = 0; cam.mid = [0, 0, 0]; cam.snap = true; S.place = ''; };
  const travel = q => { const d = GO[q.n]; shut(); veil.style.opacity = 1; setTimeout(() => { move(d[0] + .5, d[1], d[2] + .5, d[3]); veil.style.opacity = 0; }, calm ? 0 : 300); };
  const marks = () => { panel($('miniPanel'), got); $('countText').textContent = `${count()} / 12`; }; marks();
  const reset = () => { actors.tiles.forEach(t => t.got = false); marks(); keep(); };
  // Development only, on this machine or with ?dev in the address: back to the title with nothing found, learned or met.
  const dev = DEV, again = () => { if (town) { shut(); town.shown = town.warned = false; town.q = {}; town.kept = []; town.told = false; story.known.clear(); story.heard.clear(); story.count(); town.again(); return; } film = null; shut(); ride.quit(); cam.fly = null; veil.style.opacity = 0; reset(); story.restart(); story.count(); S.day = 1; S.k = 1; $('iTime').innerHTML = TIME_ICON[DAY[1][0]]; actors.newTram(); move(...SPAWN); $('go').textContent = 'Start'; mode('title'); keep(); };
  watchUpdates(keep);
  // Jump straight to a part of the game. The page is loaded anew, so every part starts the way it does for a player who comes back.
  const leap = to => { if (auto?.by === 'jump') tab.set('run'); const s = state(), old = s.town || {}, n = { ...s, leap: to, ride: 0, playing: true, story: { ...s.story, seen: true } }; if (to === 'azenhas') { n.pos = SPAWN; n.town = { ...old, on: 0 }; } else n.story.step = 7; if (to === 'tram') { n.ride = 1; n.town = { ...old, on: 0 }; } if (to === 'sintra') n.town = { on: 1, u: 0, told: false, pos: ARRIVAL, q: {}, heat: 0, kept: [] }; reopen(n); };
  // Auto: auto.js plays, on a copy of the progress. From the title it plays the whole game anew, otherwise it goes on from here.
  let auto = null, asked = null; const get = () => asked ||= import(new URL('auto.js' + new URL(import.meta.url).search, import.meta.url)).catch(e => { asked = null; throw e; });
  const load = async o => { const m = await get(); return auto ||= m.default({ C: window.colares, key, flag: v => tab.set(v), sign: () => pad.on ? (pad.fullSet() ? pad.name('RS') : '') : touch() ? '' : 'P', back, fresh, ...o }); };
  const fresh = () => { save.town = null; if (town) { tab.set('run'); reopen({ sound: snd.on }); } else again(); };
  const back = () => { const own = read(KEY); tab.set(''); slot = KEY; reopen(own?.playing && { ...own, leap: 'own' }); };
  const autoplay = async () => { if (S.wait || busy || S.gone) return; snd.start(); if (auto) { auto.toggle(); return; } if (asked) return; try { await get(); } catch { toast('Auto could not be loaded', 'Is the connection gone? Try again.'); return; } if (S.wait || busy || S.gone) return; const whole = S.mode === 'title'; keep(); slot = COPY; tab.set('run'); if (whole) fresh(); keep(); if (!S.gone) load(); };
  if (dev && !TRIAL) { for (const id of ['bAuto', 'tAuto']) { $(id).hidden = false; $(id).onclick = () => { $(id).blur(); autoplay(); }; } }
  if (dev) { const start = () => { shut(); auto?.forget(); again(); }; $('dev').hidden = false; $('dev').onclick = () => { $('dev').blur(); leapSheet(leap, start, town ? 'Start Sintra again' : 'Start all over'); }; $('leap').append(...leaps(leap)); $('leap').hidden = false; }
  const open = f => () => { snd.start(); input.clear(); f(); };
  const act = { map: open(() => mapSheet(world, pl.p, Math.PI - pl.yaw, actors.tiles, town ? null : travel)), panel: open(() => panelSheet(got, count(), reset)), help: open(() => helpSheet(document.body.classList.contains('touch'), 'Drawn with WebGPU. Every pixel follows a ray through voxels of 7.5 cm.', pad.on && pad.rows(), pad.on && pad.extras())), time: () => { snd.start(); if (!town) setDay((S.day + 1) % 4); }, sound: () => { snd.start(); snd.mute(snd.on); $('bSound').setAttribute('aria-pressed', snd.on); keep(); } }; $('bSound').setAttribute('aria-pressed', snd.on);
  const hide = (on, how) => { S.hide = on; mode(S.mode); if (on) toast('', `Press ${how} to bring the buttons back`, 2200); };
  const key = c => { if (dev && !TRIAL && c === 'KeyP') { autoplay(); return; } if (dev && c === 'KeyR' && S.mode !== 'title') { auto?.forget(); again(); return; } if (dev && c === 'KeyJ' && !film && !sheetOpen()) { $('dev').onclick(); return; } if (c === 'Escape') { if (film) skip(); else if (sheetOpen()) shut(); else if (S.mode === 'play' || S.mode === 'ride') story.key(c); else if (S.mode === 'card') card(false); return; } if (S.mode === 'title') { if (c === 'Enter') go(); return; } if (film) { if (c === 'Enter' || c === 'KeyF') skip(); return; } if (sheetOpen()) { if ($('sheetBody').querySelector(c === 'KeyM' ? '.map' : c === 'KeyB' ? '.words' : 'none')) shut(); return; } if (c === 'KeyC') { if (S.mode !== 'ride') card(S.mode === 'play'); return; } if (S.mode !== 'play' && S.mode !== 'ride' || story.key(c)) return; ({ KeyM: S.mode === 'ride' ? null : act.map, KeyK: S.mode === 'ride' ? () => ride.ask() : null, KeyT: act.time, KeyN: act.sound, KeyH: () => hide(!S.hide, 'H'), KeyL: () => { try { view.requestPointerLock?.()?.catch?.(() => {}); } catch { /* blocked by the frame */ } } })[c]?.(); };
  const pad = new Pad(input, { auto: dev && !TRIAL ? autoplay : null, key, help: act.help, tiles: () => town || act.panel(), mode: () => S.mode, hide, hidden: () => S.hide });
  $('go').onclick = go; $('back').onclick = () => card(false); $('bCard').onclick = () => card(true); $('bMap').onclick = act.map; $('bSkip').onclick = () => ride.ask(); $('bBook').onclick = open(() => story.book()); story.count(); $('bTime').onclick = act.time; $('bSound').onclick = act.sound; $('bHelp').onclick = act.help; $('count').onclick = act.panel; $('shut').onclick = shut; $('sheet').addEventListener('pointerdown', e => { if (e.target === $('sheet')) shut(); });
  for (const b of document.querySelectorAll('#hud button')) b.addEventListener('pointerup', () => setTimeout(() => b.blur(), 30));
  $('hint').textContent = coarse ? 'Left thumb walks, right thumb looks.' : 'WASD or arrows to walk, drag to look, F to talk.'; if (story.seen || story.step) $('go').textContent = 'Carry on';

  // ---------- one frame ----------
  let vp = null; const say = $('say'), label = $('place'); let giN = mobile ? 768 : 4096;
  const spot = ([x, y, z]) => { const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return w <= 0 ? null : [((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * vw, (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * vh]; };
  const bubble = () => { const f = film ? actors.folk[film.folk] : S.mode === 'play' && !sheetOpen() && !cam.fly && !S.hide && !town?.look ? actors.talk : g.riders && !sheetOpen() && !S.hide ? ride.talk : null, q = f && spot(f.st ? ride.head(f) : [f.x + (f.path ? 0 : .5), f.y + 7.6, f.z + (f.path ? 0 : .5)]) || (f?.st && !f.out ? [vw / 2, vh * .34] : null); if (!q) { if (!say.hidden) say.hidden = true; story.sayKey = ''; return; } story.speech(f); say.hidden = false; const bw = say.offsetWidth, bh = say.offsetHeight, open = !$('talk').hidden, left = open ? $('talk').getBoundingClientRect().left : vw, beside = open && left > vw * .4, foot = open && !beside ? $('talk').offsetTop : vh, end = beside ? left : vw, goal = $('goal'), sky = (goal.hidden ? 56 : goal.getBoundingClientRect().bottom) + 8;
    // phones: the camera lowers both people until the bubble fits between the goal and their heads
    if (open && !f.st && (vh > vw || vh < 460)) { const p = spot([pl.p[0], pl.vy + 7.6, pl.p[2]]), head = Math.min(q[1], p ? p[1] : q[1]), unit = .24 * vh / 2 / Math.tan((cam.pose?.fy || 1) / 2); S.low = clamp(cam.lowK - (sky + bh + 10 - head) / unit, -1.4, beside ? -.45 : 1); }
     say.style.transform = `translate(${clamp(q[0] - bw / 2, 8, end - bw - 8).toFixed(2)}px, ${clamp(q[1] - bh - 8, Math.min(!open && label.classList.contains('on') ? label.offsetTop + label.offsetHeight + 10 : sky, foot - bh - 8), foot - bh - 8).toFixed(2)}px)`; };
  const step = dt => {
    // slow motion on the tram holds for the world, not for the player
    const wd = S.mode === 'ride' ? dt * ride.slow : dt; S.t += wd; S.frames++; film?.update(dt); pad.update(dt); const raw = input.read(S.mode === 'ride' ? Math.PI - S.car.look : cam.yaw, dt); if (town) town.update(dt, !sheetOpen() && !cam.fly); else if (S.mode === 'ride') { ride.update(dt, raw, sheetOpen()); if (OPEN && !mobile && !built && (ride.quick || ride.phase === 'skip' || ride.phase === 'in' && actors.tram.s > ride.last.s * .5)) build(); } const live = S.mode === 'play' && !sheetOpen(), idle = { x: 0, z: 0, m: 0, side: 0, run: false, jump: false }, inp = live && !cam.fly ? raw : idle; if (live) { cam.look(raw.look[0], raw.look[1]); cam.zoom(raw.zoom); }
    g.inp = inp; g.still = S.mode !== 'play'; g.cast = film?.cast; g.mark = story.marker(); g.helps = i => story.helps(i); g.poster = S.mode === 'title' && !town ? POSTER(vw / vh) : null; const wave = sea && pl.p[1] < 24 ? sea.height(pl.p[0], pl.p[2], S.t) : 0; actors.wave = wave; if (S.mode !== 'ride') pl.update(dt, inp, wave); if (pl.p[1] < 1 || !Number.isFinite(pl.p[0] + pl.p[1] + pl.p[2])) move(...pl.safe, pl.yaw);
    if (S.k < 1) S.k = Math.min(1, S.k + dt / 5); const s = sky(); g.night = s.night; g.sun = s.sunDir; const asp = vw / vh; { const on = !$('talk').hidden, flat = vw > vh && vw > 560; if (!on) S.low = flat ? -.45 : 1; cam.low = !on ? 0 : !flat ? (vw < 900 ? S.low : 0) : vh < 460 ? S.low : 0; cam.aside = on && flat && vw < 1100 ? vw <= 720 && vh <= 460 ? 1.5 : 1 : 0; } const fol = cam.follow(dt, pl, inp, asp, S.mode !== 'play', S.mode === 'play' && !cam.fly && !town?.look ? story.peek || actors.meet : null); const riding = S.mode === 'ride'; if (!riding) cam.apply(dt, S.mode === 'play' ? (town ? town.frame(fol) : fol) : town && S.mode === 'leave' ? town.view(vw / vh) : film ? film.pose(vw / vh) : front());
    const k = actors.update(wd, g); if (riding) { const T = actors.tram; pl.p = [T.x, T.y + 2.7, T.z]; pl.vy = pl.p[1]; pl.v = [0, 0, 0]; cam.apply(dt, ride.pose(vw / vh)); } /* on board the tram moves first: a view from the place it had one frame ago makes the car tremble around the player */ if (k >= 0) { const n = count(); marks(); found(got, k, n); snd.ctx && snd.chime(n); keep(); if (n === 12) { setTimeout(() => { for (let q = 0; q < 5; q++) actors.burst(q % 2 ? 'petal' : 'gold', 40, pl.p[0], pl.p[1] + 6, pl.p[2], 18, { s: .4, g: 12, life: 2.4, d: .8, em: 1 }); snd.ctx && snd.bell(.16); act.panel(); }, 3300); } }
    const cz = cam.pose, d = cz.dir || cam.dir, asp2 = vw / vh, T = actors.tram, away = S.mode === 'ride' && S.land && land.at ? land.frame({ ...cz, dir: d }, asp2, T.root(), [T.x, T.y, T.z], s.sunDir) : null; g.org = away ? cz.eye : undefined; land.pump(ride.phase !== 'load' && (away || S.mode === 'play' || film) ? 6e5 : 4e6); vp = mat.mul(mat.persp(cz.fy, asp2, cz.near || .35), mat.look(cz.eye, d, cz.up)); for (const e of actors.ev) { if (e[0] === 'ding' || e[0] === 'clack') { if (ride.snd2) continue; e[2] = Math.hypot(actors.tram.x - pl.p[0], actors.tram.z - pl.p[2]); } if (e[0] === 'rails') { toast('Mind the rails!', 'Please step aside', 3200); S.placeT = 3.4; } snd.event(e); }
    if (live && !cam.fly && (S.placeT -= dt) < 0) { S.placeT = .4; let b = null, bd = 1; for (const q of world.places) { const r = Math.hypot(q.x - pl.p[0], q.z - pl.p[2]) / q.r; if (r < bd) { bd = r; b = q; } } if (b && b.n !== S.place) { S.place = b.n; toast(b.n, b.t); if ((b.n === 'Capela' || b.n === 'São Martinho') && snd.ctx && snd.on) snd.bell(.07); } }
    const ear = S.mode === 'play' ? pl.p : cz.eye, cs = world.coastDist, ci = clamp(ear[2] | 0, 0, world.D - 1) * world.W + clamp(ear[0] | 0, 0, world.W - 1), near = town ? 0 : clamp(1 - Math.max(0, -cs[ci]) / 170, .06, 1) * clamp(1.25 - (ear[1] - 20) / 190, .3, 1); snd.update(dt, { sea: near, pan: -Math.cos(cz.yaw), high: clamp((ear[1] - 30) / 90, 0, 1), night: s.night, town: town?.air(ear) });
    const flying = cam.fly || S.mode !== 'play'; gpu.render({ ...s, ride: away, eye: cz.eye, vp, dir: d, fy: cz.fy, w: vw * dpr, h: vh * dpr, scale: cap * pace.out, trace: pace.s, coarse: S.coarse, time: S.t, ply: [pl.p[0], pl.vy + 3.6, pl.p[2]], see: flying ? 0 : clamp(cam.span / 34, 1, 3.4), dyn: actors.draw(batch, g), blur: 1, giant: g.poster && [g.poster.x, g.poster.y + g.poster.s * 5, g.poster.z, g.poster.s * 6.5], giCells: S.k < 1 || gpu.gi.iter < 24 ? giN : giN >> 3, giRays: mobile ? 10 : 16, relight: S.k < 1 ? 2 : 3 }); story.update(dt, (live || ride.phase === 'in' && !sheetOpen()) && !cam.fly && !S.hide, spot); pad.signs(); bubble();
  };

  // First light: a few full passes before the curtain opens, then it keeps refining while you play.
  const dawn = async (show = () => {}) => { const POSTCARD = card0(); const t0 = performance.now(), n = gpu.stats.cells, lot = mobile ? 6144 : 24576; const s = sky(); vp = mat.mul(mat.persp(.8, 1, .35), mat.look(POSTCARD.eye, [0, -.18, town ? 1 : -1])); actors.update(.016, { ...g, inp: { m: 0 }, still: true }); const base = { ...s, eye: POSTCARD.eye, vp, w: 64, h: 64, scale: 1, time: 0, ply: pl.p, see: false, dyn: actors.draw(batch, g), relight: 3, giRays: mobile ? 12 : 24 }; cam.eye = POSTCARD.eye; for (let done = 0; done < n * 5 && performance.now() - t0 < (mobile ? 3200 : 2200); done += lot) { gpu.render({ ...base, giCells: lot }); await gpu.dev.queue.onSubmittedWorkDone(); show(Math.min(1, done / (n * 3))); } };
  // From the last tram stop into Sintra: one world leaves the memory, the other one takes its place. Everything happens under the white.
  let built = null, busy = false; const build = () => built ??= makeTown(mobile, (k, t) => { if (busy) stage(k * .92, t); });
  const cross = async () => {
    if (town || busy) return; busy = true; keep(); snd.start(); const old = save.town; home = { ...state(), ride: 0 }; veil.style.opacity = 1; await new Promise(r => setTimeout(r, calm ? 0 : 320)); ride.quit(); land.stop(); mode('wait'); document.body.classList.add('loading'); veil.style.opacity = 0; S.wait = true;
    if (mobile) { gpu.clear(); world.vox = world.gh = world.gf = null; } /* a phone has no room for two worlds */ let d; try { d = await build(); } catch (e) { stop(`Something went wrong while building Sintra: ${e.message}. Reload the page to try again.`); return; } built = null; stage(.94, 'Lighting the lamps'); await paint();
    await show(d, { ...(old || {}), u: 0, told: false, on: 1 }, KINDS.sintra, ARRIVAL);
  };
  // The new world comes on the screen: the graphics chip gets it, the walker, the camera and the people move in, and a first light falls on it.
  // What only the graphics chip needs leaves the memory of a phone once the chip has it: about 100 MB for the old town.
  const slim = d => { d.mesh.quads = d.mesh.water = d.modelQuads = d.stat.data = null; Object.assign(d.light, { occ: null, col: null, cells: null }); d.fine = null; };
  const log = []; // how long each part took, for the tests
  async function show(d, s, K, at) {
    let t = performance.now(); const lap = () => { const n = performance.now(), v = Math.round(n - t); t = n; return v; }, l = {}; gpu.load(d); await gpu.dev.queue.onSubmittedWorkDone(); if (mobile) slim(d); l.load = lap(); world = d.world; light = d.light; models = d; sea = null; land = NOLAND; pl.w = cam.w = world; cam.roofs = cam.berth = undefined; batch = new Batch(d.cat); actors = g.actors = new K.Folk(world, null, { mobile }); pl.p = at.slice(0, 3); settle(s, K); move(...at); l.people = lap(); await dawn(k => stage(.94 + .06 * k)); l.light = lap(); l.passes = gpu.gi.iter; log.push(l);
    S.wait = busy = false; S.over = false; mode('play'); cam.close(4); story.count(); keep(); step(1 / 60); document.body.classList.remove('loading');
  }
  // Trial: from the old town to the hill and back. `ahead` builds the next place while one still walks, `hold` keeps the one that is left, so the way back needs no builder.
  const held = {}, soon = {}, ahead = n => soon[n] ??= makeTown(mobile, (k, t) => { if (busy) stage(k * .92, t); }, n); let here = 'hill';
  async function visit(n, { hold = false } = {}) {
    if (busy || !town) return; busy = true; const t0 = performance.now(), s = town.state(), was = here; keep(); veil.style.opacity = 1; await new Promise(r => setTimeout(r, calm ? 0 : 320)); mode('wait'); stage(0, ''); document.body.classList.add('loading'); veil.style.opacity = 0; S.wait = true;
    if (hold && !mobile) held[was] = models; else if (mobile) { gpu.clear(); world.vox = world.gh = world.gf = null; } let d; try { d = held[n] || await ahead(n); } catch (e) { stop(`Something went wrong while building this place: ${e.message}. Reload the page to try again.`); return; } delete held[n]; delete soon[n]; const built = Math.round(performance.now() - t0); stage(.94, ''); await paint(); here = n;
    await show(d, s, KINDS[n], n === 'sintra' ? [EDGE[0], EDGE[1], EDGE[2], -2] : KINDS[n].at); Object.assign(log[log.length - 1], { to: n, built, all: Math.round(performance.now() - t0) }); return log[log.length - 1];
  }
  // Save `s` and load the page anew, without the switch that would lead to Sintra again.
  function reopen(s) { S.gone = true; keep = () => {}; try { if (s) localStorage.setItem(slot, JSON.stringify(s)); } catch { /* storage may be blocked */ } const q = location.search.slice(1).split('&').filter(p => p && !/^(sintra|at)\b/.test(p)).join('&'); if (/[?&](sintra|at)\b/.test(location.search)) location.replace(location.pathname + (q && '?' + q)); else location.reload(); }
  // And back: the village is built anew by a reload, exactly as it was, and no trace of Sintra stays in the memory.
  const leave = () => { const s = { ...home, story: { ...story.state(), step: 7 }, sound: snd.on, playing: false, ride: 0, town: { ...town.state(), on: 0, u: 0, told: false } }; reopen(s); };
  if (gpu.dev) { stage(.92, 'Lighting the lamps'); await paint(); await dawn(k => stage(.92 + .08 * k)); }
  stage(1, 'Ready'); await paint(); mode(save.playing && save.auto ? 'play' : 'title'); step(1 / 60); document.body.classList.remove('loading'); if (leapt || tab.now === 'run') { if (leapt) go(); if (leapt === 'at') { cam.fly = null; cam.near = cam.hold = 0; } for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => snd.start(), { once: true }); } let last = performance.now(); const loop = now => { requestAnimationFrame(loop); if (document.hidden || S.wait) { last = now; return; } const ms = now - last; last = now; if (ms <= 0) return; tune(ms, now); try { step(Math.min(.05, ms / 1000 * (S.speed || 1))); /* Auto may play faster, but never in bigger steps than on a slow machine */ } catch (e) { console.error(e); if (!loop.bad) { loop.bad = 1; fail(`Something broke: ${e.message}`); } } }; requestAnimationFrame(loop); setInterval(() => keep(), 8000);
  land.load(S.kept || actors.tram.k?.stop); window.colares = { play: load, get auto() { return auto; }, visit, ahead, log, get models() { return models; }, get land() { return land; }, get ride() { return ride; }, get town() { return town; }, get world() { return world; }, get story() { return story; }, cross, g, S, step, setDay, go, card, move, travel, act, input, gpu, pace, state, snd, get film() { return film; }, TIMES, get size() { return [vw, vh, dpr, cap]; } }; if (tab.now && !TRIAL) load({ hold: tab.now === 'hold', hint: AT && 'The place of a note' }); if (AT) { history.replaceState(null, '', location.pathname + '?' + location.search.slice(1).split('&').filter(p => !/^at=/.test(p)).join('&')); keep(); }
}

const oops = e => { console.error(e); stop(`Something went wrong while building the village: ${e.message}. Reload the page to try again.`); };
panel($('loadPanel'), () => false); const hot = window.claude?.hot; if (hot?.ready) hot.ready(d => boot(d).catch(oops)); else boot(hot?.data).catch(oops);
