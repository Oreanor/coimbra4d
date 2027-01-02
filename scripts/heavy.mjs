// One heavy job at a time for every chat on this machine: builds, whole test runs, checks of all houses.
//   node scripts/heavy.mjs [--need=2] [--each=1] [--most=4] [--light=--check,--files] -- npm run build:raw
//   node scripts/heavy.mjs --status
// --next: right after the job that works now, before all who wait. Only for the common build before a push: for two hours of others' checks it would grow old.
// Jobs go in the order they came. The first one waits until --need GB of memory are free, four minutes at most, and then
// goes on with one worker. {jobs} in the command becomes the number of workers, COIMBRA_JOBS tells it to the scripts.
// --each: GB for one worker, --most: how many at most. Tests are small, a map is not.
// --light: with one of these words in the command there is nothing heavy to do, so it does not queue.
// The type check of the whole project is one for all: everybody who asked for it before it began gets its answer.
// So are the near tests: the run whose turn has come takes the files of all who wait, each of them gets the answer for its own
// as soon as these are done. Workers are added whenever memory becomes free: a run that began with little of it does not stay slow.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { availableParallelism, freemem } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { reach } from './imports.mjs';

// Ten minutes before 1 January 2027: with eighteen chats open the memory never came, everybody stood behind the one who waited,
// and it went on with one worker all the same. Four, as in turn.mjs.
const GB = 1024 ** 3, WAIT = 4 * 60e3;
const folder = process.env.COIMBRA_QUEUE ?? 'node_modules/.cache/coimbra-heavy';
// A job marks its file every BEAT. A file nobody marks for QUIET looks in a row is left over, even if its process number
// now belongs to another program. Looks are counted, not hours: after the computer slept every file looks old.
const BEAT = Number(process.env.COIMBRA_QUEUE_BEAT ?? 10e3), LOOK = BEAT / 5, QUIET = 60;
// Jobs begun before the marks were introduced never mark theirs: an hour for them.
const PLAIN = 1800;
// A test takes its memory in so many milliseconds from its start.
const SETTLED = 8e3;

/** Workers for so much free memory: `each` GB for one, one gigabyte left alone, never more than `most`. */
export const jobsFor = (free, cores = availableParallelism(), each = 1, most = 4) => Math.max(1, Math.min(most, cores - 1, Math.floor((free / GB - 1) / each)));

/** Whether one more test file may start beside `running` others. `young` of them began just now and have not taken their memory yet. */
export const roomFor = (free, running, young, cores = availableParallelism(), each = 1, most = 4) =>
  running < 1 || running < Math.min(most, cores - 1) && free / GB - 1 - young * each >= each;

/** The name of a check that is the same for everybody, or nothing. Only a check that writes no files may be shared. */
export const common = command => /^(npx tsc|node node_modules\/typescript\/bin\/tsc)( --noEmit| -p \.){1,2}$/.test(command.join(' ')) && command.includes('--noEmit') ? 'types' : '';
/** The answer of a common check that began after `since`, when the files of the one who asks were already saved. */
export function answer(kind, since, dir = folder) {
  try { const own = JSON.parse(readFileSync(`${dir}/common-${kind}.json`, 'utf8')); return own.began >= since ? own : null; } catch { return null; }
}

/** Settings that change what a test looks at. A run with one of them is nobody else's answer. */
export const SPECIAL = ['TODAY', 'TOWN', 'TOWN1960', 'TOWN_1960', 'TOWNS', 'SLICES', 'PUB', 'AFTER', 'LANDS', 'RELIEF', 'DEM', 'ALTA_GRID', 'TEST_ROOT', 'CITY_BUILD', 'NODE_ENV', 'NODE_OPTIONS',
  'NEXT_PUBLIC_BASE_PATH', 'NEXT_PUBLIC_CITY_PROJECT', 'NEXT_PUBLIC_COIMBRA_MAPS', 'NEXT_PUBLIC_COIMBRA_RELIEF'];
const REPORTER = new URL('testAnswers.mjs', import.meta.url).href;
const TESTS = ['node', '--experimental-strip-types', '--test', '--test-concurrency={jobs}'];
/** The files of a run of near tests that others may share, or nothing: the whole npm test names no single files.
 * @param {string[]} command @param {Record<string, string | undefined>} env */
