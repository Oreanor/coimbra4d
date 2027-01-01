// The switch over, in one go: the list of the old roofs, the module that moves them, its call in houses.ts and the shift of the points as they are read.
// node --experimental-strip-types …/apply.mjs --to=FOLDER   writes the changed files into a folder, for looking at; --go writes them into the project. Refuses a second time.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { PATCHES, patched } from './patches.mjs';
const go = process.argv.includes('--go'), to = go ? '.' : process.argv.find((a) => a.startsWith('--to='))?.slice(5), here = dirname(fileURLToPath(import.meta.url));
if (!to) { console.error('Укажи --to=ПАПКА для пробы или --go'); process.exit(1); }
const HOUSES = 'lib/town/houses.ts', READ = 'sites/coimbra-timeline/data-in/lidar_tiles.py', MODULE = 'lib/town/laserShift.ts', LIST = 'lib/town/laserRoofs.ts';
const read = (p) => readFileSync(!go && existsSync(join(to, p)) ? join(to, p) : p, 'utf8'), put = (p, s) => { mkdirSync(dirname(join(to, p)), { recursive: true }); writeFileSync(join(to, p), s); };
let tiles = read(READ); const done = [[MODULE, existsSync(join(to, MODULE))], [LIST, existsSync(join(to, LIST))], [HOUSES, read(HOUSES).includes('laserShift')], [READ, /^SHIFT =/m.test(tiles)]].filter((d) => d[1]).map((d) => d[0]);
if (done.length) { console.error('Уже переключено, ничего не меняю:', done.join(', ')); process.exit(1); }
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`не один раз: ${a}`); return s.replace(a, b); };
const code = Object.keys(PATCHES).map((p) => [p, patched(p, read(p))]);
const tn = tiles.includes('\r\n') ? '\r\n' : '\n';
tiles = once(tiles, `${tn}def world(x, y):`, `# The survey lay .595 m west and .514 m south of the plots: 2413 party walls (tickets 1095, 1108). Metres east and south.${tn}SHIFT = (.595, -.514)${tn}${tn}${tn}def world(x, y):`);
tiles = once(tiles, 'return (a - MIDDLE[0]) * SCALE, (MIDDLE[1] - b) * SCALE', 'return (a - MIDDLE[0]) * SCALE + SHIFT[0], (MIDDLE[1] - b) * SCALE + SHIFT[1]');
// the list is made last, off the points and the houses as they still are
const tmp = join(go ? 'tmp' : to, `laser-roofs-${process.pid}.json`); mkdirSync(dirname(tmp), { recursive: true });
execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', join(here, 'mark.mjs'), tmp, 'today', 'y1934', 'y1873'], { stdio: ['ignore', 'ignore', 'inherit'] });
const list = JSON.parse(readFileSync(tmp, 'utf8')); if (list.length < 3000) throw new Error(`в списке только ${list.length}`);
let module = readFileSync(join(here, 'laserShift.ts'), 'utf8').replace("'../../../../../lib/town/city.ts'", "'./city.ts'");
module = once(module, "import type { House } from './city.ts';", "import type { House } from './city.ts';\nimport { OLD_ROOFS } from './laserRoofs.ts';").replace('data/laser-roofs.json, made once by mark.mjs', 'laserRoofs.ts, made once by mark.mjs of sites/coimbra-timeline/review/laser-shift-1108/switch').replace('old: ReadonlySet<string>)', 'old: ReadonlySet<string> = OLD_ROOFS)');
put(LIST, `// Prints of the roofs measured on the laser before it was carried over to its true place (ticket 1108). Made once, never by hand: see laserShift.ts.\nexport const OLD_ROOFS: ReadonlySet<string> = new Set('${list.join(' ')}'.split(' '));\n`);
put(MODULE, module); for (const [p, s] of code) put(p, s); put(READ, tiles); console.log(`Записано в ${to}: ${[LIST, MODULE, ...Object.keys(PATCHES), READ].join(', ')}. Скатов в списке ${list.length}.`);
