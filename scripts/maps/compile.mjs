import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { posix, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { held, plain, press, pressAsync, unpack as unpackMap } from './pack.mjs';
import { freemem } from 'node:os';
import { Worker } from 'node:worker_threads';
import ts from 'typescript';
import meshopt from 'meshoptimizer';
import { blockOf } from '../../lib/maps/format.ts';
import { isHall } from '../../lib/town/halls.ts';
import { isPavilion } from '../../lib/town/pavilion.ts';
import { streetInputs } from './streets.mjs';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { PAINTS, plotsOf } from '../../lib/town/squares.ts';
import { unpack } from '../../lib/town/unpack.ts';
import { groundOn } from '../../lib/town/relief.ts';
import { lightsFor } from '../../lib/town/lamps.ts';
import { Solids } from '../../lib/town/solids.ts';
import { jobsFor } from '../heavy.mjs';
import { drawing } from './draw.mjs';
import { bytesOf, piecesOf, stored } from './stored.mjs';
import { yardsOf } from '../../lib/town/yards.ts';
import { assetFile, assets, cache, hash, output, readState, signature } from './inputs.mjs';
import { landscape } from './land.mjs';

const townPath = 'lib/town/', registry = townPath + 'monuments/index.ts';
// Resolve package imports with the compiler's own Node conditions (including portable).
const local = (file, name) => name.startsWith('#')
  ? relative(process.cwd(), fileURLToPath(import.meta.resolve(name))).split(sep).join('/')
  : posix.join(posix.dirname(file), name);
function atomic(path, bytes) {
  const part = path + '.' + process.pid + '.tmp';
  writeFileSync(part, bytes);
  renameSync(part, path);
}

// Hash the imported drawing code as well as the data. A change to a helper
// shared by three families should invalidate exactly the families which use it.
const modules = new Map();
function checkCode(file) {
  // Node has already imported the generators. Never stamp old functions with
  // the hash of code saved while a long map build was running.
  if (statSync(file).mtimeMs > performance.timeOrigin)
    throw new Error('Source changed during map build: ' + file + '. Run maps again when ready.');
}
function moduleAt(file) {
  if (!modules.has(file)) {
    checkCode(file);
    const bytes = readFileSync(file);
    // Pure type imports do not run. In particular city.ts describes the houses
    // but does not participate in sampling a tile's relief.
    const source = bytes.toString('utf8').replace(/^\s*(?:import|export)\s+type\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?/gm, '');
    const imports = ts.preProcessFile(source, true, true).importedFiles
      .map(({fileName}) => fileName).filter(name => name.startsWith('.') || name.startsWith('#')).map(name => local(file, name));
    modules.set(file, { imports, digest: hash(bytes) });
  }
  return modules.get(file);
}

function storage(key) {
  mkdirSync(cache, { recursive: true });
  mkdirSync(output, { recursive: true });
  const statePath = cache + '/' + key + '.json', previous = readState(statePath) ?? {};
  const sources = {}, sizes = {};
  const source = file => {
    const bytes = readFileSync(file);
    sources[file] = hash(bytes);
    return bytes;
  };
  const digest = path => { if (!sources[path]) source(path); return sources[path]; };
  const base = ['package.json','package-lock.json','lib/maps/format.ts','lib/maps/file.mjs','scripts/maps/compile.mjs','scripts/maps/inputs.mjs','scripts/maps/pack.mjs']
    .map(file => { checkCode(file); return digest(file); });
  const graph = (file, skip = []) => {
    const seen = new Set();
    function visit(name) {
      if (seen.has(name) || skip.includes(name)) return;
      seen.add(name);
      const mod = moduleAt(name);
      sources[name] = mod.digest;
      mod.imports.forEach(visit);
    }
    visit(file);
    return signature([base, [...seen].sort().map(f => [f, sources[f]])]);
  };
  function keep(id) {
    const size = previous.files?.[id];
    if (!size || statSync(assetFile(id), { throwIfNoEntry: false })?.size !== size) return false;
    sizes[id] = size;
    return true;
  }
  const read = id => unpackMap(readFileSync(assetFile(id)));
  /** A file under its name, or the size of the one that is there. */
  function save(id, size, file) {
    if (file) atomic(assetFile(id), file);
    sizes[id] = file?.length ?? size;
    return id;
  }
  const write = value => {
    const bytes = plain(value), id = hash(bytes), size = held(assetFile(id), bytes);
    return save(id, size, size ? null : press(bytes));
  };
  const writeBlock = async value => {
    const bytes = plain(value), id = hash(bytes), size = held(assetFile(id), bytes);
    return save(id, size, size ? null : await pressAsync(bytes));
  };
  function finish(state, index) {
    const ids = new Set([index, state.yards.file, state.relief, ...Object.values(state.blocks), ...Object.values(state.pieces).flat(), ...Object.values(state.land).map(it => it.file)]);
    const files = Object.fromEntries([...ids].map(id => [id, sizes[id]]));
    atomic(statePath, JSON.stringify({ sources, files, index, ...state }));
    return (Object.values(files).reduce((a,b) => a+b, 0) / 1e6).toFixed(1) + ' MB';
  }
  return { previous, sources, source, digest, graph, keep, read, write, save, writeBlock, finish, bytesOf: a => hash(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) };
}

async function drawings(graph) {
  const families = new Map();
  for (const file of moduleAt(registry).imports) {
    const imports = await import(pathToFileURL(file));
    const version = graph(file);
    for (const it of Object.values(imports)) {
      const values = typeof it === 'function' ? [it] : Object.values(it ?? {});
      for (const draw of values) if (typeof draw === 'function') families.set(draw, version);
    }
  }
  let all;
  return Object.fromEntries(Object.entries(MONUMENTS).map(([kind, draw]) =>
    [kind, families.get(draw) ?? (all ??= graph(registry))]));
}

// Only the footprint, use and garden data drive yards. A different roof or
// ornament alone must not trigger a new full-size texture.
export function yardInput({ year, houses, monuments, walls, streets, quarters, yardCover }) {
  return signature([year, walls, streets, quarters, yardCover,
    houses.map(h => [h.at,h.turn,h.w,h.d,h.kind,h.seed,h.outline,h.courts,year >= 1950 && h.kind === 'house' && h.floors <= 2]),
    monuments.map(m => [m.at,m.turn,m.size.slice(0,2),m.kind,m.outline,m.look?.pad,m.look?.paved])]);
}

export function plotInputs(town, plots, versions) {
  const { houses, monuments, walls } = town;
  const items = [...houses.map((h, i) => signature([versions.house, isHall(h, town.year) && versions.hall,
      isPavilion(h, town.year) && versions.pavilion, h, town.houseEvidence?.[i]])),
    ...monuments.map(m => signature([versions.draw[m.kind], m]))];
  const lines = [...walls.map(w => signature([versions.wall, w])), ...streetInputs(town, versions.way)];
  return new Map([...plots.values()].map(({key, items: ns, lines: ls}) => [key,
    signature([versions.common, town.year, key, ns.map(i => items[i]), ls.map(i => lines[i])])]));
}

// Partition only full blocks. Keep short rebuilds and partially changed
// blocks on the calling thread to reuse their unchanged neighbours.
async function parallel(town, relief, jobs, plots, receive) {
  const weight = job => job.keys.reduce((n,key) => {
    const { items, lines, detail } = plots.get(key);
    return n + (1 + items.length + lines.length) * [5,2,1][detail];
  }, 0);
  const x = job => { const p = plots.get(job.keys[0]); return p.i * (1 << p.detail); };
  const count = Math.min(3, Number(process.env.COIMBRA_JOBS) || jobsFor(freemem()));
  if (count < 2 || jobs.length < 300) return false;
  const strips = Array.from({ length: count }, () => []);
  const total = jobs.reduce((n,job) => n + weight(job), 0);
  let sum = 0;
  for (const job of jobs.sort((a,b) => x(a) - x(b))) {
    strips[Math.floor(sum / total * count)].push(job);
    sum += weight(job);
  }
  const workers = [];
  try {
    await Promise.all(strips.map(jobs => new Promise((resolve,reject) => {
      const worker = new Worker(new URL('./block.worker.mjs', import.meta.url), { workerData: { town, relief, jobs } });
      workers.push(worker);
      let left = jobs.length;
      worker.on('message', data => {
        try { receive(data); left--; } catch (error) { reject(error); }
      });
      worker.once('error', reject);
      worker.once('exit', code => code || left ? reject(new Error('Incomplete map strip: ' + left)) : resolve());
    })));
    return true;
  } finally { await Promise.all(workers.map(worker => worker.terminate())); }
}

async function squares(town, terrain, io, plots) {
  const { previous, graph, keep, read, writeBlock } = io;
  const versions = {
    common: [PAINTS, graph(townPath + 'squares.ts', [registry, ...['houses','walls','ways','palette'].map(name => townPath + name + '.ts')]),
      graph('scripts/maps/block.worker.mjs', ['squares','palette'].map(name => townPath + name + '.ts'))],
    house: graph(townPath + 'houses.ts', [townPath + 'halls.ts', townPath + 'pavilion.ts']),
    hall: graph(townPath + 'halls.ts'), pavilion: graph(townPath + 'pavilion.ts'),
    wall: graph(townPath + 'walls.ts'), way: [graph(townPath + 'ways.ts'), graph('scripts/maps/streets.mjs')],
    draw: town.cityId && process.env.CITY_BUILD ? {} : await drawings(graph),
  };
  // unpack may adjust a monument's dimensions. Hash the resulting objects, not the
  // whole archive or list positions. Inserting a house must not renumber the cache.
  if (!process.env.CITY_BUILD) graph(registry);
  graph(townPath + 'palette.ts');
  graph(townPath + 'unpack.ts');
  const inputs = plotInputs(town, plots, versions);
  const groups = new Map();
  for (const key of inputs.keys()) {
    const id = blockOf(key);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(key);
  }
  const { heights, relief } = terrain;
  const blocks = {}, pieces = {}, cells = {}, blockBytes = {}, pending = [], full = [], partial = [];
  const record = (key, land) => {
    cells[key] = { input: inputs.get(key), land: land.map(k => [k, heights[k] ?? null]) };
    rebuilt++;
  };
  let rebuilt = 0;
  const changed = key => {
    const old = previous.cells?.[key];
    return old?.input !== inputs.get(key) || old.land.some(([k,v]) => (heights[k] ?? null) !== v);
  };
  for (const id of [...groups.keys()].sort()) {
    const keys = groups.get(id).sort();
    const file = previous.blocks?.[id], valid = file && [file, ...previous.pieces?.[id] ?? []].map(keep).every(Boolean);
    // Repack on deletion too. Unchanged neighbours are read from the old block,
    // never regenerated just because they share an HTTP request with an edit.
    const dirty = keys.filter(key => !valid || changed(key));
    for (const key of keys) cells[key] = previous.cells?.[key];
    if (!dirty.length && previous.counts[id] === keys.length && previous.blockBytes?.[id] != null) {
      blocks[id] = file; blockBytes[id] = previous.blockBytes[id];
      if (previous.pieces?.[id]) pieces[id] = previous.pieces[id];
      continue;
    }
    blocks[id] = null; blockBytes[id] = 0;
    if (dirty.length === keys.length) full.push({ id, keys });
    else partial.push({ id, keys, file });
  }
  const done = await parallel(town, relief, full, plots, ({ id, samples, files, block, pieces: names, bytes }) => {
    for (const { name, size, file } of [...files, block]) io.save(name, size, file);
    blocks[id] = block.name; blockBytes[id] = bytes;
    if (names.length) pieces[id] = names;
    for (const [key, land] of Object.entries(samples)) record(key, land);
  });
  if (done) {
    // Workers import their drawing code later than the parent process.
    // Refuse to publish a mixture if a module changed during the build.
    for (const path of modules.keys()) checkCode(path);
  }
  const draw = drawing(town, relief, plots);
  for (const { id, keys, file } of done ? partial : [...full,...partial]) {
    const before = file ? read(file) : {}, group = {};
    for (const key of keys) {
      if (before[key] && !changed(key)) { group[key] = before[key]; continue; }
      const { land, ...drawn } = draw(key);
      group[key] = stored(drawn, io.write);
      record(key, land);
    }
    blockBytes[id] = bytesOf(group);
    const names = piecesOf(group);
    if (names.length) pieces[id] = names;
    // Compress in the native thread pool while building the next squares.
    pending.push(writeBlock(group).then(file => { blocks[id] = file; }, error => error));
    if (pending.length >= 4) {
      const error = await pending.shift();
      if (error) throw error;
    }
  }
  for (const error of await Promise.all(pending)) if (error) throw error;
  const counts = Object.fromEntries([...groups].map(([key, keys]) => [key, keys.length]));
  // (workers finish in any order, the index must not)
  return { blocks, pieces: Object.fromEntries(Object.entries(pieces).sort(([a],[b]) => a < b ? -1 : 1)), blockBytes, cells, counts, rebuilt };
}

export async function compile(snapshot, key, grid) {
  await Promise.all([meshopt.MeshoptEncoder.ready, meshopt.MeshoptDecoder.ready]);
  const io = storage(key);
  const terrain = await landscape(snapshot, grid, io);
  const terrainSources = { ...io.sources };
  const town = await unpack(io.source(assets + snapshot.town));
  if (town.year !== snapshot.year) throw new Error('Wrong snapshot ' + snapshot.id);
  const input = signature([io.graph(townPath + 'yards.ts'), yardInput(town)]), previous = io.previous.yards;
  const reuse = previous?.input === input && io.keep(previous.file);
  const yards = reuse ? previous : { input, file: io.write(yardsOf(town)) };
  for (const name of ['lamps','solids','relief','plots']) io.graph(townPath + name + '.ts');
  const plots = plotsOf(town);
  const layout = { plots: [...plots.values()], lights: lightsFor(town, groundOn(terrain.relief), new Solids(town)) };
  const { blocks, pieces, blockBytes, cells, counts, rebuilt } = await squares(town, terrain, io, plots);
  const { land, file: relief } = terrain;
  const index = io.write({ grid, year: town.year, land: Object.fromEntries(Object.entries(land).map(([k,v]) => [k,v.file])), blocks, pieces, blockBytes, layout, relief, yards: yards.file });
  const size = io.finish({ land, relief, terrainSources, yards, blocks, pieces, blockBytes, cells, counts }, index);
  return { tiles: terrain.rebuilt, totalTiles: Object.keys(land).length, rebuilt, total: Object.keys(cells).length, reuse, size };
}
