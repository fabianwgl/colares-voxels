// Out of the swimming pool and the pond by the waterfall with nothing but a thumb on the stick: real touches, eight directions from the first start, four from the second.
export const view = { size: '390x844', dpr: 1, touch: true };
const POOLS = { pool: [[300, 34, 384], [310, 34, 386]], pond: [[309, 22, 433], [305, 22, 436]] }, NAMES = ['up', 'up-right', 'right', 'down-right', 'down', 'down-left', 'left', 'up-left'];
export default async ({ js, cmd, zz, shot, say, size }) => {
  await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 }); await js("colares.story.seen = true; document.getElementById('go').click(); colares.g.cam.fly = null"); await zz(500);
  const touch = (type, x, y) => cmd('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] }), X = 100, Y = 640, R = 50;
  const put = (x, y, z) => js(`const p = colares.g.pl; let y = ${y}; while (y < ${y + 6} && p.hit(${x}, y, ${z})) y++; colares.move(${x}, y, ${z}, 0); return y`);
  const look = () => js('const p = colares.g.pl; return { p: p.p.map(v => +v.toFixed(1)), wet: p.surface(0) >= 0, ground: p.ground, swim: p.water, stick: !!colares.input.joy }');
  for (const [name, starts] of Object.entries(POOLS)) for (const [i, s] of starts.entries()) {
    const out = [], bad = []; let first = null;
    for (let d = i; d < 8; d += 1 + i) {
      await put(...s); await zz(350); const a = await look(); first ??= a; if (d === i) await shot(`${name}${i}-start`); if (!a.wet) { say(name, s.join('/'), 'does not start in the water:', JSON.stringify(a)); break; }
      const u = Math.sin(d * Math.PI / 4), v = -Math.cos(d * Math.PI / 4), t0 = Date.now(); await touch('touchStart', X, Y); for (let k = 1; k <= 4; k++) await touch('touchMove', X + u * R * k / 4, Y + v * R * k / 4);
      let b, dry = 0, held = false; while (Date.now() - t0 < 3500 && dry < 2) { await zz(100); b = await look(); held ||= b.stick; dry = !b.wet && b.ground ? dry + 1 : 0; } if (d === i) await shot(`${name}${i}-end`); await touch('touchEnd'); if (!held) say('the stick did not react');
      if (dry > 1) out.push(`${NAMES[d]} ${((Date.now() - t0) / 1000).toFixed(1)}s`); else bad.push(`${NAMES[d]} ends ${b.p.join('/')}`);
    }
    say(`${name} from ${s.join('/')} (settled ${first.p.join('/')}, swimming ${first.swim}): out ${out.length} of ${out.length + bad.length} | ${out.join(', ')} | not out: ${bad.join(', ') || 'none'}`);
  }
};
