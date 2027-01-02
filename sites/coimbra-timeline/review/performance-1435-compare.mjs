// Compare two independent copies with the same inputs. Invoke from the repo root.
import '../../../scripts/town/turn.mjs';
import { readFileSync as read, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [before, after] = process.argv.slice(2, 4).map((s) => resolve(s));
if (!after || after === before)
  throw Error('Expected two distinct viewer source directories, before and after');
const mod = (dir, name) => import(pathToFileURL(join(dir, name)).href);
const get = (dir, name) => read(join(dir, name));
const json = (dir, name) => JSON.parse(get(dir, name));
const hash = (data) => createHash('sha256').update(data).digest('hex');
const now = () => performance.now();
const median = (xs) => +[...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)].toFixed(2);
const { SNAPSHOTS } = await mod(before, 'lib/snapshots.ts');
const api = [];
for (const dir of [before, after]) {
  const { unpack } = await mod(dir, 'lib/town/unpack.ts');
  const { streetInputs } = await mod(dir, 'scripts/maps/streets.mjs');
  const { lightsFor } = await mod(dir, 'lib/town/lamps.ts');
  const { Solids } = await mod(dir, 'lib/town/solids.ts');
  const { Builder, plotsOf } = await mod(dir, 'lib/town/squares.ts');
  const { TownView } = await mod(dir, 'lib/town/TownView.ts');
  const { standaloneUniforms } = await mod(dir, 'src/world3d/map/simpleLit.ts');
  api.push({ unpack, streetInputs, lightsFor, Solids, Builder, plotsOf, TownView, standaloneUniforms });
}
const samples = (fn, count = 5) => {
  const ms = [[], []],
    outcomes = [];
  for (let i = 0; i <= count; i++) {
    for (const n of i % 2 ? [1, 0] : [0, 1]) {
      const t = now();
      outcomes[n] = fn(n);
      const duration = now() - t;
      if (i) ms[n].push(duration);
    }
    assert.deepEqual(outcomes[0], outcomes[1]);
  }
  return { count: outcomes[0].length, sha256: hash(JSON.stringify(outcomes[0])), ms: ms.map(median) };
};
const ground = () => 40;
const stall = () => new Promise(() => {});
function compareViewer(town, land) {
  const solids = api.map(({ Solids }) => new Solids(town));
  const layouts = api.map(({ plotsOf, lightsFor }, i) => ({
    plots: [...plotsOf(town).values()],
    lights: lightsFor(town, land, solids[i]),
  }));
  assert.deepEqual(layouts[0], layouts[1]);
  console.log('lights', town.year, JSON.stringify(samples((n) => api[n].lightsFor(town, land, solids[n]))));
  console.log(
    'town view',
    town.year,
    JSON.stringify(
      samples((n) => {
        const { TownView, standaloneUniforms } = api[n];
        const layout = n ? layouts[1] : undefined;
        const view = new TownView(town, standaloneUniforms(), land, {
          reader: { block: stall, layout },
          solids: solids[n],
          lights: layout?.lights,
        });
        const result = [view.plots.size, view.group.children.length, view.wanted.length];
        view.dispose();
        return result;
      }),
    ),
  );
  return layouts;
}
let total = 0;
for (const s of SNAPSHOTS) {
  const file = 'public' + s.town;
  const raw = get(before, file);
  assert.equal(hash(raw), hash(get(after, file)));
  const town = await api[0].unpack(raw);
  const signatures = samples((n) => api[n].streetInputs(town, 'same-version'));
  total += signatures.count;
  console.log('streets', s.year, signatures.count, signatures.ms);
  if ([1395, 1934].includes(s.year)) compareViewer(town, ground);
}
console.log('all street signatures identical', total);
const town = await api[0].unpack(get(before, 'public/today/town.json.gz'));
const stateFile = '.map-cache/2026-medium.json';
const pack = await mod(before, 'scripts/maps/pack.mjs');
const meshopt = (await import('meshoptimizer')).default;
await meshopt.MeshoptDecoder.ready;
const state = json(before, stateFile);
const relief = pack.unpack(get(before, 'public/maps/' + state.relief + '.br'));
const land = (await mod(before, 'lib/town/relief.ts')).groundOn(relief);
const layouts = compareViewer(town, land);
const producers = api.map(({ Builder }) => new Builder(town, ground));
for (const key of ['0/-8/4', '0/0/0', '0/-1/1']) {
  const stats = [],
    results = [];
  for (const n of [0, 1]) {
    const gen = producers[n].build(key, undefined, n === 1);
    const begin = now(),
      times = [];
    let result,
      weaveFrom = -1;
    do {
      const t = now();
      result = gen.next();
      times.push(now() - t);
      // The kit is returned immediately before the final packing pass.
      if (!producers[n].spareKits) weaveFrom = -1;
      else if (weaveFrom < 0) weaveFrom = times.length;
    } while (!result.done);
    results.push(result.value);
    assert.ok(weaveFrom >= 0 && weaveFrom < times.length);
    const packing = times.slice(weaveFrom);
    stats.push({
      steps: times.length,
      total: +(now() - begin).toFixed(1),
      worst: +Math.max(...times).toFixed(1),
      packMax: +Math.max(...packing).toFixed(1),
    });
  }
  assert.deepEqual(results[0], results[1]);
  console.log('geometry', key, JSON.stringify(stats));
}
const catalogue = json(before, 'public/catalog.json');
const usage = [];
for (const [n, dir] of [before, after].entries()) {
  const idx = (await mod(dir, 'app/catalog/search.ts')).catalogueIndex(catalogue);
  let rows = [],
    sent = 0;
  for (let offset = 0; offset < 1000; offset += 50) {
    const p = idx({
      query: '',
      group: -1,
      copy: false,
      usage: 'all',
      offset: n ? offset : 0,
      limit: n ? 50 : offset + 50,
    });
    sent += p.rows.length;
    rows = n ? rows.concat(p.rows) : p.rows;
  }
  usage[n] = rows;
  console.log('catalogue', n, sent);
}
assert.deepEqual(usage[0], usage[1]);
if (!process.argv.includes('--source-only')) {
  assert.ok(existsSync(join(after, stateFile)));
  const updated = json(after, stateFile);
  for (const name of ['blocks', 'pieces', 'blockBytes', 'counts', 'relief'])
    assert.deepEqual(updated[name], state[name], name);
  assert.equal(updated.yards.file, state.yards.file);
  const ids = (s) => Object.fromEntries(Object.entries(s.land).map(([id, it]) => [id, it.file]));
  assert.deepEqual(ids(state), ids(updated));
  const decoded = pack.unpack(get(after, 'public/maps/' + updated.index + '.br'));
  assert.equal(hash(JSON.stringify(decoded.layout)), hash(JSON.stringify(layouts[0])));
  for (const file of [
    'cities/coimbra/defaults.ts',
    'cities/coimbra/restore.ts',
    'cities/coimbra/lamps.ts',
    'package.json',
  ])
    assert.ok(updated.sources[file], file);
  console.log(
    'identical block, figure and terrain hashes, layout, relief, yards',
    JSON.stringify({
      blocks: Object.keys(state.blocks).length,
      tiles: Object.keys(state.land).length,
      plots: layouts[0].plots.length,
      lamps: layouts[0].lights.length,
      indexBytes: [state.files[state.index], updated.files[updated.index]],
    }),
  );
}
