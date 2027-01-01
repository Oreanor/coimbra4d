// Pictures and searches for slits are light jobs: they do not stand in the queue of heavy.mjs. But twenty chats at once drew the machine out of memory (31 December 2026),
// so two of them go at a time, and only while there is memory. Up to five go while 1.8 GB are free: with two places alone 28 waited beside a processor that stood idle (1 January 2027).
// COIMBRA_TURN_PLACES gives a fixed number instead. Importing this file is enough: it waits for a turn and gives it back when the program ends.
//   import './turn.mjs';                 first, before what is large
// It goes with the ordinary priority. The low one was needed while a dozen pictures ran at once; now so few go that the low one only keeps them, and their places, for a quarter of an hour:
// beside twenty chats a search for slits had 14 seconds of processor in five minutes (1 January 2027).
// Inside a job of heavy.mjs, and in what a program with a turn starts itself, there is no waiting.
// After four minutes one no longer waits for memory, but always for a place. Before 1 January 2027 it went on without either: ten type checks of 0.6 to 1.8 GB each ran together,
// 45 MB were left free, none came to its end in twenty minutes, and the board could not save.
// Places go in the order of coming. Until then whoever looked first at a free place had it, and some waited a quarter of an hour behind those who came later.
import { mkdirSync, openSync, closeSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync, writeSync } from 'node:fs';
import { freemem } from 'node:os';
import { fileURLToPath } from 'node:url';

const folder = process.env.COIMBRA_TURNS ?? fileURLToPath(new URL('../../node_modules/.cache/coimbra-light', import.meta.url));
const AT_ONCE = Number(process.env.COIMBRA_TURN_PLACES ?? 2), MOST = process.env.COIMBRA_TURN_PLACES ? AT_ONCE : 5, WIDE = Number(process.env.COIMBRA_TURN_WIDE ?? 1.8) * 1024 ** 3, SETTLED = Number(process.env.COIMBRA_TURN_SETTLED ?? 12) * 1e3, FREE = Number(process.env.COIMBRA_TURN_FREE ?? 0.7) * 1024 ** 3, LONGEST = Number(process.env.COIMBRA_TURN_LONGEST ?? 4 * 60) * 1e3, OLD = 60 * 60e3;

/** A turn whose program is gone, or that is too old to be true. */
function left(file) {
  try {
    if (Date.now() - statSync(file).mtimeMs > OLD) return true;
    const pid = Number(readFileSync(file, 'utf8')); if (!pid) return false; // (just being written)
    process.kill(pid, 0); return false;
  } catch (e) { return e.code === 'ESRCH'; }
}
/** A place beyond the first two is given only once the last that came has taken the memory it needs. */
function places() {
  if (MOST === AT_ONCE || freemem() < WIDE) return AT_ONCE;
  for (let i = 0; i < MOST; i++) try { if (Date.now() - statSync(`${folder}/turn-${i}`).mtimeMs < SETTLED) return AT_ONCE; } catch { /* free */ }
  return MOST;
}
function take() {
  for (let i = 0, n = places(); i < n; i++) {
    const file = `${folder}/turn-${i}`;
    if (left(file)) try { unlinkSync(file); } catch { /* another was quicker */ }
    try { const f = openSync(file, 'wx'); writeSync(f, String(process.pid)); closeSync(f); return file; } catch { /* taken */ }
  }
  return null;
}

if (!process.env.COIMBRA_HEAVY && !process.env.COIMBRA_TURN) {
  mkdirSync(folder, { recursive: true });
  const since = Date.now(), own = file => { try { return readFileSync(file, 'utf8') === String(process.pid); } catch { return false; } };
  // Two programs may clear the place of a dead one at the same moment, the second then clears the mark of the first: so look again a little later.
  const mineNow = async () => { mine = take(); if (mine) { await new Promise(r => setTimeout(r, 250)); if (!own(mine)) mine = null; } return mine; };
  const ticket = `next-${since}-${process.pid}`, drop = name => { try { unlinkSync(`${folder}/${name}`); } catch { /* already gone */ } };
  /** Whether nobody who came earlier still waits for the places there are. */
  const first = () => {
    let ahead = 0;
    for (const name of readdirSync(folder)) {
      const [, time, pid] = /^next-(\d+)-(\d+)$/.exec(name) ?? []; if (!time || name === ticket || Number(time) > since || (Number(time) === since && Number(pid) > process.pid)) continue;
      if (left(`${folder}/${name}`)) drop(name); else ahead++;
    }
    return ahead < AT_ONCE;
  };
  writeFileSync(`${folder}/${ticket}`, String(process.pid));
  const leave = () => drop(ticket); process.on('exit', leave);
  let mine = null, told = false;
  while (!((freemem() > FREE || Date.now() - since > LONGEST) && first() && await mineNow())) {
    if (!told) { console.error(`Жду своей очереди: таких программ идёт не больше ${MOST} сразу, и только пока есть память. Долгую проверку запускай в фоне.`); told = true; }
    await new Promise(r => setTimeout(r, 700 + Math.random() * 900));
  }
  leave(); process.env.COIMBRA_TURN = '1';
  if (mine) process.on('exit', () => { try { if (own(mine)) unlinkSync(mine); } catch { /* already gone */ } });
}
