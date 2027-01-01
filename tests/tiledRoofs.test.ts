import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit, v3, type V3 } from '../src/world3d/landmarks/meshKit.ts';
import { coverOf, seen, type Seam } from '../lib/town/roofCaps.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { withTiles } from '../lib/town/tiledRoofs.ts';

const UP = v3(0, 1, 0);
/** The ground plan of a saddle roof along x from -10 to 10, 4 m each way, and 2 m high. */
function saddle(kit: MeshKit, high = 12) {
  kit.material = 'tile';
  for (const s of [-1, 1]) kit.fan([v3(-10, high, 0), v3(10, high, 0), v3(10, high - 2, 4 * s), v3(-10, high - 2, 4 * s)], UP);
}
/** A plain bar of clay along x, 0.3 m wide. */
function bar(kit: MeshKit, x0: number, x1: number, y: number, z: number) {
  kit.material = 'tile';
  const at = (x: number, h: number, w: number) => v3(x, y + h, z + w);
  kit.fan([at(x0, 0.2, -0.15), at(x1, 0.2, -0.15), at(x1, 0.2, 0.15), at(x0, 0.2, 0.15)], UP);
  for (const w of [-0.15, 0.15]) kit.fan([at(x0, 0, w), at(x1, 0, w), at(x1, 0.2, w), at(x0, 0.2, w)], v3(0, 0, w));
  for (const x of [x0, x1]) kit.fan([at(x, 0, -0.15), at(x, 0, 0.15), at(x, 0.2, 0.15), at(x, 0.2, -0.15)], v3(x, 0, 0));
}
const triangles = (kit: MeshKit, name: RegExp) => [...kit.parts].reduce((n, [m, list]) => n + (name.test(m) ? list.length / 18 : 0), 0);
function area(kit: MeshKit) {
  let sum = 0;
  for (const [m, list] of kit.parts) if (/^tile/.test(m)) for (let i = 0; i < list.length; i += 18) {
    const [a, b, c] = [0, 6, 12].map((k) => new (v3(0, 0, 0).constructor as new () => V3)().fromArray(list, i + k));
    sum += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return sum;
}

test('a finished roof gets laid tiles and a row over its ridge, and keeps its size', () => {
  const kit = new MeshKit(); saddle(kit);
  const out = withTiles(kit, true);
  assert.ok(Math.abs(area(out) - area(kit)) < 0.01);
  assert.ok(triangles(out, /^capTile/) > 20);
  const list = out.parts.get('tile')!;
  for (let i = 0; i < list.length; i += 6) assert.ok(Math.hypot(...list.slice(i + 3, i + 6)) < 0.955);
});

test('a plain bar on a ridge gives way to the row, and one elsewhere stays', () => {
  const bare = new MeshKit(); saddle(bare);
  const kit = new MeshKit(); saddle(kit); bar(kit, -10, 10, 12, 0);
  assert.equal(triangles(withTiles(kit, true), /./), triangles(withTiles(bare, true), /./));
  const other = new MeshKit(); saddle(other); bar(other, -3, 3, 8, 9);
  assert.equal(triangles(withTiles(other, true), /./), triangles(withTiles(bare, true), /./) + 10);
});

test('no row over a hip that lies under a slope of the next part; one ridge joining another leaves it whole', () => {
  const slope = coverOf([v3(-10, 12, 0), v3(10, 12, 0), v3(10, 8, 8), v3(-10, 8, 8)]);
  const hip: Seam = { kind: 'ridge', from: v3(0, 12, 0), to: v3(4, 10, 4), up: UP, a: v3(-0.7, -0.35, 0.7).normalize(), b: v3(0.7, -0.35, -0.7).normalize() };
  assert.deepEqual(seen(hip, [slope]), []);
  const ridge: Seam = { kind: 'ridge', from: v3(-10, 12, 0), to: v3(10, 12, 0), up: UP, a: v3(0, -0.45, 0.9), b: v3(0, -0.45, -0.9) };
  const side = [v3(-3, 10, 0), v3(3, 10, 0)].map((p) => coverOf([v3(0, 12, 0), p, v3(p.x, 10, 8), v3(0, 12, 8)]));
  assert.deepEqual(seen(ridge, [slope, ...side]), [ridge]);
});

const file = new URL('../public/today/town.json.gz', import.meta.url);
test('the tiles of the monuments of 2026 cover what they covered', { skip: !existsSync(file) }, () => {
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString());
  let roofs = 0, rows = 0;
  for (const it of town.monuments) {
    const kit = new MeshKit(); try { MONUMENTS[it.kind](kit, it, () => 0, 0, 2026); } catch { /* as far as it came */ }
    if (!triangles(kit, /^tile/)) continue;
    const out = withTiles(kit, true), plain = withTiles(kit, false);
    roofs++; rows += triangles(out, /^capTile/) ? 1 : 0;
    assert.ok(Math.abs(area(plain) - area(kit)) < 0.01 * area(kit) + 0.05, it.id);
    for (const list of out.parts.values()) assert.ok(list.every(Number.isFinite), it.id);
  }
  assert.ok(roofs > 100 && rows > 100, `${rows} of ${roofs}`);
});
