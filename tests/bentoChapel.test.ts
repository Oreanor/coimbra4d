import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { BENTO, bentoCuts } from '../lib/town/monuments/bentoChapel.ts';
import { inCut } from '../lib/town/groundCut.ts';
import type { Monument } from '../lib/town/city.ts';

// The cool house of the monks in the wood of the Botanical Garden, against the laser survey of 2024.
const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'botanic-cool-house')!;
const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), own = (x: number, z: number) => { const [u, v] = [x - it.at[0], z - it.at[1]]; return [oz * u - ox * v, ox * u + oz * v]; };
const build = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 1, detail, 2026); return [...kit.finish()]; };

test('its dome and its cornice are where the laser has them', () => {
  assert.deepEqual([it.at, it.turn, it.floor], [BENTO.at, BENTO.turn, BENTO.floor]);
  const meshes = build(0).map(([, g]) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))), ray = new THREE.Raycaster();
  for (const [x, z, h] of [[232.6, 372, 55], [232, 372.3, 55.3], [231.7, 373, 55.7], [231.5, 373.6, 55.9], [233.2, 372.5, 56], [232.5, 372.8, 56.1], [232, 373.5, 56.3], [234, 373.5, 56.4], [233.4, 374.2, 56.7], [234.9, 372.5, 54.4], [236.5, 372.1, 52.9], [227, 368, 51.6]]) {
    const [u, v] = own(x, z); ray.set(new THREE.Vector3(u, 20, v), new THREE.Vector3(0, -1, 0)); const [hit] = ray.intersectObjects(meshes);
    assert.ok(hit && Math.abs(hit.point.y + it.floor! - h) < 0.4, `${x}, ${z}: ${hit && (hit.point.y + it.floor!).toFixed(2)} for ${h}`);
  }
});
test('the hillside is left out in its cutting', () => {
  for (const year of [1660, 2026]) assert.ok(bentoCuts.some((c) => inCut(c, 233.2, 374.1, 53, year)));
  assert.ok(!bentoCuts.some((c) => inCut(c, 233.2, 374.1, 53, 1570)) && !bentoCuts.some((c) => inCut(c, 238, 380, 60, 2026)));
});
test('it is lighter from afar', () => {
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => build(d).reduce((n, [, g]) => n + g.getAttribute('position').count / 3, 0));
  assert.ok(near < 800 && mid < 380 && far < 150, `${near}, ${mid}, ${far}`);
});
