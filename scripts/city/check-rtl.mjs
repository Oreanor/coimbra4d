// Run against the local production server of cities/rtl. No external speech service is used.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { browserPath } from '../browser.mjs';

const origin = 'http://localhost:' + Number(process.argv[2] ?? 3277);
const prepared = process.env.CITY_LIVE !== '1';
const browser = await chromium.launch({ executablePath: browserPath(), args: [
  '--disable-background-networking', '--enable-gpu', '--mute-audio', '--enable-unsafe-swiftshader',
] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'he-IL' });
  const errors = [];
  const packs = new Set();
  page.on('response', r => {
    if (r.ok() && new URL(r.url()).pathname.startsWith('/maps/')) packs.add(r.url());
  });
  page.on('console', m => { if (m.text().includes('[maps] using source data')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(90000);
  await page.addInitScript(() => {
    window.spoken = [];
    speechSynthesis.getVoices = () => [];
    speechSynthesis.speak = utterance => {
      window.spoken.push([utterance.lang, utterance.text]);
      queueMicrotask(() => utterance.onend?.());
    };
  });
  await page.goto(origin + '/?year=1500&enter=1&level=medium&maps=' + Number(prepared) + '&prefetch=0');
  const story = page.locator('.cb-story');
  await story.waitFor();
  await page.waitForFunction(() => window.__city?.map?.town?.detailed);
  if (prepared) assert.ok(packs.size > 0, 'No prepared map downloads');
  const scene = () => page.evaluate(() => {
    const map = window.__city.map;
    return { year: map.data.year, packed: !!map.town.reader, floor: map.data.houses[0].floor,
      pond: map.world.waterLevelAt(10.0122, 45.0101) };
  });
  const old = await scene();
  console.log('1500', old);
  assert.ok(old.year === 1500 && old.packed === prepared && Number.isFinite(old.pond));
  if (process.env.CITY_SHOTS) await page.screenshot({path: 'tmp/rtl-1500.png'});
  page.setDefaultTimeout(20000);
  const button = name => page.getByRole('button', { name, exact: true });
  for (const [lang, locale, settings, read, sample] of [
    ['he', 'he-IL', 'הגדרות', 'הקראה בקול', 'מצפון'],
    ['ar', 'ar-SA', 'الإعدادات', 'قراءة بصوت عالٍ', 'يقع'],
  ]) {
    await page.locator('html[lang=' + lang + '][dir=rtl]').waitFor({ state: 'attached' });
    assert.ok((await story.innerText()).includes(sample));
    await button(read).click();
    const spoken = await page.evaluate(() => window.spoken);
    assert.ok(spoken.some(([tag, text]) => tag === locale && text.includes(sample)));
    await button(settings).click();
    if (lang === 'he') await button('AR').click();
    else await button(settings).click();
  }
  const years = page.getByRole('navigation', { name: 'السنوات' }).getByRole('button');
  assert.equal(await years.count(), 2);
  assert.ok((await years.first().boundingBox()).x > (await years.last().boundingBox()).x);
  assert.match(await years.first().innerText(), /١٥٠٠/);
  await years.last().click();
  await story.getByText(/يتألف/).waitFor();
  assert.match(await story.innerText(), /٢٠٢٦/);
  assert.doesNotMatch(await story.innerText(), /2026/);
  await page.waitForFunction(() => window.__city.map.data?.year === 2026 && window.__city.map.town?.detailed, null, {timeout: 90000});
  const now = await scene();
  console.log('2026', now);
  assert.ok(now.packed === prepared && now.pond === null && now.floor - old.floor === 3);
  if (process.env.CITY_SHOTS) await page.screenshot({path: 'tmp/rtl-2026.png'});
  await page.locator('.cb-sign').filter({ hasText: 'مسكن الزاوية' }).first().click();
  await story.getByText(/يسجل المسح/).waitFor();
  await page.goto(origin + '/catalog?lang=ar#y1500/house/west');
  await page.locator('main[dir=rtl] article bdi[dir=ltr]').filter({ hasText: 'west' }).waitFor();
  for (const date of ['١٥٠٠', '٢٠٢٦']) {
    if (date === '٢٠٢٦') await page.locator('main nav a').getByText(date).click();
    await page.locator('main nav a[aria-current=page]').getByText(date).waitFor();
    assert.equal(await page.locator('main h2').innerText(), 'نموذج, ' + date);
    const sources = await page.locator('main > ul bdi').allTextContents();
    assert.ok(sources.includes('A · План / Plan · 1500') && sources.includes('B · Обмер / Survey · 2026'));
    if (process.env.CITY_SHOTS) await page.screenshot({path: 'tmp/rtl-catalog-' + date + '.png'});
  }
  assert.deepEqual(errors, []);
  console.log('RTL OK: both languages, speech requests, menu, timeline, card, evidence');
} finally {
  await browser.close();
}
