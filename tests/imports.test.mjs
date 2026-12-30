import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import test from 'node:test';
import ts from 'typescript';

// Inspect static imports without evaluating browser code, workers or CLI entry points.
const root = process.cwd();
const paths = ['app', 'cities', 'lib', 'src', 'scripts'].flatMap((dir) =>
  readdirSync(dir, { recursive: true })
    .filter((file) => /\.(?:tsx?|m?js)$/.test(file))
    .map((file) => resolve(dir, file)),
);
const files = new Set(paths);
const options = ts.convertCompilerOptionsFromJson(
  JSON.parse(readFileSync('tsconfig.json', 'utf8')).compilerOptions,
  root,
).options;
const display = (file) => relative(root, file).split(sep).join('/');
const cache = ts.createModuleResolutionCache(root, (x) => x, options);
const links = new Map();

function importsOf(file) {
  if (links.has(file)) return links.get(file);
  const imports = new Set();
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
    if (statement.importClause?.isTypeOnly || statement.isTypeOnly) continue;
    const bindings = statement.importClause?.namedBindings ?? statement.exportClause;
    if (
      !statement.importClause?.name &&
      bindings?.elements?.length &&
      bindings.elements.every((item) => item.isTypeOnly)
    )
      continue;
    const name = statement.moduleSpecifier?.text;
    if (!name || !/^(?:\.|@\/|#)/.test(name)) continue;
    const dependency = ts.resolveModuleName(name, file, options, ts.sys, cache).resolvedModule;
    if (dependency && files.has(resolve(dependency.resolvedFileName)))
      imports.add(resolve(dependency.resolvedFileName));
  }
  links.set(file, imports);
  return imports;
}

function walk(roots) {
  const path = new Set(),
    visited = new Set();
  function visit(file) {
    if (path.has(file)) assert.fail([...path, file].map(display).join(' → '));
    if (visited.has(file)) return;
    path.add(file);
    for (const dependency of importsOf(file)) visit(dependency);
    path.delete(file);
    visited.add(file);
  }
  for (const file of roots) visit(file);
  return visited;
}

test('the loading screen can run before the renderer and story data arrive', () => {
  const entry = walk([resolve('app/Timeline.tsx')]);
  assert.ok(entry.has(resolve('app/Loading.tsx')));
  for (const file of [
    'lib/TownMap.ts',
    'lib/town/placeTexts.ts',
    'src/i18n/messages.ts',
    'src/world3d/map/ThreeMap.ts',
  ]) {
    assert.ok(!entry.has(resolve(file)), file);
  }
});

test('facade textures do not pull in the game translation catalogue', () => {
  const entry = walk([resolve('src/world3d/map/businessSigns.ts')]);
  assert.ok(entry.has(resolve('src/i18n/signs.ts')));
  assert.ok(!entry.has(resolve('src/i18n/messages.ts')));
});

test('static runtime imports have no cycles across the app, engines and build tools', () => {
  walk(paths);
});
