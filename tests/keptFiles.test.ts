import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { keptFile } from '../lib/town/keptFiles.ts';

test('a file is followed from its first place, and one that never was is not invented', () => {
  const now = keptFile('images/coimbra/c1770-1800-santa-cruz-with-barn-panorama-coimbra-316.jpg');
  assert.ok(now?.startsWith('library/') && existsSync(now), String(now));
  assert.equal(keptFile('images/coimbra/no-such-picture.jpg'), undefined);
});

test('every picture and copy named on the cards is in the library', () => {
  const lost: string[] = [];
  for (const f of readdirSync('data/cards').filter((f) => f.endsWith('.json'))) {
    const card = JSON.parse(readFileSync(`data/cards/${f}`, 'utf8'));
    for (const p of (card.pictures ?? []).map((p: string) => `images/${p}`).concat((card.sources ?? []).flatMap((s: { file?: string }) => s.file ?? []))) if (!keptFile(p)) lost.push(`${f}: ${p}`);
  }
  assert.deepEqual(lost, []);
});
