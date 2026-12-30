import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { publish } from '../scripts/city.ts';
import { vectorSource } from '../scripts/city/geojson.mjs';
import { tileAt } from '../src/world3d/mercator.ts';
import { readVectorTile } from '../src/world3d/tiles/tileReader.ts';

test('GeoJSON reaches the published vector tile only in its declared period', async t => {
  const out = mkdtempSync(join(tmpdir(), 'city-geo-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const { project, key, towns } = await publish('rtl', out);
  const { x, y } = tileAt(10.0122, 45.0101, 14);
  const layers = (period: string) => readVectorTile(readFileSync(join(out, 'public/cities', key, period, '14', String(x), y + '.pbf'))).layers;
  const lake = layers('y1500').water.feature(0);
  assert.equal(lake.properties.class, 'lake');
  assert.equal(lake.loadGeometry()[0].length, 5);
  assert.equal(layers('today').water, undefined);
  assert.equal(towns[1].houses[0].floor - towns[0].houses[0].floor, 3);
  // An isolated cache must not find either the legacy DEM or this non-release copy.
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { cache, output } from './scripts/maps/inputs.mjs';
    import { reliefOf } from './scripts/town/bake.mjs';
    assert.equal(cache, '.city-cache/' + process.env.CITY_BUILD + '/.map-cache');
    assert.equal(output, '.city-cache/' + process.env.CITY_BUILD + '/public/maps');
    assert.throws(() => reliefOf('aeminium'), /Unknown city relief/);
    assert.throws(() => reliefOf('today'), /Missing city relief/);
  `], { env: { ...process.env, CITY_BUILD: 'rtl/0000000000000000',
    NEXT_PUBLIC_CITY_PROJECT: JSON.stringify({ ...project, settings: { ...project.settings, assetRoot: '/cities/rtl/0000000000000000' } }) } });
});

test('Clipping preserves holes and lines crossing a tile without an interior vertex', () => {
  const feature = (type: string, coordinates: unknown, layer: string) => ({
    type: 'Feature', properties: { layer, class: layer === 'water' ? 'lake' : 'stream' }, geometry: { type, coordinates },
  });
  const src = { type: 'FeatureCollection', features: [
    feature('Polygon', [[[2,-2],[6,-2],[6,-6],[2,-6],[2,-2]], [[3,-3],[3,-4],[4,-4],[4,-3],[3,-3]]], 'water'),
    feature('LineString', [[-20,-5],[80,-5]], 'waterway'),
  ] };
  const tile = readVectorTile(vectorSource(src, 3)(4,4));
  assert.equal(tile.layers.water.feature(0).toGeoJSON(4,4,3).geometry.type, 'Polygon');
  assert.equal(tile.layers.water.feature(0).loadGeometry().length, 2);
  assert.deepEqual(tile.layers.waterway.feature(0).loadGeometry()[0].map(p => p.x), [-64, 4160]);
  assert.throws(() => vectorSource({ ...src, features: [feature('Polygon', [], 'water')] }, 3), /Empty/);
});
