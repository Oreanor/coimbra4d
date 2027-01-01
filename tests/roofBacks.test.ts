// What let the eye into the roofs of 54 houses (ticket 488): slopes cut wrongly on a crooked plot and dormers standing over a hip.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

type P = [number, number];
const area = (r: readonly P[]) => Math.abs(r.reduce((s, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * z; }, 0) / 2);
/** Seen from above, the area of all that is tiled. */
function tiled(h: House, year: number) {
  const kit = new MeshKit(); buildHouse(kit, h, year, 2, () => h.floor); let sum = 0;
  for (const [name, g] of kit.finish()) if (/^(tile|red)/.test(name)) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) { const [a, b, c] = [0, 1, 2].map((j): P => [p.getX(i + j), p.getZ(i + j)]); const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]); if (up > 0) sum += area([a, b, c]); }
  }
  return sum;
}

test('a roof over a plot with a yard cut into it covers the plot and not the yard', () => {
  // the outline of house 1636870988, in metres from the middle of its front
  const outline: P[] = [[-4.55, -0.25], [4.55, 0.25], [5.95, -18.95], [2.25, -18.95], [1.85, -15.25], [0.45, -15.25], [0.45, -11.65], [-4.15, -12.05]];
  const h = { at: [0, 0], turn: 183.1, w: 9.11, d: 19.25, floors: 2, seed: 1636870988, kind: 'house', outline, built: 1902, floor: 0, foot: -.5, joined: [false, false] } as unknown as House;
  const got = tiled(h, 1934), plot = area(outline);
  assert.ok(got > plot * .97 && got < plot * 1.06, `${got.toFixed(1)} m² of tiles over ${plot.toFixed(1)} m²`);
});
