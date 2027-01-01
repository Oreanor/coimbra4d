import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { AXIS, LEFT, RIGHT } from '../lib/town/monuments/gracaChurch.ts';

// The church of Graça against the laser survey of 2024: heights over the floor of its entry (23.1 m), u across the front, z into the street.
const church = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')).find((m: { id: string }) => m.id === 'graca-church');
const build = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[church.kind](kit, church, () => -1.93, detail, 2026); return [...kit.finish()]; };
const parts = build(0), meshes = parts.map(([, g]) => new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })));
const top = (u: number, z: number) => 40 - new Raycaster(new Vector3(u, 40, z), new Vector3(0, -1, 0)).intersectObjects(meshes)[0].distance;

test('the roofs and the landing lie where the laser has them', () => {
  for (const [name, u, z, height] of [['ridge', .1, -20, 17.35], ['ridge at the back', .1, -35, 17.35], ['slope to the cloister', -4.5, -20, 15.47], ['eaves on the right', 6.6, -20, 14.2], ['landing', -2, 2.5, -.12]] as const)
    assert.ok(Math.abs(top(u, z) - height) < .15, `${name}: ${top(u, z).toFixed(2)} against ${height}`);
});

test('the front of bare stone is 8.6 m wide, its door in the middle, and the gable as high as measured', () => {
  assert.ok(Math.abs(RIGHT - LEFT - 8.64) < .05 && Math.abs((RIGHT + LEFT) / 2 - AXIS) < .05);
  const peak = Math.max(...[-.2, -.1, 0, .1].map(z => top(AXIS + .6, z - .2)));
  assert.ok(peak > 17.9 && peak < 18.9, peak.toFixed(2));
});

test('the words on the frieze are cut for the near level only, and few triangles far off', () => {
  const count = (d: 0 | 1 | 2, matter?: string) => build(d).reduce((s, [m, g]) => s + (matter && m !== matter ? 0 : (g.index ?? g.getAttribute('position')).count / 3), 0);
  assert.ok(count(0, 'stoneDark') > 800 && count(1, 'stoneDark') < 20 && count(2, 'stoneDark') === 0);
  assert.ok(count(0) < 14000 && count(1) < 2000 && count(2) < 300, [0, 1, 2].map(d => count(d as 0 | 1 | 2)).join(' '));
});
