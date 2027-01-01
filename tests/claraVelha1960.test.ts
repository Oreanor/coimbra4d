import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { FIELD, WATER, claraCuts, claraPoint } from '../lib/town/monuments/claraVelha1960.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Santa Clara-a-Velha in 1960, half in the earth (ticket 1196, dossiers/santa-clara-velha-ruin.md): photograph makers-169, cards delcampe-2630805782 and 2523500537.
const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'santa-clara-velha')!;
const land = (x: number, z: number) => FIELD + 0.01 * x + 0.004 * z; // a field that is not quite level
type P = readonly [number, number, number];
const built = (detail: Detail, year = 1960) => { const kit = new MeshKit(), out: { m: string; t: P[] }[] = []; MONUMENTS[it.kind](kit, it, land, detail, year); for (const [m, g] of kit.finish()) { assert.ok(m in PALETTE, m); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) out.push({ m, t: [0, 1, 2].map((k): P => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]) }); } return out; };
/** The highest point of the model over a place. */
const over = (all: ReturnType<typeof built>, x: number, z: number, top = 99) => { let y = -99; for (const { t: [a, b, c] } of all) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue; const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue; const h = u * a[1] + v * b[1] + (1 - u - v) * c[1]; if (h < top) y = Math.max(y, h); } return y; };

test('the water of the ditch is lower than the field', () => {
  assert.ok(WATER < FIELD - 0.2); for (const d of [0, 1, 2] as const) { const w = built(d).filter((q) => q.m === 'water').flatMap((q) => q.t); assert.ok(w.length && w.every(([x, y]) => y < land(x, -20) - 0.2), `${d}`); }
});
test('the bank stands over the field all along the cut in the relief, and goes down into it behind', () => {
  const ring = claraCuts[0].ring, edge = 19.2; assert.ok(ring.some(([a, b]) => { const [u, v] = claraPoint(edge, -51); return Math.hypot(a - u, b - v) < 1e-6; }));
  for (const d of [0, 1, 2] as const) { const all = built(d); for (const x of [15, 16, 17.5]) { const h = over(all, x, -51, 5.6) - land(x, -51); assert.ok(h > 0.05 && h < 0.6, `${d}, east end ${x}: ${h}`); } for (let z = -50; z < -5; z += 0.7) { for (const x of [edge - 0.2, edge, edge + 0.25]) { const h = over(all, x, z, 5.6) - land(x, z); assert.ok(h > 0.05 && h < 0.6, `${d}, ${x}, ${z}: ${h}`); } const far = all.filter((q) => q.m === 'lawn').flatMap((q) => q.t).filter(([x]) => x > 20.2); assert.ok(far.length && far.every(([x, y, w]) => y < land(x, w))); } }
});
test('the broken arch of the choir stands behind the church, open to the east, higher than the chapels beside it', () => {
  for (const d of [0, 1, 2] as const) { const all = built(d), top = over(all, 0.8, -52); assert.ok(top > 11.4 && top < 12.6, `${d}: ${top}`);
    for (const x of [7, -7]) { const h = over(all, x, -53); assert.ok(Math.abs(h - 7.44) < 0.1, `${d}: ${h}`); }
    // nothing closes the opening: no face across the axis between the two planes of the arch
    for (const { t } of all) { const z = t.map((p) => p[2]), y = t.map((p) => p[1]), x = t.map((p) => p[0]); if (Math.max(...z) < -50.9 && Math.min(...z) > -53.2 && Math.max(...y) > 8 && Math.min(...y) < 9.8) assert.ok(Math.min(...x) > 0.05 || Math.max(...x) < -0.05); } }
});
test('by the round light the torn buttress has left rubble that stands out of the wall', () => {
  const r = built(0).filter((q) => q.m === 'rough').flatMap((q) => q.t).filter(([x, y, z]) => x > 9.7 && x < 10.6 && y > 7.5 && y < 13 && z < -24.75 + 6 && z > -24.75 - 6); assert.ok(r.length > 200, `${r.length}`); assert.ok(Math.max(...r.map((p) => p[0])) - 9.62 > 0.3);
});
