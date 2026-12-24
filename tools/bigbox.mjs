// Writes a copy of the game in which a place may be larger or taller: node tools/bigbox.mjs 512x352x640 <folder>. Up to 1024 x 508 x 1024 voxels. For measuring only.
// The list below is also the answer to "what has to change in the code before a place can grow": every line is a spot where today's size is built in. It stops when one of them is not found.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const SITE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
export function bigbox(size, to) {
  const [W, H, D] = size.split('x').map(Number); if (W % 32 || H % 4 || D % 32 || W > 1024 || H > 508 || D > 1024) throw new Error('size: multiples of 32 x 4 x 32, at most 1024 x 508 x 1024'); fs.cpSync(SITE, to, { recursive: true });
  const f = (file, ...l) => { const p = path.join(to, 'js', file + '.js'); let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of l) { const n = s.split(a).length - 1; if (!n) throw new Error(`${file}.js: not found: ${a}`); s = s.split(a).join(b); } fs.writeFileSync(p, s); };
  f('world', ['W = 512, H = 176, D = 640', `W = ${W}, H = ${H}, D = ${D}`]);
  // one face in two numbers: 9 + 8 + 10 bits for its place become 10 + 9 + 10, and the direction moves up
  f('mesh', ['p[0] | p[1] << 9 | p[2] << 17 | dir << 27', 'p[0] | p[1] << 10 | p[2] << 19 | dir << 29'], ['x = a & 511, y = a >>> 9 & 255, z = a >>> 17 & 1023, d = a >>> 27', 'x = a & 1023, y = a >>> 10 & 511, z = a >>> 19 & 1023, d = a >>> 29'], ['across ? 131072 : 1', 'across ? 524288 : 1'], ['new Int32Array(64 * 256)', 'new Int32Array(64 * 512)'], ['low = new Uint8Array(N), high = new Uint8Array(N)', 'low = new Uint16Array(N), high = new Uint16Array(N)'], ['let lo = 255', 'let lo = 65535']);
  f('shaders', ['q.x & 511u', 'q.x & 1023u'], ['(q.x >> 9u) & 255u', '(q.x >> 10u) & 511u'], ['(q.x >> 17u) & 1023u', '(q.x >> 19u) & 1023u'], ['q.x >> 27u', 'q.x >> 29u'], ['q.x >> 28u', 'q.x >> 30u'], ['GX = 128, GY = 44, GZ = 160', `GX = ${W / 4}, GY = ${H / 4}, GZ = ${D / 4}`]);
  f('march', ['vec3i(512, 176, 640)', `vec3i(${W}, ${H}, ${D})`], ['(b.z * 128 + b.x) * 44 + b.y', `(b.z * ${W / 4} + b.x) * ${H / 4} + b.y`]);
  // heights in one byte
  f('detail', ['lowY = new Uint8Array(N), hiY = new Uint8Array(N)', 'lowY = new Uint16Array(N), hiY = new Uint16Array(N)']); f('sintra', ['const top = new Uint8Array(N)', 'const top = new Uint16Array(N)']); f('sintragreen', ['* 256 + y', '* 1024 + y'], ['k & 255', 'k & 1023'], ['k >> 8', 'k >> 10']);
  // the country around it, and the map of its treetops for the camera
  f('land', ["import { fbm, n2, h2 } from './world.js'", "import { fbm, n2, h2, W, D } from './world.js'"], ['x - 512, -z, z - 640', 'x - W, -z, z - D'], ['[0, 0, 512, 640]', '[0, 0, W, D]'], ['-64, -256, 416, 576', '-64, -256, (W + 320) / 2, (D + 512) / 2'], ['-192, -512, 320, 416', '-192, -512, (W + 768) / 4, (D + 1024) / 4'], ['[-64, -256, 768, 896]', '[-64, -256, W + 256, D + 256]'], ['[-192, -512, 1088, 1152]', '[-192, -512, W + 576, D + 512]'], ['nx = 288, nz = 320', 'nx = (W + 640) / 4, nz = (D + 640) / 4'], ['(a & 511)', '(a & 1023)'], ['a >>> 17 & 1023', 'a >>> 19 & 1023'], ['a >>> 9 & 255', 'a >>> 10 & 511'], ['a >>> 27', 'a >>> 29']);
  // one buffer may hold 128 MB unless more is asked for
  f('gpu', ['const dev = await adapter.requestDevice()', "const dev = await adapter.requestDevice({ requiredLimits: Object.fromEntries(['maxStorageBufferBindingSize', 'maxBufferSize'].map(k => [k, adapter.limits[k]])) })"]);
  return to;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(bigbox(process.argv[2], process.argv[3]));
