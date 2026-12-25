// The places on foot in one table, and the passages between them. No DOM: the page, the worker and the checks in Node read the same table. The village is not in it, it is built by a reload.
// A new place needs three things: a builder in files of its own, a row in PLACES, and its end of a passage in PASSAGES.
import { generateSintra, hills, woods } from './sintra.js';
import * as plan from './sintraplan.js';
import { ENDS } from './sintratown.js';
import { generateCastle, hills as castleHills, woods as castleWoods } from './castlehill.js';
import * as castle from './castleplan.js';
import { dye as castleDye } from './castlecolors.js';
import * as hill from './hill.js';
import { generateEstefania, hills as estHills, woods as estWoods } from './estefania.js';
import * as est from './estefaniaplan.js';
import { generateRegaleira, hills as regHills, woods as regWoods } from './regaleirahill.js';
import * as reg from './regaleiraplan.js';
import { dye as regDye } from './regaleiracolors.js';
import { generatePena, hills as penaHills, woods as penaWoods } from './penahill.js';
import * as pena from './penaplan.js';
import { dye as penaDye } from './penacolors.js';
import { dye as estDye } from './estefaniacolors.js';
import { generateSeteais, hills as setHills, woods as setWoods } from './seteaishill.js';
import * as set from './seteaisplan.js';
import { dye as setDye } from './seteaiscolors.js';
import { generateMonserrate, hills as monHills, woods as monWoods } from './monserratehill.js';
import * as mon from './monserrateplan.js';
import { dye as monDye } from './monserratecolors.js';
import { townModels } from './sintramodels.js';
import { penaFar } from './penafar.js';
import { oldPalace } from './oldpalace.js';
import { M } from './materials.js';
import { estefaniaModels } from './estefaniamarks.js';

const { sin, cos } = Math, size = p => [p.W, p.H, p.D];
export const PLACES = {
  // n, t: the name on the screen, and what stands below it. size: width, height, depth in voxels.
  // make({ open }): the builder, a generator that yields [0-1, text] and returns the world. `open` names the passages that are open: there the street runs on to the edge of the box, at all others something visible ends it.
  // hills(x, z), woods(x, z): height and trees of the land around the box. at: where one arrives without a passage, [x, y, z, direction]. card: the postcard view.
  // sea: it lies so high that the sea shines as a strip in the west and north-west. A number instead of true: by how much this place is turned to the right against the old town.
  // open: good enough for everybody. Without it only ?dev gets there, and every passage that leads there looks closed. clock: the afternoon goes on here. Without it light, train and pastry wait. dye: gives the table of materials the colours of this place, without it those of Sintra. fill: how much more light from the sky reaches the shade than in Sintra, for a place under trees.
  sintra: { n: 'Sintra', t: 'Vila Velha, Portugal', size: size(plan), make: ({ open }) => generateSintra(null, open), hills, woods, at: plan.ARRIVAL, card: plan.CARD, open: true, clock: true },
  estefania: { n: 'Estefânia', t: 'Sintra, Portugal', size: size(est), make: ({ open }) => generateEstefania(open), hills: estHills, woods: estWoods, at: est.ARRIVAL, card: est.CARD, open: true, clock: true, dye: estDye, models: estefaniaModels },
  hill: { n: 'Serra de Sintra', t: 'Trial', size: size(hill), make: hill.generateHill, hills: hill.hills, woods: hill.woods, at: hill.FOOT, card: hill.VIEW },
  castle: { n: 'Castelo dos Mouros', t: 'Serra de Sintra, Portugal', size: size(castle), make: ({ open }) => generateCastle(open), hills: castleHills, woods: castleWoods, at: castle.ARRIVAL, card: castle.CARD, open: true, dye: castleDye, fill: 5, sea: true, models: add => { townModels(add); penaFar(add); oldPalace(add, M.WHITE, M.CLOTHW); } },
  regaleira: { n: 'Quinta da Regaleira', t: 'Sintra, Portugal', size: size(reg), make: ({ open }) => generateRegaleira(open), hills: regHills, woods: regWoods, at: reg.ARRIVAL, card: reg.CARD, open: true, dye: regDye, fill: 5 },
  pena: { n: 'Palácio da Pena', t: 'Serra de Sintra, Portugal', size: size(pena), make: ({ open }) => generatePena(open), hills: penaHills, woods: penaWoods, at: pena.ARRIVAL, card: pena.CARD, open: true, dye: penaDye, fill: 5, sea: true },
  seteais: { n: 'Seteais', t: 'Sintra, Portugal', size: size(set), make: ({ open }) => generateSeteais(open), hills: setHills, woods: setWoods, at: set.ARRIVAL, card: set.CARD, open: true, dye: setDye, fill: 2, sea: .7, models: add => { townModels(add); penaFar(add); } },
  monserrate: { n: 'Parque de Monserrate', t: 'Sintra, Portugal', size: size(mon), open: true, make: ({ open }) => generateMonserrate(open), hills: monHills, woods: monWoods, at: mon.ARRIVAL, card: mon.CARD, dye: monDye, fill: 5, sea: .7 },
};
export const START = 'estefania'; // where the chapter begins, at the `at` of that place

