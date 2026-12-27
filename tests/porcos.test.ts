import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import { stands } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { PLACES_TEXT } from '../lib/town/placeTexts.ts';
import { readCity } from '../scripts/town/bake.mjs';

const { monuments, streets, sites } = readCity(), SITE = 'santo-antoninho-dos-porcos', own = monuments.filter((m: { site?: string }) => m.site === SITE);
const at = (year: number) => own.filter((m: never) => stands(m, year)).map((m: { id: string }) => m.id).sort();
/** The land by the house, as the survey of 2024 has it: 84.4 m on the street, 81.4 m on the lower road. */
const land = (m: { floor?: number }) => (_x: number, z: number) => 85.6 - (m.floor ?? 85.6) - Math.max(0, -z) * 0.27;
function drawn(id: string, detail: 0 | 1 | 2) {
  const m = own.find((o: { id: string }) => o.id === id), kit = new MeshKit(); MONUMENTS[m.kind](kit, m, land(m), detail, 1934);
  return { m, parts: [...kit.finish()].map(([matter, g]) => ({ matter, p: g.getAttribute('position').array as Float32Array, n: g.getAttribute('position').count / 3, g })) };
}
const count = (d: ReturnType<typeof drawn>) => d.parts.reduce((all, { n }) => all + n, 0);

test('Santo Antoninho: what stands in which year', () => {
  assert.ok(sites.some((s: { id: string }) => s.id === SITE));
  assert.deepEqual(at(1777), [], 'nothing is known of the place before about 1845');
  assert.deepEqual(at(1873), ['beira-road-long-house', 'porcos-building', 'porcos-building-low', 'porcos-fair']);
  assert.deepEqual(at(1934), ['beira-road-long-house', 'porcos-chapel', 'porcos-house']); assert.deepEqual(at(2026), ['porcos-chapel', 'porcos-garage', 'porcos-house']);
  // what the maps do not name is marked as a guess
  for (const id of ['porcos-building', 'porcos-fair']) assert.equal(own.find((m: { id: string }) => m.id === id).trust, 'guess');
  for (const m of own) if (m.sign) for (const lang of ['en', 'pt', 'ru'] as const) assert.ok(PLACES_TEXT[m.id].about[lang].length > 60, `${m.id} ${lang}`);
});

test('Santo Antoninho: the old road to Beira goes by it until the street of 1910', () => {
  const near = (year: number) => streets.filter((s: never) => stands(s, year)).filter((s: { kind: string; line: [number, number][] }) => s.kind !== 'square' && s.line.some(([x, z]) => Math.hypot(x - 566, z - 708) < 8)).map((s: { id: string }) => s.id);
  for (const year of [1500, 1660, 1777, 1873]) assert.ok(near(year).includes('estrada-da-beira-velha'), String(year));
  assert.ok(near(1934).includes('rua-de-sao-jose')); assert.ok(!near(1934).includes('estrada-da-beira-velha')); assert.ok(near(2026).includes('bairro-de-sao-jose'));
});

test('Santo Antoninho: the drawings are whole, in named matters, and cheap', () => {
  let dear = 0;
  for (const { id } of own) for (const detail of [0, 1, 2] as const) {
    const d = drawn(id, detail);
    for (const { matter, p } of d.parts) { assert.ok(PALETTE[matter], `${id}: ${matter}`); assert.ok(p.every(Number.isFinite), `${id} at ${detail}`); }
    if (detail === 0 && /house|chapel/.test(id)) dear += count(d);
    if (detail > 0) assert.ok(count(d) < [0, 1100, 120][detail], `${id} at ${detail}: ${count(d)}`);
  }
  assert.ok(dear < 10_500, `house and chapel: ${dear} triangles`);
});

test('Santo Antoninho: house and chapel stand on their outlines, the eaves over the walls', () => {
  for (const id of ['porcos-house', 'porcos-chapel']) {
    const d = drawn(id, 0), m = d.m, M = frameOf(m.at, m.turn, m.floor), xs = m.outline.map((p: number[]) => p[0]), zs = m.outline.map((p: number[]) => p[1]), low = [Infinity, Infinity], high = [-Infinity, -Infinity]; let top = -Infinity;
    for (const { g } of d.parts) { g.applyMatrix4(M); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { low[0] = Math.min(low[0], p.getX(i)); high[0] = Math.max(high[0], p.getX(i)); low[1] = Math.min(low[1], p.getZ(i)); high[1] = Math.max(high[1], p.getZ(i)); top = Math.max(top, p.getY(i)); } }
    // its eaves and balconies reach out about a metre, the chapel's landing and steps five to the east
    assert.ok(low[0] > Math.min(...xs) - 1.2 && low[1] > Math.min(...zs) - 2.2 && high[1] < Math.max(...zs) + 1.2, `${id}: ${low} ${high}`);
    assert.ok(high[0] < Math.max(...xs) + (id === 'porcos-chapel' ? 5.6 : 1.2), `${id}: ${high}`);
    // measured off the photographs: the ridge at 95 m, the cross at 89.8 m over the sea
    assert.ok(Math.abs(top - (id === 'porcos-house' ? 95 : 89.8)) < 0.4, `${id}: ${top}`);
  }
});
