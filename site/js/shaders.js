// WGSL for the WebGPU renderer. World units are voxels (0.3 m), y up, west is the open sea.
import { M } from './materials.js';

export const FRAME = /* wgsl */`
struct Frame {
  vp: mat4x4f, ivp: mat4x4f, sm: mat4x4f, dm: mat4x4f,
  cam: vec4f,    // eye, time
  sun: vec4f,    // direction to the light, night 0-1
  sunc: vec4f,   // light colour, cloud shadow strength
  zen: vec4f,    // sky top, sun glow strength
  hor: vec4f,    // sky horizon, haze density
  gnd: vec4f,    // below the horizon, lamp power
  glow: vec4f,   // colour around the sun, star amount
  ply: vec4f,    // player chest, see-through on or off
  res: vec4f,    // width, height, bounce light ready 0-1, quality 0-2
  sea: array<vec4f, 8>, // ring origin x z, cell size; w of the first one: soft light from everywhere, for the narrow lanes of Sintra
  rvp: mat4x4f, lm: mat4x4f, // the view for things placed relative to org, and the sun map of the tram ride
  org: vec4f,    // origin of moving things: the eye during the ride, else zero. w: riding or not
  car: array<vec4f, 3>, // from there to the inside of the tram: x across, y up, z along
  wm: mat4x4f, wn: mat4x4f, // the wide sun map of the ride that is in use, and the next one while it is drawn
  box: vec4i,    // size of the place in voxels: every place has its own
  grid: vec4i, vol: vec4f, // its size in cells of 4 x 4 x 4 voxels, for the bricks and for the light volume: as whole numbers and as fractions
};
@group(0) @binding(0) var<uniform> f: Frame;
`;

const NOISE = /* wgsl */`
// The evening in Sintra (evening.js), in the free fourth numbers of f.sea: 1 the share of the windows that are lit, 2 the least light in them, 3 how far the street lamps are lit, 4 to 6 the palace, whose windows come last. In the village all of them are lit at once.
fn lampOn(z: f32) -> f32 { return clamp((z - f.sea[3].w) / 5.0, 0.0, 1.0); }
fn windowOn(wnd: f32, p: vec3f) -> f32 { var o = 1.0 - wnd; if (distance(p.xz, vec2f(f.sea[4].w, f.sea[5].w)) < f.sea[6].w) { o = 0.55 + o * 0.33; } return smoothstep(o, o + 0.03, f.sea[1].w) * max(f.gnd.w, f.sea[2].w); }
fn hu(p: vec3i) -> u32 { var h = bitcast<u32>(p.x) * 374761393u + bitcast<u32>(p.y) * 1440662683u + bitcast<u32>(p.z) * 668265263u; h = (h ^ (h >> 13u)) * 1274126177u; return h ^ (h >> 16u); }
fn h1(p: vec3i) -> f32 { return f32(hu(p) & 0xffffu) / 65535.0; }
fn vn(p: vec3f) -> f32 {
  let i = vec3i(floor(p)); let a = fract(p); let u = a * a * (3.0 - 2.0 * a);
  return mix(mix(mix(h1(i), h1(i + vec3i(1, 0, 0)), u.x), mix(h1(i + vec3i(0, 1, 0)), h1(i + vec3i(1, 1, 0)), u.x), u.y),
    mix(mix(h1(i + vec3i(0, 0, 1)), h1(i + vec3i(1, 0, 1)), u.x), mix(h1(i + vec3i(0, 1, 1)), h1(i + vec3i(1, 1, 1)), u.x), u.y), u.z);
}
fn vn2(p: vec2f) -> f32 {
  let i = vec2i(floor(p)); let a = fract(p); let u = a * a * (3.0 - 2.0 * a);
  return mix(mix(h1(vec3i(i, 7)), h1(vec3i(i + vec2i(1, 0), 7)), u.x), mix(h1(vec3i(i + vec2i(0, 1), 7)), h1(vec3i(i + vec2i(1, 1), 7)), u.x), u.y);
}
`;

const SKY = /* wgsl */`
fn sky(d: vec3f) -> vec3f {
  let up = 1.0 - exp(-max(d.y, 0.0) * 4.6);
  var c = mix(f.hor.rgb, f.zen.rgb, up);
  let m = max(dot(d, f.sun.xyz), 0.0);
  c += f.glow.rgb * f.zen.w * (pow(m, 5.0) * 0.22 + pow(m, 40.0) * 0.5) * (1.0 - 0.6 * up);
  return mix(c, f.gnd.rgb, smoothstep(0.0, -0.12, d.y));
}
fn haze(c: vec3f, p: vec3f) -> vec3f {
  let v = p - f.cam.xyz; let L = max(length(v), 0.001); let d = v / L;
  let low = exp(-max(p.y - 14.0, 0.0) * 0.011);
  let a = 1.0 - exp(-max(L - 160.0, 0.0) * f.hor.w * (0.55 + 0.75 * low));
  return mix(c, sky(normalize(vec3f(d.x, max(d.y, 0.0) * 0.6 + 0.02, d.z))), a * 0.93);
}
`;

