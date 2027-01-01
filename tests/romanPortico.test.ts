import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MAIN, mainStreet, SQUARE } from '../cities/coimbra/romanStreets.ts';
import { featuresOf } from '../cities/coimbra/architecture.ts';
import type { House, Street } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { pillared, porticoRise, shopRooms } from '../lib/town/romanPortico.ts';
import { BENCHES, crossings, romanStreet } from '../lib/town/romanWays.ts';
import { pathOf } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const streets = JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as { id: string; width: number; line: number[][] }[];
const at = (year: string): House[] => { const file = new URL(`../public/${year}/town.json.gz`, import.meta.url); return existsSync(file) ? JSON.parse(gunzipSync(readFileSync(file)).toString()).houses : []; };
const trade = (h: House) => h.kind === 'taberna' || h.kind === 'popina';
const shopsOf = (h: House, year: number) => openings(new MeshKit(), h, year).flatMap((s) => s.floors.flat()).filter((o) => o.pane === 'taberna');

test('the main streets are those of the map', () => {
  for (const m of [...MAIN, SQUARE]) { const s = streets.find((w) => w.id === m.id)!; assert.deepEqual([m.width, m.line], [s.width, s.line], m.id); }
});

test('a shop opens on a main street only, and nearly as wide as its room', () => {
  for (let l = 4; l < 24; l += 0.3) for (const left of [true, false]) {
    const { door, shops } = shopRooms(l, left), all = [...shops, ...(door === undefined ? [] : [{ u: door, half: 0.5 }])].sort((a, b) => a.u - b.u);
    assert.ok(all[0].u - all[0].half > -l / 2 + 0.2 && all.at(-1)!.u + all.at(-1)!.half < l / 2 - 0.2, `${l}`);
    for (let i = 1; i < all.length; i++) assert.ok(all[i].u - all[i].half - all[i - 1].u - all[i - 1].half > 0.3, `${l}: openings meet`);
    if (l > 7) for (const s of shops) assert.ok(s.half * 2 >= 2.4 && s.half * 2 <= 4, `${l}: ${s.half * 2}`);
  }
  for (const h of at('aeminium')) if (h.kind === 'taberna' && !mainStreet(h)) assert.equal(shopsOf(h, 100).length, 0, `${h.seed} on a lane`);
});

test('a walk behind pillars stays on its plot and ends in shops', () => {
  const town = at('aeminium'); let some = 0;
  for (const h of town.filter(trade)) {
    const deep = featuresOf(h, 100, 'roman').portico, rise = deep === undefined ? undefined : porticoRise(h, deep);
    if (rise === undefined) continue;
    some++; assert.ok(deep! >= 2.4 && deep! <= 3.2 && deep! < h.d - 3.9);
    const bays = pillared(h.w, { deep: deep!, rise, holes: () => [] }); for (let i = 1; i < bays.length; i++) assert.ok(Math.abs(bays[i].u - bays[i - 1].u - 2.45) < 0.9);
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit(); buildHouse(kit, h, 100, detail);
      const a = h.turn * Math.PI / 180, out = [Math.sin(a), -Math.cos(a)];
      for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getY(i))); const d = (p.getX(i) - h.at[0]) * out[0] + (p.getZ(i) - h.at[1]) * out[1]; assert.ok(d < 1.9, `${h.seed}: ${d.toFixed(2)} m out`); } }
    }
  }
  if (town.length) assert.ok(some >= 10, `${some} porticoes`);
});

test('a bench by the forum is in nobody\'s way', () => {
  for (const h of at('aeminium')) {
    const a = h.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    for (const [x, z] of BENCHES) {
      const u = (x - h.at[0]) * c + (z - h.at[1]) * s, out = (x - h.at[0]) * s - (z - h.at[1]) * c; if (Math.abs(u) > h.w / 2 + 1 || Math.abs(out) > 4) continue;
      assert.ok(out > 0.3, `${h.seed}: a bench in the wall`);
      for (const o of openings(new MeshKit(), h, 100)[0].floors[0]) if (o.y0 < 1) assert.ok(Math.abs(o.u - u) > o.half + 1.1 || Math.abs(o.u + u) > o.half + 1.1 && Math.abs(o.u - u) > o.half + 1.1, `${h.seed}: a bench before a door, ${u.toFixed(1)} ${o.u.toFixed(1)}`);
    }
  }
});

test('the drain runs under the main street, and the stones to cross by leave room for a cart', () => {
  const old = (streets as unknown as Street[]).filter((w) => (w.from ?? -999) <= 100 && (w.to ?? 9999) > 100); let n = 0;
  for (const way of old) {
    if (way.line.length < 2 || way.kind === 'square') continue;
    const path = pathOf(way.line), kit = new MeshKit(); n += crossings(way, path, old).length; romanStreet(kit, way, path, () => 0, 0, old, () => true);
    for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(p.getY(i) < 0.25); assert.ok(path.nearest([p.getX(i), p.getZ(i)]).away < way.width / 2 - 0.2, `${way.id}: off the paving`); } }
  }
  assert.ok(n >= 4 && n <= 12, `${n} crossings`);
});
