import { Flight, isThere, type Goal } from '../../lib/Flight';
import { PLACES_TEXT } from '#city-texts';
import type { FreeEye } from '../../lib/FreeEye';
import type { Passage } from '../../lib/passage/Passage';
import { FADE_MS } from './controls';
import type { Named } from './names';
import type { useStories } from './useStories';

type Selection = {
  eye: FreeEye;
  years: Passage;
  ui: HTMLElement;
  names: () => Named[];
  year: () => number;
  show: ReturnType<typeof useStories>['show'];
};

/** Resolve markers on the visible side of a transition and open the story during the flight. */
export function placeSelection({ eye, years, ui, names, year, show }: Selection) {
  let pending: { place: Named; after: number } | null = null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  /** To a place one has touched: over the roofs and down before it; it stays where it is if one stands before it already. */
  const flyTo = (it: Named) => {
    const map = years.visibleMap,
      land = it.base ?? map.groundAt(it.at, null);
    if (eye.altitude == null || land == null) return;
    const body = map.volumes.find((v) => v.id === it.id),
      goal: Goal = {
        at: it.at,
        base: land,
        top: body?.top ?? it.top ?? land + (it.up ?? 10),
        wide: it.wide ?? 40,
        front: it.front,
      };
    const from = { at: eye.at, altitude: eye.altitude, heading: eye.heading, tilt: eye.tilt };
    if (isThere(from, goal, map)) return;
    eye.flight = new Flight(from, goal, map);
    if (calm.matches) eye.glide(eye.flight.seconds);
  };

  const story = (it: Named) =>
    show(it.id, it.site, year(), it.name && !Object.hasOwn(PLACES_TEXT, it.id) ? undefined : it);
  const currentName = (id: string) => {
    const match = names().find((p) => p.id === id);
    return years.visibleMap === years.front ? match : (match?.then ?? match);
  };
  const open = (id: string) => {
    const it = currentName(id);
    if (!it) return;
    flyTo(it);
    if (!eye.flight || calm.matches) return story(it);
    ui.inert = true;
    pending = { place: it, after: performance.now() + FADE_MS };
  };

  return {
    open,
    pick: (id: string, site?: string) => show(id, site, year(), currentName(id)),
    cancel() {
      pending = null;
    },
    step(now: number) {
      if (ui.inert && !eye.flight) ui.inert = false;
      if (pending && (!eye.flight || now >= pending.after)) {
        story(pending.place);
        pending = null;
      }
    },
  };
}
