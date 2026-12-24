// The people along the line, and talking to them through the window: who is there on this ride, how they notice the tram, and how the world slows down for a conversation.
import { mk, mul } from './models.js';
import { person } from './actors.js';
import { FOLK, RIDERS, STREET, LINES, parse } from './words.js';

const { hypot, sin, cos, min, max, abs, sign, atan2, floor, imul, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
// All numbers of a talk through the window. Lengths are voxels of 0.3 m, times are real seconds, `ahead` means further along the line than the player.
export const CHAT = {
  people: 14, apart: 95,         // how many people are along the line, and how far from each other at least
  from: 46, until: -9, side: 24, // a talk can begin while somebody is this far ahead, until they are this far behind, and no further from the track
  halt: 17,                      // while the tram stands, nobody further away can be called
  roll: 1.7,                     // how fast the tram rolls on during a talk, voxels a second (its normal speed is PACE.speed in line.js)
  least: .07, most: .22,         // everything else slows down with it, between these shares of the normal speed
  level: 7, close: 1.15,         // the tram glides on until they are this far ahead; the higher `close`, the quicker
  end: -19, time: 20,            // the talk ends this far behind, or after this time
  lean: 2.15,                    // the player leans over to the window, this far from the middle of the car
  hurry: .32,                    // the last part of the time: the bubble gets paler, the bell rings, and they come along for a few steps
  wave: 2,                       // the goodbye takes 3.4 s, the world stays slow until this much of it is left
  down: 4.2, up: 1.7,            // how quickly the world slows down, and how gently it picks up again
};

// ---------- who is there ----------
const lines = (f, night) => [...(night && f.night || f.say).map(q => typeof q === 'string' ? q : q[2]), f.goes, night && f.dark?.does || f.does].filter(Boolean), uses = (f, night) => new Set(lines(f, night).flatMap(l => parse(l).map(q => q[1]).filter(Boolean)));
const EVER = new Set([LINES.check, LINES.shown, LINES.next, LINES.end, ...LINES.bye, ...LINES.late].flatMap(l => parse(l).map(q => q[1]).filter(Boolean))), USES = new Map([...RIDERS, ...STREET].map(f => [f, [uses(f, false), uses(f, true)]])); // EVER is heard on every ride
// Words that somebody on this ride teaches and nobody else says, by day or at night. Children are at home at night.
export const lonely = all => { const o = new Set(); for (const f of all) for (const k of f.teaches) if (!EVER.has(k)) for (const n of [0, 1]) if (!(n && f.dark?.home) && !all.some(q => q !== f && !(n && q.dark?.home) && USES.get(q)[n].has(k))) o.add(k); return [...o]; };
// What somebody says at night: with the children at home some words have no teacher left, so lines with such a word are kept back, unless nothing else is left or they are the only ones with a word that can be learned.
const HOME = new Set(FOLK.flatMap(f => f.teaches)); // these are taught in the village
export const tonight = (f, all) => { const t = new Set([...HOME, ...EVER, ...all.filter(q => !q.dark?.home).flatMap(q => q.teaches)]), l = f.night || f.say, words = s => parse(s).map(q => q[1]).filter(Boolean), ok = l.filter(s => words(s).every(k => t.has(k))), said = new Set(ok.flatMap(words)); return l.filter(s => ok.includes(s) || words(s).some(k => t.has(k) && !said.has(k) && !EVER.has(k)) || !ok.length); };
// The people of one ride. The same `seed` gives the same people, so a reload on the way changes nobody.
export function cast(seed, stops) {
  let h = seed | 0; const R = () => { h = h + 0x6D2B79F5 | 0; let t = imul(h ^ h >>> 15, 1 | h); t = t + imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  let best = null; for (let n = 0; n < 400; n++) {
    const riders = [RIDERS[0]], pair = RIDERS.filter(r => r.id === 'tiago' || r.id === 'lurdes'); if (R() < .75) riders.push(...pair); // the boy never travels without his grandmother
    for (const r of mix(RIDERS.slice(1))) if (!pair.includes(r) && !riders.some(q => q.seat && q.seat[0] === r.seat[0] && q.seat[1] === r.seat[1] && q.on < r.off && r.on < q.off) && R() < .85) riders.push(r);
    const out = []; for (const f of mix(STREET)) { if (out.length >= CHAT.people) break; const k = mix(f.at.map((_, i) => i)).find(i => out.every(o => abs(o.s - stops[f.at[i][0]].s - f.at[i][1]) >= CHAT.apart)); if (k !== undefined) out.push({ f, n: k, s: stops[f.at[k][0]].s + f.at[k][1] }); }
    const bad = lonely([...riders, ...out.map(o => o.f)]).length + (riders.length < 6 ? 1 : 0); if (!best || bad < best.bad) best = { riders, out, bad }; if (!bad) break;
  }
  return best;
}

// ---------- the people themselves ----------
const KIDS = { bia: .66, matilde: .68, tome: .66 }, big = f => KIDS[f.id] || .86, FIRST = FOLK.length + RIDERS.length;
const HOLD = { apples: 'pApplesStall', tarts: 'pTartsStall', easel: 'pEasel' }, CARRY = { grapes: 'pGrapes', basket: 'pApples', flowers: 'pFlowers', jug: 'pJug' };
const UNSEEN = [1.35, 340], WARM = [1.9, 1.5, 1]; // who changes for the night is this far beside the view, or this far away along the line; and how a lantern lights whoever holds it
export class Street {
  constructor(track) { this.k = track; this.t = 0; this.near = null; this.lit = -1; this.l = STREET.map((r, k) => ({ ...r, f: r, i: FIRST + k, out: 1, st: 'off', lines: r.say, say: [''], line: 0, hy: 0, ph: k, amp: 0, wave: 0, turn: 0, x: 0, y: 0, z: 0, yaw: 0, s: -1e9, along: 1e9, side: 0 })); }
  // Everybody of this ride goes to their place, as the land along the line gives it.
  fill(team, stands) { this.near = null; this.lit = -1; const all = [...team.riders, ...team.out.map(o => o.f)]; for (const p of this.l) { p.st = 'off'; p.saying = null; } for (const { f, n } of team.out) { const p = this.l[STREET.indexOf(f)], a = stands.find(q => q.who === STREET.indexOf(f) && q.n === n); if (!a) continue; const m = a.pts[4]; Object.assign(p, { st: 'road', dusk: undefined, tonight: tonight(f, all), at: a, s: a.i, u: .5, way: 1, go: 0, x: m[0], y: m[1], z: m[2], ty: atan2(-a.tz * -sign(a.d), a.tx * -sign(a.d)), hi: 0, late: 0, bye: 0, gone: 0 }); p.yaw = p.ty; } }
  // Night and day for one person, see `dark` in words.js. The words change at once, what they do and carry only while nobody can see it.
  dusk(p, night, seen) { const d = p.f.dark; if (!d) return; p.does = night ? d.does : p.f.does; if (p.dusk === night || seen && p.dusk !== undefined) return; p.dusk = night; p.st = night && d.home ? 'home' : 'road'; p.act = night && d.act || p.f.act; p.lamp = night && d.lamp || ''; }
  // One frame. `dt` is the slow time of the world, `real` the time of the player, `keep` whoever talks, `look` where the player looks.
  update(dt, real, tram, car, day, keep, ev) {
    const night = day === 3; this.t += dt; this.day = day; this.lit = this.lit < 0 ? +night : damp(this.lit, +night, 1.6, real); const c = cos(tram.yaw), s = sin(tram.yaw); let best = null, bd = 1e9;
    for (const p of this.l) {
      if (p.st === 'off' || abs(p.s - tram.s) > UNSEEN[1]) { if (p.st !== 'off') this.dusk(p, night); p.along = 1e9; p.bye = 0; p.saying = null; continue; } const a = p.at, me = p === keep, L = p.walk || 0;
      // to and fro, unless the tram comes by
      const dx = p.x - tram.x, dz = p.z - tram.z; p.side = dx * c - dz * s; p.along = dx * s + dz * c - car.z; const off = p.off = abs(wrap(atan2(p.side - car.x, p.along) - car.look)); this.dusk(p, night, me || p.bye > 0 || off < UNSEEN[0]); if (p.st === 'home') { p.along = 1e9; p.bye = 0; p.saying = null; continue; } const close = me || p.bye > 0 || p.along > -25 && p.along < 52; let walk = 0;
      if (L && !close) { p.u += p.way * dt * 2.6 / L; if (p.u > 1 || p.u < 0) { p.u = clamp(p.u, 0, 1); p.way = -p.way; } walk = 1; }
      if (me && p.late) { p.go = min(4.5, p.go + real * 1.5); walk = p.go < 4.5 ? 1 : 0; } else if (!me && p.go > 0 && p.bye <= 0) { p.go = max(0, p.go - dt * 2); walk = 1; }
      const q = p.u * 8, k = min(7, floor(q)), u = q - k, A = a.pts[k], B = a.pts[k + 1]; p.x = A[0] + (B[0] - A[0]) * u + a.tx * p.go; p.z = A[2] + (B[2] - A[2]) * u + a.tz * p.go; p.y = damp(p.y, A[1] + (B[1] - A[1]) * u, 9, real);
      p.amp = damp(p.amp, walk * .42, 8, me ? real : dt); p.ph += walk * (me ? real * 1.7 : dt * 2.9);
      // they face the tram when it is near, and turn after it
      const px = car.x - p.side, pz = -p.along, to = tram.yaw + atan2(px, pz), along = atan2(a.tx * p.way, a.tz * p.way), want = close && !(p.act === 'hoe' && !me && p.along > 34) ? (me || p.bye > 0 ? to : p.ty + clamp(wrap(to - p.ty), -.7, .7)) : L ? along : p.act === 'easel' || p.act === 'hoe' ? p.ty + PI * .8 : p.ty; p.yaw += wrap(want - p.yaw) * (1 - Math.exp(-(me ? 6 : 4) * (me ? real : dt)));
      p.hy = damp(p.hy, clamp(wrap(to - p.yaw), -1.1, 1.1) * (close ? 1 : 0), 6, me ? real : dt); p.wave = max(0, p.wave - (me ? real * .8 : dt)); p.bye = max(0, p.bye - real); if (p.bye <= 0 && !me) { p.saying = null; p.late = 0; }
      // close enough to call out, on the side the player looks to?
      const seen = off < .95 || sign(sin(car.look)) === sign(p.side) && abs(sin(car.look)) > .45 && off < 1.5;
      const ok = me || !p.gone && abs(p.side) < CHAT.side && p.along < (tram.v < 2 ? CHAT.halt : CHAT.from) && p.along > (tram.v < 2 ? -CHAT.halt : CHAT.until) && seen; if (ok) { if (!p.hi) { p.hi = 1; p.wave = 2.4; const pool = night ? p.tonight : p.lines; p.turns = ((p.turns ?? floor(this.t * 7)) + 1) % pool.length; p.say = [pool[p.turns]]; ev.push(['hello', FOLK[p.i % 5].id]); } const d = me ? -1 : abs(p.along) + off * 6; if (d < bd) { bd = d; best = p; } } else if (p.along > 80) p.hi = p.gone = 0;
    }
    this.near = best;
  }
  // Somebody says goodbye: `late` when the tram has carried the player away. After that they are busy again until the next ride past them.
  bye(p, late) { const l = late ? LINES.late : LINES.bye; p.saying = l[floor(Math.random() * l.length)]; p.bye = 3.4; p.wave = 3; p.gone = 1; }
  get byeing() { return this.l.find(p => p.bye > 0 && abs(p.along) < 70) || null; }
  head(p) { return [p.x, p.y + 6.6 * big(p) + .2, p.z]; }
  // An old storm lantern, hanging from the point given: handle, iron cap, glass with four bars and the flame behind it, iron base.
  lantern(b, x, y, z, yaw, k = 1) {
    const on = max(0, this.lit), at = (dx, dy, dz, w, h, d) => mul(mk(x, y, z, yaw, k), mk(dx, dy, dz, 0, w, 0, 0, h, d)), iron = (...a) => b.put('wire', at(...a), null, 0, true, 'lampIron'); iron(0, -.06, 0, .5, .07, .07); for (const s of [-1, 1]) iron(s * .25, -.36, 0, .06, .6, .06);
    iron(0, -.62, 0, .34, .16, .34); iron(0, -.76, 0, .62, .13, .62); iron(0, -1.72, 0, .66, .26, .66); for (const s of [-1, 1]) for (const e of [-1, 1]) iron(s * .26, -1.2, e * .26, .07, .8, .07); for (const [y, h, c, e] of [[-1.47, .24, [1.7, .92, .42], .95], [-1.2, .3, [1.7, 1.3, 1.1], 1.45], [-.93, .24, [1.7, .85, .36], .75]]) b.put('gold', at(0, y, 0, .42, h, .42), on > .02 ? c : [.8, .9, 1.1], on > .05 ? e * on : 0, false, 'lampGlass'); // the flame in the middle, the glass above and below it glows less (more than 1.5 would mean a cloud to the shader)
  }
  draw(b, tram) {
    const t = this.t, lit = max(0, this.lit), warm = WARM.map(v => 1 + (v - 1) * lit), lamp = { put: (n, m, c, ...o) => b.put(n, m, c ? c.map((v, i) => v * warm[i]) : warm, ...o) }; for (const p of this.l) {
      if (p.st !== 'road' || abs(p.s - tram.s) > 330) continue; const s = big(p), a = p.act, idle = p.amp < .06, work = !(p.f.dark && this.day === 3), busy = work && idle && !p.wave && p.along > 30 && p.along < 1e8, q = { root: mk(p.x, p.y, p.z, p.yaw, s), ph: p.ph, amp: p.amp, hy: p.hy, br: sin(t * 1.7 + p.i) * .03 };
      if (a === 'hoe') { q.armR = [busy ? -1.3 + sin(t * 3) * .5 : -.75, -.1]; q.armL = [busy ? -1.1 + sin(t * 3) * .5 : 0, .1]; q.lean = busy ? .22 + sin(t * 3) * .1 : 0; } else if (a === 'can') { q.armR = [-.9, -.05]; if (busy) q.lean = .16; } else if (a === 'easel' && busy) q.armR = [-1.35 + sin(t * 2.3) * .16, -.2 + sin(t * 1.3) * .2]; else if (a === 'rod') q.armR = [-.8, 0]; else if (a === 'letter') q.armR = [-1.15, -.2]; else if (CARRY[a]) q.armR = [-.35, .12]; else if (a === 'dog') q.armR = [-.45, .16];
      if (p.lamp === 'right') q.armR = [-.85 + sin(t * 1.3 + p.i) * .05, .14]; if (p.lamp === 'left') q.armL = p.wave > 0 ? [-1.75 + sin(t * 9 + p.i) * .22, -.35] : [-.85 + sin(t * 1.3 + p.i) * .05, -.14]; else if (p.wave > 0) q.armL = [0, -2.35 - sin(t * 11 + p.i) * .3]; const to = p.lamp ? lamp : b; person(to, p.id, q);
      const body = mul(q.root, mk(0, 1.76, 0, 0, 1, q.lean || 0)), hand = mul(body, mul(mk(1.3, 1.62, 0, 0, 1, q.armR?.[0] || 0, q.armR?.[1] || 0), mk(0, -1.75, .1))), up = -(q.armR?.[0] || 0);
      if (a === 'hoe') b.put('pHoe', mul(hand, mk(0, 0, .2, 0, 1, up + (busy ? -.5 : 0)))); else if (a === 'rod') b.put('pRod', mul(hand, mk(0, 0, .1, 0, 1, up - .55))); else if (a === 'can') b.put('pCan', mul(hand, mk(0, 0, 0, 0, 1, up + (busy ? .45 : 0)))); else if (a === 'letter') b.put('pLetter', mul(hand, mk(0, -.3, .3, 0, 1, up))); else if (CARRY[a]) b.put(CARRY[a], mul(hand, mk(.15, 0, 0, 0, 1, up, -(q.armR?.[1] || 0))));
      if (p.lamp === 'right') this.lantern(b, hand[3], hand[7] - .1, hand[11], p.yaw, .85); if (p.lamp === 'left') { const h = mul(body, mul(mk(-1.3, 1.62, 0, 0, 1, q.armL[0], q.armL[1]), mk(0, -1.75, .1))); this.lantern(b, h[3], h[7] - .1, h[11], p.yaw, .85); }
      const m = p.at.pts[4], front = (d, x = 0) => [m[0] + sin(p.ty) * d + cos(p.ty) * x, m[1], m[2] + cos(p.ty) * d - sin(p.ty) * x]; if (HOLD[a]) { const [x, y, z] = a === 'easel' ? front(-1.6, 3.4) : front(2.7); to.put(HOLD[a], mk(x, y, z, a === 'easel' ? p.ty + PI * .8 : p.ty)); if (p.lamp === 'stall') this.lantern(b, x + cos(p.ty) * 2.2, y + 5.2, z - sin(p.ty) * 2.2, p.ty); }
      if (p.lamp === 'ground') { const [x, , z] = front(1.4, -1.8), g = p.at.pts.reduce((a, c) => hypot(c[0] - x, c[2] - z) < hypot(a[0] - x, a[2] - z) ? c : a); this.lantern(b, x, g[1] + 1.85, z, p.ty); }
      if (a === 'dog') { const y0 = p.yaw + (p.amp > .1 ? 0 : .5), x = p.x + sin(y0 - .7) * 3.1, z = p.z + cos(y0 - .7) * 3.1, r = mk(x, p.y + abs(sin(p.ph * 1.6)) * p.amp * .5, z, y0); b.put('pDog', r); b.put('pDogTail', mul(r, mk(0, 1.45, -1.05, 0, 1, -.5, sin(t * 13) * .5))); const o = [r[3] - hand[3], r[7] + 1.5 - hand[7], r[11] - hand[11]], l = hypot(...o); b.put('cube', mk(hand[3] + o[0] / 2, hand[7] + o[1] / 2, hand[11] + o[2] / 2, atan2(o[0], o[2]), .07, -Math.asin(o[1] / l), 0, .07, l), [.75, .2, .16]); }
    }
  }
}
