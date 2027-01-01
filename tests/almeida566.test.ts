import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { almeida566House, almeida566Seeds } from '../lib/town/almeida566.ts';
import { almeida566Roofs } from '../lib/town/almeida566Roofs.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;
const walls = (seed: number) => openings(new MeshKit(), of(seed), 2026).map(w => w.floors.map(r => r.length));

// Openings of each storey on the street, ground floor first, as counted on the views of June and September 2026.
const street: Record<number, number[]> = {
  1053475974: [4, 4], 115999256: [3, 2], 982855059: [3, 2], 1943256914: [3, 2], 651142827: [3, 2], 1845519577: [3, 2], 804685473: [3, 2],
  1811062062: [3, 2], 618373826: [3, 2], 220769942: [5, 5], 995445037: [5, 12, 12, 12, 12], 186414531: [4, 4, 4], 1655100017: [3, 3],
  68919229: [3, 3], 1033416718: [3, 3], 665488295: [3, 3], 120220934: [6, 8, 8, 8], 1478714514: [6, 8, 8, 8], 2139030638: [4, 4, 4, 4],
  1672836561: [7, 7, 7, 7], 1579647357: [4, 4, 4], 1944232389: [4, 5], 723254871: [4, 3, 3], 159500172: [4, 4], 557053689: [4, 4], 259522297: [3, 3],
};
test('the second part of Rua António José de Almeida keeps the bays of every front', () => {
  for (const [seed, rows] of Object.entries(street)) { assert.ok(almeida566Seeds.includes(+seed)); const all = walls(+seed); assert.ok(all.some(w => String(w) === String(rows)), `${seed}: ${rows} / ${all.map(String).join(' | ')}`); }
});
test('every roof fitted to the laser finds its house and stands above its floor', () => {
  for (const seed of Object.keys(almeida566Roofs).map(Number)) { const h = of(seed), own = almeida566House(h); assert.notEqual(own, h, `${seed} keeps the roof of the snapshot`); assert.ok(own.lidar!.ridge >= own.lidar!.eaves && own.lidar!.eaves > h.floor + 1.5, String(seed)); }
});
// A front is drawn only when its roof starts at the height measured on the photograph: without the drawing these houses have no balconies, rails or cornice.
test('the drawing of every front is there', () => {
  const need: Record<number, string[]> = { 120220934: ['ironWhite', 'mosaicGrey'], 1478714514: ['ironWhite', 'mosaicGrey'], 2139030638: ['ironWhite', 'mosaicGrey'], 159500172: ['iron', 'limeTerra', 'azulejo'], 557053689: ['iron', 'limeTerra'],
    1655100017: ['iron', 'rust', 'ironWhite'], 220769942: ['rust'], 1888601974: ['doorGreen', 'brick', 'timberWorn'], 68919229: ['iron'], 1033416718: ['azulejoUmber', 'slateDark'], 1944232389: ['ironGreen'], 723254871: ['wine'], 995445037: ['brick'], 186414531: ['ironWhite'], 115999256: ['limeMoss'] };
  for (const [seed, names] of Object.entries(need)) { const kit = new MeshKit(); buildHouse(kit, of(+seed), 2026, 0); const made = kit.finish(); for (const name of names) assert.ok(made.get(name), `${seed}: ${name}`); }
});
test('the house with the round gable and its neighbour share its middle on the party wall', () => {
  const top = (seed: number) => { const kit = new MeshKit(), h = of(seed); buildHouse(kit, h, 2026, 0); const p = kit.finish().get('limeCream')!.getAttribute('position'); let y = -Infinity; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); return y; };
  assert.ok(Math.abs(top(159500172) - of(159500172).floor - 12.35) < .1); assert.ok(Math.abs(top(557053689) - of(557053689).floor - 12.35) < .1);
});
// The porch stands on the plan as a part of the body: closed walls there would hide the stair, the landing and the door.
test('the side porch of 2916 is open', () => {
  const h = of(1655100017), own = almeida566House(h); assert.equal(h.outline!.length, 10); assert.equal(own.outline!.length, 8); assert.equal(own.land!.length, 8);
  assert.equal(almeida566House(own), own);
  assert.deepEqual(own.eaves?.map(([k]) => k).filter(k => k !== 3), [0, 2, 4, 5, 6, 7]); // (newer snapshots count the short side 3 too) const side = openings(new MeshKit(), h, 2026).find(w => Math.abs(w.l - 3.239) < .01)!; assert.deepEqual(side.floors.map(r => r.length), [1, 1]);
});
