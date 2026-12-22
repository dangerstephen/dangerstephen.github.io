// npm run share   makes the pictures people see when they share a link (assets/share-*.jpg)
// and the icons for a phone's home screen (assets/icon-*.png), from the real characters.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const PORT = 8124;
const { outputFiles } = await build({
  entryPoints: ['scripts/share/cards.jsx', 'scripts/share/cards.css'],
  outdir: 'out',
  bundle: true,
  write: false,
  format: 'iife',
  jsxFactory: 'h',
});
const made = (end) => outputFiles.find((f) => f.path.endsWith(end)).text;
const server = await serve(PORT);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });

for (const [name, type, width, height] of [
  ['share-stephen', 'jpeg', 1200, 630],
  ['share-dangeros', 'jpeg', 1200, 630],
  ['icon-stephen', 'png', 180, 180],
  ['icon-dangeros', 'png', 180, 180],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => console.log(name, e.message));
  await page.route('**/share.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><link rel="stylesheet" href="/assets/styles.css"><link rel="stylesheet" href="/share.css"><body><script src="/assets/share.js"></script>',
    }),
  );
  await page.route('**/share.css', (r) => r.fulfill({ contentType: 'text/css', body: made('.css') }));
  await page.route('**/assets/share.js', (r) => r.fulfill({ contentType: 'text/javascript', body: made('.js') }));
  await page.goto(`http://localhost:${PORT}/share.html#${name}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const file = `assets/${name}.${type === 'jpeg' ? 'jpg' : 'png'}`;
  await page.screenshot({ path: file, type, ...(type === 'jpeg' ? { quality: 90 } : {}) });
  console.log(file);
  await page.close();
}
await browser.close();
server.close();
