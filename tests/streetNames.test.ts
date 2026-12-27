import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

type Was = { name: string; from?: number; to?: number; about?: boolean; part?: boolean; sure: string; src: string; page?: string; note?: string; book?: string };
type Row = { id: string; now: string | null; since?: number; lines: string[]; was?: Was[]; gone?: { year?: number; how: string }; open?: string; book?: string };
type Loose = { name: string; book: string; under?: string; note?: string };
const json = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const { streets, sources, unplaced } = json('../data/street-names.json') as { streets: Row[]; sources: Record<string, unknown>; unplaced: Loose[] };
const LINES = new Set((json('../data/streets.json') as { id: string }[]).map((s) => s.id));

test('every street name has its own row, and a street without a name of today is told as gone', () => {
  assert.equal(new Set(streets.map((s) => s.id)).size, streets.length);
  const now = streets.flatMap((s) => s.now ?? []); assert.equal(new Set(now).size, now.length);
  assert.deepEqual(streets.filter((s) => (s.now === null) !== !!s.gone || (s.now === null && !s.was?.length)).map((s) => s.id), []);
});
test('every earlier name has a source we know, and its years are in order', () => {
  const bad = streets.flatMap((s) => (s.was ?? []).filter((w) => !w.name || !(w.src in sources) || !['document', 'scholar', 'guess'].includes(w.sure) || (w.from ?? -Infinity) > (w.to ?? Infinity)).map((w) => `${s.id}: ${w.name}`));
  assert.deepEqual(bad, []);
});
test('the lines of a street are there on the map, and no line belongs to two streets', () => {
  const all = streets.flatMap((s) => s.lines);
  assert.deepEqual(all.filter((id) => !LINES.has(id)), []); assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), []);
});
test('pages of the book are told alike, and an unplaced name is not one of today and stands once', () => {
  const books = [...streets, ...streets.flatMap((s) => s.was ?? []), ...unplaced].flatMap((x) => x.book ?? []);
  assert.deepEqual(books.filter((b) => !/^II? \d+(, \d+)*(; II? \d+(, \d+)*)*$/.test(b)), []);
  const ids = new Set(streets.map((s) => s.id)), now = new Set(streets.map((s) => s.now)), names = unplaced.map((u) => u.name);
  assert.equal(new Set(names).size, names.length); assert.deepEqual(unplaced.filter((u) => !u.book || now.has(u.name) || (u.under && !ids.has(u.under))), []);
});
