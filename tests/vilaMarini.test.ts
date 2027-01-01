import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { isVilaMarini } from '../lib/town/vilaMarini.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import type { House } from '../lib/town/city.ts';

const read = (dir: string) => (JSON.parse(gunzipSync(readFileSync(new URL(`../public/${dir}/town.json.gz`, import.meta.url))).toString()).houses as House[]).find((h) => h.seed === 667148572)!;
const at = (s: number, t: number, y: number) => new Vector3(1377 + s * .955 + t * .2966, y, 812 + s * .2966 - t * .955);

test('Vila Marini has the roof, the terrace and the stair of the laser in 1934 and 2026', () => {
  for (const [dir, year] of [['y1934', 1934], ['today', 2026]] as const) for (const detail of [0, 1, 2] as const) {
    const h = read(dir); assert.ok(isVilaMarini(h, year), dir); assert.deepEqual(openings(new MeshKit(), h, year), []);
    const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => 35);
    const meshes = [...kit.finish()].map(([name, g]) => { assert.ok(g.getAttribute('position').array.every(Number.isFinite), name); const m = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })); m.name = name; return m; });
    const down = (s: number, t: number) => new Raycaster(at(s, t, 60), new Vector3(0, -1, 0)).intersectObjects(meshes, false)[0]?.point.y;
    for (const [s, t, y] of [[13.1, 5.3, 50.1], [2, 8, 47.6], [6, 14, 44.7], [18, -6, 36.5], [18, -4.4, 38.5]] as const) assert.ok(Math.abs(down(s, t) - y) < .35, `${year} ${detail} ${s} ${t} ${down(s, t)}`);
    // glass, not wall, in a window of the front
    const glass = new Raycaster(at(18.25, -8, 42.2), new Vector3(.2966, 0, -.955)).intersectObjects(meshes, false)[0]; assert.equal(glass.object.name, 'glass', `${year} ${detail}`);
  }
});

test('one walks through the garden, not through the stair or the fountain', () => {
  const h = read('today'), solids = new Solids({ houses: [h], monuments: [], walls: [], year: 2026 }), stop = (s: number, t: number, y: number) => { const p = at(s, t, 0); return solids.blocked(toLngLat(p.x, p.z), y, () => y); };
  assert.ok(stop(17.5, -3, 36.5)); assert.ok(stop(13.1, -24.1, 34.6)); assert.ok(!stop(13.1, -30, 34.6)); assert.ok(!stop(13.1, -37.9, 34));
});
