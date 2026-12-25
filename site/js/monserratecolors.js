// The colours of Monserrate: those of the hill of Pena (penacolors.js), and on top of them golden rubble, pink frames, dark red domes, orange tiles, the grey arcade, the ruin and its roots, measured in photos.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as pena, R as P } from './penacolors.js';

// name here, name in penacolors.js, colour, how uneven
const OWN = [['RUB1', 'YEL1', '#b28e67', .07], ['RUB2', 'YEL2', '#9d7a56', .07], ['RUB3', 'YEL3', '#c4a27b', .06], ['RUB4', 'YEL4', '#8a6b4b', .08], ['PINK1', 'CRE1', '#d99a72', .04], ['PINK2', 'CRE2', '#bd7d56', .05], ['PINK3', 'CRE3', '#e5b08c', .03],
  ['DOME1', 'RED1', '#a8404a', .05], ['DOME2', 'RED2', '#92343f', .05], ['DOME3', 'RED3', '#bb535c', .05], ['WHITE', 'PALE', '#f0e6da', .03], ['TILE1', 'FLO1', '#cf7459', .07], ['TILE2', 'FLO2', '#ba6048', .07], ['TILE3', 'GOLD1', '#dd8d70', .06],
  ['GREY1', 'STO1', '#9d978b', .05], ['GREY2', 'STO2', '#7f7a70', .06], ['GREY3', 'STO3', '#b0aa9d', .04], ['RUIN1', 'VIO1', '#726d66', .07], ['RUIN2', 'VIO2', '#575450', .08], ['RUIN3', 'VIO3', '#878179', .06], ['ROOT1', 'JOI', '#7d766e', .08], ['ROOT2', 'RIB', '#5d5750', .08],
  ['INDIA1', 'FADE', '#a5694f', .08], ['INDIA2', 'GOLD2', '#c3a48c', .08], ['DOORS', 'DOOR', '#6b3a2a', .06], ['GLASS', 'DARK', '#26282f', .05], ['CACTUS', 'BLU1', '#6f8f5c', .08], ['AGAVE', 'BLU2', '#8fae9a', .06], ['BLOOM', 'GOLD3', '#d8b83f', .08], ['LILY', 'GREEN2', '#5f8f3c', .08], ['MAUVE', 'DOM1', '#a884ac', .08]];
export const Q = Object.fromEntries(OWN.map(([n, id]) => [n, P[id]]));
export function dye() { pena(); for (const [n, , hex, jit] of OWN) Object.assign(MATS[Q[n]], { hex, rgb: hexLin(hex), jit, pat: PAT.PLAIN, gloss: .03, glow: 0 }); for (const [k, hex] of [['SAND', '#cbb78f'], ['PATHHI', '#bba67e'], ['LAWN', '#7f9a45'], ['WPOOL', '#4f7f6d']]) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex) }); }
