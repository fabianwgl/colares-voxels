// Who and what is there in a place around the old town (atlas.js), and what the chapter does there. The same story goes on: words, favours, what is carried and the light come along. Only the train, the easel and the fountain stay behind.
// A place that needs more than this gets classes of its own, in a file of its own, and a row in CAST.
import { TownActors, Rest, AWAY } from './townfolk.js';
import { Cats } from './cats.js';
import { Town, TownStory } from './town.js';
import { toward, passable } from './atlas.js';

export class OutActors extends TownActors {
  settle() {
    const world = this.w, R = this.R; this.walk = []; this.folk = this.locals(world.roads); this.smoke = world.props.filter(p => p.t === 'smoke' && p.on).slice(0, this.small ? 8 : 16).map(p => ({ ...p, r: R() })); this.tram = this.train = { ...AWAY }; this.sign = null;
    this.cats = world.houses.length ? new Cats(world, R, (x, z, y) => this.floor(x, z, y), this.small ? 4 : 7) : { l: [], update() {}, draw() {} }; this.sky();
  }
  newTram() {} crowd() {} sights() {}
}
export class Outside extends Town {
  things() { return this.carried(); }
  hum() { return 0; } // no train far from the station
}
export class OutStory extends TownStory {
  get thoughts() { return super.thoughts.slice(-2); } // only those that speak of words, not of the old town
  offer(f) { return f && !this.trip.end ? [`Talk to ${f.name}`, () => this.talk(f)] : ['', null]; }
  // The golden mark shows the street that leads back to the town and its station, also when other places lie on the way.
  marker() { const e = super.marker() && toward(this.trip.place, 'sintra', passable(true)); return e ? [e.x, e.from[1] + 5, e.z] : null; }
}
// Estefânia, where the chapter begins: the tram stands at its last stop.
class StopActors extends OutActors {
  settle() { super.settle(); this.newTram(); this.block(this.tram); }
  newTram() { this.tram = new Rest(); }
}
const OTHER = { Folk: OutActors, Chapter: Outside, Words: OutStory }, CAST = { sintra: { Folk: TownActors, Chapter: Town, Words: TownStory }, estefania: { ...OTHER, Folk: StopActors } };
export const cast = n => CAST[n] || OTHER;
