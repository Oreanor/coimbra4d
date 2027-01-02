import * as THREE from 'three';
import { liftSphere, plainSphere } from './cullSphere.ts';
import { SurfaceSelection } from './surfaceCulling.ts';
import { GroundContact } from './groundContact.ts';
import { DamagedTile, Destruction, Soot, keyFor, wallDistance, type BuildingRef, type Impact, type Scar } from './destruction.ts';
import { FallingStoreys } from './FallingStoreys.ts';
import { CrumblingWalls } from './CrumblingWalls.ts';
import { chunkOrder, tileBuildingOrder } from './drawOrder.ts';
import type { HouseRuns } from './houseRuns.ts';
import { installFacadeIndex, selectFacadeSkin } from './facadeIndex.ts';
import { insideFootprint } from './footprintQuery.ts';
import { releaseWorkerJobs } from '../tiles/workerRecovery.ts';
import { desertness } from '../tiles/desertGround.ts';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { ROOF_STRIDE } from '../tiles/buildTile.ts';
import type { HouseChunk } from '../tiles/housePack.ts';
import { houseGeometry } from './houseGeometry.ts';
import type { GeoFeature, MeshData, WorldTileData } from '../tiles/worldTile.ts';
import { driveTerrainHeight, gridGround, pickDriveHeight } from '../tiles/worldTile.ts';
import { isHeritageZone, waterLevelIn } from '../tiles/groundVector.ts';
import { packedContains, packedLineWithin, unpackLayer } from '../tiles/packedLayer.ts';
import { surfaceHeight } from '../tiles/roadSurface.ts';
import { tileTemplate } from '../tiles/tileSource.ts';
import { tilesAround, tilesCovering, distanceToTile, STARTUP_TILE_RADIUS, type PlannedTile } from '../tiles/tilePlan.ts';
import { latFromMercator, lngFromMercator, mercatorX, mercatorY, tileCorner, tileSpan, WORLD_SIZE, type LngLat, type TileId } from '../mercator.ts';
import { distantFacadeMaterial, farBuildingMaterial, groundMaterial, overlayMaterial, roadMaterial, standMaterial, waterMaterial, type BaseUniforms } from './materials.ts';
import { VegetationRenderer } from './vegetation.ts';
import { simpleLit } from './simpleLit.ts';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { METERS_PER_DEGREE } from '@/game/meters';
import { roadStyle } from '../tiles/roadStyle.ts';
import { SKINS, SOUTHERN, type SkinId } from '../buildings/skins.ts';
import { eachFacadeWindow, facadeGlassAt } from './facadeGlass.ts';
import { SHADOW_LAYER } from './sunShadow.ts';
import { fadesByInstance, propInView } from './propCulling.ts';
import { TileGroup } from './frameMatrices.ts';
import { trianglesPerKm2 } from './densityReach.ts';
import { AROUND_BUILD_S, buildersFor, timeLeft, type Unbuilt } from './buildCrew.ts';
import { circleAhead, gapAside, type LandView } from './haze.ts';
import type { BuildingSolid } from '@/game/BuildingCollisions';
import type { WorldDamage } from '@/net/worldDamage';
import { defineMirror } from './screenMirror.ts';
import type { CoverSurface } from './groundCover.ts';
import type { TrimHouse, TrimSite } from './facadeTrim.ts';
import type { OldTown } from '../landmarks/past.ts';
import { landmarksNear, stoneOfLandmark } from '../landmarks/registry.ts';
import type { Live, BuildingHit } from './tileState.ts';
import { TileBuildings, type BuildingWorld } from './TileBuildings.ts';
import { StreetProps, type PropWorld } from './StreetProps.ts';

/**
 * Casts the sun's shadow: drawn into the shadow map too (sunShadow.ts). Not what light passes
 * through (a street lamp's beam).
 */
function caster<T extends THREE.Mesh>(mesh: T): T {
  if (!Array.isArray(mesh.material) && mesh.material.transparent) return mesh;
  mesh.castShadow = true;
  mesh.layers.enable(SHADOW_LAYER);
  return mesh;
}

/** top of the pavement above the terrain (road ribbons sit 0.09–0.15 m up) */
const ROAD_TOP = 0.12;

/** A nearby building for vehicle collisions: footprint + roof skin (crest already exaggerated). */
export type BuildingCollider = BuildingSolid;
/** Valid only during the shot. Persist the footprint key, never this array index. */
export type { BuildingHit } from './tileState.ts';

export type WorldTilesOptions = {
  /** its tiles are the app's own (`template` is set from without): today's list is not asked for */
  ownTiles?: boolean;
  /** Optional prepared geometry. A missing tile falls back to the normal builder. */
  prebuiltTile?: (tile: TileId, lite: boolean) => Promise<WorldTileData | null>;
  zoom: number;
  /** tiles within this distance of the focus are loaded (and drawn) */
  loadRadius: number;
  /** and kept until they are farther than this */
  unloadRadius: number;
  /** gameplay features come from tiles within this distance */
  featureRadius: number;

  maxInFlight: number;
  uploadsPerFrame: number;
  grid: number;
  demTemplate: string | null;
  region: string;
  cityCenter?: LngLat;
};

export const defaultWorldOptions: WorldTilesOptions = {
  zoom: 14,
  // Tiles load beyond full fog (2000 m), so nothing ever appears in clear view.
  // ~800 m of margin past the fog: at full boost that is >10 s to fetch and build
  loadRadius: 2800,
  unloadRadius: 3600,
  // POIs (stations, hubs) are known before they come out of the fog
  featureRadius: 2400,
  // a job is mostly waiting on the network (the tile, its eight neighbours, the relief:
  // ~1 s) and only briefly building (~0.3 s): twice the jobs keep the workers busy
  maxInFlight: 12,
  // base GPU uploads/frame; bursts higher when a backlog would hitch the first lap
  uploadsPerFrame: 3,
  // ~25-35 m terrain cells: relief still reads; every road ribbon is cut along these
  // cells, so a finer grid multiplied the road triangles (96 was ~1.6x the road mesh)
  grid: 64,
  demTemplate: null,
  region: '',
};

/** driving, tiles this near the car (m, plus 12 s of travel) are built full; further out lite first (see update) */
const FULL_NEAR_M = 1000;
/** at speed the load circle is this much wider at most (m): see update */
const FAST_REACH = 900;
/** a tile's trees come in for this long in one upload step (ms) */
const PLANT_STEP = 0.4;
/**
 * A tile further than this (m) from the car, from where it is being taken and (off the map)
 * from the middle of the view keeps back what is never drawn that far off: the small plants,
 * the fences, lamps, street and roof clutter, the statues' bronze (vegetation.ts: PROP_FADE,
 * FLORA_SMALL_HIDE, 900 m at most) — over a third of a tile's meshes, each an upload and a
 * first draw. Nothing looks different: they go up, from the same data, as the car comes near.
 */
export const NEAR_DETAIL_M = 1250;
/** nearer than this (m) a light tile shows for what it is: a full one has its lamps from here on (PROP_FADE) */
const DETAIL_SHOWS_M = 900;
/** a plane faster than this (m/s) has gone over a light tile before its details could be built */
const FLY_BY = 180;
/** a build takes about so long (s), till some have been timed */
const BUILD_S = 4;
/** Keep waiting jobs on the page so their source buffers stay shared. */
const WORKER_QUEUE = 1;
/** While the loader is hidden, leave cores free for the foreground tab. */
const BACKGROUND_BUILDS = 2;
/** workers in all while the map is open (cores allowing): see mapCrew */
const MAP_WORKERS = 6;
/** the map's extra workers are kept this long (ms) after it closes: M is pressed again and again */
const MAP_CREW_LINGER = 8000;
/** how much tile memory (bytes, estimated) is kept before the least recently needed go */
const RESIDENT_BUDGET = 384 * 1048576;

/** A tile's resident size, as stats() estimates it. */
function tileBytes(data: WorldTileData) {
  if (data.bufferBytes != null) return data.bufferBytes;
  return data.buildings.stats.bytes + data.raw.byteLength
    + [data.ground.terrain, ...data.ground.layers, data.ground.water].reduce((n, m) => n + m.positions.byteLength * 2, 0)
    + [data.roads, data.roadEdges, data.roadMarks].reduce((n, m) => n + (m?.positions.byteLength ?? 0) * 2, 0);
}

/**
 * A tile's road edges and paint are drawn only while its nearest point is closer than this
 * (m): beyond it an 18 cm edge or a 15 cm lane line is well under a pixel.
 */
const ROAD_DETAIL = 400;

/** new tiles ease in from fog colour so they don't pop onto empty ground */
const TILE_FADE_IN = 0.7; // s
/**
 * While the view turns, a tile's surfaces are cut to a wider and taller one (`wide`, `tall`: the real
 * view's share of it), and the list may hold `spare` of itself out of view before it is written again.
 * On the ground less: there the triangles count for more than the lists.
 */
const FLIGHT_SWEEP = { wide: 0.65, tall: 0.8, spare: 1 }, STREET_SWEEP = { wide: 0.85, tall: 0.95, spare: 0.2 };
/** what is left over after a turn on the ground is cut away so many bytes of indices a frame */
const STREET_TRIM = 512 * 1024;
/** more than half the width of the widest road, with the margin pavedAt adds (m) */
const WIDEST_HALF_ROAD = 7;
/** `past`: the other ground of a visit to the past (WorldTiles.prepareEra), under pastKey of its tile */
type Pending = { id: number; key: string; tile: TileId; lite: boolean; past?: boolean };
const pastKey = (key: string) => `past ${key}`;

function intersectsFacadeEffect(box: THREE.Box3, bounds: THREE.Vector4) {
  return box.min.x <= bounds.z && box.max.x >= bounds.x && box.min.z <= bounds.w && box.max.z >= bounds.y;
}

export type WorldTileStats = { loaded: number; inFlight: number; buildings: number; residentMB: number; avgFetchMs: number; avgBuildMs: number };

/**
 * Streams z14 world tiles around a focus point. Owns the GPU meshes of the base
 * world (terrain, roads, far buildings) and answers gameplay queries (features,
 * ground height) from the same data, so rendering and gameplay never disagree.
 */
export class WorldTiles {
  readonly root = new THREE.Group();
  private tiles = new Map<string, Live>();
  onDamage?: (change: WorldDamage) => void;
  /** online: what fell or broke stays so at least this long (ms; net/worldDamage WORLD_KEEP_MS), as the others see it */
  keepDownMs = 0;
  private spiresOn = false;
  private side: THREE.Side = THREE.FrontSide;
  private spireGeometry: THREE.BufferGeometry | null = null;
  private spireMaterial: THREE.Material | null = null;
  private frustum = new THREE.Frustum();
  private sweepFrustum = new THREE.Frustum();
  private sweepClip = new THREE.Matrix4();
  private pending = new Map<string, Pending>();
  private workers: Worker[] = [];
  private workerReady: boolean[] = [];
  private readonly workerCache = new WeakMap<Worker, Set<string>>();
  private workerRestarts: number[] = [];
  private restartTimers = new Map<number, ReturnType<typeof setTimeout>>();
  private load: number[] = [];
  /** the workers that build at all times; those past them build only while the map is open (mapCrew) */
  private driveWorkers = 0;
  /** how many workers the open map may have in all */
  private mapWorkers = 0;
  /**
   * Loader only. Full tiles out to a look around the car; lite tiles (no furniture,
   * no bridge solver) out to a short flight and a pan of the map.
   */
  bootFullRadius = 1600;
  bootLiteRadius = 3200;
  /** What the landing map shows of it, moved a tile any way: all that this map waits for. */
  bootMapRadius = Infinity;
  /**
   * How far the loader itself builds full tiles. 0 (the tile underfoot alone) when a landing map
   * follows: seen from above the rest need no detail yet, and where the car will stand is not
   * known. The ring (carRing) comes up round the spot offered once all of that is begun, and round
   * another one, if it is chosen, while the map is open.
   */
  startFullRadius = Infinity;
  /**
   * On the open map: how far round the car the tiles are full. As far as the drive waits for them,
   * no further: driving off keeps them full only so near anyway (update: fullNear). The ring stood as
   * wide as the haze (2600 m on Medium), and in Manhattan six tiles more were built a second time for
   * it, some fifty seconds of a builder, on into the first minute of the drive.
   */
  carRing() {
    return NEAR_DETAIL_M;
  }
  /** Every tile wanted is built as soon as it can be: the landing map's, while the vehicles are still being prepared. */
  allHands = false;
  /** How far the haze lets one see (m), with or without ground there yet (ThreeMap). */
  hazeFar = 0;
  /** Who of the tiles not there yet is begun while how many are at work (buildCrew.ts). None: all hands. */
  private builders: Map<string, number> | null = null;
  /** A camera blend is on: nothing new is begun till it is over. */
  private still = false;
  /** Spawn the loader warmed. Kept while the overhead map is still near it, so a pan does not evict the margin. */
  bootHold: LngLat | null = null;
  private mapBuild = false;
  private mapClosedAt = 0;
  private jobs = new Map<number, { key: string; worker: number; sentDems?: Record<string, ArrayBuffer | null> }>();
  private nextId = 1;
  private failures = new Map<string, { count: number; at: number }>();
  private fetchTimes: number[] = [];
  private buildTimes: number[] = [];
  private template: string | null = null;
  private disposed = false;
  private roadMat: THREE.ShaderMaterial;
  destruction?: Destruction;
  private falls?: FallingStoreys;
  /** panels of the walls coming down (High and Ultra) */
  readonly walls = new CrumblingWalls();
  private rubbleMat?: THREE.ShaderMaterial;
  private standMat: THREE.ShaderMaterial;
  /** the railway beds: the road shader with the track texture */
  private railMat: THREE.ShaderMaterial;
  readonly farMat: THREE.ShaderMaterial;
  readonly perBuildingMat: THREE.ShaderMaterial;
  readonly distantMat: THREE.ShaderMaterial;
  private groundMat: THREE.ShaderMaterial;
  private readonly groundContact = new GroundContact();
  private overlayMats: THREE.ShaderMaterial[];
  private waterMat: THREE.ShaderMaterial;
  private vegetation: VegetationRenderer;
  /** scene placement: mercator 0..1 origin and scene meters per WGS84 mercator meter */
  private origin01 = new THREE.Vector2();
  private sceneScale = 1;
  /** where and when the detail of trees, props and road paint was last set (updateFloraDetail) */
  private detailAt = { x: Number.NaN, z: Number.NaN, above: Number.NaN, flight: 0, revision: -1, beams: false, time: 0 };
  private metersPer01 = 1;
  private lastFadeMs = 0;
  /** after leaving M-map: hold the last screen tile set so toggle doesn't thrash GPU */
  /** M-map / calm: only ground+roads upload; buildings wait until chase */
  /** the stream plan of the last frame; reused (not copied) while its key holds: it is read only */
  private streamPlan: { key: string; wanted: PlannedTile[]; wantedKeys: Set<string>; keep: Set<string>; arrival: Set<string>; atOnce: Set<string>;
    /** the circle it fills, driving and flying */
    ring?: { at: LngLat; radius: number } } | null = null;
  private starting = false;
  /** hide trees/lamps while looking straight down (London fill-rate) */
  onTile: (key: string) => void = () => {};
  onMesh: (mesh: THREE.Mesh) => void = () => {};
  /** metres the flight haze stands nearer than it would (ThreeMap, for a slow machine): the tiles load that much less wide */
  hazeCut = 0;
  uploadBacklog = 0;
  private compactUntil = 0;
  /** Haze offset from the base fog distance, in metres. */
  reachMore = 0;
  /** Draw existing detail further out. Never changes the tile or its colliders. */
  detailBoost = false;
  /** Multiplies existing LOD distances. 1 keeps Medium. */
  lodScale = 1;
  /** street and roof clutter keeps its distances seen from the air (Ultra) */
  private clutterAloft = false;
  facadeRelief = 180;
  facadeKeep = 450;
  facadeSwap = 550;
  residentBudget = RESIDENT_BUDGET;
  nearDetail = NEAR_DETAIL_M;

  /**
   * The standing, undamaged houses within `reach` metres of a point, for the trim on their walls
   * (facadeTrim.ts). Where each is in the scene now; its walls and windows are read only on build().
   */
  trimSites(at: LngLat, reach: number, exaggeration: number, skin: SkinId): TrimSite[] {
    if (this.uniforms.uPast.value) return [];
    const sites: TrimSite[] = [];
    const eyeX = mercatorX(at[0]), eyeY = mercatorY(at[1]);
    this.houses.eachFootprint(at, reach, (_rings, height, roof, crest, base, live, b) => {
      if (height < 3 || base > 0.3) return;
      const data = live.data.buildings, f = data.footprints;
      const scars = this.destruction?.tiles.get(live.key)?.buildings;
      if (scars?.size && scars.has(keyFor(f, b))) return;
      const p0 = f.ringStart[f.buildingStart[b]], p1 = f.ringStart[f.buildingStart[b] + 1];
      let hx = 0, hz = 0;
      for (let p = p0; p < p1; p++) { hx += f.coords[p * 2]; hz += f.coords[p * 2 + 1]; }
      hx /= p1 - p0;
      hz /= p1 - p0;
      const [west, north] = data.corner, scale = this.sceneScale;
      sites.push({
        key: `${live.key}/${b}`,
        x: live.group.position.x + hx * scale, z: live.group.position.z + hz * scale,
        distance: Math.hypot(west + hx - eyeX, north - hz - eyeY) * data.metersScale,
        build: () => this.trimHouse(live, b, hx, hz, exaggeration, skin, roof.half === 0 && !roof.surface ? crest * exaggeration + roof.eaves : null),
      });
    }, undefined, exaggeration);
    return sites;
  }

