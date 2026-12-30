import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises';
import { classify, fold, mediaType, picture, search } from '../app/tickets/docs/index.mjs';
import { render } from '../app/tickets/docs/markdown.mjs';
import { GET } from '../app/tickets/docs/route.ts';

test('Project docs keep the board login and never serve the index to a signed-out reader', async () => {
  for (const query of ['?page=methodology%2F05-building.md', '?q=sofia', '?image=street.png']) {
    const response = await GET(new Request('http://localhost:3100/tickets/docs' + query));
    assert.equal(response.status, 303);
    const target = new URL(response.headers.get('location'), 'http://localhost:3100');
    assert.equal(target.pathname, '/tickets');
    assert.equal(target.searchParams.get('docs'), '1');
    assert.equal(await response.text(), '');
  }
});

test('Docs match the board phases and shared checklists serve both passes', () => {
  assert.deepEqual(classify('AGENTS.md'), [0]);
  assert.deepEqual(classify('methodology/01-intake.md'), [1]);
  assert.deepEqual(classify('methodology/05-building.md'), [2]);
  assert.deepEqual(classify('sites/coimbra-timeline/dossiers/today/a/README.md'), [3]);
  assert.deepEqual(classify('methodology/08-verification.md'), [3, 4]);
  assert.deepEqual(classify('methodology/city-generation.md'), [5]);
});

test('Full-text search matches accents and title matches come first', () => {
  const docs = ['Rua', 'Sé Velha'].map((title) => ({ title, body: fold('Coimbra Sé'), name: fold(title) }));
  assert.deepEqual(
    search(docs, 'SE COIMBRA').map((x) => x.title),
    ['Sé Velha', 'Rua'],
  );
  assert.deepEqual(search(docs, '  '), []);
});

test('Tables, local links, repeat headings, images and literal HTML in the reader', () => {
  const docs = new Map([
    ['methodology/a.md', { pictures: new Set(['sites/view 1.jpg']) }],
    ['AGENTS.md', {}],
  ]);
  const { html, toc } = render(
    [
      '# Дом',
      '## Южная стена',
      '## Южная стена',
      '',
      '[назад](../AGENTS.md#правила) [файл](../data/tickets/0200/0254.json)',
      '![вид](../sites/view%201.jpg) ![внешнее](https://example.com/image.jpg)',
      '',
      '| ID | Фото |',
      '|---|---|',
      '| <a id="n1"></a>1 | строка<br>нет |',
      '',
      '<script>test()</script>',
    ].join('\n'),
    'methodology/a.md',
    docs,
  );
  assert.deepEqual(
    toc.map((t) => t.id),
    ['южная-стена', 'южная-стена-1'],
  );
  assert.match(html, /href="\/tickets\/docs\?page=AGENTS.md#/);
  assert.match(html, /src="\/tickets\/docs\?image=sites%2Fview%201.jpg"/);
  assert.match(html, /<table>/);
  assert.match(html, /<span id="n1"><\/span>1/);
  assert.match(html, /строка<br>/);
  assert.doesNotMatch(html, /<script>|src="https:|href="[^"]*0254.json/);
});

test('Only referenced raster images are eligible for the inline viewer', async () => {
  assert.equal(mediaType('view.jpg'), 'image/jpeg');
  assert.equal(mediaType('file.svg'), null);
  for (const path of [
    'sites/../tmp/test.png',
    'tmp/test.png',
    'sites/catalog/usage-log.tsv',
    'data/tickets/0200/0254.json',
    'sites/not-listed.png',
  ]) {
    assert.equal(await picture(path, new Map()), null);
  }
});

test('The reader serves only the exact indexed path of an existing picture', async (t) => {
  const dir = await mkdtemp('tests/reader-');
  const path = `${dir}/plan 1.png`;
  const data = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  t.after(async () => {
    await unlink(path);
    await rmdir(dir);
  });
  await writeFile(path, data);
  const alias = `tests/../${path}`;
  const index = new Map([['tests/notes.md', { pictures: new Set([path, alias]) }]]);
  assert.deepEqual(await picture(path, index), { type: 'image/png', data });
  assert.equal(await picture(alias, index), null);
  assert.equal(await picture(path, new Map()), null);
});
