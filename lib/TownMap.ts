import * as THREE from 'three';
import type { LngLat } from '../src/world3d/mercator.ts';
import { lngFrom01, latFrom01, mercatorPerMeter, mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import { FORUM, NEAR_AT, NEAR_REACH, NEAR_ZOOM } from './coimbra.ts';
import { DECK_DEPTH, deckStop, metresFrom } from './FreeEye.ts';
import { PlaceMap, type Inside, type PlaceOptions } from './PlaceMap.ts';
import type { Volume } from './town/markers.ts';
import { ageOf, aged, countAges, type HouseAge } from './town/ages.ts';
import type { Monument, Town as TownData } from './town/city.ts';
import { gardenLevel } from './town/monuments/gardenPlan.ts';
import { Solids } from './town/solids.ts';
import { Crew } from './town/crew.ts';
import { groundOn, reliefOf, type LandTile, type Relief } from './town/relief.ts';
import { GRID } from './maps/format.ts';
import type { TownView as Town } from './town/TownView.ts';
import { unpack } from './town/unpack.ts';
import type { deckOf } from './town/ways.ts';

// The land with its town on it: the houses, walls and streets of one year (public/<snapshot>/town.json.gz) come up once the land is there,
// for they stand on it.

/** ms a frame for what of the town is still to go to the graphics card (or to be made, where there are no workers): while nothing is shown yet, while the eye rests, while it moves */
const LOADING = 24, RESTING = 5, MOVING = 2;
/** … and while another year is on the page and this one is made ready beside it */
const BESIDE = 3;

const SIDE01 = 1 / 2 ** NEAR_ZOOM, TILE = 40_075_016.7 * Math.cos(FORUM[1] * Math.PI / 180) * SIDE01, HOME01 = [mercatorX01(FORUM[0]), mercatorY01(FORUM[1])] as const;
/** From metres east and south of the forum to a place on the map (as scripts/town/ground.mjs has it). */
export const toLngLat = (x: number, z: number): LngLat => [lngFrom01(HOME01[0] + x / TILE * SIDE01), latFrom01(HOME01[1] + z / TILE * SIDE01)];

/** A building with a name: where the name hangs, m over the sea. */
export type Sign = Pick<Monument, 'id' | 'trust' | 'source' | 'site'> & { at: LngLat; top: number };
/** how high a building is taken for that has no height worth the name (a court, a stair), m */
const LEAST = 4;

export class TownMap extends PlaceMap {
  town: Town | null = null;
  signs: Sign[] = [];
  /** all the buildings with a drawing of their own, those without a name too */
  volumes: Volume[] = [];
  /** why the town did not come */
  townError: unknown = null;
  private data: TownData | null = null;
  /** how many houses of each epoch (ages.ts); null: the ages are not known in this year */
  ages: number[] | null = null;
  private agesShown: readonly boolean[] | null = null;
  private solids: Solids | null = null;
  private readonly quiet: boolean;
  /** the ground between the houses is known */
  private charted = false;
  override get loadSteps() { return super.loadSteps + Number(!!this.data) + Number(this.charted); }
  override get building() {
    return super.building || !!(this.crew && ((!this.charted && this.data) || this.crew.hands.some(hand => hand.busy)));
  }
  private Town: typeof Town | null = null;
  /** who builds it */
  private crew: Crew | null = null;
  private savedGround: Relief | null = null;
  private deckOf: typeof deckOf | null = null;
  /** the roadways of the bridges, for whoever goes over them */
  private decks: ((x: number, z: number) => number | null)[] = [];
  private bridges: typeof this.decks = [];
  private readonly wantsTown: boolean;
  private readonly matrix = new THREE.Matrix4();
  private over = false;
  private last = 0;
  private readonly was = new THREE.Matrix4();

  constructor(options: PlaceOptions & { town?: string }) {
    const { town, ...rest } = options;
    super(rest);
    this.wantsTown = !!town;
    this.quiet = !!rest.beside;
    const { world } = this, inside = this as unknown as Inside;
    world.options.grid = GRID[rest.level ?? 'medium'];
    const origin = world.setOrigin.bind(world), follow = (x01: number, y01: number, metres: number) => {
      const scale = metres * SIDE01 / TILE;
      this.matrix.makeScale(scale, 1, scale).setPosition((HOME01[0] - x01) * metres, 0, (HOME01[1] - y01) * metres);
      this.town?.place(this.matrix);
    };
    world.setOrigin = (x01, y01, metres) => { origin(x01, y01, metres); follow(x01, y01, metres); };
    follow(inside.origin.x01, inside.origin.y01, 1 / mercatorPerMeter(inside.origin.lat));
    const cull = world.cullBuildings.bind(world);
    world.cullBuildings = (clip, eye, ...more) => {
      cull(clip, eye, ...more);
      if (!this.town) return;
      // (before it is shown too: what is round the eye is made first)
      // (far off, where a square takes the place of a plainer one, its shadows are nearly the same)
      if (this.town.choose(eye, this.hourNow())) this.rebuilt(this.town.fresh, 130);
      const still = this.was.equals(clip);
      this.was.copy(clip);
      if (!this.town.ready) return;
      if (this.town.due && this.town.step(still ? RESTING : MOVING)) this.rebuilt(this.town.fresh);
      if (this.town.due || this.town.flowing(clip)) this.triggerRepaint();
    };
    this.on('webglcontextlost', () => this.town?.lost());
    if (town) void this.fetchTown(town);
  }

  private async fetchTown(url: string) {
    try {
      // (the drawings of all the buildings are a good part of the page: they come by themselves)
      const file = async () => {
        const response = await fetch(url, { signal: this.leaving.signal });
        if (!response.ok) throw new Error(`town: ${response.status}`);
        const packed = new Uint8Array(await response.arrayBuffer());
        if (this.over) throw new Error('town: not wanted any more');
        // (the workers start and read it while the land still comes in)
        if (this.reader) {
          const [data, ground] = await Promise.all([unpack(packed), this.reader.ground]);
          this.savedGround = ground;
          if (!this.over && !ground) this.crew = new Crew(packed);
          return data;
        }
        this.crew = new Crew(packed);
        return unpack(packed);
      };
      const drawing = this.reader ? import('./town/TownView.ts').then(m => m.TownView) : import('./town/Town.ts').then(m => m.Town);
      const [data, drawn, ways] = await Promise.all([file(), drawing, import('./town/ways.ts')]);
      if (this.over) return;
      const middle = (m: (typeof data.monuments)[number]) => { const a = m.turn * Math.PI / 180, back = m.size[1] / 2; return toLngLat(m.at[0] - Math.sin(a) * back, m.at[1] + Math.cos(a) * back); };
      this.signs = data.monuments.filter((m) => m.sign != null).map((m) => ({ id: m.id, trust: m.trust, source: m.source, site: m.site, at: middle(m), top: m.floor + m.sign! }));
      this.volumes = data.monuments.map((m) => ({ id: m.id, site: m.site, trust: m.trust, source: m.source, at: middle(m), base: m.floor, top: m.floor + Math.max(LEAST, m.size[2]), wide: Math.max(m.size[0], m.size[1]), front: m.turn }));
      this.Town = drawn;
      this.deckOf = ways.deckOf;
      this.data = data;
      this.ages = aged(data) ? countAges(data) : null;
      this.solids = new Solids(data);
      this.triggerRepaint();
      const chart = (await this.reader?.chart) ?? await (this.crew?.yards() ?? Promise.reject(new Error('no workers'))).catch(async () => (await import('./town/yards.ts')).yardsOf(data)).catch((why) => { console.warn('[town] its yards:', why); return null; });
      if (this.over) return;
      if (chart) this.yards.lay(chart, data.year);
      this.charted = true;
      this.triggerRepaint();
    } catch (error) { if (!this.over) this.townError = error; }
  }

  /** Where one stands at a place, m over the sea: on a bridge its roadway, in the Botanical Garden its terrace, unless one is under it (`from`: where one comes from). */
  override floorAt(at: LngLat, from: number | null) {
    let land = super.floorAt(at, from);
    if (!this.decks.length && !this.solids) return land;
    const [east, north] = metresFrom(at, FORUM);
    if (this.solids) land = this.solids.raisedFloor(east, -north, land);
    for (const deck of this.decks) { const h = deck(east, -north); if (h != null && (land == null || h > land) && (from == null || from > h - DECK_DEPTH)) return h; }
    return land;
  }

  /** Whether a body at this place and height is inside a house, a building or a wall. */
  blocked(at: LngLat, altitude: number) {
    return !!this.solids?.blocked(at, altitude, this.landAt);
  }
  verticalStop(at: LngLat, from: number, to: number) {
    let stop = this.solids?.verticalStop(at, from, to, this.landAt) ?? to;
    if (!this.bridges.length) return stop;
    const [east, north] = metresFrom(at, FORUM);
    for (const deck of this.bridges) {
      const h = deck(east, -north);
      if (h != null) stop = deckStop(h, from, stop);
    }
    return stop;
  }
  private readonly landAt = (at: LngLat) => this.groundAt(at, null);
  /** The highest roof or wall over this place, or none. */
  topAt(at: LngLat) {
    return this.solids?.top(at, this.landAt) ?? null;
  }

  /** The houses in the colours of their age, those of the epochs that are `shown`; null: as they are. In a year without known ages nothing changes. */
  showAges(shown: readonly boolean[] | null) {
    this.agesShown = this.data && !this.ages ? null : shown;
    this.town?.age(this.agesShown);
    this.triggerRepaint();
  }
  /** Whether a house or a building stands between the eye and a point over the town. */
  behindHouses(eye: LngLat, altitude: number, at: LngLat, height: number) {
    if (!this.solids) return false;
    const [e, n] = metresFrom(eye, FORUM), [east, north] = metresFrom(at, FORUM);
    return this.solids.hides([e, -n, altitude], [east, -north, height]);
  }
  private rayAt(x: number, y: number) {
    type Ray = { from: LngLat; fromAlt: number; cos: number; de: number; dn: number; du: number; span: number };
    const { from, fromAlt, cos, de, dn, du, span } = (this as unknown as { screenRay(x: number, y: number): Ray }).screenRay(x, y), [east, north] = metresFrom(from, FORUM);
    return { from, fromAlt, cos, e: de / span, n: dn / span, u: du / span, east, north };
  }
  /** The years of the house under a point of the screen, if a house is what the look meets first. */
  yearsAt(x: number, y: number): HouseAge | null {
    if (!this.solids) return null;
    const { from, fromAlt, cos, e, n, u, east, north } = this.rayAt(x, y), k = 111_320;
    for (let far = 0.5; far < 3000; far += Math.max(0.4, Math.min(1.2, far * 0.01))) {
      const met = this.solids.met(east + e * far, -(north + n * far), fromAlt + u * far);
      if (met === undefined) continue;
      const short = Math.max(0, far - 6);
      return met && !this.pickGround([from[0], from[1]], fromAlt, [from[0] + e * short / (k * cos), from[1] + n * short / k], fromAlt + u * short) ? ageOf(met) : null;
    }
    return null;
  }

  /** The building under a point of the screen: the first one the look meets, if no hill lies in front of it. */
  pick(x: number, y: number): Pick<Monument, 'id' | 'site'> | null {
    const { from, fromAlt, cos, e, n, u, east, north } = this.rayAt(x, y);
    let near = 4000, found: Monument | null = null;
    for (const m of this.data?.monuments ?? []) {
      // in the building's own frame: along its front, and out of it (it lies behind its front)
      const a = m.turn * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), px = east - m.at[0], pn = north + m.at[1];
      let t0 = 0, t1 = near;
      for (const [p, d, lo, hi] of [[px * c - pn * s, e * c - n * s, -m.size[0] / 2, m.size[0] / 2], [px * s + pn * c, e * s + n * c, -m.size[1], 0], [fromAlt, u, m.floor - 4, m.floor + m.size[2]]]) {
        if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) t1 = -1; continue; }
        const q = (lo - p) / d, r = (hi - p) / d; t0 = Math.max(t0, Math.min(q, r)); t1 = Math.min(t1, Math.max(q, r));
      }
      if (t0 < t1 && t0 < near) { near = t0; found = m; }
    }
    if (!found) return null;
    const far = Math.max(0, near - 6), k = 111_320, end: [number, number] = [from[0] + e * far / (k * cos), from[1] + n * far / k];
    return this.pickGround([from[0], from[1]], fromAlt, end, fromAlt + u * far) ? null : found;
  }

  /** The land first (nine tenths of it all, a third of that already with the first of its tiles), then the town that stands on it. */
  override placeShare() {
    const land = super.placeShare(), inside = this as unknown as Inside;
    if (!this.wantsTown || this.over) return land;
    if (this.townError) return Math.min(land, 0.99);
    if (this.data && this.Town && !this.town && (this.savedGround ||
        (this.charted || !this.quiet) && this.world.loadShare(NEAR_AT, NEAR_REACH, 0, () => false) >= 1)) {
      const relief = this.savedGround ?? reliefOf((this.world as unknown as { tiles: Map<string, LandTile> }).tiles.values(), this.world.options.grid);
      const heights = relief ? groundOn(relief) : (x: number, z: number) => { const at = toLngLat(x, z); return this.world.drawnGroundAt(at[0], at[1]) ?? 0; };
      this.town = new this.Town(this.data, inside.uniforms, heights, { solids: this.solids, level: this.level, crew: this.crew, relief,
        reader: this.savedGround ? this.reader : undefined,
        failed: error => { this.townError = error; this.triggerRepaint(); },
        prepare: (it) => this.prepareObject(it), upload: (meshes) => this.uploadMeshes(meshes), wake: () => this.triggerRepaint() });
      const { streets, year } = this.data;
      // (and the terraces of the Botanical Garden, which bring their own ground: the land lies metres under them)
      this.bridges = streets.filter(s => s.kind === 'bridge').map(s => this.deckOf!(s, heights, streets));
      this.decks = [...this.bridges, (x, z) => gardenLevel(x, z, year)];
      if (this.agesShown) this.town.age(this.agesShown);
      this.town.place(this.matrix);
      inside.scene.add(this.town.group);
      if (relief) void this.plants.hideBehind(relief, this.data.houses);
    }
    const now = performance.now();
    if (this.town && (!this.town.ready || this.savedGround && this.town.due) && now - this.last > 4) {
      this.town.step(this.quiet ? (this.savedGround ? 8 : BESIDE) : LOADING);
      this.last = performance.now();
      if (this.town.ready) inside.shadowTouched();
      this.triggerRepaint();
    }
    return this.town?.ready && this.charted ? land : Math.min(0.99, land * 0.6 + (this.town?.share ?? 0) * 0.39);
  }

  protected override lit(clip: THREE.Matrix4, camera: THREE.Camera) { this.town?.light(clip, camera); }

  /** All that is to be seen from here is on the card, what is near the eye and its shadows too. */
  get whole() { return this.shaded && (!this.wantsTown || !!this.town?.ready && !this.town.busy); }

  override remove(stays = false) {
    this.over = true;
    this.town?.dispose();
    this.crew?.end();
    super.remove(stays);
  }
}