// Everything a lit surface needs: shadows, bounce light and rays through the voxel grid.
const NEAR0 = '86.0', NEAR1 = '120.0'; // where the sharp sun map of the ride hands over to the wide one, see SUN in journey.js
export const LIT = FRAME + /* wgsl */`
@group(0) @binding(1) var<uniform> mats: array<vec4f, 512>; // two per material: rgb jitter, pattern gloss glow variant
@group(0) @binding(2) var smT: texture_depth_2d;
@group(0) @binding(3) var dmT: texture_depth_2d;
@group(0) @binding(4) var cmp: sampler_comparison;
@group(0) @binding(5) var giT: texture_3d<f32>;
@group(0) @binding(6) var lin: sampler;
@group(0) @binding(7) var<storage, read> occ: array<u32>;
@group(0) @binding(8) var colT: texture_3d<f32>;
@group(0) @binding(9) var seaT: texture_2d<f32>; // bed height, distance to rock, smooth shore distance, mask
@group(0) @binding(10) var lmT: texture_depth_2d;
@group(0) @binding(11) var wmT: texture_depth_2d;
const GMAX = 4.0;
const AXES = array<vec3f, 6>(vec3f(1, 0, 0), vec3f(-1, 0, 0), vec3f(0, 1, 0), vec3f(0, -1, 0), vec3f(0, 0, 1), vec3f(0, 0, -1));
` + NOISE + SKY + /* wgsl */`
fn giDir(p: vec3f, k: u32) -> vec4f { let G = f.vol.xyz; let v = min(p, G * 4.0 - p); let fade = smoothstep(-16.0, 10.0, min(v.x, v.z)) * smoothstep(-60.0, 0.0, min(v.y, 0.0)); if (fade <= 0.0) { return vec4f(0.0); } /* towards the edge of the traced place its light dies away, from a little inside on: a hard end shows as a line in the rock, and a long way out as a pale strip at night */ let u = clamp(p * 0.25, vec3f(0.5), G - 0.5); return textureSampleLevel(giT, lin, vec3f(u.x / G.x, u.y / G.y, (u.z + G.z * f32(k)) / (G.z * 6.0)), 0.0) * fade; }
fn hemi(n: vec3f) -> vec3f { return mix(f.gnd.rgb * 1.2, mix(f.hor.rgb, f.zen.rgb, 0.55), n.y * 0.5 + 0.5); }
fn unpackGi(s: vec4f, n: vec3f) -> vec3f  { let c = s.rgb / max(s.a, 0.02); return mix(hemi(n) * 0.75, c * c * GMAX, clamp(s.a * 5.0, 0.0, 1.0) * f.res.z) + hemi(n) * f.sea[0].w; }
fn ambient(p: vec3f, n: vec3f) -> vec3f { // smooth normals blend three directions
  let w = n * n; let q = p + n * 1.6;
  return unpackGi(giDir(q, select(1u, 0u, n.x > 0.0)) * w.x + giDir(q, select(3u, 2u, n.y > 0.0)) * w.y + giDir(q, select(5u, 4u, n.z > 0.0)) * w.z, n);
}
fn wideShadow(p: vec3f, n: vec3f) -> f32 { // the shade of everything further away
  let q = f.wm * vec4f(p + n * 1.1, 1.0); let uv = q.xy * vec2f(0.5, -0.5) + 0.5; let e = max(abs(q.x), abs(q.y)); if (e >= 0.99 || q.z >= 1.0) { return 1.0; }
  let px = 1.0 / f32(textureDimensions(wmT).x); var s = 0.0; for (var y = 0; y <= 1; y++) { for (var x = 0; x <= 1; x++) { s += textureSampleCompareLevel(wmT, cmp, uv + (vec2f(f32(x), f32(y)) - 0.5) * px * 1.3, q.z); } } return mix(s / 4.0, 1.0, smoothstep(0.7, 0.98, e));
}
fn lineShadow(p: vec3f, n: vec3f) -> f32 { // along the line to Sintra two sun maps travel with the tram: a sharp one, and a wide one that takes over softly before the sharp one ends
  let far = smoothstep(${NEAR0}, ${NEAR1}, distance(p.xz, f.cam.xz)); if (far >= 1.0) { return wideShadow(p, n); }
  let q = f.lm * vec4f(p + n * 0.16, 1.0); let uv = q.xy * vec2f(0.5, -0.5) + 0.5; var s = 1.0;
  if (max(abs(q.x), abs(q.y)) < 0.995 && q.z < 1.0) { let px = 1.0 / f32(textureDimensions(lmT).x); s = 0.0; for (var y = 0; y <= 1; y++) { for (var x = 0; x <= 1; x++) { s += textureSampleCompareLevel(lmT, cmp, uv + (vec2f(f32(x), f32(y)) - 0.5) * px * 1.3, q.z); } } s = s / 4.0; }
  if (far <= 0.0) { return s; } return mix(s, wideShadow(p, n), far);
}
fn sunShadow(p: vec3f, n: vec3f) -> f32 {
  if (f.org.w > 0.5 && (p.x > f32(f.box.x) || p.z > f32(f.box.z) || p.z < 0.0)) { return lineShadow(p, n); }
  let q = f.sm * vec4f(p + n * 0.45, 1.0); let uv = q.xy * vec2f(0.5, -0.5) + 0.5;
  if (any(uv <= vec2f(0.0)) || any(uv >= vec2f(1.0)) || q.z >= 1.0) { return 1.0; }
  let px = 1.0 / f32(textureDimensions(smT).x); var s = 0.0;
  if (f.res.w > 1.5) { for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { s += textureSampleCompareLevel(smT, cmp, uv + vec2f(f32(x), f32(y)) * px * 1.25, q.z); } } return s / 9.0; }
  for (var y = 0; y <= 1; y++) { for (var x = 0; x <= 1; x++) { s += textureSampleCompareLevel(smT, cmp, uv + (vec2f(f32(x), f32(y)) - 0.5) * px, q.z); } } return s / 4.0;
}
fn dynShadow(p: vec3f, n: vec3f) -> f32 {
  let q = f.dm * vec4f(p + n * 0.12, 1.0); let uv = q.xy * vec2f(0.5, -0.5) + 0.5;
  if (any(uv <= vec2f(0.01)) || any(uv >= vec2f(0.99)) || q.z >= 1.0 || q.z <= 0.0) { return 1.0; }
  let px = 1.3 / f32(textureDimensions(dmT).x); var s = 0.0;
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { s += textureSampleCompareLevel(dmT, cmp, uv + vec2f(f32(x), f32(y)) * px, q.z); } } return s / 9.0;
}
fn cloudShade(p: vec3f) -> f32 { let q = p.xz + f.sun.xz / max(f.sun.y, 0.25) * -p.y + vec2f(f.cam.w * 3.0, f.cam.w * 1.1); let c = vn2(q * 0.0042) * 0.65 + vn2(q * 0.011) * 0.35; return 1.0 - f.sunc.w * smoothstep(0.52, 0.72, c); }

// March through 4x4x4 bricks, then single voxels. Returns the face normal and distance, or distance -1.
fn trace(o: vec3f, dir: vec3f, tmax: f32) -> vec4f {
  let d = select(dir, vec3f(1e-5), abs(dir) < vec3f(1e-5)); let inv = 1.0 / d; let st = vec3i(sign(d)); let up = step(vec3f(0.0), d);
  var b = vec3i(floor(o * 0.25)); var t = 0.0; var ax = 1; let G = f.grid.xyz;
  for (var i = 0; i < 72; i++) {
    if (any(b < vec3i(0)) || any(b >= G) || t > tmax) { break; }
    let k = u32((b.z * G.x + b.x) * G.y + b.y) * 2u; let w = vec2u(occ[k], occ[k + 1u]);
    if ((w.x | w.y) != 0u) {
      let lo = b * 4; var v = clamp(vec3i(floor(o + d * (t + 1e-3))), lo, lo + 3); var tm = (vec3f(v) + up - o) * inv;
      for (var j = 0; j < 12; j++) {
        let l = vec3u(v - lo); let bit = l.x + ((l.z & 1u) << 4u) + (l.y << 2u);
        if (((select(w.x, w.y, l.z > 1u) >> bit) & 1u) == 1u) { var n = vec3f(0.0); n[ax] = -f32(st[ax]); return vec4f(n, t); }
        let a = select(select(2, 1, tm.y < tm.z), 0, tm.x < min(tm.y, tm.z)); t = tm[a]; tm[a] += abs(inv[a]); v[a] += st[a]; ax = a;
        if (v[a] < lo[a] || v[a] > lo[a] + 3) { break; }
      }
    }
    let tb = ((vec3f(b) + up) * 4.0 - o) * inv; let a = select(select(2, 1, tb.y < tb.z), 0, tb.x < min(tb.y, tb.z)); t = tb[a]; b[a] += st[a]; ax = a;
  }
  return vec4f(0.0, 0.0, 0.0, -1.0);
}
// Light leaving a traced hit: average brick colour under sun, bounce light and lamps.
fn hitLight(p: vec3f, n: vec3f) -> vec3f {
  if (p.y < 14.2 && n.y > 0.5) { return vec3f(0.02, 0.09, 0.11) * (f.sunc.rgb * 0.4 + 0.3); }
  let c = textureLoad(colT, vec3i(floor((p - n * 0.5) * 0.25)), 0); let alb = c.rgb * c.rgb; let k = dot(abs(n), vec3f(0.0, 2.0, 4.0)) + select(1.0, 0.0, n.x + n.y + n.z > 0.0);
  let sun = f.sunc.rgb * max(dot(n, f.sun.xyz), 0.0) * sunShadow(p, n);
  return alb * (sun + unpackGi(giDir(p + n * 2.0, u32(k)), n)) + alb * c.a * vec3f(1.0, 0.72, 0.38) * f.gnd.w * 3.0;
}
`;

// Colour of one voxel. Patterns work on whole voxels, so the picture stays true voxel art.
export const ALBEDO = /* wgsl */`
fn albedo(m: u32, c: vec3i, d: u32, keep: f32) -> vec3f {
  let A = mats[m * 2u]; let B = mats[m * 2u + 1u]; let pat = u32(B.x + 0.5); let r = h1(c); let r2 = h1(c.zxy + 31); let side = select(c.x, c.z, d < 2u); let P = vec3f(c);
  var col = A.rgb; var k = (r - 0.5) * 2.0 * A.a; var broad = 0.0;
  switch pat {
    case 1u: { broad = (vn(P * vec3f(0.05, 0.42, 0.05)) - 0.5) * 0.42 + (vn(P * 0.13) - 0.5) * 0.22; col = mix(col, col * vec3f(1.12, 0.94, 0.8), vn(P * 0.045 + 9.0)); }
    case 2u: { let s = select(c.x, c.z, B.w > 0.5); let row = select(c.z, c.x, B.w > 0.5); k += select(-0.13, 0.1, (s & 1) == 0) + (h1(vec3i(s, 3, row / 3)) - 0.5) * 0.24; broad = (vn(P * 0.09) - 0.5) * 0.22; col = mix(col, col * vec3f(1.05, 1.3, 1.45), step(0.86, h1(vec3i(s, 9, row / 3))) * 0.55); }
    case 3u: { k += (h1(vec3i(c.x, 5, c.z)) - 0.5) * 0.1; broad = (vn(P * 0.07) - 0.5) * 0.14; }
    case 4u: { let row = c.y; let st = i32(floor(f32(side + i32(h1(vec3i(row, 2, 2)) * 9.0)) / 2.0)); let q = h1(vec3i(st, row, select(c.z, c.x, d < 2u) / 3)); k = (q - 0.5) * 0.5 + (r - 0.5) * 0.1; broad = (vn(P * 0.08) - 0.5) * 0.2; col = mix(col, col * vec3f(0.86, 0.95, 1.12), h1(vec3i(st, row, 77)) * 0.7); }
    case 5u: { broad = (vn(P * vec3f(0.11, 0.0, 0.11)) - 0.5) * 0.42; col = mix(col, col * vec3f(1.4, 1.1, 0.8), smoothstep(0.4, 0.8, vn(P * vec3f(0.045, 0.0, 0.045) + 4.0)) * 0.7 + r2 * 0.12); }
    case 6u: { broad = (vn(P * vec3f(0.1, 0.3, 0.1)) - 0.5) * 0.14; k += sin((P.x + vn(P * 0.08) * 14.0) * 0.8 + P.z * 0.3) * 0.022; }
    case 7u: { let plank = select(c.x + c.z, c.z, d == 2u); k += (h1(vec3i(plank, 4, select(c.y, c.x, d == 2u) / 9)) - 0.5) * 0.26; }
    case 9u: { broad = (vn(P * 0.32) - 0.5) * 0.46; if (col.g > col.r) { col = mix(col, col * vec3f(1.38, 1.16, 0.72), select(0.0, 0.3, d == 2u) + r2 * 0.16); } }
    case 10u: { broad = (vn(P * vec3f(0.09, 0.05, 0.09)) - 0.5) * 0.075; }
    case 11u, 18u: { broad = (vn(P * 0.06) - 0.5) * 0.14; }
    case 14u: { broad = (vn(P * 0.2) - 0.5) * 0.4; }
    case 15u: { k += (h1(vec3i(c.x, c.y, c.z / 3)) - 0.5) * 0.24; }
    case 16u: { // black and white wave paving, as laid on Portuguese squares
      let w = f32(c.z) + sin(f32(c.x) * 0.42) * 2.6; let s = w - floor(w / 9.0) * 9.0; if (s < 3.2) { col = vec3f(0.075, 0.08, 0.09); } k += (h1(vec3i(c.x, 5, c.z)) - 0.5) * 0.12; }
    default: {}
  }
  return col * max(1.0 + broad + k * keep, 0.05) * mix(vec3f(1.0), mix(vec3f(0.96, 1.0, 1.05), vec3f(1.05, 1.0, 0.94), r2), A.a * 2.5 * keep);
}
struct Surf { alb: vec3f, n: vec3f, p: vec3f, ao: f32, m: u32, amb: vec3f, dyn: f32 };
fn lit(s0: Surf) -> vec3f {
  var s = s0; let pat = u32(mats[s.m * 2u + 1u].x + 0.5); let leaf = pat == 9u;
  if (pat == 18u) { s.n = vec3f(0.0, 1.0, 0.0); s.ao = mix(s.ao, 1.0, 0.6); } // the edges of the small steps get the light of the road itself, or every slope would have black lines across
  let nl = dot(s.n, f.sun.xyz); var sh = 0.0; if (nl > 0.0 || leaf) { sh = sunShadow(s.p, select(s.n, f.sun.xyz, leaf && nl <= 0.0)) * s.dyn * cloudShade(s.p); }
  return litBy(s, sh);
}
fn litBy(s: Surf, sh: f32) -> vec3f {
  let B = mats[s.m * 2u + 1u]; let pat = u32(B.x + 0.5); let V = normalize(f.cam.xyz - s.p); let nl = dot(s.n, f.sun.xyz); let leaf = pat == 9u;
  let sun = f.sunc.rgb * select(max(nl, 0.0), max(nl, 0.0) * 0.72 + 0.2, leaf) * sh;
  var c = s.alb * (sun * mix(0.72, 1.0, s.ao) + s.amb * mix(0.26, 0.92, s.ao));
  if (B.y > 0.02) { // gloss: sky reflection plus a sun glint
    let R = reflect(-V, s.n); let fr = 0.04 + 0.96 * pow(1.0 - clamp(dot(V, s.n), 0.0, 1.0), 5.0); let H = normalize(V + f.sun.xyz);
    let pw = mix(12.0, 260.0, B.y); c += (sky(vec3f(R.x, abs(R.y) * 0.8 + 0.08, R.z)) * fr * B.y * mix(0.35, 1.0, s.ao) * 0.9 + f.sunc.rgb * sh * pow(max(dot(H, s.n), 0.0), pw) * B.y * (0.12 + pw * 0.012));
  }
  return c;
}
`;

