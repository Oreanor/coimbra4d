import assert from 'node:assert/strict';
import test from 'node:test';
import { asked, stale } from '../scripts/town/staleRules.mjs';

const file = `switch(h.seed) {
    case 1000001:
      if (a[0]===-10.2 && h.lidar?.eaves===30.5) return one(h);
      break;
    case 1000002:
      if (a[0]===-20.1 || a[0]===-20.3) return two(h);
      break;
    case 1000003:
    case 1000004: if (b[0]===-1) return three(h);
}
const again=new Map([[1000005,[[-50.1,2],[-50.3,2.4],40,3,four]]]);`;
const house = (seed: number, x: number, eaves?: number) => ({ seed, outline: [[x, 0], [x + 5, 0], [x, 5]], ...(eaves ? { lidar: { eaves } } : {}) });

test('reads the numbers a rule asks for', () => {
  const by = asked(file);
  assert.deepEqual([...by.get(1000001)!.x], [-10.2]);
  assert.deepEqual([...by.get(1000001)!.eaves], [30.5]);
  assert.deepEqual([...by.get(1000002)!.x], [-20.1, -20.3]);
  assert.deepEqual([...by.get(1000005)!.x], [-50.1]);
  assert.deepEqual([...asked('  1000006: {no:7,at:[-3.5,2],lights:[[1,2,1,1]]},').get(1000006)!.x], [-3.5]);
  assert.equal(by.has(1000004), false, 'the second corner is not the first');
});

test('names only the rules that no longer fit their house', () => {
  const now = [house(1000001, -10.4, 30.5), house(1000002, -20.3), house(1000005, -50.1)];
  assert.deepEqual(stale([['a.ts', file]], now).map((s: { seed: number }) => s.seed), [1000001]);
  assert.deepEqual(stale([['a.ts', file]], [house(1000001, -10.2, 29.9)]).map((s: { why: string }) => s.why), ['карниз 30.5, сейчас 29.9']);
  assert.deepEqual(stale([['a.ts', file]], [house(1000001, -10.2, 30.5)]), []);
});
