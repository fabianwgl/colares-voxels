// WGSL for the village itself: rays walk through three nested grids (1.2 m bricks, 0.3 m voxels, 7.5 cm cuts),
// then a temporal pass turns the jittered frames into one smooth picture.
import { LIT, ALBEDO, SEE, FULL } from './shaders.js';
import { M } from './materials.js';

const MU = /* wgsl */`
struct MU {
  pvp: mat4x4f,   // last frame's camera
  fw: vec4f,      // view direction, near plane
  rx: vec4f,      // half width of the view at distance 1, sample offset x
  ry: vec4f,      // half height of the view at distance 1, sample offset y
  sz: vec4f,      // traced size, final size
  op: vec4f,      // blend of the new frame, softness of the sun, length of the sun ray, history valid
  lod: vec4f,     // size of a pixel at distance 1, frame number, clamp width, reach of the bounce ray (0 is off)
  eye: vec4f,
  pey: vec4f,     // last frame's eye
};
`;

// Direction of the ray through a traced pixel, with this frame's small offset.
const RAY = /* wgsl */`
fn rayDir(pos: vec2f) -> vec3f { let nd = (pos + vec2f(mu.rx.w, mu.ry.w)) / mu.sz.xy * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0); return normalize(mu.fw.xyz + mu.rx.xyz * nd.x + mu.ry.xyz * nd.y); }
`;

// The bounce ray runs on a picture half as wide and high. Each of its pixels stands for one of four traced pixels, a different one every frame.
const HALF = /* wgsl */`
fn spot(h: vec2i) -> vec2i { let k = u32(mu.lod.y) & 3u; return min(h * 2 + vec2i(i32(k & 1u), i32((k >> 1u) ^ (k & 1u))), vec2i(mu.sz.xy) - 1); }
`;

