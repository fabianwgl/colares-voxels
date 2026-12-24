// Tries the rule that chooses the size of the picture (site/js/pace.js) on imagined devices, without a browser: node tools/pacecheck.mjs. What a real phone reports is a guess, so each kind of doubt is a device of its own.
// chip: ms for a picture with every ray at full size, later: what the browser adds before it says that the chip is done, screen: ms between two pictures at best, whole: pictures wait for the next beat of the screen, load: [until second, times slower].
import { Pace } from '../site/js/pace.js';
const DEV = {
  'fast phone': { chip: 9 }, 'fast phone, says so late': { chip: 9, later: 8 }, 'fast phone, busy start': { chip: 9, load: [15, 4] }, 'fast phone, busy start, says so late': { chip: 9, later: 8, load: [15, 4] },
  'power saving, 30 pictures': { chip: 14, screen: 33.3 }, 'power saving, busy start': { chip: 14, screen: 33.3, load: [15, 4] }, 'power saving, says so late': { chip: 14, screen: 33.3, later: 9 },
  'middling phone': { chip: 24 }, 'middling phone, whole beats': { chip: 24, whole: 1 }, 'slow phone': { chip: 45 }, 'slow phone, whole beats': { chip: 45, whole: 1 }, 'very slow phone': { chip: 90 }, 'much too slow': { chip: 160 }, 'the page itself is slow': { chip: 9, screen: 45 }, 'gets hot after a minute': { chip: 13, heat: [60, 2.2] } };
class Old { constructor() { this.s = .72; this.out = 1; this.sum = this.n = this.hold = 0; } tick(ms, busy, now) { this.sum += ms; if (++this.n < 18) return; const a = this.sum / 18; this.sum = this.n = 0; if (a > 17.8 && busy > 11) { if (this.s > .5) this.s = Math.max(.5, this.s * Math.max(.8, Math.min(.95, Math.sqrt(13 / Math.min(a, busy))))); else if (this.out > .7) this.out = Math.max(.7, this.out - .15); this.hold = now + 9000; } else if (busy < 10.5 && a < 17.2 && now > this.hold && (this.s < 1 || this.out < 1)) { if (this.out < 1) this.out = Math.min(1, this.out + .15); else this.s = Math.min(1, this.s * 1.06); this.hold = now + 1500; } } }
let bad = 0;
for (const [n, d] of Object.entries(DEV)) for (const [k, P] of [['old', Old], ['new', Pace]]) {
  const p = new P(true), T = 240e3; let t = 0, busy = 8, late = 0, all = 0, turns = 0, was = ''; const marks = [];
  while (t < T) {
    const f = (d.load && t < d.load[0] * 1e3 ? d.load[1] : 1) * (d.heat && t > d.heat[0] * 1e3 ? d.heat[1] : 1), chip = d.chip * f * p.out ** 2 * (.3 + .7 * p.s ** 2), beat = d.screen || 16.7, ms = d.whole ? beat * Math.ceil(chip / beat - .02) : Math.max(beat, chip);
    busy += (chip + (d.later || 0) - busy) * .12; t += ms; p.tick(ms, busy, t); if (t > T / 2) { all++; if (ms > beat * 1.07) late++; } const now = p.s.toFixed(2) + '/' + p.out.toFixed(2); if (now !== was) { turns++; was = now; } if (marks.length < 5 && t > [10, 30, 60, 120, 239][marks.length] * 1e3) marks.push(now + ' ' + ms.toFixed(0) + 'ms'); }
  const share = late / all * 100; if (k === 'new' && (turns > 90 || share > 5 && p.s > p.low + .01)) bad++;
  console.log(n.padEnd(38), k, 'at 10, 30, 60, 120, 240 s:', marks.join(' | ').padEnd(92), 'late', share.toFixed(0).padStart(3), '%, changes', turns);
}
console.log(bad ? `WRONG in ${bad}` : 'ok'); process.exitCode = bad ? 1 : 0;
