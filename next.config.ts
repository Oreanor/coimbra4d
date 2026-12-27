import type { NextConfig } from 'next';
import { cache, currentMaps, readState } from './scripts/maps/inputs.mjs';
import type { MapStart } from './lib/maps/reader.ts';

// Put the small fixed part of the index in the release. Thousands of square
// addresses stay on demand. No disk reads in dev or for an unprepared checkout.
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

// An app of its own (docs/coimbra-timeline/plan.md). src/ is its own copy of the City Rider engine: changes there do not reach the game, nor the game's this.
const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Avoid reusing a dev cache that Windows may still have memory-mapped after a restart.
  experimental: { turbopackFileSystemCacheForDev: false },
  devIndicators: false,
  // Only release builds look for compiled snapshots. An empty checkout works as before.
  env: { NEXT_PUBLIC_COIMBRA_MAPS: JSON.stringify(mapStarts()) },
  async headers() {
    return [{ source: '/maps/:file.bin', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }];
  },
};

export default config;
