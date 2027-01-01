import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, P, Town } from '../lib/town/city.ts';
import { fitAltaLanes } from '../lib/town/altaLanes.ts';
import { courseOf } from '../lib/town/paving.ts';
import { facadeMaterials, openings, styleOf, surveyedPlot } from '../lib/town/houses.ts';
import { archSolids } from '../lib/town/monuments/seVelhaArch.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { inside } from '../scripts/town/outlines.mjs';

// Ticket 1144, second and third stages: the years of the houses of the Alta after the town's cards, the plots they left open, the arch by the cathedral (dossiers/alta-years-1144). SLICES=folder reads a trial.
const FOLDER = process.env.SLICES ?? 'public', read = (f: string) => JSON.parse(gunzipSync(readFileSync(f)).toString());
const plan = read('data/outlines.json.gz') as { houses: unknown[][]; ages: [number, number, string, number, number][]; stood: Record<string, [number, string]>; manner: Record<string, number> };
const streets = JSON.parse(readFileSync('data/streets.json', 'utf8')) as Town['streets'], lane = streets.find((s) => s.id === 'rua-da-ilha-1550')!;
const CHAPTER = 1656294171, ON_SQUARE = 913364332;
/** [number of today, seed, first slice that has it] */
const PLOTS: [number, number, string][] = [[1022, CHAPTER, 'y1570'], [6866, 226270638, 'y1570'], [7115, 860607608, 'y1570'], [4363, 1259656870, 'y1570'], [7478, 1624915039, 'y1660'], [1820, 1496646616, 'y1660'], [5551, 1245142004, 'y1660'], [4602, 818815307, 'y1873'], [7037, 1999280242, 'y1873'], [7054, 1522268076, 'y1873'], [7071, 25035612, 'y1873']];

test('a card gives the century, the plan of 1873 gives the plot', () => {
  for (const [no, from, to] of [[6866, 1501, 1600], [1022, 1501, 1600], [7478, 1601, 1700], [1820, 1601, 1700], [1598, 1501, 1600], [7033, 1701, 1800]]) {
    const built = plan.houses[no][0] as number, age = plan.ages[no];
    assert.deepEqual(age.slice(0, 3), [from, to, 'B'], `${no}`); assert.ok(built >= from && built <= to, `${no}: ${built}`);
  }
  for (const no of [7037, 7071, 7054, 4602]) { assert.deepEqual(plan.stood[no], [1873, 'plan']); assert.ok((plan.houses[no][0] as number) > 1873, `${no} keeps the year of its walls`); }
  assert.ok((plan.houses[6022][0] as number) > 1934, '6022 was a yard in 1934');
});

test('a house of the 20th century keeps an older one on its plot, from the plan on', () => {
  for (const [no, from, to] of [[2811, 1801, 1900], [5729, 1801, 1900], [5102, 1801, 1900], [3244, 1870, 1910], [779, 1901, 1925], [1996, 1926, 1950], [2556, 1951, 1975], [5592, 1976, 2000], [4608, 1951, 2000], [6797, 1907, 1907]]) {
    const built = plan.houses[no][0] as number, age = plan.ages[no];
    assert.deepEqual(age.slice(0, 2), [from, to], `${no}`); assert.ok(built >= from && built <= to, `${no}: ${built}`);
    if (from > 1900) assert.ok(plan.stood[no]?.[0] === 1873 && /^pl(an|ot)$/.test(plan.stood[no][1]), `${no}`);
  }
  // papers older than the card: 265 and 6090; on the plan of 1772: 5840
  assert.equal(plan.houses[6090][0], 1741); assert.ok((plan.houses[265][0] as number) < 1801 && (plan.houses[5840][0] as number) <= 1772);
});

