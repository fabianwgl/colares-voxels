// How many rays the game traces and how large its picture is, so that a slow device keeps up. Knows nothing of the graphics: it gets the time between two pictures and the time the chip needs for one, and says what to do. `node tools/pacecheck.mjs` tries it on imagined devices.
// s: share of the rays, out: size of the whole picture. Fewer rays first, and hardly ever a smaller picture: figures get soft in it too.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), N = 18;
export class Pace {
  constructor(mobile) { this.low = mobile ? .45 : .6; this.least = mobile ? .85 : .7; this.s = mobile ? .72 : .8; this.out = 1; this.sum = this.n = 0; this.hold = 0; this.capped = false; this.wait = 8000; this.from = null; this.up = null; }
  get bottom() { return this.s <= this.low + .001 && this.out <= this.least + .001; }
  // ms: since the last picture, busy: how long the chip takes for one, now: the clock
  tick(ms, busy, now) {
    if (ms > 160) { this.sum = this.n = 0; return; } this.sum += ms; if (++this.n < N) return; const a = this.sum / N; this.sum = this.n = 0;
    // Some browsers show 30 pictures each second whatever the chip could do, to save power. Then a picture may take twice as long.
    if (a < 29) this.capped = false; const slow = this.capped, room = slow ? 33.4 : 16.7, late = a > room * 1.066;
    if (late && busy > room * .66) {
      if (this.up) { this.s = this.up.s; this.out = this.up.out; this.up = null; this.wait = Math.min(120000, this.wait * 2); this.hold = now + this.wait; return; } // the last step up was too much
      if (!this.from) this.from = { s: this.s, out: this.out, a };
      if (this.s > this.low) this.s = Math.max(this.low, this.s * clamp(Math.sqrt(room * .78 / Math.min(a, busy)), .8, .95)); else if (this.out > this.least) this.out = Math.max(this.least, this.out - .15); else if (!slow) return this.judge(a, now);
      this.hold = now + 9000; return;
    }
    if (late) { if (a > 30 && a < 36 && !slow) this.capped = true; this.judge(a, now); return; } // the chip has time to spare and the picture is late all the same: fewer rays do not help
    if (this.up && now > this.up.till) { this.up = null; this.wait = 8000; }
    if (a < room * 1.03 && now > this.hold && !this.up) { this.from = null; if (this.s >= 1 && this.out >= 1) return; const sure = busy < room * .63; this.up = { s: this.s, out: this.out, till: now + 2500 }; if (this.out < 1) this.out = Math.min(1, this.out + .15); else this.s = Math.min(1, this.s * 1.06); this.hold = now + (sure ? 1500 : 6000); }
  }
  // All of it was for nothing: back to what it was, and leave it for a while.
  judge(a, now) { if (this.from && a > 30 && a > this.from.a * .93) { this.s = this.from.s; this.out = this.from.out; this.capped = a < 36; this.hold = now + 3000; } this.from = null; }
}
