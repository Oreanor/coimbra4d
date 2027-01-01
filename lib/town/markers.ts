import type { LngLat } from '../../src/world3d/mercator.ts';
import type { Trust } from '../../cities/places.ts';
import type { Kind } from './cards.ts';
import { nameThen } from './namesThen.ts';
import { houseModelled } from './cardHouses.ts';
import { YEARS } from './years.ts';

// The places with a story (data/cards) that have no name of their own on the picture: each gets a mark too, so that nothing we can tell of is
// left to be found by chance. Use the dated card position only when this snapshot has no matching building.

/** public/cards/index.json (scripts/town/cards.mjs): whose card opens at which building, and of each card what a mark needs. */
export type CardList = { of: Record<string, string>; places?: Record<string, { name: import('../../src/i18n/languages.ts').Localized; kind: Kind; at: readonly [number, number]; sure: boolean; from: number; to?: number }> };
/** A building of the year as a body: its middle, foot and top over the sea, how wide, and where its front looks. */
export type Volume = { id: string; site?: string; trust: Trust; source: string; at: LngLat; base: number; top: number; wide: number; front: number };
export type Bygone = { from: number; to: number };
export type Mark = { approximate: boolean; needsModel: boolean; /** it came and went between two years of the map, and this is the first after it (shownAfter) */ bygone?: Bygone; id: string; name: import('../../src/i18n/languages.ts').Localized; at: LngLat; trust: Trust; source: string; /** over the sea */ top?: number; /** or over the ground */ up?: number; base?: number; wide?: number; front?: number };

/**
 * Years in which a story has its mark elsewhere than its card says, or none. `in`: the building it was then a part of, so its body is on the picture.
 * capela-do-tesoureiro: the left apse of São Domingos (SIPA 5683) on the side of Rua João de Ruão (Campos and Murtinho 2015, notes 3-5) till October 1964.
 * old-santa-justa: taken down after 1710 and built over, dug up from 2016.
 */
const ELSEWHERE: Record<string, readonly { from: number; until: number; at?: readonly [number, number]; in?: string }[]> = {
  'capela-do-tesoureiro': [{ from: 1558, until: 1965, at: [-8.431029, 40.213132], in: 'sao-domingos' }],
  'old-santa-justa': [{ from: 1710, until: 2016 }],
  // taken apart in 1836, the copy put up in 1984
  'pelourinho': [{ from: 1836, until: 1984 }],
};
export const elsewhere = (id: string, year: number) => Object.hasOwn(ELSEWHERE, id) ? ELSEWHERE[id].find((it) => year >= it.from && year < it.until) : undefined;

/**
 * What is named from afar: the great buildings one finds one's way by, the most telling first. In a line: the same place in other years.
 * All else has its plate only when one is near (app/_viewer/markerLayout.ts), or the picture is strewn with them.
 */
const LANDMARKS: readonly (readonly string[])[] = [
  ['university-tower', 'manuel-palace', 'royal-palace', 'royal-palace-first', 'alcacova'],
  ['se-velha'],
  ['santa-cruz', 'santa-cruz-first'],
  ['castle-keep'],
  ['santa-clara-velha'],
  ['santa-clara-nova'],
  ['se-nova', 'se-nova-nave'],
  ['botanic-garden', 'botanic-garden-first'],
  ['quinta-das-lagrimas', 'quinta-das-lagrimas-old', 'quinta-das-lagrimas-farm'],
  ['santo-antonio-dos-olivais', 'olivais-church-old', 'olivais-chapel', 'olivais-chapel-first'],
  ['city-stadium'],
  ['celas', 'celas-first'],
  ['sao-francisco', 'sao-francisco-ponte'],
  ['arch-of-honour'],
  ['sao-tiago'],
  ['forum', 'forum-late', 'forum-ruin'],
  ['mosque'],
  ['roman-theatre', 'theatre-late'],
  ['roman-amphitheatre', 'arena-late'],
  ['roman-baths', 'banhos'],
  ['domus-court', 'domus-late'],
  ['tombs', 'church-late'],
  ['roman-arch', 'roman-arch-ruin'],
  ['synagogue'],
];
/** so many of them in a year */
export const MOST_LANDMARKS = 10;
/** Which of the names of a year are written out from afar. */
export function landmarksOf(ids: Iterable<string>): Set<string> {
  const there = new Set(ids);
  return new Set(LANDMARKS.map((same) => same.find((id) => there.has(id))).filter((id) => id !== undefined).slice(0, MOST_LANDMARKS));
}

