import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Town } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';

// Ticket 1143: lattices before the upper windows, about 1550 to the 18th century. Dossier: sites/coimbra-timeline/dossiers/era-details.md.
const read = (year: number) => { const file = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined; };
const upper = (h: House, year: number) => openings(new MeshKit(), h, year).filter((s) => s.face === 'front').flatMap((s) => s.floors.slice(1).flat()).filter((o) => o.y0 > 0.3);
const count = (year: number) => { let all = 0, lattices = 0, plain = 0; for (const h of read(year)!.houses) { const row = upper(h, year), n = row.filter((o) => o.pane === 'lattice').length; all += row.length; lattices += n; if (n && h.kind !== 'shop') plain++; } return { share: lattices / all, plain }; };

for (const [year, low, high] of [[1500, 0, 0], [1570, 0.05, 0.11], [1660, 0.1, 0.17], [1777, 0.12, 0.2]] as const) test(`lattices of ${year}`, { skip: !read(year) }, () => {
  const { share, plain } = count(year); assert.ok(share >= low && share <= high, `${(share * 100).toFixed(1)} % of the upper windows`);
  // not before the shops only: the windows with a panel under the sill had them too
  if (year === 1570 || year === 1660) assert.ok(plain > 20, `${plain} houses that are no shops`);
});
// Seed: windows with the stones and the wall they are in, as the inventory of 1947 has them (table.tsv, entries 45, 145, 174, 220, 228, 234, 247, 263).
const KEPT: Record<number, [windows: number, edge: number]> = { 1274129942: [2, 0], 1618333790: [1, 0], 1070902167: [1, 0], 714571435: [3, 1], 2140799849: [2, 0], 14668378: [2, 3], 91059411: [4, 0], 1165255383: [4, 0] };
test('the stones are at the windows the inventory names, each pair with a lattice', { skip: !read(1777) }, () => {
  for (const h of read(1777)!.houses) {
    const walls = openings(new MeshKit(), h, 1777).map((s) => [s.k, s.floors.flat().filter((o) => o.rests)] as const).filter(([, row]) => row.length), kept = KEPT[h.seed];
    if (!kept) { assert.ok(!walls.length, `${h.seed}: stones no source names`); continue; }
    assert.deepEqual(walls.map(([k, row]) => [row.length, k]), [kept], String(h.seed)); assert.ok(walls[0][1].every((o) => o.pane === 'lattice'));
  }
});
