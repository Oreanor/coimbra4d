import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { phrases, readStory, voicesFor } from '../lib/narration.ts';
import type { Card } from '../lib/town/cards.ts';
import { YEAR_TEXT } from '../lib/town/yearTexts.ts';

const voice = (name: string, lang: string) => ({ name, lang, default: false, localService: true, voiceURI: name });

test('a voice belongs to the text language, with the local accent preferred within each choice', () => {
  const pavel = voice('Microsoft Pavel - Russian', 'ru-RU'), irina = voice('Ирина', 'ru_RU');
  const helia = voice('Hélia', 'pt-PT'), duarte = voice('pt-PT-DuarteNeural', 'pt-PT');
  const uk = voice('Google UK English Female', 'en-GB'), us = voice('Microsoft Mark', 'en-US');
  const all = [voice('Microsoft Maria Natural', 'pt-BR'), pavel, irina, helia, duarte, uk, us];
  assert.equal(voicesFor(all, 'pt-PT').female, helia);
  assert.equal(voicesFor(all, 'pt-PT').male, duarte);
  assert.equal(voicesFor(all, 'ru-RU').male, pavel);
  assert.equal(voicesFor(all, 'ru-RU').female, irina);
  assert.equal(voicesFor(all, 'en-GB').male, us);
  assert.equal(voicesFor(all, 'en-GB').female, uk);
  assert.equal(voicesFor([...all, voice('Microsoft Dmitry Online (Natural)', 'ru-RU')], 'ru-RU').male?.name, 'Microsoft Dmitry Online (Natural)');
});

test('a single or unlabelled voice does not turn into two choices', () => {
  const unknown = voice('Google русский', 'ru-RU'), female = voice('Google UK English Female', 'en-GB');
  assert.deepEqual(voicesFor([unknown, female], 'ru-RU'), { male: undefined, female: undefined, fallback: unknown });
  assert.deepEqual(voicesFor([female], 'en-GB'), { male: undefined, female, fallback: female });
  assert.equal(voicesFor([female], 'pt-PT').fallback, undefined);
  assert.equal(voicesFor([], 'ru-RU').fallback, undefined);
});

test('all published stories fit into short utterances without losing words', () => {
  function check(text: string) {
    const parts = phrases(text);
    assert.ok(parts.every(s => s.length > 0 && s.length <= 150));
    assert.equal(parts.join(' '), text.trim().replace(/\s+/g, ' '));
  }
  for (const year of Object.values(YEAR_TEXT)) {
    for (const lang of ['en', 'pt', 'ru'] as const) check(`${year.name[lang]}. ${year.story.text[lang]} ${year.note[lang]}`);
  }
  const folder = new URL('../public/cards/', import.meta.url);
  for (const name of readdirSync(folder)) {
    if (!name.endsWith('.json') || name === 'index.json') continue;
    const card: Card = JSON.parse(readFileSync(new URL(name, folder), 'utf8'));
    for (const text of Object.values(card.told)) check(text);
  }
});

test('one phrase at a time, original voice, and no restart from late events after stop', t => {
  class Utterance {
    text: string;
    lang = '';
    voice?: SpeechSynthesisVoice;
    onend?: () => void;
    onerror?: () => void;
    constructor(text: string) { this.text = text; }
  }
  const spoken: Utterance[] = [], results: boolean[] = [];
  let stops = 0;
  Object.assign(globalThis, {
    SpeechSynthesisUtterance: Utterance,
    speechSynthesis: { speak: (u: Utterance) => spoken.push(u), cancel: () => stops++ },
  });
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'speechSynthesis');
    Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance');
  });
  const text = YEAR_TEXT.aeminium.story.text.ru, irina = voice('Ирина', 'ru-RU');
  const stop = readStory(text, 'ru-RU', irina, failed => results.push(failed));
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].voice, irina);
  assert.equal('pitch' in spoken[0] || 'rate' in spoken[0], false);
  stop();
  stop();
  readStory(text, 'ru-RU', undefined, failed => results.push(failed));
  spoken[0].onend!();
  spoken[0].onerror!();
  assert.equal(stops, 1);
  assert.equal(spoken.length, 2);
  assert.equal(spoken[1].lang, 'ru-RU');
  assert.equal(results.length, 0);
  for (let i = 1; i < spoken.length; i++) spoken[i].onend!();
  assert.equal(spoken.slice(1).map(u => u.text).join(' '), text);
  assert.deepEqual(results, [false]);
  readStory(text, 'ru-RU', irina, failed => results.push(failed));
  const last = spoken.at(-1)!;
  last.onerror!();
  last.onend!();
  assert.deepEqual(results, [false, true]);
});
