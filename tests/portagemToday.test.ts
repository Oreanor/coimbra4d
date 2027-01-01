import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import standing from '../data/street-lamps.json' with { type: 'json' };
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, P, Town } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { LAWNS, POSTS, ROSES, STRELITZIAS, TREES } from '../lib/town/monuments/portagemToday.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';

// The garden of the Largo da Portagem today: sites/coimbra-timeline/dossiers/era-details-2026.md
const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const it = (read('monuments') as Monument[]).find((m) => m.id === 'portagem-garden-2018')!, greens = read('greens') as { id: string; at: P[] }[];
const inside = (ring: readonly P[], [x, z]: P) => ring.reduce((odd, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a ? !odd : odd; }, false);
const area = (ring: readonly P[]) => ring.reduce((s, [x, z], i) => { const [u, w] = ring[(i + 1) % ring.length]; return s + x * w - u * z; }, 0) / 2;

test('three lawns round the statue, all turned the same way, apart from its bed and from each other', () => {
  assert.equal(LAWNS.length, 3);
  for (const [i, ring] of LAWNS.entries()) {
    assert.ok(area(ring) > 90 && area(ring) < 220, `${i}: ${area(ring).toFixed(0)} m²`);
    for (const [x, z] of ring) { assert.ok(Math.hypot(x + 325.5, z - 197.4) > 7.5, `${x}, ${z}`); for (const [j, other] of LAWNS.entries()) if (i !== j) assert.ok(!inside(other, [x, z])); }
  }
});

test('the shrubs grow in the grass, the trees in their hedges, posts and lamps stand beside', () => {
  for (const p of [...STRELITZIAS, ...ROSES]) assert.equal(LAWNS.filter((r) => inside(r, p)).length, 1, String(p));
  const planted = greens.find((g) => g.id === 'portagem-trees-2018')!.at; assert.equal(planted.length, TREES.length);
  for (const [i, [x, z]] of TREES.entries()) assert.ok(Math.hypot(planted[i][0] - x, planted[i][1] - z) < 0.1);
  for (const p of [...POSTS.flatMap((q) => q.line), ...standing.lamps.filter((l) => l.mount === 'three').map((l): P => [l.at[0], l.at[1]])]) assert.ok(!LAWNS.some((r) => inside(r, p)), String(p));
});

test('nothing of the garden stands in a house', () => {
  const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()), solids = new Solids(town);
  for (const [x, z] of [...LAWNS.flat(), ...TREES, ...POSTS.flatMap((q) => q.line)]) for (const h of [25, 27, 30]) assert.equal(solids.met(x, z, h), undefined, `${x}, ${z}`);
});

test('the garden keeps to its outline and to few triangles, in known materials', () => {
  const count = [0, 1, 2].map((detail) => {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, { ...it, floor: 0 }, () => 0, detail as Detail, 2026);
    const all = kit.finish(); let n = 0;
    for (const [name, g] of all) {
      assert.ok(name in PALETTE, name); g.computeBoundingBox(); const b = g.boundingBox!;
      assert.ok(Math.abs(b.min.x) < 24 && Math.abs(b.max.x) < 26.5 && b.min.z > -32 && b.max.z < 27, `${name} ${JSON.stringify(b)}`); assert.ok(b.min.y > -0.6 && b.max.y < 3.2, `${name} ${b.min.y} ${b.max.y}`);
      n += (g.getIndex()?.count ?? g.getAttribute('position').count) / 3;
    }
    return n;
  });
  assert.ok(count[0] < 30000 && count[1] < 5000 && count[2] < 1200, count.join(' ')); console.log(count.join(' '));
});
