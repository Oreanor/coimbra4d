import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { vectorSource } from './city/geojson.mjs';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';
import { checkId, prepare, type Input } from './city/project.ts';
import { tileAt } from '../src/world3d/mercator.ts';
import { tilesAround } from '../src/world3d/tiles/tilePlan.ts';
import { readVectorTile } from '../src/world3d/tiles/tileReader.ts';
import type { CitySettings } from '../cities/settings.ts';
import { mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import { DEM_SIZE } from '../src/world3d/tiles/dem.ts';
import { FAR_PLANES, FAR_STEP, ringSide } from '../lib/cityGrid.ts';
import { houseRing } from '../lib/town/solids.ts';
import { LEAF_SHEET } from '../lib/species.ts';
import type { Town } from '../lib/town/city.ts';

function save(path: string, value: string | Buffer) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, value);
}

function sheet(town: Town, radius: number) {
  const ways = town.streets.map(s => `<polyline points="${s.line.join(' ')}" fill="none" stroke="#fff9e9" stroke-width="${s.width}"/>`);
  const houses = town.houses.map(h => `<polygon points="${houseRing(h).join(' ')}" fill="#995d42" stroke="#664630" stroke-width=".25"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${-radius} ${-radius} ${2*radius} ${2*radius}">
    <rect x="${-radius}" y="${-radius}" width="100%" height="100%" fill="#ddd4bb"/>
    ${ways.join('')}${houses.join('')}</svg>`;
  return sharp(Buffer.from(svg)).webp({ lossless: true }).toBuffer();
}

function coverage({ origin, nearRadius, nearZoom }: CitySettings['geography']) {
  const tiles = new Set<string>();
  for (const { tile: { x, y } } of tilesAround(origin, nearRadius, nearZoom)) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) tiles.add((x + dx) + '/' + (y + dy));
  }
  return tiles;
}

const digest = (data: Buffer) => createHash('sha256').update(data).digest('hex');
function cityInput(id: string) {
  checkId(id);
  const bytes = readFileSync('cities/' + id + '/project.json');
  const input: Input = JSON.parse(bytes.toString());
  if (input.id !== id) throw new Error('City id must match its directory');
  const hash = createHash('sha256').update(bytes).update(readFileSync(import.meta.filename))
    .update(readFileSync(new URL('./city/project.ts', import.meta.url)))
    .update(readFileSync(new URL('./city/plants.ts', import.meta.url)));
  const leaves = input.plants?.length ? readFileSync('cities/' + id + '/leaves.webp') : undefined;
  if (leaves) hash.update(leaves);
  const vectors = new Map<string, string>();
  const layers = new Map<string, ReturnType<typeof vectorSource>>();
  if (input.periods.some(p => p.vectors !== undefined)) {
    // Validate identifiers and bounds before constructing paths. Keep only digests between passes.
    const geo = prepare(input, '/preview').project.settings.geography;
    const tiles = coverage(geo);
    hash.update(readFileSync(new URL('./city/geojson.mjs', import.meta.url)))
      .update(readFileSync(new URL('./city/mvt.mjs', import.meta.url)));
    for (const { vectors: set } of input.periods) if (set?.format === 'geojson') {
      if (layers.has(set.id)) continue;
      const data = readFileSync('cities/' + id + '/vectors/' + set.id + '.geojson');
      layers.set(set.id, vectorSource(JSON.parse(data.toString()), geo.nearZoom));
      hash.update(set.id).update(digest(data));
    } else if (set) for (const tile of tiles) {
      const path = 'cities/' + id + '/vectors/' + set.id + '/' + geo.nearZoom + '/' + tile + '.pbf';
      if (vectors.has(path)) continue;
      const data = readFileSync(path);
      if (!data.length || data[0] !== 26) throw new Error('Expected uncompressed MVT layer in ' + path);
      const { layers } = readVectorTile(data);
      for (const layer of Object.values(layers)) {
        for (let i = 0; i < layer.length; i++) layer.feature(i).loadGeometry();
      }
      const sum = digest(data);
      vectors.set(path, sum);
      hash.update(path).update(sum);
    }
  }
  return { input, key: id + '/' + hash.digest('hex').slice(0, 16), leaves, vectors, layers };
}

