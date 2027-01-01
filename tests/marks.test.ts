import { arnadoPlot } from '../lib/town/arnado542.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { cardOf, marksOf, shownAfter, type CardList } from '../lib/town/markers.ts';
import { YEARS } from '../lib/town/years.ts';
import { SNAPSHOTS } from '../lib/snapshots.ts';
import { townAt } from '../lib/town/coordinates.ts';
import { CARD_LAND, CARD_HOUSES, houseModelled } from '../lib/town/cardHouses.ts';
import type { House, Town } from '../lib/town/city.ts';
import { isBastosPina } from '../lib/town/bastosPina.ts';
import { isCasaDaNau } from '../lib/town/casaDaNau.ts';
import { isCasaLimas } from '../lib/town/casaLimas.ts';
import { isCorreiosMores } from '../lib/town/correiosMores.ts';
import { isFabricaIdeal } from '../lib/town/fabricaIdeal.ts';
import { isFabricaMiranda } from '../lib/town/fabricaMiranda.ts';
import { isManutencaoOld } from '../lib/town/manutencaoMilitar.ts';
import { isNeiva } from '../lib/town/neiva.ts';
import { isRaulLino } from '../lib/town/raulLino.ts';
import { isVilaMarini } from '../lib/town/vilaMarini.ts';

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const list = read('../public/cards/index.json') as CardList;
const streets = (read('../data/street-names.json') as { streets: { now: string | null; since?: number; was?: { name: string; from?: number; to?: number }[] }[] }).streets.filter((s) => s.now && s.since);
/** What the marks say in a year, with nothing built: every card of that year has one then. */
const told = (year: number) => new Map(marksOf([], new Set(), list, year).map((m) => [m.id, m.name]));

