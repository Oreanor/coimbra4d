// Usage: node scripts/heavy.mjs --need=3 -- node .../performance-1435-fallback.mjs URL photo.png .map-cache/2026-medium.json
import { chromium } from 'playwright-core';
import { browserPath } from '../../../scripts/browser.mjs';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
if (!process.env.COIMBRA_HEAVY) throw Error('Run via the shared browser queue');
const [url, photo, manifest] = process.argv.slice(2);
const base = new URL(url);
if (!['localhost', '127.0.0.1'].includes(base.hostname)) throw Error('Local viewer required');
const state = JSON.parse(readFileSync(manifest, 'utf8'));
const key = Object.keys(state.counts).find((key) => key.startsWith('2/') && state.counts[key] === 2);
assert.ok(key);
const id = state.blocks[key];
base.search = new URLSearchParams({
  year: '2026',
  level: 'medium',
  hour: '1',
  maps: '1',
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
  let missed = 0;
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.warn(e.message.slice(0, 200));
  });
  page.on('console', (m) => {
    if (m.text().startsWith('[passage]') || m.text().startsWith('[maps]'))
      console.warn(m.text().slice(0, 160));
  });
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype,
      ext = proto.getExtension;
    proto.getExtension = function (name) {
      return name === 'WEBGL_multi_draw' ? null : ext.call(this, name);
    };
  });
  await page.route('**/maps/' + id + '.br', (route) => {
    missed++;
    return route.fulfill({ status: 404, body: '' });
  });
  await page.goto(base.href, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 150000 });
  await wait(
    () =>
      window.__coimbra?.map?.firstView &&
      !document.querySelector('[role=status]') &&
      window.__coimbra.map.whole,
  );
  const night = await page.evaluate(() => {
    const m = window.__coimbra.map;
    return {
      hour: m.hourNow(),
      room: m.shade.roomy,
      pieces: m.shade.pieces,
      world: m.world.workers.length,
      compiled: !!m.town.reader,
      tiles: m.reader?.sources,
      blocks: m.town.sources,
      shown: m.town.shown.length,
      errors: [...m.town.troubles],
      multi: m.gl.extensions.has('WEBGL_multi_draw'),
    };
  });
  console.log('night', JSON.stringify({ missed, key, ...night }));
  assert.ok(night.compiled && !night.world && !night.tiles.local && night.tiles.tiles);
  assert.equal(missed, 2);
  assert.equal(night.blocks.retries, 1);
  assert.equal(night.blocks.failures, 1);
  assert.equal(night.blocks.local, 2);
  assert.equal(night.room, false);
  assert.equal(night.multi, false);
  assert.deepEqual(night.errors, []);
  if (photo.endsWith('.png')) await page.screenshot({ path: photo.replace(/\.png$/, '-night.png') });
  await page.evaluate(() => window.__coimbra.map.setHour(16, true));
  await wait(() => window.__coimbra.map.shade.roomy && window.__coimbra.map.shade.settled);
  await page.waitForTimeout(1700);
  const day = await page.evaluate(() => {
    const m = window.__coimbra.map;
    return {
      hour: m.hourNow(),
      room: m.shade.roomy,
      pieces: m.shade.pieces,
      shown: m.town.shown.length,
      scale: m.sharpness,
      error: m.gl.getContext().getError(),
    };
  });
  console.log('day', JSON.stringify(day));
  assert.ok(day.pieces > 0 && day.room && day.shown === night.shown && !day.error);
  if (photo.endsWith('.png')) await page.screenshot({ path: photo });
  await page.evaluate(() => {
    const p = window.__coimbra.passage;
    window.originalYear = p.wishes.shown;
    window.originalMap = p.front;
    p.preload = true;
  });
  await wait(() => !!window.__coimbra.passage.making?.early && !!window.__coimbra.passage.making.map);
  await page.keyboard.down('d');
  const cancel = await page.evaluate(() => {
    const p = window.__coimbra.passage,
      next = p.making.map;
    p.preload = false;
    p.ask(p.making.year);
    p.ask(p.wishes.shown);
    return {
      cancelled: next.leaving.signal.aborted,
      over: next.over,
      old: p.front.usable,
      loading: !!p.making,
    };
  });
  await wait(() => !window.__coimbra.passage.leaving.length);
  await page.keyboard.up('d');
  console.log('cancel', JSON.stringify(cancel));
  assert.ok(cancel.cancelled && cancel.over && cancel.old && !cancel.loading);
  await page.evaluate(() => {
    const p = window.__coimbra.passage;
    p.ask(p.wishes.shown - 1);
  });
  await wait(() => {
    const p = window.__coimbra.passage;
    return p.wishes.failed != null || (!p.making && !p.wave && !p.sway && p.front.data?.year !== 2026);
  });
  const year = await page.evaluate(() => window.__coimbra.map.data.year);
  console.log('next', year);
  assert.notEqual(year, 2026);
  await wait(() => window.__coimbra.passage.kept.has(window.originalYear));
  await page.evaluate(() => window.__coimbra.passage.ask(window.originalYear));
  await wait(() => window.__coimbra.passage.wishes.shown === window.originalYear);
  assert.ok(await page.evaluate(() => window.__coimbra.passage.front === window.originalMap));
  console.log('back to cached 2026');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
