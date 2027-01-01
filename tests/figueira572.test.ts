import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { slopesOf } from './roofTop.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { figueira572House, figueira572Seeds } from '../lib/town/figueira572.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;

test('every house of the ticket is on the map and takes its measured walls and roof', () => {
  assert.equal(figueira572Seeds.length, 28);
  for (const seed of figueira572Seeds) { const h = of(seed); assert.ok(h, `${seed}`); const made = figueira572House(h); assert.ok(made.lidar?.compound, `${seed}`); assert.equal(made.land?.length ?? made.outline!.length, made.outline!.length); }
});
// Counted on the Street View of March 2022 and September 2026, storey by storey from the ground. What stands on a bay or a turned end is not in the list.
test('the fronts on the street keep every door and window of the photos', () => {
  const want: Record<string, number[]> = { 108802128: [3, 2, 2, 2], 304475693: [3, 3, 2], 362906860: [2, 3, 3], 367423840: [2, 2, 2], 501758227: [4, 4, 4], 545022322: [3, 3, 3], 647830828: [5, 4, 4, 4, 4], 693740563: [3, 3, 3, 3], 786959343: [5, 4, 4], 790078181: [7, 6, 6, 6, 6, 6], 880786284: [4, 3, 3, 3, 3], 921136511: [5, 5, 5], 1031828768: [4, 4, 4], 1055403991: [3, 3, 3], 1066260230: [2, 2, 2, 2], 1119563284: [4, 3, 3], 1309886024: [6, 6, 6, 3], 1435786630: [3, 3, 3], 1479390190: [3, 3, 3], 1698783211: [3, 3, 3, 3], 1814167990: [2, 2, 2, 2], 1971226569: [3, 3, 3, 3] };
  // the pavement as the laser has it (ticket 1273): the relief of an earlier bake can lie a metre higher and take the doors away
  const level = (h: House): House => { const y = figueira572House(h).floor; return { ...h, land: h.land?.map(v => Math.min(+v + h.floor, y + .3) - h.floor) }; };
  assert.deepEqual(Object.fromEntries(Object.keys(want).map(seed => [seed, openings(new MeshKit(), level(of(+seed)), 2026)[0].floors.map(f => f.length)])), want);
});
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[108802128, 45.9], [304475693, 43.2], [545022322, 43.95], [786959343, 42.1], [921136511, 41.2], [1066260230, 42.7], [1309886024, 44], [1479390190, 43.45], [1814167990, 42.3], [1971226569, 43.9]]) {
    const kit = new MeshKit(), h = figueira572House(of(seed)); buildHouse(kit, h, 2026, 0);
    slopesOf(kit); let y = -Infinity; for (const [name, g] of kit.finish()) if (/^tile/.test(name)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < .6, `${seed}: ${y.toFixed(2)} for ${ridge}`);
  }
});
