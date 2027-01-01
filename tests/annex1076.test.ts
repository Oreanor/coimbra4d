import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ARCOS_EAST, ARCOS_MIDDLE, SOFIA_CORNER, THEATRE_SIDE, annex1076Seeds, annex1934, annex1934Plot } from '../lib/town/annex1076.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../lib/town/houses.ts';
import type { House, P } from '../lib/town/city.ts';
import { frontFirst } from '../scripts/town/plots.mjs';

// The houses of 1934 beside buildings with a name (ticket 1076): dossiers/1934/beside-monuments-1076.md
const read = (name: string) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const gone = (read('gone-houses') as { id: string; from: number; to: number; floors: number; outline: P[] }[]).filter(g => g.id.startsWith('annex34-'));
const of = (id: string) => gone.find(g => g.id === `annex34-${id}`)!;
const rings: Record<number, string> = { [ARCOS_EAST]: 'arcos-east', [ARCOS_MIDDLE]: 'arcos-middle', [SOFIA_CORNER]: 'sofia-corner', [THEATRE_SIDE]: 'theatre-side' };
const house = (seed: number): House => {
  const outline = frontFirst(of(rings[seed]).outline) as P[], [a, b] = outline, w = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn: 0, w, d: 12, floor: 20, foot: 19.5, floors: 3, seed, kind: 'house', outline } as House;
};

test('the houses stand in 1934 and none outlives the building it leaned on or the clearing', () => {
  assert.equal(gone.length, 19);
  for (const g of gone) assert.ok(g.from <= 1934 && g.to > 1934 && g.to <= 1982, g.id);
  assert.equal(of('manga-east').to, 1935);
});

test('no street of 1934 has its middle under one of them', () => {
  const inside = ([x, z]: P, o: P[]) => o.reduce((c, [a, b], i) => { const [d, e] = o[(i || o.length) - 1]; return (b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a ? !c : c; }, false);
  for (const s of read('streets') as { id: string; from: number; to?: number; line: P[] }[]) {
    if (s.from > 1934 || (s.to ?? 9999) <= 1934 || !['rua-de-sao-bento', 'rua-olimpio-nicolau-rui-fernandes-1889', 'bairro-sousa-pinto-1860', 'rua-da-sofia'].includes(s.id)) continue;
    for (let i = 0; i + 1 < s.line.length; i++) for (let k = 0; k <= 40; k++) {
      const along = (j: 0 | 1) => s.line[i][j] + (s.line[i + 1][j] - s.line[i][j]) * k / 40, p: P = [along(0), along(1)];
      for (const g of gone) assert.ok(!inside(p, g.outline), `${s.id} in ${g.id}`);
    }
  }
});

test('the four photographed houses get their own fronts, others stay as they are', () => {
  assert.deepEqual([...annex1076Seeds].sort(), Object.keys(rings).map(Number).sort());
  for (const seed of annex1076Seeds) {
    const h = annex1934Plot(house(seed));
    assert.equal(h.front?.from, 1934);
    for (const detail of [0, 1, 2] as const) { const k = new MeshKit(); buildHouse(k, h, 1934, detail, () => 19.8); assert.ok(k.finish().size > (detail ? 0 : 3), `${seed} ${detail}`); }
  }
  const other = { ...house(SOFIA_CORNER), seed: 1 }, look = {} as never;
  assert.equal(annex1934Plot(other), other);
  assert.equal(annex1934(other, look), look);
});
