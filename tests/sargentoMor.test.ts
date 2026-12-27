import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { isNumberEight } from '../lib/town/sargentoMor.ts';

const read = (id: string) => (JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town).houses;
function drawn(h: House, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), out: { matter: string; tri: THREE.Triangle }[] = []; buildHouse(kit, h, year, detail);
  for (const [matter, g] of kit.finish()) { const v = g.getAttribute('position'), index = g.getIndex(); for (let k = 0, m = index ? index.count : v.count; k < m; k += 3) { const t = new THREE.Triangle(); t.setFromAttributeAndIndices(v, ...[0, 1, 2].map((j) => index ? index.getX(k + j) : k + j) as [number, number, number]); out.push({ matter, tri: t }); } }
  return out;
}

test('Rua do Sargento-Mor 8 finds its one house in every year from the 1870s, and none before', () => {
  for (const [id, year] of [['y1873', 1873], ['y1934', 1934], ['today', 2026]] as const) assert.equal(read(id).filter((h) => isNumberEight(h, year)).length, 1, String(year));
  for (const [id, year] of [['y1660', 1660], ['y1777', 1777]] as const) assert.equal(read(id).filter((h) => isNumberEight(h, year)).length, 0, String(year));
});

test('Rua do Sargento-Mor 8: white with wine-red frames today only, a long balcony of iron, all of it whole and not dear', () => {
  for (const [id, year] of [['y1873', 1873], ['y1934', 1934], ['today', 2026]] as const) {
    const h = read(id).find((it) => isNumberEight(it, year))!;
    for (const detail of [0, 1, 2] as const) {
      const all = drawn(h, year, detail); assert.ok(all.length > 10 && all.length < [6000, 400, 60][detail], `${year}, detail ${detail}: ${all.length} triangles`);
      for (const { matter, tri } of all) { assert.ok(PALETTE[matter], matter); assert.ok([tri.a, tri.b, tri.c].every((p) => Number.isFinite(p.x + p.y + p.z))); }
      if (detail) continue;
      const area = (m: string) => all.filter((t) => t.matter === m).reduce((s, t) => s + t.tri.getArea(), 0);
      assert.equal(area('wine') > 3, year === 2026, `${year}: ${area('wine').toFixed(1)} m2 of wine red`); assert.ok(area('iron') > 1, `${year}: no rail`);
      // (glassCandle: a pane with a candle behind it) panes lie behind the wall and stand clear of floor and eaves
      const a = h.turn * Math.PI / 180, before = (p: THREE.Vector3) => (p.x - h.at[0]) * Math.sin(a) - (p.z - h.at[1]) * Math.cos(a), front = all.filter((t) => t.matter.startsWith('glass') && Math.abs(before(t.tri.a)) < 0.3);
      assert.ok(front.length >= 14, `${year}: ${front.length} pieces of glass in the front`); assert.ok(front.every((t) => before(t.tri.a) < -0.05), `${year}: a pane before the wall`);
      const high = Math.max(...front.flatMap((t) => [t.tri.a.y, t.tri.b.y, t.tri.c.y])) - h.floor; assert.ok(high > 11 && high < 11.8, `${year}: the highest pane at ${high.toFixed(2)} m`);
    }
  }
});
