import assert from 'node:assert/strict';
import test from 'node:test';
import { PAINTS } from '../lib/town/plots.ts';
import { naturalGrade } from '../lib/looks/surfaces.ts';
import { MASONRY, masoned, stoneAt } from '../lib/looks/masonry.ts';
import { painted, paintBox } from '../lib/town/paint.ts';
import { matterOf, noShut } from '../src/world3d/landmarks/surface.ts';
import { simpleLit, standaloneUniforms } from '../src/world3d/map/simpleLit.ts';

/** The stones that the points of a wall 60 m long and 8 m high lie in, each once. */
function stonesOf(name: string) {
  const m = MASONRY[name], all = new Map<string, [number, number, number, number]>();
  for (let s = 0; s < 60; s += 0.043) for (let y = 40; y < 48; y += 0.037) { const box = stoneAt(s, y, m); all.set(box.map((v) => v.toFixed(3)).join(), box); }
  return [...all.values()];
}
const share = (list: number[], q: number) => [...list].sort((a, b) => a - b)[Math.floor(list.length * q)];

test('a point lies in its stone, and the next stone begins where this one ends', () => {
  for (const [name, m] of Object.entries(MASONRY)) if (m.course) for (let i = 0; i < 4000; i++) {
    const s = (i * 7.313) % 211 - 100, y = 30 + (i * 1.717) % 60, [l, b, r, t] = stoneAt(s, y, m), eps = 1e-6;
    assert.ok(l <= s + eps && s <= r + eps && b <= y + eps && y <= t + eps, `${name}: ${s} ${y} not in ${[l, b, r, t]}`);
    assert.ok(r - l > 0.04 && t - b > 0.03, `${name}: a splinter ${[r - l, t - b]}`);
    const next = stoneAt(r + 1e-4, y, m); assert.ok(Math.abs(next[0] - r) < 1e-3, `${name}: a gap beside ${r}`);
  }
});

test('the towers have the stones that were measured on the Almedina tower, side A: .24/.46/.65 long, .18/.31/.39 high (10, 50, 90 of a hundred)', () => {
  const all = stonesOf('wallDressed'), long = all.map((b) => b[2] - b[0]), high = all.map((b) => b[3] - b[1]);
  for (const [list, q, want] of [[long, 0.1, 0.24], [long, 0.5, 0.46], [long, 0.9, 0.65], [high, 0.1, 0.18], [high, 0.5, 0.31], [high, 0.9, 0.39]] as const) assert.ok(Math.abs(share(list as number[], q) - want) < 0.07, `${q}: ${share(list as number[], q).toFixed(2)} for ${want}`);
});

test('the wall has long low stones like the older part of that side, B: the middle one of the ten whole ones .57 long, most .21-.28 high', () => {
  const all = stonesOf('wallRough'), whole = all.filter((b) => b[3] - b[1] > 0.17);
  assert.ok(Math.abs(share(whole.map((b) => b[2] - b[0]), 0.5) - 0.57) < 0.05); assert.ok(Math.abs(share(whole.map((b) => b[3] - b[1]), 0.5) - 0.25) < 0.04);
});

test('the foot has blocks of .97-1.28 by .38-.62 among its stones', () => {
  assert.ok(stonesOf('wallFoot').filter((b) => b[2] - b[0] > 0.9 && b[3] - b[1] > 0.38).length > 40);
});

test('the masonry still fits the shader of the engine, at every level', () => {
  const material = simpleLit('#808080', standaloneUniforms(), { matter: { of: matterOf('stone', '#808080'), shut: noShut() } }), town = painted(material.vertexShader, material.fragmentShader);
  assert.ok(town);
  for (const level of ['low', 'medium', 'high'] as const) {
    const both = masoned(town[0], town[1], level); assert.ok(both, level);
    assert.ok(both[1].includes('laid = masonry(') && both[0].includes('vMason = '));
    for (const c of ['()', '{}']) assert.equal(both[1].split(c[0]).length, both[1].split(c[1]).length, `${level}: ${c}`);
  }
  assert.equal(masoned(town[0], town[1].replace('float open = openness(plan);', ''), 'medium'), null);
});

test('only high samples the clay atlas at the parallax offset and adds relief to ordinary walls', () => {
  for (const level of ['low', 'medium', 'high'] as const) {
    const mat = paintBox(standaloneUniforms(), level);
    assert.ok(!Array.isArray(mat));
    const high = level === 'high';
    assert.equal(mat.fragmentShader.includes('surfaceRelief('), high);
    assert.equal(mat.fragmentShader.includes('clayHeight('), high);
    assert.equal(mat.fragmentShader.includes('textureGrad(uMatB, worn / 3.4, gx, gy).g'), high);
    const paint = (name: string, slot = 2) => {
      const index = PAINTS.indexOf(name);
      assert.ok(index >= 0, name);
      return mat.uniforms.uPaints.value.image.data[(index * 3 + slot) * 4 + 2];
    };
    for (const name of ['tile', 'tileOld', 'tilePale', 'tileSheen']) {
      assert.equal(paint(name), high ? -1 : 0);
      assert.equal(paint(name, 1) === 0, high);
    }
    assert.equal(paint('tileLimed'), high ? -1.25 : 0, 'tiles with lines of mortar');
    for (const [name, code] of [['capTile', -4], ['capTileOld', -4], ['capTileLimed', -4]] as const) assert.equal(paint(name), high ? code : 0, name);
    assert.equal(paint('plaster'), high ? -3 : 0);
    assert.equal(paint('stone'), high ? -2 : 0);
    for (const name of ['glass', 'slate', 'tileGlazed']) assert.equal(paint(name), 0);
    assert.ok(paint('wallRough') > 0);
    mat.dispose();
  }
});

test('natural daylight preserves brightness and moderates warm tones', () => {
  const grade = naturalGrade({ saturate: 1.32, contrast: 1.11, sepia: 0.12, hue: 0, brightness: 1 });
  assert.equal(grade.brightness, 1);
  assert.ok(grade.saturate > 0.9 && grade.saturate < 1);
  const day = naturalGrade({ ...grade, saturate: 1.2 });
  assert.ok(day.saturate > 0.9 && day.saturate < grade.saturate);
  assert.ok(grade.sepia > 0 && grade.sepia < 0.05);
});
