import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(pathToFileURL(process.cwd() + '/package.json').href)('playwright-core');
const S = process.argv[2], b = await chromium.connectOverCDP('http://127.0.0.1:9381'), page = b.contexts()[0].pages()[0];
await page.emulateMedia({ reducedMotion: 'reduce' });
const say = (...a) => console.log(...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)));
const plates = () => page.evaluate(() => [...document.querySelectorAll('.cb-sign')].filter((s) => s.style.visibility === 'visible').map((s) => s.innerText.replaceAll('\n', ' / ')));
say('from afar', (await plates()).join(' | '), 'of', await page.locator('.cb-sign').count());
const IDS = Object.fromEntries(process.argv[3].split(',').map((k) => [k, 1]));
for (const id of Object.keys(IDS)) {
  const goal = await page.evaluate(([id, high, back]) => { const { eye: e, map } = window.__city, v = map.volumes.find((v) => v.id === id); if (!v) return null; const a = v.front * Math.PI / 180, far = v.wide * .6 + back; e.flight = null; e.go({ id: 'x', at: [v.at[0] + Math.sin(a) * far / 85000, v.at[1] + Math.cos(a) * far / 111320], height: high, heading: (v.front + 180) % 360, tilt: -18 }); return v.top; }, [id, +(process.argv[4] ?? 45), +(process.argv[5] ?? 90)]);
  if (goal == null) { say(id, 'NOT BUILT'); continue; }
  await page.waitForTimeout(700);
  const p = await page.evaluate((id) => { const m = window.__city.map; for (let y = 150; y < 660; y += 15) for (let x = 60; x < 820; x += 20) { const a = m.aim(x, y); if (a?.id === id && document.elementFromPoint(x, y)?.tagName === 'CANVAS') return [x, y]; } return null; }, id);
  if (!p) { say(id, 'not hit'); continue; }
  await page.mouse.click(...p); await page.waitForTimeout(300); await page.waitForFunction(() => !window.__city.eye.flight, null, { polling: 100, timeout: 15000 }); await page.waitForTimeout(900);
  say(id, '→', await page.evaluate(() => document.querySelector('.cb-story')?.innerText.slice(0, 90).replaceAll('\n', ' / ') ?? 'NO STORY'), '|', (await plates()).join(' | ')); await page.screenshot({ path: `${S}/shots/p-${id}.jpg`, type: 'jpeg', quality: 70 });
}
process.exit(0);
