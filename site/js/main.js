// Boot, game loop and the glue between world, renderer, controls and page.
import { generate, POSTCARD } from './world.js';
import { meshWorld, bricks } from './mesh.js';
import { buildModels } from './models.js';
import { buildLand } from './land.js';
import { TIMES, mixTime, Batch, placeProps, shoreMap } from './stage.js';
import { Fine, refine } from './fine.js';
import { createGpu, mat } from './gpu.js';
import { Player, stampProps } from './player.js';
import { Actors } from './actors.js';
import { Camera } from './cam.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Sea } from './waves.js';
import { $, TIME_ICON, panel, toast, found, sheet, shut, sheetOpen, mapSheet, panelSheet, helpSheet } from './ui.js';

const KEY = 'colares-voxels-1', clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches, mobile = coarse && Math.min(screen.width, screen.height) < 900;
const DAY = [['morning', 'Manhã', 'Morning'], ['afternoon', 'Tarde', 'Afternoon'], ['sunset', 'Pôr do sol', 'Sunset'], ['night', 'Noite', 'Night']];
const SPAWN = [246.5, 25, 432.5, -2.08]; // on the promenade, tidal pool to the left, cliff ahead
const GO = { Miradouro: [236, 93, 622, 3.1], 'Piscina natural': [222, 25, 410, -.6], Praia: [230, 19, 496, -2.4], Esplanada: [284, 38, 404, -1.6], Azenha: [259, 46, 373, .2], 'Rua da Falésia': [262, 79, 326, -1.57], Ponta: [160, 104, 303, -1.8], Capela: [386, 116, 177, 3.1], Escola: [466, 86, 357, 0], 'Vinhas de Colares': [440, 117, 120, .4], 'Trilho da Arriba': [154, 106, 190, 3.1] };

const paint = () => new Promise(r => setTimeout(r)), stage = (k, text) => { panel($('loadPanel'), i => i < Math.floor(k * 12 + .001)); if (text) $('loadText').textContent = text; };
async function run(gen, a, b, text) { let r, t = performance.now(); while (!(r = gen.next()).done) { const v = r.value; stage(a + (b - a) * (Array.isArray(v) ? v[0] : v), Array.isArray(v) ? v[1] : text); if (performance.now() - t > 24) { await paint(); t = performance.now(); } } return r.value; }
const fail = m => { $('fail').textContent = m; $('fail').hidden = false; };
const recall = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

// No graphics device: show the finished panel with a way forward instead of an empty page.
const stop = text => { panel($('loadPanel'), () => true); $('load').classList.add('stop'); $('loadText').textContent = text; };
async function boot(kept) {
  let ok = null; try { ok = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); } catch { /* treated as missing */ }
  if (!ok) { stop(navigator.gpu ? 'WebGPU is there, but it gave no graphics device. Turn on graphics acceleration in the browser settings, then reload.' : 'This village is drawn with WebGPU, and this browser does not have it. Open the page in a current Chrome or Edge, or in Safari 26 on an iPhone, iPad or Mac.'); return; }
  const save = { ...recall(), ...(kept || {}) }, view = $('view'); stage(0, 'Raising the cliffs'); await paint();
  const world = await run(generate(), 0, .5), mesh = await run(meshWorld(world), .5, .64, 'Cutting the voxels'); stage(.66, 'Tracing the light'); await paint();
  const light = bricks(world, mesh), models = buildModels(); for (const c of ['CLOTHB', 'CLOTHR', 'CLOTHY']) models.boat(c); stage(.7, 'Drawing the hills behind'); await paint();
  const fine = await run(refine(world, world.fine || new Fine(world.W, world.H, world.D, world.vox)), .66, .7, 'Cutting the fine detail'), land = await run(buildLand(world, mobile), .7, .78, 'Drawing the hills behind'), stat = placeProps(world, models, land), shore = shoreMap(world), modelQuads = models.done(); stage(.8, 'Letting the sea in'); await paint();
  const data = { world, mesh, light, fine, modelQuads, stat, sea: shore.data, seaTiles: shore.has }, opts = { shadow: mobile ? 2048 : 4096, mobile, progress: (k, t) => stage(k, t), onError: m => console.error(m), onLost: () => { keep(); fail('The graphics device stopped. Reload the page and you will carry on where you were.'); } };
  let gpu; try { gpu = await createGpu(view, data, opts); } catch (e) { console.error(e); stop(`The graphics device refused the village: ${e.message}`); return; }
  stampProps(world); start({ world, models, gpu, light, sea: new Sea(shore.data, world.W, world.D), save, view: $('view') });
}

