import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { slopesOf } from './roofTop.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { padreMelo580House, padreMelo580Seeds } from '../lib/town/padreMelo580.ts';
import type { House } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const of = (seed: number) => town.find(h => h.seed === seed)!;

test('every house of the ticket is on the map and takes its measured walls and roof', () => {
  assert.equal(padreMelo580Seeds.length, 31);
  for (const seed of padreMelo580Seeds) { const h = of(seed); assert.ok(h, `${seed}`); const made = padreMelo580House(h); assert.ok(made.lidar?.compound, `${seed}`); assert.notDeepEqual(made.outline, h.outline); assert.equal(made.land?.length ?? made.outline!.length, made.outline!.length, `${seed}`); }
});
// Counted on the Street View of September 2026, storey by storey from the ground. Round lights and what stands back from the front are drawn on their own.
test('the fronts on the street keep every door and window of the photos', () => {
  const want: Record<string, number[]> = { 1894813755: [5], 942040497: [5], 950478615: [3], 705728338: [3], 412598817: [1], 1735134994: [4], 6937049: [3], 1925699471: [5, 2], 1472564610: [3], 1871013948: [3], 1279757627: [4, 2], 340850630: [4], 920151260: [3, 2], 1247809497: [9] };
  const count = Object.fromEntries(Object.keys(want).map(seed => [seed, openings(new MeshKit(), of(+seed), 2026)[0].floors.map(f => f.length)]));
  assert.deepEqual(count, want);
});
test('the roofs stand as high as the laser gives', () => {
  for (const [seed, ridge] of [[1894813755, 99.85], [942040497, 99.8], [950478615, 99], [705728338, 99], [1735134994, 100.5], [55317099, 103], [1925699471, 101.9], [1871013948, 99.1], [1279757627, 102.8], [340850630, 99.9], [920151260, 102.7], [1247809497, 101], [6937049, 100.8], [704852825, 96.8]]) {
    const kit = new MeshKit(), h = padreMelo580House(of(seed)), { caps: _, ...compound } = h.lidar!.compound!; buildHouse(kit, { ...h, lidar: { ...h.lidar!, compound } }, 2026, 0);
    // the kitchen stacks stand higher than the ridge, so only the tiles count
    slopesOf(kit); let y = -Infinity; for (const [name, g] of kit.finish()) if (/^tile/.test(name)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < .6, `${seed}: ${y.toFixed(2)} for ${ridge}`);
  }
});
