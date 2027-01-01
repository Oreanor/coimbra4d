import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse, surveyedPlot } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Praça 8 de Maio in 1960: sites/coimbra-timeline/dossiers/year-1960/praca-8-de-maio-houses.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const of = (seed: number): House => { const h = { ...town.houses.find((q) => q.seed === seed)! }; delete h.lidar; if (h.front?.from === 2026) delete h.front; return h; };
const look = (seed: number, year: number, detail: Detail) => { const h = of(seed), kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.3); let high = -Infinity, n = 0; const names = new Map<string, number>(); for (const [name, q] of kit.finish()) { assert.ok(name in PALETTE, name); const p = q.getAttribute('position'); names.set(name, p.count); n += p.count; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); high = Math.max(high, p.getY(i)); } } return { high, n, names }; };

for (const [name, seed, low, top] of [['the corner house facing the café', 1988504841, 38, 42], ['the house with the arch over its shop', 1743333451, 32.6, 33.3], ['the house of the gallery', 1178387750, 32.4, 34.6]] as const) test(`${name}: its height, and less of it from afar`, () => {
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => look(seed, 1960, d));
  for (const b of [near, mid, far]) assert.ok(b.high > low && b.high < top, `${b.high}`);
  assert.ok(near.n > mid.n && mid.n >= far.n, `${near.n} ${mid.n} ${far.n}`);
});
test('the corner house had its dark shop fronts in 1960 only', () => {
  const dark = (year: number) => look(1988504841, year, 0).names.get('dark') ?? 0;
  assert.ok(dark(1960) > dark(1934)); assert.ok(dark(1960) > dark(2026));
});
test('the town house on the corner of the town hall is as it was in 1934', () => { assert.equal(look(765011182, 1960, 0).n, look(765011182, 1934, 0).n); });
test('three roof lights lie on the slope towards the café', () => { const h = surveyedPlot(of(1988504841), 1960), lights = h.front!.profile!.measured!.roof!.panels!; assert.equal(lights.length, 3); for (const p of lights) assert.ok(p.corner[1] > -177.6 && p.corner[1] < -170); });
