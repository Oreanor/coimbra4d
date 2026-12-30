import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { prepare, type Input } from '../scripts/city/project.ts';

const demo = (): Input => JSON.parse(readFileSync('cities/demo/project.json', 'utf8'));

test('Different age scales and a project without dates use the same viewer', () => {
  for (const cut of [null, 1400, 1500]) {
    const data = demo();
    if (cut) {
      data.id = 'town-' + cut;
      data.ageScale = [{ to: cut, colour: '#bb3322' }, { to: 2050, colour: '#2233bb' }];
      data.houses[0].built = 1490;
      data.houses[0].age = [1480, 1500, 'B'];
    }
    const { project, towns } = prepare(data, '/test');
    const result = execFileSync(process.execPath, ['--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { readFileSync } from 'node:fs';
      import { ageMap, countAges, aged, ageOf, EPOCHS, MIDDLE, SIDE, REACH } from './lib/town/ages.ts';
      import { AGES } from './lib/texts.ts';
      const town = JSON.parse(readFileSync(0,'utf8'));
      assert.equal(aged(town), ${!!cut});
      assert.ok(!AGES.note.en.includes('INE'));
      if (aged(town)) {
        assert.deepEqual(MIDDLE, [0,0]);
        assert.ok(SIDE <= 512 && REACH >= 110 && REACH < 150);
        assert.equal(ageOf(town.houses[0]).built, 1490);
        const map = ageMap(town);
        const pixel = x => Math.floor((x + REACH) * SIDE / (2 * REACH));
        const n = map[pixel(-10) * SIDE + pixel(-13)];
        assert.equal(n, ${cut === 1400 ? 2 : 1});
        assert.equal(countAges(town)[n-1], 1);
        assert.equal(countAges(town).at(-1), town.houses.length - 1);
      } else {
        assert.equal(EPOCHS.length, 0);
        assert.equal(ageOf(town.houses[0]), null);
      }
    `], { env: { ...process.env, NEXT_PUBLIC_CITY_PROJECT: JSON.stringify(project) }, input: JSON.stringify(towns[0]) });
    assert.equal(result.length, 0);
  }
});

test('Reject inconsistent dates, repeated boundaries and uncovered years', () => {
  const data = demo();
  data.houses[0].built = 1490;
  data.houses[0].age = [1480, 1500, 'B'];
  assert.throws(() => prepare(data, '/test'), /age/);
  data.ageScale = [{ to: 1450, colour: '#113355' }];
  assert.throws(() => prepare(data, '/test'), /age/);
  data.ageScale.push({ to: 1450, colour: '#335577' });
  assert.throws(() => prepare(data, '/test'), /ageScale/);
  data.ageScale[1].to = 2100;
  data.houses[0].built = 1550;
  data.houses[0].age = [1550, 1550, 'A'];
  assert.throws(() => prepare(data, '/test'), /age/);
});
