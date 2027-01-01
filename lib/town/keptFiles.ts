import { existsSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const table = (name: string) => readFileSync(new URL(`sites/catalog/${name}`, root), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).slice(1).filter(Boolean).map((line) => line.split('\t'));
let known: Map<string, string> | undefined;

/** Where the files went when the archive moved into library/ and got its names: old path to new, both from the root of the project. */
function moves() {
  if (known) return known;
  known = new Map(table('renames.tsv').map(([from, to]) => [from, to]));
  for (const [from, to] of table('moved-files.tsv')) known.set(posix.join('sites', from), posix.join('sites', to));
  return known;
}

/** The place today, from the root of the project, of a file that a card names as it was in sites/coimbra-timeline; none if it is lost. */
export function keptFile(path: string, there = (p: string) => existsSync(fileURLToPath(new URL(p.split('/').map(encodeURIComponent).join('/'), root)))): string | undefined {
  for (let at: string | undefined = posix.join('sites/coimbra-timeline', path), n = 0; at && n < 5; at = moves().get(at), n++) if (there(at)) return at;
  return there(posix.normalize(path)) ? posix.normalize(path) : undefined;
}
