import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FORUM } from '../lib/coimbra.ts';
import { YEARS, plainIn } from '../lib/town/years.ts';
import { oldLand } from '../scripts/oldLand.mjs';

// The hill in its years (scripts/oldLand.mjs) against what is known of it (scripts/old/levels.json, where the sources are). It asks the land itself, not public/: that is built from it later.

type Level = [x: number, z: number, h: number, sure: number, from: number, to: number, source: string];
type Laid = { what: string; years: [number, number]; source: string; outline?: number[][]; line?: number[][]; half?: number; soft: number; heights?: number[][]; fill?: true };
const table = JSON.parse(readFileSync(new URL('../scripts/old/levels.json', import.meta.url), 'utf8')) as { laid: Laid[]; levels: Level[]; works: { years: number[]; outline: number[][]; source: string }[]; sources: Record<string, string> };
const lands = new Map(YEARS.map(({ year }) => [year as number, oldLand(FORUM, year)]));
/** m over the sea, on Alarcão's sheet */
const hill = (year: number, x: number, z: number) => { const land = lands.get(year)!, on = land.onHill(x, z); assert.ok(on, `${x}, ${z} is off the sheet`); return land.risen(on.h, land.valley(x, z)); };
/** … with what men have laid on it */
const ground = (year: number, x: number, z: number) => lands.get(year)!.laid(x, z, hill(year, x, z));

