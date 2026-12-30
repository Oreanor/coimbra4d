import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, Town } from '../lib/town/city.ts';
import { isAdro14, isOchre } from '../lib/town/besideCasaMedieval.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';

const read = (id: string) => (JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town).houses;
const YEARS = [['y1777', 1777], ['y1873', 1873], ['y1934', 1934], ['today', 2026]] as const;
type Piece = { matter: string; tri: THREE.Triangle };
function drawn(h: House, year: number, detail: 0 | 1 | 2): Piece[] {
  const kit = new MeshKit(), out: Piece[] = []; buildHouse(kit, h, year, detail);
  for (const [matter, g] of kit.finish()) { const v = g.getAttribute('position'), index = g.getIndex(); for (let k = 0, m = index ? index.count : v.count; k < m; k += 3) { const t = new THREE.Triangle(); t.setFromAttributeAndIndices(v, ...[0, 1, 2].map((j) => index ? index.getX(k + j) : k + j) as [number, number, number]); out.push({ matter, tri: t }); } }
  return out;
}
/** How far a corner stands before the house's front, m. */
const before = (h: House) => { const a = h.turn * Math.PI / 180; return (p: THREE.Vector3) => (p.x - h.at[0]) * Math.sin(a) - (p.z - h.at[1]) * Math.cos(a); };

test('Adro de Cima 14: the attic rises to the shared wall without a reverse pitch', () => {
  const h = read('today').find(it => it.seed === 998603892);
  assert.ok(h);
  // The custom facade (including the attic) is drawn at details 0 and 1.
  for (const detail of [0, 1] as const) {
    const roof = drawn(h, 2026, detail).filter(({ matter }) => matter === 'tile')
      .flatMap(({ tri }) => [tri.a, tri.b, tri.c]).filter(p => p.y > 33.4);
    assert.ok(roof.some(p => p.y < 33.8) && roof.some(p => p.y > 35.25));
    for (const p of roof) {
      const depth = -before(h)(p);
      assert.ok(Math.abs(p.y - (33.15 + .368 * depth)) < .1);
    }
  }
});

test('the houses beside the Casa Medieval are each found once, and not before the 1870s', () => {
  for (const [id, year] of YEARS) {
    const all = read(id), ochre = all.filter((h) => isOchre(h, year)).length, white = all.filter((h) => isAdro14(h, year)).length;
    assert.equal(ochre, year < 1800 ? 0 : 1, `${year}: ochre`);
    // (the white one stood in the 1870s too by the plan of that time; the town of 1873 may not have it yet)
    if (year > 1900) assert.equal(white, 1, `${year}: white`); else assert.ok(white <= (year < 1800 ? 0 : 1), `${year}: white`);
  }
});

test('the houses beside the Casa Medieval: whole, not dear, as many windows and floors as on the photographs', () => {
  for (const [is, panes, high, wall] of [[isOchre, 3 + 2 + 2, [9.6, 10.4], 'ochre'], [isAdro14, 9, [9.7, 10.4], 'white']] as const) for (const [id, year] of YEARS) {
    const h = read(id).find((it) => is(it, year)); if (!h) continue;
    const front = before(h);
    for (const detail of [0, 1, 2] as const) {
      const all: Piece[] = drawn(h, year, detail); assert.ok(all.length > 10 && all.length < [6000, 400, 90][detail], `${year}, detail ${detail}: ${all.length} triangles`);
      for (const { matter, tri } of all) { assert.ok(PALETTE[matter], matter); assert.ok([tri.a, tri.b, tri.c].every((p) => Number.isFinite(p.x + p.y + p.z))); }
      if (detail) continue;
      // the glass of the upper floors: every opening has its own, behind the wall, under the eaves
      const glass: Piece[] = all.filter((t) => t.matter.startsWith('glass') && [t.tri.a, t.tri.b, t.tri.c].every((p) => Math.abs(front(p)) < 0.3) && Math.min(t.tri.a.y, t.tri.b.y, t.tri.c.y) > h.floor + 3.2);
      const a = h.turn * Math.PI / 180, along = (p: THREE.Vector3) => -(p.x - h.at[0]) * Math.cos(a) - (p.z - h.at[1]) * Math.sin(a);
      // (both halves of a pane, and the light over it, have one middle)
      const at: Set<string> = new Set(glass.map(({ tri: { a: p, b: q, c: r } }) => { const us = [p, q, r].map(along), top = Math.max(p.y, q.y, r.y) - h.floor; return `${((Math.min(...us) + Math.max(...us)) / 2).toFixed(1)} ${top < 6 ? 1 : top < 8.4 ? 2 : 3}`; }));
      assert.equal(at.size, panes, `${year}: panes at ${[...at].join(', ')}`); assert.ok(glass.every((t) => front(t.tri.a) < -0.05), `${year}: a pane before the wall`);
      const top = Math.max(...glass.flatMap((t) => [t.tri.a.y, t.tri.b.y, t.tri.c.y])) - h.floor; assert.ok(top > high[0] && top < high[1], `${year}: the highest pane at ${top.toFixed(2)} m`);
      if (year > 1990) assert.ok(all.filter((t) => t.matter === wall && Math.abs(front(t.tri.a)) < 0.02).reduce((s, t) => s + t.tri.getArea(), 0) > 30, `${year}: not ${wall}`);
      // the white house has a fifth storey, but it stands back, and is of after 1950
      const back: number = all.filter((t) => t.matter.startsWith('glass') && front(t.tri.a) < -0.8 && Math.min(t.tri.a.y, t.tri.b.y, t.tri.c.y) > h.floor + 11).length;
      if (is === isAdro14) assert.equal(back > 0, year >= 1950, `${year}: ${back} panes set back`);
    }
  }
});
