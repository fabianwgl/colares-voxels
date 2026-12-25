// The colours of Seteais: those of the hill of Pena (penacolors.js), and on top of them the warm grey stone of the arch, old roof tiles, dark green doors and the agaves of green metal, measured in photos.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as pena, R as P } from './penacolors.js';

// name here, name in penacolors.js, colour, how uneven
const OWN = [['ARCH1', 'RED1', '#cdc1b4', .04], ['ARCH2', 'RED2', '#bfb3a7', .05], ['ARCH3', 'RED3', '#dbd1c6', .04], ['STREAK', 'FADE', '#857d75', .08], ['WALL1', 'YEL1', '#ece7d9', .025], ['WALL2', 'YEL2', '#e0dacb', .03], ['WALL3', 'YEL3', '#f1ecdf', .02], ['STAIN', 'YEL4', '#cdc7b8', .05], ['FRAME', 'STO1', '#a59e95', .05], ['FRAME2', 'STO2', '#978f85', .05], ['TILE1', 'FLO1', '#a9745c', .08], ['TILE2', 'FLO2', '#94604b', .08], ['TILE3', 'CRE2', '#b98a72', .08], ['CYP1', 'GOLD1', '#2b4433', .12], ['CYP2', 'GOLD2', '#1f3328', .12], ['AGAVE', 'BLU1', '#7fa0a0', .05], ['DOORS', 'GREEN', '#1f3a40', .06], ['PICTURE', 'DOOR', '#8a5c40', .08], ['PALE', 'PALE', '#efe9da', .03], ['GLASS', 'DARK', '#26303a', .06]];
export const A = Object.fromEntries(OWN.map(([n, id]) => [n, P[id]]));
export function dye() { pena(); for (const [n, , hex, jit] of OWN) Object.assign(MATS[A[n]], { hex, rgb: hexLin(hex), jit, pat: PAT.PLAIN, gloss: .03, glow: 0 }); for (const [k, hex] of [['SAND', '#cdc3ae'], ['PATHHI', '#b8ac96'], ['WPOOL', '#4f7f6d']]) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex) }); }
