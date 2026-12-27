import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

export const cache = '.map-cache';
export const output = 'public/maps';
export const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 32);
export const signature = data => hash(JSON.stringify(data));
export const assetFile = id => output + '/' + id + '.bin';
export const readState = path => existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;

// Used only for release builds / an explicit --check. Never publish an old index
// alongside a changed generator, town, DEM, vector tile or incomplete copy.
export function currentMaps() {
  const valid = {}, known = new Map();
  if (!existsSync(cache)) return valid;
  for (const file of readdirSync(cache).filter(name => /^\d+-(low|medium|high)\.json$/.test(name))) {
    const state = readState(cache + '/' + file);
    if (!state?.sources || !state.index) continue;
    const matches = Object.entries(state.sources).every(([path, digest]) => {
      if (!known.has(path)) known.set(path, existsSync(path) && hash(readFileSync(path)));
      return known.get(path) === digest;
    });
    if (matches && Object.entries(state.files).every(([id, size]) =>
      statSync(assetFile(id), { throwIfNoEntry: false })?.size === size)) valid[file.slice(0, -5)] = state.index;
  }
  return valid;
}
