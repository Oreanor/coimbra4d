import type { LngLat } from '../../src/world3d/mercator.ts';
import { lngFrom01, latFrom01 } from '../../src/world3d/map/camera.ts';
import { EYE, type cameraFor } from '../FreeEye.ts';
import type { Pose } from '../Flight.ts';
import { SNAPSHOTS } from '../snapshots.ts';
import type { TownMap } from '../TownMap.ts';
import type { HouseLayer } from '../town/trust.ts';
import { Patience } from './patience.ts';
import { Ripple } from './Ripple.ts';
import { AGE, WAVE, freshAt, stirFrom, swayAt } from './water.ts';
import { Wishes, nextToKeep } from './wishes.ts';

// From year to year without a break. The town that is shown stays, and can be walked in, while the next one is made ready beside it on the same
// graphics card's context (PlaceMap `beside`); from the moment it is asked for the picture sways lightly like a reflection in water that was nudged, and when it is there the old year fades into the new under it (water.ts, Ripple.ts).
// While nobody flies about, the next year the way one goes is made ready before anybody asks, and kept (`kept`): to go there takes no waiting.
// No more than KEPT of them: a town with its land takes a gigabyte and more, and all nine at once stopped the machine.

type View = ReturnType<typeof cameraFor>['view'];
type Making = { year: number; /** none until the next picture: making one takes long, and the wish may change */ map: TownMap | null; since: number; patience: Patience; drawn: number; turn: number; /** what is done of the last things before the wave */ stage: number; ready: (() => boolean) | null;
  linkCheck?: number; linkWait?: number;
  /** nobody has asked for it yet */ early: boolean; /** all of it has been there */ all: boolean };
type Wave = { map: TownMap; from: number; to: number; /** 0 … 1 of its way */ share: number; last: number; told: boolean; /** how each of the two was last seen */ seen: number; oldHeight?: number; newHeight?: number; next: 0 | 1; plain: boolean; /** the eye's height over the sea in each of the two years */ stands: [number, number | null]; /** the water swayed already: for so long, s, and so much */ after: [number, number] };
/** The water sways while a year is waited for; `calm`: since when it comes to rest, for that year is not wanted any more, or does not come. */
type Sway = { since: number; calm: number | null };
type Kept = { map: TownMap; /** from where all of it was last made ready */ seen: number; drawn: number };

/** the sign that a year is being made ready is there first, ms: and who leafs through the years sets none of them about */
const SHOWN = 300;
/** what is near the eye is waited for no longer than this, ms */
const NEAR = 6000;
const LINK_TIMEOUT_MS = 15_000;
/** ms from one small picture of what is made ready to the next: it takes the card that long to know new things of it */
const EVERY = 90;
/** the share of its points a picture of two years has while the eye moves (at rest only one of the two is drawn anew at a time) */
const TWICE = 0.72;
/** the panels change when so much of the new year is seen */
const TELL = 0.5;
/** a plain dissolve, s */
const PLAIN = 0.7;
/** so many years beside the one that is shown are kept: each takes the machine about as much memory as the page itself, and one is needed for the change anyway */
export const KEPT = 1;
/** the eye has rested so long before a year nobody asked for is worked at, ms */
const RESTED = 700;

export type Told = {
  /** a year is being made ready, or nothing is; one did not come */
  wished: (making: number | null, failed: number | null) => void;
  /** all of a year is there and the wave will come soon: its names can be hung already, not to be seen yet (`passed`); or it comes no more */
  coming: (year: number, map: TownMap | null) => void;
  /** time for the page to speak of the new year */
  year: (year: number) => void;
  /** … and it is over */
  ended: (year: number) => void;
};

export class Passage {
  /** the year the page shows, or showed until the wave came */
  front: TownMap;
  readonly wishes: Wishes<number>;
  /** for a script: the wave stands still at this share of its way */
  hold: number | null = null;
  private making: Making | null = null;
  private wave: Wave | null = null;
  private ripple: Ripple | null = null;
  private ripples: (() => boolean) | null = null;
  private sway: Sway | null = null;
  private gone: { year: number; map: TownMap; since: number } | null = null;
  private view: View | null = null;
  private seen = 0;
  private rested = 0;
  private over = false;
  private skipped = 0;
  /** years that are all there beside the one that is shown */
  private readonly kept = new Map<number, Kept>();
  /** those that did not come: only who asks for one has it tried again */
  private readonly missing = new Set<number>();
  /** which way the years were last gone through */
  private way: 1 | -1 = 1;

