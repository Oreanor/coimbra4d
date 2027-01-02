import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { inCut } from '../lib/town/groundCut.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { AT, eastAt, FLIGHTS, FLOOR, FRONT, montarroioStepsCuts, PLATES, placeOf, RANGE, rowAt, STREET, treadsOf, TURN, westAt, YARD } from '../lib/town/monuments/montarroioStepsPlan.ts';
import { montarroioGround } from '../scripts/town/montarroioGround.mjs';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
type Set = Monument & { floor: number };
const steps = all.find((m) => m.kind === 'montarroioSteps') as Set, fountain = all.find((m) => m.id === 'fonte-nova-steps') as Set;
const solids = new Solids({ year: 2026, houses: [], walls: [], monuments: [steps, fountain] });
const floor = (x: number, z: number, land = 31) => solids.raisedFloor(...placeOf(x, z), land)!;

test('the stairs stand in the frame of the fountain, whose court lies at the height of the laser', () => {
  for (const m of [steps, fountain]) { assert.deepEqual([...m.at], [...AT]); assert.equal(m.turn, TURN); assert.equal(m.floor, FLOOR); }
  assert.equal(floor(0, 2), FLOOR);
});

test('one goes down either stair from the street above to the street below without a jump', () => {
  // along the middle of every flight and landing; the laser of 2024 at the turns
  const west = [[-5.2, -6], [-2, -6], [-2, -3.6], [-3, -3], [-11, -3], [-11, 2], [-22, 2.3]], east = [[11, -6], [3.2, -6], [3.2, -3], [11.6, -3], [11.6, 2.8], [18, 2.8]];
  for (const [way, n] of [[west, 50], [east, 50]] as const) for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]]; let was = floor(a[0], a[1]);
    for (let k = 1; k <= n * 4; k++) { const t = k / n / 4, y = floor(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); assert.ok(Math.abs(y - was) < 0.26, `${a} to ${b} at ${t}: ${was} to ${y}`); was = y; }
  }
  for (const [x, z, y] of [[-10, -6, 33.4], [-2, -3.6, 32.1], [-6.3, -3, 30.8], [-11, -3, 29.35], [-11, 2, 28.1], [-16.5, 2, 26.3], [7.3, -3, 30.8], [11.5, -3, 29.35], [11, 2, 28.1], [18, 3, 26.1], [11, -6, 35]]) assert.ok(Math.abs(floor(x, z) - y) < 0.15, `${x}, ${z}`);
});

test('rails and walls stop one who walks over the court, the steps and the court are free', () => {
  const blocked = (x: number, z: number, eye: number) => solids.blocked(toLngLat(...placeOf(x, z)), eye, () => 20);
  for (const [x, z] of [[-6.2, -1.15], [7.3, -1.15], [-11, 3.65], [11, 3.65]]) assert.ok(blocked(x, z, floor(x, z - 0.6) + 1.7), `rail ${x}, ${z}`);
  for (const x of [-7, 5.5]) assert.ok(blocked(x, -1.3, FLOOR + 1.7), 'the wall behind the court');
  for (const [x, z] of [[-6.5, 1.5], [6.5, 1.5], [6, 4.5], [-7, 5], [-11, -3], [-11, 2], [11.6, -3], [11, 2.2], [-6.3, -3], [0, -4]]) assert.ok(!blocked(x, z, floor(x, z) + 1.7), `free ${x}, ${z}`);
});

