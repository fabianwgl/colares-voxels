// Bag and purse of the tourist: the empties that were found, the coins a Volta machine gave for them, and what a ticket costs. They belong to the whole game and not to one place, so they are saved beside the story and go along to the next town.
// No page and no world here, so the money can be checked in node: tools/money.mjs.

// The one switch, on for everybody. `/[?&]dev\b/.test(globalThis.location?.search || '')` in its place shows all of it on the test link only, and for everybody else Sr. Alberto gives the ticket away as before.
export const OPEN = true;
export const EACH = 50, FARE = 500, TRAIN = 300, GIFT = 2; // in cents: for every empty, for the tram, for the train from Sintra. How many empties one favour brings
export const KIND = ['can', 'small', 'soft', 'large'];
export const euros = c => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`; // the way prices are written in Portugal

const count = v => Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0;
// The train to Lisbon, `train` in the save: 0 nothing yet, 1 somebody said that it needs a ticket, 2 Sr. Abel has named the price, 3 bought, 4 had caught the train when nobody asked for a ticket yet. Nothing at all means that this save has not been in Sintra since there are tickets.
export class Purse {
  constructor(s) { this.read(s); }
  // What was saved, or nothing: games from before the purse begin with an empty one. A broken save never brings the game down.
  read(s) { this.bag = Array.isArray(s?.bag) ? s.bag.filter(k => KIND.includes(k)).slice(0, 99) : []; this.cents = count(s?.cents); this.got = {}; for (const [n, v] of Object.entries(s?.got || {})) if (count(v)) this.got[n] = count(v); this.gave = Array.isArray(s?.gave) ? s.gave.filter(n => typeof n === 'string') : []; this.asked = !!s?.asked; this.train = [0, 1, 2, 3, 4].includes(s?.train) ? s.train : null; }
  state() { return { bag: [...this.bag], cents: this.cents, got: { ...this.got }, gave: [...this.gave], asked: this.asked, train: this.train }; }
  clear() { this.read(null); this.train = 0; } // a new beginning, also for whoever has been to Lisbon before
  get ticket() { return this.train > 2; }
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
  short(place, lie, people, fare = FARE) { let left = 0; for (let i = 0; i < lie; i++) if (!this.has(place, i)) left++; return this.worth + (left + people.filter(n => !this.gave.includes(n)).length * GIFT) * EACH < fare; }
  refill(place, people) { delete this.got[place]; this.gave = this.gave.filter(n => !people.includes(n)); }
  // Only for the test link: Sintra as if nobody had been there. What the player brought from the village is what is left without the finds, the gifts and the ticket of the town. Its gifts have names such as `sintra:box`.
  undo(place) { const mine = n => n.startsWith(place + ':'); let n = this.gave.filter(mine).length * GIFT; for (let v = this.got[place] || 0; v; v &= v - 1) n++; const own = Math.max(0, this.worth + (this.train === 3 ? TRAIN : 0) - n * EACH); this.refill(place, this.gave.filter(mine)); this.bag.length = Math.min(this.bag.length, Math.floor(own / EACH)); this.cents = own - this.bag.length * EACH; this.train = 0; }
}
