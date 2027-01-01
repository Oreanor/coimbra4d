import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { mapFile } from '../../lib/maps/file.mjs';

const build = process.env.CITY_BUILD;
if (build && !/^[a-z][a-z0-9-]*\/[a-f0-9]{16}$/.test(build)) throw new Error('Invalid map build');
const root = build ? '.city-cache/' + build + '/' : '';
export const cache = root + '.map-cache';
export const assets = root + 'public';
export const output = assets + '/maps';
export const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 32);
export const signature = data => hash(JSON.stringify(data));
export const assetFile = id => assets + mapFile(id);
export const readState = path => existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;

// Used only for release builds / an explicit --check. Never publish an old index
// alongside a changed generator, town, DEM, vector tile or incomplete copy.
export function currentMaps(terrainOnly = false) {
  const valid = {}, known = new Map();
  if (!existsSync(cache)) return valid;
  for (const file of readdirSync(cache).filter(name => /^-?\d+-(low|medium|high)\.json$/.test(name))) {
    const state = readState(cache + '/' + file);
    if (!state?.sources || !state.index) continue;
    const sources = terrainOnly ? state.terrainSources : state.sources;
    if (!sources) continue;
    const matches = Object.entries(sources).every(([path, digest]) => {
      if (!known.has(path)) known.set(path, existsSync(path) && hash(readFileSync(path)));
      return known.get(path) === digest;
    });
    if (!matches) continue;
    const files = terrainOnly ? [state.relief] : Object.keys(state.files);
    if (files.every(id => state.files[id] && statSync(assetFile(id), { throwIfNoEntry: false })?.size === state.files[id]))
      valid[file.slice(0, -5)] = terrainOnly ? state.relief : state.index;
  }
  return valid;
}
