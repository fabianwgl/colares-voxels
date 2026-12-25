// The colours of Estefânia: those of Sintra (sintracolors.js), and on top of them what only this part of the town has. The same numbers get other colours, because the table of materials is nearly full.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as sintra, K, DYES, NEW as OLD } from './sintracolors.js';

const P = PAT;
// [name in the table, colour, how uneven, pattern]: what it is here
const HERE = [
  ['COBBLE', '#aaa08f', .1, P.COBBLE], ['COBBLEW', '#bdb4a3', .08, P.PLAIN], ['COBBLEG', '#968d7e', .12, P.PLAIN], ['COBBLEB', '#8a8071', .12, P.PLAIN], // the white pavement of every Portuguese town
  ['BALLAST', '#8d8579', .16, P.PLAIN], ['PATH', '#988f81', .16, P.PLAIN], ['PATHHI', '#aca394', .14, P.PLAIN], // ballast between the rails
  ['JOINT', '#8d8475', .1, P.PLAIN], ['CALC', '#a59f93', .05, P.PLAIN], ['PAVE', '#79736b', .08, P.PLAIN], ['ASPHALT', '#6f6b67', .06, P.ROAD], ['COBBLED', '#625f5b', .08, P.ROAD], ['RAIL', '#6a5346', .08, P.PLAIN], // slabs of the street without cars, its darker edges, the roads
  ['SALMON', '#c4684a', .04, P.LIME], ['OCHRE', '#cd973e', .03, P.LIME], ['SAGE', '#afc0cf', .03, P.LIME], ['ROSE', '#d6989c', .03, P.LIME], ['OLDROSE', '#d3a29b', .03, P.LIME], ['CREAM', '#ddcba2', .03, P.LIME], ['WHITE', '#dedad0', .04, P.LIME],
];
// New things under numbers that nothing in this place uses: name here, name in the table, colour, how uneven, pattern.
const NEW = [
  ['TGREEN', 'AGAVE', '#2f6b4c', .14, P.PLAIN], ['TGREEN2', 'TILEGR', '#4a8a68', .12, P.PLAIN], ['VIOLET', 'ALGAE2', '#584f66', .04, P.PLAIN], ['PALEFLAG', 'ALGAE', '#cfe0b8', .04, P.PLAIN], ['BANNER', 'POSTBLUE', '#d8407f', .03, P.PLAIN],
  ['MUSA', 'OCHCOR', '#dcc27c', .03, P.LIME], ['STUCCO', 'BARN', '#dbd5c8', .05, P.LIME], ['STUCCOD', 'BAYSAND', '#b6af9f', .07, P.PLAIN], ['LEAFGREEN', 'LICHEN', '#cfd0a2', .03, P.LIME], ['MINT', 'FLATS', '#b9cfa9', .03, P.LIME],
  ['CONC', 'YARDD', '#a8a398', .05, P.LIME], ['BEIGE', 'PINESAND', '#cab98f', .03, P.LIME], ['STRAWH', 'REED', '#d8b46b', .03, P.LIME], ['THEATRE', 'GALOCH', '#dcc78a', .03, P.LIME], ['TILEBLUE', 'COLBLUE', '#7f9cc4', .1, P.PLAIN],
  ['SLAB1', 'FSTONE1', '#a29b8f', .05, P.PLAIN], ['SLAB2', 'FSTONE2', '#aea799', .05, P.PLAIN], ['SLAB3', 'FSTONE3', '#958e82', .06, P.PLAIN], ['BASALT', 'BANK2', '#454542', .1, P.PLAIN], ['BASALTHI', 'BANK1', '#5a5955', .1, P.PLAIN], // slabs of the street, black stones of the garden
  ['COOL1', 'BALL2', '#a9aaa6', .07, P.PLAIN], ['COOL2', 'TIMBERD', '#8f918f', .08, P.PLAIN], ['BRONZE', 'TIMBER', '#3f3833', .06, P.PLAIN], ['BRONZEHI', 'BALCB', '#6a625a', .06, P.PLAIN], // the bust on the square and its stone
  ['FARWHITE', 'YARD', '#f4f0e6', .02, P.PLAIN], ['FARWALL', 'BALL3', '#f4f0e6', .03, P.PLAIN], // the palace far away in the old town
];
const FAR = { FARWHITE: [3.2, 2.3, 1.6], FARWALL: [1.6, 1.35, 1.08] }; // it stands against the sun, 120 m away, and blue air lies before it. In the photos it is white all the same, so its colour is brighter than white and a little warm
export const E = { ...K, ...Object.fromEntries(NEW.map(([n, id]) => [n, M[id]])) };
// Every number that has another colour here than in the village, as [number, colour, pattern].
export const DYED = [...new Map([...Object.entries(DYES).map(([k, h]) => [M[k], [h, MATS[M[k]].pat]]), ...OLD.map(([, k, h, , p]) => [M[k], [h, p]]), ...HERE.map(([k, h, , p]) => [M[k], [h, p]]), ...NEW.map(([, k, h, , p]) => [M[k], [h, p]])])].map(([id, q]) => [id, ...q]);
export function dye() { sintra(); for (const [k, hex, jit, pat] of HERE) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex), jit, pat }); for (const [n, id, hex, jit, pat] of NEW) Object.assign(MATS[M[id]], { hex, rgb: hexLin(hex), jit, pat, gloss: n.startsWith('TGREEN') ? .25 : .04 }); for (const n in FAR) MATS[E[n]].rgb = FAR[n]; }
