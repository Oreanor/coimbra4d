import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { LATE } from '../lib/town/monuments/late.ts';
import type { Monument } from '../lib/town/city.ts';

const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
// The faces of a closed body balance: what looks one way is as large as what looks the other. A wall without its back does not.
test('the free walls of the ruins of 650 have both their sides', () => {
  for (const id of ['arena-late', 'theatre-late', 'baths-late', 'water-late']) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), m = all.find((k) => k.id === id)!, sum = [0, 0]; let area = 0; LATE[m.kind](kit, m, () => 0, detail, 650);
    for (const [, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i += 3) {
        const at = (k: number) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)], [a, b, c] = [at(0), at(1), at(2)], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
        const x = (u[1] * w[2] - u[2] * w[1]) / 2, y = (u[2] * w[0] - u[0] * w[2]) / 2, z = (u[0] * w[1] - u[1] * w[0]) / 2; sum[0] += x; sum[1] += z; area += Math.hypot(x, y, z);
      }
    }
    assert.ok(Math.hypot(...sum) < area * 1e-3, `${id}, ${detail}: ${sum} of ${area}`);
  }
});

// The forum keeps its paving and so never balances: look at it level from its four sides, the first thing met must face the eye.
test('no wall or roof of the forum of 650 is seen from behind', () => {
  const m = all.find((k) => k.id === 'forum-late')!, step = 0.12;
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), near = [0, 1, 2, 3].map(() => new Map<string, [number, boolean]>()); LATE[m.kind](kit, m, () => 0, detail, 650);
    for (const [, g] of kit.finish()) {
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i += 3) for (const [axis, across] of [[0, 2], [2, 0]]) {
        const q = [0, 1, 2].map((k) => { const v = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]; return [v[across], v[1], v[axis]]; }), [a, b, c] = q;
        const twice = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(twice) < 1e-6) continue;
        const faces = axis === 2 ? twice > 0 : twice < 0; // towards the positive end of the axis
        const lo = [0, 1].map((k) => Math.ceil(Math.min(...q.map((v) => v[k])) / step)), hi = [0, 1].map((k) => Math.floor(Math.max(...q.map((v) => v[k])) / step));
        for (let u = lo[0]; u <= hi[0]; u++) for (let y = Math.max(lo[1], 2); y <= hi[1]; y++) {
          const s = ((b[0] - a[0]) * (y * step - a[1]) - (b[1] - a[1]) * (u * step - a[0])) / twice, r = ((c[0] - b[0]) * (y * step - b[1]) - (c[1] - b[1]) * (u * step - b[0])) / twice, t = 1 - r - s;
          if (r < 0 || s < 0 || t < 0) continue;
          const far = r * a[2] + t * b[2] + s * c[2];
          for (const end of [0, 1]) {
            const seen = near[(axis ? 2 : 0) + end], key = `${u},${y}`, was = seen.get(key), d = end ? -far : far;
            if (!was || d < was[0] - 1e-4) seen.set(key, [d, end ? faces : !faces]); else if (d < was[0] + 1e-4 && (end ? faces : !faces)) was[1] = true;
          }
        }
      }
    }
    const back = near.map((v) => [...v.values()].filter(([, front]) => !front).length * step * step);
    assert.ok(Math.max(...back) < 0.3, `${detail}: ${back.map((v) => v.toFixed(2))} m² from behind`);
  }
});
