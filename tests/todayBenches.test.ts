import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PLANKS, SLABS, SLATS } from '../lib/town/monuments/todayBenches.ts';

// Benches of today: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1306
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
/** Every corner of what is drawn, put back into the town. */
function points(id: string, detail: 0 | 1 | 2) {
  const it = all.find((m) => m.id === id)!, kit = new MeshKit(), a = (it.turn ?? 0) * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), out: [number, number, number][] = []; MONUMENTS[it.kind](kit, it, () => 0, detail, 2026);
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) out.push([it.at[0] + oz * p.getX(i) + ox * p.getZ(i), p.getY(i), it.at[1] - ox * p.getX(i) + oz * p.getZ(i)]); }
  return out;
}
for (const [id, seats, high, half, most] of [['ferreira-borges-benches', SLATS, 0.9, 1.1, 1500], ['praca-da-republica-benches', SLABS, 0.52, 1.1, 300], ['parque-braga-red-benches', PLANKS, 0.85, 1.1, 800]] as const)
  test(`${id}: each bench stands at its place, of its own size and turned to its front`, () => {
    for (const detail of [0, 1, 2] as const) {
      const p = points(id, detail); assert.ok(p.length / 3 < most, `${p.length / 3} triangles`); assert.ok(Math.abs(Math.max(...p.map((q) => q[1])) - high) < 0.05, String(Math.max(...p.map((q) => q[1]))));
      for (const [x, z, front] of seats) {
        const own = p.filter((q) => Math.hypot(q[0] - x, q[2] - z) < half + 0.1), f = front * Math.PI / 180, along = own.map((q) => (q[0] - x) * Math.cos(f) + (q[2] - z) * Math.sin(f)), deep = own.map((q) => (q[0] - x) * Math.sin(f) - (q[2] - z) * Math.cos(f));
        assert.ok(own.length > 30); assert.ok(Math.max(...along) > 0.93 && Math.max(...along) < 1.05 && Math.min(...along) < -0.93, `${Math.max(...along)}`); assert.ok(Math.max(...deep) < 0.35 && Math.min(...deep) > -0.45, `${Math.min(...deep)} ${Math.max(...deep)}`);
      }
      assert.ok(p.every((q) => seats.some(([x, z]) => Math.hypot(q[0] - x, q[2] - z) < half + 0.1)), 'nothing lies elsewhere');
    }
  });
test('the back of a slat bench rises behind the seat', () => {
  const p = points('ferreira-borges-benches', 0), [x, z, front] = SLATS[0], f = front * Math.PI / 180, top = p.filter((q) => Math.hypot(q[0] - x, q[2] - z) < 1.1 && q[1] > 0.85);
  assert.ok(top.length); for (const q of top) assert.ok((q[0] - x) * Math.sin(f) - (q[2] - z) * Math.cos(f) < -0.25);
});