const UNPACK = /* wgsl */`
fn origin(q: vec2u) -> vec3f { return vec3f(f32(q.x & 1023u), f32((q.x >> 10u) & 511u), f32((q.x >> 19u) & 1023u)); } // the same packing as in mesh.js
fn facing(q: vec2u) -> u32 { return q.x >> 29u; }
fn corner(q: vec2u, c: u32, grow: f32) -> vec3f {
  let d = facing(q); let flip = d == 0u || d == 2u || d == 5u; let cu = f32(select(c & 1u, c >> 1u, flip)); let cv = f32(select(c >> 1u, c & 1u, flip));
  let o = origin(q); let u = cu * f32((q.y & 63u) + 1u) + (cu * 2.0 - 1.0) * grow; let v = cv * f32(((q.y >> 6u) & 63u) + 1u) + (cv * 2.0 - 1.0) * grow; let s = f32(1u - (d & 1u));
  switch d >> 1u { case 0u: { return o + vec3f(s, v, u); } case 1u: { return o + vec3f(u, s, v); } default: { return o + vec3f(u, v, s); } }
}
fn faceAo(q: vec2u, p: vec3f) -> f32 { // bilinear between the four corner values
  let ax = facing(q) >> 1u; let o = origin(q); let l = p - o; let a = q.y >> 20u;
  var uv = l.xy; if (ax == 0u) { uv = l.zy; } if (ax == 1u) { uv = l.xz; } uv = clamp(uv / vec2f(f32((q.y & 63u) + 1u), f32(((q.y >> 6u) & 63u) + 1u)), vec2f(0.0), vec2f(1.0));
  return mix(mix(f32(a & 3u), f32((a >> 2u) & 3u), uv.x), mix(f32((a >> 4u) & 3u), f32((a >> 6u) & 3u), uv.x), uv.y) / 3.0;
}
fn insideFace(q: vec2u, p: vec3f) -> vec3f { // keep samples on the face so neighbour voxels never bleed in
  let ax = facing(q) >> 1u; let o = origin(q); let w = f32((q.y & 63u) + 1u); let h = f32(((q.y >> 6u) & 63u) + 1u);
  var e = vec3f(w, h, 1.0); if (ax == 0u) { e = vec3f(1.0, h, w); } if (ax == 1u) { e = vec3f(w, 1.0, h); } return clamp(p, o + 0.004, o + e - 0.004);
}
fn edgeLine(p: vec3f, ax: u32, px: f32) -> f32 { let t = abs(fract(p) - 0.5); var a = max(t.x, t.y); if (ax == 0u) { a = max(t.y, t.z); } if (ax == 1u) { a = max(t.x, t.z); } let w = max(0.045, px * 0.7); return smoothstep(0.5 - w * 1.8, 0.5 - w * 0.3, a) * (1.0 - smoothstep(0.1, 0.34, px)); }
`;

export const SEE = /* wgsl */`
fn raster(pos: vec2f) -> f32 { let b = vec2u(pos) & vec2u(3u); let y = b.x ^ b.y; return f32((y & 1u) * 8u + (b.x & 1u) * 4u + ((y >> 1u) & 1u) * 2u + ((b.x >> 1u) & 1u)) / 16.0; }
fn seeThrough(p: vec3f, at: f32) -> bool { // true when this pixel hides the player and should thin out, at: its place in the raster, 0-1
  let a = f.ply.xyz - f.cam.xyz; let L = length(a); let u = a / L; let v = p - f.cam.xyz; let t = dot(v, u); let r = length(v - u * t); if (f.ply.w < 0.5 || t > L - 2.4) { return false; }
  let k = smoothstep(2.4 * f.ply.w, 6.0 * f.ply.w, r + max(t - L + 8.0 * f.ply.w, 0.0) * 0.6); return k <= at;
}
`;
export const WORLD = LIT + ALBEDO + UNPACK + SEE + /* wgsl */`
@group(1) @binding(0) var<storage, read> quads: array<vec2u>;
struct VO { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) @interpolate(flat) q: vec2u };
@vertex fn vs(@builtin(vertex_index) vi: u32) -> VO {
  let q = quads[vi >> 2u]; let o = origin(q); var r: VO;
  r.wp = corner(q, vi & 3u, clamp(distance(o, f.cam.xyz) * 0.00035, 0.001, 0.09)); r.pos = f.vp * vec4f(r.wp, 1.0); r.q = q; return r;
}
fn shadeWorld(i: VO, px: f32) -> vec4f {
  let d = facing(i.q); let ax = d >> 1u; let n = AXES[d]; let m = (i.q.y >> 12u) & 255u; let p = insideFace(i.q, i.wp); let c = vec3i(floor(p));
  let keep = 1.0 - smoothstep(0.35, 1.5, px); var s: Surf; s.m = m; s.n = n; s.p = i.wp; s.ao = faceAo(i.q, i.wp);
  s.alb = albedo(m, c, d, keep); s.alb *= 1.0 - edgeLine(p, ax, px) * 0.085;
  let B = mats[m * 2u + 1u]; let pat = u32(B.x + 0.5); var emi = vec3f(0.0);
  if (pat == 8u && B.z > 0.5) { let wnd = h1(vec3i(c.x / 9, c.y / 9, c.z / 9)); emi = vec3f(1.0, 0.62, 0.26) * windowOn(wnd, p) * (0.7 + 1.5 * wnd) * select(0.0, 1.0, wnd > 0.18); }
  if (pat == 12u) { emi = vec3f(1.0, 0.74, 0.42) * max(f.gnd.w * lampOn(p.z), B.w * 0.45) * 9.0; } // B.w: below the ground, where lamps burn all day
  if (c.y < 37 && m == ${'${TILEP}'}u) { let q = p.xz * 0.55 + vec2f(f.cam.w * 0.7, f.cam.w * 0.4); s.alb *= 0.85 + 0.9 * pow(1.0 - abs(vn2(floor(p.xz) * 0.55 + f.cam.w * 0.6) * 2.0 - 1.0), 4.0) + q.x * 0.0; }
  s.amb = unpackGi(giDir(i.wp + n * 2.0, d), n); s.dyn = dynShadow(i.wp, n);
  let L = distance(i.wp, f.cam.xyz); return vec4f(haze(lit(s) + emi, i.wp), 1.0 / L);
}
@fragment fn fs(i: VO) -> @location(0) vec4f { let w = fwidth(i.wp); return shadeWorld(i, max(w.x, max(w.y, w.z))); }
// Same surface, but anything between the camera and the player thins out in an ordered dither.
@fragment fn fsNear(i: VO) -> @location(0) vec4f {
  let w = fwidth(i.wp); if (seeThrough(i.wp, raster(i.pos.xy))) { discard; }
  return shadeWorld(i, max(w.x, max(w.y, w.z)));
}
`;

