import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, P } from '../lib/town/city.ts';
import type { Green } from '../lib/town/greens.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { LAWN, YOUNG } from '../lib/town/monuments/regrasAvenue.ts';
import { LAMP_POST, SAPLINGS, SHRUBS, turf } from '../lib/town/monuments/seNovaGarden.ts';
import { PALETTE } from '../lib/town/palette.ts';

const read = <T>(f: string) => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8')) as T;
const greens = read<Green[]>('greens'), stands = (g: { from?: number; to?: number }, year: number) => (g.from ?? 0) <= year && year < (g.to ?? 9999);
const inside = (x: number, y: number, r: readonly P[]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };

test('the young plants of João das Regras stand on its lawn, and none is as tall as a grown tree', () => {
  const all = [...YOUNG.conifers, ...YOUNG.saplings, ...YOUNG.shrubs]; assert.equal(all.length, 14);
  for (const [x, z, tall] of all) { assert.ok(inside(x, z, LAWN), `${x} ${z}`); assert.ok(tall >= 0.3 && tall < 4); }
});

test('on the bank before the New Cathedral everything grows out of the grass, and the lamp stands on the square', () => {
  for (const [x, z] of [...SAPLINGS, ...SHRUBS] as readonly (readonly number[])[]) { const y = turf(x, z); assert.ok(y > 1.1 && y < 5.1, `${x} ${z}: ${y}`); }
  assert.ok(Math.abs(turf(...(LAMP_POST.at as unknown as [number, number])) - 5.76) < 1e-9);
});

test('the garden of the New Cathedral is drawn in known colours, near by and farther off, and only about 1960', () => {
  const it = read<Monument[]>('monuments').find((m) => m.kind === 'seNovaGarden')!;
  assert.ok(stands(it, 1960) && !stands(it, 1934) && !stands(it, 2026));
  const count = ([0, 1, 2] as Detail[]).map((detail) => { const kit = new MeshKit(); MONUMENTS.seNovaGarden(kit, it, () => 0, detail, 1960); let n = 0; for (const [name, g] of kit.finish()) { assert.ok(name in PALETTE, name); n += g.getAttribute('position').count / 3; } return n; });
  assert.ok(count[0] > count[1] && count[1] > 100 && count[2] === 0, String(count));
});

test('on the left bank of 1960 stand the oranges and poplars of the air view, not the park of today', () => {
  const on = (year: number) => new Set(greens.filter((g) => stands(g, year)).map((g) => g.id));
  for (const id of ['osm-park-32', 'osm-park-33']) { assert.ok(!on(1960).has(id)); assert.ok(on(2026).has(id)); }
  for (const id of ['santa-clara-oranges-1955', 'santa-clara-poplars-1955', 'rua-larga-young-1957']) { assert.ok(on(1960).has(id)); assert.ok(!on(2026).has(id)); }
  // the first row of the orchard by the card of 1957, and the wood above the bridge
  const ring = (id: string) => greens.find((g) => g.id === id)!.ring!;
  for (const [x, z] of [[-577.8, 597.4], [-568.4, 589.3], [-500, 680]]) assert.ok(inside(x, z, ring('santa-clara-oranges-1955')), `${x} ${z}`);
  assert.ok(inside(-430, 530, ring('santa-clara-poplars-1955')));
});
