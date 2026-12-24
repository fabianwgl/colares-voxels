// The colours of Estefânia: those of Sintra (sintracolors.js), and on top of them what only this part of the town has. The same numbers get other colours, because the table of materials is nearly full.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as sintra } from './sintracolors.js';

const P = PAT;
// [name in the table, colour, how uneven, pattern]: what it is here
const HERE = [
  ['COBBLE', '#cdc5b4', .1, P.COBBLE], ['COBBLEW', '#dfd8ca', .08, P.PLAIN], ['COBBLEG', '#b3aa9b', .12, P.PLAIN], ['COBBLEB', '#a49a8a', .12, P.PLAIN], // the white pavement of every Portuguese town
  ['PATH', '#b3a594', .16, P.PLAIN], ['PATHHI', '#cbbfaf', .14, P.PLAIN], // ballast between the rails
  ['CALC', '#d8d3c8', .05, P.PLAIN], ['PAVE', '#8f8a84', .08, P.PLAIN], ['ASPHALT', '#5e5c5b', .07, P.ASPHALT], // slabs of the street without cars, its darker edges, the roads
];
export function dye() { sintra(); for (const [k, hex, jit, pat] of HERE) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex), jit, pat }); }