// Small models: characters, animals, furniture, clouds, spray. One instance is a 3x4 matrix plus tint and mode.
const INST = /* wgsl */`
struct Inst { a: vec4f, b: vec4f, c: vec4f, t: vec4f };
@group(1) @binding(0) var<storage, read> quads: array<vec2u>;
@group(1) @binding(1) var<storage, read> insts: array<Inst>;
fn place(k: Inst, p: vec3f) -> vec3f { let v = vec4f(p, 1.0); return vec3f(dot(k.a, v), dot(k.b, v), dot(k.c, v)); }
`;
export const MODEL = LIT + ALBEDO + UNPACK + SEE + INST + /* wgsl */`
struct VO { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) lp: vec3f, @location(2) @interpolate(flat) q: vec2u, @location(3) @interpolate(flat) n: vec3f, @location(4) @interpolate(flat) t: vec4f, @location(5) g: f32 };
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VO {
  let q = quads[vi >> 2u]; let k = insts[ii]; var r: VO; r.lp = corner(q, vi & 3u, 0.0); r.wp = place(k, r.lp); r.pos = f.vp * vec4f(r.wp, 1.0); r.q = q; r.t = k.t;
  let n = AXES[facing(q)]; r.n = normalize(vec3f(dot(k.a.xyz, n), dot(k.b.xyz, n), dot(k.c.xyz, n)));
  r.g = 0.0; if (k.t.w > 1.5) { r.g = dot(normalize(r.wp - place(k, vec3f(k.t.y, 7.0, k.t.z))), f.sun.xyz) * 0.5 + 0.5; } return r; // clouds: which side of the heap faces the sun
}
// Placed relative to org, so nothing trembles thousands of voxels away from the village.
fn paved(m: u32) -> bool { return m == ${M.ASPHALT}u || m == ${M.LINE}u || m == ${M.COBBLE}u || m == ${M.COBBLEG}u || m == ${M.COBBLEW}u; }
@vertex fn vsRel(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VO {
  let q = quads[vi >> 2u]; let k = insts[ii]; var r: VO; r.lp = corner(q, vi & 3u, 0.0); let v = place(k, r.lp); r.wp = v + f.org.xyz; r.pos = f.rvp * vec4f(v, 1.0); r.q = q; r.t = k.t;
  let n = AXES[facing(q)]; r.n = normalize(vec3f(dot(k.a.xyz, n), dot(k.b.xyz, n), dot(k.c.xyz, n)));
  if (k.t.w < 0.0 && ((q.y >> 6u) & 63u) == 0u) { let m = (q.y >> 12u) & 255u; if (paved(m)) { r.n = vec3f(0.0, 1.0, 0.0); } } // the small steps of a climbing road are lit like its surface
  r.g = 0.0; if (k.t.w > 1.5) { r.g = dot(normalize(v - place(k, vec3f(k.t.y, 7.0, k.t.z))), f.sun.xyz) * 0.5 + 0.5; } return r;
}
// Light around the tram: dim and warm inside, its lamps after sunset, the glow of the windows on whatever passes and the beam of the headlight.
fn tramLight(a: vec3f, p: vec3f, n: vec3f) -> vec3f {
  if (f.org.w < 0.5) { return a; } let v = vec4f(p - f.org.xyz, 1.0); let c = vec3f(dot(f.car[0], v), dot(f.car[1], v), dot(f.car[2], v)); let m = vec3f(dot(f.car[0].xyz, n), dot(f.car[1].xyz, n), dot(f.car[2].xyz, n)); let lamp = f.gnd.w * vec3f(1.0, 0.6, 0.28);
  let q = vec3f(abs(c.x), c.y, abs(c.z)); let into = c.x * m.x < 0.5 || q.x < 3.0; /* the narrow sides of the posts have m.x = 0: asking for its sign let rounding switch them between inside and outside in every frame */ if (q.x < 3.34 && q.y > 2.6 && q.y < 10.15 && q.z < 12.9 && into && (m.z * c.z < 0.5 || q.z < 12.0)) {
    let w = smoothstep(0.4, 3.2, q.x + max(q.z - 8.7, 0.0) * 0.8); let up = smoothstep(2.7, 7.0, c.y); let row = 0.72 + 0.28 * cos(c.z * 1.2566) * up; return a * mix(0.46, 0.82, w) * mix(0.8, 1.15, up) * vec3f(1.05, 0.97, 0.88) + f.sunc.rgb * vec3f(0.12, 0.086, 0.056) * mix(0.8, 1.1, up) + lamp * (0.55 + 0.75 * up) * row; }
  let side = max(vec2f(q.x - 3.4, q.z - 13.0), vec2f(0.0)); let d = length(side); let to = normalize(vec3f(clamp(c.x, -3.0, 3.0), 7.5, clamp(c.z, -12.0, 12.0)) - c); var o = a + lamp * 0.62 * exp(-d * 0.085) * (max(dot(to, m), 0.0) * 0.8 + 0.12) * step(0.1, d);
  let b = c - vec3f(0.0, 4.2, 13.2); let L = length(b); let cone = smoothstep(0.84, 0.985, b.z / max(L, 0.1)); return o + f.gnd.w * vec3f(1.0, 0.82, 0.55) * cone * 520.0 / (L * L + 420.0) * (max(dot(-b / max(L, 0.1), m), 0.0) + 0.05) * step(0.2, b.z);
}
@fragment fn fs(i: VO) -> @location(0) vec4f { return shadeModel(i, fwidth(i.lp)); }
@fragment fn fsNear(i: VO) -> @location(0) vec4f { let w = fwidth(i.lp); if (seeThrough(i.wp, raster(i.pos.xy))) { discard; } return shadeModel(i, w); }
// Ground outside the village: colours vary in 7.5 cm steps, like the cut voxels inside it, and settle to their average far away.
fn turf(base: vec3f, pat: u32, p: vec3f, d: u32, px: f32) -> vec3f {
  let near = 1.0 - smoothstep(0.35, 1.1, px * 4.0); let mid = 1.0 - smoothstep(0.35, 1.1, px * 1.6); let h = h1(vec3i(floor(p * 4.0 + 0.01))); let g = h1(vec3i(floor(p * 1.6 + 9.0))); 
  if (pat != 5u && pat != 9u) { return base * (1.0 + (h - 0.5) * 0.3 * near + (g - 0.5) * 0.2 * mid); }
  let dry = smoothstep(0.3, 0.72, vn(p * 0.045 + 3.0)); let straw = mats[${'${TUFTDRY}'}u * 2u].rgb; let tuft = mats[${'${TUFT}'}u * 2u].rgb; let gold = mats[${'${LEAFGO}'}u * 2u].rgb; let mean = mix(mix(base, tuft, 0.4), straw, 0.08 + 0.3 * dry);
  var c = mean * (1.0 + (g - 0.5) * 0.36 * mid); var t = base * 0.5; if (h > 0.26) { t = tuft; } if (h > 0.56) { t = mix(gold, straw, dry); } if (h > 0.72) { t = base; } if (h > 0.93) { t = mix(gold, straw, 0.4) * 1.15; }
  return mix(c, t * (1.0 + (g - 0.5) * 0.3), near * select(0.55, 0.75, d == 2u));
}
fn shadeModel(i: VO, w: vec3f) -> vec4f {
  if (i.t.w > 0.0005 && i.t.w < 0.002) { let q = vec2u(i.pos.xy) & vec2u(3u); let y = q.x ^ q.y; if (smoothstep(1.5, 2.9, distance(i.wp, f.cam.xyz)) <= f32((y & 1u) * 8u + (q.x & 1u) * 4u + ((y >> 1u) & 1u) * 2u + ((q.x >> 1u) & 1u)) / 16.0 - 0.001) { discard; } } // passengers right in front of the eyes thin out
  // along the line the coarse and the fine version of a thing change places bit by bit, never all at once: both use the same raster, eight times as fine as the voxels of the fine one. First the fine one grows, hidden behind the coarse one, then the coarse one goes, so one never sees the sky through a crown
  if (i.t.w > 0.005 && i.t.w < 0.03) { let rough = i.t.w > 0.015; let k = (i.t.w - select(0.01, 0.02, rough)) * 400.0 - select(0.0, 0.6, rough); let c = vec3i(floor((i.lp - AXES[facing(i.q)] * select(0.5, 0.25, rough) - 1.0) * select(8.0, 16.0, rough) + 0.01)); if ((h1(c + 5) < k) == rough) { discard; } }
  let px = max(w.x, max(w.y, w.z)); let d = facing(i.q); let m = (i.q.y >> 12u) & 255u; let p = insideFace(i.q, i.lp); let L = distance(i.wp, f.cam.xyz);
  if (i.t.w > 1.5) { // clouds: soft light through big white voxels
    let v = normalize(i.wp - f.cam.xyz); let s = max(dot(i.n, f.sun.xyz), 0.0); let back = pow(max(dot(v, f.sun.xyz), 0.0), 5.0); let rise = smoothstep(0.0, 15.0, i.lp.y); let ao = faceAo(i.q, i.lp);
    let shade = clamp(i.g * i.g * 0.5 + rise * 0.3 + s * 0.3 + max(i.n.y, 0.0) * 0.12 - max(-i.n.y, 0.0) * 0.08, 0.0, 1.0) * mix(0.76, 1.0, ao); let amb = mix(f.hor.rgb, f.zen.rgb, 0.34 - rise * 0.12) * (0.56 + 0.16 * rise);
    let c = amb + f.sunc.rgb * (shade * 0.44 + back * 0.14) * mix(1.0, 0.5, f.sun.w); return vec4f(mix(c, sky(v), clamp(i.t.x + smoothstep(2000.0, 9000.0, L) * 0.55, 0.0, 1.0)), 1.0 / L); }
  let land = i.t.w < 0.0; let off = select(vec3f(0.0), i.t.xyz, land); /* pieces of land carry their place, so the pattern runs on from one to the next */
  var s: Surf; s.m = m; s.n = i.n; s.p = i.wp + vec3f(0.0, select(0.0, 1.15, land && paved(m)), 0.0); s.ao = faceAo(i.q, i.lp); s.alb = albedo(m, vec3i(floor(p + off)), d, 1.0 - smoothstep(0.5, 2.0, px)) * select(i.t.rgb, vec3f(1.0), land) * (1.0 - edgeLine(p, d >> 1u, px) * 0.05);
  let B = mats[m * 2u + 1u]; if (land) { s.alb = turf(s.alb, u32(B.x + 0.5), (i.lp + off) * -i.t.w, d, px * -i.t.w); }
  s.amb = tramLight(ambient(i.wp, i.n), i.wp, i.n); s.dyn = dynShadow(i.wp, i.n * 1.5); let pt = u32(B.x + 0.5); var em = select(s.alb * B.z * max(i.t.w, f.gnd.w * 2.0), vec3f(1.0, 0.74, 0.42) * (f.gnd.w * 9.0 + f.org.w * step(L, 14.0) * 2.2), pt == 12u); if (pt == 8u && B.z > 0.5) { em = vec3f(1.0, 0.62, 0.26) * f.gnd.w * 0.55; } /* the lamps in the tram burn all day, lit windows are as warm as in the village */

  return vec4f(haze(lit(s) + em, i.wp), 1.0 / L);
}
`;

export const SHADOW = FRAME + UNPACK + /* wgsl */`
@group(1) @binding(0) var<storage, read> quads: array<vec2u>;
@vertex fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f { return f.sm * vec4f(corner(quads[vi >> 2u], vi & 3u, 0.02), 1.0); }
`;
export const SHADOWM = FRAME + UNPACK + INST + /* wgsl */`
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { return f.sm * vec4f(place(insts[ii], corner(quads[vi >> 2u], vi & 3u, 0.0)), 1.0); }
@vertex fn vsDyn(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { return f.dm * vec4f(place(insts[ii], corner(quads[vi >> 2u], vi & 3u, 0.0)) + f.org.xyz, 1.0); }
@vertex fn vsWide(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { return f.wn * vec4f(place(insts[ii], corner(quads[vi >> 2u], vi & 3u, 0.0)), 1.0); }
@vertex fn vsLine(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> @builtin(position) vec4f { return f.lm * vec4f(place(insts[ii], corner(quads[vi >> 2u], vi & 3u, 0.0)), 1.0); }
`;

