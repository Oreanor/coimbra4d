import { readdir, readFile, stat, realpath } from 'node:fs/promises';
import { relative, sep, posix } from 'node:path';

export const stages = [
  'Проект и правила',
  'Подготовка материалов',
  'Моделирование',
  'Первая проверка',
  'Вторая проверка',
  'Инструменты проекта',
];

// Match the phases on the board. A checklist can apply to both passes.
export function classify(path) {
  if (/^methodology\/(06-|08-|10-|11-)/.test(path)) return [3, 4];
  if (
    /^methodology\/(04-|05-|07-)|^lib\/architecture|^sites\/architecture|\/(MODEL-PLAN\.md|castle\/|cards\/|data-in\/|fit\/)/.test(
      path,
    )
  )
    return [2];
  if (/\/(dossiers|next|review)\//.test(path)) return [3];
  if (/^methodology\/city-|^CODE_REVIEW|^sites\/catalog\/status\/|^(app|lib|scripts|src|tests)\//.test(path))
    return [5];
  if (
    /^(sites\/coimbra-timeline\/plan|AGENTS|CLAUDE|README|CLAUDE-HANDOFF|methodology\/(README|09-coordination))\.md$/.test(
      path,
    )
  )
    return [0];
  return [1];
}

const roots = new Set([
  'methodology',
  'cities',
  'sites',
  'lib',
  'app',
  'src',
  'scripts',
  'tests',
  'data',
  'library',
  'docs',
]);
const skip = new Set(['node_modules', 'tmp', 'dist', 'build', 'coverage']);
export const fold = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
const prefer = [
  'methodology/README.md',
  'AGENTS.md',
  'CLAUDE.md',
  'README.md',
  'sites/coimbra-timeline/plan.md',
  'methodology/09-coordination.md',
];
const rank = (path) =>
  prefer.includes(path) ? prefer.indexOf(path) : path.startsWith('methodology/') ? 10 : 20;

// Only regular files in the documentation trees enter the index. Never follow links.
async function walk(dir, paths, dirs) {
  const entries = await readdir(/* turbopackIgnore: true */ dir || '.', { withFileTypes: true });
  for (const e of entries) {
    if (e.name.startsWith('.') || skip.has(e.name)) continue;
    const path = dir ? dir + '/' + e.name : e.name;
    if (e.isDirectory() && (dir || roots.has(e.name))) dirs.push(path);
    if (e.isFile() && /\.md$/i.test(e.name)) paths.push(path);
  }
}

async function document(path, previous) {
  const { mtimeMs, size } = await stat(/* turbopackIgnore: true */ path);
  if (previous?.mtimeMs === mtimeMs && previous.size === size) return previous;
  const source = await readFile(/* turbopackIgnore: true */ path, 'utf8');
  const label = source
    .match(/^#\s+(.+)$/m)?.[1]
    ?.replace(/[*#\u0060]/g, '')
    .trim();
  const title =
    { 'AGENTS.md': 'Правила проекта · Codex', 'CLAUDE.md': 'Правила проекта · Claude' }[path] ||
    label ||
    path
      .replace(/\/README\.md$/i, '')
      .split('/')
      .pop()
      .replace(/\.md$/i, '');
  const pictures = new Set();
  for (const match of source.matchAll(
    /(?:\]\(\s*|^\[[^\]\n]+\]:\s*)<?([^\n<>]+?\.(?:png|jpe?g|gif|webp|avif))(?=[>#?\s)]|$)/gim,
  )) {
    try {
      pictures.add(resolveLink(path, match[1]));
    } catch {
      /* malformed link */
    }
  }
  return {
    path,
    title,
    stages: classify(path),
    mtimeMs,
    size,
    pictures,
    body: fold(source),
    name: fold(title + ' ' + path),
  };
}

export function resolveLink(path, href) {
  const name = decodeURIComponent(href.split(/[?#]/)[0]);
  return posix.normalize(name.startsWith('/') ? name.slice(1) : posix.join(posix.dirname(path), name));
}

let docs = new Map(),
  expires = 0,
  pending;
async function collect() {
  const paths = [],
    next = [];
  const dirs = [''];
  for (let i = 0; i < dirs.length;) {
    const batch = dirs.slice(i, i + 16);
    await Promise.all(batch.map((dir) => walk(dir, paths, dirs)));
    i += batch.length;
  }
  for (let i = 0; i < paths.length; i += 24) {
    const batch = await Promise.all(
      paths.slice(i, i + 24).map((path) =>
        document(path, docs.get(path)).catch((error) => {
          if (error.code !== 'ENOENT') throw error;
        }),
      ),
    );
    next.push(...batch.filter(Boolean));
  }
  const collator = new Intl.Collator('ru', { numeric: true });
  next.sort(
    (a, b) =>
      rank(a.path) - rank(b.path) ||
      (rank(a.path) === 10 ? a.path.localeCompare(b.path) : collator.compare(a.title, b.title)) ||
      a.path.localeCompare(b.path),
  );
  docs = new Map(next.map((row) => [row.path, row]));
  expires = Date.now() + 60000;
  return docs;
}
export function catalog() {
  if (Date.now() < expires) return docs;
  return (pending ??= collect().finally(() => {
    pending = undefined;
  }));
}

export function search(index, q) {
  const words = fold(q.trim()).split(/\s+/).filter(Boolean).slice(0, 12);
  if (!words.length) return [];
  const found = [];
  for (const { title, path, body, name } of index.values()) {
    if (!words.every((w) => name.includes(w) || body.includes(w))) continue;
    const score = words.filter((w) => name.includes(w)).length;
    found.push({ title, path, score });
  }
  return found.sort((a, b) => b.score - a.score);
}

export const types = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};
export function mediaType(path) {
  const ext = path.split('.').pop().toLowerCase();
  return Object.hasOwn(types, ext) ? types[ext] : null;
}

export async function picture(path, index) {
  const type = mediaType(path);
  const parts = path.split('/');
  if (
    !type ||
    !roots.has(parts[0]) ||
    !Array.from(index.values()).some((doc) => doc.pictures.has(path)) ||
    /[\\:\0]/.test(path) ||
    parts.some((p) => !p || p.startsWith('.') || skip.has(p))
  )
    return null;
  try {
    // Resolve the indexed path at request time. Joining it to cwd here makes
    // Turbopack trace the entire working tree, including the source archive.
    const real = await realpath(/* turbopackIgnore: true */ path);
    if (
      relative(await realpath('.'), real)
        .split(sep)
        .join('/') !== path
    )
      return null;
    return { type, data: await readFile(/* turbopackIgnore: true */ real) };
  } catch {
    return null;
  }
}
