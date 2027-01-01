import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { ribelaRoof, ribelaRoofSeeds } from '../lib/town/ribelaRoofs.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import type { House, P } from '../lib/town/city.ts';

const town: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const roofed = ribelaRoofSeeds.map(seed => ribelaRoof(town.find(h => h.seed === seed)!));
/** Height of the measured roof over a point of the plan. */
const over = (h: House, p: P) => {
  const { compound, parts } = h.lidar!;
  if (compound) return roofHeight(compound.slopes, h.outline![0], p, compound.groups);
  // A corner of the outline belongs to the part that has it for a corner too.
  const part = parts!.find(w => w.ring.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < .05)) ?? parts!.find(w => w.edges[0] === 0)!;
  return part.planes ? roofHeight(part.planes, part.ring[0], p, part.groups) : part.ridge;
};

test('every measured roof still belongs to its house', () => {
  assert.ok(roofed.length >= 38);
  for (const h of roofed) assert.ok(h.lidar?.compound || h.lidar?.parts, `${h.seed}`);
});
test('the slopes stay between the street and the highest ridge', () => {
  for (const h of roofed) for (const [a, b] of h.outline!) { const y = over(h, [a, b]); assert.ok(y > h.floor + 2 && y < h.lidar!.ridge + 3, `${h.seed}: ${y.toFixed(1)}`); }
});
test('the wall on the street goes up to its eaves', () => {
  for (const h of roofed) if (h.lidar!.compound) {
    const [a, b] = h.outline!, heights = [.2, .35, .5, .65, .8].map(t => over(h, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])).sort((p, q) => p - q);
    assert.ok(Math.abs(heights[2] - h.lidar!.eaves) < 2, `${h.seed}: ${heights[2].toFixed(1)} / ${h.lidar!.eaves}`);
  }
});
