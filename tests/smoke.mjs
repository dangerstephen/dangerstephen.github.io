// npm test   Opens the built site in Chrome and walks through what must never break.
// Uses your installed Chrome. Set CHROME=/path/to/chrome to use another one.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { serve } from '../scripts/serve.mjs';
import { about } from '../src/content/stephen.js';
import { landing, services } from '../src/content/dangeros.js';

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

// The only address outside this site that may ever be asked, and only after a click. See "Do not open".
const LOOKUP = 'https://get.geojs.io/v1/ip/geo.json';
let allowed = false;
let asked = 0;

// A phone's browser bars take a lot of room: 402 by 705 is what is really left on an iPhone 17 Pro. Test at sizes like that.
async function open(path, width = 1440, height = 860) {
  const phone = width < 900;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => check(`no errors on ${path || '/'} (${e.message})`, false));
  await page.route(LOOKUP, (r) =>
    r.fulfill({ json: { ip: '203.0.113.7', city: 'Testville', country: 'Nowhere' }, headers: { 'access-control-allow-origin': '*' } }),
  );
  page.on('request', (r) => {
    const u = r.url();
    if (u === LOOKUP) {
      asked += 1;
      check('the IP lookup only runs after a click', allowed);
      return;
    }
    if (!u.startsWith(URL_) && !u.startsWith('data:') && !u.startsWith('mailto:')) check(`no outside requests (${u})`, false);
  });
  page.on('response', (r) => r.status() >= 400 && check(`no missing files (${r.url()})`, false));
  await page.goto(URL_ + path);
  return page;
}

const win = (page, name) => page.locator(`[data-w=${name}]`);
const dock = (page, name) => page.locator(`.dock [data-go=${name}]`);
const settle = (page) => page.waitForTimeout(650);
const windows = (page) => page.locator('.win:not(.out-x):not(.out-min)').evaluateAll((l) => l.map((w) => w.dataset.w).join(' '));
const inView = (locator) =>
  locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight && (el === top || el.contains(top));
  });

// Buttons a finger would miss: anything you can press that is under 44 pixels either way.
const small = (page) =>
  page.evaluate(() => {
    const out = [];
    document.querySelectorAll('button, a, input').forEach((el) => {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const hit = (dx, dy) => {
        const top = document.elementFromPoint(x + dx, y + dy);
        return top && (top === el || el.contains(top));
      };
      const cut = r.left < 0 || r.right > window.innerWidth; // half off a row you swipe sideways
      if (!r.width || cut || !hit(0, 0)) return;
      let tall = 1;
      let wide = 1;
      for (let i = 1; i < 24 && hit(0, -i); i += 1) tall += 1;
      for (let i = 1; i < 24 && hit(0, i); i += 1) tall += 1;
      for (let i = 1; i < 24 && hit(-i, 0); i += 1) wide += 1;
      for (let i = 1; i < 24 && hit(i, 0); i += 1) wide += 1;
      if (tall < 43 || wide < 43) out.push(`${el.getAttribute('aria-label') || el.innerText} ${wide}x${tall}`);
    });
    return out.join(', ');
  });

// The chat has said everything it wants to say: the suggested questions are back.
const answered = (page) => page.locator('.asks .chip').first().waitFor({ timeout: 30000 });
const write = async (page, text) => {
  await page.getByLabel('Message', { exact: true }).fill(text);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await answered(page);
};
const kept = (page) => page.evaluate(() => Object.keys(window.localStorage).join(' '));

const fingers = async (page, where) => {
  const list = await small(page);
  check(`phone: ${where} is easy to hit with a finger${list && ` (${list})`}`, !list);
};

// The plain pages, for search engines and visitors without JavaScript, say the same as the app.
function plainPages() {
  const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/’/g, "'");
  const stephenPage = read('index.html');
  const studioPage = read('dangeros/index.html');
  check('the plain page about Stephen matches the app', stephenPage.includes(about.intro[0]) && stephenPage.includes(about.intro[2]));
  check(
    'the plain page about the studio matches the app',
    studioPage.includes(landing.text) && services.every((s) => studioPage.includes(s.name) && studioPage.includes(s.line)),
  );
}

