import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseLanguage, directionOf, languagesFor, localeOf, primaryFirst, supportedLanguages, translated } from '../src/i18n/languages.ts';
import { CITY } from '../cities/active.ts';
import { LANGS } from '../src/i18n/messages.ts';
import { AGES, CARD, CONTROLS, EVIDENCE, RELIABILITY, TRUST, UI, say } from '../lib/texts.ts';
import { voicesFor } from '../lib/narration.ts';
import { datedCaption, displayYear } from '../src/i18n/languages.ts';

test('Both RTL languages cover the viewer and keep all substitution tokens', () => {
  let count = 0;
  function visit(o: unknown) {
    if (!o || typeof o !== 'object') return;
    if (!('en' in o)) return Object.values(o).forEach(visit);
    const text = o as Record<string, string>;
    const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const id of ['he', 'ar']) {
      assert.ok(text[id]?.trim(), text.en);
      assert.deepEqual(tokens(text[id]), tokens(text.en));
    }
    count++;
  }
  visit({ AGES, CARD, CONTROLS, EVIDENCE, RELIABILITY, TRUST, UI });
  assert.ok(count >= 120);
  assert.match(say(UI.about, 'he', { name: 'A-7' }), /\u2068A-7\u2069/);
  assert.equal(displayYear(1500, 'ar'), '١٥٠٠');
  assert.equal(datedCaption('A-7، 1500', 1500, 'ar'), 'A-7، ١٥٠٠');
  assert.equal(datedCaption('A-1500', 1500, 'ar'), 'A-1500');
  assert.match(say(CARD.owner, 'ar', { year: 1500 }), /١٥٠٠/);
  for (const lang of ['he', 'ar'] as const) {
    const locale = localeOf(lang);
    const voice = { name: 'Local', lang: locale, default: false };
    assert.equal(voicesFor([voice], locale).fallback, voice);
    assert.equal(voicesFor([voice], 'en-GB').fallback, undefined);
  }
});

test('Direction follows the script even with region tags or explicit transliteration', () => {
  for (const tag of ['he', 'he-IL', 'ar-EG', 'ar']) assert.equal(directionOf(tag), 'rtl');
  for (const tag of ['ar-Latn', 'pt-PT', 'en', 'ru']) assert.equal(directionOf(tag), 'ltr');
});

test('Translation keys and number locales use the same registry as the menus', () => {
  const locales = translated(localeOf);
  assert.deepEqual(Object.keys(locales), supportedLanguages);
  for (const id of supportedLanguages) assert.equal(locales[id], languagesFor([id])[0].locale);
});

test('Coimbra keeps the timeline and catalogue language orders', () => {
  assert.deepEqual(LANGS.map(l => l.id), ['en', 'pt', 'ru']);
  assert.deepEqual(primaryFirst(CITY.languages, CITY.primaryLanguage), ['pt', 'en', 'ru']);
  assert.equal(chooseLanguage(CITY.languages, 'ru', ['pt-BR']), 'ru');
  assert.equal(chooseLanguage(CITY.languages, null, ['fr', 'pt-BR']), 'pt');
});

test('A city only offers its own translations, even after visiting a different city', () => {
  const ids = ['ru', 'en'] as const;
  assert.deepEqual(languagesFor(ids).map(l => l.locale), ['ru-RU', 'en-GB']);
  assert.equal(chooseLanguage(ids, 'pt', ['pt-PT', 'en-GB']), 'en');
  assert.equal(chooseLanguage(ids, null, ['fr']), 'ru');
  assert.equal(chooseLanguage(['pt'], 'en', []), 'pt');
  assert.deepEqual(primaryFirst(ids, 'pt'), ids);
});
