import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FORUM } from '../lib/coimbra.ts';
import { calmEvening } from '../lib/evening.ts';
import { momentOf } from '../lib/summerClock.ts';
import { FILM, calmNight } from '../lib/looks/night.ts';
import { ANCHORS, FAR, dressedGround } from '../lib/looks/ground.ts';
import { computeLighting } from '../src/world3d/map/lighting.ts';
import { LEVELS, growPlant } from '../lib/plantShapes.ts';
import { SPECIES } from '../lib/species.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const at = (hour: number) => computeLighting(momentOf(hour, FORUM[0], 2026, new Date('2026-07-28T12:00Z')), FORUM[1], FORUM[0]);
const bright = (c: { r: number; g: number; b: number }) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

test('the engine still finishes a picture with a share of its night grade', () => {
  assert.match(read('../src/world3d/map/postFx.ts'), /^ {2}finish\(renderer: THREE\.WebGLRenderer, night: number,/m);
  assert.match(read('../src/world3d/map/ThreeMap.ts'), /this\.postFx\.finish\(this\.renderer, this\.lighting\?\.night/);
  assert.ok(FILM > 0 && FILM < 1);
});
test('by day the light is the engine’s own; at night the moon is brighter than the engine’s and less blue', () => {
  for (const hour of [7, 9, 14, 18]) { const a = at(hour), b = calmNight(at(hour)); assert.deepEqual([b.sun.toArray(), b.ambient.toArray()], [a.sun.toArray(), a.ambient.toArray()], `${hour} h`); }
  for (const hour of [22, 0, 2]) {
    const a = at(hour), b = calmNight(at(hour));
    assert.ok(bright(b.sun) > bright(a.sun) && bright(b.sun) < 1.5 * bright(a.sun), `${hour} h`);
    assert.ok(b.sun.r / b.sun.b > 2 * a.sun.r / a.sun.b, `${hour} h`);
  }
});
test('the night comes on without a jump', () => {
  // (from a minute to the next no light changes by more than a small part of the day's)
  let last = calmNight(calmEvening(at(18)));
  for (let minute = 1; minute < 60 * 12; minute++) {
    const now = calmNight(calmEvening(at((18 + minute / 60) % 24)));
    for (const k of ['sun', 'ambient'] as const) assert.ok(Math.abs(bright(now[k]) - bright(last[k])) < 0.05, `${k} ${minute} min after six`);
    last = now;
  }
});
test('from afar reeds are broader than they are high and stand with their foot in the ground', () => {
  const reed = SPECIES.find((s) => s.form === 'reeds')!;
  for (let level = 2; level < LEVELS; level++) {
    const { position } = growPlant(reed, 0, level), side = [0, 1, 2].map((k) => position.filter((_, i) => i % 3 === k)), span = side.map((v) => Math.max(...v) - Math.min(...v));
    assert.ok(Math.max(span[0], span[2]) > span[1], `level ${level}: ${span}`);
    assert.ok(Math.min(...side[1]) < -0.1 * reed.height, `level ${level}`);
  }
});
test('the river’s mirror looks behind what stands on the near bank', () => {
  const water = read('../lib/looks/water.ts');
  assert.ok(water.includes('past = deep > hider * 1.5;') && water.includes('if (!past) for (int k = 0;'));
});
test('at night the moonlight greys what lies in the water, not the light on it, as on the land', () => {
  const water = read('../lib/looks/water.ts');
  for (const what of ['murk', 'bed']) assert.match(water, new RegExp(`vec3 ${what} = moonSurface\\(.*\\) \\* light;`), what);
  assert.equal(water.split('moonSurface(').length, 3);
});
test('where the land is drawn without its look, at the very rim, it already has the far land’s colours', () => {
  const shader = read('../src/world3d/map/materials.ts').split('`').find((it) => it.includes(ANCHORS.normal))!, out = dressedGround(shader)!;
  const own = out.indexOf('albedo = before;'), look = out.indexOf('if (kind.r > 0.0 && cutFace < 1.0)');
  assert.ok(own > 0 && own < look);
  const before = out.slice(out.indexOf('vec3 before ='), own);
  for (const colour of Object.values(FAR)) assert.ok(before.includes(colour), colour);
});
