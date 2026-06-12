import puppeteer from 'puppeteer-core';

const EDGE = process.argv[3] ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const URL = process.argv[2] ?? 'http://localhost:8080';

const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(URL, { waitUntil: 'networkidle0' });

const checks = [];
const assert = (name, ok) => { checks.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); };

// 1. At top: topbar transparent
assert('topbar not .scrolled at top', await page.evaluate(() => !document.querySelector('.topbar').classList.contains('scrolled')));

// 2. Hero rise elements present and visible — wait for CSS animation to finish
await page.evaluate(() => new Promise((resolve) => {
  const el = document.querySelector('h1');
  if (!el) return resolve(false);
  // If animation already done or no animation, resolve immediately
  if (getComputedStyle(el).animationName === 'none') return resolve(true);
  el.addEventListener('animationend', resolve, { once: true });
  // Fallback: resolve after 2 s if event never fires
  setTimeout(resolve, 2000);
}));
assert('hero h1 visible', await page.evaluate(() => {
  const el = document.querySelector('h1');
  if (!el) return false;
  const cs = getComputedStyle(el);
  // Visible means opacity > 0.9 and not display:none / visibility:hidden
  return parseFloat(cs.opacity) > 0.9 && cs.display !== 'none' && cs.visibility !== 'hidden';
}));

// 3. Scroll to bottom slowly so the IO fires for every section
await page.evaluate(async () => {
  await new Promise((resolve) => {
    let y = 0;
    const step = () => {
      y += 600;
      scrollTo(0, y);
      if (y < document.body.scrollHeight) setTimeout(step, 120);
      else resolve();
    };
    step();
  });
});
await new Promise((r) => setTimeout(r, 1200));

// 4. Topbar solid after scroll
assert('topbar .scrolled after scroll', await page.evaluate(() => document.querySelector('.topbar').classList.contains('scrolled')));

// 5. Every .reveal got .in
const counts = await page.evaluate(() => ({
  reveal: document.querySelectorAll('.reveal').length,
  inn: document.querySelectorAll('.reveal.in').length,
}));
assert(`all reveals in (${counts.inn}/${counts.reveal})`, counts.reveal > 0 && counts.inn === counts.reveal);

// 6. Full-page screenshot with everything revealed
await page.screenshot({ path: 'qa/verify-fullpage.png', fullPage: true });
console.log('screenshot: qa/verify-fullpage.png');

await browser.close();
if (checks.some((c) => !c.ok)) { process.exitCode = 1; }
