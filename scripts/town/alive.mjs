// Does the town's code still load? Every file the viewer and the slices read is linked, nothing is built.
//   npm run -s alive
// Run it right after saving a change of names between files: a half-made edit stops the site and the tests of every chat.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const START = ['lib/town/monuments/index.ts', 'lib/town/solids.ts', 'lib/town/houses.ts'], RECENT = 10 * 60 * 1000;
const started = Date.now();
try {
  for (const file of START) await import(new URL(`../../${file}`, import.meta.url));
  console.log(`Код города загружается, ${((Date.now() - started) / 1000).toFixed(1)} с.`);
} catch (error) {
  const files = [], walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const path = join(dir, e.name); if (e.isDirectory()) walk(path); else if (/\.ts$/.test(e.name)) files.push(path); } };
  for (const dir of ['lib', 'src']) walk(dir);
  const fresh = files.map((path) => ({ path: path.replaceAll('\\', '/'), at: statSync(path).mtimeMs })).filter((f) => started - f.at < RECENT).sort((a, b) => b.at - a.at);
  console.log(`Код города не загружается: ${error.message}\n${(error.stack ?? '').split('\n')[0]}`);
  console.log(`Менялись за 10 минут:\n${fresh.slice(0, 12).map((f) => `  ${new Date(f.at).toTimeString().slice(0, 8)} ${f.path}`).join('\n') || '  ничего'}`);
  process.exitCode = 1;
}