export async function publish(id: string, out = '.', isolated = false) {
  const { input, key, leaves, vectors, layers } = cityInput(id);
  const root = '/cities/' + key;
  const { project, towns, grounds, span, plantFiles, evidence } = prepare(input, root);
  const { origin, nearZoom: zoom, nearRadius: radius, rings } = project.settings.geography;
  const home = tileAt(...origin, zoom), scale = 2 ** zoom;
  const ox = mercatorX01(origin[0]) * scale, oy = mercatorY01(origin[1]) * scale;
  const release = out + '/.city-cache/' + key;
  const assets = (isolated ? release : out) + '/public';
  const folder = assets + root;
  for (const [period, entries] of evidence) save(folder + '/' + period + '/evidence.json', JSON.stringify(entries));
  if (leaves && plantFiles.size) {
    const meta = await sharp(leaves).metadata();
    const { cell, across, down } = LEAF_SHEET;
    if (meta.format !== 'webp' || meta.width !== cell * across || meta.height !== cell * down)
      throw new Error('Invalid city leaves.webp sheet');
    save(folder + '/leaves.webp', leaves);
    for (const [period, data] of plantFiles) save(folder + '/' + period + '/plants.bin.gz', gzipSync(data));
  }
  for (const s of input.sources) save(folder + '/sources/' + s.id + '.txt', s.title + '\n\n' + s.note + '\n');
  const dirs = project.settings.timeline.map(p => folder + '/' + p.id);
  for (const [i, town] of towns.entries()) {
    save(dirs[i] + '/town.json.gz', gzipSync(JSON.stringify(town)));
    save(dirs[i] + '/map.webp', await sheet(town, radius));
  }
  // Neighbouring DEM tiles supply the normals at the edges of the visible ones.
  const tiles = coverage(project.settings.geography);
  for (const period of input.periods) for (const tile of tiles) {
    const relative = '/' + zoom + '/' + tile + '.pbf';
    const target = folder + '/' + period.id + relative;
    if (!period.vectors) {
      save(target, Buffer.from([26, 5, 10, 1, 120, 120, 2]));
      continue;
    }
    if (period.vectors.format === 'geojson') {
      const [x, y] = tile.split('/').map(Number);
      save(target, layers.get(period.vectors.id)!(x, y));
      continue;
    }
    const path = 'cities/' + id + '/vectors/' + period.vectors.id + relative;
    const bytes = readFileSync(path);
    if (digest(bytes) !== vectors.get(path)) throw new Error('Vector tile changed during publication: ' + path);
    save(target, bytes);
  }
  // Encode each shared DEM once. Do not retain decoded tiles from earlier epochs.
  const groups = new Map<(x: number, z: number) => number, string[]>();
  for (const [period, ground] of grounds) {
    if (!groups.has(ground)) groups.set(ground, []);
    groups.get(ground)!.push(folder + '/' + period);
  }
  for (const [ground, targets] of groups) {
    const sample = (x: number, y: number) => ground((x - ox) * span / scale, (y - oy) * span / scale);
    const far = gzipSync(Buffer.concat(rings.map(r => {
      const side = ringSide(r), n = side * side, planes = Buffer.alloc(n * FAR_PLANES);
      let last = 0;
      for (let i = 0; i < n; i++) {
        const height = Math.round(sample(home.x - r.half + i % side / r.cells,
          home.y - r.half + Math.floor(i / side) / r.cells) / FAR_STEP);
        planes[i] = height - last;
        planes[i + n] = (height - last) >> 8;
        last = height;
      }
      return planes;
    })));
    for (const dir of targets) save(dir + '/far.bin.gz', far);
    for (const tile of tiles) {
      const [x, y] = tile.split('/').map(Number), size = DEM_SIZE;
      const rgb = Buffer.alloc(size * size * 3);
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
        const h = sample(x + (i + .5) / size, y + (j + .5) / size);
        rgb.writeUIntBE(Math.round((h + 32768) * 256), (j * size + i) * 3, 3);
      }
      const png = await sharp(rgb, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer();
      for (const dir of targets) {
        save(dir + '/dem/' + zoom + '/' + tile + '.png', png);
      }
    }
  }
  if (isolated) {
    // Never mirror the workspace public directory, even when it contains another build.
    for (const name of ['bark', 'building-mat-a', 'building-mat-b', 'building-mat-c',
      'building-openings', 'foliage', 'ground-realistic', 'paving', 'yards']) {
      const path = '/textures/' + name + '.webp';
      save(assets + path, readFileSync('public' + path));
    }
    save(assets + '/audio/fountain.wav', readFileSync('public/audio/fountain.wav'));
    for (const { year } of towns) {
      const path = '/clocks/' + year + '.svg';
      save(assets + path, readFileSync(existsSync('public' + path) ? 'public' + path : 'public/clocks/2026.svg'));
    }
    save(release + '/next.config.mjs', "export default { distDir: 'next' };\n");
  }
  save(release + '/project.json', JSON.stringify(project));
  return { key, project, towns, prebuild: input.prebuild };
}

