import { middle, readBlocks, readOutlines } from './outlines.mjs';
import { outlineSeed } from './plots.mjs';
import { early1960 } from './plan1960.mjs';

// The status map and the 3D snapshots use the same test for a house at
// this place in this year. A surveyed facade is not evidence of its age.
export function evidenceFor(year, o, inBlock) {
  if (o) {
    if (year === 2026) return 'map';
    if ((o.since && o.since <= year + 7) || o.stood <= year) return 'plan';
    if (o.built > year) return 'later';
    if (o.age?.[2]) return o.age[2];
  }
  return year >= 1560 && year < 1945 && inBlock ? 'block' : 'rule';
}

export function evidenceIndex(gone) {
  const outlines = new Map(readOutlines().map((o, no) => [outlineSeed(o.m), { ...o, no }]));
  const blocks = readBlocks();
  return year => {
    const former = new Map(gone.filter(h => !h.yard && h.from <= year && year < h.to)
      .map(h => [outlineSeed(middle(h.outline)), h]));
    return h => {
      const old = former.get(h.seed);
      if (old) return { code: old.trust, id: old.id };
      if (year === 1960 && early1960(h.seed)) return { code: 'plan', id: outlines.get(h.seed)?.no ?? null };
      const o = outlines.get(h.seed);
      return { code: evidenceFor(year, o, blocks(...h.at) > 0), id: o?.no ?? null };
    };
  };
}
