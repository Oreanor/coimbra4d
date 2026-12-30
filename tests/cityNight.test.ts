import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { prepare, type Input } from '../scripts/city/project.ts';
import { lightsFor, postHeight, reach } from '../lib/town/lamps.ts';
import { buildTypicalHouse } from '../lib/architecture/index.ts';
import { MeshKit } from '../lib/town/build.ts';
import type { NightSettings } from '../lib/town/city.ts';

const demo = (): Input => JSON.parse(readFileSync('cities/demo/project.json', 'utf8'));
const lit: NightSettings = { windows: 1, glow: 6, electric: true, lamps: [
  { id: 'west', at: [-12, 4], turn: 90, mount: 'oil', height: 2, source: 'plan' },
  { id: 'post-a', at: [3, 5], turn: 0, mount: 'post', source: 'plan' },
] };

test('Different cities control windows, sky glow and lamp mounts in the same year', () => {
  for (const lighting of [undefined, lit]) {
    const data = demo();
    data.id = lighting ? 'bright' : 'dark';
    data.periods[1].lighting = lighting;
    const { project, towns } = prepare(data, '/test');
    const town = towns[1], lights = lightsFor(town, () => 30);
    assert.equal(town.year, 2026);
    assert.equal(lights.length, lighting ? 2 : 0);
    if (lighting) {
      assert.equal(lights[0].x, -12 + reach.oil);
      assert.equal(lights[0].y, 32);
      assert.equal(lights[1].y, 30 + postHeight);
    }
    assert.deepEqual(lightsFor({ ...town, year: 1873, lighting: undefined }, () => 30), []);
    const kit = new MeshKit();
    for (const h of town.houses) buildTypicalHouse(kit, h.profile!, h, 0, { litWindows: town.lighting?.windows });
    const parts = kit.finish();
    assert.equal([...parts.keys()].some(k => k.endsWith('Candle')), !!lighting);
    for (const geometry of parts.values()) geometry.dispose();
    execFileSync(process.execPath, ['--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { glowIn } from './lib/looks/night.ts';
      assert.equal(glowIn(2026), ${lighting?.glow ?? 0});
      assert.equal(glowIn(1500), 0);
    `], { env: { ...process.env, NEXT_PUBLIC_CITY_PROJECT: JSON.stringify(project) } });
  }
});

test('Reject invalid window shares and unknown lamp sources, mounts and positions', () => {
  const data = demo(), p = data.periods[0];
  p.lighting = { ...lit, windows: 2 };
  assert.throws(() => prepare(data, '/test'), /lighting/);
  const lamp = lit.lamps![0];
  for (const change of [{ source: 'absent' }, { mount: 'invalid' }, { at: [120, 0] }, { height: -2 }]) {
    p.lighting = { ...lit, lamps: [{ ...lamp, ...change } as typeof lamp] };
    assert.throws(() => prepare(data, '/test'), /source|lamp|position/);
  }
});
