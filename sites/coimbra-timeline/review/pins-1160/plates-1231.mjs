import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(pathToFileURL(process.cwd() + '/package.json').href)('playwright-core');
const S = process.argv[2], b = await chromium.connectOverCDP('http://127.0.0.1:' + process.argv[3]), page = b.contexts()[0].pages()[0], list = JSON.parse(readFileSync('public/cards/index.json', 'utf8')).places;
await page.emulateMedia({ reducedMotion: 'reduce' });
for (const id of process.argv[4].split(',')) {
  const { at, name } = list[id];
  await page.evaluate((at) => { const e = window.__city.eye; e.flight = null; e.go({ id: 'x', at: [at[0], at[1] - 48 / 111320], height: 26, heading: 0, tilt: -24 }); }, at);
  await page.waitForTimeout(300); await page.waitForFunction(() => !window.__city.eye.flight, null, { polling: 100, timeout: 15000 }); await page.waitForTimeout(700);
  const all = await page.evaluate(() => [...document.querySelectorAll('.cb-sign')].map((s) => [s.style.visibility === 'visible', s.innerText.replaceAll('\n', ' / ')]));
  console.log(id, '|', JSON.stringify(all.filter(([, t]) => t.replace(/^≈ */, "").includes(name.ru.split(',')[0].slice(0, 14)))));
  if (id === 'vila-marini') { await page.screenshot({ path: `${S}/shots/villa-now.jpg`, type: 'jpeg', quality: 85 }); }
}
process.exit(0);
