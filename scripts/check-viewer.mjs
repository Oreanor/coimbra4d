// Read-only smoke test of the public Coimbra routes in an isolated browser profile.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { browserPath } from './browser.mjs';

const port = Number(process.argv[2] ?? 3100);
const origin = 'http://127.0.0.1:' + port;

async function checkCatalogue(page) {
  await page.goto(origin + '/catalog?lang=ru');
  await page.locator('article').first().waitFor();
  assert.equal(await page.locator('article').count(), 50);
  const query = page.locator('input[type=search]');
  await query.fill('Bissaya');
  await page.waitForFunction(() =>
    document.querySelector('[role=status]')?.innerText.match(/Найдено [0-9]+ \/ /),
  );
  console.log('catalogue', await page.locator('[role=status]').innerText());
  await query.fill('zxy1818noresults');
  await page.waitForFunction(() => document.querySelector('article') === null);
  await page.getByText('Сбросить фильтры').click();
  await page.locator('article').first().waitFor();
  await page.getByText('Показать ещё', { exact: false }).click();
  await page.locator('article').nth(99).waitFor();
  console.log('paged', await page.locator('article').count());
}

async function checkScene(page) {
  const network = [];
  page.on('request', (r) => {
    if (/map\.webp|town\.json\.gz|far\.bin\.gz/.test(r.url())) network.push(new URL(r.url()).pathname);
  });
  await page.goto(origin + '/?year=1395&enter=1&level=low&prefetch=0&hour=-1&tilt=bad');
  await page.locator('.cb-story').waitFor();
  assert.equal(
    network.some((path) => path.endsWith('map.webp')),
    false,
    'do not fetch the hidden sheet',
  );
  const transfers = await page.evaluate(
    () =>
      performance
        .getEntriesByType('resource')
        .filter(
          (entry) =>
            entry.name.endsWith('town.json.gz') &&
            entry.encodedBodySize &&
            entry.transferSize >= entry.encodedBodySize,
        ).length,
  );
  assert.equal(transfers, 1, 'expected one full transfer of the selected town');
  await page.keyboard.press('t');
  await page.locator('.cb-clock').waitFor();
  assert.match(await page.locator('.cb-clock').getAttribute('aria-label'), /0:00/);
  await page.locator('.cb-story button.cb-close:not(.cb-speak)').click();
  await page.locator('.cb-sheet').click();
  await page.locator('[role=dialog]').waitFor();
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('[role=dialog] button:focus').count());
  await page.keyboard.press('Escape');
  await page.locator('[role=dialog]').waitFor({ state: 'hidden' });
  await page.keyboard.press('h');
  await page.locator('.cb-overlay').waitFor({ state: 'hidden' });
  await page.keyboard.press('h');
  await page.locator('.cb-sheet').waitFor();
  const canvas = await page.locator('.three-map-canvas').elementHandle();
  await page.keyboard.press('BracketRight');
  await page.waitForURL(/year=1500/);
  await page.locator('.cb-story').waitFor();
  assert.equal(await page.locator('[aria-current=date]').textContent(), '1500');
  await page.waitForFunction(() => window.__city && !window.__city.passage.preparing);
  assert.ok(await canvas.evaluate((c) => c === document.querySelector('.three-map-canvas')));
  assert.equal(await page.locator('.three-map-canvas').count(), 1);
  const camera = () => page.evaluate(() => ({ at: window.__city.eye.at, tilt: window.__city.eye.tilt }));
  const before = await camera();
  assert.ok(Number.isFinite(before.tilt));
  await page.locator('button[aria-label="Settings"]').click();
  await Promise.all([
    page.waitForEvent('load'),
    page.getByRole('button', { name: 'Medium', exact: true }).click(),
  ]);
  await page.locator('.cb-story').waitFor();
  assert.deepEqual(await camera(), before);
  assert.equal(await page.evaluate(() => window.__city.map.level), 'medium');
  console.log('Scene OK. Map, keyboard controls, year change and camera restoration checked.');
}

const browser = await chromium.launch({
  executablePath: browserPath(),
  args: ['--disable-background-networking', '--enable-gpu', '--mute-audio'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'en-GB' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(120000);
  await checkCatalogue(page);
  await checkScene(page);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
