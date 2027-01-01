import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openingWatch } from '../lib/town/houses.ts';
import { sesnando1248Seeds } from '../lib/town/sesnando1248.ts';
import { coveredOpenings } from '../scripts/town/covered.mjs';
import type { House } from '../lib/town/city.ts';

// The two white houses of Avenida Dom Sesnando Davides, 2026, over one covered walk.
const file = new URL('../public/today/town.json.gz', import.meta.url), houses = existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()).houses as House[] : [];
const seen = (seed: number) => {
  const kit = new MeshKit(), rows: Parameters<typeof coveredOpenings>[1] = []; openingWatch.set(kit, (f, y, holes) => rows.push({ f, y, holes }));
  buildHouse(kit, houses.find(h => h.seed === seed)!, 2026, 0); return { kit, rows };
};
const [LEFT, RIGHT] = sesnando1248Seeds;
// A wall of the street is the one that looks south-east.
const street = (rows: ReturnType<typeof seen>['rows']) => rows.filter(r => r.f.out.x > .3 && r.f.out.z > .3).map(r => r.holes.length);
test('the windows stand as on the panoramas of 2026, and nothing covers them', { skip: !houses.length }, () => {
  for (const [seed, count] of [[LEFT, [1, 3, 6]], [RIGHT, [1, 6, 2, 2]]] as const) { const { kit, rows } = seen(seed); assert.deepEqual(street(rows), count); assert.deepEqual(coveredOpenings(kit.parts, rows), []); }
});
test('the walk is open from the gable to the last arch', { skip: !houses.length }, () => {
  const ways = [LEFT, RIGHT].map(seed => seen(seed).rows.flatMap(r => r.holes.filter(o => o.through).map(o => Math.round(o.half * 20) / 10)));
  assert.deepEqual(ways.map(w => w.length), [3, 2]);
});
