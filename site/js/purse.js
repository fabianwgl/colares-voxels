// Bag and purse of the tourist: the empties that were found, the coins a Volta machine gave for them, and what a ticket costs. They belong to the whole game and not to one place, so they are saved beside the story and go along to the next town.
// No page and no world here, so the money can be checked in node: tools/money.mjs.

// The one switch. true: everybody finds, returns and pays. /[?&]dev\b/.test(location.search) in its place: only the test link does, and for everybody else Sr. Alberto gives the ticket away as before. Checks without a browser always have it.
export const OPEN = typeof location === 'undefined' || /[?&]dev\b/.test(location.search);
export const EACH = 50, FARE = 500, GIFT = 2; // in cents: for every empty, for the tram. How many empties one favour brings
export const KIND = ['can', 'small', 'soft', 'large'];
export const euros = c => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`; // the way prices are written in Portugal

const count = v => Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0;
export class Purse {
  constructor(s) { this.read(s); }
  // What was saved, or nothing: games from before the purse begin with an empty one. A broken save never brings the game down.
  read(s) { this.bag = Array.isArray(s?.bag) ? s.bag.filter(k => KIND.includes(k)).slice(0, 99) : []; this.cents = count(s?.cents); this.got = {}; for (const [n, v] of Object.entries(s?.got || {})) if (count(v)) this.got[n] = count(v); this.gave = Array.isArray(s?.gave) ? s.gave.filter(n => typeof n === 'string') : []; this.asked = !!s?.asked; }
  state() { return { bag: [...this.bag], cents: this.cents, got: { ...this.got }, gave: [...this.gave], asked: this.asked }; }
  clear() { this.read(null); }
  get used() { return this.bag.length > 0 || this.cents > 0 || this.gave.length > 0 || Object.keys(this.got).length > 0; } // from the first find on
  get worth() { return this.cents + this.bag.length * EACH; } // the coins, and what the machine will give for the bag
  has(place, i) { return !!((this.got[place] || 0) >> i & 1); }
  // An empty from the ground goes into the bag, once and never again.
  find(place, i, kind) { if (this.has(place, i)) return false; this.got[place] = (this.got[place] || 0) | 1 << i; this.bag.push(kind); return true; }
  gift(name, kinds) { if (this.gave.includes(name)) return false; this.gave.push(name); this.bag.push(...kinds); return true; }
  // One empty goes into the machine and its coins come out, both in the same moment, so that a reload in between loses nothing.
  put() { const k = this.bag.shift(); if (!k) return ''; this.cents += EACH; return k; }
  pay(c = FARE) { if (this.cents < c) return false; this.cents -= c; return true; }
  // Nobody may be stuck without a ticket: when all that is left in the village cannot pay it any more (a broken save, or a later version with other places), everything lies there again. `lie` is how many lie around in all, `people` who has some to give.
  short(place, lie, people) { let left = 0; for (let i = 0; i < lie; i++) if (!this.has(place, i)) left++; return this.worth + (left + people.filter(n => !this.gave.includes(n)).length * GIFT) * EACH < FARE; }
  refill(place, people) { delete this.got[place]; this.gave = this.gave.filter(n => !people.includes(n)); }
}
