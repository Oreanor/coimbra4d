// npm run maps -- [100 1500 today ...] [--level=medium] [--check]
// Only reads the snapshots already used in development. No land or town bake.
import { SNAPSHOTS } from '../lib/coimbra.ts';
import { GRID } from '../lib/maps/format.ts';
import { currentMaps } from './maps/inputs.mjs';

const args = new Set(process.argv.slice(2)), check = args.delete('--check');
const option = [...args].find(a => a.startsWith('--level='));
const level = option?.slice(8) ?? 'medium';
args.delete(option);
if (!Object.hasOwn(GRID, level)) throw new Error('Expected --level=low, medium or high');
const chosen = args.size ? [...args].map(a => {
  const snapshot = SNAPSHOTS.find(it => it.id === a || String(it.year) === a);
  if (!snapshot) throw new Error('Unknown snapshot or option ' + a);
  return snapshot;
}) : SNAPSHOTS;

const ready = currentMaps();
let built = 0;
for (const snapshot of new Set(chosen)) {
  const key = snapshot.year + '-' + level;
  if (ready[key]) { console.log(key, 'current'); continue; }
  if (check) { console.log(key, 'needs build'); process.exitCode = 1; continue; }
  const { compile } = await import('./maps/compile.mjs');
  const start = performance.now();
  const report = await compile(snapshot, key, GRID[level]);
  console.log(key, report, ((performance.now() - start) / 1000).toFixed(1) + 's');
  built++;
}
if (built) {
  const current = currentMaps();
  for (const snapshot of chosen) if (!current[snapshot.year + '-' + level])
    throw new Error('Inputs changed or output incomplete for ' + snapshot.id + ', run maps again');
}
