import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Matrix4, Vector3 } from 'three';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { stands, type Monument } from '../lib/town/city.ts';
import { collectFlows, jetPoint, type Flow } from '../lib/town/flow.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { mould } from '../lib/town/monuments/bronze.ts';
import * as stone from '../lib/town/monuments/nogueiraCast.ts';
import { SEREIA } from '../lib/town/monuments/sereia.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { ORIGIN_TILE, TILE_METRES } from '../lib/town/coordinates.ts';
import { YEARS } from '../lib/town/years.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { NOGUEIRA_BOX, nogueiraGround } from '../scripts/town/nogueiraGround.mjs';

// The Fonte da Nogueira and the canons' stair under it: dossiers/triton.md. Distances are from the wall of the spring, 4 m behind the middle of the entry.
const stair = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'sereia-stair')!, WALL = -4;
type P3 = [number, number, number];
function draw(year: number, detail: Detail, ground: (x: number, z: number) => number = () => -40) {
  const kit = new MeshKit(), flows: Flow[] = []; collectFlows(kit, flows, new Matrix4()); MONUMENTS[stair.kind](kit, stair, ground, detail, year);
  const parts = new Map<string, P3[]>(); for (const [name, g] of kit.finish()) { const p = g.getAttribute('position'); parts.set(name, Array.from({ length: p.count }, (_, i): P3 => [p.getX(i), p.getY(i), p.getZ(i)])); }
  return { parts, flows };
}
const within = (p: P3[], [x0, x1]: number[], [y0, y1]: number[], [w0, w1]: number[]) => p.filter(([x, y, z]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && z - WALL >= w0 && z - WALL <= w1);
const top = (p: P3[]) => Math.max(...p.map(([, y]) => y));

test('the spring stands where the laser survey and the photographs put it, in every scene with the garden', () => {
  assert.deepEqual(YEARS.filter((t) => stands(stair, t.year)).map((t) => t.year), [1777, 1873, 1934, 1960, 2026]);
  assert.deepEqual([stair.at, stair.turn, stair.floor, stair.size], [[...SEREIA['sereia-stair'].at], SEREIA['sereia-stair'].turn, SEREIA['sereia-stair'].floor, [...SEREIA['sereia-stair'].size]]);
  const a = stair.turn * Math.PI / 180, wall = [stair.at[0] - 4 * Math.sin(a), stair.at[1] + 4 * Math.cos(a)];
  assert.ok(Math.hypot(wall[0] - 763.31, wall[1] - 70.2) < 0.05, String(wall)); assert.equal(stair.floor, 85.19);
});

test('the wall has the heights measured on the photographs', () => {
  const all = [...draw(1934, 0).parts.values()].flat(), wall = [-0.8, 0.4];
  assert.ok(Math.abs(top(within(all, [-0.1, 0.1], [5, 9], wall)) - 6.82) < 0.03); // the cone on its top
  for (const s of [-1, 1]) { const side = (a: number, b: number) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    assert.ok(Math.abs(top(within(all, side(1.9, 2.3), [3, 6], wall)) - 4.37) < 0.05, 'urn'); assert.ok(Math.abs(top(within(all, side(3.7, 4), [3, 6], [0, 0.5])) - 4.64) < 0.05, 'obelisk on the wall'); assert.ok(Math.abs(top(within(all, side(2.4, 2.5), [1.5, 5], [8, 9])) - 2.62) < 0.05, 'obelisk of the court'); }
});

test('one stream leaves between the jaws and falls clear into the bowl', () => {
  for (const year of [1934, 2026]) {
    const { parts, flows } = draw(year, 0), spring = flows.filter((f) => f.from[1] > 0.6 && f.from[2] < WALL + 1); assert.equal(spring.length, 1);
    const { from, to, lift, spread } = spring[0], a = new Vector3(...from), b = new Vector3(...to), figures = [...parts].filter(([n]) => ['stone', 'tufa', 'limeWarm', 'carvedAnca', 'moss'].includes(n)).flatMap(([, p]) => within(p, [-0.3, 0.3], [0.4, 1.1], [0, 0.6]));
    // the fish's upper lip hangs over it, the water below it is open down to the bowl
    assert.ok(figures.some(([x, y, z]) => Math.abs(x - a.x) < 0.05 && y > a.y && y < a.y + 0.16 && z > a.z - 0.1), 'lip');
    for (let t = 0.25; t < 1; t += 0.05) { const p = jetPoint(a, b, lift, t); assert.ok(figures.every(([x, y, z]) => (x - p.x) ** 2 + (y - p.y) ** 2 + (z - p.z) ** 2 > 0.012 ** 2), `${year} ${t}`); }
    assert.ok(parts.get('water')!.some(([, y, z]) => Math.abs(y - b.y) < 0.002 && z > b.z + spread), 'the water reaches past the fall');
    // four more in the court and at every round place
    assert.equal(flows.length, 17);
  }
});

test('the group lies where the photographs of 2009 and 2015 have it', () => {
  const box = (name: keyof typeof stone) => { const v = mould(stone[name][0]).vertices, r = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (const p of v) [p.x, p.y, p.z].forEach((q, k) => { r[2 * k] = Math.min(r[2 * k], q); r[2 * k + 1] = Math.max(r[2 * k + 1], q); }); return r; };
  const near = (a: number[], b: number[], what: string) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 0.03, `${what} ${i}: ${v.toFixed(3)}, not ${b[i]}`));
  // measured through the camera of the close-up with the head still on, whose places agree with those of 2009 and 2015
  near(box('triton').slice(0, 2), [-0.15, 0.31], 'triton'); near(box('dolphin').slice(0, 2), [-0.57, 0.07], 'dolphin'); near([box('tails')[1], box('tails')[3]], [0.64, 1.35], 'tails'); near([box('beard')[3]], [1.33], 'crown of his head');
  // a relief: nothing of it stands farther than 0.42 m from the wall, behind the lip of the bowl
  for (const n of ['triton', 'dolphin', 'tails', 'beard', 'moss'] as const) assert.ok(box(n)[5] < 0.42, n);
});

