import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { marksOf, type CardList } from '../lib/town/markers.ts';
import { YEARS } from '../lib/town/years.ts';

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const list = read('../public/cards/index.json') as CardList;
const streets = (read('../data/street-names.json') as { streets: { now: string | null; since?: number; was?: { name: string; from?: number; to?: number }[] }[] }).streets.filter((s) => s.now && s.since);
/** What the marks say in a year, with nothing built: every card of that year has one then. */
const told = (year: number) => new Map(marksOf([], new Set(), list, year).map((m) => [m.id, m.name]));

test('no mark bears the name of a street before the street had it', () => {
  const wrong: string[] = [];
  for (const { year } of YEARS) for (const [id, name] of told(year)) for (const { now, since, was } of streets)
    // Some names came back: it may have been called so earlier too, or be told as a former name
    if (year < since! && !was?.some((w) => w.name === now && year >= (w.from ?? Infinity) && year < (w.to ?? since!)) && !name.pt.includes(`antigo ${now}`) && new RegExp(`${now!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'u').test(name.pt)) wrong.push(`${year}: ${id}, ${name.pt} (${since})`);
  assert.deepEqual(wrong, []);
});
test('no mark is called after a tenant or a use that came later', () => {
  for (const [id, word, since] of [
    ['ateneu-de-coimbra', 'Ateneu', 1942], ['hotel-comercio', 'Hotel', 1899], ['escola-do-moura', 'Escola', 1911], ['sao-joao-das-donas', 'Café', 1923],
    ['palacio-da-justica', 'Justiça', 1928], ['quinta-da-conraria', 'Hospital', 1946], ['celeiro-de-santa-cruz', 'adeia', 1856], ['casa-do-arco', 'Escrita', 2010],
    ['estacao-velha', 'Velha', 1885], ['parque-manuel-braga', 'Braga', 1955], ['torre-de-anto', 'Anto', 1890],
  ] as const) for (let year = list.places![id].from; year < 2027; year++) {
    const name = nameIn(id, year); if (name) assert.equal(name.includes(word) && year < since, false, `${year}: ${name}`);
  }
  assert.ok(nameIn('hotel-comercio', 1934)!.includes('Hotel')); assert.equal(nameIn('ateneu-de-coimbra', 1500), 'Casa do Cabido, junto à Sé');
  assert.deepEqual([1185, 1395, 1777, 1873, 1934, 2026].map((y) => nameIn('praca-8-de-maio', y)),
    ['Em frente do Mosteiro de Santa Cruz', 'Em frente do Mosteiro de Santa Cruz', 'Praça de Sansão', 'Largo de Sansão', 'Praça 8 de Maio', 'Praça 8 de Maio']);
});
test('a chapel that was moved is marked where it stood, and a church taken down is not marked till it is dug up', () => {
  const at = (id: string, year: number) => marksOf([], new Set(), { of: {}, places: { [id]: list.places![id] } }, year)[0]?.at;
  for (const year of [1570, 1660, 1777, 1873, 1934]) { assert.deepEqual(at('capela-do-tesoureiro', year), [-8.431029, 40.213132]); assert.equal(year > 1710 ? at('old-santa-justa', year) : undefined, undefined); }
  assert.deepEqual(at('capela-do-tesoureiro', 2026), list.places!['capela-do-tesoureiro'].at); assert.ok(at('old-santa-justa', 2026)); assert.match(nameIn('old-santa-justa', 2026)!, /Restos/);
});
function nameIn(id: string, year: number) { return marksOf([], new Set(), { of: {}, places: { [id]: list.places![id] } }, year)[0]?.name.pt; }
