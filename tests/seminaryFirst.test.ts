import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { seminary, seminaryChurch } from '../lib/town/monuments/seminary.ts';
import type { Monument } from '../lib/town/city.ts';

const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'seminary' || m.kind === 'seminaryChurch');
const at = (y: number) => all.filter((m) => m.from <= y && y < (m.to ?? 9999)).map((m) => m.id);
const draw = (m: Monument) => { const kit = new MeshKit(); (m.kind === 'seminary' ? seminary : seminaryChurch)(kit, m, () => -0.2, 0, m.from); return [...kit.finish()]; };
/** the highest point of a matter on the front between the towers and the ends, where nothing but the walls stands */
const wallTop = (m: Monument, matter: string) => { let top = -9; for (const [key, g] of draw(m)) if (key === matter) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) > 18 && p.getZ(i) > -1) top = Math.max(top, p.getY(i)); } return top; };

test('the seminary has two floors to the front till the works of Bishop Bastos Pina', () => {
  assert.deepEqual([1660, 1777, 1873, 1934, 2026].map((y) => at(y).sort()), [[], ['seminary-1765', 'seminary-church-1765'], ['seminary-1765', 'seminary-church-1765'], ['seminary', 'seminary-church'], ['seminary', 'seminary-church']]);
});
test('its first walls are red and end at the cornice, the later ones white and end over the attic', () => {
  const [first, later] = ['seminary-1765', 'seminary'].map((id) => all.find((m) => m.id === id)!);
  assert.ok(Math.abs(wallTop(first, 'red') - 11.15) < 0.1, `${wallTop(first, 'red')}`); assert.ok(Math.abs(wallTop(later, 'white') - 13.4) < 0.1, `${wallTop(later, 'white')}`);
  assert.equal(wallTop(later, 'red'), -9);
});
test('its roofs and its church stand as the laser has them', () => { // the survey of 2024, metres over the floor (dossiers/seminary)
  const meshes = ['seminary', 'seminary-church'].flatMap((id) => { const m = all.find((q) => q.id === id)!, kit = new MeshKit(); (m.kind === 'seminary' ? seminary : seminaryChurch)(kit, m, () => -0.2, 0, 2026); return [...kit.finish()].map(([, g]) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))); });
  const ray = new THREE.Raycaster();
  for (const [x, z, h] of [[-22, -30, 15.5], [22, -40, 15.5], [-27, -30, 14.1], [17, -30, 13.8], [0, -54.4, 16.2], [10, -7, 15.6], [10, -12, 13.8], [0, -4, 16.8], [4, -12, 17.7], [-2, -10, 18.7], [0, -12, 23.5], [0, -21, 12.6], [4, -22, 11], [8, -22, 8.35]]) {
    ray.set(new THREE.Vector3(x + 0.03, 40, z + 0.02), new THREE.Vector3(0, -1, 0)); const [hit] = ray.intersectObjects(meshes);
    assert.ok(hit && Math.abs(hit.point.y - h) < 0.5, `${x}, ${z}: ${hit?.point.y.toFixed(2)} for ${h}`);
  }
});
test('the cornice of the towers is bent over the openings, every second gable of the attic is pointed', () => { // plate no. 528
  const m = all.find((q) => q.id === 'seminary')!, meshes = draw(m).map(([, g]) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))), ray = new THREE.Raycaster();
  const top = (x: number, z: number) => { ray.set(new THREE.Vector3(x, 40, z), new THREE.Vector3(0, -1, 0)); return ray.intersectObjects(meshes)[0].point.y; };
  for (const s of [-1, 1]) {
    assert.ok(Math.abs(top(s * 15.45 + 0.02, 0.35) - 17) < 0.05 && Math.abs(top(s * 15.45 + 2, 0.35) - 16.3) < 0.05, 'the bent cornice');
    // half way down its side a round gable is still high, a pointed one is not
    for (const [u, pointed] of [[5.78, false], [8.75, true], [11.72, false], [20.12, false], [23.05, true], [25.98, false]] as const) assert.ok((top(s * u + 0.48, 0.32) - 13.3 < 0.3) === pointed, `${s * u}: ${top(s * u + 0.48, 0.32)}`);
  }
});
