// Material table. One id per voxel; colour jitter and patterns are drawn in the fragment shader.
// Fields: name, sRGB hex, jitter 0-1, pattern, gloss 0-1, night glow 0-1, collision ('s' solid, 'p' passable, 'w' water)
export const PAT = { PLAIN: 0, ROCK: 1, TILE: 2, COBBLE: 3, MASONRY: 4, GRASS: 5, SAND: 6, PLANK: 7, GLASS: 8, LEAF: 9, LIME: 10, ASPHALT: 11, GLOW: 12, WATER: 13, WET: 14, THATCH: 15, CALC: 16, CLOUD: 17, ROAD: 18 }; // ROAD: asphalt whose small steps on a slope are not to be seen
const P = PAT;
const list = [
  ['AIR', '#000000', 0, 0, 0, 0, 'p'],
  // land
  ['ROCK1', '#c9b48c', .16, P.ROCK, .05, 0, 's'], ['ROCK2', '#af936a', .18, P.ROCK, .05, 0, 's'],
  ['ROCK3', '#8f7a5b', .18, P.ROCK, .05, 0, 's'], ['ROCK4', '#66584a', .2, P.ROCK, .05, 0, 's'],
  ['BOULDER1', '#857158', .16, P.ROCK, .08, 0, 's'], ['BOULDER2', '#675b4f', .16, P.ROCK, .1, 0, 's'],
  ['BOULDER3', '#a39175', .16, P.ROCK, .06, 0, 's'], ['WETROCK', '#443c33', .2, P.WET, .55, 0, 's'],
  ['ALGAE', '#5f7f22', .3, P.WET, .35, 0, 's'], ['ALGAE2', '#3e5a1e', .3, P.WET, .4, 0, 's'],
  ['SAND', '#dcbc85', .07, P.SAND, .02, 0, 's'], ['SANDWET', '#a98558', .07, P.SAND, .5, 0, 's'],
  ['EARTH', '#a47a49', .14, P.PLAIN, 0, 0, 's'], ['PATH', '#c7a26a', .13, P.SAND, 0, 0, 's'],
  ['GRASS', '#64802f', .2, P.GRASS, 0, 0, 's'], ['GRASSDRY', '#9c9047', .2, P.GRASS, 0, 0, 's'],
  ['LAWN', '#6c9445', .12, P.GRASS, 0, 0, 's'],
  ['ICE1', '#4b6c2a', .24, P.LEAF, .12, 0, 's'], ['ICE2', '#97513a', .26, P.LEAF, .12, 0, 's'],
  ['TUFT', '#6f8a35', .3, P.LEAF, 0, 0, 'p'], ['TUFTDRY', '#c0ab62', .25, P.LEAF, 0, 0, 'p'],
  ['FPINK', '#e0588f', .16, P.PLAIN, 0, 0, 'p'], ['FYELLOW', '#f2d046', .12, P.PLAIN, 0, 0, 'p'],
  ['FWHITE', '#fbf6ea', .06, P.PLAIN, 0, 0, 'p'], ['FRED', '#d8352f', .16, P.PLAIN, 0, 0, 'p'],
  ['BUSH1', '#30531f', .3, P.LEAF, 0, 0, 'p'], ['BUSH2', '#42662a', .3, P.LEAF, 0, 0, 'p'],
  ['BUSH3', '#677a38', .28, P.LEAF, 0, 0, 'p'], ['NORFOLK', '#2c5136', .26, P.LEAF, 0, 0, 'p'],
  ['UMBRELLA', '#3f6b32', .28, P.LEAF, 0, 0, 'p'], ['PALM', '#5b8436', .24, P.LEAF, .1, 0, 'p'],
  ['TRUNK', '#6e4f35', .16, P.PLAIN, 0, 0, 's'], ['PALMTRUNK', '#8b6b47', .2, P.PLAIN, 0, 0, 's'],
  ['BOUGAIN', '#c23a80', .2, P.LEAF, 0, 0, 'p'], ['AGAVE', '#5f8068', .14, P.PLAIN, .1, 0, 's'],
  ['CANE', '#8f8b58', .2, P.LEAF, 0, 0, 'p'], ['VINE', '#4d7a26', .26, P.LEAF, 0, 0, 'p'],
  // masonry and streets
  ['STONE', '#a48a63', .24, P.MASONRY, .03, 0, 's'], ['STONE2', '#8b7860', .24, P.MASONRY, .03, 0, 's'],
  ['CAP', '#bfae8d', .1, P.PLAIN, .03, 0, 's'], ['COBBLE', '#d6cfc0', .14, P.COBBLE, .08, 0, 's'],
  ['COBBLED', '#6f6d6b', .14, P.COBBLE, .1, 0, 's'], ['ASPHALT', '#6d6a68', .07, P.ASPHALT, .06, 0, 's'],
  ['LINE', '#e9e5da', .06, P.PLAIN, .05, 0, 's'], ['PAVE', '#c2ad8b', .1, P.COBBLE, .06, 0, 's'],
  ['STEP', '#cdbd9f', .1, P.PLAIN, .04, 0, 's'], ['CURB', '#b5a88f', .08, P.PLAIN, .03, 0, 's'],
  // houses
  ['WHITE', '#f6f2e9', .022, P.LIME, .04, 0, 's'], ['CREAM', '#f1dfb4', .03, P.LIME, .04, 0, 's'],
  ['OCHRE', '#e6b657', .04, P.LIME, .04, 0, 's'], ['ROSE', '#eab7a0', .04, P.LIME, .04, 0, 's'],
  ['BLUE', '#1f55b8', .06, P.PLAIN, .1, 0, 's'], ['FRAME', '#b9ac98', .08, P.PLAIN, .03, 0, 's'],
  ['ROOFX', '#c45a36', .2, P.TILE, .05, 0, 's'], ['ROOFZ', '#c45a36', .2, P.TILE, .05, 0, 's'],
  ['OLDX', '#a55b42', .26, P.TILE, .04, 0, 's'], ['OLDZ', '#a55b42', .26, P.TILE, .04, 0, 's'],
  ['RIDGE', '#cf8a66', .1, P.PLAIN, .04, 0, 's'], ['EAVE', '#f3e6cf', .05, P.PLAIN, .04, 0, 's'],
  ['GLASS', '#27435a', .1, P.GLASS, .95, 0, 's'], ['GLASSLIT', '#2b4860', .1, P.GLASS, .95, 1, 's'],
  ['MULLION', '#fbf9f3', .02, P.PLAIN, .08, 0, 's'], ['DBLUE', '#2a5db0', .06, P.PLANK, .12, 0, 's'],
  ['DGREEN', '#2f6b4f', .06, P.PLANK, .12, 0, 's'], ['DRED', '#9c3527', .06, P.PLANK, .12, 0, 's'],
  ['DWOOD', '#745338', .1, P.PLANK, .08, 0, 's'], ['SHUT', '#3b86d1', .05, P.PLANK, .1, 0, 's'],
  ['SHUTG', '#3a7a5a', .05, P.PLANK, .1, 0, 's'], ['IRON', '#2c3035', .06, P.PLAIN, .3, 0, 's'],
  ['WOOD', '#987855', .14, P.PLANK, .06, 0, 's'], ['WOODD', '#664c37', .14, P.PLANK, .06, 0, 's'],
  ['THATCH', '#9a8358', .26, P.THATCH, 0, 0, 's'], ['DECK', '#b19271', .1, P.PLANK, .06, 0, 's'],
  ['TERRA', '#c4683f', .1, P.PLAIN, .06, 0, 's'], ['TILEP', '#7fd0e6', .08, P.COBBLE, .3, 0, 's'],
  ['AZW', '#f7f8f8', .02, P.PLAIN, .6, 0, 's'], ['AZB', '#2456b4', .1, P.PLAIN, .6, 0, 's'],
  ['AZL', '#7fa6de', .1, P.PLAIN, .6, 0, 's'], ['AZY', '#efb93c', .06, P.PLAIN, .6, 0, 's'],
  ['LAMP', '#fff1cf', .0, P.GLOW, .1, 1, 's'], ['CLOTHR', '#d9493a', .05, P.PLAIN, 0, 0, 's'],
  ['CLOTHW', '#f7f1e3', .03, P.PLAIN, 0, 0, 's'], ['CLOTHB', '#4a83b8', .05, P.PLAIN, 0, 0, 's'],
  ['CLOTHY', '#f0c04a', .05, P.PLAIN, 0, 0, 's'], ['CONCRETE', '#cbb48e', .08, P.LIME, .08, 0, 's'],
  ['STONEF', '#c8b594', .2, P.MASONRY, .04, 0, 's'], ['SLATE', '#5a5f63', .12, P.PLAIN, .1, 0, 's'],
  // characters, animals and small props
  ['CALC', '#e9e3d6', .07, P.CALC, .1, 0, 's'], ['SKIN', '#e2a27a', .03, 0, 0, 0, 's'], ['CHEEK', '#dc8465', .03, 0, 0, 0, 's'],
  ['HAIR', '#3a2519', .1, 0, 0, 0, 's'], ['EYE', '#1d1a20', 0, 0, .5, 0, 's'], ['STRAW', '#e5c274', .1, 0, 0, 0, 's'],
  ['NAVY', '#27406e', .05, 0, 0, 0, 's'], ['SHORTS', '#c9583a', .05, 0, 0, 0, 's'], ['LEATHER', '#8a5a34', .08, 0, .1, 0, 's'],
  ['FUR1', '#c98d4e', .08, 0, 0, 0, 's'], ['FUR2', '#fbf1df', .04, 0, 0, 0, 's'], ['GREY', '#9aa3ab', .05, 0, 0, 0, 's'],
  ['BEAK', '#f0a92c', .03, 0, 0, 0, 's'], ['CATG', '#6c6a70', .1, 0, 0, 0, 's'], ['CATO', '#d98a3d', .1, 0, 0, 0, 's'],
  ['TEAL', '#2f8f8a', .05, 0, 0, 0, 's'], ['PLUM', '#7b4a78', .05, 0, 0, 0, 's'], ['SKIN2', '#b97950', .03, 0, 0, 0, 's'],
  ['HAIRG', '#cfc9c2', .06, 0, 0, 0, 's'], ['CLOUD', '#ffffff', 0, P.CLOUD, 0, 0, 's'], ['FOAM', '#ffffff', .03, 0, 0, 0, 's'],
  ['SMOKE', '#d8d3cc', .04, 0, 0, 0, 's'], ['GOLD', '#ffcf55', .02, 0, .6, .5, 's'],
  // small-voxel colours: joints, weathering, single roof tiles, leaf light and shade, pebbles
  ['MORTAR', '#8c7a60', .12, P.PLAIN, 0, 0, 's'], ['JOINT', '#8e8576', .12, P.PLAIN, 0, 0, 's'], ['COBBLEG', '#b7b0a4', .12, P.PLAIN, .08, 0, 's'], ['COBBLEW', '#e6e0d4', .08, P.PLAIN, .08, 0, 's'], ['COBBLEB', '#c9b79c', .1, P.PLAIN, .06, 0, 's'],
  ['PLAST', '#d8c9ad', .09, P.PLAIN, 0, 0, 's'], ['BRICK', '#b0664a', .16, P.PLAIN, 0, 0, 's'], ['MOSS', '#76833c', .22, P.PLAIN, 0, 0, 's'], ['LICHEN', '#c3bd98', .12, P.PLAIN, 0, 0, 's'],
  ['TILE1', '#c8603a', .1, P.PLAIN, .05, 0, 's'], ['TILE2', '#b44e2d', .1, P.PLAIN, .05, 0, 's'], ['TILE3', '#d97f56', .1, P.PLAIN, .05, 0, 's'], ['TILE4', '#8f4832', .12, P.PLAIN, .04, 0, 's'], ['TILE5', '#cda27c', .12, P.PLAIN, .02, 0, 's'], ['TILEU', '#7c4030', .1, P.PLAIN, 0, 0, 's'],
  ['LEAFLO', '#1f3a18', .24, P.LEAF, 0, 0, 'p'], ['LEAFHI', '#7d9a38', .2, P.LEAF, 0, 0, 'p'], ['LEAFGO', '#a5a440', .2, P.LEAF, 0, 0, 'p'], ['PINEHI', '#4f7a4a', .22, P.LEAF, 0, 0, 'p'], ['BOUGHI', '#e2559b', .16, P.LEAF, 0, 0, 'p'],
  ['ICEHI', '#74953a', .2, P.LEAF, .1, 0, 's'], ['ICETIP', '#bb5a40', .2, P.LEAF, .1, 0, 's'], ['STEM', '#5f7a36', .16, P.PLAIN, 0, 0, 'p'], ['FLILAC', '#9a76cf', .14, P.PLAIN, 0, 0, 'p'],
  ['PEB1', '#dcd2be', .1, P.PLAIN, .03, 0, 's'], ['PEB2', '#8b8272', .14, P.PLAIN, .03, 0, 's'], ['PATHHI', '#d9bb86', .1, P.PLAIN, 0, 0, 's'], ['BARN', '#cfc9b8', .1, P.PLAIN, .05, 0, 's'],
  ['CURTAIN', '#e8e3d8', .04, P.GLASS, .6, .55, 's'], ['ZINC', '#a4adb0', .06, P.PLAIN, .3, 0, 's'], ['BRASS', '#d8a93e', .04, P.PLAIN, .6, 0, 's'], ['SHUTD', '#2a66a8', .05, P.PLAIN, .08, 0, 's'], ['SHUTGD', '#2a5d44', .05, P.PLAIN, .08, 0, 's'], ['DREDD', '#742518', .05, P.PLAIN, .08, 0, 's'],
  ['SKIND', '#cb8259', .02, 0, 0, 0, 's'], ['SKIN2D', '#95593a', .02, 0, 0, 0, 's'], ['LIP', '#a8493a', .02, 0, 0, 0, 's'], ['HAIR2', '#5d3c27', .06, 0, .05, 0, 's'], ['STRAWL', '#f0d592', .06, 0, 0, 0, 's'], ['STRAWD', '#c79a4c', .08, 0, 0, 0, 's'], ['CLOTHRD', '#a93226', .04, 0, 0, 0, 's'], ['SHORTSD', '#a54328', .04, 0, 0, 0, 's'], ['LEATHERD', '#6b4022', .08, 0, .12, 0, 's'], ['NAVYD', '#1b2e52', .04, 0, 0, 0, 's'],
  ['TRAMR', '#b3211f', .03, 0, .35, 0, 's'], ['TRAMRD', '#7d1614', .04, 0, .2, 0, 's'], ['TRAMC', '#f3e6c4', .025, 0, .25, 0, 's'], ['TRAMW', '#5c2a20', .07, 0, .15, 0, 's'], ['RAIL', '#a9adb1', .05, 0, .6, 0, 's'],
  ['ROCKHI', '#ddcfb0', .1, P.PLAIN, .04, 0, 's'], ['REED', '#a58f5e', .16, P.PLAIN, 0, 0, 's'], ['AGAVEHI', '#a3b48c', .1, P.PLAIN, .05, 0, 's'], ['AGAVELO', '#3f5c4a', .12, P.PLAIN, .05, 0, 's'], ['AGFLOW', '#c9b23f', .15, P.PLAIN, 0, 0, 's'], ['ROCKLO', '#4a3f35', .16, P.PLAIN, .02, 0, 's'], ['BOULHI', '#beb098', .12, P.PLAIN, .06, 0, 's'], ['SAGE', '#a8bfa2', .04, P.LIME, .04, 0, 's'],
  ['WOOL', '#eadfc8', .05, 0, 0, 0, 's'], ['WOOLD', '#cbbb98', .05, 0, 0, 0, 's'], ['DENIM', '#44608a', .08, 0, 0, 0, 's'], ['TEALD', '#1f6b69', .04, 0, 0, 0, 's'], ['PLUMD', '#5d365b', .04, 0, 0, 0, 's'], ['OCHRED', '#dba238', .04, 0, 0, 0, 's'], ['FUR1D', '#a86f35', .08, 0, 0, 0, 's'], ['CATGD', '#4b4a52', .08, 0, 0, 0, 's'], ['CATOD', '#b5661f', .08, 0, 0, 0, 's'], ['EYEG', '#b9cf4a', .02, 0, .5, 0, 's'], ['GREYL', '#b4bcc2', .04, 0, 0, 0, 's'],
  // along the line to Sintra: plane trees, field stone, ballast, masts, and the colours of the places on the way
  ['PLANE1', '#cbbf9f', .1, P.PLAIN, 0, 0, 's'], ['PLANE2', '#a99c7c', .1, P.PLAIN, 0, 0, 's'], ['PLANE3', '#7f7a5e', .1, P.PLAIN, 0, 0, 's'], ['PLEAF1', '#5f8a2c', .22, P.LEAF, 0, 0, 'p'], ['PLEAF2', '#84a83a', .2, P.LEAF, 0, 0, 'p'], ['PLEAF3', '#3f6424', .24, P.LEAF, 0, 0, 'p'], ['PLEAFY', '#d9b83a', .16, P.PLAIN, 0, 0, 'p'], ['FALLEN', '#b5642c', .2, P.PLAIN, 0, 0, 's'], ['FALLEN2', '#8a4a24', .2, P.PLAIN, 0, 0, 's'],
  ['FSTONE1', '#ad9d89', .12, P.PLAIN, .02, 0, 's'], ['FSTONE2', '#8b7c69', .12, P.PLAIN, .02, 0, 's'], ['FSTONE3', '#c4b59c', .1, P.PLAIN, .02, 0, 's'], ['HONEY', '#bda27a', .12, P.PLAIN, .02, 0, 's'], ['BALL1', '#d9c7b4', .08, P.PLAIN, 0, 0, 's'], ['BALL2', '#c4a893', .1, P.PLAIN, 0, 0, 's'], ['BALL3', '#a58c7c', .1, P.PLAIN, 0, 0, 's'], ['BALL4', '#6d5c52', .12, P.PLAIN, 0, 0, 's'], ['BALLAST', '#c0aa98', .16, P.PLAIN, 0, 0, 's'],
  ['MASTG', '#8d959a', .04, P.PLAIN, .3, 0, 's'], ['POLEW', '#8a6a50', .12, P.PLANK, 0, 0, 's'], ['NEEDLE', '#8a6a45', .2, P.PLAIN, 0, 0, 's'], ['PINESAND', '#c3a474', .12, P.SAND, 0, 0, 's'], ['BANK1', '#7a5b43', .16, P.PLAIN, 0, 0, 's'], ['BANK2', '#5a4434', .18, P.PLAIN, 0, 0, 's'], ['WOODFLOOR', '#4a5a2c', .22, P.GRASS, 0, 0, 's'], ['MEADOW', '#7d9a3a', .18, P.GRASS, 0, 0, 's'], ['FERN', '#4f8430', .2, P.LEAF, 0, 0, 'p'], ['FERNHI', '#86b040', .18, P.LEAF, 0, 0, 'p'], ['POND', '#2c4238', .08, P.PLAIN, .85, 0, 's'],
  ['CHAPRED', '#8c1c2c', .04, P.PLANK, .15, 0, 's'], ['CHAPREDD', '#64131f', .04, P.PLAIN, .1, 0, 's'], ['CHAPGREY', '#7d7c7a', .05, P.LIME, .03, 0, 's'], ['POSTBLUE', '#2f6fd0', .04, P.PLAIN, .1, 0, 's'], ['BANDR', '#a8503c', .06, P.PLAIN, .03, 0, 's'], ['KERBY', '#e8c12c', .05, P.PLAIN, .05, 0, 's'], ['KERBK', '#2a2a2c', .08, P.PLAIN, .05, 0, 's'], ['BAYSAND', '#dcc79a', .07, P.SAND, .02, 0, 's'],
  ['YARD', '#e6d9b4', .04, P.LIME, .03, 0, 's'], ['YARDD', '#bfb18e', .06, P.LIME, .02, 0, 's'], ['YARDGATE', '#5a2230', .05, P.PLANK, .1, 0, 's'], ['OCHCOR', '#c9a04e', .04, P.LIME, .03, 0, 's'], ['OLDROSE', '#c98a80', .05, P.LIME, .03, 0, 's'], ['SALMON', '#ad7b62', .05, P.LIME, .03, 0, 's'], ['COLBLUE', '#2b4f8f', .05, P.PLAIN, .05, 0, 's'], ['GALOCH', '#dba63f', .04, P.LIME, .03, 0, 's'], ['TIMBER', '#b07a45', .12, P.PLAIN, .04, 0, 's'], ['TIMBERD', '#8a5c32', .12, P.PLAIN, .04, 0, 's'], ['TILEGR', '#5d8f58', .08, P.PLAIN, .55, 0, 's'], ['FLATS', '#b9623f', .05, P.LIME, .03, 0, 's'], ['FLATSD', '#94492d', .06, P.LIME, .03, 0, 's'], ['BALCB', '#a9bccb', .04, P.LIME, .05, 0, 's'],
  ['VARN1', '#74391d', .07, P.PLAIN, .22, 0, 's'], ['VARN2', '#4f1d10', .07, P.PLAIN, .18, 0, 's'], ['VARN3', '#a9663c', .06, P.PLAIN, .25, 0, 's'], ['CEIL', '#eadfbf', .02, P.LIME, .12, 0, 's'], ['SEAT1', '#9a4c36', .05, P.PLAIN, .22, 0, 's'], ['SEAT2', '#6a3022', .06, P.PLAIN, .18, 0, 's'], ['SLAT1', '#6b2f26', .1, P.PLAIN, .06, 0, 's'], ['SLAT2', '#2e1512', .1, P.PLAIN, 0, 0, 's'],
  // water that sits in the voxel grid (the open sea is its own mesh)
  ['WTIDE', '#1f9fa6', 0, P.WATER, 1, 0, 'w'], ['WPOOL', '#25b7e6', 0, P.WATER, 1, 0, 'w'],
  ['WSTREAM', '#5aa9a5', 0, P.WATER, 1, 0, 'w'], ['WFALL', '#cfeaf0', 0, P.WATER, 1, 0, 'p'],
  // the Volta machine: its paint, its joints, and a screen that shines at night
  ['VOLTA', '#1ba0b8', .05, P.LIME, .2, 0, 's'], ['VOLTAD', '#11768a', .05, P.PLAIN, .12, 0, 's'], ['SCREEN', '#e4f3f4', 0, P.PLAIN, .6, 1, 's'],
];
export const M = {};
export const MATS = list.map((m, i) => { M[m[0]] = i; return { name: m[0], hex: m[1], jit: m[2], pat: m[3], gloss: m[4], glow: m[5], kind: m[6] }; });
const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
export const hexLin = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
MATS.forEach(m => m.rgb = hexLin(m.hex));
if (MATS.length > 255) throw new Error('too many materials: a voxel has one byte, and 255 is the invisible one of stampProps'); // 245 are in use
// Lookup tables used in tight loops
export const SOLID = new Uint8Array(256), WATERY = new Uint8Array(256);
MATS.forEach((m, i) => { SOLID[i] = m.kind === 's' ? 1 : 0; WATERY[i] = m.pat === P.WATER ? 1 : 0; });
