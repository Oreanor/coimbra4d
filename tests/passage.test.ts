import test from 'node:test';
import assert from 'node:assert/strict';
import { Wishes, nextToKeep } from '../lib/passage/wishes.ts';
import { Patience } from '../lib/passage/patience.ts';
import { WAVES, freshAt, stirAt, stirFrom, swayAt } from '../lib/passage/water.ts';

const watched = (shown = 0) => { const log: string[] = [], wishes: Wishes<number> = new Wishes(shown, { make: (y) => log.push(`make ${y}`), drop: (y) => log.push(`drop ${y}`), run: (y) => log.push(`run ${y}`) }); return { log, wishes }; };

test('a year is made ready, the wave runs to it, and it is the one shown', () => {
  const { log, wishes } = watched();
  wishes.ask(3);
  assert.deepEqual([wishes.shown, wishes.wish], [0, 3]);
  wishes.ready(3); wishes.passed();
  assert.deepEqual([wishes.shown, wishes.wish, log], [3, 3, ['make 3', 'run 3']]);
});
test('the last wish wins, and what was begun is dropped', () => {
  const { log, wishes } = watched();
  wishes.ask(3); wishes.ask(3); wishes.ask(5);
  wishes.ready(3); // (too late: nobody waits for it)
  assert.deepEqual(log, ['make 3', 'drop 3', 'make 5']);
  wishes.ready(5); wishes.passed();
  assert.equal(wishes.shown, 5);
});
test('the year that is shown takes the wish back', () => {
  const { log, wishes } = watched(2);
  wishes.ask(4); wishes.ask(2);
  assert.deepEqual([wishes.making, wishes.wish, log], [null, 2, ['make 4', 'drop 4']]);
});
test('a wish during the wave waits for its end', () => {
  const { log, wishes } = watched();
  wishes.ask(1); wishes.ready(1); wishes.ask(2); wishes.ask(3);
  assert.deepEqual([wishes.wish, log.at(-1)], [3, 'run 1']);
  wishes.passed();
  assert.deepEqual([wishes.shown, wishes.making, log.at(-1)], [1, 3, 'make 3']);
});
test('… and the year it runs to, wished for again, takes that back too', () => {
  const { log, wishes } = watched();
  wishes.ask(1); wishes.ready(1); wishes.ask(2); wishes.ask(1); wishes.passed();
  assert.deepEqual([wishes.shown, wishes.making, log.at(-1)], [1, null, 'run 1']);
  // back to the one the wave came from: it is made anew
  wishes.ask(2); wishes.ready(2); wishes.ask(1); wishes.passed();
  assert.equal(log.at(-1), 'make 1');
});
test('a year that does not come leaves the old one', () => {
  const { log, wishes } = watched();
  wishes.ask(6); wishes.fail(6);
  assert.deepEqual([wishes.shown, wishes.making, wishes.failed, log], [0, null, 6, ['make 6', 'drop 6']]);
  wishes.ask(6);
  assert.deepEqual([wishes.making, wishes.failed], [6, null]);
});

test('the water is still before and after, liveliest soon after the nudge, and only calms down from there', () => {
  assert.equal(stirAt(0), 0); assert.equal(stirAt(1), 0);
  const all = Array.from({ length: 201 }, (_, i) => stirAt(i / 200)), top = all.indexOf(Math.max(...all));
  assert.ok(top / 200 < 0.12 && all[top] > 0.95 && all[top] <= 1);
  for (let i = top + 1; i < all.length; i++) assert.ok(all[i] <= all[i - 1], `it stirs again at ${i / 200}`);
});
test('the old year is all there at first, the new one at the end, while the water still moves', () => {
  assert.equal(freshAt(0), 0); assert.equal(freshAt(1), 1);
  for (let i = 1; i <= 200; i++) { const k = freshAt(i / 200); assert.ok(k >= freshAt((i - 1) / 200)); if (k > 0 && k < 1) assert.ok(stirAt(i / 200) > 0.2, `the picture changes on still water at ${i / 200}`); }
});
test('it stays small: nothing is shifted by more than a twentieth of the picture, and nothing at its edges comes from beyond them', () => {
  assert.ok(WAVES.reduce((sum, it) => sum + it.high * 1.25, 0) <= 0.05);
  for (const { across, up } of WAVES) assert.ok(Number.isInteger(across) && Number.isInteger(up));
});
test('the water sways from the moment a year is asked for, no more than lightly, and the wave takes it up without a jerk', () => {
  assert.equal(swayAt(0), 0);
  for (const s of [0.5, 5, 40]) assert.ok(swayAt(s) > 0.2 && swayAt(s) < 0.6);
  assert.equal(swayAt(10, 1), 0);
  assert.ok(Math.abs(stirFrom(0, swayAt(10)) - swayAt(10)) < 1e-9); assert.equal(stirFrom(1, swayAt(10)), 0);
  for (let i = 1; i <= 300; i++) assert.ok(Math.abs(stirFrom(i / 300, 0.45) - stirFrom((i - 1) / 300, 0.45)) < 0.05, `a jerk at ${i / 300}`);
});
test('the years beside the one that is shown are made ready first, the way one goes before the other, and no more than are kept', () => {
  const next = (shown: number, way: 1 | -1, there: number[]) => nextToKeep(shown, way, 9, 2, (y) => there.includes(y));
  assert.deepEqual([next(4, 1, []), next(4, 1, [5]), next(4, 1, [5, 3]), next(4, -1, [])], [5, 3, null, 3]);
  assert.deepEqual([next(0, 1, []), next(0, 1, [1]), next(0, 1, [1, 2]), next(8, 1, [])], [1, 2, null, 7]);
});
test('a busy worker has time to return the first tile, but cannot keep a failed year alive indefinitely', () => {
  const wait = new Patience();
  for (let i = 0; i <= 800; i++) assert.equal(wait.over(0.218, i * 100, 31, true), false);
  assert.equal(wait.over(0.27, 80100, 32, false), false);
  for (let i = 1; i <= 2400; i++) assert.equal(wait.over(0.27, 80100 + i * 100, 32, true), false);
  assert.equal(wait.over(0.27, 320200, 32, true), true);
});

test('receiving new terrain files keeps a transition alive while the first tile is being built', () => {
  const wait = new Patience();
  for (let i = 0; i <= 1600; i++) assert.equal(wait.over(0.218, i * 100, Math.floor(i / 200)), false);
  // Cached reads, repeated counts and regressions do not hide a genuine stall.
  let failed = false;
  for (let i = 1; i <= 610; i++) failed ||= wait.over(i % 2 ? 0.21 : 0.218, 160000 + i * 100, i % 2 ? 7 : 8);
  assert.ok(failed);
});

test('a year that comes on is waited for however long it takes; one that stands still is given up; a hidden page has not waited', () => {
  const slow = new Patience(); for (let i = 0; i < 3000; i++) assert.equal(slow.over(i / 3000, i * 100), false);
  const dead = new Patience(); let at = 0; while (!dead.over(0.4, at)) at += 100; assert.ok(at > 59_000 && at < 62_000);
  const away = new Patience(); away.over(0.4, 0); assert.equal(away.over(0.4, 600_000), false);
});
