import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const houses = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];

const walls = openings(new MeshKit(), houses.find((h) => h.seed === 2095244356)!, 2026);
/** Rows of the wall with this length, m; the lengths tell the pieces of the building apart. */
const wall = (l: number) => { const found = walls.filter((w) => Math.abs(w.l - l) < 0.02 && w.floors.length > 0); assert.equal(found.length, 1, String(l)); return found[0].floors; };

test('Rua da Sofia 87 has five bays, a long balcony with three doors and three openings in the attic', () => {
  const [left, middle, right] = [3, 7.45, 2.01].map((l) => l === 2.01 ? wall(l) : walls.filter((w) => Math.abs(w.l - l) < 0.02).map((w) => w.floors).find((f) => f.flat().length)!);
  assert.deepEqual([0, 1, 2, 3].map((i) => [left, middle, right].map((f) => f[i].length)), [[1, 3, 1], [1, 3, 1], [1, 3, 1], [0, 3, 0]]);
  assert.ok(middle[2].every((o) => o.y1 - o.y0 > 2.2)); // doors to the balcony
});
test('the wall shared with No. 2945 stays blind', () => assert.deepEqual(wall(6.54).flat(), []));