async function computers() {
  const page = await open('');
  await answered(page);
  const top = await page.locator('.talk-top').innerText();
  const about = await page.locator('meta[name=description], meta[property="og:description"]').evaluateAll((l) => l.map((m) => m.content));
  check('no employer at the top of the chat or in link previews', !/entrata/i.test([top, ...about].join(' ')));
  check('nothing is kept before a visitor writes', (await kept(page)) === '');
  await write(page, "I'm Sam");
  check('chat learns a name', (await page.getByText('Nice to meet you, Sam!').count()) > 0);
  await page.getByText('Where have you worked?').click();
  await win(page, 'resume').waitFor();
  check('asking about work opens experience', page.url().endsWith('#experience'));

  await page.locator('.seg button').nth(1).click();
  await win(page, 'start').waitFor();
  check('switch goes to dangerOS', page.url().endsWith('/dangeros/') && (await page.title()) === 'dangerOS Studios');
  await page.waitForTimeout(700);
  check('the monster remembers the name', (await win(page, 'watch').locator('dd strong', { hasText: 'Sam' }).count()) === 1);
  check('the demo starts from the beginning', /Chewing|Step 1/.test(await win(page, 'demo').locator('.run-top').innerText()));

  await page.locator('.offers .chip').first().click();
  check('a service has its own address', page.url().includes('#services/'));
  await page.keyboard.press('Escape');
  await settle(page);
  check('escape closes a window', !(await windows(page)).includes('services'));

  const file = await page.locator('.file').nth(1).boundingBox();
  const monster = await page.locator('.mon').boundingBox();
  await page.mouse.move(file.x + 40, file.y + 30);
  await page.mouse.down();
  await page.mouse.move(monster.x + monster.width / 2, monster.y + monster.height * 0.7, { steps: 8 });
  await page.mouse.up();
  await win(page, 'demo').locator('h2', { hasText: 'Inbox (4,812)' }).waitFor();
  check('dragging a file feeds the monster', true);
  await page.getByText('Approve', { exact: true }).click();
  check('work waits for approval', (await page.getByText('Approved. Off it goes.').count()) === 1);
  check('the demo is labeled as a demo', (await page.getByText('Demo with sample data').count()) === 1);
  await page.locator('.menu button', { hasText: 'Live demo' }).click();
  await page.waitForTimeout(200);
  check('opening the demo again starts a new one', /Chewing|Step 1/.test(await win(page, 'demo').locator('.run-top').innerText()));

  await page.goBack();
  await page.waitForTimeout(1300);
  check('back button returns to Stephen', (await page.title()) === 'Stephen Dangerfield');
  await page.close();

  const room = await open('');
  await room.waitForTimeout(3500);
  await room.mouse.move(400, 85);
  await room.mouse.down();
  await room.mouse.move(980, 195, { steps: 10 });
  await room.mouse.up();
  await room.locator('.desk.lf:not(.duck)').waitFor();
  check('the robot moves out from under a window', true);
  await room.locator('.menu button').last().click();
  check('a menu item reacts when its window is already open', (await room.locator('[data-w=msgs].nud1').count()) === 1);
  await win(room, 'msgs').getByLabel('Minimize').click();
  await settle(room);
  check('minimize puts a window away', (await windows(room)) === '');
  await dock(room, 'msgs').click();
  await win(room, 'msgs').waitFor();
  check('the dock brings it back', true);
  await room.locator('.folder').click();
  await room.getByText('Lasted').waitFor();
  check('the folder opens without asking anyone', asked === 0);
  allowed = true;
  await room.getByText('Look up my IP').click();
  await room.getByText('203.0.113.7').waitFor();
  check('the folder shows the IP when asked', asked === 1);
  allowed = false;
  await room.close();
}