test('the land is left out under it, and outside meets both streets', () => {
  const out = (x: number, z: number) => montarroioStepsCuts.some((c) => inCut(c, ...placeOf(x, z), 30, 2026));
  for (let x = -24; x < 21; x += 0.5) for (let z = STREET + 0.1; z < FRONT - 0.1; z += 0.4) if (x > westAt(z) + 0.1 && x < eastAt(z) - 0.1) assert.ok(out(x, z), `${x}, ${z}`);
  for (let x = -23; x < 21; x += 0.5) for (const z of [4, 5, 6.7]) assert.ok(out(x, z), `${x}, ${z}`);
  assert.ok(out(0, 7.1) && !out(0, 8.4) && !out(0, -8)); assert.ok(!montarroioStepsCuts.some((c) => inCut(c, ...placeOf(0, 0), 30, 1960)));
  // points of the relief by the two streets and the laser there
  for (const [x, z, y] of [[-189.5, -280.7, 24.9], [-182.2, -280.7, 25.4], [-182.2, -302.6, 34.3]]) assert.ok(Math.abs(montarroioGround(x, z, NaN) - y) < 1.3, `${x}, ${z}: ${montarroioGround(x, z, NaN)}`);
});

test('the pavement goes on to the street, before the stairs and along the long range, as high as the laser has it', () => {
  const street = (JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as { id: string; width: number; line: [number, number][] }[]).find((s) => s.id === 'rua-olimpio-nicolau-rui-fernandes')!;
  const away = (x: number, z: number) => Math.min(...street.line.slice(1).map((b, i) => { const a = street.line[i], u = b[0] - a[0], v = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t); }));
  const cut = (x: number, z: number) => montarroioStepsCuts.some((c) => inCut(c, x, z, 25, 2026)), at = (x: number, z: number) => solids.raisedFloor(x, z, 25);
  // it ends under the footway, and no land is left out beyond the roadway's edge
  for (let x = -262; x <= -208.4; x += 2) { const r = rowAt(RANGE, x); assert.ok(away(x, r[2]) > 4.7 && away(x, r[2]) < 5.5, `${x}: ${away(x, r[2])}`); assert.ok(!cut(x, r[2] + 1)); if (x > -262) for (const t of [0.05, 0.5, 0.95]) assert.ok(cut(x, r[1] + (r[2] - r[1]) * t), `${x}, ${t}`); }
  for (let x = -23.9; x <= 21; x += 1) { const r = rowAt(YARD, x), [e, s] = placeOf(x, r[2]); assert.ok(away(e, s) > 4.7 && away(e, s) < 5.5, `${x}: ${away(e, s)}`); assert.ok(!cut(...placeOf(x, r[2] + 1))); assert.ok(cut(...placeOf(x, (r[1] + r[2]) / 2)), `${x}`); }
  // the laser of 2024, half a metre from the wall and halfway
  for (const [x, z, y] of [[-254, -288.4, 22.93], [-234, -288.4, 23.03], [-218, -288.4, 23.73], [-246, -283.7, 23.06], [-226, -285.6, 23.41], [-206.7, -286.5, 24.1], [-197, -285.9, 24.4], [-178, -284.3, 25.2]]) assert.ok(Math.abs(at(x, z)! - y) < 0.3, `${x}, ${z}: ${at(x, z)}`);
});

test('every flight has steps one can climb, known materials and a share of triangles for each distance', () => {
  for (const f of FLIGHTS) { const rise = Math.abs(f.from - f.to) / f.n, run = Math.abs(f.b - f.a) / (f.n - 1); assert.ok(rise > 0.12 && rise < 0.19 && run > 0.2 && run < 0.4, `${f.a}: ${rise}, ${run}`); assert.equal(treadsOf(f).length, f.n - 1); }
  assert.ok(PLATES.every(({ box: [x0, z0, x1, z1] }) => x1 > x0 && z1 > z0));
  for (const [detail, most] of [[0, 30000], [1, 2500], [2, 500]] as const) {
    const kit = new MeshKit(); MONUMENTS[steps.kind](kit, steps, () => 0, detail, 2026); let n = 0;
    for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); const p = g.getAttribute('position'); n += p.count / 3; for (const v of p.array) assert.ok(Number.isFinite(v)); }
    assert.ok(n > 100 && n <= most, `${detail}: ${n}`);
  }
});
