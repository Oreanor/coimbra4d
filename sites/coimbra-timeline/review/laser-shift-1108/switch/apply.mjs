// The switch over, in one go: the list of the old roofs, the module that moves them, its call in houses.ts, and the beginning of the laser's grids in all that read them.
// After --go: python sites/coimbra-timeline/data-in/lidar_extract.py (numpy only), then the maps of 2026, 1934 and 1873.
// node --experimental-strip-types …/apply.mjs --to=FOLDER   writes the changed files into a folder, for looking at; --go writes them into the project. Refuses a second time.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { PATCHES, patched } from './patches.mjs';
import { GRID, regrid, relevel } from './gridPatches.mjs';
const go = process.argv.includes('--go'), to = go ? '.' : process.argv.find((a) => a.startsWith('--to='))?.slice(5), here = dirname(fileURLToPath(import.meta.url));
if (!to) { console.error('Укажи --to=ПАПКА для пробы или --go'); process.exit(1); }
const HOUSES = 'lib/town/houses.ts', GRIDS = 'scripts/town/laserGrid.mjs', SHIFT = 'sites/coimbra-timeline/data-in/lidar-shift.json', LEVELS = 'scripts/old/levels.json', BY = [.595, -.514], MODULE = 'lib/town/laserShift.ts', LIST = 'lib/town/laserRoofs.ts';
const read = (p) => readFileSync(!go && existsSync(join(to, p)) ? join(to, p) : p, 'utf8'), put = (p, s) => { mkdirSync(dirname(join(to, p)), { recursive: true }); writeFileSync(join(to, p), s); };
const done = [[MODULE, existsSync(join(to, MODULE))], [LIST, existsSync(join(to, LIST))], [HOUSES, read(HOUSES).includes('laserShift')], [GRIDS, existsSync(join(to, GRIDS))], [SHIFT, existsSync(join(to, SHIFT))]].filter((d) => d[1]).map((d) => d[0]);
if (done.length) { console.error('Уже переключено, ничего не меняю:', done.join(', ')); process.exit(1); }
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`не один раз: ${a}`); return s.replace(a, b); };
const code = Object.keys(PATCHES).map((p) => [p, patched(p, read(p))]);
const grid = Object.keys(GRID).map((p) => [p, regrid(p, read(p))]), levels = relevel(read(LEVELS), BY);
// the list is made last, off the points and the houses as they still are
const tmp = join(go ? 'tmp' : to, `laser-roofs-${process.pid}.json`); mkdirSync(dirname(tmp), { recursive: true });
execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', join(here, 'mark.mjs'), tmp, 'today', 'y1934', 'y1873'], { stdio: ['ignore', 'ignore', 'inherit'] });
const list = JSON.parse(readFileSync(tmp, 'utf8')); if (list.length < 3000) throw new Error(`в списке только ${list.length}`);
let module = readFileSync(join(here, 'laserShift.ts'), 'utf8').replace("'../../../../../lib/town/city.ts'", "'./city.ts'");
module = once(module, "import type { House } from './city.ts';", "import type { House } from './city.ts';\nimport { OLD_ROOFS } from './laserRoofs.ts';").replace('data/laser-roofs.json, made once by mark.mjs', 'laserRoofs.ts, made once by mark.mjs of sites/coimbra-timeline/review/laser-shift-1108/switch').replace('old: ReadonlySet<string>)', 'old: ReadonlySet<string> = OLD_ROOFS)');
put(LIST, `// Prints of the roofs measured on the laser before it was carried over to its true place (ticket 1108). Made once, never by hand: see laserShift.ts.\nexport const OLD_ROOFS: ReadonlySet<string> = new Set('${list.join(' ')}'.split(' '));\n`);
put(MODULE, module); for (const [p, s] of code) put(p, s); for (const [p, s] of grid) put(p, s); put(GRIDS, readFileSync(join(here, 'laserGrid.mjs'), 'utf8')); put(SHIFT, `${JSON.stringify(BY)}\n`); put(LEVELS, levels);
console.log(`Записано в ${to}: ${[LIST, MODULE, ...Object.keys(PATCHES), GRIDS, SHIFT, LEVELS, ...Object.keys(GRID)].join(', ')}. Скатов в списке ${list.length}.`);
