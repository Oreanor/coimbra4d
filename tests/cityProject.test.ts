import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, readdirSync, existsSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { prepare, type Input } from '../scripts/city/project.ts';
import { publish } from '../scripts/city.ts';
import { pavingOf, pavingsOf, pavingRank } from '../lib/town/paving.ts';
import { bridgeKind, buildWay } from '../lib/town/ways.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { hillLane, isStreet, streetGrade } from '../lib/town/streetGrade.ts';
import { isRailway } from '../lib/town/monuments/rails.ts';
import { unpack } from '../lib/town/unpack.ts';
import { snapshotsFor } from '../lib/snapshots.ts';
import { evidenceLink, references, type EvidenceEntry } from '../cities/evidence.ts';

const demo = (): Input => JSON.parse(readFileSync('cities/demo/project.json', 'utf8'));

test('Vector files are dated, checked and included in the release key', async t => {
  const data = demo(), cwd = process.cwd(), out = mkdtempSync(join(tmpdir(), 'vectors-'));
  t.after(() => { process.chdir(cwd); rmSync(out, { recursive: true, force: true }); });
  process.chdir(out);
  mkdirSync('cities/demo', { recursive: true });
  const save = () => writeFileSync('cities/demo/project.json', JSON.stringify(data));
  save();
  const base = await publish('demo');
  const period = data.periods[0];
  period.vectors = { id: '../other', source: 'plan' };
  assert.throws(() => prepare(data, '/test'), /Invalid city data/);
  period.vectors.id = 'survey';
  save();
  await assert.rejects(publish('demo'), /ENOENT/);
  const dir = 'cities/demo/vectors/survey/14';
  cpSync('public/cities/' + base.key + '/y1500/14', dir, { recursive: true });
  const tile = readdirSync(dir, { recursive: true, encoding: 'utf8' }).find(s => s.endsWith('.pbf'))!;
  const path = join(dir, tile);
  writeFileSync(path, 'bad');
  await assert.rejects(publish('demo'), /uncompressed MVT/);
  // One point at (1, 2) in a layer named x.
  const point = Buffer.from([26, 16, 10, 1, 120, 18, 9, 24, 1, 34, 3, 9, 2, 4, 8, 1, 120, 2]);
  writeFileSync(path, point);
  const { key } = await publish('demo');
  const root = 'public/cities/' + key;
  assert.deepEqual(readFileSync(join(root, 'y1500/14', tile)), point);
  assert.notDeepEqual(readFileSync(join(root, 'today/14', tile)), point);
  const entries: EvidenceEntry[] = JSON.parse(readFileSync(root + '/y1500/evidence.json', 'utf8'));
  assert.equal(entries.find(e => e.kind === 'vectors')?.location.source, 'plan');
  point[13] = 6;
  writeFileSync(path, point);
  assert.notEqual((await publish('demo')).key, key);
});

test('Explicit bridge structures determine both span and mesh regardless of date', () => {
  const data = demo();
  const s = data.streets[0];
  s.id = 'ponte-acude';
  s.bridgeStyle = 'stone-arch';
  assert.throws(() => prepare(data, '/test'), /bridgeStyle/);
  s.kind = 'bridge';
  delete s.paving;
  delete s.to;
  s.line = [[-18, 0], [18, 0]];
  s.width = 5;
  const ground = () => 10;
  for (const from of [1500, 2000]) for (const style of ['stone-arch', 'concrete-deck'] as const) {
    s.from = from;
    s.bridgeStyle = style;
    const way = prepare(data, '/test').towns.at(-1)!.streets.find(w => w.id === 'local/ponte-acude')!;
    const span = bridgeKind(way).span(way, ground);
    assert.equal(span.deck(span.L / 2) > 12, style === 'stone-arch');
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      buildWay(kit, way, ground, detail, 2026);
      const parts = kit.finish();
      assert.equal(parts.has('wallRough'), style === 'stone-arch');
      assert.equal(parts.has('concrete'), style === 'concrete-deck');
      for (const [, mesh] of parts) {
        const p = mesh.getAttribute('position');
        for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)));
      }
    }
  }
  delete s.bridgeStyle;
  assert.throws(() => prepare(data, '/test'), /bridgeStyle/);
});

