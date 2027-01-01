import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { BRANCH, DOUBLED, MAIN_LINE_KINDS, NEW_DECK } from '../lib/town/monuments/mainLine.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';

const rows = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).filter((m) => m.kind in MAIN_LINE_KINDS);
/** In the town's own metres, over a plain of 17 m with the river at 12. */
const model = (kind: string, year: number, detail: Detail = 0) => {
  const it = rows.find((m) => m.kind === kind)!, kit = new MeshKit();
  MONUMENTS[kind](kit, it, () => 15 - it.floor!, detail, year);
  return new Map([...kit.finish()].map(([material, g]) => { const p = g.getAttribute('position'), out: [number, number, number][] = []; for (let i = 0; i < p.count; i++) out.push([p.getX(i) + it.at[0], p.getY(i) + it.floor!, p.getZ(i) + it.at[1]]); return [material, out] as const; }));
};
const count = (m: ReturnType<typeof model>) => [...m.values()].reduce((n, p) => n + p.length, 0);

test('the line runs from its opening on, and in no earlier year', () => {
  assert.equal(rows.length, 3);
  for (const m of rows) { assert.equal(m.from, 1864, m.id); assert.equal(m.to, undefined, m.id); }
});

test('one track before the second was laid, two after', () => {
  const rails = (year: number) => (model('mainLineSouth', year).get('iron') ?? []).length;
  assert.equal(rails(1934), rails(1873) * 2);
  const high = (year: number) => model('mainLineSouth', year).get('iron')!.some(([, y]) => y > 28); assert.ok(!high(1960) && high(2026), 'wires since 1963');
  assert.ok(rails(DOUBLED) === rails(1934) && rails(DOUBLED - 1) === rails(1873));
});

test('iron lattice till the new deck, concrete after it', () => {
  for (const year of [1873, 1934, 1960]) assert.ok(!model('mainLineBridges', year).has('concrete'), `${year}`);
  assert.ok(model('mainLineBridges', NEW_DECK).has('concrete') && model('mainLineBridges', 2026).has('concrete'));
});

test('the branch to the town is there only while trains went to it', () => {
  const n = (year: number) => model('mainLineYard', year).get('iron')!.length;
  assert.ok(n(BRANCH[1] - 1) > n(BRANCH[1]));
  // as long as its track is, no less
  assert.ok(n(BRANCH[0]) > n(BRANCH[0] - 1));
});

test('the bridges meet the banks: the rails go on without a step', () => {
  for (const year of [1873, 1934, 2026]) {
    const iron = model('mainLineBridges', year).get('iron')!, tops = iron.filter(([, y]) => y > 23.5 && y < 23.7);
    for (const [x, z] of [[-1295.8, -1245], [-1354.6, -1162], [-1408, -1084.8], [-1526.2, -916.5]]) {
      const near = tops.filter(([a, , b]) => Math.hypot(a - x, b - z) < 3.5).map(([, y]) => y);
      assert.ok(near.length, `${year} ${x}`); assert.ok(Math.max(...near) - Math.min(...near) < 0.05, `${year} ${x}: ${Math.min(...near)} ${Math.max(...near)}`);
    }
  }
});

test('the meshes are finite, in known colours, and lighter from afar', () => {
  for (const kind of Object.keys(MAIN_LINE_KINDS)) for (const year of [1873, 1934, 2026]) {
    const counts = ([0, 1, 2] as const).map((detail) => { const m = model(kind, year, detail); for (const [material, p] of m) { assert.ok(PALETTE[material], material); assert.ok(p.every((q) => q.every(Number.isFinite)), `${kind} ${material}`); } return count(m); });
    assert.ok(counts[0] > counts[1] && counts[1] > counts[2] && counts[2] < 8000, `${kind} ${year}: ${counts}`);
  }
});