// Bounce light: every active cell shoots rays through the voxels and keeps a running mean per axis direction.
export const GI = LIT + /* wgsl */`
struct GP { start: u32, count: u32, iter: u32, rays: u32, blend: f32, lamps: u32, a: f32, b: f32 };
@group(1) @binding(0) var<storage, read> cells: array<u32>;
@group(1) @binding(1) var<storage, read_write> acc: array<vec4f>;
@group(1) @binding(2) var<storage, read> lampL: array<vec4f>;
@group(1) @binding(3) var<uniform> gp: GP;
fn solid(v: vec3i) -> bool { let b = v >> vec3u(2u); let k = u32((b.z * f.grid.x + b.x) * f.grid.y + b.y) * 2u; let l = vec3u(v & vec3i(3)); return ((occ[k + (l.z >> 1u)] >> (l.x + ((l.z & 1u) << 4u) + (l.y << 2u))) & 1u) == 1u; }
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= gp.count) { return; }
  let ci = gp.start + id.x; let w = cells[ci]; let c = vec3i(vec3u(w & 255u, (w >> 8u) & 255u, w >> 16u)); var o = vec3f(0.0); var ok = false;
  for (var k = 0; k < 7; k++) { let r = hu(vec3i(c.x + k * 57, c.y + i32(gp.iter) * 13, c.z)); let v = c * 4 + vec3i(vec3u(r & 3u, (r >> 2u) & 3u, (r >> 4u) & 3u)); if (!solid(v)) { o = vec3f(v) + 0.5; ok = true; break; } }
  if (!ok) { for (var k = 0u; k < 6u; k++) { let old = acc[ci * 6u + k]; acc[ci * 6u + k] = vec4f(old.rgb, old.a * (1.0 - gp.blend)); } return; }
  var sum: array<vec3f, 6>; let rot = h1(vec3i(c.x, c.y, c.z + i32(gp.iter) * 71)); let rot2 = h1(vec3i(c.z, i32(gp.iter), c.x * 3 + c.y));
  for (var i = 0u; i < gp.rays; i++) {
    let z = 1.0 - 2.0 * fract((f32(i) + rot2) / f32(gp.rays)); let a = 6.2831853 * fract(f32(i) * 0.6180339 + rot); let d = vec3f(cos(a) * sqrt(max(1.0 - z * z, 0.0)), z, sin(a) * sqrt(max(1.0 - z * z, 0.0)));
    let h = trace(o, d, 150.0); var L = vec3f(0.0); if (h.w < 0.0) { L = sky(d) * 0.8; } else { L = min(hitLight(o + d * h.w + h.xyz * 0.02, h.xyz), vec3f(5.0)); }
    for (var k = 0u; k < 6u; k++) { sum[k] += L * max(dot(d, AXES[k]), 0.0) * 4.0 / f32(gp.rays); }
  }
  for (var i = 0u; i < gp.lamps; i++) { let w = lampL[i].w; let pw = select(f.gnd.w * lampOn(lampL[i].z) * w, -w, w < 0.0); if (pw < 0.02) { continue; } /* below 0: it burns all day */ let v = lampL[i].xyz - o; let r2 = dot(v, v); if (r2 > 2600.0) { continue; } let r = sqrt(r2); let d = v / max(r, 0.5); let h = trace(o, d, r); if (h.w >= 0.0 && h.w < r - 1.9) { continue; }
    let e = vec3f(1.0, 0.63, 0.3) * pw * 34.0 / (r2 + 26.0) * pow(1.0 - r2 / 2600.0, 2.0); for (var k = 0u; k < 6u; k++) { sum[k] += e * (max(dot(d, AXES[k]), 0.0) * 0.85 + 0.12); } }
  for (var k = 0u; k < 6u; k++) { let old = acc[ci * 6u + k]; acc[ci * 6u + k] = vec4f(mix(old.rgb, sum[k], select(gp.blend, 1.0, old.a <= 0.0)), mix(old.a, 1.0, select(gp.blend, 1.0, old.a <= 0.0))); }
}
`;
export const GIOUT = /* wgsl */`
struct GP { start: u32, count: u32, iter: u32, rays: u32, blend: f32, lamps: u32, a: f32, b: f32 };
@group(0) @binding(0) var<storage, read> cells: array<u32>;
@group(0) @binding(1) var<storage, read> acc: array<vec4f>;
@group(0) @binding(2) var<uniform> gp: GP;
@group(0) @binding(3) var out: texture_storage_3d<rgba8unorm, write>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= gp.count) { return; } let ci = gp.start + id.x; let w = cells[ci]; let c = vec3u(w & 255u, (w >> 8u) & 255u, w >> 16u); let deep = textureDimensions(out).z / 6u; // six volumes behind each other, one for each direction
  for (var k = 0u; k < 6u; k++) { let v = acc[ci * 6u + k]; textureStore(out, c + vec3u(0u, 0u, k * deep), vec4f(sqrt(clamp(v.rgb / 4.0, vec3f(0.0), vec3f(1.0))) * v.a, v.a)); }
}
`;

