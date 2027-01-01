import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { groundFrom, MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { OLARIAS, PILLAR, RUNA, TANKS, WELLS } from '../lib/town/monuments/olarias.ts';
import { PALETTE } from '../lib/town/palette.ts';

type P = [number, number];
const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const gone = (read('gone-houses') as { id: string; from: number; to: number; outline: P[]; yard?: boolean; floors?: number }[]).filter((g) => g.id.startsWith('olarias-'));
const houses = gone.filter((g) => !g.yard), streets = (read('streets') as { id: string; from: number; to?: number; kind: string; width: number; line: P[] }[]);
const within = (r: P[], x: number, z: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const off = (p: P, a: P, b: P) => { const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v))); return Math.hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t); };

test('the workshops of the plan stand clear of one another, of the streets and of the tanks', () => {
  for (const year of [1777, 1873]) {
    const now = houses.filter((h) => h.from <= year && year < h.to), ways = streets.filter((s) => s.kind !== 'square' && s.from <= year && year < (s.to ?? Infinity)); let twice = 0, street = 0, tanks = 0;
    for (let x = -550; x < -400; x += 0.5) for (let z = -230; z < -60; z += 0.5) {
      const n = now.filter((h) => within(h.outline, x, z)).length; if (!n) continue; if (n > 1) twice += 0.25;
      if (ways.some((s) => s.line.some((b, i) => i && off([x, z], s.line[i - 1], b) < s.width / 2 - 1))) street += 0.25;
      if (TANKS.some((t) => within(t, x - OLARIAS.at[0], z - OLARIAS.at[1]))) tanks += 0.25;
    }
    assert.ok(twice < 6, `${year}: ${twice} m² twice`); assert.ok(street < 60, `${year}: ${street} m² in a street`); assert.ok(tanks < 12, `${year}: ${tanks} m² of tanks in a house`);
  }
});

test('tanks, wells, the brook and, before 1821, the stone are drawn on every level', () => {
  const rows = (read('monuments') as Monument[]).filter((m) => m.kind === 'olarias'); assert.equal(rows.length, 2); assert.equal(TANKS.length, 26); assert.equal(WELLS.length, 14); assert.equal(RUNA.length, 3);
  for (const m of rows) for (const detail of [0, 1, 2] as Detail[]) {
    const kit = new MeshKit(), year = m.from; MONUMENTS.olarias(kit, m, groundFrom(m.at, m.turn, m.floor!, () => m.floor!), detail, year); let high = 0;
    for (const [name, g] of kit.finish()) { assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))); if (Math.hypot(p.getX(i) - PILLAR[0], p.getZ(i) - PILLAR[1]) < 0.6) high = Math.max(high, p.getY(i)); } }
    assert.equal(high > 3, year < 1821, `${m.id} ${detail}`);
  }
});