export const TRACE = /* wgsl */`
@group(1) @binding(0) var topT: texture_3d<u32>;
@group(1) @binding(1) var<storage, read> brk: array<vec4u>;
@group(1) @binding(2) var<storage, read> rec: array<u32>;
@group(1) @binding(3) var<storage, read> mic: array<vec4u>;
@group(1) @binding(4) var<uniform> mu: MU;
@group(1) @binding(5) var blueT: texture_2d<f32>;
struct Hit { t: f32, n: vec3f, m: u32, c: vec3i, o: f32 }; // distance or -1, face normal, material, small voxel, 1 when the ray went through a wall that thins out

fn recAt(w: vec4u, bit: u32) -> u32 { let hi = bit >= 32u; let word = select(w.x, w.y, hi); let one = 1u << (bit & 31u); return rec[w.z + countOneBits(word & (one - 1u)) + select(0u, countOneBits(w.x), hi)]; }
fn filled(p: vec3f) -> bool { let v = vec3i(floor(p)); if (any(vec3u(v) >= vec3u(f.box.xyz))) { return false; } let e = textureLoad(topT, v >> vec3u(2u), 0).x; if (e < 256u) { return e > 127u; } let w = brk[e - 256u]; let q = vec3u(v) & vec3u(3u); let b = q.x | (q.y << 2u) | (q.z << 4u); return ((select(w.x, w.y, b >= 32u) >> (b & 31u)) & 1u) == 1u; }
// see: rays may pass through whatever hides the player. big: past this distance only whole voxels are tested.
fn march(o: vec3f, dir: vec3f, tmin: f32, tmax: f32, open: bool, thin: f32, big: f32) -> Hit {
  // the hole only opens where there is air beside the player, so it never shows the inside of a cliff
  var see = open; if (open) { let a = f.ply.xyz - o; let L = length(a); see = !filled(o + dir * (L * L / max(dot(dir, a), 1e-3))); }
  let d = select(dir, vec3f(1e-6), abs(dir) < vec3f(1e-6)); let inv = 1.0 / d; let ai = abs(inv); let pos = d > vec3f(0.0); let st = select(vec3i(-1), vec3i(1), pos); let up = select(vec3f(0.0), vec3f(1.0), pos);
  let WD = f.box.xyz; var h: Hit; h.t = -1.0; let ta = -o * inv; let tb = (vec3f(WD) - o) * inv; let lo = min(ta, tb); let hi = max(ta, tb);
  var t = max(max(lo.x, max(lo.y, lo.z)), tmin); let te = min(min(hi.x, min(hi.y, hi.z)), tmax); if (t >= te) { return h; }
  var v = clamp(vec3i(floor(o + d * t)), vec3i(0), WD - 1); let ex = lo.x >= t; let ey = !ex && lo.y >= t; var nm = vec3<bool>(ex, ey, !(ex || ey));
  for (var i = 0; i < 160; i++) {
    if (any(vec3u(v) >= vec3u(WD))) { return h; }
    let b = v >> vec3u(2u); let e = textureLoad(topT, b, 0).x;
    if (e < 256u) { // nothing kept for e - 1 bricks around (127 masks the mark for buried ground): jump to the edge of that cube
      let r = i32(max(e & 127u, 1u)) - 1; let l = (b - r) * 4; let u = (b + r + 1) * 4; let tp = (select(vec3f(l), vec3f(u), pos) - o) * inv;
      let sx = tp.x < tp.y && tp.x < tp.z; let sy = !sx && tp.y < tp.z; nm = vec3<bool>(sx, sy, !(sx || sy)); t = min(tp.x, min(tp.y, tp.z)); if (t >= te) { return h; }
      v = select(clamp(vec3i(floor(o + d * t)), l, u - 1), select(l - 1, u, pos), nm); continue;
    }
    let w = brk[e - 256u]; let lb = b * 4; var tm = (vec3f(v) + up - o) * inv;
    for (var j = 0; j < 12; j++) {
      let q = vec3u(v - lb); let bit = q.x | (q.y << 2u) | (q.z << 4u);
      if (((select(w.x, w.y, bit >= 32u) >> (bit & 31u)) & 1u) == 1u) {
        let r = recAt(w, bit);
        if ((r & 0x80000000u) == 0u) {
          let p = o + d * t; if (!(see && seeThrough(p, thin))) { h.t = t; h.n = select(vec3f(0.0), -vec3f(st), nm); h.m = r; h.c = clamp(vec3i(floor(p * 4.0)), v * 4, v * 4 + 3); return h; } h.o = 1.0;
        } else {
          let k = (r & 0x7fffffffu) * 2u; let A = mic[k];
          if (t > big) { // too far to tell small voxels apart
            if ((A.w & 255u) > 26u) { h.t = t; h.n = select(vec3f(0.0), -vec3f(st), nm); h.m = (A.w >> 8u) & 255u; h.c = clamp(vec3i(floor((o + d * t) * 4.0)), v * 4, v * 4 + 3); return h; }
          } else {
            let fo = (o - vec3f(v)) * 4.0; let fd = d * 4.0; var u = clamp(vec3i(floor(fo + fd * t)), vec3i(0), vec3i(3)); var tu = (vec3f(u) + up - fo) * inv * 0.25; let au = ai * 0.25; var tt = t; var mm = nm;
            for (var s = 0; s < 10; s++) {
              let ub = u32(u.x | (u.y << 2u) | (u.z << 4u));
              if (((select(A.x, A.y, ub >= 32u) >> (ub & 31u)) & 1u) == 1u) { if (see && seeThrough(o + d * tt, thin)) { h.o = 1.0; } else {
                let sel = (mic[k + 1u][ub >> 4u] >> ((ub & 15u) * 2u)) & 3u; h.t = tt; h.n = select(vec3f(0.0), -vec3f(st), mm); h.m = (A.z >> (sel * 8u)) & 255u; h.c = v * 4 + u; return h; }
              }
              let sx = tu.x < tu.y && tu.x < tu.z; let sy = !sx && tu.y < tu.z; mm = vec3<bool>(sx, sy, !(sx || sy)); tt = min(tu.x, min(tu.y, tu.z)); tu += select(vec3f(0.0), au, mm); u += select(vec3i(0), st, mm);
              if (any(vec3u(u) > vec3u(3u))) { break; }
            }
          }
        }
      }
      let sx = tm.x < tm.y && tm.x < tm.z; let sy = !sx && tm.y < tm.z; nm = vec3<bool>(sx, sy, !(sx || sy)); t = min(tm.x, min(tm.y, tm.z)); if (t >= te) { return h; }
      tm += select(vec3f(0.0), ai, nm); v += select(vec3i(0), st, nm); if (any((v >> vec3u(2u)) != b)) { break; }
    }
  }
  return h;
}
fn fineSolid(c: vec3i) -> f32 { // is there a small voxel here
  let v = c >> vec3u(2u); if (any(vec3u(v) >= vec3u(f.box.xyz))) { return 0.0; } let e = textureLoad(topT, v >> vec3u(2u), 0).x; if (e < 256u) { return 0.0; }
  let w = brk[e - 256u]; let q = vec3u(v & vec3i(3)); let bit = q.x | (q.y << 2u) | (q.z << 4u); if (((select(w.x, w.y, bit >= 32u) >> (bit & 31u)) & 1u) == 0u) { return 0.0; }
  let r = recAt(w, bit); if ((r & 0x80000000u) == 0u) { return 1.0; } let u = vec3u(c & vec3i(3)); let ub = u.x | (u.y << 2u) | (u.z << 4u); let A = mic[(r & 0x7fffffffu) * 2u]; return f32((select(A.x, A.y, ub >= 32u) >> (ub & 31u)) & 1u);
}
fn bigSolid(v: vec3i) -> f32 { if (any(vec3u(v) >= vec3u(f.box.xyz))) { return 0.0; } let b = v >> vec3u(2u); let k = u32((b.z * f.grid.x + b.x) * f.grid.y + b.y) * 2u; let l = vec3u(v & vec3i(3)); return f32((occ[k + (l.z >> 1u)] >> (l.x + ((l.z & 1u) << 4u) + (l.y << 2u))) & 1u); }
fn cornerAo(a: f32, b: f32, c: f32) -> f32 { return select(1.0 - (a + b + c) * 0.3333, 0.0, a + b > 1.5); }
// Classic voxel occlusion: darkness at the four corners of a face, blended across it.
fn faceDark(c: vec3i, n: vec3i, uv: vec2f, fine: bool) -> f32 {
  let u = select(vec3i(1, 0, 0), vec3i(0, 0, 1), n.x != 0); let v = select(vec3i(0, 1, 0), vec3i(0, 0, 1), n.y != 0); let o = c + n; var s: array<f32, 8>;
  if (fine) { s = array<f32, 8>(fineSolid(o - u), fineSolid(o + u), fineSolid(o - v), fineSolid(o + v), fineSolid(o - u - v), fineSolid(o + u - v), fineSolid(o - u + v), fineSolid(o + u + v)); }
  else { s = array<f32, 8>(bigSolid(o - u), bigSolid(o + u), bigSolid(o - v), bigSolid(o + v), bigSolid(o - u - v), bigSolid(o + u - v), bigSolid(o - u + v), bigSolid(o + u + v)); }
  return mix(mix(cornerAo(s[0], s[2], s[4]), cornerAo(s[1], s[2], s[5]), uv.x), mix(cornerAo(s[0], s[3], s[6]), cornerAo(s[1], s[3], s[7]), uv.x), uv.y);
}
`;