async function conversation() {
  const chat = await open('dangeros/#messages');
  const ask = async (text) => {
    const before = await chat.locator('.msg.them:not(.dots)').count();
    await write(chat, text);
    return (await chat.locator('.msg.them:not(.dots)').allInnerTexts()).slice(before).join(' ');
  };
  await answered(chat);
  check('the monster is honest about being written', (await ask('are you an AI?')).includes('written answers'));
  check('a repeated question gets a new answer', (await ask('is my data safe?')) !== (await ask('is my data safe?')));
  await ask('updating the CRM');
  check('a task gets a plan for that kind of task', (await ask('every week')).includes('52 times'));
  await chat.close();
}

// Where the eye is, away from its resting place.
const eyeAt = (page) =>
  page.evaluate(() => {
    const m = new DOMMatrix(getComputedStyle(document.querySelector('.creature .look')).transform);
    return Math.hypot(m.e, m.f);
  });

// "What it knows": it guesses, you answer, and everything it has is written down below.
async function file() {
  const page = await open('dangeros/');
  const card = page.locator('.guess');
  await card.locator('h2').waitFor();
  const first = await card.locator('h2').innerText();
  check('the monster makes a guess and says why', (await card.locator('p').last().innerText()).startsWith('because'));
  await card.getByText('yep').click();
  check('it keeps score', (await card.innerText()).includes('1 out of 1'));
  await page.waitForTimeout(2300);
  check('then it guesses something else', (await card.locator('h2').innerText()) !== first);
  for (let i = 0; i < 4; i += 1) {
    await card.getByText('nope').click();
    await page.waitForTimeout(2300);
  }
  check('after five it adds up', (await card.innerText()).includes('1 out of 5'));
  await page.locator('.feed input').fill('weekly report');
  await page.locator('.feed .btn').click();
  const row = win(page, 'watch').locator('dd strong', { hasText: 'weekly report' });
  await row.waitFor();
  check('the file remembers what you told it', true);
  await win(page, 'watch').locator('.tb-act').click();
  await page.waitForTimeout(400);
  check('forget me empties the file', (await row.count()) === 0 && (await card.innerText()).includes('guess 1 of'));

  const box = await page.locator('.mon').boundingBox();
  const [x, y] = [box.x + box.width * 0.42, box.y + box.height * 0.55];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 70, y + 20, { steps: 8 });
  check('you can grab the eye and pull it', (await eyeAt(page)) > 30 && (await page.locator('.creature.tugged').count()) === 1);
  await page.mouse.up();
  await page.waitForTimeout(3000);
  check('it springs back when you let go', (await eyeAt(page)) < 25 && (await page.locator('.creature.tugged').count()) === 0);
  await page.close();
}

