// npm run test:near -- lib/town/houses.ts data/monuments.json
// Only the tests that lead to these files, for the time of work. Before a push run them all: npm test.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { reach } from './imports.mjs';

const args = process.argv.slice(2), list = args.includes('--list');
const files = args.filter(a => !a.startsWith('--')).map(a => a.replaceAll('\\', '/').replace(/^\.\//, ''));
if (!files.length) { console.error('Назови изменённые файлы: npm run test:near -- lib/town/houses.ts'); process.exit(1); }
const tests = readdirSync('tests').filter(n => n.endsWith('.test.ts')).map(n => 'tests/' + n);
const reached = new Map(tests.map(t => [t, reach(t)]));
// These read the code of the town as text, so no import leads from them to the file that was changed.
const READERS = ['tests/colourNames.test.ts', 'tests/sameFloor.test.ts'];
const chosen = tests.filter(t => files.some(f => reached.get(t).has(f) || (READERS.includes(t) && /^lib\/town\/.*\.ts$/.test(f))));
for (const f of files) if (!tests.some(t => reached.get(t).has(f))) console.error('Ни один тест не ведёт к ' + f);
console.log(`${chosen.length} из ${tests.length} тестов`);
if (list) console.log(chosen.join('\n'));
else if (chosen.length) process.exitCode = spawnSync(process.execPath, ['scripts/heavy.mjs', '--need=1.5', '--each=0.35', '--most=6', '--', 'node',
  '--experimental-strip-types', '--test', '--test-concurrency={jobs}', ...chosen], { stdio: 'inherit' }).status ?? 1;