test('Local bridge deck vertices keep the requested paving independently of the approaches', () => {
  const ground = () => 10;
  for (const bridgeStyle of ['stone-arch', 'concrete-deck'] as const) {
    for (const year of [650, 1500, 2026]) for (const paving of [undefined, 'asphalt'] as const) {
      const way: import('../lib/town/city.ts').Street = {
        id: 'local/ponte-acude', kind: 'bridge', width: 5, line: [[-18, 0], [18, 0]],
        from: 600, bridgeStyle, paving, trust: 'known', source: 'plan',
      };
      const kit = new MeshKit();
      buildWay(kit, way, ground, 0, year);
      const span = bridgeKind(way).span(way, ground);
      const top = span.deck(span.L / 2) + 0.02;
      const parts = kit.finish();
      const positions = parts.get(paving ?? 'gravel')?.getAttribute('position');
      assert.ok(positions && Array.from({ length: positions.count }, (_, i) => i).some(i =>
        Math.abs(positions.getX(i)) < 5 && Math.abs(positions.getY(i) - top) < .001),
        [bridgeStyle, year, paving, ...parts.keys()].join(' '));
      assert.ok(!parts.has('cobbles'));
    }
  }
});

test('A local bridge name cannot select a landmark or period builder from Coimbra', () => {
  const bridge = (id: string) => bridgeKind({ id, from: 1250, line: [[0, 0], [200, 0]] });
  const generic = bridge('local/plain');
  for (const id of ['ponte-pedro-e-ines', 'ponte-acude', 'ponte-rainha-santa-isabel', 'viaduto-1', 'ponte-afonsina']) {
    assert.notEqual(bridge(id).draw, generic.draw);
    assert.equal(bridge('local/' + id).draw, generic.draw);
    assert.equal(bridge('local/' + id).span, generic.span);
  }
});

