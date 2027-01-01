import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { D, EAVES, GUTTER, RIDGE, W } from '../lib/town/monuments/republicaBooth.ts';

// The dark red booth at the head of Avenida Sá da Bandeira: sites/coimbra-timeline/dossiers/era-details-2026.md, ticket 1302
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[], booth = all.find((m) => m.id === 'praca-da-republica-booth')!;
const drawn = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[booth.kind](kit, booth, () => 0, detail, 2026); return kit.finish(); };
const box = (detail: 0 | 1 | 2, of?: string) => { let n = 0; const lo = [99, 99, 99], hi = [-99, -99, -99]; for (const [name, g] of drawn(detail)) { if (of ? name !== of : name === 'setts') continue; const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); } return { lo, hi, n }; };

test('the booth is as large as on the photograph at every distance', () => {
  for (const detail of [0, 1, 2] as const) {
    const { lo, hi, n } = box(detail); assert.ok(Math.abs(hi[1] - RIDGE) < 0.05, `${detail}: ${hi[1]}`); assert.ok(lo[1] < 0 && lo[1] > -0.3);
    assert.ok(Math.abs(hi[0] - W - EAVES) < 0.1 && Math.abs(hi[2] - D - EAVES) < 0.1 && Math.abs(lo[0] + hi[0]) < 0.05 && Math.abs(lo[2] + hi[2]) < 0.05, `${detail}: ${lo} ${hi}`);
    assert.ok(n < [9000, 400, 120][detail], `${detail}: ${n} triangles`);
  }
});
test('the roof rests on the eaves and the glass lies above the boards', () => {
  const round = box(1, 'setts'); assert.ok(round.hi[0] > W + 0.8 && round.hi[1] < 0.2 && round.lo[1] > 0, 'setts lie round its foot');
  const roof = box(0, 'bronzeWorn'), glass = box(0, 'ironGreen'); assert.ok(Math.abs(roof.lo[1] - GUTTER) < 0.04, String(roof.lo[1])); assert.ok(Math.abs(roof.hi[0] - W - EAVES) < 0.02 && Math.abs(roof.hi[2] - D - EAVES) < 0.02, `${roof.hi}`);
  assert.ok(glass.lo[1] > 2.4 && glass.hi[1] < 3 && glass.hi[0] < W + 0.02);
});
test('it stands by the corner of the square, clear of the road, from the first picture of it on', () => {
  assert.equal(booth.from, 2014); assert.equal(booth.to, undefined); const [x, z] = booth.at; assert.ok(Math.hypot(x - 475.5, z + 74.2) < 2.5); assert.ok(z > -84, 'the Metrobus road runs at -86');
});