export function near(command, env = process.env) {
  const files = command.slice(TESTS.length);
  return files.length && TESTS.every((word, i) => command[i] === word) && files.every(f => /^tests\/[\w.-]+\.test\.(ts|mjs)$/.test(f)) && !SPECIAL.some(name => env[name]) ? [...new Set(files)] : null;
}
const outcomes = () => { try { return JSON.parse(readFileSync(`${folder}/common-tests.json`, 'utf8')); } catch { return {}; } };
/** What is known of these test files from runs that began after `since`. */
function tested(files, since, all = outcomes()) {
  return new Map(files.filter(f => all[f]?.began >= since).map(f => [f, all[f]]));
}
/** The answer for these files in words, and its code. */
function verdict(files, known) {
  const failed = files.filter(f => known.get(f).code), sum = key => files.reduce((n, f) => n + known.get(f)[key], 0);
  const moved = new Set();
  for (const f of failed) {
    const { text, changed = [] } = known.get(f);
    console.log(`\n✖ ${f}\n${text}` + (changed.length ? `  Во время прогона менялись: ${changed.slice(0, 8).join(' ')}${changed.length > 8 ? ` и ещё ${changed.length - 8}` : ''}\n` : ''));
    if (changed.length) moved.add(f);
  }
  console.log(`\nСвои файлы: ${files.length} · тестов прошло ${sum('passed')} · упало ${sum('failed')}` + (failed.length ? `\nУпали: ${failed.join(' ')}` : '')
    + (moved.size ? `\nИсходники правили во время прогона, сначала повтори: ${[...moved].join(' ')}` : ''));
  return failed.length ? 1 : 0;
}
/** What this test leads to and somebody changed after `since`: it may have fallen on a half-made edit. */
function changedSince(file, since) {
  try {
    // A file put in place of another keeps its old time of writing, the time of change tells it.
    return [...reach(file)].filter(f => { try { const at = statSync(f); return Math.max(at.mtimeMs, at.ctimeMs) > since; } catch { return false; } }).sort();
  } catch { return []; }
}
function keep(name, value) {
  const place = `${folder}/common-${name}`, part = `${place}-${process.pid}.part`;
  try { writeFileSync(part, JSON.stringify(value)); } catch { return; }
  // Windows does not replace a file while a neighbour reads it.
  for (let i = 0; i < 100; i++) {
    try { renameSync(part, place + '.json'); return; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); }
  }
  drop(part);
}

const alive = pid => { try { process.kill(pid, 0); return true; } catch (error) { return error.code === 'EPERM'; } };
const drop = file => { try { unlinkSync(file); } catch {} };

/** The queue as it stands. What a killed job left behind is taken away. One who waits passes the same `seen` at every look. */
export function queue(dir = folder, living = alive, seen) {
  const rows = [];
  let names = [];
  try { names = readdirSync(dir); } catch {}
  for (const name of names.filter(n => /^\d{15}-\d+\.json$/.test(n)).sort()) {
    const pid = Number(name.slice(16, -5));
    if (!living(pid)) { drop(dir + '/' + name); continue; }
    let marked = 0;
    try { marked = statSync(dir + '/' + name).mtimeMs; } catch { continue; }
    let what = '', quiet = PLAIN, began = 0, asked = Number(name.slice(0, 15)), tests;
    try { const own = JSON.parse(readFileSync(dir + '/' + name, 'utf8')); what = own.what; began = own.began ?? 0; asked = own.asked ?? asked; tests = own.tests; if (own.marks) quiet = QUIET; } catch {}
    if (seen) {
      const last = seen.get(name), looks = last?.marked === marked ? last.looks + 1 : 0;
      seen.set(name, { marked, looks });
      if (looks >= quiet) { drop(dir + '/' + name); continue; }
    }
    rows.push({ name, pid, what, began, asked, tests, silent: Date.now() - marked > quiet * LOOK });
  }
  return rows;
}

