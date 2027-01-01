import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openingWatch, openings } from '../lib/town/houses.ts';
import { NEOARABE } from '../lib/town/neoarabe1107.ts';
import { coveredOpenings } from '../scripts/town/covered.mjs';
import type { House } from '../lib/town/city.ts';

// The Moorish house of 1913 in Rua Oliveira Matos, off the Street View of March 2022: the same front in 1934 and today.
for (const [slice, year] of [['today', 2026], ['y1934', 1934]] as const) test(`the Moorish house keeps its two storeys, its lights and its merlons in ${year}`, () => {
  const file = new URL(`../public/${slice}/town.json.gz`, import.meta.url); if (!existsSync(file)) return;
  const house = (JSON.parse(gunzipSync(readFileSync(file)).toString()).houses as House[]).find(h => h.seed === NEOARABE)!; assert.ok(house);
  assert.deepEqual(openings(new MeshKit(), house, year)[0].floors.map(f => f.length), [5, 3]);
  const kit = new MeshKit(), rows: Parameters<typeof coveredOpenings>[1] = []; openingWatch.set(kit, (f, y, holes) => rows.push({ f, y, holes })); buildHouse(kit, house, year, 0);
  assert.deepEqual(coveredOpenings(kit.parts, rows), []);
  const stone = [...kit.finish()].find(([name]) => name === 'stoneOld')![1].getAttribute('position'); let top = 0; for (let i = 0; i < stone.count; i++) top = Math.max(top, stone.getY(i));
  assert.ok(Math.abs(top - 76.44) < .05, `merlons end at ${top}`);
});
