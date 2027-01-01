import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { seVelha1960Plot, seVelha1960Seeds } from '../lib/town/seVelha1960.ts';
import { velhaFootway } from '../lib/town/monuments/velhaTerrace.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The houses of today, without what the laser survey and the photographs of 2026 add: what the build of 1960 begins with.
const town = (JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as { houses: House[] }).houses
  .filter((h) => seVelha1960Seeds.includes(h.seed)).map((h) => ({ ...h, lidar: undefined, adjoining: undefined, ...(h.front?.from === 2026 ? { front: undefined } : {}) }));
const of = (seed: number) => town.find((h) => h.seed === seed)!;
const rows = (seed: number, edge: number) => openings(new MeshKit(), of(seed), 1960).find((s) => s.k === edge)!.floors;

test('every house of the square of the Old Cathedral is found', () => assert.deepEqual(town.map((h) => h.seed).sort(), [...seVelha1960Seeds].sort()));

test('the fronts to the square have the bays of the slide, the card and the inventory', () => {
  for (const [seed, edge, want] of [[2098528241, 0, [5, 5, 5]], [2098528241, 3, [3, 3, 3]], [215731754, 0, [4, 4, 4]], [2036896486, 0, [2, 2, 2, 2]], [1091680824, 0, [7, 7, 7]], [1094881539, 7, [3, 3, 3]],
    [1094881539, 6, [2, 2, 2]], [913364332, 0, [4, 4, 4]], [1114621251, 3, [2, 2, 2]], [897522796, 0, [3, 2, 2, 3]], [35725084, 1, [2, 2, 2]], [1461287261, 0, [3, 3]]] as const)
    assert.deepEqual(rows(seed, edge).map((r) => r.length), want, `${seed}, wall ${edge}`);
});

test('a long balcony is drawn once and stays within its wall', () => {
  for (const [seed, edge, floor, l] of [[2098528241, 0, 1, 15.7], [1091680824, 0, 1, 26], [1094881539, 7, 1, 9.64], [897522796, 0, 3, 9.34], [1461287261, 0, 1, 9]] as const) {
    const long = rows(seed, edge)[floor].filter((o) => o.rail);
    assert.equal(long.length, 1, String(seed)); assert.ok(long[0].rail![0] >= -l / 2 - 0.01 && long[0].rail![1] <= l / 2 + 0.01, String(seed));
  }
});

test('what the slide shows over the roofs: the tall blind gable behind no 4–8, the white stacks, the white no 33', () => {
  const mesh = (seed: number) => { const k = new MeshKit(), at: [string, number[]][] = []; buildHouse(k, of(seed), 1960, 1); for (const [name, p] of k.finish()) { const a = p.getAttribute('position'); for (let i = 0; i < a.count; i++) at.push([name, [a.getX(i), a.getY(i), a.getZ(i)]]); p.dispose(); } return at; };
  const top = (at: [string, number[]][], name: RegExp) => Math.max(...at.filter(([n]) => name.test(n)).map(([, p]) => p[1]));
  const gable = mesh(1528653774); assert.ok(Math.abs(top(gable, /^tile/) - 79.4) < 0.4, String(top(gable, /^tile/))); assert.deepEqual(rows(1528653774, 1).flat(), []);
  const roof = mesh(913364332).filter(([n, p]) => n.startsWith('tile') && p[1] < 76); assert.ok(Math.abs(top(roof, /^tile/) - 75.5) < 0.2); // (the laser's ridge; a tiled stack stands over it)
  const stacks = mesh(1094881539).filter(([n, p]) => n === 'white' && p[1] > 84.4); assert.ok(stacks.some(([, p]) => p[1] > 86.5) && stacks.some(([, p]) => p[1] < 84.6));
  assert.ok(!mesh(35725084).some(([n]) => n === 'yellow'));
});

test('the white parapet of the maternity stands over its cornice', () => {
  const white = (h: House, y: number) => { const k = new MeshKit(); buildHouse(k, h, 1960, 1); let n = 0; for (const [name, p] of k.finish()) { const a = p.getAttribute('position'); if (name === 'white') for (let i = 0; i < a.count; i++) if (Math.abs(a.getY(i) - y) < 0.02) n++; p.dispose(); } return n; };
  const h = of(1094881539), plot = seVelha1960Plot(h);
  assert.ok(white(h, 81.54) >= 16); // the coping along four walls
  assert.ok(Math.abs(h.floor + (h.land![0] as number) - plot.floor - (plot.land![0] as number)) < 1e-6); // the land stays where it was
  assert.equal(h.front, undefined);
});

test('the floors and thresholds stand on the laser survey of the square (second review of no 1181)', () => {
  const at = (seed: number, year: number) => { const s = openings(new MeshKit(), of(seed), year); return s; };
  const house = (seed: number) => seVelha1960Plot(of(seed));
  assert.ok(Math.abs(house(2098528241).floor! - 59) < 0.05, 'nos 4-8');
  // all five arches of nos 4-8 reach the floor
  assert.ok(rows(2098528241, 0)[0].every((o) => o.pane === 'door' && o.y0 < 0.3));
  // the thresholds of nos 9-12 go down with the street; nos 10 and 11 stand some 0.7 m under no 12
  const doors = rows(215731754, 0)[0].map((o) => o.y0); assert.ok(doors[0] < doors[1] && doors[1] <= doors[2] && doors[3] - doors[2] > 0.5, String(doors));
  // nos 16-20 towards Rua do Cabido: the same round-headed lights as the front, the lowest one tall
  const lane = at(1091680824, 1960).find((s) => s.k === 8)!.floors; assert.ok(lane.every((r) => r.length > 0) && lane[0][0].y1 - lane[0][0].y0 > 2.3 && lane.flat().every((o) => (o.rise ?? 0) > 0.4));
  // the terrace with its stair is of today only
  const stands = (year: number) => { const k = new MeshKit(); velhaFootway(k, () => 59.2, 'setts', year); const names = new Set<string>(); for (const [n, g] of k.finish()) { names.add(n); g.dispose(); } return names.has('iron'); };
  assert.ok(stands(2026) && !stands(1960));
});
