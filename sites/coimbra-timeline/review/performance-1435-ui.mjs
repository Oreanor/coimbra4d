// Compare two board clients on synthetic tickets. The catalogue uses the local app.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { browserPath } from '../../../scripts/browser.mjs';
import { readFileSync as read } from 'node:fs';
if (!process.env.COIMBRA_HEAVY) throw Error('heavy');
const [before, after, site = 'http://localhost:3100'] = process.argv.slice(2);
assert(before && after && before !== after);
assert(['localhost', '127.0.0.1'].includes(new URL(site).hostname));
const browser = await chromium.launch({
  executablePath: browserPath(),
  headless: true,
  args: ['--disable-background-networking'],
});
try {
  const errors = [];
  const tickets = Array.from({ length: 1500 }, (_, i) => ({
    id: i + 1,
    state: i % 3,
    priority: 'medium',
    type: 'feature',
    phase: 'tools',
    title: 'Task ' + (i + 1),
    note: 'sample',
    owner: 'health',
    comments: [],
    moves: [{ date: '2027-01-02T00:00:00.000Z', state: 0 }],
    ...(i % 5 ? { parent: i - (i % 5) + 1 } : {}),
  }));
  const all = [];
  for (const side of [before, after]) {
    const file = (f) => read(side + '/app/tickets/' + f, 'utf8');
    const html =
      '<html><style>' +
      file('board.css') +
      '</style><body><main class="wrap">' +
      file('board.html') +
      '<script type="application/json" id="data">' +
      JSON.stringify({ tickets, libraryVersion: 'lab' }) +
      '</script><script>' +
      file('stats.js') +
      '</script><script>' +
      file('board.js').replace('/*stats*/', () => file('statsView.js')) +
      '</script></main></body></html>';
    const page = await browser.newPage();
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.warn(e.message.slice(0, 100));
    });
    await page.route('http://127.0.0.1:3369/tickets', (r) =>
      r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }),
    );
    await page.goto('http://127.0.0.1:3369/tickets#tree');
    const result = await page.evaluate(() => {
      const field = document.querySelector('#ticketQuery'),
        rows = [];
      for (let i = 0; i < 5; i++) {
        const counts = [],
          t = performance.now();
        for (const q of ['task', 'task 1', '#6', '#7', '']) {
          field.value = q;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          counts.push([
            document.querySelector('#resultCount').textContent,
            document.querySelector('#tree').innerHTML.length,
          ]);
        }
        rows.push({ counts, ms: Math.round(performance.now() - t) });
      }
      return rows;
    });
    const ms = result.map((r) => r.ms);
    console.log(side, result[4].counts, ms, 'median', ms.toSorted((a, b) => a - b)[2]);
    all.push(result.map((r) => r.counts));
    await page.close();
  }
  assert.deepEqual(all[0], all[1]);
  assert.equal(all[1][0].at(-1)[0], '1200');
  const page = await browser.newPage();
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.warn(e.message.slice(0, 100));
  });
  await page.goto(new URL('/catalog?lang=ru', site).href, { timeout: 90000, waitUntil: 'domcontentloaded' });
  await page.locator('article').nth(49).waitFor({ state: 'attached' });
  const titles = () => page.locator('article h2').allTextContents();
  const first = await titles();
  const more = page.getByRole('button', { name: /Показать ещё|Show more|Mostrar mais/ });
  await more.click();
  await page.locator('article').nth(99).waitFor({ state: 'attached' });
  const next = await titles();
  assert.equal(next.length, 100);
  assert.deepEqual(next.slice(0, 50), first);
  const field = page.getByRole('searchbox');
  await field.fill('Se velha');
  await field.fill('zzzz12345qqq');
  await page.waitForFunction(
    () =>
      !document.querySelector('article') && document.querySelector('strong')?.textContent?.includes('0 /'),
  );
  await field.fill('');
  await page.locator('article').nth(49).waitFor({ state: 'attached' });
  assert.deepEqual(await titles(), first);
  console.log('catalogue 50 / 100 / 0 / 50; no stale results');
  for (let i = 0; i < 19; i++) {
    await more.click();
    await page.waitForFunction(() =>
      [...document.querySelectorAll('button')].some(
        (b) => b.textContent.includes('Показать ещё') && !b.disabled,
      ),
    );
  }
  await page.waitForTimeout(600);
  const stat = () =>
    page.evaluate(() => ({
      articles: document.querySelectorAll('article').length,
      placeholders: document.querySelectorAll('div[tabindex="0"][aria-label]').length,
    }));
  const tail = await stat();
  assert.ok(tail.articles < 300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const top = await stat();
  assert.deepEqual((await titles()).slice(0, 50), first);
  assert.ok(top.articles < 300);
  console.log('after 1000', tail, top);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