// One street that runs on in another place: both its ends. gate: [middle x, z, direction, half the width] of the line across the street, about 7 voxels before the edge of the box, written like a gate in ENDS. far: how long one sees the street run on outside the box, 340 voxels without it. at: where somebody stands who comes in here, on the street, about 17 voxels from the gate, looking into the place.
const town = (name, ...at) => ({ in: 'sintra', gate: ENDS.find(e => e[5] === name).slice(1, 5), at });
export const PASSAGES = {
  station: [town('station', 128.5, 67, 24, 0), { in: 'estefania', far: 130, ...est.STATION }], // the street in front of the railway station, to Estefânia
  saldanha: [town('saldanha', 488, 125, 212, -.9), { in: 'castle', ...castle.SALDANHA }], // Rua Marechal Saldanha, uphill to the castle
  pedroso: [town('pedroso', 189, 94, 616, 2.7), { in: 'regaleira', ...reg.PEDROSO }], // Rua Consiglieri Pedroso, to Regaleira
  pena: [{ in: 'castle', gate: castle.ENDS.find(e => e[5] === 'pena').slice(1, 5), at: castle.PENA }, { in: 'pena', ...pena.CASTLE }], // the forest path from the castle to Pena
  seteais: [{ in: 'regaleira', ...reg.SETEAIS }, { in: 'seteais', ...set.REGALEIRA }], // Rua Barbosa du Bocage, from Regaleira to Seteais
  monserrate: [{ in: 'seteais', ...set.MONSERRATE }, { in: 'monserrate', ...mon.SETEAIS }], // the same road, from Seteais to the gate of the park of Monserrate
};
// The passages somebody may use: a developer all of them, everybody else those between two places that are open.
export const passable = dev => Object.keys(PASSAGES).filter(k => dev || PASSAGES[k].every(e => PLACES[e.in].open));
// The ways out of a place: { name, x, z, half, out: the direction that leads out, to: the next place, at: where one stands there }.
export const exits = (n, names) => names.flatMap(name => { const p = PASSAGES[name], i = p.findIndex(e => e.in === n); if (i < 0) return []; const [x, z, r, half] = p[i].gate, [W, , D] = PLACES[n].size, s = (z - D / 2) * cos(r) - (x - W / 2) * sin(r) > 0 ? 1 : -1; return [{ name, x, z, half, out: [-sin(r) * s, cos(r) * s], from: p[i].at, far: p[i].far, to: p[1 - i].in, at: p[1 - i].at }]; });
// The way out of place `n` that begins the shortest way on foot to `goal`, or undefined.
export function toward(n, goal, names) { const seen = new Set([n]); let l = exits(n, names).map(e => [e, e.to]); while (l.length) { const hit = l.find(q => q[1] === goal); if (hit) return hit[0]; const next = []; for (const [e, to] of l) { if (seen.has(to)) continue; seen.add(to); for (const q of exits(to, names)) next.push([e, q.to]); } l = next; } }
// How far somebody is past the line of a gate, seen from inside: negative before it. 99 beside the street.
export const past = (e, x, z) => { const a = x - e.x, b = z - e.z, [u, v] = e.out; return Math.abs(a * v - b * u) > e.half + 1 ? 99 : a * u + b * v; };
// Where a saved game goes on, as [place, position]. A save without a name is from the time when there was only the old town. Whoever may not enter the place any more, or whose place is gone, stands where a street leads there, or at the start.
export function berth(s, dev) {
  const n = s?.place || (s?.pos ? 'sintra' : START), P = PLACES[n], p = s?.pos, fits = P && p?.length === 4 && p.every(Number.isFinite) && P.size.every((v, i) => p[i] >= 0 && p[i] < v);
  if (P && (dev || P.open)) return [n, fits ? p : P.at]; const e = P && exits(n, Object.keys(PASSAGES)).find(e => PLACES[e.to].open); return e ? [e.to, e.at] : [START, PLACES[START].at];
}
