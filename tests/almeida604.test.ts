import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { almeida604House, almeida604Seeds } from '../lib/town/almeida604.ts';
import { almeida604Roofs } from '../lib/town/almeida604Roofs.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;

// Openings of each storey on the street (the second wall of the outline at nº 142 and the garage of nº 157), ground floor first, as counted on the views of June and September 2026.
const street: Record<number, number[]> = {
  352665068: [3, 3], 2048584804: [3, 3], 720731438: [3, 3], 2070354132: [3], 1317945552: [3], 62453932: [3], 1707042311: [3], 650326305: [1],
  919303850: [4, 4, 4], 464558779: [4, 4, 4], 1160737588: [3, 3, 3], 1880827445: [3, 3, 3], 2095530091: [2, 2], 2131698762: [4, 4, 4], 2082694781: [3, 3, 4],
  1256516105: [5, 6], 1203809308: [2, 3], 7782791: [3, 3, 3], 1618245228: [1, 5, 5], 1300866544: [4, 5], 652892203: [4, 4],
  337615950: [3, 3], 2057537054: [0],
};
test('the third part of Rua António José de Almeida keeps the bays of every front', () => {
  assert.deepEqual(Object.keys(street).map(Number).sort((a, b) => a - b), [...almeida604Seeds].sort((a, b) => a - b));
  for (const [seed, rows] of Object.entries(street)) { const all = openings(new MeshKit(), of(+seed), 2026).map(w => w.floors.map(r => r.length)); assert.equal(String(all[+seed === 337615950 || +seed === 2057537054 ? 1 : 0]), String(rows), seed); }
});
test('every roof fitted to the laser finds its house and stands above the ground', () => {
  for (const seed of Object.keys(almeida604Roofs).map(Number)) { const h = of(seed), own = almeida604House(h); assert.notEqual(own, h, `${seed} keeps the roof of the snapshot`); assert.ok(own.lidar!.ridge >= own.lidar!.eaves && own.lidar!.eaves > h.foot + 1.5, String(seed)); }
});
// A front is drawn only when its roof starts at the height measured on the photograph: without the drawing these houses have no balconies, rails or cornice.
test('the drawing of every front is there', () => {
  const need: Record<number, string[]> = { 352665068: ['iron'], 2048584804: ['iron', 'azulejo'], 720731438: ['iron', 'azulejo'], 1707042311: ['limeHoney'], 919303850: ['rust', 'hedge'], 464558779: ['hedge'], 1160737588: ['iron'], 1880827445: ['iron'],
    2131698762: ['iron'], 2082694781: ['hedge'], 2057537054: ['white', 'limeSmoke'], 2095530091: ['rust', 'limeSmoke'], 1203809308: ['azulejoEmerald', 'mosaicMist'], 7782791: ['mosaicRed', 'ironWhite'], 1618245228: ['ochreOlive', 'iron'], 1300866544: ['wine'], 652892203: ['iron'], 337615950: ['brickPale', 'rust'] };
  for (const [seed, names] of Object.entries(need)) { const kit = new MeshKit(); buildHouse(kit, of(+seed), 2026, 0); const made = kit.finish(); for (const name of names) assert.ok(made.get(name), `${seed}: ${name}`); }
});
test('the loggia of nº 157 turns the corner', () => {
  const west = openings(new MeshKit(), of(2095530091), 2026).find(w => w.k === 7)!;
  assert.equal(String(west.floors.map(r => r.length)), '1,3');
});
// Street View of September 2026: two lights to a storey on the side street, one on each of the three facets of the corner below, the door to the balcony on the middle one above, no opening on the lane.
test('nº 144 goes round its corner', () => {
  const all = openings(new MeshKit(), of(652892203), 2026), row = (k: number) => String(all.find(w => w.k === k)?.floors.map(r => r.length) ?? '');
  assert.deepEqual([1, 7, 8, 9, 10].map(row), ['0,0', '2,2', '1,0', '1,1', '1,0']);
});
