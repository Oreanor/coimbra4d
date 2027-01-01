import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Monument, P, Street } from '../lib/town/city.ts';
import { MeshKit } from '../lib/town/build.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { streetGrade } from '../lib/town/streetGrade.ts';
import { pathOf } from '../lib/town/walls.ts';
import { HALL_NORTH, MAIO_SQUARE_KINDS } from '../lib/town/monuments/maioSquare.ts';
import { tramsIn } from '../lib/town/monuments/tram1960.ts';
import { inRing } from '../src/geometry/planar.ts';

const streets = JSON.parse(readFileSync('data/streets.json', 'utf8')) as Street[], street = (id: string) => streets.find((s) => s.id === id)!;
const monuments = JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[];

test('the kerb round the town hall leaves the cars of line 1 room, and the roadway comes up to it', () => {
  const tracks = ['praca-8-de-maio', 'rua-olimpio-nicolau-rui-fernandes'].flatMap((id) => tramsIn(street(id), 1960)).map((s) => pathOf([...s.line] as P[]));
  for (const p of HALL_NORTH) assert.ok(Math.min(...tracks.map((t) => t.nearest(p).away)) > 1.5, `${p}`);
  const road = street('rua-olimpio-nicolau-rui-fernandes-1960'); assert.equal(pavingOf(road, 1960).way, 'asphalt');
  // a hand's breadth outside the kerb is roadway all along the wall
  for (let i = 3; i + 1 < HALL_NORTH.length; i++) { const [a, b] = [HALL_NORTH[i], HALL_NORTH[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q: P = [(a[0] + b[0]) / 2 + (b[1] - a[1]) / l * 0.2, (a[1] + b[1]) / 2 - (b[0] - a[0]) / l * 0.2]; assert.ok(inRing(q[0], q[1], road.line), `${q}`); }
});

test('the pavement goes round the corner about 1960 only', () => {
  const it = monuments.find((m) => m.id === 'praca-8-de-maio-parted')!, north = (year: number) => { const kit = new MeshKit(); MAIO_SQUARE_KINDS.gardenMaio(kit, it, () => 0, 0, year); let z = 0; for (const g of kit.finish().values()) { g.computeBoundingBox(); z = Math.min(z, g.boundingBox!.min.z); } return z + it.at[1]; };
  assert.ok(north(1934) > -257.6); assert.ok(Math.abs(north(1960) + 270.5) < 0.2);
});

test('the main street keeps its height when its roadway is narrowed', () => {
  const s = street('rua-visconde-da-luz'), hill = (x: number, z: number) => 30 + 0.4 * (x + 285) + 0.05 * z, at = (year: number) => streetGrade(s, hill, s.width / 2 - pavingOf(s, year).side!);
  assert.ok(pavingOf(s, 1960).side! > pavingOf(s, 1934).side! + 1);
  for (const d of [30, 70, 110]) assert.ok(Math.abs(at(1960)(d, 0) - at(1934)(d, 0)) < 0.01);
});