// Colour of one small voxel: its own shade first, then slower changes over a wall, a rock face or a meadow.
const TINT = /* wgsl */`
fn tint(m: u32, c: vec3i, d: u32, keep: f32, big: f32) -> vec3f {
  let A = mats[m * 2u]; let B = mats[m * 2u + 1u]; let pat = u32(B.x + 0.5); let r = h1(c); let r2 = h1(c.zxy + 31); let v = c >> vec3u(2u); let P = vec3f(c) * 0.25;
  var col = A.rgb; var k = ((r - 0.5) * 1.7 * keep + (h1(v + 977) - 0.5) * 0.5 * big) * A.a; var broad = 0.0;
  switch pat {
    case 1u: { broad = (vn(P * vec3f(0.05, 0.42, 0.05)) - 0.5) * 0.3 + (vn(P * 0.13) - 0.5) * 0.3 + (vn(P * 0.8) - 0.5) * 0.16 * big; col = mix(col, col * vec3f(1.14, 0.93, 0.76), vn(P * 0.045 + 9.0)); }
    case 3u, 4u: { broad = (vn(P * 0.08) - 0.5) * 0.2 + (vn(P * 0.4) - 0.5) * 0.1 * big; }
    case 5u: { broad = (vn(P * vec3f(0.11, 0.0, 0.11)) - 0.5) * 0.42; col = mix(col, col * vec3f(1.4, 1.1, 0.8), smoothstep(0.4, 0.8, vn(P * vec3f(0.045, 0.0, 0.045) + 4.0)) * 0.7 + r2 * 0.12); }
    case 6u: { broad = (vn(P * vec3f(0.1, 0.3, 0.1)) - 0.5) * 0.14 + (vn(P * 0.7) - 0.5) * 0.08 * big; }
    case 7u: { let side = select(c.x, c.z, d < 2u); let pl = select(side, c.z, d == 2u); k += (h1(vec3i(pl >> 2u, 4, select(c.y, c.x, d == 2u) >> 5u)) - 0.5) * 0.24 * big + (h1(vec3i(pl, 9, select(c.y, c.x, d == 2u) >> 3u)) - 0.5) * 0.12 * keep; }
    case 9u: { broad = (vn(P * 0.32) - 0.5) * 0.46; if (col.g > col.r) { col = mix(col, col * vec3f(1.38, 1.16, 0.72), select(0.0, 0.3, d == 2u) + r2 * 0.16); } }
    case 10u: { broad = (vn(P * vec3f(0.09, 0.05, 0.09)) - 0.5) * 0.06 + (vn(P * 1.1) - 0.5) * 0.035 * big; let run = vn(P * vec3f(0.55, 0.06, 0.55) + 3.0) * 0.7 + vn(P * vec3f(1.6, 0.12, 1.6)) * 0.3; col *= mix(vec3f(1.0), vec3f(0.84, 0.775, 0.67), smoothstep(0.62, 0.9, run) * 0.42); }
    case 11u: { broad = (vn(P * 0.06) - 0.5) * 0.14; }
    case 14u: { broad = (vn(P * 0.2) - 0.5) * 0.4; }
    case 15u: { k += (h1(vec3i(c.x >> 1u, c.y, c.z >> 1u)) - 0.5) * 0.2 * keep; broad = (vn(P * 0.3) - 0.5) * 0.24; }
    case 16u: { let w = f32(c.z) + sin(f32(c.x) * 0.105) * 10.4; let s = w - floor(w / 36.0) * 36.0; if (s < 13.0) { col = vec3f(0.075, 0.08, 0.09); } k += (r - 0.5) * 0.2 * keep; }
    default: {}
  }
  return col * max(1.0 + broad + k, 0.05) * mix(vec3f(1.0), mix(vec3f(0.96, 1.0, 1.05), vec3f(1.05, 1.0, 0.94), r2), A.a * 2.5 * keep);
}
// One bounce: what a point sees along a random ray, read from the surface it hits or from the light volume farther out.
fn gather(p: vec3f, n: vec3f, px: vec2f, big: f32) -> vec3f {
  let j = hash2(px + 41.0, mu.lod.y % 256.0); let a = j.x * 6.28318; let z = 1.0 - 2.0 * j.y; let s = sqrt(max(1.0 - z * z, 0.0)); let bd = normalize(n * 1.001 + vec3f(s * cos(a), s * sin(a), z)); let q = march(p + n * 0.012 + bd * 0.006, bd, 0.0, mu.lod.w, false, 0.0, big);
  if (q.t < 0.0) { return ambient(p + bd * mu.lod.w, bd); }
  let hp = p + bd * q.t; let k = select(select(4u, 2u, q.n.y != 0.0), 0u, q.n.x != 0.0) + select(1u, 0u, q.n.x + q.n.y + q.n.z > 0.0); let B = mats[q.m * 2u]; var sun = max(dot(q.n, f.sun.xyz), 0.0); if (sun > 0.0) { sun *= sunShadow(hp, q.n); }
  return B.rgb * (f.sunc.rgb * sun + unpackGi(giDir(hp + q.n * 1.5, k), q.n));
}
`;

