// WebGPU renderer: static sun map, traced bounce light, voxel sea, HDR with bloom.
import { BLUE } from './noise.js';
import { M, MATS } from './materials.js';
import * as S from './shaders.js';
import { MARCH, TAA, PASTE, SHADE } from './march.js';

const NUM = { SN: 128 }; // cells along one side of a sea ring
const id = s => s.replace(/\$\{(\w+)\}/g, (_, k) => M[k] ?? NUM[k]);
export const halfs = a => { // float to half float, for the shore map
  const f = new Float32Array(1), u = new Uint32Array(f.buffer), o = new Uint16Array(a.length);
  for (let i = 0; i < a.length; i++) { f[0] = a[i]; const x = u[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112, m = x >>> 13 & 0x3ff; o[i] = e <= 0 ? s : e >= 31 ? s | 0x7bff : s | e << 10 | m; } return o;
};

// ---------- 4x4 helpers, column major ----------
export const mat = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fy, asp, n) { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, 0, -1, 0, 0, n, 0]); }, // reversed depth, no far plane
  look(e, f, u = [0, 1, 0]) { const l = Math.hypot(...f), z = f.map(v => -v / l); let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; const m = Math.hypot(...x) || 1; x = x.map(v => v / m); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]); },
  ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, 1 / (n - f), 0, (l + r) / (l - r), (t + b) / (b - t), n / (n - f), 1]); },
  inv(m) { const a = m, o = new Float32Array(16), b = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { b.push(0); } const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = a; const b0 = a00 * a11 - a01 * a10, b1 = a00 * a12 - a02 * a10, b2 = a00 * a13 - a03 * a10, b3 = a01 * a12 - a02 * a11, b4 = a01 * a13 - a03 * a11, b5 = a02 * a13 - a03 * a12, b6 = a20 * a31 - a21 * a30, b7 = a20 * a32 - a22 * a30, b8 = a20 * a33 - a23 * a30, b9 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32; const d = 1 / (b0 * b11 - b1 * b10 + b2 * b9 + b3 * b8 - b4 * b7 + b5 * b6); o[0] = (a11 * b11 - a12 * b10 + a13 * b9) * d; o[1] = (a02 * b10 - a01 * b11 - a03 * b9) * d; o[2] = (a31 * b5 - a32 * b4 + a33 * b3) * d; o[3] = (a22 * b4 - a21 * b5 - a23 * b3) * d; o[4] = (a12 * b8 - a10 * b11 - a13 * b7) * d; o[5] = (a00 * b11 - a02 * b8 + a03 * b7) * d; o[6] = (a32 * b2 - a30 * b5 - a33 * b1) * d; o[7] = (a20 * b5 - a22 * b2 + a23 * b1) * d; o[8] = (a10 * b10 - a11 * b8 + a13 * b6) * d; o[9] = (a01 * b8 - a00 * b10 - a03 * b6) * d; o[10] = (a30 * b4 - a31 * b2 + a33 * b0) * d; o[11] = (a21 * b2 - a20 * b4 - a23 * b0) * d; o[12] = (a11 * b7 - a10 * b9 - a12 * b6) * d; o[13] = (a00 * b9 - a01 * b7 + a02 * b6) * d; o[14] = (a31 * b1 - a30 * b3 - a32 * b0) * d; o[15] = (a20 * b3 - a21 * b1 + a22 * b0) * d; return o; },
};
// Fit the sun camera around a box of the world.
export function sunMatrix(dir, lo, hi) {
  const v = mat.look([0, 0, 0], dir.map(a => -a), Math.abs(dir[1]) > .98 ? [1, 0, 0] : [0, 1, 0]), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let k = 0; k < 8; k++) { const p = [k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2]]; for (let r = 0; r < 3; r++) { const q = v[r] * p[0] + v[4 + r] * p[1] + v[8 + r] * p[2]; mn[r] = Math.min(mn[r], q); mx[r] = Math.max(mx[r], q); } }
  return mat.mul(mat.ortho(mn[0], mx[0], mn[1], mx[1], -mx[2] - 2, -mn[2] + 2), v);
}
export const frustum = m => [[0, 1], [0, -1], [1, 1], [1, -1]].map(([r, s]) => { const p = [0, 1, 2, 3].map(c => m[c * 4 + 3] + s * m[c * 4 + r]), l = Math.hypot(p[0], p[1], p[2]); return p.map(v => v / l); });
export const boxIn = (F, x0, y0, z0, x1, y1, z1) => { for (const p of F) if (p[0] * (p[0] > 0 ? x1 : x0) + p[1] * (p[1] > 0 ? y1 : y0) + p[2] * (p[2] > 0 ? z1 : z0) + p[3] < 0) return false; return true; };