let keep = () => {};
async function start({ world, models, gpu, light, sea, save, view }) {
  const from = save.pos?.length === 4 ? save.pos : SPAWN, pl = new Player(world, from[0], from[1], from[2]); pl.yaw = from[3]; const actors = new Actors(world, sea, { mobile }), cam = new Camera(world), batch = new Batch(models.cat), snd = new Sound(); cam.yaw = Math.PI - from[3]; if (save.found) actors.tiles.forEach((t, i) => t.got = !!(save.found >> i & 1)); snd.on = save.sound !== false;
  const g = { pl, cam, actors, night: 0, inp: null, still: false }, S = { mode: 'title', day: DAY[save.day] ? save.day : 1, fromDay: 0, k: 1, t: 0, place: '', placeT: 0, hide: false, frames: 0 }, got = i => actors.tiles[i].got, count = () => actors.tiles.filter(t => t.got).length;
  const input = new Input(view, $('stick'), $('jump'), { touch: () => document.body.classList.add('touch'), key: c => key(c) }); if (coarse) document.body.classList.add('touch');
  keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch { /* storage may be blocked */ } }; const state = () => ({ pos: [...pl.safe, pl.yaw].map(v => +v.toFixed(2)), found: actors.tiles.reduce((s, t, i) => s | (t.got ? 1 << i : 0), 0), day: S.day, sound: snd.on, playing: S.mode !== 'title' });
  try { window.claude?.hot?.snapshot?.(state); } catch { /* not hosted */ } addEventListener('pagehide', () => keep());

  // ---------- sizes and pace ----------
  let vw = 1, vh = 1, dpr = 1, cap = 1; const pace = { s: mobile ? .72 : .85, sum: 0, n: 0, hold: 0, top: 1 };
  const fit = () => { vw = Math.max(1, view.clientWidth); vh = Math.max(1, view.clientHeight); dpr = Math.min(devicePixelRatio || 1, 2); cap = Math.min(1, Math.sqrt((mobile ? 1.15e6 : 2.9e6) / (vw * vh * dpr * dpr))); }; fit(); new ResizeObserver(fit).observe(view);
  // Lower the ray resolution only when the graphics chip is what holds the frame back: some browsers cap the frame rate on their own.
  const LOW = mobile ? .5 : .6, tune = (ms, now) => {
    if (ms > 160) return; pace.sum += ms; if (++pace.n < 36) return; const a = pace.sum / pace.n, busy = gpu.ms; pace.sum = pace.n = 0;
    if (a > 21 && busy > 13) { pace.s = Math.max(LOW, pace.s * clamp(Math.sqrt(16.6 / Math.min(a, busy + 4)), .78, .95)); pace.hold = now + 14000; } else if (busy < 10 && now > pace.hold && pace.s < 1) pace.s = Math.min(1, pace.s * 1.08);
  };

  // ---------- light ----------
  const sky = () => { if (S.k >= 1) return TIMES[DAY[S.day][0]]; const a = DAY[S.fromDay][0], b = DAY[S.day][0], k = ease(mobile ? Math.round(S.k * 26) / 26 : S.k), o = mixTime(TIMES[a], TIMES[b], k); if (a !== 'night' && b !== 'night') return o; const u = TIMES[k < .5 ? a : b], f = Math.abs(1 - 2 * k), y = .06 + (u.sunDir[1] - .06) * f, l = Math.hypot(u.sunDir[0], y, u.sunDir[2]); o.sunDir = [u.sunDir[0] / l, y / l, u.sunDir[2] / l]; o.sunc = u.sunc.map(v => v * f * f); o.glow = u.glow.map(v => v * f); o.glowK = u.glowK; return o; };
  const setDay = (d, quiet) => { if (d === S.day) return; S.fromDay = S.day; S.day = d; S.k = calm ? .999 : 0; $('iTime').innerHTML = TIME_ICON[DAY[d][0]]; if (!quiet) { toast(DAY[d][1], DAY[d][2], 2400); snd.ctx && snd.on && snd.bell(.1); } keep(); }; $('iTime').innerHTML = TIME_ICON[DAY[S.day][0]];

  // ---------- views ----------
  const post = () => { const a = vw / vh, t = S.t; let fy = a >= 1.334 ? 2 * Math.atan(.382 * Math.pow(1.334 / a, .55)) : Math.min(1.08, 2 * Math.atan(.5096 / a)); const s = calm ? 0 : 1; return { eye: [POSTCARD.eye[0] + Math.sin(t * .13) * 1.1 * s, POSTCARD.eye[1] + Math.sin(t * .19) * .5 * s, POSTCARD.eye[2] + Math.cos(t * .11) * .9 * s], yaw: a < 1 ? .045 : a > 1.334 ? .02 : 0, pitch: (a < 1 ? -11.5 : POSTCARD.pitch) * Math.PI / 180, fy }; };
  const mode = m => { S.mode = m; document.body.classList.toggle('title', m === 'title'); document.body.classList.toggle('play', m === 'play' && !S.hide); $('back').hidden = m !== 'card'; input.enabled = m === 'play'; if (m !== 'play') input.clear(); };
  const arc = (a, b) => [(a[0] + b[0]) / 2 - 24, Math.max(a[1], b[1]) + 16, (a[2] + b[2]) / 2];
  const go = () => { snd.start(); mode('play'); actors.place(pl); if (calm) return; const near = Math.hypot(pl.p[0] - SPAWN[0], pl.p[2] - SPAWN[2]) < 60; cam.start(post, p => p, near ? [196, 82, 500] : arc(POSTCARD.eye, pl.p), near ? 4.6 : 3.8, () => S.place = ''); };
  const card = on => { if (on) { shut(); const p0 = cam.pose; mode('card'); if (!calm) cam.start(() => p0, p => p, arc(p0.eye, POSTCARD.eye), 3.4); toast('Colares', 'Azenhas do Mar, Portugal', 4200); } else { mode('play'); if (!calm) cam.start(post, p => p, arc(POSTCARD.eye, pl.p), 3); } };
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#f8f6f0;opacity:0;pointer-events:none;transition:opacity .28s;z-index:3'; document.body.append(veil);
  const move = (x, y, z, yaw) => { pl.p = [x, y, z]; pl.v = [0, 0, 0]; pl.vy = y; pl.yaw = yaw; pl.safe = [x, y, z]; pl.acc = 0; cam.yaw = Math.PI - yaw; cam.pitch = -.24; cam.t = null; cam.lift = 0; cam.cur = cam.want; actors.place(pl); S.place = ''; };
  const travel = q => { const d = GO[q.n]; shut(); veil.style.opacity = 1; setTimeout(() => { move(d[0] + .5, d[1], d[2] + .5, d[3]); veil.style.opacity = 0; }, calm ? 0 : 300); };
  const marks = () => { panel($('miniPanel'), got); $('countText').textContent = `${count()} / 12`; }; marks();
  const reset = () => { actors.tiles.forEach(t => t.got = false); marks(); keep(); };
  const open = f => () => { snd.start(); input.clear(); f(); };
  const act = { map: open(() => mapSheet(world, pl.p, Math.PI - pl.yaw, actors.tiles, travel)), panel: open(() => panelSheet(got, count(), reset)), help: open(() => helpSheet(document.body.classList.contains('touch'), 'Drawn with WebGPU. Every pixel follows a ray through voxels of 7.5 cm.')), time: () => { snd.start(); setDay((S.day + 1) % 4); }, sound: () => { snd.start(); snd.mute(snd.on); $('bSound').setAttribute('aria-pressed', snd.on); keep(); } }; $('bSound').setAttribute('aria-pressed', snd.on);
  const key = c => { if (c === 'Escape') { if (sheetOpen()) shut(); else if (S.mode === 'card') card(false); return; } if (S.mode === 'title') { if (c === 'Enter') go(); return; } if (sheetOpen()) return; if (c === 'KeyC') { card(S.mode === 'play'); return; } if (S.mode !== 'play') return; ({ KeyM: act.map, KeyT: act.time, KeyN: act.sound, KeyH: () => { S.hide = !S.hide; mode('play'); if (S.hide) toast('', 'Press H to bring the buttons back', 2200); }, KeyL: () => { try { view.requestPointerLock?.()?.catch?.(() => {}); } catch { /* blocked by the frame */ } } })[c]?.(); };
  $('go').onclick = go; $('back').onclick = () => card(false); $('bCard').onclick = () => card(true); $('bMap').onclick = act.map; $('bTime').onclick = act.time; $('bSound').onclick = act.sound; $('bHelp').onclick = act.help; $('count').onclick = act.panel; $('shut').onclick = shut; $('sheet').addEventListener('pointerdown', e => { if (e.target === $('sheet')) shut(); });
  for (const b of document.querySelectorAll('#hud button')) b.addEventListener('pointerup', () => setTimeout(() => b.blur(), 30));
  $('hint').textContent = coarse ? 'Left thumb walks, right thumb looks. Twelve tiles are hidden around the village.' : 'WASD or arrows to walk, drag to look, Space to jump. Twelve tiles are hidden around the village.';

  // ---------- one frame ----------
  let vp = null; const say = $('say'), label = $('place'); let sayKey = '', giN = mobile ? 768 : 4096;
  const bubble = () => { const f = S.mode === 'play' && !sheetOpen() && !cam.fly && !S.hide ? actors.talk : null; if (!f) { if (!say.hidden) say.hidden = true; sayKey = ''; return; } const k = f.i + ':' + f.line; if (k !== sayKey) { sayKey = k; say.firstElementChild.textContent = f.say[f.line][0]; say.lastElementChild.textContent = f.say[f.line][1]; say.hidden = false; } const x = f.x, y = f.y + 8.2, z = f.z, w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; if (w <= 0) { say.hidden = true; sayKey = ''; return; } const sx = ((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * vw, sy = (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * vh, bw = say.offsetWidth, bh = say.offsetHeight; say.style.transform = `translate(${clamp(sx - bw / 2, 8, vw - bw - 8) | 0}px, ${clamp(sy - bh - 8, label.classList.contains('on') ? label.offsetTop + label.offsetHeight + 10 : 64, vh - bh - 8) | 0}px)`; };
  const step = dt => {
    S.t += dt; S.frames++; const raw = input.read(cam.yaw, dt), live = S.mode === 'play' && !sheetOpen(), idle = { x: 0, z: 0, m: 0, side: 0, run: false, jump: false }, inp = live && !cam.fly ? raw : idle; if (live) { cam.look(raw.look[0], raw.look[1]); if (!raw.look[0] && !raw.look[1]) cam.hand += 0; else cam.hand = 0; cam.zoom(raw.zoom); }
    g.inp = inp; g.still = S.mode !== 'play'; const wave = pl.p[1] < 24 ? sea.height(pl.p[0], pl.p[2], S.t) : 0; actors.wave = wave; pl.update(dt, inp, wave); if (pl.p[1] < 1 || !Number.isFinite(pl.p[0] + pl.p[1] + pl.p[2])) move(...pl.safe, pl.yaw);
    if (S.k < 1) S.k = Math.min(1, S.k + dt / 5); const s = sky(); g.night = s.night; const asp = vw / vh; const fol = cam.follow(dt, pl, inp, asp, S.mode !== 'play'); cam.apply(dt, S.mode === 'play' ? fol : post());
    const k = actors.update(dt, g); if (k >= 0) { const n = count(); marks(); found(got, k, n); snd.ctx && snd.chime(n); keep(); if (n === 12) { setTimeout(() => { for (let q = 0; q < 5; q++) actors.burst(q % 2 ? 'petal' : 'gold', 40, pl.p[0], pl.p[1] + 6, pl.p[2], 18, { s: .4, g: 12, life: 2.4, d: .8, em: 1 }); snd.ctx && snd.bell(.16); act.panel(); }, 3300); } }
    const cz = cam.pose, d = cam.dir, asp2 = vw / vh; vp = mat.mul(mat.persp(cz.fy, asp2, .35), mat.look(cz.eye, d)); for (const e of actors.ev) snd.event(e);
    if (live && !cam.fly && (S.placeT -= dt) < 0) { S.placeT = .4; let b = null, bd = 1; for (const q of world.places) { const r = Math.hypot(q.x - pl.p[0], q.z - pl.p[2]) / q.r; if (r < bd) { bd = r; b = q; } } if (b && b.n !== S.place) { S.place = b.n; toast(b.n, b.t); if (b.n === 'Capela' && snd.ctx && snd.on) snd.bell(.07); } }
    const cs = world.coastDist, ci = clamp(cz.eye[2] | 0, 0, world.D - 1) * world.W + clamp(cz.eye[0] | 0, 0, world.W - 1), near = clamp(1 - Math.max(0, -cs[ci]) / 170, .06, 1) * clamp(1.25 - (cz.eye[1] - 20) / 190, .3, 1); snd.update(dt, { sea: near, pan: -Math.cos(cz.yaw), high: clamp((cz.eye[1] - 30) / 90, 0, 1), night: s.night });
    const flying = cam.fly || S.mode !== 'play'; gpu.render({ ...s, eye: cz.eye, vp, dir: d, fy: cz.fy, w: vw * dpr, h: vh * dpr, scale: cap, trace: pace.s, coarse: S.coarse, time: S.t, ply: [pl.p[0], pl.vy + 3.6, pl.p[2]], see: !flying, dyn: actors.draw(batch, g), focus: 150, blur: 0, giCells: giN, giRays: mobile ? 10 : 16, relight: S.k < 1 ? 2 : 3 }); bubble();
  };

  // First light: a few full passes before the curtain opens, then it keeps refining while you play.
  if (gpu.dev) { stage(.92, 'Lighting the lamps'); await paint(); const t0 = performance.now(), n = light.cells.length, lot = mobile ? 6144 : 24576; const s = sky(); vp = mat.mul(mat.persp(.8, 1, .35), mat.look(POSTCARD.eye, [0, -.18, -1])); actors.update(.016, { ...g, inp: { m: 0 }, still: true }); const base = { ...s, eye: POSTCARD.eye, vp, w: 64, h: 64, scale: 1, time: 0, ply: pl.p, see: false, dyn: actors.draw(batch, g), relight: 3, giRays: mobile ? 12 : 24 }; cam.eye = POSTCARD.eye; for (let done = 0; done < n * 5 && performance.now() - t0 < (mobile ? 3200 : 2200); done += lot) { gpu.render({ ...base, giCells: lot }); await gpu.dev.queue.onSubmittedWorkDone(); stage(.92 + .08 * Math.min(1, done / (n * 3))); } }
  stage(1, 'Ready'); await paint(); mode(save.playing && save.auto ? 'play' : 'title'); step(1 / 60); document.body.classList.remove('loading'); let last = performance.now(); const loop = now => { requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const ms = now - last; last = now; if (ms <= 0) return; tune(ms, now); try { step(Math.min(.05, ms / 1000)); } catch (e) { console.error(e); if (!loop.bad) { loop.bad = 1; fail(`Something broke: ${e.message}`); } } }; requestAnimationFrame(loop); setInterval(keep, 8000);
  window.colares = { g, S, step, setDay, go, card, move, travel, act, input, gpu, pace, world, state, snd, TIMES, get size() { return [vw, vh, dpr, cap]; } };
}

const oops = e => { console.error(e); stop(`Something went wrong while building the village: ${e.message}. Reload the page to try again.`); };
panel($('loadPanel'), () => false); const hot = window.claude?.hot; if (hot?.ready) hot.ready(d => boot(d).catch(oops)); else boot(hot?.data).catch(oops);
