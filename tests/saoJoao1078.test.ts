import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { House, P } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { tramSections } from '../lib/town/monuments/tram.ts';
import { tramWires } from '../lib/town/monuments/tramWires.ts';
import { pathOf } from '../lib/town/walls.ts';
import { saoJoao1078Seeds } from '../lib/town/saoJoao1078.ts';
import { middle } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// Rua de São João in 1934 against the photograph of 1933-37 (alta-46), its camera worked out in ticket 1048.
type Gone = { id: string; floors: number; kind: House['kind']; outline: P[] };
const gone = (JSON.parse(readFileSync('data/gone-houses.json', 'utf8')) as Gone[]).filter((g) => /^sao-joao-g-(south|long)$/.test(g.id));
/** A house of the list as scripts/town/plots.mjs puts it on the ground. */
const stand = ({ floors, kind, outline }: Gone): House => {
  const [a, b] = outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: Math.atan2(nx, -nz) * 180 / Math.PI, w, d: Math.max(...outline.map((p) => (a[0] - p[0]) * nx + (a[1] - p[1]) * nz)), floor: 91.5, foot: 90.7, floors, seed: outlineSeed(middle(outline) as [number, number]), kind, outline } as House;
};
const of = (id: string) => stand(gone.find((g) => g.id === `sao-joao-g-${id}`)!);
/** Where a place falls on a print 2231 px wide. */
const seen = (x: number, y: number, z: number) => { const [a, b] = [x - 73.5, z - 47.8], deep = -(a * 0.3256 + b * 0.9455); return [1161 + 2414 * (a * 0.9455 - b * 0.3256) / deep, 1097 - 2414 * (y - 93.1) / deep]; };

test('both houses of the photograph are in the list, with the openings it shows', () => {
  assert.deepEqual([of('south').seed, of('long').seed].sort(), [...saoJoao1078Seeds].sort());
  const row = (h: House) => openings(new MeshKit(), h, 1934).find((w) => w.k === 0)!.floors.map((f) => f.length);
  assert.deepEqual(row(of('south')), [2, 2, 2, 2, 2]);
  assert.deepEqual(row(of('long')), [6, 6, 6, 6]);
});

test('the corner and the end of the corner house fall where the photograph has them', () => {
  const [[x0, z0], [x1, z1]] = of('south').outline!;
  assert.ok(Math.abs(seen(x1, 90.75, z1)[0] - 1905) < 15, `${seen(x1, 90.75, z1)}`);
  assert.ok(Math.abs(seen(x0, 90.75, z0)[0] - 1695) < 15, `${seen(x0, 90.75, z0)}`);
});

test('the long balcony goes round the corner and the walls end at the eaves', () => {
  for (const detail of [0, 1, 2] as const) {
    const h = of('south'), [, [cx, cz]] = h.outline!, kit = new MeshKit(); buildHouse(kit, h, 1934, detail);
    let past = false, top = -Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; assert.ok(Number.isFinite(x + y + z)); top = Math.max(top, y); if (y > 101.8 && y < 103.2 && z > cz + 0.4 && x > cx - 1 && x < cx + 1) past = true; } }
    assert.ok(top > 110 && top < 114, `${detail}: ${top}`); if (detail < 2) assert.ok(past, `${detail}`);
  }
});

test('one post stands by the steps of the church and none in the foreground', () => {
  const way = { id: 'rua-de-sao-joao-velha' } as Parameters<typeof tramSections>[0];
  const posts: P[] = [];
  for (const section of tramSections(way)) {
    const kit = { material: '', beam() {}, loft(ring: { x: number; y: number; z: number }[]) { if (ring[0].y < -0.3) posts.push([ring.reduce((n, p) => n + p.x, 0) / ring.length, ring.reduce((n, p) => n + p.z, 0) / ring.length]); } } as unknown as MeshKit;
    tramWires(kit, section, () => 0, { path: pathOf(section.line), kerb: 2.6, half: 2.75, fronts: true }, 1);
  }
  const near = posts.filter(([x, z]) => Math.hypot(x - 69.4, z - 28.2) < 14);
  assert.equal(near.length, 1, JSON.stringify(near)); assert.ok(Math.hypot(near[0][0] - 59.8, near[0][1] - 23.9) < 0.1);
  assert.ok(Math.abs(seen(near[0][0], 90.6, near[0][1])[0] - 704) < 15, `${seen(near[0][0], 90.6, near[0][1])}`);
});