// ---------- sea ----------
// Swell plus breakers that run in along the smoothed shore distance. Returns height, foam and slope.
const WAVES = /* wgsl */`
fn seaMap(p: vec2f) -> vec4f { // the village, and south of it the coarse map of the coast, see southMap in stage.js. The only place with a sea, so its size is written out
  let q = clamp(p, vec2f(0.5), vec2f(511.5, 639.5)); var s = textureSampleLevel(seaT, lin, q / vec2f(512.0, 800.0), 0.0); let e = length(p - q); s.z += e;
  if (e > 0.6) { let al = select(vec2f(1.0, 0.0), vec2f(0.0, 1.0), abs(p.x - q.x) > abs(p.y - q.y)); let w = (vn2(p * 0.03) - 0.5) * min(e, 60.0) * 0.7; var a = vec4f(0.0); for (var k = -3; k <= 3; k++) { let o = clamp(q + al * (w + f32(k) * min(e, 90.0) * 0.32), vec2f(0.5), vec2f(511.5, 639.5)); let g = textureSampleLevel(seaT, lin, o / vec2f(512.0, 800.0), 0.0); a += vec4f(min(g.x, 9.0), g.yzw) / 7.0; } let b = smoothstep(0.0, 24.0, e); s.x = mix(s.x, a.x, b); s.z = mix(s.z, a.z + e, b); s.y = mix(s.y, a.y, b) + e; s.w = 1.0; s.x = max(s.x - e * 0.05 - min(e, 50.0) * 0.08, 0.0); } // beyond the map the last row spreads sideways, or its unevenness would run out to sea as straight stripes
  if (p.y > 640.0) { let u = clamp(vec2f((p.x + 200.0) * 0.5, (p.y - 640.0) / 6.0), vec2f(0.5), vec2f(511.5, 159.5)); let r = length(vec2f((p.x + 200.0) * 0.5, (p.y - 640.0) / 6.0) - u) * 3.0; var o = textureSampleLevel(seaT, lin, (u + vec2f(0.0, 640.0)) / vec2f(512.0, 800.0), 0.0); o.x = max(o.x - r * 0.05, 0.0); o.y += r; o.z += r; s = mix(s, o, smoothstep(640.0, 700.0, p.y)); } return s;
}
fn ridge(v: f32) -> f32 { return 1.0 - abs(v * 2.0 - 1.0); }
fn churn(p: vec2f, t: f32) -> f32 { // marbled foam: warped ridges at four sizes, so no line stays whole
  let q = p + vec2f(vn2(p * 0.045 + t * 0.05), vn2(p * 0.045 + 17.0 - t * 0.04)) * 15.0; let a = ridge(vn2(q * 0.1)); let b = ridge(vn2(q * 0.25 + 5.0 + t * 0.05)); let c = ridge(vn2(q * 0.62 + 11.0 - t * 0.09)); let d = vn2(p * 1.5 + vec2f(t * 0.3, -t * 0.2));
  return clamp((a * a * 0.4 + b * b * 0.3 + c * 0.2 + d * 0.16 - 0.26) * 1.5, 0.0, 1.0);
}
fn swell(p: vec2f, t: f32, size: f32, calm: f32) -> vec3f {
  var o = vec3f(0.0); var a = 1.05; var k = 0.075; var ang = 0.15;
  for (var i = 0; i < 7; i++) { let d = vec2f(cos(ang), sin(ang)); let ph = dot(d, p) * k - t * sqrt(k * 9.0) * 1.15 + f32(i) * 2.4; let e = exp(sin(ph) - 1.0); let at = a * smoothstep(1.6, 4.5, 6.283 / k / size) * calm; o += vec3f(at * (e * 2.0 - 0.75), at * 2.0 * e * cos(ph) * k * d); a *= 0.62; k *= 1.72; ang += 1.9 * (f32(i % 2) - 0.5) * (1.0 + f32(i) * 0.22); }
  return o;
}
// Breakers: crest strength, phase behind the crest, front mask and how close to shore they are.
fn breaker(p: vec2f, t: f32, m: vec4f) -> vec4f {
  let lam = 52.0; let wob = (vn2(vec2f(p.y * 0.016, 3.1)) - 0.5) * 70.0 + (vn2(p * 0.021 + 40.0) - 0.5) * 16.0; let ph = (m.z + wob + t * 9.5) / lam; let id = floor(ph); let fr = ph - id;
  let on = smoothstep(0.3, 0.62, vn2(vec2f(p.y * 0.0105 + id * 5.7, id * 3.3))); let nx = smoothstep(0.3, 0.62, vn2(vec2f(p.y * 0.0105 + (id + 1.0) * 5.7, (id + 1.0) * 3.3)));
  let back = exp(-fr * lam / 11.0); let front = smoothstep(0.84, 1.0, fr); return vec4f(max(back * on, front * front * nx), fr, on, smoothstep(190.0, 112.0, m.z) * smoothstep(1.0, 34.0, m.z));
}
fn foamAt(p: vec2f, t: f32, m: vec4f, sw: f32) -> f32 {
  let b = breaker(p, t, m); let brk = smoothstep(165.0, 104.0, m.z); let pulse = 0.5 + 0.5 * sin(t * 0.9 + vn2(p * 0.03) * 9.0);
  let ring = 1.0 - smoothstep(0.4, 5.0 + 6.0 * pulse, m.y); let patchy = smoothstep(0.42, 0.72, vn2(p * 0.017 + vec2f(t * 0.012, 3.0))); let near = smoothstep(150.0, 14.0, m.z);
  var d = brk * (b.x * 1.25 + b.z * exp(-b.y * 2.6) * 0.62); d = max(d, ring * 1.3); d = max(d, near * (0.2 + 0.36 * patchy)); d = max(d, patchy * 0.24 * smoothstep(330.0, 120.0, m.z)); // how much foam lies here
  d = max(d, smoothstep(0.86, 1.0, vn2(p * 0.13 + vec2f(t * 0.25, 0.0)) + sw * 0.05) * 0.8); let edge = 1.02 - d; return smoothstep(edge - 0.09, edge + 0.2, churn(p, t));
}
fn seaAt(p: vec2f, t: f32, size: f32) -> vec4f {
  let m = seaMap(p); let w = swell(p, t, size, mix(0.35, 1.0, smoothstep(2.0, 60.0, m.z))); let b = breaker(p, t, m); let pulse = 0.5 + 0.5 * sin(t * 0.9 + vn2(p * 0.03) * 9.0); let ring = 1.0 - smoothstep(0.6, 3.6 + 5.0 * pulse, m.y);
  return vec4f(w.x + b.x * 4.2 * b.w + ring * pulse * 1.1, w.x, w.yz);
}
`;
export const SEAC = LIT + WAVES + /* wgsl */`
@group(1) @binding(0) var<storage, read_write> cellsOut: array<vec4f>;
@compute @workgroup_size(8, 8, 1) fn main(@builtin(global_invocation_id) id: vec3u) {
  let o = f.sea[id.z]; let p = o.xy + (vec2f(id.xy) + 0.5) * o.z; let m = seaMap(p); var s = seaAt(p, f.cam.w, o.z); if (m.w < 0.4) { s.x = -99.0; }
  cellsOut[(id.z * ${'${SN}'}u + id.y) * ${'${SN}'}u + id.x] = s;
}
`;
export const SEA = LIT + WAVES + /* wgsl */`
@group(1) @binding(0) var<storage, read> cells: array<vec4f>;
struct VO { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) @interpolate(flat) s: vec4f, @location(2) @interpolate(flat) c: vec4f, @location(3) @interpolate(flat) step: f32 };
fn cellAt(l: u32, x: i32, z: i32) -> f32 { if (x < 0 || z < 0 || x >= ${'${SN}'} || z >= ${'${SN}'}) { return -8.0; } return cells[(l * ${'${SN}'}u + u32(z)) * ${'${SN}'}u + u32(x)].x; }
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VO {
  let l = ii / (${'${SN}'}u * ${'${SN}'}u); let k = ii % (${'${SN}'}u * ${'${SN}'}u); let tile = k / 256u; let q = k % 256u; let x = (tile % (${'${SN}'}u / 16u)) * 16u + (q % 16u); let z = (tile / (${'${SN}'}u / 16u)) * 16u + q / 16u; let o = f.sea[l]; let sz = o.z;
  let s = cells[(l * ${'${SN}'}u + z) * ${'${SN}'}u + x]; let c0 = o.xy + vec2f(f32(x), f32(z)) * sz; let face = vi / 6u; let cr = array<vec2f, 6>(vec2f(0, 0), vec2f(1, 0), vec2f(0, 1), vec2f(0, 1), vec2f(1, 0), vec2f(1, 1))[vi % 6u];
  var r: VO; r.s = s; r.step = 99.0; r.c = vec4f(c0 + sz * 0.5, sz, f32(face)); r.pos = vec4f(0.0, 0.0, 2.0, 1.0); if (s.x < -50.0) { return r; }
  let h = 14.0 + s.x; var p = vec3f(c0.x + cr.x * sz, h, c0.y + cr.y * sz);
  if (face == 1u) { let e = f.cam.x > c0.x + sz * 0.5; let nb = cellAt(l, i32(x) + select(-1, 1, e), i32(z)); if (nb >= s.x) { return r; } r.step = s.x - nb; p = vec3f(c0.x + select(0.0, sz, e), mix(max(14.0 + nb, 4.0), h, cr.y), c0.y + cr.x * sz); }
  if (face == 2u) { let e = f.cam.z > c0.y + sz * 0.5; let nb = cellAt(l, i32(x), i32(z) + select(-1, 1, e)); if (nb >= s.x) { return r; } r.step = s.x - nb; p = vec3f(c0.x + cr.x * sz, mix(max(14.0 + nb, 4.0), h, cr.y), c0.y + select(0.0, sz, e)); }
  r.wp = p; r.pos = f.vp * vec4f(p, 1.0); return r;
}
fn seaColour(wp: vec3f, s: vec4f, c: vec4f, face: f32, open: f32, drop0: f32) -> vec4f {
  let V = normalize(f.cam.xyz - wp); let L = distance(wp, f.cam.xyz); let px = L * 2.0 / (length(vec3f(f.vp[0].y, f.vp[1].y, f.vp[2].y)) * f.res.y); let flatV = max(abs(V.y), 0.06); let q = max(exp2(ceil(log2(max(px * 1.3 / pow(flatV, 0.3), 0.02)))), 0.25); // cells seen at a low angle are squeezed, so they have to be larger
  let side = select(0.0, smoothstep(0.8, 3.0, drop0 / px), face > 0.5); // 0 for a step thinner than a pixel: shade it like the water around it, or its glints line up in rows
  let fnx = select(0.0, sign(V.x), face > 0.5 && face < 1.5); let fnz = select(0.0, sign(V.z), face > 1.5);
  let g = (wp.xz - vec2f(fnx, fnz) * 0.02) / q; let ce = (floor(g) + 0.5) * q; let vid = vec3i(vec3f(floor(g), q)); let rnd = h1(vid); let rn2 = h1(vid.zxy + 5); let t = f.cam.w; // colour is constant over one voxel
  let m = seaMap(ce); let depth = max(14.0 + s.x - m.x, 0.0); var foam = 0.0; if (open < 0.5) { foam = foamAt(ce, t, m, s.y); foam = clamp(foam - (1.0 - foam) * rn2 * 0.5, 0.0, 1.0); if (face > 0.5) { let yq = floor(wp.y / q); let drop = clamp((14.0 + s.x - wp.y) / 1.7, 0.0, 1.0); foam *= mix(1.0, clamp(1.35 - drop * 1.1 - h1(vec3i(i32(g.x + g.y), i32(yq), 11)) * 0.5, 0.12, 1.0), side); } } // foam thins out down a wave face
  let far = smoothstep(150.0, 1500.0, L); let rp = (1.0 - far) * 0.11; var n = normalize(vec3f(-s.z * 1.3 + (rnd - 0.5) * 0.16 + sin(ce.x * 0.9 + ce.y * 0.4 - t * 2.2) * rp, 1.0, -s.w * 1.3 + (rn2 - 0.5) * 0.16 + cos(ce.y * 0.8 - ce.x * 0.3 + t * 1.7) * rp)); if (face > 0.5) { n = normalize(mix(n, normalize(vec3f(fnx, 0.75, fnz)), side)); }
  let sh = sunShadow(vec3f(wp.x, max(wp.y, 14.0), wp.z), vec3f(0.0, 1.0, 0.0)) * cloudShade(wp); let nv = clamp(dot(n, V), 0.0, 1.0); let fr = 0.02 + 0.98 * pow(1.0 - nv, 5.0) * mix(0.72, 0.5, far); let R = reflect(-V, n);
  let ambL = mix(f.hor.rgb, f.zen.rgb, 0.6); let light = f.sunc.rgb * (0.25 + 0.75 * f.sun.y) * mix(0.35, 1.0, sh) + ambL * 0.8;
  let clear = exp(-depth * vec3f(0.34, 0.12, 0.1)); let deep = mix(vec3f(0.006, 0.05, 0.085), vec3f(0.008, 0.075, 0.13), far); let shoal = vec3f(0.018, 0.15, 0.165); var body = mix(mix(shoal, deep, 1.0 - exp(-depth * 0.17)), vec3f(0.36, 0.27, 0.15), clear * 0.85) * light * (0.93 + 0.14 * rnd);
  let through = pow(max(dot(-V, f.sun.xyz), 0.0), 3.0) * 0.8 + 0.25; body += vec3f(0.02, 0.17, 0.14) * f.sunc.rgb * sh * through * smoothstep(0.6, 4.6, s.x) * 0.55 * (1.0 + side);
  var col = mix(body, sky(normalize(vec3f(R.x, max(R.y, 0.03), R.z))), fr * (1.0 - foam * 0.8));
  let H = max(dot(normalize(R), f.sun.xyz), 0.0); let sparkle = pow(H, mix(240.0, 40.0, far)) * mix(9.0, 1.1, far) * step(mix(0.62, 0.0, far), rnd) + pow(H, 14.0) * 0.12; col += f.sunc.rgb * min(sparkle, mix(2.2, 0.8, smoothstep(0.1, 0.8, px))) * sh;
  let foamC = vec3f(0.93, 0.96, 0.97) * (f.sunc.rgb * (0.3 + 0.7 * max(dot(n, f.sun.xyz), 0.0)) * sh + ambL * 0.95) * (0.86 + 0.18 * rnd); col = mix(col, foamC, smoothstep(0.02, 0.9, foam) * 0.96);
  let e = abs(fract(g) - 0.5); col *= 1.0 - side * 0.1 * (1.0 - foam) - smoothstep(0.4, 0.5, max(e.x, e.y)) * 0.05 * (1.0 - smoothstep(0.08, 0.3, px / q)); return vec4f(haze(col, wp), 1.0 / L);
}
@fragment fn fs(i: VO) -> @location(0) vec4f { return seaColour(i.wp, i.s, i.c, i.c.w, 0.0, i.step); }
// The last stretch to the horizon is one flat sheet with the same shading.
struct FO { @builtin(position) pos: vec4f, @location(0) wp: vec3f };
@vertex fn vsFar(@builtin(vertex_index) vi: u32) -> FO { let o = f.sea[7]; let k = vi / 6u; let cr = array<vec2f, 6>(vec2f(0, 0), vec2f(1, 0), vec2f(0, 1), vec2f(0, 1), vec2f(1, 0), vec2f(1, 1))[vi % 6u]; let B = 90000.0; let a = o.xy; let b = o.xy + o.z; var lo = vec2f(-B); var hi = vec2f(B);
  if (k == 0u) { hi.x = a.x; } if (k == 1u) { lo.x = b.x; } if (k == 2u) { lo.x = a.x; hi.x = b.x; hi.y = a.y; } if (k == 3u) { lo.x = a.x; hi.x = b.x; lo.y = b.y; } let p = mix(lo, hi, cr); var r: FO; r.wp = vec3f(p.x, 14.0, p.y); r.pos = f.vp * vec4f(r.wp, 1.0); return r; }
@fragment fn fsFar(i: FO) -> @location(0) vec4f { let c = 96.0; let q = (floor(i.wp.xz / c) + 0.5) * c; let n = vn2(q * 0.004 + f.cam.w * 0.05) - 0.5; return seaColour(i.wp, vec4f(n * 1.5, 0.0, n * 0.1, -n * 0.08), vec4f(q, c, 0.0), 0.0, 1.0, 99.0); }
`;

