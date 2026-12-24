// The colours of Estefânia: those of Sintra (sintracolors.js), and on top of them what only this part of the town has. The same numbers get other colours, because the table of materials is nearly full.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as sintra, K } from './sintracolors.js';

const P = PAT;
// [name in the table, colour, how uneven, pattern]: what it is here
const HERE = [
  ['COBBLE', '#cdc5b4', .1, P.COBBLE], ['COBBLEW', '#dfd8ca', .08, P.PLAIN], ['COBBLEG', '#b3aa9b', .12, P.PLAIN], ['COBBLEB', '#a49a8a', .12, P.PLAIN], // the white pavement of every Portuguese town
  ['PATH', '#b3a594', .16, P.PLAIN], ['PATHHI', '#cbbfaf', .14, P.PLAIN], // ballast between the rails
  ['CALC', '#d8d3c8', .05, P.PLAIN], ['PAVE', '#8f8a84', .08, P.PLAIN], ['ASPHALT', '#8d8984', .06, P.ASPHALT], ['COBBLED', '#7b7773', .08, P.PLAIN], ['RAIL', '#6a5346', .08, P.PLAIN], // slabs of the street without cars, its darker edges, the roads
  ['SALMON', '#c4684a', .04, P.LIME], ['OCHRE', '#d9a348', .03, P.LIME], ['SAGE', '#c4d3e0', .03, P.LIME], ['ROSE', '#e3a7ab', .03, P.LIME], ['OLDROSE', '#e0b1aa', .03, P.LIME], ['CREAM', '#ecdcb6', .03, P.LIME],
];
// New things under numbers that nothing in this place uses: name here, name in the table, colour, how uneven, pattern.
const NEW = [
  ['TGREEN', 'AGAVE', '#2f6b4c', .14, P.PLAIN], ['TGREEN2', 'TILEGR', '#4a8a68', .12, P.PLAIN], ['VIOLET', 'ALGAE2', '#584f66', .04, P.PLAIN], ['PALEFLAG', 'ALGAE', '#cfe0b8', .04, P.PLAIN], ['BANNER', 'POSTBLUE', '#d8407f', .03, P.PLAIN],
  ['MUSA', 'OCHCOR', '#ecd595', .03, P.LIME], ['STUCCO', 'BARN', '#efece4', .04, P.LIME], ['STUCCOD', 'BAYSAND', '#cdc8bb', .06, P.PLAIN], ['LEAFGREEN', 'LICHEN', '#dfe0b8', .03, P.LIME], ['MINT', 'THATCH', '#cfe0c0', .03, P.LIME],
  ['CONC', 'YARDD', '#b9b5aa', .05, P.LIME], ['BEIGE', 'PINESAND', '#d9c9a2', .03, P.LIME], ['STRAWH', 'REED', '#e6c47c', .03, P.LIME], ['THEATRE', 'GALOCH', '#ecdca6', .03, P.LIME], ['TILEBLUE', 'COLBLUE', '#7f9cc4', .1, P.PLAIN],
];
export const E = { ...K, ...Object.fromEntries(NEW.map(([n, id]) => [n, M[id]])) };
export function dye() { sintra(); for (const [k, hex, jit, pat] of HERE) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex), jit, pat }); for (const [n, id, hex, jit, pat] of NEW) Object.assign(MATS[M[id]], { hex, rgb: hexLin(hex), jit, pat, gloss: n.startsWith('TGREEN') ? .25 : .04 }); }