/** The year in which a place is told of that came and went between two years of the map: the next one. Of a place that stood in any of them: none. */
export function shownAfter({ from, to }: { from: number; to?: number }, years: readonly { year: number }[] = YEARS): number | undefined {
  if (to === undefined || years.some(({ year }) => year >= from && year < to)) return undefined;
  const later = years.map(({ year }) => year).filter((year) => year >= to);
  return later.length ? Math.min(...later) : undefined;
}

/** Whose card opens at a building in a year. A card tells of its own years only: what stood on the spot before or after it (a Roman house under a college) has words of its own. */
export function cardOf(list: CardList, v: { id: string; site?: string }, year: number): string | undefined {
  const id = list.of[v.id] ?? (v.site ? list.of[v.site] : undefined), its = id === undefined ? undefined : list.places?.[id];
  // (a place between two years of the map opens at its own mark, not at what was built on its spot)
  return its && (year < its.from || year >= (its.to ?? Infinity)) && !(v.id === id && year === shownAfter(its)) ? undefined : id;
}

/** `words`: what is told of single buildings (placeTexts.ts); one that has them, but neither a sign nor a card in this year, gets a mark too. */
export function marksOf(volumes: readonly Volume[], signed: ReadonlySet<string>, list: CardList, year: number, words: Readonly<Record<string, { name: import('../../src/i18n/languages.ts').Localized }>> = {}): Mark[] {
  const card = (v: { id: string; site?: string }) => cardOf(list, v, year), places = list.places ?? {};
  const told = new Set(volumes.filter((v) => signed.has(v.id)).map(card)), tallest = new Map<string, Volume>();
  for (const v of volumes) {
    const id = card(v), was = id && tallest.get(id);
    if (id && !told.has(id) && (!was || v.top > was.top)) tallest.set(id, v);
  }
  const out: Mark[] = [];
  for (const [id, { name: now, at, sure, from, to }] of Object.entries(places)) {
    // Aliases such as botanic-garden already open the canonical garden card.
    if ((list.of[id] && list.of[id] !== id) || told.has(id) || signed.has(id)) continue;
    // As it was called in the year that is shown, not by a later street, tenant or use
    const v = tallest.get(id), name = nameThen(id, year) ?? now, then = elsewhere(id, year), bygone = to !== undefined && year === shownAfter({ from, to }) ? { from, to } : undefined;
    if (v) out.push({ id, name, approximate: !sure, needsModel: false, at: v.at, trust: v.trust, source: v.source, top: v.top + 3, base: v.base, wide: v.wide, front: v.front });
    else if ((bygone || (year >= from && year < (to ?? Infinity))) && !(then && !then.at)) out.push({ id, name, approximate: !sure, ...(bygone && { bygone }), needsModel: !bygone && !houseModelled(id, year) && !(then?.in && volumes.some((it) => it.site === then.in)), at: [...(then?.at ?? at)], trust: sure ? 'known' : 'guess', source: '', up: 9, wide: 50 });
  }
  for (const v of volumes) if (!signed.has(v.id) && !card(v) && Object.hasOwn(words, v.id))
    out.push({ id: v.id, name: nameThen(v.id, year) ?? words[v.id].name, approximate: false, needsModel: false, at: v.at, trust: v.trust, source: v.source, top: v.top + 3, base: v.base, wide: v.wide, front: v.front });
  return out;
}