// Still water inside the voxel grid: tidal pool, swimming pool, stream and waterfall, with traced reflections.
export const WATER = LIT + UNPACK + /* wgsl */`
@group(1) @binding(0) var<storage, read> quads: array<vec2u>;
struct VO { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) @interpolate(flat) q: vec2u };
@vertex fn vs(@builtin(vertex_index) vi: u32) -> VO { let q = quads[vi >> 2u]; var r: VO; r.wp = corner(q, vi & 3u, 0.0); if (facing(q) == 2u) { r.wp.y -= 0.22; } r.pos = f.vp * vec4f(r.wp, 1.0); r.q = q; return r; }
@fragment fn fs(i: VO) -> @location(0) vec4f {
  let d = facing(i.q); let m = (i.q.y >> 12u) & 255u; let c = floor(i.wp - AXES[d] * 0.5); let t = f.cam.w; let A = mats[m * 2u]; let V = normalize(f.cam.xyz - i.wp);
  if (m == ${'${WFALL}'}u || d != 2u) { let k = floor((i.wp - AXES[d] * 0.05) * 4.0) * 0.25; let s0 = vn(vec3f(k.x * 2.6, k.y * 0.42 + t * 7.0, k.z * 2.6)) * 0.65 + vn(vec3f(k.x * 5.1 + 9.0, k.y * 0.9 + t * 11.0, k.z * 5.1)) * 0.35; let s = smoothstep(0.28, 0.72, s0); let l = f.sunc.rgb * sunShadow(i.wp, AXES[d]) * 0.55 + unpackGi(giDir(i.wp + AXES[d] * 2.0, d), AXES[d]); let a = 0.16 + 0.76 * s; return vec4f(haze(mix(vec3f(0.35, 0.62, 0.64), vec3f(0.95), s) * l, i.wp) * a, a); }
  let amp = select(0.035, 0.075, m == ${'${WSTREAM}'}u); let q = c.xz + 0.5; let n = normalize(vec3f(sin(q.x * 0.55 + t * 1.1 + sin(q.y * 0.31 + t * 0.6)) + sin(q.y * 0.9 - t * 1.4) * 0.6, 1.0 / amp, cos(q.y * 0.5 + t * 0.9 + sin(q.x * 0.27)) + sin(q.x * 0.8 + t * 1.6) * 0.6));
  let R = reflect(-V, n); let fr = clamp(0.04 + 0.8 * pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 5.0), 0.0, 0.85); let h = trace(i.wp + vec3f(0.0, 0.3, 0.0), R, 170.0);
  var refl = sky(R); if (h.w >= 0.0) { let hp = i.wp + vec3f(0.0, 0.3, 0.0) + R * h.w; refl = hitLight(hp + h.xyz * 0.02, h.xyz); }
  let sh = sunShadow(i.wp, vec3f(0.0, 1.0, 0.0)); let glint = pow(max(dot(R, f.sun.xyz), 0.0), 420.0) * 14.0 * step(0.72, h1(vec3i(vec3f(floor(i.wp.xz * 4.0), 3.0)))); let light = f.sunc.rgb * max(f.sun.y, 0.1) * sh + unpackGi(giDir(i.wp + vec3f(0.0, 2.0, 0.0), 2u), vec3f(0.0, 1.0, 0.0));
  let ref1 = refract(-V, n, 0.75); let bed = trace(i.wp - vec3f(0.0, 0.05, 0.0), ref1, 60.0); let run = select(bed.w, 60.0, bed.w < 0.0); // colour builds up along the way to the bed
  let a = select(select(1.0 - exp(-(run + 4.0) * 0.085), 1.0 - exp(-(run + 2.0) * 0.1), m == ${'${WPOOL}'}u), 0.4, m == ${'${WSTREAM}'}u); let body = A.rgb * light * 0.8; let al = a + (1.0 - a) * fr; let col = body * a * (1.0 - fr) + refl * fr + f.sunc.rgb * glint * sh;
  return vec4f(haze(col / al, i.wp) * al, al);
}
`;

export const SKYP = FRAME + NOISE + SKY + /* wgsl */`
struct VO { @builtin(position) pos: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) vi: u32) -> VO { let p = vec2f(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0; var r: VO; r.pos = vec4f(p, 0.0, 1.0); r.uv = p; return r; }
@fragment fn fs(i: VO) -> @location(0) vec4f {
  let a = f.ivp * vec4f(i.uv, 0.5, 1.0); let d = normalize(a.xyz / a.w - f.cam.xyz); var c = mix(sky(vec3f(d.x, max(d.y, 0.0), d.z)), f.gnd.rgb, 0.22 * smoothstep(0.0, -0.05, d.y)); /* seen from a hill the land ends below the horizon: haze over the plain and the sea, not a dark floor */ let m = dot(d, f.sun.xyz); var lit = step(0.99962, m);
  if (f.sea[7].w > 0.0 && d.y < 0.0) { // the open sea seen from the hills of Sintra: from the south-west to the north, up to a sharp line below the sky, with the coast as its lower edge
    let a = atan2(-d.x, d.z) - (f.sea[7].w - 1.0); let edge = -0.034 - 0.012 * (vn2(vec2f(a * 9.0, 3.0)) - 0.5) - 0.004 * (vn2(vec2f(a * 60.0, 7.0)) - 0.5); let on = smoothstep(-0.75, -0.55, a) * smoothstep(1.35, 1.15, a) * smoothstep(edge - 0.001, edge, d.y) * smoothstep(-0.0022, -0.0034, d.y);
    let w = max(dot(normalize(d.xz), normalize(f.sun.xz + vec2f(1e-4))), 0.0); c = mix(c, mix(f.zen.rgb * 0.42, f.hor.rgb * 0.8, 0.3 + 0.3 * smoothstep(-0.03, 0.0, d.y)) + f.glow.rgb * f.zen.w * (pow(w, 24.0) * 0.5 + pow(w, 160.0)), on * 0.86); }
  c += f.glow.rgb * smoothstep(0.99962, 0.99984, m) * mix(26.0, 5.0, f.sun.w); // sun or moon disc
  if (f.glow.w > 0.01 && d.y > 0.0) { let g = d.xz / (d.y + 0.35) * 105.0; let q = vec2i(floor(g)); let r = h1(vec3i(q, 3)); let u = abs(fract(g) - 0.5); let star = step(0.988, r) * step(max(u.x, u.y), 0.16); lit = max(lit, star); c += vec3f(0.8, 0.88, 1.0) * star * f.glow.w * (0.5 + 0.5 * sin(f.cam.w * 1.7 + r * 900.0)) * smoothstep(0.0, 0.25, d.y); }
  return vec4f(c * mix(1.22, 1.0, f.sun.w), lit); // out of focus, every star would be a big grey disc: what shines in the sky counts as near and stays sharp;
}
`;

