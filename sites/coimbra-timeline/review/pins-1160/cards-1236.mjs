// node story.mjs <S> <port> <year label|-> id,id: near each card's point, from two sides, reads the plate, opens its story and says what the panel shows
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(pathToFileURL(process.cwd() + '/package.json').href)('playwright-core');
const [S, port, year, ids] = process.argv.slice(2), b = await chromium.connectOverCDP('http://127.0.0.1:' + port), page = b.contexts()[0].pages()[0], list = JSON.parse(readFileSync('public/cards/index.json', 'utf8')).places;
await page.emulateMedia({ reducedMotion: 'reduce' });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
if (year !== '-') { await page.getByText(year, { exact: true }).first().click(); await page.waitForTimeout(1500); await page.waitForFunction(() => !/\d+ ?%/.test(document.body.innerText), null, { polling: 300, timeout: 40000 }).catch(() => console.log('still loading')); await page.waitForTimeout(1500); }
for (const id of ids.split(',')) {
  const { at, name } = list[id];
  for (const h of [0, 120, 240]) {
    await page.evaluate(([at, h]) => { const r = h * Math.PI / 180, e = window.__city.eye; e.flight = null; e.go({ id: 'x', at: [at[0] - 34 * Math.sin(r) / 85000, at[1] - 34 * Math.cos(r) / 111320], height: 17, heading: h, tilt: -12 }); }, [at, h]);
    await page.waitForTimeout(200); await page.waitForFunction(() => !window.__city.eye.flight, null, { polling: 100, timeout: 9000 }); await page.waitForTimeout(600);
    const hit = await page.evaluate((w) => { const s = [...document.querySelectorAll('.cb-sign')].find((s) => s.style.visibility === 'visible' && s.innerText.includes(w)); if (!s) return null; const r = s.getBoundingClientRect(); return { text: s.innerText.replaceAll('\n', ' / '), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, name.ru.slice(0, 10));
    console.log(year, id, h, hit ? hit.text : 'no plate');
    if (hit && h === 0) {
      await page.mouse.click(hit.x, hit.y); await page.waitForTimeout(2200);
      const text = await page.evaluate((w) => { const p = [...document.querySelectorAll('aside,section,[class*=panel],[class*=card]')].map((x) => x.innerText || '').filter((t) => t.includes(w) && t.length > 200).sort((a, b) => a.length - b.length)[0]; return p ? `${p.length} letters: ${p.slice(0, 260).replaceAll('\n', ' / ')}` : 'no story'; }, name.ru.slice(0, 10));
      console.log('   story', text); await page.screenshot({ path: `${S}/shots/story-${id}-${year}.jpg`, type: 'jpeg', quality: 80 });
    }
  }
}
console.log('errors', errors.length, errors[0] ?? ''); process.exit(0);
