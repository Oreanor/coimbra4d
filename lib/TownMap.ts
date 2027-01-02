import * as THREE from 'three';
import type { LngLat } from '../src/world3d/mercator.ts';
import { mercatorPerMeter } from '../src/world3d/map/camera.ts';
import { METERS_PER_DEGREE } from '../src/game/meters.ts';
import { NEAR_AT, NEAR_REACH } from '../cities/active.ts';
import { DECK_DEPTH, deckStop } from './FreeEye.ts';
import { HOME01, TOWN_SPAN, toLngLat, townAt } from './town/coordinates.ts';
import { PlaceMap, type Inside, type PlaceOptions } from './PlaceMap.ts';
import type { Volume } from './town/markers.ts';
import { ageOf, aged, countAges, type HouseAge } from './town/ages.ts';
import type { Ground, House, Monument, Town as TownData } from './town/city.ts';
import { countTrust, type Evidence, type HouseLayer, type TrustCounts } from './town/trust.ts';
import { project } from '../cities/project.ts';
import { gardenLevel } from './town/monuments/gardenPlan.ts';
import { cruzGallery, cruzInterior, cruzLevel } from './town/monuments/cruzLevels.ts';
import { Solids } from './town/solids.ts';
import { aimAlong } from './town/aim.ts';
import { Crew } from './town/crew.ts';
import { groundOn, reliefOf, type LandTile, type Relief } from './town/relief.ts';
import { GRID } from './maps/format.ts';
import { readRelief } from './maps/reader.ts';
import type { TownView as Town } from './town/TownView.ts';
import type { deckOf } from './town/ways.ts';
import type { lightsFor } from './town/lamps.ts';

// The land with its town on it: the houses, walls and streets of one year (public/<snapshot>/town.json.gz) come up once the land is there,
// for they stand on it.

/** ms a frame for what of the town is still to go to the graphics card (or to be made, where there are no workers): while nothing is shown yet, while the eye rests, while it moves */
const LOADING = 24, RESTING = 5, MOVING = 2;
/** … and while another year is on the page and this one is made ready beside it */
const BESIDE = 3;

export { toLngLat };