test('what was lost is there in its time', () => {
  const at = (year: number) => { const all = [...draw(year, 0).parts.values()].flat(), is = (x: number[], y: number[], w: number[]) => within(all, x, y, w).length > 0; return { his: is([0, 0.16], [1.24, 1.35], [0.2, 0.42]), hers: is([-0.15, 0.1], [3.66, 3.82], [-0.3, 0]), urn: is([2, 2.2], [3.6, 4.4], [-0.5, 0]), obelisk: is([3.7, 4], [3.4, 4.7], [0, 0.5]), tiles: draw(year, 0).parts.get('azulejoStraw')!.some(([x, , z]) => Math.abs(x) > 3.5 && z < 4.6) }; };
  assert.deepEqual(at(1777), { his: true, hers: true, urn: true, obelisk: true, tiles: true }); assert.deepEqual(at(1934), at(1777));
  assert.deepEqual(at(2009), { his: false, hers: true, urn: false, obelisk: false, tiles: false }); assert.deepEqual(at(2026), { his: false, hers: false, urn: false, obelisk: false, tiles: false });
});

test('the stair keeps the levels of the laser survey', () => {
  const gravel = draw(2026, 0).parts.get('gravel')!;
  for (const [w, h] of [[4, 85.19], [37, 84.8], [47.5, 82.8], [57.5, 80.85], [81, 80.9], [90.5, 78.3], [98.5, 75.75], [116, 75.55], [124.35, 72.95]]) assert.ok(within(gravel, [-6, 6], [h - 85.19 - 0.1, h - 85.19 + 0.1], [w - 4.5, w + 4.5]).length, `${w} m from the wall: ${h}`);
});

test('the new points of the relief are its own, and the land as it is drawn stays under every floor', async () => {
  const pace = TILE_METRES / 256, [west, north, east, south] = NOGUEIRA_BOX;
  for (const [v, o] of [[west, ORIGIN_TILE[0]], [north, ORIGIN_TILE[1]], [east, ORIGIN_TILE[0]], [south, ORIGIN_TILE[1]]] as const) { const k = v / pace + o % 1 * 256 - 0.5; assert.ok(Math.abs(k - Math.round(k)) < 0.01, `${v}: ${k}`); }
  assert.equal(nogueiraGround(760, 67, 88, 1700), 88); assert.equal(nogueiraGround(0, 0, 12.5), 12.5);
  const old = await groundOf(fileURLToPath(new URL('../public/today/dem/14', import.meta.url)), 1500), relief = (x: number, z: number) => { const u = (x - west) / pace, v = (z - north) / pace, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p: number, q: number) => { const x = west + p * pace, z = north + q * pace; return nogueiraGround(x, z, old(x, z)); }; let h = 0; for (const [p, q, k] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]]) if (k > 1e-6) h += at(p, q) * k; return h; };
  const land = drawnGround(relief), t = stair.turn * Math.PI / 180, ox = Math.sin(t), oz = -Math.cos(t); let asked = 0;
  for (const [from, to, half, h0, h1] of [[0, 8, 3, 85.19, 85.19], [12, 36, 2, 85.1, 84.8], [43, 52, 4, 82.8, 82.8], [58, 80, 2, 80.85, 80.9], [87, 94, 4, 78.3, 78.3], [99, 115, 2, 75.74, 75.56], [121, 127, 4, 72.95, 72.95]]) for (let w = from; w <= to; w++) for (let u = -half; u <= half; u++) {
    const z = w - 4, h = land(stair.at[0] + oz * u + ox * z, stair.at[1] - ox * u + oz * z), floor = h0 + (h1 - h0) * (w - from) / (to - from); asked++; assert.ok(h < floor - 0.02, `${w} ${u}: ${h.toFixed(2)} over ${floor}`);
  }
  assert.ok(asked > 500, String(asked));
});

test('it is lighter from afar, and every colour is in the palette', () => {
  for (const year of [1777, 1934, 2009, 2026]) { const n = ([0, 1, 2] as const).map((d) => { const { parts } = draw(year, d); for (const [name, p] of parts) { assert.ok(name in PALETTE, name); assert.ok(p.flat().every(Number.isFinite), name); } return [...parts.values()].reduce((s, p) => s + p.length / 3, 0); }); assert.ok(n[0] < 100000 && n[1] < 13500 && n[2] < 3200, n.join(' ')); }
});
