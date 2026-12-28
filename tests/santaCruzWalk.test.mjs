import test from 'node:test';
import assert from 'node:assert/strict';
import { santaCruzStations } from '../scripts/town/santaCruzWalk.mjs';

test('the last metre stations survive clipping at the south and west edges of Santa Cruz', () => {
  const stations = santaCruzStations([
    { id: 'rua-do-corpo-de-deus', kind: 'lane', width: 4, line: [[-205.1,-169.9],[-218.3,-157.1]] },
    { id: 'travessa-da-rua-nova', kind: 'lane', width: 3, line: [[-320,-283],[-335.1,-267.5]] },
  ]);
  assert.equal(stations.length, 27);
  for (const [x,z] of [[-216.911,-158.447],[-324.805,-278.068],[-325.491,-277.364]]) {
    assert.equal(stations.filter(p => Math.hypot(p.x - x, p.z - z) < .001).length, 1);
  }
  assert.ok(stations.every(p => p.x >= -326 && p.z <= -158 && p.radius === 2.5));
});