/** A building with a name: where the name hangs, m over the sea. */
export type Sign = Pick<Monument, 'id' | 'trust' | 'source' | 'site'> & { at: LngLat; top: number };
/** What one has touched: a building by its name, an ordinary house, or (neither) a place on the ground. */
export type Touched = Pick<Volume, 'at' | 'base' | 'top' | 'wide'> & { id?: string; site?: string; house?: House; front?: number };
/** The middle of what stands behind its front, `deep` metres. */
const middle = (at: readonly [number, number], turn: number, deep: number) => { const a = turn * Math.PI / 180, back = deep / 2; return toLngLat(at[0] - Math.sin(a) * back, at[1] + Math.cos(a) * back); };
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
  trustCounts: TrustCounts | null = null;
  private houseLayer: HouseLayer = null;
  private solids: Solids | null = null;
  private readonly quiet: boolean;
  /** the ground between the houses is known */
  private charted = false;
  private firstView = false;
  override get loadSteps() { return super.loadSteps + Number(!!this.data) + Number(this.charted) + (this.town?.loadSteps ?? 0); }
  override get building() {
    return super.building || !!(this.crew && ((!this.charted && this.data) || this.crew.hands.some(hand => hand.busy)));
  }
  private Town: typeof Town | null = null;
  /** who builds it */
  private crew: Crew | null = null;
  private savedGround: Relief | null = null;
  private deckOf: typeof deckOf | null = null;
  private liveLights?: typeof lightsFor;
  /** the roadways of the bridges, for whoever goes over them */
  private decks: ((x: number, z: number) => number | null)[] = [];
  private bridges: typeof this.decks = [];
  private readonly wantsTown: boolean;
  private readonly matrix = new THREE.Matrix4();
  private over = false;
  private last = -Infinity;
  /** A progress poll and the scene pass can occur in the same animation frame. */
  private advanceTown(budget: number) {
    const town = this.town;
    if (!town?.due) return;
    const tick = Number(document.timeline.currentTime ?? performance.now());
    if (this.last === tick) return;
    this.last = tick;
    if (town.step(budget)) this.rebuilt(town.fresh);
  }
  private readonly was = new THREE.Matrix4();

  constructor(options: PlaceOptions & { town?: string; reliefUrl?: string }) {
    const { town, reliefUrl, ...rest } = options;
    super(rest);
    this.wantsTown = !!town;
    this.quiet = !!rest.beside;
    const { world } = this, inside = this as unknown as Inside;
    world.options.grid = GRID.medium; // (on every level: looks/level.ts)
    const origin = world.setOrigin.bind(world), follow = (x01: number, y01: number, metres: number) => {
      const scale = metres / TOWN_SPAN;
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
      if (this.town.choose(eye, this.hourNow(), clip)) this.rebuilt(this.town.fresh, 130);
      const still = this.was.equals(clip);
      this.was.copy(clip);
      if (!this.town.ready) return;
      this.advanceTown(still ? RESTING : MOVING);
      if (this.town.due || this.town.flowing(clip)) this.triggerRepaint();
    };
    this.on('webglcontextlost', () => this.town?.lost());
    // Let the initial loading plate go only after drawing the full near set.
    // Once open, normal streaming and Passage handle movement and other years.
    if (!this.quiet) this.on('render', () => { this.firstView ||= !!this.town?.detailed; });
    if (town) void this.fetchTown(town, reliefUrl);
  }

  private backup?: () => Crew;
  private async fetchTown(url: string, reliefUrl?: string) {
    try {
      if (reliefUrl) void readRelief(reliefUrl, this.world.options.grid, this.leaving.signal).then(ground => {
        if (ground && !this.over && !this.town) { this.savedGround = ground; this.triggerRepaint(); }
      });
      // (the drawings of all the buildings are a good part of the page: they come by themselves)
      const file = async () => {
        const response = await fetch(url, { signal: this.leaving.signal });
        if (!response.ok) throw new Error(`town: ${response.status}`);
        const packed = new Uint8Array(await response.arrayBuffer());
        if (this.over) throw new Error('town: not wanted any more');
        this.backup = () => {
          if (!this.crew || this.crew.failed != null) this.crew = new Crew(packed, 1);
          return this.crew;
        };
        const unpackLocally = async () => {
          this.leaving.signal.throwIfAborted();
          return (await import('./town/unpack.ts')).unpack(packed);
        };
        // (the workers start and read it while the land still comes in)
        if (this.reader) {
          const [data, ground] = await Promise.all([this.reader.snapshot(packed).catch(unpackLocally), this.reader.ground]);
          this.savedGround = ground;
          if (!this.over && !ground) this.crew = new Crew(packed);
          return data;
        }
        this.crew = new Crew(packed);
        return this.crew.snapshot().catch(unpackLocally);
      };
      const drawing = import('./town/TownView.ts').then(m => m.TownView);
      const [data, drawn, ways] = await Promise.all([file(), drawing, import('./town/ways.ts')]);
      if (this.over) return;
      this.signs = data.monuments.filter((m) => m.sign != null).map((m) => ({ id: m.id, trust: m.trust, source: m.source, site: m.site, at: middle(m.at, m.turn, m.size[1]), top: m.floor + m.sign! }));
      this.volumes = data.monuments.map((m) => ({ id: m.id, site: m.site, trust: m.trust, source: m.source, at: middle(m.at, m.turn, m.size[1]), base: m.floor, top: m.floor + Math.max(LEAST, m.size[2]), wide: Math.max(m.size[0], m.size[1]), front: m.turn }));
      // (the old aqueduct is a wall, not a building: its name hangs over the middle of its arches; the later one has its sign on the arch of honour)
      const old = data.walls.find((w) => w.id === 'aqueduct-old');
      if (typeof old?.level === 'number' && typeof old.height === 'number') {
        const a = old.line[1], b = old.line[2], at = toLngLat((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), its = { id: old.id, trust: old.trust, source: old.source, site: old.site, at };
        this.signs.push({ ...its, top: old.level + 3 });
        this.volumes.push({ ...its, base: old.level - old.height, top: old.level, wide: 60, front: 199.7 });
      }
      const [solids, lamps] = await Promise.all([
        Solids.prepare(data, this.leaving.signal),
        this.savedGround && this.reader?.layout ? undefined : import('./town/lamps.ts'),
      ]);
      if (this.over) return;
      this.solids = solids;
      this.liveLights = lamps?.lightsFor;
      this.Town = drawn;
      this.deckOf = ways.deckOf;
      this.data = data;
      this.ages = aged(data) ? countAges(data) : null;
      if (data.houseEvidence?.length === data.houses.length) this.trustCounts = countTrust(data.houseEvidence);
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
    const [east, south] = townAt(at);
    if (!project && this.data && cruzInterior(east, south, this.data.year)) {
      const paving = cruzGallery(east, south, this.data.year, from) ?? cruzLevel(east, south, this.data.year);
      if (paving != null) land = paving;
    }
    const cloister=this.solids?.cloisterFloor(east,south,from);
    if(cloister!=null)return cloister;
    if (this.solids) land = this.solids.raisedFloor(east, south, land, this.entryGround);
    for (const deck of this.decks) { const h = deck(east, south); if (h != null && (land == null || h > land) && (from == null || from > h - DECK_DEPTH)) return h; }
    const street = this.town?.streetFloor(east, south);
    if (street != null && (land == null || street > land)) return street;
    return land;
  }

  /** Whether a body at this place and height is inside a house, a building or a wall. */
  blocked(at: LngLat, altitude: number) {
    return !!this.solids?.blocked(at, altitude, this.landAt);
  }
  verticalStop(at: LngLat, from: number, to: number) {
    let stop = this.solids?.verticalStop(at, from, to, this.landAt) ?? to;
    if (!this.bridges.length) return stop;
    const [east, south] = townAt(at);
    for (const deck of this.bridges) {
      const h = deck(east, south);
      if (h != null) stop = deckStop(h, from, stop);
    }
    return stop;
  }
  private readonly entryGround = (x:number, z:number) => this.groundAt(toLngLat(x,z), null);
  private readonly landAt = (at: LngLat) => this.groundAt(at, null);
  /** The highest roof or wall over this place, or none. */
  topAt(at: LngLat) {
    return this.solids?.top(at, this.landAt) ?? null;
  }

  /** Remember the request while this year is loading, then check its own data. */
  showHouses(layer: HouseLayer) {
    this.houseLayer = layer;
    this.town?.showHouses((layer === 'trust' ? this.trustCounts : this.ages) ? layer : null);
    this.triggerRepaint();
  }
  /** Whether a house or a building stands between the eye and a point over the town. */
  behindHouses(eye: LngLat, altitude: number, at: LngLat, height: number) {
    if (!this.solids) return false;
    return this.solids.hides([...townAt(eye), altitude], [...townAt(at), height]);
  }
  private rayAt(x: number, y: number) {
    type Ray = { from: LngLat; fromAlt: number; cos: number; de: number; dn: number; du: number; span: number };
    const { from, fromAlt, cos, de, dn, du, span } = (this as unknown as { screenRay(x: number, y: number): Ray }).screenRay(x, y);
    const [east, south] = townAt(from);
    const [endX, endZ] = townAt([from[0] + de / (METERS_PER_DEGREE * cos), from[1] + dn / METERS_PER_DEGREE]);
    return { from, fromAlt, e: (endX - east) / span, n: (south - endZ) / span, u: du / span, east, north: -south };
  }
  /** The ordinary house under a point of the screen, if it is what the look meets first. */
  private pickHouse(x: number, y: number): House | null {
    if (!this.solids) return null;
    const { from, fromAlt, e, n, u, east, north } = this.rayAt(x, y);
    for (let far = 0.5; far < 3000; far += Math.max(0.4, Math.min(1.2, far * 0.01))) {
      const met = this.solids.met(east + e * far, -(north + n * far), fromAlt + u * far);
      if (met === undefined) continue;
      const short = Math.max(0, far - 6);
      return met && !this.pickGround([from[0], from[1]], fromAlt, [...toLngLat(east + e * short, -north - n * short)], fromAlt + u * short) ? met : null;
    }
    return null;
  }

  yearsAt(x: number, y: number): HouseAge | null { return ageOf(this.pickHouse(x, y)); }
  evidenceAt(x: number, y: number): Evidence | null {
    return this.houseEvidenceAt(x, y)?.location ?? null;
  }
  houseEvidenceAt(x: number, y: number) {
    const house = this.pickHouse(x, y);
    const location = house && this.data && this.data.houseEvidence?.[this.data.houses.indexOf(house)];
    return location && house ? { location, objectId: house.objectId } : null;
  }

  /** What lies under a point of the screen, be it a building, an ordinary house or the bare ground, and how big it is, for whoever flies there. */
  aim(x: number, y: number): Touched | null {
    if (!this.solids || !this.data) return null;
    const it = aimAlong(this.rayAt(x, y), {
      monuments: this.data.monuments,
      met: (x, z, altitude) => this.solids!.met(x, z, altitude),
      ground: (x, z, above) => {
        const at = toLngLat(x, z), land = this.groundAt(at, null), water = this.waterLevelAt(at);
        let height = land == null ? water : water == null ? land : Math.max(land, water);
        for (const deck of this.bridges) { const h = deck(x, z); if (h != null && above >= h && (height == null || h > height)) height = h; }
        return height;
      },
    });
    if (!it) return null;
    const volume = it.monument && this.volumes.find((v) => v.id === it.monument!.id);
    if (volume) return volume;
    const house = it.house;
    if (house) {
      const at = middle(house.at, house.turn, house.d);
      return { house, at, base: house.floor, top: this.topAt(at) ?? house.floor + house.floors * 3 + 3, wide: Math.max(house.w, house.d), front: house.turn };
    }
    const at = toLngLat(it.x, it.z), base = this.floorAt(at, null) ?? it.height;
    return { at, base, top: base + 2, wide: 0 };
  }

  /** Polling a displayed map must never run more upload work or dirty its shadows. */
  override get usable() {
    return super.usable && (!this.wantsTown || !!this.town?.ready && this.charted && (this.firstView || this.quiet));
  }
  /** The land first, then the town that stands on it. */
  override placeShare() {
    if (this.usable) return 1;
    const land = super.placeShare(), inside = this as unknown as Inside;
    if (!this.wantsTown || this.over) return land;
    if (this.townError) return Math.min(land, 0.99);
    if (this.data && this.Town && !this.town && (this.savedGround ||
        (this.charted || !this.quiet) && this.world.loadShare(NEAR_AT, NEAR_REACH, 0, () => false) >= 1)) {
      const relief = this.savedGround ?? reliefOf((this.world as unknown as { tiles: Map<string, LandTile> }).tiles.values(), this.world.options.grid);
      const heights: Ground = relief ? groundOn(relief) : (x, z, use) => {
        const at = toLngLat(x, z), land = this.world.drawnGroundAt(at[0], at[1]) ?? 0;
        return use === 'foundation' ? Math.min(land, this.waterLevelAt(at) ?? Infinity) : land;
      };
      const lights = this.savedGround && this.reader?.layout
        ? this.reader.layout.lights : this.liveLights!(this.data, heights, this.solids);
      this.town = new this.Town(this.data, inside.uniforms, heights, { lights, level: this.level, crew: this.crew, relief,
        reader: this.savedGround ? this.reader : undefined, backup: this.backup,
        failed: error => { this.townError = error; this.triggerRepaint(); },
        prepare: (it) => this.prepareObject(it), upload: (meshes) => this.uploadMeshes(meshes), wake: () => this.triggerRepaint() });
      const { streets, year } = this.data;
      // On the bank above Manga the source DEM differs from the display
      // triangles by up to 3.5 m. Neither tree stands on a garden deck.
      if (!project && year === 2026) this.plants.placeRoots((x, z) =>
        x > -186 && x < -166 && z > -207 && z < -192 ? heights(x, z) - .08 : null);
      // (and the terraces of the Botanical Garden, which bring their own ground: the land lies metres under them)
      this.bridges = streets.filter(s => s.kind === 'bridge').map(s => this.deckOf!(s, heights, streets, year));
      this.decks = project ? this.bridges : [...this.bridges, (x, z) => gardenLevel(x, z, year), (x, z) => cruzLevel(x, z, year)];
      if (this.houseLayer) this.showHouses(this.houseLayer);
      this.town.place(this.matrix);
      // jumpTo has already set the camera. Do not wait for shader linking
      // and the first culling pass to request the middle and near blocks.
      if (this.reader && this.savedGround && !this.quiet) {
        this.camera.update();
        const { x, y, z } = this.camera.cameraMercator;
        const { x01, y01, lat } = inside.origin, perMeter = mercatorPerMeter(lat);
        this.town.choose(new THREE.Vector3(x - x01, z, y - y01).divideScalar(perMeter), this.hourNow());
      }
      inside.scene.add(this.town.group);
      if (relief) void this.plants.hideBehind(relief, this.data.houses);
    }
    if (this.town && (!this.town.ready || this.savedGround && this.town.due)) {
      this.advanceTown(this.quiet ? (this.savedGround ? 8 : BESIDE) : LOADING);
      this.triggerRepaint();
    }
    return this.town?.ready && this.charted && (this.firstView || this.quiet)
      ? land : Math.min(0.99, land * 0.6 + (this.town?.share ?? 0) * 0.39);
  }

  protected override lit(clip: THREE.Matrix4, camera: THREE.Camera) { this.town?.light(clip, camera); }

  /** All that is to be seen from here is on the card, what is near the eye and its shadows too. */
  get whole() { return this.shaded && (!this.wantsTown || !!this.town?.ready && !this.town.busy); }

  override stopLoading() {
    this.over = true;
    this.town?.stopLoading();
    this.crew?.end();
    super.stopLoading();
  }
  override remove(stays = false) {
    this.stopLoading();
    this.town?.dispose();
    super.remove(stays);
  }
}
