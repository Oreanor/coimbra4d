import type { NextConfig } from 'next';

// An app of its own (docs/coimbra-timeline/plan.md). src/ is its own copy of the City Rider engine: changes there do not reach the game, nor the game's this.
const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Avoid reusing a dev cache that Windows may still have memory-mapped after a restart.
  experimental: { turbopackFileSystemCacheForDev: false },
  devIndicators: false,
};

export default config;
