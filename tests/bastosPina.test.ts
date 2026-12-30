import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House } from '../lib/town/city.ts';

const plot = { seed: 173541035, at: [575.45, 602.45], turn: 167.7, w: 23.85, d: 34.88, floor: 93.83, foot: 93.07, floors: 3, kind: 'house', built: 1886, joined: [false, false],
  outline: [[563.8, 605], [587.1, 599.9], [580.2, 565.7], [557, 570.8]] } as unknown as House;
const draw = (year: number, detail: 0 | 1 | 2) => {
  const kit = new MeshKit(); buildHouse(kit, plot, year, detail, () => 93.4);
  let top = -Infinity, faces = 0; const names = new Set<string>();
  for (const [name, g] of kit.finish()) {
    names.add(name); const p = g.getAttribute('position'); faces += p.count / 3;
    for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); top = Math.max(top, p.getY(i)); }
  }
  return { top, faces, names };
};

test('the palace of Bastos Pina keeps the laser ridge in both years, and the grey metal roof at the back only in 2026', () => {
  for (const detail of [0, 1, 2] as const) {
    assert.ok(Math.abs(draw(2026, detail).top - 109.5) < 0.1);
    assert.ok(Math.abs(draw(1934, detail).top - 109.3) < 0.1);
  }
});
test('its far copies are lighter, and it has its own walls only in the years of the study', () => {
  const [near, mid, far] = [0, 1, 2].map((d) => draw(2026, d as 0 | 1 | 2).faces);
  assert.ok(near < 60000 && mid < near / 2 && far < mid / 2, `${near} ${mid} ${far}`);
  assert.ok(draw(2026, 0).names.has('rose') && !draw(1900, 0).names.has('rose'));
});
test('its two light wells are open to the sky at every distance, and nothing but them and the gutter is left without a roof', () => {
  // the wells of the plan, taken 0.4 m in from the walls of the orthophoto
  const front = Math.hypot(6.8, 34.2), s = [6.8 / front, 34.2 / front], d = [s[1], -s[0]];
  const at = (a: number, b: number) => [557 + d[0] * a + s[0] * b, 570.8 + d[1] * a + s[1] * b];
  for (const year of [1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, plot, year, detail);
    const tiles = kit.finish().get('tile')!.getAttribute('position');
    const over = ([x, z]: number[]) => {
      for (let i = 0; i < tiles.count; i += 3) {
        const p = [0, 1, 2].map((k) => [tiles.getX(i + k), tiles.getZ(i + k)]), side = p.map((a, k) => { const b = p[(k + 1) % 3]; return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); });
        if (side.every((v) => v >= 0) || side.every((v) => v <= 0)) return true;
      }
      return false;
    };
    for (const a of [9.2, 11.3, 13.6]) for (const b of [8.6, 10.5, 12.4, 22.7, 24.6, 26.5]) assert.ok(!over(at(a, b)), `${year} ${detail}: a roof over the well at ${a} ${b}`);
    for (const [a, b] of [[2, 3], [2, 17], [6, 17], [11, 17.5], [16, 3], [16, 32], [15.5, 17], [20, 8]]) assert.ok(over(at(a, b)), `${year} ${detail}: no roof at ${a} ${b}`);
  }
});
test('no tiled face of it is folded, upright or turned downwards', () => {
  for (const year of [1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, plot, year, detail);
    const g = kit.finish().get('tile')!, p = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i += 3) {
      const [ax, ay, az] = [p.getX(i + 1) - p.getX(i), p.getY(i + 1) - p.getY(i), p.getZ(i + 1) - p.getZ(i)];
      const [bx, by, bz] = [p.getX(i + 2) - p.getX(i), p.getY(i + 2) - p.getY(i), p.getZ(i + 2) - p.getZ(i)];
      const c = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx], area = Math.hypot(...c) / 2;
      assert.ok(area > .01, `${year} ${detail}: a face without area`);
      assert.ok(Math.abs(c[1]) / area / 2 > .6 && n.getY(i) > .6, `${year} ${detail}: a face too steep, ${n.getY(i)}`);
    }
  }
});
test('nothing shows the sky between its parapet and its tiles: a level ray meets the house within 1.2 m of every side', () => {
  const ring = plot.outline!, c = [572, 585.3];
  for (const year of [1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, plot, year, detail);
    const faces: number[][][] = [];
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) { const f = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]); if (Math.max(...f.map((v) => v[1])) > 105.4 && Math.min(...f.map((v) => v[1])) < 107) faces.push(f); } }
    for (let i = 0; i < 4; i++) {
      const a = ring[i], b = ring[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
      if ((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1] < 0) n = n.map((v) => -v);
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let t = 1.53; t < l - 1; t += 2.17) for (let y = 105.87; y < 106.65; y += .07) {
        // each face cut at the level y, the cut crossed with the ray that runs inwards from 0.5 m outside
        const met = faces.some((f) => {
          const cut = [0, 1, 2].flatMap((k) => { const p = f[k], q = f[(k + 1) % 3]; if ((p[1] - y) * (q[1] - y) >= 0) return []; const w = (y - p[1]) / (q[1] - p[1]), x = p[0] + (q[0] - p[0]) * w - a[0], z = p[2] + (q[2] - p[2]) * w - a[1]; return [[x * u[0] + z * u[1] - t, x * n[0] + z * n[1]]]; });
          if (cut.length < 2 || cut[0][0] * cut[1][0] > 0) return false;
          const w = cut[0][0] / (cut[0][0] - cut[1][0] || 1), d = cut[0][1] + (cut[1][1] - cut[0][1]) * w;
          return d > -.5 && d < 1.2;
        });
        assert.ok(met, `${year} ${detail}: the sky through side ${i} at ${t.toFixed(1)} m, ${y.toFixed(2)}`);
      }
    }
  }
});
