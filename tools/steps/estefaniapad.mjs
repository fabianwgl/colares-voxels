// The whole way through Estefânia with a simulated gamepad only: from the last stop to the street of the station with the left stick, a jump, the map and the postcard.
export const query = '?dev&estefania', minutes = 6;
export const inject = () => { window.PAD = { id: 'Xbox test pad', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [window.PAD]; };
export default async ({ js, zz, shot, say }) => {
  const bad = [], press = async (b, ms = 130) => { await js(`PAD.buttons[${b}].pressed = true`); await zz(ms); await js(`PAD.buttons[${b}].pressed = false`); await zz(250); }, at = () => js('const { g, S } = colares; return { p: [...g.pl.p].map(v => +v.toFixed(1)), mode: S.mode, sheet: document.getElementById("sheet")?.hidden === false }'), want = (n, ok, v) => { say(ok ? 'ok  ' : 'FAIL', n, JSON.stringify(v)); if (!ok) bad.push(n); };
  await js("document.getElementById('go').click()"); await zz(3500); await js(`colares.S.mode = 'play'; colares.g.cam.fly = null; colares.move(351.5, 54, 88, .25)`); await zz(1500);
  // the stick points at the next place, seen from where the camera looks
  await js(`window.WAY = [[354, 108], [360, 120], [370, 170], [388, 176], [390, 230], [392, 300], [392, 416], [392, 446], [392, 500], [390, 560], [389, 618]]; window.STEER = setInterval(() => { const { g } = colares, p = g.pl.p, w = WAY[0]; if (!w) { PAD.axes[0] = PAD.axes[1] = 0; clearInterval(STEER); return; } const dx = w[0] - p[0], dz = w[1] - p[2]; if (Math.hypot(dx, dz) < 3) { WAY.shift(); return; } const r = Math.atan2(dx, dz) - (Math.PI - g.cam.yaw); PAD.axes[0] = -Math.sin(r); PAD.axes[1] = -Math.cos(r); }, 40)`);
  let last = [0, 0, 0], still = 0, t = 0; for (; t < 150; t++) { await zz(1000); const s = await at(), left = await js('return WAY.length'); if (!left) break; if (Math.hypot(s.p[0] - last[0], s.p[2] - last[2]) < 1) { if (++still > 6) break; } else still = 0; last = s.p; if (t % 15 === 5) await shot('way' + t); }
  const s = await at(); want('the stick leads from the stop to the station', Math.hypot(s.p[0] - 389, s.p[2] - 618) < 6, [s.p, t + ' s']);
  const y0 = (await at()).p[1]; let high = y0; await js('PAD.buttons[0].pressed = true'); for (let k = 0; k < 12; k++) { await zz(50); high = Math.max(high, (await at()).p[1]); } await js('PAD.buttons[0].pressed = false'); await zz(900); want('A jumps', high > y0 + 1.5, [y0, high]);
  await press(8); await zz(400); await shot('map'); want('View opens the map', await js(`return /Map/.test(document.body.innerText)`), 0); await press(1); await zz(300);
  await press(12); await zz(600); const c = await at(); await shot('card'); want('D-pad up: the postcard', c.mode === 'card', c.mode); await press(1); await zz(400); want('B goes back', (await at()).mode === 'play', 0);
  if (bad.length) throw new Error(bad.join(' / '));
};
