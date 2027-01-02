import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { arcosLand, arcosLevel, CROSSINGS, EDGES, ISLETS } from '../lib/town/arcosPaving.ts';
import { AXIS } from '../lib/town/aqueduct.ts';
import { frameOf } from '../lib/town/build.ts';
import { cityIn, type City, type P, type Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pavingOf } from '../lib/town/paving.ts';
import { surveyedGrade } from '../lib/town/streetGrade.ts';
import { buildWay } from '../lib/town/ways.ts';
import { readCity } from '../scripts/town/bake.mjs';

// Ticket 1340: the square before the arches in 2026 off two panoramas of September 2026, the air photograph of 2025 and the laser survey of 2024.
const city = readCity() as unknown as City, streets = cityIn(city, 2026).streets, square = streets.find((s) => s.id === 'arcos-do-jardim')!;
const inside = (x: number, z: number, ring: readonly P[]) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [p, q] = ring[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
const draw = (way: Street, ground: (x: number, z: number) => number, detail: 0 | 1 | 2 = 0) => { const kit = new MeshKit(); buildWay(kit, way, ground, detail, 2026, streets); return kit.finish(); };
/** What is drawn at a place, the highest last: [height, material]. */
function over(parts: ReturnType<typeof draw>, x: number, z: number) {
  const out: [number, string][] = [];
  for (const [key, geom] of parts) {
    const a = geom.getAttribute('position'), index = geom.getIndex(), n = index ? index.count : a.count, at = (i: number) => index ? index.getX(i) : i;
    for (let i = 0; i < n; i += 3) {
      const [p, q, r] = [at(i), at(i + 1), at(i + 2)], [px, pz, qx, qz, rx, rz] = [a.getX(p), a.getZ(p), a.getX(q), a.getZ(q), a.getX(r), a.getZ(r)], d = (qz - rz) * (px - rx) + (rx - qx) * (pz - rz);
      if (Math.abs(d) < 1e-7) continue;
      const u = ((qz - rz) * (x - rx) + (rx - qx) * (z - rz)) / d, v = ((rz - pz) * (x - rx) + (px - rx) * (z - rz)) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) out.push([u * a.getY(p) + v * a.getY(q) + (1 - u - v) * a.getY(r), key]);
    }
  }
  return out.sort((a, b) => a[0] - b[0]);
}
const level = (x: number, z: number) => arcosLevel(x, z)!, land = (x: number, z: number) => (arcosLevel(x, z) ?? 84) - 0.3;

test('from the houses to the piers all is cobbles in 2026, and the squares of the two times never stand together', () => {
  assert.equal(pavingOf(square, 2026).way, 'cobbles');
  for (const year of [1960, 2026]) assert.equal(cityIn(city, year).streets.filter((s) => s.id.startsWith('arcos-do-jardim')).length, 1, `${year}`);
  const parts = draw(square, land);
  for (const key of parts.keys()) assert.ok(key in PALETTE, key);
  for (const [x, z] of [[460, 232], [460, 262], [475, 262], [488, 272], [505, 265], [495, 230], [515, 250], [461, 268]] as P[]) assert.equal(over(parts, x, z).at(-1)?.[1], 'cobbles', `${x}, ${z}`);
  // the grass with the statue has its own builder, and no street that ends here lays its pavement over it
  for (const way of streets.filter((s) => s.line.some(([x, z]) => x > 430 && x < 545 && z > 200 && z < 300))) { const own = way === square ? parts : draw(way, land); for (const [x, z] of [[481.7, 247.3], [471, 247], [472, 243], [491, 246], [489, 243]] as P[]) assert.equal(over(own, x, z).length, 0, `${way.id}: ${x}, ${z}`); }
});

test('the cobbles lie at the surveyed height whatever the waves of the relief, and meet Calçada Martim de Freitas without a step', () => {
  for (const wave of [0, 0.5]) {
    const parts = draw(square, (x, z) => land(x, z) - wave * (1 + Math.sin(x / 5)));
    for (const [x, z] of [[460, 240], [470, 262], [488, 272], [505, 265]] as P[]) { const top = over(parts, x, z).at(-1)![0]; assert.ok(Math.abs(top - level(x, z)) < 0.12, `${x}, ${z}: ${top} ${level(x, z)}`); }
  }
  for (const z of [254, 258, 262]) assert.ok(Math.abs(level(448, z) - surveyedGrade(226)) < 0.12, `${z}: ${level(448, z)}`);
  assert.equal(arcosLand(() => 100)(470, 262), 100); // land that is higher is never cut into
});

