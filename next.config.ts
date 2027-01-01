import { readFileSync } from 'node:fs';
import type { NextConfig } from 'next';
import { cache, currentMaps, readState } from './scripts/maps/inputs.mjs';
import type { MapStart } from './lib/maps/reader.ts';
import { mapFile } from './lib/maps/file.mjs';

// Put the small fixed part of the index in the release. Thousands of square
// addresses stay on demand. In development only the relief can be reused.
function mapStarts() {
  const starts: Record<string, MapStart> = {};
  if (process.env.NODE_ENV !== 'production') return starts;
  for (const [key, index] of Object.entries(currentMaps())) {
    const state = readState(cache + '/' + key + '.json');
    if (!state || state.index !== index) continue;
    const land: Record<string, string> = {};
    for (const k of Object.keys(state.land)) land[k] = state.land[k].file;
    starts[key] = { index: state.index, land, relief: state.relief, yards: state.yards.file };
  }
  return starts;
}

// An app of its own (sites/coimbra-timeline/plan.md). src/ is its own copy of the City Rider engine: changes there do not reach the game, nor the game's this.
const city = process.env.CITY_BUILD;
if (city && !/^[a-z][a-z0-9-]*\/[a-f0-9]{16}$/.test(city)) throw new Error('Invalid city build');
const config: NextConfig = {
  ...(city && {
    // Portable releases expose only the viewer and source catalogue (page.tsx).
    // The local planner and reports (route.ts) must not trace the research workspace.
    pageExtensions: ['tsx'],
    distDir: '.city-cache/' + city + '/next',
    typescript: { tsconfigPath: '.tsconfig.' + city.split('/')[0] + '.json' },
  }),
  turbopack: {
    root: import.meta.dirname,
    ...(city && { resolveAlias: {
      '#city-monuments': './cities/monuments.ts',
      '#city-flora': './cities/flora.ts',
      '#city-texts': './cities/texts.ts',
      '#city-cover': './cities/cover.ts',
      '#city-defaults': './cities/defaults.ts',
      '#world-entries': './cities/worldEntries.ts',
      '#world-history': './cities/worldEntries.ts',
      '#city-restore': './cities/restore.ts',
      '#city-catalog': './app/catalog/ProjectCatalogue.tsx',
    } }),
  },
  // Avoid reusing a dev cache that Windows may still have memory-mapped after a restart.
  experimental: { turbopackFileSystemCacheForDev: false },
  devIndicators: false,
  env: {
    NEXT_PUBLIC_CITY_PROJECT: city ? readFileSync('.city-cache/' + city + '/project.json', 'utf8') : '',
    NEXT_PUBLIC_COIMBRA_MAPS: JSON.stringify(mapStarts()),
    NEXT_PUBLIC_COIMBRA_RELIEF: JSON.stringify(currentMaps(true)),
  },
  async headers() {
    return [{ source: mapFile(':file'), headers: [
      { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
      { key: 'Content-Encoding', value: 'br' },
      { key: 'Content-Type', value: 'application/octet-stream' },
    ] }];
  },
};

export default config;
