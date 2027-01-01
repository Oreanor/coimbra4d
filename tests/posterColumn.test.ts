import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The poster column by Estrada da Beira: sites/coimbra-timeline/dossiers/era-details.md
const read = (n: string) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const column = (read('monuments') as Monument[]).find((m) => m.id === 'beira-poster-column')!;
const middle = [column.at[0] - Math.sin(column.turn * Math.PI / 180) * 1.2, column.at[1] + Math.cos(column.turn * Math.PI / 180) * 1.2];

function drawn(detail: Detail, slope = 0) {
  const kit = new MeshKit(), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  MONUMENTS[column.kind](kit, column, (x) => x * slope, detail, 2026);
  let faces = 0; const paints: string[] = [];
  for (const [name, g] of kit.finish()) {
    const p = g.getAttribute('position'); paints.push(name); faces += p.count / 3;
    for (let i = 0; i < p.count; i++) for (const [k, v] of [p.getX(i), p.getY(i), p.getZ(i)].entries()) { assert.ok(Number.isFinite(v)); low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); }
  }
  return { low, high, faces, paints };
}

test('the column has its measured size at every distance, in known paints', () => {
  for (const detail of [0, 1, 2] as const) {
    const { low, high, faces, paints } = drawn(detail);
    assert.ok(Math.abs(high[1] - 6.28) < 0.05, `height ${high[1]}`);
    for (const k of [0, 2]) assert.ok(Math.abs(high[k] - low[k] - 2.4) < 0.12, `brim ${high[k] - low[k]}`);
    assert.ok(faces < [18000, 1500, 250][detail], `${detail}: ${faces}`);
    for (const name of paints) assert.ok(PALETTE[name], name);
  }
});

test('its foot goes into the ground on a slope', () => {
  for (const detail of [0, 1, 2] as const) assert.ok(drawn(detail, 0.1).low[1] < -0.1 * 0.86);
});

test('it stands where the panoramas and the air photograph show it, on the paved corner, not before 2009', () => {
  assert.ok(Math.hypot(middle[0] - 1968.74, middle[1] - 1227.3) < 0.05);
  assert.equal(column.from, 2009);
  const ring = (read('streets') as Street[]).find((s) => s.id === 'estrada-da-beira-raul-ferrao-corner')!.line;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > middle[1] !== b[1] > middle[1] && middle[0] < (b[0] - a[0]) * (middle[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  assert.ok(inside);
});
