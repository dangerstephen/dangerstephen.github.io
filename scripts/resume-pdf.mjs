// npm run resume   turns resume/index.html into resume.pdf (and the old 2021 address, so old links keep working)
import { copyFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const server = await serve(8124);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const page = await browser.newPage();
await page.goto('http://localhost:8124/resume/');
await page.evaluate(() => document.fonts.ready);
const room = await page.evaluate(() => {
  const paper = document.querySelector('.page').getBoundingClientRect();
  return paper.bottom - document.querySelector('.page').lastElementChild.getBoundingClientRect().bottom;
});
if (room < 24) {
  console.error('The resume runs past one page. Shorten it, then try again.');
  process.exit(1);
}
await page.pdf({ path: 'resume.pdf', preferCSSPageSize: true, printBackground: true, tagged: true });
copyFileSync('resume.pdf', 'stephen_dangerfield_2021.pdf');
await browser.close();
server.close();
console.log('resume.pdf is up to date');