let stopped = false;
function run(command, jobs, hear) {
  const args = command.map(a => a.replaceAll('{jobs}', String(jobs)));
  const program = args.shift();
  // npm and npx are .cmd on Windows: run their script with node, so that no shell splits the arguments
  const beside = join(dirname(process.execPath), 'node_modules/npm/bin', `${program}-cli.js`);
  const npm = program === 'npm' && process.env.npm_execpath || (program === 'npm' || program === 'npx') && existsSync(beside) && beside;
  const child = spawn(program === 'node' || npm ? process.execPath : program, npm ? [npm, ...args] : args,
    { stdio: hear ? ['inherit', 'pipe', 'pipe'] : 'inherit', env: { ...process.env, COIMBRA_HEAVY: '1', COIMBRA_JOBS: String(jobs) } });
  if (hear) for (const [from, to] of [[child.stdout, process.stdout], [child.stderr, process.stderr]]) from.on('data', part => { to.write(part); hear(part); });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { stopped = true; child.kill(signal); });
  return new Promise(done => {
    child.once('error', error => { console.error(error.message); done(1); });
    child.once(hear ? 'close' : 'exit', (code, signal) => done(signal ? hear ? null : 1 : code ?? 1));
  });
}

/** One test file in a program of its own: its code, what it printed and its answer for heavy.mjs, if it has one. */
function runFile(file, report, jobs, children) {
  const args = [...TESTS.slice(1, -1), '--test-concurrency=1', '--test-reporter=spec', '--test-reporter-destination=stdout',
    '--test-reporter=' + REPORTER, '--test-reporter-destination=' + report, file];
  const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, COIMBRA_HEAVY: '1', COIMBRA_JOBS: String(jobs) } });
  children.add(child);
  let printed = '';
  for (const from of [child.stdout, child.stderr]) from.on('data', part => { printed += part; });
  return new Promise(done => {
    const end = code => {
      children.delete(child);
      let got = null;
      try { got = JSON.parse(readFileSync(report, 'utf8')); } catch {}
      drop(report);
      done({ file, code, printed, one: got && !got.unsure.length && (code !== 0) === Boolean(got.files[file]?.code) ? got.files[file] : null });
    };
    child.once('error', error => { printed += error.message; end(1); });
    child.once('close', code => end(code ?? 1));
  });
}

/** One run for its own files and those of everybody who waits. Whoever came after a file began waits for the next run of it. */
async function runNear(own, name, asked, began, { each, most, enough }) {
  const all = outcomes(), lacks = (files, since) => { const has = tested(files, since, all); return files.filter(f => !has.has(f)); };
  const missing = lacks(own, asked);
  const others = queue().filter(r => r.name !== name && r.tests && Number(r.name.slice(0, 15)) <= began);
  const files = [...new Set([...missing, ...others.flatMap(r => lacks(r.tests, Number(r.name.slice(0, 15))))])].filter(f => missing.includes(f) || existsSync(f));
  if (others.length) console.error(`Общий прогон: файлов ${files.length}, своих ${missing.length}, вместе с ним ждали ${others.length}`);
  // The long ones first, or the last of them runs alone at the end. One never run before counts as a long one.
  const left = files.map(f => [f, all[f]?.took ?? 60e3]).sort((a, b) => b[1] - a[1]).map(([f]) => f);
  const children = new Set(), going = new Map(), failed = new Set();
  const stop = signal => { stopped = true; for (const child of children) child.kill(signal); };
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(signal));
  const done = ({ file, printed, one }) => {
    const { since } = going.get(file);
    going.delete(file);
    process.stdout.write(printed);
    if (stopped) return;
    if (one) { all[file] = { began: since, took: Date.now() - since, ...one, changed: one.code ? changedSince(file, since) : [] }; keep('tests', all); }
    else failed.add(file);
  };
  for (let count = 0; left.length && !stopped || going.size;) {
    const now = Date.now(), young = [...going.values()].filter(g => now - g.since < SETTLED).length;
    // Memory did not come in time: one worker, until there is enough again.
    if (left.length && !stopped && roomFor(enough() ? freemem() : 0, going.size, young, availableParallelism(), each, most)) {
      const file = left.shift();
      going.set(file, { since: now, run: runFile(file, `${folder}/tests-${process.pid}-${count++}.part`, jobsFor(freemem(), availableParallelism(), each, most), children).then(done) });
      continue;
    }
    await Promise.race([...going.values()].map(g => g.run).concat(new Promise(ready => setTimeout(ready, 500))));
  }
  if (stopped) return 1;
  // Files changed later in the run may be the reason too.
  for (const f of files) if (all[f]?.code && all[f].began >= began) all[f].changed = changedSince(f, all[f].began);
  keep('tests', all);
  const known = tested(own, asked, all);
  if (known.size === own.length) return verdict(own, known);
  console.error('Без ответа: ' + own.filter(f => !known.has(f)).join(' '));
  return 1;
}

