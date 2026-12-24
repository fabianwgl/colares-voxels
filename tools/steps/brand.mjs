// Makes every picture that carries the name or the symbol again: site/icons, site/share.jpg for shared links and docs/title.jpg for the README.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const view = { size: '1200x630' };
export default async ({ js, cmd, size, say, zz }) => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), put = (f, b64) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), Buffer.from(b64, 'base64')); say(f, fs.statSync(path.join(root, f)).size, 'bytes'); };
  // the steps of the ring fall on whole pixels wherever the size allows it
  for (const [n, pad] of [[16, 0], [32, 0], [180, 18], [192, 16], [512, 48]]) put(`site/icons/${n}.png`, await js(`const { symbol } = await import('./js/logo.js'), n = ${n}, m = ${pad}, s = n - 2 * m, i = new Image(), c = document.createElement('canvas'), g = c.getContext('2d'); i.width = i.height = s; i.src = 'data:image/svg+xml,' + encodeURIComponent(symbol({ joint: m ? .25 : 0, rough: n < 32 }).replace('<svg ', '<svg width="' + s + '" height="' + s + '" ')); await i.decode(); c.width = c.height = n; g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, n, n); g.drawImage(i, m, m, s, s); return c.toDataURL('image/png').split(',')[1]`));
  await js("const s = document.createElement('style'); s.textContent = '#leap, #title .start, #hint { display: none !important; }'; document.head.append(s)");
  for (const [f, w, h, q] of [['site/share.jpg', 1200, 630, 84], ['docs/title.jpg', 1280, 640, 86]]) { await size(w, h, 1, false); await zz(5000); put(f, (await cmd('Page.captureScreenshot', { format: 'jpeg', quality: q })).result.data); }
};
