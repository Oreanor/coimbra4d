// Dev viewer, fresh profile. Requires the local project server on port 3100.
// "fps" counts render events. "open" is the first rAF with firstView and no loading status.
import { chromium } from 'playwright-core';
import { browserPath } from '../../../scripts/browser.mjs';
import { freemem } from 'node:os';
if (!process.env.COIMBRA_HEAVY)
  throw Error(
    'Run with node scripts/heavy.mjs --need=3 -- node sites/coimbra-timeline/review/performance-1434-browser.mjs',
  );
if (freemem() < 2.4 * 1024 ** 3) {
  console.log('Insufficient memory for the viewer', Math.round(freemem() / 2 ** 20));
  process.exit(2);
}
const browser = await chromium.launch({
  executablePath: browserPath(),
  headless: true,
  args: ['--enable-gpu', '--mute-audio', '--disable-background-networking'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.warn(e.message.slice(0, 200)));
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('localhost:3100'))
      console.warn(r.status(), new URL(r.url()).pathname.slice(0, 90));
  });
  await page.addInitScript(() => {
    performance.setResourceTimingBufferSize(5000);
    const peaks = (window.peaks = []);
    new PerformanceObserver((list) => {
      for (const t of list.getEntries()) peaks.push([Math.round(t.startTime), Math.round(t.duration)]);
    }).observe({ type: 'longtask', buffered: true });
    const points = (window.points = {});
    function tick() {
      const m = window.__coimbra?.map;
      if (m) {
        const now = Math.round(performance.now());
        for (const [k, v] of Object.entries({
          created: true,
          solids: m.solids,
          town: m.town,
          chart: m.charted,
          base: m.town?.ready,
          near: m.firstView,
          land: m.allIn,
          clouds: m.clouds?.ready,
          plants: m.plants?.ready,
          sky: m.far?.ready,
          open: !document.querySelector('[role=status]') && m.firstView,
        }))
          if (v) points[k] ??= now;
        if (points.open) return;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  const start = 'http://localhost:3100/?year=2026&enter=1&level=medium&maps=0&prefetch=0';
  await page.goto(start, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page
    .waitForFunction(
      () => window.points.open || window.__coimbra?.map?.townError || window.__coimbra?.map?.farError,
      null,
      { timeout: 210000 },
    )
    .catch((e) => console.warn(e.message));
  console.log(
    'load',
    JSON.stringify(
      await page.evaluate(() => {
        const m = window.__coimbra?.map,
          gl = m?.gl.getContext(),
          info = gl?.getExtension('WEBGL_debug_renderer_info');
        const files = performance.getEntriesByType('resource');
        return {
          points: window.points,
          errors: [String(m?.townError), String(m?.farError)],
          gpu: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
          version: navigator.userAgent.split('Chrome/').at(-1).split(' ')[0],
          requests: files.length,
          transfer: files.reduce((s, f) => s + f.transferSize, 0),
          packs: files.filter((f) => f.name.includes('/maps/')).length,
          bytesJs: files
            .filter((f) => f.name.includes('/_next/static/chunks/'))
            .reduce((s, f) => s + f.transferSize, 0),
          longTasks: peaks.length,
          longest: peaks.sort((a, b) => b[1] - a[1]).slice(0, 10),
          workers: m?.crew?.hands?.length,
          pictures: m?.pictures,
          townPending: m?.town?.wanted.length,
          status: document.querySelector('[role=status]')?.innerText.slice(0, 90),
        };
      }),
    ),
  );
  if (!(await page.evaluate(() => !!window.points.open))) throw Error('Viewer did not open');
  await page.waitForTimeout(1700);
  for (const key of ['', 'd', 'w', '']) {
    if (key) await page.keyboard.down(key);
    const row = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const m = window.__coimbra.map,
            t0 = performance.now(),
            ts = [],
            scales = [],
            counts = [m.pictures, m.shade.pieces];
          function record() {
            ts.push(performance.now());
            scales.push(m.sharpness);
          }
          m.on('render', record);
          setTimeout(() => {
            m.off('render', record);
            const dt = performance.now() - t0,
              gaps = ts
                .slice(1)
                .map((t, i) => t - ts[i])
                .sort((a, b) => a - b);
            resolve({
              ms: Math.round(dt),
              pictures: m.pictures - counts[0],
              fps: +(((m.pictures - counts[0]) * 1000) / dt).toFixed(2),
              p50: Math.round(gaps[Math.floor(gaps.length * 0.5)]),
              p95: Math.round(gaps[Math.floor(gaps.length * 0.95)]),
              slow: gaps.filter((g) => g > 50).length,
              shadowPieces: m.shade.pieces - counts[1],
              scale: [Math.min(...scales), Math.max(...scales)],
              nearMiB: +(m.town.nearBytes / 2 ** 20).toFixed(1),
              residentTriangles: m.town.triangles,
              near: m.town.near,
            });
          }, 4500);
        }),
    );
    if (key) await page.keyboard.up(key);
    console.log(key || 'still', JSON.stringify(row));
    await page.waitForTimeout(1200);
  }
} finally {
  await browser.close();
}