const RAYS = LIT + ALBEDO + SEE + MU + TRACE + RAY + HALF + FULL + /* wgsl */`
fn hash2(p: vec2f, k: f32) -> vec2f { let q = vec2i(floor(p)); return fract(vec2f(textureLoad(blueT, q & vec2i(63), 0).x, textureLoad(blueT, (q.yx + vec2i(23, 41)) & vec2i(63), 0).x) + k * vec2f(0.7548776662, 0.5698402910)); } // blue noise over the picture, evenly spread over time
` + TINT;
export const MARCH = RAYS + /* wgsl */`
struct Out { @location(0) a: vec4f, @location(1) t: vec4f, @location(2) l: vec4f }; // colour and corner shade, distance and what was hit, light that still has grain
@fragment fn fs(i: VO) -> Out {
  var r: Out; r.a = vec4f(0.0); r.t = vec4f(0.0); r.l = vec4f(0.0); let dir = rayDir(i.pos.xy);
  let h = march(f.cam.xyz, dir, 0.0, 1e5, f.ply.w > 0.5, fract(raster(i.pos.xy) + (mu.lod.y % 4096.0) * 0.41421356), 0.85 / mu.lod.x); if (h.t < 0.0) { return r; }
  let pat = u32(mats[h.m * 2u + 1u].x + 0.5); let road = pat == 18u; // the edges of the small steps of a sloping road count as its surface, and no step throws a shadow on the next: otherwise every slope would have black lines across
  var p = f.cam.xyz + dir * h.t; let n = select(h.n, vec3f(0.0, 1.0, 0.0), road); let ni = vec3i(n); let ax = select(select(2u, 1u, ni.y != 0), 0u, ni.x != 0); let d = ax * 2u + select(1u, 0u, n.x + n.y + n.z > 0.0);
  let fp = p * 4.0; let uvf = select(select(fp.xy, fp.xz, ax == 1u), fp.zy, ax == 0u); let uvb = select(select(p.xy, p.xz, ax == 1u), p.zy, ax == 0u);
  var ao = 1.0; if (h.t < 0.3 / mu.lod.x) { ao = mix(0.42, 1.0, faceDark(h.c, ni, fract(uvf), true)); } let v = h.c >> vec3u(2u); ao *= mix(0.5, 1.0, faceDark(v, ni, fract(uvb), false));
  let px = h.t * mu.lod.x; let far = max(0.55 / mu.lod.x - h.t, 2.0) /* small voxels count close to where the ray starts, however far away that is: a cube that is half full would shade its own surface, and the beach had dark stripes */; var light = unpackGi(giDir(p + n * 2.0, d), n); if (mu.lod.w > 0.0) { ao = mix(1.0, ao, 0.55); } else { ao = mix(1.0, ao, 0.72); } if (road) { p.y += 0.27; ao = mix(1.0, ao, 0.35); }
  let leaf = pat == 9u; let nl = dot(n, f.sun.xyz); var sh = 0.0; // sunlight reaching the point, or minus the distance to what blocks it
  if (nl > 0.0 || leaf) { let j = hash2(i.pos.xy, mu.lod.y % 256.0) - 0.5; let sd = normalize(f.sun.xyz + vec3f(j.x, j.y * 0.5, -j.x * 0.6 + j.y) * mu.op.y); let s0 = p + n * 0.012 + sd * 0.004; let q = march(s0, sd, 0.0, mu.op.z, false, 0.0, far); if (q.t >= 0.0) { sh = -max(q.t, 0.001); } else { sh = dynShadow(p, n) * cloudShade(p); if (mu.op.z < 900.0) { sh *= sunShadow(s0 + sd * mu.op.z, sd); } } }
  r.a = vec4f(sqrt(clamp(tint(h.m, h.c, d, 1.0 - smoothstep(0.12, 0.42, px), 1.0 - smoothstep(0.4, 1.6, px)), vec3f(0.0), vec3f(1.0))), ao); r.t = vec4f(h.t, f32(h.m + d * 256u) + h.o * 0.25, 0.0, 0.0); r.l = vec4f(light, sh); return r;
}
`;