export async function runCity(argv: string[]) {
  const [id, command = 'prepare', ...args] = argv;
  if (!id || !['prepare', 'dev', 'build', 'start'].includes(command)) {
    throw new Error('npm run city -- <id> [prepare|dev|build|start] [Next options]');
  }
  if (command === 'start') {
    const { key } = cityInput(id);
    const release = resolve('.city-cache', key);
    if (!existsSync(release + '/next/BUILD_ID') || !existsSync(release + '/next.config.mjs')) {
      throw new Error('Build this city version before starting it: node scripts/city.ts ' + id + ' build');
    }
    const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', release, ...args],
      { stdio: 'inherit', env: { ...process.env, CITY_BUILD: key } });
    child.on('exit', code => { process.exitCode = code ?? 1; });
    return;
  }
  const { key, towns, prebuild } = await publish(id, '.', command === 'build');
  console.log(key, towns.map(t => [t.year, t.houses.length + ' houses', t.streets.length + ' streets']));
  if (prebuild && command === 'build') {
    execFileSync(process.execPath, ['--conditions=portable', 'scripts/maps.mjs'], {
      stdio: 'inherit', env: { ...process.env, CITY_BUILD: key, COIMBRA_JOBS: '1',
        NEXT_PUBLIC_CITY_PROJECT: readFileSync('.city-cache/' + key + '/project.json', 'utf8') },
    });
  }
  if (command !== 'prepare') {
    // Check this application's entry points and everything they import. Next adds its route types here.
    const config = JSON.parse(readFileSync('tsconfig.json', 'utf8'));
    config.include = ['next-env.d.ts', 'app/**/*.ts', 'app/**/*.tsx', 'scripts/city.ts', 'next.config.ts'];
    config.compilerOptions.paths['#city-monuments'] = ['./cities/monuments.ts'];
    config.compilerOptions.paths['#city-flora'] = ['./cities/flora.ts'];
    config.compilerOptions.paths['#city-texts'] = ['./cities/texts.ts'];
    config.compilerOptions.paths['#city-cover'] = ['./cities/cover.ts'];
    config.compilerOptions.paths['#city-defaults'] = ['./cities/defaults.ts'];
    config.compilerOptions.paths['#world-entries'] = ['./cities/worldEntries.ts'];
    config.compilerOptions.paths['#world-history'] = ['./cities/worldEntries.ts'];
    config.compilerOptions.paths['#city-restore'] = ['./cities/restore.ts'];
    config.compilerOptions.paths['#city-catalog'] = ['./app/catalog/ProjectCatalogue.tsx'];
    save('.tsconfig.' + id + '.json', JSON.stringify(config, null, 2));
    const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', command, ...args],
      { stdio: 'inherit', env: { ...process.env, CITY_BUILD: key } });
    child.on('exit', code => { process.exitCode = code ?? 1; });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const argv = process.argv.slice(2);
  if (process.platform === 'win32' && argv[1] === 'build') {
    const child = spawn(process.execPath, [
      'scripts/heavy.mjs', '--need=6', '--most=2', '--',
      'pwsh.exe', '-NoProfile', '-NonInteractive', '-File', 'scripts/city/build-job.ps1',
    ], {
      stdio: 'inherit',
      env: { ...process.env, CITY_NODE: process.execPath, CITY_BUILD_ARGS: JSON.stringify(argv) },
    });
    child.on('exit', code => { process.exitCode = code ?? 1; });
  } else await runCity(argv);
}
