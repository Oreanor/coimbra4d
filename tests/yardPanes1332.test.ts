import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Town } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';

// Ticket 1332: in 1777 and 1873 the sashes to the yard have small panes like those to the street. Dossier: sites/coimbra-timeline/dossiers/era-details.md.
const read = (year: number) => { const file = new URL(`../public/y${year}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) as Town : undefined; };
for (const year of [1777, 1873]) test(`small panes behind, ${year}`, { skip: !read(year) }, () => {
  let houses = 0;
  for (const h of read(year)!.houses) {
    if (h.outline || h.open || h.land || h.front || h.floors < 2 || h.floors > 3 || houses >= 60) continue;
    const back = openings(new MeshKit(), h, year).find((s) => s.face === 'back'); if (!back) continue;
    const top = back.floors.length - 1, sashes = back.floors[top].filter((o) => o.pane === 'sash' && !o.rise); if (!sashes.length || sashes.length !== back.floors[top].length) continue;
    const a = h.turn * Math.PI / 180, out = [-Math.sin(a), Math.cos(a)], kit = new MeshKit(), y0 = h.floor + back.levels[top] + sashes[0].y0, y1 = h.floor + back.levels[top] + sashes[0].y1; buildHouse(kit, h, year, 0);
    // the bars stand before the glass: faces to the yard as high as the window, in the paint of the frames and as thin as a bar
    let bars = 0; for (const p of kit.parts.values()) for (let i = 0; i < p.length; i += 18) {
      if (p[i + 3] * out[0] + p[i + 5] * out[1] < 0.99) continue;
      const v = [0, 6, 12].map((k) => [p[i + k] * Math.cos(a) + p[i + k + 2] * Math.sin(a), p[i + k + 1]]), wide = Math.max(...v.map((q) => q[0])) - Math.min(...v.map((q) => q[0])), low = Math.min(...v.map((q) => q[1])), high = Math.max(...v.map((q) => q[1]));
      if (low > y0 - 0.06 && high < y1 + 0.06 && Math.abs(Math.min(wide, high - low) - 0.055) < 0.004) bars++;
    }
    houses++; assert.ok(bars / 2 / sashes.length >= 7, `${h.seed}: ${bars / 2} bars in ${sashes.length} windows`);
  }
  assert.ok(houses > 5, `${houses} houses looked at`);
});