// Light bounced once, for a quarter of the traced pixels.
export const BOUNCE = RAYS + /* wgsl */`
@group(2) @binding(0) var hitT: texture_2d<f32>;
@fragment fn fs(i: VO) -> @location(0) vec4f {
  let ip = spot(vec2i(i.pos.xy)); let g = textureLoad(hitT, ip, 0).xy; if (g.x <= 0.0) { return vec4f(0.0); }
  var axes = AXES; let n = axes[u32(g.y + 0.5) >> 8u]; let p = f.cam.xyz + rayDir(vec2f(ip) + 0.5) * g.x; return vec4f(gather(p, n, i.pos.xy, max(0.55 / mu.lod.x - g.x, 2.0)), 1.0);
}
`;

// Smooth the grain of the two random rays over neighbours on the same face, then put colour and light together.
export const SHADE = LIT + ALBEDO + MU + FULL + /* wgsl */`
@group(1) @binding(0) var albT: texture_2d<f32>;
@group(1) @binding(1) var hitT: texture_2d<f32>;
@group(1) @binding(2) var ligT: texture_2d<f32>;
@group(1) @binding(3) var<uniform> mu: MU;
@group(1) @binding(4) var blueT: texture_2d<f32>;
@group(1) @binding(5) var bouT: texture_2d<f32>;
` + RAY + HALF + /* wgsl */`
@fragment fn fs(i: VO) -> @location(0) vec4f {
  let ip = vec2i(i.pos.xy); let g = textureLoad(hitT, ip, 0).xy; if (g.x <= 0.0) { return vec4f(0.0); }
  let code = u32(g.y + 0.5); let m = code & 255u; let d = code >> 8u; var axes = AXES; let n = axes[d]; let p = f.cam.xyz + rayDir(i.pos.xy) * g.x; let own = textureLoad(ligT, ip, 0); let alb = textureLoad(albT, ip, 0);
  let hi = vec2i(mu.sz.xy) - 1; let px = g.x * mu.lod.x; let R = mu.sz.y / 120.0; let turn = 6.28318 * fract(textureLoad(blueT, (ip + 17) & vec2i(63), 0).x + mu.lod.y * 0.618034); let N = 8;
  var light = own.rgb; var far = 0.0; var blocked = 0.0; var open = 0.0; if (own.a < 0.0) { far = -own.a; blocked = 1.0; } else { open = 1.0; }
  for (var k = 0; k < N; k++) {
    let an = turn + f32(k) * 2.39996; let q = clamp(ip + vec2i(round(vec2f(cos(an), sin(an)) * sqrt((f32(k) + 0.6) / f32(N)) * R)), vec2i(0), hi); let e = textureLoad(hitT, q, 0).xy; if (e.x <= 0.0 || (u32(e.y + 0.5) >> 8u) != d) { continue; }
    let off = abs(dot(f.cam.xyz + rayDir(vec2f(q) + 0.5) * e.x - p, n)); let s = textureLoad(ligT, q, 0); if (off > 0.6) { continue; } if (s.a < 0.0) { far -= s.a; blocked += 1.0; } else { open += 1.0; }
  }
  if (mu.lod.w > 0.0) { // bounced light: the nearest samples on the same face
    var sum = vec3f(0.0); var wl = 0.0; let hh = (hi + 1) / 2 - 1; for (var k = 0; k < 13; k++) {
      let an = turn + f32(k) * 2.39996; let q = clamp((ip + vec2i(round(vec2f(cos(an), sin(an)) * sqrt(f32(k) / 13.0) * R))) / 2, vec2i(0), hh); let fq = spot(q); let e = textureLoad(hitT, fq, 0).xy; if (e.x <= 0.0 || (u32(e.y + 0.5) >> 8u) != d) { continue; }
      let off = abs(dot(f.cam.xyz + rayDir(vec2f(fq) + 0.5) * e.x - p, n)); let w = 1.0 - smoothstep(0.2, 0.8, off); sum += textureLoad(bouT, q, 0).rgb * w; wl += w;
    } light = mix(light, sum / max(wl, 1e-3), 0.8 * min(wl, 1.0));
  }
  var sh = max(own.a, 0.0); let rs = min(far / max(blocked, 1.0) * mu.op.y * 0.4 / px, R * 2.2);
  if (blocked > 0.0 && open > 0.0 && rs > 0.5) { // only the soft rim of a shadow needs smoothing, as wide as the rim itself
    var ws = 1.0; for (var k = 0; k < N; k++) {
      let an = turn + 1.3 + f32(k) * 2.39996; let q = clamp(ip + vec2i(round(vec2f(cos(an), sin(an)) * sqrt((f32(k) + 0.6) / f32(N)) * rs)), vec2i(0), hi); let e = textureLoad(hitT, q, 0).xy; if (e.x <= 0.0 || (u32(e.y + 0.5) >> 8u) != d) { continue; }
      let off = abs(dot(f.cam.xyz + rayDir(vec2f(q) + 0.5) * e.x - p, n)); let w = 1.0 - smoothstep(0.1, 0.5, off); sh += max(textureLoad(ligT, q, 0).a, 0.0) * w; ws += w;
    } sh /= ws;
  }
  var s: Surf; s.m = m; s.n = n; s.p = p; s.ao = alb.a; s.alb = alb.rgb * alb.rgb; s.amb = light; s.dyn = 1.0;
  if (p.y < 37.0 && m == ${M.TILEP}u) { s.alb *= 0.85 + 0.9 * pow(1.0 - abs(vn2(floor(p.xz) * 0.55 + f.cam.w * 0.6) * 2.0 - 1.0), 4.0); } // light on the tiles of the pool, as in shaders.js
  let B = mats[m * 2u + 1u]; let pat = u32(B.x + 0.5); var emi = vec3f(0.0);
  if (pat == 8u && B.z > 0.5) { let wnd = h1(vec3i(floor(p - n * 0.02)) / 9); emi = vec3f(1.0, 0.62, 0.26) * windowOn(wnd, p) * (0.7 + 1.5 * wnd) * select(0.0, 1.0, wnd > 0.18); } if (pat == 12u) { emi = vec3f(1.0, 0.74, 0.42) * max(f.gnd.w * lampOn(p.z), B.w * 0.45) * 9.0; } // as in shaders.js: with B.w it burns all day, below the ground
  return vec4f(haze(litBy(s, sh) + emi, p), 1.0);
}
`;

