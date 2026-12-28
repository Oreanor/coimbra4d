import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { gzipSync } from 'node:zlib';
import { nearTiles } from '../lib/coimbra.ts';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { TownView } from '../lib/town/TownView.ts';
import { townAt, toLngLat } from '../lib/town/coordinates.ts';
import { Builder, handed, whole, plotsOf } from '../lib/town/squares.ts';
import type { Town, Street } from '../lib/town/city.ts';
import { readRelief, type MapReader } from '../lib/maps/reader.ts';
import { blockOf, encode } from '../lib/maps/format.ts';
import { streetInputs } from '../scripts/maps/streets.mjs';
import type { Crew, Hand } from '../lib/town/crew.ts';
import type { Relief } from '../lib/town/relief.ts';
import { WARM_BATCH_SIZE } from '../src/world3d/map/WarmBatch.ts';

test('independent relief must cover the same terrain grid, including every tile', async () => {
  const tiles = nearTiles().map(({ tile: { x, y } }) => ({ x, y, heights: new Float32Array(9), waters: [] }));
  const signal = new AbortController().signal;
  const url = () => 'data:application/octet-stream;base64,' + gzipSync(encode({ grid: 2, tiles })).toString('base64');
  assert.deepEqual(await readRelief(url(), 2, signal), { grid: 2, tiles });
  assert.equal(await readRelief(url(), 3, signal), null);
  tiles[0] = tiles[1];
  assert.equal(await readRelief(url(), 2, signal), null);
  tiles.pop();
  assert.equal(await readRelief(url(), 2, signal), null);
  assert.equal(await readRelief('data:application/octet-stream,broken', 2, signal), null);
});

test('picking and collision use the same planar metres as the rendered town', () => {
  for (const [x,z] of [[0,0],[-1500,700],[2876,-1900],[-3800,2900]]) {
    const [east, south] = townAt(toLngLat(x,z));
    assert.ok(Math.hypot(x-east,z-south) < 1e-6);
  }
});

test('a change affects a junction and an adjoining bridge, sparing a distant street', () => {
  const street = (id: string, x: number, kind: Street['kind'] = 'street'): Street =>
    ({ id, kind, from: 1985, trust: 'guess', source: 'guess: a test', width: 7, line: [[x,0],[x+50,0]] });
  const stamps = (width: number): string[] => streetInputs({ year: 2026, quarters: [], streets: [
    { ...street('edited', 0), width }, street('crossing',50), street('bridge',-50,'bridge'),
    street('beneath',-230), street('remote',2000),
  ] }, 'v1');
  const before = stamps(7), after = stamps(8);
  assert.deepEqual(after.map((v,i) => v !== before[i]), [true,true,true,true,false]);
});

function scene() {
  const town: Town = { year: 1500, walls: [], streets: [], monuments: [], houses: [5,520,1060,2100].map((x,seed) =>
    ({ at: [x, 5], turn: 90, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed })) };
  const plots = plotsOf(town), builder = new Builder(town, () => 20, plots);
  const blocks = new Map<string, Record<string, ReturnType<typeof whole>>>();
  for (const key of plots.keys()) {
    const id = blockOf(key);
    if (!blocks.has(id)) blocks.set(id, {});
    blocks.get(id)![key] = whole(builder.build(key));
  }
  return { town, blocks };
}

async function drain(view: TownView) {
  for (let k=0; k<150 && view.busy; k++) {
    view.step(10);
    await new Promise(resolve => setImmediate(resolve));
  }
  assert.ok(view.ready && !view.busy);
  assert.ok(view.detailed);
  assert.deepEqual([...view.troubles], []);
}

test('a missing block retries once and leaves the remaining map in use', async () => {
  const { town, blocks } = scene(), calls = new Map<string,number>();
  const reader = { block: async (id: string) => {
    calls.set(id, (calls.get(id) ?? 0) + 1);
    if (id === '2/0/0' || id === '1/0/0' && calls.get(id) === 1) throw new Error('test outage');
    return blocks.get(id);
  } } as unknown as MapReader;
  const view = new TownView(town, standaloneUniforms(), () => 20, { reader, builder: Builder });
  try {
    view.choose(new Vector3(5,23,5)); await drain(view);
    assert.equal(calls.get('2/0/0'), 2);
    assert.equal(calls.get('1/0/0'), 2);
    assert.equal(calls.get('0/0/0'), 1);
    view.choose(new Vector3(2100,23,5));
    assert.ok(!view.detailed);
    await drain(view);
    assert.equal(calls.get('0/17/0'), 1);
    assert.ok(view.triangles > 0);
  } finally { view.dispose(); }
});

