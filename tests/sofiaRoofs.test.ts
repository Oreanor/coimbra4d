import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House } from '../lib/town/city.ts';
import { sofiaPlot } from '../lib/town/sofiaRoofs.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

const town: { houses: House[] } = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const house = (seed: number) => town.houses.find((h) => h.seed === seed)!;
/** Highest point of the finished house so far back from the street, near the middle of its front. */
function height(seed: number, back: number, along = 0.62) {
  const h = house(seed), kit = new MeshKit(), [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, u = l * along, p = [a[0] + x * u + z * back, a[1] + z * u - x * back];
  buildHouse(kit, h, 2026, 0);
  let top = -Infinity;
  for (const g of kit.finish().values()) {
    const v = g.getAttribute('position'), index = g.getIndex(), n = index ? index.count : v.count, at = (i: number) => (index ? index.getX(i) : i);
    for (let i = 0; i < n; i += 3) {
      const [q, r, s] = [at(i), at(i + 1), at(i + 2)].map((k) => [v.getX(k), v.getZ(k), v.getY(k)]);
      const d = (r[1] - s[1]) * (q[0] - s[0]) + (s[0] - r[0]) * (q[1] - s[1]);
      if (Math.abs(d) < 1e-9) continue;
      const e = ((r[1] - s[1]) * (p[0] - s[0]) + (s[0] - r[0]) * (p[1] - s[1])) / d, f = ((s[1] - q[1]) * (p[0] - s[0]) + (q[0] - s[0]) * (p[1] - s[1])) / d;
      if (e >= 0 && f >= 0 && e + f <= 1) top = Math.max(top, e * q[2] + f * r[2] + (1 - e - f) * s[2]);
    }
  }
  return top;
}
const near = (got: number, want: number, off = 0.4) => assert.ok(Math.abs(got - want) <= off, `${got} against ${want}`);

test('Sofia 1726 has a terrace behind its parapet before the roof begins', () => {
  near(height(832764554, 0.2), 37.65, 0.2); near(height(832764554, 1.4), 36.65, 0.2);
  near(height(832764554, 2.9), 39.9); near(height(832764554, 10.5, 0.3), 43.3);
});

test('Sofia 2828 has a top storey set back from the street and from the yard', () => {
  near(height(289573950, 1), 35.8); near(height(289573950, 9.8), 41); near(height(289573950, 18.7), 35.9);
});

test('Sofia 3671 and 1726 have no windows inside the ranges at their backs', () => {
  const h = sofiaPlot(house(1466468885)), l = Math.hypot(-402.5 + 409.8, -377.4 + 388.3);
  for (const o of openings(new MeshKit(), house(1466468885), 2026)[2].floors.flat()) assert.ok(o.u - o.half + l / 2 >= 10.8);
  assert.equal(h.adjoining![0].edge, 2);
  assert.deepEqual(sofiaPlot(house(832764554)).adjoining!.map((e) => e.edge), [2, 3]);
});
