// One revision for a related set of edits. Read the working tree, including new guides.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync, unlinkSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';

const registry = 'methodology/versions.json';
const external = [
  'AGENTS.md',
  'CLAUDE.md',
  'README.md',
  'lib/architecture/README.md',
  'sites/CATALOG.md',
  'sites/catalog/USAGE.md',
  'sites/coimbra-timeline/plan.md',
  'sites/coimbra-timeline/MODEL-PLAN.md',
  'sites/architecture/tz.md',
];
const pathOf = (file) => relative(process.cwd(), resolve(file)).split(sep).join('/');

function current() {
  const guides = readdirSync('methodology', { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.md$/i.test(d.name))
    .map((d) => pathOf(resolve(d.parentPath, d.name)));
  return new Map(
    [...external, ...guides].sort().map((file) => {
      const text = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
      return [file, createHash('sha256').update(text).digest('hex')];
    }),
  );
}

function check(args) {
  const [mode, ...rest] = args;
  const bump = mode === '--bump';
  const since = mode === '--since' ? Number(rest[0]) : undefined;
  if (
    args.length &&
    !(bump && rest.length) &&
    !(rest.length === 1 && Number.isSafeInteger(since) && since >= 0)
  ) {
    throw Error('node scripts/rules.mjs [--since N | --bump file.md ...]');
  }
  const state = existsSync(registry) ? JSON.parse(readFileSync(registry, 'utf8')) : { version: 0, files: {} };
  const files = current();
  const changed = [...new Set([...files.keys(), ...Object.keys(state.files)])].filter(
    (file) => (files.get(file) ?? null) !== state.files[file]?.hash,
  );
  if (bump) {
    const selected = new Set(rest.map(pathOf));
    for (const file of selected) {
      if (!files.has(file) && !Object.hasOwn(state.files, file)) throw Error('Вне списка правил: ' + file);
    }
    const mine = changed.filter((file) => selected.has(file));
    if (!mine.length) throw Error('В указанных правилах изменений нет.');
    state.version++;
    for (const file of mine) {
      state.files[file] = { version: state.version, hash: files.get(file) ?? null };
      console.log('v' + state.version, file);
    }
    const tmp = registry + '.' + process.pid + '.tmp';
    try {
      writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n', { flag: 'wx' });
      renameSync(tmp, registry);
    } finally {
      if (existsSync(tmp)) unlinkSync(tmp);
    }
  }
  console.log('Правила проекта v' + state.version + ' · документов ' + files.size);
  if (since > state.version)
    throw Error('Версия рабочего дерева старее указанной. Сверьте ветку и перечитайте правила.');
  if (since !== undefined) {
    for (const [file, entry] of Object.entries(state.files)) {
      if (entry.version > since)
        console.log('v' + entry.version, file, entry.hash === null ? '(удалён)' : '');
    }
  }
  for (const file of changed) {
    if ((files.get(file) ?? null) === state.files[file]?.hash) continue;
    console.error('Без повышения версии:', file);
    process.exitCode = 1;
  }
}

const args = process.argv.slice(2);
const lock = registry + '.lock';
let locked = false;
try {
  if (args[0] === '--bump') {
    writeFileSync(lock, String(process.pid), { flag: 'wx' });
    locked = true;
  }
  check(args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (locked) unlinkSync(lock);
}
