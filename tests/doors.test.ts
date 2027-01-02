import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P, Street } from '../lib/town/city.ts';
import { buildHouse, doorways } from '../lib/town/houses.ts';
import { YEARS } from '../lib/town/years.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

// One can come in by every door: none hangs over the land without steps, and no steps shut the street (lib/town/houses.ts, scripts/town/plots.mjs).
// TOWNS=<folder>: years built aside, in place of public/.

const house = (o: Partial<House>): House => ({ at: [0, 0], turn: 180, w: 12, d: 9, floor: 20, foot: 16, floors: 2, seed: 77123, kind: 'shop', ...o });
test('on a slope one door has steps, the others are windows; the steps keep to the room there is', () => {
  for (const year of [1500, 1660, 1777, 1873, 1934]) for (let k = 0; k < 60; k++) {
    // the land falls by three metres along the front (turn 180: it looks south, its right end is in the west)
    const seed = 1000 + k * 7919, land = [0.4, -2.8, -2.8, 0.4], room = [undefined, 2.6, 0.9, 0.7][k % 4], h = house({ seed, land, room }), doors = doorways(new MeshKit(), h, year), front = doors.filter((d) => d.steps);
    assert.ok(front.length > 0, `${year}/${k}: no door`);
    for (const d of front) { assert.ok(d.steps!.out <= Math.max(0.35, room ?? 2.6) + 0.01, `${year}/${k}: steps ${d.steps!.out} m out, room for ${room}`); assert.ok(d.steps!.rest < 0.42, `${year}/${k}: the last step ${d.steps!.rest} m over the land`); }
    const kit = new MeshKit(); buildHouse(kit, h, year, 0); assert.ok(kit.finish().size > 0);
  }
});

// (the owner, 27.12.2026: what a photograph shows goes before a rule; the rule is only for what nobody knows)
test('doors known from a photograph stay doors on a slope, and go down to the pavement where it shows them so', () => {
  const land = [0.1, -1.1, -0.7, 0.4], front = { ground: 'dddd', rows: ['wwww'], from: 1900, whole: true as const }, count = (h: House) => doorways(new MeshKit(), h, 1934).filter((d) => d.steps);
  assert.ok(count(house({ land })).length < 4, 'nothing is known of it: the rule stands');
  assert.equal(count(house({ land, front })).length, 4);
  const down = count(house({ land, front: { ...front, pavementDoors: true } })); assert.equal(down.length, 4);
  for (const d of down) assert.ok(Math.abs(d.steps!.rest) < 0.1, `a step of ${d.steps!.rest} m before a door without steps`);
});

const ROOT = process.env.TOWNS ?? new URL('../public', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const off = (x: number, z: number, a: P, b: P) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
// doorways() gives the doors of the rule. A house drawn by a module of its own has other ones, so what hangs must be a leaf that is drawn: 42 of 77 were not (2.1.2027).
const leafDrawn = (h: House, year: number, ground: Parameters<typeof buildHouse>[4], d: { x: number; y: number; z: number }) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, 0, ground);
  for (const [name, g] of kit.finish()) { if (!/door|dark|glass|leaf|timber|shutter/i.test(name)) continue; const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - d.x, p.getZ(i) - d.z) < 1 && Math.abs(p.getY(i) - d.y) < 0.35) return true; }
  return false;
};
for (const { id, year } of YEARS) {
  const has = existsSync(`${ROOT}/${id}/town.json.gz`) && existsSync(`${ROOT}/${id}/dem/14`);
  test(`no door of ${year} hangs in the air, and no steps shut a street`, { skip: !has }, async () => {
    const town = JSON.parse(gunzipSync(readFileSync(`${ROOT}/${id}/town.json.gz`)).toString()) as { houses: House[]; streets: Street[] }, ground = await groundOf(`${ROOT}/${id}/dem/14`), drawn = drawnGround(ground) as (x: number, z: number) => number, ways = town.streets.filter((s) => s.kind !== 'square' && s.kind !== 'bridge');
    const hang: string[] = [], steep: string[] = [], shut: string[] = []; let doors = 0;
    for (const h of town.houses) for (const d of doorways(new MeshKit(), h, year, ground)) {
      doors++; const drop = d.y - drawn(d.x, d.z), where = `${h.at.map((v) => v.toFixed(0))}: ${drop.toFixed(1)} m`;
      if (!d.steps) { if (drop > 0.95 && leafDrawn(h, year, ground, d)) hang.push(where); continue; }
      // (where another house stands against the front there is nothing to go down to, nor anybody to see it)
      if (d.steps.rest > 0.45 && (h.room ?? 9) >= 0.3) steep.push(where);
      if (drop > 0.35) { let near = Infinity, width = 0; for (const s of ways) for (let i = 1; i < s.line.length; i++) { const v = off(d.x - d.out[0] * 0.5, d.z - d.out[1] * 0.5, s.line[i - 1], s.line[i]); if (v < near) { near = v; width = s.width; } } if (near < width / 2 + 1.5 && d.steps.out > near + 0.1) shut.push(where); }
    }
    assert.ok(hang.length <= doors * 0.003, `${hang.length} of ${doors} hang: ${hang.slice(0, 8).join('; ')}`); assert.ok(steep.length <= doors * 0.003, `the last step too high at ${steep.length}: ${steep.slice(0, 8).join('; ')}`);
    assert.ok(shut.length <= doors * 0.003, `past the middle of the street ${shut.length}: ${shut.slice(0, 8).join('; ')}`);
  });
}
