import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import type { House } from '../lib/town/city.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { besideMagalhaes } from '../scripts/town/widths.mjs';

const town = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses as House[];
const seen = ['avenida-fernao-de-magalhaes', 'rua-do-carmo'].flatMap((file) =>
  JSON.parse(readFileSync(`sites/coimbra-timeline/next/codex-centre/seen/${file}.json`, 'utf8')) as { no: number; front: House['front'] }[]);
/** The house with its front as the survey has it now, whether the town was baked since or not. */
const surveyed = (seed: number, no: number): House => ({ ...town.find((h) => h.seed === seed)!, front: { ...seen.find((r) => r.no === no)!.front!, from: 2026 } });
const sides = (h: House) => openings(new MeshKit(), h, 2026);
/** The greatest height of the points of a finish. */
const highest = (h: House, finish: string) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, 0);
  const p = kit.finish().get(finish)!.getAttribute('position');
  return Math.max(...Array.from({ length: p.count }, (_, i) => p.getY(i)));
};

/** Points of a finish within `r` of a place and between two heights. */
const near = (h: House, finish: string, [x, z]: number[], r: number, low: number, high: number) => {
  const kit = new MeshKit(); buildHouse(kit, h, 2026, 0);
  const p = kit.finish().get(finish)!.getAttribute('position');
  return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]).filter(([a, y, c]) => Math.hypot(a - x, c - z) < r && y > low && y < high);
};

test('the window bands of no. 15 go round the corners between its steps in curves', () => {
  const h = surveyed(1919058212, 15), ring = h.outline!, all = sides(h);
  for (const edge of [9, 12, 14]) for (const floor of [1, 2, 3]) assert.ok(all[edge].floors[floor].length > 0, `side ${edge}, storey ${floor}`);
  // at least five panes stand in each bend, on every storey
  for (const [a, b] of [[10, 12], [13, 14], [15, 0]]) for (const y of [26.5, 30.5, 34.5]) {
    const m = [(ring[a][0] + ring[b][0]) / 2, (ring[a][1] + ring[b][1]) / 2];
    assert.ok(new Set(near(h, 'glass', m, 2.2, y, y + 3.4).map(([x, , z]) => `${x.toFixed(1)} ${z.toFixed(1)}`)).size >= 5, `bend ${a}, height ${y}`);
  }
});

test('the two upper storeys of the round end of no. 15 stand out over the lower ones', () => {
  const h = surveyed(1919058212, 15), [[x0, z0], [x1, z1]] = h.outline!, l = Math.hypot(x1 - x0, z1 - z0);
  const reach = (low: number, high: number) => Math.max(...near(h, 'glass', [-643, -361], 12, low, high)
    .filter(([x, , z]) => ((x - x0) * (z1 - z0) - (z - z0) * (x1 - x0)) / l < 6.7).map(([x, , z]) => ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l));
  assert.ok(Math.abs(reach(34.5, 36.8) - reach(26.5, 33) - 2.6) < .3);
});

