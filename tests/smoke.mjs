// npm test   Opens the built site in Chrome and walks through what must never break.
// Uses your installed Chrome. Set CHROME=/path/to/chrome to use another one.
import { chromium } from 'playwright-core';
import { serve } from '../scripts/serve.mjs';

const PORT = 8123;
const URL_ = `http://localhost:${PORT}/`;
const server = await serve(PORT);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const problems = [];
let checks = 0;
const check = (what, ok) => {
  checks += 1;
  console.log((ok ? 'ok    ' : 'FAIL  ') + what);
  if (!ok) problems.push(what);
};

async function open(path, width = 1440, height = 900) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => check(`no errors on ${path || '/'} (${e.message})`, false));
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(URL_) && !u.startsWith('data:') && !u.startsWith('mailto:')) check(`no outside requests (${u})`, false);
  });
  page.on('response', (r) => r.status() >= 400 && check(`no missing files (${r.url()})`, false));
  await page.goto(URL_ + path);
  return page;
}

try {
  const page = await open('');
  await page.waitForTimeout(3300);
  await page.getByLabel('Message', { exact: true }).fill("I'm Sam");
  await page.keyboard.press('Enter');
  await page.getByText('Nice to meet you, Sam.').first().waitFor();
  check('chat learns a name', true);

  await page.getByText('Where have you worked?').click();
  await page.locator('[data-w=resume]').waitFor();
  check('asking about work opens experience', page.url().endsWith('#experience'));

  await page.locator('.seg button').nth(1).click();
  await page.locator('[data-w=start]').waitFor();
  check('switch goes to dangerOS', page.url().endsWith('/dangeros/') && (await page.title()) === 'dangerOS Studios');
  await page.waitForTimeout(700);
  check('the monster remembers the name', (await page.getByText("you're Sam.").count()) === 1);

  await page.locator('.offers button').first().click();
  check('a service has its own address', page.url().includes('#services/'));
  await page.keyboard.press('Escape');
  check('escape closes a window', (await page.locator('[data-w=services]').count()) === 0);

  const file = await page.locator('.file').first().boundingBox();
  const monster = await page.locator('.mon').boundingBox();
  await page.mouse.move(file.x + 40, file.y + 30);
  await page.mouse.down();
  await page.mouse.move(monster.x + monster.width / 2, monster.y + monster.height * 0.7, { steps: 8 });
  await page.mouse.up();
  await page.locator('[data-w=jobs] h2', { hasText: 'weekly report' }).waitFor();
  check('dragging a file feeds the monster', true);
  await page.getByText('Approve', { exact: true }).click();
  check('work waits for approval', (await page.getByText('approved. off it goes.').count()) === 1);
  check('the demo is labeled as a demo', (await page.getByText('Demo with sample data').count()) === 1);

  await page.goBack();
  await page.waitForTimeout(1300);
  check('back button returns to Stephen', (await page.title()) === 'Stephen Dangerfield');
  await page.close();

  for (const [width, height] of [
    [1440, 900],
    [1280, 650],
    [1024, 768],
    [820, 1180],
    [390, 844],
    [375, 667],
  ])
    for (const path of ['', 'dangeros/']) {
      const p = await open(path, width, height);
      await p.waitForTimeout(400);
      const size = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
      const both = await p.locator('.seg button').evaluateAll((l) =>
        l.every((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.left >= 0 && r.right <= window.innerWidth;
        }),
      );
      check(`/${path} fits ${width} by ${height} with the switch showing`, size[0] <= width && size[1] <= height && both);
      await p.close();
    }
} catch (e) {
  check('finished without getting stuck: ' + e.message.split('\n')[0], false);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `\n${problems.length} problem(s)` : `\nAll ${checks} checks passed`);
process.exit(problems.length ? 1 : 0);