/** How far a walker may go to either side of the middle line, every half metre. */
function clear(line: P[], rings: P[][], from: number, side: number) {
  const path = courseOf({ ...lane, line } as never);
  for (let s = from; s < path.length; s += 0.5) { const p = path.spot(s); for (const u of [-side, 0, side]) assert.ok(!rings.some((r) => inside(r, p.x + p.nx * u, p.z + p.nz * u)), `${s.toFixed(1)} m along, ${u} aside`); }
}
test('the lane changes its line with the years and goes round the corner house', () => {
  const ids = ['rua-da-ilha-1400', 'rua-da-ilha-1550', 'rua-da-ilha'].map((id) => streets.find((s) => s.id === id)!);
  assert.deepEqual(ids.map((s) => s.from), [1400, 1550, 1873]); assert.deepEqual(ids.map((s) => s.to), [1550, 1873, undefined]);
  const ring: P[] = [[-143.1, 76.9], [-123.4, 60.4], [-123.4, 59.1], [-131.2, 49], [-135.8, 53.1]];
  clear(lane.line as P[], [ring], 120, 0.5);
});

// The slices on disk may be older than the lane: then there is nothing to look at until the common rebuild.
const late = read(`${FOLDER}/y1777/town.json.gz`) as Town, skip = !late.streets.some((s) => s.id === lane.id) && 'waits for the rebuilt slices';
test('every plot has its house from its century on', { skip }, () => {
  const years = ['y1570', 'y1660', 'y1777', 'y1873', 'y1934'];
  for (const year of years) {
    const { houses } = read(`${FOLDER}/${year}/town.json.gz`) as { houses: House[] };
    for (const [no, seed, first] of PLOTS) if (years.indexOf(year) >= years.indexOf(first)) assert.ok(houses.some((h) => h.seed === seed && h.outline), `${no} in ${year}`);
    if (year === 'y1570') for (const [no, seed] of PLOTS) if ([1820, 5551, 7037, 7054, 7071].includes(no)) assert.ok(!houses.some((h) => h.seed === seed), `${no} is too early in ${year}`);
  }
});
/** From the cathedral's own plan to metres of the town. */
const se = ([u, v]: P): P => [-133.6 + (u - 12.1) * -0.0314 + (v - 0.3) * -0.9995, 47.5 + (u - 12.1) * 0.9995 + (v - 0.3) * -0.0314];
test('in 1777 and 1873 the lane goes under the arch by the cathedral, between the church and the house on the square', { skip }, () => {
  for (const [town, id, from] of [[late, lane.id, 120], [read(`${FOLDER}/y1873/town.json.gz`) as Town, 'rua-da-ilha', 120]] as const) {
    fitAltaLanes(town);
    const house = town.houses.find((h) => h.seed === ON_SQUARE)!, way = town.streets.find((s) => s.id === id)!, on = archSolids().map((s) => ({ ...s, ring: s.ring.map(se) })), low = on.filter((s) => s.low < 64), room = on.filter((s) => s.low > 64);
    assert.deepEqual(house.outline![4], [-131.76, 49.5]); assert.equal(low.length, 3); assert.equal(room.length, 1);
    // nothing stands on the ground within half a metre of the middle line, and under the room there are 2.5 m and more above the street
    clear(way.line as P[], [...low.map((s) => s.ring), ...town.houses.filter((h) => h.outline && Math.hypot(h.at[0] + 135, h.at[1] - 60) < 40).map((h) => h.outline as P[])], from, 0.5);
    const path = courseOf({ ...way, room: undefined } as never), under: number[] = []; for (let s = from; s < path.length; s += 0.25) { const p = path.spot(s); if (inside(room[0].ring, p.x, p.z)) under.push(s); }
    assert.ok(under.length >= 12, `${town.year}: ${under.length}`); assert.ok(room[0].low > 66.5);
    const at = (way.room ?? []).filter((_, i) => i % 3 === 0); assert.deepEqual(at, [...at].sort((a, b) => a - b));
  }
});
test('in 1873 the house of the chapter has the front of the view of 1870', { skip }, () => {
  const town = read(`${FOLDER}/y1873/town.json.gz`) as Town; fitAltaLanes(town);
  const h = town.houses.find((it) => it.seed === ON_SQUARE)!, { floors } = openings(new MeshKit(), h, 1873).find((s) => s.k === 0)!;
  assert.equal(facadeMaterials(surveyedPlot(h, 1873), 1873).wall, 'white'); assert.deepEqual(floors.map((row) => row.length), [4, 4, 4]); assert.ok(floors[2].every((o) => o.balcony === 'iron'));
});
test('the front of the house at the gate of Almedina looks on the passage', { skip }, () => {
  const h = late.houses.find((it) => it.seed === 1496646616)!; assert.deepEqual(h.outline![0], [-259.3, 7.1]);
});
/** [number of today, seed, year of its walls]: a house of the 19th century and three of the 20th */
const LATE: [number, number, number][] = [[5729, 991600730, 1850], [779, 1370393091, 1913], [1996, 1007020521, 1938], [5592, 1660822130, 1988]];
test('no front of a later century stands in an earlier slice', { skip }, () => {
  for (const [id, year] of [['y1660', 1660], ['y1777', 1777], ['y1873', 1873], ['y1934', 1934]] as const) {
    const { houses } = read(`${FOLDER}/${id}/town.json.gz`) as { houses: House[] };
    for (const [no, seed, built] of LATE) { const h = houses.find((it) => it.seed === seed); if (year >= 1873) assert.ok(h, `${no} in ${year}`); if (h && built > year) assert.ok(h.built == null && !h.front, `${no} in ${year}`); if (built <= year) assert.equal(h?.built, built, `${no} in ${year}`); }
  }
});
/** [number, seed, floors, floor level]: the years of these have changed by a century and more, what was measured on them has not */
const MEASURED: [number, number, number, number][] = [[6825, 788601148, 3, 56.94], [4301, 426341932, 3, 46.81], [5592, 1660822130, 4, 48.98], [5011, 1949271232, 3, 0], [4320, 1166393953, 3, 0]];
const rows = (h: House, year: number) => openings(new MeshKit(), h, year).map((s) => s.floors.map((r) => r.length));
test('a new year changes neither the floors nor the fronts of 2026', { skip }, () => {
  const { houses } = read(`${FOLDER}/today/town.json.gz`) as { houses: House[] }, of = (seed: number) => houses.find((h) => h.seed === seed)!;
  for (const [no, seed, floors, floor] of MEASURED) { const h = of(seed); assert.equal(h.floors, floors, `${no}`); if (floor) assert.equal(h.floor, floor, `${no}`); }
  // The fronts of 2026 were checked against photographs before the cards gave the houses another year: they are drawn as before, whatever the year.
  const known = Object.entries(plan.manner); assert.ok(known.length >= 119);
  for (const [no, manner] of known) assert.notEqual(plan.houses[+no][0], manner, no);
  for (const [no, seed] of [[1558, 258531132], [4320, 1166393953], [5011, 1949271232], [7483, 1059481058], [2758, 1058406124]]) {
    const h = of(seed), before = { ...h, built: h.manner, manner: undefined }; assert.equal(h.built, plan.houses[no][0]); assert.equal(h.manner, plan.manner[no]);
    assert.equal(styleOf(h, 2026), styleOf(before, 2026), `${no}`); assert.deepEqual(rows(h, 2026), rows(before, 2026), `${no}`);
  }
  assert.equal(of(258531132).kind, 'palace');
  // the yard side of 7483 has one window, over the roof next to it
  assert.deepEqual(rows(of(1059481058), 2026)[2], [0, 0, 0, 0, 1]);
  // a house of the 16th century is drawn as one until the year of its manner
  const old = (read(`${FOLDER}/y1777/town.json.gz`) as Town).houses.find((h) => h.seed === 1058406124)!; assert.equal(old.built, 1550); assert.equal(old.manner, undefined);
});
