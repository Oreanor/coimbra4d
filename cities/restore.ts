import type { Town } from '../lib/town/city.ts';

/** Portable snapshots contain the final geometry. No Coimbra surveys are bundled. */
export function restore(_town: Town): never {
  throw new Error('Legacy survey corrections are unavailable in a portable build');
}
