import type { Lang } from '../../src/i18n/messages.ts';
import type { LngLat } from '../../src/world3d/mercator.ts';
import type { Trust } from '../coimbra.ts';
import type { Kind } from './cards.ts';

// The places with a story (data/cards) that have no name of their own on the picture: each gets a mark too, so that nothing we can tell of is
// left to be found by chance. Only what one sees there: a building that is drawn in this year, or a square or a garden of a sure place.

/** public/cards/index.json (scripts/town/cards.mjs): whose card opens at which building, and of each card what a mark needs. */
export type CardList = { of: Record<string, string>; places?: Record<string, { name: Record<Lang, string>; kind: Kind; at: readonly [number, number]; sure: boolean; from: number; to?: number }> };
/** A building of the year as a body: its middle, foot and top over the sea, how wide, and where its front looks. */
export type Volume = { id: string; site?: string; trust: Trust; source: string; at: LngLat; base: number; top: number; wide: number; front: number };
export type Mark = { id: string; name: Record<Lang, string>; at: LngLat; trust: Trust; source: string; /** over the sea */ top?: number; /** or over the ground */ up?: number; base?: number; wide?: number; front?: number };

const OPEN: ReadonlySet<Kind> = new Set<Kind>(['square', 'garden']);

export function marksOf(volumes: readonly Volume[], signed: ReadonlySet<string>, list: CardList, year: number, reach: (at: LngLat) => boolean): Mark[] {
  const card = (v: { id: string; site?: string }) => list.of[v.id] ?? (v.site ? list.of[v.site] : undefined), places = list.places ?? {};
  const told = new Set(volumes.filter((v) => signed.has(v.id)).map(card)), tallest = new Map<string, Volume>();
  for (const v of volumes) {
    const id = card(v), was = id && tallest.get(id);
    if (id && !told.has(id) && (!was || v.top > was.top)) tallest.set(id, v);
  }
  const out: Mark[] = [];
  for (const [id, { name, kind, at, sure, from, to }] of Object.entries(places)) {
    if (told.has(id) || signed.has(id)) continue;
    const v = tallest.get(id);
    if (v) out.push({ id, name, at: v.at, trust: v.trust, source: v.source, top: v.top + 3, base: v.base, wide: v.wide, front: v.front });
    else if (OPEN.has(kind) && sure && year >= from && year < (to ?? Infinity) && reach([at[0], at[1]])) out.push({ id, name, at: [at[0], at[1]], trust: 'known', source: '', up: 9, wide: 50 });
  }
  return out;
}