const ALL = [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026], since = (year: number) => ALL.filter((y) => y >= year);
const PLACES: [string, number, number, [number[], number][]][] = [
  ['the palace yard at the gate', -5, 146, [[since(1660), 99.4]]],
  ['the palace yard, middle', -30, 170, [[since(1660), 98.7], [[1185, 1500], 96.8]]],
  ['the palace yard at the statue', -22, 204, [[since(1660), 98.1]]],
  ['the crest of the castle hill', 190, 104, [[[1185, 1500, 1660, 1777, 1873, 1934], 105.3], [[2026], 100.5]]],
  ['the arch of the castle', 216, 90, [[[1777, 1873, 1934], 103.4]]],
  ['the Rua Larga by the college of São Paulo', 78, 132, [[[1777, 1873, 1934], 101.8], [[2026], 99.7]]],
  ['the Largo de D. Dinis', 222, 125, [[[1777, 1873, 1934], 104.2], [[2026], 99.6]]],
  ['the hill before São Jerónimo', 203, 47, [[since(1660), 105.8]]],
  ['the Largo da Feira', 110, 10, [[[2026], 97.4]]],
  ['the Couraça de Lisboa, top', 66, 264, [[since(1500), 86.2]]],
  ['the Couraça de Lisboa, middle', -100, 289, [[since(1500), 66.7]]],
  ['the Couraça de Lisboa, foot', -212, 255, [[since(1500), 49.8]]],
  ['the Largo da Sé Velha', -150, 14, [[[1934, 2026], 58.9]]],
  ['the cloister of the Sé Velha', -100, 65, [[[1934, 2026], 67.7]]],
  ['the Quebra-Costas', -171, 27, [[since(1777), 53.7]]],
  ['the Colégio Novo', -209, -89, [[since(1777), 60.8]]],
  ['the Calçada', -289, 57, [[since(1500), 26.6]]],
  ['the Praça do Comércio', -343, 25, [[[1500, 1660], 19.6], [[1873, 1934, 2026], 20.6]]],
  ['the square before Santa Cruz', -300, -205, [[[1000], 16.5], [[1185, 1500], 18.1], [[1660, 1777], 19.4], [[1873, 1934], 20.2], [[2026], 19.3]]],
  ['the cloister of Santa Cruz', -245, -229, [[since(1660), 20.2]]],
  ['the Rua Direita', -400, -270, [[[1500], 16.1], [[1660], 17.3], [[1777], 18], [[1873, 1934, 2026], 18.7]]],
  ['São Domingos', -625, -290, [[[100, 1000, 1185], 9.2], [[1500], 12], [[1660], 14.8], [[1777], 16.3], [[1873, 1934], 17.4]]],
  ['the avenue Sá da Bandeira', 119, -250, [[[1934, 2026], 39.9]]],
  ['under the forum, west', -28, 22, [[[100, 1000, 1185], 74]]],
  ['under the forum, east', 57.5, -5.7, [[[100, 1000, 1185], 90.5]]],
];
for (const [name, x, z, ages] of PLACES) test(`${name} lies where it is known to have lain`, () => {
  for (const [years, h] of ages) for (const year of years) assert.ok(Math.abs(ground(year, x, z) - h) < 1.5, `${year}: ${ground(year, x, z).toFixed(1)} m, not ${h}`);
});
test('of all levels of a year nine in ten are met within 2 m, and half of them within 60 cm', () => {
  for (const year of ALL.filter((y) => y >= 1500)) {
    const off = table.levels.filter(([x, z, , , from, to]) => from <= year && to >= year && (lands.get(year)!.onHill(x, z)?.counts ?? 0) > 0.15).map(([x, z, h]) => Math.abs(ground(year, x, z) - h)).sort((a, b) => a - b);
    assert.ok(off.length > 30 && off[off.length >> 1] < 0.6 && off[Math.floor(off.length * 0.9)] < 2, `${year}: ${off.length} levels, ${off[off.length >> 1]} and ${off[Math.floor(off.length * 0.9)]} m`);
  }
});
test('the low town rises with the river and never lies under its plain', () => {
  for (const [x, z] of [[-400, -270], [-400, -220], [-440, -190], [-480, -290], [-343, 25], [-625, -290]]) ALL.forEach((year, i) => {
    assert.ok(ground(year, x, z) > lands.get(year)!.valley(x, z).plain - 0.1, `${x}, ${z} in ${year}`);
    if (i) assert.ok(ground(year, x, z) > ground(ALL[i - 1], x, z) - 0.4, `${x}, ${z} sinks from ${ALL[i - 1]} to ${year}`);
  });
  assert.ok(plainIn(2026) > plainIn(100) + 9);
});
test('no steps or pits in the hill but where the digs have them, or men have made them', () => {
  for (const year of [100, 1185, 1934, 2026]) for (let z = -330; z <= 410; z += 6) for (let x = -300; x <= 370; x += 6) {
    if (Math.hypot(x - 8, z - 10) < 90 || x < -252 && z > 220) continue; // (… and the cliff over the river that Alarcão drew)
    const h = hill(year, x, z), east = hill(year, x + 6, z), south = hill(year, x, z + 6);
    assert.ok(Math.hypot(east - h, south - h) / 6 < 1.75, `${year}: ${x}, ${z} is as steep as ${(Math.hypot(east - h, south - h) / 6).toFixed(2)}`);
  }
});
test('the left bank is asked too: Santa Clara-a-Velha on its old ground and Santa Clara-a-Nova above it', () => {
  const add = (year: number, x: number, z: number, bare: number) => bare + lands.get(year)!.beyond(() => bare)(x, z);
  assert.ok(Math.abs(add(1500, -650, 722, 13) - 13.2) < 1.5);
  assert.ok(Math.abs(add(2026, -990, 655, 62) - 65.4) < 1.5);
});
test('a yard in its walls, the earth behind a wall and a road along a slope lie as they were laid, and only in their years', () => {
  const at = (h: number, x: number, z: number, ...years: number[]) => { for (const year of years) assert.ok(Math.abs(ground(year, x, z) - h) < 0.35, `${year}: ${x}, ${z} at ${ground(year, x, z).toFixed(1)} m, not ${h}`); };
  at(106.1, 245, 128, 1185, 1500, 1660); at(104.2, 234, 113, 1500, 1660); assert.ok(ground(1777, 245, 128) < 104.5 && ground(2026, 245, 128) < 100);
  for (const [x, z, h] of [[246.4, 93.4, 100.1], [258.9, 100.2, 98.6], [268.9, 107.1, 97.2], [287.3, 123.7, 95.3]]) at(h, x, z, 1000, 1185, 1500, 1660, 1777, 1873, 1934);
  // (its lower part till 1840: then the lane of the Bairro Sousa Pinto, whose houses still stand, on the ground of today)
  at(94, 308.3, 145.6, 1000, 1185, 1500, 1660, 1777); assert.ok(Math.abs(ground(1934, 317, 154) - ground(2026, 317, 154)) < 1.5, `${ground(1934, 317, 154)}, ${ground(2026, 317, 154)}`);
  for (const [x, z, h] of [[277, 127, 95.6], [285, 140, 94.4], [288, 154, 94]]) at(h, x, z, 1873, 1934);
  // (the platform over the road ends at its wall: some six metres in the breadth of the road)
  for (const year of [1873, 1934]) assert.ok(ground(year, 268, 131) > 102 && ground(year, 277, 127) < 96, `${ground(year, 268, 131)}`);
  // (the lane of Sao Pedro beside the old Faculty of Letters, off the survey of its side: level before the corner house, then down)
  for (const [x, z, h] of [[73, 142, 101.15], [73.8, 146, 101.05], [75.6, 155.5, 100.05], [79, 174.5, 98], [80.8, 193, 96.2]]) at(h, x, z, 1934);
  at(44.3, -223, -168, 1500, 1660, 1777); at(45, -223, -168, 1873, 1934); at(29.4, -86, -262, 1873, 1934); at(25, -196, -278, 1873, 1934); assert.ok(ground(1777, -196, -281) < 23.6);
});
test('the table is whole: years in order, sources named, no two at one place and time that disagree', () => {
  const { levels, sources, works } = table;
  assert.ok(levels.length > 900);
  for (const l of levels) { assert.ok(l.length === 7 && l.slice(0, 6).every((v) => Number.isFinite(v)) && l[4] <= l[5] && l[3] > 0, l.join()); assert.ok(sources[l[6]], l[6]); }
  for (const w of works) assert.ok(w.years[0] <= w.years[1] && w.outline.length > 2 && sources[w.source]);
  for (const w of table.laid) assert.ok(w.years[0] <= w.years[1] && sources[w.source] && w.soft >= 1 && (w.outline ? w.outline.length > 2 && w.heights!.every((p) => p.length === 3) : w.half! > 0 && w.line!.length > 1 && w.line!.every((p) => p.length === 3)), w.what);
  levels.forEach((a, i) => { for (const b of levels.slice(i + 1)) if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 3 && a[4] <= b[5] && b[4] <= a[5]) assert.ok(Math.abs(a[2] - b[2]) < 1.5 + a[3] + b[3], `${a} | ${b}`); });
});
