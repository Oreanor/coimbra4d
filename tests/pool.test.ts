import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { santaClaraVelha } from '../lib/town/monuments/medievalClara.ts';

// The views of 1855-1935 show dry land round Santa Clara-a-Velha: a field on the south, a walled garden on the north. The pool of the
// postcards came with the works of 1934-35 (sites/coimbra-timeline/dossiers/santa-clara-velha-ruin.md).
const church = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]).find((m) => m.id === 'santa-clara-velha')!;
for (const year of [1777, 1873, 1934]) test(`no water stands round Santa Clara in ${year}`, () => {
  for (const detail of [0, 1, 2] as Detail[]) {
    const kit = new MeshKit();
    santaClaraVelha(kit, church, () => 6.5, detail, year);
    const parts = kit.finish();
    assert.ok(parts.size > 1, 'the church is drawn');
    assert.ok(!parts.has('water'), `water at detail ${detail}`);
  }
});
