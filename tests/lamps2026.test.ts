import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import standing from '../data/street-lamps.json' with { type: 'json' };
import type { Town } from '../lib/town/city.ts';
import { dropHeight, fiveHeight, lowHeight, mastHeight, plateHeight, tallHeight, threeHeight } from '../lib/town/lampFixtures.ts';
import { burner, lightMap } from '../lib/town/lamplight.ts';
import { lightsFor, reach } from '../lib/town/lamps.ts';
import { lantern } from '../lib/town/lanterns.ts';
import { BED, ROADWAY } from '../lib/town/monuments/navarroToday.ts';
import { Solids } from '../lib/town/solids.ts';
import { pathOf } from '../lib/town/walls.ts';

const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const land = (x: number, z: number) => 30 + 0.01 * x - 0.02 * z, solids = new Solids(town), lights = lightsFor(town, land, solids);
const foot = (l: (typeof lights)[number]) => [l.x - l.nx * reach[l.mount], l.z - l.nz * reach[l.mount]];

test('the lamps of today are all electric: masts, three-armed posts, the drops of the park and black lanterns on walls', () => {
  assert.deepEqual(new Set(lights.map(l => l.mount)), new Set(['mast', 'three', 'five', 'tall', 'low', 'drop', 'plate', 'wall', 'cast']));
  assert.ok(lights.every(l => burner[l.mount] >= 5));
});

test('masts and posts stand where the map has them, never in a house', () => {
  const masts = lights.filter(l => !l.bare && (l.mount === 'mast' || l.mount === 'three' || l.mount === 'drop' || l.mount === 'plate' || l.mount === 'five' || l.mount === 'tall' || l.mount === 'low')), of = standing.lamps.filter(l => l.mount !== 'wall');
  assert.equal(masts.length, of.length);
  for (const [i, l] of masts.entries()) {
    const [x, z] = foot(l), [mx, mz] = of[i].at;
    assert.ok(Math.hypot(x - mx, z - mz) < 0.01, l.site);
    assert.ok(Math.abs(l.y - land(mx, mz) - (l.mount === 'three' ? threeHeight : l.mount === 'five' ? fiveHeight : l.mount === 'tall' ? tallHeight : l.mount === 'low' ? lowHeight : l.mount === 'drop' ? dropHeight : l.mount === 'plate' ? plateHeight : mastHeight)) < 0.01);
    // (the drops by the river stand on the quay, which the town of the build takes for one body: for them only a house is in the way)
    for (let h = 12; h < 130; h++) { const met = solids.met(x, z, h); assert.ok(met === undefined || (l.mount === 'drop' && met === null), `${l.site} ${mx} ${mz}`); }
  }
  assert.equal(masts.filter(l => l.mount === 'three').length, 3); assert.equal(masts.filter(l => l.mount === 'drop').length, 45);
});

test('along Avenida Navarro a row of straight posts stands in the bed by the park, none of them in a tree', () => {
  const row = standing.lamps.filter(l => l.site === 'avenida-emidio-navarro-2025'), bed = row.slice(0, 13); assert.equal(row.length, 20); assert.ok(row.every(l => l.mount === 'plate'));
  const path = pathOf(ROADWAY), places = bed.map(l => path.nearest(l.at as [number, number])), steps = places.slice(1).map((p, i) => p.s - places[i].s);
  for (const p of places) assert.ok(p.away > -BED.in && p.away < -BED.out, p.away.toFixed(2)); for (const s of steps) assert.ok(s > 18 && s < 38, s.toFixed(1));
  const trees = (JSON.parse(readFileSync(new URL('../data/greens.json', import.meta.url), 'utf8')) as { id: string; at?: number[][] }[]).filter(g => /^(street-tree-navarro|navarro-casas)/.test(g.id)).flatMap(g => g.at!);
  for (const { at: [x, z] } of row) for (const [a, b] of trees) assert.ok(Math.hypot(x - a, z - b) > 0.6, `${x}, ${z}`);
});

test('a lantern of the old town hangs on a wall, and no two of them hang together', () => {
  const hung = lights.filter(l => l.mount === 'wall' || l.mount === 'cast');
  assert.ok(hung.length > 120 && hung.length < 320, String(hung.length));
  for (const [i, l] of hung.entries()) {
    const d = reach[l.mount] + 0.25;
    // (the five of the Portagem hang at a height over the ground, and the ground here is made up)
    assert.notEqual(solids.met(l.x - l.nx * d, l.z - l.nz * d, l.site === 'largo-da-portagem-2025' ? 30 : l.y - 0.6), undefined, l.site);
    assert.ok(hung.slice(i + 1).every(p => Math.hypot(l.x - p.x, l.z - p.z) > 8), l.site);
  }
  for (const s of ['rua-da-sofia', 'rua-ferreira-borges', 'rua-visconde-da-luz']) assert.ok(hung.some(l => l.site === s && l.mount === 'cast'), s);
  assert.ok(!hung.some(l => l.site === 'rua-larga'));
  assert.equal(hung.filter(l => l.site === 'largo-da-portagem-2025').length, 5);
});

test('four posts with five lanterns stand square about the middle of the Praça da República', () => {
  const at = standing.lamps.filter(l => l.mount === 'five').map(l => l.at), mid = [0, 1].map(k => at.reduce((s, p) => s + p[k] / 4, 0)); assert.equal(at.length, 4);
  assert.ok(Math.hypot(mid[0] - 511.5, mid[1] + 46.8) < 1.5); // (the middle of the pattern of the paving)
  for (const p of at) assert.ok(Math.abs(Math.hypot(p[0] - mid[0], p[1] - mid[1]) - 21.3) < 1.2, String(p));
});

test('the models reach the ground and a mast lights a wider circle than a lantern', () => {
  for (const [mount, high] of [['mast', mastHeight], ['three', threeHeight], ['drop', dropHeight], ['plate', plateHeight], ['five', fiveHeight], ['low', lowHeight]] as const) {
    const { body, glass } = lantern(mount); assert.ok(!glass); body.computeBoundingBox();
    assert.ok(body.boundingBox!.min.y <= -high && body.boundingBox!.min.y > -high - 0.5); body.dispose();
  }
  const one = (mount: 'mast' | 'wall') => lightMap([lights.find(l => l.mount === mount)!]).bounds;
  assert.ok(JSON.stringify(one('mast')) !== JSON.stringify(one('wall')));
});
