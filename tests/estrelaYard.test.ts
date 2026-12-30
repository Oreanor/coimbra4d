import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { isEstrelaSlab } from '../lib/town/estrelaYard.ts';
import type { House } from '../lib/town/city.ts';

const survey = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/couraca-da-estrela-2026.json', import.meta.url), 'utf8')).find((e: { seed: number }) => e.seed === 1420928906);
const plot = { seed: survey.seed, at: [-229.7, 282.3], turn: 208.5, w: 10.47, d: 7.02, floor: 26.83, foot: 25.52, floors: 1, kind: 'house', outline: survey.outline, built: 1922, joined: [false, false], front: { ...survey.facade, profile: survey.profile } } as unknown as House;

test('the lid of the yard under the Couraça da Estrela is flat, at the height of the laser, and has no windows', () => {
  assert.ok(isEstrelaSlab(plot));
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, plot, 2026, detail);
    let top = -Infinity, low = Infinity, lid = 0;
    for (const [name, g] of kit.finish()) {
      assert.ok(name === 'limeOld' || name === 'stoneDark', name);
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i += 3) {
        const y = [0, 1, 2].map((k) => p.getY(i + k)); top = Math.max(top, ...y); low = Math.min(low, ...y);
        if (y.every((v) => Math.abs(v - 25.08) < 1e-3)) lid += Math.abs((p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) - (p.getX(i + 2) - p.getX(i)) * (p.getZ(i + 1) - p.getZ(i))) / 2;
      }
    }
    const r = plot.outline!, area = Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
    assert.ok(Math.abs(top - 25.08) < 1e-3 && low < 22, `${low}…${top}`); assert.ok(Math.abs(lid - area) < 0.01, `${lid} of ${area}`);
  }
  assert.deepEqual(openings(new MeshKit(), plot, 2026), []);
});