  constructor(private readonly make: (year: number, beside?: TownMap) => TownMap, year: number, private readonly tell: Told, private readonly preload = true) {
    this.front = make(year);
    this.wishes = new Wishes(year, { make: (y) => this.begin(y), drop: (y) => this.drop(y), run: (y) => this.run(y) });
  }

  ask(year: number) { this.wishes.ask(year); this.say(); }
  private say() { this.tell.wished(this.wishes.making ?? this.wishes.next, this.wishes.failed); }
  /** the years that are there at once */
  get atHand() { return [...this.kept.keys()]; }
  get preparing() { return !!(this.making || this.wave); }
  /** The legend and house picking change with the year label, halfway through the wave. */
  get visibleMap() { return this.wave && this.passed() >= TELL ? this.wave.map : this.front; }

  // ---- what the eye needs of a map ----

  /** The ground: while the wave goes over the eye it comes softly from the old one to the new. */
  floorAt(at: LngLat, from: number | null) {
    const { wave } = this;
    if (!wave) return this.front.floorAt(at, from);
    const [old, fresh] = this.floors(wave, at), k = this.passed();
    return old == null || fresh == null ? old ?? fresh : old + (fresh - old) * k;
  }
  /** the ground there in both years, each as one finds it who stands in it */
  private floors({ map, stands }: Wave, at: LngLat) { return [this.front.floorAt(at, stands[0]), map.floorAt(at, stands[1])] as const; }
  setNear(metres: number) { this.front.setNear(metres); (this.wave ?? this.making)?.map?.setNear(metres); }
  /** Whether there is a house or a wall there: of the year one sees, never of one that is only made ready. */
  blocked(at: LngLat, altitude: number) { return (this.wave && this.passed() >= 0.5 ? this.wave.map : this.front).blocked(at, altitude); }
  verticalStop(at: LngLat, from: number, to: number) {
    return (this.wave && this.passed() >= 0.5 ? this.wave.map : this.front).verticalStop(at, from, to);
  }
  /** Follow the same year as the walk, even with other years preloaded beside it. */
  fountainFlows() {
    return (this.wave && this.passed() >= 0.5 ? this.wave.map : this.front).town?.fountainFlows() ?? [];
  }
  /** The roof over this place. Where the new year has a house, one comes softly up to it. */
  topAt(at: LngLat) {
    const { wave } = this, old = this.front.topAt(at);
    if (!wave) return old;
    const fresh = wave.map.topAt(at);
    if (old == null && fresh == null) return null;
    const [below, under] = this.floors(wave, at), a = old ?? below, b = fresh ?? under;
    return a == null || b == null ? a ?? b : a + (b - a) * this.passed();
  }
  jumpTo(view: View, landing?: Pose) {
    if (this.over) return;
    const previous = this.view, now = performance.now(), { pictures } = this.front;
    if (!previous || previous.bearing !== view.bearing || previous.pitch !== view.pitch ||
        previous.zoom !== view.zoom || previous.elevation !== view.elevation ||
        previous.center?.[0] !== view.center?.[0] || previous.center?.[1] !== view.center?.[1]) {
      this.seen++; this.rested = now;
    }
    this.view = view;
    if (this.leaving.length) this.clear();
    if (this.wave) { this.flow(this.wave, view); return; }
    if (this.sway || this.making && !this.making.early && !this.gone && this.nudge(now)) { this.swing(this.sway!, view, now); return; }
    this.front.jumpTo(view, landing);
    // (between the pictures, and all the same where there is nothing between them)
    if (this.front.pictures !== pictures && (!this.making || this.making.early) && ++this.skipped < 4) return;
    this.skipped = 0;
    // (not before the new one has drawn on the page: it takes over the shaders it needs for that)
    if (this.gone) { if (this.front.pictures > this.gone.since + 2) { this.keep(this.gone.year, this.gone.map, -1); this.gone = null; } return; }
    if (this.making && !this.making.early) this.step(this.making, view);
    else if (now - this.rested > RESTED) this.foresee(view, now);
    else this.front.sparing = false;
  }
  private get all() { return [this.front, this.gone?.map, (this.wave ?? this.making)?.map, ...[...this.kept.values()].map((it) => it.map)]; }
  setHour(hour: number) { for (const map of this.all) map?.setHour(hour); }
  /** New maps also receive this layer when they are created in Timeline. */
  showHouses(layer: HouseLayer) { for (const map of this.all) map?.showHouses(layer); }

