import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, frameOf } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { POST_BOXES } from '../lib/town/monuments/postBoxes.ts';

// Pillar boxes of the post: sites/coimbra-timeline/dossiers/era-details-2026.md
const all = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
test('each pillar box stands at its place, as tall as the old one, with its slot to the street', () => {
  for (const [id, boxes] of Object.entries(POST_BOXES)) {
    const it = all.find((m) => m.id === id)!, kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0, 0, 2026); const seen = new Map<string, number[][]>();
    for (const [name, g] of kit.finish()) { g.applyMatrix4(frameOf(it.at, it.turn ?? 0, 0)); const p = g.getAttribute('position'); seen.set(name, Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])); }
    for (const { at: [x, z], colour, front } of boxes) {
      const body = seen.get(colour)!.filter((q) => Math.hypot(q[0] - x, q[2] - z) < 0.35), slot = seen.get('iron')!.filter((q) => Math.hypot(q[0] - x, q[2] - z) < 0.35); assert.ok(body.length > 100 && slot.length); assert.ok(Math.abs(Math.max(...body.map((q) => q[1])) - 1.66) < 0.02);
      for (const q of slot) assert.ok((q[0] - x) * front[0] + (q[2] - z) * front[1] > 0.15, `${id}: the slot looks away`);
    }
    assert.ok([...seen.values()].flat().every((q) => boxes.some(({ at }) => Math.hypot(q[0] - at[0], q[2] - at[1]) < 0.35)));
  }
});
