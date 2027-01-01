import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { herculano561Roofs } from '../scripts/town/herculano561.mjs';
import { readOutlines } from '../scripts/town/outlines.mjs';
import type { House } from '../lib/town/city.ts';

// TOWN points at a town built apart from the public one.
const town: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;

// House and the top of its roof by the laser of 2024.
const heads: [number, number][] = [[267999053, 78.1], [1482280716, 88], [374609829, 71.9], [1440324339, 85.85], [976609102, 84.7], [549059980, 77.1], [176246055, 72.9], [915554100, 78.95], [1680339531, 71.7]];
test('nine yard buildings of Rua Alexandre Herculano stand at the height of the laser', () => {
  for (const [seed, ridge] of heads) {
    const kit = new MeshKit(); buildHouse(kit, town.find(h => h.seed === seed)!, 2026, 0); let y = -Infinity;
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); }
    assert.ok(Math.abs(y - ridge) < .6, `${seed}: ${y.toFixed(2)} against ${ridge}`);
  }
});

test('a yard building surveyed again keeps the later survey', () => {
  const plots = readOutlines() as Record<number, object>, later = { ...plots[2922], seen: { up: 3 } }; plots[2922] = later;
  herculano561Roofs(plots); assert.equal(plots[2922], later);
});

test('the neo-Manueline house keeps its doors, bays and gallery in front of the wall', () => {
  const h = town.find(x => x.seed === 223548378)!, kit = new MeshKit(), [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  assert.deepEqual(openings(new MeshKit(), h, 2026)[0].floors.map(r => r.length), [3, 3, 2, 5]);
  buildHouse(kit, h, 2026, 0); let out = 0, top = -Infinity;
  const ahead = (x: number, z: number) => (x - a[0]) * n[0] + (z - a[1]) * n[1], yard = Math.sign(ahead(h.outline![2][0], h.outline![2][1]));
  for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { top = Math.max(top, p.getY(i)); if (p.getY(i) > 78.6 && p.getY(i) < 82.5) out = Math.max(out, -yard * ahead(p.getX(i), p.getZ(i))); } }
  assert.ok(top > 87.5 && top < 89, top.toFixed(2)); assert.ok(out > .9 && out < 1.5, out.toFixed(2));
});

test('the house with the green tiles has three bays under a turret of eight sides', () => {
  const h = town.find(x => x.seed === 74047038)!, kit = new MeshKit();
  assert.deepEqual(openings(new MeshKit(), h, 2026)[0].floors.map(r => r.length), [4, 5, 5, 2]);
  buildHouse(kit, h, 2026, 0); const parts = new Map(kit.finish()), high = (name: string) => { const p = parts.get(name)!.getAttribute('position'); let y = -Infinity; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); return y; };
  assert.ok(parts.has('azulejoEmerald')); assert.ok(high('azulejoEmerald') < 75.6);
  // (the laser's highest point, 89.42, is a third of a metre off the tip; the turret is there from afar too)
  for (const detail of [0, 1, 2] as const) { const k = new MeshKit(); buildHouse(k, h, 2026, detail); const p = new Map(k.finish()).get('tile')!.getAttribute('position'); let y = -Infinity; for (let i = 0; i < p.count; i++) y = Math.max(y, p.getY(i)); assert.ok(Math.abs(y - 89.56) < .05, `${detail}: ${y.toFixed(2)}`); }
});

test('the end of nº 726 has two bays on each storey', () => {
  const h = town.find(x => x.seed === 791345927)!; assert.deepEqual(openings(new MeshKit(), h, 2026)[0].floors.map(r => r.length), [2, 2, 2]);
});
test('nº 2836 has four bays, the blue pair three and three, each in its own colours', () => {
  for (const [seed, rows, colour] of [[1374033997, [4, 4, 4], 'limeGrey'], [1346131402, [3, 3], 'limeSlate'], [1339241902, [3, 3], 'limeCobalt']] as const) {
    const h = town.find(x => x.seed === seed)!, kit = new MeshKit();
    assert.deepEqual(openings(new MeshKit(), h, 2026)[0].floors.map(r => r.length), rows, `${seed}`);
    buildHouse(kit, h, 2026, 0); assert.ok(new Map(kit.finish()).has(colour), colour);
  }
});
