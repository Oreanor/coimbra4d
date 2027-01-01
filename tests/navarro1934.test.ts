import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { House, P, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { BRAGANCA_1899, BRAGANCA_FLOOR, TIVOLI_1929, navarro1934Plot } from '../lib/town/navarro1934.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { middle } from '../scripts/town/outlines.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';

// The first Hotel Bragança and the first Cinema Tivoli in 1934: sites/coimbra-timeline/dossiers/1934/station-1300.md.
const town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()) as Town;
const gone = JSON.parse(readFileSync(new URL('../data/gone-houses.json', import.meta.url), 'utf8')) as { id: string; from: number; to: number; outline: P[] }[];
const row = (id: string) => gone.find((g) => g.id === id)!;
const cinema = (): House => { const h = { ...town.houses.find((q) => q.seed === TIVOLI_1929)! }; delete h.lidar; delete h.front; return h; };
const hotel = (): House => {
  const o = row('plan34-13a').outline, [a, b] = o, w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (a[1] - b[1]) / w, nz = (b[0] - a[0]) / w;
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: (Math.atan2(-nx, nz) * 180 / Math.PI + 360) % 360, w, d: 12.4, floor: 20, foot: 19.8, floors: 3, seed: BRAGANCA_1899, kind: 'house', outline: o } as unknown as House;
};
const box = (h: House, year: number, detail: Detail) => {
  const kit = new MeshKit(); buildHouse(kit, h, year, detail, () => h.floor - 0.2); const names = new Set<string>(); let high = -Infinity, n = 0;
  for (const [name, q] of kit.finish()) { names.add(name); assert.ok(name in PALETTE || name.startsWith('cap') || name.startsWith('tile'), name); const p = q.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); high = Math.max(high, p.getY(i)); } }
  return { names, high, n };
};
test('the hotel is a rectangle of the plan, kept by its seed, and the sheds behind it do not enter it', () => {
  const r = row('plan34-13a'), o = r.outline; assert.equal(outlineSeed(middle(o) as [number, number]), BRAGANCA_1899); assert.ok(r.from <= 1934 && r.to > 1934 && r.to <= 1957);
  const side = (k: number) => { const a = o[k], b = o[(k + 1) % 4]; return [b[0] - a[0], b[1] - a[1]] as const; };
  for (let k = 0; k < 4; k++) { const a = side(k), b = side((k + 1) % 4); assert.ok(Math.abs(a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b) < 0.01); }
  const [u, v] = [side(0), side(1)], uu = Math.hypot(...u), vv = Math.hypot(...v);
  for (const p of row('plan34-13b').outline) { const x = p[0] - o[0][0], z = p[1] - o[0][1], s = (x * u[0] + z * u[1]) / uu, t = (x * v[0] + z * v[1]) / vv; assert.ok(s < 0.15 || s > uu - 0.15 || t > vv - 0.15, `${p}`); }
});
// (from afar no front of any house has its drawing: only the walls and the roof are left)
test('heights are those of the photographs', () => {
  for (const d of [0, 1] as const) { const a = box(hotel(), 1934, d).high - BRAGANCA_FLOOR, b = box(cinema(), 1934, d).high - 21.3; assert.ok(a > 16 && a < 17.2, `${a}`); assert.ok(b > 11.9 && b < 12.5, `${b}`); }
});
test('each level of detail is lighter than the one before', () => { for (const h of [hotel, cinema]) { const n = ([0, 1, 2] as const).map((d) => box(h(), 1934, d).n); assert.ok(n[0] > n[1] && n[1] > n[2] && n[0] < 26000, `${n}`); } });
test('only in 1934: the cinema of 1953 and every other house keep their own', () => {
  assert.equal(box(cinema(), 1934, 0).names.has('ironPale'), true); const other = town.houses.find((h) => h.seed !== TIVOLI_1929)!; assert.equal(navarro1934Plot(other), other);
  const late = box(cinema(), 1960, 0), now = box({ ...town.houses.find((q) => q.seed === TIVOLI_1929)! }, 2026, 0); assert.ok(late.high !== box(cinema(), 1934, 0).high && now.n > 0);
});
