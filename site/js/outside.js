// Who and what is there in a place around the old town (atlas.js), and what the chapter does there. The same story goes on: words, favours, what is carried and the light come along. Only the train, the easel and the fountain stay behind.
// A place that needs more than this gets classes of its own, in a file of its own, and a row in CAST.
import { TownActors } from './townfolk.js';
import { Cats } from './cats.js';
import { Town, TownStory } from './town.js';
import { exits, passable } from './atlas.js';

const AWAY = { gone: true, here: false, rider: false, x: -9999, y: 0, z: -9999, yaw: 0, s: 0, v: 0, off: 0, dir: 1, door: () => null, call() {}, update() {}, draw() {}, reset() {}, leave() {}, lift() {} }; // no tram and no train, but whoever asks for one gets an answer
export class OutActors extends TownActors {
  settle() {
    const world = this.w, R = this.R; this.walk = []; this.folk = this.locals(world.roads); this.smoke = world.props.filter(p => p.t === 'smoke' && p.on).slice(0, this.small ? 8 : 16).map(p => ({ ...p, r: R() })); this.tram = this.train = { ...AWAY }; this.sign = null;
    this.cats = world.houses.length ? new Cats(world, R, (x, z, y) => this.floor(x, z, y), this.small ? 4 : 7) : { l: [], update() {}, draw() {} }; this.sky();
  }
  newTram() {} crowd() {} sights() {}
}
export class Outside extends Town {
  things() { return this.carried(); }
}
export class OutStory extends TownStory {
  get thoughts() { return super.thoughts.slice(-2); } // only those that speak of words, not of the old town
  offer(f) { return f && !this.trip.end ? [`Talk to ${f.name}`, () => this.talk(f)] : ['', null]; }
  // The golden mark shows the street that leads back to the town and its station.
  marker() { const e = super.marker() && exits(this.trip.place, passable(true)).find(e => e.to === 'sintra'); return e ? [e.x, e.from[1] + 5, e.z] : null; }
}
const CAST = { sintra: { Folk: TownActors, Chapter: Town, Words: TownStory } }, OTHER = { Folk: OutActors, Chapter: Outside, Words: OutStory };
export const cast = n => CAST[n] || OTHER;
