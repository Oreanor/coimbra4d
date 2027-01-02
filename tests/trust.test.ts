import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3, type Mesh, type ShaderMaterial } from 'three';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { decode, encode, geometryBytes } from '../lib/maps/format.ts';
import { countTrust, grade, LEVELS, TRUST_COLOURS } from '../lib/town/trust.ts';
import { Builder, handed, plotsOf, whole, type Built } from '../lib/town/squares.ts';
import { TownView } from '../lib/town/TownView.ts';
import type { House, Town } from '../lib/town/city.ts';
import { EPOCHS } from '../lib/town/ages.ts';
import { plotInputs } from '../scripts/maps/compile.mjs';

test('location evidence follows the status map, including a former house’s own assessment', () => {
  assert.deepEqual(countTrust(['known', 'map', 'plan', 'A', 'B']), { known: 5, restored: 0, guess: 0 });
  assert.deepEqual(countTrust(['restored', 'later', 'block', 'C', 'D']), { known: 0, restored: 5, guess: 0 });
  assert.deepEqual(countTrust(['guess', 'rule', 'E']), { known: 0, restored: 0, guess: 3 });
});

const home: House = { at: [22, 30], turn: 0, w: 6, d: 10, floor: 20, foot: 19, floors: 2, seed: 2, built: 1850, age: [1820, 1870, 'C'] };
const town: Town = {
  year: 1873, walls: [], monuments: [],
  streets: [{ id: 'road', kind: 'street', from: 1500, line: [[10, 23], [60, 23]], width: 4, trust: 'known', source: 'test' }],
  // Deliberately coincident corners of the same paint must stay distinct.
  houses: [home, home, home], houseEvidence: ['plan', 'block', 'rule'],
};

test('house colours survive every detail level, vertex sharing, transfer and map packing, leaving the street clear', () => {
  const builder = new Builder(town, () => 20);
  for (const detail of [0, 1, 2]) {
    const built = whole(builder.build(detail + '/0/0'));
    assert.equal(built.trust.length, built.at.length / 3);
    assert.deepEqual(new Set(built.trust), new Set([0, 1, 2, 3]));
    for (let i = 0; i < built.index.length; i += 3) {
      const tag = built.trust[built.index[i]];
      assert.equal(built.trust[built.index[i + 1]], tag);
      assert.equal(built.trust[built.index[i + 2]], tag);
      if (!tag) assert.ok(built.at[3 * built.index[i] + 2] < 29);
    }
    const copy = decode<Built>(encode(built));
    assert.deepEqual(copy.trust, built.trust);
    assert.equal(geometryBytes(copy), handed(copy).reduce((n, buffer) => n + buffer.byteLength, 0));
    assert.ok(handed(copy).includes(copy.trust.buffer));
  }
  const inputs = (t: Town) => plotInputs(t, plotsOf(t), { draw: {} });
  assert.notDeepEqual(inputs(town), inputs({ ...town, houseEvidence: ['plan', 'plan', 'rule'] }));
});

test('a named building keeps its own grade in a year without house dates', () => {
  const roman: Town = JSON.parse(gunzipSync(readFileSync('public/aeminium/town.json.gz')).toString());
  const forum = roman.monuments.find(m => m.trust === 'known')!;
  const one = { ...roman, houses: [], walls: [], streets: [], monuments: [forum] };
  const plots = plotsOf(one), builder = new Builder(one, () => 20, plots);
  const key = [...plots.values()].find(p => p.detail === 1)!.key;
  assert.deepEqual(new Set(whole(builder.build(key)).trust), new Set([LEVELS.indexOf(grade[forum.trust]) + 1]));
});

test('switching between trust, age and natural paint uses the same meshes', () => {
  const view = new TownView(town, standaloneUniforms(), () => 20, { lights: [], builder: Builder });
  try {
    view.showHouses('trust');
    view.choose(new Vector3(20, 24, 20));
    for (let i = 0; i < 100 && !view.ready; i++) view.step(10);
    const mesh = view.group.children.find(child => child.name === 'Town') as Mesh;
    const material = mesh.material as ShaderMaterial, { uAgeOn, uAges, uTrustOn, uTrustTints } = material.uniforms;
    assert.ok(mesh.geometry.hasAttribute('aTrust'));
    assert.equal(uTrustOn.value, true);
    assert.equal(uAges.value, null);
    LEVELS.forEach((level, i) => assert.equal('#' + uTrustTints.value[i].getHexString(), TRUST_COLOURS[level]));
    view.showHouses(EPOCHS.map(() => true));
    assert.equal(uTrustOn.value, false);
    assert.equal(uAgeOn.value, 1);
    assert.ok(uAges.value);
    view.showHouses('trust');
    assert.equal(uAgeOn.value, 0);
    assert.equal(uAges.value, null);
    view.showHouses(null);
    assert.equal(uTrustOn.value, false);
    assert.ok(view.group.children.includes(mesh));
    assert.equal(mesh.material, material);
  } finally { view.dispose(); }
});
