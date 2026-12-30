// What a script reads: its imports, theirs, and the files of the project it names in quotes. By text, nothing is run.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { posix } from 'node:path';

const known = new Map(), CODE = /\.(?:ts|tsx|mjs|js)$/;
const isFile = path => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

function linksOf(file) {
  if (known.has(file)) return known.get(file);
  const text = readFileSync(file, 'utf8'), links = new Set();
  for (const [, , name] of text.matchAll(/(['"`])((?:\.{1,2}\/)?[\w@.-]+(?:\/[\w@.-]+)*)\1/g)) {
    if (!name.includes('/') || name.includes('node_modules')) continue;
    const near = posix.normalize(posix.join(posix.dirname(file), name));
    for (const path of name.startsWith('.') ? [near, near + '.ts', near + '.tsx'] : [name])
      if (!path.startsWith('..') && isFile(path)) { links.add(path); break; }
  }
  known.set(file, links);
  return links;
}

/** The file itself and all it leads to, paths from the root of the project. */
export function reach(file) {
  const seen = new Set(), next = [file];
  while (next.length) {
    const it = next.pop();
    if (seen.has(it) || !existsSync(it)) continue;
    seen.add(it);
    if (CODE.test(it)) next.push(...linksOf(it));
  }
  return seen;
}

/** One short word for the code under these files. Data they name is left to the caller. */
export function codeStamp(...files) {
  const hash = createHash('sha256');
  for (const file of [...new Set(files.flatMap(f => [...reach(f)]))].filter(f => CODE.test(f)).sort())
    hash.update(file).update(readFileSync(file));
  return hash.digest('hex').slice(0, 16);
}
