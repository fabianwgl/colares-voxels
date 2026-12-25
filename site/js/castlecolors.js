// The colours of the hill with the castle: those of Sintra (sintracolors.js), and on top of them what only the forest and the old walls have. The same numbers get other colours, because the table of materials is nearly full.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as sintra, K } from './sintracolors.js';

const P = PAT;
// [name in the table, colour, how uneven, pattern]: what it is here
const HERE = [
  ['PAVE', '#bcb19b', .1, P.COBBLE],   ['EARTH', '#6b5440', .2, P.PLAIN], ['MOSS', '#5a6932', .2, P.PLAIN], ['MORTAR', '#857b6b', .1, P.PLAIN], ['PATH', '#8f806a', .08, P.PLAIN], ['PATHHI', '#9d8f79', .08, P.PLAIN], ['LEAFLO', '#3a5f28', .24, P.LEAF], ['BUSH1', '#4c7830', .28, P.LEAF], ['BUSH2', '#5f8a3a', .28, P.LEAF], ['BUSH3', '#76873d', .26, P.LEAF], ['LEAFHI', '#88a544', .2, P.LEAF], ['ICE1', '#5d8636', .24, P.LEAF], ['ICEHI', '#86a644', .2, P.LEAF], ['DRED', '#742c25', .06, P.PLAIN], ['DREDD', '#4d1b16', .05, P.PLAIN], ['BOULDER1', '#857e73', .14, P.ROCK], ['BOULDER3', '#a39b8d', .14, P.ROCK], ['BOULHI', '#b7ad9f', .1, P.PLAIN], ['WETROCK', '#6a6550', .16, P.ROCK], // leaves on the ground, moss as in the photos, paler granite
];
// New things under numbers that nothing in this place uses: name here, name in the table, colour, how uneven, pattern.
const NEW = [
  ['MOSSHI', 'ALGAE', '#7a8a44', .14, P.PLAIN], ['WETMOSS', 'ALGAE2', '#5e6b30', .16, P.PLAIN], ['LITTER', 'FALLEN2', '#74503a', .2, P.PLAIN],
  ['CAST1', 'BALLAST', '#a3947c', .1, P.PLAIN], ['CAST2', 'FSTONE1', '#94897a', .1, P.PLAIN], ['CAST3', 'FSTONE3', '#b3a68f', .1, P.PLAIN], ['CAST4', 'FSTONE2', '#8a7f6e', .1, P.PLAIN], ['CASTHI', 'PLANE1', '#d2c9b6', .08, P.PLAIN], // the five tones of every old wall on the hill
  ['YARD', 'OCHRE', '#80644a', .08, P.PLAIN], ['YARDHI', 'OCHRED', '#937758', .08, P.PLAIN], // the trodden earth beside the church
  ['MARIA', 'OCHCOR', '#dfbd78', .03, P.LIME], ['MARIALO', 'FLATSD', '#bd9a59', .05, P.LIME], ['BLANK', 'CHAPGREY', '#a5a29a', .06, P.LIME], ['BLANKLO', 'CONCRETE', '#7f7c74', .08, P.LIME],
  ['LIME1', 'BARN', '#bcbec2', .06, P.PLAIN], ['LIME2', 'BAYSAND', '#9c9ea2', .08, P.PLAIN], ['LIME3', 'PINESAND', '#5d594f', .12, P.PLAIN], ['STAIN', 'REED', '#5f5939', .12, P.PLAIN], ['SOOT', 'CHAPREDD', '#45422f', .16, P.PLAIN], ['LICHO', 'FLATS', '#948b72', .1, P.PLAIN], ['BLANKDK', 'TIMBERD', '#74716a', .1, P.PLAIN], ['BELL', 'POSTBLUE', '#4c5f55', .05, P.PLAIN], ['OLDGREEN', 'TILEGR', '#64836c', .1, P.PLAIN], // stone of the church, black runs of rain, orange lichen, the bell, a green gate that nobody paints
];
export const E = { ...K, ...Object.fromEntries(NEW.map(([n, id]) => [n, M[id]])) };
export function dye() { sintra(); for (const [k, hex, jit, pat] of HERE) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex), jit, pat }); for (const [, id, hex, jit, pat] of NEW) Object.assign(MATS[M[id]], { hex, rgb: hexLin(hex), jit, pat, gloss: .03 }); }
