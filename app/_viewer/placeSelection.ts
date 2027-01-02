import { CITY_ORIGIN } from '../../cities/active';
import { Flight, isThere, turnedBy, type Goal, type Pose } from '../../lib/Flight';
import { PLACES_TEXT } from '#city-texts';
import { metresFrom, moved, type FreeEye } from '../../lib/FreeEye';
import type { Passage } from '../../lib/passage/Passage';
import { inReach, keptIn } from '../../lib/reach';
import type { Touched } from '../../lib/TownMap';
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
  drop: () => void;
};

/** how far off one stops before a place on the ground, m: half the way to it, but not nearer and no farther */
const BESIDE = [10, 18] as const;
/** one has not moved since one was set down there, m */
const STILL = 3;

/** Resolve what was touched on the visible side of a transition and open its story during the flight. */
export function placeSelection({ eye, years, ui, names, year, show, drop }: Selection) {
  let pending: { story: () => void; after: number } | null = null;
  /** what one has touched last, and where that has set one down */
  let last: { it: unknown; at: Pose } | null = null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stance = (): Pose | null =>
    eye.altitude == null
      ? null
      : { at: eye.at, altitude: eye.altitude, heading: eye.heading, tilt: eye.tilt };

  // The chosen building and the spot we stop at can lie in different squares.
  // Keep the request on the visible year only, for the lifetime of this flight.
  let loading: { flight: Flight; goal: Goal; town: typeof years.visibleMap.town } | null = null;
  const followFlight = (goal?: Goal) => {
    if (!loading && !goal) return;
    const flight = eye.flight,
      town = flight && years.visibleMap.town;
    if (loading && loading.flight === flight) {
      if (loading.town === town) return;
      goal = loading.goal;
    }
    loading?.town?.anticipate();
    loading = flight && goal ? { flight, goal, town } : null;
    if (loading) town?.anticipate(loading.goal.at, loading.flight.to.at);
  };

  /**
   * To a place one has touched: over the roofs and down before it. What one stands before already is shown from another side:
   * the second time it is touched, or at once if it has nothing to tell.
   */
  const flyTo = (it: unknown, goal: Goal, story?: () => void) => {
    const from = stance(),
      map = years.visibleMap;
    if (!from) return story?.();
    const again = last?.it === it,
      [east, north] = again ? metresFrom(eye.at, last!.at.at) : [Infinity, 0],
      still = Math.hypot(east, north, from.altitude - (last?.at.altitude ?? 0)) < STILL;
    if (goal.off != null || !(still || isThere(from, goal, map))) eye.flight = new Flight(from, goal, map);
    else if (again || !story) eye.flight = new Flight(from, goal, map, turnedBy(from, goal, map));
    followFlight(goal);
    last = { it, at: eye.flight?.to ?? from };
    if (eye.flight && calm.matches) eye.glide(eye.flight.seconds);
    if (!story) drop();
    if (!eye.flight || calm.matches) return story?.();
    ui.inert = true;
    pending = story ? { story, after: performance.now() + FADE_MS } : null;
  };
  const goalOf = (it: Named): Goal | null => {
    const map = years.visibleMap,
      base = it.base ?? map.groundAt(it.at, null),
      body = map.volumes.find((v) => v.id === it.id);
    return base == null
      ? null
      : {
          at: it.at,
          base,
          top: body?.top ?? it.top ?? base + (it.up ?? 10),
          wide: it.wide ?? 40,
          front: it.front,
        };
  };

  const currentName = (id: string) => {
    const match = names().find((p) => p.id === id);
    return years.visibleMap === years.front ? match : (match?.then ?? match);
  };
  const storyOf = (it: Named) => () =>
    show(it.id, it.site, year(), it.name && !Object.hasOwn(PLACES_TEXT, it.id) ? undefined : it);
  /** A house that a card tells of has no name of its own on the map: it is the one right under the mark. */
  const toldOf = ({ at, wide }: Touched) => {
    let found: Named | undefined,
      least = wide / 2;
    for (const { id, base, approximate } of names()) {
      const it = base == null && !approximate ? currentName(id) : undefined;
      if (!it?.name) continue;
      const off = Math.hypot(...metresFrom(it.at, at));
      if (off < least) [found, least] = [it, off];
    }
    return found;
  };
  /** The plate of a place. */
  const open = (id: string) => {
    const it = currentName(id);
    if (!it) return;
    const goal = goalOf(it);
    if (goal) flyTo(id, goal, storyOf(it));
    else storyOf(it)();
  };
  /** A wing with no name of its own, of the place one has flown to last: to go round that, one may touch any of it. */
  const wingOf = ({ id, site, at, wide }: Touched) => {
    if (!id || !site || typeof last?.it !== 'string' || currentName(id)) return;
    const whole = currentName(last.it);
    // (a site may be a whole park: what stands apart in it is a place by itself)
    return whole?.site === site && Math.hypot(...metresFrom(at, whole.at)) < ((whole.wide ?? 40) + wide) / 2
      ? whole.id
      : undefined;
  };
  /** Whatever lies under the pointer: a building with its story, a house, or a place on the ground. */
  const touch = (it: Touched) => {
    const { id, site, house } = it,
      whole = wingOf(it);
    if (whole) return open(whole);
    if (id) return flyTo(id, it, () => show(id, site, year(), currentName(id)));
    if (house) {
      const told = toldOf(it);
      return told ? flyTo(told.id, it, storyOf(told)) : flyTo(house, it);
    }
    const from = stance();
    if (!from) return;
    // (the hills beyond the town are seen, but one does not go there)
    const [east, north] = metresFrom(it.at, CITY_ORIGIN),
      [x, z] = keptIn(east, -north),
      at = inReach(east, -north) ? it.at : moved(CITY_ORIGIN, x, -z),
      base = at === it.at ? it.base : (years.visibleMap.floorAt(at, null) ?? it.base),
      far = Math.hypot(...metresFrom(at, from.at), from.altitude - base);
    flyTo(null, { at, base, top: base + 2, wide: 0, off: Math.max(BESIDE[0], Math.min(BESIDE[1], far / 2)) });
  };

  return {
    open,
    touch,
    /** the place one has flown to last */
    chosen: () => (typeof last?.it === 'string' ? last.it : undefined),
    cancel() {
      pending = null;
      followFlight();
    },
    step(now: number) {
      followFlight();
      if (ui.inert && !eye.flight) ui.inert = false;
      if (pending && (!eye.flight || now >= pending.after)) {
        pending.story();
        pending = null;
      }
    },
  };
}