test('no mark bears the name of a street before the street had it', () => {
  const wrong: string[] = [];
  for (const { year } of YEARS) for (const [id, name] of told(year)) for (const { now, since, was } of streets)
    // Some names came back: it may have been called so earlier too, or be told as a former name
    if (year < since! && !was?.some((w) => w.name === now && year >= (w.from ?? Infinity) && year < (w.to ?? since!)) && !name.pt.includes(`antigo ${now}`) && new RegExp(`${now!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'u').test(name.pt)) wrong.push(`${year}: ${id}, ${name.pt} (${since})`);
  assert.deepEqual(wrong, []);
});
test('no mark is called after a tenant or a use that came later', () => {
  for (const [id, word, since] of [
    ['ateneu-de-coimbra', 'Ateneu', 1942], ['hotel-comercio', 'Hotel', 1899], ['escola-do-moura', 'Escola', 1911], ['sao-joao-das-donas', 'Café', 1923],
    ['palacio-da-justica', 'Justiça', 1928], ['quinta-da-conraria', 'Hospital', 1946], ['celeiro-de-santa-cruz', 'adeia', 1856], ['casa-do-arco', 'Escrita', 2010],
    ['estacao-velha', 'Velha', 1885], ['parque-manuel-braga', 'Braga', 1955], ['torre-de-anto', 'Anto', 1890],
  ] as const) for (let year = list.places![id].from; year < 2027; year++) {
    const name = nameIn(id, year); if (name) assert.equal(name.includes(word) && year < since, false, `${year}: ${name}`);
  }
  assert.ok(nameIn('hotel-comercio', 1934)!.includes('Hotel')); assert.equal(nameIn('ateneu-de-coimbra', 1500), 'Casa do Cabido, junto à Sé');
  assert.deepEqual([1185, 1395, 1777, 1873, 1934, 2026].map((y) => nameIn('praca-8-de-maio', y)),
    ['Em frente do Mosteiro de Santa Cruz', 'Em frente do Mosteiro de Santa Cruz', 'Praça de Sansão', 'Largo de Sansão', 'Praça 8 de Maio', 'Praça 8 de Maio']);
});
test('a chapel that was moved is marked where it stood, and a church taken down is not marked till it is dug up', () => {
  const at = (id: string, year: number) => marksOf([], new Set(), { of: {}, places: { [id]: list.places![id] } }, year)[0]?.at;
  for (const year of [1570, 1660, 1777, 1873, 1934]) { assert.deepEqual(at('capela-do-tesoureiro', year), [-8.431029, 40.213132]); assert.equal(year > 1710 ? at('old-santa-justa', year) : undefined, undefined); }
  assert.deepEqual(at('capela-do-tesoureiro', 2026), list.places!['capela-do-tesoureiro'].at); assert.ok(at('old-santa-justa', 2026)); assert.match(nameIn('old-santa-justa', 2026)!, /Restos/);
});
function nameIn(id: string, year: number) { return marksOf([], new Set(), { of: {}, places: { [id]: list.places![id] } }, year)[0]?.name.pt; }

test('every card has a plate in at least one year of the map, and opens from it', () => {
  const seen = new Set<string>();
  for (const { year } of YEARS) for (const { id, bygone, needsModel, approximate } of marksOf([], new Set(), list, year)) {
    const place = list.places![id]; seen.add(id);
    assert.equal(cardOf(list, { id }, year), id, `${id} does not open in ${year}`);
    if (!bygone) { assert.ok(place.from <= year && year < (place.to ?? Infinity), `${id} in ${year}`); continue; }
    assert.deepEqual(bygone, { from: place.from, to: place.to }); assert.equal(needsModel, false, id); assert.equal(approximate, !place.sure, id);
    assert.ok(!YEARS.some((y) => y.year >= place.from && y.year < place.to!), `${id} has a year of its own`);
    assert.equal(year, YEARS.find((y) => y.year >= place.to!)!.year, id);
  }
  // (an alias opens the card of another)
  const never = Object.keys(list.places!).filter((id) => !seen.has(id) && (list.of[id] ?? id) === id); assert.deepEqual(never, []);
});
test('a place between two years of the map is told of in the next one, and a new year takes it over', () => {
  const house = { from: 1935, to: 1959 }, years = [{ year: 1934 }, { year: 2026 }];
  assert.equal(shownAfter(house, years), 2026); assert.equal(shownAfter(house, [...years, { year: 1960 }]), 1960);
  assert.equal(shownAfter(house, [...years, { year: 1950 }]), undefined); assert.equal(shownAfter({ from: 1935 }, years), undefined); assert.equal(shownAfter({ from: 2027, to: 2030 }, years), undefined);
  // what was built on its spot later does not open its card
  const places = { old: { ...list.places!['casa-da-ilha'], from: 1610, to: 1624 } }; assert.equal(cardOf({ of: { later: 'old' }, places }, { id: 'later' }, 1660), undefined);
});
/** What the code itself says of these houses. Two are built from their survey, with no such word: the palace of Costa Lobo and, after 1945, the military bakery. */
const OWN: Record<string, (h: House, year: number) => boolean> = {
  'paco-episcopal-de-bastos-pina': isBastosPina, 'casas-de-raul-lino': isRaulLino, 'fabrica-miranda': isFabricaMiranda, 'fabrica-ideal': isFabricaIdeal, 'palacete-bandeira-de-neiva': isNeiva,
  'manutencao-militar': (h, year) => year >= 1945 || isManutencaoOld(h, year), 'casa-dos-limas': isCasaLimas, 'palacio-costa-lobo': () => true, 'casa-da-nau': isCasaDaNau, 'palacio-dos-correios-mores': isCorreiosMores, 'vila-marini': isVilaMarini,
  'coimbra-editora': (h, year) => year === 2026 && arnadoPlot(h) !== h,
};
for (const { id, year } of SNAPSHOTS) test(`${year}: a house with a card is not called missing only if it stands there with its own model`, () => {
  const { houses } = JSON.parse(gunzipSync(readFileSync(new URL(`../public/${id}/town.json.gz`, import.meta.url))).toString()) as Town;
  const marks = new Map(marksOf([], new Set(), list, year).map((m) => [m.id, m]));
  for (const [card, { seed }] of Object.entries(CARD_HOUSES)) {
    const mark = marks.get(card); assert.ok(list.places![card], card);
    if (!mark) continue;
    assert.equal(mark.needsModel, !houseModelled(card, year), card);
    if (mark.needsModel) continue;
    const h = houses.find((it) => it.seed === seed); assert.ok(h, `${card}: no house ${seed}`); assert.ok(OWN[card](h, year), `${card}: a plain house`);
    // and the mark is on it, or by its wall
    const [x, z] = townAt(mark.at), ring = h.outline!, near = Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }));
    const within = ring.reduce((odd, a, i) => { const b = ring[(i + 1) % ring.length]; return (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
    assert.ok(within || near < 6, `${card}: the mark is ${near.toFixed(1)} m from the house`);
  }
});
test('a bridge, a wood or the town wall with a card is drawn in every year the card tells of, and the mark is on it', () => {
  type Drawn = { id: string; from: number; to?: number; line?: [number, number][]; ring?: [number, number][] };
  const all = new Map([...(read('../data/streets.json') as Drawn[]), ...(read('../data/greens.json') as Drawn[]), ...(read('../data/walls.json') as Drawn[])].map((it) => [it.id, it]));
  for (const [card, ids] of Object.entries(CARD_LAND)) {
    const place = list.places![card]; assert.ok(place, card);
    const drawn = ids.map((id) => { const it = all.get(id); assert.ok(it, `${card}: no ${id}`); return it; });
    for (const { year } of YEARS) if (year >= place.from && year < (place.to ?? Infinity)) {
      const it = drawn.find((b) => year >= b.from && year < (b.to ?? Infinity)); assert.ok(it, `${card}: nothing drawn in ${year}`);
      const mark = marksOf([], new Set(), { of: {}, places: { [card]: place } }, year)[0]; assert.equal(mark.needsModel, false, card);
      const [x, z] = townAt(mark.at), points = it.line ?? it.ring!;
      const off = Math.min(...points.slice(1).map((b, i) => { const a = points[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + t * dx - x, a[1] + t * dz - z); }));
      const within = !!it.ring && it.ring.reduce((odd, a, i) => { const b = it.ring![(i + 1) % it.ring!.length]; return (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !odd : odd; }, false);
      assert.ok(within || off < 12, `${card}: the mark is ${off.toFixed(1)} m from it in ${year}`);
    }
  }
});