  private trimHouse(live: Live, b: number, hx: number, hz: number, exaggeration: number, skin: SkinId, deck: number | null): TrimHouse {
    const data = live.data.buildings, f = data.footprints, scale = this.sceneScale;
    const textured = (this.farMat.uniforms.uTexOn?.value ?? 0) > 0.5;
    const house: TrimHouse = {
      // the middle to a quarter of a metre: the same house has the same trim for everyone
      seed: (Math.imul(Math.round((data.corner[0] + hx) * 4), 73856093) ^ Math.imul(Math.round((data.corner[1] - hz) * 4), 19349663)) | 0,
      skin: skin === 'mixed' || skin === 'southern' ? 'original' : skin, walls: [], windows: [], roof: null,
    };
    const span = tileSpan(data.tile.z), qx = Math.min(span, Math.max(0, hx)), qz = Math.min(span, Math.max(0, hz));
    for (const chunk of data.chunks) {
      if (Math.abs(qx - chunk.cx) > chunk.radius + 0.5 || Math.abs(qz - chunk.cz) > chunk.radius + 0.5) continue;
      eachFacadeWindow(chunk, hx, hz, 0.02, exaggeration, data.metersScale, skin, textured,
        w => {
          // a mixed city gives each house a style of its own, and castles and airports keep theirs
          house.skin = (['original', 'modern', 'futuristic', 'victorian'] as const)[w.style];
          house.windows.push({ x: (w.x - hx) * scale, y: w.y, z: (w.z - hz) * scale, nx: w.nx, nz: w.nz, hw: w.hw, hh: w.hh });
        },
        (ax, az, bx, bz, nx, nz, foot, top) => {
          house.walls.push({ ax: (ax - hx) * scale, az: (az - hz) * scale, bx: (bx - hx) * scale, bz: (bz - hz) * scale, nx, nz, foot, top });
          return true;
        });
    }
    if (deck !== null) {
      const ring: [number, number][] = [];
      for (let p = f.ringStart[f.buildingStart[b]]; p < f.ringStart[f.buildingStart[b] + 1]; p++) ring.push([(f.coords[p * 2] - hx) * scale, (f.coords[p * 2 + 1] - hz) * scale]);
      // a house with a yard inside keeps its roof bare: the yard is not in the outline
      if (f.buildingStart[b + 1] - f.buildingStart[b] === 1) house.roof = { ring, y: deck };
    }
    return house;
  }

  /** The surfaces of the tiles within `reach` metres of a point, for the ground cover's map from above. */
  coverSurfaces(lng: number, lat: number, reach: number): CoverSurface[] {
    const found: CoverSurface[] = [], seen = new Set<Live>();
    const dy = reach / METERS_PER_DEGREE, dx = dy / Math.cos(lat * Math.PI / 180);
    for (const [ox, oy] of [[0, 0], [-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy]]) {
      const live = this.liveAt(lng + ox, lat + oy);
      if (!live || seen.has(live)) continue;
      seen.add(live);
      for (const child of live.group.children) {
        const mesh = child as THREE.Mesh, material = mesh.material;
        const kind = material === this.groundMat ? 'ground' : material === this.roadMat || material === this.railMat ? 'road'
          : material === this.waterMat ? 'water' : this.overlayMats.includes(material as THREE.ShaderMaterial) ? 'overlay' : null;
        if (kind && mesh.isMesh) found.push({ mesh, kind, lamp: live.lampMap });
      }
    }
    return found;
  }

  /** Reflections compiled into the ground, streets and water, or taken out of them. */
  setMirror(on: boolean) {
    defineMirror([this.roadMat, this.groundMat, ...this.overlayMats, this.waterMat], on);
  }

  /** Visual LOD, façade relief and cache size. Tile contents and colliders stay the same. */
  setLook(look: { lodScale: number; facadeRelief: number; facadeKeep: number; facadeSwap: number; residentMb: number; nearDetail: number; clutterAloft?: boolean }) {
    this.lodScale = look.lodScale;
    this.clutterAloft = look.clutterAloft ?? false;
    this.detailBoost = look.lodScale > 1;
    this.facadeRelief = look.facadeRelief;
    this.facadeKeep = look.facadeKeep;
    this.facadeSwap = look.facadeSwap;
    this.residentBudget = look.residentMb * 1048576;
    this.nearDetail = look.nearDetail;
    this.vegetation.setLodScale(look.lodScale);
  }
  /**
   * metres the haze stands further off (less than 0: nearer) for how built up the land is
   * (ThreeMap, densityReach.ts): the tiles load that much wider in 250 m steps: a step
   * out as soon as the haze starts out (it moves only into ground that is ready), a step in only once
   * the haze has come in all the way
   */
  densityMore = 0;
  /** something that casts the sun's shadow moved, came or went (the shadow map may redraw) */
  onShape: (object: THREE.Object3D) => void = () => {};
  revision = 0;
  /** how many times a street was broken: with `revision`, whenever the height of the ground may have changed */
  streetBreaks = 0;

  private readonly houses: TileBuildings;
  private readonly props: StreetProps;

  constructor(private uniforms: BaseUniforms, readonly options: WorldTilesOptions = defaultWorldOptions) {
    this.houses = new TileBuildings(this.inside());
    this.props = new StreetProps(this.inside());
    this.root.matrixAutoUpdate = false;
    this.roadMat = roadMaterial(uniforms, false, this.groundContact);
    this.railMat = roadMaterial(uniforms, true);
    this.standMat = standMaterial(uniforms);
    this.farMat = farBuildingMaterial(uniforms);
    this.selectFacadeProgram(uniforms.uSkin.value);
    // Airport glazing and old castle courts can share a chunk with
    // ordinary houses. Only those chunks need a per-building skin.
    this.perBuildingMat = new THREE.ShaderMaterial({
      name: 'PerBuildingFacade', uniforms: this.farMat.uniforms, uniformsGroups: this.farMat.uniformsGroups,
      vertexShader: this.farMat.vertexShader, fragmentShader: this.farMat.fragmentShader,
    });
    this.distantMat = distantFacadeMaterial(this.farMat);
    this.groundMat = groundMaterial(uniforms, this.groundContact);
    // landuse, landcover, park, and the airfields' paving on top
    // the land-use overlays are one mesh a tile (groundVector), in order inside it
    this.overlayMats = [overlayMaterial(uniforms, this.groundContact)];
    this.waterMat = waterMaterial(uniforms);
    this.vegetation = new VegetationRenderer(uniforms);
    if (!options.ownTiles) tileTemplate().then((t) => { this.template = t; });
    // Bound concurrent geometry builds and leave headroom for the renderer and driver.
    const cores = navigator.hardwareConcurrency || 4;
    const size = Math.min(3, Math.max(1, cores - 2));
    for (let i = 0; i < size; i++) {
      this.load.push(0);
      this.workerRestarts.push(0);
      if (!options.prebuiltTile) this.startWorker(i);
    }
    this.driveWorkers = size;
    this.mapWorkers = Math.max(size, Math.min(MAP_WORKERS, cores - 2));
  }

  /** What its parts may see of it: as it is when they look, not as it was when they were made. */
  private inside(): BuildingWorld & PropWorld {
    const world = this;
    return {
      tiles: world.tiles, uniforms: world.uniforms,
      get farMat() { return world.farMat; },
      get oldTown() { return world.oldTown; },
      get destruction() { return world.destruction; },
      get onDamage() { return world.onDamage; },
      get keepDownMs() { return world.keepDownMs; },
      onShape: (object) => world.onShape(object),
      damageTile: (live, deferRubble) => world.damageTile(live, deferRubble),
      groundAt: (lng, lat, atAltitude) => world.groundAt(lng, lat, atAltitude),
      raycastBuildings: (...args) => world.raycastBuildings(...args),
    };
  }

  /**
   * The open map stands still and wants several times the tiles the driving ring holds: there
   * the spare cores build too (up to MAP_WORKERS in all; 4 workers on 16 threads filled a
   * zoomed-out map in ~13 s, its edges last). Driving and flying keep to the first workers:
   * every building worker makes the frame dearer. The extra ones start when the map has more
   * to build than those hold, and go a while after it closes, once their jobs are done.
   */
  private mapCrew(open: boolean, now: number) {
    this.mapBuild = open;
    if (this.options.prebuiltTile && !this.workers.length) return;
    if (!(this.mapWorkers > this.driveWorkers)) return;
    if (open) {
      this.mapClosedAt = 0;
      if (this.load.length < this.mapWorkers && this.pending.size > this.driveWorkers * WORKER_QUEUE) {
        for (let i = this.load.length; i < this.mapWorkers; i++) {
          this.load[i] = 0;
          this.workerRestarts[i] = 0;
          this.startWorker(i);
        }
      }
      return;
    }
    if (this.load.length <= this.driveWorkers) return;
    if (!this.mapClosedAt) this.mapClosedAt = now;
    if (now - this.mapClosedAt < MAP_CREW_LINGER) return;
    for (let i = this.driveWorkers; i < this.load.length; i++) if (this.load[i] > 0) return;
    for (let i = this.driveWorkers; i < this.load.length; i++) {
      this.workers[i]?.terminate();
      const timer = this.restartTimers.get(i);
      if (timer) { clearTimeout(timer); this.restartTimers.delete(i); }
    }
    this.workers.length = Math.min(this.workers.length, this.driveWorkers);
    this.workerReady.length = Math.min(this.workerReady.length, this.driveWorkers);
    this.load.length = this.workerRestarts.length = this.driveWorkers;
  }

  /** how many of the workers take jobs now: all of them on the open map, else the first ones */
  private crew() {
    // Keep the normal in-flight limit when requests only read prepared tiles.
    if (this.options.prebuiltTile && !this.workers.length) return this.driveWorkers;
    return this.mapBuild ? this.workers.length : Math.min(this.workers.length, this.driveWorkers || this.workers.length);
  }

  private startWorker(index: number) {
    if (this.disposed) return;
    try {
      const worker = new Worker(new URL('../tiles/world.worker.ts', import.meta.url), { type: 'module' });
      this.workers[index] = worker;
      this.workerReady[index] = true;
      worker.onmessage = event => {
        if (this.disposed || this.workers[index] !== worker || !this.workerReady[index]) return;
        if (event.data.cached && this.jobs.has(event.data.id)) {
          this.workerCache.set(worker, new Set(event.data.cached));
        }
        this.receive(index, event.data);
        if (event.data.ok) this.workerRestarts[index] = 0;
      };
      worker.onerror = event => {
        event.preventDefault();
        if (this.workers[index] === worker && this.workerReady[index]) this.restartWorker(index, event.message);
      };
      worker.onmessageerror = () => {
        if (this.workers[index] === worker && this.workerReady[index]) this.restartWorker(index, 'Unreadable worker message');
      };
    } catch (error) {
      this.restartWorker(index, String(error));
    }
  }

  private restartWorker(index: number, reason: string) {
    if (this.disposed || this.restartTimers.has(index)) return;
    this.workerReady[index] = false;
    this.workers[index]?.terminate();
    for (const [id, job] of this.jobs) if (job.worker === index) this.releaseFetches(id);
    const released = releaseWorkerJobs(index, this.jobs, this.pending);
    this.load[index] = 0;
    const attempts = this.workerRestarts[index]++;
    const delay = Math.min(30000, 500 * 2 ** Math.min(attempts, 6));
    console.warn(`[world] restarting worker ${index}; released ${released.length} tiles`, reason);
    this.restartTimers.set(index, setTimeout(() => {
      this.restartTimers.delete(index);
      this.startWorker(index);
    }, delay));
  }

  /** One draw for all the trees, one for all the small plants (forest.ts). Before the first tile. */
  plantForests() {
    for (const forest of this.vegetation.plantForests()) this.root.add(caster(forest));
  }

