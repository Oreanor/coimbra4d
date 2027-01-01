import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { onMarket, TRADE } from '../cities/coimbra/marketStreets.ts';
import type { House, Street, Town } from '../lib/town/city.ts';
import { houseLook } from '../lib/architecture/builders.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { well, WELLS } from '../lib/town/marketWays.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const streets = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[], file = new URL('../public/qulumriya/town.json.gz', import.meta.url);
const town: Town | undefined = existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()) : undefined, skip = town ? false : 'the town of 1000 is not built';
const counter = (h: House, year: number) => openings(new MeshKit(), h, year)[0].floors[0].filter((o) => o.pane === 'shutter');

test('the street of the shops is that of the map', () => {
  for (const t of TRADE) assert.deepEqual(streets.find((s) => s.id === t.id)!.line, t.line, t.id);
});

test('shops of 1000 open on the market alone, door and counter apart, heads clear under the boards', { skip }, () => {
  let shops = 0;
  for (const h of town!.houses) {
    const c = counter(h, 1000); if (!c.length) continue;
    shops++; assert.ok(h.kind === 'room' && onMarket(h), `${h.seed}`);
    const row = openings(new MeshKit(), h, 1000)[0].floors[0]; assert.equal(row.length, 2);
    assert.ok(Math.abs(row[0].u - row[1].u) > row[0].half + row[1].half + 0.2 && row.every((o) => Math.abs(o.u) + o.half < h.w / 2 - 0.3), `${h.seed}`);
    const look = houseLook({ layout: 'closedFront' }, h, { counter: true }); assert.ok(look.awning!.y < look.floors[0] - 0.2 && look.awning!.y - 0.34 > 1.9 && look.awning!.y > Math.max(...row.map((o) => o.y1)) + 0.05, `${h.seed}: boards at ${look.awning!.y}`);
    for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); buildHouse(kit, h, 1000, detail); for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getY(i))); } }
  }
  assert.ok(shops >= 2, `${shops} shops`);
});

test('a well stands on open ground, out of the way of the streets', { skip }, () => {
  for (const { id, at: [x, z] } of WELLS) {
    assert.ok(town!.streets.some((w) => w.id === id && w.kind === 'square'), id);
    for (const w of town!.streets) if (w.kind !== 'square' && w.line.length > 1) assert.ok(pathOf(w.line).nearest([x, z]).away > w.width / 2 + 1.5, `${id}: on ${w.id}`);
    for (const h of town!.houses) { const a = h.turn * Math.PI / 180, dx = x - h.at[0], dz = z - h.at[1], u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); assert.ok(Math.abs(u) > h.w / 2 + 2 || v < -2 || v > h.d + 2, `${id}: by house ${h.seed}`); }
    for (const detail of [0, 1, 2] as const) { const kit = new MeshKit(); well(kit, (p) => p * 0.05, [x, z], detail); for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); g.computeBoundingBox(); assert.ok(g.boundingBox!.max.y - g.boundingBox!.min.y < 3); } }
  }
});
