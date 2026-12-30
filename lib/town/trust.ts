import type { Trust } from '../../cities/places.ts';
import type { Age } from './city.ts';

/** Evidence for the location of an ordinary house, as on the status map. */
export type Evidence = Trust | Age[2] | 'map' | 'plan' | 'later' | 'block' | 'rule';
export type HouseEvidence = { location: Evidence; objectId?: string };
export const grade: Record<Evidence, Trust> = {
  known: 'known', restored: 'restored', guess: 'guess',
  map: 'known', plan: 'known', A: 'known', B: 'known',
  later: 'restored', block: 'restored', C: 'restored', D: 'restored',
  rule: 'guess', E: 'guess',
};

// Vertex value 0 leaves streets, walls and unclassified geometry untouched.
export const LEVELS: readonly Trust[] = ['known', 'restored', 'guess'];
export const TRUST_COLOURS: Record<Trust, string> = { known: '#239759', restored: '#f3c329', guess: '#df443d' };
export type HouseLayer = 'trust' | readonly boolean[] | null;
export type TrustCounts = Record<Trust, number>;

export function countTrust(evidence: readonly Evidence[]): TrustCounts {
  const counts = { known: 0, restored: 0, guess: 0 };
  for (const code of evidence) counts[grade[code]]++;
  return counts;
}
