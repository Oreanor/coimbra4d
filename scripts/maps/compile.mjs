import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import ts from 'typescript';
import meshopt from 'meshoptimizer';
import { blockOf, decode, encode } from '../../lib/maps/format.ts';
import { MONUMENTS } from '../../lib/town/monuments/index.ts';
import { Builder, PAINTS, plotsOf, whole } from '../../lib/town/squares.ts';
import { unpack } from '../../lib/town/unpack.ts';
import { groundOn } from '../../lib/town/relief.ts';
import { yardsOf } from '../../lib/town/yards.ts';
import { assetFile, cache, hash, output, readState, signature } from './inputs.mjs';
import { landscape } from './land.mjs';

const townPath = 'lib/town/', registry = townPath + 'monuments/index.ts';
const local = (file, name) => posix.join(posix.dirname(file), name);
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
      .map(({fileName}) => fileName).filter(name => name.startsWith('.')).map(name => local(file, name));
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
  const base = ['package-lock.json','lib/maps/format.ts','scripts/maps/compile.mjs','scripts/maps/inputs.mjs','scripts/maps.mjs']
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
  const read = id => decode(gunzipSync(readFileSync(assetFile(id))), undefined, meshopt.MeshoptDecoder);
  function write(value) {
    const bytes = gzipSync(encode(value, meshopt.MeshoptEncoder), { level: 4 }), id = hash(bytes), path = assetFile(id);
    if (statSync(path, { throwIfNoEntry: false })?.size !== bytes.length) atomic(path, bytes);
    sizes[id] = bytes.length;
    return id;
  }
  function finish(state, index) {
    const ids = new Set([index, state.yards.file, state.relief, ...Object.values(state.blocks), ...Object.values(state.land).map(it => it.file)]);
    const files = Object.fromEntries([...ids].map(id => [id, sizes[id]]));
    atomic(statePath, JSON.stringify({ sources, files, index, ...state }));
    return (Object.values(files).reduce((a,b) => a+b, 0) / 1e6).toFixed(1) + ' MB';
  }
  return { previous, source, digest, graph, keep, read, write, finish, bytesOf: a => hash(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) };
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
    houses.map(h => [h.at,h.turn,h.w,h.d,h.kind,h.seed,h.outline,h.courts]),
    monuments.map(m => [m.at,m.turn,m.size.slice(0,2),m.kind,m.outline,m.look?.pad,m.look?.paved])]);
}

export function plotInputs(town, plots, versions) {
  const { houses, monuments, streets, walls } = town;
  const items = [...houses.map(h => signature([versions.house, h])),
    ...monuments.map(m => signature([versions.draw[m.kind], m]))];
  // Connections, steps and bridge approaches can depend on other streets.
  const network = signature(streets);
  const lines = [...walls.map(w => signature([versions.wall, w])), ...streets.map(s => signature([versions.way,network,s]))];
  return new Map([...plots.values()].map(({key, items: ns, lines: ls}) => [key,
    signature([versions.common, town.year, key, ns.map(i => items[i]), ls.map(i => lines[i])])]));
}

async function squares(town, terrain, io) {
  const { previous, graph, keep, read, write } = io, plots = plotsOf(town);
  const versions = {
    common: [PAINTS, graph(townPath + 'squares.ts', [registry, ...['houses','walls','ways','palette'].map(name => townPath + name + '.ts')])],
    house: graph(townPath + 'houses.ts'), wall: graph(townPath + 'walls.ts'), way: graph(townPath + 'ways.ts'),
    draw: await drawings(graph),
  };
  // unpack may adjust a monument's dimensions. Hash the resulting objects, not the
  // whole archive or list positions. Inserting a house must not renumber the cache.
  graph(registry);
  graph(townPath + 'palette.ts');
  graph(townPath + 'unpack.ts');
  const inputs = plotInputs(town, plots, versions);
  const groups = new Map();
  for (const key of inputs.keys()) {
    const id = blockOf(key);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(key);
  }
  const { heights, relief } = terrain, touched = new Set(), shared = new Map();
  const track = set => groundOn(relief, (x,y) => set.add(x + '/' + y));
  const builder = new Builder(town, track(touched), plots, (n,d) => {
    const set = new Set();
    shared.set(d + '/' + n, set);
    return track(set);
  });
  const blocks = {}, cells = {};
  let rebuilt = 0;
  const changed = key => {
    const old = previous.cells?.[key];
    return old?.input !== inputs.get(key) || old.land.some(([k,v]) => (heights[k] ?? null) !== v);
  };
  for (const id of [...groups.keys()].sort()) {
    const keys = groups.get(id).sort();
    const file = previous.blocks?.[id], valid = file && keep(file);
    // Repack on deletion too. Unchanged neighbours are read from the old block,
    // never regenerated just because they share an HTTP request with an edit.
    const dirty = keys.filter(key => !valid || changed(key));
    for (const key of keys) cells[key] = previous.cells?.[key];
    if (!dirty.length && previous.counts[id] === keys.length) { blocks[id] = file; continue; }
    const before = dirty.length < keys.length ? read(file) : {}, group = {};
    for (const key of keys) {
      if (before[key] && !changed(key)) { group[key] = before[key]; continue; }
      touched.clear();
      group[key] = whole(builder.build(key));
      const plot = plots.get(key);
      for (const line of plot.lines) for (const k of shared.get(plot.detail + '/' + line)) touched.add(k);
      cells[key] = { input: inputs.get(key), land: [...touched].sort().map(k => [k, heights[k] ?? null]) };
      rebuilt++;
    }
    blocks[id] = write(group);
  }
  if (builder.troubles.size) throw new Error([...builder.troubles].join('\n'));
  const counts = Object.fromEntries([...groups].map(([key, keys]) => [key, keys.length]));
  return { blocks, cells, counts, rebuilt };
}

export async function compile(snapshot, key, grid) {
  await Promise.all([meshopt.MeshoptEncoder.ready, meshopt.MeshoptDecoder.ready]);
  const io = storage(key), town = await unpack(io.source('public' + snapshot.town));
  if (town.year !== snapshot.year) throw new Error('Wrong snapshot ' + snapshot.id);
  const terrain = await landscape(snapshot, grid, io);
  const input = signature([io.graph(townPath + 'yards.ts'), yardInput(town)]), previous = io.previous.yards;
  const reuse = previous?.input === input && io.keep(previous.file);
  const yards = reuse ? previous : { input, file: io.write(yardsOf(town)) };
  const { blocks, cells, counts, rebuilt } = await squares(town, terrain, io);
  const { land, file: relief } = terrain;
  const index = io.write({ grid, year: town.year, land: Object.fromEntries(Object.entries(land).map(([k,v]) => [k,v.file])), blocks, relief, yards: yards.file });
  const size = io.finish({ land, relief, yards, blocks, cells, counts }, index);
  return [terrain.rebuilt + '/' + Object.keys(land).length + ' tiles',
    rebuilt + '/' + Object.keys(cells).length + ' squares', 'yards ' + (reuse ? 'reused' : 'made'), size].join(', ');
}