// ---------- post ----------
export const FULL = /* wgsl */`
struct VO { @builtin(position) pos: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) vi: u32) -> VO { let p = vec2f(f32((vi << 1u) & 2u), f32(vi & 2u)); var r: VO; r.pos = vec4f(p * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0); r.uv = p; return r; }
`;
export const BLOOM = FULL + /* wgsl */`
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var lin: sampler;
@group(0) @binding(2) var add: texture_2d<f32>;
@fragment fn down(i: VO) -> @location(0) vec4f { let p = 1.0 / vec2f(textureDimensions(src)); var c = textureSampleLevel(src, lin, i.uv, 0.0) * 0.25; for (var k = 0; k < 4; k++) { let o = vec2f(f32(k & 1) * 2.0 - 1.0, f32(k >> 1) * 2.0 - 1.0); c += min(textureSampleLevel(src, lin, i.uv + o * p, 0.0), vec4f(40.0, 40.0, 40.0, 1e5)) * 0.1875; } return c; }
@fragment fn up(i: VO) -> @location(0) vec4f { let p = 1.0 / vec2f(textureDimensions(src)); var c = vec4f(0.0); for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { c += textureSampleLevel(src, lin, i.uv + vec2f(f32(x), f32(y)) * p, 0.0) * f32((2 - abs(x)) * (2 - abs(y))) / 16.0; } } return vec4f(c.rgb * 0.62 + textureSampleLevel(add, lin, i.uv, 0.0).rgb * 0.38, 1.0); }
`;
// How far out of focus a point is, 0 to 1. On foot the lens looks at the player: around them all is sharp, and it goes soft slowly with the distance, quickest to the back and gently to the front and the sides, as in a tilt-shift photo. Far out more of the picture is far from them, so it needs no rule for the zoom. The postcard, the title and the tram follow the rule of an ordinary lens: soft quickly behind the sharp part and then hardly any more. There the place with the fine voxels is sharp and the coarse land around it is not, and neither is what lies far ahead of the tram.
const FOCUS = /* wgsl */`
struct P { a: vec4f, b: vec4f, tint: vec4f, eye: vec4f, fw: vec4f, rx: vec4f, ry: vec4f, box: vec4f, ride: vec4f, giant: vec4f, me: vec4f, own: vec4f }; // exposure, bloom, radius of the blur in pixels of the half picture, blur 0-1; vignette, saturation, time, sharpen; tint, only show the blur (tools/steps/lens.mjs); eye, riding 0-1; the rays through the picture, sharp up to this distance from the eye; size of the fine place in x and z, where the blur begins and how far behind that it is half as strong as it can be; the same two for the ride, how much of it the sea gets; middle and size of the giant in the title picture, who stays sharp; where the player is and how much the lens looks at them, 0-1; sharp up to this distance from them, half as strong as it can be this far behind that, how much the distance to the sides and to the front counts
fn lens(d: f32, r: vec2f) -> f32 { let x = max(d - r.x, 0.0); return x / (x + r.y); }
fn soft(uv: vec2f, near: f32, u: P) -> f32 { // near is one divided by the distance, as the alpha of the picture holds it: where a cable crosses the sky, the mean of both is still close to the cable
  let dist = 1.0 / max(near, 1.7e-5); let n = uv * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0); let p = u.eye.xyz + normalize(u.fw.xyz + u.rx.xyz * n.x + u.ry.xyz * n.y) * dist;
  let o = length(max(max(-p.xz, p.xz - u.box.xy), vec2f(0.0))); var k = lens(o, u.box.zw); k *= smoothstep(u.fw.w, u.fw.w * 2.0, dist);
  let v = p - u.me.xyz; let ahead = normalize(u.fw.xyz); let z = dot(v, ahead); let q = max(length(vec2f(z * select(1.0, u.own.w, z < 0.0), length(v - ahead * z) * u.own.z)) - u.own.x, 0.0); let q3 = q * q * q; k = mix(k, q3 / (q3 + u.own.y * u.own.y * u.own.y) * smoothstep(20.0, 40.0, dist), u.me.w); // the third power lets it begin without a line and keeps the middle of the picture sharp, also from high up
  k = mix(k, lens(dist, u.ride.xy), u.eye.w) * mix(u.ride.z, 1.0, smoothstep(17.0, 23.0, p.y)); // waves are fine enough to stay close to sharp, and foam would turn into big white discs
  return k * smoothstep(1.0, 1.1, distance(p, u.giant.xyz) / u.giant.w) * u.a.w;
}
`;
// The blur of a lens for the distance, in half the size: first the picture with its blur in alpha, where only what is out of focus counts, then a round disc of samples. Something sharp never bleeds into it.
export const LENS = FULL + FOCUS + /* wgsl */`
override TAPS: i32 = 48;
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var lin: sampler;
@group(0) @binding(2) var<uniform> u: P;
fn most(v: vec4f) -> f32 { return max(max(v.x, v.y), max(v.z, v.w)); }
@fragment fn half(i: VO) -> @location(0) vec4f { // a pixel beside something sharp may already hold some of its colour, so the nearest neighbour decides
  let px = 1.0 / vec2f(textureDimensions(src)); let mid = (floor(i.pos.xy) * 2.0 + 1.0) * px; let own = most(textureGather(3, src, lin, mid)); var c = vec3f(0.0); var w = 0.0; var k = 0.0;
  for (var q = 0; q < 4; q++) { let o = vec2f(f32(q & 1), f32(q >> 1)) * 2.0 - 1.0; let s = textureSampleLevel(src, lin, mid + o * 0.5 * px, 0.0).rgb; let f = soft(mid, max(own, most(textureGather(3, src, lin, mid + o * px))), u); let g = f + 1e-3; c += min(s, vec3f(14.0)) * g; w += g; k += f; }
  return vec4f(c / w, k * 0.25);
}
@fragment fn disc(i: VO) -> @location(0) vec4f {
  let px = 1.0 / vec2f(textureDimensions(src)); let me = textureSampleLevel(src, lin, i.uv, 0.0); var any = me.a; for (var q = 0; q < 4; q++) { any = max(any, most(textureGather(3, src, lin, i.uv + (vec2f(f32(q & 1), f32(q >> 1)) - 0.5) * px))); } if (any <= 0.0) { return vec4f(me.rgb, 0.0); } // nothing soft around here, so nobody will ask
  let R = u.a.z; let top = select(me.a * 1.5, 1.0, me.a < 0.02); // behind an edge the blur is continued, for the pixels right beside it. What POST still shows as sharp (up to 0.02) gives no colour here, or roofs would shine into the soft land behind them
  var c = me.rgb * 1e-3; var w = 1e-3;
  for (var k = 0; k < TAPS; k++) { let r = sqrt((f32(k) + 0.5) / f32(TAPS)) * R; let a = f32(k) * 2.39996323; let s = textureSampleLevel(src, lin, i.uv + vec2f(cos(a), sin(a)) * r * px, 0.0); let g = clamp(min(s.a, top) * R - r + 1.0, 0.0, 1.0) * smoothstep(0.02, 0.1, s.a) * (1.0 + 0.6 * dot(s.rgb, vec3f(0.33))); c += s.rgb * g; w += g; }
  return vec4f(c / w, me.a);
}
`;
export const POST = FULL + FOCUS + /* wgsl */`
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var lin: sampler;
@group(0) @binding(2) var blm: texture_2d<f32>;
@group(0) @binding(3) var blur: texture_2d<f32>;
@group(0) @binding(4) var<uniform> u: P;
fn tone(x0: vec3f) -> vec3f { // filmic shoulder, keeps sunlit whites clean and roofs saturated
  let x = max(x0, vec3f(0.0)); let l = dot(x, vec3f(0.2126, 0.7152, 0.0722)); let c = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); let lt = (l * (2.51 * l + 0.03)) / (l * (2.43 * l + 0.59) + 0.14); return mix(x * lt / max(l, 1e-4), c, 0.72);
}
@fragment fn fs(i: VO) -> @location(0) vec4f {
  let px = 1.0 / vec2f(textureDimensions(src)); let s = textureSampleLevel(src, lin, i.uv, 0.0); var c = s.rgb;
  let q0 = textureSampleLevel(src, lin, i.uv + vec2f(px.x, 0.0), 0.0); let q1 = textureSampleLevel(src, lin, i.uv - vec2f(px.x, 0.0), 0.0); let q2 = textureSampleLevel(src, lin, i.uv + vec2f(0.0, px.y), 0.0); let q3 = textureSampleLevel(src, lin, i.uv - vec2f(0.0, px.y), 0.0);
  c = max(c + (c - (q0 + q1 + q2 + q3).rgb * 0.25) * u.b.w / (1.0 + dot(c, vec3f(0.6))), vec3f(0.0));
  if (u.a.w > 0.0) { // a pixel on an edge holds something near and something far: w is the share of the near one, which stays sharp, and the rest comes from the blur
    let lo = min(s.a, min(min(q0.a, q1.a), min(q2.a, q3.a))); let hi = max(s.a, max(max(q0.a, q1.a), max(q2.a, q3.a))); let kf = smoothstep(0.02, 0.3, soft(i.uv, lo, u)); var kn = kf; if (hi > lo * 1.01) { kn = smoothstep(0.02, 0.3, soft(i.uv, hi, u)); } var k = 0.0;
    if (max(kf, kn) > 0.0) {
      let w = clamp((s.a - lo) / max(hi - lo, 1e-7), 0.0, 1.0); k = mix(kf, kn, w); var front = q0; if (q1.a > front.a) { front = q1; } if (q2.a > front.a) { front = q2; } if (q3.a > front.a) { front = q3; }
      c = mix(c, mix(front.rgb, c, w), smoothstep(0.1, 0.4, kf - kn)); c = mix(c, textureSampleLevel(blur, lin, i.uv, 0.0).rgb, k);
    }
    if (u.tint.w > 0.5) { return vec4f(vec3f(k), 1.0); }
  }
  c = mix(c, textureSampleLevel(blm, lin, i.uv, 0.0).rgb, u.a.y); let v = i.uv * 2.0 - 1.0; c *= 1.0 - u.b.x * smoothstep(0.35, 1.75, dot(v, v)); c = tone(c * u.a.x * u.tint.rgb);
  let l = dot(c, vec3f(0.2126, 0.7152, 0.0722)); c = mix(vec3f(l), c, u.b.y); c = mix(c * vec3f(0.97, 1.0, 1.045), c * vec3f(1.025, 1.0, 0.97), smoothstep(0.08, 0.7, l));
  c = select(1.055 * pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308)); let k = clamp(c, vec3f(0.0), vec3f(1.0)); c = mix(k, k * k * (3.0 - 2.0 * k), 0.3); let g = fract(52.9829189 * fract(dot(i.pos.xy + u.b.z * 5.0, vec2f(0.06711056, 0.00583715)))); return vec4f(c + (g - 0.5) / 255.0, 1.0);
}
`;
