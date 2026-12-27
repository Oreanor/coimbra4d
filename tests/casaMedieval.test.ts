import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import { stands, type House, type Monument, type Street } from '../lib/town/city.ts';
import { casaFronts } from '../lib/town/monuments/casaMedieval.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { readCity, reliefOf, townOf } from '../scripts/town/bake.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { inside } from '../scripts/town/outlines.mjs';

const city = readCity(), own: Monument[] = city.monuments.filter((m: Monument) => m.site === 'casa-medieval');
const at = (year: number) => own.filter((m) => stands(m, year)).map((m) => `${m.id}, ${m.trust}`).sort();
function drawn(m: Monument, detail: 0 | 1 | 2, year: number, land = 0) {
  const kit = new MeshKit(); MONUMENTS[m.kind](kit, m, () => land, detail, year);
  return [...kit.finish()].map(([matter, g]) => ({ matter, n: g.getAttribute('position').count / 3, p: g.getAttribute('position').array as Float32Array }));
}
const count = (parts: ReturnType<typeof drawn>) => parts.reduce((all, { n }) => all + n, 0);
/** How far a point lies inside a lane, m; less than 0: outside. */
const within = (s: Street, x: number, z: number) => s.width! / 2 - Math.min(...s.line.slice(1).map((b, i) => { const a = s.line[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }));

test('Casa Medieval: what is known and what is guessed, year by year', () => {
  assert.deepEqual(at(1500), [], 'nothing says that it stood by 1500');
  assert.deepEqual(at(1660), ['casa-medieval-early, guess'], 'no paper has it before 1772');
  assert.deepEqual(at(1777), ['casa-medieval, known', 'casa-medieval-tip-early, restored']);
  for (const year of [1873, 1934, 2026]) assert.deepEqual(at(year), ['casa-medieval, known', 'casa-medieval-tip, known']);
});

test('Casa Medieval: the drawing is whole, in named colours, and cheap', () => {
  for (const m of own) for (const year of [1660, 1777, 1873, 1934, 2026]) if (stands(m, year)) for (const detail of [0, 1, 2] as const) {
    const parts = drawn(m, detail, year, year === 1660 ? -0.5 : 0), n = count(parts);
    for (const { matter, p } of parts) { assert.ok(PALETTE[matter], `${m.id}: ${matter}`); assert.ok(p.every(Number.isFinite), `${m.id}, ${year}, detail ${detail}`); }
    assert.ok(n > 10 && n < [6000, 900, 180][detail], `${m.id}, ${year}, detail ${detail}: ${n} triangles`);
  }
});

test('Casa Medieval: no brick and no timber frame is shown on its walls, for no photograph shows them', () => {
  for (const m of own) for (const { matter } of drawn(m, 0, 2026)) assert.ok(!/brick/.test(matter), `${m.id}: ${matter}`);
});

test('Casa Medieval: it stands by its lanes, and only what is over a man’s head hangs into them', () => {
  const [ground, ...storeys] = casaFronts(), house = own.find((m) => m.id === 'casa-medieval')!, M = frameOf(house.at, house.turn, house.floor!);
  const place = ([x, z]: readonly [number, number]) => { const e = M.elements; return [e[0] * x + e[8] * z + e[12], e[2] * x + e[10] * z + e[14]] as const; };
  for (const year of [1660, 1777, 2026]) for (const s of city.streets.filter((it: Street) => it.kind !== 'square' && stands(it, year)) as Street[]) {
    for (const p of ground) { const deep = within(s, ...place(p)); assert.ok(deep < 0.25, `${year}, ${s.id}: the wall stands ${deep.toFixed(2)} m in the lane`); }
    for (const line of storeys) for (const p of line) assert.ok(within(s, ...place(p)) < 1, `${year}, ${s.id}: a storey hangs too far out`);
  }
  // each storey further out than the wall of stone, at its right end more and more
  const right = casaFronts().map((line) => line[line.length - 1][1]); for (let i = 1; i < right.length; i++) assert.ok(right[i] > right[i - 1] + 0.1);
});

test('Casa Medieval: it leans on the wall of no. 8, and no house stands on its plot', async () => {
  const town = townOf(city, 2026, await groundOf(reliefOf('today')), null) as { houses: House[] }, plot = own.find((m) => m.id === 'casa-medieval')!.outline!, near = town.houses.filter((h) => Math.hypot(h.at[0] + 333, h.at[1] - 128) < 40);
  const mid = [plot.reduce((s, p) => s + p[0], 0) / plot.length, plot.reduce((s, p) => s + p[1], 0) / plot.length] as const;
  for (const h of near) if (h.outline) assert.ok(!inside(h.outline, ...mid), `a house of ${h.built} stands on it`);
  for (const corner of [plot[0], plot[2]]) assert.ok(near.some((h) => h.outline?.some((p) => Math.hypot(p[0] - corner[0], p[1] - corner[1]) < 0.4)), `no wall at ${corner}`);
});