async function main() {
  const words = process.argv.slice(2), cut = words.indexOf('--');
  const own = cut < 0 ? words : words.slice(0, cut), command = cut < 0 ? [] : words.slice(cut + 1);
  if (own.includes('--status')) {
    const rows = queue();
    console.log(rows.length ? rows.map((r, i) => (i ? 'ждёт     ' : r.began ? 'работает ' : 'первая, ждёт памяти ') + r.what + ` · ${i || !r.began ? 'в очереди' : 'идёт'} ${Math.round((Date.now() - (!i && r.began || r.asked)) / 60e3)} мин` + (r.silent ? ' · давно без отметки, похоже, брошена' : '')).join('\n') : 'Очередь пуста');
    return 0;
  }
  if (!command.length) throw new Error('Expected a command after --');
  const value = (name, or) => own.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? or;
  const each = Number(value('each', 1)), most = Number(value('most', 4)), jobs = () => jobsFor(freemem(), availableParallelism(), each, most);
  const light = value('light', '').split(',').filter(Boolean);
  // a job inside a job already holds the place; a build server has nobody to wait for
  if (process.env.COIMBRA_HEAVY || process.env.VERCEL || process.env.CI || command.some(a => light.includes(a)))
    return run(command, process.env.COIMBRA_JOBS ? Number(process.env.COIMBRA_JOBS) : jobs());

  const need = Number(value('need', 2)) * GB, what = command.join(' ').slice(0, 160);
  mkdirSync(folder, { recursive: true });
  const asked = Date.now(), works = own.includes('--next') ? queue()[0] : undefined, place = works ? Number(works.name.slice(0, 15)) + 1 : asked;
  const name = String(place).padStart(15, '0') + '-' + process.pid + '.json', kind = common(command), tests = near(command);
  let began;
  const file = folder + '/' + name, enter = () => writeFileSync(file, JSON.stringify({ what, marks: true, asked, began, tests: tests ?? undefined }));
  enter();
  // Taken away by mistake, the job comes back to its own place.
  setInterval(() => { const now = new Date(); try { utimesSync(file, now, now); } catch { try { enter(); } catch {} } }, BEAT).unref();
  process.on('exit', () => drop(file));
  // A neighbour that came in the same moment may not be listed yet.
  await new Promise(done => setTimeout(done, 300));
  const seen = new Map();
  let told = '', first = 0;
  for (;;) {
    const ahead = queue(folder, alive, seen).filter(r => r.name < name);
    // Asked after the look at the queue: the answer is written before its owner leaves it.
    const ready = kind && answer(kind, asked);
    if (ready) {
      process.stdout.write(ready.text);
      console.error(`Общая проверка, начата в ${new Date(ready.began).toLocaleTimeString('ru')}, код ${ready.code}`);
      return ready.code;
    }
    const known = tests && tested(tests, asked);
    if (known?.size === tests?.length && known) {
      console.log(`Общий прогон, начат в ${new Date(Math.min(...[...known.values()].map(k => k.began))).toLocaleTimeString('ru')}`);
      return verdict(tests, known);
    }
    let message = '';
    if (ahead.length) { first = 0; message = 'В очереди за: ' + ahead.map(r => r.what).join(' | '); }
    else {
      first ||= Date.now();
      if (freemem() >= need || Date.now() - first > WAIT) break;
      message = `Жду памяти: свободно ${(freemem() / GB).toFixed(1)} ГБ, нужно ${need / GB}`;
    }
    if (message.slice(0, 12) !== told) { console.error(message); told = message.slice(0, 12); }
    await new Promise(done => setTimeout(done, LOOK));
  }
  // The ordinary priority: this is one job for which everybody waits. With a low one the programs outside the queue left it nothing:
  // on 31 December 2026 a type check got one second of processor in eight minutes. Pictures and searches go lower (scripts/town/turn.mjs).
  began = Date.now();
  enter();
  const workers = freemem() >= need ? jobs() : 1;
  if (tests) return runNear(tests, name, asked, began, { each, most, enough: () => freemem() >= need });
  if (!kind) return run(command, workers);
  let text = '';
  const code = await run(command, workers, part => { text += part; });
  // Stopped halfway or fallen for want of memory it has no answer for the others.
  if (code === 0 || code !== null && code <= 2 && text.includes('error TS')) keep(kind, { began, code, text });
  return code ?? 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main();
