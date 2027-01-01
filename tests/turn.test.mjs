import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const module = new URL('../scripts/town/turn.mjs', import.meta.url).href;
/** Five programs that say when they began and ended. */
const run = (folder, env = {}, hold = 900) => Promise.all([0, 1, 2, 3, 4].map(() => new Promise((done, fail) => {
  const { COIMBRA_HEAVY, COIMBRA_TURN, ...own } = process.env;
  const p = spawn(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(module)}); const a = Date.now(); await new Promise(r => setTimeout(r, ${hold})); console.log(a, Date.now());`], { env: { ...own, COIMBRA_TURNS: folder, COIMBRA_TURN_FREE: '0', ...env } });
  let text = ''; p.stdout.on('data', d => { text += d; }); p.on('error', fail); p.on('close', () => done(text.trim().split(' ').map(Number)));
})));
const together = spans => Math.max(...spans.map(([a]) => spans.filter(([b, e]) => b <= a && a < e).length));

test('no more than two pictures are drawn at once, and a turn left by a dead program is taken over', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'turn-'));
  try {
    for (const i of [0, 1]) writeFileSync(join(folder, `turn-${i}`), '999999999');
    const spans = await run(folder, { COIMBRA_TURN_WIDE: '99999' });
    assert.ok(spans.every(([a, b]) => b > a)); assert.ok(together(spans) <= 2, JSON.stringify(spans));
    assert.deepEqual(readdirSync(folder), []);
  } finally { rmSync(folder, { recursive: true }); }
});
test('inside a job of the queue nobody waits', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'turn-'));
  try { const spans = await run(folder, { COIMBRA_HEAVY: '1' }); assert.ok(spans.every(([a, b]) => b > a)); assert.deepEqual(readdirSync(folder), []); } finally { rmSync(folder, { recursive: true }); }
});
test('without memory one goes on after the longest wait, but still not beside more than one other', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'turn-'));
  try {
    const spans = await run(folder, { COIMBRA_TURN_FREE: '99999', COIMBRA_TURN_LONGEST: '1', COIMBRA_TURN_WIDE: '99999' });
    assert.ok(spans.every(([a, b]) => b > a)); assert.ok(together(spans) <= 2, JSON.stringify(spans));
  } finally { rmSync(folder, { recursive: true }); }
});
test('who came earlier goes first', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'turn-'));
  try {
    // two that still run wait since long ago, one is gone and holds nobody
    for (const [time, pid] of [[1, process.pid], [2, process.pid], [3, 999999999]]) writeFileSync(join(folder, `next-${time}-${pid}`), String(pid));
    let gone = Infinity; setTimeout(() => { gone = Date.now(); rmSync(join(folder, `next-1-${process.pid}`)); rmSync(join(folder, `next-2-${process.pid}`)); }, 4000);
    const spans = await run(folder, { COIMBRA_TURN_FREE: '0' });
    assert.ok(spans.every(([a]) => a >= gone), JSON.stringify([gone, spans])); assert.deepEqual(readdirSync(folder), []);
  } finally { rmSync(folder, { recursive: true }); }
});
test('with memory to spare up to five go together, and a fixed number stays fixed', async () => {
  // Two at the front come in with each look round (0.7 to 1.6 s), so a stay must outlast a few of them.
  for (const [env, most, hold] of [[{ COIMBRA_TURN_WIDE: '0', COIMBRA_TURN_SETTLED: '0', COIMBRA_TURN_FREE: '0' }, 5, 7000], [{ COIMBRA_TURN_WIDE: '0', COIMBRA_TURN_SETTLED: '0', COIMBRA_TURN_FREE: '0', COIMBRA_TURN_PLACES: '1' }, 1, 900]]) {
    const folder = mkdtempSync(join(tmpdir(), 'turn-'));
    try { const spans = await run(folder, env, hold), n = together(spans); assert.ok(n <= most && (most === 1 || n > 2), JSON.stringify(spans)); assert.deepEqual(readdirSync(folder), []); } finally { rmSync(folder, { recursive: true }); }
  }
});
