// The opening: why the player is here, in three quick shots. Any key or the button skips them.
import { LINES } from './words.js';

const ease = t => t * t * (3 - 2 * t), look = (e, t, fy) => { const d = t.map((v, i) => v - e[i]), l = Math.hypot(...d); return { eye: e, yaw: Math.atan2(d[0], -d[2]), pitch: Math.asin(d[1] / l), fy }; }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const PHOTO = { armR: [-1.62, -.42], armL: [-1.62, .42], hp: -.04, phone: 1 }, WORRY = { armL: [-2.72, .1], armR: [-1.15, -.3], hp: .16, hr: .1, sad: 1, phone: 2 };
// Eye and target move from the first to the second point; `at` is where the walker stands: x, y, z, yaw. `turn` is when the second line and pose begin.
const SHOTS = [
  { sec: 3.9, eye: [[128, 66, 566], [160, 60, 510]], to: [[262, 62, 350], [268, 59, 352]], fy: .82, board: 1, text: 'You left Lisbon for one day, to find the real Portugal.' },
  { sec: 5, turn: 2.1, eye: [[233.2, 98.8, 611], [234.4, 98.6, 613.6]], to: [[236.2, 98, 622.5], [236.4, 98.2, 622.5]], fy: .72, at: [236.5, 93, 622.5, 3.35], cast: PHOTO, cast2: WORRY, text: 'You took 412 photos of it.', text2: 'Then your phone died.' },
  { sec: 4.3, eye: [[256.5, 52.5, 391], [257.5, 52, 389]], to: [[262.4, 50.4, 375], [262.4, 50.4, 375]], fy: .72, tall: { eye: [[255.6, 53, 394.5], [256.3, 52.6, 393]], to: [[263.6, 50.4, 375.5], [263.6, 50.4, 375.5]] }, at: [265, 46, 377, -1.35], cast: { sad: 1, armL: [-2.7, .05], hr: -.08, hy: -.4 }, folk: 5, text: 'It had your map, your ticket and all of your Portuguese.' },
];
export class Film {
  constructor({ move, veil, caption, board, sound, actors, done, calm }) { Object.assign(this, { move, veil, caption, board, sound, actors, done, calm }); this.i = -1; this.cut = false; this.next(); }
  next() { if (this.i >= 0 && SHOTS[this.i].folk !== undefined) this.actors.folk[SHOTS[this.i].folk].saying = null; if (++this.i >= SHOTS.length) { this.end(); return; } const s = SHOTS[this.i]; this.t = 0; this.cut = this.second = false; if (s.at) this.move(...s.at); if (s.folk !== undefined) { const f = this.actors.folk[s.folk]; f.near = 1; f.wave = 2.4; f.saying = LINES.lost; } this.caption(s.text); this.board(!!s.board); this.veil(0); }
  get cast() { const s = SHOTS[this.i]; return this.second ? s?.cast2 : s?.cast; }
  get folk() { return SHOTS[this.i]?.folk; }
  end() { if (this.over) return; this.over = true; for (const f of this.actors.folk) { f.near = 0; f.saying = null; } this.caption(''); this.board(false); this.done(); }
  update(dt) { if (this.over) return; this.t += dt; const s = SHOTS[this.i]; if (s.turn && !this.second && this.t > s.turn) { this.second = true; this.caption(s.text2); this.sound(); } if (!this.cut && this.t > s.sec - .3) { this.cut = true; this.veil(1); } if (this.t > s.sec) this.next(); }
  pose(aspect) { const s = SHOTS[Math.min(this.i, SHOTS.length - 1)], k = this.calm ? .5 : ease(Math.min(1, this.t / s.sec)); const v = aspect < 1 && s.tall || s; return look(mix(...v.eye, k), mix(...v.to, k), aspect < 1 ? Math.min(1.25, s.fy * 1.5) : s.fy); }
}
