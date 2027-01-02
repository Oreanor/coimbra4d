import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { Vector3 } from 'three';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { TownView } from '../lib/town/TownView.ts';
import { mapLoading } from '../lib/maps/loading.ts';
import type { MapReader } from '../lib/maps/reader.ts';
import { blockOf, decode, encode } from '../lib/maps/format.ts';
import { join as joined } from '../lib/maps/join.ts';
import { Builder, plotsOf, whole, type Built } from '../lib/town/squares.ts';
import { PART } from '../lib/town/plots.ts';
import { bytesOf, piecesOf, stored } from '../scripts/maps/stored.mjs';
import type { Town } from '../lib/town/city.ts';
import { plotInputs, yardInput } from '../scripts/maps/compile.mjs';
import { held, plain, press, pressAsync, unpack } from '../scripts/maps/pack.mjs';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('a block keeps its exact bytes across worker and incremental builds', async () => {
  await MeshoptEncoder.ready;
  const parts = Float32Array.from({ length: 16384 }, (_, i) => (i % 173) * (i % 11) + (i >> 7));
  const block = { '0/1/2': { parts } };
  const bytes = plain(block), file = press(bytes);
  assert.deepEqual(file, await pressAsync(bytes));
  assert.deepEqual(unpack(file), block);
  // What is there already is not compressed again, but a cut or foreign file is no longer trusted.
  const folder = mkdtempSync(join(tmpdir(), 'maps-')), path = join(folder, 'one.br');
  try {
    assert.equal(held(path, bytes), 0);
    writeFileSync(path, file);
    assert.equal(held(path, bytes), file.length);
    assert.equal(held(path, plain({ other: 1 })), 0);
    writeFileSync(path, file.subarray(0, -9));
    assert.equal(held(path, bytes), 0);
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

test('repeated coordinates preserve every float bit and reject invalid references', () => {
  const words = new Uint32Array(601);
  const pattern = [0, 0x80000000, 0x7fc00003, 0xff800000, 0x40490fdb];
  for (let i = 1; i < words.length; i++) words[i] = pattern[i % pattern.length];
  const at = new Float32Array(words.buffer, 4);
  const packed = encode({ at });
  assert.ok(packed.length < at.byteLength);
  const bytes = new Uint8Array(packed.length + 3);
  bytes.set(packed, 3);
  const copy = decode<{ at: Float32Array }>(bytes.subarray(3));
  assert.deepEqual(new Uint32Array(copy.at.buffer), words.subarray(1));
  const first = 8 + new DataView(packed.buffer).getUint32(4, true);
  packed[first] = 1;
  assert.throws(() => decode(packed), /reference/);
  packed[first] = 0;
  const again = packed.subarray(first, first + 200).findIndex(back => back > 0);
  packed[first + again] = 0;
  assert.throws(() => decode(packed), /coordinate/);
  const unique = Float32Array.from({ length: 300 }, (_, i) => i);
  assert.deepEqual(decode(encode({ at: unique })), { at: unique });
});

test('directions with their paint and an index in the order of use keep every bit', () => {
  // (an odd start: the four bytes of a corner need not lie on a word)
  const out = new Int8Array(401).map((_, i) => i % 4 ? (i >> 2) % 9 * 13 - 50 : i % 7).subarray(1);
  for (const Kind of [Uint16Array, Uint32Array]) {
    let top = 0;
    const index = new Kind(Array.from({ length: 900 }, (_, i) => i % 3 === 2 && i > 30 ? Math.max(0, top - (i % 5 ? i % 29 : 300)) : top++));
    const packed = encode({ out, index });
    assert.ok(packed.length < index.byteLength + 200);
    assert.deepEqual(decode(packed), { out, index });
    assert.throws(() => decode(packed.subarray(0, -1)));
  }
  // Corners numbered some other way are kept as well, with or without meshopt.
  const mixed = Uint32Array.from({ length: 90 }, (_, i) => i * 7919 % 4001 + (i % 9 ? 0 : 0xfffff000));
  assert.deepEqual(decode(encode({ index: mixed })), { index: mixed });
});

test('map columns survive exactly, including mixed widths, offsets and empty geometry', () => {
  const values = {
    at: new Float32Array([0, -0, 3.14, 1e-14, -4.5, 6]),
    out: new Int8Array([-127, 0, 1, 16, -100, 1, 127, 32]),
    parts: new Float32Array([Infinity, -Infinity, NaN]),
    raw: new Uint8Array([0, 1, 0, 255]).buffer,
    index: new Uint32Array([4, 0xffffffff, 2, 0, 2]).subarray(1),
    cells: new Uint16Array([0, 65535, 32767, 1]),
    levels: new Float64Array([Math.PI, -8, 0, 4e55]),
    boxes: new Float32Array(), runs: [[1,2,3]], limit: -Infinity,
  };
  const bytes = encode(values), transfer: ArrayBuffer[] = [];
  const copy = decode<typeof values>(bytes, transfer);
  assert.deepEqual(copy, values);
  assert.equal(transfer.length, 8);
  assert.deepEqual(structuredClone(copy, { transfer }), values);
  assert.throws(() => decode(bytes.slice(0, -1)));
  assert.throws(() => decode(new Uint8Array(20)));
});

test('one facade affects its three squares, not the yards or neighbouring drawings', () => {
  const home = (x: number) => ({ at: [x, 0], turn: 0, w: 10, d: 10, seed: 1, floors: 3 });
  const town = { year: 2026, houses: [home(-5), home(20), home(700)], walls: [], streets: [], quarters: [], yardCover: [],
    monuments: [{ at: [1300, 0], turn: 0, size: [10, 5, 20], kind: 'abbey' }] };
  const inputs = (family = 'v1') => plotInputs(town, plotsOf(town as unknown as Town), { draw: { abbey: family } });
  const before = inputs(), yards = yardInput(town);
  const changed = (after: ReturnType<typeof inputs>) => [...new Set([...before.keys(), ...after.keys()])]
    .filter(k => before.get(k) !== after.get(k)).sort();
  town.houses[0].floors++;
  assert.deepEqual(changed(inputs()), ['0/-1/0', '1/-1/0', '2/-1/0']);
  assert.equal(yardInput(town), yards);
  town.houses[0].at[0] = 50;
  assert.notEqual(yardInput(town), yards);
  assert.deepEqual(changed(inputs()), ['0/-1/0', '0/0/0', '1/-1/0', '1/0/0', '2/-1/0', '2/0/0']);
  town.houses[0] = home(-5);
  assert.deepEqual(changed(inputs('v2')), ['0/10/0', '1/5/0', '2/2/0']);
  town.houses.unshift(home(2000));
  assert.deepEqual(changed(inputs()), ['0/16/0', '1/8/0', '2/4/0']);
});

test('middle squares of a root travel together, near squares stream independently', () => {
  assert.equal(blockOf('1/-2/0'), blockOf('1/-1/1'));
  assert.notEqual(blockOf('1/-1/1'), blockOf('1/0/1'));
  assert.notEqual(blockOf('0/0/1'), blockOf('0/1/1'));
});

test('packed geometry preserves face order, full precision coordinates and yard channels', async () => {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const positions = Float32Array.from({ length: 300 }, (_, i) => Math.sin(i / 10) * 1000);
  const data = Uint8Array.from({ length: 400 }, (_, i) => (i * 43) % 256);
  for (const index of [
    Uint16Array.from({ length: 360 }, (_, i) => i * 1999 % 5003),
    Uint32Array.from({ length: 360 }, (_, i) => i % 2 ? 84002 - i : i),
  ]) {
    const tile = { positions, index, data };
    const bytes = encode(tile, MeshoptEncoder), transfers: ArrayBuffer[] = [];
    assert.throws(() => decode(bytes), /encoding/);
    const result = decode<typeof tile>(bytes, transfers, MeshoptDecoder);
    assert.deepEqual(structuredClone(result, { transfer: transfers }), tile);
    assert.throws(() => decode(bytes.subarray(0, -1), [], MeshoptDecoder));
  }
});

test('development never uses packs and limited connections do not download other years', () => {
  const params = new URLSearchParams();
  assert.deepEqual(mapLoading(params, false), { prepared: false, preload: true });
  assert.deepEqual(mapLoading(params, true), { prepared: true, preload: true });
  for (const network of [{ saveData: true }, { effectiveType: '3g' }])
    assert.deepEqual(mapLoading(params, true, network), { prepared: false, preload: false });
  assert.deepEqual(mapLoading(new URLSearchParams('maps=0&prefetch=0'), true), { prepared: false, preload: false });
  assert.deepEqual(mapLoading(new URLSearchParams('maps=1'), true, { saveData: true }), { prepared: true, preload: false });
  assert.equal(mapLoading(new URLSearchParams('maps=1'), false).prepared, false);
});

test('a missing prepared square loads the drawing code on demand and completes', async () => {
  const data: Town = { year: 1500, walls: [], streets: [], monuments: [], houses: [
    { at: [10, 10], turn: 90, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed: 3 },
  ] };
  let requests = 0;
  const reader = { block: async () => { requests++; throw new Error('test missing square'); } } as unknown as MapReader;
  const view = new TownView(data, standaloneUniforms(), () => 20, { lights: [], reader });
  try {
    view.choose(new Vector3(12, 24, 12));
    for (let i = 0; i < 100 && !view.ready; i++) {
      view.step(10);
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.ok(requests > 0);
    assert.ok(view.ready);
    assert.ok(view.triangles > 0);
    assert.deepEqual([...view.troubles], []);
  } finally { view.dispose(); }
});

/** The triangles of each part of a square, told by their bits, whatever their order; each must be under the paint its run says. */
function drawnIn({ at, out, trust, index, runs, parts }: Built) {
  const bits = new Uint32Array(at.buffer, at.byteOffset, at.length), faces = new Uint32Array(out.buffer, out.byteOffset, at.length / 3);
  const paints = new Map<number, number>();
  for (const [paint, from, count] of runs) for (let i = from; i < from + count; i++) paints.set(i, paint);
  assert.equal(paints.size, index.length);
  return Array.from({ length: parts.length / PART }, (_, p) => {
    const list: string[] = [];
    for (let i = parts[p * PART]; i < parts[p * PART + 1]; i += 3) list.push([0, 1, 2].map(c => {
      const k = index[i + c];
      assert.equal(paints.get(i + c), faces[k] >>> 24);
      return [...bits.subarray(3 * k, 3 * k + 3), faces[k], trust[k]].join();
    }).join(' '));
    return { box: [...parts.subarray(p * PART + 2, (p + 1) * PART)], list: list.sort() };
  });
}

test('a figure from a file of its own goes back into its square triangle by triangle', () => {
  const home = (x: number, seed: number) => ({ at: [x, 40], turn: 20 * seed, w: 7, d: 9, floor: 20, foot: 19, floors: 2, seed });
  const town = { year: 1500, walls: [], streets: [], houses: [home(20, 1), home(60, 2), home(95, 3)],
    monuments: [{ id: 'cross', kind: 'olivaisCross', at: [50, 70], turn: 30, size: [3, 3, 5], floor: 20, trust: 'known' }] } as unknown as Town;
  const plots = plotsOf(town), plot = plots.get('0/0/0')!, builder = new Builder(town, () => 20, plots);
  const part = (items: number[]) => {
    plots.set(plot.key, { ...plot, items });
    return whole(builder.build(plot.key));
  };
  const all = part([0, 1, 2, 3]), houses = part([0, 1, 2]), figure = part([3]);
  assert.deepEqual([...builder.troubles], []);
  assert.ok(figure.index.length > 30 && houses.index.length > 300);
  const back = joined([houses, figure]);
  assert.deepEqual(drawnIn(back), drawnIn(all));
  assert.deepEqual([back.box, back.ball, back.index.length], [all.box, all.ball, all.index.length]);
  assert.deepEqual(drawnIn(joined([part([]), figure])), drawnIn(figure));

  const group = { near: stored({ built: houses, pieces: [figure] }, () => 'name'), other: stored({ built: houses, pieces: [] }, () => 'name') };
  assert.deepEqual(piecesOf(group), ['name']);
  assert.ok(bytesOf(group) > bytesOf({ near: houses, other: houses }));
});
