import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toLngLat } from '../lib/town/coordinates.ts';
import type { P, Wall } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Solids } from '../lib/town/solids.ts';
import { buildWall, pathOf } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The prison's walls (sites/coimbra-timeline/dossiers/prison.md, ticket 468), and the coping that every garden wall has.

const WALLS: Wall[] = JSON.parse(readFileSync(new URL('../data/walls.json', import.meta.url), 'utf8'));
const wall = (id: string) => WALLS.find((w) => w.id === id)!, dressed = WALLS.filter((w) => w.dress);
type Tri = { name: string; p: number[]; n: number[] };
function drawn(w: Wall, detail: 0 | 1 | 2): Tri[] {
  const kit = new MeshKit(), out: Tri[] = [];
  buildWall(kit, w, () => 0, detail, 2026);
  for (const [name, geometry] of kit.finish()) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry, at = flat.getAttribute('position');
    for (let i = 0; i < at.count; i += 3) {
      const p = [0, 1, 2].flatMap((k) => [at.getX(i + k), at.getY(i + k), at.getZ(i + k)]), [a, b] = [[p[3] - p[0], p[4] - p[1], p[5] - p[2]], [p[6] - p[0], p[7] - p[1], p[8] - p[2]]];
      out.push({ name, p, n: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] });
    }
  }
  return out;
}
/** The first face a look meets: how far, and whether it is its front. */
function met(tris: Tri[], e: number[], d: number[]) {
  let far = Infinity, front = true;
  for (const { p, n } of tris) {
    const down = n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
    if (Math.abs(down) < 1e-12) continue;
    const t = (n[0] * (p[0] - e[0]) + n[1] * (p[1] - e[1]) + n[2] * (p[2] - e[2])) / down;
    if (t < 0.01 || t >= far) continue;
    const q = [0, 1, 2].map((k) => e[k] + d[k] * t);
    const inside = [0, 3, 6].every((i) => { const j = (i + 3) % 9, u = [0, 1, 2].map((k) => p[j + k] - p[i + k]), v = [0, 1, 2].map((k) => q[k] - p[i + k]); return (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] >= -1e-9; });
    if (inside) { far = t; front = down < 0; }
  }
  return { far, front };
}

test('nobody sees through a wall, on either side, near or far', () => {
  const plain = { id: 'plain', kind: 'garden', from: 1890, trust: 'known', source: '', line: [[0, 0], [9, 0], [15, 4]], height: 2.4, thick: 0.5, teeth: false, towers: [], gates: [] } as Wall;
  for (const w of [plain, ...dressed]) for (const detail of [0, 1, 2] as const) {
    const tris = drawn({ ...w, towers: [] }, detail), path = pathOf(w.line), holes: string[] = [];
    for (let k = 0; k < 60; k++) {
      const s = path.length * (k + 0.5) / 60, p = path.spot(s), high = w.heights ? 5 : w.height;
      const near = tris.filter((t) => [0, 3, 6].some((i) => Math.hypot(t.p[i] - p.x, t.p[i + 2] - p.z) < 26));
      for (const side of [-1, 1]) for (const [away, up, along] of [[1.2, 0.3, 0.4], [3, 1.7, -1.5], [6, 1.7, 3], [4, high + 3, 1]]) {
        const e = [p.x + p.nx * side * away + p.tx * along, up, p.z + p.nz * side * away + p.tz * along];
        for (const y of [0.3, 0.8, high - 1.3, high - 0.5, high - 0.05, high + 0.05]) {
          const d = [p.x - e[0], y - e[1], p.z - e[2]], hit = met(near, e, d);
          if (!hit.front && e[1] + d[1] * hit.far > 0.02) holes.push(`${s.toFixed(1)} m, ${side}, from ${up} to ${y.toFixed(2)}`);
        }
      }
    }
    assert.deepEqual(holes.slice(0, 5), [], `${w.id}, detail ${detail}: ${holes.length}`);
  }
});

test('the teeth are cut into the outer edge alone, and end where the street sees them', () => {
  const w = wall('prison-wall'), line: P[] = [[0, 0], [30, 0]], tris = drawn({ ...w, line, heights: undefined, height: 5, side: 1, gates: [] }, 0);
  // side 1: the right hand of the line, here the south
  const face = (z: number, y0: number, y1: number) => tris.filter((t) => [2, 5, 8].every((i) => Math.abs(t.p[i] - z) < 0.01) && Math.min(t.p[1], t.p[4], t.p[7]) >= y0 && Math.max(t.p[1], t.p[4], t.p[7]) <= y1).length / 2;
  assert.equal(face(w.thick / 2, 4.5, 5), 30); assert.equal(face(-w.thick / 2, 4.5, 5), 0);
});

test('its paints are known and it stays light', () => {
  for (const w of dressed) for (const [detail, most] of [[0, 9000], [1, 4500], [2, 400]] as const) {
    const tris = drawn(w, detail);
    assert.deepEqual([...new Set(tris.map((t) => t.name))].filter((name) => !(name in PALETTE)), []);
    assert.ok(tris.length > 8 && tris.length <= most, `${w.id}, detail ${detail}: ${tris.length}`);
  }
});

test('one walks in between the piers, not through the boarded gate', () => {
  const solids = new Solids({ houses: [], monuments: [], walls: WALLS.filter((w) => w.site === 'prison' && w.from <= 2026 && (w.to ?? 9999) > 2026) }), at = (p: P) => solids.blocked(toLngLat(...p), 1.7, () => 0);
  assert.equal(at(wall('prison-front-wall').gates[0].at), false);
  assert.equal(at(wall('prison-wall').gates[0].at), true); assert.equal(at([600, 342.7]), true);
});
