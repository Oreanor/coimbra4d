import assert from 'node:assert/strict';
import { DOOR, PAIR } from '../lib/town/herculanoCorners.ts';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { herculano560House, herculano560Seeds } from '../lib/town/herculano560.ts';
import { fence1977Posts } from '../lib/town/herculano560Fences.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundOf } from '../scripts/town/ground.mjs';

const ground = await groundOf('public/today/dem/14', 1450);
const all: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const known = herculano560Seeds.map(s => all.find(h => h.seed === s)!);
const one = (seed: number) => known.find(h => h.seed === seed)!;
const count = (h: House) => openings(new MeshKit(), h, 2026).map(w => w.floors.map(r => r.length));
/** Openings of one wall of the outline, storey by storey. */
const rows = (seed: number, edge: number) => openings(new MeshKit(), one(seed), 2026, ground).filter(w => w.k === edge).flatMap(w => w.floors.map(r => r.length));
const NEW = [503827751, 1550382415, 767582810, 568880714, 208506515, 1998511575, 2043779817, 1158886649, 209167403, 570886593, 1057171661];

test('every house of the street stands in the slice, eleven of them under a new roof', () => {
  for (const [i, h] of known.entries()) assert.ok(h, `${herculano560Seeds[i]} is missing`);
  for (const s of NEW) { const h = one(s), moved = { ...h, floor: h.floor + 0.8 }; assert.ok(herculano560House(h).lidar, `${s}: the floor moved to ${h.floor}`); assert.equal(herculano560House(moved).lidar!.eaves, herculano560House(h).lidar!.eaves); }
});

test('street walls carry the bays counted on the photographs', () => {
  // seed, wall, openings from the ground up
  for (const [seed, edge, want] of [
    [893016702, 0, [8, 5, 5, 5]], [893016702, 5, [10, 5, 5, 5]], [568880714, 0, [3, 4, 4]], [208506515, 0, [4, 4, 4]], [1718422634, 0, [4, 4, 4, 4]],
    [1713292558, 0, [4, 4, 4]], [1653062795, 0, [2, 3, 3]], [83902234, 0, [3, 3]], [1260149717, 0, [3, 3, 3]], [382033828, 0, [6, 6]],
    [1136546501, 0, [3, 3]], [638107191, 0, [3, 3]], [195989733, 0, [3, 3]], [1550382415, 0, [3, 3]], [1550382415, 3, [3, 3]],
    [1020801593, 0, [4, 4]], [503827751, 0, [4, 4]], [503827751, 1, [2, 2]], [503827751, 2, [1, 1]], [503827751, 3, [2, 2]], [503827751, 4, [4, 4]],
  ] as [number, number, number[]][]) assert.deepEqual(rows(seed, edge).slice(0, want.length), want, `${seed} wall ${edge}`);
});

test('the corner of 2185 is a round bay with its door and the pair of windows over it, that of 1977 wears its cap of tiles', () => {
  // (both are drawn whole in herculanoCorners.ts: the wall behind the bay has no openings of its own)
  assert.deepEqual(rows(1550382415, 4), [0, 0]); assert.ok(DOOR.half * 2 > 1 && PAIR.half > PAIR.light * 2);
  for (const [seed, year, paints] of [[1550382415, 2026, ['limeFaint', 'stoneAncaOld', 'timberDark']], [1550382415, 1960, ['limeOld', 'doorMaroon']], [503827751, 1960, ['rose']], [503827751, 2026, ['yellow']]] as const) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, { ...one(seed), ...(year === 1960 ? { drawnAs: 2026 } : {}) } as House, year, detail, ground); const names = new Set([...kit.finish()].map(([n]) => n));
    for (const p of paints) if (detail < 2 || p !== 'timberDark') assert.ok(names.has(p), `${seed} ${year} detail ${detail}: ${p} of ${[...names]}`);
  }
});

test('nothing rises over the measured ridge but chimneys, at any level of detail', () => {
  for (const s of NEW) for (const detail of [0, 1, 2] as const) {
    const h = one(s), kit = new MeshKit(); buildHouse(kit, h, 2026, detail, ground); let y = -Infinity;
    for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)), `${s}`); y = Math.max(y, p.getY(i)); } }
    assert.ok(y < herculano560House(h).lidar!.ridge + 2.2, `${s} ${detail}: ${y}`);
  }
});

test('three centimetres of floor take no opening away', () => {
  for (const h of known) for (const d of [-0.03, 0.03]) assert.deepEqual(count({ ...h, floor: h.floor + d }), count(h), `${h.seed} ${d}`);
});

test('the terrace, the pavilion and the halls of 476 cover its plan', () => {
  const area = (r: readonly (readonly [number, number])[]) => Math.abs(r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0)) / 2;
  const h = herculano560House(one(1998511575)), parts = h.lidar!.parts!;
  assert.equal(parts.length, 6);
  // The strip behind the garden wall and the western corner stay open, as the laser has them.
  const open = area(h.outline!) - parts.reduce((s, p) => s + area(p.ring), 0);
  assert.ok(open > 20 && open < 45, `${open}`);
  for (const p of parts) assert.ok(Math.abs(h.floor + p.storeys!.reduce((a, b) => a + b, 0) - p.eaves) < 0.05);
});

test('the round tower of 657 and the dome of 1977 keep their height and place at every distance', () => {
  for (const [seed, top] of [[893016702, 97.2], [503827751, 96.4]]) {
    const peaks = ([0, 1, 2] as const).map(detail => {
      const kit = new MeshKit(); buildHouse(kit, all.find(h => h.seed === seed)!, 2026, detail); let best = [0, -Infinity, 0];
      for (const g of kit.finish().values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getY(i) > best[1]) best = [p.getX(i), p.getY(i), p.getZ(i)]; }
      return best;
    });
    for (const [x, y, z] of peaks) { assert.ok(Math.abs(y - top) < 0.5, `${seed}: ${y}`); assert.ok(Math.hypot(x - peaks[0][0], z - peaks[0][2]) < 1, `${seed}: ${peaks}`); }
  }
});

test('the garden fence of 1977 runs clear of the houses and stands in the ground', () => {
  const inside = (x: number, z: number, o: readonly (readonly [number, number])[]) => o.reduce((c, [a, b], i) => { const [p, q] = o[(i + 1) % o.length]; return (b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a ? !c : c; }, false);
  for (const [i, p] of fence1977Posts.entries()) {
    for (const h of all) if (h.outline) assert.ok(!inside(p.at[0], p.at[1], h.outline), `post ${i} stands in ${h.seed}`);
    const low = ground(p.at[0], p.at[1]); assert.ok(p.wall - 2.1 < low && p.wall > low + 0.2 && p.wall < low + 1.8, `post ${i}: coping ${p.wall}, ground ${low}`);
  }
  // Two gates, each about as wide as on the photographs.
  for (const [i, p] of fence1977Posts.entries()) if (p.gate) { const q = fence1977Posts[i + 1].at, l = Math.hypot(q[0] - p.at[0], q[1] - p.at[1]); assert.ok(l > 1.6 && l < 2.8, `${l}`); }
});
