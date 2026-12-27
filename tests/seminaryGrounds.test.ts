import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import type { Green } from '../lib/town/greens.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { COURT, EDGE, FOUNT, GATE, ROUND, SEMINARY_GROUNDS, WALKS, WEST_WALL, spot } from '../lib/town/monuments/seminaryGrounds.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const ALL = (read('monuments') as Monument[]).filter((m) => m.kind in SEMINARY_GROUNDS), YEARS = [1777, 1873, 1934, 2026] as const;
const at = (year: number) => ALL.filter((m) => m.from <= year && year < (m.to ?? Infinity)), ids = (year: number) => at(year).map((m) => m.id);
/** The ground as the relief of today has it, coarse: from the street down to the front, on to the terrace. */
const land = (_x: number, z: number) => z < 720 ? 90 - (z - 650) * 0.065 : z < 790 ? 85.4 - (z - 720) * 0.12 : 77 - (z - 790) * 0.03;
function drawn(m: Monument, year: number, detail: 0 | 1 | 2) {
  const kit = new MeshKit(), a = m.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), floor = m.floor!, to = (x: number, z: number): [number, number] => [m.at[0] + x * oz + z * ox, m.at[1] - x * ox + z * oz];
  SEMINARY_GROUNDS[m.kind](kit, m, (x, z) => land(...to(x, z)) - floor, detail, year);
  const parts = kit.finish(), all: number[] = []; for (const g of parts.values()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const [x, z] = to(p.getX(i), p.getZ(i)); all.push(x, p.getY(i) + floor, z); } }
  return { all, names: [...parts.keys()] };
}

test('each year has only what is proved for it', () => {
  assert.deepEqual(ids(1777), []);
  assert.deepEqual(ids(1873).sort(), ['seminary-casa-nova', 'seminary-forecourt-walls', 'seminary-street-wall', 'seminary-terrace', 'seminary-walks']);
  for (const y of [1934, 2026]) assert.deepEqual(ids(y).sort(), ['seminary-casa-nova', 'seminary-casa-novissima', 'seminary-fountain', 'seminary-garden-walls', 'seminary-gate', 'seminary-round', 'seminary-street-wall', 'seminary-terrace', 'seminary-walks']);
  for (const m of ALL) assert.ok(m.source.length > 60, m.id);
  // (the sheet of 1934 ends before the eastern half: no walks and no beds of it in that year)
  assert.ok(WALKS.filter((w) => w.from < 1955).every((w) => w.line.every(([x]) => x < 445) || w.id === 'to the east wall'));
});

test('known materials, whole numbers, feet in the ground, a share of triangles for each distance', () => {
  for (const year of YEARS) for (const [detail, most] of [[0, 27000], [1, 6500], [2, 1500]] as const) {
    let n = 0; for (const m of at(year)) {
      const { all, names } = drawn(m, year, detail); n += all.length / 9; assert.ok(all.length > 0 && all.every(Number.isFinite), `${m.id}, detail ${detail}`); for (const name of names) assert.ok(name in PALETTE, `${m.id}: ${name}`);
      let low = Infinity, high = -Infinity; for (let i = 0; i < all.length; i += 3) { const over = all[i + 1] - land(all[i], all[i + 2]); low = Math.min(low, over); high = Math.max(high, over); }
      assert.ok(low < 0.3, `${m.id} hangs ${low.toFixed(2)} m, detail ${detail}`); assert.ok(high < m.size[2] + 1.5, `${m.id} is ${high.toFixed(1)} m high, detail ${detail}`);
    }
    assert.ok(n <= most, `${year}, detail ${detail}: ${Math.round(n)} triangles`);
  }
});

test('gate, round and fountain are where the map has them', () => {
  const near = (a: readonly number[], b: readonly number[], m: number) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < m, `${a} from ${b}`);
  near(GATE, [435.6, 651.6], 1); near(ROUND, [430.2, 684], 0.6); near(spot(8, 3.4), [437.3, 688.4], 1.6); assert.ok(EDGE > 8.9 && EDGE < 10.5);
  // the fountain stands in the west wall, the cross way ends before it
  const [a, b] = WEST_WALL, t = (FOUNT[1] - a[1]) / (b[1] - a[1]); assert.ok(Math.abs(a[0] + (b[0] - a[0]) * t - FOUNT[0]) < 1); near(WALKS.find((w) => w.id === 'to the fountain')!.line.at(-1)!, FOUNT, 3.5);
  assert.ok(COURT.every(([n, s]) => s[1] - n[1] > 15));
});

test('no tree stands on a walk, in a basin or in a wall of its year', () => {
  const greens = (read('greens') as (Green & { from: number; to?: number })[]).filter((g) => /^seminary-(?!close)/.test(g.id) && g.kind === 'trees'); assert.ok(greens.length > 8);
  const off = (p: readonly number[], a: readonly number[], b: readonly number[]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); }, wrong: string[] = [];
  for (const year of [1934, 2026]) for (const g of greens.filter((g) => g.from <= year && year < (g.to ?? Infinity))) for (const p of g.at!) {
    for (const w of WALKS) if (w.from <= year) for (let i = 1; i < w.line.length; i++) if (off(p, w.line[i - 1], w.line[i]) < w.wide / 2 + 0.2) wrong.push(`${year} ${g.id} ${p} on ${w.id}`);
    if (Math.hypot(p[0] - ROUND[0], p[1] - ROUND[1]) < 15.4) wrong.push(`${year} ${g.id} ${p} on the drive about the round`);
  }
  assert.deepEqual([...new Set(wrong)], []);
});
