// The blocks beside the gate court of the prison and its yard (sites/coimbra-timeline/dossiers/prison.md, ticket 1304).
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { GATE_BLOCKS } from '../lib/town/monuments/prison.ts';
import { drawn1960 } from '../scripts/town/plan1960.mjs';
import { laterFrom } from '../scripts/town/laterHouses.mjs';

const it = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')).find((m: { id: string }) => m.id === 'prison');
/** The corners of the tiles over a place between two heights. */
const tiles = (year: number, x0: number, z0: number, x1: number, z1: number) => { const k = new MeshKit(), at: number[][] = []; MONUMENTS.prison(k, it, () => 0, 0, year); const p = k.finish().get('tile')!.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getX(i) > x0 && p.getX(i) < x1 && p.getZ(i) > z0 && p.getZ(i) < z1) at.push([p.getX(i), p.getY(i), p.getZ(i)]); return at; };

test('a broad block under a pyramid of tiles on either side of the gate court, in every year', () => {
  for (const year of [1934, 1960, 2026]) for (const [x0, z0, x1, z1, eaves, rise] of GATE_BLOCKS.slice(0, 2)) {
    const over = tiles(year, x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6), top = Math.max(...over.map((p) => p[1]));
    assert.ok(Math.abs(top - eaves - rise) < 0.3, `${year} ${x0}: ${top}`);
    for (const [x, z] of [[x0, z1], [x1, z1]]) assert.ok(over.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.9), `${year}: corner ${x} ${z}`);
  }
});
test('the kitchens of the plan of 1934 stand in the eastern corner of the yard in that year', () => {
  assert.ok(tiles(1934, 25, -42.5, 38, -32).length > 0 && tiles(1934, 26, -28, 36, -17).length > 0);
});
test('no town house stands in the yard: not the sheds of later years in 1934, not the gate block over again in 1960', () => {
  for (const seed of [744488376, 693400589, 1676529801, 1877933808, 1169788544, 1360459450, 584957011, 505572237]) assert.ok(laterFrom(seed) > 1934, String(seed));
  assert.ok(!drawn1960().some((d: { id: string; outline: number[][] }) => d.outline.some(([x, z]) => Math.hypot(x - 665.6, z - 322) < 0.2)));
});