// The chat: typed like a person, never first, remembered for 48 hours, and gone when asked.
async function memory() {
  const HOUR = 3600000;
  const messages = (page) => page.locator('.msg:not(.dots)').allInnerTexts();
  const met = async (page) => (await messages(page)).join(' ').includes('Sam');
  const page = await open('');
  // a second visit from the same browser, some hours later
  const later = async (hours) => {
    const next = await page.context().newPage();
    next.setDefaultTimeout(8000);
    await next.clock.install({ time: Date.now() + hours * HOUR });
    await next.goto(URL_);
    await next.waitForTimeout(1500);
    return next;
  };
  await answered(page);
  await page.evaluate(() => {
    window.dots = [];
    window.sent = performance.now();
    let from = 0;
    new MutationObserver(() => {
      const on = !!document.querySelector('.dots');
      if (on && !from) from = performance.now();
      if (!on && from) window.dots.push([from - window.sent, performance.now() - from]);
      if (!on) from = 0;
    }).observe(document.querySelector('.log'), { childList: true });
    window.addEventListener('keydown', (e) => e.key === 'Enter' && (window.sent = performance.now()), true);
  });
  await write(page, "I'm Sam");
  const dots = await page.evaluate(() => window.dots);
  check('it reads your message before it types', dots[0][0] > 400);
  check(
    'every message takes one to three seconds to type, never the same',
    dots.length === 2 && dots.every(([, ms]) => ms > 900 && ms < 3200) && Math.abs(dots[0][1] - dots[1][1]) > 5,
  );
  check('only the chat is kept', (await kept(page)) === 'chat-me' && (await page.context().cookies()).length === 0);

  const nextDay = await later(24);
  const before = await messages(nextDay);
  check('a day later the chat is still there', (await met(nextDay)) && before.filter((t) => t.includes('I’m Stephen')).length === 1);
  await nextDay.clock.fastForward('10:00');
  await nextDay.waitForTimeout(4000);
  check('the chat never writes first', (await messages(nextDay)).length === before.length);
  await nextDay.locator('.again').click();
  check('start over asks first', await met(nextDay));
  await nextDay.waitForTimeout(400);
  await nextDay.locator('.again').click();
  await nextDay.locator('.msg', { hasText: 'Have we met?' }).waitFor({ timeout: 15000 });
  check('start over wipes the chat', !(await met(nextDay)) && (await kept(nextDay)) === '');
  await answered(nextDay);
  await write(nextDay, 'Sam');
  await nextDay.close();

  const muchLater = await later(24 + 49);
  await answered(muchLater);
  check('after 48 hours it is forgotten', !(await met(muchLater)) && (await kept(muchLater)) === '');
  await write(muchLater, 'Sam');
  await muchLater.locator('.folder').click();
  await win(muchLater, 'secret').getByText('Forget all of this').click();
  await muchLater.waitForTimeout(400);
  check('forget me wipes it too', (await kept(muchLater)) === '');
  await page.context().close();
}

async function phones() {
  const page = await open('', 402, 705);
  const touch = await page.context().newCDPSession(page);
  const swipe = async (from, to) => {
    const at = (type, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
    await at('touchStart', from);
    for (let i = 1; i <= 8; i += 1) {
      await at('touchMove', from + ((to - from) * i) / 8);
      await page.waitForTimeout(20);
    }
    await at('touchEnd');
    await settle(page);
  };
  await page.getByText('3', { exact: true }).waitFor({ timeout: 20000 });
  check('phone: a message is waiting on the home screen', (await page.locator('.badge').innerText()) === '3');
  await page.locator('.note').tap();
  await settle(page);
  check('phone: tapping it opens the chat', (await windows(page)) === 'msgs' && (await page.locator('.badge').count()) === 0);
  await fingers(page, 'the chat');
  await page.goBack();
  await settle(page);
  check('phone: the back gesture closes it', (await windows(page)) === '' && new URL(page.url()).pathname === '/');
  const robot = await page.locator('.mon').boundingBox();
  const finger = (type, x, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const [x, y] = [robot.x + robot.width * 0.46, robot.y + robot.height * 0.56];
  await finger('touchStart', x, y);
  for (let i = 1; i <= 10; i += 1) await finger('touchMove', x - i * 6, y);
  check('phone: a finger can pull the eyes, all the way', (await eyeAt(page)) > 30);
  await finger('touchEnd');
  await settle(page);
  await dock(page, 'about').tap();
  await settle(page);
  await swipe(90, 140);
  check('phone: a small pull does not close a sheet', (await windows(page)) === 'about');
  await swipe(90, 430);
  check('phone: pulling a sheet down closes it', (await windows(page)) === '');

  await page.locator('.seg button').nth(1).tap();
  await page.waitForTimeout(1600);
  await dock(page, 'watch').tap();
  await settle(page);
  check('phone: the file opens on a guess', await inView(page.locator('.guess .btn').first()));
  await fingers(page, 'the file');
  await win(page, 'watch').getByLabel('Close').tap();
  await settle(page);
  await dock(page, 'services').tap();
  await settle(page);
  const slid = await page.locator('.svc').evaluate((el) => {
    el.scrollLeft = 60;
    return el.scrollLeft;
  });
  check('phone: the services list cannot slide sideways', slid === 0);
  const tiles = page.locator('.tile');
  const seen = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => inView(tiles.nth(i))));
  check('phone: all six services are on the screen at once', seen.every(Boolean));
  await fingers(page, 'the services list');
  await tiles.nth(2).tap();
  await settle(page);
  check('phone: a service opens with its button in view', await inView(page.locator('.svc-ask .btn')));
  await page.locator('.tb-back').tap();
  await settle(page);
  check('phone: back goes to the list first', (await windows(page)) === 'services' && (await page.locator('.svc.deep').count()) === 0);
  await win(page, 'services').getByLabel('Close').tap();
  await settle(page);

  await page.waitForTimeout(6000); // long enough for an unseen demo to have finished
  await dock(page, 'demo').tap();
  await page.waitForTimeout(400);
  check('phone: the demo starts when you open it', /Chewing|Step 1/.test(await win(page, 'demo').locator('.run-top').innerText()));
  await page.getByText('Approve', { exact: true }).waitFor();
  await page.waitForTimeout(500);
  check('phone: the approve button is in view', await inView(page.getByText('Approve', { exact: true })));
  await fingers(page, 'the demo');
  await win(page, 'demo').getByLabel('Close').tap();
  await settle(page);
  await page.locator('.feed input').fill('expense receipts');
  await page.locator('.feed .btn').tap();
  await page.getByText('Expense receipts').waitFor();
  check('phone: a typed task gets eaten', true);
  await page.context().close();

  const resume = await open('resume/', 402, 705);
  const text = await resume.evaluate(() => ({
    fits: document.documentElement.scrollWidth <= window.innerWidth,
    size: parseFloat(getComputedStyle(document.querySelector('.job p')).fontSize),
  }));
  check('phone: the resume is readable', text.fits && text.size >= 16);
  await resume.context().close();
}

