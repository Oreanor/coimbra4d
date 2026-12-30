import test from 'node:test';
import assert from 'node:assert/strict';
import { area, box, line, point, vectorTile } from './vectorBlock.mjs';
import { runways, runwayNumber, runwayWidth, airfieldPieces } from '../src/world3d/tiles/airfield.ts';
import { assembleBuildings, foundationHeight } from '../src/world3d/tiles/buildingAssembly.ts';
import { readVectorTile } from '../src/world3d/tiles/tileReader.ts';
import { planStadiums } from '../src/world3d/tiles/stadium.ts';
import { buildWorldTile } from '../src/world3d/tiles/worldTile.ts';
import { unpackHouses } from '../src/world3d/tiles/housePack.ts';
import { surfaceHeight } from '../src/world3d/tiles/roadSurface.ts';
import { tileSpan } from '../src/world3d/mercator.ts';

const tile = { z: 14, x: 7808, y: 6191 };
const span = tileSpan(tile.z);
const k = span / 4096;
function build(bytes, extra = {}) {
  const data = buildWorldTile(bytes, tile, {
    grid: 32,
    dem: new Float32Array(258 ** 2).fill(17),
    chunks: 4,
    inset: 0,
    region: 'Portugal',
    ...extra,
  });
  for (const chunk of data.buildings.chunks) {
    const mesh = unpackHouses(chunk);
    assert.ok(mesh.positions.every(Number.isFinite));
    assert.ok(chunk.index.every((i) => 3 * i < mesh.positions.length));
  }
  return data;
}

test('reversed runway segments join, share a width and put the correct number at each end', () => {
  const runway = { class: 'runway', ref: '09/27' };
  const bytes = vectorTile({
    aeroway: [
      line(runway, [120, 1200], [2000, 1200]),
      line(runway, [3980, 1200], [2000, 1200]),
      line({ class: 'taxiway' }, [580, 1200], [580, 1600], [2400, 1600]),
      area({ class: 'apron' }, box(570, 1600, 900, 600)),
    ],
    transportation: [line({ class: 'service' }, [900, 800], [900, 1400])],
    landuse: [area({ class: 'aerodrome' }, box(0, 600, 4096, 2500))],
    building: [area({ aeroway: 'terminal', render_height: 16 }, box(600, 2200, 600, 125))],
  });
  const vt = readVectorTile(bytes, true);
  const strips = runways(vt, span, 0.75);
  assert.equal(strips.length, 1);
  const [strip] = strips;
  assert.ok(strip.startSeen && strip.endSeen);
  assert.equal(strip.width, 45);
  assert.equal(runwayWidth(700), 24);
  assert.equal(runwayWidth(1100), 30);
  assert.equal(runwayNumber(strip.ref, [1, 0]), '09');
  assert.equal(runwayNumber(strip.ref, [-1, 0]), '27');
  assert.equal(runwayNumber('', [0, -1]), '36');
  assert.ok(airfieldPieces(vt, span, 0.75).length > airfieldPieces(vt, span, 0.75, undefined, true).length);
  const data = build(bytes);
  assert.equal(data.buildings.stats.buildings, 1, 'terminal survives clipping');
  assert.ok(data.ground.driveHeights.every(Number.isFinite));
});

test('one stadium around a marked pitch produces indexed stands instead of a solid building', () => {
  const bytes = vectorTile({
    landuse: [
      area({ class: 'stadium' }, box(1000, 1000, 530, 450)),
      area({ class: 'pitch' }, box(1150, 1150, 230, 150)),
    ],
  });
  const vt = readVectorTile(bytes, true);
  const stadiums = planStadiums([{ vt, dx: 0, dy: 0 }], { span, metersAt: () => 0.76, corner: [0, 0] });
  assert.equal(stadiums.length, 1);
  const stadium = stadiums[0];
  assert.ok(stadium.stands.length > 0);
  assert.ok(Math.hypot(stadium.centre[0] - 1265 * k, stadium.centre[1] - 1225 * k) < 1);
  const { stands } = build(bytes);
  assert.ok(stands.index.length > 0 && stands.index.length % 3 === 0);
  assert.ok(
    stands.positions.every(Number.isFinite) && stands.index.every((i) => i * 3 < stands.positions.length),
  );
});

test('a pier has a walkable surface over water in the distant and detailed tiles', () => {
  const bytes = vectorTile({
    water: [area({ class: 'river' }, box(1800, 0, 800, 4096))],
    transportation: [
      area({ class: 'pier' }, box(1720, 1400, 480, 70)),
      line({ class: 'path', subclass: 'footway' }, [1500, 1435], [2180, 1435]),
    ],
    building: [area({ render_height: 6 }, box(2070, 1410, 70, 40))],
  });
  const heights = [true, false].map((lite) => {
    const data = build(bytes.slice(0), { lite });
    assert.ok(data.piers);
    const top = surfaceHeight(data.roadSurface, 1950 * k, 1435 * k);
    assert.ok(top > 17);
    assert.equal(surfaceHeight(data.roadSurface, 1950 * k, 1635 * k), null);
    return top;
  });
  assert.ok(Math.abs(heights[0] - heights[1]) < 0.2);
});

