import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { SQUARE_1960 } from '../cities/coimbra/lamps.ts';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { ISLAND, PAVED } from '../lib/town/monuments/republicaIsland.ts';
import { REPUBLICA_MAST, tramsIn } from '../lib/town/monuments/tram1960.ts';
import { pathOf } from '../lib/town/walls.ts';

// The sandy middle of the Praça da República: sites/coimbra-timeline/dossiers/year-1960/republica.md
type Lives = { from?: number; to?: number };
const read = <T>(name: string): (T & Lives)[] => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')), stands = (m: Lives, y: number) => (m.from ?? 0) <= y && (m.to ?? 9999) > y;
const streets = read<Street>('streets'), it = read<Monument>('monuments').find((m) => m.id === 'praca-da-republica-island')!;
const inside = (ring: readonly P[], [x, z]: P) => ring.reduce((odd, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a ? !odd : odd; }, false);
const walk = (ring: readonly P[]) => ring.flatMap(([a, b], i): P[] => { const [c, d] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(c - a, d - b)); return Array.from({ length: n }, (_, k) => [a + (c - a) * k / n, b + (d - b) * k / n]); });

for (const year of [1934, 1960]) test(`the trams of ${year} go round the sand, not over it`, () => {
  const tracks = streets.filter((s) => stands(s, year) && /republica|bandeira|herculano|azevedo|garrett|valadim/.test(s.id)).flatMap((s) => tramsIn(s, year).map((t) => pathOf([...t.line] as P[])));
  assert.ok(tracks.length > 4);
  for (const p of walk(ISLAND)) { const off = Math.min(...tracks.map((t) => t.nearest(p).away)); assert.ok(off > 1.45, `${p.map((v) => v.toFixed(1))}: ${off.toFixed(2)} m`); }
  for (const [kerb, , side] of PAVED) for (const p of walk(kerb).slice(0, -1)) { const off = Math.min(...tracks.map((t) => t.nearest(p).away)); if (pathOf(kerb).nearest(p).away < 0.01) assert.ok(off > 1.4, `pavement ${side} ${p.map((v) => v.toFixed(1))}: ${off.toFixed(2)} m`); }
  for (const t of tracks) for (let s = 0; s < t.length; s += 2) assert.ok(!inside(ISLAND, [t.spot(s).x, t.spot(s).z]));
});

test('the lamps of the middle and the mast at its corner stand on the sand, and no lamp where the photograph of 1962 has none', () => {
  const out = SQUARE_1960.twin.filter((p) => !inside(ISLAND, [...p] as P)); assert.deepEqual(out, []); assert.ok(inside(ISLAND, REPUBLICA_MAST));
  // commons-134: from (543.2, -64.4), 46 degrees wide about 20 degrees east of north; nothing but the mast before the houses over the way
  const seen = ([x, z]: readonly [number, number]) => { const turn = Math.atan2(x - 543.2, -64.4 - z) * 180 / Math.PI; return turn > -3 && turn < 43 && z > -90; };
  assert.deepEqual([...SQUARE_1960.twin, ...SQUARE_1960.tall].filter(seen), []); assert.ok(seen(REPUBLICA_MAST));
});

test('the setts of the square reach under every pavement, and the pavements the walls', () => {
  const square = streets.find((s) => s.id === 'praca-da-republica')!.line as P[], rings = PAVED.map(([kerb, back]) => [...kerb, ...back]);
  // towards the houses the edge of the setts is hidden by a pavement
  for (const p of walk(square)) if ((p[1] < -91.5 && p[0] > 470) || (p[1] > 0.95 && p[0] < 499) || (p[1] > 2.2 && p[0] > 523 && p[0] < 555)) assert.ok(rings.some((r) => inside(r, p)), `bare edge ${p.map((v) => v.toFixed(1))}`);
  for (const [kerb] of PAVED) for (const p of kerb.slice(1, -1)) assert.ok(inside(square, p), `kerb off the setts ${p}`);
  for (const [kerb, back] of PAVED) for (const p of kerb.slice(2, -2)) { const wide = pathOf(back).nearest(p).away; assert.ok(wide > 2.3 && wide < 6.5, `${p}: ${wide.toFixed(1)} m wide`); }
});

test('sand within a kerb of stone, flat on flat land, few triangles', () => {
  const count = [0, 1, 2].map((detail) => {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail as Detail, 1960); const all = kit.finish(); assert.deepEqual([...all.keys()].sort(), ['kerb', 'marble', 'sand']);
    const p = all.get('sand')!.getAttribute('position'); let low = 9, high = -9, area = 0;
    for (let i = 0; i < p.count; i++) { low = Math.min(low, p.getY(i)); high = Math.max(high, p.getY(i)); }
    const ix = all.get('sand')!.getIndex(), n = (ix?.count ?? p.count) / 3, at = (k: number) => ix ? ix.getX(k) : k;
    for (let k = 0; k < n; k++) { const [a, b, c] = [0, 1, 2].map((j) => at(k * 3 + j)); area += Math.abs((p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)) - (p.getX(c) - p.getX(a)) * (p.getZ(b) - p.getZ(a))) / 2; }
    assert.ok(high - low < 0.02 && low > 0.05 && high < [0.3, 0.5, 1][detail], `${detail}: ${low} ${high}`); assert.ok(area > 4300 && area < 4900, `${area} m²`);
    return [...all.values()].reduce((s, g) => s + (g.getIndex()?.count ?? g.getAttribute('position').count) / 3, 0);
  });
  assert.ok(count[0] < 2900 && count[1] < 1100 && count[2] < 500, count.join(' '));
});
