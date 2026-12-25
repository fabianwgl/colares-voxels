// The colours of Quinta da Regaleira: those of the hill with the castle (castlecolors.js), and on top of them the brown granite of the garden wall, pale gravel, green lakes and the stone of the palace, measured in photos.
import { M, MATS, PAT, hexLin } from './materials.js';
import { dye as castle, E as C } from './castlecolors.js';

const P = PAT;
const HERE = [
  ['WPOOL', '#4c7a5e', 0, P.WATER], ['CREAM', '#cbb698', .05, P.MASONRY], ['STONEF', '#a29c90', .1, P.MASONRY], ['CURB', '#9a9386', .1, P.PLAIN], ['COBBLEW', '#c4bca9', .1, P.PLAIN], ['PATH', '#b8ab8f', .08, P.PLAIN], ['PATHHI', '#c8bb9f', .08, P.PLAIN], ['ASPHALT', '#55545a', .07, P.ASPHALT], ['COBBLED', '#77716a', .14, P.COBBLE], ['PAVE', '#aca18b', .1, P.COBBLE], ['STEP', '#a79f90', .1, P.PLAIN], ['CAP', '#a8a092', .1, P.PLAIN], ['STONE', '#998670', .16, P.PLAIN], ['STONE2', '#826f5b', .16, P.PLAIN], ['MOSS', '#5f7a3e', .2, P.PLAIN], ['MORTAR', '#5b5248', .1, P.PLAIN],
];
// The same numbers as the old walls of the castle hill, with other names and colours: the stones of the garden wall, its carved top, the dark behind a window, the yellow line of the road.
export const E = { ...C, WALL1: C.CAST1, WALL2: C.CAST2, WALL3: C.CAST3, WALL4: C.CAST4, WALLHI: C.CASTHI, CARVED: C.LIME1, CARVEDD: C.LIME2, DARK: C.LIME3, KERB: C.YARDHI };
const OWN = [['YARD', '#b9aa8c', .1], ['BLANK', '#877056', .1], ['WALL1', '#957a5c', .1], ['WALL2', '#7d654c', .1], ['WALL3', '#a88c69', .1], ['WALL4', '#6d5944', .1], ['WALLHI', '#c0a47b', .08], ['CARVED', '#bfb097', .1], ['CARVEDD', '#968870', .1], ['DARK', '#2f2b27', .1], ['KERB', '#c79a3a', .06]];
// The stone of palace and chapel, under numbers that nothing else here uses: name, name in the table, colour, how uneven.
const CUT = [['STONE1', 'TILE1', '#c9c0ae', .05], ['STONE2', 'TILE2', '#b6ab98', .05], ['STONE3', 'TILE3', '#d8d0c0', .05], ['JOINT', 'TILE4', '#7d7568', .06], ['CLEAN', 'PEB1', '#ddd2bb', .04], ['CLEAN2', 'BALL1', '#c9bda4', .05], ['OLD1', 'TILE5', '#a19a8c', .08], ['OLD2', 'TILEU', '#837d73', .08], ['ROOF', 'FRAME', '#b5b0a5', .06], ['ROOF2', 'PEB2', '#a09b90', .06], ['SHUT', 'OLDROSE', '#6e452b', .06], ['SHUT2', 'SALMON', '#4f301e', .05], ['CHAPEL', 'YARD', '#c6baab', .05], ['CHAPEL2', 'BALL4', '#a99d8e', .06], ['DOOR', 'BANDR', '#8a4a26', .06], ['STATUE', 'BALL2', '#e6e1d8', .03], ['AMBER', 'SCREEN', '#c9822f', .05], ['RUBY', 'CHAPRED', '#8e2b2b', .05]];
export const R = Object.fromEntries(CUT.map(([n, id]) => [n, M[id]]));
export function dye() { castle(); for (const [k, hex, jit, pat] of HERE) Object.assign(MATS[M[k]], { hex, rgb: hexLin(hex), jit, pat }); for (const [n, id, hex, jit] of CUT) Object.assign(MATS[M[id]], { hex, rgb: hexLin(hex), jit, pat: P.PLAIN, gloss: .03, glow: n === 'AMBER' || n === 'RUBY' ? .8 : 0 }); for (const [k, hex, jit] of OWN) Object.assign(MATS[E[k]], { hex, rgb: hexLin(hex), jit, pat: P.PLAIN, gloss: .03 }); }
