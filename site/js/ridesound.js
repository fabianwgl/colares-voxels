// The sound of the tram ride to Sintra: the car heard from inside, and the country outside that changes along the way. All synthesised, no files.
//   const ride = new RideSound(snd);      // snd is the Sound of the game. Its surf, wind and guitar rest until stop(), snd.update may go on being called
//   ride.update(dt, { speed, accel, curve, place, open, night });   // every frame
//     speed  m/s, 0 when standing (a voxel is .3 m)     accel  m/s2, negative while braking, 0 when rolling freely
//     curve  1 / radius in 1/m, sign does not matter: 0 straight, .05 is a tight bend of 20 m
//     place  a key or name from PLACES ('colares', 'Praia das Maçãs'), or a number from 0 (Azenhas) to 7 (Sintra): 2.5 is halfway between Banzão and Colares
//     slow   1 normal, less during a talk through the window: everything sinks and gets dull with the slow motion (`speed` has to be the slow speed then)
//     open   0 in the middle of the closed car, 1 right at an open door or window     night  0 to 1, may be left out
//   ride.bell(strokes = 2); ride.door(opens); ride.stop(fade = 1.2);   // stop fades out, frees everything and gives the sound back to the village
// Leaving and stopping are heard by themselves, from the speed. The sound switch works through snd. If the sound has not been started yet, update waits for it.
const R = Math.random, { PI, abs, min, max, sin, exp } = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const RAIL = 9, BASE = 2.4, WHEEL = 2.63, TEETH = 69, RATIO = 4.93; // rail length, distance of the axles, way of one wheel turn (m); teeth of the axle gear and gear ratio: usual values for such cars, not measured on Sintra's
//                    sea  gulls wind crickets birds water echo
export const PLACES = [['azenhas', 'Azenhas do Mar', 1, 1, .8, .1, .1, 0, 0], ['macas', 'Praia das Maçãs', .85, .9, .7, .15, .15, 0, 0], ['banzao', 'Banzão', .25, .2, .55, .5, .4, 0, .1], ['colares', 'Colares', 0, 0, .35, .8, .6, .05, .1], ['galamares', 'Galamares', 0, 0, .3, .7, .7, .15, .25], ['ribeira', 'Ribeira de Sintra', 0, 0, .2, .3, .8, 1, .4], ['monte', 'Monte Santos', 0, 0, .25, .1, 1, .2, .8], ['sintra', 'Sintra', 0, 0, .25, .1, .9, 0, .7]];
const bare = s => String(s).normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase(), at = p => { if (typeof p === 'number') return clamp(p, 0, PLACES.length - 1); const k = bare(p), i = PLACES.findIndex(q => q[0] === k || bare(q[1]) === k); return i < 0 ? null : i; };

function buffers(c) { // short sounds and loops, made once; everything in a loop wraps around its end, so there is no seam
  const sr = c.sampleRate, make = (d, f) => { const b = c.createBuffer(1, sr * d | 0, sr); f(b.getChannelData(0), b.length); return b; };
  const ring = (o, from, fr, dec, amp, bend = 0) => { const n = min(o.length, sr * dec * 7 | 0), s = from * sr | 0; let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += 2 * PI * fr * (1 + bend * t) / sr; o[(s + i) % o.length] += sin(ph) * amp * exp(-t / dec) * min(1, i / 40); } };
  return {
    rattle: make(5, o => { for (let k = 0; k < 95; k++) { const t = R() * 5, a = .1 + R() * R() * .5, f = 480 + R() * 900; ring(o, t, f, .012, a); ring(o, t, f * 2.63, .006, a * .5); if (R() < .3) ring(o, t + .01, 2600 + R() * 1500, .02, a * .16); } }), // benches, sashes and a few loose brass parts
    cricket: make(3, o => { for (const [f, gap, a, off] of [[4300, .5, .3, 0], [4720, .75, .18, .2]]) for (let t = off; t < 2.99; t += gap) for (let k = 0; k < 4; k++) ring(o, t + k * .034, f, .006, a); }),
    stream: make(5, o => { for (let k = 0; k < 420; k++) ring(o, R() * 5, 380 + R() ** 2 * 1700, .008 + R() * .022, .03 + R() * .09, 4 + R() * 8); }),
    clack: make(.3, (o, n) => { ring(o, 0, 88, .05, .8); ring(o, 0, 215, .028, .5); ring(o, .001, 940, .008, .22); ring(o, .001, 2350, .004, .1); for (let i = 0; i < n; i++) o[i] = o[i] * min(1, (n - i) / 900); }),
    bell: make(2, (o, n) => { for (const [f, d, a] of [[1040, .5, .4], [2210, .32, .3], [2790, .22, .2], [4180, .13, .14], [5630, .07, .1]]) { ring(o, 0, f, d, a * .5); ring(o, 0, f * 1.004, d, a * .5); } ring(o, 0, 320, .02, .3); for (let i = 0; i < n; i++) o[i] *= min(1, (n - i) / 9000); }),
  };
}

