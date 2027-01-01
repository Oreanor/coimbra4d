import { WebGLUnavailableError } from './WebGLUnavailableError.ts';
import { PostFx, type Grade } from './postFx.ts';
import { FacadeTrim } from './facadeTrim.ts';
import { GroundCover } from './groundCover.ts';
import { richWalls, clearMirror, mirrorUniforms, setMirrorSteps } from './screenMirror.ts';
import { refreshSheen } from '../../rendering/metalSheen.ts';
import { opaqueOrder } from './opaqueOrder.ts';
import { PHOTO_WIDTH, PHOTO_HEIGHT } from '../../photos.ts';
import { playerJetHaze } from '../../rendering/effects/JetFlame.ts';
import { placeRefractors, refractionScene } from '../../rendering/effects/refraction.ts';
import { buildingTexturesLoaded, retryBuildingTextures, setBuildingAnisotropy } from './buildingAtlas.ts';
import { BASE_REACH, type GraphicsLook } from '../../game/graphicsQuality.ts';
import * as THREE from 'three';
import { GpuWarmup, type PlainView } from './GpuWarmup.ts';
import { LayerLights } from './LayerLights.ts';
import { latOf, lngOf, ThreeMarker, toLngLat, type LngLatLike } from './mapMarker.ts';
import { pickGround, pickScreen, pickWall, screenRay } from './mapPicking.ts';
import { bindPointer } from './mapPointer.ts';
import { WallMarks, type FireWindow } from './WallMarks.ts';
import { MapCamera, latFrom01, lngFrom01, mercatorPerMeter, mercatorX01, mercatorY01 } from './camera.ts';
import { NEAR_DETAIL_M, WorldTiles, defaultWorldOptions, type BuildingHit, type WorldTilesOptions } from './WorldTiles.ts';
import { baseUniforms, flatFromFirstVertex, setGroundDetailOrigin, setGroundMapping, useGroundTexture, type BaseUniforms } from './materials.ts';
import type { GeoFeature } from '../tiles/worldTile.ts';
import { bootReach, tilesCovering } from '../tiles/tilePlan.ts';
import type { LngLat } from '../mercator.ts';
import { seasonWeights, snowCover, worldTime, type SimpleLitUniforms } from './simpleLit.ts';
import { MAX_GLOWS, MAX_HEADLIGHT_PAIRS } from './shaders/headlights.ts';
import { glowLights } from '../../rendering/effects/glowLights.ts';
import { startupAssetsShare } from '../../rendering/startupAssets.ts';
import { JUDGMENT_DAY } from './judgmentDay.ts';
import { computeLighting, sunReach, timeFor, type Lighting, type TimeMode } from './lighting.ts';
import { placeClock, placeMoment, placeZone } from '../placeTime.ts';
import { seasonAt, snowCoverAt, SEASON_MODES, SEASONS, type Season, type SeasonMode } from '../seasons.ts';
import { SUN_RADIUS, SkyBodies } from './sky.ts';
import { CityGlow, skyGlow } from './cityGlow.ts';
import type { CloudCover } from '../cloudCover.ts';
import { skyDirection } from '../astro.ts';
import { SKINS, type SkinId } from '../buildings/skins.ts';
import { kmhToMs } from '@/game/units';
import { METERS_PER_DEGREE, offsetMeters } from '@/game/meters';
import { PROP_KIND } from '../tiles/propKind.ts';
import { FLY_KMH } from './propFlight.ts';
import { treeSnap } from './treeBreak.ts';
import { wrapDegrees } from '@/game/cameraTransition';
import type { PerfMonitor } from '../perf/PerfMonitor.ts';
import { FlightResolution } from '../perf/FlightResolution.ts';
import { FramesAhead } from '../perf/FramesAhead.ts';
import { COVER_MARGIN_M, DensityReach } from './densityReach.ts';
import { HAZE, HazeEdge, SkyEdge, hazeGone, hazeShape, landView, skyPlace } from './haze.ts';
import { skyUniforms } from './shaders/skyLight.ts';
import { SunShadow, type ShadowMode } from './sunShadow.ts';
import { Forest } from './forest.ts';
import type { WorldDamage } from '@/net/worldDamage';
import type { OldTown } from '../landmarks/past.ts';

/** the share of the vehicles prepared from which a tile begun now would be done after the last of them */
const NEARLY_IN = 0.85;

// A small stand-in for maplibregl.Map, backed by our own Three.js world.
// It implements only what City Rider calls, with the same semantics, so the
// game engine and the existing custom Three.js layers run unchanged on top.
// Everything MapLibre-specific (style restyling, hidden layers, worker copy,
// DEM level switching) simply does not exist here.

type Listener = (event: Record<string, unknown>) => void;
/** What a layer's render() gets: the camera's mercator → clip matrix. */
export type RenderArgs = { defaultProjectionData: { mainMatrix: ArrayLike<number> } };
/** A layer drawn in our world (vehicles, stations …). */
export type MapLayer = CustomLayer;
export type { PlainView } from './GpuWarmup.ts';
type CustomLayer = {
  id: string;
  type: string;
  /** scene layers: drawn inside our one scene instead of with their own renderer */
  scene?: THREE.Scene;
  placement?: THREE.Matrix4;
  fuse?: (world?: SimpleLitUniforms) => void;
  setHeadlights?: (night: number, player: number) => void;
  /** Read after render has posed the vehicle and its lamps for this frame. */
  focusLamps?: () => FocusLamps | FocusLamps[] | null;
  onAdd?: (map: ThreeMap, gl: WebGL2RenderingContext) => void;
  onRemove?: (map: ThreeMap, gl: WebGL2RenderingContext) => void;
  prerender?: (gl: WebGL2RenderingContext, args: RenderArgs) => void;
  render?: (gl: WebGL2RenderingContext, args: RenderArgs) => void;
};

export type ThreeMapOptions = {
  /** Draw successive maps on a single surface. The last map owns its disposal. */
  sharedRenderer?: THREE.WebGLRenderer;
  container: HTMLElement;
  center: [number, number];
  /** Stable anchor of the selected city, even on a saved drive. */
  cityCenter?: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
  starting?: boolean;
  maxPitch?: number;
  /** terrarium DEM url template */
  dem?: string | null;
  /** all its tiles are its own: today's are not asked for */
  ownTiles?: boolean;
  prebuiltTile?: WorldTilesOptions['prebuiltTile'];
  /** country of the start city: biases building styles */
  region?: string;
};

const SKY = '#dfe6e6';
const REBASE_METERS = 1500;
/** how much further off the haze stands in full flight than on the road (m) */
const FLIGHT_HAZE_M = 1250;
/** how long a change of time of day takes (ms) */
const TIME_ROLL_MS = 1000;
/** T held this long (ms) is a hold, not a tap */
const TIME_HOLD_DELAY_MS = 200;
/** a second tap of T this soon (ms) after the first one's release is a double tap: the next of TIME_PRESETS */
const TIME_DOUBLE_TAP_MS = 350;
/** the times of day a double tap of T steps through, in the day's order */
const TIME_PRESETS = ['morning', 'day', 'evening', 'night'] as const;
/** while T is held the clock runs a whole day in 12 s */
const TIME_HOLD_RATE = 86400 / 12;
/** and the clocks on screen go in steps this long (ms): every zone's offset is a whole number of them */
const TIME_HOLD_STEP = 15 * 60000;
/**
 * The most real time (ms) one frame moves the held clock by: a frame that hangs slows the run down
 * for a moment instead of throwing the clock hours on (6 min a frame, under one step of the clocks).
 */
const TIME_HOLD_FRAME_MS = 50;

/** Centre and half-separation in metres relative to the vehicle, aimed `dip` radians down. */
export type FocusLamps = {
  heading: number; up: number; dip: number;
  offset: { e: number; n: number };
  separation: { e: number; n: number; u: number };
  rangeScale?: number;
  /** brightness against a pair of headlights (a searchlight: several) */
  power?: number;
  /** 0 (headlights) … 1 (a searchlight): how narrow the cone of light */
  narrow?: number;
};

export { ThreeMarker, WebGLUnavailableError };
export type { FireWindow };

export class ThreeMap {
  perfMonitor: PerfMonitor | null = null;
  private updateCpuMs = 0;
  reportUpdateCpu(ms: number) { this.updateCpuMs += ms; }
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new MapCamera();
  readonly world: WorldTiles;
  readonly uniforms: BaseUniforms;
  /** what the mouse may do to the camera: pan + zoom, and right-drag rotate */
  private interactive = { pan: false, rotate: false };
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private markerLayer: HTMLDivElement;
  private spawnMarkerLayer: HTMLDivElement;
  private markers = new Set<ThreeMarker>();
  private scene = new THREE.Scene();
  private sceneCamera = new THREE.Camera();
  private sceneToMercator = new THREE.Matrix4();
  private mercatorToScene = new THREE.Matrix4();
  private fused: CustomLayer[] = [];
  private listeners = new Map<string, Set<Listener>>();
  private layers: CustomLayer[] = [];
  /** relief on: heights × 1; off: a flat world */
  private relief = true;
  private frame = 0;
  private origin = { x01: 0, y01: 0, lat: 0 };
  private resizeObserver: ResizeObserver;
  private cleanups: (() => void)[] = [];
  private maxPitch: number;
  private side: THREE.Side = THREE.FrontSide;
  /** the face side that faces out in the scene as drawn now (the projection may mirror) */
  get faceSide(): THREE.Side { return this.side; }
  private removed = false;
  contextLost = false;
  /** real time, a typical morning / day / evening / night of today here, or wherever holding T left the clock */
  private timeMode: TimeMode | 'held' = 'real';
  /** key T is down: since when, and when the clock was last moved on (0 until it counts as a hold) */
  private timeHold: { down: number; last: number; before: { mode: TimeMode | 'held'; at: number }; back: boolean } | null = null;
  /** the last tap of T: when it was let go, and the sky it found (a double tap steps on from that, not from the real time the tap rolled to) */
  private timeTap: { up: number; before: { mode: TimeMode | 'held'; at: number } } | null = null;
  /** the step of the held clock last said */
  private timeHoldSaid = 0;
  /** when the towns' glow in the night sky was last measured (it needs the houses around) */
  private glowClock = 0;
  /** Alt+T: the place's real season or a chosen one (local to this player) */
  private seasonMode: SeasonMode = 'real';
  private seasonClock = 0;
  /** the season blended toward, asked for at most once a second (the place's local time costs ~0.7 ms) */
  private seasonGoal = { index: -1, at: -Infinity, mode: '' };
  private modeDate: Date | null = null;
  /**
   * A change of time of day rolls the clock forward to it over a few seconds, so the
   * sun travels and the sky, light, fog, windows and lamps follow it (ms timestamps).
   */
  private timeRoll: { from: number; to: number; start: number } | null = null;
  /** fixed wall-clock time from ?time=HH:MM (testing) */
  /** ?time=HH:MM: that time on the clocks of the place on screen */
  private fixedClock: [number, number] | null = null;
  private sky = new SkyBodies();
  /** `?clouds=0…1`: this much of both layers, not by chance */
  private fixedClouds?: CloudCover;
  /** the towns' light in the night sky here: how many stars are left to see */
  private cityGlow = new CityGlow(() => this.triggerRepaint());
  private nightGlow = 6;
  private lighting: Lighting | null = null;
  private lightClock = 0;
  onDamage?: (change: WorldDamage) => void;
  private readonly marks: WallMarks;
  /** player car (lng/lat, altitude m) for the see-through buildings in front of it */
  private focusCar: { at: [number, number]; altitude: number; heading: number } | null = null;
  private headlightsEnabled = true;
  private starting: boolean;
  private lastStartupFrame = -Infinity;
  private backgroundTimer?: ReturnType<typeof setTimeout>;
  private resting = false;
  private lastRestFrame = -Infinity;
  private readonly ahead = new FramesAhead();
  private readonly gpu: GpuWarmup;
  /** tone mapping, bloom and a vignette over the finished frame */
  private postFx = Object.assign(new PostFx(), { water: true, stencil: true });
  /** the sun's shadow map around the car (set up with the uniforms) */
  private sunShadow!: SunShadow;
  /** the sharp map round the car: lamp posts, fences, shelters */
  private nearShadow!: SunShadow;
  /** what moves (our car, the traffic, walkers, jets), drawn every frame: see castMovingShadow */
  private movingShadow!: SunShadow;
  /** the bodies handed to it for this frame */
  private readonly movingCasters = new Set<THREE.Object3D>();
  private readonly movingFocus = new THREE.Vector3();
  private readonly casterAt = new THREE.Vector3();
  private readonly shadowFocus = new THREE.Vector3();
  private readonly shadowAhead = new THREE.Vector3();
  /** the colour grade of the moment (time of day), see applyGrade */
  private grade: Grade = { saturate: 1.2, contrast: 1.06, sepia: 0, hue: 0, brightness: 1 };
  /** while the map is hidden: fill a full tile ring and drain GPU uploads faster */
  private streamBurst = true;
  /** intro fly-in / M blend: tiny upload budget so the lerp stays at 60 */
  private streamCalm = false;
  private streamDestination: { at: LngLat; radius: number } | undefined;
  /** reused each frame — avoid Matrix4 alloc in the render path */
  private clipScratch = new THREE.Matrix4();
  /** M-map open / blending: keep screen-rectangle streaming so pitch lerp doesn't dump tiles */
  private screenStream = false;
  /** Destination of consecutive wheel events while its base tiles are prepared. */
  private pendingZoom: {
    center: LngLat; zoom: number; until: number; tiles: ReturnType<typeof tilesCovering>;
    bounds: { west: number; south: number; east: number; north: number };
  } | null = null;
  /** last good top-down ground rect — reused while pitch lerp makes unproject miss */
  private lastScreenBounds: { west: number; south: number; east: number; north: number } | null = null;
  /** current architecture skin — fire window centres follow its façade rhythm */
  private skinId: SkinId = 'original';
  /** the façades' window pictures are in: where the windows are drawn follows them */
  private get facadesReady() { return (this.world.farMat.uniforms.uTexOn?.value ?? 0) > 0.5; }
  loaded = false;

