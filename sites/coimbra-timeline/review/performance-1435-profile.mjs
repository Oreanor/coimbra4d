// Fixed angle per submitted frame, including the first time each view comes into sight.
// No application code is changed. The viewer already exposes these timing hooks.
import { chromium } from 'playwright-core';
import { browserPath } from '../../../scripts/browser.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
if (!process.env.COIMBRA_HEAVY) throw Error('Run via scripts/heavy.mjs --need=3');
const url = new URL(process.argv[2] ?? 'http://127.0.0.1:3369/');
assert(['localhost', '127.0.0.1'].includes(url.hostname));
url.search = 'year=2026&hour=16&level=medium&maps=1&enter=1&prefetch=0';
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
    console.warn(e.message.slice(0, 100));
  });
  await page.addInitScript(() => {
    const start = () => {
      const m = window.__coimbra?.map;
      if (!m?.pace) return requestAnimationFrame(start);
      Object.defineProperty(m.pace, 'scale', { get: () => 1, set() {} });
      m.renderScale = 1;
    };
    requestAnimationFrame(start);
  });
  await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(
    () => {
      const m = window.__coimbra?.map;
      return m?.firstView && !m.town.busy && m.shade.settled && !document.querySelector('[role=status]');
    },
    null,
    { timeout: 150000 },
  );
  await page.waitForTimeout(1700);
  const result = await page.evaluate(async () => {
    const { map, eye } = window.__coimbra;
    if (map.perfMonitor || !map.town.reader || map.town.local.size) throw Error('Unexpected viewer state');
    const gl = map.gl.getContext();
    const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const multi = !!gl.getExtension('WEBGL_multi_draw');
    const initial = eye.heading,
      pieces = map.shade.pieces;
    const frames = [],
      turns = 4,
      step = 2,
      count = 360 / step;
    let duplicate = 0;
    const heading = () => (initial + (frames.length + 1) * step) % 360;
    const queries = [];
    if (timer) gl.getParameter(timer.GPU_DISJOINT_EXT);
    let st = {},
      query,
      current,
      previous,
      skips = 0;
    const behind = map.gpuBehind;
    map.gpuBehind = function () {
      const busy = behind.call(this);
      if (busy) skips++;
      return busy;
    };
    try {
      await new Promise((resolve, reject) => {
        const alarm = setTimeout(() => reject(Error('Timed out during turns')), 120000);
        map.perfMonitor = {
          reportFrame(t) {
            st = {};
            current = { start: t, heading: map.camera.state.bearing, skipped: skips };
            skips = 0;
          },
          reportStages(stats) {
            Object.assign(st, stats);
          },
          reportScene(info) {
            current.scale = info.renderScale;
          },
          beginGpu() {
            if (!timer) return;
            query = gl.createQuery();
            if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
          },
          endGpu() {
            if (!query) return;
            gl.endQuery(timer.TIME_ELAPSED_EXT);
            queries.push([current, query]);
            query = null;
          },
          reportCpu(cpu) {
            const now = performance.now();
            if (previous != null) {
              // An outstanding repaint can submit the previous pose once more
              // before the controls read the new bearing. Include the delay.
              const diff = ((current.heading - heading() + 900) % 360) - 180;
              if (Math.abs(diff) > 1e-4) {
                duplicate++;
                eye.heading = heading();
                return;
              }
              current.cpu = cpu;
              current.ms = now - previous;
              current.outside = current.start - previous;
              current.stages = st;
              frames.push(current);
            }
            previous = now;
            if (frames.length === count * turns) {
              map.perfMonitor = null;
              clearTimeout(alarm);
              resolve();
            } else eye.heading = heading();
          },
        };
      });
    } finally {
      map.perfMonitor = null;
      map.gpuBehind = behind;
    }
    await new Promise((done) => setTimeout(done, 1000));
    const valid = timer && !gl.getParameter(timer.GPU_DISJOINT_EXT);
    for (const [frame, q] of queries) {
      if (valid && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE))
        frame.gpu = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(q);
    }
    return {
      frames,
      count,
      turns,
      duplicate,
      timer: !!timer,
      valid: !!valid,
      multi,
      shadows: map.shade.pieces - pieces,
      errors: [...map.town.troubles],
      local: map.town.local.size,
      shown: map.town.shown.length,
      triangles: map.town.triangles,
      glError: gl.getError(),
    };
  });
  const { frames, count, turns, ...status } = result;
  assert.equal(status.glError, 0);
  assert.deepEqual(errors.concat(status.errors), []);
  assert.equal(status.local, 0);
  assert.equal(status.shown, 215);
  assert.equal(status.triangles, 3553898);
  assert(frames.every((f) => f.scale === 1));
  const angles = frames.map((r) => +r.heading.toFixed(5));
  console.log(
    'status',
    JSON.stringify({
      ...status,
      count,
      turns,
      headings: createHash('sha256').update(JSON.stringify(angles)).digest('hex'),
    }),
  );
  const round = (x) => +x.toFixed(2);
  function stats(list, k) {
    const a = list
      .map((f) => f[k])
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    return a.length ? [0.5, 0.95, 0.99, 1].map((q) => round(a[Math.ceil(q * a.length) - 1])) : null;
  }
  for (let i = 0; i < turns; i++) {
    const rows = frames.slice(i * count, (i + 1) * count);
    const worst = rows.reduce((a, b) => (a.ms > b.ms ? a : b));
    const slowest = Object.entries(worst.stages).sort((a, b) => b[1] - a[1])[0];
    console.log(
      'turn',
      JSON.stringify({
        turn: i + 1,
        fps: round((1000 * rows.length) / rows.reduce((s, f) => s + f.ms, 0)),
        slow: rows.filter((f) => f.ms > 50).length,
        interval: stats(rows, 'ms'),
        cpu: stats(rows, 'cpu'),
        outside: stats(rows, 'outside'),
        gpu: stats(rows, 'gpu'),
        gpuCount: rows.filter((f) => f.gpu != null).length,
        worst: {
          angle: round(worst.heading),
          cpu: round(worst.cpu),
          outside: round(worst.outside),
          skipped: worst.skipped,
          longestStage: slowest[0],
          stageMs: round(slowest[1]),
        },
      }),
    );
  }
} finally {
  await browser.close();
}
