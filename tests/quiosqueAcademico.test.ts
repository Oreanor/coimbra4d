import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { groundFrom } from '../lib/town/build.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Ground, Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { TERRACE } from '../lib/town/monuments/quiosqueAcademico.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The newspaper kiosk at the head of the Escadas Monumentais: sites/coimbra-timeline/dossiers/year-1960/kiosk.md.
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const old = all.find((m) => m.id === 'quiosque-academico-1950')!, shut = all.find((m) => m.id === 'quiosque-academico')!;
/** The map's land there: it falls to the garden. */
const land: Ground = (x) => 95.9 - (x - 279) * 0.15;
function drawn(it: Monument, detail: Detail) {
  const kit = new MeshKit(), g = groundFrom(it.at, it.turn, it.floor!, land), roof = it === shut ? 'sheetTar' : 'lead';
  MONUMENTS[it.kind](kit, it, g, detail, it.from);
  const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; let n = 0;
  for (const [name, a] of kit.parts) {
    assert.ok(PALETTE[name], `${name} is not in the palette`);
    // (three numbers of the corner, three of its normal)
    for (let i = 0; i < a.length; i++) { assert.ok(Number.isFinite(a[i]), `${it.id}: a corner is not a number`); const c = i % 6; if (c < 3 && (name === roof || name === 'ironWhite' || c === 1 || name === 'timberDark')) { box[c] = Math.min(box[c], a[i]); box[c + 3] = Math.max(box[c + 3], a[i]); } }
    n += a.length / 18;
  }
  return { box, n, names: [...kit.parts.keys()] };
}

test('one kiosk after the other stands in the same place, and none before the great stair', () => {
  assert.deepEqual(old.at, shut.at); assert.equal(old.turn, shut.turn); assert.equal(old.to! + 1, shut.from); assert.equal(shut.to, undefined);
  for (const year of [1934, 1960, 2026]) assert.equal(all.filter((m) => m.kind === 'academicKiosk' && (m.from ?? 0) <= year && year <= (m.to ?? 9999)).length, year === 1934 ? 0 : 1);
});
test('it keeps the measures of the photographs at every distance', () => {
  for (const it of [old, shut]) for (const detail of [0, 1, 2] as const) {
    const { box, n } = drawn(it, detail);
    assert.ok(Math.abs(box[3] - (it === old ? 1.53 : 1.65)) < 0.07, `${it.id} ${detail}: right eaves at ${box[3]}`);
    assert.ok(box[4] > 2.8 && box[4] < 3.55, `${it.id} ${detail}: top at ${box[4]}`);
    assert.ok(box[1] < land(284.4, 97) - it.floor!, 'the terrace does not reach the ground of the garden');
    assert.ok(n < [2600, 420, 90][detail], `${it.id} ${detail}: ${n} triangles`);
  }
});
test('the old one is painted wood with a case of glass, the new one is whitewashed and shut', () => {
  const a = drawn(old, 0).names, b = drawn(shut, 0).names;
  assert.ok(a.includes('glass') && a.includes('shutter') && !a.includes('limeOld'));
  assert.ok(!b.includes('glass') && b.includes('limeOld') && b.includes('sheetTar') && b.includes('cobalt'));
});
test('the lean-to ends at the wall of the gatehouse and does not go through it', () => {
  // the corner of house-723181519, seen from the kiosk's front
  const a = shut.turn * Math.PI / 180, x = 277.4 - shut.at[0], z = 96.9 - shut.at[1], u = -(x * Math.cos(a) + z * Math.sin(a)), left = drawn(shut, 0).box[0];
  assert.ok(left > u - 0.45 && left < u + 0.35, `the lean-to ends at ${left}, the corner is at ${u}`);
});
test('its terrace lies over the land of the map and is kept clear of what is sown', () => {
  for (const it of [old, shut]) assert.deepEqual(it.paving, [TERRACE]);
  for (const [x, z] of TERRACE) assert.ok(land(x, z) < old.floor! - 0.42, `the land stands over the terrace at ${x}, ${z}`);
});
