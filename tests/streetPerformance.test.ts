import test from 'node:test';
import assert from 'node:assert/strict';
import type { P } from '../lib/town/city.ts';
import { StreetIndex, meet, type Box } from '../lib/town/streetIndex.ts';
import { pathOf, type Path } from '../lib/town/walls.ts';

test('street bins preserve the original order, strict overlap and one result per way', () => {
  const boxes: Box[] = [
    [128, 128, 144, 151], [-260, -260, 256, 256], [-1, -130, 0, 0],
    [0, 0, 1, 1], [-129, -128, 128, 128], [-256, 0, -128, 128],
  ];
  const entries = boxes.map((box, n) => ({ box, n }));
  const index = new StreetIndex(entries);
  for (const box of boxes) {
    assert.deepEqual(index.query(box), entries.filter(w => meet(w.box, box)));
  }
});

// Reference projection checks every segment, including ties at a bend.
function exhaustive({ points, at }: Path, [x, z]: P) {
  let s = 0, away = Infinity;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = points[i], dx = points[i+1][0] - a, dz = points[i+1][1] - b;
    const length = Math.hypot(dx, dz), tx = dx / length, tz = dz / length;
    const k = Math.min(at[i+1] - at[i], Math.max(0, (x - a) * tx + (z - b) * tz));
    const d = Math.hypot(a + k * tx - x, b + k * tz - z);
    if (d < away) { away = d; s = at[i] + k; }
  }
  return { s, away };
}

test('wall and street projections agree with the full scan on bends and partial sections', () => {
  const line = Array.from({ length: 60 }, (_, i): P => [Math.sin(i / 4) * 108, i * 0.4 - 20]);
  for (const path of [pathOf(line), pathOf(line, true), pathOf(line.slice(0, 8))]) {
    const samples = Array.from({ length: 160 }, (_, i): P => [((i * 43) % 310) - 155, (i % 41) - 25]);
    for (const p of [...samples, ...path.points]) assert.deepEqual(path.nearest(p), exhaustive(path, p));
  }
  const retraced = pathOf(Array.from({ length: 35 }, (_, i): P => [i <= 17 ? i : 34 - i, 0]));
  assert.deepEqual(retraced.nearest([4.5, 2]), { s: 4.5, away: 2 });
  assert.equal(retraced.spot(17).x, 17);
  assert.equal(retraced.spot(-1).x, 1); // The retraced line closes at the origin.
  assert.equal(retraced.spot(1000).x, 14);
  const open = pathOf([[0, 0], [1, 0], [1, 1]]);
  assert.equal(open.spot(-1).x, 0);
  assert.equal(open.spot(1000).z, 1);
});

test('a later approach visited first cannot win a tie at the next junction knot', () => {
  const outbound = Array.from({ length: 19 }, (_, i): P => [i, 0]);
  const inbound = Array.from({ length: 19 }, (_, i): P => [18 - i, 2]);
  const path = pathOf([...outbound, ...inbound]);
  for (const x of [1, 4.5, 8, 15.75]) {
    assert.ok(path.nearest([x, 2]).s > 18);
    assert.deepEqual(path.nearest([x, 1]), { s: x, away: 1 });
  }
});
