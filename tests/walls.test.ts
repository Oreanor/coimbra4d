import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { readOutlines } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';
import { present } from '../scripts/town/present.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { wallTable } from '../scripts/town/walls.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

type Survey = { seed: number; outline: [number, number][]; floor: number; sourceFloors?: number; floors?: number; baseline?: unknown };
// The surveys that present() reads before it colours their fronts, the later over the earlier.
const FILES = ['luz-court', 'couraca-da-estrela', 'corpo-rise', 'olimpio-matematica', 'matematica-apostolos', 'sota-esteireiros', 'azeiteiras', 'sargento-romal-poco', 'becos'];
const surveys: Survey[] = FILES.flatMap(f => JSON.parse(readFileSync(new URL(`../sites/coimbra-timeline/data-in/${f}-2026.json`, import.meta.url), 'utf8')));
const outlines = readOutlines(), plots = todayOutlines() as { front?: House['front'] }[];
const bySeed = new Map(surveys.map(s => [s.seed, s]));

/** The house as it reaches present(): no front yet, on the ground and with the roof its survey names. */
const bare = (s: Survey) => ({ seed: s.seed, outline: s.outline, floor: s.floor, floors: s.sourceFloors ?? s.floors ?? 2, ...(s.baseline ? { lidar: s.baseline } : {}) }) as unknown as House;

test('every wall colour noted from the street reaches the front of its house in 2026', () => {
  const rows = (wallTable() as [number, string][]).map(([no, wall]) => ({ no, wall, seed: outlineSeed(outlines[no].m) }));
  assert.equal(new Set(rows.map(r => r.seed)).size, rows.length, 'one row for a house');
  // Fronts of a survey come only in present(), after the plots have been painted.
  const late = rows.filter(r => !plots[r.no].front), town = { year: 2026, streets: [], houses: late.filter(r => bySeed.has(r.seed)).map(r => bare(bySeed.get(r.seed)!)) };
  assert.ok(town.houses.length > 40, 'the surveyed houses are among them');
  const built = new Map((present(structuredClone(town)) as { houses: House[] }).houses.map(h => [h.seed, h.front]));
  const lost = rows.filter(r => (plots[r.no].front ?? built.get(r.seed))?.wall !== r.wall).map(r => `${r.no} ${r.wall}`);
  assert.deepEqual(lost, []);
});

test('a colour known already and a front of another year are left alone', () => {
  const [{ seed }] = surveys.filter(s => (wallTable() as [number, string][]).some(([no]) => outlineSeed(outlines[no].m) === s.seed));
  for (const front of [{ from: 2026, wall: 'azulejo' }, { from: 1934 }]) {
    const h = { ...bare(bySeed.get(seed)!), front } as unknown as House;
    present({ year: 2026, streets: [], houses: [h] });
    assert.equal(h.front?.wall, front.wall);
  }
});

test('the walls take the colour of the table: a house built on its own keeps its colour in its own file', () => {
  const town: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
  const by = new Map(town.map(h => [h.seed, h])), idle: number[] = [];
  for (const [no] of wallTable() as [number, string][]) {
    const h = by.get(outlineSeed(outlines[no].m))!, kit = new MeshKit();
    // A colour nobody else uses.
    buildHouse(kit, { ...h, front: { ...h.front, from: 2026, wall: 'probe', plinth: 'probe' } } as House, 2026, 0);
    if (![...kit.finish()].some(([colour, g]) => colour === 'probe' && g.getAttribute('position').count > 30)) idle.push(no);
  }
  assert.deepEqual(idle, []);
});
