import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { givesWay, nameThen, riverTrust } from '../lib/town/namesThen.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { YEARS } from '../lib/town/years.ts';

const TALL = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as { id: string; sign?: number; from: number; to?: number }[]).filter((m) => m.sign != null);

// (a sign without words is what words.test.ts finds; the 'old studies' were called so already when the university was away in Lisbon)
test('a place is called the old one only once there is a new one', () => {
  // (the canons had a new bell tower from 1530)
  for (const { year } of YEARS) for (const m of TALL) if (PLACES_TEXT[m.id] && m.id !== 'estudos-velhos' && !(m.id === 'santa-cruz-bells-jewry' && year >= 1530) && m.from <= year && year < (m.to ?? Infinity)) {
    const name = nameThen(m.id, year) ?? PLACES_TEXT[m.id].name;
    if (year < 1600) for (const [lang, word] of [['en', /^(Old|First) /], ['pt', /-[ao]-Velh|Sé Velha|^Antiga|^Primeir/], ['ru', /^Стар|^Перв/]] as const) assert.doesNotMatch(name[lang], word, `${year}: ${m.id}`);
  }
  assert.equal(nameThen('se-velha', 1500)?.pt, 'Sé'); assert.equal(nameThen('se-velha', 1777), undefined);
});
test('no two plates of one year bear the same name, as they are called then', () => {
  for (const { year } of YEARS) for (const lang of ['en', 'pt', 'ru'] as const) {
    const names = TALL.filter((m) => PLACES_TEXT[m.id] && m.from <= year && year < (m.to ?? Infinity)).map((m) => (nameThen(m.id, year) ?? PLACES_TEXT[m.id].name)[lang]);
    assert.equal(new Set(names).size, names.length, `${year}, ${lang}: ${names.filter((n, k) => names.indexOf(n) !== k).join(', ')}`);
  }
});
test('the river is known where it was surveyed', () => { assert.deepEqual([100, 1500, 1873, 2026].map(riverTrust), ['guess', 'restored', 'known', 'known']); });
test('every place with a plate shows it in each of its years, but for the alcazaba round the king’s palace', () => {
  for (const { year } of YEARS) {
    const there = new Set(TALL.filter(m => m.from <= year && year < (m.to ?? Infinity)).map(m => m.id));
    const palace = there.has('royal-palace-first') || there.has('royal-palace');
    const expected = palace && there.has('alcacova') ? ['alcacova'] : [];
    assert.deepEqual([...there].filter(id => givesWay(id, there)), expected, String(year));
  }
});
test('a name does not come before its reason', () => {
  assert.equal(nameThen('anto', 1873)?.pt, 'Torre do Prior do Ameal'); assert.equal(nameThen('anto', 1934), undefined);
  assert.equal(nameThen('bishops-palace', 1873), undefined); assert.equal(nameThen('bishops-palace', 1934)?.pt, 'Museu Machado de Castro');
});
