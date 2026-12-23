// The same swell the sea shader draws, on the CPU, so swimmers and boats ride the visible waves.
const hu = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 1440662683) + Math.imul(z, 668265263) >>> 0; h = Math.imul(h ^ h >>> 13, 1274126177) >>> 0; return (h ^ h >>> 16) >>> 0; };
const h1 = (x, y, z) => (hu(x, y, z) & 0xffff) / 65535, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export const vn2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), p = h1(i, j, 7), q = h1(i + 1, j, 7), r = h1(i, j + 1, 7), s = h1(i + 1, j + 1, 7); return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v; };

export class Sea {
  constructor(data, W, D) { this.d = data; this.W = W; this.D = D; }
  map(x, z) { // bed height, distance to rock, smooth shore distance, sea or not
    const { d, W, D } = this, cx = clamp(x, .5, W - .5), cz = clamp(z, .5, D - .5), e = Math.hypot(x - cx, z - cz), fx = clamp(cx - .5, 0, W - 1.001), fz = clamp(cz - .5, 0, D - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = (j * W + i) * 4, o = [0, 0, 0, 0];
    for (let c = 0; c < 4; c++) o[c] = (d[k + c] * (1 - u) + d[k + 4 + c] * u) * (1 - v) + (d[k + W * 4 + c] * (1 - u) + d[k + W * 4 + 4 + c] * u) * v;
    o[2] += e; if (e > .6) { o[3] = 1; o[1] += e; } return o;
  }
  height(x, z, t) { // offset from the mean sea level
    const m = this.map(x, z), calm = .35 + .65 * ss(2, 60, m[2]); let y = 0, a = 1.05, k = .075, g = .15;
    for (let i = 0; i < 7; i++) { const ph = (Math.cos(g) * x + Math.sin(g) * z) * k - t * Math.sqrt(k * 9) * 1.15 + i * 2.4; y += a * calm * (Math.exp(Math.sin(ph) - 1) * 2 - .75); a *= .62; k *= 1.72; g += 1.9 * (i % 2 - .5) * (1 + i * .22); }
    const lam = 52, wob = (vn2(z * .016, 3.1) - .5) * 70 + (vn2(x * .021 + 40, z * .021 + 40) - .5) * 16, ph = (m[2] + wob + t * 9.5) / lam, id = Math.floor(ph), fr = ph - id;
    const on = ss(.3, .62, vn2(z * .0105 + id * 5.7, id * 3.3)), nx = ss(.3, .62, vn2(z * .0105 + (id + 1) * 5.7, (id + 1) * 3.3)), f = ss(.84, 1, fr), crest = Math.max(Math.exp(-fr * lam / 11) * on, f * f * nx);
    const pulse = .5 + .5 * Math.sin(t * .9 + vn2(x * .03, z * .03) * 9), ring = 1 - ss(.6, 3.6 + 5 * pulse, m[1]);
    return y + crest * 4.2 * ss(190, 112, m[2]) * ss(1, 34, m[2]) + ring * pulse * 1.1;
  }
}
