import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { SQUARE_1960, OLIVAIS_POLE } from '../cities/coimbra/lamps.ts';
import { LAMP as ARCOS_LAMP } from '../lib/town/monuments/arcosSquare.ts';
import { lightsFor, type Mount } from '../lib/town/lamps.ts';
import { poleHeight, tallHeight, twinHeight } from '../lib/town/lampFixtures.ts';
import { lantern } from '../lib/town/lanterns.ts';
import { MeshKit } from '../lib/town/build.ts';
import { clearOf, tramWires, ON_PAVEMENT } from '../lib/town/monuments/tramWires.ts';
import { ARCOS_HEAD, CELAS_MASTS, QUAY_HEADS, tramsIn } from '../lib/town/monuments/tram1960.ts';
import { STEP_LAMPS, coimbraA } from '../lib/town/monuments/coimbraA.ts';
import { onMap } from '../lib/town/monuments/stationQuay.ts';
import type { Monument, Street, Town } from '../lib/town/city.ts';

// The lamps outside the old town in 1960, from photographs of 1937-1969 (sites/coimbra-timeline/dossiers/year-1960/photos.md).
// The streets and monuments of a year as the data have them: the slice itself may be older than these lamps, or not built at all.
const read = <T>(name: string): T[] => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const inYear = (year: number) => { const lives = (m: { from?: number; to?: number }) => (m.from ?? 0) <= year && (m.to ?? 9999) > year;
  return { year, houses: [], walls: [], streets: read<Street & { from?: number; to?: number }>('streets').filter(lives), monuments: read<Monument>('monuments').filter(lives) } as unknown as Town; };
const town = inYear(1960), flat = () => 0;
const lights = lightsFor(town, flat), of = (mount: Mount) => lights.filter((l) => l.mount === mount);

test('each place with a lamp on a photograph has its light: station, quay, square, Celas, Arcos, Olivais', () => {
  const near = (x: number, z: number, r = 0.01) => lights.some((l) => Math.hypot(l.x - x, l.z - z) < r);
  for (const [x, z] of STEP_LAMPS.at) assert.ok(near(...onMap([x, z])), 'station');
  for (const [x, z] of QUAY_HEADS) assert.ok(near(x, z), `quay ${x}`);
  assert.equal(of('twin').length, SQUARE_1960.twin.length); assert.equal(of('tall').length, SQUARE_1960.tall.length + 1); assert.ok(near(...ARCOS_LAMP), 'the island by the arches');
  for (const [x, z] of CELAS_MASTS) assert.ok(near(x, z, 0.7), 'Celas');
  assert.ok(near(...ARCOS_HEAD)); assert.ok(near(OLIVAIS_POLE.x, OLIVAIS_POLE.z, 1.1)); assert.equal(of('pole').length, 1);
  assert.equal(lightsFor(inYear(1934), flat).filter((l) => l.mount === 'twin' || l.mount === 'tall' || l.mount === 'pole').length, 0);
});

test('no lamp post stands on a track', () => {
  const clear = clearOf(town.streets, 1960);
  for (const [x, z] of [...SQUARE_1960.twin, ...SQUARE_1960.tall, ARCOS_LAMP]) assert.ok(clear(x, z), `${x} ${z}`);
});

test('by the station three masts of the quay hold a lamp to either hand, those by the houses one each', () => {
  const section = tramsIn(town.streets.find((s) => s.id === 'avenida-emidio-navarro-oeste-1954')!, 1960)[0];
  const arms = section.posts!.map((p) => section.heads!.filter((h) => Math.hypot(h[0] - p[0], h[1] - p[1]) < 4).length);
  assert.equal(arms.filter((n) => n === 2).length, 3); assert.ok(arms.filter((n) => n === 1).length >= 3);
});

test('the two posts before the station stand beside its steps, the white one with a lamp to either hand', () => {
  const section = tramsIn(town.streets.find((s) => s.id === 'largo-das-ameias')!, 1960)[0], [river, white] = section.posts!.slice(-2);
  assert.deepEqual(section.pale, [white]); assert.equal(section.heads!.filter((h) => Math.hypot(h[0] - white[0], h[1] - white[1]) < 4).length, 2);
  const corners = [[-8, 8.9], [8, 8.9]].map(([x, z]) => onMap([x, z])), long = Math.hypot(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]);
  for (const p of [river, white]) { const along = ((p[0] - corners[0][0]) * (corners[1][0] - corners[0][0]) + (p[1] - corners[0][1]) * (corners[1][1] - corners[0][1])) / long; assert.ok(along < -1 || along > long + 1, `${p}: ${along}`); }
});

test('a hand-set post of Cruz de Celas reaches over its track', () => {
  const south = tramsIn(town.streets.find((s) => s.id === 'largo-da-cruz-de-celas')!, 1960)[1], kit = new MeshKit();
  tramWires(kit, { ...south, bare: true }, flat, null, 0);
  const p = kit.finish().get(south.paint!)!.getAttribute('position'); let far = 0;
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - ON_PAVEMENT - 6.05) < 0.25) far = Math.max(far, Math.min(...CELAS_MASTS.map(([x, z]) => Math.hypot(p.getX(i) - x, p.getZ(i) - z))));
  assert.ok(far > 2.5 && far < 4, String(far));
});

test('the posts of the 1950s reach the ground and are as tall as on the photographs', () => {
  for (const [mount, high, top] of [['tall', tallHeight, 4.69], ['twin', twinHeight, 3.97], ['pole', poleHeight, 12.2]] as const) {
    const { body } = lantern(mount); body.computeBoundingBox(); const { min, max } = body.boundingBox!; body.dispose();
    assert.ok(min.y < -high - 0.2, mount); assert.ok(Math.abs(max.y + high - top) < 0.05, `${mount} ${max.y + high}`);
  }
});

test('the lamps on the steps of Estação Nova stand till about 1965', () => {
  const it = { id: 'station', kind: 'station', at: [0, 0], floor: 21 } as unknown as Monument;
  const globes = (year: number) => { const kit = new MeshKit(); coimbraA(kit, it, () => -2, 0, year); const p = kit.finish().get('white')!.getAttribute('position'); let n = 0; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - STEP_LAMPS.globes) < 0.3 && p.getZ(i) > 7) n++; return n; };
  assert.ok(globes(1934) > 100 && globes(1960) === globes(1934)); assert.equal(globes(2026), 0);
});
