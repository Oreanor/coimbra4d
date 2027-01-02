import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../sites/catalog/films.html', import.meta.url), 'utf8');
function data(id) {
  const block = html.split(`<script id="${id}" type="application/json">`)[1];
  assert.ok(block, id);
  return JSON.parse(block.split('</script>')[0]);
}

test('EN and PT cover every film and preserve numbers and timecodes', () => {
  const films = data('films');
  const { descriptions, titles, related } = data('filmTranslations');
  assert.deepEqual(Object.keys(descriptions).sort(), films.map(f => f.key).sort());
  const numbers = text => text.match(/\d+(?::\d+)?/g);
  for (const { key, text, name, also } of films) {
    for (const [original, pair] of [[text, descriptions[key]], [name, titles[key]], [also?.[0], related[key]]]) {
      if (!original || !/\p{Script=Cyrillic}/u.test(original)) continue;
      assert.equal(pair?.length, 2, key);
      for (const translation of pair) {
        assert.ok(translation.trim(), key);
        assert.doesNotMatch(translation, /\p{Script=Cyrillic}/u, key);
        assert.deepEqual(numbers(translation), numbers(original), key);
      }
    }
  }
});