test('fragments across a tile boundary agree on the foundation and share one building key', () => {
  const part = (x, start) => ({
    tile: { ...tile, x },
    buffer: vectorTile({ building: [area({ render_height: 15 }, box(start, 1024, 90, 120))] }),
  });
  const west = part(tile.x, 4006),
    east = part(tile.x + 1, 0);
  const needed = [];
  assembleBuildings([west], tile, needed);
  assert.ok(needed.some((t) => t.x === east.tile.x && t.y === tile.y));
  const sources = [west, east];
  const [a, b] = sources.map(({ tile }) => [...assembleBuildings(sources, tile).values()][0]);
  assert.ok(a && b);
  assert.equal(a.key, b.key);
  const top = (owner) => (owner.x === tile.x ? 10 : 14);
  assert.equal(foundationHeight(a, top), 14);
  assert.equal(foundationHeight(b, top), 14);
});

test('civic, industrial and cultural POIs attach to their own footprints', () => {
  const sites = [
    ['school', 130, 80, 10],
    ['hospital', 140, 80, 16],
    ['police', 100, 60, 12],
    ['fire_station', 130, 75, 12],
    ['car_repair', 90, 60, 6],
    ['mall', 170, 150, 17],
    ['theatre', 150, 140, 18],
    ['museum', 160, 140, 20],
    ['palace', 160, 100, 16],
    ['lighthouse', 20, 20, 29],
    ['water_tower', 30, 30, 32],
    ['circus', 115, 115, 25],
    ['television_tower', 42, 42, 180],
    ['factory', 240, 100, 12],
    ['mineshaft', 42, 58, 38],
    ['chimney', 20, 20, 60],
    ['storage_tank', 45, 45, 15],
  ];
  const building = [],
    poi = [];
  for (const [i, [kind, width, depth, height]] of sites.entries()) {
    const x = 440 + (i % 5) * 650,
      y = 520 + Math.floor(i / 5) * 810;
    building.push(area({ render_height: height, building: kind }, box(x, y, width, depth)));
    poi.push(point({ class: kind }, x + Math.floor(width / 2), y + Math.floor(depth / 2)));
  }
  const landmarks = build(vectorTile({ building, poi }));
  const ordinary = build(
    vectorTile({
      building: building.map(({ paths, props }) => area({ render_height: props.render_height }, ...paths)),
    }),
  );
  assert.ok(landmarks.buildings.stats.triangles > ordinary.buildings.stats.triangles);
  assert.ok(landmarks.buildings.footprints.heights.every((h) => h > 0));
  assert.equal(landmarks.buildings.stats.features, sites.length);
});

function crossing(width, kind, slab = true) {
  const a = 2048 - width / 2,
    b = 2048 + width / 2;
  const track =
    kind === 'rail'
      ? { class: 'rail', subclass: 'rail' }
      : kind === 'foot'
        ? { class: 'path', subclass: 'footway' }
        : { class: 'primary' };
  return build(
    vectorTile({
      water: [area({ class: 'river' }, box(a, 0, width, 4096))],
      transportation: [
        line(track, [0, 2048], [a - 80, 2048]),
        line({ ...track, brunnel: 'bridge', layer: 1 }, [a - 80, 2048], [2048, 2048], [b + 80, 2048]),
        line(track, [b + 80, 2048], [4096, 2048]),
        ...(slab ? [area({ class: 'bridge', layer: 1 }, box(a - 80, 2026, width + 160, 44))] : []),
      ],
    }),
  );
}

test('outlined bridges add supports and parapets without moving the traversable deck', () => {
  for (const [width, kind] of [
    [300, 'road'],
    [600, 'foot'],
    [2000, 'road'],
  ]) {
    const plain = crossing(width, kind, false),
      outlined = crossing(width, kind);
    const top = (b) => surfaceHeight(b.roadSurface, 2048 * k, 2048 * k, undefined, 'deck');
    assert.ok(top(plain) > 17);
    assert.equal(top(outlined), top(plain));
    assert.ok(outlined.bridgeSolids.length > plain.bridgeSolids.length);
    assert.ok(outlined.roads.index.length > plain.roads.index.length);
    assert.ok(outlined.roads.positions.every(Number.isFinite));
    assert.ok(outlined.bridgeSolids.every(Number.isFinite));
  }
  const railway = crossing(1200, 'rail');
  assert.ok(railway.rails.index.length > 0 && railway.bridgeSolids.length > 0);
  assert.ok(surfaceHeight(railway.roadSurface, 2048 * k, 2048 * k, undefined, 'deck') > 17);
});

function castle(n, tagged) {
  const keep = area({ render_height: 25 }, box(2028, 2028, 40, 40));
  const towers = Array.from({ length: n }, (_, i) =>
    area(
      { render_height: 14 },
      box(
        2040 + Math.round(65 * Math.cos((i * 2 * Math.PI) / n)),
        2040 + Math.round(65 * Math.sin((i * 2 * Math.PI) / n)),
        16,
        16,
      ),
    ),
  );
  return build(
    vectorTile({
      building: [keep, ...towers],
      poi: tagged
        ? [
            point(
              { class: 'castle', subclass: 'castle', castle_type: 'defensive', name: 'Castelo' },
              2048,
              2048,
            ),
          ]
        : [],
    }),
  );
}

test('castle walls join a ring of towers only with enough supports and a defensive site', () => {
  const marked = castle(7, true).buildings,
    ordinary = castle(7, false).buildings;
  assert.equal(ordinary.stats.buildings, 8);
  assert.ok(marked.stats.buildings > ordinary.stats.buildings);
  assert.ok(marked.stats.triangles > ordinary.stats.triangles);
  assert.ok(marked.footprints.bounds.length > ordinary.footprints.bounds.length);
  assert.equal(castle(4, true).buildings.stats.buildings, 5);
});
