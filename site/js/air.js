// What one hears in a place on foot, worked out from where the listener is: water that gets louder on the way to it, wind that grows with the height, flags, leaves, and how deep below the ground one stands. audio.js makes the sounds. No recordings.
import { M } from './materials.js';

const { hypot, max, min, sin, cos, round } = Math, clamp = v => max(0, min(1, v)), GREEN = new Uint8Array(256); for (const k of ['BUSH1', 'BUSH2', 'BUSH3', 'NORFOLK', 'UMBRELLA', 'PALM']) GREEN[M[k]] = 1;

// water: [x, y, z, how far one hears it, how loud, tone: low for much water that falls deep, high for a thin jet into a basin]
// flags: [x, y, z]. wind: from which height to which it grows, and how strong it is up there.
const HERE = {
  sintra: { water: [[361, 88, 240, 34, .5, 1900], [258, 116, 556, 26, .35, 2100], [214, 92, 226, 30, .3, 1700]] },
  estefania: {},
  castle: { wind: [130, 320, 1], flags: 'castle' },
  pena: { wind: [70, 185, .8], flags: 'pena' },
  monserrate: { water: [[430, 98, 268, 46, .8, 1000], [206, 63, 110, 26, .35, 2000], [331, 66, 232, 24, .2, 1500], [283, 52, 226, 24, .2, 1500]] },
  seteais: { wind: [96, 150, .3], water: [[66, 93, 134, 26, .28, 2200]] },
  regaleira: { wind: [60, 170, .35], water: [[353, 102, 416, 62, 1, 900], [317.6, 89, 333.6, 30, .4, 1900], [343, 135, 498, 30, .4, 2000], [254, 44, 242, 24, .2, 1500]] },
};
// How deep below the ground: in a well it grows on the way down, in a tunnel only where rock is overhead.
export function below({ W, H, vox, caves }, [x, y, z], c) { if (!c) return 0; if (c.well) return clamp((max(...caves.map(q => q.well ? q.y1 : 0)) - y) / 20); const o = ((z | 0) * W + (x | 0)) * H; for (let v = y + 6 | 0; v < min(H, y + 16); v++) if (vox[o + v] && !GREEN[vox[o + v]]) return 1; return 0; }
export function listen(world, place) {
  const h = HERE[place] || {}, { W, D, H, vox, gh } = world, flags = []; let wait = 0, leaf = 0;
  if (h.flags) for (const p of world.flags || []) flags.push(p);
  // the share of the ground around that lies under the crowns of trees
  const crowns = (x, z) => { let n = 0, a = 0; for (const r of [7, 18, 32]) for (let k = 0; k < 8; k++) { const X = round(x + cos(k * .785 + r) * r), Z = round(z + sin(k * .785 + r) * r); if (X < 0 || Z < 0 || X >= W || Z >= D) continue; a++; const o = (Z * W + X) * H; for (let v = gh[Z * W + X] + 9; v < min(H, gh[Z * W + X] + 45); v += 2) if (GREEN[vox[o + v]]) { n++; break; } } return a ? n / a : 0; };
  return (ear, yaw, deep, dt) => {
    const [x, y, z] = ear; if ((wait -= dt) < 0) { wait = .5; leaf = crowns(x, z); }
    let water = 0, tone = 0, pan = 0; for (const [a, b, c, far, loud, f] of h.water || []) { const d = hypot(x - a, (y - b) * 1.4, z - c), v = loud * clamp(1 - d / far) ** 2; if (v <= 0) continue; water += v; tone += v * f; pan += v * ((a - x) * cos(yaw) + (c - z) * sin(yaw)) / max(8, d); }
    let flag = 0; for (const [a, b, c] of flags) flag = max(flag, clamp(1 - hypot(x - a, (y - b) * .8, z - c) / 60) ** 1.5);
    const [lo, hi, k] = h.wind || [1e3, 2e3, 0], open = 1 - deep; return { water: min(1, water), tone: water ? tone / water : 1500, side: water ? pan / water : 0, wind: clamp((y - lo) / (hi - lo)) * k * open, flag: flag * open, leaf: leaf * open, deep };
  };
}
