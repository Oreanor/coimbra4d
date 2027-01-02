// Run from the repo root, through scripts/heavy.mjs --need=3, against a production viewer.
import { chromium } from 'playwright-core';
import { browserPath } from '../../../scripts/browser.mjs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
if (!process.env.COIMBRA_HEAVY) throw Error('Run via the shared browser queue');
const base = new URL(process.argv[2] ?? 'http://127.0.0.1:3100/');
if (!['localhost', '127.0.0.1'].includes(base.hostname)) throw Error('Local viewer required');
const live = process.argv.includes('--live');
const manifest = process.argv.find((arg) => arg.startsWith('--index='))?.slice(8);
const roots = manifest
  ? Object.entries(JSON.parse(readFileSync(manifest, 'utf8')).blocks)
      .filter(([key]) => key.startsWith('2/'))
      .map(([, id]) => id + '.br')
  : [];
base.search = new URLSearchParams({
  year: '2026',
  level: 'medium',
  hour: '16',
  maps: live ? '0' : '1',
  enter: '1',
  prefetch: '0',
}).toString();
const browser = await chromium.launch({
  executablePath: browserPath(),
  headless: true,
  args: ['--enable-gpu', '--mute-audio', '--disable-background-networking'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.warn(e.message.slice(0, 200));
  });
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type()) && !m.text().includes('GPU stall'))
      console.warn(m.text().slice(0, 180));
  });
  await page.addInitScript((full) => {
    performance.setResourceTimingBufferSize(5000);
    const marks = (window.marks = {}),
      tasks = (window.tasks = []);
    new PerformanceObserver((list) => {
      for (const t of list.getEntries()) tasks.push(Math.round(t.duration));
    }).observe({ type: 'longtask', buffered: true });
    function tick() {
      const m = window.__coimbra?.map;
      if (m) {
        // A test control, never applied to the application. Do not compare
        // rates at two different automatic resolutions under varying GPU load.
        if (full && !marks.created) {
          Object.defineProperty(m.pace, 'scale', { get: () => 1, set() {} });
          m.renderScale = 1;
        }
        const now = Math.round(performance.now());
        for (const [k, v] of Object.entries({
          created: true,
          solids: m.solids,
          town: m.town,
          chart: m.charted,
          base: m.town?.ready,
          land: m.allIn,
          open: m.firstView && !document.querySelector('[role=status]'),
        }))
          if (v) marks[k] ??= now;
        if (marks.open) return;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, process.argv.includes('--full'));
  await page.goto(base.href, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(
    () => window.marks.open || window.__coimbra?.map?.townError || window.__coimbra?.map?.farError,
    null,
    { timeout: 150000 },
  );
  const result = await page.evaluate((roots) => {
    const m = window.__coimbra.map,
      gl = m.gl.getContext(),
      info = gl.getExtension('WEBGL_debug_renderer_info');
    if (!marks.open) throw Error(String(m.townError || m.farError));
    const resources = performance.getEntriesByType('resource'),
      blocks = resources.filter((f) => f.name.includes('/maps/'));
    const first = blocks.find((f) => roots.includes(f.name.split('/').pop()));
    return {
      marks,
      firstBlock: first && Math.round(first.startTime),
      gpu: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
      version: navigator.userAgent.split('Chrome/').at(-1).split(' ')[0],
      tasks: tasks.length,
      longest: Math.max(0, ...tasks),
      taskMs: tasks.reduce((a, b) => a + b, 0),
      requests: resources.length,
      heap: performance.memory?.usedJSHeapSize,
      transfer: resources.reduce((s, f) => s + f.transferSize, 0),
      packs: blocks.length,
      js: resources
        .filter((f) => f.name.includes('/_next/static/chunks/'))
        .reduce((s, f) => s + f.transferSize, 0),
      nearAtOpen: m.town.near,
      scale: m.sharpness,
      local: m.town.local.size,
      compiled: !!m.town.reader,
      workers: m.world.workers.length,
      blocks: m.town.sources,
      files: m.reader?.sources,
      shown: m.town.shown.map((n) => n.key).sort(),
      problems: [...m.town.troubles],
    };
  }, roots);
  if (
    live
      ? result.compiled
      : !result.compiled ||
        result.local ||
        result.workers ||
        result.blocks?.local ||
        result.files?.local ||
        !result.packs
  )
    throw Error('Unexpected map source ' + JSON.stringify(result).slice(0, 480));
  result.shown = {
    count: result.shown.length,
    sha256: createHash('sha256').update(JSON.stringify(result.shown)).digest('hex'),
  };
  console.log('load', JSON.stringify(result));
  // Start the identical movement only once the reserve has finished streaming.
  await page.waitForFunction(
    () => !window.__coimbra.map.town.busy && window.__coimbra.map.shade.settled,
    null,
    { timeout: 90000 },
  );
  await page.waitForTimeout(1700);
  console.log(
    'ready',
    JSON.stringify(
      await page.evaluate(() => {
        const m = window.__coimbra.map;
        return {
          ms: Math.round(performance.now()),
          near: m.town.near,
          resident: m.town.triangles,
          sharpness: m.sharpness,
          renderScale: m.renderScale,
          local: m.town.local.size,
          attempts: m.town.sources,
        };
      }),
    ),
  );
  if (process.argv[3]?.endsWith('.png')) await page.screenshot({ path: process.argv[3] });
  for (const key of ['', 'd', 'w', '']) {
    if (key) await page.keyboard.down(key);
    const row = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const m = window.__coimbra.map,
            start = performance.now(),
            ts = [],
            scales = [],
            pieces = m.shade.pieces;
          let moves = 0;
          const moved = () => {
            moves++;
          };
          const frame = () => {
            ts.push(performance.now());
            scales.push(m.sharpness);
          };
          m.on('render', frame);
          m.on('move', moved);
          setTimeout(() => {
            m.off('render', frame);
            m.off('move', moved);
            const ms = performance.now() - start,
              gaps = ts
                .slice(1)
                .map((t, i) => t - ts[i])
                .sort((a, b) => a - b),
              p = (q) => Math.round(gaps[Math.ceil(gaps.length * q) - 1]);
            resolve({
              ms: Math.round(ms),
              frames: ts.length,
              moves,
              fps: +((ts.length * 1000) / ms).toFixed(2),
              p50: p(0.5),
              p95: p(0.95),
              p99: p(0.99),
              max: p(1),
              slow: gaps.filter((g) => g > 50).length,
              shadow: m.shade.pieces - pieces,
              scale: [Math.min(...scales), Math.max(...scales)],
              local: m.town.local.size,
              problems: [...m.town.troubles],
            });
          }, 4500);
        }),
    );
    if (key) await page.keyboard.up(key);
    console.log(key || 'still', JSON.stringify(row));
    await page.waitForTimeout(1200);
  }
  if (process.argv.includes('--warm')) {
    await page.goto(base.href, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.marks.open, null, { timeout: 150000 });
    const warm = await page.evaluate(() => {
      const m = window.__coimbra.map;
      return {
        marks,
        requests: performance.getEntriesByType('resource').length,
        transfer: performance.getEntriesByType('resource').reduce((s, f) => s + f.transferSize, 0),
        shown: m.town.shown.map((n) => n.key).sort(),
        local: m.town.local.size,
        compiled: !!m.town.reader,
        problems: [...m.town.troubles],
        heap: performance.memory?.usedJSHeapSize,
      };
    });
    warm.shown = {
      count: warm.shown.length,
      sha256: createHash('sha256').update(JSON.stringify(warm.shown)).digest('hex'),
    };
    console.log('warm', JSON.stringify(warm));
  }
  if (process.argv.includes('--street')) {
    await page.evaluate(() => {
      window.__coimbra.eye.go({
        at: [-8.42749382278393, 40.208785588921415],
        height: 2.8,
        heading: 90,
        tilt: 20,
      });
    });
    await page.waitForTimeout(900);
    await page.waitForFunction(() => window.__coimbra.map.whole && window.__coimbra.map.town.detailed, null, {
      timeout: 90000,
    });
    await page.waitForTimeout(1200);
    const street = await page.evaluate(() => {
      const { eye, map } = window.__coimbra;
      return {
        height: eye.height,
        at: eye.at,
        scale: map.sharpness,
        shown: map.town.shown.map((n) => n.key).sort(),
        problems: [...map.town.troubles],
        local: map.town.local.size,
      };
    });
    street.shown = {
      count: street.shown.length,
      sha256: createHash('sha256').update(JSON.stringify(street.shown)).digest('hex'),
    };
    console.log('street', JSON.stringify(street));
    if (process.argv[3]?.endsWith('.png')) {
      await page.screenshot({ path: process.argv[3].replace(/\.png$/, '-street.png') });
    }
  }
  if (errors.length) throw Error(errors[0]);
} finally {
  await browser.close();
}