  // ---- the years beside this one ----

  /** While the eye rests: the years next to the one that is shown, one at a time, and what is near the eye in those that are there. */
  private foresee(view: View, now: number) {
    if (this.leaving.length) return;
    if (!this.preload) { this.front.sparing = false; return; }
    if (!this.front.usable) return;
    if (!this.ripples) {
      try { this.water(); }
      catch (error) {
        // Do not throw on every idle tick. A requested transition will catch
        // the failure, clear this probe and allow a fresh attempt.
        this.ripples = () => { throw error; };
      }
      return;
    }
    if (this.making) { this.front.sparing = true; this.step(this.making, view); return; }
    const year = nextToKeep(this.wishes.shown, this.way, SNAPSHOTS.length, KEPT, (y) => this.kept.has(y) || this.missing.has(y));
    if (year != null) { this.making = this.start(year, true); return; }
    this.front.sparing = false;
    // (a kept town has what was near the eye when it was last looked at)
    for (const it of this.kept.values()) if (it.seen !== this.seen || !it.map.whole) {
      if (now - it.drawn < EVERY) return;
      it.drawn = now; it.seen = this.seen;
      it.map.drawAside(view, null, 0.1); this.front.asBefore();
      return;
    }
  }
  private keep(year: number, map: TownMap, seen: number) {
    map.putAway();
    this.kept.set(year, { map, seen, drawn: 0 });
    this.room();
  }
  /** Those farthest from the year that is shown, or wished for, make room. */
  private room(least = 0) {
    const middle = this.wishes.passing ?? this.wishes.making ?? this.wishes.shown, far = (y: number) => Math.abs(y - middle) - (Math.sign(y - middle) === this.way ? 0.5 : 0);
    while (this.kept.size > KEPT - least) { const year = [...this.kept.keys()].sort((a, b) => far(b) - far(a))[0]; this.scrap(this.kept.get(year)!.map); this.kept.delete(year); }
  }
  /** the years that make room: a few tiles of them go between two pictures, then the rest */
  private readonly leaving: TownMap[] = [];
  private scrap(map: TownMap) { map.putAway(); map.stopLoading(); this.leaving.push(map); }
  /** True while one is still going. */
  private clear() {
    const [map] = this.leaving; if (!map) return false;
    if (map.thin(6)) { this.leaving.shift(); map.remove(true); }
    this.front.asBefore();
    return true;
  }

  // ---- the water sways while one waits ----

