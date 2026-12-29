// Puts a copy of the Coimbra app into a folder of its own, with the parts of the game's engine it uses.   node move.mjs <to> <engine.txt>
import { cpSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
const root = 'C:/work/cityrider', from = root + '/coimbra', [to, list] = process.argv.slice(2);
mkdirSync(to, { recursive: true });
for (const d of ['app', 'data', 'lib', 'public', 'scripts', 'tests']) cpSync(`${from}/${d}`, `${to}/${d}`, { recursive: true, preserveTimestamps: true });
cpSync(`${root}/public/textures`, `${to}/public/textures`, { recursive: true, preserveTimestamps: true });
for (const f of readFileSync(list, 'utf8').split('\n').filter((f) => f.startsWith('src/'))) { mkdirSync(path.dirname(`${to}/${f}`), { recursive: true }); cpSync(`${root}/${f}`, `${to}/${f}`, { preserveTimestamps: true }); }
// the app lies one step higher now: every way out of it is one step shorter
let files = 0, ways = 0;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(ts|tsx|mjs|py)$/.test(e.name) ? [`${d}/${e.name}`] : []);
for (const f of ['app', 'lib', 'scripts', 'tests'].flatMap((d) => walk(`${to}/${d}`))) {
  const t = readFileSync(f, 'utf8'), u = t.replace(/\.\.\/((?:\.\.\/)*)(src|docs|node_modules)\//g, (m, up, w) => (ways++, `${up || './'}${w}/`)).replaceAll('coimbra/data/', 'data/').replaceAll('coimbra/lib/', 'lib/');
  if (u !== t) { writeFileSync(f, u); files++; }
}
const w = (f, t) => writeFileSync(`${to}/${f}`, t);
const pkg = JSON.parse(readFileSync(`${from}/package.json`, 'utf8')), game = JSON.parse(readFileSync(`${root}/package.json`, 'utf8')), ver = (n) => game.dependencies[n] ?? game.devDependencies[n];
pkg.dependencies = Object.fromEntries(['@mapbox/vector-tile', '@photostructure/tz-lookup', 'earcut', 'next', 'pbf', 'react', 'react-dom', 'sharp', 'three'].map((n) => [n, ver(n)]));
pkg.devDependencies = Object.fromEntries(['@types/node', '@types/react', '@types/react-dom', '@types/three', 'typescript'].map((n) => [n, ver(n)]));
w('package.json', JSON.stringify(pkg, null, 2) + '\n');
const ts = JSON.parse(readFileSync(`${root}/tsconfig.json`, 'utf8'));
ts.compilerOptions.paths = { '@/*': ['./src/*'] }; ts.include = ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts']; ts.exclude = ['node_modules', 'sites'];
w('tsconfig.json', JSON.stringify(ts, null, 2) + '\n');
w('next.config.ts', `import type { NextConfig } from 'next';

// An app of its own (sites/coimbra-timeline/plan.md). src/ is its own copy of the City Rider engine: changes there do not reach the game, nor the game's this.
const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Avoid reusing a dev cache that Windows may still have memory-mapped after a restart.
  experimental: { turbopackFileSystemCacheForDev: false },
  devIndicators: false,
};

export default config;
`);
w('.gitignore', 'node_modules/\n.next/\nnext-env.d.ts\n*.tsbuildinfo\n');
cpSync(`${from}/next-env.d.ts`, `${to}/next-env.d.ts`);
console.log({ files, ways });