  constructor(options: ThreeMapOptions) {
    this.starting = options.starting ?? false;
    this.container = options.container;
    this.maxPitch = options.maxPitch ?? 85;
    if (options.sharedRenderer) {
      this.renderer = options.sharedRenderer;
      this.canvas = this.renderer.domElement;
      this.pixelRatio = this.renderer.getPixelRatio();
    } else {
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'maplibregl-canvas three-map-canvas';
      this.canvas.style.position = 'absolute';
      this.canvas.style.inset = '0';
      this.canvas.style.width = '100%';
      this.canvas.style.height = '100%';
      this.canvas.style.display = 'block';
      this.canvas.style.touchAction = 'none';
      // A browser can refuse WebGL after a GPU reset. Don't mount anything or
      // subscribe to texture completion until we have a working renderer.
      // PostFx owns the depth and multisample buffers.
      const context = this.canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
      if (!context || context.isContextLost()) throw new WebGLUnavailableError('WebGL 2 unavailable');
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, context, depth: false });
      this.renderer.setOpaqueSort(opaqueOrder(this.renderer));
      flatFromFirstVertex(context);
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.container.appendChild(this.canvas);
    }
    this.applyGrade();
    this.markerLayer = document.createElement('div');
    this.markerLayer.className = 'map-marker-layer';
    this.markerLayer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2';
    this.container.appendChild(this.markerLayer);
    this.spawnMarkerLayer = this.markerLayer.cloneNode(false) as HTMLDivElement;
    this.spawnMarkerLayer.className = 'map-spawn-layer';
    this.container.appendChild(this.spawnMarkerLayer);

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // reading a program's log waits for its link: on first use of a shader still linking in
    // parallel that stalled the frame for seconds (the facade program, 7 s). Dev keeps the check.
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
    // a dragon coming out of its portal is cut off at it (materials without planes are unaffected)
    this.renderer.localClippingEnabled = true;
    this.renderer.setClearColor(new THREE.Color(SKY));
    this.scene.matrixAutoUpdate = false;
    // The scene root is identity. Update its children explicitly once before
    // both the near shadow pass and the camera pass use their world positions.
    this.scene.matrixWorldAutoUpdate = false;
    this.sceneCamera.matrixAutoUpdate = false;
    this.sceneCamera.matrixWorldAutoUpdate = false;

    retryBuildingTextures();
    this.uniforms = baseUniforms(SKY);
    const [lng, lat] = options.cityCenter ?? options.center;
    this.uniforms.uLimestone.value = /^Asia\/(Jerusalem|Gaza|Hebron|Beirut|Amman|Damascus)$/.test(placeZone(lat, lng));
    this.sunShadow = new SunShadow(this.uniforms);
    this.nearShadow = new SunShadow(this.uniforms, 'near');
    this.movingShadow = new SunShadow(this.uniforms, 'moving');
    this.gpu = new GpuWarmup(this, this.scene, this.sceneCamera);
    this.world = new WorldTiles(this.uniforms, { ...defaultWorldOptions, demTemplate: options.dem ?? null, ownTiles: options.ownTiles, prebuiltTile: options.prebuiltTile, region: options.region ?? '',
      cityCenter: options.cityCenter ?? options.center });
    this.world.onMesh = mesh => this.gpu.add(mesh);
    this.world.onShape = object => this.shadowTouched(object);
    this.world.multiDraw = Forest.supported(this.renderer);
    if (this.world.multiDraw) this.world.plantForests();
    this.world.onTile = (key) => {
      // `tile` ("z/x/y") lets listeners skip tiles far from what they care about
      this.emit('tile', { tile: key });
      this.triggerRepaint();
    };
    this.scene.add(this.world.root);
    this.scene.add(this.sky.group);
    this.marks = new WallMarks(this, this.scene, (type, event) => this.emit(type, event), () => this.skinId);
    const wanted = new URLSearchParams(window.location.search).get('time');
    if (wanted && /^\d{1,2}:\d{2}$/.test(wanted)) {
      const [h, m] = wanted.split(':').map(Number);
      this.fixedClock = [h, m];
    }

    const clouds = new URLSearchParams(window.location.search).get('clouds');
    if (clouds && Number.isFinite(Number(clouds))) {
      const share = Math.min(1, Math.max(0, Number(clouds)));
      this.fixedClouds = { low: share, high: share };
    }

    const s = this.camera.state;
    s.center = [...options.center];
    s.zoom = options.zoom;
    s.pitch = options.pitch;
    s.bearing = options.bearing;
    this.rebase(true);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    this.resize();
    this.bindInput();
    // A stationary map needs one more frame when the shared atlases arrive.
    void buildingTexturesLoaded().then((result) => { if (result.ok) this.triggerRepaint(); });
    (window as unknown as { __threeMap?: ThreeMap }).__threeMap = this; // debugging / perf scripts
    // MapLibre fires `load` asynchronously once the style is ready; mirror that.
    setTimeout(() => {
      if (this.removed) return;
      this.loaded = true;
      this.emit('styledata', {});
      this.emit('load', {});
      this.triggerRepaint();
    }, 0);
  }

  // ---- events --------------------------------------------------------------
  on(type: string, fn: Listener) {
    let set = this.listeners.get(type);
    if (!set) this.listeners.set(type, (set = new Set()));
    set.add(fn);
    return this;
  }
  off(type: string, fn: Listener) { this.listeners.get(type)?.delete(fn); return this; }
  private emit(type: string, event: Record<string, unknown>) {
    for (const fn of this.listeners.get(type) ?? []) fn({ type, target: this, ...event });
  }

  // ---- layers ---------------------------------------------------------------
  addLayer(layer: CustomLayer) {
    if (layer.type !== 'custom') return this; // basemap styling layers have no meaning here
    if (layer.scene && layer.placement && layer.fuse) {
      // One scene, one renderer: the layer keeps its logic, we draw its objects.
      layer.fuse(this.uniforms);
      layer.scene.matrixAutoUpdate = false;
      this.scene.add(layer.scene);
      this.fused.push(layer);
    }
    this.layers.push(layer);
    layer.onAdd?.(this, this.renderer.getContext() as WebGL2RenderingContext);
    this.triggerRepaint();
    return this;
  }
  getLayer(id: string) { return this.layers.find((l) => l.id === id); }
  removeLayer(id: string) {
    const layer = this.getLayer(id);
    if (!layer) return this;
    this.layers = this.layers.filter((l) => l !== layer);
    if (this.fused.includes(layer)) {
      this.fused = this.fused.filter((l) => l !== layer);
      if (layer.scene) this.scene.remove(layer.scene);
    }
    layer.onRemove?.(this, this.renderer.getContext() as WebGL2RenderingContext);
    return this;
  }

  // ---- ground -------------------------------------------------------------
  /** Relief on (real heights) or off (a flat world at 0). */
  setRelief(on: boolean) {
    this.relief = on;
    this.uniforms.uExag.value = on ? 1 : 0;
    this.world.refitSpheres(this.uniforms.uExag.value);
    this.triggerRepaint();
  }
  /** How tall heights are drawn: 1 with relief, 0 flat. */
  get exaggeration() { return this.relief ? 1 : 0; }
  /** Another number whenever the ground under a point may have changed: a tile came or went, a street was broken, the relief went on or off. */
  get groundRevision() { return 2 * (this.world.revision + this.world.streetBreaks) + this.exaggeration; }
  /**
   * The drive surface under a point (m, as drawn): 0 on a flat world, null where no
   * tile is in yet. Under a bridge the deck or the way below is picked by
   * atAltitude (the player's car when left out, null for ground, 'top' for the highest deck).
   */
  groundAt(p: LngLatLike, atAltitude?: number | 'top' | null): number | null {
    if (!this.relief) return 0;
    return this.world.groundAt(lngOf(p), latOf(p), atAltitude === undefined ? this.focusCar?.altitude : atAltitude ?? undefined);
  }
  /** The ground as drawn (the asphalt or the bare terrain, see WorldTiles.drawnGroundAt): where a mark on it lies. */
  drawnGroundAt(p: LngLatLike, atAltitude?: number | null): number | null {
    if (!this.relief) return 0;
    return this.world.drawnGroundAt(lngOf(p), latOf(p), atAltitude === undefined ? this.focusCar?.altitude : atAltitude ?? undefined);
  }
  /** Riding a bridge deck (for water exemptions), not the road under it. */
  isDeckAt(p: LngLatLike, altitude: number, waterContact = false) {
    return this.world.isDeckAt(lngOf(p), latOf(p), altitude, waterContact);
  }
  waterLevelAt(p: LngLatLike) {
    if (!this.relief) return null;
    return this.world.waterLevelAt(lngOf(p), latOf(p));
  }
  getCenterElevation() { return this.camera.state.elevation; }
  /** What the wheels are on at a point: paved, grass (and earth) or sand. */
  surfaceAt(p: LngLatLike) {
    return this.world.surfaceAt(lngOf(p), latOf(p));
  }

  /** On water: a lake, river, stream or canal (see WorldTiles.wetAt). */
  wetAt(p: LngLatLike) {
    return this.world.wetAt(lngOf(p), latOf(p));
  }

  /** On a paved road or pavement (see WorldTiles.pavedAt). */
  pavedAt(p: LngLatLike) {
    return this.world.pavedAt(lngOf(p), latOf(p));
  }

  /** The house a shop is in (or the nearest within `radius` m): middle, top, footprint radius (m). */
  houseAt(p: LngLatLike, radius = 80) {
    const house = this.world.houseAt(toLngLat(p), radius);
    return house
      ? { middle: house.middle, top: house.top * this.exaggeration, radius: house.radius }
      : null;
  }

  /**
   * Fire call on an existing house by a street pin: street-facing accessible
   * window centres (exaggerated altitudes) ready to ignite.
   */
  fireFacadesNear(street: LngLatLike, radius = 55, maxPanes: number | 'building' = Infinity) {
    return this.world.fireFacadesNear(toLngLat(street), this.exaggeration, radius, this.skinId, maxPanes);
  }

  /** Burning / burnt-out windows for the façade shader (cleared with an empty list), see WallMarks. */
  setFirePanes(panes: FireWindow[]) { this.marks.setFirePanes(panes); }

  /** The ground under the view centre has arrived. */
  hasGround() {
    const [lng, lat] = this.camera.state.center;
    return this.world.hasDemAt(lng, lat);
  }
  /** What the mouse may do to the camera (the map view, the intro): pan + wheel zoom, right-drag rotate. */
  setInteractive(on: { pan: boolean; rotate: boolean }) { this.interactive = { ...on }; }
  /** Stream ring used for isotropic boot warm (past fog so looking around stays hot). */
  get loadRadius() { return this.world.options.loadRadius; }

  /** How far the eye reaches now (m): the far edge of the haze. What is seen can be shot. */
  sightRange() { return this.sightFar; }

  /** Everything inside the fog is in: the world can be shown without anything popping in later. */
  areTilesLoaded(radius = this.uniforms.uFogFar.value) {
    return this.world.loadedAround(this.camera.state.center, radius) && !this.gpu.pending;
  }

  /** Boot: isotropic ring + faster uploads while the canvas is still hidden / settled. */
  beginStreamBurst() { this.streamBurst = true; this.streamCalm = false; }
  private coveredDraws = false;
  private bootFence: WebGLSync | null = null;
  private bootFenceAt = 0;
  /** Called on the tick following each covered draw. Poll without blocking
   * the browser, and never enqueue a whole panorama behind a busy GPU. */
  bootDrawReady() {
    if (this.contextLost) return false;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!this.bootFence) {
      this.bootFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!this.bootFence) return true;
      this.bootFenceAt = performance.now();
      gl.flush();
    }
    if (gl.clientWaitSync(this.bootFence, 0, 0) === gl.TIMEOUT_EXPIRED &&
        performance.now() - this.bootFenceAt < 3000) return false;
    gl.deleteSync(this.bootFence);
    this.bootFence = null;
    return true;
  }

  finishStartup(coveredDraws = false) {
    this.coveredDraws = coveredDraws;
    this.starting = false;
    this.gpu.endStartup();
    this.triggerRepaint();
  }

  /** Compile an object's shaders and send its textures to the GPU before it is first drawn, see GpuWarmup. */
  prepareObject(object: THREE.Object3D, signal?: AbortSignal) { return this.gpu.prepareObject(object, signal); }
  prepareSkinnedDraw(surface: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.Material[]>) { return this.gpu.prepareSkinnedDraw(surface); }
  prepareTrafficBuffers(model: THREE.Object3D, minVertices = 1000) { this.gpu.prepareTrafficBuffers(model, minVertices); }
  uploadMeshes(meshes: THREE.Mesh[]) { this.gpu.uploadMeshes(meshes); }
  drawPlain(object: THREE.Object3D, target: THREE.WebGLRenderTarget, camera: THREE.Camera, views: readonly PlainView[]) { return this.gpu.drawPlain(object, target, camera, views); }
  clearPlain(target: THREE.WebGLRenderTarget) { this.gpu.clearPlain(target); }
  readPlain(target: THREE.WebGLRenderTarget) { return this.gpu.readPlain(target); }
  /** Submit the shaders an object will draw with; the first draw does not stall once these are ready. */
  prepareShaders(object: THREE.Object3D) { return this.gpu.prepareShaders(object); }
  startupUploadsPending() { return this.gpu.pending; }
  startupProgramsReady() { return this.gpu.startupReady([this.sunShadow, this.nearShadow], this.postFx); }

  /** Leave burst streaming once the chase cam has settled. */
  endStreamBurst() { this.streamBurst = false; }
  /** Camera blends (intro fly-in, M open/close): starve uploads so the lerp doesn't hitch. */
  setStreamCalm(on: boolean) {
    this.streamCalm = on;
    if (on) this.streamBurst = false;
  }
  /** Drive M-map / overview blend: screen streaming even while pitch is mid-lerp. */
  setScreenStream(on: boolean) {
    this.screenStream = on;
  }
  /** Tiles + GPU uploads done around a point (not only the current camera). */
  areTilesLoadedAround(at: [number, number], radius = this.loadRadius) {
    if (!this.world.loadedAround(at, radius)) return false;
    let warming = false;
    for (const group of this.world.groupsAround(at, radius)) group.traverse(o => {
      if (o instanceof THREE.Mesh && this.meshWarming(o)) warming = true;
    });
    return !warming;
  }

  /**
   * 0…1: how much of the boot disc (look, short flight, map pan) is built and on the GPU.
   * Before a landing map only the part it shows counts: the rest goes on behind it.
   */
  startupShare(at: [number, number]) {
    const full = this.world.bootFullRadius || 1600;
    const lite = Math.max(full, this.world.bootLiteRadius || full);
    const landing = this.world.startFullRadius < full;
    return this.world.loadShare(at, landing ? Math.min(lite, this.world.bootMapRadius) : lite,
      Math.min(full, this.world.startFullRadius), mesh => this.meshWarming(mesh));
  }

  /**
   * 0…1: the streets round a spot in full detail as far as driving keeps them so, at any quality.
   * The rest of what the map shows goes on building behind the haze.
   */
  detailShare(at: [number, number]) {
    const full = NEAR_DETAIL_M;
    return this.world.loadShare(at, full, full, mesh => this.meshWarming(mesh));
  }

  /** The loader can show the city: the boot disc is built and its buffers are on the GPU. */
  bootReady(at: [number, number]) {
    return this.startupShare(at) >= 0.999;
  }

  private meshWarming(mesh: THREE.Mesh) { return this.gpu.warming(mesh); }

  /** Load a transfer destination while keeping the old camera and car visible. */
  private flightStream: { at: LngLat; radius: number; visualOnly: true; heading?: number } | null = null;
  /** A fast camera turn exposes a new sector of the city and the combat group together. */
  private fastTurn = false;
  get flightTurning() { return this.fastTurn; }
  private flightView = 0;
  private lastViewBearing = NaN;
  private lastViewPitch = NaN;
  /** when the view from the ground last turned (performance.now) */
  private turnedAt = -Infinity;
  private readonly flightResolution = new FlightResolution();
  /** High and Ultra never give up smoothing, resolution or distance unasked (GraphicsLook.whole) */
  private wholeLook = false;
  /** whether this look takes four samples a pixel at its best (GraphicsLook.multisample) */
  private multisampleLook = true;
  private pixelRatio = 1;
  private readonly resizeScratch = new THREE.Vector2();
  /** share of the canvas resolution the scene is drawn at (FlightResolution) */
  private renderScale = 1;
  /** share kept of the distance the haze is pushed out in flight (FlightResolution, eased) */
  private flightHaze = 1;
  /** the haze over the land that is ready, and the sky come down to its edge (haze.ts) */
  private readonly hazeEdge = new HazeEdge();
  private readonly skyEdge = new SkyEdge();
  private edgeClock = 0;
  private edgeLandAt = -Infinity;
  /** the camera sees at least this far, m: as the game asks (setMinimumViewDistance), and past the haze */
  private minFar = 0;
  private hazePlane = 0;
  private busyFrame = false;
  /** Metres beyond the base haze, used for rendering and streaming only. */
  private extraReach = 0;
  /**
   * The far edge of the haze as the settings put it, before a slow frame pulls it in
   * (flightHaze): what can be seen and shot must not depend on the frame rate.
   */
  private sightFar = 1600;
  /**
   * extraReach as drawn now: the quality setting's extra metres go with the haze steps of a slow frame
   * (on the ground too). Low quality's shorter haze is for the street: in flight, where the land below
   * is all there is to see, it fades away (a slow machine still pulls the haze in by flightHaze).
   */
  private reachNow() { return this.extraReach > 0 ? this.extraReach * this.flightHaze : this.extraReach * (1 - this.flightView); }
  private hazeClock = 0;
  /** the haze a little nearer over a dense downtown, a little further over open land (densityReach.ts) */
  readonly densityReach = new DensityReach();
  private densityAt = 0;
  private densityClock = 0;

  setFlightView(amount: number) { this.flightView = amount; }

  setFlightStream(at: LngLat | null, heading?: number) {
    this.flightStream = at ? { at, radius: 1800, visualOnly: true, heading } : null;
  }

  setStreamDestination(at: LngLat | null, radius = this.loadRadius) {
    this.streamDestination = at ? { at: [...at], radius } : undefined;
    this.triggerRepaint();
  }

  /** The entire visible map, also used to distribute activities. */
  visibleGroundBounds() { return this.screenGroundBounds(); }

  /** Ground lng/lat rectangle under the screen corners (top-down map streaming). */
  private screenGroundBounds(): { west: number; south: number; east: number; north: number } | null {
    const s = this.camera.state;
    const elev = s.elevation;
    // A corner's ray that runs near the horizon (M pressed in flight, the view still tilted)
    // meets the ground hundreds of km off, or never: no corner counts further than `reach`
    // from the view centre. Unbounded, the rectangle took in millions of tiles and the
    // page hung listing them.
    const above = Math.max(0, this.camera.cameraAltitude() - elev);
    const reach = Math.max(6000, above * 3);
    const dLat = reach / METERS_PER_DEGREE;
    const dLng = dLat / Math.max(0.05, Math.cos(s.center[1] * Math.PI / 180));
    const clamp = (v: number, mid: number, d: number) => Math.min(mid + d, Math.max(mid - d, v));
    // A map opened from a jet has the jet's height for its own. The ground lies far below that and more
    // of it is on screen: tiles along the edge were taken for hidden and left a strip of sky.
    const middle = this.groundAt(s.center, null);
    let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity, hits = 0, beyond = false;
    for (const [x, y] of [[0, 0], [s.width, 0], [s.width, s.height], [0, s.height]] as [number, number][]) {
      let ll = this.camera.unproject(x, y, elev);
      const ground = ll && (this.groundAt(ll, null) ?? middle);
      if (ground != null && ground < elev) ll = this.camera.unproject(x, y, ground);
      if (!ll || !Number.isFinite(ll[0]) || !Number.isFinite(ll[1])) { beyond = true; continue; }
      hits++;
      west = Math.min(west, clamp(ll[0], s.center[0], dLng));
      east = Math.max(east, clamp(ll[0], s.center[0], dLng));
      south = Math.min(south, clamp(ll[1], s.center[1], dLat));
      north = Math.max(north, clamp(ll[1], s.center[1], dLat));
    }
    if (beyond) {
      // the horizon is on screen: everything within reach may be in view
      west = s.center[0] - dLng; east = s.center[0] + dLng;
      south = s.center[1] - dLat; north = s.center[1] + dLat;
      hits = 4;
    }
    if (hits < 3 || !(east > west) || !(north > south)) return this.lastScreenBounds;
    this.lastScreenBounds = { west, south, east, north };
    return this.lastScreenBounds;
  }

  /** GeoJSON features of a tile layer near the view (all loaded layers, incl. poi…). */
  features(layer: string, focus: LngLat = this.camera.state.center): GeoFeature[] {
    return this.world.features(layer, focus);
  }

  /** Layer names present in loaded tiles: everything we can visualise later. */
  sourceLayers() { return this.world.layerNames(); }

  // ---- camera -------------------------------------------------------------
  jumpTo(options: { center?: LngLatLike; zoom?: number; pitch?: number; bearing?: number; elevation?: number }) {
    const s = this.camera.state;
    this.pendingZoom = null;
    this.lastRestFrame = -Infinity;
    if (options.center) s.center = toLngLat(options.center);
    if (options.zoom != null) s.zoom = options.zoom;
    if (options.pitch != null) s.pitch = Math.min(this.maxPitch, Math.max(0, options.pitch));
    if (options.bearing != null) s.bearing = wrapDegrees(options.bearing);
    if (options.elevation != null) s.elevation = options.elevation;
    this.emit('move', {});
    this.triggerRepaint();
    return this;
  }
  /** how dark it is now: 0 day … 1 night */
  nightLevel() { return this.lighting?.night ?? 0; }
  /** Toward the sun, and how much of its light (and so of every shadow) reaches the streets: 0 by night. */
  shadowSun(): { readonly dir: readonly [number, number, number]; readonly share: number } {
    const sun = this.lighting?.sunPos ?? null;
    // (every car asks, every frame: worked out again only when the sun has moved)
    if (this.shadowLight?.sun !== sun) {
      this.shadowLight = sun ? { sun, dir: skyDirection(sun), share: sunReach(sun.altitude) } : { sun, dir: [0, 1, 0], share: 0 };
    }
    return this.shadowLight!;
  }
  private shadowLight?: { sun: Lighting['sunPos'] | null; dir: [number, number, number]; share: number };
  isDark() { return this.nightLevel() >= 0.45; }
  /** metres from the camera to the point it looks at (the car while driving): where we 'hear' from */
  cameraRange() { this.camera.update(); return this.camera.cameraToCenterDistance / Math.max(1e-9, this.camera.pixelsPerMeter); }
  getCenter() { const [lng, lat] = this.camera.state.center; return { lng, lat }; }
  getZoom() { return this.camera.state.zoom; }
  getPitch() { return this.camera.state.pitch; }
  getBearing() { return this.camera.state.bearing; }
  getCanvas() { return this.canvas; }
  /**
   * The canvas size in CSS pixels, as last laid out. Per-frame HUD code reads this instead
   * of canvas.clientWidth: that read, after the frame's style writes, forced a layout each time.
   */
  viewSize() { return { width: this.camera.state.width, height: this.camera.state.height }; }
  hudBounds: Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right'>[] = [];
  getCanvasContainer() { return this.container; }
  getContainer() { return this.container; }

  /** Screen point of a place on the ground; where no tile is in yet, at the view centre's height (not sea level). */
  project(p: LngLatLike, height?: number) {
    this.camera.update();
    const [lng, lat] = toLngLat(p);
    const altitude = height ?? this.groundAt([lng, lat]) ?? this.camera.state.elevation;
    return this.camera.project(lng, lat, altitude);
  }
  unproject(point: { x: number; y: number } | [number, number]) {
    this.camera.update();
    const [x, y] = Array.isArray(point) ? point : [point.x, point.y];
    let hit = this.camera.unproject(x, y) ?? this.camera.state.center;
    // the plane at the centre's height misses on hills: walk the hit onto the terrain
    for (let i = 0; i < 8; i++) {
      const ground = this.groundAt(hit);
      if (ground == null) break;
      const next = this.camera.unproject(x, y, ground);
      if (!next) break;
      const moved = Math.hypot(next[0] - hit[0], next[1] - hit[1]);
      // damped, so steep views settle instead of bouncing between two slopes
      hit = [hit[0] + (next[0] - hit[0]) * 0.7, hit[1] + (next[1] - hit[1]) * 0.7];
      if (moved < 1e-7) break; // ≈ 1 cm
    }
    return { lng: hit[0], lat: hit[1] };
  }

  setMinimumViewDistance(meters: number) {
    if (this.minFar === meters) return;
    this.minFar = meters;
    this.camera.state.minFarMeters = Math.max(meters, this.hazePlane);
    this.triggerRepaint();
  }

  // ---- picking (mapPicking.ts) ----
  private screenRay(x: number, y: number) { return screenRay(this.camera, x, y); }
  /** The first wall under a point of the screen from `near` to `far` metres, nothing if the ground comes before it. */
  pickWall(x: number, y: number, near: number, far: number) { return pickWall(this, x, y, near, far); }
  /** Find the first façade, ground, or airborne target along the cursor's camera ray. */
  pickScreen(...at: Parameters<typeof pickScreen> extends [unknown, ...infer Rest] ? Rest : never) { return pickScreen(this, ...at); }
  /** Where a ray from → to first meets the ground (t along it, 0..1). */
  pickGround(from: [number, number], fromAlt: number, to: [number, number], toAlt: number, includeWater = false) { return pickGround(this, from, fromAlt, to, toAlt, includeWater); }

  /**
   * Key T released (at: the key event's own time): a tap goes back to the local time (a tap of Shift+T
   * does nothing), a hold leaves the clock where it got to.
   */
  private timeKeyUp(at = performance.now()) {
    const hold = this.timeHold;
    this.timeHold = null;
    this.timeTap = null;
    if (hold?.back && !hold.last) return;
    if (hold && !hold.last) {
      this.timeTap = { up: at, before: hold.before };
      this.setTimeMode('real');
    } else if (hold) this.sayHeldTime();
  }

  /** Double tap of T: the next preset after the sky the first tap found (on round the presets if it was one). */
  private nextTimePreset(before: { mode: TimeMode | 'held'; at: number }) {
    const i = TIME_PRESETS.indexOf(before.mode as typeof TIME_PRESETS[number]);
    if (i >= 0) return TIME_PRESETS[(i + 1) % TIME_PRESETS.length];
    // the real or a held clock: the preset that comes soonest after it (a quarter of an hour on, not the one just reached)
    const [lng, lat] = this.camera.state.center;
    let best: typeof TIME_PRESETS[number] = 'day';
    let soonest = Infinity;
    for (const preset of TIME_PRESETS) {
      for (const day of [-1, 0, 1]) {
        const ahead = timeFor(preset, new Date(before.at + day * 86400000), lat, lng).getTime() - before.at;
        if (ahead > 15 * 60000 && ahead < soonest) { soonest = ahead; best = preset; }
      }
    }
    return best;
  }

  /** While T is held the clock runs on from the time shown, TIME_HOLD_RATE times faster than real (frame by frame, see TIME_HOLD_FRAME_MS); Shift+T, back. */
  private advanceHeldTime(now: number) {
    const hold = this.timeHold;
    if (!hold || now - hold.down < TIME_HOLD_DELAY_MS) return;
    if (!hold.last) {
      const [lng, lat] = this.camera.state.center;
      // from where the sky is now, a roll in progress included
      this.modeDate = this.shownTime(lat, lng);
      this.timeRoll = null;
      this.timeMode = 'held';
      hold.last = hold.down + TIME_HOLD_DELAY_MS;
    }
    this.modeDate = new Date(this.modeDate!.getTime() + (hold.back ? -1 : 1) * Math.min(TIME_HOLD_FRAME_MS, now - hold.last) * TIME_HOLD_RATE);
    hold.last = now;
    if (Math.floor(this.modeDate.getTime() / TIME_HOLD_STEP) !== this.timeHoldSaid) this.sayHeldTime();
  }

  /** The clock runs with T held (the clocks on screen then follow it every frame). */
  clockRunning() {
    return !!this.timeHold?.last;
  }

  /** The time shown on the clocks: while T is held, in whole steps of TIME_HOLD_STEP. */
  private clockTime(lat: number, lng: number) {
    const at = this.shownTime(lat, lng);
    return this.timeMode === 'held' ? new Date(Math.floor(at.getTime() / TIME_HOLD_STEP) * TIME_HOLD_STEP) : at;
  }

  /** The held clock in the message line, once a step (off the map it is the only clock in sight). */
  private sayHeldTime() {
    const [lng, lat] = this.camera.state.center;
    const at = this.clockTime(lat, lng);
    this.timeHoldSaid = at.getTime() / TIME_HOLD_STEP;
    this.emit('timemode', { mode: 'held', clock: placeClock(at, lat, lng) });
  }

  /** Lock the sky to a mode (`real` follows the clock). */
  setTimeMode(mode: TimeMode) {
    const [lng, lat] = this.camera.state.center;
    const from = this.shownTime(lat, lng).getTime();
    this.timeMode = mode;
    this.modeDate = mode === 'real' ? null : timeFor(mode, new Date(), lat, lng);
    // where the clock goes (?time= included), said as soon as the roll starts
    this.timeRoll = null;
    const target = this.shownTime(lat, lng);
    // the short way round the clock: back from midday to morning, on from evening to night
    let to = target.getTime();
    while (to - from > 43200000) to -= 86400000;
    while (from - to > 43200000) to += 86400000;
    this.timeRoll = Math.abs(to - from) > 60000 ? { from, to, start: performance.now() } : null;
    this.lightClock = 0;
    this.emit('timemode', { mode: this.timeMode, clock: placeClock(target, lat, lng) });
    this.triggerRepaint();
    return this.timeMode;
  }

  /** Where the player car is; buildings between it and the camera become see-through. Null turns it off. */
  setFocusCar(at: [number, number] | null, altitude = 0, heading = 0) {
    this.focusCar = at ? { at: [...at], altitude, heading } : null;
    if (at) this.landingAt = null;
  }

  /** The spot picked on the map before the drive: its streets come up in full detail meanwhile. */
  landingAt: [number, number] | null = null;

  private placeHeadlights(lamps: FocusLamps | FocusLamps[]) {
    const u = this.uniforms;
    const pairs = Array.isArray(lamps) ? lamps : [lamps];
    u.uHeadCount.value = Math.min(MAX_HEADLIGHT_PAIRS, pairs.length);
    for (let i = 0; i < u.uHeadCount.value; i++) {
      const { offset, up, separation, heading, dip, rangeScale, power, narrow } = pairs[i];
      u.uHeadPos.value[i].set(offset.e, up, -offset.n).add(u.uCar.value);
      u.uHeadSide.value[i].set(separation.e, separation.u, -separation.n);
      const flat = Math.cos(dip);
      u.uHeadDir.value[i].set(Math.sin(heading) * flat, -Math.sin(dip), -Math.cos(heading) * flat);
      u.uHeadShape.value[i].set(rangeScale ?? 1, power ?? 1, narrow ?? 0);
    }
  }

  toggleHeadlights() {
    this.headlightsEnabled = !this.headlightsEnabled;
    this.triggerRepaint();
  }

  /** First building hit along a shot (like CityBuildings.shoot); `mark` leaves a bullet hole, `holeScale` times the usual size. */
  /** `bullets`: machine-gun fire, which goes through a fence and leaves it standing (anything heavier breaks the bay it hits). */
  raycastBuildings(from: [number, number], fromAlt: number, to: [number, number], toAlt: number, mark = false, holeScale = 1, scorch = 0, bullets = false, treeForce?: number): { point: [number, number]; altitude: number; glass?: boolean; normal?: [number, number, number]; building?: BuildingHit } | null {
    const exaggeration = this.exaggeration;
    const hit = this.world.raycastBuildings(from, fromAlt, to, toAlt, exaggeration);
    // a tree in front of the wall breaks on the trunk (a spruce, on a cone); a lamp goes down
    const prop = this.world.raycastProps(from, fromAlt, to, toAlt, exaggeration, 0, false, bullets);
    // bus-shelter glass panes shatter instead of taking a wall hole
    const glass = this.world.raycastGlass(from, fromAlt, to, toAlt, exaggeration);
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const denom = dx * dx + dy * dy;
    const wallT = !hit ? Infinity : denom ? ((hit.point[0] - from[0]) * dx + (hit.point[1] - from[1]) * dy) / denom
      : (hit.altitude - fromAlt) / (toAlt - fromAlt);
    const propT = prop?.t ?? Infinity;
    const glassT = glass?.t ?? Infinity;
    if (glassT < wallT && glassT < propT) {
      if (mark) {
        if (this.world.shatterGlass(glass!)) this.emit('glassbreak', { point: glass!.point });
        this.triggerRepaint();
      }
      return { point: glass!.point, altitude: glass!.altitude, glass: true };
    }
    if (prop && propT < wallT) {
      if (mark) {
        const fell = prop.live.data.vegetation.fell;
        const kind = fell[prop.index];
        const height = fell[prop.index + 4];
        const base = fell[prop.index + 3] * exaggeration;
        const snap = kind === PROP_KIND.tree ? treeSnap(prop.altitude - base, height, fell[prop.index + 6], holeScale, scorch, treeForce) : null;
        if (this.world.topple(prop, performance.now(), 0, true, snap) >= 50) this.emit('topple', { point: prop.point });
        this.triggerRepaint();
      }
      return { point: prop.point, altitude: prop.altitude };
    }
    if (hit && mark) {
      this.marks.addHole(hit.point, hit.altitude, hit.normal, holeScale);
      if (scorch > 0) this.marks.addScorch(hit.point, hit.altitude, hit.normal, scorch);
      const wall = Math.abs(hit.normal[1]) < 0.5;
      this.onDamage?.({ kind: 'surface', at: hit.point, altitude: hit.altitude, normal: hit.normal, hole: holeScale, scorch, wall: wall ? true : undefined });
      if (wall && this.marks.addBrokenPane(hit.point, hit.altitude, hit.normal)) return { ...hit, glass: true };
    }
    return hit;
  }

  /** Check a fast taxiing jet's nose or wing. A tree or pole must not hide a solid obstacle. */
  taxiProbeBlocked(from: LngLat, to: LngLat, altitude: number, heading: number, speed: number,
    knocked: (kind: number, height: number) => void) {
    const exag = this.exaggeration;
    if (this.world.raycastBuildings(from, altitude, to, altitude, exag)
      || this.world.raycastGlass(from, altitude, to, altitude, exag)) return true;
    let prop = this.world.raycastProps(from, altitude, to, altitude, exag);
    while (prop) {
      const { index, key } = prop;
      const fell = prop.live.data.vegetation.fell;
      const kind = fell[index];
      if (kind !== PROP_KIND.tree && kind !== PROP_KIND.lamp && kind !== PROP_KIND.railMast) return true;
      // Push along the ground roll even when a swept-back wing makes contact.
      const dirX = Math.sin(heading), dirZ = -Math.cos(heading);
      const side = Math.sign(prop.dirZ * dirX - prop.dirX * dirZ) || prop.side;
      this.world.topple({ ...prop, dirX, dirZ, side }, performance.now(), speed);
      const next = this.world.raycastProps(from, altitude, to, altitude, exag);
      if (next?.key === key) return true; // a stump that cannot be toppled again
      if (kind === PROP_KIND.tree) this.emit('topple', { point: prop.point });
      knocked(kind, fell[index + 4]);
      this.triggerRepaint();
      prop = next;
    }
    return false;
  }

  /**
   * A car moving from → to at `altitude` knocks over the first tree, lamp,
   * statue, bin, or (above ~100 km/h) bus shelter in its way.
   * `speed` is m/s. Returns km/h to shave off, whether a solid was cleared, the fell kind knocked (null: none) and its height (m).
   */
  /** A blast, a flame or a giant's foot at `point`: the fence bays within `radius` (m) go down, away from it. */
  blastFences(point: [number, number], altitude: number, radius: number) {
    if (this.world.blastFences(point, altitude, point, altitude, radius, this.exaggeration)) this.triggerRepaint();
  }

  knockDown(from: [number, number], to: [number, number], altitude: number, halfWidth = 0.9, speed = 0) {
    const cos = Math.cos(from[1] * Math.PI / 180);
    const de = (to[0] - from[0]) * METERS_PER_DEGREE * cos;
    const dn = (to[1] - from[1]) * METERS_PER_DEGREE;
    const dist = Math.hypot(de, dn);
    const steps = Math.max(1, Math.ceil(dist / 1.25));
    let slowKmh = 0;
    let clearedSolid = false;
    let clearedAt: [number, number] | null = null;
    let knocked: number | null = null;
    let height = 0;
    const shelterMin = kmhToMs(FLY_KMH); // bus stops only fly aside above FLY_KMH
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps, t1 = (s + 1) / steps;
      const a: [number, number] = [from[0] + (to[0] - from[0]) * t0, from[1] + (to[1] - from[1]) * t0];
      const b: [number, number] = [from[0] + (to[0] - from[0]) * t1, from[1] + (to[1] - from[1]) * t1];
      const prop = this.world.raycastProps(a, altitude + 0.6, b, altitude + 0.6, this.exaggeration, halfWidth);
      if (!prop) continue;
      const kind = prop.live.data.vegetation.fell[prop.index];
      // below 100: shelter stays a hard wall (buildingsNear); don't tip it
      if (kind === PROP_KIND.shelter && speed < shelterMin) continue;
      slowKmh = this.world.topple(prop, performance.now(), speed);
      knocked = kind;
      height = prop.live.data.vegetation.fell[prop.index + 4];
      if (slowKmh >= 50) this.emit('topple', { point: prop.point });
      if (kind === PROP_KIND.shelter || kind === PROP_KIND.dumpster) { clearedSolid = true; clearedAt = [prop.point[0], prop.point[1]]; }
      break; // one prop per move step — next physics tick can fell another
    }
    if (slowKmh > 0 || clearedSolid) this.triggerRepaint();
    return { slowKmh, clearedSolid, clearedAt, kind: knocked, height };
  }

  /** Repaint every building in an architecture skin (or the city's own look); instant, nothing reloads. */
  setSkin(id: SkinId) {
    const u = this.uniforms;
    if (this.skinId !== id) this.shadowTouched();
    this.skinId = id;
    this.world.setStreetSkin(id);
    u.uSkin.value = SKINS.indexOf(id);
    this.triggerRepaint();
  }

  /** A bullet mark on the ground at `altitude` (a drive height). */
  markGround(point: [number, number], altitude: number, scale = 1, scorch = 0) { this.marks.markGround(point, altitude, scale, scorch); }
  /** A soot stain on a wall, roof or the pavement. */
  markFlameScorch(at: LngLat, altitude: number, normal: [number, number, number], size: number) { this.marks.markFlameScorch(at, altitude, normal, size); }
  /** Soot a blast leaves on the ground: a look of this computer's own, not told to the others. */
  markBlastSoot(at: LngLat, altitude: number, size: number) { this.marks.markBlastSoot(at, altitude, size); }
  receiveDamage(changes: WorldDamage[]) { this.marks.receiveDamage(changes); }
  updateDamage(now: number) { return this.marks.updateDamage(now); }

  private oldTown: OldTown | null = null;
  private oldTownLinks: { samples: THREE.Mesh[]; programs: { isReady: () => boolean }[] } | null = null;

  /** Links ahead what old houses, their shadows and old streets are drawn with, or lets it go; the change itself then compiles nothing. */
  prepareOldTown(on: boolean) {
    if (on === Boolean(this.oldTownLinks)) return;
    if (!on) {
      for (const { material } of this.oldTownLinks!.samples) { this.sunShadow.forget(material as THREE.Material); this.nearShadow.forget(material as THREE.Material); (material as THREE.Material).dispose(); }
      this.oldTownLinks = null;
      return;
    }
    const samples = this.world.oldTownSamples(), group = new THREE.Group().add(...samples);
    this.oldTownLinks = { samples, programs: [...this.prepareShaders(group), ...this.sunShadow.prepare(this.renderer, group), ...this.nearShadow.prepare(this.renderer, group)] };
  }
  oldTownReady() { return this.oldTownLinks?.programs.every((p) => p.isReady()) ?? true; }

  /** The town as it was round an old look, null for today's: its houses, its paving, no street lamps. */
  setOldTown(town: OldTown | null) {
    this.oldTown = town;
    this.world.setOldTown(town);
    this.placeLamps();
    this.triggerRepaint();
  }

  /**
   * Street lamps at night. Their light is baked per tile (every lamp at once, see
   * tiles/vegetationTile lampLight), so here is only how lit (night) and the colour:
   * the night grade's common tint, or the architecture's lamp colour.
   */
  private placeLamps() {
    const u = this.uniforms;
    const night = this.lighting?.night ?? 0;
    const futuristic = this.skinId === 'futuristic';
    u.uLampOn.value = this.oldTown ? 0 : Math.min(1, Math.max(0, (night - 0.05) * 1.5));
    u.uLampOmni.value = futuristic ? 1 : 0;
    // the cones show only from classic heads after dusk; by day they were thousands of
    // cones of pixels drawn just to be discarded
    this.world.setLampBeams(!futuristic && u.uLampOn.value > 0.01);
    if (JUDGMENT_DAY.enabled) u.uLampColor.value.setRGB(...JUDGMENT_DAY.lights.color);
    else if (futuristic) u.uLampColor.value.setRGB(0.35, 0.8, 1.15);
    else if (this.skinId === 'modern') u.uLampColor.value.setRGB(0.92, 0.95, 1);
    else if (this.skinId === 'victorian') u.uLampColor.value.setRGB(1, 0.65, 0.33);
    else u.uLampColor.value.setRGB(1, 0.8, 0.52);
  }

  /** The ground texture on (grass, sand, earth, asphalt grain). */
  useGroundTexture(requested = 4) {
    const level = Math.max(1, Math.min(requested, this.renderer.capabilities.getMaxAnisotropy()));
    setBuildingAnisotropy(level);
    useGroundTexture(level, () => this.triggerRepaint());
    this.triggerRepaint();
  }

  /** Bloom over the frame (off on low quality); tone mapping and the grade always run. */
  setPostFx(on: boolean) {
    if (this.postFx.bloom === on) return;
    this.postFx.bloom = on;
    this.triggerRepaint();
  }

  /**
   * The frame in half floats (high quality) or in the 32-bit float format, which moves as
   * many bytes as the old 8-bit canvas (a little coarser in smooth gradients).
   */
  setFramePrecision(precise: boolean) {
    this.postFx.setPrecise(precise);
    this.triggerRepaint();
  }

  /** Offset from the base fog distance, shared by the camera and tile planner. */
  setReach(metres: number) {
    this.extraReach = metres;
  }

  /** High and Ultra stretch existing view, LOD, shadows and mapping. Sight range stays on Medium. */
  applyLook(look: GraphicsLook) {
    this.setPixelRatio(look.pixelRatio);
    this.setPostFx(look.bloom);
    this.setFramePrecision(look.precise);
    this.setShadows(look.shadows);
    this.setReach(look.reach);
    this.useGroundTexture(look.anisotropy);
    this.postFx.bloomDivisor = look.bloomDivisor;
    this.applyRich(look.rich);
    this.wholeLook = look.whole;
    this.multisampleLook = look.multisample;
    this.uniforms.uMapReach.value = look.mappingScale;
    setGroundMapping(look.mappingScale);
    this.world.setLook(look);
    const maxShadow = this.renderer.capabilities.maxTextureSize || 4096;
    const fitShadow = (map: GraphicsLook['shadow']['wide']) => ({ ...map, size: Math.min(map.size, maxShadow) });
    this.sunShadow.setLook(fitShadow(look.shadow.wide), look.shadow.taps);
    this.nearShadow.setLook(fitShadow(look.shadow.near), look.shadow.taps);
    this.movingShadow.setLook(fitShadow(look.shadow.moving), look.shadow.taps);
    this.triggerRepaint();
  }

  /**
   * What High and Ultra have over Medium: reflections, occlusion, shafts, the wide glow. Also called
   * before the city loads, so that its programs are linked once, as they will be drawn.
   */
  applyRich(rich: GraphicsLook['rich']) {
    this.worldGlows = Math.min(MAX_GLOWS, rich.worldGlows);
    const mirror = rich.mirrorSteps > 0;
    const plain = !mirror && !rich.occlusion && !rich.shafts && !rich.glowLevels;
    this.postFx.setRich(plain ? null : { mirror, occlusion: rich.occlusion, shafts: rich.shafts, glowLevels: rich.glowLevels });
    const { radius, density } = rich.groundCover;
    if ((this.cover?.radius ?? 0) !== radius) {
      this.cover?.dispose();
      this.cover = radius > 0 && this.renderer.extensions.has('EXT_color_buffer_float') ? new GroundCover(this.uniforms, radius, density) : null;
      if (this.cover) this.scene.add(this.cover.root);
    }
    if ((this.trim?.reach ?? 0) !== rich.trim.reach) {
      this.trim?.dispose();
      this.trim = rich.trim.reach > 0 ? new FacadeTrim(this.uniforms, rich.trim.reach, rich.trim.parts) : null;
      if (this.trim) this.scene.add(this.trim.mesh);
    }
    richWalls.value = rich.mirrorSteps > 0 ? 1 : 0;
    if (setMirrorSteps(rich.mirrorSteps)) refreshSheen();
    this.world.setMirror(mirror);
    this.world.walls.look = rich.crumble;
    // the last frame was the old passes'
    clearMirror();
  }

  /** grass, flowers and leaves round the eye (High and Ultra) */
  private cover: GroundCover | null = null;
  /** sills, flower boxes, pipes and vents on the houses round the eye (High and Ultra) */
  private trim: FacadeTrim | null = null;
  private readonly trueEye = new THREE.Vector3();
  private readonly eyeClip = new THREE.Vector4();
  /** Where all the rays of a picture come from: `uCameraPos` is the middle of its near plane, metres before that when the eye is high. */
  private eyeOf(camera: THREE.Camera) {
    const p = this.eyeClip.set(0, 0, 1, 0).applyMatrix4(camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert());
    return Math.abs(p.w) > 1e-12 ? this.trueEye.set(p.x, p.y, p.z).divideScalar(p.w) : this.trueEye.copy(this.uniforms.uCameraPos.value);
  }
  /** The frame just finished is what the next one reflects. */
  private keepForMirror() {
    const kept = this.postFx.kept;
    if (!kept) return;
    mirrorUniforms.uMirrorMap.value = kept;
    mirrorUniforms.uMirrorClip.value.copy(this.sceneCamera.projectionMatrix);
    mirrorUniforms.uMirrorEye.value.copy(this.eyeOf(this.sceneCamera));
    mirrorUniforms.uMirrorOn.value = 1;
    // the streets are dry by day but for the hollows; at night a film of damp shines everywhere
    const night = this.lighting?.night ?? 0;
    mirrorUniforms.uWet.value.set(0.62 * night, night);
  }

  /**
   * A static caster changed (a tree fell or a tile arrived). Redraw the maps that cover it.
   */
  shadowTouched(object?: THREE.Object3D) {
    this.sunShadow.touched(object);
    this.nearShadow.touched(object);
  }

  /** The place itself has changed at once (another year): both maps are drawn with this very frame. */
  shadowsNow() {
    this.sunShadow.now();
    this.nearShadow.now();
  }

  /**
   * A body that moves casts the sun's shadow this frame, as a house or a post does, if the map of
   * what moves covers where it falls (`lift`: its height over the ground, m). Returns how strong it
   * falls there (0..1: the low sun's is weak, by night, out of reach or with shadows off there is
   * none); the rest is for the soft contact under the body. Asked during the layers' update, from
   * where the map stood the frame before. `lighter`: a simpler model of it to cast instead.
   */
  castMovingShadow(root: THREE.Object3D, lift = 0, lighter: THREE.Object3D | null = null) {
    const share = this.movingShadow.castsAt(root.getWorldPosition(this.casterAt), lift);
    if (share > 0) this.movingCasters.add(lighter && root.visible ? lighter : root);
    return share;
  }

  /** The sun's shadow maps are in use (not on Low, where a body near us draws its own). */
  get shadowMaps() { return this.movingShadow.enabled; }

  setShadows(mode: ShadowMode) {
    this.sunShadow.setMode(mode);
    this.nearShadow.setMode(mode);
    this.movingShadow.setMode(mode);
    this.triggerRepaint();
  }

  /** The colour grade, in the post pass (a CSS filter drew the whole canvas once more a frame). */
  private applyGrade() {
    this.postFx.setGrade(this.grade);
    if (this.canvas.style.filter) this.canvas.style.filter = '';
  }

  /**
   * Every settings change (the volume slider too) passes the ratio again: the same ratio
   * leaves the canvas alone, as writing its size, even the same, reallocates its buffer.
   */
  setPixelRatio(ratio: number) {
    if (ratio === this.pixelRatio && ratio === this.renderer.getPixelRatio()) return;
    this.pixelRatio = ratio;
    this.resize();
  }

  // ---- markers ------------------------------------------------------------
  /** @internal */ addMarker(marker: ThreeMarker) {
    this.markers.add(marker);
    const element = marker.getElement();
    const layer = element.classList.contains('spawn-marker') ? this.spawnMarkerLayer : this.markerLayer;
    layer.appendChild(element);
    this.placeMarker(marker);
  }
  /** @internal */ removeMarker(marker: ThreeMarker) { this.markers.delete(marker); marker.getElement().remove(); }
  /** @internal */ placeMarker(marker: ThreeMarker) {
    const el = marker.getElement();
    if (el.style.display === 'none') return;
    const goalPin = el.classList.contains('map-pin');
    const at = marker.position();
    // stands on the ground under it: known once its tile is in (kept after the tile goes);
    // until then (a far goal) it stands at the camera's ground height — a slight guess beats
    // an invisible goal: the player must always see where to drive
    const ground = marker.fixed ?? this.groundAt(at);
    if (ground != null) marker.altitude = ground;
    const altitude = (goalPin ? ground : marker.altitude) ?? this.camera.state.elevation;
    this.camera.update();
    const p = this.camera.project(at[0], at[1], altitude);
    const { width, height } = this.camera.state;
    // behind the camera, or well off the screen (a label is a few hundred pixels at most):
    // hidden, so the compositor does not move dozens of off-screen pins every frame
    // Goal pins and their edge arrows use the same viewport boundary.
    const margin = goalPin ? 0 : 400;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < -margin || p.x > width + margin || p.y < -margin || p.y > height + margin) {
      if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
      return;
    }
    if (el.style.visibility) el.style.visibility = '';
    const shift = el.dataset.anchor === 'bottom' ? 'translate(-50%,-100%)' : 'translate(-50%,-50%)';
    let { x, y } = p;
    // a goal pin whose point is in frame keeps its whole label on screen: the edge arrow
    // has already yielded to it, so a label hanging off the top would leave nothing to see
    if (goalPin) {
      const side = Math.min(70, width / 2);
      x = Math.min(Math.max(x, side), width - side);
      y = Math.max(y, Math.min(62, height));
    }
    const transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) ${shift}`;
    if (marker.transform !== transform) {
      marker.transform = transform;
      el.style.transform = transform;
    }
  }

  // ---- rendering ----------------------------------------------------------
  triggerRepaint() {
    if (this.frame || this.removed || this.contextLost) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      // the map on its own (under the menu, on a stand) waits for the graphics card as the game does
      if (this.gpuBehind()) this.triggerRepaint();
      else this.render();
    });
  }

  /** Synchronous render, like Map.redraw(); used by the benchmark. */
  redraw() {
    this.lastRestFrame = -Infinity;
    this.render();
    return this;
  }

  /** Re-draw the last posed world without advancing simulation or drawing the HUD.
   * Crop the projection to a centred 16:9 frame, so even ultrawide and 4:3 views
   * stay inside the region the streamer and culling prepared for this camera. */
  async takePhoto(): Promise<Blob> {
    if (this.contextLost || this.removed || !this.lighting) throw new Error('No frame');
    const { renderer, sceneCamera: camera, postFx } = this;
    const width = PHOTO_WIDTH, height = PHOTO_HEIGHT;
    const output = new THREE.WebGLRenderTarget(width, height, { depthBuffer: false });
    const pixels = new Uint8Array(width * height * 4);
    const projection = camera.projectionMatrix.clone();
    const crop = this.canvas.width / this.canvas.height / (width / height);
    const bound = renderer.getRenderTarget(), clear = renderer.autoClear;
    try {
      try {
        camera.projectionMatrix.premultiply(new THREE.Matrix4().makeScale(Math.max(1, crop), Math.max(1, 1 / crop), 1));
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        this.sky.frame(camera.projectionMatrixInverse, height);
        this.updateFlare();
        postFx.setHaze(playerJetHaze.jets, camera.projectionMatrix, width / height, performance.now() / 1000);
        renderer.autoClear = true;
        postFx.begin(renderer, 1, output);
        renderer.render(this.scene, camera);
        if (placeRefractors()) postFx.refract(renderer, refractionScene, camera);
        postFx.setView(camera.projectionMatrix, this.eyeOf(camera));
        postFx.finish(renderer, this.lighting.night, 0, output);
        this.keepForMirror();
      } finally {
        // Restore the live view before yielding to the next animation frame.
        renderer.setRenderTarget(bound);
        renderer.autoClear = clear;
        camera.projectionMatrix.copy(projection);
        camera.projectionMatrixInverse.copy(projection).invert();
        this.sky.frame(camera.projectionMatrixInverse, this.canvas.height * this.renderScale);
        this.updateFlare();
      }
      await renderer.readRenderTargetPixelsAsync(output, 0, 0, width, height, pixels);
      if (this.contextLost || this.removed || !pixels[3]) throw new Error('Frame unavailable');
    } finally {
      output.dispose();
    }
    // WebGL reads bottom to top. Flip the rows once, then let the browser encode asynchronously.
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    const image = ctx.createImageData(width, height);
    const row = width * 4;
    for (let y = 0; y < height; y++) image.data.set(pixels.subarray(y * row, (y + 1) * row), (height - y - 1) * row);
    ctx.putImageData(image, 0, 0);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('JPEG')), 'image/jpeg', .95));
  }

  /**
   * Draw now, in the caller's animation frame, and take back a frame already booked.
   * The game calls this at the end of its tick: a triggerRepaint from there found the
   * frame booked by the last tick still waiting, so the world was drawn every other
   * frame (30 Hz under a 60 Hz tick). One draw a frame, in the frame it was asked for.
   */
  renderFrame(updateMs = 0, resting = false) {
    this.busyFrame = updateMs > 12 && !this.screenStream && !this.streamBurst;
    if (this.removed || document.hidden) return;
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    // a slow stretch gives up multisampling, then draws fewer pixels into the frame; the
    // canvas keeps its size (resizing it reallocated the drawing buffer, a hitch of its own
    // each step)
    const now = performance.now();
    this.resting = resting && !this.starting && !this.coveredDraws && !this.streamCalm && !this.streamDestination;
    const level = this.resting && !this.screenStream && !this.wholeLook
      ? this.flightResolution.hold(now)
      : this.flightResolution.update(now, !this.wholeLook && !this.screenStream && !this.starting && !this.coveredDraws);
    this.renderScale = level.scale;
    this.world.detailBoost = (this.world.lodScale ?? 1) > 1 && level.multisample && level.scale === 1;
    this.postFx.setMultisample(level.multisample && this.multisampleLook);
    // the haze comes in and goes out over a couple of seconds, not in a step
    const dt = this.hazeClock ? Math.min(0.1, (now - this.hazeClock) / 1000) : 0;
    this.hazeClock = now;
    if (!this.screenStream) this.flightHaze += Math.max(-dt * 0.4, Math.min(dt * 0.4, level.haze - this.flightHaze));
    this.render();
  }

  /**
   * Measure the land at the haze's edge about once a second and ease the offset toward its aim;
   * returns the metres to add to the haze. It moves out only into ground that is ready
   * (else the sun sets behind an empty strip), and stays put on the map, on a trip and at the start.
   */
  private updateDensityReach(now: number, mapView: boolean, heading: number, far: number) {
    const density = this.densityReach;
    const dt = this.densityClock ? Math.min(0.1, (now - this.densityClock) / 1000) : 0;
    this.densityClock = now;
    if (this.starting) { density.reset(); return 0; }
    if (mapView || this.streamDestination) return density.offset;
    const eye = this.camera.cameraMercator;
    const at: LngLat = [lngFrom01(eye.x), latFrom01(eye.y)];
    if (now - this.densityAt > 1000) {
      this.densityAt = now;
      const land = this.world.builtUpAround(at, heading, far);
      density.measure(land.perKm2, land.share);
    }
    // the ready ground is looked up only while the haze stands (or heads) out past where it would be
    const drawn = far + density.offset;
    const room = density.aim > density.offset || density.offset > 0
      ? this.world.flightCoverage(at, drawn + COVER_MARGIN_M + 400) - drawn
      : Infinity;
    return density.step(dt, room);
  }

  /**
   * The far edge of the haze: by the settings (`asked`), and on Medium further over land that is ready
   * in the picture. In flight it comes in for land that is not: a late worker or a slow network must
   * not expose the end of the ground.
   */
  private hazeFar(dt: number, asked: number) {
    const { state, cameraMercator: eye } = this.camera, flying = !!this.flightStream && !this.streamDestination;
    const base = asked * HAZE.same;
    // (on a trip the land comes first where it ends: nothing is promised of what lies on the way)
    const further = this.extraReach > 0 && !this.wholeLook && !this.streamDestination;
    const out = further ? this.flightHaze * (HAZE.outFlight * this.flightView + HAZE.outCar * (1 - this.flightView)) : 0;
    const land = out > 0 || flying
      ? this.world.landAhead([lngFrom01(eye.x), latFrom01(eye.y)], base + out + HAZE.inside, landView(state.bearing, state.pitch, state.fov, state.width / state.height))
      : { ready: Infinity, end: Infinity };
    return this.hazeEdge.step(dt, { base, out, ...land, flying });
  }

  /** The height of the land where the haze closes, the way the camera looks: the sky comes down to it. */
  private landAtEdge(far: number) {
    const eye = this.camera.cameraMercator, heading = this.camera.state.bearing * Math.PI / 180;
    const at: [number, number] = [lngFrom01(eye.x), latFrom01(eye.y)];
    let sum = 0, weight = 0;
    for (let i = -4; i <= 4; i++) for (const share of [0.7, 0.95]) {
      const a = heading + i * 0.35, w = Math.cos(i * 0.35) ** 2;
      const ground = this.groundAt(offsetMeters(at, Math.sin(a) * far * share, Math.cos(a) * far * share), null);
      if (ground == null) continue;
      sum += ground * w;
      weight += w;
    }
    return weight ? sum / weight : null;
  }

  private resize() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    // the drawing buffer is written once, and only when its size or ratio really changed
    // (three's own setPixelRatio writes it at the old size first)
    const size = this.renderer.getSize(this.resizeScratch);
    if (size.x !== width || size.y !== height || this.renderer.getPixelRatio() !== this.pixelRatio) {
      this.renderer.setDrawingBufferSize(width, height, this.pixelRatio);
    }
    this.lastRestFrame = -Infinity;
    this.camera.state.width = width;
    this.camera.state.height = height;
    this.emit('resize', {});
    this.triggerRepaint();
  }

  /** Keep scene coordinates small: re-centre the floating origin near the camera. */
  private rebase(force = false) {
    const [lng, lat] = this.camera.state.center;
    const x01 = mercatorX01(lng), y01 = mercatorY01(lat);
    const mpm = mercatorPerMeter(this.origin.lat || lat);
    const far = Math.hypot(x01 - this.origin.x01, y01 - this.origin.y01) / mpm > REBASE_METERS;
    if (!force && !far) return;
    this.origin = { x01, y01, lat };
    const perMeter = mercatorPerMeter(lat);
    this.world.setOrigin(x01, y01, 1 / perMeter);
    // the ground texture stays on the world, not on the moving origin
    setGroundDetailOrigin(x01, y01, 1 / perMeter);
    // scene (x east, y up, z south; meters) → mercator 0..1 (z = altitude in mercator units)
    this.sceneToMercator.set(
      perMeter, 0, 0, x01,
      0, 0, perMeter, y01,
      0, perMeter, 0, 0,
      0, 0, 0, 1,
    );
    // the last frame's places, in the metres of the new origin
    this.rebased.copy(this.mercatorToScene).multiply(this.sceneToMercator);
    mirrorUniforms.uMirrorClip.value.multiply(this.rebased);
    this.mercatorToScene.copy(this.sceneToMercator).invert();
    mirrorUniforms.uMirrorEye.value.applyMatrix4(this.rebased.invert());
    this.cover?.invalidate();
    this.trim?.invalidate();
  }
  private rebased = new THREE.Matrix4();

  /** Upload hidden geometry in small slices; a first camera turn must not upload a city. */
  private warmGpu(covered = this.starting) {
    const mapOrder = this.screenStream;
    this.gpu.warm({
      covered,
      calm: this.streamingCalm(),
      linkFacade: this.starting && !!this.getLayer('vehicle'),
      burst: this.streamBurst,
      mapOrder,
      turning: this.fastTurn,
      busy: this.busyFrame,
      focus: this.streamDestination?.at ?? (mapOrder ? null : this.focusCar?.at) ?? this.camera.state.center,
      detailLate: mapOrder || this.flightStream ? 1e6 : 400,
    });
  }

  private streamingCalm() {
    // A modal may pause the engine mid-blend. Once the map is flat, it must
    // continue filling even if the engine's animation no longer advances.
    return this.streamCalm && !this.streamDestination && !(this.screenStream && this.camera.state.pitch < 1);
  }

  private render() {
    if (this.bootFence || this.contextLost) return;
    if (this.removed || document.hidden) return;
    const cpuStart = performance.now();
    // Gate both animation ticks and async repaints. Pan, zoom and resize invalidate
    // this delay. Simulation, streaming requests and UI keep their own clocks.
    if (this.resting) {
      if (cpuStart - this.lastRestFrame < 49) return;
      this.lastRestFrame = cpuStart;
    } else this.lastRestFrame = -Infinity;
    if (this.starting) {
      if (cpuStart - this.lastStartupFrame < 32) return;
      this.lastStartupFrame = cpuStart;
    }
    this.rebase();
    const cam = this.camera;
    cam.update();
    // stream ahead of travel so the first lap hitches behind the car, not under it.
    // boot burst: isotropic ring + faster uploads until the map is revealed.
    const streamHeading = this.flightStream?.heading ?? this.focusCar?.heading
      ?? (-cam.state.bearing * Math.PI / 180);
    // top-down map: stream the whole screen rectangle so corners don't go black
    // (circular load/unload drops tiles while they are still on screen)
    let above = Math.max(0, cam.cameraAltitude() - cam.state.elevation);
    const mapView = !this.starting && (this.screenStream || (cam.state.pitch < 25 && above > 900));
    // Keep the last complete view on screen while the wider footprint is
    // requested. A failed tile must never lock the camera.
    if (!mapView) this.pendingZoom = null;
    const pending = this.pendingZoom;
    if (pending) {
      if (cpuStart >= pending.until || pending.tiles.every(tile => this.world.baseReady(tile))) {
        this.jumpTo({ center: pending.center, zoom: pending.zoom });
        cam.update();
        above = Math.max(0, cam.cameraAltitude() - cam.state.elevation);
      } else this.triggerRepaint();
    }
    const screen = mapView ? this.screenGroundBounds() : null;
    const focus = this.focusCar;
    const inFlightView = !mapView && this.flightView > 0.03 && focus;
    // Measure camera catch-up before scheduling tile installs and GPU uploads.
    const swing = Math.max(Math.abs(wrapDegrees(cam.state.bearing - this.lastViewBearing)),
      Math.abs(cam.state.pitch - this.lastViewPitch));
    this.lastViewBearing = mapView ? NaN : cam.state.bearing;
    this.lastViewPitch = mapView ? NaN : cam.state.pitch;
    this.fastTurn = !!inFlightView && swing > 2 && !this.streamDestination && !this.streamBurst;
    // From a car the view turns with every bend. Each degree brings cells of the ground in on one side
    // and takes others out on the other, and for either a tile's index was written and sent anew:
    // some 3 MB a frame. While it turns, and a moment after, they come in with room to spare.
    if (swing > 0.1) this.turnedAt = cpuStart;
    const sweeping = inFlightView ? swing > 0.5 : !mapView && cpuStart - this.turnedAt < 400;
    const terrain = inFlightView ? this.groundAt(focus.at, null) : null;
    const flightHeight = terrain != null && focus ? Math.max(0, focus.altitude - terrain) : 0;
    const flightDetail = inFlightView && terrain == null ? this.uniforms.uFlightDetail.value
      : THREE.MathUtils.smoothstep(flightHeight, 45, 185) * THREE.MathUtils.smoothstep(this.flightView, 0.03, 0.60);
    // the tiles load as much less wide as the haze is nearer
    this.world.hazeCut = FLIGHT_HAZE_M * this.flightView * (1 - this.flightHaze);
    this.world.reachMore = this.reachNow();
    this.world.densityMore = this.starting ? 0 : this.densityReach.offset;
    this.world.uploadBacklog = this.gpu.backlog;
    // Round the landing map every hand builds while the vehicles are being prepared: less is left for the drive.
    // Not to the very end, or as many tiles would still be in work as it begins.
    this.world.allHands = !!this.landingAt && startupAssetsShare() < NEARLY_IN;
    if (this.starting) this.updateBootReach();
    this.world.update(
      cam.state.center,
      streamHeading,
      this.streamBurst && !this.streamingCalm(),
      this.pendingZoom?.bounds ?? screen ?? undefined,
      this.streamingCalm(),
      this.focusCar?.at ?? this.landingAt ?? undefined,
      this.streamDestination ?? this.flightStream ?? undefined,
      flightDetail,
      this.starting || this.coveredDraws,
      this.busyFrame || this.fastTurn,
    );
    if (this.starting) {
      // The DOM loader covers the canvas. Stream and upload assets without drawing
      // vehicles, the city, or post-processing at screen resolution.
      const clip = this.clipScratch.copy(cam.mainMatrix).multiply(this.sceneToMercator);
      const side = clip.determinant() > 0 ? THREE.BackSide : THREE.FrontSide;
      if (side !== this.side) { this.side = side; this.world.setMaterialSide(side); }
      this.sceneCamera.projectionMatrix.copy(clip);
      this.sceneCamera.projectionMatrixInverse.copy(clip).invert();
      this.warmGpu();
      return;
    }
    this.perfMonitor?.reportFrame(cpuStart);
    // the M map draws on demand: while its tiles are still coming (fetching, building or
    // waiting to go up to the GPU) keep frames coming, or they trickle in a couple a second
    if (mapView && this.world.busy()) this.triggerRepaint();
    const streamEnd = performance.now();
    worldTime.value = performance.now() / 1000;
    this.uniforms.uClock.value = worldTime.value;
    this.updateSeason();
    // tiles past the opaque fog are pure fog colour (= sky): skip them entirely.
    // Cap altitude fog growth — Manhattan skylines from height used to pull fog to 3–4 km
    // and fill the GPU with tower overdraw.
    const fogLift = Math.min(450, above * 0.35);
    // In flight the haze stands further off (up to ~3.3 km): the land came out of it in plain
    // layers close under the nose. The tiles load wider for it (WorldTiles: reachExtra).
    // (less far on a machine that cannot draw that much land at 30 frames a second: flightHaze)
    // (further or nearer by the quality setting: extraReach)
    // (a slow frame takes back high quality's extra metres with the same haze steps: reachNow)
    const reach = this.reachNow();
    let fogNear = 900 + fogLift + 760 * this.flightView * this.flightHaze + reach * 0.6;
    let fogFar = 1600 + fogLift * 1.15 + FLIGHT_HAZE_M * this.flightView * this.flightHaze + reach;
    // (a little nearer over a dense downtown, a little further over open land: densityReach)
    const dense = this.updateDensityReach(cpuStart, mapView, streamHeading, fogFar);
    fogNear += dense * 0.6;
    fogFar += dense;
    this.world.hazeFar = fogFar;
    // A longer view on High must not extend lock-on or gun range.
    this.sightFar = 1600 + fogLift * 1.15 + FLIGHT_HAZE_M * this.flightView + BASE_REACH;
    // A late worker or a slow network must not expose the end of the ground.
    // Pull haze in immediately, ease it back out once the base buffers arrive.
    // Leave gameplay sight range unchanged, and never fog out the aircraft.
    const hazeDt = Math.min(0.1, (cpuStart - this.edgeClock) / 1000);
    this.edgeClock = cpuStart;
    if (!mapView) {
      const far = this.hazeFar(hazeDt, fogFar);
      fogNear += (far - fogFar) * 0.6;
      fogFar = far;
    }
    // M-map / top-down: ground sits ~`above` metres from the camera. Chase fog
    // (≤2.1 km) then paints the whole city as solid sky — pink at dusk. Push the
    // haze past the ground so the map underfoot stays readable.
    if (mapView) {
      fogNear = above + 600;
      fogFar = above + 2200;
      this.sightFar = fogFar;
    }
    // the sky comes down to where the land ends in it (the map view looks down on the land and keeps the last)
    if (!mapView) {
      const look = cpuStart - this.edgeLandAt > 300;
      if (look) this.edgeLandAt = cpuStart;
      this.skyEdge.step(hazeDt, fogFar, look ? this.landAtEdge(fogFar) : null);
    }
    skyUniforms.uSkyDip.value = this.skyEdge.dip(cam.cameraAltitude());
    const haze = hazeShape(fogFar, this.skyEdge.land || 0, mapView ? fogNear : undefined);
    this.uniforms.uFogNear.value = haze.near;
    this.uniforms.uFogFar.value = haze.far;
    skyUniforms.uHaze.value.set(haze.lift, haze.most, haze.land, haze.even);
    // The camera sees to the end of the haze: from a car its far plane stood 2.3 km off, and where the
    // haze is further than that the land and its towers were cut off there in clear air.
    const plane = mapView ? 0 : Math.ceil((fogFar + HAZE.plane) / 100) * 100;
    if (plane !== this.hazePlane) {
      this.hazePlane = plane;
      cam.state.minFarMeters = Math.max(this.minFar, plane);
      cam.update();
    }
    if (screen) this.world.cullOutside(screen.west, screen.south, screen.east, screen.north);
    else this.world.cullBeyond(cam.state.center, fogFar + 80);

    const clip = this.clipScratch.copy(cam.mainMatrix).multiply(this.sceneToMercator);
    // The chain mirrors once (mercator y points south). Pick the face side once.
    const side = clip.determinant() > 0 ? THREE.BackSide : THREE.FrontSide;
    if (side !== this.side) { this.side = side; this.world.setMaterialSide(side); }
    this.sceneCamera.projectionMatrix.copy(clip);
    this.sceneCamera.projectionMatrixInverse.copy(clip).invert();
    this.world.updateFallen(performance.now(), clip, this.focusCar?.at ?? cam.state.center);

    const perMeter = mercatorPerMeter(this.origin.lat);
    const eye = cam.cameraMercator;
    this.uniforms.uCameraPos.value.set((eye.x - this.origin.x01) / perMeter, eye.z / perMeter, (eye.y - this.origin.y01) / perMeter);
    this.uniforms.uFlightDetail.value = flightDetail;
    this.uniforms.uPaneDetail.value = this.windowDetail(mapView);
    this.world.updateFloraDetail(this.uniforms.uCameraPos.value, Math.max(above, flightHeight), flightDetail);
    this.placeLamps();
    this.updateLighting(eye, perMeter);
    this.updateFlare();
    this.marks.place(perMeter, this.origin, !!this.focusCar);
    this.uniforms.uXray.value = this.focusCar ? 1 : 0;
    const nightLights = this.focusCar ? Math.min(1, (this.lighting?.night ?? 0) * 1.4) : 0;
    const playerLights = this.headlightsEnabled ? nightLights : 0;
    this.uniforms.uHeadOn.value = playerLights;
    this.uniforms.uHeadCount.value = 0;
    for (const layer of this.fused) layer.setHeadlights?.(nightLights, playerLights);
    if (this.focusCar) {
      const { at, altitude } = this.focusCar;
      this.uniforms.uCar.value.set((mercatorX01(at[0]) - this.origin.x01) / perMeter, altitude, (mercatorY01(at[1]) - this.origin.y01) / perMeter);
    }

    // Cull after positioning effects and the car, so a newly intersected batch
    // immediately gets the full shader. The overhead map keeps the entire screen.
    const buildingFar = mapView ? Infinity : hazeGone(haze);
    // Index changes happen during the main draw, outside warmGpu's budget.
    // Defer optional terrain trims only through the fastest part of a turn.
    const trimBytes = this.fastTurn ? 0 : inFlightView ? 512 * 1024 : Infinity;
    // The plain far facades serve a flight as well as a drive: from up there most houses are far.
    this.world.cullBuildings(clip, this.uniforms.uCameraPos.value, buildingFar, !mapView, sweeping, trimBytes);

    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const args = { defaultProjectionData: { mainMatrix: cam.mainMatrix.elements, fallbackMatrix: cam.mainMatrix.elements, tileMercatorCoords: [0, 0, 1, 1] }, shaderData: { variantName: 'mercator' } };
    const sceneEnd = performance.now();
    for (const layer of this.layers) {
      if (!layer.prerender) continue;
      try { layer.prerender(gl, args); }
      finally { this.renderer.resetState(); }
    }
    // scene layers update their state and placement first, then everything draws in one pass
    for (const layer of this.fused) {
      layer.render?.(gl, args);
      const lamps = playerLights > 0.02 && layer.focusLamps?.();
      if (lamps) this.placeHeadlights(lamps);
      layer.scene!.matrix.multiplyMatrices(this.mercatorToScene, layer.placement!);
      layer.scene!.matrixWorldNeedsUpdate = true;
    }
    this.placeGlows();
    this.renderer.autoClear = true;
    this.perfMonitor?.beginGpu();
    const layersEnd = performance.now();
    // each stage between its own marks; what falls between them is counted as the rest
    let warmEnd = layersEnd, matricesEnd = layersEnd, shadowEnd = layersEnd, drawStart = layersEnd, drawEnd = layersEnd, postStart = layersEnd, postEnd = layersEnd;
    try {
      this.warmGpu();
      warmEnd = performance.now();
      this.scene.updateMatrixWorld();
      this.postFx.setHaze(playerJetHaze.jets, this.sceneCamera.projectionMatrix, this.renderer.domElement.width / Math.max(1, this.renderer.domElement.height), performance.now() / 1000);
      matricesEnd = performance.now();
      this.updateShadow(above, mapView, flightDetail, perMeter);
      shadowEnd = performance.now();
      if (this.cover) {
        const at: LngLat = [lngFrom01(eye.x), latFrom01(eye.y)];
        // from high up a lawn is a colour, not blades
        const near = !mapView && !this.starting && above < 40;
        this.cover.update(this.renderer, near, this.world.revision, () => this.world.coverSurfaces(at[0], at[1], this.cover!.radius + 16));
      }
      if (this.trim) {
        const at: LngLat = [lngFrom01(eye.x), latFrom01(eye.y)], reach = this.trim.reach;
        this.trim.update(!mapView && !this.starting && above < reach, `${this.skinId} ${this.exaggeration} ${this.facadesReady}`,
          () => this.world.trimSites(at, reach, this.exaggeration, this.skinId));
      }
      drawStart = shadowEnd;
      this.postFx.begin(this.renderer, this.renderScale);
      this.renderer.render(this.scene, this.sceneCamera);
      // the water's rings and wakes bend what is under them
      if (placeRefractors()) this.postFx.refract(this.renderer, refractionScene, this.sceneCamera);
      drawEnd = performance.now();
      postStart = drawEnd;
      this.postFx.setView(this.sceneCamera.projectionMatrix, this.eyeOf(this.sceneCamera));
      this.postFx.finish(this.renderer, this.lighting?.night ?? 0);
      this.keepForMirror();
      postEnd = performance.now();
    } finally {
      this.perfMonitor?.endGpu();
    }
    this.drawOverlays(gl, args);
    const markersStart = performance.now();
    for (const marker of this.markers) this.placeMarker(marker);
    const markersEnd = performance.now();
    this.emit('render', {});
    const frameEnd = performance.now();
    const monitor = this.perfMonitor;
    if (monitor) {
      const stages = {
        'perf.stage.game': this.updateCpuMs,
        'perf.stage.stream': streamEnd - cpuStart,
        'perf.stage.scene': sceneEnd - streamEnd,
        'perf.stage.layers': layersEnd - sceneEnd,
        'perf.stage.warm': warmEnd - layersEnd,
        'perf.stage.shadows': shadowEnd - matricesEnd,
        'perf.stage.draw': (matricesEnd - warmEnd) + (drawEnd - drawStart),
        'perf.stage.post': postEnd - postStart,
        'perf.stage.markers': markersEnd - markersStart,
        'perf.stage.render': frameEnd - markersEnd,
      };
      // the GPU query's end, layers drawn on their own, the state reset
      const counted = frameEnd - cpuStart - (stages['perf.stage.stream'] + stages['perf.stage.scene'] + stages['perf.stage.layers'] + stages['perf.stage.warm']
        + stages['perf.stage.shadows'] + stages['perf.stage.draw'] + stages['perf.stage.post'] + stages['perf.stage.markers'] + stages['perf.stage.render']);
      monitor.reportStages({ ...stages, 'perf.stage.other': Math.max(0, counted) });
      monitor.reportScene({
        renderScale: this.renderScale,
        format: this.postFx.format,
        samples: this.postFx.samples,
        passes: this.postFx.passes,
        bloom: this.postFx.bloomActive,
      });
      monitor.reportCpu(frameEnd - cpuStart + this.updateCpuMs);
    }
    this.updateCpuMs = 0;
    this.ahead.add(gl, performance.now());
  }

  /**
   * The game leaves this animation frame out: the graphics card is frames behind. Its time goes
   * into the next one. A repaint waiting meanwhile goes behind the game's next frame: ahead of it,
   * it would take each place that comes free, and the game would stand still under a moving map.
   */
  leaveFrameOut() {
    if (!this.gpuBehind()) return false;
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.triggerRepaint();
    }
    return true;
  }

  /** The graphics card has as many frames waiting as it needs: another would only stand in the queue. */
  private gpuBehind() {
    if (this.starting || this.contextLost) return false;
    return this.ahead.full(this.renderer.getContext() as WebGL2RenderingContext, performance.now());
  }

  /** The graphics card is awake: it does the frames given since then (ms) as fast as they come. */
  gpuKeepsUp(since: number) {
    this.ahead.full(this.renderer.getContext() as WebGL2RenderingContext, performance.now());
    return this.ahead.keepsUp(since);
  }

  /** Only independent layers borrow the GL context after the scene draw. */
  private drawOverlays(gl: WebGL2RenderingContext, args: RenderArgs) {
    if (this.layers.length === this.fused.length) return;
    try {
      for (const layer of this.layers) {
        if (!this.fused.includes(layer)) layer.render?.(gl, args);
      }
    } finally {
      this.renderer.resetState();
    }
  }

  /** Next season: real → spring → summer → autumn → winter → real. */
  cycleSeason() {
    this.seasonMode = SEASON_MODES[(SEASON_MODES.indexOf(this.seasonMode) + 1) % SEASON_MODES.length];
    this.emit('seasonmode', { mode: this.seasonMode, season: this.season() });
    this.triggerRepaint();
    return this.seasonMode;
  }
  /** The season shown: chosen, or the real one at the place on screen. */
  season(): Season {
    if (this.seasonMode !== 'real') return this.seasonMode;
    const [lng, lat] = this.camera.state.center;
    return seasonAt(this.shownTime(lat, lng), lat);
  }
  /** Blend the trees toward the season over about a second. */
  private updateSeason() {
    const now = performance.now();
    const dt = this.seasonClock ? Math.min(0.1, (now - this.seasonClock) / 1000) : 1;
    this.seasonClock = now;
    if (now - this.seasonGoal.at > 1000 || this.seasonGoal.mode !== this.seasonMode) {
      this.seasonGoal = { index: SEASONS.indexOf(this.season()), at: now, mode: this.seasonMode };
    }
    const target = this.seasonGoal.index;
    const w = seasonWeights.value;
    const step = dt / 1.1;
    let moving = false;
    for (let i = 0; i < 4; i++) {
      const goal = i === target ? 1 : 0;
      const value = w.getComponent(i);
      const next = goal > value ? Math.min(goal, value + step) : Math.max(goal, value - step);
      if (next !== value) moving = true;
      w.setComponent(i, next);
    }
    // lying snow follows the place (its climate and how high it lies), same soft blend. Asked once a
    // ~10 km cell: a hill climbed in town must not turn the whole town white
    const [lng, lat] = this.camera.state.center;
    const cell = `${Math.round(lng * 10)}:${Math.round(lat * 10)}`;
    if (this.snowPlace?.cell !== cell) {
      const ground = this.groundAt([lng, lat], null);
      const goal = snowCoverAt(lat, lng, ground ?? 0);
      this.snowPlace = { cell: ground == null ? '' : cell, goal };
    }
    const snowGoal = this.snowPlace.goal;
    const snowNext = snowGoal > snowCover.value
      ? Math.min(snowGoal, snowCover.value + step)
      : Math.max(snowGoal, snowCover.value - step);
    if (snowNext !== snowCover.value) moving = true;
    snowCover.value = snowNext;
    if (moving) this.triggerRepaint();
  }
  /** the snow of the last ~10 km cell asked about */
  private snowPlace: { cell: string; goal: number } | null = null;
  /** the time zone of the last ~10 km cell asked about */
  private clockZone: { cell: string; timeZone: string } | null = null;

  /** The moment the sky shows where the car is (or the view centre), and that place's time zone. */
  localTime(): { at: Date; timeZone: string } {
    const [lng, lat] = this.focusCar?.at ?? this.camera.state.center;
    const cell = `${Math.round(lng * 10)}:${Math.round(lat * 10)}`;
    if (this.clockZone?.cell !== cell) this.clockZone = { cell, timeZone: placeZone(lat, lng) };
    return { at: this.clockTime(lat, lng), timeZone: this.clockZone.timeZone };
  }

  /** The moment the world is lit for: the place's real time unless T or ?time= says otherwise. */
  private shownTime(lat: number, lng: number) {
    if (this.timeRoll) {
      const k = (performance.now() - this.timeRoll.start) / TIME_ROLL_MS;
      if (k < 1) {
        const e = k * k * (3 - 2 * k);
        return new Date(this.timeRoll.from + (this.timeRoll.to - this.timeRoll.from) * e);
      }
      this.timeRoll = null;
    }
    if (this.modeDate) return this.modeDate;
    if (this.fixedClock) return placeMoment(new Date(), lat, lng, ...this.fixedClock);
    return new Date();
  }
  private sunClip = new THREE.Vector4();
  private sunSeen = new THREE.Vector3();
  private sunTint = new THREE.Color();
  /** The sun's lens flare: where the sun is in the picture. What hides it the last pass sees for itself (postFx). */
  private updateFlare() {
    const l = this.lighting;
    const sun = l && skyPlace(l.sunDir, skyUniforms.uSkyDip.value, this.sunSeen);
    const at = sun ? this.sunClip.set(sun.x, sun.y, sun.z, 0).applyMatrix4(this.sceneCamera.projectionMatrix) : null;
    const up = l ? THREE.MathUtils.smoothstep(l.sunPos.altitude, -0.01, 0.02) : 0;
    if (!l || !at || at.w <= 0 || up <= 0) { this.postFx.setSun(0, 0, 0, 0); return; }
    const x = 0.5 + 0.5 * at.x / at.w, y = 0.5 + 0.5 * at.y / at.w;
    const radius = SUN_RADIUS * 0.5 / Math.tan(this.camera.state.fov * Math.PI / 360);
    // it comes up as the sun moves in from the picture's edge, not all at once
    const inside = THREE.MathUtils.smoothstep(Math.min(x, y, 1 - x, 1 - y), -radius, 0.06);
    const low = 1 - l.day;
    this.sunTint.setRGB(1, 0.9 - 0.32 * low, 0.72 - 0.46 * low);
    this.postFx.setSun(x, y, radius, inside * up * (1 - 0.35 * low), this.sunTint);
  }

  /**
   * The sun's shadow map follows the car (or the middle of the view), a little ahead of it where
   * the camera looks. The shadows fade in with the sun over the horizon and out high above the
   * city (a texel of a map this size is too coarse from up there, and the shadows too small).
   */
  private updateShadow(above: number, mapView: boolean, flightDetail: number, perMeter: number) {
    if (!this.sunShadow.enabled) return;
    // as the sunlight on the streets does (see sunReach: no low sun lights what it cannot shadow)
    const strength = mapView || !this.lighting ? 0
      : sunReach(this.lighting.sunPos.altitude) * (1 - THREE.MathUtils.smoothstep(above, 220, 480)) * (1 - flightDetail);
    const focus = this.shadowFocus;
    if (this.focusCar) focus.copy(this.uniforms.uCar.value);
    else {
      const [lng, lat] = this.camera.state.center;
      focus.set((mercatorX01(lng) - this.origin.x01) / perMeter, this.camera.state.elevation, (mercatorY01(lat) - this.origin.y01) / perMeter);
    }
    const ahead = this.shadowAhead.subVectors(focus, this.uniforms.uCameraPos.value).setY(0);
    if (ahead.lengthSq() > 1) ahead.normalize(); else ahead.set(0, 0, 0);
    // the car's height over the ground: the higher, the further the shadows reach
    let height = 0;
    if (this.focusCar && strength >= 0.01) {
      const ground = this.groundAt(this.focusCar.at, null);
      if (ground != null) height = this.focusCar.altitude - ground;
    }
    // (both of the whole scene: a landmark's or a station canopy's shadow stopped with the sharp map)
    const wideDrawn = this.sunShadow.update(this.renderer, this.scene, focus, ahead, this.uniforms.uSun.value, strength, undefined, height);
    // the sharp one on the street only: from 25-60 m up its 90 m square is under the nose and
    // the wide map does.
    const near = strength * (1 - THREE.MathUtils.smoothstep(height, 25, 60));
    this.nearShadow.update(this.renderer, this.scene, focus, ahead, this.uniforms.uSun.value, near, undefined, 0, wideDrawn);
    // what moves, round where our own shadow falls (in flight, down the sun's rays from us)
    const sun = this.uniforms.uSun.value;
    const along = height > 0.5 ? this.movingShadow.shadowDistance(height, sun) : null;
    this.movingFocus.copy(focus);
    if (along != null) this.movingFocus.addScaledVector(sun, -along);
    const startMoving = this.perfMonitor ? performance.now() : 0;
    this.movingShadow.drawMoving(this.renderer, this.movingCasters, this.movingFocus, ahead, sun, strength, true);
    this.perfMonitor?.reportStages({ 'perf.stage.movingShadows': performance.now() - startMoving });
    this.movingCasters.clear();
  }

  // The chase target can be airborne or well uphill from the camera.
  private windowDetail(mapView: boolean) {
    if (mapView) return 0;
    const eye = this.camera.cameraMercator;
    const ground = this.relief ? this.world.groundAt(lngFrom01(eye.x), latFrom01(eye.y)) : 0;
    return ground == null ? 0 : 1 - THREE.MathUtils.smoothstep(this.camera.cameraAltitude() - ground, 15, 35);
  }

  /** Sun or moon light for this place and moment; recomputed twice a second. */
  private updateLighting(eye: THREE.Vector3, perMeter: number) {
    const now = performance.now();
    this.advanceHeldTime(now);
    // while the clock rolls to a new time of day or runs with T held: every frame, and keep drawing
    if (this.timeRoll || this.timeHold) this.triggerRepaint();
    if (!this.lighting || this.timeRoll || this.timeHold || now - this.lightClock > 500) {
      this.lightClock = now;
      const [lng, lat] = this.camera.state.center;
      const date = this.shownTime(lat, lng);
      const wasDark = this.isDark();
      this.lighting = computeLighting(date, lat, lng);
      const l = this.lighting;
      // from dusk on: by day there is nothing to see of it
      // (twice a second at most: with T held the light is worked out every frame)
      if (l.night > 0 && now - this.glowClock > 500) {
        this.glowClock = now;
        const at = this.focusCar?.at ?? this.camera.state.center;
        this.nightGlow = skyGlow(this.world.housesAround(at), this.cityGlow.at(at));
      }
      const dark = this.isDark();
      if (wasDark !== dark) this.emit('darknesschange', { dark });
      const u = this.uniforms;
      u.uSun.value.copy(l.dir);
      u.uSunColor.value.copy(l.sun);
      u.uAmbient.value.copy(l.ambient);
      u.uNight.value = l.night;
      // cloud shadows by day: none at night, full once the sun is 12° up; fewer under a clear sky
      u.uClouds.value = Math.min(1, Math.max(0, l.sunPos.altitude * 180 / Math.PI / 12)) * this.sky.clouds.shade;
      u.uFogColor.value.copy(l.sky);
      this.renderer.setClearColor(new THREE.Color().setRGB(l.sky.r, l.sky.g, l.sky.b, THREE.SRGBColorSpace));
      // colour grade by the time of day: warmer and punchier at sunset, cooler and brighter
      // at dawn, a little greyer at night
      this.grade = {
        saturate: 1.2 + 0.12 * l.warm - 0.18 * l.night,
        contrast: 1.06 + 0.05 * l.warm + 0.03 * l.night,
        sepia: 0.12 * l.warm,
        hue: -6 * l.cool,
        brightness: 1 + 0.03 * l.cool,
      };
      this.applyGrade();
    }
    const at: [number, number] = [lngFrom01(eye.x), latFrom01(eye.y)];
    const eyeScene = new THREE.Vector3((eye.x - this.origin.x01) / perMeter, eye.z / perMeter, (eye.y - this.origin.y01) / perMeter);
    this.sky.update({
      eye: eyeScene, unproject: this.sceneCamera.projectionMatrixInverse,
      rows: this.canvas.height * this.renderScale, seconds: this.uniforms.uClock.value,
      glow: this.nightGlow,
      renderer: this.renderer, at, cover: this.fixedClouds, shown: this.shownTime(at[1], at[0]).getTime(),
      reach: this.uniforms.uFogFar.value,
    }, this.lighting);
    this.layerLights.follow(this.fused, this.lighting);
  }

  private glowAt = new THREE.Vector3();
  private worldGlows = Math.min(MAX_GLOWS, JUDGMENT_DAY.fire.worldLights);
  /** Fires and blasts (the car layer's glow pool) onto the ground and walls, in scene metres. */
  private placeGlows() {
    const u = this.uniforms, frame = glowLights.frame;
    u.uGlowCount.value = 0;
    if (!frame || !this.fused.some((layer) => layer.scene === frame)) return;
    const picked = glowLights.pick(glowLights.eye, this.worldGlows);
    const gain = JUDGMENT_DAY.fire.worldGain;
    for (let i = 0; i < picked.length; i++) {
      const g = picked[i];
      this.glowAt.set(g.x, g.y, g.z).applyMatrix4(frame.matrix);
      u.uGlowPos.value[i].set(this.glowAt.x, this.glowAt.y, this.glowAt.z, g.range * 1.4);
      u.uGlowColor.value[i].set(g.r * gain, g.g * gain, g.b * gain);
    }
    u.uGlowCount.value = picked.length;
  }

  private readonly layerLights = new LayerLights();

  // WebGLSync objects and program handles are invalid across a GPU reset.
  // Three restores its own caches, but it doesn't know about our queues.
  private loseContext() {
    this.contextLost = true;
    this.ahead.forget();
    clearMirror();
    this.bootFence = null;
    this.gpu.loseContext();
    this.sky.clouds.forget();
    this.sunShadow.resetContext();
    this.nearShadow.resetContext();
    this.movingShadow.resetContext();
    this.emit('webglcontextlost', {});
  }

  private restoreContext() {
    this.contextLost = false;
    flatFromFirstVertex(this.renderer.getContext() as WebGL2RenderingContext);
    this.renderer.setClearColor(new THREE.Color(SKY));
    this.world.root.traverse(object => { if (object instanceof Forest) object.forget(); });
    if (this.starting) {
      // Re-upload previously completed tiles under the loader. Pending ones
      // already have their original layer mask saved and must stay queued once.
      this.world.root.traverse(object => {
        if (object instanceof THREE.Mesh && !(object instanceof Forest) && !this.gpu.has(object)) this.world.onMesh(object);
      });
      this.gpu.sortAgain();
    }
    this.emit('webglcontextrestored', {});
    this.triggerRepaint();
  }

  private updateBootReach() {
    const { width, height, center } = this.camera.state;
    const reach = bootReach(this.extraReach ?? 0, width || 1, height || 1, center?.[1]);
    this.world.bootFullRadius = reach.full;
    this.world.bootLiteRadius = reach.lite;
    this.world.bootMapRadius = reach.map;
  }

  // Hidden tabs may get no animation frames. Keep fetching and building
  // the spawn area without drawing, running gameplay or advancing the camera.
  private loadHiddenCity() {
    if (this.removed || !this.starting || !document.hidden) return;
    this.updateBootReach();
    this.world.update(this.camera.state.center, 0, true, undefined, false,
      this.focusCar?.at, undefined, 0, true);
    if (!this.world.bootHold || this.world.busy()) {
      this.backgroundTimer = setTimeout(() => this.loadHiddenCity(), 1000);
    }
  }

  // ---- input (intro screen navigation; disabled while driving) --------------
  private bindInput() {
    const listen = (target: EventTarget, type: string, fn: EventListener, options?: AddEventListenerOptions) => {
      target.addEventListener(type, fn, options);
      this.cleanups.push(() => target.removeEventListener(type, fn, options));
    };
    listen(document, 'visibilitychange', () => {
      clearTimeout(this.backgroundTimer);
      if (document.hidden) this.loadHiddenCity();
      else this.triggerRepaint();
    });
    this.loadHiddenCity();
    this.cleanups.push(() => clearTimeout(this.backgroundTimer));
    // Three's listeners run first, including its preventDefault() on loss.
    listen(this.canvas, 'webglcontextlost', () => this.loseContext());
    listen(this.canvas, 'webglcontextrestored', () => this.restoreContext());
    const map = this;
    bindPointer(this.canvas, {
      camera: this.camera,
      get interactive() { return map.interactive; },
      wheelZoom: () => this.pendingZoom?.zoom,
      unproject: point => this.unproject(point),
      jumpTo: view => this.jumpTo(view),
      clicked: event => this.emit('click', event),
    }, listen);
    listen(window, 'keydown', ((e: KeyboardEvent) => {
      if (e.code !== 'KeyT' || e.repeat) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      // Alt+T: the season (Ctrl+T is the browser's new tab, the page never gets it)
      if (e.altKey) {
        e.preventDefault();
        this.timeHold = this.timeTap = null;
        this.cycleSeason();
        return;
      }
      // the keys' own times: a frame that hangs between the taps (the first one starts the sky rolling) does not part them
      if (!e.shiftKey && this.timeTap && e.timeStamp - this.timeTap.up < TIME_DOUBLE_TAP_MS) {
        const { before } = this.timeTap;
        this.timeTap = null;
        this.timeHold = null;
        this.setTimeMode(this.nextTimePreset(before));
      } else {
        // a tap or a hold: told apart on release (timeKeyUp) or by the frame (advanceHeldTime); with Shift
        // a hold runs the clock back
        const [lng, lat] = this.camera.state.center;
        this.timeHold = { down: performance.now(), last: 0, before: { mode: this.timeMode, at: this.shownTime(lat, lng).getTime() }, back: e.shiftKey };
        this.timeTap = null;
        this.triggerRepaint();
      }
    }) as EventListener);
    listen(window, 'keyup', ((e: KeyboardEvent) => {
      if (e.code === 'KeyT') this.timeKeyUp(e.timeStamp);
    }) as EventListener);
    // the key's release is lost with the focus: the clock stops where it is
    listen(window, 'blur', () => { if (this.timeHold?.last) this.timeKeyUp(); else this.timeHold = null; });
  }

  remove(keepRenderer = false) {
    if (this.removed) return;
    const debug = globalThis as typeof globalThis & { __threeMap?: ThreeMap };
    if (debug.__threeMap === this) delete debug.__threeMap;
    if (this.bootFence) (this.renderer.getContext() as WebGL2RenderingContext).deleteSync(this.bootFence);
    this.gpu.dispose();
    this.removed = true;
    this.cityGlow.dispose();
    this.postFx.dispose();
    this.cover?.dispose();
    this.cover = null;
    this.trim?.dispose();
    this.trim = null;
    clearMirror();
    this.sunShadow.dispose();
    this.nearShadow.dispose();
    this.movingShadow.dispose();
    cancelAnimationFrame(this.frame);
    for (const fn of this.cleanups) fn();
    this.resizeObserver.disconnect();
    for (const layer of [...this.layers]) this.removeLayer(layer.id);
    for (const marker of [...this.markers]) marker.remove();
    this.world.dispose();
    this.sky.dispose();
    if (!keepRenderer) {
      this.renderer.dispose();
      this.canvas.remove();
    }
    this.markerLayer.remove();
    this.spawnMarkerLayer.remove();
  }
}
