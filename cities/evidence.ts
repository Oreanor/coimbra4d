import type { Trust } from './places.ts';

export type References = { source: string; extraSources?: string[] };
export type Appearance = References & { trust: Trust };
export type EvidenceEntry = {
  id: string;
  kind: 'house' | 'street' | 'terrain' | 'vectors' | 'plant' | 'lamp' | 'wall' | 'monument';
  location: References & { trust?: Trust };
  appearance?: Appearance;
};

export const references = (claim: References) => [claim.source, ...(claim.extraSources ?? [])];
export const evidenceLink = (period: string, kind: EvidenceEntry['kind'], id: string, lang?: string) =>
  '/catalog' + (lang ? '?lang=' + encodeURIComponent(lang) : '') + '#' + period + '/' + kind + '/' + id;
