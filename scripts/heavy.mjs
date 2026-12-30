// One heavy job at a time for every chat on this machine: builds, whole test runs, checks of all houses.
//   node scripts/heavy.mjs [--need=2] [--each=1] [--most=4] [--light=--check,--files] -- npm run build:raw
//   node scripts/heavy.mjs --status
// Jobs go in the order they came. The first one waits until --need GB of memory are free, ten minutes at most, and then
// goes on with one worker. {jobs} in the command becomes the number of workers, COIMBRA_JOBS tells it to the scripts.
// --each: GB for one worker, --most: how many at most. Tests are small, a map is not.
// --light: with one of these words in the command there is nothing heavy to do, so it does not queue.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { availableParallelism, constants, freemem, setPriority } from 'node:os';
import { pathToFileURL } from 'node:url';

const GB = 1024 ** 3, WAIT = 10 * 60e3;
const folder = process.env.COIMBRA_QUEUE ?? 'node_modules/.cache/coimbra-heavy';
// A job marks its file every BEAT. A file nobody marks for QUIET looks in a row is left over, even if its process number
// now belongs to another program. Looks are counted, not hours: after the computer slept every file looks old.
const BEAT = Number(process.env.COIMBRA_QUEUE_BEAT ?? 10e3), LOOK = BEAT / 5, QUIET = 60;
// Jobs begun before the marks were introduced never mark theirs: an hour for them.
const PLAIN = 1800;

/** Workers for so much free memory: `each` GB for one, one gigabyte left alone, never more than `most`. */
export const jobsFor = (free, cores = availableParallelism(), each = 1, most = 4) => Math.max(1, Math.min(most, cores - 1, Math.floor((free / GB - 1) / each)));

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
    let what = '', quiet = PLAIN;
    try { const own = JSON.parse(readFileSync(dir + '/' + name, 'utf8')); what = own.what; if (own.marks) quiet = QUIET; } catch {}
    if (seen) {
      const last = seen.get(name), looks = last?.marked === marked ? last.looks + 1 : 0;
      seen.set(name, { marked, looks });
      if (looks >= quiet) { drop(dir + '/' + name); continue; }
    }
    rows.push({ name, pid, what, silent: Date.now() - marked > quiet * LOOK });
  }
  return rows;
}

function run(command, jobs) {
  const args = command.map(a => a.replaceAll('{jobs}', String(jobs)));
  const program = args.shift();
  // npm is a .cmd on Windows: run its script with node, so that no shell splits the arguments
  const npm = program === 'npm' && process.env.npm_execpath;
  const child = spawn(program === 'node' || npm ? process.execPath : program, npm ? [npm, ...args] : args,
    { stdio: 'inherit', env: { ...process.env, COIMBRA_HEAVY: '1', COIMBRA_JOBS: String(jobs) } });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
  return new Promise(done => {
    child.once('error', error => { console.error(error.message); done(1); });
    child.once('exit', (code, signal) => done(signal ? 1 : code ?? 1));
  });
}

async function main() {
  const words = process.argv.slice(2), cut = words.indexOf('--');
  const own = cut < 0 ? words : words.slice(0, cut), command = cut < 0 ? [] : words.slice(cut + 1);
  if (own.includes('--status')) {
    const rows = queue();
    console.log(rows.length ? rows.map((r, i) => (i ? 'ждёт     ' : 'работает ') + r.what + (r.silent ? ' · давно без отметки, похоже, брошена' : '')).join('\n') : 'Очередь пуста');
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
  const name = String(Date.now()).padStart(15, '0') + '-' + process.pid + '.json';
  const file = folder + '/' + name, enter = () => writeFileSync(file, JSON.stringify({ what, marks: true }));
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
  // The child takes this over: the editor and the browser stay quick.
  try { setPriority(constants.priority.PRIORITY_BELOW_NORMAL); } catch {}
  return run(command, freemem() >= need ? jobs() : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main();
