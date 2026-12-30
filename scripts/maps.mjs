// npm run maps -- [100 1500 today ...] [--level=medium] [--check|--files]
// Only reads the snapshots already used in development. No land or town bake.
import { SNAPSHOTS } from '../lib/snapshots.ts';
import { GRID } from '../lib/maps/format.ts';
import { assetFile, cache, currentMaps, readState } from './maps/inputs.mjs';
import { project } from '../cities/project.ts';

if (process.env.CITY_BUILD || project) {
  if (!process.env.CITY_BUILD || project?.settings.assetRoot !== '/cities/' + process.env.CITY_BUILD ||
      !process.execArgv.includes('--conditions=portable')) throw new Error('Use city build to compile a portable project');
}

const args = new Set(process.argv.slice(2)), files = args.delete('--files'), check = args.delete('--check') || files;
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
const manifest = new Set();
let built = 0;
for (const snapshot of new Set(chosen)) {
  const key = snapshot.year + '-' + level;
  if (ready[key]) {
    if (files) {
      const state = readState(cache + '/' + key + '.json');
      if (state.index !== ready[key]) throw new Error('Map changed while listing ' + key);
      for (const id of Object.keys(state.files)) manifest.add(assetFile(id));
    } else console.log(key, 'current');
    continue;
  }
  if (check) { console.error(key, 'needs build'); process.exitCode = 1; continue; }
  const { compile } = await import('./maps/compile.mjs');
  const start = performance.now();
  const { tiles, totalTiles, rebuilt, total, reuse, size } = await compile(snapshot, key, GRID[level]);
  const report = [tiles + '/' + totalTiles + ' tiles', rebuilt + '/' + total + ' squares',
    'yards ' + (reuse ? 'reused' : 'made'), size].join(', ');
  console.log(key, report, ((performance.now() - start) / 1000).toFixed(1) + 's');
  built++;
}
if (files && !process.exitCode) console.log([...manifest].sort().join('\n'));
if (built) {
  const current = currentMaps();
  for (const snapshot of chosen) if (!current[snapshot.year + '-' + level])
    throw new Error('Inputs changed or output incomplete for ' + snapshot.id + ', run maps again');
}
