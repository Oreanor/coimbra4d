import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const rows = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as { id: string; kind: string; from: number }[];
/** Heights over places of the building's own frame, from above. */
function heights(kind: string, detail: 0 | 1 | 2, foot: number) {
  const kit = new MeshKit(), tris: number[][][] = []; MONUMENTS[kind](kit, {} as never, () => foot, detail, 2026);
  for (const [m, g] of kit.finish()) { assert.ok(PALETTE[m], m); const a = g.getAttribute('position'); for (let i = 0; i < a.count; i += 3) tris.push([0, 1, 2].map((k) => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)])); }
  return { count: tris.length, over: (x: number, z: number) => Math.max(...tris.map(([a, b, c]) => {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) return -Infinity;
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
    return u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6 ? a[1] * u + b[1] * v + c[1] * (1 - u - v) : -Infinity;
  })) };
}
// places and heights of the laser survey of 2024, over the floor of each building
const SEEN: Record<string, { foot: number; most: number[]; at: number[][] }> = {
  busWorks: { foot: -0.2, most: [1500, 600, 300], at: [[-49.5, -20, 8.7], [-41, -40, 6.5], [0.5, -20, 8.8], [10, -50, 6.3], [18, -20, 10.3], [40, -40, 7.3], [0.5, -80, 8.8]] },
  foundry: { foot: -0.8, most: [1500, 600, 300], at: [[-49, -30, 9.4], [-37.6, -30, 6.9], [4, -20, 8.9], [18.4, -50, 7.6], [49.4, -30, 8.15], [0, -2, 4.75]] },
  forumCoimbra: { foot: -6, most: [12000, 4000, 800], at: [[50, -40, 17.8], [70, -20, 15.1], [72, 9, 11.2], [21, 27, 10.4], [-55, 40, 12.1], [-91, -35, 0.6], [110, 9, 0.1], [30, -83, 8.9], [20, -20, 6.1]] },
};

test('the roofs of the bus workshop, the foundry and Forum Coimbra keep the heights of the laser survey', () => {
  for (const [kind, { foot, most, at }] of Object.entries(SEEN)) for (const detail of [0, 1, 2] as const) {
    const h = heights(kind, detail, foot); assert.ok(h.count <= most[detail], `${kind} ${detail}: ${h.count} triangles`);
    for (const [x, z, y] of at) assert.ok(Math.abs(h.over(x, z) - y) < (detail ? 1.1 : 0.5), `${kind}, detail ${detail}: ${h.over(x, z).toFixed(2)} over ${x}, ${z}, not ${y}`);
  }
});

test('none of the three stands before its time', () => {
  for (const [id, from] of [['bus-works', 1988], ['foundry-coselhas', 1955], ['forum-coimbra', 2006]] as const) assert.equal(rows.find((r) => r.id === id)?.from, from);
});
