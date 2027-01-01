import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

/** The most a row of tiles over a ridge (lib/town/roofCaps.ts) may stand over the slopes, m. */
const ROW = 0.15;

/** What a house is made of but for the rows of tiles over its ridges, for a test that sets the top of the slopes against a survey.
 * The rows lie over the slopes, and never by more than ROW. */
export function slopesOf(kit: MeshKit) {
  const all = [...kit.finish()], row = ([name]: (typeof all)[number]) => /^capTile/.test(name);
  const slopes = all.filter((part) => !row(part)).map(([, g]) => g), rows = all.filter(row).map(([, g]) => g);
  const top = (list: typeof slopes) => list.reduce((y, g) => { if (!g.boundingBox) g.computeBoundingBox(); return Math.max(y, g.boundingBox!.max.y); }, -Infinity);
  assert.ok(top(rows) - top(slopes) < ROW, `a row of tiles stands ${top(rows) - top(slopes)} m over the slopes`);
  return slopes;
}

/** The normals of the faces of one material. Those kept for laid tiles are shorter than one and lean the way the rows run (lib/town/roofTiles.ts): they are taken from the corners. */
export function trueNormals(kit: MeshKit, material: string) {
  const list = kit.parts.get(material)!, out = new THREE.BufferAttribute(new Float32Array(list.length / 2), 3), at = (i: number) => new THREE.Vector3().fromArray(list, i * 6);
  for (let i = 0; i < out.count; i += 3) {
    const face = at(i + 1).sub(at(i)).cross(at(i + 2).sub(at(i))).normalize();
    for (let k = i; k < i + 3; k++) {
      const kept = new THREE.Vector3().fromArray(list, k * 6 + 3), n = kept.length() < 0.955 ? face : kept;
      out.setXYZ(k, n.x, n.y, n.z);
    }
  }
  return out;
}
