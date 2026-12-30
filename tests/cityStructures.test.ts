import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { prepare, type Input } from '../scripts/city/project.ts';
import { Solids } from '../lib/town/solids.ts';
import { Builder, whole, plotsOf } from '../lib/town/squares.ts';
import { buildWall } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

function fixture() {
  const data: Input = JSON.parse(readFileSync('cities/demo/project.json', 'utf8'));
  data.houses = [];
  data.streets = [];
  const dated = { source: 'plan', trust: 'known', from: 1600 } as const;
  data.models = [{ id: 'castle', blocks: [
    { bounds: [-4, -2, -2, 0], base: 0, top: 5, material: 'wallRough' },
    { bounds: [2, -2, 4, 0], base: 0, top: 5, material: 'wallRough' },
    { bounds: [-2, -2, 2, 0], base: 3, top: 5, material: 'stoneOld' },
  ] }];
  data.monuments = [{ ...dated, id: 'se-velha', at: [0, 0], turn: 0, model: 'castle' }];
  data.walls = [{ ...dated, id: 'wall-militares', face: 'white', line: [[5, 0], [12, 0]], height: 2, thick: .6 }];
  return data;
}

test('A dated custom gate leaves an opening between piers even with legacy IDs', () => {
  const { towns: [old, town], evidence, ground } = prepare(fixture(), '/test');
  assert.equal(old.monuments.length + old.walls.length, 0);
  assert.equal(evidence.get('today')!.find(e => e.kind === 'monument')?.id, 'se-velha');
  const solids = new Solids(town), y = town.monuments[0].floor;
  assert.equal(solids.met(0, 1, y + 1), undefined);
  assert.equal(solids.met(0, 1, y + 4), null);
  assert.equal(solids.met(-3, 1, y + 1), null);
  const builder = new Builder(town, ground), seen = new Set<number>();
  for (const [key, plot] of plotsOf(town)) {
    const mesh = whole(builder.build(key));
    assert.ok(mesh.at.every(Number.isFinite));
    if (mesh.at.some(v => Math.abs(v - y - 5) < .001)) seen.add(plot.detail);
  }
  assert.deepEqual([...builder.troubles], []);
  assert.equal(seen.size, 3);
  for (const detail of [0, 1, 2] as const) {
    const draw = (id: string) => {
      const kit = new MeshKit();
      buildWall(kit, { ...town.walls[0], id }, ground, detail, 2026);
      return [...kit.finish()].map(([key, g]) => [key, g.getAttribute('position').array]);
    };
    const material = draw('local/wall-militares');
    assert.ok(material.some(([key]) => key === 'white'));
    assert.deepEqual(material, draw('local/plain'));
  }
});

test('Registries are scoped per project and reject missing models and malformed geometry', () => {
  const data = fixture();
  const first = prepare(data, '/a').towns[1];
  const other = fixture();
  other.models![0].blocks[0].top = 9;
  assert.equal(prepare(other, '/b').towns[1].monuments[0].size[2], 9);
  assert.equal(first.monuments[0].size[2], 5);
  other.models![0].blocks[0].base = 11;
  assert.throws(() => prepare(other, '/test'), /block castle/);
  data.models = [];
  assert.throws(() => prepare(data, '/test'), /model for se-velha/);
});