// Blend the traced frame into the running picture. Works at any traced size, so slow devices trace fewer pixels.
export const TAA = MU + RAY + FULL + /* wgsl */`
@group(0) @binding(0) var cur: texture_2d<f32>;
@group(0) @binding(1) var dst: texture_2d<f32>;
@group(0) @binding(2) var old: texture_2d<f32>;
@group(0) @binding(3) var lin: sampler;
@group(0) @binding(4) var<uniform> mu: MU;
@group(0) @binding(5) var oldT: texture_2d<f32>;
struct Out { @location(0) c: vec4f, @location(1) t: vec4f };
fn squash(c: vec4f) -> vec4f { return vec4f(c.rgb / (1.0 + max(c.r, max(c.g, c.b))), c.a); }
fn unsquash(c: vec4f) -> vec4f { return vec4f(c.rgb / max(1.0 - max(c.r, max(c.g, c.b)), 0.004), c.a); }
fn history(uv: vec2f) -> vec4f { // sharp bicubic from five bilinear reads
  let s = mu.sz.zw; let p = uv * s; let c = floor(p - 0.5) + 0.5; let g = p - c; let w0 = g * (-0.5 + g * (1.0 - 0.5 * g)); let w1 = 1.0 + g * g * (-2.5 + 1.5 * g); let w2 = g * (0.5 + g * (2.0 - 1.5 * g)); let w3 = g * g * (-0.5 + 0.5 * g); let wm = w1 + w2; let q = (c + w2 / wm) / s; let a = (c - 1.0) / s; let b = (c + 2.0) / s;
  let o = textureSampleLevel(old, lin, vec2f(q.x, a.y), 0.0) * wm.x * w0.y + textureSampleLevel(old, lin, vec2f(a.x, q.y), 0.0) * w0.x * wm.y + textureSampleLevel(old, lin, q, 0.0) * wm.x * wm.y + textureSampleLevel(old, lin, vec2f(b.x, q.y), 0.0) * w3.x * wm.y + textureSampleLevel(old, lin, vec2f(q.x, b.y), 0.0) * wm.x * w3.y;
  return max(o / (wm.x * w0.y + w0.x * wm.y + wm.x * wm.y + w3.x * wm.y + wm.x * w3.y), vec4f(0.0));
}
@fragment fn fs(i: VO) -> Out {
  let q = i.uv * mu.sz.xy; let b = vec2i(floor(q)); let hi = vec2i(mu.sz.xy) - 1; var sum = vec4f(0.0); var ws = 0.0; var wm = 0.0; var m1 = vec4f(0.0); var m2 = vec4f(0.0); var near = 1e9; var farT = 0.0; var behind = 0.0; var farB = 0.0; var wide = vec4f(0.0); var wd = 0.0; var mine = 0.0; var mip = b; var md = 1e9; let few = max(1.0, mu.sz.z * mu.sz.z / (mu.sz.x * mu.sz.x)); let k = 2.3 * few; // few: how many pixels of the big picture share one ray. A sample counts by its distance in the big picture, so many small pictures add up to a sharp one
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) {
    let ip = clamp(b + vec2i(x, y), vec2i(0), hi); let c = squash(textureLoad(cur, ip, 0)); let ht = textureLoad(dst, ip, 0).xy; let t = ht.x; if (t > 0.0 && fract(ht.y) > 0.1) { behind += 1.0; farB = max(farB, t); } let e = vec2f(ip) + 0.5 + vec2f(mu.rx.w, mu.ry.w) - q; let dd = dot(e, e); let w = exp(-dd * k); sum += c * w; ws += w; let w2 = exp(-dd * 2.3); wide += c * w2; wd += w2; wm = max(wm, w); m1 += c; m2 += c * c; if (t > 0.0) { near = min(near, t); farT = max(farT, t); } if (dd < md) { md = dd; mine = t; mip = ip; } } }
  var r: Out; let now = sum / max(ws, 1e-4); r.t = vec4f(select(mine, near, mine <= 0.0 && near < 1e8), 0.0, 0.0, 0.0); if (r.t.x <= 0.0 && now.a <= 0.0) { r.c = vec4f(0.0); r.t.x = 0.0; return r; }
  let nd = i.uv * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0); let dir = normalize(mu.fw.xyz + mu.rx.xyz * nd.x + mu.ry.xyz * nd.y);
  if (mine > 0.0) { let ax = u32(textureLoad(dst, mip, 0).y + 0.5) >> 9u; let a = rayDir(vec2f(mip) + 0.5)[ax]; let c = dir[ax]; if (abs(c) > 1e-4) { r.t.x = clamp(mine * a / c, near, farT); } } // slide the hit along its face to the middle of the pixel, so the depth does not follow the jitter
  var z = select(2000.0, near, near < 1e8); if (behind > 2.5) { z = farB; } // where a wall in front of the player thins out, a third of the rays or more go through it: then the farthest of them moves on, not the wall, or the ground behind it is smeared while the view turns
  let pc = mu.pvp * vec4f(mu.eye.xyz + dir * z, 1.0); let uv = pc.xy / pc.w * vec2f(0.5, -0.5) + 0.5;
  if (mu.op.w < 0.5 || pc.w <= 0.0 || any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { r.c = unsquash(now); r.t.x = bitcast<f32>(bitcast<u32>(r.t.x) & 0xffffff00u); return r; }
  var same = 0.0; var had = 0.0; { let at = select(near, mine, mine > 0.0); let was = textureLoad(oldT, clamp(vec2i(floor(uv * mu.sz.zw)), vec2i(0), vec2i(mu.sz.zw) - 1), 0).x; let q2 = was * at / max(distance(mu.eye.xyz + dir * at, mu.pey.xyz), 1.0); if (q2 > near * 0.96 && q2 < farT * 1.04) { had = f32(bitcast<u32>(was) & 255u) * 0.125; } else { let go = abs(uv - i.uv) * mu.sz.zw; had = f32(bitcast<u32>(was) & 255u) * select(0.025, 0.125, max(go.x, go.y) < 0.02); } if (mine > 0.0) { let k2 = was / distance(mu.eye.xyz + dir * r.t.x, mu.pey.xyz); same = 1.0 - smoothstep(0.03, 0.12, abs(k2 - 1.0)); if (abs(k2 - 1.0) < 0.02) { r.t.x *= mix(k2, 1.0, 0.1); } } } // a steady depth keeps the line where rock meets water still
  let tiny = same * smoothstep(0.1, 0.4, near * mu.lod.x); // small voxels thinner than a pixel: nine samples do not show the true range, so trust the history more
  let mean = m1 / 9.0; let dev = sqrt(max(m2 / 9.0 - mean * mean, vec4f(0.0))) * mu.lod.z * (1.0 + tiny * 3.5); let h = clamp(squash(history(uv)), mean - dev, mean + dev); let part = max(mu.op.x * sqrt(few) * wm, wm / (had + wm)); let first = mix(wide / max(wd, 1e-4), now, smoothstep(0.0, 1.0, had + wm)); r.c = unsquash(mix(h, first, clamp(part, 0.02 / (few * few), 1.0))); r.t.x = bitcast<f32>((bitcast<u32>(r.t.x) & 0xffffff00u) | u32(min((had + wm) * 8.0 + 0.5, 255.0))); return r; // had: how much this place has gathered so far, kept in the last bits of the depth. Ground that has just come into sight takes the first pictures in full, softly joined, and is sharp sooner
}
`;

