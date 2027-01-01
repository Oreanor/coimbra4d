import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument, Street } from '../lib/town/city.ts';
import { aguiar, WIDE_BED } from '../lib/town/monuments/aguiar.ts';
import { BED, ISLAND, LAMPS, PORTAGEM_ISLAND_KINDS } from '../lib/town/monuments/portagemIsland.ts';
import { trainSections, tramSections } from '../lib/town/monuments/tram.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';

// The round island of the Largo da Portagem in 1933, ticket 1053; dossier: sites/coimbra-timeline/dossiers/era-details.md
const data = <T,>(name: string) => JSON.parse(readFileSync(`data/${name}.json`, 'utf8')) as T, monuments = data<Monument[]>('monuments'), item = (id: string) => monuments.find((m) => m.id === id)!;
const mosaic = item('portagem-mosaic-1913'), bed = item('portagem-bed-1913'), statue = item('aguiar'), slope = (x: number, z: number) => 0.1 + 0.044 * x - 0.012 * z + 0.05 * Math.sin(x / 4);
const drawn = (m: Monument, detail: 0 | 1 | 2, year = 1934) => { const kit = new MeshKit(); PORTAGEM_ISLAND_KINDS[m.kind](kit, m, slope, detail, year); return kit.finish(); };

test('the island lies round the statue and clear of the rails and posts of the tramway', () => {
  const a = statue.turn * Math.PI / 180, middle = [statue.at[0] - 2.36 * Math.sin(a), statue.at[1] + 2.36 * Math.cos(a)];
  for (const m of [mosaic, bed]) assert.ok(Math.hypot(m.at[0] - middle[0], m.at[1] - middle[1]) < 0.05, m.id);
  for (const s of data<Street[]>('streets').filter((s) => s.from <= 1934 && (s.to ?? Infinity) > 1934)) for (const t of [...tramSections(s), ...trainSections(s)]) {
    assert.ok(pathOf(t.line).nearest(mosaic.at).away > ISLAND + 1.2, `${s.id}: rails`);
    for (const p of t.posts ?? []) assert.ok(Math.hypot(p[0] - mosaic.at[0], p[1] - mosaic.at[1]) > ISLAND + 0.05, `${s.id}: post ${p}`);
  }
  assert.ok(LAMPS.every(([x, z]) => Math.hypot(x, z) < ISLAND - 0.3 && Math.hypot(x, z) > 12.9));
});

test('the wide bed takes the place of the narrow one, never both', () => {
  assert.equal(bed.to, WIDE_BED);
  const wide = (year: number) => { const kit = new MeshKit(); aguiar(kit, statue, () => 0, 1, year); let r = 0; for (const [, g] of kit.finish()) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i) + 2.36)); } return r; };
  assert.ok(wide(1934) < 3.6, 'no second bed under the wide one'); assert.ok(Math.abs(wide(1960) - 5.1) < 0.01, 'the bed of today');
});

test('sixty figures in a ring, light and dark in the shares of the photograph, nothing beyond the kerb', () => {
  const area = new Map<string, number>(); let far = 0;
  for (const [name, g] of drawn(mosaic, 0)) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) { const at = [0, 1, 2].map((k) => [p.getX(i + k), p.getZ(i + k)]), flat = Math.abs((at[1][0] - at[0][0]) * (at[2][1] - at[0][1]) - (at[2][0] - at[0][0]) * (at[1][1] - at[0][1])) / 2; for (const [x, z] of at) far = Math.max(far, Math.hypot(x, z)); if (at.every(([x, z]) => Math.hypot(x, z) > 8.49 && Math.hypot(x, z) < 12.73)) area.set(name, (area.get(name) ?? 0) + flat); } }
  const field = Math.PI * (12.72 ** 2 - 8.5 ** 2); assert.ok(Math.abs(area.get('setts')! / field - 1) < 0.01); const share = area.get('settsDark')! / field; assert.ok(share > 0.4 && share < 0.5, share.toFixed(3)); assert.ok(far < ISLAND + 0.01);
});

test('the mosaic lies just over the square all round, the bed on the mosaic, in known materials and its share of triangles', () => {
  for (const [m, most] of [[mosaic, [15000, 3100, 300]], [bed, [28000, 4000, 300]]] as const) for (const detail of [0, 1, 2] as const) {
    let n = 0; for (const [name, g] of drawn(m, detail)) {
      assert.ok(PALETTE[name], name); const p = g.getAttribute('position'); n += p.count / 3;
      if (m === mosaic && name === 'setts') for (let i = 0; i < p.count; i++) { const over = p.getY(i) - slope(p.getX(i), p.getZ(i)); assert.ok(over > 0.1 && over < 0.65, `${detail}: ${over.toFixed(2)}`); }
      if (m === bed) for (let i = 0; i < p.count; i++) assert.ok(Math.hypot(p.getX(i), p.getZ(i)) < BED + 0.1);
    }
    assert.ok(n <= most[detail], `${m.id} ${detail}: ${n}`);
  }
});
