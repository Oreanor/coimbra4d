import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { storeys476 } from '../lib/town/storeys476.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { holes } from './solid.ts';

const houses = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];
/** Rows of the first wall of this length, m: the street side comes before the yard. */
const rows = (seed: number, l: number) => {
  const found = openings(new MeshKit(), houses.find((h) => h.seed === seed)!, 2026).filter((w) => Math.abs(w.l - l) < 0.02 && w.floors.flat().length);
  assert.ok(found.length, `${seed} ${l}`);
  return found[0].floors;
};

test('four fronts have the storeys and openings of the street views', () => {
  for (const [seed, l, want] of [[860266228, 20.68, [7]], [860266228, 19.86, [7, 9, 9]], [2051843127, 12.33, [4, 4]], [1761332492, 8.85, [3, 3]], [423154749, 9.67, [3]]] as const)
    assert.deepEqual(rows(seed, l).map((f) => f.length), want, `${seed} ${l}`);
});
test('the blue house keeps a door in every second bay on Montarroio', () => {
  assert.deepEqual(rows(860266228, 19.86)[0].map((o) => o.pane), ['door', 'casement', 'door', 'casement', 'door', 'casement', 'door']);
});
test('Montarroio 24 keeps its measured roof under the recorded front, closed at every detail', () => {
  const h = houses.find((h) => h.seed === 423154749)!, [part] = storeys476(h).front!.profile!.parts!;
  assert.deepEqual(part.planes, h.lidar!.compound!.slopes);
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), all: number[] = []; buildHouse(kit, h, 2026, detail);
    for (const a of kit.parts.values()) for (let i = 0; i < a.length; i += 6) all.push(a[i] - h.at[0], a[i + 1] - h.floor, a[i + 2] - h.at[1]);
    for (const dir of [[0, 1, .001], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [1, .5, 1], [-1, .5, 1], [1, .5, -1], [-1, .5, -1]]) {
      const open = holes(all, dir, .1); // on a 20 cm grid one column falls on the edge of the door frame, which stands 1 cm off the wall
      assert.ok(open < .004, `detail ${detail} from ${dir}: ${open.toFixed(4)}`);
    }
  }
});
