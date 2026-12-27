import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { Monument } from '../lib/town/city.ts';
import { terraced } from '../lib/town/monuments/terraced.ts';
import { PALETTE } from '../lib/town/palette.ts';

// The two terraced blocks by the Alma centre (lib/town/monuments/terraced.ts).

const OURS = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind === 'terraced');
const BOX: Monument = { id: 'any', kind: 'terraced', at: [0, 0], turn: 0, size: [40, 24, 22], from: 2000, trust: 'guess', source: 'guess: a test', look: { floors: 6 } };
const slope = (x: number, z: number) => 0.05 * x + 0.03 * z, MOST = [16000, 8000, 300] as const;

function drawn(it: Monument, detail: 0 | 1 | 2) {
  const kit = new MeshKit(); terraced(kit, it, slope, detail, 2026);
  const parts = kit.finish(), all: number[] = [];
  for (const geometry of parts.values()) { const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  return { all, names: [...parts.keys()], n: all.length / 9 };
}
const bounds = (all: number[], axis: number) => { let a = Infinity, b = -Infinity; for (let i = axis; i < all.length; i += 3) { a = Math.min(a, all[i]); b = Math.max(b, all[i]); } return [a, b]; };

test('there are two of them, mirror images, and seven floors each', () => {
  assert.equal(OURS.length, 2); assert.deepEqual(OURS.map((m) => m.look?.low).sort(), ['left', 'right']); assert.deepEqual(OURS.map((m) => m.look?.floors), [7, 7]);
  // their low ends look at each other: in metres from the forum, the low end is the one nearer to the other house
  for (const [i, m] of OURS.entries()) { const a = m.turn * Math.PI / 180, side = m.look?.low === 'right' ? 1 : -1, o = OURS[1 - i], end = (s: number) => Math.hypot(m.at[0] - Math.cos(a) * m.size[0] / 2 * s - o.at[0], m.at[1] - Math.sin(a) * m.size[0] / 2 * s - o.at[1]); assert.ok(end(side) < end(-side), m.id); }
});

test('of known materials, in the ground, within reach of its outline, no more triangles than its share', () => {
  const wrong: string[] = [], ok = (good: boolean, say: string) => { if (!good) wrong.push(say); };
  for (const it of [...OURS, BOX, { ...BOX, size: [30, 30, 19] as const, look: { floors: 5, low: 'right' } }]) for (const detail of [0, 1, 2] as const) {
    const { all, names, n } = drawn(it, detail), say = `${it.id} ${it.size} detail ${detail}`, [w, d, h] = it.size, [x0, x1] = bounds(all, 0), [y0, y1] = bounds(all, 1), [z0, z1] = bounds(all, 2);
    ok(n > 60 && n <= MOST[detail], `${say}: ${n} triangles`); ok(all.every(Number.isFinite), `${say}: not a number`); ok(names.every((name) => PALETTE[name]), `${say}: ${names}`);
    ok(y0 < -0.5 && y0 > -5 && y1 > h * 0.95 && y1 < h + 2, `${say}: ${y0.toFixed(1)} to ${y1.toFixed(1)}`);
    ok(x0 > -w / 2 - 3 && x1 < w / 2 + 3 && z0 > -d - 3 && z1 < 3.5, `${say} runs out: ${[x0, x1, z0, z1].map((v) => v.toFixed(1))}`); ok(x1 - x0 > w * 0.85 && z1 - z0 > d * 0.8, `${say} is too small`);
  }
  assert.deepEqual(wrong, []);
});

test('nothing stands through the roof', () => {
  for (const it of OURS) {
    const kit = new MeshKit(); terraced(kit, it, slope, 0, 2026); const parts = kit.finish(), [w, , h] = it.size, low = it.look?.low === 'right' ? 1 : -1;
    // the sheet falls from its high edge by the same slope all along; brick, glass and plants stay under it
    const top = parts.get('timberDark')!.getAttribute('position'), sheet: [number, number][] = []; for (let i = 0; i < top.count; i++) if (top.getY(i) > h * 0.7) sheet.push([top.getX(i), top.getY(i)]);
    const far = (s: number) => sheet.reduce((a, b) => b[0] * s > a[0] * s ? b : a), [a, b] = [far(low), far(-low)], at = (x: number) => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    assert.ok(b[1] > a[1] + 3, `${it.id}: ${w} ${a} ${b}`);
    for (const name of ['brickPale', 'glass', 'hedge', 'leaf']) { const p = parts.get(name)!.getAttribute('position'); for (let i = 0; i < p.count; i++) assert.ok(p.getY(i) < at(p.getX(i)) + 0.35, `${it.id} ${name} at ${p.getX(i).toFixed(1)}: ${p.getY(i).toFixed(1)} over ${at(p.getX(i)).toFixed(1)}`); }
  }
});

test('the same house twice is the same house', () => { assert.deepEqual(drawn(OURS[0], 0).all, drawn(OURS[0], 0).all); });
