// Where a house is spoken of: the journal of sources and the dossiers.
import { readFileSync } from 'node:fs';
import { LOG, pagesOf } from './houseStamp.mjs';

const add = (map, key, it) => { const list = map.get(key); if (list) list.push(it); else map.set(key, [it]); };
// By the id of the model it is certainly this house. A bare number after № may be a picture or a street number.
const ids = text => new Set([...text.matchAll(/house-(\d{5,})/g)].map(m => 's' + m[1]));
const numbers = text => new Set([...text.matchAll(/№\s?(\d{1,5})(?!\d)/g)].map(m => 'n' + m[1]));
// The dossiers of today also write 2828 alone. A number that may be a year is not taken for a house.
const bare = text => new Set([...text.matchAll(/(?<![\d.,/=:-])(\d{3,5})(?![\d/=]|[.,]\d)/g)].filter(m => +m[1] > 2030 || +m[1] < 1000 && /^\|?\s*\d/.test(text)).map(m => 'n' + m[1]));

export function houseSources() {
  const journal = new Map(), pages = new Map();
  for (const [i, line] of readFileSync(LOG, 'utf8').split(/\r?\n/).entries()) {
    if (!i || !line) continue;
    const [source, date, object = '', purpose, where, result = '', next, ref] = line.split('\t');
    const it = { line: i + 1, source, date, object, purpose, where, result, next, ref };
    for (const key of [...ids(object + ' ' + result), ...(/2026/.test(object) ? numbers(object) : [])]) add(journal, key, it);
  }
  for (const file of pagesOf()) {
    const today = file.includes('/dossiers/today/');
    for (const [i, line] of readFileSync(file, 'utf8').split(/\r?\n/).entries())
      for (const key of new Set([...ids(line), ...numbers(line), ...(today ? bare(line) : [])])) add(pages, key, { file, line: i + 1, text: line.trim().slice(0, 240) });
  }
  return (no, seed) => {
    const of = map => { const sure = map.get('s' + seed) ?? [], maybe = (map.get('n' + no) ?? []).filter(it => !sure.includes(it)); return { sure, maybe }; };
    return { journal: of(journal), pages: of(pages) };
  };
}
