import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

// Ticket 1251, Bairro Sousa Pinto 33 and 35: tall doors with a light over the leaves, cellar vents under high windows.
const FLOOR = 50, house = (front: object) => ({ at: [0, 0], turn: 180, w: 9, d: 8, floor: FLOOR, foot: FLOOR, floors: 2, seed: 1251, kind: 'house', built: 1900,
  outline: [[-4.5, 0], [4.5, 0], [4.5, -8], [-4.5, -8]], joined: [true, true], land: [0, 0, 0, 0],
  front: { from: 2026, wall: 'white', band: 'limeSand', shop: 'timber', ground: 'dww', rows: ['www'], storeyWeights: [1, 1], entryHeights: { 1: 3.6, 2: 3.6, 3: 3.6 }, groundSill: 1.9,
    profile: { eaves: FLOOR + 9, ridge: FLOOR + 11 }, ...front } }) as unknown as House;
/** Heights of one material on the street front between two points along it. */
const heights = (front: object, name: string, from: number, to: number) => {
  const kit = new MeshKit(), ys: number[] = []; buildHouse(kit, house(front), 2026, 0);
  const at = kit.finish().get(name)?.getAttribute('position');
  for (let i = 0; i < (at?.count ?? 0); i++) if (at!.getZ(i) > -.3 && at!.getX(i) > from && at!.getX(i) < to && at!.getY(i) < FLOOR + 4) ys.push(at!.getY(i) - FLOOR);
  return ys;
};

test('the light over a tall door begins where its leaves end', () => {
  assert.ok(Math.abs(Math.min(...heights({}, 'glass', -4.4, -1.6)) - 2.12) < .02);
  assert.ok(Math.abs(Math.min(...heights({ entryLeaves: { 1: 2.9 } }, 'glass', -4.4, -1.6)) - 2.9) < .02);
  // Wrought scrolls fill that light and nothing below it.
  const scrolls = heights({ entryLeaves: { 1: 2.9 }, wroughtLights: [1] }, 'jamb', -4.4, -1.6);
  assert.ok(scrolls.length > 0 && Math.min(...scrolls) > 2.85 && Math.max(...scrolls) < 3.6);
});

test('cellar vents stand under windows with a high measured sill', () => {
  const low = (front: object) => heights(front, 'iron', -1.4, 4.4).filter(y => y < 1);
  assert.equal(low({}).length, 0);
  assert.ok(low({ vents: [0, 1, 1] }).length > 0);
  assert.equal(low({ vents: [0, 1, 1], groundSill: .9 }).length, 0);
});

test('the doors of a side lane keep their heads in one line only where the record says so (no. 6712)', () => {
  const row = JSON.parse(readFileSync(new URL('../data/republica-2026.json', import.meta.url), 'utf8')).find((r: { no: number }) => r.no === 6712);
  assert.equal(row.front.levelHeads, true);
  const { no: _, ...record } = row;
  // How high the door of its second wall goes, on the lane that climbs a little along it.
  const top = (front: object) => openings(new MeshKit(), { at: [441.6, 242.2], turn: 280.6, w: 9.77, d: 4.72, foot: 83, kind: 'house', built: 1987, joined: [false, false],
    open: [1, 2, 3, 4], land: [-.5, .1, .2, -.1, -.4], ...record, front: { ...row.front, from: 2026, ...front } } as unknown as House, 2026)[1].floors[0].find(o => o.pane === 'door')!.y1;
  assert.ok(top({}) > top({ levelHeads: undefined }) + .1);
  // Doors on the pavement alone, as 150 other houses have them, change nothing.
  assert.equal(top({ levelHeads: undefined }), top({ levelHeads: undefined, pavementDoors: undefined }));
});