test('every pier of the first arches stands on a pavement with a kerb over the cobbles', () => {
  const parts = draw(square, land), line = AXIS as readonly P[];
  for (const [x, z] of [[456, 272], [467, 276], [477, 279.5], [487.5, 283]] as P[]) {
    const away = Math.min(...line.slice(1).map((b, i) => { const a = line[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); }));
    assert.ok(away < 3.5, `${x}, ${z} lies ${away} m from the aqueduct`);
    const [h, key] = over(parts, x, z).at(-1)!; assert.equal(key, 'marble'); assert.ok(h - level(x, z) > 0.1 && h - level(x, z) < 0.25, `${x}, ${z}: ${h - level(x, z)}`);
  }
});

test('the crossings are pale stripes that end at kerbs, with cobbles between them', () => {
  const parts = draw(square, land), raised = [...ISLETS, ...EDGES];
  for (const { from, to, broad } of CROSSINGS) {
    const l = Math.hypot(to[0] - from[0], to[1] - from[1]), keys = Array.from({ length: Math.floor(l * 10) }, (_, i) => over(parts, from[0] + (to[0] - from[0]) * i / l / 10, from[1] + (to[1] - from[1]) * i / l / 10).filter(([h]) => h > 0).at(-1)?.[1]);
    const stripes = keys.filter((k, i) => k === 'marble' && keys[i - 1] !== 'marble').length;
    assert.ok(stripes >= Math.floor(l) - 1, `${from}: ${stripes} of ${l}`); assert.ok(broad >= 2.5 && broad <= 5);
    const middle: P = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]; assert.ok(!raised.some((ring) => inside(...middle, ring)), `${from} runs over a pavement`);
  }
});

test('the pavement about the grass slopes with the square and leaves no step at its kerb', () => {
  const parts = draw(square, land), lane = streets.find((s) => s.id === 'praca-joao-paulo-ii')!;
  for (const [x, z] of [[469.1, 245], [481.5, 256.3], [494.2, 249], [479, 237.8]] as P[]) { const [h, key] = over(parts, x, z).at(-1)!; assert.ok(key === 'marble' || key === 'stone', key); assert.ok(h - level(x, z) > 0.08 && h - level(x, z) < 0.25, `${x}, ${z}: ${h - level(x, z)}`); }
  assert.equal([...draw(lane, land).values()].reduce((n, g) => n + g.getAttribute('position').count, 0), 0);
});

test('farther off the square is simpler and keeps its height', () => {
  let last = Infinity;
  for (const detail of [0, 1, 2] as const) { const parts = draw(square, land, detail), n = [...parts.values()].reduce((s, g) => s + g.getAttribute('position').count, 0); assert.ok(n < last); last = n; assert.ok(Math.abs(over(parts, 470, 262).at(-1)![0] - level(470, 262)) < 0.35 * (detail + 1)); }
});

test('two paths lead from the end of the balustrade under the arches to the doors of the college', () => {
  const college = cityIn(city, 2026).monuments.find((m) => m.id === 'sao-bento')!, frame = frameOf(college.at!, college.turn!, 0), paths = streets.filter((s) => s.id.startsWith('passeio-sao-bento-'));
  assert.equal(paths.length, 3); assert.ok(!cityIn(city, 1960).streets.some((s) => s.id.startsWith('passeio-sao-bento-')));
  const doors = (year: number) => {
    const kit = new MeshKit(), out: P[] = []; MONUMENTS.saoBento(kit, college, () => -1.2, 0, year); const a = kit.finish().get('door')?.getAttribute('position');
    // on the side by the aqueduct alone: its wall stands at x = -38.9
    for (let i = 0; a && i < a.count; i++) if (a.getX(i) < -38) { const p = new Vector3(a.getX(i), 0, a.getZ(i)).applyMatrix4(frame); if (!out.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 4)) out.push([p.x, p.z]); }
    return out;
  };
  const today = doors(2026); assert.equal(today.length, 2); assert.equal(doors(1900).length, 0);
  const near = (p: P, ring: readonly P[]) => inside(...p, ring) ? 0 : Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); }));
  for (const door of today) assert.ok(paths.some((s) => near(door, s.line) < 1), `no path to ${door}`);
  for (const s of paths.slice(0, 2)) assert.ok(near([334.9, 206.9], s.line) < 0.1 && pavingOf(s, 2026).way === 'setts', s.id);
});

test('beyond the survey the square keeps the land, and no point of it is lost', () => {
  assert.equal(arcosLevel(434, 255), null);
  for (const detail of [0, 1, 2] as const) for (const [name, geom] of draw(square, land, detail)) assert.ok(geom.getAttribute('position').array.every(Number.isFinite), `${name} at detail ${detail}`);
});
