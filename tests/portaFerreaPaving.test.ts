import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Street } from '../lib/town/city.ts';
import { LAMPS, SEAL, largaLamps, largaWall, portaFerreaLamps, portaFerreaPaving } from '../lib/town/monuments/portaFerreaPaving.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { buildWay } from '../lib/town/ways.ts';

// The mosaic before Porta Férrea and the empty ground by Rua Larga: sites/coimbra-timeline/dossiers/year-1960/rua-larga.md.
const ways = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[], of = (id: string) => ways.find((w) => w.id === id)!;
const made = (detail: Detail, year: number) => { const kit = new MeshKit(); portaFerreaPaving(kit, () => 90, detail, year); return new Map(kit.finish()); };
const inside = (ring: readonly (readonly number[])[], x: number, z: number) => ring.reduce((on, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return (b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a ? !on : on; }, false);

test('the mosaic lies within the square, in colours of the palette, and lighter from afar', () => {
  const ring = of('largo-da-porta-ferrea').line, count: number[] = [];
  for (const detail of [0, 1, 2] as const) {
    let n = 0;
    for (const [name, g] of made(detail, 2026)) { assert.ok(name in PALETTE, name); const p = g.getAttribute('position'); n += p.count; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); assert.ok(Number.isFinite(p.getY(i))); assert.ok(x > 6.5 && x < 73 && z > 114 && z < 164.2, `${name} ${x} ${z}`); } }
    count.push(n);
  }
  assert.ok(count[0] > 4 * count[1] && count[1] > count[2], String(count)); assert.ok(count[0] < 60000, String(count));
  assert.ok(inside(ring, ...SEAL.middle)); for (const [x, z] of LAMPS) assert.ok(inside(ring, x, z));
});
test('no dark course runs over the carriageway or through the seal', () => {
  const g = made(0, 1960).get('settsDark')!, p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); assert.ok(!(x > 17.5 && x < 60 && z > 135 && z < 149.5), `${x} ${z}`); }
});
test('asphalt in 1960 and setts today; the lamps of Rua Larga and the wall of the empty ground only then', () => {
  assert.equal(pavingOf(of('largo-da-porta-ferrea'), 1960).way, 'asphalt'); assert.equal(pavingOf(of('largo-da-porta-ferrea'), 2026).way, 'setts'); assert.equal(pavingOf(of('rua-larga'), 1960).way, 'asphalt');
  for (const [year, some] of [[1960, true], [2026, false]] as const) { const kit = new MeshKit(); largaWall(kit, () => 90, year); largaLamps(kit, () => 90, 0, year); assert.equal(new Map(kit.finish()).size > 0, some); }
});
test('the four lamps of the square stand from the 1950s to this day: two glasses each on an arch, 12.5 m high', () => {
  for (const year of [1934, 1960, 2026]) for (const detail of [0, 1] as const) {
    const kit = new MeshKit(); portaFerreaLamps(kit, () => 90, detail, year); const g = new Map(kit.finish()); if (year === 1934) { assert.equal(g.size, 0); continue; }
    let high = -Infinity; for (const [name, q] of g) { assert.ok(name in PALETTE, name); const p = q.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getZ(i))); high = Math.max(high, p.getY(i)); } }
    assert.ok(Math.abs(high - 102.6) < 0.05, `${high}`);
    // the tops of the glass: two round places beside each post and none over it
    const p = g.get('white')!.getAttribute('position'), [x, z] = LAMPS[0], side = new Set<number>(); for (let i = 0; i < p.count; i++) if (p.getY(i) > 101.5 && Math.hypot(p.getX(i) - x, p.getZ(i) - z) < 2) side.add(Math.sign(p.getX(i) - x));
    assert.deepEqual([...side].sort(), [-1, 1]);
  }
});
test('the ways are built with it in every detail', () => {
  for (const detail of [0, 1, 2] as const) for (const id of ['largo-da-porta-ferrea', 'rua-larga']) { const kit = new MeshKit(); buildWay(kit, of(id), () => 90, detail, 1960, ways.filter((w) => w.from <= 1960 && (w.to ?? 9999) > 1960)); assert.ok(new Map(kit.finish()).size > 1); }
});