async function sizes() {
  for (const [width, height] of [
    [2560, 1300],
    [1440, 860],
    [1280, 640],
    [1024, 690],
    [820, 1106],
    [844, 340],
    [440, 780],
    [402, 705],
    [390, 664],
    [375, 553],
    [360, 640],
  ])
    for (const path of ['', 'dangeros/']) {
      const page = await open(path, width, height);
      await page.waitForTimeout(1300);
      const r = await page.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        const page_ = document.documentElement;
        const phone = !!document.querySelector('.ph');
        const wide = window.innerWidth > window.innerHeight;
        return {
          fits: page_.scrollWidth <= window.innerWidth && page_.scrollHeight <= window.innerHeight,
          both: [...document.querySelectorAll('.seg button')].every((b) => {
            const q = b.getBoundingClientRect();
            return q.width > 0 && q.left >= 0 && q.right <= window.innerWidth && b.scrollWidth <= b.offsetWidth;
          }),
          // on a phone: the words end above the creature, and the dock's labels do not run into each other
          clear: !phone || wide || (box('.home').bottom <= box('.mon').top + box('.mon').height * 0.06 && box('.mon').height > 90),
          labels: !phone || [...document.querySelectorAll('.lab')].every((l) => l.offsetWidth <= l.parentNode.offsetWidth),
          // parts of the creature stick out past the edge: the screen must not slide over to show them
          still: [document.documentElement, document.body, document.querySelector('.desk')].every((el) => {
            el.scrollLeft = 60;
            el.scrollTop = 60;
            return el.scrollLeft === 0 && el.scrollTop === 0;
          }),
        };
      });
      const name = `/${path} at ${width} by ${height}`;
      check(`${name} fits, stays put, and shows the switch`, r.fits && r.both && r.still);
      if (width < 900) check(`${name} keeps the words clear of the creature`, r.clear && r.labels);
      await page.context().close();
    }
}

try {
  plainPages();
  await computers();
  await conversation();
  await file();
  await memory();
  await phones();
  await sizes();
} catch (e) {
  check('finished without getting stuck: ' + e.message.split('\n')[0], false);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `\n${problems.length} problem(s)` : `\nAll ${checks} checks passed`);
process.exit(problems.length ? 1 : 0);
