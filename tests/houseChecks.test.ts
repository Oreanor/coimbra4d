import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { jobsFor, queue } from '../scripts/heavy.mjs';
import { reach } from '../scripts/imports.mjs';
import { newerThanTown, townWarning } from '../scripts/town/houseStamp.mjs';
import { ridgeTurn, roofShape } from '../scripts/town/roofShape.mjs';

const cells = (w: number, d: number) => Array.from({ length: w * d }, (_, k) => ({ i: k % w, j: Math.floor(k / w) }));
type Cell = { i: number; j: number };

test('fewer workers when memory is short, never none', () => {
  const GB = 1024 ** 3;
  assert.equal(jobsFor(0.5 * GB, 16), 1);
  assert.equal(jobsFor(3.1 * GB, 16), 2);
  assert.equal(jobsFor(12 * GB, 16), 4);
  assert.equal(jobsFor(12 * GB, 2), 1);
  assert.equal(jobsFor(2.1 * GB, 16, 0.35, 6), 3);
});

test('the queue keeps the order and forgets killed jobs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'queue-'));
  try {
    for (const [time, pid] of [[20, 5], [10, 7], [15, 9]]) writeFileSync(`${dir}/${String(time).padStart(15, '0')}-${pid}.json`, JSON.stringify({ what: 'job ' + pid }));
    assert.deepEqual(queue(dir, (pid: number) => pid !== 9).map(r => r.what), ['job 7', 'job 5']);
    assert.equal(readdirSync(dir).length, 2);
  } finally { rmSync(dir, { recursive: true }); }
});

test('a left file whose number went to another program is given up, a marked one keeps its place', () => {
  const dir = mkdtempSync(join(tmpdir(), 'queue-')), seen = new Map();
  try {
    const left = `${dir}/${'10'.padStart(15, '0')}-7.json`, long = `${dir}/${'20'.padStart(15, '0')}-8.json`;
    writeFileSync(left, JSON.stringify({ what: 'left', marks: true })); writeFileSync(long, JSON.stringify({ what: 'long', marks: true }));
    // the computer slept: both are old, neither goes at the first look
    for (const f of [left, long]) utimesSync(f, 1000, 1000);
    const look = () => queue(dir, () => true, seen).map(r => r.what);
    assert.deepEqual(look(), ['left', 'long']);
    for (let i = 1; i <= 300; i++) { if (i % 5 === 0) utimesSync(long, 1000 + i, 1000 + i); look(); }
    assert.deepEqual(look(), ['long']);
    assert.equal(existsSync(left), false);
    // one begun by the version without marks is given an hour
    writeFileSync(left, JSON.stringify({ what: 'old' }));
    for (let i = 0; i < 1800; i++) { if (i % 5 === 0) utimesSync(long, 5000 + i, 5000 + i); look(); }
    assert.deepEqual(look(), ['long']);
  } finally { rmSync(dir, { recursive: true }); }
});

test('a waiting job passes a left file and waits for a long live one', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'queue-')), log: string[] = [];
  const job = (what: string, ms: number) => new Promise<void>(done => {
    const child = spawn(process.execPath, ['scripts/heavy.mjs', '--need=0', '--', 'node', '-e', `console.log('start');setTimeout(()=>{},${ms})`],
      { env: { ...process.env, COIMBRA_QUEUE: dir, COIMBRA_QUEUE_BEAT: '100', COIMBRA_HEAVY: '', CI: '', VERCEL: '' } });
    child.stdout.on('data', () => log.push(what + ' started'));
    child.once('exit', () => { log.push(what + ' ended'); done(); });
  });
  try {
    // this very process is alive but holds no place in the queue
    writeFileSync(`${dir}/${'1'.padStart(15, '0')}-${process.pid}.json`, JSON.stringify({ what: 'left', marks: true }));
    const long = job('long', 4000);
    await new Promise(done => setTimeout(done, 700));
    await Promise.all([long, job('next', 0)]);
    assert.deepEqual(log, ['long started', 'long ended', 'next started', 'next ended']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a build older than what it is made from is named', () => {
  const dir = mkdtempSync(join(tmpdir(), 'slice-')), [town, before, after] = ['town', 'before', 'after'].map(n => join(dir, n));
  try {
    for (const [f, t] of [[town, 2000], [before, 1000], [after, 3000]] as const) { writeFileSync(f, ''); utimesSync(f, t, t); }
    assert.deepEqual(newerThanTown(town, [before, after]), [after]);
    assert.match(townWarning([after], town), /старше исходников/);
    assert.equal(townWarning(newerThanTown(town, [before]), town), '');
  } finally { rmSync(dir, { recursive: true }); }
});

test('forms of roofs are told apart', () => {
  const at = (w: number, d: number, y: (c: Cell) => number) => roofShape(cells(w, d), y);
  assert.equal(at(12, 12, () => 10)?.form, 'flat');
  assert.equal(at(12, 12, c => 10 + c.i * 0.4)?.form, 'shed');
  const gable = at(13, 20, c => 14 - Math.abs(c.i - 6) * 0.5);
  assert.equal(gable?.form, 'gable');
  assert.ok(ridgeTurn(gable!.ridge!, 0) <= 2, 'slopes to the east and west leave a ridge from north to south');
  const wide = at(20, 13, c => 14 - Math.abs(c.j - 6) * 0.5);
  assert.ok(ridgeTurn(wide!.ridge!, 90) <= 2);
  const hip = at(24, 15, c => 10 + 0.5 * Math.min(c.i, 23 - c.i, c.j, 14 - c.j));
  assert.equal(hip?.form, 'hip');
  assert.ok(ridgeTurn(hip!.ridge!, 90) <= 2);
  assert.equal(at(12, 12, c => c.i < 6 ? 10 : 16)?.levels, true);
  assert.equal(at(4, 4, () => 10), null, 'too small to tell');
});

test('a slanting ridge gets its bearing: north is up, z grows southward', () => {
  const s = Math.SQRT1_2, roof = roofShape(cells(24, 24), (c: Cell) => 20 - 0.5 * Math.abs((c.i - 12) * s + (c.j - 12) * s));
  assert.equal(roof?.form, 'gable');
  assert.ok(ridgeTurn(roof!.ridge!, 45) <= 3);
});

test('imports are followed to the end', () => {
  const files = reach('scripts/town/houseChecks.mjs');
  for (const f of ['lib/town/houses.ts', 'scripts/town/roofShape.mjs', 'scripts/heavy.mjs']) assert.ok(files.has(f), f);
});