export const inView = (g, F, eye) => { const b = g.box; if (!b) return true; if (g.far) { const x = Math.max(b[0] - eye[0], 0, eye[0] - b[3]), y = Math.max(b[1] - eye[1], 0, eye[1] - b[4]), z = Math.max(b[2] - eye[2], 0, eye[2] - b[5]); if (x * x + y * y + z * z > g.far * g.far) return false; } return boxIn(F, ...b); };

export async function createGpu(canvas, data, opts) {
  if (!navigator.gpu) throw new Error('no WebGPU'); const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!adapter) throw new Error('no adapter');
  const dev = await adapter.requestDevice(), mobile = opts.mobile, errs = [], SN = NUM.SN = mobile ? 128 : 256;
  dev.onuncapturederror = e => { if (errs.length < 5) { errs.push(e.error.message); console.error('[gpu]', e.error.message); opts.onError?.(e.error.message); } }; dev.lost.then(i => { if (i.reason !== 'destroyed') opts.onLost?.(i.message); });
  const ctx = canvas.getContext('webgpu'), fmt = navigator.gpu.getPreferredCanvasFormat(); ctx.configure({ device: dev, format: fmt, alphaMode: 'opaque' });
  const U = GPUBufferUsage, T = GPUTextureUsage, V = 1, F = 2, C = 4, HDR = 'rgba16float', DEP = 'depth32float', SC = 4;
  const buf = (d, usage) => { const b = dev.createBuffer({ size: Math.max(16, (typeof d === 'number' ? d : d.byteLength) + 3 & ~3), usage: usage | U.COPY_DST }); if (typeof d !== 'number') dev.queue.writeBuffer(b, 0, d); return b; };
  const { world, mesh, light, modelQuads } = data;

  // resources
  const frameD = new Float32Array(16 * 4 + 9 * 4 + 32), frameB = buf(frameD.byteLength, U.UNIFORM), md = new Float32Array(512 * 4); MATS.forEach((m, i) => { md.set([...m.rgb, m.jit, m.pat, m.gloss, m.glow, /Z$/.test(m.name) ? 1 : 0], i * 8); });
  const matB = buf(md, U.UNIFORM), quadB = buf(mesh.quads, U.STORAGE), watB = buf(mesh.water.length ? mesh.water : new Uint32Array(4), U.STORAGE), modB = buf(modelQuads, U.STORAGE), occB = buf(light.occ, U.STORAGE);
  const smT = dev.createTexture({ size: [opts.shadow, opts.shadow], format: DEP, usage: T.RENDER_ATTACHMENT | T.TEXTURE_BINDING }), dmT = dev.createTexture({ size: [1024, 1024], format: DEP, usage: T.RENDER_ATTACHMENT | T.TEXTURE_BINDING });
  const giT = dev.createTexture({ size: [S.GX, S.GY, S.GZ * 6], dimension: '3d', format: 'rgba8unorm', usage: T.STORAGE_BINDING | T.TEXTURE_BINDING }), colT = dev.createTexture({ size: [S.GX, S.GY, S.GZ], dimension: '3d', format: 'rgba8unorm', usage: T.COPY_DST | T.TEXTURE_BINDING });
  dev.queue.writeTexture({ texture: colT }, light.col, { bytesPerRow: S.GX * 4, rowsPerImage: S.GY }, [S.GX, S.GY, S.GZ]);
  const seaT = dev.createTexture({ size: [world.W, world.D], format: 'rgba16float', usage: T.COPY_DST | T.TEXTURE_BINDING }); dev.queue.writeTexture({ texture: seaT }, halfs(data.sea), { bytesPerRow: world.W * 8 }, [world.W, world.D]);
  const lin = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }), cmp = dev.createSampler({ compare: 'less', magFilter: 'linear', minFilter: 'linear' });
  const NQ = 16384, ix = new Uint16Array(NQ * 6); for (let i = 0; i < NQ; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6); const ixB = buf(ix, U.INDEX);
  let instCap = 4096, instB = buf(instCap * 64, U.STORAGE); const statB = buf(data.stat.data.length ? data.stat.data : new Float32Array(16), U.STORAGE);
  const cellB = buf(light.cells, U.STORAGE), accB = buf(light.cells.length * 96, U.STORAGE), lampD = new Float32Array(Math.max(1, world.lamps.length) * 4); world.lamps.forEach((l, i) => lampD.set([l[0] + .5, l[1] + .5, l[2] + .5, l[3] || 1], i * 4)); const lampB = buf(lampD, U.STORAGE), gpB = buf(32, U.UNIFORM), seaB = buf(SN * SN * 7 * 16, U.STORAGE), postB = buf(48, U.UNIFORM);

  // the village as nested grids for the ray marcher
  const { fine } = data, topT = dev.createTexture({ size: [fine.bx, fine.by, fine.bz], dimension: '3d', format: 'r32uint', usage: T.COPY_DST | T.TEXTURE_BINDING }); dev.queue.writeTexture({ texture: topT }, fine.top, { bytesPerRow: fine.bx * 4, rowsPerImage: fine.by }, [fine.bx, fine.by, fine.bz]);
  const blueT = dev.createTexture({ size: [64, 64], format: 'r8unorm', usage: T.COPY_DST | T.TEXTURE_BINDING }); dev.queue.writeTexture({ texture: blueT }, BLUE, { bytesPerRow: 64 }, [64, 64]);
  const brkB = buf(fine.brk, U.STORAGE), recB = buf(fine.rec, U.STORAGE), micB = buf(fine.mic, U.STORAGE), muD = new Float32Array(16 + 7 * 4), muB = buf(muD.byteLength, U.UNIFORM);

  // layouts
  const L = e => dev.createBindGroupLayout({ entries: e.map((x, i) => ({ binding: i, ...x })) }), ro = v => ({ visibility: v, buffer: { type: 'read-only-storage' } }), un = v => ({ visibility: v, buffer: {} });
  const l0 = L([un(V | F | C), un(F | C), { visibility: F | C, texture: { sampleType: 'depth' } }, { visibility: F | C, texture: { sampleType: 'depth' } }, { visibility: F | C, sampler: { type: 'comparison' } }, { visibility: F | C, texture: { viewDimension: '3d' } }, { visibility: F | C, sampler: {} }, ro(F | C), { visibility: F | C, texture: { viewDimension: '3d' } }, { visibility: F | C, texture: {} }]);
  const lf = L([un(V | F)]), lq = L([ro(V)]), li = L([ro(V), ro(V)]), lg = L([ro(C), { visibility: C, buffer: { type: 'storage' } }, ro(C), un(C)]), lo = L([ro(C), ro(C), un(C), { visibility: C, storageTexture: { access: 'write-only', format: 'rgba8unorm', viewDimension: '3d' } }]), ls = L([{ visibility: C, buffer: { type: 'storage' } }]);
  const lb = L([{ visibility: F, texture: {} }, { visibility: F, sampler: {} }, { visibility: F, texture: {} }]), lp = L([{ visibility: F, texture: {} }, { visibility: F, sampler: {} }, { visibility: F, texture: {} }, { visibility: F, texture: {} }, { visibility: F, texture: {} }, un(F)]);
  const uf = { visibility: F, texture: { sampleType: 'unfilterable-float' } }, ff = { visibility: F, texture: {} };
  const lm = L([{ visibility: F, texture: { sampleType: 'uint', viewDimension: '3d' } }, ro(F), ro(F), ro(F), un(F), { visibility: F, texture: {} }]), lt = L([ff, uf, ff, { visibility: F, sampler: {} }, un(F)]), lc = L([ff, uf, un(F)]), lh = L([ff, uf, ff, un(F), ff]);
  const PL = (...b) => dev.createPipelineLayout({ bindGroupLayouts: b }), mod = async (code, label) => { const m = dev.createShaderModule({ code: id(code), label }); const inf = await m.getCompilationInfo(); const bad = inf.messages.filter(x => x.type === 'error'); if (bad.length) { const s = id(code).split('\n'); throw new Error(label + ': ' + bad.slice(0, 4).map(b => `${b.message} @${b.lineNum}:${b.linePos} ${(s[b.lineNum - 1] || '').slice(Math.max(0, b.linePos - 60), b.linePos + 60)}`).join(' | ')); } return m; };
  opts.progress?.(.86, 'Mixing the light');
  const [mW, mM, mSh, mSm, mG, mGo, mSc, mSe, mWa, mSk, mBl, mPo, mMa, mHa, mTa, mPa] = await Promise.all([[S.WORLD, 'world'], [S.MODEL, 'model'], [S.SHADOW, 'shadow'], [S.SHADOWM, 'shadowm'], [S.GI, 'gi'], [S.GIOUT, 'giout'], [S.SEAC, 'seac'], [S.SEA, 'sea'], [S.WATER, 'water'], [S.SKYP, 'sky'], [S.BLOOM, 'bloom'], [S.POST, 'post'], [MARCH, 'march'], [SHADE, 'shade'], [TAA, 'taa'], [PASTE, 'paste']].map(a => mod(...a)));
  const rp = d => dev.createRenderPipelineAsync(d), scene = (label, layout, m, vs, fs, x = {}) => rp({ label, layout, vertex: { module: m, entryPoint: vs }, fragment: { module: m, entryPoint: fs, targets: [{ format: HDR, ...(x.blend ? { blend: { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } } : {}) }] }, primitive: { topology: 'triangle-list', cullMode: x.cull ?? 'back' }, depthStencil: { format: DEP, depthWriteEnabled: x.write ?? true, depthCompare: x.dc ?? 'greater' }, multisample: { count: SC } });
  const shadow = (label, layout, m, vs) => rp({ label, layout, vertex: { module: m, entryPoint: vs }, primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: DEP, depthWriteEnabled: true, depthCompare: 'less', depthBias: 2, depthBiasSlopeScale: 1.6 } });
  const post = (label, layout, m, fs, format) => rp({ label, layout, vertex: { module: m, entryPoint: 'vs' }, fragment: { module: m, entryPoint: fs, targets: [{ format }] }, primitive: { topology: 'triangle-list' } }), comp = (label, layout, m) => dev.createComputePipelineAsync({ label, layout, compute: { module: m, entryPoint: 'main' } });
  const pW = PL(l0, lq), pM = PL(l0, li);
  const [pWorld, pNear, pModel, pProp, pSea, pFar, pWater, pSky, pShW, pShM, pShD, cGi, cOut, cSea, pDown, pUp, pPost, pMarch, pTaa, pShade, pPaste] = await Promise.all([scene('world', pW, mW, 'vs', 'fs'), scene('near', pW, mW, 'vs', 'fsNear'), scene('model', pM, mM, 'vs', 'fs'), scene('prop', pM, mM, 'vs', 'fsNear'), scene('sea', pW, mSe, 'vs', 'fs', { cull: 'none' }), scene('farsea', pW, mSe, 'vsFar', 'fsFar', { cull: 'none' }), scene('water', pW, mWa, 'vs', 'fs', { blend: 1, write: false, cull: 'none' }), scene('sky', PL(lf), mSk, 'vs', 'fs', { write: false, dc: 'greater-equal', cull: 'none' }),
    shadow('shw', PL(lf, lq), mSh, 'vs'), shadow('shm', PL(lf, li), mSm, 'vs'), shadow('shd', PL(lf, li), mSm, 'vsDyn'), comp('gi', PL(l0, lg), mG), comp('giout', PL(lo), mGo), comp('sea', PL(l0, ls), mSc), post('down', PL(lb), mBl, 'down', HDR), post('up', PL(lb), mBl, 'up', HDR), post('post', PL(lp), mPo, 'fs', fmt),
    ...[['march', PL(l0, lm), mMa, ['rgba8unorm', 'rg32float', HDR]], ['taa', PL(lt), mTa, [HDR, 'r32float']], ['shade', PL(l0, lh), mHa, [HDR]]].map(([label, layout, m, out]) => rp({ label, layout, vertex: { module: m, entryPoint: 'vs' }, fragment: { module: m, entryPoint: 'fs', targets: out.map(format => ({ format })) }, primitive: { topology: 'triangle-list' } })), scene('paste', PL(lc), mPa, 'vs', 'fs', { cull: 'none' })]);
  const B = (layout, ...r) => dev.createBindGroup({ layout, entries: r.map((x, i) => ({ binding: i, resource: x instanceof GPUBuffer ? { buffer: x } : x })) });
  const g0 = B(l0, frameB, matB, smT.createView(), dmT.createView(), cmp, giT.createView(), lin, occB, colT.createView(), seaT.createView()), gf = B(lf, frameB), gQ = B(lq, quadB), gW = B(lq, watB), gS = B(lq, seaB), gStat = B(li, modB, statB); let gInst = B(li, modB, instB);
  const gGi = B(lg, cellB, accB, lampB, gpB), gOut = B(lo, cellB, accB, gpB, giT.createView()), gSc = B(ls, seaB), gMa = B(lm, topT.createView(), brkB, recB, micB, muB, blueT.createView());

  // size-dependent targets
  let W = 0, H = 0, tg = null, tr = null, flip = 0, still = 0, seen = 0, frame = 0; const pvp = new Float32Array(16);
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = i / b | 0; } return r - .5; };
  const target = (all, a, b, format, usage, n = 1) => { const t = dev.createTexture({ size: [Math.max(1, a), Math.max(1, b)], format, usage, sampleCount: n }); all.push(t); return t.createView(); };
  // Traced picture: its own size, so a slow device can trace fewer rays and still end up sharp.
  const traced = k => { const w = Math.max(16, Math.round(W * k)), h = Math.max(16, Math.round(H * k)); if (tr && tr.w === w && tr.h === h && tr.tg === tg) return; if (tr) tr.all.forEach(t => t.destroy()); const all = [], R = T.RENDER_ATTACHMENT | T.TEXTURE_BINDING, cur = target(all, w, h, HDR, R), alb = target(all, w, h, 'rgba8unorm', R), dst = target(all, w, h, 'rg32float', R), lig = target(all, w, h, HDR, R); tr = { all, w, h, tg, cur, out: [alb, dst, lig], bh: B(lh, alb, dst, lig, muB, blueT.createView()), bt: [0, 1].map(i => B(lt, cur, dst, tg.his[1 - i], lin, muB)) }; };
  const size = (w, h, scale) => { w = Math.max(16, Math.round(w)); h = Math.max(16, Math.round(h)); const sw = Math.max(16, Math.round(w * scale)), sh = Math.max(16, Math.round(h * scale)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } if (tg && sw === W && sh === H) return; W = sw; H = sh; if (tg) tg.all.forEach(t => t.destroy()); const all = [], tex = (a, b, format, usage, n = 1) => { const t = dev.createTexture({ size: [Math.max(1, a), Math.max(1, b)], format, usage, sampleCount: n }); all.push(t); return t.createView(); };
    const R = T.RENDER_ATTACHMENT | T.TEXTURE_BINDING, ms = tex(W, H, HDR, T.RENDER_ATTACHMENT, SC), dep = tex(W, H, DEP, T.RENDER_ATTACHMENT, SC), res = tex(W, H, HDR, R), n = Math.max(3, Math.min(6, Math.floor(Math.log2(Math.min(W, H))) - 3)), dn = [], up = []; for (let i = 0; i < n; i++) { dn.push(tex(W >> i + 1, H >> i + 1, HDR, R)); up.push(tex(W >> i + 1, H >> i + 1, HDR, R)); }
    const bd = dn.map((_, i) => B(lb, i ? dn[i - 1] : res, lin, res)), bu = []; for (let i = n - 2; i >= 0; i--) bu.push([up[i], B(lb, i === n - 2 ? dn[n - 1] : up[i + 1], lin, dn[i])]); tg = { all, ms, dep, res, dn, bd, bu, gp: B(lp, res, lin, up[0], dn[0], dn[1], postB) }; tg.his = [tex(W, H, HDR, R), tex(W, H, HDR, R)]; tg.dst = tex(W, H, 'r32float', R); tg.bp = tg.his.map(h => B(lc, h, tg.dst, muB)); seen = 0; };

  // light volume scheduling
  const nCell = light.cells.length, gpD = new ArrayBuffer(32), gpU = new Uint32Array(gpD), gpF = new Float32Array(gpD), gi = { at: 0, iter: 0, ready: 0, passes: 0 };
  let wait = false, busy = 8;
  const giStep = (count, rays) => { const start = gi.at, n = Math.min(count, nCell - start); gpU[0] = start; gpU[1] = n; gpU[2] = gi.iter + gi.passes * 101; gpU[3] = rays; gpF[4] = Math.max(1 / (gi.iter + 1), 1 / 40); gpU[5] = world.lamps.length; dev.queue.writeBuffer(gpB, 0, gpD); const e = dev.createCommandEncoder(); let p = e.beginComputePass(); p.setPipeline(cGi); p.setBindGroup(0, g0); p.setBindGroup(1, gGi); p.dispatchWorkgroups(Math.ceil(n / 64)); p.end(); p = e.beginComputePass(); p.setPipeline(cOut); p.setBindGroup(0, gOut); p.dispatchWorkgroups(Math.ceil(n / 64)); p.end(); dev.queue.submit([e.finish()]); gi.at += n; if (gi.at >= nCell) { gi.at = 0; gi.iter++; gi.passes++; gi.ready = 1; } };

  let sunKey = '', stats = { draws: 0, quads: 0, sea: 0 }; const seaTiles = data.seaTiles;
  // group consecutive face ranges of a chunk that can face the eye
  const chunkDraws = (p, c, eye) => { const v = [eye[0] > c.x0, eye[0] < c.x1, eye[1] > c.y0, eye[1] < c.y1, eye[2] > c.z0, eye[2] < c.z1]; let a = -1, n = 0; const go = () => { while (n > 0) { const k = Math.min(n, NQ); p.drawIndexed(k * 6, 1, 0, a * 4); stats.draws++; stats.quads += k; a += k; n -= k; } a = -1; n = 0; }; for (let i = 0; i < 6; i++) { const f = c.d[i * 2], k = c.d[i * 2 + 1]; if (v[i] && k) { if (a < 0) { a = f; n = 0; } n += k; } else if (k) go(); } if (a >= 0) go(); };

  function render(s) {
    const { eye, vp, sunDir } = s, F0 = frustum(vp); stats = { draws: 0, quads: 0, sea: 0, tiles: 0 }; s.scale ??= 1; size(s.w, s.h, s.scale); traced(s.trace ?? 1);
    const sm = sunMatrix(sunDir, [0, 0, 0], [world.W, world.H, world.D]), k = 40, dm = sunMatrix(sunDir, [s.ply[0] - k, s.ply[1] - 26, s.ply[2] - k], [s.ply[0] + k, s.ply[1] + 26, s.ply[2] + k]), d = frameD;
    d.set(vp, 0); d.set(mat.inv(vp), 16); d.set(sm, 32); d.set(dm, 48); d.set([...eye, s.time, ...sunDir, s.night, ...s.sunc, s.cloud, ...s.zen, s.glowK, ...s.hor, s.haze, ...s.gnd, s.lamp, ...s.glow, s.stars, ...s.ply, s.see ? 1 : 0, W, H, gi.ready, mobile ? 1 : 2], 64);
    const base = mobile ? 2 : .5; for (let l = 0; l < 7; l++) { const z = base * 2 ** l, q = z * 32, ox = (Math.round(eye[0] / q) - SN / 64) * q, oz = (Math.round(eye[2] / q) - SN / 64) * q; d.set([ox, oz, z, 0], 100 + l * 4); } d.set([d[124], d[125], d[126] * SN, 0], 128); dev.queue.writeBuffer(frameB, 0, d);
    // instances of moving things
    const n = s.dyn.count; if (n > instCap) { instCap = n * 2; instB.destroy(); instB = buf(instCap * 64, U.STORAGE); gInst = B(li, modB, instB); } if (n) dev.queue.writeBuffer(instB, 0, s.dyn.data, 0, n * 16);
    const key = sunDir.map(v => v.toFixed(3)).join(); if (key !== sunKey) { sunKey = key; const e0 = dev.createCommandEncoder(), p = e0.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: smT.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' } }); p.setIndexBuffer(ixB, 'uint16'); p.setBindGroup(0, gf); p.setPipeline(pShW); p.setBindGroup(1, gQ); for (const c of mesh.chunks) for (let a = c.d[0], q = c.d[10] + c.d[11] - a; q > 0; a += NQ, q -= NQ) p.drawIndexed(Math.min(q, NQ) * 6, 1, 0, a * 4); p.setPipeline(pShM); p.setBindGroup(1, gStat); for (const g of data.stat.groups) if (g.shadow) p.drawIndexed(g.model.count * 6, g.count, 0, g.model.first * 4, g.first); p.end(); dev.queue.submit([e0.finish()]); if (s.relight) { gi.iter = Math.min(gi.iter, s.relight); } }
    if (s.giCells) giStep(s.giCells, s.giRays || 16);
    const e = dev.createCommandEncoder(); { const p = e.beginComputePass(); p.setPipeline(cSea); p.setBindGroup(0, g0); p.setBindGroup(1, gSc); p.dispatchWorkgroups(SN / 8, SN / 8, 7); p.end(); }
    { const p = e.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: dmT.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' } }); p.setIndexBuffer(ixB, 'uint16'); p.setPipeline(pShD); p.setBindGroup(0, gf); p.setBindGroup(1, gInst); for (const g of s.dyn.groups) if (g.shadow) p.drawIndexed(g.model.count * 6, g.count, 0, g.model.first * 4, g.first); p.end(); }
    { // trace the village, then blend it with what the last frames saw
      const row = r => [vp[r], vp[4 + r], vp[8 + r]], sq = a => a[0] * a[0] + a[1] * a[1] + a[2] * a[2], x = row(0), y = row(1), fw = row(3), lx = sq(x), ly = sq(y); let same = seen; for (let i = 0; i < 16 && same; i++) if (Math.abs(vp[i] - pvp[i]) > 1e-6) same = 0; still = same ? still + 1 : 0; frame++;
      const j = 1 + frame % 32, u = muD; u.set(pvp, 0); u.set([...fw, vp[14], x[0] / lx, x[1] / lx, x[2] / lx, halton(j, 2), y[0] / ly, y[1] / ly, y[2] / ly, halton(j, 3), tr.w, tr.h, W, H, Math.max(s.blend ?? .1, 1 / (still + 1)), s.soft ?? .028, mobile ? 8 : 1000, seen, 2 / Math.sqrt(ly) / tr.h, frame, 1.25 + Math.min(1, still / 24), s.bounce ?? (mobile ? 0 : 14), ...eye, 0], 16); if (still) u[16 + 16] = Math.max(.035, 1 / (still + 1)); dev.queue.writeBuffer(muB, 0, u); pvp.set(vp); seen = 1; flip ^= 1;
      const draw = (to, pl, ...g) => { const q = e.beginRenderPass({ colorAttachments: to.map(view => ({ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] })) }); q.setPipeline(pl); g.forEach((k, i) => q.setBindGroup(i, k)); q.draw(3); q.end(); }; draw(tr.out, pMarch, g0, gMa); draw([tr.cur], pShade, g0, tr.bh); draw([tg.his[flip], tg.dst], pTaa, tr.bt[flip]);
    }
    const p = e.beginRenderPass({ colorAttachments: [{ view: tg.ms, resolveTarget: tg.res, clearValue: [0, 0, 0, 1], loadOp: 'clear', storeOp: 'discard' }], depthStencilAttachment: { view: tg.dep, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'discard' } });
    p.setIndexBuffer(ixB, 'uint16'); p.setBindGroup(0, g0);
    // front to back, so hidden faces cost little
    const vis = []; for (const c of mesh.chunks) if (boxIn(F0, c.x0, c.y0, c.z0, c.x1, c.y1, c.z1)) { const cx = Math.max(c.x0 - eye[0], 0, eye[0] - c.x1), cz = Math.max(c.z0 - eye[2], 0, eye[2] - c.z1); vis.push([cx * cx + cz * cz, c]); } vis.sort((a, b) => a[0] - b[0]);
    p.setBindGroup(1, gInst); p.setPipeline(pModel); const drawG = g => { const m = g.model; for (let a = 0; a < m.count; a += NQ) { p.drawIndexed(Math.min(NQ, m.count - a) * 6, g.count, 0, (m.first + a) * 4, g.first); stats.draws++; } stats.quads += m.count * g.count; }; for (const g of s.dyn.groups) drawG(g);
    if (s.coarse) { p.setBindGroup(1, gQ); p.setPipeline(pNear); let near = true; for (const [q, c] of vis) { if (near && q > 48 * 48) { near = false; p.setPipeline(pWorld); } chunkDraws(p, c, eye); } } else { p.setPipeline(pPaste); p.setBindGroup(0, tg.bp[flip]); p.draw(3); p.setBindGroup(0, g0); }
    p.setPipeline(pProp); p.setBindGroup(1, gStat); for (const g of data.stat.groups) if (!g.land && inView(g, F0, eye)) drawG(g); p.setPipeline(pModel); for (const g of data.stat.groups) if (g.land && inView(g, F0, eye)) drawG(g);
    p.setPipeline(pSea); p.setBindGroup(1, gS); for (let l = 0; l < 7; l++) { const ox = d[100 + l * 4], oz = d[101 + l * 4], z = d[102 + l * 4], q = z * 16, hx = l ? (d[96 + l * 4] - ox) / q : 99, hz = l ? (d[97 + l * 4] - oz) / q : 99; for (let t = 0; t < SN * SN / 256; t++) { const n = SN / 16, tx = t % n, tz = t / n | 0; if (tx >= hx && tx < hx + n / 2 && tz >= hz && tz < hz + n / 2) continue; /* the finer ring sits here */ const x = ox + tx * q, y = oz + tz * q; if (!seaTiles(x, y, x + q, y + q) || !boxIn(F0, x, 6, y, x + q, 24, y + q)) continue; p.draw(18, 256, 0, l * SN * SN + t * 256); stats.sea += 256; stats.tiles++; } }
    p.setPipeline(pFar); p.draw(24); p.setPipeline(pSky); p.setBindGroup(0, gf); p.draw(3); p.setBindGroup(0, g0);
    p.setPipeline(pWater); p.setBindGroup(1, gW); for (const [, c] of vis) if (c.w[1]) p.drawIndexed(c.w[1] * 6, 1, 0, c.w[0] * 4); p.end();
    const pass = (view, pl, bg) => { const q = e.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }] }); q.setPipeline(pl); q.setBindGroup(0, bg); q.draw(3); q.end(); };
    tg.dn.forEach((v, i) => pass(v, pDown, tg.bd[i])); for (const [v, b] of tg.bu) pass(v, pUp, b);
    dev.queue.writeBuffer(postB, 0, new Float32Array([s.exposure, s.bloom ?? .07, s.focus || 60, s.blur || 0, s.vignette ?? .32, s.sat ?? .95, s.time % 64, s.sharp ?? .16, ...(s.tint || [1, 1, 1]), 1])); pass(ctx.getCurrentTexture().createView(), pPost, tg.gp); dev.queue.submit([e.finish()]);
    if (!wait) { wait = true; const t0 = performance.now(); dev.queue.onSubmittedWorkDone().then(() => { busy += (performance.now() - t0 - busy) * .12; wait = false; }, () => {}); } // how long the chip needs for a frame
  }
  return { kind: 'webgpu', get ms() { return busy; }, dev, render, giStep, gi, errs, get stats() { return { ...stats, W, H, gi: gi.iter, cells: nCell }; }, info: adapter.info || {} };
}
