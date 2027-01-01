import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { House } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The bank 1743 on the Rua Ferreira Borges (sites/coimbra-timeline/dossiers/today/praca-do-comercio, ticket 1092).
const row = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/next/codex-centre/seen/praca-do-comercio.json', import.meta.url), 'utf8')).find((h: { no: number }) => h.no === 1743);
const bank = { at: [-306.35, -14.35], turn: 258, w: 12.98, d: 17.99, floor: 20.72, foot: 20.3, floors: 6, seed: 340963724, kind: 'shop', built: 1922, joined: [true, true], open: [2],
  outline: row.front.profile.measured.outline, front: { ...row.front, from: 2026 } } as unknown as House;
type Tri = { name: string; x: number[]; y: number[]; z: number[] };
const drawn = (year: number, detail: 0 | 1 | 2): Tri[] => {
  const kit = new MeshKit(), out: Tri[] = []; buildHouse(kit, bank, year, detail, () => 27);
  for (const [name, g] of kit.finish()) { const p = (g.index ? g.toNonIndexed() : g).getAttribute('position'); for (let i = 0; i < p.count; i += 3) out.push({ name, x: [0, 1, 2].map((k) => p.getX(i + k)), y: [0, 1, 2].map((k) => p.getY(i + k)), z: [0, 1, 2].map((k) => p.getZ(i + k)) }); }
  return out;
};
/** What is met first from the street at a height and a place along the face. */
const seen = (tris: Tri[], y: number, z: number) => {
  let best = -Infinity, name = '';
  for (const t of tris) {
    const [a, b, c] = [0, 1, 2], d = (t.y[b] - t.y[a]) * (t.z[c] - t.z[a]) - (t.y[c] - t.y[a]) * (t.z[b] - t.z[a]); if (Math.abs(d) < 1e-9) continue;
    const u = ((y - t.y[a]) * (t.z[c] - t.z[a]) - (t.y[c] - t.y[a]) * (z - t.z[a])) / d, v = ((t.y[b] - t.y[a]) * (z - t.z[a]) - (y - t.y[a]) * (t.z[b] - t.z[a])) / d; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
    const x = t.x[a] + u * (t.x[b] - t.x[a]) + v * (t.x[c] - t.x[a]); if (x > best) { best = x; name = t.name; }
  }
  return name;
};

test('the slab stands at the height of the laser, out over the Rua Ferreira Borges', () => {
  for (const detail of [0, 1, 2] as const) {
    const tris = drawn(2026, detail), out = tris.filter((t) => Math.max(...t.x) > -289.5 && Math.max(...t.y) > 28);
    assert.ok(Math.abs(Math.max(...out.flatMap((t) => t.y)) - 44.34) < 0.05); assert.ok(Math.min(...out.flatMap((t) => t.y)) > 44);
    assert.deepEqual([...new Set(tris.map((t) => t.name))].filter((n) => !(n in PALETTE)), []); assert.ok(tris.length < [3000, 900, 300][detail], `${detail}: ${tris.length}`);
  }
});

test('three rows of ten windows with a white panel under each, at every distance', () => {
  const inner = 6.75, bay = 2 * inner / 10, mids = Array.from({ length: 10 }, (_, k) => -16.4 - inner + (k + 0.5) * bay);
  for (const detail of [0, 1, 2] as const) {
    const tris = drawn(2026, detail);
    for (const z of mids) {
      assert.deepEqual([33.3, 37.3, 41.2].map((y) => seen(tris, y, z)), ['glass', 'glass', 'glass'], `${detail} ${z}`);
      assert.deepEqual([31.9, 35.9, 39.8].map((y) => seen(tris, y, z)), ['white', 'white', 'white'], `${detail} ${z}`);
      assert.deepEqual([31, 35, 39, 43].map((y) => seen(tris, y, z)), Array(4).fill('concrete'), `${detail} ${z}`);
    }
  }
  // the ribs between them
  const near = drawn(2026, 0); for (let k = 1; k < 10; k++) assert.equal(seen(near, 37.3, -16.4 - inner + k * bay), 'lead');
});

test('before 2026 the face is the general one', () => { assert.ok(!drawn(1934, 0).some((t) => Math.max(...t.x) > -289.5 && Math.min(...t.y) > 44)); });
