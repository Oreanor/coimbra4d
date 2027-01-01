import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import type { House, Monument, P, Town } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { footOf } from '../scripts/town/widths.mjs';
import { inRing } from '../src/geometry/planar.ts';

// Benches, boxes, stalls and strips of paving keep only their own ground free. look.snug works with an outline alone (scripts/town/plots.mjs): without one the whole box of `size` is kept free, and in the
// trial build of 1 January 2027 the strip of Avenida Navarro and the benches of Praça da República so drove out 154 houses.
const SMALL = ['praca-da-republica-booth', 'ferreira-borges-benches', 'praca-da-republica-benches', 'parque-braga-red-benches', 'post-box-almedina', 'post-boxes-arco-da-traicao', 'avenida-navarro-2025', 'praca-da-republica-2026', 'republica-stop-north', 'republica-stop-theatre', 'santa-cruz-stalls-1873', 'largo-da-feira-stalls-1873'];
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as (Monument & { outline?: P[] })[], of = (id: string) => all.find((m) => m.id === id)!;
const away = ([x, z]: P, ring: P[]) => Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z); }));

test('each has an outline, and what is drawn lies in it', () => {
  for (const id of SMALL) {
    const m = of(id), ring = m.outline!; assert.ok(ring?.length > 2 && m.look?.snug, id); const kit = new MeshKit(); MONUMENTS[m.kind](kit, m, () => 0, 0, Math.max(m.from ?? 0, 1873));
    for (const g of kit.finish().values()) { g.applyMatrix4(frameOf(m.at, m.turn ?? 0, 0)); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const q: P = [p.getX(i), p.getZ(i)]; assert.ok(inRing(...q, ring) || away(q, ring) < 0.35, `${id} ${q}`); } }
  }
});
for (const [file, year] of [['today', 2026], ['y1873', 1873]] as const) test(`no house of ${year} stands on them`, () => {
  const town = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${file}/town.json.gz`, import.meta.url))).toString()) as Town, hit: string[] = [];
  for (const id of SMALL) { const m = of(id); if ((m.from ?? 0) > year || (m.to ?? 9999) <= year) continue; const ring = m.outline!; for (const h of town.houses as House[]) { const foot = footOf(h) as P[]; if (foot.some((p) => inRing(...p, ring)) || ring.some((p) => inRing(...p, foot))) hit.push(`${id}: ${h.at}`); } }
  assert.deepEqual(hit, []);
});
test('where trees stand on them, the ground is said to be paved: else tests/settled.test.ts takes them for trees in a building', () => {
  const greens = (JSON.parse(readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')) as { id: string; at?: P[]; from?: number; to?: number }[]).filter((g) => g.at);
  for (const id of [...SMALL, 'praca-da-republica-island']) { const m = of(id), year = m.from ?? 0, under = greens.filter((g) => (g.from ?? 0) < (m.to ?? 9999) && (g.to ?? 9999) > year).flatMap((g) => g.at!.filter((p) => inRing(...p, m.outline!))); assert.ok(!under.length || (m as { paving?: unknown }).paving, `${id}: ${under.length} trees`); }
});
