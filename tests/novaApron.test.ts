import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { facade } from '../lib/town/monuments/modernParts.ts';
import { RISE, novaApron, outline, stepsDown } from '../lib/town/monuments/novaApron.ts';

// The steps before the New Cathedral: sites/coimbra-timeline/dossiers/era-details-1873.md, ticket 445
const TOP = 1.72, slope = (u: number, d: number) => 0.3 + 0.03 * u - 0.002 * d;
test('the flight runs into the slope: about twelve steps in the west, ten in the middle, seven in the east', () => {
  const shown = (side: (k: number) => [number, number]) => { let k = 0; while (k < 15 && slope(...side(k)) < TOP - k * RISE) k++; return k; };
  const west = shown((k) => outline(k)[4]), middle = shown((k) => [0, outline(k)[2][1]]), east = shown((k) => outline(k)[0]);
  assert.ok(west >= 11 && west <= 13 && middle >= 9 && middle <= 11 && east >= 6 && east <= 8, `${west} ${middle} ${east}`);
});
test('no gap is left between the foot and the land, and nothing stands over the platform', () => {
  for (const land of [slope, () => 0, (u: number) => -0.4 + 0.02 * u]) for (const detail of [0, 1] as const) {
    const kit = new MeshKit(); novaApron(facade(kit, 0, 0, 0, 1), land, TOP, detail); const p = kit.finish().get('paving')!.getAttribute('position'), n = stepsDown(land, TOP); let low = 9;
    for (let i = 0; i < p.count; i++) { assert.ok(p.getY(i) <= TOP + 1e-4); low = Math.min(low, p.getY(i)); }
    for (const [u, d] of outline(n)) assert.ok(low < land(u, d) - 0.3, `${low}`);
  }
});