test('no. 183 has five open arches to the avenue and a wedge of glass over them', () => {
  const h = surveyed(1789405345, 183), row = sides(h)[2].floors[0];
  assert.deepEqual(row.map((o) => o.pane), Array(5).fill('dark'));
  // the edge of the wedge stands a metre and a half before the wall, over the beam of the entrance
  const [p, q] = [h.outline![2], h.outline![3]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), out = (x: number, z: number) => ((x - p[0]) * -(q[1] - p[1]) + (z - p[1]) * (q[0] - p[0])) / l;
  const edge = near(h, 'glass', [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 4, 0, 99).filter(([x, , z]) => out(x, z) > 1.4);
  assert.ok(edge.length > 0 && Math.min(...edge.map(([, y]) => y)) > h.floor + 5);
});

test('no. 2361 rises in an arched frontispiece over its eaves', () => {
  const h = surveyed(521395677, 2361);
  assert.ok(highest(h, 'stoneAnca') > h.front!.profile!.eaves! + 2.5);
});

test('no. 2696 has four axes to the avenue and balconies that go round its corner', () => {
  const h = surveyed(26741489, 2696), row = sides(h)[0];
  assert.deepEqual(row.floors[0].map((o) => o.pane), ['plain', 'plain', 'plain', 'plain']);
  assert.deepEqual(row.floors[1].map((o) => +(o.u + 6.595).toFixed(1)), [3.2, 6.2, 9.2, 11.8]);
  for (const k of [1, 2]) assert.ok(near(h, 'limeOld', [...h.outline![k]], 1.6, h.floor + 4.5, h.floor + 5.2).length > 0, `corner ${k}`);
});

test('no. 406 stands on violet columns before its shop windows', () => {
  const h = surveyed(2002541385, 406), kit = new MeshKit(); buildHouse(kit, h, 2026, 0);
  assert.ok(kit.finish().get('violet')!.getAttribute('position').count > 0);
});

test('no. 2260 has frosted panes at its windows and no iron bars', () => {
  const h = surveyed(1290598708, 2260), kit = new MeshKit(); buildHouse(kit, h, 2026, 0);
  assert.ok(kit.finish().has('glassFrost'));
  assert.ok(sides(h)[0].floors[1].every((o) => !o.balcony));
});

test('no. 303 has low windows over its portal and balconies with closed breasts', () => {
  const h = surveyed(1580304225, 303), [p, q] = h.outline!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const at = (u: number) => [p[0] + (q[0] - p[0]) * (.5 + u / l), p[1] + (q[1] - p[1]) * (.5 + u / l)];
  assert.ok(sides(h)[0].floors.flat().every((o) => !o.balcony));
  for (const u of [-2.07, 0, 2.07]) assert.ok(near(h, 'glass', at(u), .7, h.floor + 4.1, h.floor + 4.95).length > 0, `low window at ${u}`);
  for (const u of [-18.45, -9.92, 9.92, 18.45]) assert.ok(near(h, 'limeGrey', at(u), 1.7, h.floor + 8.4, h.floor + 9.1).length > 20, `balcony at ${u}`);
});

test('the middle balconies of no. 1244 are wider than those at the sides', () => {
  const h = surveyed(1965300166, 1244), [p, q] = h.outline!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const kit = new MeshKit(); buildHouse(kit, h, 2026, 0);
  const g = kit.finish().get('iron')!.getAttribute('position'), along = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  // the bars that stand out of the wall, by their place along it
  const us = Array.from({ length: g.count }, (_, i) => [g.getX(i) - p[0], g.getZ(i) - p[1]])
    .filter(([x, z]) => { const d = z * along[0] - x * along[1]; return d > .3 && d < 1.1; }).map(([x, z]) => x * along[0] + z * along[1] - l / 2);
  const span = (a: number, b: number) => { const s = us.filter((u) => u > a && u < b); return Math.max(...s) - Math.min(...s); };
  assert.ok(span(-4, 1.5) > span(4, 9) + .4);
});

test('no. 15 has a ramp along the avenue up to its northern door, clear of the windows', () => {
  const h = surveyed(1919058212, 15), [p, q] = h.outline!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const out = (u: number, d: number) => [p[0] + (q[0] - p[0]) * u / l - (q[1] - p[1]) / l * d, p[1] + (q[1] - p[1]) * u / l + (q[0] - p[0]) / l * d];
  assert.ok(near(h, 'ironWhite', out(16.8, 1.32), .3, h.floor + 1, h.floor + 2.1).length > 0, 'the rail ends before the door');
  assert.ok(near(h, 'stoneAncaOld', out(16.8, 1.4), .3, h.floor + .95, h.floor + 1.05).length > 0, 'the landing');
  const ground = sides(h)[0].floors[0];
  assert.equal(ground.length, 3);
  assert.ok(ground.every((o) => o.y0 >= .99));
});

test('no. 1244 has a cornice over its third row that climbs in the middle, and top windows only beside it', () => {
  const h = surveyed(1965300166, 1244), [p, q] = h.outline!, l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const edge = (u: number) => [p[0] + (q[0] - p[0]) * (.5 + u / l) - (q[1] - p[1]) / l * .5, p[1] + (q[1] - p[1]) * (.5 + u / l) + (q[0] - p[0]) / l * .5];
  assert.ok(near(h, 'white', edge(-l / 2), .15, 32.9, 33.2).length > 0, 'the low part');
  assert.ok(near(h, 'white', edge(2.72), .15, 33.9, 34.6).length > 0, 'the raised part');
  const top = sides(h)[0].floors[4].map((o) => o.u);
  assert.equal(top.filter((u) => u > -5 && u < 2.6).length, 0);
  assert.equal(top.length, 4);
});

test('the roadway of the avenue lies 2 m aside at no. 15 in 2026, and where it was at both ends', () => {
  const line = Array.from({ length: 139 }, (_, i): [number, number] => [-400 - i * 1.6, 200 - i * 3.68]);
  const way = { id: 'avenida-fernao-de-magalhaes', kind: 'street', width: 19.9, from: 1942, trust: 'known', source: 'a test', line } as const;
  const moved = besideMagalhaes(way, 2026) as { line: [number, number][] };
  assert.equal(besideMagalhaes(way, 1960), way);
  const aside = moved.line.map(([x, z], i) => Math.hypot(x - line[i][0], z - line[i][1]));
  assert.ok(Math.max(...aside) > 1.9 && Math.max(...aside) < 2.1 && aside[0] === 0 && aside.at(-1) === 0);
});
