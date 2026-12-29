import type { Lang } from '../../src/i18n/messages.ts';
import type { LngLat } from '../../src/world3d/mercator.ts';
import type { Trust } from '../coimbra.ts';
import type { Kind } from './cards.ts';

// The places with a story (data/cards) that have no name of their own on the picture: each gets a mark too, so that nothing we can tell of is
// left to be found by chance. Use the dated card position only when this snapshot has no matching building.

/** public/cards/index.json (scripts/town/cards.mjs): whose card opens at which building, and of each card what a mark needs. */
export type CardList = { of: Record<string, string>; places?: Record<string, { name: Record<Lang, string>; kind: Kind; at: readonly [number, number]; sure: boolean; from: number; to?: number }> };
/** A building of the year as a body: its middle, foot and top over the sea, how wide, and where its front looks. */
export type Volume = { id: string; site?: string; trust: Trust; source: string; at: LngLat; base: number; top: number; wide: number; front: number };
export type Mark = { approximate: boolean; needsModel: boolean; id: string; name: Record<Lang, string>; at: LngLat; trust: Trust; source: string; /** over the sea */ top?: number; /** or over the ground */ up?: number; base?: number; wide?: number; front?: number };

/** Whose card opens at a building in a year. A card tells of its own years only: what stood on the spot before or after it (a Roman house under a college) has words of its own. */
export function cardOf(list: CardList, v: { id: string; site?: string }, year: number): string | undefined {
  const id = list.of[v.id] ?? (v.site ? list.of[v.site] : undefined), its = id === undefined ? undefined : list.places?.[id];
  return its && (year < its.from || year >= (its.to ?? Infinity)) ? undefined : id;
}

/** `words`: what is told of single buildings (placeTexts.ts); one that has them, but neither a sign nor a card in this year, gets a mark too. */
export function marksOf(volumes: readonly Volume[], signed: ReadonlySet<string>, list: CardList, year: number, words: Readonly<Record<string, { name: Record<Lang, string> }>> = {}): Mark[] {
  const card = (v: { id: string; site?: string }) => cardOf(list, v, year), places = list.places ?? {};
  const told = new Set(volumes.filter((v) => signed.has(v.id)).map(card)), tallest = new Map<string, Volume>();
  for (const v of volumes) {
    const id = card(v), was = id && tallest.get(id);
    if (id && !told.has(id) && (!was || v.top > was.top)) tallest.set(id, v);
  }
  const out: Mark[] = [];
  for (const [id, { name, at, sure, from, to }] of Object.entries(places)) {
    // Aliases such as botanic-garden already open the canonical garden card.
    if ((list.of[id] && list.of[id] !== id) || told.has(id) || signed.has(id)) continue;
    const v = tallest.get(id);
    if (v) out.push({ id, name, approximate: !sure, needsModel: false, at: v.at, trust: v.trust, source: v.source, top: v.top + 3, base: v.base, wide: v.wide, front: v.front });
    else if (year >= from && year < (to ?? Infinity)) out.push({ id, name, approximate: !sure, needsModel: true, at: [at[0], at[1]], trust: sure ? 'known' : 'guess', source: '', up: 9, wide: 50 });
  }
  for (const v of volumes) if (!signed.has(v.id) && !card(v) && Object.hasOwn(words, v.id))
    out.push({ id: v.id, name: words[v.id].name, approximate: false, needsModel: false, at: v.at, trust: v.trust, source: v.source, top: v.top + 3, base: v.base, wide: v.wide, front: v.front });
  return out;
}
