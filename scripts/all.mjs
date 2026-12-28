// All the snapshots, one after another: the land of each with its town, then its map. One program at a time, for each holds the whole valley.
//   node --experimental-strip-types scripts/all.mjs [year or id …] [--to=folder] [--cache=folder] [--near]     (npm run land)
// `--near`: without the far land. What was there before is replaced only when the whole of a year has come out right.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { YEARS } from '../lib/town/years.ts';
import { bakeOrder } from './town/earlyPlots.mjs';

const said = process.argv.slice(2), told = (name, other) => said.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? other;
const here = (path) => fileURLToPath(new URL(path, import.meta.url)), to = told('to', here('../public')), cache = told('cache'), fresh = `${to}/.new`;
const asked = said.filter((a) => !a.startsWith('--')), years = asked.length ? YEARS.filter((y) => asked.includes(y.id) || asked.includes(String(y.year))) : YEARS;
if (!years.length) throw new Error(`no such year: ${asked.join(', ')}; there are ${YEARS.map((y) => y.id).join(', ')}`);
const run = (script, ...args) => { const { status } = spawnSync(process.execPath, ['--no-warnings', '--experimental-strip-types', here(script), ...args], { stdio: 'inherit' }); if (status !== 0) throw new Error(`${script} ${args.join(' ')}: ${status}`); };

// Later plots go backwards. The 1500 layout uses both the earlier 1185 study and the next snapshot.
process.env.AFTER ??= to;
for (const { id } of bakeOrder(years)) {
  const start = Date.now();
  rmSync(fresh, { recursive: true, force: true }); mkdirSync(fresh, { recursive: true });
  run('land.mjs', ...(cache ? [cache] : []), `--snapshot=${id}`, `--to=${fresh}`, ...(said.includes('--near') ? ['--near'] : []));
  run('map.mjs', id, `--to=${fresh}`);
  if (said.includes('--near') && existsSync(`${to}/${id}/far.bin.gz`)) renameSync(`${to}/${id}/far.bin.gz`, `${fresh}/${id}/far.bin.gz`);
  rmSync(`${to}/${id}`, { recursive: true, force: true }); renameSync(`${fresh}/${id}`, `${to}/${id}`);
  console.log(`== ${id}: ${Math.round((Date.now() - start) / 1000)} s`);
}
rmSync(fresh, { recursive: true, force: true });
if (to===here('../public')) (await import('../sites/catalog/status/refresh.mjs')).refreshStatus();
