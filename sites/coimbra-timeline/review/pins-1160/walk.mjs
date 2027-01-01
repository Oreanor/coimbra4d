import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(pathToFileURL(process.cwd() + '/package.json').href)('playwright-core');
const [S, port, year] = process.argv.slice(2), b = await chromium.connectOverCDP('http://127.0.0.1:' + port), page = b.contexts()[0].pages()[0];
await page.emulateMedia({ reducedMotion: 'reduce' });
const say = (...a) => console.log(year, ...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)));
const settle = async () => { await page.waitForTimeout(500); await page.waitForFunction(() => !window.__city.eye.flight, null, { polling: 100, timeout: 15000 }); await page.waitForTimeout(900); };
const plates = () => page.evaluate(() => [...document.querySelectorAll('.cb-sign')].filter((s) => s.style.visibility === 'visible').map((s) => s.innerText.split('\n')[0]).join(' | '));
const go = async (at, h, head, tilt) => { await page.evaluate(([at, h, head, tilt]) => { const e = window.__city.eye; e.flight = null; e.go({ id: 'x', at, height: h, heading: head, tilt }); }, [at, h, head, tilt]); await page.waitForTimeout(1800); };
const shot = (n) => page.screenshot({ path: `${S}/shots/f-${year}-${n}.jpg`, type: 'jpeg', quality: 70 });
say('plates', await plates(), 'of', await page.locator('.cb-sign').count()); await shot('high');
await go([-8.4262, 40.2030], 330, 0, -45); say('over the town', await plates()); await shot('over');
// the ground of streets, squares and yards: is it seen from where one is set down
for (const [n, at, h, head, tilt] of [[1, [-8.4272, 40.2086], 60, 120, -45], [2, [-8.4303, 40.2085], 50, 40, -40], [3, [-8.4255, 40.2073], 45, 0, -35], [4, [-8.4290, 40.2100], 60, 200, -40]]) {
  await go(at, h, head, tilt);
  const ps = await page.evaluate(() => { const m = window.__city.map, out = []; for (let y = 300; y < 660; y += 40) for (let x = 100; x < 820; x += 60) { const a = m.aim(x, y); if (a && !a.id && !a.house && document.elementFromPoint(x, y)?.tagName === 'CANVAS') out.push([x, y, a.at, a.base]); } return [out[0], out[out.length >> 1]].filter(Boolean); });
  for (const [x, y, at2, base] of ps) {
    await go(at, h, head, tilt); await page.mouse.click(x, y); await settle();
    say('ground', n, [x, y], await page.evaluate(([at, base]) => { const m = window.__city.map, e = window.__city.eye, s = m.project(at, base + 0.3), a = m.aim(s.x, s.y); return { screen: [Math.round(s.x), Math.round(s.y)], seen: a ? +Math.hypot((a.at[0] - at[0]) * 85000, (a.at[1] - at[1]) * 111320).toFixed(1) : null, as: a?.id ?? (a?.house ? 'house' : 'ground'), alt: Math.round(e.altitude - base), tilt: Math.round(e.tilt) }; }, [at2, base]), 'story', await page.locator('.cb-story').count()); await shot('ground-' + n + '-' + x);
  }
}
if (year === '2026') {
  const at = await page.evaluate(() => window.__city.map.volumes.find((v) => v.id === 'santa-clara-nova').at); await go([at[0] + 0.0045, at[1]], 90, 270, -12);
  for (let i = 0; i < 5; i++) { const p = await page.evaluate(() => { const m = window.__city.map; for (const y of [400, 440, 360, 480, 320, 520, 560, 280]) for (const x of [420, 380, 480, 320, 560, 240, 640]) { const a = m.aim(x, y); if (a?.site === 'santa-clara-nova' && document.elementFromPoint(x, y)?.tagName === 'CANVAS') return [x, y, a.id]; } return null; }); if (!p) { say('not on the screen'); break; } await page.mouse.click(p[0], p[1]); await settle(); say('convent', i, p, await page.evaluate((at) => { const e = window.__city.eye; return Math.round((Math.atan2((e.at[0] - at[0]) * 85000, (e.at[1] - at[1]) * 111320) * 180 / Math.PI + 360) % 360); }, at)); }
}
process.exit(0);
