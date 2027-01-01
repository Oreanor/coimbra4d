import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { aguiarHouses } from '../lib/town/aguiarHouses.ts';
import { openings } from '../lib/town/houses.ts';
import { lowerMiddles } from '../lib/town/lowerMiddles.ts';
import { ROOF_DETAILS } from '../lib/town/roofDetailsData.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];
const house = (seed: number) => houses.find((h) => h.seed === seed)!;
const rows = (seed: number) => openings(new MeshKit(), house(seed), 2026)[0].floors.map((f) => f.length);

test('Rua Joaquim António de Aguiar keeps the storeys and openings of the cards', () => {
  for (const [seed, want] of [[984434150, [3, 2, 2, 2]], [2029477993, [3, 2, 2, 2, 2]], [1006449074, [6, 6, 3, 3]], [52534648, [4, 5, 2, 4]], [1373895067, [2, 1, 2, 1]],
    [827427455, [3, 2, 2, 3]], [1906849799, [4, 3, 3, 3, 3]], [709910677, [2, 2, 2]], [2092950117, [3, 2, 2, 3, 3]], [1674155433, [3, 3, 3, 3]],
    [2108567578, [3, 3, 3, 3, 2]], [347553716, [3, 2, 2, 2, 2]], [1368118542, [3, 3, 3, 3]], [80830933, [4, 3, 3, 3]], [1448222429, [3, 2, 2, 2]], [956718567, [3, 3, 3, 3, 3]], [1203861977, [3, 3, 3, 3]],
    [415173285, [3, 3, 3, 3]], [1709033589, [2, 2, 2]], [497187133, [5, 4, 4]], [1561144332, [6, 4]], [1070412270, [5, 5, 5]], [458352737, [2, 2, 1, 1]]] as const) assert.deepEqual(rows(seed), want, String(seed));
  assert.deepEqual(openings(new MeshKit(), house(2092950117), 2026)[4].floors.flat(), []); // against 4085
  assert.equal((todayOutlines()[8074] as { cleared?: boolean }).cleared, true);
});
test('the houses between two streets have the storeys of each', () => {
  const upper = aguiarHouses(house(358488148)); // 7224: four storeys to the lower street
  assert.deepEqual([upper.floor, upper.floors], [56.25, 4]);
  const side = openings(new MeshKit(), house(315684189), 2026)[2]; // 6483: three of its four storeys stand over the upper street
  assert.deepEqual(side.floors.map((f) => f.length), [2, 2, 2]);
  assert.equal(ROOF_DETAILS[1674155433].dormers, undefined); // 4206 draws its dormer with the roof
});
test('roofs with a lower part follow the laser survey', () => {
  const at = (h: House, x: number, z: number) => {
    const inside = (ring: readonly (readonly number[])[]) => ring.reduce((c, a, i) => { const b = ring.at(i - 1)!; return (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !c : c; }, false);
    const part = h.front!.profile!.parts!.find((p) => inside(p.ring))!;
    return roofHeight(part.planes!, part.ring[0], [x, z]);
  };
  for (const [fix, seed, points] of [
    [aguiarHouses, 1368118542, [[-215.5, 109.5, 69.1], [-210.5, 112.5, 66.4], [-219.5, 109.5, 66.6]]],
    [aguiarHouses, 458352737, [[-182.5, 38.5, 66], [-178.5, 41.5, 66.9]]],
    [aguiarHouses, 1674155433, [[-199.5, 92.5, 57.3], [-202.5, 90.5, 66]]],
    [lowerMiddles, 2106338657, [[-324.5, -58.5, 36.5], [-318.5, -60.5, 33.3], [-319.5, -51.5, 34.7]]],
    [lowerMiddles, 748124351, [[-378.5, 62.4, 32.8], [-373.5, 61.5, 32.1], [-378.5, 64.5, 32.6]]],
  ] as const) for (const [x, z, y] of points) assert.ok(Math.abs(at(fix(house(seed)), x, z) - y) < 0.35, `${seed} ${x} ${z}: ${at(fix(house(seed)), x, z)}`);
});
