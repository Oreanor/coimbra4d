import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { SPECIAL, common, jobsFor, near, queue, roomFor } from '../scripts/heavy.mjs';
import { reach } from '../scripts/imports.mjs';
import { newerThanTown, townWarning } from '../scripts/town/houseStamp.mjs';
import { namedStreets, streetOf } from '../scripts/town/nearStreet.mjs';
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

test('a test run takes more workers when memory becomes free', () => {
  const GB = 1024 ** 3, more = (free: number, running: number, young = 0) => roomFor(free * GB, running, young, 16, 0.35, 6);
  assert.ok(more(0.1, 0), 'one always goes');
  assert.ok(!more(1.2, 1)); assert.ok(more(1.4, 1)); assert.ok(more(4, 5));
  assert.ok(!more(8, 6), 'never more than asked for');
  assert.ok(!more(1.8, 2, 2), 'those that began just now will take theirs'); assert.ok(more(2.1, 2, 2));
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

// Nothing here goes by the clock: a loaded machine starts a process in its own time.
const until = async (ready: () => boolean) => { for (let i = 0; !ready(); i++) { assert.ok(i < 2400, 'waited in vain'); await new Promise(done => setTimeout(done, 50)); } };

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
    await until(() => log.includes('long started'));
    await Promise.all([long, job('next', 0)]);
    assert.deepEqual(log, ['long started', 'long ended', 'next started', 'next ended']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the build before a push goes right after the job that works now', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'queue-')), put = (time: number, what: string, more = {}) => writeFileSync(`${dir}/${String(time).padStart(15, '0')}-${process.pid}.json`, JSON.stringify({ what, marks: true, ...more }));
  try {
    const now = Date.now(); put(now - 90e3, 'works', { began: now - 60e3 }); put(now - 50e3, 'waits'); put(now - 40e3, 'waits too');
    const job = spawn(process.execPath, ['scripts/heavy.mjs', '--next', '--need=0', '--', 'node', '--version'], { env: { ...process.env, COIMBRA_QUEUE: dir, COIMBRA_QUEUE_BEAT: '500', COIMBRA_HEAVY: '', VERCEL: '', CI: '' } });
    const ended = new Promise(done => job.on('close', done)); let order: string[] = [];
    for (let i = 0; i < 150 && order.length < 4; i++) { await new Promise(done => setTimeout(done, 100)); order = queue(dir, () => true).map(r => r.what); }
    assert.deepEqual(order, ['works', 'node --version', 'waits', 'waits too']);
    assert.ok(queue(dir, () => true)[1].asked >= now, 'the time of asking is its own');
    rmSync(`${dir}/${String(now - 90e3).padStart(15, '0')}-${process.pid}.json`);
    assert.equal(await ended, 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('one type check answers all who asked before it began, a later one runs anew', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'types-')), bin = join(dir, 'node_modules/typescript/bin'), tsc = ['node', 'node_modules/typescript/bin/tsc', '--noEmit', '-p', '.'];
  mkdirSync(bin, { recursive: true });
  // in place of the compiler: it counts its runs, finds an error and takes its time
  writeFileSync(join(bin, 'tsc'), "require('fs').appendFileSync('runs','x');console.log('a.ts(1,1): error TS1');setTimeout(()=>process.exit(2),900)");
  const heavy = join(process.cwd(), 'scripts/heavy.mjs');
  const waiting = (n: number) => until(() => existsSync(join(dir, 'queue')) && readdirSync(join(dir, 'queue')).filter(f => /^\d/.test(f)).length === n);
  const job = (...command: string[]) => new Promise<{ code: number | null, out: string }>(done => {
    const child = spawn(process.execPath, [heavy, '--need=0', '--', ...command], { cwd: dir, env: { ...process.env, COIMBRA_QUEUE: join(dir, 'queue'), COIMBRA_QUEUE_BEAT: '100', COIMBRA_HEAVY: '', CI: '', VERCEL: '' } });
    let out = '';
    child.stdout.on('data', part => { out += part; });
    child.once('close', code => done({ code, out }));
  });
  try {
    const first = job('node', '-e', "setInterval(()=>{if(require('fs').existsSync('go'))process.exit(0)},50)");
    await waiting(1);
    const asked = [job(...tsc), job(...tsc)];
    await waiting(3); writeFileSync(join(dir, 'go'), '');
    const both = await Promise.all([...asked, first]);
    for (const { code, out } of both.slice(0, 2)) { assert.equal(code, 2); assert.match(out, /error TS1/); }
    assert.equal(readFileSync(join(dir, 'runs'), 'utf8'), 'x');
    assert.equal((await job(...tsc)).code, 2);
    assert.equal(readFileSync(join(dir, 'runs'), 'utf8'), 'xx');
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.equal(common(['npx', 'tsc', '--noEmit', '-p', '.']), 'types');
  for (const other of [['npx', 'tsc', '-p', '.'], ['npx', 'tsc', '--noEmit', '-p', 'tests'], ['npm', 'test']]) assert.equal(common(other), '');
});

const NEAR = ['node', '--experimental-strip-types', '--test', '--test-concurrency={jobs}'];

test('one run of near tests answers all who wait, each for its own files', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'near-'));
  mkdirSync(join(dir, 'tests'));
  const file = (name: string, body: string) => writeFileSync(join(dir, `tests/${name}.test.mjs`), `import test from 'node:test';import {appendFileSync,existsSync} from 'node:fs';appendFileSync('runs','${name}');test('${name} one',async()=>{${body}});`);
  file('a', ''); file('b', "throw new Error('b is wrong')"); file('c', ''); for (const name of ['s', 't']) file(name, "while(!existsSync('go'))await new Promise(done=>setTimeout(done,50))");
  file('f', '');
  mkdirSync(join(dir, 'lib')); writeFileSync(join(dir, 'lib/x.mjs'), '');
  writeFileSync(join(dir, 'tests/d.test.mjs'), "import '../lib/x.mjs';import test from 'node:test';import {appendFileSync} from 'node:fs';appendFileSync('runs','d');test('d',()=>{throw new Error('d is wrong')})");
  // this one does not even start
  writeFileSync(join(dir, 'tests/e.test.mjs'), "import '../lib/none.mjs'");
  // it falls as one killed for want of memory does
  file('m', "process.exit(134)");
  const text = () => existsSync(join(dir, 'runs')) ? readFileSync(join(dir, 'runs'), 'utf8') : '';
  let read = 0;
  // and this one is cut off by its limit of time
  writeFileSync(join(dir, 'tests/p.test.mjs'), "import test from 'node:test';import {appendFileSync} from 'node:fs';appendFileSync('runs','p');test('p',{timeout:100},()=>new Promise(done=>setTimeout(done,1000)))");
  const runs = () => { const all = text().slice(read); read += all.length; return [...all].sort().join(''); };
  const waiting = (n: number) => until(() => existsSync(join(dir, 'queue')) && readdirSync(join(dir, 'queue')).filter(f => /^\d/.test(f)).length === n);
  const go = () => writeFileSync(join(dir, 'go'), ''), stay = () => rmSync(join(dir, 'go'), { force: true });
  const heavy = join(process.cwd(), 'scripts/heavy.mjs'), clean = Object.fromEntries(SPECIAL.map(name => [name, '']));
  const start = (command: string[], env = {}) => {
    // Under this mark, even an empty one, node would skip the files of an inner run.
    const { NODE_TEST_CONTEXT: _, ...outer } = process.env;
    const child = spawn(process.execPath, [heavy, '--need=0', '--', ...command], { cwd: dir, env: { ...outer, ...clean, COIMBRA_QUEUE: join(dir, 'queue'), COIMBRA_QUEUE_BEAT: '500', COIMBRA_HEAVY: '', CI: '', VERCEL: '', ...env } });
    let out = '';
    child.stdout.on('data', part => { out += part; });
    return new Promise<{ code: number | null, out: string }>(done => child.once('close', code => done({ code, out })));
  };
  const job = (names: string, env = {}) => start([...NEAR, ...[...names].map(n => `tests/${n}.test.mjs`)], env);
  const hold = async () => { stay(); const held = start(['node', '-e', "setInterval(()=>{if(require('fs').existsSync('go'))process.exit(0)},50)"]); await waiting(1); return { held }; };
  try {
    let { held } = await hold();
    const four = [job('ab'), job('bc'), job('c'), job('c', { TOWN: 'other' })];
    await waiting(5); go();
    const [ab, bc, c, own] = await Promise.all(four); await held;
    assert.deepEqual([ab.code, bc.code, c.code, own.code], [1, 1, 0, 0], ab.out + bc.out + c.out);
    for (const { out } of [ab, bc]) { assert.match(out, /b is wrong/); assert.doesNotMatch(out, /во время прогона/i); }
    assert.match(c.out, /Свои файлы: 1 · тестов прошло 1 · упало 0/);
    assert.equal(runs(), 'abcc', 'each file once, and once more for the one with its own setting');

    // who comes after the start of a file gets no answer from it; one never run goes before one known to be short
    stay();
    const slow = job('dsae'); await until(() => text().slice(read).includes('s'));
    const late = job('d'); await waiting(2);
    // put in place by one move, with an old time of writing
    writeFileSync(join(dir, 'x.new'), '1'); utimesSync(join(dir, 'x.new'), 1000, 1000); renameSync(join(dir, 'x.new'), join(dir, 'lib/x.mjs')); go();
    const [edited, plain] = await Promise.all([slow, late]);
    assert.deepEqual([edited.code, plain.code], [1, 1], edited.out + plain.out);
    assert.match(plain.out, /d is wrong/); assert.doesNotMatch(plain.out, /менялись/);
    assert.match(edited.out, /менялись: lib\/x\.mjs\n/);
    assert.match(edited.out, /сначала повтори: tests\/d\.test\.mjs\n/);
    assert.match(edited.out, /✖ tests\/e\.test\.mjs\n[^]*Cannot find module [^]*none\.mjs/);
    assert.equal(runs(), 'adds');

    // one whose files are done does not wait for the rest of the run
    ({ held } = await hold());
    const long = job('ft'); await waiting(2);
    const short = job('f'); await waiting(3); go(); await held; stay();
    const early = await Promise.race([short, new Promise<null>(done => setTimeout(done, 30e3, null).unref())]);
    assert.ok(early, 'the short one still waits'); assert.equal(early.code, 0, early.out);
    go(); assert.equal((await long).code, 0); assert.equal(runs(), 'ft');

    ({ held } = await hold());
    const first = job('mpa'); await waiting(2);
    const rest = [job('m'), job('a')]; await waiting(4); go();
    const [fallen, again, fine] = await Promise.all([first, ...rest]); await held;
    assert.deepEqual([fallen.code, again.code, fine.code], [1, 1, 0]);
    assert.equal(runs(), 'ammp', 'a fallen file answers nobody, the others do');
    assert.deepEqual(readdirSync(join(dir, 'queue')), ['common-tests.json']);
  } finally { go(); rmSync(dir, { recursive: true, force: true, maxRetries: 40, retryDelay: 250 }); }
});

