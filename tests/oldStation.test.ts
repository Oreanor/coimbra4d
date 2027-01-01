import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The old station, Coimbra-B (ticket 1114; sites/coimbra-timeline/dossiers/today/old-station/README.md).
const records: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const of = (id: string) => records.find((m) => m.id === id)!;
function build(year: number, detail: Detail) {
  const it = of(year < 1934 ? 'old-station-1864' : 'old-station'), kit = new MeshKit();
  MONUMENTS[it.kind](kit, it, () => -0.3, detail, year);
  return kit.finish();
}
type Kit = ReturnType<typeof build>;
function first(kit: Kit, from: Vector3, way: Vector3) {
  const ray = new Ray(from, way), [a, b, c, hit] = Array.from({ length: 4 }, () => new Vector3());
  let far = Infinity, matter = '';
  for (const [name, g] of kit) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) if (ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), false, hit)) { const d = hit.distanceTo(from); if (d < far) { far = d; matter = name; } } }
  return { far, matter };
}
const above = (kit: Kit, x: number, z: number) => { const { far, matter } = first(kit, new Vector3(x, 40, z), new Vector3(0, -1, 0)); return { y: 40 - far, matter }; };

test('one house follows the other on the same ground, with no year without one or with both', () => {
  const [then, now] = [of('old-station-1864'), of('old-station')];
  assert.deepEqual([then.from, then.to, now.from, now.to], [1864, 1934, 1934, undefined]);
  assert.deepEqual([then.at, then.turn, then.floor, then.site], [now.at, now.turn, now.floor, now.site]);
});
test('every distance is drawn of known matter and within its measure', () => {
  for (const year of [1873, 1934, 1960, 2026]) for (const detail of [0, 1, 2] as const) {
    let n = 0;
    for (const [name, g] of build(year, detail)) { const p = g.getAttribute('position'); assert.ok(PALETTE[name], name); assert.ok(p.array.every(Number.isFinite)); n += p.count / 3; }
    assert.ok(n <= [8000, 1600, 260][detail], `${year} ${detail}: ${n}`);
  }
});
test('the roof since 1934 is as high as the laser survey has it', () => {
  for (const detail of [0, 1, 2] as const) { const kit = build(2026, detail);
    // over the floor at 21.6: eaves 30.5, ridge 32.6; half way up the hips at the two ends 31
    for (const [x, z, y] of [[0, -4.3, 11.1], [12, -4.3, 11.1], [-12, 0, 8.95], [12, -8.5, 8.95], [0, -9.9, 8.95], [20.1, -4.3, 8.95]]) assert.ok(Math.abs(above(kit, x, z).y - y) < 0.3, `${detail}: ${x} ${z} ${above(kit, x, z).y}`);
    // the white roofs: 25.4 to the line, 26.0 to the town, 25.2 to 25.6 over the second platform and round the ends
    for (const [x, z, y] of [[0, 2.5, 3.9], [12, -11, 4.55], [-30, -5, 3.55], [60, -2.5, 3.6], [0, 15, 3.6], [0, 20, 3.9]]) assert.ok(Math.abs(above(kit, x, z).y - y) < 0.3, `${detail}: ${x} ${z} ${above(kit, x, z).y}`);
  }
});
test('eleven windows stand over the platform, the middle one round-topped, as in 1970', () => {
  const kit = build(1970, 0), seen: number[] = [], STEP = 0.05;
  // the glazing bars part a window in two: what lies nearer than half a metre is the same one
  let last = -Infinity;
  for (let x = -20; x <= 20; x += STEP) { if (first(kit, new Vector3(x, 6.05, 8), new Vector3(0, 0, -1)).matter !== 'glass') continue; if (x - last > 0.5) seen.push(x); last = x; }
  assert.equal(seen.length, 11, seen.join(' '));
  // over the spring of the arch the corners are wall, where the other windows still have glass
  const corner = (x: number) => first(kit, new Vector3(x, 7.05, 8), new Vector3(0, 0, -1)).matter;
  assert.notEqual(corner(0.42), 'glass'); assert.equal(corner((seen[6] ?? 0) + 0.9), 'glass');
});
test('the house of 1864 is low, with a block of two floors in its middle and a lean-to on the platform', () => {
  for (const detail of [0, 1, 2] as const) { const kit = build(1873, detail);
    assert.ok(Math.abs(above(kit, 0, -6.6).y - 10.2) < 0.5); assert.ok(above(kit, 14, -5.9).y < 6.5); assert.ok(above(kit, -17, -4).y < 6.5);
    const roof = above(kit, 10, -1); assert.equal(roof.matter, 'tile'); assert.ok(roof.y > 3 && roof.y < 4.1);
    assert.equal(above(kit, 30, -12).matter, 'iron');
  }
  assert.equal(above(build(1934, 0), 30, -12.9).matter, 'paving');
});
