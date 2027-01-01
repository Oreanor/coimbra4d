import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Town } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Ticket 1242: iron balconies on the houses of Coimbra are told of from the 17th century on, never before 1600.
const balconies = (id: string, year: number) => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town, found = { iron: 0, timber: 0 } as Record<string, number>;
  for (const h of town.houses) for (const kind of new Set(openings(new MeshKit(), h, year).flatMap(s => s.floors.flat()).flatMap(o => o.balcony ? [String(o.balcony)] : []))) found[kind] = (found[kind] ?? 0) + 1;
  return found;
};

test('no house has an iron balcony in 1500 or 1570', () => {
  assert.equal(balconies('y1500', 1500).iron, 0);
  assert.equal(balconies('y1570', 1570).iron, 0);
});

test('in 1660 some houses have them', () => assert.ok(balconies('y1660', 1660).iron > 50));