export class RideSound {
  constructor(snd) { this.snd = snd; this.over = false; this.acc = 0; this.way = 0; this.t = 0; this.bird = 1; this.gull = 2; this.wave = 0; this.stood = true; this.e = PLACES[0].slice(2); snd.ride = this; this.init(); }
  init() {
    const s = this.snd, c = s.ctx; if (!c || !s.noise) return; this.c = c; const B = this.B = s.rideBuf || (s.rideBuf = buffers(c)), t = c.currentTime; this.src = []; this.nodes = []; this.last = new Map();
    const keep = n => (this.nodes.push(n), n), g = (v, to) => { const n = keep(c.createGain()); n.gain.value = v; n.connect(to); return n; }, flt = (type, f, q, to) => { const n = keep(c.createBiquadFilter()); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
    const loop = (b, rate) => { const n = keep(c.createBufferSource()); n.buffer = b; n.loop = true; if (b === s.noise) n.loopEnd = 7 - 4000 / c.sampleRate; n.playbackRate.value = rate; n.base = rate; n.start(t, R() * 3); this.src.push(n); return n; }, osc = (type, f, to) => { const n = keep(c.createOscillator()); n.type = type; n.frequency.value = f; n.connect(to); n.start(t); this.src.push(n); return n; };
    for (const p of [s.rum, s.hiss, s.wind, s.cri]) { p.gain.cancelScheduledValues(t); p.gain.setTargetAtTime(0, t, .5); } // the village falls silent
    this.hush = flt('lowpass', 20000, .5, s.master); this.out = g(0, this.hush); this.out.gain.setTargetAtTime(1, t, .35); this.car = flt('highpass', 62, .6, this.out); this.muff = flt('lowpass', 1200, .3, this.out); this.world = g(.4, this.muff); this.echo = g(0, s.rev); this.muff.connect(this.echo);
    const low = loop(s.noise, .6), high = loop(s.noise, 1.15), band = (from, type, f, q, to) => { const a = g(0, to), b = flt(type, f, q, a); from.connect(b); return { g: a.gain, f: b.frequency }; };
    this.roll = band(low, 'lowpass', 140, .7, this.car); this.brake = band(high, 'bandpass', 620, 2.2, this.car); this.wire = band(high, 'bandpass', 3300, 5, this.car); this.draught = band(low, 'bandpass', 520, .6, this.out);
    this.sea = band(low, 'lowpass', 340, .4, this.world); this.surf = band(high, 'bandpass', 1300, .45, this.world); this.wind = band(low, 'bandpass', 430, 1.1, this.world); this.brook = band(high, 'bandpass', 1500, .5, this.world);
    const mf = this.mf = flt('lowpass', 500, .8, this.car); this.mg = g(0, mf); this.ag = g(0, mf); const wave = c.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, .45, .3, .12, .1, .05])); this.gears = [0, 1].map(() => { const o = osc('sine', 20, this.mg); o.setPeriodicWave(wave); return o; }); this.arm = osc('triangle', 40, this.ag); // two motors, never quite alike: they beat
    this.sq = g(0, this.car); this.sqA = osc('triangle', 1480, this.sq); this.sqB = osc('sine', 2390, this.sq);
    const run = (b, to, rate = 1) => { const a = g(0, to); loop(b, rate).connect(a); return a.gain; }; this.rat = run(B.rattle, this.car); this.cri = run(B.cricket, this.world); this.str = run(B.stream, this.world);
  }
  to(p, v, k = .12) { const o = this.last.get(p); if (o !== undefined && abs(o - v) < max(1e-5, abs(o) * .004)) return; this.last.set(p, v); p.setTargetAtTime(v, this.c.currentTime, k); }
  shot(buf, vol, at = 0, rate = 1, dur = 0, f = 0) { const c = this.c, t = c.currentTime + max(0, at), n = c.createBufferSource(), g = c.createGain(); n.buffer = buf; n.playbackRate.value = rate; let end = g; if (f) { end = c.createBiquadFilter(); end.type = 'bandpass'; end.frequency.value = f; end.Q.value = .7; g.connect(end); } n.connect(g); end.connect(this.car); if (dur) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + min(.03, dur * .2)); g.gain.setTargetAtTime(0, t + dur * .25, dur * .16); n.start(t, R() * 4, dur * 1.4); } else { g.gain.value = vol; n.start(t); } n.onended = () => { g.disconnect(); end.disconnect(); }; }
  call(kind, vol, pan) { // one bird: a single oscillator that whistles the whole phrase
    const c = this.c, t0 = c.currentTime + .02, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = pan; o.connect(g); g.connect(p); p.connect(this.world); g.gain.setValueAtTime(0, t0); let t = t0;
    const note = (f, h, d, v = 1, gap = .03) => { o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(h, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + min(.02, d * .25)); g.gain.setValueAtTime(vol * v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); t += d + gap; };
    if (kind === 'gull') { o.type = 'sawtooth'; const b = 950 + R() * 350; note(b * .8, b * 1.35, .3, .4, .02); for (let k = 0, n = 2 + R() * 4 | 0; k < n; k++) note(b * 1.4, b * .9, .24, .4 - k * .05, .07); }
    else if (kind === 'tit') { const b = 3700 + R() * 900; for (let k = 0, n = 3 + R() * 4 | 0; k < n; k++) { note(b * 1.27, b * 1.25, .09, .8, .04); note(b, b * .98, .12, 1, .05); } }
    else if (kind === 'wren') { const b = 4200 + R() * 900; for (let k = 0; k < 4; k++) note(b * (.9 + R() * .4), b, .06); for (let k = 0; k < 15; k++) note(b * 1.15, b * .92, .034, .8, .012); note(b * .8, b * 1.2, .12); }
    else if (kind === 'finch') { let b = 4600 + R() * 500; for (let k = 0; k < 10; k++) { note(b, b * .82, .07, .5 + k * .05, .035); b *= .955; } note(b * 1.1, b * 1.6, .09); note(b * 1.4, b * .8, .16); }
    else { const b = 1700 + R() * 500; for (let k = 0, n = 4 + R() * 4 | 0; k < n; k++) { const f = b * [1, 1.12, 1.26, 1.5, .89][R() * 5 | 0]; note(f, f * (.9 + R() * .25), .11 + R() * .15, 1, .05); } note(b * 2.4, b * 2.9, .1, .3); } // blackbird
    o.start(t0); o.stop(t + .05); o.onended = () => { g.disconnect(); p.disconnect(); };
  }
  bell(n = 2) { if (this.live()) for (let k = 0; k < n; k++) this.shot(this.B.bell, .26 - k * .03, k * .3, 1 - k * .002); }
  door(opens = true) { if (!this.live()) return; const N = this.snd.noise; this.shot(N, .5, 0, .8, .55, 420); this.shot(N, .1, .05, 1.2, .45, 1900); this.shot(this.B.clack, opens ? .3 : .5, .5, 1.35); if (!opens) this.shot(this.B.clack, .16, .58, 2.1); }
  live() { return !this.over && this.c && this.snd.on; }
  update(dt, q = {}) {
    if (this.over) return; if (!this.c) { this.init(); if (!this.c) return; } if ((this.acc += min(dt, .25)) < .045) return; dt = this.acc; this.acc = 0; this.t += dt;
    const { speed = 0, accel = 0, curve = 0, place = 0, open = 0, night = 0, slow = 1 } = q, z = clamp(slow), v = abs(speed), on = this.snd.on, go = clamp(v / 9), pow = clamp(accel / .7), brk = v > .1 ? clamp((-accel - .15) / .8) : 0, w = clamp(open), T = this.t;
    const i = at(place); if (i !== null) { const a = i | 0, b = min(a + 1, PLACES.length - 1), k = 1 - exp(-dt / 2.5); for (let j = 0; j < 7; j++) { const x = PLACES[a][j + 2], y = PLACES[b][j + 2]; this.e[j] += (x + (y - x) * (i - a) - this.e[j]) * k; } } const [sea, gulls, wind, cri, birds, water, echo] = this.e;
    // slow motion: loops run slower and deeper, and the high tones go
    const deep = .42 + .58 * z ** .5; for (const n of this.src) if (n.base) this.to(n.playbackRate, n.base * deep, .1); this.to(this.hush.frequency, z > .98 ? 20000 : 620 + 9000 * z ** 1.6, .12);
    // the car
    const mesh = max(12, v / WHEEL * TEETH), shake = .85 + .15 * sin(T * 7.3) * sin(T * 3.1); this.gears.forEach((o, j) => this.to(o.frequency, mesh * (1 + j * .013), .07)); this.to(this.arm.frequency, max(20, v / WHEEL * RATIO * 29), .07); this.to(this.mg.gain, clamp(v / 1.2) * (.035 + pow * .085 + brk * .035 + go * .02)); this.to(this.ag.gain, clamp(v / 2) * (.008 + pow * .03)); this.to(this.mf.frequency, 320 + go * 700 + pow * 500);
    this.to(this.roll.g, go ** .8 * .4); this.to(this.roll.f, 90 + go * 190); this.to(this.rat, go ** 1.4 * .42 * shake + brk * .05 * clamp(v)); this.to(this.wire.g, clamp(v / 5) * .13 * (.7 + .3 * sin(T * 1.9)) * (1 + w * .6)); this.to(this.draught.g, w * go ** 1.5 * .36);
    const bend = clamp((abs(curve) - .012) / .03), rub = bend * clamp((v - .8) / 2) * (.55 + .45 * sin(T * 2.3) * sin(T * 5.9 + 1)), wob = 1 + .012 * sin(T * 11) + .02 * sin(T * 1.7); this.to(this.sq.gain, rub * .026, .06); this.to(this.sqA.frequency, (1380 + go * 260) * wob, .05); this.to(this.sqB.frequency, (2290 + go * 330) * (2 - wob), .05);
    this.to(this.brake.g, brk * clamp(v / 1.5) * .42 * (.8 + .2 * sin(T * 13))); this.to(this.brake.f, 420 + v * 75);
    if (v > .3) { let d = RAIL / 2 - this.way % (RAIL / 2); const left = v * dt; for (let k = Math.floor(this.way / (RAIL / 2)); d <= left && on; d += RAIL / 2, k++) { const a = .14 + go * .2; this.shot(this.B.clack, a * (.85 + R() * .3), d / v, k % 2 ? .94 : 1.03); this.shot(this.B.clack, a * .72, (d + BASE) / v, k % 2 ? .9 : .99); } this.way += left; } // both axles over a joint, left and right rail in turn
    if (this.stood ? v > .35 : v < .12) { this.stood = !this.stood; if (on) { const N = this.snd.noise; if (this.stood) { this.shot(this.B.clack, .55, .02, .72); this.shot(this.B.clack, .26, .17, 1.1); this.shot(N, .16, .3, 1.5, 1.1, 3600); } else { this.shot(N, .11, 0, 1.4, .5, 3000); this.shot(this.B.clack, .3, .06, 1.5); this.shot(this.B.clack, .4, .22, .8); } } }
    // the country, louder and clearer near an open door or window, and when the car stands still
    const ear = (.5 + w * .9) * (1 - go * .2); this.to(this.world.gain, ear, .25); this.to(this.muff.frequency, 2000 * 6 ** w, .25); this.to(this.echo.gain, echo * .55, .6);
    if ((this.wave -= dt * deep) < 0) { this.wave = 5.5 + R() * 3.5; const t = this.c.currentTime; this.surf.g.setTargetAtTime(sea * .42, t, .9); this.surf.g.setTargetAtTime(sea * .07, t + 2.1, 1.5); } this.to(this.sea.g, sea * .42, .6); this.to(this.wind.g, wind * .3 * (1 + .5 * sin(T * .37)), .5); this.to(this.wind.f, 400 + 130 * sin(T * .23), .5); this.to(this.cri, cri * (.11 + night * .14), .8); this.to(this.str, water * .5, .8); this.to(this.brook.g, water * .4, .8);
    if ((this.gull -= dt * z) < 0) { this.gull = (3 + R() * 9) / max(.15, gulls); if (on && gulls > .12 && night < .6) this.call('gull', .13 * gulls, R() * 1.6 - .8); }
    if ((this.bird -= dt * z) < 0) { this.bird = (.5 + R() * 2.6) / max(.1, birds); if (on && birds > .05 && night < .6) this.call(['tit', 'wren', 'finch', 'blackbird', 'blackbird'][R() * 5 | 0], (.05 + R() * .1) * (.5 + birds * .5), R() * 1.8 - .9); }
  }
  stop(fade = 1.2) {
    if (this.over) return; this.over = true; const s = this.snd, c = this.c; if (s.ride === this) s.ride = null; if (!c) return; const t = c.currentTime, e = t + fade; s.barT = e + 2; s.next = 0; // the guitar starts afresh instead of catching up
    for (const p of [this.out.gain, this.echo.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(0, t, fade / 7); } this.src.forEach(n => n.stop(e)); this.src[0].onended = () => { this.nodes.forEach(n => n.disconnect()); this.nodes = this.src = []; this.last.clear(); };
  }
}
