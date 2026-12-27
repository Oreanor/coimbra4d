import type { Landmark } from './registry.ts';

/**
 * How the place of a landmark looked in one year of the past. `shows` are whole entries like the registry's (their
 * own anchor, frame, bounds, walls), drawn instead of the landmark, of its parts and of `hides`; today's houses under
 * their `clear` rings are gone while it is on. The ground and the roads stay today's.
 */
export type PastLook = {
  /** the landmark whose panel leads there */
  of: string;
  /** the year shown; before our era: negative */
  year: number;
  /** the look stayed the same up to this year: the panel names the whole stretch */
  until?: number;
  /** the year is known only roughly */
  about?: boolean;
  shows: Landmark[];
  /** other landmarks that did not stand then */
  hides?: string[];
  /** parts of the landmark that stand as they do today */
  keeps?: string[];
  /** a year of its town, not of its own: the landmark itself is as it is today, unless `hides` names it */
  stays?: boolean;
  /** the landmark whose line the panel reads for the year, if not its own */
  words?: string;
};

/** What today's town round an old look is drawn as: only its plants stay among the things in its streets. */
export interface OldTown {
  /**
   * How its ordinary houses are pierced (map/pastWindows): 0 as today, 1 antiquity and the early Middle Ages,
   * 2 the later Arab and Ottoman East, 3 elsewhere. Glass reached common houses about 1700, in the East later.
   */
  houses: 0 | 1 | 2 | 3;
  /** What its streets are paved with: 0 asphalt as today, 1 large flags, 2 cobbles. */
  streets: 0 | 1 | 2;
}

export function oldTown(look: PastLook | null): OldTown | null {
  if (!look) return null;
  const [lng, lat] = look.shows[0]?.anchor ?? [0, 90], east = lng > 25 && lng < 60 && lat < 42.5;
  const houses = look.year < 1200 ? 1 : look.year < (east ? 1850 : 1700) ? east ? 2 : 3 : 0;
  return { houses, streets: look.year >= 1900 ? 0 : houses === 1 || east ? 1 : 2 };
}
