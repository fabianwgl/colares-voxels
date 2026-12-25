// The second map of Sintra: the town and what lies around it, from the last tram stop to the ridge of the castle, seen from above like the map of the place itself and turned the same way. One dot is 8 voxels.
// Positions are those of the box of the old town. The ground is the one of the game, ways and places stand where they stand there.
import { hills, mainWay } from './sintra.js';
import { wooded } from './serra.js';
import { h2, n2 } from './world.js';

const X0 = -260, Z0 = -690, STEP = 8, W = 170, D = 236, { floor, round, hypot, max, min } = Math;
// Every place that can be open: where it lies, its little picture, and how a spot in its own box is found on this map. Without `from` the player stands at the picture.
const SPOTS = { estefania: { at: [93, -547], pic: 'tram', from: (x, z) => [x - 258, z - 635] }, sintra: { at: [70, 335], pic: 'palace', from: (x, z) => [x, z] }, castle: { at: [706, 505], pic: 'castle' }, regaleira: { at: [70, 850], pic: 'garden' }, pena: { at: [862, 360], pic: 'pena' }, seteais: { at: [150, 1010], pic: 'arch' }, monserrate: { at: [40, 1090], pic: 'domes' } };
const STATION = { n: 'Estação', at: [150, 40], pic: 'train' };
const WAYS = { sintra: () => [[[93, -547], [122, -400], [128, -230], [131, -90], [128, 30]], mainWay(12).map(([x, z]) => [x, z])], castle: () => [[[488, 212], [600, 196], [705, 172], [742, 230], [700, 330], [752, 420], [728, 480]]], regaleira: () => [[[189, 616], [176, 690], [96, 800], [92, 840]]], pena: () => [[[728, 480], [784, 462], [778, 400], [826, 416], [830, 366], [858, 362]]], seteais: () => [[[92, 840], [70, 900], [96, 960], [140, 1000]]], monserrate: () => [[[150, 1010], [120, 1040], [60, 1030], [30, 1060], [40, 1080]]] };
const INK = { '.': null, k: [44, 40, 44], w: [250, 246, 236], r: [196, 58, 44], b: [48, 88, 150], g: [150, 140, 124], s: [196, 186, 168], y: [226, 178, 70], d: [96, 84, 70] };
const PICS = {
  tram: ['...k....', '..kkkk..', '.wwwwww.', '.wbwbbw.', '.wbwbbw.', '.rrrrrr.', '.rrrrrr.', '.k.kk.k.'], train: ['.wwwwww.', 'wbbwbbww', 'wbbwbbwr', 'wwwwwwrr', 'rrrrrrrr', '.k.kk.k.'],
  domes: ['...r....', '..rrr...', 'r.rwr..r', 'rr.w..rr', 'ysysysys', 'ykykykyk', 'wswswsws', '.gggggg.'],
  arch: ['...ss...', '...rr...', '..ssss..', 'rrssssrr', 'wwskksww', 'wkskkskw', 'wwskksww', 'gg....gg'],
  pena: ['...r....', '..rwr...', '..rrr.b.', '..rkryyy', 'rrrrryky', 'rkrkryyy', '.gsggsg.'], palace: ['.w...w..', '.w...w..', 'www.www.', 'www.www.', 'wwwwwwww', 'wkwwkwkw', 'wwwwwwww', 'wkwkkwkw'], castle: ['...k....', '...rr...', '.g.k.g..', '.gggggsg', '.gsgsggg', '.ggkgsgg', '.gskggsg'], garden: ['...g....', '..ggg...', '..gkg.g.', '..gsgggg', '.gggkgkg', '.gkgsggg', '.gsgkggs'],
};
let ground; const land = () => {
  if (ground) return ground; const c = document.createElement('canvas'); c.width = W; c.height = D; const g = c.getContext('2d'), im = g.createImageData(W, D), Y = new Float32Array(W * D);
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) Y[j * W + i] = hills(X0 + i * STEP, Z0 + j * STEP);
  const town = (x, z) => max(1 - hypot((x - 190) / 190, (z - 440) / 190), 1 - hypot((x - 170) / 210, (z + 330) / 330), .8 - hypot((x - 640) / 190, (z + 20) / 230));
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const k = j * W + i, x = X0 + i * STEP, z = Z0 + j * STEP, r = h2(i * 3, j * 7), v = town(x, z), wood = wooded(x, z) > .5 || n2(x * .012 + 9, z * .012) > .62; let q = v > r * .75 + .06 && (i + j) % 3 ? (r > .5 ? [178, 106, 78] : r > .3 ? [150, 88, 66] : [226, 216, 196]) : wood ? (r > .6 ? [70, 98, 48] : r > .25 ? [54, 82, 42] : [40, 66, 36]) : r > .7 ? [142, 150, 84] : [122, 140, 72]; const s = 1 + max(-.42, min(.34, (Y[k] - Y[max(0, k - W - 1)]) * .024)); q.forEach((a, n) => { im.data[k * 4 + n] = a * s; }); im.data[k * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return ground = c;
};
// `places`: [name in the table of atlas.js, name on the screen] of those that are open. `me`: where the player stands in the box of `here`, and its direction.
export function around(places, here, me, yaw) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), m = document.createElement('div'); c.width = W; c.height = D; g.drawImage(land(), 0, 0); m.className = 'map around'; m.append(c); const dot = (x, z) => [round((x - X0) / STEP), round((z - Z0) / STEP)], has = n => places.some(p => p[0] === n);
  for (const [n, f] of Object.entries(WAYS)) if (has(n)) for (const line of f()) for (let i = 1; i < line.length; i++) { const [a, b] = dot(...line[i - 1]), [u, v] = dot(...line[i]), l = max(1, Math.abs(u - a), Math.abs(v - b)); for (let k = 0; k <= l; k++) { const x = round(a + (u - a) * k / l), y = round(b + (v - b) * k / l); g.fillStyle = 'rgba(40, 34, 28, .55)'; g.fillRect(x + 1, y, 1, 2); g.fillStyle = '#f3e6c2'; g.fillRect(x, y, 1, 1); } }
  for (let y = 0; y < dot(...SPOTS.estefania.at)[1]; y++) { const x = dot(...SPOTS.estefania.at)[0] - round((18 - y) * .5); g.fillStyle = y % 2 ? '#3a3230' : '#b9b2a4'; g.fillRect(x, y, 2, 1); } // the rails of the tram, which end here
  const put = ([x, z], pic, n) => { const [a, b] = dot(x, z), P = PICS[pic], h = P.length, w = P[0].length; for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const q = (u, v) => P[v]?.[u] && P[v][u] !== '.'; if (!q(i, j) && (q(i - 1, j) || q(i + 1, j) || q(i, j - 1) || q(i, j + 1))) { g.fillStyle = 'rgba(28, 24, 24, .8)'; g.fillRect(a - (w >> 1) + i, b - h + j + 1, 1, 1); } if (q(i, j)) { g.fillStyle = `rgb(${INK[P[j][i]]})`; g.fillRect(a - (w >> 1) + i, b - h + j + 1, 1, 1); } }
    const e = document.createElement('button'), l = document.createElement('span'); e.disabled = true; e.className = 'plain'; l.textContent = l.dataset.n = n; l.lang = 'pt-PT'; e.append(l); e.style.left = `${(a + .5) / W * 100}%`; e.style.top = `${(b + 7) / D * 100}%`; m.append(e); };
  for (const [n, name] of places) if (SPOTS[n]) put(SPOTS[n].at, SPOTS[n].pic, name); put(STATION.at, STATION.pic, STATION.n);
  const S = SPOTS[here]; if (S) { const p = S.from ? S.from(me[0], me[2]) : [S.at[0] + 60, S.at[1]], [a, b] = dot(...p), e = document.createElement('i'); e.className = 'me'; e.style.left = `${(a + .5) / W * 100}%`; e.style.top = `${(b + .5) / D * 100}%`; e.style.transform = `translate(-50%, -50%) rotate(${S.from ? yaw : 0}rad)`; m.append(e); } return m;
}
