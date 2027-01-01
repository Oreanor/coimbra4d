import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { collegeSite } from '../lib/town/monuments/collegeSite.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const all = (JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[]), sites = all.filter((m) => m.kind === 'collegeSite');

test('the building sites of 1570 and 1660 keep to their plots, in stone of the palette', () => {
  assert.equal(sites.length, 7);
  for (const m of sites) for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(), [w, d, h] = m.size; collegeSite(kit, m, () => -2, detail, m.from); let top = 0;
    for (const [key, g] of kit.finish()) {
      assert.ok(PALETTE[key], key); const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) { assert.ok([p.getX(i), p.getY(i), p.getZ(i)].every(Number.isFinite)); if (key === 'timber') continue; top = Math.max(top, p.getY(i)); if (p.getY(i) > 0.6) assert.ok(Math.abs(p.getX(i)) <= w / 2 + 0.05 && p.getZ(i) <= 0.55 && p.getZ(i) >= -d - 0.05, `${m.id}: ${p.getX(i)}, ${p.getZ(i)}`); }
    }
    assert.ok(top > 1 && top <= h, `${m.id}: ${top} of ${h}`);
  }
});
test('a site gives way to its college', () => {
  for (const [id, next] of [['artes-site', 'artes'], ['sao-jeronimo-site', 'sao-jeronimo'], ['sao-jeronimo-site-range', 'sao-jeronimo-dormitory'], ['trindade-site', 'trindade'], ['tomar-site', 'tomar'], ['santa-clara-nova-site', 'santa-clara-nova'], ['santa-clara-nova-site-terrace', 'santa-clara-nova']]) assert.equal(all.find((m) => m.id === id)!.to, all.find((m) => m.id === next)!.from);
});
