// keeps one page of the viewer open for the checks; ends by itself after 25 minutes or when stop.txt appears
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { existsSync } from 'node:fs';
const { chromium } = createRequire(pathToFileURL(process.cwd() + '/package.json').href)('playwright-core');
const { browserPath } = await import(pathToFileURL(process.cwd() + '/scripts/browser.mjs').href);
const [S, port, year] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: browserPath(), args: ['--enable-gpu', '--mute-audio', '--remote-debugging-port=' + port] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'ru-RU', reducedMotion: 'reduce' });
let live = true;
await page.routeWebSocket(/.*/, (ws) => { const s = ws.connectToServer(); s.onMessage((m) => live && ws.send(m)); ws.onMessage((m) => s.send(m)); });
await page.goto(`http://127.0.0.1:3100/?year=${year}&view=high&enter=1&level=low&prefetch=0`, { waitUntil: 'commit' });
await page.waitForFunction(() => window.__city, null, { polling: 300, timeout: 90000 }); live = false;
await page.waitForFunction(() => document.querySelector('.cb-story') && window.__city?.map?.placeShare() >= 1, null, { polling: 500, timeout: 150000 });
console.log('ready');
for (let i = 0; i < 1500 && !existsSync(S + '/stop.txt'); i++) await new Promise((r) => setTimeout(r, 1000));
await browser.close();
