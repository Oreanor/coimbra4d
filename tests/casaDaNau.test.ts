import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { isCasaDaNau } from '../lib/town/casaDaNau.ts';
import type { House, Town } from '../lib/town/city.ts';

const YEARS = { y1570: 1570, y1660: 1660, y1777: 1777, y1873: 1873, y1934: 1934, today: 2026 };
const nau = (id: string) => (JSON.parse(gunzipSync(readFileSync(`public/${id}/town.json.gz`)).toString()) as Town).houses.find((h) => h.seed === 533677696)!;
const built = (h: House, year: number, detail: 0 | 1 | 2) => { const kit = new MeshKit(); buildHouse(kit, h, year, detail); return kit.finish(); };

test('Casa da Nau is one and the same house from 1570 to today, under the roof the laser measured', () => {
  for (const [id, year] of Object.entries(YEARS)) {
    const h = nau(id);
    assert.ok(isCasaDaNau(h, year), id);
    assert.equal(openings(new MeshKit(), h, year).length, 0);
    for (const detail of [0, 1, 2] as const) {
      const parts = built(h, year, detail);
      let top = -Infinity;
      for (const [, g] of parts) {
        const p = g.getAttribute('position');
        for (let i = 0; i < p.count; i++) {
          assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)));
          assert.ok(p.getX(i) > -243.4 && p.getX(i) < -228.6 && p.getZ(i) > 152 && p.getZ(i) < 176, `${id} ${p.getX(i)} ${p.getZ(i)}`);
          top = Math.max(top, p.getY(i));
        }
      }
      assert.ok(Math.abs(top - 67.06) < 0.02, `${id} ${top}`);
      // sashes only from the 18th century on
      assert.equal(parts.has('glass'), year >= 1750, id);
      // the stack of the first photograph
      assert.equal(parts.has('rough'), year === 1777 || year === 1873, id);
      assert.equal(parts.has('glassRoof'), year === 2026 && detail < 2, id);
    }
  }
});

test('the corner veranda is open over its parapet', () => {
  // in the vertical of the tip, between the rail and the little roof, there is only the column
  for (const [name, g] of built(nau('today'), 2026, 0)) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) + 234.3, p.getZ(i) - 153) < 1 && p.getY(i) > 62.35 && p.getY(i) < 62.9) assert.equal(name, 'stoneOld');
  }
});
