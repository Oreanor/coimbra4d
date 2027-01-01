import type { LngLat } from '@/world3d/mercator';
import { PLACES } from '../../cities/active';
import type { Trust } from '../../cities/places';
import { project } from '../../cities/project';
import { SNAPSHOTS } from '../../lib/snapshots';
import type { TownMap, Sign } from '../../lib/TownMap';
import { cardOf, landmarksOf, marksOf, type CardList } from '../../lib/town/markers';
import { givesWay, nameThen, riverTrust } from '../../lib/town/namesThen';
import { PLACES_TEXT } from '#city-texts';

/** A name over a place: a building's, `top` over the sea, or one that stands without a town, `up` over the ground. */
export type Named = {
  id: string;
  site?: string;
  at: LngLat;
  trust: Trust;
  top?: number;
  up?: number;
  source: { text: string; url?: string };
  /** it has no name of its own on the picture, only a story: a mark, and this is what it is called */
  name?: import('../../src/i18n/languages.ts').Localized;
  approximate?: boolean;
  needsModel?: boolean;
  /** it came and went before the year that is shown: its first year and its last */
  bygone?: import('../../lib/town/markers').Bygone;
  /** no landmark: its plate is there only when one is near */
  near?: boolean;
  /** what it was called in the year that is shown, where that is not what it is called today */
  called?: import('../../src/i18n/languages.ts').Localized;
  /** the building under it, for whoever flies there */
  base?: number;
  wide?: number;
  front?: number;
  /** while the wave runs: it is not there in the year to come; it was not there before; or it is there in both, and then so */
  gone?: boolean;
  fresh?: boolean;
  then?: Named;
};
const named = (sign: Sign): Named => ({ ...sign, source: { text: sign.source } });
const RIVER_NAME = PLACES.filter((p) => p.id === 'mondego');
export const namesOf = (map: TownMap, year: number, list: CardList): Named[] => {
  if (project) return project.periods[SNAPSHOTS[year].id].places;
  const bodies = new Map(map.volumes.map((v) => [v.id, v])),
    signed = new Set(map.signs.map((s) => s.id));
  const then = SNAPSHOTS[year].year;
  const signs = map.signs
    .filter((sign) => !givesWay(sign.id, signed))
    .map((sign) => {
      const v = bodies.get(sign.id);
      return {
        ...named(sign),
        approximate: list.places?.[cardOf(list, sign, then) ?? '']?.sure === false,
        called: nameThen(sign.id, then),
        base: v?.base,
        wide: v?.wide,
        front: v?.front,
      };
    });
  const marks = marksOf(map.volumes, signed, list, then, PLACES_TEXT).map((it) => ({
    ...it,
    source: { text: it.source },
  }));
  const buildings: Named[] = [...signs, ...marks],
    landmarks = landmarksOf(buildings.map((it) => it.id));
  return [
    ...buildings.map((it) => (landmarks.has(it.id) ? it : { ...it, near: true })),
    ...(map.signs.length ? RIVER_NAME : year ? [] : PLACES).map((it) =>
      it.id === 'mondego' ? { ...it, trust: riverTrust(then) } : it,
    ),
  ];
};

export function transitionNames(shown: Named[], upcoming: Named[] | null): Named[] {
  const now = shown.filter((it) => !it.fresh);
  if (!upcoming) return now.map((it) => ({ ...it, gone: undefined, then: undefined }));
  const next = new Map(upcoming.map((it) => [it.id, it]));
  const old = new Set(now.map((it) => it.id));
  return [
    ...now.map((it) => ({ ...it, gone: !next.has(it.id), then: next.get(it.id) })),
    ...upcoming.filter((it) => !old.has(it.id)).map((it) => ({ ...it, fresh: true })),
  ];
}
