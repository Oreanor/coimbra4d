// The trial without touching the code of the town: the very changes of apply.mjs, put in while the files are read. LASER_ROOFS: the list of mark.mjs.
// NODE_OPTIONS=--import=./sites/…/switch/hook.mjs LASER_ROOFS=tmp/n1108/old.json npm run -s seams -- …
import { registerHooks } from 'node:module'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { PATCHES, patched } from './patches.mjs'; import { GRID, regrid } from './gridPatches.mjs';
const list = process.env.LASER_ROOFS, files = new Map([...Object.keys(PATCHES), ...Object.keys(GRID).filter((p) => !p.endsWith('.py'))].map((p) => [new URL(`../../../../../${p}`, import.meta.url).href, p])), MODULE = new URL('../../../../../lib/town/laserShift.ts', import.meta.url).href, CELLS = new URL('../../../../../scripts/town/laserGrid.mjs', import.meta.url).href;
if (list) registerHooks({
  resolve(name, context, next) { return name.endsWith('/laserGrid.mjs') ? { url: CELLS, format: 'module', shortCircuit: true } : name.endsWith('/laserShift.ts') && files.has(context.parentURL) ? { url: MODULE, format: 'module-typescript', shortCircuit: true } : next(name, context); },
  load(url, context, next) {
    if (url === MODULE) return { format: 'module-typescript', shortCircuit: true, source: readFileSync(new URL('./laserShift.ts', import.meta.url), 'utf8').replace(/^import type.*$/m, `type House = any; const OLD_ROOFS = new Set<string>(${readFileSync(list, 'utf8')});`).replace('old: ReadonlySet<string>)', 'old: ReadonlySet<string> = OLD_ROOFS)') };
    if (url === CELLS) return { format: 'module', shortCircuit: true, source: readFileSync(new URL('./laserGrid.mjs', import.meta.url), 'utf8').replace(/= JSON\.parse\(.*\);/, () => `= [${process.env.LASER_SHIFT ?? '.595,-.514'}];`) };
    const r = next(url, context), path = files.get(url); return path ? { ...r, source: (GRID[path] ? regrid : patched)(path, readFileSync(fileURLToPath(url), 'utf8')) } : r;
  },
});
