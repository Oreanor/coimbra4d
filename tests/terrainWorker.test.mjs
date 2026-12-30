import test from 'node:test';
import assert from 'node:assert/strict';
import { area, box, line, point, vectorTile, riverBlock } from './vectorBlock.mjs';
import { readVectorTile } from '../src/world3d/tiles/tileReader.ts';
import { restoreSummits } from '../src/world3d/tiles/summits.ts';
import { bareGround } from '../src/world3d/tiles/bareGround.ts';
import { joinTracks, raceStarts, trackStrips } from '../src/world3d/tiles/raceTrack.ts';

test('a peak requires a real hill and stays clear of water and the tile seam', () => {
  const grid = 32,
    n = grid + 1,
    index = 16 * n + 16;
  const terrain = Float32Array.from({ length: n * n }, (_, i) =>
    Math.max(0, 200 - 14 * Math.hypot((i % n) - 16, Math.floor(i / n) - 16)),
  );
  function restore({ water = false, road = false, x = 2048, h = terrain } = {}) {
    const layers = { mountain_peak: [point({ class: 'peak', ele: 250 }, x, 2048)] };
    if (road) layers.transportation = [line({ class: 'primary' }, [0, 2048], [4096, 2048])];
    const heights = h.slice(),
      levels = new Float32Array(n * n).fill(NaN);
    if (water) levels[index] = 180;
    restoreSummits(
      readVectorTile(vectorTile(layers), true),
      heights,
      grid,
      20,
      levels,
      new Uint8Array(n * n),
    );
    return heights;
  }
  const raised = restore();
  assert.equal(raised[index], 250);
  assert.equal(raised[0], terrain[0]);
  assert.deepEqual(restore({ water: true }), terrain);
  assert.deepEqual(restore({ x: 128 }), terrain);
  const flat = new Float32Array(n * n).fill(200);
  assert.deepEqual(restore({ h: flat }), flat);
  const street = restore({ road: true });
  assert.ok(street[index] < raised[index]);
  assert.ok(street.every((h, i) => h >= terrain[i]));
});

test('bare ground suppresses a dense block of roof returns without editing the shared DEM', () => {
  const buildings = Array.from({ length: 64 }, (_, i) =>
    area({ render_height: 48 }, box(1664 + (i % 8) * 96, 1664 + Math.floor(i / 8) * 96, 74, 74)),
  );
  const dem = new Float32Array(256 ** 2).fill(20);
  for (let y = 113; y < 143; y++) dem.fill(54, y * 256 + 113, y * 256 + 143);
  const tiles = [{ dx: 0, dy: 0, buffer: vectorTile({ building: buildings }), dem }];
  const result = bareGround(tiles, 14, 8400, 6300, true);
  const centre = 128 * 256 + 128;
  assert.ok(result[0][centre] < 54 && result[0][centre] >= 20);
  assert.equal(result[0][0], 20);
  assert.equal(dem[centre], 54);
  assert.equal(bareGround([{ ...tiles[0], buffer: new ArrayBuffer(0) }], 14, 8400, 6300, true), null);
});

test('a pit lane identifies a single start opposite the pits, and circuits respect clearances', () => {
  const a = [100, 125],
    b = [350, 125],
    c = [700, 125],
    pits = [
      [220, 150],
      [590, 150],
    ];
  const joined = joinTracks([[a, b], [c, b], pits]);
  assert.equal(joined.length, 2);
  const starts = raceStarts(joined, [0, 0, 800, 400]);
  assert.equal(starts.length, 1);
  const [start] = starts;
  assert.ok(start.length > 550);
  assert.equal(start.u[0] * start.side, -1);
  assert.deepEqual(raceStarts(joined, [90, 0, 800, 400]), []);
  const loop = Array.from({ length: 81 }, (_, i) => [
    60 * Math.cos((Math.PI * i) / 40),
    60 * Math.sin((Math.PI * i) / 40),
  ]);
  const strips = trackStrips(loop, (_, __, reach) => reach);
  assert.deepEqual(new Set(strips.map((it) => it.kind)), new Set(['red', 'white', 'gravel']));
  assert.ok(trackStrips(loop, () => 0).length < strips.length);
});

test('worker reuses supplied vectors, retries failed URLs and suppresses cancelled results', async (t) => {
  const received = [];
  const scope = {
    postMessage: (message, transfer = []) => received.push(structuredClone(message, { transfer })),
  };
  globalThis.self = scope;
  t.after(() => {
    delete globalThis.self;
  });
  const pending = Promise.withResolvers();
  let requests = 0;
  const fetcher = t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === '/slow') return pending.promise;
    if (url === '/retry' && ++requests === 1) return new Response(null, { status: 503 });
    return new Response(null, { status: 404 });
  });
  await import('../src/world3d/tiles/world.worker.ts');
  const job = {
    type: 'world',
    tile: { x: 7808, y: 6191, z: 14 },
    demUrl: null,
    options: { grid: 32, chunks: 4, inset: 0, region: 'Portugal' },
  };
  const send = (id, vectorUrl, extra = {}) => scope.onmessage({ data: { ...job, id, vectorUrl, ...extra } });
  await send(1, '/local', { vectors: { '/local': riverBlock() } });
  assert.equal(received[0].ok, true);
  assert.ok(received[0].data.bufferBytes > 0);
  assert.equal(received[0].data.buildings.stats.buildings, 19);
  await send(2, '/local');
  assert.equal(fetcher.mock.callCount(), 0);
  assert.deepEqual(
    received[1].data.buildings.footprints.bounds,
    received[0].data.buildings.footprints.bounds,
  );
  await send(3, '/retry');
  assert.equal(received[2].ok, false);
  assert.match(received[2].error, /503/);
  await send(4, '/retry');
  assert.equal(requests, 2);
  assert.equal(received[3].ok, true);
  const slow = send(5, '/slow');
  await scope.onmessage({ data: { type: 'cancel', id: 5 } });
  pending.resolve(new Response(null, { status: 204 }));
  await slow;
  assert.deepEqual(
    received.map((m) => m.id),
    [1, 2, 3, 4],
  );
});