  setMaterialSide(side: THREE.Side) {
    for (const m of [this.roadMat, this.railMat, this.standMat, this.farMat, this.perBuildingMat, this.distantMat, this.groundMat, this.waterMat, ...this.overlayMats]) m.side = side;
    this.vegetation.setSide(side);
    this.side = side;
    if (this.spireMaterial) this.spireMaterial.side = side;
    for (const live of this.held()) live.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
      if (m && m.uniforms?.uMap) m.side = side;
    });
  }

  /**
   * Floating origin. Scene x = east, z = south, in MapLibre meters at the
   * origin latitude, so custom layers and this world share one metric.
   */
  setOrigin(x01: number, y01: number, metersPer01: number) {
    this.groundContact.invalidate();
    this.origin01.set(x01, y01);
    this.metersPer01 = metersPer01;
    this.sceneScale = metersPer01 / WORLD_SIZE;
    for (const live of this.held()) this.place(live);
  }

  private place(live: Live) {
    const [cx, cy] = live.data.corner;
    const x01 = (cx + WORLD_SIZE / 2) / WORLD_SIZE;
    const y01 = (WORLD_SIZE / 2 - cy) / WORLD_SIZE;
    live.group.position.set((x01 - this.origin01.x) * this.metersPer01, 0, (y01 - this.origin01.y) * this.metersPer01);
    live.group.scale.set(this.sceneScale, 1, this.sceneScale);
    live.group.updateMatrix();
    // the group's own world matrix by hand: with matrixWorldAutoUpdate off (see install) three
    // never sets it, not even forced; forced, it still sets the children's from it
    live.group.matrixWorld.multiplyMatrices(this.root.matrixWorld, live.group.matrix);
    live.group.updateMatrixWorld(true);
  }

  /**
   * Stream tiles around the view. Pass `heading` (rad, 0 = north) so driving
   * prefers the road ahead. Pass `burst` during boot so the start ring fills
   * isotropically and GPU uploads drain faster before the player moves.
   * Pass `screen` (lng/lat west/south/east/north) for the top-down map so the
   * whole viewport rectangle is loaded — a circular radius empties the corners.
   * Pass `calm` during camera blends (intro fly-in / M open) so uploads stay tiny.
   */
  update(
    focus: LngLat,
    heading = 0,
    burst = false,
    screen?: { west: number; south: number; east: number; north: number },
    calm = false,
    /** where the player is: on the map, the tiles round them load first */
    player?: LngLat,
    destination?: { at: LngLat; radius: number; visualOnly?: boolean },
    flightDetail = 0,
    starting = false,
    busyFrame = false,
  ) {
    const hidden = globalThis.document?.hidden;
    if (this.disposed || !this.template || (hidden && !starting)) return;
    this.starting = starting;
    const o = this.options;
    // pull the load centre a few hundred metres forward so hitching stays behind the car
    // (boot: stay on the spawn so the whole first-lap ring is warm, not just ahead)
    const cosLat = Math.cos(focus[1] * Math.PI / 180);
    // fast, the load centre runs further ahead: 520 m plus six seconds of travel (the
    // speed from how far the player moved), so 500 km/h has ~4 km loaded ahead, not ~3
    // (the player, not the view: a map dragged about or the swoop down from it is no travel, and
    // tiles far off were built in full for it)
    const nowMove = performance.now(), mover = player ?? focus;
    if (this.moveAt && this.moveFrom) {
      const dt = (nowMove - this.moveAt) / 1000;
      if (dt > 0.05) {
        const moved = Math.hypot((mover[0] - this.moveFrom[0]) * METERS_PER_DEGREE * cosLat, (mover[1] - this.moveFrom[1]) * METERS_PER_DEGREE);
        // a jump (teleport, a new city) is not a speed (a saucer flat out does 250 m/s)
        const v = moved / dt < 450 ? moved / dt : 0;
        this.speed += (v - this.speed) * Math.min(1, dt / 1.5);
        this.moveAt = nowMove; this.moveFrom = [...mover];
      }
    } else { this.moveAt = nowMove; this.moveFrom = [...mover]; }
    // A separate flight corridor already leads the plane. Keep the surrounding
    // disc centred for banks and sudden turns, including the rear hemisphere.
    const aheadM = burst || screen || destination?.visualOnly ? 0 : 520 + Math.min(1300, this.speed * 6);
    const stream: LngLat = [
      focus[0] + Math.sin(heading) * aheadM / (METERS_PER_DEGREE * cosLat),
      focus[1] + Math.cos(heading) * aheadM / METERS_PER_DEGREE,
    ];
    // fast (a plane, a supercar flat out), the circle is wider too, in 300 m steps up to 900 m:
    // the fog ends ~2.3 km off in flight, and tiles at the side of a circle centred far ahead
    // came up inside it — the ground, then the houses, then the woods, layer by layer on the horizon
    // (and in flight at any speed, a hovering saucer too: the fog stands further off there)
    // (less wide when the haze is pulled in for a slow machine: hazeCut)
    const reachExtra = burst || starting ? 0 : Math.max(0, Math.round((Math.min(FAST_REACH, Math.max((this.speed - 40) * 9, 700 * flightDetail, 0)) - this.hazeCut) / 300) * 300);
    const more = burst || starting ? 0 : Math.round(this.reachMore / 250) * 250 + (this.densityMore > 0 ? Math.ceil(this.densityMore / 250) : Math.trunc(this.densityMore / 250)) * 250;
    // Keep the current view and a runway ahead, but drop speculative tiles
    // around the sides under pressure. Hysteresis avoids rebuilding the ring
    // immediately after eviction. Map and destination preparation keep priority.
    const compact = !screen && !starting && !burst && !destination?.visualOnly &&
      nowMove < this.compactUntil && flightDetail < 0.1 && this.speed < 40;
    const margin = compact ? Math.min(600, Math.max(0, o.loadRadius - 2200)) : 0;
    const loadRadius = o.loadRadius + reachExtra + more - margin;
    const unloadRadius = compact ? loadRadius + 250 : o.unloadRadius + reachExtra + more;
    const planKey = [o.zoom, loadRadius, unloadRadius, burst, calm, starting,
      Math.floor(mercatorX(focus[0]) * cosLat / 20), Math.floor(mercatorY(focus[1]) * cosLat / 20),
      Math.round(heading / 0.08), screen ? `${screen.west},${screen.south},${screen.east},${screen.north}` : '',
      player ? `${Math.round(player[0] * 2000)},${Math.round(player[1] * 2000)}` : '',
      destination ? `${destination.at}:${destination.radius}:${Boolean(destination.visualOnly)}` : '',
      (starting || this.bootHold) ? `${this.bootFullRadius}:${this.bootLiteRadius}:${this.startFullRadius}:${this.bootHold ? 1 : 0}` : ''].join(':');
    let wanted: PlannedTile[];
    let keep: Set<string>;
    let arrival: Set<string>;
    let ring: { at: LngLat; radius: number } | undefined;
    if (this.streamPlan?.key === planKey) {
      wanted = this.streamPlan.wanted;
      keep = this.streamPlan.keep;
      arrival = this.streamPlan.arrival;
    } else {
    keep = new Set<string>();
    arrival = new Set<string>();
    // wanted now, however far off: what the open map shows, the ring round the car on it, where one is being taken
    const atOnce = new Set<string>();
    if (screen) {
      // same pad for load + keep — old loadPad≪keepPad left edge tiles "kept" but never requested.
      // calm blend: tighter pad so we don't request a city block mid-lerp
      const pad = calm ? 500 : 1200;
      const dLng = pad / (METERS_PER_DEGREE * cosLat);
      const dLat = pad / METERS_PER_DEGREE;
      // Preserve collision detail around the car without upgrading the entire
      // boot panorama from lite to full just because the user opened M.
      const ring = player ? tilesAround(player, this.carRing(), o.zoom) : [];
      const inRing = new Set(ring.map((t) => t.key));
      // sort the view rectangle nearest the camera centre so panned-in tiles appear first
      const rect = tilesCovering(
        screen.west - dLng, screen.south - dLat,
        screen.east + dLng, screen.north + dLat,
        o.zoom, focus,
      );
      const inRect = new Set(rect.map((t) => t.key));
      wanted = [...rect, ...ring.filter((t) => !inRect.has(t.key))];
      this.ringKeys = inRing;
      for (const t of [...tilesCovering(screen.west, screen.south, screen.east, screen.north, o.zoom, focus), ...ring]) atOnce.add(t.key);
      for (const t of wanted) keep.add(t.key);
      // The loader's disc stays while this view is still the spawn. Otherwise the
      // first pan evicts the margin and the edges go empty again.
      if (this.bootHold) {
        const dx = (focus[0] - this.bootHold[0]) * METERS_PER_DEGREE * cosLat;
        const dy = (focus[1] - this.bootHold[1]) * METERS_PER_DEGREE;
        if (Math.hypot(dx, dy) < this.bootLiteRadius) {
          const held = new Set(wanted.map(tile => tile.key));
          for (const tile of tilesAround(this.bootHold, this.bootLiteRadius, o.zoom)) {
            keep.add(tile.key);
            if (!held.has(tile.key)) wanted.push(tile);
          }
        }
      }
    } else if (starting) {
      // The picture is still covered. Full detail only as far as a look around the
      // car; the rest of the disc is lite, so a pan of the map or a takeoff does
      // not build furniture for tiles the player will cross in a few seconds.
      const lookR = this.bootFullRadius || STARTUP_TILE_RADIUS;
      const fullR = Math.min(lookR, this.startFullRadius);
      const liteR = Math.max(lookR, this.bootLiteRadius || lookR);
      wanted = tilesAround(focus, liteR, o.zoom);
      this.bootHold = [focus[0], focus[1]];
      this.ringKeys = new Set<string>();
      for (const tile of wanted) {
        keep.add(tile.key);
        if (tile.distance <= fullR) this.ringKeys.add(tile.key);
      }
    } else {
      this.ringKeys = new Set<string>();
      wanted = tilesAround(stream, loadRadius, o.zoom);
      ring = { at: stream, radius: loadRadius };
      // prefer tiles in front of travel when several are equally near
      if (!burst) {
        const he = Math.sin(heading), hn = Math.cos(heading);
        const mx = mercatorX(stream[0]), my = mercatorY(stream[1]);
        const mScale = Math.cos(stream[1] * Math.PI / 180);
        // Score each tile once: in flight the plan is rebuilt several times a second.
        const span = tileSpan(o.zoom);
        const scores = new Map<PlannedTile, number>();
        for (const p of wanted) {
          const [cx, cy] = tileCorner(p.tile);
          const te = ((cx + span / 2) - mx) * mScale;
          const tn = ((cy - span / 2) - my) * mScale; // (mercator y grows to the north)
          scores.set(p, p.distance - Math.max(0, te * he + tn * hn) * 0.5);
        }
        wanted.sort((a, b) => scores.get(a)! - scores.get(b)!);
      }
      for (const t of tilesAround(focus, unloadRadius, o.zoom)) keep.add(t.key);
    }
    if (destination) {
      const priority = tilesAround(destination.at, destination.radius, o.zoom);
      const keys = new Set(priority.map(t => t.key));
      // (a plane flies on under the open map, whose own middle says nothing of its speed)
      if (screen || !destination.visualOnly) for (const key of keys) atOnce.add(key);
      if (destination.visualOnly) {
        const start = player ?? focus;
        const mx = mercatorX(start[0]), my = mercatorY(start[1]);
        const local = wanted.filter(t => distanceToTile(mx, my, t.tile, cosLat) < 1800);
        const localKeys = new Set(local.map(tile => tile.key));
        wanted = [...local, ...priority.filter(t => !localKeys.has(t.key)), ...wanted.filter(t => !localKeys.has(t.key) && !keys.has(t.key))];
      } else {
        wanted = [...priority, ...wanted.filter(t => !keys.has(t.key))];
        arrival = keys;
        for (const key of keys) this.ringKeys.add(key);
      }
    }
    for (const p of wanted) keep.add(p.key);
    this.streamPlan = { key: planKey, wanted, wantedKeys: new Set(wanted.map((t) => t.key)), keep, arrival, atOnce, ring };
    }
    // the small props of the tiles near the car (and near where it is going) go up now; on the
    // map the middle of the view is not the car, and from up there none of them is drawn
    this.detailAnchors = [player, destination?.visualOnly ? undefined : destination?.at, screen && player ? undefined : focus].filter((at): at is LngLat => !!at);
    for (const live of this.held()) if (live.deferred || live.playHold) this.releaseDetail(live);
    if (!calm) this.askPast();
    // Loaded tiles stay as long as there is memory for them: what is wanted now (in view, round
    // the car) is never let go, the rest goes oldest-needed first once the budget is full —
    // pan the map back, drive back, and it is still there. (Unloading everything outside the
    // current view or ring threw away tiles that took two seconds each to build.)
    const nowUse = performance.now();
    let resident = 0;
    for (const [key, live] of this.tiles) {
      if (keep.has(key)) live.usedAt = nowUse;
      resident += live.bytes + (live.retire?.bytes ?? 0);
    }
    for (const live of this.parked?.values() ?? []) resident += live.bytes;
    this.freeDoomed(calm || busyFrame ? 0.3 : 1);
    if (resident > this.residentBudget || this.uploadBacklog > 200) this.compactUntil = nowUse + 30000;
    if (resident > this.residentBudget && !calm) {
      // The unload ring is a cache, not a dependency. Never evict a wanted
      // tile, including arrivals and the player's ring on the overhead map.
      const protectedKeys = screen || starting || burst ? keep : this.streamPlan!.wantedKeys;
      const spare = [...this.tiles.values()].filter((l) => !protectedKeys.has(l.key) && !this.eraTiles.includes(l.key)).sort((a, b) => a.usedAt - b.usedAt);
      // a few a frame: dumping a map's worth at once hitches
      for (let n = 0; n < spare.length && n < 1 && resident > this.residentBudget; n++) {
        resident -= spare[n].bytes + (spare[n].retire?.bytes ?? 0);
        this.unload(spare[n].key, spare[n]);
      }
    }
    if (!calm) {
      // the map rectangle keeps its loaded tiles, not its unfinished loads: those took every
      // slot (each with its eight neighbours) and the tiles round the car waited behind them
      // A job not wanted any more (a tile the car has driven past) that no worker has
      // started yet goes too, even if its tile would still be kept once loaded: at full speed
      // those held the slots while the tiles ahead waited behind them
      const wantedKeys = this.streamPlan!.wantedKeys;
      for (const [key, job] of this.pending) {
        if (job.past) continue; // (the other ground of a visit to the past: asked for once, wanted till it is over)
        if (keep.has(key) && (wantedKeys.has(key) || (this.jobs.get(job.id)?.worker ?? 0) >= 0)) continue;
        this.cancel(job.id);
        this.pending.delete(key);
      }
    }
    const now = performance.now();
    // camera blends must stay smooth — never storm the GPU mid-lerp (was 5–7 FPS on M open)
    const mapBurst = !!screen && !calm;
    // the loader is covered: spare cores can build. Driving keeps the small crew.
    if (!hidden) this.mapCrew(mapBurst || starting, now);
    const crew = this.crew();
    // intro fly-in: zero new fetches / uploads — even one tower chunk was the 17 fps hitch
    // Let pending requests reach the startup pool size. Capping the queue at
    // the current crew would prevent mapCrew from ever seeing a backlog.
    const flightCap = calm ? 0 : hidden ? Math.min(o.maxInFlight, crew, BACKGROUND_BUILDS)
      : starting ? Math.min(o.maxInFlight, this.mapWorkers || Math.max(1, crew))
      : burst ? Math.min(o.maxInFlight, crew * 2)
      : mapBurst ? Math.max(o.maxInFlight, crew * 2) : Math.min(o.maxInFlight, crew * 3);
    // Lite tiles (no furniture, no bridge solve: about twice as quick to build) wherever the
    // car is not about to be: the map's rectangle outside the ring round the car, and, driving,
    // the far side of the load circle — at full speed the black edge came on faster than full
    // tiles were built. Within FULL_NEAR_M of the car (and where it is being taken, and the
    // start ring) a tile is full, replacing a lite one already there.
    const fmx = mercatorX(focus[0]), fmy = mercatorY(focus[1]);
    // ~12 s of travel for a full build to come in (500 km/h: ~2.7 km), the rest of the circle lite
    const fullNear = FULL_NEAR_M + Math.min(1700, this.speed * 12) * (1 - 0.72 * flightDetail);
    const fullLimit = starting ? Math.min(this.bootFullRadius || STARTUP_TILE_RADIUS, this.startFullRadius) : fullNear;
    // Fill gaps before rebuilding a present tile with detail, especially on
    // a plane or a zoom-out. Transfers still need their full tiles first.
    const gapsFirst = destination?.visualOnly && !arrival.size;
    const isFull = (plan: PlannedTile, away: number) => screen ? this.ringKeys.has(plan.key) : arrival.has(plan.key) || away <= fullLimit;
    // Before a landing map: the workers its own tiles leave free begin the detail round the spot offered.
    // They stood idle for six seconds, till the map opened, and the drive then waited as much longer.
    const detailNext = starting && this.startFullRadius < this.carRing();
    // Behind the loading screen, and till the vehicles are nearly in, every worker builds. After that as few
    // as will have each tile there before its lack shows (buildCrew.ts), and none new in a camera blend.
    this.still = calm;
    this.builders = null;
    if (!hidden && !starting && !burst && !this.allHands && !this.eraRush) {
      const took = this.buildTimes?.length ? this.buildTimes.reduce((sum, ms) => sum + ms, 0) / this.buildTimes.length / 1000 : BUILD_S;
      const unbuilt: Unbuilt[] = [];
      for (const plan of wanted) {
        const away = distanceToTile(fmx, fmy, plan.tile, cosLat), full = isFull(plan, away);
        const have = this.tiles.get(plan.key);
        if (have && !have.stale && !(have.data?.lite && full)) continue;
        const failed = this.failures.get(plan.key);
        if (failed && now < failed.at) continue;
        // (the times are of both kinds together, and a full tile takes about twice as long as a light one)
        const build = full ? took * 1.5 : took;
        // so far on will the player be by the time it could be there
        const on = this.speed * (build + AROUND_BUILD_S) / cosLat;
        const later = distanceToTile(fmx + Math.sin(heading) * on, fmy + Math.cos(heading) * on, plan.tile, cosLat);
        const left = this.streamPlan!.atOnce.has(plan.key) ? 0
          : screen || have && flightDetail > 0.5 && this.speed > FLY_BY ? Infinity
          : timeLeft(away, have ? DETAIL_SHOWS_M : this.hazeFar, this.speed, later);
        unbuilt.push({ key: plan.key, left, build });
      }
      this.builders = buildersFor(unbuilt, crew);
    }
    const upgrades: PlannedTile[] = [];
    // The second pass handles only postponed upgrades. Never postpone the
    // ground under the aircraft while filling a distant corridor.
    for (const pass of [wanted, upgrades]) for (const plan of pass) {
      const away = distanceToTile(fmx, fmy, plan.tile, cosLat);
      const full = isFull(plan, away) || detailNext && pass === upgrades;
      const have = this.tiles.get(plan.key);
      if (detailNext && pass === wanted && have?.data?.lite && !full && away <= this.carRing()) { upgrades.push(plan); continue; }
      if ((have && !have.stale && !(have.data?.lite && full)) || this.pending.has(plan.key)) continue;
      if (gapsFirst && pass === wanted && have && !have.stale && !screen && away > 800) {
        upgrades.push(plan);
        continue;
      }
      const failed = this.failures.get(plan.key);
      if (failed && now < failed.at) continue;
      if (this.pending.size >= flightCap) break;
      // One far off waits for its turn here, not among those under way: the next one needed soon finds a place.
      if (this.builders && this.pending.size >= 3 * (this.builders.get(plan.key) ?? 1)) continue;
      // Let the GPU catch up before building another distant tile. Ground
      // near the player and explicit destinations must remain schedulable.
      if (!screen && !burst && !starting && !full && !destination && this.uploadBacklog > 200) continue;
      // keep a couple of slots for the car ring, but don't starve the panned-in view
      if (screen && this.ringKeys.size && !this.ringKeys.has(plan.key)) {
        let far = 0;
        for (const k of this.pending.keys()) if (!this.ringKeys.has(k)) far++;
        if (far >= Math.max(2, flightCap - 2)) continue;
      }
      this.request(plan.key, plan.tile, !full);
    }
    this.pump();
    let budget = o.uploadsPerFrame;
    if (calm) {
      budget = 0;
    } else if (starting) {
      // Fill the upload queue while the renderer has room. A busy GPU still
      // gets the smaller batches. The same 5 ms CPU limit applies to both.
      budget = hidden ? 48 : this.uploadBacklog > 200 ? 4 : 16;
    } else if (this.eraRush) {
      budget = 24; // (the drive goes on meanwhile: the clock below bounds the frame)
    } else if (burst) {
      budget = 4;
    } else if (mapBurst) {
      // M-map / top-down: a still map can take more per frame than driving can (it used to
      // trickle in at 2), but not a storm (that was 5–7 FPS)
      budget = 6;
    } else {
      // chase: don't ramp with backlog — that was the mid-drive FPS dip while tiles stream in
      budget = busyFrame ? 1 : 2;
    }
    // wanted tiles first; the rest only when not calm (leftovers hitched the intro fly-in)
    const uploadDeadline = performance.now() + (starting ? 5 : this.eraRush ? 4 : mapBurst ? 4 : burst ? 4 : busyFrame ? 0.5 : 1.25);
    // every tile in view gets its ground, water and roads first, then the buildings and the
    // plants: one tile at a time (all its detail before the next one's ground) left the map
    // black for a minute behind a thousand queued steps
    const step = (live: Live) => { live.waiting.shift()!(); if (live.base > 0) live.base--; budget--; };
    for (const plan of wanted) {
      const live = this.tiles.get(plan.key);
      while (live && live.base > 0 && live.waiting.length && budget > 0 && performance.now() < uploadDeadline) step(live);
      if (budget <= 0) break;
    }
    for (const plan of wanted) {
      const live = this.tiles.get(plan.key);
      while (live && live.waiting.length && budget > 0 && performance.now() < uploadDeadline) step(live);
      if (budget <= 0) break;
    }
    if (budget > 0 && !calm) {
      for (const live of this.held()) {
        while (live.waiting.length && budget > 0 && performance.now() < uploadDeadline) step(live);
        if (budget <= 0) break;
      }
    }
    for (const [key, live] of this.tiles) {
      if (live.retire && this.coreShown(live)) {
        this.unload(key, live.retire);
        live.retire = undefined;
      }
    }
    // ease newly installed tiles in (unload still drops immediately — memory, not cosmetics)
    const nowFade = performance.now();
    const dt = this.lastFadeMs ? Math.min(0.05, (nowFade - this.lastFadeMs) / 1000) : 0;
    this.lastFadeMs = nowFade;
    if (dt > 0) {
      const step = dt / TILE_FADE_IN;
      for (const live of this.tiles.values()) if (live.fade < 1) live.fade = Math.min(1, live.fade + step);
    }
  }

  private url(template: string, tile: TileId) {
    return template.replace('{z}', String(tile.z)).replace('{x}', String(tile.x)).replace('{y}', String(tile.y));
  }

  /**
   * Bytes by url for the whole page: a tile, its eight neighbours and their reliefs are
   * fetched once here and handed to whichever worker builds (each worker used to fetch
   * and decode the same neighbours itself — every tile again and again). Vector tiles:
   * an empty buffer for none; a failed one throws. DEM images: null for none.
   */
  private bytes = new Map<string, Promise<ArrayBuffer | null>>();
  tileFetchTimeoutMs = 15_000;
  private fetching = new Map<string, { controller: AbortController; users: Set<number>; promise: Promise<ArrayBuffer | null> }>();
  /** on the map: the tiles round the player (they always get slots) */
  private ringKeys = new Set<string>();
  /** how fast the focus moves (m/s, smoothed): the faster, the further ahead tiles load */
  private speed = 0;
  private moveAt = 0;
  private moveFrom: LngLat | null = null;
  private fetchBytes(url: string, kind: 'vector' | 'dem', job: number) {
    const running = this.fetching.get(url);
    let hit = running?.promise ?? this.bytes.get(url);
    if (hit) {
      running?.users.add(job);
      this.bytes.delete(url); this.bytes.set(url, hit);
      while (this.bytes.size > 160) this.bytes.delete(this.bytes.keys().next().value!);
      return hit;
    }
    const controller = new AbortController();
    hit = fetch(url, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(this.tileFetchTimeoutMs)]) }).then((response) => {
      if (response.status === 204 || response.status === 404) return kind === 'dem' ? null : new ArrayBuffer(0);
      // a DEM that failed (429, 5xx) is not "no data": it is left to the worker, which retries
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.arrayBuffer();
    });
    const complete = () => { if (this.fetching.get(url)?.promise === hit) this.fetching.delete(url); };
    // A failure is not kept; completed data remains shared by neighbouring jobs.
    hit.then(complete, () => { complete(); if (this.bytes.get(url) === hit) this.bytes.delete(url); });
    this.fetching.set(url, { controller, users: new Set([job]), promise: hit });
    this.bytes.set(url, hit);
    while (this.bytes.size > 160) this.bytes.delete(this.bytes.keys().next().value!);
    return hit;
  }

  private releaseFetches(job: number) {
    for (const [url, entry] of this.fetching) {
      entry.users.delete(job);
      if (entry.users.size) continue;
      // Closing M must release actual network capacity, as well as worker slots.
      // A neighbour still needed by a driving tile keeps its shared request.
      entry.controller.abort();
      this.fetching.delete(url);
      if (this.bytes.get(url) === entry.promise) this.bytes.delete(url);
    }
  }

  /**
   * Jobs whose bytes are in, waiting for a worker. A worker gets a new job only when it has
   * fewer than WORKER_QUEUE: a build takes ~1-3 s, and a tile that just came into view must
   * not wait behind a queue dealt out before it appeared — each free worker takes the most
   * wanted ready job (the plan's order: in view first).
   */
  private ready: { id: number; key: string; tile: TileId; lite: boolean; era: string | null; vectorUrl: string; demUrl: string | null; demNeighbours: (string | null)[] | null; vectors: Record<string, ArrayBuffer>; demBytes: Record<string, ArrayBuffer | null> }[] = [];

  private pump() {
    const hidden = globalThis.document?.hidden;
    if (this.disposed || this.still || (hidden && !this.starting) || !this.ready?.length) return;
    this.ready = this.ready.filter((r) => this.pending.get(r.key)?.id === r.id && this.jobs.has(r.id));
    const order = new Map((this.streamPlan?.wanted ?? []).map((t, i) => [t.key, i]));
    const limit = (key: string) => this.builders ? this.builders.get(key) ?? 1 : 1e9;
    this.ready.sort((a, b) => limit(b.key) - limit(a.key) || (order.get(a.key) ?? 1e9) - (order.get(b.key) ?? 1e9));
    const queueSize = WORKER_QUEUE;
    // Include jobs already running when the tab went into the background.
    let busy = this.load.reduce((sum, n) => sum + n, 0);
    let slots = hidden ? BACKGROUND_BUILDS - busy : Infinity;
    while (this.ready.length && slots-- > 0) {
      let worker = -1, bestHits = -1;
      const next = this.ready[0];
      if (busy++ >= limit(next.key)) return;
      for (let i = 0, crew = this.crew(); i < crew; i++) {
        if (!this.workerReady[i] || this.load[i] >= queueSize) continue;
        const cache = this.workerCache?.get(this.workers[i]);
        let hits = 0;
        if (cache) {
          for (const url in next.vectors) if (cache.has(url)) hits++;
          for (const url in next.demBytes) if (cache.has(url)) hits++;
        }
        if (hits > bestHits) { worker = i; bestHits = hits; }
      }
      if (worker < 0) return;
      const r = this.ready.shift()!;
      this.jobs.set(r.id, { key: r.key, worker });
      this.load[worker]++;
      this.post(worker, r.id, r.tile, r.lite, r.era, r.vectorUrl, r.demUrl, r.demNeighbours, r.vectors, r.demBytes);
    }
  }

  /** The landmark whose past (landmarks/pastLooks) the tiles drawn are built for, without the houses that came later; null: today's. */
  private era: string | null = null;
  private eraTiles: string[] = [];
  /** the past being got ready behind today's view */
  private coming: string | null = null;
  /** The other ground of a visit to the past, whole and uploaded but not drawn: the past's before we go and while we
   *  look at today, today's while we are there. One takes the other's place within a frame. */
  private parked = new Map<string, Live>();
  /** The past is on its way: every worker builds, and what comes goes up at a steady pace while the drive goes on. */
  eraRush = false;

  /** Every tile held, drawn or parked. */
  private *held() {
    yield* this.tiles.values();
    if (this.parked) yield* this.parked.values();
  }

  /** Gets the ground of a landmark's past ready behind today's, the tiles named; eraShare tells how far it is. */
  prepareEra(era: string, keys: string[]) {
    this.coming = era;
    this.eraTiles = keys;
    this.eraRush = true;
    this.askPast();
  }

  private askPast() {
    if (!this.coming) return;
    for (const key of this.eraTiles) {
      const live = this.tiles.get(key), failed = this.failures.get(pastKey(key));
      if (!live || this.parked.has(key) || this.pending.has(pastKey(key)) || failed && performance.now() < failed.at) continue;
      this.request(key, live.tile, false, this.coming);
    }
  }

  /**
   * Into a landmark's past or back: at once where the other ground is parked. A tile without one (it came in during the
   * visit) is built again, the one there drawn until the new comes.
   */
  setEra(era: string | null, keys: string[]) {
    if (era === this.era) return;
    this.era = era;
    this.eraTiles = keys;
    this.coming = null;
    this.eraRush = false;
    for (const key of keys) {
      const live = this.tiles.get(key), asked = this.pending.get(key), other = this.parked.get(key);
      if (asked) { this.cancel(asked.id); this.pending.delete(key); }
      this.failures.delete(key);
      if (!live) continue;
      if (other) this.trade(key, live, other);
      // (turned back before the new one was in: the one there is right again)
      else live.stale = !live.stale;
    }
  }

  /** The parked tile and the one drawn change places. */
  private trade(key: string, out: Live, into: Live) {
    if (out.retire) { const old = out.retire; out.retire = undefined; this.unload(key, old); }
    this.resetSurfaces(out);
    this.falls?.forget(out.group);
    this.walls?.forget(out.group);
    into.group.visible = out.group.visible;
    out.group.visible = false;
    into.fade = 1;
    into.usedAt = out.usedAt;
    this.parked.set(key, out);
    this.tiles.set(key, into);
    this.memoX = -1;
    this.memoLive = null;
    this.onShape(out.group);
    this.onShape(into.group);
    this.revision++;
    this.onTile(key);
  }

  /** The visit is over, or is not to be: the other ground is not kept any more. */
  endEra() {
    for (const [key, job] of this.pending) if (job.past) { this.cancel(job.id); this.pending.delete(key); }
    for (const [key, live] of this.parked) { this.parked.delete(key); this.unload(key, live); }
    this.coming = null;
    this.eraTiles = [];
    this.eraRush = false;
  }

  /** How many of the tiles got ready (prepareEra) are whole and uploaded, 0…1. One not on the map is not waited for. */
  eraShare() {
    const wanted = this.eraTiles.filter((key) => this.tiles.has(key));
    if (!wanted.length) return 1;
    return wanted.filter((key) => {
      const live = this.parked.get(key);
      return live?.core && !live.waiting.length && live.group.children.every((o) => o.layers.mask !== 0);
    }).length / wanted.length;
  }

  /** `past`: the other ground of a visit to this landmark's past, to be parked behind the one drawn. */
  private request(key: string, tile: TileId, lite = false, past?: string) {
    const era = past ?? this.era;
    const read = era == null && this.options.prebuiltTile;
    if (!read && !this.options.prebuiltTile && !this.workerReady.some(Boolean)) return;
    if (past) key = pastKey(key);
    const id = this.nextId++;
    // no worker yet (-1): it gets one when its bytes are in and a worker is free (pump)
    this.jobs.set(id, { key, worker: -1 });
    this.pending.set(key, { id, key, tile, lite, past: past !== undefined });
    if (read) {
      void read(tile, lite).catch(() => null).then(data => {
        if (this.disposed || this.pending.get(key)?.id !== id || !this.jobs.has(id)) return;
        if (data) this.receive(-1, { id, ok: true, data });
        else this.buildTile(id, key, tile, lite, era);
      });
      return;
    }
    this.buildTile(id, key, tile, lite, era);
  }

  private buildTile(id: number, key: string, tile: TileId, lite: boolean, era: string | null) {
    if (!this.workers.length && this.options.prebuiltTile)
      for (let i = 0; i < this.driveWorkers; i++) this.startWorker(i);
    if (!this.workerReady.some(Boolean)) {
      this.receive(-1, { id, ok: false, error: 'No tile builder available' });
      return;
    }
    const size = 2 ** tile.z;
    const around = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => {
      const y = tile.y + dy;
      return y < 0 || y >= size ? null : { ...tile, x: ((tile.x + dx) % size + size) % size, y };
    });
    const vectorUrl = this.url(this.template!, tile);
    const demUrl = this.options.demTemplate ? this.url(this.options.demTemplate, tile) : null;
    const demNeighbours = this.options.demTemplate ? around.map((t) => (t ? this.url(this.options.demTemplate!, t) : null)) : null;
    // Both detail levels use the same road mask and shoreline neighbourhood.
    const vectorUrls = [vectorUrl, ...around.flatMap(t => t ? [this.url(this.template!, t)] : [])];
    const demUrls = [demUrl, ...(demNeighbours ?? [])].filter((u): u is string => !!u);
    // the bytes first (one fetch per url for the page), then the job; a neighbour that
    // fails is left to the worker, the tile's own failure fails the job as before
    const vectors: Record<string, ArrayBuffer> = {}, demBytes: Record<string, ArrayBuffer | null> = {};
    const gathered = Promise.all([
      ...vectorUrls.map((url) => this.fetchBytes(url, 'vector', id).then((b) => { if (b) vectors[url] = b; }, () => {})),
      ...demUrls.map((url) => this.fetchBytes(url, 'dem', id).then((b) => { demBytes[url] = b; }, () => {})),
    ]);
    void gathered.then(() => {
      // dropped (cancelled or the tile left the plan) while its bytes came: nothing to build
      if (this.disposed || this.pending.get(key)?.id !== id || !this.jobs.has(id)) return;
      this.ready.push({ id, key, tile, lite, era, vectorUrl, demUrl, demNeighbours, vectors, demBytes });
      this.pump();
    });
  }

  private post(worker: number, id: number, tile: TileId, lite: boolean, era: string | null, vectorUrl: string, demUrl: string | null, demNeighbours: (string | null)[] | null, vectors: Record<string, ArrayBuffer>, demBytes: Record<string, ArrayBuffer | null>) {
    try {
    // Queued jobs share the page cache. Only copy missing inputs for the
    // selected worker, never transfer (and detach) the page's originals.
    const target = this.workers[worker];
    const cached = this.workerCache.get(target);
    this.workerCache.delete(target);
    // Retain identities, not another byte copy. A late decoder failure must
    // never evict a newer successful request for the same URL.
    const job = this.jobs.get(id);
    if (job) job.sentDems = { ...demBytes };
    const transfer: ArrayBuffer[] = [];
    for (const inputs of [vectors, demBytes]) {
      for (const [url, bytes] of Object.entries(inputs)) {
        if (cached?.has(url)) delete inputs[url];
        else if (bytes) {
          const copy = bytes.slice(0);
          inputs[url] = copy;
          transfer.push(copy);
        }
      }
    }
    this.workers[worker].postMessage({
      type: 'world', id, tile, era,
      vectorUrl,
      vectorTemplate: this.template!,
      demTemplate: this.options.demTemplate,
      demUrl,
      demNeighbours,
      vectors, demBytes,
      options: { chunks: 4, inset: 0, grid: this.options.grid, region: this.options.region, lite,
        cityCenter: this.options.cityCenter,
        facadeSkin: this.uniforms.uSkin.value },
    }, transfer);
    } catch (error) {
      this.restartWorker(worker, String(error));
    }
  }

  private cancel(id: number) {
    const job = this.jobs.get(id);
    if (!job) return;
    this.releaseFetches(id);
    if (job.worker < 0) {
      // not dealt out yet: it just leaves the queue
      this.jobs.delete(id);
      this.ready = this.ready.filter((r) => r.id !== id);
      return;
    }
    this.workers[job.worker]?.postMessage({ type: 'cancel', id });
    this.jobs.delete(id);
    this.load[job.worker] = Math.max(0, this.load[job.worker] - 1);
  }

  private receive(_worker: number, message: { id: number; ok: boolean; invalidDems?: string[]; data?: WorldTileData; fetchMs?: number; buildMs?: number; error?: string; aborted?: boolean }) {
    const job = this.jobs.get(message.id);
    if (!job) return;
    this.jobs.delete(message.id);
    for (const url of message.invalidDems ?? []) {
      const current = this.bytes.get(url), sent = job.sentDems?.[url];
      if (current && sent) void current.then(bytes => {
        if (bytes === sent && this.bytes.get(url) === current) this.bytes.delete(url);
      }, () => {}); // fetchBytes already evicts rejected requests
    }
    if (job.worker >= 0) {
      this.load[job.worker] = Math.max(0, this.load[job.worker] - 1);
      // this worker is free for the next most wanted job
      this.pump();
    }
    const pending = this.pending.get(job.key);
    if (!pending || pending.id !== message.id) return;
    this.pending.delete(job.key);
    if (this.disposed) return;
    if (!message.ok || !message.data) {
      if (message.aborted) return;
      const prior = this.failures.get(job.key)?.count ?? 0;
      this.failures.set(job.key, { count: Math.min(prior + 1, 6), at: performance.now() + Math.min(60000, 1500 * 2 ** prior) });
      console.warn(`[world] tile ${job.key} failed`, message.error);
      return;
    }
    this.failures.delete(job.key);
    this.fetchTimes.push(message.fetchMs ?? 0);
    this.buildTimes.push(message.buildMs ?? 0);
    if (this.fetchTimes.length > 30) { this.fetchTimes.shift(); this.buildTimes.shift(); }
    if (!pending.past) { this.replace(job.key, message.data); return; }
    const key = `${pending.tile.z}/${pending.tile.x}/${pending.tile.y}`;
    if (this.tiles.has(key)) this.install(key, message.data, true);
  }

  /**
   * A tile, new or in place of the one there: a full one over a lite one leaves the lite drawn until the full is all
   * up (the same ground, roads and buildings: drawn twice, nothing shows), so nothing blinks out.
   */
  private replace(key: string, data: WorldTileData) {
    const old = this.tiles.get(key);
    if (old) {
      this.tiles.delete(key);
      this.memoX = -1;
      // The retiring tile is still drawn but no longer visited by camera culling.
      this.resetSurfaces(old);
      if (old.retire) { this.unload(key, old.retire); old.retire = undefined; }
    }
    this.install(key, data);
    const live = this.tiles.get(key);
    if (old && live) {
      live.retire = old;
      live.fade = 1;
      old.damage?.hideRubble();
      this.falls?.forget(old.group);
      this.walls?.forget(old.group);
    }
  }

  /**
   * The full tile shows all the lite one did: its ground, roads, houses and far plants are made
   * and drawn (warmed: ThreeMap keeps a mesh off every layer until then). The near clutter it
   * adds after does not count: the lite tile has none. Waiting for every step (the near props
   * too, two a frame shared by every tile) drew the same ground, roads and houses twice for
   * seconds after each upgrade.
   */
  private coreShown(live: Live) {
    if (!live.core) return false;
    for (const mesh of live.core) if (mesh.visible && mesh.parent && mesh.layers.mask === 0) return false;
    return true;
  }

  /** where small props are wanted now (the car, its destination, off the map the view's middle): see NEAR_DETAIL_M */
  private detailAnchors: LngLat[] = [];

  /** Queue the tile's held-back small props for upload once it is near one of the anchors. */
  private releaseDetail(live: Live) {
    // a lite tile is always past FULL_NEAR_M of the car, where none of this is drawn, and the full
    // tile that replaces it releases its own: uploaded and warmed here they were thrown away
    if (live.data.lite) return;
    for (const at of this.detailAnchors) {
      const distance = distanceToTile(mercatorX(at[0]), mercatorY(at[1]), live.tile, Math.cos(at[1] * Math.PI / 180));
      if (live.playHold && distance < NEAR_DETAIL_M) live.playHold = false;
      if (!live.deferred || distance >= (this.nearDetail ?? NEAR_DETAIL_M)) continue;
      live.waiting.push(...live.deferred);
      live.deferred = null;
      return;
    }
  }

  /** `aside`: not drawn, kept beside the tile there (prepareEra). */
  private install(key: string, data: WorldTileData, aside = false) {
    const group = new TileGroup();
    group.matrixAutoUpdate = false;
    // nothing in a tile moves by itself: its world matrices are set when it is placed and as
    // meshes join it (updateMatrixWorld(true) there); the renderer's walk skips the subtree
    group.matrixWorldAutoUpdate = false;
    group.name = `world ${key}`;
    const lampMap = new THREE.DataTexture(data.vegetation.lampLight, Math.sqrt(data.vegetation.lampLight.length), Math.sqrt(data.vegetation.lampLight.length), THREE.RedFormat, THREE.UnsignedByteType);
    // no mipmaps: generating them on the main thread hitchs every new tile on the first lap
    lampMap.minFilter = THREE.LinearFilter;
    lampMap.magFilter = THREE.LinearFilter;
    lampMap.generateMipmaps = false;
    lampMap.needsUpdate = true;
    const live: Live = {
      key, bytes: tileBytes(data), usedAt: performance.now(), tile: data.tile, data, group, waiting: [], deferred: null, playHold: false, buildings: [], surfaces: [], roads: null, roadDetail: [],
      disposables: [lampMap], extra: new Map(), props: new Map(), floraMeshes: null, propCells: null,
      footprintCells: null, footprintSeen: null, lampMap, spires: null, fade: 0, base: 2,
    };
    this.place(live);
    this.byGroup.set(group, live);
    this.root.add(group);
    if (aside) {
      group.visible = false;
      // its uploads before those of the tiles not yet in view (ThreeMap.warmGpu)
      group.userData.aside = true;
      this.parked.set(key, live);
    } else this.tiles.set(key, live);
    if (this.destruction && (this.destruction.tiles.has(key) ||
      this.destruction.welds.size && live.data.buildings.footprints.welds)) this.damageTile(live, true);
    this.memoX = -1;

    // Ground first, then water/roads — one waiting slot used to hitch a whole frame.
    live.waiting.push(() => {
      const g = data.ground;
      const terrain = this.lampLit(this.mesh(g.terrain, this.groundMat, false), live);
      live.surfaces.push(terrain.geometry);
      terrain.renderOrder = -4;
      group.add(terrain);
      live.disposables.push(terrain.geometry);
      g.layers.forEach((layer, i) => {
        if (!layer.index.length) return;
        const mesh = this.lampLit(this.mesh(layer, this.overlayMats[i], false), live);
        if (layer.edge) mesh.geometry.setAttribute('aEdge', new THREE.BufferAttribute(layer.edge, 1, true));
        if (layer.yard) mesh.geometry.setAttribute('aYard', new THREE.BufferAttribute(layer.yard, 1));
        live.surfaces.push(mesh.geometry);
        mesh.renderOrder = -3.9 + i * 0.1; // after the terrain, before water and roads
        group.add(mesh);
        live.disposables.push(mesh.geometry);
      });
      group.updateMatrixWorld(true);
    });
    live.waiting.push(() => {
      const g = data.ground;
      if (g.water.index.length) {
        const water = this.lampLit(this.mesh(g.water, this.waterMat, false), live);
        if (g.water.shore) water.geometry.setAttribute('aShore', new THREE.BufferAttribute(g.water.shore, 1));
        water.renderOrder = -3;
        live.surfaces.push(water.geometry);
        group.add(water);
        live.disposables.push(water.geometry);
      }
      if (data.streams.index.length) {
        // streams look like the rest of the water: away from a bank, no foam
        const streams = this.lampLit(this.mesh(data.streams, this.waterMat, false), live);
        streams.geometry.setAttribute('aShore', new THREE.BufferAttribute(new Float32Array(data.streams.positions.length / 3).fill(3), 1));
        streams.renderOrder = -3;
        live.surfaces.push(streams.geometry);
        group.add(streams);
        live.disposables.push(streams.geometry);
      }
      if (data.roads.index.length) {
        const roads = this.lampLit(this.mesh(data.roads, this.roadMat, false), live);
        live.surfaces.push(roads.geometry);
        roads.renderOrder = -1;
        group.add(roads);
        live.roads = roads;
        live.disposables.push(roads.geometry);
      }
      // Draw the edges before the road, the paint and ironwork just after it.
      for (const [detail, order] of [[data.roadEdges, -1.05], [data.roadMarks, -0.95]] as const) {
        if (!detail?.index.length) continue;
        const mesh = this.lampLit(this.mesh(detail, this.roadMat, false), live);
        live.surfaces.push(mesh.geometry);
        mesh.renderOrder = order;
        group.add(mesh);
        live.roadDetail.push(mesh);
        live.disposables.push(mesh.geometry);
      }
      if (data.rails?.index.length) {
        const rails = this.lampLit(this.mesh(data.rails, this.railMat, true), live);
        live.surfaces.push(rails.geometry);
        rails.renderOrder = -1;
        group.add(rails);
        live.disposables.push(rails.geometry);
      }
      if (data.stands) {
        // a stadium's stands: one solid mesh, in the shadows like the houses
        const stands = this.lampLit(caster(this.mesh(data.stands, this.standMat, false)), live);
        group.add(stands);
        live.disposables.push(stands.geometry);
      }
      group.updateMatrixWorld(true);
      live.baseMeshes = group.children.slice();
    });
    // buildings, then the plants batch by batch (each re-queues itself until done)
    const detail: (() => void)[] = [];
    for (const chunk of data.buildings.chunks) detail.push(() => this.addChunk(live, chunk));
    if (live.damage?.pendingRubble) {
      // Share the existing upload budget and cancellation on tile eviction.
      const restore = () => {
        live.damage!.restoreRubble();
        if (live.damage!.pendingRubble) live.waiting.unshift(restore);
      };
      detail.push(restore);
    }
    live.floraMeshes = [];
    /** False when some of it is drawn by itself, from buffers of its own. */
    const addProps = (meshes: THREE.InstancedMesh[]) => {
      let planted = true;
      for (const mesh of meshes) {
        // Give the disposal queue a chance to yield between instanced batches.
        live.disposables.push(mesh);
        if (this.vegetation.plant(mesh, group, live)) {
          // drawn with every other tile's plants; here it stays for what shoots, burns and fells them
          const list = live.props.get(mesh.name);
          if (list) list.push(mesh); else live.props.set(mesh.name, [mesh]);
          this.props.charPlanted(live, mesh);
          this.onShape(mesh);
          continue;
        }
        planted = false;
        this.lampLit(caster(mesh), live);
        if (mesh.castShadow && (mesh.userData.floraExtent || fadesByInstance(mesh))) (live.fadeProps ??= []).push(mesh);
        mesh.visible = true;
        group.add(mesh);
        mesh.updateMatrixWorld(true);
        const list = live.props.get(mesh.name);
        if (list) list.push(mesh); else live.props.set(mesh.name, [mesh]);
        if (live.damage && mesh.name in data.buildings.accents) live.damage.clearProps(mesh);
        if (mesh.name.startsWith('flora')) {
          live.floraMeshes!.push(mesh);
          this.props.charPlanted(live, mesh);
        }
      }
      return planted;
    };
    // one batch a step (each re-queues itself until its part is done), then `last`. Plants only take
    // rows in the forest's table: as many batches as fit into PLANT_STEP. (A tile has fifty or so,
    // and a frame is given two steps: from a jet the ground lay bare for two kilometres of flight,
    // and the trees stood up under the nose.)
    const propUpload = (part: 'far' | 'near', last: () => void) => {
      const steps = this.vegetation.buildSteps(data.vegetation, data.metersScale, part);
      const upload = () => {
        const until = performance.now() + PLANT_STEP;
        for (let planted = true; planted;) {
          const step = steps.next();
          if (step.done) { last(); return; }
          planted = addProps(step.value) && performance.now() < until;
        }
        live.waiting.unshift(upload);
      };
      return upload;
    };
    // what shows at any distance: the trees, the fountains, the statues' bases
    detail.push(propUpload('far', () => {
      if (this.spiresOn) this.buildSpires(live);
      live.core = group.children.filter((child): child is THREE.Mesh => (child as THREE.Mesh).isMesh);
    }));
    live.waiting.push(...detail);
    // what is only drawn near (the small plants, fences, lamps, street and roof clutter) waits
    // until the tile is near the car: see NEAR_DETAIL_M
    live.deferred = [propUpload('near', () => addProps(this.vegetation.buildAccents(data.buildings.accents, data.metersScale)))];
    live.playHold = true;
    this.releaseDetail(live);
    if (aside) return;
    // Gameplay may read this tile now: features and DEM are final.
    this.revision++;
    this.onTile(key);
  }

  /** Relief went on or off: every world mesh's culling sphere moves with its ground. */
  refitSpheres(exaggeration: number) {
    this.root.traverse(object => {
      const geometry = (object as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
      if (geometry?.userData.groundSpan) liftSphere(geometry, exaggeration);
    });
    this.onShape(this.root);
  }

  private mesh(data: MeshData, material: THREE.Material, uvs: boolean) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geometry.setAttribute('aGround', new THREE.BufferAttribute(data.ground, 1));
    if (data.colors) geometry.setAttribute('aColor', new THREE.BufferAttribute(data.colors, 3, true));
    if (uvs && data.uvs) geometry.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
    geometry.setIndex(new THREE.BufferAttribute(data.index, 1));
    if (data.cells) {
      geometry.index!.setUsage(THREE.DynamicDrawUsage);
      geometry.userData.selection = new SurfaceSelection(data.cells, data.index);
    }
    plainSphere(geometry, data.bounds);
    // The ground lifts in the vertex shader (aGround·uExag): the culling sphere follows it.
    liftSphere(geometry, this.uniforms.uExag.value);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.matrixAutoUpdate = false;
    return mesh;
  }

  /**
   * The materials are shared by every tile; each tile has its own street-light map
   * and fade. Hand them to the material right before it draws.
   *
   * A change re-sends every uniform of the material (the façades have hundreds: shots,
   * fires, skins), so only what this draw needs: the fade when it differs from the draw
   * before (that one set it), the light map only while the lamps are on (the shaders do
   * not read it by day). It used to re-send on every change of tile, many times a frame.
   * At night the map still changes from tile to tile: the houses of one tile are drawn one
   * after another (drawOrder.ts) so that happens once per tile.
   */
  private lampLit<T extends THREE.Mesh>(mesh: T, live: Live): T {
    mesh.onBeforeRender = (_renderer, _scene, _camera, _geometry, material) => {
      const uniforms = (material as THREE.ShaderMaterial).uniforms;
      if (!uniforms) return;
      let changed = false;
      if (uniforms.uBrokenStreet) {
        const texture = live.damage?.streets?.texture ?? null;
        if (texture !== uniforms.uBrokenStreet.value) {
          uniforms.uBrokenStreet.value = texture;
          changed = true;
        }
      }
      if (uniforms.uTileFade && uniforms.uTileFade.value !== live.fade) {
        uniforms.uTileFade.value = live.fade;
        changed = true;
      }
      if (uniforms.uLampMap && uniforms.uLampMap.value !== live.lampMap && (this.uniforms.uLampOn.value >= 0.01 || !uniforms.uLampMap.value)) {
        uniforms.uLampMap.value = live.lampMap;
        changed = true;
      }
      if (changed) (material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
    };
    this.onMesh(mesh);
    return mesh;
  }

  /** Several stretches of an index in one call (WEBGL_multi_draw): houses can be drawn by squares, nearest first. */
  multiDraw = false;

  /**
   * Draw a chunk of houses by the squares cullBuildings chose. In the frame itself only: the shadow
   * maps have materials of their own, the upload queue draws in another scene, and the walls that
   * fall off a house borrow its callback for their own geometry.
   */
  private drawInRuns(mesh: THREE.Mesh) {
    const { geometry, onBeforeRender: light } = mesh, runs = geometry.userData.runs as HouseRuns | undefined;
    if (!runs) return;
    mesh.onBeforeRender = (renderer, scene, camera, drawn, material, group) => {
      light(renderer, scene, camera, drawn, material, group);
      if (runs.draws && drawn === geometry && scene === this.root.parent
        && (material === this.farMat || material === this.distantMat || material === this.perBuildingMat)) runs.begin(geometry);
    };
    mesh.onAfterRender = renderer => runs.end(renderer, geometry);
  }

  private addChunk(live: Live, chunk: HouseChunk) {
    const geometry = houseGeometry(chunk);
    live.bytes += installFacadeIndex(geometry, chunk, this.uniforms.uSkin.value);
    // aGround*uExag lifts walls in the vertex shader (not in positions): the sphere is
    // raised to the chunk's ground, else a city 600 m up culls the houses by the car.
    if (chunk.bounds) {
      const [x0, y0, z0, x1, y1, z1, lo, hi] = chunk.bounds;
      const box = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
      geometry.boundingBox = box;
      geometry.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      geometry.userData.baseSphere = geometry.boundingSphere.clone();
      geometry.userData.groundSpan = [lo, hi];
    } else geometry.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(chunk.cx, chunk.maxHeight / 2, chunk.cz),
      Math.hypot(chunk.radius * Math.SQRT2, chunk.maxHeight) + 20,
    );
    liftSphere(geometry, this.uniforms.uExag.value);
    if (chunk.ownStyles) geometry.userData.perBuildingSkin = true;
    const material = chunk.ownStyles ? this.perBuildingMat : this.farMat;
    const mesh = this.lampLit(caster(new THREE.Mesh(geometry, material)), live);
    this.drawInRuns(mesh);
    mesh.matrixAutoUpdate = false;
    mesh.visible = true;
    live.group.add(mesh);
    mesh.updateMatrixWorld(true);
    live.buildings.push(mesh);
    live.disposables.push(geometry);
  }

  /** what the tiles taken out still hold on the GPU, waiting to be freed */
  private doomed: { dispose(): void }[] = [];
  private disposeResource(resource: { dispose(): void }) {
    if (resource instanceof THREE.InstancedMesh) this.vegetation.releaseMesh(resource);
    else resource.dispose();
  }
  /** Free some of it: for about `ms`, every frame. */
  private freeDoomed(ms: number) {
    // (the streaming tests run this on a bare object, without the fields)
    if (!this.doomed?.length) return;
    const until = performance.now() + ms;
    let n = 0;
    do { this.disposeResource(this.doomed.pop()!); } while (this.doomed.length && (++n % 4 !== 0 || performance.now() < until));
  }

  /** Retire a map over several frames. The caller owns the per-frame tile budget. */
  releaseTiles(limit: number) {
    for (const [key, live] of this.tiles) {
      if (limit-- <= 0) break;
      this.unload(key, live);
    }
    this.flushDisposals();
    return this.tiles.size === 0;
  }

  private flushDisposals() {
    for (const resource of this.doomed) this.disposeResource(resource);
    this.doomed.length = 0;
  }

  private unload(key: string, live: Live) {
    this.falls?.forget(live.group);
    this.walls?.forget(live.group);
    if (live.retire) { const old = live.retire; live.retire = undefined; this.unload(key, old); }
    this.props.forget(live);
    this.root.remove(live.group);
    this.vegetation?.clearPlants(live.group);
    this.onShape(live.group);
    live.waiting.length = 0; // never uploaded
    live.deferred = null;
    live.playHold = false;
    live.buildings.length = 0;
    // its buffers and textures are freed a few a frame (see freeDoomed): a tile's worth at once
    // was up to 9.5 ms in one frame; out of the scene already, nothing draws them meanwhile
    if (this.disposed) for (const d of live.disposables) this.disposeResource(d);
    else for (const d of live.disposables) this.doomed.push(d);
    live.disposables = [];
    if (this.tiles.get(key) === live) { this.tiles.delete(key); this.memoX = -1; }
    if (this.memoLive === live) this.memoLive = null;
    this.revision++;
  }

  private readonly buildingBox = new THREE.Box3();

  private resetSurfaces(live: Live) {
    for (const geometry of live.surfaces) {
      const selection = geometry.userData.selection as SurfaceSelection | undefined;
      if (selection) live.bytes += selection.release(geometry);
      geometry.setDrawRange(0, Infinity);
    }
  }

  /**
   * Cull only the main pass. Off-camera buildings can still cast visible shadows. The surfaces'
   * indices are cut to the cells in view: with a margin while the view is `sweeping`, and what is
   * left over after that is cut away `trimBytes` a frame (in flight; Infinity: on the ground, see STREET_TRIM).
   */
  cullBuildings(clip: THREE.Matrix4, eye: THREE.Vector3, far: number, allowDistant = false, sweeping = false, trimBytes = Infinity) {
    const flying = trimBytes !== Infinity;
    if (!flying) trimBytes = STREET_TRIM;
    const u = this.uniforms;
    // The full shader can cut away any wall between the camera and the car.
    const keepFull = allowDistant && u.uXray.value > 0.5 ? eye.distanceTo(u.uCar.value) + 8 : 0;
    this.frustum.setFromProjectionMatrix(clip);
    // Only the surface index cache gets a margin. The camera, tile bounds,
    // buildings and props still use the real view on every frame.
    const { wide, tall, spare } = flying ? FLIGHT_SWEEP : STREET_SWEEP;
    const wider = () => this.sweepFrustum.setFromProjectionMatrix(this.sweepClip.makeScale(wide, tall, 1).multiply(clip));
    let margin = sweeping ? wider() : undefined;
    for (const forest of this.vegetation?.forests ?? []) forest.choose(this.frustum, u.uFogFar.value);
    const box = this.buildingBox, scale = this.sceneScale, relief = this.uniforms.uExag.value;
    for (const live of this.tiles.values()) {
      if (!live.group.visible) continue;
      const origin = live.group.position;
      // LOD has already selected the active instances. Keep the shadow layer
      // independent and leave zero masks under control of the upload queue.
      if (live.fadeProps) for (const mesh of live.fadeProps) {
        if (!mesh.visible || !mesh.layers.isEnabled(SHADOW_LAYER)) continue;
        if (!mesh.frustumCulled || (this.frustum.intersectsObject(mesh) && propInView(mesh, this.frustum))) mesh.layers.enable(0);
        else mesh.layers.disable(0);
      }
      // Keep layer masks (GPU uploads) and visibility (road LOD) independent.
      // Surfaces do not cast shadows. Select only camera-facing regions.
      for (const geometry of live.surfaces) {
        if (geometry.userData.hiddenByDetail) continue;
        const bounds = geometry.boundingBox, span = geometry.userData.groundSpan;
        if (!bounds || !span) continue;
        const { min, max } = bounds;
        box.min.set(origin.x + min.x * scale, min.y + span[0] * relief, origin.z + min.z * scale);
        box.max.set(origin.x + max.x * scale, max.y + span[1] * relief, origin.z + max.z * scale);
        box.expandByScalar(2);
        const hit = this.frustum.intersectsBox(box);
        const selection = geometry.userData.selection as SurfaceSelection | undefined;
        if (hit && selection) {
          const index = geometry.index!;
          const version = index.version;
          // A tile new in view stays whole till its turn in flight, where many come at once. On the
          // ground it is cut straight away, and only what is left over waits for the next frame.
          if (!flying && trimBytes <= 0) margin ??= wider();
          live.bytes += selection.update(geometry, this.frustum, box, origin, scale, relief, margin, !flying || trimBytes > 0, spare);
          if (index.version !== version) {
            // A partial copy uploads its written prefix; restoring the source uploads all of it.
            trimBytes -= (index.updateRanges[0]?.count ?? index.count) * index.array.BYTES_PER_ELEMENT;
          }
        } else {
          if (selection && !sweeping) live.bytes += selection.release(geometry);
          geometry.setDrawRange(0, hit ? Infinity : 0);
        }
      }
      for (const mesh of live.buildings) {
        const { boundingBox, userData } = mesh.geometry;
        // A zero mask belongs to the GPU upload queue.
        if (!boundingBox || !mesh.layers.isEnabled(SHADOW_LAYER)) continue;
        const { min, max } = boundingBox, span = userData.groundSpan;
        box.min.set(origin.x + min.x * scale, min.y + span[0] * relief, origin.z + min.z * scale);
        box.max.set(origin.x + max.x * scale, max.y + span[1] * relief, origin.z + max.z * scale);
        box.expandByScalar(2);
        const distance = box.distanceToPoint(eye);
        userData.facadeFar = distance >= (this.facadeRelief ?? 180);
        mesh.geometry.setDrawRange(0, userData.facadeFar ? userData.baseIndexCount : userData.fullIndexCount ?? Infinity);
        const runs = userData.runs as HouseRuns | undefined, inRuns = runs && this.multiDraw;
        if (runs) runs.draws = 0;
        if (this.frustum.intersectsBox(box) && distance <= far
          && (!inRuns || runs.choose(mesh.geometry, this.frustum, box, eye, origin, scale))) {
          mesh.layers.enable(0);
          mesh.renderOrder = chunkOrder(live.order ?? 0, distance);
          // Independent of the 180 m relief cut. Use the closest point of the
          // entire batch and hysteresis so the shader won't flap at the boundary.
          const threshold = mesh.material === this.distantMat ? (this.facadeKeep ?? 450) : (this.facadeSwap ?? 550);
          const distant = allowDistant && distance > Math.max(keepFull, threshold)
            && !(u.uFireCount.value && intersectsFacadeEffect(box, u.uFireBounds.value))
            && !(u.uShotCount.value && intersectsFacadeEffect(box, u.uShotBounds.value));
          if (this.distantMat) mesh.material = distant ? this.distantMat : userData.perBuildingSkin ? this.perBuildingMat : this.farMat;
        } else mesh.layers.disable(0);
      }
    }
  }

  private *contactTiles() {
    for (const live of this.tiles.values()) {
      const shown = live.retire ?? live;
      if (shown.core) yield shown;
    }
  }

  /**
   * Trees' level of detail per tile, from the camera: `eye` in scene space,
   * `above` the camera's height over the ground (m). The distance is to the
   * nearest point of the tile, so the tile under the car is always detailed.
   */
  updateFloraDetail(eye: THREE.Vector3, above: number, flight = 0) {
    this.groundContact.update(eye, above, this.sceneScale, this.contactTiles());
    // (from the air the small plants and the clutter go sooner: eased every frame, not in the steps
    // below. High thins its plants less; only Ultra keeps the clutter: a fence post is under a
    // pixel from a plane, and there were 200 thousand triangles of such things in view)
    const whole = (this.lodScale ?? 1) > 1;
    const floraScale = 1 + (whole ? 0.75 : 1.5) * flight;
    this.vegetation.setFloraScale(floraScale);
    this.vegetation.setAloft(this.clutterAloft ? 0 : flight);
    this.vegetation.aimForests(eye, above, floraScale);
    // only after 4 m of camera travel (or a new tile, the lamps going on, half a second):
    // the thresholds are hundreds of metres, and the walk over every batch took ~6% of a frame
    const d = this.detailAt, now = performance.now(), beams = this.vegetation.beamsShown;
    const travel = Math.hypot(eye.x - d.x, eye.z - d.z);
    const climb = Math.abs(above - d.above);
    if (d.revision === this.revision && d.beams === beams) {
      if (flight > 0.22 && travel < 45 && climb < 35 && now - d.time < 85) return;
      if (travel < 4 && climb < 4 && Math.abs(flight - d.flight) < 0.03 && now - d.time < 500) return;
    }
    Object.assign(d, { x: eye.x, z: eye.z, above, flight, revision: this.revision, beams, time: now });
    const detail = this.lodScale ?? 1;
    const roadReach = ROAD_DETAIL * (1 - 0.44 * flight) * detail;
    for (const live of this.tiles.values()) {
      if (!live.group.visible) continue;
      // small props by the tile's nearest point: across the ground only (a roof prop may be
      // level with the camera), less the tallest roofs from a camera high above (the map)
      const span = tileSpan(live.tile.z) * this.sceneScale;
      const gx = live.group.position.x, gz = live.group.position.z;
      const px = Math.max(gx - eye.x, 0, eye.x - gx - span), pz = Math.max(gz - eye.z, 0, eye.z - gz - span);
      const lift = Math.max(0, above - 60);
      this.vegetation.propDetail(live.props, Math.hypot(px, pz, lift), (mesh, bounds) => {
        if (bounds) {
          const dx = Math.max(gx + bounds[0] * this.sceneScale - eye.x, 0, eye.x - gx - bounds[2] * this.sceneScale);
          const dz = Math.max(gz + bounds[1] * this.sceneScale - eye.z, 0, eye.z - gz - bounds[3] * this.sceneScale);
          // (thousands of roof cells at once: a root, for Math.hypot is a call that makes garbage)
          return Math.sqrt(dx * dx + dz * dz);
        }
        // instances stand in the tile's frame, as the plants' bounds (scaled the same way)
        const m = mesh.instanceMatrix.array;
        let best = Infinity;
        for (let i = 0; i < mesh.count; i++) {
          const dx = gx + m[i * 16 + 12] * this.sceneScale - eye.x, dz = gz + m[i * 16 + 14] * this.sceneScale - eye.z;
          best = Math.min(best, dx * dx + dz * dz);
        }
        return Math.sqrt(best + lift * lift);
      });
      // the tile's houses drawn one after another, nearest tiles first: one change of the
      // shared façade material's lamp map per tile, not per chunk (see drawOrder.ts; the
      // chunks' own places within it are set as they are culled)
      live.order = tileBuildingOrder(Math.hypot(gx + span / 2 - eye.x, gz + span / 2 - eye.z));
      const nearRoads = Math.hypot(px, pz, above) < roadReach;
      for (const mesh of live.roadDetail) if (mesh.visible !== nearRoads) {
        mesh.visible = nearRoads;
        mesh.geometry.userData.hiddenByDetail = !nearRoads;
        const selection = mesh.geometry.userData.selection as SurfaceSelection | undefined;
        if (!nearRoads && selection) live.bytes += selection.release(mesh.geometry);
      }
      const meshes = live.floraMeshes;
      if (!meshes?.length) continue;
      for (const mesh of meshes) {
        const b = mesh.userData.lodBounds as number[];
        const x0 = live.group.position.x + b[0] * this.sceneScale;
        const z0 = live.group.position.z + b[1] * this.sceneScale;
        const x1 = live.group.position.x + b[2] * this.sceneScale;
        const z1 = live.group.position.z + b[3] * this.sceneScale;
        const dx = Math.max(x0 - eye.x, 0, eye.x - x1), dz = Math.max(z0 - eye.z, 0, eye.z - z1);
        const distance = Math.hypot(dx, dz);
        this.vegetation.floraDetail(mesh, distance, above, floraScale);
        // lodBounds contains trunk positions. Leave room for crowns and camera
        // movement between LOD updates, and preserve the small-plant cutoff.
        mesh.visible = mesh.userData.floraLevel !== 'hidden' && distance < this.uniforms.uFogFar.value + 80;
      }
    }
  }

  /** Street lamps' cones of light drawn (lit at night) or left out. */
  setLampBeams(on: boolean) {
    this.vegetation.setBeams(on);
  }

  cullBeyond(focus: LngLat, distance: number) {
    const mx = mercatorX(focus[0]), my = mercatorY(focus[1]);
    const cos = Math.cos(focus[1] * Math.PI / 180);
    for (const live of this.tiles.values()) {
      const visible = distanceToTile(mx, my, live.tile, cos) <= distance;
      if (!visible && live.group.visible) this.resetSurfaces(live);
      live.group.visible = visible;
    }
  }

  /** Ground, water and roads ready to show, including an old lite tile
   * retained while its full replacement is uploading. */
  baseReady(tile: PlannedTile) {
    const live = this.tiles.get(tile.key);
    if (!live) return false;
    const base = live.retire ?? live;
    if (base.base > 0) return false;
    for (const mesh of base.baseMeshes ?? base.group.children) {
      if (mesh.renderOrder < 0 && mesh.layers.mask === 0) return false;
    }
    return true;
  }

  /** The flight plan includes the entire surrounding disc. Measure from
   * the eye, not the predicted position (plan distances use different origins). */
  flightCoverage(eye: LngLat, limit: number) {
    if (!this.streamPlan) return limit;
    const x = mercatorX(eye[0]), y = mercatorY(eye[1]);
    const scale = Math.cos(eye[1] * Math.PI / 180);
    let reach = limit;
    for (const plan of this.streamPlan.wanted) {
      const d = distanceToTile(x, y, plan.tile, scale);
      if (d < reach && !this.baseReady(plan)) reach = d;
    }
    return reach;
  }

  /**
   * The land as the picture shows it, m from the eye and at most `limit`: how far off the nearest of
   * it is that is not ready (haze.ts, gapAside: out of the picture a gap counts as further), and
   * where the circle of tiles ends.
   */
  landAhead(eye: LngLat, limit: number, view: LandView) {
    if (!this.streamPlan) return { ready: limit, end: limit };
    const { wanted, ring } = this.streamPlan;
    const x = mercatorX(eye[0]), y = mercatorY(eye[1]), scale = Math.cos(eye[1] * Math.PI / 180);
    const span = tileSpan(this.options.zoom);
    let ready = limit;
    for (const plan of wanted) {
      const d = distanceToTile(x, y, plan.tile, scale);
      if (d >= ready || this.baseReady(plan)) continue;
      const [west, north] = tileCorner(plan.tile);
      ready = Math.min(ready, d + gapAside(west - x, north - span - y, span, view));
    }
    const end = ring ? circleAhead((x - mercatorX(ring.at[0])) * scale, (y - mercatorY(ring.at[1])) * scale, ring.radius, view) : limit;
    return { ready, end: Math.min(limit, end) };
  }

  /**
   * How built up the land at the haze's edge is (densityReach.ts): building triangles
   * per km² of the loaded tiles under a ring of points 0.55-0.95 of `far` off the eye,
   * those ahead (`heading`, rad from north) weighing three times those behind; and the
   * share of the ring loaded at all.
   */
  builtUpAround(eye: LngLat, heading: number, far: number) {
    const cosLat = Math.cos(eye[1] * Math.PI / 180);
    const edgeM = tileSpan(this.options.zoom) * cosLat;
    let sum = 0, weight = 0, all = 0;
    for (const share of [0.55, 0.75, 0.95]) {
      const r = far * share;
      for (let i = 0; i < 16; i++) {
        const a = heading + i * Math.PI / 8;
        const w = 2 + Math.cos(i * Math.PI / 8);
        all += w;
        const live = this.liveAt(eye[0] + Math.sin(a) * r / (METERS_PER_DEGREE * cosLat), eye[1] + Math.cos(a) * r / METERS_PER_DEGREE);
        if (!live) continue;
        sum += trianglesPerKm2(live.data.buildings.stats.triangles, edgeM) * w;
        weight += w;
      }
    }
    return { perKm2: weight ? sum / weight : 0, share: all ? weight / all : 0 };
  }

  /** Hide tiles wholly outside the lng/lat rectangle (top-down map: keep the screen filled). */
  cullOutside(west: number, south: number, east: number, north: number) {
    for (const live of this.tiles.values()) {
      const [x0, y0] = tileCorner(live.tile);
      const span = tileSpan(live.tile.z);
      const tw = lngFromMercator(x0);
      const te = lngFromMercator(x0 + span);
      const tn = latFromMercator(y0);
      const ts = latFromMercator(y0 - span);
      const visible = te >= west && tw <= east && tn >= south && ts <= north;
      if (!visible && live.group.visible) this.resetSurfaces(live);
      live.group.visible = visible;
    }
  }

  // ---- queries -------------------------------------------------------------

  /** the tile of the last query (most of a frame's hundred ground queries fall in one tile): no tile object, no string key */
  private memoX = -1;
  private memoY = -1;
  private memoLive: Live | null = null;
  private liveAt(lng: number, lat: number) {
    const z = this.options.zoom, n = 2 ** z;
    const x = Math.max(0, Math.min(n - 1, Math.floor((mercatorX(lng) + WORLD_SIZE / 2) / WORLD_SIZE * n)));
    const y = Math.max(0, Math.min(n - 1, Math.floor((WORLD_SIZE / 2 - mercatorY(lat)) / WORLD_SIZE * n)));
    if (x !== this.memoX || y !== this.memoY) {
      this.memoX = x;
      this.memoY = y;
      this.memoLive = this.tiles.get(`${z}/${x}/${y}`) ?? null;
    }
    return this.memoLive;
  }

  windowAt(point: LngLat, altitude: number, normal: [number, number, number], exaggeration: number, skin: SkinId) {
    // Sample just inside the hit facade to select its tile when the wall is on a seam.
    const metersScale = Math.cos(point[1] * Math.PI / 180);
    const live = this.liveAt(point[0] - normal[0] * 0.05 / (METERS_PER_DEGREE * metersScale),
      point[1] - normal[2] * 0.05 / METERS_PER_DEGREE);
    if (!live) return false;
    const [west, north] = live.data.corner;
    const x = mercatorX(point[0]) - west, z = north - mercatorY(point[1]);
    const textured = (this.farMat?.uniforms.uTexOn?.value ?? 0) > 0.5;
    return live.data.buildings.chunks.some(chunk => facadeGlassAt(chunk, x, z, altitude, normal, exaggeration, metersScale, skin, textured));
  }

  /**
   * Drive surface in meters, or null where no tile is loaded yet.
   * Pass `atAltitude` (car height) so overpasses don't yank a car on the road below.
   * 'top' selects the highest road surface for a spawn with no known road level.
   */
  groundAt(lng: number, lat: number, atAltitude?: number | 'top'): number | null {
    return this.groundLevel(lng, lat, atAltitude, ROAD_TOP);
  }

  /**
   * The ground as it is drawn: the asphalt of the road or deck at the point, else the bare
   * terrain. groundAt is the height to drive at, ROAD_TOP over the terrain off the roads: a
   * mark on the ground (a bullet hole, a tyre track) laid at it hangs in the air.
   */
  drawnGroundAt(lng: number, lat: number, atAltitude?: number): number | null {
    return this.groundLevel(lng, lat, atAltitude, 0);
  }

  private groundLevel(lng: number, lat: number, atAltitude: number | 'top' | undefined, roadTop: number): number | null {
    const live = this.liveAt(lng, lat);
    if (!live) return null;
    if (!live.data.dem && !live.data.bakedElevation) return 0;
    // Hash only selects a slot. Never round a query across a kerb, shore
    // or bridge, and keep the driving and drawn surface offsets distinct.
    const samples = live.groundSamples ??= new Array(256);
    const slot = (Math.imul(lng * 1e6, 73) ^ Math.imul(lat * 1e6, 151)) & 255;
    const sample = samples[slot];
    if (sample && sample.lng === lng && sample.lat === lat && sample.hint === atAltitude && sample.top === roadTop) return sample.value;
    const span = tileSpan(live.tile.z);
    const [cx, cy] = live.data.corner;
    const x = mercatorX(lng) - cx, z = cy - mercatorY(lat);
    const u = x / span, v = z / span;
    // The visible terrain is the support: driveHeights is the ground as drawn, the shore
    // cells' level bank included (the plain grid there dives to the river bed, and the
    // car sank into the sand within a cell of the water).
    const visual = gridGround(live.data.ground.driveHeights, this.options.grid, u, v);
    const water = waterLevelIn(live.data.ground.waterAreas, x, z);
    const ground = driveTerrainHeight(visual, water);
    // Graded ground roads can bridge a dip in the terrain without creating an underpass.
    const broken = live.damage?.streets?.broken(x, z);
    const pavement = broken ? null : surfaceHeight(live.data.roadSurface, x, z, undefined, 'ground');
    const base = Math.max(ground + roadTop, pavement ?? -Infinity);
    const deck = broken ? null : surfaceHeight(live.data.roadSurface, x, z, atAltitude === 'top' ? undefined : atAltitude ?? base, 'deck');
    const value = atAltitude === 'top' ? Math.max(base, deck ?? -Infinity) : pickDriveHeight(base, deck, atAltitude);
    if (sample) {
      sample.lng = lng; sample.lat = lat; sample.hint = atAltitude; sample.top = roadTop; sample.value = value;
    } else samples[slot] = { lng, lat, hint: atAltitude, top: roadTop, value };
    return value;
  }

  /**
   * True when `altitude` sits on a bridge deck ribbon (not the river road under it).
   * Used so water collision doesn't wall off the on-ramp the moment XY crosses water.
   */
  isDeckAt(lng: number, lat: number, altitude: number, waterContact = false): boolean {
    const live = this.liveAt(lng, lat);
    if (!live || (!waterContact && !live.data.bridges.length && !live.data.piers)) return false;
    const [cx, cy] = live.data.corner;
    const x = mercatorX(lng) - cx, z = cy - mercatorY(lat);
    const span = tileSpan(live.tile.z);
    const u = x / span, v = z / span;
    if (live.damage?.streets?.broken(x, z)) return false;
    // At the shoreline a grid cell may still sample dry ground above the bed.
    // The footprint test already found the water polygon, so use its level here.
    const water = waterContact ? waterLevelIn(live.data.ground.waterAreas, x, z) : null;
    const bed = waterContact ? 0 : gridGround(live.data.ground.heights, this.options.grid, u, v);
    const carriedBy = (surface: number | null) => surface != null
      && altitude >= surface - 2.8 && altitude <= surface + 6
      // On low bridges the ordinary suspension tolerance reaches right down
      // to the river. Keep the lower level wet, even on a short span.
      && (waterContact ? water == null || (surface > water + 0.05 && altitude >= water + (surface - water) * 0.4) : surface - bed >= 0.3);
    return carriedBy(surfaceHeight(live.data.roadSurface, x, z, altitude, 'deck'))
      // Ground roads raised over a water shelf also carry vehicles through the wet polygon.
      || ((waterContact ? water != null : this.waterLevelAt(lng, lat) != null)
        && carriedBy(surfaceHeight(live.data.roadSurface, x, z, undefined, 'ground')));
  }

  /** Actual wet bed, as distinct from the dry-bank grid used for driving. */
  /**
   * On water: a lake, river or sea polygon, or a stream, ditch or canal line within its
   * drawn width (those are ribbons, not in the water grid). For bullets: water splashes.
   */
  wetAt(lng: number, lat: number): boolean {
    if (this.waterLevelAt(lng, lat) != null) return true;
    const live = this.liveAt(lng, lat);
    if (!live) return false;
    const waterways = live.data.features.waterway;
    if (!waterways) return false;
    const kx = METERS_PER_DEGREE * Math.cos(lat * Math.PI / 180), ky = METERS_PER_DEGREE;
    for (let f = 0; f < waterways.count; f++) {
      const p = waterways.properties[f];
      if (p.brunnel === 'tunnel') continue;
      // the widths streamMesh draws them at
      const half = (String(p.class ?? '') === 'canal' ? 4 : 1.3) + 0.2;
      if (packedLineWithin(waterways, f, lng, lat, half, kx, ky)) return true;
    }
    return false;
  }

  waterLevelAt(lng: number, lat: number): number | null {
    const live = this.liveAt(lng, lat);
    if (!live) return null;
    const [cx, cy] = live.data.corner;
    return waterLevelIn(live.data.ground.waterAreas, mercatorX(lng) - cx, cy - mercatorY(lat));
  }

  /**
   * What the ground is at a point, for wheel effects: sand (beaches), grass and
   * earth (parks, fields, woods, meadows), else paved (roads, squares, pavements).
   */
  surfaceAt(lng: number, lat: number): 'paved' | 'grass' | 'sand' {
    const live = this.liveAt(lng, lat);
    if (!live) return 'paved';
    let found: 'paved' | 'grass' | 'sand' = 'paved';
    // (protected areas and graveyards of a desert are drawn as sand, as in groundVector)
    const arid = desertness(lng, lat) >= 0.5;
    for (const layer of ['landcover', 'park', 'landuse'] as const) {
      const packed = live.data.features[layer];
      if (!packed) continue;
      for (let f = 0; f < packed.count; f++) {
        const cls = String(packed.properties[f].class ?? '');
        const kind = (layer === 'park' && !isHeritageZone(cls)) || /^(grass|wood|forest|farmland|meadow|wetland|scrub|cemetery|recreation_ground|village_green|allotments|orchard|vineyard)$/.test(cls)
          ? arid && (layer === 'park' || cls === 'cemetery') ? 'sand' : 'grass' : cls === 'sand' || cls === 'beach' ? 'sand' : null;
        if (!kind || (kind === 'grass' && found !== 'paved')) continue;
        if (!packedContains(packed, f, lng, lat)) continue;
        if (kind === 'sand') return 'sand';
        found = kind;
      }
    }
    return found;
  }

  /**
   * On a paved road or pavement: within the drawn width of a transportation line (dirt
   * tracks and unpaved paths are earth). Untagged open land is drawn as grass, so this, not
   * surfaceAt (which calls everything untagged paved), tells a bullet stone from soil.
   */
  pavedAt(lng: number, lat: number): boolean {
    const live = this.liveAt(lng, lat);
    if (!live) return false;
    const roads = live.data.features.transportation;
    if (!roads) return false;
    const kx = METERS_PER_DEGREE * Math.cos(lat * Math.PI / 180), ky = METERS_PER_DEGREE;
    // (a shot that lands asks this: the thousands of roads that are nowhere near go by their box alone)
    const { boxes } = roads, padLng = WIDEST_HALF_ROAD / kx, padLat = WIDEST_HALF_ROAD / ky;
    const west = lng + padLng, east = lng - padLng, south = lat + padLat, north = lat - padLat;
    for (let f = 0, b = 0; f < roads.count; f++, b += 4) {
      if (boxes[b] > west || boxes[b + 2] < east || boxes[b + 1] > south || boxes[b + 3] < north) continue;
      const p = roads.properties[f];
      const cls = String(p.class ?? ''), sub = String(p.subclass ?? '');
      if (cls === 'track' || p.surface === 'unpaved') continue;
      const style = roadStyle(cls, sub, Number(p.ramp) === 1);
      if (!style) continue;
      if (packedLineWithin(roads, f, lng, lat, style.width / 2 + 0.3, kx, ky)) return true;
    }
    return false;
  }

  retryStartup() {
    this.failures.clear();
    // Never mix editions in a world that's already being built.
    if (!this.jobs.size && !this.tiles.size) {
      this.template = null;
      void tileTemplate().then(t => { if (!this.disposed) this.template = t; });
    }
  }

  hasDemAt(lng: number, lat: number) {
    return this.liveAt(lng, lat) != null;
  }

  /** GeoJSON features of a tile layer around a point (the gameplay layers are decoded up front). */
  features(layer: string, focus: LngLat): GeoFeature[] {
    const out: GeoFeature[] = [];
    const mx = mercatorX(focus[0]), my = mercatorY(focus[1]);
    const scale = Math.cos(focus[1] * Math.PI / 180);
    for (const live of this.tiles.values()) {
      if (distanceToTile(mx, my, live.tile, scale) > this.options.featureRadius) continue;
      for (const f of this.layerOf(live, layer)) out.push(f);
    }
    return out;
  }

  /** One loaded tile's layer (empty if the tile is gone or still uploading). */
  featuresOf(key: string, layer: string): GeoFeature[] {
    const live = this.tiles.get(key);
    if (!live) return [];
    return this.layerOf(live, layer);
  }

  /** Keys of tiles currently resident (for gameplay ingest bookkeeping). */
  tileKeys(): string[] {
    return [...this.tiles.keys()];
  }

  hasTile(key: string) {
    return this.tiles.has(key);
  }

  /** Source roads normally survive a lite-to-full swap unchanged. No GeoJSON read needed. */
  hasRepairedRoads(key: string) {
    return !!this.tiles.get(key)?.data.repairedRoads;
  }

  /**
   * A layer of the tile as GeoJSON, made once and kept (gameplay keys caches on the features):
   * a sent layer from its packed arrays, any other decoded from the kept PBF bytes.
   */
  private layerOf(live: Live, name: string): GeoFeature[] {
    const cached = live.extra.get(name);
    if (cached) return cached;
    const packed = live.data.features[name];
    if (packed) {
      const list = unpackLayer(packed);
      live.extra.set(name, list);
      return list;
    }
    const list: GeoFeature[] = [];
    try {
      const layer = new VectorTile(new PbfReader(live.data.raw)).layers[name];
      if (layer) for (let i = 0; i < layer.length; i++) list.push(layer.feature(i).toGeoJSON(live.tile.x, live.tile.y, live.tile.z) as unknown as GeoFeature);
    } catch (error) {
      console.warn(`[world] layer ${name} unreadable`, error);
    }
    live.extra.set(name, list);
    return list;
  }

  private streetMaterials() {
    return [this.roadMat, this.railMat, this.groundMat, ...this.overlayMats];
  }

  private enableDamage(material: THREE.ShaderMaterial) {
    material.defines.BROKEN_STREETS = 1;
    material.uniforms.uBrokenStreet = { value: null };
    material.needsUpdate = true;
    return material;
  }

  private rubbleMaterial() {
    const material = standMaterial(this.uniforms);
    material.side = THREE.DoubleSide;
    return material;
  }

  /** Compile off-scene. Keep the city's textures shared and its active shaders unchanged. */
  destructionSamples() {
    const group = new THREE.Group();
    // Overlay and ground have the same source but only normal blending defines OPAQUE.
    for (const { vertexShader, fragmentShader, side, blending, uniforms, defines } of this.streetMaterials()) {
      const sample = new THREE.ShaderMaterial({
        vertexShader, fragmentShader, side, blending, uniforms: { ...uniforms }, defines: { ...defines },
      });
      group.add(new THREE.Mesh(undefined, this.enableDamage(sample)));
    }
    const rubble = this.rubbleMaterial();
    group.add(new THREE.Mesh(undefined, rubble), new Soot(rubble, 1).mesh);
    return group;
  }

  /** This world is discarded on leaving the offline mission. No shared tile buffers
   * or damage packets are written back to the server or the source cache. */
  beginDestruction(changed: (streets: boolean) => void) {
    this.destruction = new Destruction(changed);
    this.falls = new FallingStoreys();
    this.rubbleMat = this.rubbleMaterial();
    for (const material of this.streetMaterials()) this.enableDamage(material);
  }

  private damageTile(live: Live, deferRubble = false) {
    if (!live.damage) {
      live.glowSample = undefined;
      const span = tileSpan(live.tile.z), heights = live.data.ground?.driveHeights;
      const run = this.destruction!, saved = run.data(live.key), f = live.data.buildings.footprints;
      if (run.welds.size && f.welds) for (const [b,weld] of f.welds) {
        const scar = run.welds.get(weld);
        if (scar) saved.buildings.set(keyFor(f,b), { ...scar });
      }
      live.damage = new DamagedTile(live.data.buildings, saved, live.group, live.buildings, this.rubbleMat!,
        heights && ((x, z) => gridGround(heights, this.options.grid, x / span, z / span)), this.falls, deferRubble,
        (weld, address, total) => run.loseSupport(weld,live.key+'/'+address,total), this.walls);
      live.disposables.push(live.damage);
    }
    return live.damage;
  }

  buildingRef({ tile, index }: BuildingHit): BuildingRef | undefined {
    const live = this.tiles.get(tile);
    if (live && this.destruction) {
      const f = live.data.buildings.footprints;
      const key = keyFor(f,index), weld = f.welds?.get(index);
      return weld ? { tile, key, weld } : { tile, key };
    }
  }

  smallHouse({ tile, index }: BuildingHit): BuildingRef | undefined {
    const live = this.tiles.get(tile);
    if (!live || !this.destruction) return;
    const key = this.damageTile(live).smallHouseKey(index);
    if (key) {
      const weld = live.data.buildings.footprints.welds?.get(index);
      return weld ? { tile, key, weld } : { tile, key };
    }
  }

  private cutWeld(weld: string, scar: Scar, changed: Map<Live, number[]>) {
    // Only the sparse list of seam parts, including disjoint pieces on the same tile.
    for (const live of this.tiles.values()) {
      const parts = live.data.buildings.footprints.welds;
      if (!parts) continue;
      for (const [b,id] of parts) {
        if (id !== weld || !this.damageTile(live).applyWeld(b, scar)) continue;
        const ids = changed.get(live);
        if (ids) ids.push(b);
        else changed.set(live,[b]);
      }
    }
    this.destruction!.welds.set(weld,{ ...scar });
  }

  private strike({ at, altitude, radius, power, contact, direct, fire }: Impact, changedTiles: Map<Live, number[]>) {
    if (typeof direct === 'object' && !this.tiles.has(direct.tile)) {
      // The player can fly out of streaming range before the fire burns through.
      // Keep just the new roof height for the next load, without bringing back a mesh.
      const { tile, key, cut } = direct, run = this.destruction!;
      if (run.remaining(direct) > cut) {
        const scars = run.data(tile).buildings;
        const scar: Scar = { heat: cut ? scars.get(key)?.heat ?? 0 : 1, cut, ash: direct.ash };
        scars.set(key, scar);
        if (direct.weld) this.cutWeld(direct.weld, scar, changedTiles);
        if (!cut) run.ruins++;
      }
      return false;
    }
    const mx = mercatorX(at[0]), my = mercatorY(at[1]), exag = this.uniforms.uExag.value;
    let nearest = radius;
    // a landmark's own stonework (Fort Wood under the statue) stands as firm as its model
    const kept = landmarksNear(at[0], at[1], radius + 1000).some((l) => l.stone);
    this.houses.eachFootprint(at, radius, (_rings, height, _roof, crest, base, live, b) => {
      const ground = crest * exag;
      if (direct !== 'dig' && ground + height < (contact?.bottom ?? altitude - radius)) return;
      const [cx, cy] = live.data.corner;
      if (kept) {
        const { bounds } = live.data.buildings.footprints;
        if (stoneOfLandmark(lngFromMercator(cx + (bounds[b * 4] + bounds[b * 4 + 2]) / 2), latFromMercator(cy - (bounds[b * 4 + 1] + bounds[b * 4 + 3]) / 2))) return;
      }
      const x = mx - cx, z = cy - my;
      if (direct) {
        const { footprints: f, metersScale } = live.data.buildings;
        if (typeof direct === 'object') {
          if (direct.tile !== live.key || direct.key !== keyFor(f, b)) return;
        } else if (direct === 'dig') {
          // A tunnel has to cross the actual foundation, not its bounding box.
          if (base > 0.3 || !insideFootprint(f, b, x, z)) return;
        } else {
          // One charge takes the nearest solid volume, including a wing along a courtyard.
          const d = Math.hypot(wallDistance(f, b, x, z) * metersScale, Math.max(0, ground + base - altitude, altitude - ground - height));
          if (d >= nearest) return;
          nearest = d;
          this.burning!.length = 0;
        }
      }
      this.burning!.push({ live, b, x, z, ground });
    });
    if (direct || contact && contact.kind !== 'tail') return false;
    const ground = this.groundAt(at[0], at[1], altitude);
    if (ground == null || Math.abs(altitude - ground) >= radius) return false;
    const reach = Math.sqrt(radius * radius - (altitude - ground) ** 2);
    let changed = false;
    for (const live of this.tiles.values()) {
      const x = mx - live.data.corner[0], z = live.data.corner[1] - my;
      const span = tileSpan(live.tile.z), r = reach / live.data.metersScale;
      if (x < -r || z < -r || x > span + r || z > span + r) continue;
      if (this.damageTile(live).scorch({ x, z, radius: r, power })) {
        live.groundSamples = undefined;
        this.streetBreaks++;
        changed = true;
      }
    }
    // Even a completely blackened patch can be set alight again.
    if (fire && reach > 2 && !this.wetAt(...at)) {
      this.destruction!.groundFires.push({ at, floor: ground, radius: reach });
    }
    return changed;
  }

  private burning?: { live: Live; b: number; x: number; z: number; ground: number }[];
  private impact?: Impact;

  /** A large hit can cover a whole block. Yield between individual buildings.
   * Repack props and invalidate the shadow and collision caches once per batch. */
  updateDestruction(now: number) {
    this.falls?.update(now);
    this.walls?.update(now);
    const run = this.destruction;
    if (!run || !run.pending.length && !this.impact && !run.fallingWelds.size) return;
    const until = performance.now() + 2;
    const changed = new Map<Live, number[]>();
    let streets = false;
    do {
      if (run.fallingWelds.size) {
        const weld = run.fallingWelds.values().next().value!;
        run.fallingWelds.delete(weld);
        if (run.welds.get(weld)?.heat !== 1) this.cutWeld(weld,{heat:1,fellWithBase:true},changed);
        continue;
      }
      if (!this.impact) {
        let i = run.pending.findIndex(hit => hit.direct && hit.arrival <= now);
        if (i < 0) i = run.pending.findIndex(hit => hit.arrival <= now);
        if (i < 0) break;
        this.impact = run.pending.splice(i, 1)[0];
        this.burning ??= [];
        if (this.strike(this.impact, changed)) streets = true;
      }
      const next = this.burning!.pop();
      if (!next) { this.impact = undefined; continue; }
      const { live, b, x, z, ground } = next;
      if (this.tiles.get(live.key) !== live) continue;
      const { altitude, radius, power, contact, direct } = this.impact;
      const collapse = this.damageTile(live).burn(b, x, z, altitude, ground, radius, power, contact, direct);
      if (!collapse) continue;
      const weld = live.data.buildings.footprints.welds?.get(b);
      if (weld) this.cutWeld(weld, collapse.site, changed);
      if (collapse.full) run.ruins++;
      if (run.collapses.length < 8) run.collapses.push(collapse);
      const ids = changed.get(live);
      if (ids) ids.push(b);
      else changed.set(live, [b]);
    } while (performance.now() < until);
    for (const [live, ids] of changed) {
      this.refreshDamage(live, ids);
      if (live.retire) {
        const old = this.damageTile(live.retire).mirrorCuts(live.data.buildings.footprints, ids);
        if (old.length) this.refreshDamage(live.retire, old);
      }
    }
    if (streets || changed.size) run.changed(streets);
  }

  private refreshDamage(live: Live, ids: number[]) {
    live.glowSample = undefined;
    live.damage!.appendCascades(ids);
    for (const kind of Object.keys(live.data.buildings.accents)) {
      for (const mesh of live.props.get(kind) ?? []) live.damage!.clearProps(mesh, ids);
    }
    if (live.spires) live.damage!.clearProps(live.spires, ids);
    this.onShape(live.group);
  }

  /** The town round an old look (landmarks/past.ts), null for today's. */
  private oldTown: OldTown | null = null;

  /** The materials that have a program of their own in an old town, each as it is drawn there, with a mesh that wears it. */
  oldTownSamples() {
    const samples: THREE.Mesh[] = [];
    for (const material of [this.farMat, this.perBuildingMat, this.distantMat, this.roadMat, this.railMat]) {
      const { uniforms } = material;
      material.uniforms = {};
      const old = material.clone();
      material.uniforms = old.uniforms = uniforms;
      old.defines = { ...material.defines, PAST: 1 };
      let geometry: THREE.BufferGeometry | undefined;
      for (const live of this.tiles.values()) {
        geometry = material === this.roadMat ? live.roads?.geometry : material === this.railMat ? undefined : live.buildings[0]?.geometry;
        if (geometry) break;
      }
      const mesh = new THREE.Mesh(geometry, old);
      mesh.castShadow = material !== this.roadMat && material !== this.railMat;
      samples.push(mesh);
    }
    return samples;
  }

  /** Old houses and old paving are programs of their own; of today's street and roof things only the plants stay. */
  setOldTown(town: OldTown | null) {
    this.uniforms.uPast.value = town?.houses ?? 0;
    this.uniforms.uPastStreet.value = town?.streets ?? 0;
    const programs: [THREE.ShaderMaterial[], boolean][] = [
      [[this.farMat, this.perBuildingMat, this.distantMat], Boolean(town?.houses)], [[this.roadMat, this.railMat], Boolean(town?.streets)]];
    for (const [materials, old] of programs) for (const material of materials) {
      if ('PAST' in material.defines === old) continue;
      if (old) material.defines.PAST = 1; else delete material.defines.PAST;
      material.needsUpdate = true;
    }
    if (Boolean(town) !== Boolean(this.oldTown)) for (const live of this.held()) live.propCells = null;
    this.oldTown = town;
    this.vegetation.setOldTown(town);
    this.detailAt.revision = -1;
  }

  private selectFacadeProgram(skin: number) {
    // Mixed districts use the style selected in the vertex shader.
    const fixed = skin === 4 ? undefined : skin === SOUTHERN ? 0 : skin;
    if (this.farMat.defines.FACADE_SKIN === fixed) return;
    if (fixed === undefined) delete this.farMat.defines.FACADE_SKIN;
    else this.farMat.defines.FACADE_SKIN = fixed;
    this.farMat.needsUpdate = true;
  }

  /** Swap street furniture in place. Only the futuristic skyline has spires. */
  setStreetSkin(id: SkinId) {
    this.vegetation.setStreetSkin(id);
    this.detailAt.revision = -1;
    const skin = SKINS.indexOf(id);
    this.selectFacadeProgram(skin);
    for (const live of this.held()) {
      for (const mesh of live.buildings) selectFacadeSkin(mesh.geometry, skin);
      if (live.retire) for (const mesh of live.retire.buildings) selectFacadeSkin(mesh.geometry, skin);
    }
    const on = id === 'futuristic';
    if (this.spiresOn === on) return;
    this.spiresOn = on;
    for (const live of this.held()) {
      if (on && !live.spires) this.buildSpires(live);
      if (live.spires) live.spires.visible = on;
    }
  }

  private buildSpires(live: Live) {
    const f = live.data.buildings.footprints;
    const toMerc = 1 / live.data.metersScale;
    const matrices: number[] = [], ground: number[] = [];
    const count = f.buildingStart.length - 1;
    for (let b = 0; b < count; b++) {
      const height = f.heights[b];
      const o = b * ROOF_STRIDE;
      // Only ordinary flat roofs can take a futuristic spire. The fixed
      // profiles include castle keeps, even when their decks are level.
      if (height < 24 || (f.roofs[o + 6] ?? 0) > 0 || f.pitchMask?.[b] === 31) continue;
      const x = (f.bounds[b * 4] + f.bounds[b * 4 + 2]) / 2, z = (f.bounds[b * 4 + 1] + f.bounds[b * 4 + 3]) / 2;
      const roll = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      if (roll > 0.35) continue; // about a third of them; most towers stay plain
      const side = Math.min(f.bounds[b * 4 + 2] - f.bounds[b * 4], f.bounds[b * 4 + 3] - f.bounds[b * 4 + 1]) * live.data.metersScale;
      const r = Math.max(0.35, Math.min(1.4, side * 0.05));
      const h = Math.max(6, Math.min(38, height * (0.18 + roll * 0.4)));
      matrices.push(r * toMerc, 0, 0, 0, 0, h, 0, 0, 0, 0, r * toMerc, 0, x, height, z, 1);
      ground.push(f.roofs[o + 7] ?? 0);
    }
    if (!ground.length) return;
    if (!this.spireGeometry) {
      // a collar on the roof, a slim needle, a small ball near the tip
      const collar = new THREE.CylinderGeometry(1, 1.1, 0.05, 10).translate(0, 0.025, 0);
      const needle = new THREE.ConeGeometry(0.5, 0.95, 8).translate(0, 0.05 + 0.475, 0);
      const ball = new THREE.SphereGeometry(0.28, 8, 4).scale(1, 0.04 / 0.28 * 1, 1).translate(0, 0.62, 0);
      const parts = [collar, needle, ball].map((g) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); return n; });
      this.spireGeometry = mergeGeometries(parts, false)!;
      this.spireMaterial = simpleLit('#d9e1e6', this.uniforms, { shiny: true });
      this.spireMaterial.side = this.side;
    }
    const geometry = this.spireGeometry.clone();
    geometry.setAttribute('iGround', new THREE.InstancedBufferAttribute(new Float32Array(ground), 1));
    const mesh = new THREE.InstancedMesh(geometry, this.spireMaterial!, ground.length);
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(matrices), 16);
    mesh.matrixAutoUpdate = false;
    mesh.computeBoundingSphere();
    if (mesh.boundingSphere) mesh.boundingSphere.radius += 400;
    mesh.visible = this.spiresOn;
    this.lampLit(caster(mesh), live);
    live.group.add(mesh);
    live.group.updateMatrixWorld(true);
    live.spires = mesh;
    live.damage?.clearProps(mesh);
    live.disposables.push(geometry);
  }

  // ---- its buildings (TileBuildings.ts) ----
  footprintsNear(...args: Parameters<TileBuildings['footprintsNear']>) { return this.houses.footprintsNear(...args); }
  housesAround(...args: Parameters<TileBuildings['housesAround']>) { return this.houses.housesAround(...args); }
  houseAt(...args: Parameters<TileBuildings['houseAt']>) { return this.houses.houseAt(...args); }
  fireFacadesNear(...args: Parameters<TileBuildings['fireFacadesNear']>) { return this.houses.fireFacadesNear(...args); }
  buildingsNear(...args: Parameters<TileBuildings['buildingsNear']>) { return this.houses.buildingsNear(...args); }
  roofAt(...args: Parameters<TileBuildings['roofAt']>) { return this.houses.roofAt(...args); }
  roofSupportAt(...args: Parameters<TileBuildings['roofSupportAt']>) { return this.houses.roofSupportAt(...args); }
  footWalls(...args: Parameters<TileBuildings['footWalls']>) { return this.houses.footWalls(...args); }
  raycastBuildings(...args: Parameters<TileBuildings['raycastBuildings']>) { return this.houses.raycastBuildings(...args); }

  // ---- what stands in the streets and falls over (StreetProps.ts) ----
  raycastProps(...args: Parameters<StreetProps['raycastProps']>) { return this.props.raycastProps(...args); }
  blastFences(...args: Parameters<StreetProps['blastFences']>) { return this.props.blastFences(...args); }
  scorchTrees(...args: Parameters<StreetProps['scorchTrees']>) { return this.props.scorchTrees(...args); }
  applyDamage(...args: Parameters<StreetProps['applyDamage']>) { return this.props.applyDamage(...args); }
  mapPropNear(...args: Parameters<StreetProps['mapPropNear']>) { return this.props.mapPropNear(...args); }
  raycastGlass(...args: Parameters<StreetProps['raycastGlass']>) { return this.props.raycastGlass(...args); }
  shatterGlass(...args: Parameters<StreetProps['shatterGlass']>) { return this.props.shatterGlass(...args); }
  topple(...args: Parameters<StreetProps['topple']>) { return this.props.topple(...args); }
  uprootForWeb(...args: Parameters<StreetProps['uprootForWeb']>) { return this.props.uprootForWeb(...args); }
  moveWebProp(...args: Parameters<StreetProps['moveWebProp']>) { return this.props.moveWebProp(...args); }
  updateFallen(...args: Parameters<StreetProps['updateFallen']>) { return this.props.updateFallen(...args); }

  /** Every layer name seen in loaded tiles (poi, housenumber, mountain_peak, …). */
  layerNames() {
    const names = new Set<string>();
    for (const live of this.tiles.values()) for (const name of live.data.layers) names.add(name);
    return [...names].sort();
  }

  loadedAround(focus: LngLat, radius: number) {
    const wanted = tilesAround(focus, radius, this.options.zoom);
    return wanted.length > 0 && wanted.every((t) => this.tileReady(t));
  }

  /**
   * How much of the ring is on the GPU: 0 none, 1 every tile built and warmed.
   * A tile that has arrived but is still uploading counts part-way, so the
   * loading bar moves while the streets come in instead of sitting still.
   */
  /**
   * Share of `radius` that is built. Tiles inside `fullRadius` must be full;
   * past that a lite tile (ground and houses, no furniture) counts.
   */
  loadShare(focus: LngLat, radius: number, fullRadius: number, warming: (mesh: THREE.Mesh) => boolean) {
    const wanted = tilesAround(focus, radius, this.options.zoom);
    if (!wanted.length) return 0;
    let score = 0;
    for (const tile of wanted) {
      const live = this.tiles.get(tile.key);
      if (!live) continue;
      const near = tile.distance <= fullRadius;
      const uploaded = !live.waiting.length
        && (near ? !live.data?.lite : true)
        && !(live.deferred && near && tile.distance < NEAR_DETAIL_M);
      if (!uploaded) { score += 0.45; continue; }
      let pending = false;
      live.group.traverse(object => {
        if ((object as THREE.Mesh).isMesh && warming(object as THREE.Mesh)) pending = true;
      });
      score += pending ? 0.75 : 1;
    }
    return score / wanted.length;
  }

  private tileReady(tile: PlannedTile) {
    const live = this.tiles.get(tile.key);
    // (near the place itself the tile's small props must be up too: see NEAR_DETAIL_M)
    return !!live && !live.data?.lite && !live.waiting.length && !(live.deferred && tile.distance < NEAR_DETAIL_M);
  }

  /** Includes hidden meshes still waiting for their first GPU upload. */
  /** Which loaded tile a group draws (for ranking its meshes' GPU uploads). */
  private byGroup = new WeakMap<THREE.Object3D, Live>();

  /** How far (m) the tile drawn by this group is from `focus`; Infinity for no tile. */
  groupDistance(group: THREE.Object3D, focus: LngLat) {
    const live = this.byGroup.get(group);
    if (!live) return Infinity;
    return distanceToTile(mercatorX(focus[0]), mercatorY(focus[1]), live.tile, Math.cos(focus[1] * Math.PI / 180));
  }

  groupsAround(focus: LngLat, radius: number) {
    return tilesAround(focus, radius, this.options.zoom).flatMap(t => {
      const live = this.tiles.get(t.key);
      return live ? [live.group] : [];
    });
  }

  /** Tiles still on their way in: fetched / built in a worker, or waiting to be uploaded. */
  busy() {
    if (this.pending.size) return true;
    for (const live of this.tiles.values()) if (live.waiting.length) return true;
    // Failed requests have a retry deadline. Keep waking the streamer even when
    // no request is currently in flight (a still map must recover on its own).
    if (this.streamPlan?.wanted.some(t => !this.tiles.has(t.key))) return true;
    return false;
  }

  stats(): WorldTileStats {
    let buildings = 0, bytes = 0;
    for (const live of this.tiles.values()) {
      buildings += live.data.buildings.stats.buildings;
      bytes += live.bytes + (live.retire?.bytes ?? 0);
    }
    const avg = (l: number[]) => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
    return { loaded: this.tiles.size, inFlight: this.pending.size, buildings, residentMB: bytes / 1048576, avgFetchMs: avg(this.fetchTimes), avgBuildMs: avg(this.buildTimes) };
  }

  /** Stop source work immediately. The renderer can drain tile resources later. */
  stopLoading() {
    this.disposed = true;
    for (const entry of this.fetching.values()) entry.controller.abort();
    this.fetching.clear();
    this.bytes.clear();
    this.ready.length = 0;
    this.pending.clear();
    this.jobs.clear();
    for (const timer of this.restartTimers.values()) clearTimeout(timer);
    this.restartTimers.clear();
    for (const w of this.workers) w?.terminate();
    this.workers = [];
  }
  dispose() {
    this.stopLoading();
    this.walls.dispose();
    this.rubbleMat?.dispose();
    this.destruction = undefined;
    for (const [key, live] of [...this.tiles, ...this.parked]) this.unload(key, live);
    this.flushDisposals();
    for (const m of [this.roadMat, this.railMat, this.standMat, this.farMat, this.perBuildingMat, this.distantMat, this.groundMat, this.waterMat, ...this.overlayMats]) m.dispose();
    this.farMat.uniforms.uSigns.value.dispose();
    this.groundContact.texture.dispose();
    this.vegetation.dispose();
    this.spireGeometry?.dispose();
    this.spireMaterial?.dispose();
  }
}

export { tileCorner };
export { segmentInBox } from './buildingTrace.ts';
