import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeText, sheetText, townAndTime, yearText } from '../lib/texts.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { YEARS } from '../lib/town/years.ts';
import { SHEET_NOTE, YEAR_TEXT } from '../lib/town/yearTexts.ts';
import * as portable from '../cities/texts.ts';

test('portable dictionaries leave names to the project and legacy headings retain the town', () => {
  for (const [key, words] of Object.entries(portable)) {
    if (key !== 'fallbackHeading') assert.deepEqual(words, {}, key);
  }
  assert.equal(portable.fallbackHeading(1642), '1642');
  assert.equal(yearText('unknown-period', 1642).name.en, 'Coimbra, 1642');
});

type Words = Record<'en' | 'pt' | 'ru', string>;
interface Signed { id: string; from: number; to?: number; sign?: unknown }
const VOLUMES: Signed[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const SIGNED = VOLUMES.filter((m) => m.sign != null);
/** What has words and no volume of its own: the river, which has a sign in every year, and the old aqueduct, which is a wall. */
const NO_VOLUME = ['mondego', 'aqueduct-old'];
/** Portuguese names that are the English ones too. Any other name alike in both has been left untranslated. */
const SAME_NAME = ['mondego', 'sao-joao-old', 'astoria'];

const LONG = { name: 34, when: 40, about: 480, today: 330, note: 300, story: 420, made: 400 };
const PLAIN = /^[^<>{}[\]_`]+$/, CYRILLIC = /[а-яё]/i, DASHED = /\s[—–-]\s/, STOP = /[.!?]$/;

/** Three languages, none empty, each in its own letters, none a copy of another. */
function sound(where: string, text: Words, most: number, whole: boolean, same = false) {
  for (const lang of ['en', 'pt', 'ru'] as const) {
    const line = text[lang], at = `${where}, ${lang}: “${line}”`;
    assert.ok(typeof line === 'string' && line.trim() === line && line.length > 1, `${at} is empty or has spaces about it`);
    assert.match(line, PLAIN, at);
    assert.ok(!line.includes('  '), `${at} has a double space`);
    assert.ok(!DASHED.test(line), `${at} has a dash for a full stop`);
    assert.ok(!line.includes("'"), `${at} has a straight apostrophe`);
    assert.ok(line.length <= most, `${at}: ${line.length} letters, ${most} at most`);
    assert.equal(CYRILLIC.test(line), lang === 'ru', `${at} is in the wrong letters`);
    if (whole) assert.match(line, STOP, `${at} has no full stop`);
  }
  if (!same) assert.notEqual(text.en, text.pt, `${where} is the same in English and Portuguese`);
}
/** The years a text names, in order: a date must not change on the way from one language to another. */
const dates = (line: string) => (line.match(/\d{3,4}/g) ?? []).sort().join(' ');
const agree = (where: string, text: Words) => { for (const lang of ['pt', 'ru'] as const) assert.equal(dates(text[lang]), dates(text.en), `${where}: the numbers in ${lang} are not those in English`); };

test('every sign in the town has its words', () => {
  assert.ok(SIGNED.length > 50);
  for (const { id } of SIGNED) assert.ok(PLACES_TEXT[id], `${id} has a sign and no words`);
  // (a building without a sign may have words too: it gets a mark when no card tells of its year, lib/town/markers.ts)
  const known = new Set([...VOLUMES.map((m) => m.id), ...NO_VOLUME]);
  for (const id of Object.keys(PLACES_TEXT)) assert.ok(known.has(id), `${id} has words and is not there`);
});

test('the words of a place are whole in three languages', () => {
  for (const [id, { name, about, today }] of Object.entries(PLACES_TEXT)) {
    sound(`${id}, name`, name, LONG.name, false, SAME_NAME.includes(id));
    sound(`${id}, about`, about, LONG.about, true);
    sound(`${id}, today`, today, LONG.today, true);
    agree(`${id}, about`, about);
    agree(`${id}, today`, today);
    assert.equal(placeText(id), PLACES_TEXT[id]);
  }
});

test('no two signs of one year bear the same name', () => {
  for (const { year } of YEARS) for (const lang of ['en', 'pt', 'ru'] as const) {
    const names = SIGNED.filter((m) => m.from <= year && year < (m.to ?? Infinity)).map((m) => PLACES_TEXT[m.id].name[lang]);
    assert.equal(new Set(names).size, names.length, `${year}, ${lang}: ${names.filter((n, k) => names.indexOf(n) !== k).join(', ')}`);
  }
});

test('what is gone by now is said to be so', () => {
  // A volume that ended says when, or what stands there; "it still stands" under a lost building would be a lie.
  for (const { id, to } of SIGNED) if (to != null) assert.doesNotMatch(PLACES_TEXT[id].today.en, /^(It|The building) (still )?stands/, id);
});

test('every point in time has its words and its map', () => {
  const ids = YEARS.map((y) => y.id as string).sort();
  assert.deepEqual(Object.keys(YEAR_TEXT).sort(), ids);
  assert.deepEqual(Object.keys(SHEET_NOTE).sort(), ids);
  for (const { id, year } of YEARS) {
    const { name, note, story } = YEAR_TEXT[id], sheet = SHEET_NOTE[id];
    sound(`${id}, name`, name, LONG.name, false, /\d$/.test(name.en));
    sound(`${id}, note`, note, LONG.note, true);
    sound(`${id}, when`, story.when, LONG.when, false);
    sound(`${id}, story`, story.text, LONG.story, true);
    sound(`${id}, map`, sheet.name, LONG.name, false);
    sound(`${id}, map made`, sheet.made, LONG.made, true);
    agree(`${id}, note`, note);
    agree(`${id}, story`, story.text);
    agree(`${id}, map made`, sheet.made);
    if (id !== 'today') for (const lang of ['en', 'pt', 'ru'] as const) assert.ok(name[lang].includes(String(year)), `${id}, ${lang}: the name does not say ${year}`);
    assert.equal(yearText(id, year), YEAR_TEXT[id]);
    assert.equal(sheetText(id), SHEET_NOTE[id]);
  }
});

test('Timeline preserves multi-word place names and all original city captions', () => {
  assert.deepEqual(townAndTime('Нижний Новгород, 1500'), ['Нижний Новгород', '1500']);
  assert.deepEqual(townAndTime('New York 1873'), ['New York', '1873']);
  assert.deepEqual(townAndTime('Vila Nova de Gaia hoje'), ['Vila Nova de Gaia', 'hoje']);
  assert.deepEqual(townAndTime('Нижний Новгород'), ['Нижний Новгород', '']);
  assert.deepEqual(townAndTime('São João, cerca de 1570'), ['São João', 'cerca de 1570']);
  for (const { id } of YEARS) {
    for (const name of Object.values(YEAR_TEXT[id].name)) {
      const expected = name.split(id === 'today' ? ' ' : ', ');
      assert.deepEqual(townAndTime(name), expected, name);
    }
  }
});
