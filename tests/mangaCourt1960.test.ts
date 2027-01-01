import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { Box3, Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { HEDGES, mangaCourt, mangaSlope } from '../lib/town/monuments/mangaCourt.ts';
import { COURT, MANGA_TEMPLE, courtLevel, mangaCuts, mangaLocal, mangaPlace, poolArms } from '../lib/town/monuments/mangaFrame.ts';
import { BACKS, corpoBacks, corpoBacksTrim } from '../lib/town/corpoBacks.ts';
import type { House } from '../lib/town/city.ts';
import type { Look } from '../lib/town/houses.ts';

const at = (p: readonly [number, number]) => mangaPlace(p[0], p[1]);
const meshes = (kit: MeshKit) => [...kit.finish()], boxOf = (kit: MeshKit, name?: string) => { const b = new Box3(); for (const [n, g] of meshes(kit)) if (!name || n === name) { g.computeBoundingBox(); b.union(g.boundingBox!); } return b; };

test('the garden of the Manga turns as its five domes do on the laser survey', () => {
  for (const p of [[0, 0], [12, -7], [-30, 15]] as const) { const [x, z] = mangaLocal(...at(p)); assert.ok(Math.hypot(x - p[0], z - p[1]) < 1e-6); }
  const south = mangaPlace(10, 0); assert.ok(south[1] - MANGA_TEMPLE[1] > 9.5, 'x runs to the south');
  const record = JSON.parse(readFileSync('data/monuments.json', 'utf8')).find((m: { id: string }) => m.id === 'manga'), [x, z] = mangaLocal(record.at[0], record.at[1]);
  assert.ok(Math.abs(Math.hypot(x, z) - 9.7) < 0.1, 'the front lies 9.7 m from the middle of the temple'); assert.equal(record.turn, 259.4);
});

test('the pools are longer from north to south, and shorter since the works of 1957', () => {
  for (const year of [1700, 1934, 1960, 2026]) { const a = poolArms(year); assert.ok(a.south + a.north > a.east + a.west + 2); }
  const a = poolArms(1934), b = poolArms(1960); assert.ok(a.south - b.south > 2.5); assert.ok(b.south < COURT.hall && b.north < -COURT.north && b.east < -COURT.east && b.west < COURT.west);
});

test('the court of 1960 has box scrolls and tall hedges, today grass; nothing stands on the paths', () => {
  const court = (year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); mangaCourt(kit, () => 24, 0, year, detail); return kit; };
  for (const detail of [0, 1, 2] as const) {
    const old = new Set(meshes(court(1960, detail)).map(([n]) => n)), now = new Set(meshes(court(2026, detail)).map(([n]) => n));
    assert.ok(old.has('hedge') && old.has('gravel') && !old.has('lawn'), `1960 ${detail}`); assert.ok(now.has('lawn') && !now.has('asphalt'), `2026 ${detail}`);
    for (const [, g] of meshes(court(1960, detail))) assert.ok([...g.getAttribute('position').array].every(Number.isFinite));
  }
  assert.ok(HEDGES.length > 1); for (const h of HEDGES) for (const [x, z] of h as readonly (readonly [number, number])[]) assert.ok(courtLevel(x, z) !== null || x < COURT.north, `${x}, ${z}`);
  assert.equal(courtLevel(0, 15), COURT.floor); assert.equal(courtLevel(23, 0), COURT.roof); assert.equal(courtLevel(0, 30), null);
});

test('the hillside is cut where the court lies', () => {
  const inside = (ring: readonly (readonly number[])[], [x, z]: readonly number[]) => ring.reduce((c, [a, b], i) => { const [d, e] = ring.at(i - 1)!; return b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a ? !c : c; }, false);
  for (const p of [[0, 15], [-15, 0], [17, 0], [23, 0]] as const) assert.ok(mangaCuts.some((c) => inside(c.ring, at(p))), String(p));
});

test('the bank across the street is green between two white walls', () => {
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); mangaSlope(kit, (x: number) => 24 - (x + 39) * 0.5, 0, detail); const names = new Set(meshes(kit).map(([n]) => n));
    assert.ok(names.has('white') && names.has('hedge')); const b = boxOf(kit, 'hedge'); assert.ok(b.min.x > -65 && b.max.x < -39, 'it keeps off the street and the lane');
  }
});

test('the backs over the garden: windows inside their walls, none drawn twice', () => {
  const today = JSON.parse(readFileSync('data/same-fronts.json', 'utf8')) as { seed: number; roof?: true; since: number }[];
  for (const [seed, backs] of Object.entries(BACKS)) {
    const row = today.find((r) => r.seed === +seed); assert.ok(row?.roof && row.since <= 1960, `${seed} has its surveyed roof in 1960`);
    for (const b of backs) for (const [i, o] of b.lights.entries()) {
      assert.ok(o.y1 > o.y0 && o.y1 < b.top && o.u - o.half > 0, `${seed} ${i}`);
      for (const q of b.lights.slice(0, i)) assert.ok(Math.abs(q.u - o.u) >= q.half + o.half || q.y0 >= o.y1 || o.y0 >= q.y1, `${seed}: ${i} overlaps`);
    }
    const ring = [[0, 20], [0, 0], [20, 0], [20, 20], [0, 30], [20, 40]] as [number, number][], h = { seed: +seed, outline: ring, foot: 38, at: [0, 0], turn: 0, floor: 46, floors: 3 } as unknown as House;
    for (const detail of [0, 1, 2]) for (const [name, drawn] of [['now', undefined], ['then', 2026]] as const) { const kit = new MeshKit(); corpoBacksTrim(kit, { ...h, drawnAs: drawn } as House, detail); const names = new Set(meshes(kit).map(([n]) => n)); assert.ok(names.has('glass') && names.has(name === 'now' ? backs[0].now ?? backs[0].wall : backs[0].wall)); }
    const look = corpoBacks(h, { holes: () => [{ u: 0, half: 1, y0: 0, y1: 1 }] } as unknown as Look), side = { edge: backs[0].edge } as never; assert.equal(look.holes(side, 0, 10).length, 0); assert.equal(look.holes({ edge: 9 } as never, 0, 10).length, 1);
  }
});
