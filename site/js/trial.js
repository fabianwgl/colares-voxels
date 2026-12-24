// The page side of the trial hill (hill.js): nobody lives there, no clock runs, and a path leads from the old town to it and back. Only with ?dev&hill in the address.
// It also shows how more places can take turns: each one is a builder in townwork.js and a row in KINDS: who lives there, its chapter, its words, where one arrives.
import { Actors } from './actors.js';
import { TownActors } from './townfolk.js';
import { Town, TownStory } from './town.js';
import { ARRIVAL } from './sintraplan.js';
import { FOOT, VIEW } from './hill.js';
import { $ } from './ui.js';

export const TRIAL = /[?&]dev\b/.test(location.search) && /[?&]hill\b/.test(location.search);
export const EDGE = [488, 125, 212, 1.2]; // where the road leaves the old town uphill, in reality towards the castle
const AWAY = { gone: true, here: false, rider: false, x: -9999, y: 0, z: -9999, yaw: 0, s: 0, v: 0, dir: 1, door: () => null, call() {}, update() {}, draw() {}, reset() {}, leave() {} };

export class HillActors extends Actors {
  settle() { this.folk = []; this.tram = this.train = { ...AWAY }; this.sign = null; this.cats = { l: [], update() {}, draw() {} }; this.sky(); }
  newTram() {} late() {}
}
// The light stands still at the hour at which the old town was left.
export class Hill extends Town {
  get card() { return VIEW; }
  constructor(o) { super(o); this.before = o.save || {}; this.long = 1e12; }
  state() { return { ...this.before, on: 1 }; }
  things() { return []; }
  again() { this.move(...FOOT); this.mode('play'); this.veil.style.opacity = 0; }
}
export class HillStory extends TownStory {
  goal() { $('goal').hidden = true; } marker() { return null; } helps() { return false; } offer() { return ['', null]; }
  get thoughts() { return [() => '']; }
}
export const KINDS = { sintra: { Folk: TownActors, Chapter: Town, Words: TownStory, at: ARRIVAL, door: [EDGE, 'Walk up the hill (trial)', 'hill'] }, hill: { Folk: HillActors, Chapter: Hill, Words: HillStory, at: FOOT, door: [FOOT, 'Back to the old town (trial)', 'sintra'] } };