test('only plain near tests are shared', () => {
  const one = 'tests/town.test.ts';
  assert.deepEqual(near([...NEAR, one, one], {}), [one]);
  assert.equal(near([...NEAR, one], { TOWN: 'x' }), null);
  assert.equal(near([...NEAR, 'tests/*.test.ts', 'tests/*.test.mjs'], {}), null);
  assert.equal(near([...NEAR, '--test-name-pattern=x', one], {}), null);
  assert.equal(near(['npm', 'test'], {}), null);
  // a new setting must be named here or there, otherwise its run would answer for others
  const harmless = ['CI', 'VERCEL', 'npm_execpath', 'COIMBRA_HEAVY', 'COIMBRA_JOBS', 'COIMBRA_QUEUE', 'COIMBRA_QUEUE_BEAT', 'COIMBRA_TURN', 'COIMBRA_TURNS', 'COIMBRA_TURN_FREE', 'COIMBRA_TURN_PLACES', 'COIMBRA_TURN_WIDE', 'COIMBRA_TURN_SETTLED', 'COIMBRA_TURN_LONGEST', 'TICKET_PASSWORD', 'TICKET_SESSION', 'CITY_BUILD_ARGS', 'CITY_LIVE', 'CITY_SHOTS'];
  const read = new Set<string>(['next.config.ts', ...['tests', 'lib', 'cities', 'app', 'scripts'].flatMap(dir => readdirSync(dir, { recursive: true }).map(name => `${dir}/${name}`))]
    .filter(name => /\.(ts|tsx|mjs)$/.test(name)).flatMap(name => [...readFileSync(name, 'utf8').matchAll(/process\.env\.(\w+)/g)].map(m => m[1])));
  assert.deepEqual([...read].filter(name => !SPECIAL.includes(name) && !harmless.includes(name)), []);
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

test('a house off the street lists gets the nearest street and its distance', () => {
  const segs = [['Rua A', [0, 0], [100, 0], 6, 0, 100], ['Rua B', [0, 30], [100, 30], 4, 0, 100]] as [string, number[], number[], number, number, number][];
  assert.deepEqual(streetOf([50, 10], segs), { street: 'Rua A', along: 50, away: 7 });
  assert.deepEqual(streetOf([50, 29], segs), { street: 'Rua B', along: 50, away: 0 }, 'on the street itself');
  assert.equal(streetOf([140, 0], segs).away, 37, 'beyond the end');
});

test('streets of the outskirts have names too', () => {
  const segs = namedStreets();
  for (const at of [[2000, -900], [2300, 1500], [900, 2500]]) assert.ok(streetOf(at, segs).away < 250, String(at));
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
