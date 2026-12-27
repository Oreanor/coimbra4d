import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { CloudSky } from '../lib/CloudSky.ts';
import type { Lighting } from '../src/world3d/map/lighting.ts';

test('preparing clouds between frames covers the same slices and tiles, even if interrupted', () => {
  const light = {
    sunPos: { altitude: 1 }, sunDir: new THREE.Vector3(0, 1, 0), sky: new THREE.Color(),
    sunAbove: new THREE.Color(), night: 0, moonFraction: 0,
  } as Lighting;
  function passes(ticks: number) {
    const sky = new CloudSky(), log: string[] = [];
    const original = new THREE.WebGLRenderTarget(1, 1);
    let target = original, slice = 0;
    const renderer = {
      autoClear: true,
      getRenderTarget: () => target,
      initRenderTarget() {},
      setRenderTarget(to: THREE.WebGLRenderTarget, layer = 0) { target = to; slice = layer; },
      render(scene: THREE.Scene) {
        const quad = scene.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
        log.push([quad.material.name, slice, ...target.scissor.toArray()].join('/'));
      },
    } as unknown as THREE.WebGLRenderer;
    for (let i = 0; i < ticks; i++) sky.prepareSky(renderer, () => light);
    assert.equal(sky.ready, false);
    for (let i = 0; i < 50 && !sky.ready; i++) sky.update(renderer, new THREE.Vector3(), 1000, light);
    assert.ok(sky.ready);
    assert.equal(target, original);
    assert.ok(renderer.autoClear);
    sky.dispose();
    original.dispose();
    return log;
  }
  const normal = passes(0);
  assert.equal(new Set(normal).size, 128 + 1 + 40 * 9);
  for (const ticks of [2, 8, 30]) assert.deepEqual(passes(ticks), normal);
});
