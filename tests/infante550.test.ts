import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { infante550Seeds } from '../lib/town/infante550.ts';
import { infante550Roofs } from '../scripts/town/infante550.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;

// Ridge by the laser of 2024. The parapets and the teeth of the bay stand higher.
const heads: Record<number, [number, number]> = { 309769375: [66.9, .4], 1846985853: [90.1, .5], 166330121: [86.6, .6], 1830488654: [90.1, .5], 1702772522: [91.35, .5], 1365852357: [91.2, .5], 1893395422: [89.1, .5],
  665014713: [93.2, .6], 1537828037: [93.8, .5], 1708279832: [93.8, .5], 1729197929: [93.6, .5], 1210204902: [75.5, .4], 136536590: [76.95, .4] };
test('thirteen roofs of Rua Infante Dom Henrique stand at the height of the laser', () => {
  assert.deepEqual([...infante550Seeds].sort(), Object.keys(heads).map(Number).sort());
  for (const [seed, [ridge, slack]] of Object.entries(heads)) {
    const kit = new MeshKit(); buildHouse(kit, of(+seed), 2026, 0); let y = -Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < slack, `${seed}: ${y.toFixed(2)} against ${ridge}`);
  }
});

// Openings of the street wall seen in 2026, lowest storey first.
const seen: Record<number, number[]> = { 1846985853: [4, 4, 4], 166330121: [3, 3], 1830488654: [2, 3, 3], 1702772522: [5, 5, 5, 5], 1365852357: [5, 5, 5], 1893395422: [3, 3, 3], 1537828037: [2, 3, 3, 3], 1708279832: [5, 4, 4], 1729197929: [4, 4, 4] };
test('the walls of the street keep their bays', () => {
  for (const [seed, bays] of Object.entries(seen)) assert.deepEqual(openings(new MeshKit(), of(+seed), 2026)[0].floors.map(r => r.length), bays, seed);
});

test('a plot surveyed again keeps the later survey, the tower keeps its reviewed record', () => {
  const plots = readOutlines() as Record<number, object>, tower = plots[166], later = { ...plots[1592], seen: { up: 3 } }; plots[1592] = later;
  infante550Roofs(plots); assert.equal(plots[1592], later); assert.equal(plots[166], tower);
});

test('the lift rooms of nº 166 rise to the height of the laser over the reviewed walls', () => {
  const kit = new MeshKit(), h = of(338786722); buildHouse(kit, h, 2026, 0); let y = -Infinity;
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
  assert.ok(h.streetWalls?.length); assert.ok(Math.abs(y - 123.8) < .3, y.toFixed(2));
});
