import assert from 'node:assert/strict';
import test from 'node:test';
import { coimbraPaving } from '../cities/coimbra/paving.ts';
import { like1934 } from '../lib/town/like1934.ts';

// What holds from 1934 to 1960: sites/coimbra-timeline/dossiers/year-1960.md, ticket 1104; the main street with asphalt since 1954: year-1960/roads.md, ticket 1205
test('a front known in 1934 is kept in 1960 unless the house was rebuilt', () => {
  assert.ok(like1934(1934, 1700) && like1934(1934, 1960) && like1934(1960, 1700) && like1934(1960, 1934));
  assert.ok(!like1934(1960, 1950) && !like1934(1873) && !like1934(2026, 1700));
});
test('the squares of 1960 have setts, the Largo da Portagem asphalt, and today is as it was', () => {
  const at = (id: string, year: number, kind = 'square', width = 0) => coimbraPaving({ id, kind, width, from: 1770 } as Parameters<typeof coimbraPaving>[0], year).way;
  assert.equal(at('praca-8-de-maio', 1960), 'cobbles'); assert.equal(at('largo-da-portagem', 1960), 'asphalt'); assert.equal(at('praca-8-de-maio', 2026), 'marble'); assert.equal(at('praca-8-de-maio', 1934), 'cobbles');
  assert.equal(at('rua-ferreira-borges', 1960, 'street', 8.5), 'asphalt'); assert.equal(at('rua-ferreira-borges', 1934, 'street', 8.5), 'cobbles'); assert.equal(at('rua-ferreira-borges', 2026, 'street', 8.5), 'setts');
});
