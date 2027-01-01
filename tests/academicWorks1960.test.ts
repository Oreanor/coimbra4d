import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { COURT, HEAPS, SHED, STACKS, WALK } from '../lib/town/monuments/academicWorks.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The Instalações Académicas on 13 May 1960: Silva 2018, figs. 5.14, 5.34, 5.35 and 5.36 (sites/coimbra-timeline/dossiers/year-1960/instalacoes-academicas.md).
const read = (file: string) => JSON.parse(readFileSync(new URL('../data/' + file + '.json', import.meta.url), 'utf8'));
const site = (read('monuments') as Monument[]).filter((m) => m.site === 'students'), find = (id: string) => site.find((m) => m.id === id)!;
type Parts = Map<string, ArrayLike<number> & { length: number }>;
function draw(id: string, year: number, detail: Detail = 0): Parts {
  const kit = new MeshKit(), m = find(id);
  MONUMENTS[m.kind](kit, m, (x, z) => 0.02 * x - 0.015 * z, detail, year);
  return new Map([...kit.finish()].map(([key, g]) => [key, g.getAttribute('position').array.slice(0, g.getAttribute('position').count * 3)]));
}
const top = (parts: Parts) => Math.max(...[...parts.values()].map((p) => { let t = -Infinity; for (let i = 1; i < p.length; i += 3) t = Math.max(t, p[i]); return t; }));
const inside = ([x, z]: readonly [number, number], ring: readonly (readonly [number, number])[]) => ring.reduce((c, [a, b], i) => { const [u, v] = ring[(i + ring.length - 1) % ring.length]; return (b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a ? !c : c; }, false);

test('In 1960 the canteen and the students\' wing stand, the court is a building site and there is no garden yet', () => {
  const at = (year: number) => site.filter((m) => stands(m, year)).map((m) => m.id).sort();
  assert.deepEqual(at(1960), ['aac', 'aac-cantinas', 'aac-obra-1960', 'aac-oliveira', 'aac-south', 'tagv', 'tagv-ensaios']);
  assert.ok(at(1962).includes('aac-jardim') && !at(1962).includes('aac-obra-1960'));
  assert.ok(read('cards/associacao-academica').of.includes('aac-obra-1960'));
  // no grown trees in the middle of the works
  const park = read('greens').find((g: { id: string }) => g.id === 'osm-park-30');
  assert.ok(park.from > 1960);
});

test('Before its opening in 1961 nothing of the theatre rises above the gallery seen in the photograph', () => {
  const limit = find('aac-oliveira').floor! + 3.4;
  for (const id of ['tagv', 'tagv-ensaios']) for (const detail of [0, 1, 2] as const) {
    const now = draw(id, 1960, detail), later = draw(id, 1961, detail);
    assert.ok(!now.has('glass') && !now.has('limeSand') && !now.has('marble'), id);
    assert.ok(later.has('glass') && top(later) > 6, id);
  }
  // the scaffold on the far side is poles alone; the walls stay below the line of the deck
  const walls = new Map([['concrete', draw('tagv', 1960).get('concrete')!]]);
  assert.ok(find('tagv').floor! + top(walls) < limit);
});

test('The top floor of the canteen wing hangs over a railed gallery', () => {
  const depth = find('aac-oliveira').size[1], parts = draw('aac-oliveira', 1960);
  const far = (key: string, low: number, high: number) => { const p = parts.get(key)!; let z = Infinity; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > low && p[i + 1] < high) z = Math.min(z, p[i + 2]); return -depth - z; };
  assert.ok(far('ironWhite', 4.3, 4.5) > 0.5, 'the rail stands beyond the floor above');
  // the glass of the gallery lies well behind the face of the top floor
  const p = parts.get('glass')!; let wall = Infinity;
  for (let i = 0; i < p.length; i += 3) if (p[i + 1] > 4.04 && p[i + 1] < 6 && p[i + 2] < -depth / 2) wall = Math.min(wall, p[i + 2]);
  assert.ok(wall + depth > 1.9 && wall + depth < 2.1);
});

test('The building site keeps to its plot and renders at every distance', () => {
  const ring = COURT;
  for (const p of [...WALK, SHED.at, ...STACKS.map(([at]) => at), ...HEAPS.map(([at]) => at)]) assert.ok(inside(p, ring), String(p));
  // the shed stands clear of the finished walls
  for (const id of ['tagv', 'tagv-ensaios', 'aac-cantinas', 'aac-oliveira']) assert.ok(!inside(SHED.at, (find(id) as Monument & { outline: [number, number][] }).outline), id);
  for (const id of ['tagv', 'tagv-ensaios', 'aac-obra-1960', 'aac-oliveira']) for (const detail of [0, 1, 2] as const) {
    const parts = draw(id, 1960, detail); let n = 0;
    for (const [key, p] of parts) { assert.ok(PALETTE[key], key); for (let i = 0; i < p.length; i++) assert.ok(Number.isFinite(p[i])); n += p.length / 9; }
    assert.ok(n > 0 && n < [5200, 2400, 700][detail], `${id} ${detail} ${n}`);
  }
});
