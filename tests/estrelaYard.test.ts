import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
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

// The box round the corner house used to cut two metres off this one in some bakes and nothing in others: then its record fell out and the house had three plain storeys (ticket 1261).
test('the survey of Couraça da Estrela 7070 is tied to the whole outline of the map, and the house is drawn from it', () => {
  const record = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/data-in/couraca-da-estrela-2026.json', import.meta.url), 'utf8')).find((e: { seed: number }) => e.seed === 640699463);
  const plans = JSON.parse(gunzipSync(readFileSync(new URL('../data/outlines.json.gz', import.meta.url))).toString()), flat: number[] = plans.houses[7070].slice(3);
  const map = Array.from({ length: flat.length / 2 }, (_, i) => `${flat[2 * i] / 10},${flat[2 * i + 1] / 10}`).sort();
  assert.deepEqual(record.outline.map((p: number[]) => p.join()).sort(), map);
  assert.deepEqual(record.profile.measured.outline, record.outline);
  const house = { seed: record.seed, at: [-227.9, 268.65], turn: 26.6, w: 9.17, d: 4.07, floor: record.floor, foot: 33.38, floors: record.floors, kind: 'house', outline: record.outline, built: 1922, joined: [false, true], front: { ...record.facade, profile: record.profile } } as unknown as House;
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit(); buildHouse(kit, house, 2026, detail);
    let top = -Infinity, glass = 0;
    for (const [name, g] of kit.finish()) {
      const p = g.getAttribute('position'); if (name === 'glass') glass += p.count;
      if (/tile/i.test(name)) for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
    }
    assert.ok(glass > 0, `no windows at detail ${detail}`);
    assert.ok(top > 44.5 && top < 45.3, `the ridge lies at ${top}`);
  }
});
