import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { HIGH, SHED } from '../lib/town/monuments/triunfo.ts';

const it = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'fabrica-triunfo')!;

test('the Triunfo works stand from the mill of 1922 to the fire of 1938', () => { assert.equal(it.from, 1922); assert.equal(it.to, 1938); });

test('their blocks stand where the plan and the postcard have them, at every distance', () => {
  let before = Infinity;
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, detail, 1934);
    let faces = 0;
    const meshes = [...kit.finish()].map(([name, g]) => {
      const p = g.getAttribute('position'); faces += p.count / 3; assert.ok(p.array.every(Number.isFinite), name);
      return new Mesh(g, new MeshBasicMaterial({ side: DoubleSide }));
    });
    const down = (x: number, z: number) => new Raycaster(new Vector3(x + 642, 60, z + 99), new Vector3(0, -1, 0)).intersectObjects(meshes, false)[0]?.point.y ?? -99;
    // the tall block over the mill, both over the shed by the rails; the yard between them and the street block is open
    assert.ok(down(-613, -116.8) > HIGH.tall + 1.5, `${detail} ${down(-613, -116.8)}`); assert.ok(down(-640, -111) > HIGH.mill && down(-640, -111) < HIGH.tall);
    assert.ok(Math.abs(down(-672, -128.5) - SHED.top + 0.5) < 0.3, `${detail} ${down(-672, -128.5)}`); assert.equal(down(-625, -133), -99);
    // an open bay, not a wall, by the track
    const [[ax, az], [bx, bz]] = SHED.line, l = Math.hypot(bx - ax, bz - az), n = new Vector3((bz - az) / l, 0, -(bx - ax) / l), k = 1 - 3.5 / l;
    const from = new Vector3(ax + (bx - ax) * k, 1.5, az + (bz - az) * k).addScaledVector(n, -4), hit = new Raycaster(from, n).intersectObjects(meshes, false)[0];
    assert.ok(hit.distance > 4 + SHED.deep - 1, `${detail} ${hit.distance}`);
    assert.ok(faces < before); before = faces;
  }
});
