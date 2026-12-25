// The colours of Sintra. The table has room for 254 materials and the village needs nearly all of them, so here the same numbers get other colours:
// granite instead of limestone, old roofs, darker greens. Things that only the village has give their numbers to new things. Both worlds are never on the screen together.
import { M, MATS, PAT, hexLin } from './materials.js';

const P = PAT; export const DYES = {
  // granite, greyer than the frames in Azenhas do Mar
  FRAME: '#b6ada0', STONEF: '#a69d90', CAP: '#c0b8ab', STONE: '#857867', STONE2: '#736f63', CURB: '#a39c90', STEP: '#aea698', PLAST: '#d0cabd', MORTAR: '#5f5d53', JOINT: '#7b766c', COBBLE: '#a8a297', COBBLEG: '#8f8a82', COBBLED: '#5f5e60', COBBLEW: '#d9d1be', COBBLEB: '#8d857a', PAVE: '#cfc4ad', PEB1: '#b8b0a2', PEB2: '#7a746a',
  BOULDER1: '#7d766c', BOULDER2: '#5f5a52', BOULDER3: '#9c9486', BOULHI: '#b7ad9f', ROCKLO: '#45403a', EARTH: '#5c4e3c', PATH: '#a98d62', PATHHI: '#c0a67a',
  // roofs that have seen many winters, one in four is newer
  ROOFX: '#94614a', ROOFZ: '#94614a', OLDX: '#775f4e', OLDZ: '#775f4e', RIDGE: '#9a836c', TILE1: '#97604a', TILE2: '#80503b', TILE3: '#a87459', TILE4: '#6f5848', TILE5: '#a08e76', TILEU: '#4f3d31', MOSS: '#626c34',
  // walls
  WHITE: '#f2f0ea', CREAM: '#ecdcb6', OCHRE: '#cba252', ROSE: '#d2a498', OLDROSE: '#c98f7e', SALMON: '#a9695a', SAGE: '#bccbd3', DGREEN: '#2f4a38', DRED: '#6d2a2e', DREDD: '#4c1c20', SHUTGD: '#22382a', SHUTG: '#3f6a52',
  AZY: '#d3bb82', AZL: '#8fa9c8', AZB: '#3d5a98',
  // damp, dark green
  GRASS: '#566e2a', GRASSDRY: '#7f7c3c', LAWN: '#5d8038', BUSH1: '#27401b', BUSH2: '#3a5826', BUSH3: '#5a6c30', LEAFLO: '#1c3016', LEAFHI: '#6f8834', LEAFGO: '#94913c', UMBRELLA: '#365c2c', NORFOLK: '#264a32', TUFT: '#5f7a30', TUFTDRY: '#9a8d52', ICE1: '#3f5e27', ICE2: '#5c6b2e', ICEHI: '#64822f', ICETIP: '#7c8a3e',
};
// New things under old numbers: name here, name in the village, colour, how uneven, pattern.
export const NEW = [['PALOCH', 'GALOCH', '#cf9433', .04, P.LIME], ['GRAN1', 'HONEY', '#bdb3a4', .1, P.PLAIN], ['GRAN2', 'YARDGATE', '#9c9388', .12, P.PLAIN], ['GRAN3', 'BALL4', '#746b5f', .14, P.PLAIN], ['CONEW', 'YARD', '#e9e7e2', .03, P.LIME], ['CONEG', 'BALL2', '#b5b0a9', .05, P.PLAIN], ['AZUL1', 'COLBLUE', '#5276b4', .14, P.PLAIN], ['AZUL2', 'AGAVEHI', '#7396cc', .12, P.PLAIN], ['HALL', 'OCHCOR', '#e6cf8c', .03, P.LIME], ['STRED', 'BANDR', '#b9553a', .08, P.PLAIN], ['STSTONE', 'BALL1', '#d8d2c6', .05, P.PLAIN], ['STTILE', 'CHAPREDD', '#8f3d22', .1, P.PLAIN], ['PLASTG', 'YARDD', '#a9a69f', .05, P.LIME], ['RAIN', 'BALL3', '#d2cec3', .06, P.PLAIN], ['TILEG', 'AGAVE', '#7fa9a2', .16, P.PLAIN], ['TILEB', 'AGAVELO', '#5b6f9c', .16, P.PLAIN], ['TRAINR', 'CHAPRED', '#d8202e', .02, P.PLAIN], ['ROSESTONE', 'AGFLOW', '#c9b3a2', .1, P.PLAIN]];
export const K = Object.fromEntries(NEW.map(([n, id]) => [n, M[id]]));
const BASE = MATS.map(m => ({ ...m })); // a place may change more than these, so each one begins with the table of the village
// Fill the shared table with these colours. Called where Sintra is built, and once more in the page when it comes on the screen.
export function dye() { MATS.forEach((m, i) => Object.assign(m, { day: 0, foot: '' }, BASE[i])); for (const [k, hex] of Object.entries(DYES)) { const m = MATS[M[k]]; m.hex = hex; m.rgb = hexLin(hex); } for (const [, id, hex, jit, pat] of NEW) Object.assign(MATS[M[id]], { hex, rgb: hexLin(hex), jit, pat, gloss: .04 }); }
