import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import { cityIn, type Monument } from '../lib/town/city.ts';
import { FADO } from '../lib/town/monuments/almedinaFado.ts';
import { almedinaCuts, courtLevel, RAIL, TERRACE, terraceTop, toSquare } from '../lib/town/monuments/almedinaTerrace.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { squareFloors, squareLevel } from '../lib/town/almedinaSquare.ts';
import { YEARS } from '../lib/town/years.ts';

// "Almedina", the bronze of 2013 behind the Arco de Almedina, and the terrace it stands on (ticket 1371).
const all: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const figure = all.find((m) => m.id === 'almedina-fado')!, terrace = all.find((m) => m.id === 'almedina-terrace')!;
/** The relief of the model climbs by about 0.3 m a metre to the east here. */
const slope = (x: number) => 0.3 * (x - 1.4);
/** Every corner drawn, in the town's own metres and heights over the sea. */
function drawn(m: Monument, detail: Detail, ground = (x: number, _z: number) => slope(x)) {
  const kit = new MeshKit(), frame = frameOf(m.at, m.turn, m.floor!); MONUMENTS[m.kind](kit, m, ground, detail, 2026);
  return new Map([...kit.finish()].map(([matter, geom]) => { const p = geom.getAttribute('position'); return [matter, Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i).applyMatrix4(frame))]; }));
}
const whole = (parts: ReturnType<typeof drawn>) => [...parts.values()].flat();
const NECK = new Vector3(0, 0, 0).set(FADO.right, 0, -figure.size[1] / 2 + FADO.back).applyMatrix4(frameOf(figure.at, figure.turn, 0));

test('the bronze and its terrace are there from the year of the unveiling', () => {
  const city = { streets: [], quarters: [], walls: [], monuments: [figure, terrace] };
  for (const year of [2012, 2013, ...YEARS.map((y) => y.year)]) assert.equal(cityIn(city, year).monuments.length, year >= 2013 ? 2 : 0, `${year}`);
});

test('the neck of the guitar stands where the laser of 2024 met her shoulder, its points moved onto the outlines of the houses (ticket 1108), on the level paving', () => {
  assert.ok(Math.hypot(NECK.x - (-265.11 + 0.595), NECK.z - (17.06 - 0.514)) < 0.05, `${NECK.x} ${NECK.z}`);
  for (const detail of [0, 1, 2] as const) {
    const p = whole(drawn(figure, detail)), top = Math.max(...p.map((q) => q.y));
    assert.ok(p.every((q) => Number.isFinite(q.x + q.y + q.z)));
    assert.ok(Math.abs(top - 30.5 - FADO.high) < 0.05, `${detail}: ${top}`);
    assert.ok(p.length / 3 <= [15000, 3000, 300][detail], `${detail}: ${p.length / 3}`);
  }
  // the relief under it does not tilt or lift it
  const a = whole(drawn(figure, 1)), b = whole(drawn(figure, 1, () => 5)); assert.ok(a.every((q, i) => q.distanceTo(b[i]) < 1e-6));
});

test('she looks to the south east, her skirt sweeps back to her left', () => {
  const parts = drawn(figure, 0), face = new Vector3(Math.sin(figure.turn * Math.PI / 180), 0, -Math.cos(figure.turn * Math.PI / 180)), left = new Vector3(-face.z, 0, face.x).negate();
  const from = (q: Vector3) => q.clone().sub(NECK), head = parts.get('bronzeWorn')!.filter((q) => q.y > 32.8).map(from);
  assert.ok(Math.abs(Math.max(...head.map((q) => q.dot(face))) - 0.02) < 0.06, 'the scroll leans back, so the face is over the neck');
  const skirt = parts.get('bronze')!.filter((q) => q.y > 30.55 && q.y < 30.65).map(from), reach = (d: Vector3) => Math.max(...skirt.map((q) => q.dot(d)));
  const back = left.clone().sub(face).normalize();
  assert.ok(reach(back) > 0.62 && reach(face) < 0.3 && reach(left.clone().negate()) < 0.35, `${reach(back)} ${reach(face)} ${reach(left.clone().negate())}`);
});

