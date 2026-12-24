// The colours of the hill with the castle: those of Sintra (sintracolors.js), and on top of them what only the forest and the old walls have. The same numbers get other colours, because the table of materials is nearly full.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as sintra, K } from './sintracolors.js';

const P = PAT;
// [name in the table, colour, how uneven, pattern]: what it is here
const HERE = [
  ['EARTH', '#5b4632', .2, P.PLAIN], ['MOSS', '#4d5a2c', .2, P.PLAIN], ['MORTAR', '#857b6b', .1, P.PLAIN], ['PATH', '#a38560', .1, P.PLAIN], ['PATHHI', '#b39670', .1, P.PLAIN], ['BOULDER1', '#857e73', .14, P.ROCK], ['BOULDER3', '#a39b8d', .14, P.ROCK], ['BOULHI', '#b7ad9f', .1, P.PLAIN], // leaves on the ground, moss as in the photos, paler granite
];
// New things under numbers that nothing in this place uses: name here, name in the table, colour, how uneven, pattern.
const NEW = [
  ['MOSSHI', 'ALGAE', '#6d7a3c', .14, P.PLAIN], ['LITTER', 'FALLEN2', '#7a4636', .2, P.PLAIN],
  ['CAST1', 'BALLAST', '#a3947c', .1, P.PLAIN], ['CAST2', 'FSTONE1', '#94897a', .1, P.PLAIN], ['CAST3', 'FSTONE3', '#b3a68f', .1, P.PLAIN], ['CAST4', 'FSTONE2', '#8a7f6e', .1, P.PLAIN], ['CASTHI', 'PLANE1', '#d2c9b6', .08, P.PLAIN], // the five tones of every old wall on the hill
  ['MARIA', 'OCHCOR', '#dcbf80', .03, P.LIME], ['MARIALO', 'FLATSD', '#b79a5c', .06, P.LIME], ['BLANK', 'CHAPGREY', '#a5a29a', .06, P.LIME], ['BLANKLO', 'CONCRETE', '#7f7c74', .08, P.LIME],
  ['LIME1', 'BARN', '#bcbec2', .06, P.PLAIN], ['LIME2', 'BAYSAND', '#9c9ea2', .08, P.PLAIN], ['LIME3', 'PINESAND', '#5d594f', .12, P.PLAIN], ['STAIN', 'REED', '#6d6245', .14, P.PLAIN], ['LICHO', 'FLATS', '#948b72', .1, P.PLAIN], ['BLANKDK', 'TIMBERD', '#74716a', .1, P.PLAIN], ['BELL', 'POSTBLUE', '#4c5f55', .05, P.PLAIN], ['OLDGREEN', 'TILEGR', '#64836c', .1, P.PLAIN], // stone of the church, black runs of rain, orange lichen, the bell, a green gate that nobody paints
];
export const E = { ...K, ...Object.fromEntries(NEW.map(([n, id]) => [n, M[id]])) };
export function dye() { sintra(); for (const [k, hex, jit, pat] of HERE) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex), jit, pat }); for (const [, id, hex, jit, pat] of NEW) Object.assign(MATS[M[id]], { hex, rgb: hexLin(hex), jit, pat, gloss: .03 }); }