  private water() { this.ripple ??= new Ripple(); return this.ripples ??= this.ripple.shaders(this.front.gl); }
  /** A year is asked for: from now on the picture goes through the water. False while that cannot be done yet, or is not wanted. */
  private nudge(now: number) {
    try {
      if (!this.water()() || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      this.ripple!.fit(this.front.gl);
    } catch (error) {
      this.ripples = null;
      this.miss(this.making!, error);
      return false;
    }
    this.front.leads = true;
    this.front.setAside();
    this.sway = { since: now, calm: null };
    return true;
  }
  private swung({ since, calm }: Sway, now: number) { return swayAt((now - since) / 1000, calm == null ? 0 : (now - calm) / 1000); }
  private swing(sway: Sway, view: View, now: number) {
    const { front, ripple } = this;
    const due = front.turnFor(view);
    if (due) {
      front.drawAside(view, ripple!.old, front.sharpness);
      ripple!.draw(front.gl, (now - sway.since) / 1000, AGE, this.swung(sway, now), 0);
      front.given();
      if (sway.calm != null && this.swung(sway, now) <= 0) { this.sway = null; front.leads = false; front.takePage(); ripple!.rest(); return; }
    }
    // A requested year gets an upload step even on a slow display where
    // every tick has to draw the ripple. Speculative work stays throttled.
    if (this.making && !this.making.early) this.step(this.making, view);
  }

  // ---- making it ready ----

  private start(year: number, early: boolean): Making { return { year, map: null, since: performance.now(), patience: new Patience(), drawn: 0, turn: 0, stage: 0, ready: null, early, all: false }; }
  private begin(year: number) {
    this.missing.delete(year);
    this.way = year < this.wishes.shown ? -1 : 1;
    const { making } = this;
    if (this.sway) this.sway.calm = null;
    // it is on its way already
    if (making?.year === year) { making.early = false; making.stage = 0; this.front.sparing = true; return; }
    if (making?.map) this.scrap(making.map);
    this.making = this.start(year, false);
  }
  private drop(year: number) {
    const { making } = this;
    if (making?.year !== year) return;
    this.making = null;
    if (!making.early && making.stage) this.tell.coming(year, null);
    // (what is all there is kept for another time)
    if (making.map) if (!this.missing.has(year) && making.all) this.keep(year, making.map, -1); else this.scrap(making.map);
    if (this.sway) this.sway.calm ??= performance.now(); else this.ripple?.rest();
    this.front.sparing = false;
  }
  private miss(it: Making, why: unknown) {
    console.warn('[passage]', SNAPSHOTS[it.year].year, why);
    this.missing.add(it.year);
    if (it.early) this.drop(it.year); else { this.wishes.fail(it.year); this.say(); }
  }

  private step(it: Making, view: View) {
    const now = performance.now();
    if (!it.map) {
      if (this.leaving.length) return;
      const there = this.kept.get(it.year);
      if (there) { this.kept.delete(it.year); it.map = there.map; it.all = true; this.front.sparing = true; return; }
      if (now - it.since < SHOWN) return;
      // (room first, and the new one with the next picture)
      if (this.kept.size >= KEPT) { this.room(1); return; }
      try { it.map = this.make(it.year, this.front); this.front.asBefore(); this.front.sparing = true; } catch (error) { this.miss(it, error); }
      return;
    }
    const { map } = it;
    let share = 0;
    try { share = map.placeShare(); } catch (error) { this.miss(it, error); return; }
    if (map.farError || map.townError || it.patience.over(share, now, map.loadSteps, map.building)) { this.miss(it, map.farError ?? map.townError ?? 'it comes no further'); return; }
    it.all ||= share >= 1;
    const here = share >= 1 && (map.whole || (it.turn ||= now) < now - NEAR);
    if (performance.now() - now > 5) return;
    // The first small offscreen picture establishes the render targets. Link
    // the transition shaders while geometry and shadows are still arriving.
    // The coming-year labels must wait until the scene really is ready.
    if (!it.ready && (here || it.drawn && (map.town || share > 0.6))) {
      try {
        const own = this.water(), its = map.shadersInto(this.ripple!.fresh);
        it.ready = () => own() && its();
      } catch (error) {
        this.ripples = null;
        this.miss(it, error);
        return;
      }
    }
    if (!here) {
      if (now - it.drawn > (it.early ? EVERY : EVERY / 2)) {
        map.drawAside(view, null, 0.1);
        it.drawn = now;
      } else map.bringIn();
      this.front.asBefore();
      return;
    }
    const ripple = this.ripple!;
    if (!it.stage) {
      ripple.fit(map.gl);
      if (!it.early) this.tell.coming(it.year, map);
      it.linkCheck = now; it.linkWait = 0;
      it.stage = 1;
    }
    if (it.stage === 1) {
      // share=1 stops the data watchdog. Bound linking separately, counting
      // only active polls, not a long sleep in a background tab.
      let linked;
      try { linked = it.ready!(); }
      catch (error) { this.ripples = null; this.miss(it, error); return; }
      if (!linked) {
        it.linkWait = (it.linkWait ?? 0) + Math.min(250, now - (it.linkCheck ?? now));
        it.linkCheck = now;
        if (it.linkWait >= LINK_TIMEOUT_MS) {
          this.ripples = null;
          this.miss(it, 'Transition shaders did not finish linking');
        }
        return;
      }
      if (it.early) { this.making = null; ripple.rest(); this.keep(it.year, map, this.seen); this.front.sparing = false; return; }
      it.stage = 2;
    }
    // One warm-up draw per frame. Don't spend another four frames between
    // each draw once the background work is complete.
    if (it.stage < 4) { map.drawAside(view, ripple.fresh, it.stage === 2 ? 0.1 : this.front.sharpness * TWICE); this.front.asBefore(); it.stage++; return; }
    this.wishes.ready(it.year); this.say();
  }

  // ---- the wave ----

  private run(year: number) {
    const { making, front, ripple } = this;
    if (!making?.map || !ripple) return;
    this.making = null;
    const map = making.map, plain = matchMedia('(prefers-reduced-motion: reduce)').matches, from = this.wishes.shown, eye = this.eyeAt();
    const now = performance.now(), { sway } = this, after: Wave['after'] = sway ? [(now - sway.since) / 1000, this.swung(sway, now)] : [0, 0];
    front.sparing = false;
    if (!sway) { front.leads = true; front.setAside(); }
    this.sway = null;
    this.wave = { map, from, to: year, share: 0, last: now, told: false, seen: -1, next: 1, plain, stands: [eye.altitude, null], after };
  }

  private eyeAt() {
    const { cameraMercator: at } = this.front.camera, lngLat: LngLat = [lngFrom01(at.x), latFrom01(at.y)];
    return { at: lngLat, altitude: this.front.camera.cameraAltitude() };
  }
  /** How much of the new year there is, 0 … 1. */
  passed() {
    const { wave } = this;
    return !wave ? 0 : wave.plain ? wave.share : freshAt(wave.share);
  }
  /** for the script that looks */
  get running() { const { wave } = this; return wave && { ...wave, map: undefined, stir: stirFrom(wave.share, wave.after[1]), fresh: this.passed() }; }

  private flow(wave: Wave, view: View) {
    const { front, ripple } = this, now = performance.now();
    if (!front.turnFor(view)) return;
    // each year is seen from its own ground, or over its own roof, or the eye would sink under the old street where the new one lies lower
    const eye = this.eyeAt(), least = this.floors(wave, eye.at).map((floor, i) => Math.max(floor ?? -Infinity, (i ? wave.map : front).topAt(eye.at) ?? -Infinity));
    // (a picture that comes late does not make the wave leap)
    if (this.hold != null) { wave.share = this.hold; wave.last = now; } else {
      wave.share = Math.min(1, wave.share + Math.min(0.06, Math.max(0, now - wave.last) / 1000) / (wave.plain ? PLAIN : WAVE)); wave.last = now;
    }
    if (!wave.told && this.passed() >= TELL) { wave.told = true; this.tell.year(wave.to); }
    const ups = least.map((ground) => Math.max(0, ground + EYE - eye.altitude));
    wave.stands = [eye.altitude + ups[0], eye.altitude + ups[1]];
    const views = ups.map((metres) => ({ ...view, elevation: view.elevation + metres }));
    // both are drawn while the eye moves; while it rests one of the two, in turn, as sharp as ever; and none that is not to be seen yet, or no more
    const still = this.seen === wave.seen && front.atRest && views[0].elevation === wave.oldHeight && views[1].elevation === wave.newHeight;
    const part = this.passed(), one = part <= 0 || part >= 1, sharp = front.sharpness * (still || one ? 1 : TWICE);
    wave.seen = this.seen; wave.oldHeight = views[0].elevation; wave.newHeight = views[1].elevation;
    if (part < 1 && (one || !still || wave.next === 0)) front.drawAside(views[0], ripple!.old, sharp);
    if (part > 0 && (one || !still || wave.next === 1)) wave.map.drawAside(views[1], ripple!.fresh, sharp);
    wave.next = wave.next ? 0 : 1;
    const [waited, sway] = wave.after, seconds = wave.share * WAVE;
    ripple!.draw(front.gl, waited + seconds, sway ? AGE + seconds : seconds, wave.plain ? 0 : stirFrom(wave.share, sway), part);
    front.given();
    front.look(view); // (the names are hung by it)
    if (wave.share >= 1 && this.hold == null) this.end(wave);
  }

  private end(wave: Wave) {
    const { front } = this;
    this.wave = null;
    wave.map.takePage(front);
    this.front = wave.map;
    // (it is put away in a moment of its own)
    this.gone = { year: wave.from, map: front, since: this.front.pictures };
    this.ripple?.rest();
    if (!wave.told) this.tell.year(wave.to);
    this.tell.ended(wave.to);
    this.wishes.passed();
    this.say();
  }

  remove() {
    this.over = true;
    for (const map of this.leaving.splice(0)) map.remove(true);
    this.ripple?.dispose();
    for (const map of [this.gone?.map, (this.wave ?? this.making)?.map, ...[...this.kept.values()].map((it) => it.map)]) map?.remove(true);
    this.kept.clear();
    this.front.remove();
  }
}