// Hand the finished village to the main pass, with its depth and soft edges.
export const PASTE = MU + FULL + /* wgsl */`
@group(0) @binding(0) var img: texture_2d<f32>;
@group(0) @binding(1) var dst: texture_2d<f32>;
@group(0) @binding(2) var<uniform> mu: MU;
struct Out { @location(0) c: vec4f, @builtin(frag_depth) z: f32, @builtin(sample_mask) m: u32 };
const SPOT = array<vec2f, 4>(vec2f(-0.125, -0.375), vec2f(0.375, -0.125), vec2f(-0.375, 0.125), vec2f(0.125, 0.375));
fn slope(ip: vec2i, t: f32, e: vec2i) -> f32 { let hi = vec2i(textureDimensions(dst)) - 1; let a = textureLoad(dst, clamp(ip - e, vec2i(0), hi), 0).x; let b = textureLoad(dst, clamp(ip + e, vec2i(0), hi), 0).x; let l = select(t - a, 1e9, a <= 0.0); let r = select(b - t, 1e9, b <= 0.0); let s = select(r, l, abs(l) < abs(r)); return select(0.0, s, abs(s) < t * 0.03); }
@fragment fn fs(i: VO, @builtin(sample_index) si: u32) -> Out { // each of the four samples gets its own depth, so the line where water meets rock is smooth
  var r: Out; let ip = vec2i(i.pos.xy); let c = textureLoad(img, ip, 0); let t = textureLoad(dst, ip, 0).x; let n = u32(clamp(c.a, 0.0, 1.0) * 4.0 + 0.5); if (t <= 0.0 || n == 0u) { discard; }
  let nd = i.uv * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0); let v = mu.fw.xyz + mu.rx.xyz * nd.x + mu.ry.xyz * nd.y; var at = SPOT; let o = at[si]; let ts = t + slope(ip, t, vec2i(1, 0)) * o.x + slope(ip, t, vec2i(0, 1)) * o.y; r.c = vec4f(c.rgb / max(c.a, 0.01), 1.0 / t); r.z = mu.fw.w / (ts / length(v)); r.m = select(0u, 1u << si, si < n); return r;
}
`;