test('A release serves only the selected revision and shared viewer assets', async t => {
  const out = mkdtempSync(join(tmpdir(), 'city-release-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const { key } = await publish('demo', out, true);
  const root = join(out, '.city-cache', key, 'public');
  assert.equal(existsSync(join(out, 'public')), false);
  assert.deepEqual(readdirSync(root).sort(), ['audio', 'cities', 'clocks', 'textures']);
  assert.deepEqual(readdirSync(join(root, 'cities')), ['demo']);
  assert.deepEqual(readdirSync(join(root, 'cities', 'demo')), [key.split('/')[1]]);
  assert.deepEqual(readdirSync(join(root, 'clocks')).sort(), ['1500.svg', '2026.svg']);
  assert.equal(readdirSync(join(root, 'textures')).length, 9);
  assert.ok(existsSync(join(root, 'cities', key, 'sources', 'plan.txt')));
  const entries: EvidenceEntry[] = JSON.parse(readFileSync(join(root, 'cities', key, 'y1500', 'evidence.json'), 'utf8'));
  const unlabelled = entries.find(e => e.id === 'west')!;
  assert.equal(unlabelled.kind, 'house');
  assert.equal(unlabelled.appearance?.trust, 'guess');
  for (const e of entries) {
    for (const id of [...references(e.location), ...(e.appearance ? references(e.appearance) : [])]) {
      assert.ok(readFileSync(join(root, 'cities', key, 'sources', id + '.txt'), 'utf8').trim());
    }
  }
});

test('Evidence links keep location and appearance distinct per epoch and object kind', () => {
  const data = demo();
  data.terrain.extraSources = ['survey'];
  data.streets[0].extraSources = ['survey'];
  data.houses[1].appearance = { trust: 'restored', source: 'survey', extraSources: ['plan'] };
  const { project, towns, evidence } = prepare(data, '/test');
  const list = evidence.get('today')!;
  for (const kind of ['terrain', 'street']) assert.deepEqual(references(list.find(e => e.kind === kind)!.location), ['plan', 'survey']);
  const house = list.find(e => e.id === 'mondego')!;
  assert.equal(house.location.trust, 'known');
  assert.equal(house.appearance?.trust, 'restored');
  assert.deepEqual(references(house.appearance!), ['survey', 'plan']);
  assert.equal(towns[1].houseEvidence![0], 'known');
  assert.equal(project.periods.today.places[0].source.url, evidenceLink('today', 'house', 'mondego'));
  assert.equal(evidence.get('y1500')!.find(e => e.id === 'mondego')!.appearance, undefined);
  assert.ok(!evidence.get('y1500')!.some(e => e.id === 'east-house'));
  data.houses[1].appearance.extraSources = ['missing'];
  assert.throws(() => prepare(data, '/test'), /unknown source/);
  data.houses[1].appearance.extraSources = ['survey'];
  assert.throws(() => prepare(data, '/test'), /duplicate source/);
});

test('Reject ambiguous periods, unresolved evidence, unrecognised styles and incomplete translations', () => {
  const bad = (change: (data: Input) => void, message: RegExp) => {
    const data = demo();
    change(data);
    assert.throws(() => prepare(data, '/test'), message);
  };
  bad(d => { d.periods[0].id = '../today'; }, /id/);
  bad(d => { d.periods[0].year = 2026; }, /today/);
  bad(d => { delete d.houses[0].to; }, /duplicate object/);
  bad(d => { d.houses[0].source = 'missing'; }, /unknown source/);
  bad(d => { d.houses[0].profile.pitch = [4, 3]; }, /profile/);
  bad(d => { delete d.title.en; }, /translation/);
  bad(d => { d.languages = ['ru', 'ru']; }, /languages/);
  bad(d => { d.languages = ['ru', 'xx' as never]; }, /languages/);
  bad(d => { d.periods[0].heading = { town: d.title, time: { ru: 'Зима' } }; }, /translation/);
  bad(d => { d.sources[0].url = 'javascript:void(0)'; }, /plan/);
  bad(d => { d.streets[0].paving = 'unknown' as never; }, /paving/);
  bad(d => { d.periods[0].paving = { street: 'unknown' as never }; }, /paving/);
  bad(d => { d.periods[0].paving = { steps: 'earth' } as never; }, /paving/);
  bad(d => { d.streets[0].kind = 'steps'; d.streets[0].paving = 'earth'; }, /paving/);
  bad(d => { d.architecture = { lowRise: { walls: [] } }; }, /architecture/);
  bad(d => { d.architecture = { lowRise: { roofs: ['missing' as never] } }; }, /architecture/);
  bad(d => { d.architecture = { apartment: { chimneyShare: 1.1 } }; }, /architecture/);
  bad(d => { d.architecture = { missing: {} } as never; }, /architecture/);
  bad(d => { d.periods[0].yards = { garden: .5, paved: .2, lawn: .8, vines: .3, fallow: 0, laid: false }; }, /yards/);
});

test('Unspecified portable surfaces are independent of Coimbra dates', () => {
  const data = demo();
  for (const p of data.periods) delete p.paving;
  for (const town of prepare(data, '/test').towns) {
    for (const surface of pavingsOf(town.streets, town.year).values()) assert.deepEqual(surface, { way: 'gravel' });
  }
  for (const year of [100, 650, 1395, 1500, 1934, 2026]) {
    assert.deepEqual(pavingOf({ id: 'local/plaza', kind: 'square', width: 10 }, year), { way: 'paving' });
  }
});

test('A dated street surface overrides local period defaults even along a continuous road', () => {
  const data = demo();
  data.streets[0].line = [[-92, 0], [0, 0]];
  data.streets[1].line = [[0, 0], [92, 0]];
  data.streets[1].paving = 'gravel';
  data.periods[0].paving = { street: 'earth' };
  data.periods[1].paving = { street: 'paving' };
  function surfaces() {
    return prepare(data, '/test').towns.map(({ streets, year }) => {
      const plan = pavingsOf(streets, year);
      return streets.map(s => {
        assert.deepEqual(plan.get(s), pavingOf(s, year));
        return plan.get(s)!.way;
      });
    });
  }
  assert.deepEqual(surfaces(), [['earth', 'gravel'], ['paving', 'gravel']]);
  data.id = 'elsewhere';
  data.periods[1].paving = { street: 'cobbles' };
  assert.deepEqual(surfaces(), [['earth', 'gravel'], ['cobbles', 'gravel']]);
});

test('Local ids resolve within the selected project, including seed-specific survey corrections', async t => {
  const out = mkdtempSync(join(tmpdir(), 'city-project-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const { project, key } = await publish('demo', out);
  const bytes = (file: string) => readFileSync(join(out, 'public', file));
  const snaps = snapshotsFor(project.settings);
  const before = bytes(snaps[1].town);
  assert.equal((await publish('demo', out)).key, key);
  assert.deepEqual(bytes(snaps[1].town), before);
  assert.notDeepEqual(bytes(snaps[0].sheet.src), bytes(snaps[1].sheet.src));
  await assert.rejects(() => unpack(before), /Wrong city/);
  const data = demo();
  data.origin = [-20, 33];
  data.id = 'elsewhere';
  data.terrain.rows = [[60, 80], [50, 70]];
  const other = prepare(data, '/cities/elsewhere');
  assert.equal(other.towns[1].houses[0].objectId, 'mondego');
  assert.notEqual(other.towns[1].houses[0].floor, 32);
  assert.notDeepEqual(other.project.periods.today.places[0].at, project.periods.today.places[0].at);
  assert.notEqual(snapshotsFor(other.project.settings)[1].town, snaps[1].town);

  const custom = demo();
  custom.periods[0].heading = {
    town: { ru: 'Нижний Новгород', en: 'Nizhny Novgorod' },
    time: { ru: 'Конец XV века', en: 'Late 15th century' },
  };
  project.periods.y1500.heading = prepare(custom, '/test').project.periods.y1500.heading;
  // The runtime selects once on import, just as in a fresh browser or worker.
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { readFileSync } from 'node:fs';
    import { gunzipSync } from 'node:zlib';
    import { CITY, VIEWS } from './cities/active.ts';
    import { project } from './cities/project.ts';
    import { SNAPSHOTS } from './lib/snapshots.ts';
    import { timelineHeading, yearText, placeText, sheetText } from './lib/texts.ts';
    import { unpack } from './lib/town/unpack.ts';
    import { Builder, whole, plotsOf } from './lib/town/squares.ts';
    import { townAt } from './lib/town/coordinates.ts';
    import { plainIn, waterIn } from './lib/town/years.ts';
    import { nearTiles, ringSide, FAR_PLANES } from './lib/cityGrid.ts';
    import { keptIn } from './lib/reach.ts';
    const bytes = path => readFileSync(process.env.TEST_ROOT + '/public' + path);
    assert.deepEqual(CITY.languages, ['ru', 'en']);
    assert.equal(VIEWS.length, 2);
    assert.deepEqual(timelineHeading('y1500', 1500, 'ru'), ['Нижний Новгород', 'Конец XV века']);
    assert.deepEqual(timelineHeading('today', 2026, 'en'), ['Model', '2026']);
    assert.deepEqual(keptIn(500, 0), [110, 0]);
    assert.deepEqual(SNAPSHOTS.map(s => s.year), [1500, 2026]);
    assert.equal(plainIn(2026), 30);
    assert.equal(waterIn(1500), 22);
    await assert.rejects(() => unpack(Buffer.from('{}')), /Wrong city/);
    for (const [i, s] of SNAPSHOTS.entries()) {
      const town = await unpack(bytes(s.town));
      const h = town.houses[0], place = project.periods[s.id].places[0];
      assert.equal(town.houses.length, 2 + i);
      assert.equal(h.seed, 1758904567);
      assert.equal(h.age, undefined);
      assert.equal(h.floors, i ? 3 : 1);
      assert.equal(h.objectId, place.id);
      assert.equal(h.sourceId, i ? 'survey' : 'plan');
      assert.equal(h.sourceId, place.reference);
      assert.equal(town.houseEvidence[0], place.trust);
      assert.match(bytes(place.source.url).toString(), i ? /Survey/ : /Plan/);
      assert.equal(placeText(place.id, s.id).name.en, i ? 'Corner residence' : 'Corner house');
      assert.equal(yearText(s.id, s.year).name.ru, 'Макет, ' + s.year);
      assert.match(sheetText(s.id).made.en, /Diagram/);
      assert.deepEqual(townAt(place.at).map(Math.round), [-13, -10]);
      assert.equal(gunzipSync(bytes(s.far)).length, CITY.geography.rings.reduce((n,r) => n + ringSide(r)**2 * FAR_PLANES, 0));
      for (const { tile } of nearTiles()) {
        const path = t => t.replace('{x}',tile.x).replace('{y}',tile.y).replace('{z}',tile.z);
        assert.equal(bytes(path(s.dem)).readUInt32BE(0), 0x89504e47);
        assert.ok(bytes(path(s.tiles)).length);
      }
      const builder = new Builder(town, () => 32);
      const detail = [0,0,0];
      for (const [key, plot] of plotsOf(town)) {
        const mesh = whole(builder.build(key));
        assert.ok(mesh.at.every(Number.isFinite));
        if (mesh.trust.includes(i ? 1 : 2)) detail[plot.detail] += mesh.index.length;
      }
      assert.deepEqual([...builder.troubles], []);
      assert.ok(detail.every(n => n > 0));
    }
  `], { env: { ...process.env, TEST_ROOT: out, NEXT_PUBLIC_CITY_PROJECT: JSON.stringify(project) } });
});

test('Project names do not select local railway, bus or hillside rules', () => {
  function street(id: string, localId = 'east') {
    const data = demo();
    data.id = id;
    data.streets[0].id = localId;
    const { towns } = prepare(data, '/cities/' + id);
    const town = towns[1], way = town.streets[0];
    assert.equal(town.cityId, id);
    const grade = streetGrade(way, (x, z) => 32 + x / 10 + z / 4, way.width / 2);
    return {
      street: isStreet(way), rail: isRailway(way.id), hill: hillLane(way),
      paving: pavingsOf(town.streets, town.year).get(way), rank: pavingRank(way),
      heights: [0, 40, 92].map(s => grade(s, 2)),
    };
  }
  const expected = street('demo');
  assert.equal(expected.street, true);
  assert.equal(expected.rail, false);
  assert.equal(expected.hill, false);
  for (const id of ['linha-test', 'metrobus-test', 'rua-test', 'travessa-test']) {
    assert.deepEqual(street(id), expected, id);
  }
  for (const local of ['linha-test', 'metrobus-test', 'rua-ferreira-borges', 'calcada-martim-de-freitas']) {
    assert.deepEqual(street('demo', local), expected, local);
  }
});
