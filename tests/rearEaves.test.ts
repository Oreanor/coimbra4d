import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { REAR_EAVES } from '../lib/town/rearEaves.ts';
import type { House } from '../lib/town/city.ts';

const houses = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses as House[];

/** How far the head of a wall stands above the roof over it, m, at most. */
function above(h: House, edge: number) {
  const kit = new MeshKit(), ring = h.outline!, a = ring[edge], b = ring[(edge + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l;
  buildHouse(kit, h, 2026, 0, () => h.floor);
  const roof: number[][][] = [], wall: number[][][] = [];
  for (const [name, g] of kit.finish()) {
    const p = g.getAttribute('position'), tiled = /^(tile|slate|lead)/.test(name);
    for (let i = 0; i < p.count; i += 3) {
      const t = [0, 1, 2].map((j) => { const u = p.getX(i + j) - a[0], v = p.getZ(i + j) - a[1]; return [u * x + v * z, p.getY(i + j), v * x - u * z]; });
      if (!tiled) { if (t.every((v) => Math.abs(v[2]) < 0.02)) wall.push(t); continue; }
      if (Math.min(...t.map((v) => v[2])) > -1) continue;
      const cut = t.flatMap((q, j) => { const w = t[(j + 1) % 3], f = (-0.09 - q[2]) / (w[2] - q[2]); return (q[2] + 0.09) * (w[2] + 0.09) < 0 ? [[q[0] + (w[0] - q[0]) * f, q[1] + (w[1] - q[1]) * f]] : []; });
      if (cut.length === 2) roof.push(cut);
    }
  }
  const top = (lines: number[][][], u: number) => Math.max(-Infinity, ...lines.flatMap((s) => s.map((p, j) => [p, s[(j + 1) % s.length]]))
    .filter(([p, q]) => Math.abs(p[0] - q[0]) > 0.01 && u >= Math.min(p[0], q[0]) && u <= Math.max(p[0], q[0])).map(([p, q]) => p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0])));
  return Math.max(...Array.from({ length: 19 }, (_, i) => { const u = l * (i + 1) / 20, r = top(roof, u); return Number.isFinite(r) ? top(wall, u) - r : -Infinity; }));
}

test('the walls behind end under their own low eaves', () => {
  for (const [seed, drops] of Object.entries(REAR_EAVES)) {
    const h = houses.find((h) => h.seed === +seed)!;
    // Edge 4 of 168345074 lies on the plot added on Rua do Corpo de Deus, not on the outline of the map.
    assert.ok(h, seed);
    // 1561126634: a street corner under a level cornice; the hip runs down behind it.
    for (const edge of Object.keys(drops).filter((e) => h.outline![+e])) assert.ok(above(h, +edge) < (h.seed === 1561126634 ? 0.7 : 0.12), `${seed} ${edge} ${above(h, +edge).toFixed(2)}`);
  }
});