test('the train lies on the terrace, clear of the railing and of the houses', () => {
  const frame = frameOf(terrace.at, terrace.turn, terrace.floor!), into = frame.clone().invert(), floor = drawn(figure, 0).get('bronzeWorn')!.filter((q) => q.y < 30.62).map((q) => q.clone().applyMatrix4(into));
  for (const q of floor) {
    assert.ok(q.y < terraceTop(q.x) + 0.15 && toSquare(q.x, q.z) < 0.05, `${q.x} ${q.z}`); // the paving is level all under it
    for (let i = 0; i < 4; i++) { const [ax, az] = TERRACE[i], [bx, bz] = TERRACE[(i + 1) % 4], in_ = -((bx - ax) * (q.z - az) - (bz - az) * (q.x - ax)) / Math.hypot(bx - ax, bz - az); assert.ok(in_ > (i ? 0.1 : RAIL.inside + 0.1), `side ${i}: ${in_}`); }
  }
});

test('where the relief is left out over the square and the lane there is paving, and the relief goes from just under it up (ticket 1426)', () => {
  const inside = (ring: readonly (readonly number[])[], x: number, z: number) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [p, q] = ring[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
  const floors = squareFloors(courtLevel), yellow = [[-267.6, 22.6], [-269.8, 23], [-269.8, 27], [-267.6, 27]]; // (the corner of the house 916084493 stands over one rim)
  for (const cut of almedinaCuts) {
    assert.ok(cut.from === terrace.from && cut.ring.length === 4);
    // (the rims of the cuts lie in the walls: 1.2 m from them there is paving)
    const [mx, mz] = [0, 1].map((k) => cut.ring.reduce((a, p) => a + p[k], 0) / 4);
    for (let i = 0; i < 4; i++) for (let t = 0; t < 1; t += 0.1) {
      const [p, q] = [cut.ring[i], cut.ring[(i + 1) % 4]], ex = p[0] + (q[0] - p[0]) * t, ez = p[1] + (q[1] - p[1]) * t, d = Math.hypot(mx - ex, mz - ez), x = ex + (mx - ex) * 1.2 / d, z = ez + (mz - ez) * 1.2 / d;
      const over = floors.filter((f) => inside(f.ring, x, z)); if (inside(yellow, x, z)) continue; assert.ok(over.length, `${x} ${z}`);
      assert.ok(over.every((f) => f.slope(x, z) > cut.above), `${x} ${z}`);
    }
  }
});

test('the paving keeps to the laser of 2024 before the shop, in the lane and at the tower, and comes back to the land at either end', () => {
  // its points moved onto the outlines of the houses, median of nine
  for (const [x, z, y] of [[-261.5, 12.5, 30.56], [-260, 16.5, 30.72], [-263, 16.5, 30.48], [-261.5, 20, 30.51], [-263, 21.5, 30.34], [-265, 21.5, 30.04], [-267, 23, 29.59], [-259, 23, 31.25], [-259, 26, 31.61]]) {
    const at = z < 18.6 ? courtLevel(x, z) : squareLevel(x, z, 99); assert.ok(Math.abs(at - y) < 0.1, `${x} ${z}: ${at}`);
  }
  assert.ok(Math.abs(squareLevel(-271, 21, 28.9) - 28.93) < 0.01 && Math.abs(squareLevel(-252.3, 32.1, 33.7) - 33.73) < 0.02);
});

test('the paving covers the slope of the relief and the railing stands on its edge', () => {
  for (const detail of [0, 1, 2] as const) {
    const into = frameOf(terrace.at, terrace.turn, terrace.floor!).invert(), parts = drawn(terrace, detail), p = whole(parts).map((q) => q.applyMatrix4(into));
    assert.ok(p.every((q) => Number.isFinite(q.x + q.y + q.z)) && p.length / 3 <= [15000, 3000, 300][detail], `${detail}: ${p.length / 3}`);
    for (const matter of parts.keys()) assert.ok(matter in PALETTE, matter);
  }
  const into = frameOf(terrace.at, terrace.turn, terrace.floor!).invert(), iron = drawn(terrace, 0).get('iron')!.map((q) => q.clone().applyMatrix4(into));
  const high = Math.max(...iron.map((q) => q.y - terraceTop(q.x))), low = Math.min(...iron.map((q) => q.y - terraceTop(q.x)));
  assert.ok(Math.abs(high - RAIL.high) < 0.03 && low > -0.05, `${low} ${high}`);
});
