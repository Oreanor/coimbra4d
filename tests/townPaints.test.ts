import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { PALETTE } from '../lib/town/palette.ts';
import { PAINTS } from '../lib/town/plots.ts';
import { paintBox } from '../lib/town/paint.ts';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';

const LEVELS = ['low', 'medium', 'high'] as const;
const material = (level: (typeof LEVELS)[number]) => { const made = paintBox(standaloneUniforms(), level); assert.ok(!Array.isArray(made)); return made; };
/** the shader as the card gets it, in the picture or in the shadow pass: only the one condition the town has of its own */
const pass = (source: string, shadow: boolean) => source.replace(/#ifndef SHADOW_PASS[^\n]*\n([\s\S]*?)#endif/g, (_, kept: string) => (shadow ? '' : kept)).replace(/\/\/.*$/gm, '');

test('the town asks a card for no more uniforms than every card has', () => {
  for (const level of LEVELS) {
    let vectors = 0;
    for (const [, type, names] of pass(material(level).vertexShader, false).matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+([^;]+);/g)) for (const name of names.split(',')) {
      if (!type.includes('ampler')) vectors += Number(/\[\s*(\d+)/.exec(name)?.[1] ?? 1) * Number(/^mat(\d)/.exec(type)?.[1] ?? 1);
    }
    // WebGL2 promises 256 to the corners; three puts some twenty of its own before these
    assert.ok(vectors > 0 && vectors <= 128, `${level}: ${vectors} vectors`);
  }
});

test('every paint has its row, with its colour in it', () => {
  for (const level of LEVELS) {
    const { uPaints } = material(level).uniforms, { data, width, height } = uPaints.value.image;
    assert.deepEqual([width, height, data.length], [3, PAINTS.length, PAINTS.length * 12]);
    assert.ok(uPaints.value.type === THREE.FloatType && uPaints.value.minFilter === THREE.NearestFilter && uPaints.value.version > 0);
    PAINTS.forEach((name, i) => assert.deepEqual([...data.subarray(i * 12, i * 12 + 3)], new THREE.Color(PALETTE[name] ?? '#ff00ff').toArray().map(Math.fround), name));
  }
});

// The maps of two years share the renderer and, the shaders being the same, the program. three.js ties a program to the first
// uniform block it gets and never looks again: the other year would be drawn with this one's. A texture goes with its material.
test('the town of each year has its own paints, and none of them is in a uniform block', () => {
  const [one, other] = [material('medium'), material('medium')];
  assert.equal(one.vertexShader, other.vertexShader);
  assert.notEqual(one.uniforms.uPaints.value, other.uniforms.uPaints.value);
  for (const it of [one, other]) { assert.equal(it.uniformsGroups.length, 0); assert.doesNotMatch(it.vertexShader + it.fragmentShader, /std140/); }
});

test('the shadow pass looks up no colours', () => {
  for (const level of LEVELS) {
    const source = pass(material(level).vertexShader, true), main = source.slice(source.indexOf('void main()'));
    assert.doesNotMatch(main, /PAINT\(|uPaints/);
    assert.match(main, /gl_Position/);
  }
});
