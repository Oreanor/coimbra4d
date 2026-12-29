// which files of the game the Coimbra app reaches through its imports
import { readFileSync, existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root = 'C:/work/cityrider', app = root + '/coimbra', seen = new Set(), pk = new Set(), miss = [];
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => ['node_modules', '.next', 'public', 'data'].includes(e.name) ? [] : e.isDirectory() ? walk(d + '/' + e.name) : /\.(ts|tsx|mjs|css)$/.test(e.name) ? [d + '/' + e.name] : []);
const todo = walk(app);
const find = (p) => [p, p + '.ts', p + '.tsx', p + '.mjs', p + '.js', p + '/index.ts', p + '/index.tsx'].find((f) => existsSync(f) && statSync(f).isFile());
while (todo.length) {
  const f = path.posix.normalize(todo.pop()); if (seen.has(f)) continue; seen.add(f);
  if (!/\.(ts|tsx|mjs|js)$/.test(f)) continue;
  const t = readFileSync(f, 'utf8');
  for (const m of t.matchAll(/(?:from\s*|import\s*\(\s*|import\s+|new URL\(\s*|require\(\s*)['"`]([^'"`$]+)['"`]/g)) {
    const s = m[1]; if (/^(node:|https?:|data:)/.test(s)) continue;
    if (s.startsWith('.') || s.startsWith('@/')) { const r = find(s.startsWith('@/') ? root + '/src/' + s.slice(2) : path.posix.join(path.posix.dirname(f), s)); r ? todo.push(r) : miss.push(f.slice(root.length + 1) + ' -> ' + s); }
    else if (/^[@a-z]/.test(s) && !s.includes(' ')) pk.add(s.split('/').slice(0, s.startsWith('@') ? 2 : 1).join('/'));
  }
}
const engine = [...seen].filter((f) => !f.startsWith(app + '/')).map((f) => f.slice(root.length + 1)).sort();
writeFileSync(process.argv[2], engine.join('\n'));
console.log('app files', seen.size - engine.length, 'engine files', engine.length, 'KB', Math.round(engine.reduce((s, f) => s + statSync(root + '/' + f).size, 0) / 1024));
console.log('outside src:', engine.filter((f) => !f.startsWith('src/')));
console.log('packages', [...pk].sort().join(' ')); console.log('unresolved', miss.slice(0, 40));
const by = {}; for (const f of engine) { const k = f.split('/').slice(0, 3).join('/'); by[k] = (by[k] ?? 0) + 1; } console.log(by);
