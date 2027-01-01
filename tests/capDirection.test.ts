import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildHouse } from '../lib/town/houses.ts';
import { compoundFaces } from '../lib/town/roofPlanes.ts';
import type { CompoundRoof, P } from '../lib/town/city.ts';
import { unpack } from '../lib/town/unpack.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const area = (ring: P[]) => Math.abs(ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

test('a part set into a roof is cut out of it whichever way round its plan is given', () => {
  const plot: P[] = [[0, 0], [0, 10], [10, 10], [10, 0]], well: P[] = [[3, 3], [3, 7], [6, 7], [6, 3]];
  for (const ring of [well, [...well].reverse()]) {
    const model: CompoundRoof = { slopes: [[0, 0, 5]], groups: [[0]], caps: [{ ring, plane: [0, 0, 4], sunken: true }] };
    const faces = compoundFaces(plot, model), on = (y: number) => faces.filter((f) => f.plane[2] === y).reduce((s, f) => s + area(f.outline), 0);
    assert.ok(Math.abs(on(5) - 88) < 1e-6 && Math.abs(on(4) - 12) < 1e-6, `${on(5)} m² of roof, ${on(4)} m² of floor`);
  }
});

test('the terrace of no 6691, Rua Fernandes Tomás, lies open to the sky', async () => {
  const town = await unpack(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))), house = town.houses.find((h) => h.seed === 1771565878)!;
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, house, 2026, detail);
    const deck = kit['parts'].get('white')!; let lid = 0;
    // level pieces at the height of the parapet: a rim, not a lid
    for (let i = 0; i < deck.length; i += 18) { const y = [1, 7, 13].map((k) => deck[i + k]); if (y.every((v) => Math.abs(v - 45.4) < 0.01)) lid += area([[deck[i], deck[i + 2]], [deck[i + 6], deck[i + 8]], [deck[i + 12], deck[i + 14]]]); }
    assert.ok(lid > 1 && lid < 9, `${lid.toFixed(1)} m² at the height of the parapet, detail ${detail}`);
  }
});