test('block reservations include inflight bytes and let an oversized block run alone', async () => {
  const { town, blocks } = scene();
  let active = 0, peak = 0;
  const reader = {
    blockBytes: () => 30 * 1024 ** 2,
    block: async (id: string) => {
      peak = Math.max(peak, ++active);
      await new Promise(resolve => setImmediate(resolve));
      active--;
      return blocks.get(id);
    },
  } as unknown as MapReader;
  const view = new TownView(town, standaloneUniforms(), () => 20, { reader });
  try {
    view.choose(new Vector3(5,23,5)); await drain(view);
    assert.equal(peak, 1);
    view.lost(); await drain(view);
    assert.equal(peak, 1);
  } finally { view.dispose(); }
});

test('a frame submits the waiting meshes together and flushes before a square becomes visible', async () => {
  const { town, blocks } = scene(), batches: number[] = [];
  const reader = { block: async (id: string) => blocks.get(id) } as unknown as MapReader;
  const view = new TownView(town, standaloneUniforms(), () => 20, {
    reader, upload: meshes => {
      batches.push(meshes.length);
      for (const mesh of meshes) {
        assert.ok(!mesh.visible);
        const g = mesh.geometry;
        assert.ok(g.index && g.attributes.position.count === g.attributes.aTrust.count);
        // The warm proxy only draws a triangle and has no screen frustum.
        g.setDrawRange(0, 3);
        mesh.onBeforeRender(null as never, null as never, null as never, g, mesh.material as never, null as never);
        assert.equal(g.drawRange.count, 3);
        g.setDrawRange(0, Infinity);
      }
    },
  });
  try {
    view.choose(new Vector3(5,23,5));
    await new Promise(resolve => setImmediate(resolve));
    await drain(view);
    assert.ok(batches.some(n => n > 1));
    assert.ok(batches.every(n => n <= WARM_BATCH_SIZE));
    const count = batches.reduce((a,b) => a+b, 0);
    view.lost(); await drain(view);
    assert.equal(batches.reduce((a,b) => a+b, 0), 2 * count);
  } finally { view.dispose(); }
});

test('startup can look ahead by one root per worker and no near square is queued behind another', () => {
  const { town } = scene(), builder = new Builder(town, () => 20);
  const hand: Hand = { n: 0, pending: 0, busy: false }, jobs: string[] = [];
  const crew = {
    hands: [hand], failed: null, land() {}, farDone() {}, end() {},
    build(h: Hand, key: string) {
      if (h.pending) assert.notEqual(key[0], '0');
      h.busy = true; h.pending++; jobs.push(key);
      assert.ok(h.pending <= 2);
    },
  } as unknown as Crew;
  const view = new TownView(town, standaloneUniforms(), () => 20, { crew, relief: {} as Relief });
  try {
    assert.equal(hand.pending, 2);
    view.choose(new Vector3(5,23,5));
    for (let k=0; view.busy && k<100; k++) {
      const key = jobs.shift();
      if (key) {
        hand.busy = --hand.pending > 0;
        crew.onBuilt(key, whole(builder.build(key)), []);
      }
      view.step(10);
    }
    assert.ok(view.detailed && !view.busy);
    assert.equal(hand.pending, 0);
  } finally { view.dispose(); }
});

test('reusing house buffers preserves suspended squares and already transferred vertices', () => {
  const { town } = scene(), ground = () => 20;
  const builder = new Builder(town, ground);
  const reference = (key: string) => whole(new Builder(town, ground).build(key));
  const a = '0/0/0', b = '0/4/0';
  const built = whole(builder.build(a)), run = builder.build(a);
  const first = structuredClone(built, { transfer: handed(built) as ArrayBuffer[] });
  assert.ok(first.at.length);
  assert.equal(run.next().done, false);
  const second = whole(builder.build(b));
  assert.deepEqual(whole(run), reference(a));
  assert.deepEqual(whole(builder.build(b)), reference(b));
  assert.deepEqual(first, reference(a));
  assert.deepEqual(second, reference(b));
});
