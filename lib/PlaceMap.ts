import { pin, bindFixedTiles } from './viewer/fixedTiles.ts';
import { linkFirstFrame } from './viewer/firstFrame.ts';
import { Pace } from './viewer/Pace.ts';
export { Pace };
import { LandRanges } from './visibleRanges.ts';
import * as THREE from 'three';
import { ThreeMap, type ThreeMapOptions } from '../src/world3d/map/ThreeMap.ts';

import type { MapReader } from './maps/reader.ts';
import type { GraphicsLook } from '../src/game/graphicsQuality.ts';
import { wrapDegrees } from '../src/game/cameraTransition.ts';
import type { SkyView } from '../src/world3d/map/sky.ts';
import { computeLighting, type Lighting, type TimeMode } from '../src/world3d/map/lighting.ts';
import { setGroundDetailOrigin, type BaseUniforms } from '../src/world3d/map/materials.ts';
import type { SeasonMode } from '../src/world3d/seasons.ts';
import { lngFrom01, latFrom01, mercatorPerMeter, mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';
import { skyUniforms } from '../src/world3d/map/shaders/skyLight.ts';
import type { LngLat } from '../src/world3d/mercator.ts';

import { FarLand, OPEN_AIR, OPEN_SIGHT } from './FarLand.ts';
import type { Pose } from './Flight.ts';
import { PlantField, StillShade } from './PlantField.ts';
import { CloudSky } from './CloudSky.ts';
import { dryGrass, materialsIn, setPlain } from './dryGrass.ts';
import { blueOverhead, calmEvening } from './evening.ts';
import { momentOf, roll } from './summerClock.ts';
import { setNearPlane } from './nearPlane.ts';
import { dressGround } from './looks/ground.ts';
import { dressWater } from './looks/water.ts';
import { Meadow } from './looks/meadow.ts';
import { FILM, calmNight, glowIn } from './looks/night.ts';
import { naturalGrade } from './looks/surfaces.ts';
import type { Grade } from '../src/world3d/map/postFx.ts';
import { snapshotStars } from './looks/stars.ts';
import { YardLook } from './looks/yards.ts';
export { lookOf } from './looks/level.ts';
import { SIGHT, lookOf, by, type Level } from './looks/level.ts';

// The game's map with a land of its own instead of today's world: a small one, all of it there at once, and open to
// the horizon. Everything it needs is settled from here on the map it makes for itself: the engine's files know nothing of it, and
// the game is as it was. What it reaches into is named in `Inside`; tests/engine.test.ts says when the engine has renamed any of it.

export type PlaceOptions = Omit<ThreeMapOptions, 'dem' | 'sharedRenderer'> & {
  reader?: MapReader;
  /** `tiles` and `dem` {z}/{x}/{y} within `reach` m of `at`, the `plants` on them and the sheet of their `leaves`, and `far` the land from there to the horizon */
  place: { year: number; tiles: string; dem: string; plants: string; leaves: string; at: LngLat; reach: number; far: string; /** how high the river's plain lies there, m over the sea */ plain?: number };
  /** how rich the picture is */
  level?: Level;
  /** another map of the page: this one is made ready beside it, on the same graphics card's context and with the same shaders, and shows nothing until it is asked (`aside`) */
  beside?: PlaceMap;
};

/** What is used of the map's own workings. */
export type Inside = {
  scene: THREE.Scene;
  uniforms: BaseUniforms;
  sky: { update: (frame: SkyView, light: Lighting) => void; group: THREE.Group; clouds: { mesh: THREE.Object3D; update: () => void; shade: number; forget: () => void }; stars: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>; dome: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> };
  skyEdge: { step: (dt: number, far: number, land: number | null) => void };
  hazeFar: (dt: number, asked: number) => number;
  meshWarming: (mesh: THREE.Mesh) => boolean;
  warmGpu: (covered?: boolean) => void;
  nightGlow: number;
  cityGlow: { at: (at: LngLat) => number };
  origin: { x01: number; y01: number; lat: number };
  sceneCamera: THREE.Camera;
  keepForMirror: () => void;
  streamBurst: boolean;
  shadowTouched: () => void;
  updateShadow: (above: number) => void;
  gpuBehind: () => boolean;
  ahead: Ahead;
  frame: number;
  render: () => void;
  renderScale: number;
  postFx: { final: THREE.ShaderMaterial; finalSmooth: THREE.ShaderMaterial; quad: THREE.Mesh; scene: THREE.Scene; camera: THREE.Camera; target: THREE.WebGLRenderTarget | null; drawn: THREE.Vector2; setMultisample: (on: boolean) => void; finish: (renderer: THREE.WebGLRenderer, night: number, ...rest: unknown[]) => void };
  seasonMode: SeasonMode;
  shownTime: (lat: number, lng: number) => Date;
  timeRoll: object | null;
  lighting: Lighting | null;
  timeHold: object | null;
  setTimeMode: (mode: TimeMode) => TimeMode | 'held';
};
type Ahead = { sent: unknown[]; keepsUp: (since: number) => boolean; add: (gl: WebGL2RenderingContext, now: number) => void; full: (gl: WebGL2RenderingContext, now: number) => boolean; forget: () => void };
/** … and of the tiles'. */
export type InsideTiles = { request: (key: string, tile: unknown, lite?: boolean, past?: string) => void; receive: (worker: number, message: { data?: { lite?: boolean } }) => void; pending: { size: number }; load: number[]; workers: Worker[]; workerReady: boolean[]; startWorker: (index: number) => void; fetchBytes: (url: string, kind: 'vector' | 'dem', job: number) => Promise<ArrayBuffer | null>; template: string | null; speed: number; compactUntil: number; allHands: boolean; reachMore: number; densityMore: number; vegetation: { forests: (THREE.Object3D & { choose: () => void })[] }; tiles: Map<string, { surfaces: THREE.BufferGeometry[] }>; groundMat: THREE.ShaderMaterial; overlayMats: THREE.ShaderMaterial[]; waterMat: THREE.ShaderMaterial };

/** the card is waited for behind the plate no longer than this, ms */
const PATIENCE = 2500;

const none = () => {};
/** for a map whose pictures are nobody's to wait for (but it is not open before its first shadows are drawn: `since` is never till then) */
const NOT_WAITED: Ahead = { sent: [], keepsUp: (since) => since < Infinity, add: none, full: () => false, forget: none };

export class PlaceMap extends ThreeMap {
  /** why the far land or the plants did not come */
  farError: unknown = null;
  protected readonly plants: PlantField;
  private readonly far: FarLand;
  /** (they are the same in every year: maps beside one another have the same ones) */
  private readonly clouds: CloudSky;
  private readonly heaven: THREE.Mesh;
  /** maps there are on the page */
  private static alive = 0;
  private readonly meadow: Meadow;
  private readonly river: ReturnType<typeof dressWater>;
  private readonly looks: { dispose(): void }[];
  /** the ground of the town, once there is one (TownMap) */
  protected readonly yards = new YardLook();
  private readonly place: PlaceOptions['place'];
  private readonly shade: StillShade;
  private landing?: Pose;
  private pace: Pace;
  protected readonly level: Level;
  /** the camera as it was for the picture on the screen: what is hung over it (project) moves with it, not ahead of it */
  private readonly shown = new THREE.Matrix4();
  private shownSize = 0;
  private readonly spot = new THREE.Vector4();
  /** the near plane, m */
  private near = 0.75;

  protected readonly reader?: MapReader;
  constructor(options: PlaceOptions) {
    const { place, level = 'medium', beside, reader, ...rest } = options;
    super({ ...rest, sharedRenderer: beside?.renderer, center: rest.center ?? place.at, dem: place.dem, ownTiles: true,
      prebuiltTile: reader ? ({ z, x, y }) => reader.tile([z, x, y].join('/')) : undefined });
    this.place = place;
    this.reader = reader;
    setPlain(place.plain ?? 8.6);
    this.level = level;
    const inside = this as unknown as Inside, world = this.world, tiles = world as unknown as InsideTiles;
    PlaceMap.alive++;
    this.clouds = beside?.clouds ?? new CloudSky();
    this.clouds.users++;
    this.heaven = beside ? this.clouds.twin() : this.clouds.mesh;

    inside.cityGlow.at = () => 0;
    bindFixedTiles(world, tiles, place, this.receivedFiles,
      () => { this.loadedTiles++; this.triggerRepaint(); },
      error => { this.farError ??= error; this.triggerRepaint(); });

    // ---- the land beyond ----
    this.far = new FarLand(inside.uniforms, place.far, (error) => {
      if (!error && this.linking) this.prepareShaders(this.far.group);
      this.farError ??= error ?? null;
      this.triggerRepaint();
    });
    inside.scene.add(this.far.group);
    const origin = world.setOrigin.bind(world);

    // ---- its own plants in place of today's ----
    this.plants = new PlantField(inside.uniforms, place, this.renderer.extensions.has('WEBGL_multi_draw'), (error) => {
      if (!error && this.linking) this.prepareShaders(this.plants.group);
      this.farError ??= error ?? null;
      this.shade.touched();
      this.triggerRepaint();
    }, SIGHT[level]);
    inside.scene.add(this.plants.group);
    this.shade = new StillShade(inside.uniforms, level, (clip, closeness, camera) => { this.lit(clip, camera); return this.plants.cast(clip, closeness); });
    inside.shadowTouched = () => this.shade.touched();
    const sunny = inside.uniforms.uSun;
    // The flight ends at the eye, not at the landmark or the point the camera looks at.
    // Project once per destination, and again if ThreeMap moves the scene origin.
    const arrival = { center: new THREE.Vector3(), height: 0 };
    let projected: Pose | undefined, basis = inside.origin;
    const landingForShadows = () => {
      const to = this.landing;
      if (!to || this.isAside || inside.timeRoll) return;
      if (projected !== to || basis !== inside.origin) {
        const ground = this.groundAt(to.at, null);
        if (ground == null) return;
        basis = inside.origin;
        const scale = 1 / mercatorPerMeter(basis.lat);
        arrival.center.set((mercatorX01(to.at[0]) - basis.x01) * scale, ground, (mercatorY01(to.at[1]) - basis.y01) * scale);
        arrival.height = to.altitude - ground;
        projected = to;
      }
      return arrival;
    };
    let land = 0;
    inside.updateShadow = (above) => {
      if (!this.allIn) return; // (or they would be drawn anew for every tile that comes in)
      const eye = inside.uniforms.uCameraPos.value, { cameraMercator: at } = this.camera;
      land = this.groundAt([lngFrom01(at.x), latFrom01(at.y)], null) ?? land;
      // from very high up they are too small to see
      const strength = this.shadowSun().share * (1 - THREE.MathUtils.smoothstep(above, 900, 1500));
      this.shade.update(this.renderer, inside.scene, eye, land, sunny.value, strength, performance.now(), strength >= 0.01 ? landingForShadows() : undefined);
    };
    this.meadow = new Meadow(inside.uniforms, level, (lng, lat) => this.groundAt([lng, lat], null), this.yards);
    inside.scene.add(this.meadow.group);
    const onTile = world.onTile;
    world.onTile = key => {
      onTile(key);
      this.meadow.tileReady();
    };
    // (the engine has set its origin already, before there was anything here to follow it)
    const follow = (x01: number, y01: number, metres: number) => { this.far.setOrigin(x01, y01, metres); this.plants.setOrigin(x01, y01, metres); this.meadow.setOrigin(x01, y01, metres); this.shade.setOrigin(x01, y01, metres); };
    follow(inside.origin.x01, inside.origin.y01, 1 / mercatorPerMeter(inside.origin.lat));
    world.setOrigin = (x01, y01, metres) => { origin(x01, y01, metres); follow(x01, y01, metres); };
    const landView = new THREE.Frustum(), upload = world.onMesh;
    const split = this.renderer.extensions.has('WEBGL_multi_draw');
    world.onMesh = mesh => {
      upload(mesh);
      const { geometry, material, onBeforeRender, onAfterRender } = mesh;
      const cells = geometry.userData.selection?.cells;
      if (!cells) return;
      geometry.userData.selection = undefined;
      if (material !== tiles.groundMat && !tiles.overlayMats.includes(material as THREE.ShaderMaterial)) return;
      const land = new LandRanges(cells, geometry.index!.array.BYTES_PER_ELEMENT);
      let active: ReturnType<LandRanges['choose']> | undefined;
      mesh.onBeforeRender = function (renderer, scene, camera, drawn, mat, group) {
        onBeforeRender.call(this, renderer, scene, camera, drawn, mat, group);
        if (scene !== inside.scene || camera !== inside.sceneCamera || drawn !== geometry || mat !== material || !geometry.drawRange.count) return;
        active = land.choose(landView, mesh.matrixWorld, inside.uniforms.uExag.value);
        active.begin(geometry, split);
      };
      mesh.onAfterRender = function (...args) {
        if (active) {
          geometry.setDrawRange(0, Infinity);
          if (split) active.finish(args[0]);
          active = undefined;
        }
        onAfterRender.apply(this, args);
      };
    };
    const cullBuildings = world.cullBuildings.bind(world);
    world.cullBuildings = (clip, eye, ...rest) => {
      // (today's trees: not drawn, nor gone through one by one for what of them is in view)
      for (const forest of tiles.vegetation.forests) { forest.visible = false; forest.choose = none; }
      landView.setFromProjectionMatrix(clip);
      cullBuildings(clip, eye, ...rest);
      this.plants.choose(clip, eye);
      this.meadow.choose(clip, eye);
    };

    // ---- high summer, and an hour that is set ----
    dryGrass(materialsIn(tiles));
    // Opaque NormalBlending already disables GL blending. Make it explicit so
    // Three omits the unused OPAQUE define and reuses the overlay program.
    // The overlay itself keeps its custom edge blending.
    tiles.groundMat.blending = THREE.NoBlending;
    const landLook = dressGround(tiles.groundMat, inside.uniforms, level, this.yards, !!beside, tiles.overlayMats, place.year);
    this.river = dressWater(tiles.waterMat, inside.uniforms, level, !!beside);
    this.looks = [landLook, this.yards, this.river];
    pin(inside, 'seasonMode', 'summer');
    inside.shownTime = () => momentOf(this.hourNow(), place.at[0], place.year);
    // (the engine has a T of its own, for its presets, and hears it first)
    pin(inside, 'timeHold', null);
    inside.setTimeMode = (mode) => mode;
    const glow = glowIn(place.year);
    let light = inside.lighting;
    Object.defineProperty(inside, 'lighting', { configurable: true, get: () => light, set: (it: Lighting | null) => { light = it && calmNight(calmEvening(it), glow); } });
    const fx = inside.postFx as Inside['postFx'] & { setGrade(g: Grade): void };
    const setGrade = fx.setGrade.bind(fx);
    fx.setGrade = grade => setGrade(naturalGrade(grade));
    const finish = inside.postFx.finish.bind(inside.postFx);
    inside.postFx.finish = (renderer, night, ...rest) => {
      if (this.out === 'page') finish(renderer, night * FILM, ...rest);
      else if (this.out !== 'nowhere') finish(renderer, night * FILM, 0, this.out);
    };

    // ---- the clear air of open country ----
    pin(inside.uniforms.uFogNear, 'value', OPEN_AIR.near);
    pin(inside.uniforms.uFogFar, 'value', OPEN_AIR.far);
    const haze = skyUniforms.uHaze.value.set(OPEN_AIR.lift, OPEN_AIR.most, OPEN_AIR.land, OPEN_AIR.even);
    haze.set = () => haze; // (given back in remove: the sky's shaders are shared by all maps of a page)
    inside.hazeFar = (_dt, asked) => asked;
    const step = inside.skyEdge.step.bind(inside.skyEdge);
    inside.skyEdge.step = (dt) => step(dt, OPEN_SIGHT, 0);
    pin(this.camera.state, 'minFarMeters', OPEN_SIGHT);
    const sky = inside.sky.update.bind(inside.sky);
    const stars = snapshotStars(inside.sky.stars, inside.sky.dome.material);
    // clouds that stand still, in place of the game's (which drift, and throw drifting shadows)
    pin(inside.sky.clouds.mesh, 'visible', false);
    pin(inside.sky.clouds, 'shade', 0);
    inside.sky.clouds.update = () => {};
    const forget = inside.sky.clouds.forget.bind(inside.sky.clouds);
    inside.sky.clouds.forget = () => { forget(); this.clouds.forget(); };
    inside.sky.group.add(this.heaven);
    inside.sky.update = (frame, light) => {
      const reach = OPEN_SIGHT * 0.98;
      sky({ ...frame, reach }, light);
      if (inside.sky.stars.visible) stars(inside.shownTime(frame.at[1], frame.at[0]), frame.at);
      blueOverhead(skyUniforms.uSkyZenith.value, light);
      if (this.isAside && !this.leads) this.clouds.seenFrom(frame.eye);
      else {
        // Only the map lighting the shared sky prepares the selected hour during the roll.
        if (inside.timeRoll && !this.hourLight && this.from !== this.hour) {
          const [lng, lat] = this.camera.state.center;
          this.hourLight = computeLighting(momentOf(this.hour, place.at[0], place.year), lat, lng);
        }
        this.clouds.update(frame.renderer, frame.eye, reach, light, this.pace.calm, inside.timeRoll ? this.hourLight : undefined, this.camera.state.bearing);
      }
      this.heaven.visible = this.clouds.ready;
      // (the engine draws less often while nothing moves)
      if (this.clouds.busy) this.triggerRepaint();
    };
    pin(inside, 'nightGlow', glow);
    // (the stars are first drawn at nightfall: their shader is made ready now, or the evening would stop for it)
    void this.prepareObject(inside.sky.stars);

    // ---- the camera's near plane ----
    const camera = this.camera, turn = camera.update.bind(camera);
    camera.update = () => { turn(); if (this.near) setNearPlane(camera, this.near); };

    // ---- pictures at an even pace ----
    this.pace = this.ownPace();
    inside.renderScale = this.pace.scale;
    const behind = inside.gpuBehind.bind(this);
    inside.gpuBehind = () => {
      if (this.linking?.()) return true;
      this.linking = null;
      return behind() || !this.pace.due(tick());
    };
    this.on('render', () => {
      if (this.allIn && !this.crewGone) this.letCrewGo();
      this.pictures++;
      this.pace.drawn(tick());
      this.shown.copy(camera.viewProj); this.shownSize = camera.worldSize;
    });
    this.on('webglcontextlost', () => this.shade.forget());
    this.on('resize', () => { if (this.most) this.fitPoints(); });
    if (beside) this.setAside();
  }

  private linking: (() => boolean) | null = null;
  // ---- two maps on one canvas ----

  /** where its pictures go: on the page, into a picture of its own, or, while it is only made ready, nowhere */
  private out: 'page' | 'nowhere' | THREE.WebGLRenderTarget = 'page';
  /** it draws nothing of itself, only what it is asked for (drawAside) … */
  private isAside = false;
  /** … and is the one of two that sees to what both have */
  leads = false;
  private own: Ahead | null = null;

  /** From now on it draws only when it is asked to, and never on the page. */
  setAside() {
    const inside = this as unknown as Inside;
    this.landing = undefined;
    if (inside.frame > 0) cancelAnimationFrame(inside.frame);
    this.isAside = true; this.out = 'nowhere';
    inside.frame = -1; // (it holds its next picture to be asked for already)
    if (inside.ahead !== NOT_WAITED) { this.own = inside.ahead; inside.ahead = NOT_WAITED; }
    this.shade.unseen = !this.leads;
  }
  /** It has the page for itself, at the pace of the one that had it before. */
  takePage(before?: PlaceMap) {
    const inside = this as unknown as Inside;
    this.isAside = false; this.out = 'page'; this.shade.unseen = false;
    inside.frame = 0;
    inside.ahead = before?.own ?? this.own ?? inside.ahead;
    if (before) { this.pace = before.pace; if (before.own) before.own = NOT_WAITED; }
    inside.renderScale = this.pace.scale;
    this.asBefore();
    this.triggerRepaint();
  }
  private ownPace() { return new Pace(by(this.level, 0.6, 0.72, 1)); }
  /** It has been shown, or is ready to be, and waits beside the one that is: it leads no more, and its small pictures are not counted as the other's. */
  putAway() { this.leads = false; this.setAside(); this.pace = this.ownPace(); }
  /**
   * What all the maps of a page have but one of between them is this one's again: where the ground's pattern lies, and the picture its water
   * reflects. Another map that is made, drawn or taken away beside it leaves its own there.
   */
  asBefore() {
    const inside = this as unknown as Inside, { x01, y01, lat } = inside.origin;
    setGroundDetailOrigin(x01, y01, 1 / mercatorPerMeter(lat));
    inside.keepForMirror();
  }
  /** Its tiles come a step nearer, without a picture. */
  bringIn() {
    this.world.update(this.camera.state.center, 0, true, undefined, false, undefined, undefined, 0, false, false);
    // Keep the fence. Only the initial, fully covered map gets a larger batch.
    if (this.startupUploadsPending()) (this as unknown as Inside).warmGpu(!this.isAside && !this.allIn);
  }
  /** One picture from here, at once, into `to` (null: only for the card to have seen it all once, and very small). */
  drawAside(view: Parameters<ThreeMap['jumpTo']>[0], to: THREE.WebGLRenderTarget | null, scale: number) {
    const inside = this as unknown as Inside;
    super.jumpTo(view);
    this.out = to ?? 'nowhere';
    inside.renderScale = scale;
    this.asBefore();
    inside.render();
    this.out = 'nowhere';
  }
  /** All the shaders its pictures may ask for, of what is out of view as well, and those they end with when they go into `to` and not on the page; true when they are made. */
  shadersInto(to: THREE.WebGLRenderTarget) {
    const { renderer } = this;
    const { postFx, scene, sceneCamera } = this as unknown as Inside, material = this.level === 'high' ? postFx.final : postFx.finalSmooth;
    // The renderer is shared. Only wait for the programs used by these passes,
    // not every program of every year still held by the renderer.
    type Program = { isReady(): boolean };
    const programs = new Set<Program>();
    let properties = renderer.properties;
    const include = (materials: Set<THREE.Material>) => {
      for (const mat of materials) {
        const { currentProgram } = properties.get(mat) as { currentProgram?: Program };
        if (currentProgram) programs.add(currentProgram);
      }
    };
    const compile = () => {
      const before = postFx.quad.material, bound = renderer.getRenderTarget();
      properties = renderer.properties;
      programs.clear();
      try {
        renderer.setRenderTarget(postFx.target);
        include(renderer.compile(scene, sceneCamera));
        include(this.meadow.compile(renderer));
        postFx.quad.material = material;
        renderer.setRenderTarget(to);
        include(renderer.compile(postFx.scene, postFx.camera));
      } finally {
        postFx.quad.material = before;
        renderer.setRenderTarget(bound);
      }
    };
    compile();
    return () => {
      if (properties !== renderer.properties) compile();
      for (const program of programs) if (program.isReady()) programs.delete(program);
      return !programs.size;
    };
  }
  /** Its eye goes there, and nothing is drawn. */
  look(view: Parameters<ThreeMap['jumpTo']>[0]) { super.jumpTo(view); }
  /** Whether the next picture's turn has come, for a map that is aside but keeps the pace: asked once a tick. */
  turnFor(view: Parameters<ThreeMap['jumpTo']>[0]) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext, own = this.own!, now = tick();
    super.jumpTo(view);
    const behind = own.full(gl, performance.now()), { center: [lng, lat], zoom, pitch, bearing } = this.camera.state;
    this.pace.tick(now, own.sent.length, [lng, lat, zoom, pitch, bearing]);
    return !behind && this.pace.due(now);
  }
  /** The picture is given to the card. */
  given() { this.own!.add(this.renderer.getContext() as WebGL2RenderingContext, performance.now()); this.pace.drawn(tick()); }
  /** the share of each side's points the card can draw */
  get sharpness() { return this.pace.scale; }
  get atRest() { return this.pace.calm; }
  /** no more than every other tick is wanted of it: there is work to be done between its pictures */
  set sparing(on: boolean) { this.pace.sparing = on; }
  /** pictures drawn so far */
  pictures = 0;
  get gl() { return this.renderer; }

  private most: GraphicsLook | null = null;
  /** `look`: the richest the engine has; the level takes of it what the machine can draw (lookOf). */
  override applyLook(look: GraphicsLook) {
    const first = !this.most && !this.isAside;
    this.most = look;
    const { width, height } = this.viewSize(), fit = lookOf(this.level, look, width, height);
    super.applyLook(fit);
    // (the engine sets it by the frame in the game alone)
    (this as unknown as Inside).postFx.setMultisample(fit.multisample);
    // The look sets SCREEN_MIRROR. The meadow copies these defines on first use.
    const inside = this as unknown as Inside;
    if (first && this.renderer.extensions.has('KHR_parallel_shader_compile'))
      this.linking = linkFirstFrame(this, this.world as unknown as InsideTiles, inside, this.clouds, this.meadow, this.river, this.heaven, this.level);
  }
  private fitPoints() { const { width, height } = this.viewSize(); this.setPixelRatio(lookOf(this.level, this.most!, width, height).pixelRatio); }

  /**
   * The camera's new place, and the picture from it at once, if its turn has come: asked for only here, it was drawn with the next
   * tick of the screen, which found the one before still waiting. So every other tick was lost, and the names over the places ran ahead of the land.
   */
  override jumpTo(options: Parameters<ThreeMap['jumpTo']>[0], landing?: Pose) {
    this.landing = landing;
    // Keep animation, pending uploads and Pace ticking when the pose is unchanged.
    // The camera controller sends a complete pose on every animation frame.
    const state = this.camera.state, center = options.center;
    if (!Array.isArray(center) || center[0] !== state.center[0] || center[1] !== state.center[1] ||
        options.zoom !== state.zoom || options.pitch !== state.pitch || options.elevation !== state.elevation ||
        options.bearing == null || wrapDegrees(options.bearing) !== state.bearing) super.jumpTo(options);
    if (!this.pace || this.removedNow || this.isAside) return this;
    const inside = this as unknown as Inside, { center: [lng, lat], zoom, pitch, bearing } = this.camera.state, behind = inside.gpuBehind(); // (this asks the card what it has done)
    if (this.opened && this.pace.tick(tick(), inside.ahead.sent.length, [lng, lat, zoom, pitch, bearing])) inside.renderScale = this.pace.scale;
    if (behind) return this;
    if (inside.frame) { cancelAnimationFrame(inside.frame); inside.frame = 0; }
    // The loading plate covers expensive scene draws. Drain uploads in
    // between, still rendering regularly for sky, culling and shadow updates.
    if (!this.allIn && this.pictures && this.startupUploadsPending() && performance.now() - this.lastPicture < 125) {
      this.bringIn();
      return this;
    }
    this.lastPicture = performance.now();
    inside.render();
    return this;
  }
  private lastPicture = -Infinity;
  private removedNow = false;
  /** what is still on its way to a year that is dropped is not wanted any more */
  protected readonly leaving = new AbortController();

  /** What throws shadows has changed, but only within `boxes` of the scene; an eye that flies may go `patience` metres before they are right. */
  protected rebuilt(boxes: readonly THREE.Box3[], patience = 0) { this.shade.touched(boxes, patience); }
  /** A piece of the shadows is about to be drawn by `camera`: what `clip` holds. */
  protected lit(_clip: THREE.Matrix4, _camera: THREE.Camera) {}

  /** Where on the page a place is in the picture that is on the screen. */
  override project(p: Parameters<ThreeMap['project']>[0], height?: number) {
    if (height == null || !this.shownSize || !Array.isArray(p)) return super.project(p, height);
    const v = this.spot.set(mercatorX01(p[0]) * this.shownSize, mercatorY01(p[1]) * this.shownSize, height, 1).applyMatrix4(this.shown), { width, height: rows } = this.viewSize();
    return v.w <= 0 ? { x: NaN, y: NaN } : { x: (v.x / v.w + 1) * 0.5 * width, y: (1 - v.y / v.w) * 0.5 * rows };
  }

  /** all of the land has come in; and the first shadows on it are drawn, at this time; and the card has got through its first pictures of it all, which take it several times as long */
  private allIn = false;
  private readonly receivedFiles = new Set<string>();
  private loadedTiles = 0;
  get loadSteps() { return this.receivedFiles.size + this.loadedTiles; }
  get building() {
    const tiles = this.world as unknown as InsideTiles;
    return tiles.pending.size > 0 || tiles.load.some(Boolean);
  }
  private shadedAt = Infinity;
  private opened = false;
  get usable() { return this.opened; }
  /** The shadows are those of where the eye is now. */
  protected get shaded() { return this.shade.settled; }
  /** How much of it all is in, 0..1: the near tiles (the small things by the eye come as it goes), the land beyond, and at the end the shadows. */
  placeShare() {
    if (this.opened) { this.letCrewGo(); return 1; }
    const inside = this as unknown as Inside, tiles = this.world.loadShare(this.place.at, this.place.reach, 0, (mesh) => inside.meshWarming(mesh));
    const ready = [this.far, this.plants, this.clouds, this.meadow].filter((it) => it.ready).length;
    this.allIn ||= tiles >= 1 && ready === 4;
    if (this.allIn) this.letCrewGo();
    if (this.allIn && this.shade.ready) this.shadedAt = Math.min(this.shadedAt, performance.now());
    this.opened ||= performance.now() - this.shadedAt > PATIENCE || inside.ahead.keepsUp(this.shadedAt);
    return this.opened ? 1 : Math.min(0.99, (tiles * 7 + ready) / 11);
  }

  /**
   * The tiles are always the same ones: when they are built, the engine's workers have nothing more to do, and hold half a gigabyte of what they
   * built them from. So they go. (Should the card lose everything, it is given again what the page holds: nothing is built anew.)
   */
  private letCrewGo() {
    const tiles = this.world as unknown as InsideTiles;
    if (this.crewGone || tiles.pending.size || tiles.load.some(Boolean)) return;
    this.crewGone = true;
    tiles.workers.forEach((worker, i) => { tiles.workerReady[i] = false; worker?.terminate(); });
  }
  private crewGone = false;

  /** Where one stands at a place, m over the sea: the land, or the water over it. */
  floorAt(at: LngLat, _from: number | null): number | null {
    const land = this.groundAt(at, null), water = this.waterLevelAt(at);
    return land == null && water == null ? null : Math.max(land ?? -Infinity, water ?? -Infinity);
  }

  /** The near plane, m: further off for an eye high over open land, for the depth of what is far. */
  setNear(metres: number) { this.near = metres; }

  private hour = 12;
  private from = 12;
  private since = -Infinity;
  private hourLight?: Lighting;
  /** The hour by the sun, 0 … 24; the light goes over to it in a moment, the short way round the day. */
  setHour(hour: number, atOnce = false) {
    this.from = atOnce ? hour : this.hourNow();
    this.hour = hour;
    this.hourLight = undefined;
    this.since = performance.now();
    this.clouds.foresee(computeLighting(momentOf((hour + 1) % 24, this.place.at[0], this.place.year), this.place.at[1], this.place.at[0]));
    (this as unknown as Inside).timeRoll = {}; // (the engine then works the light out every frame)
    this.triggerRepaint();
  }
  protected hourNow() {
    const k = (performance.now() - this.since) / 1400;
    if (k >= 1 || this.from === this.hour) { (this as unknown as Inside).timeRoll = null; return this.hour; }
    return roll(this.from, this.hour, k);
  }

  /** Let go of a few of its tiles, before it is removed for good: all of them at once was one long frame. True when none is left. */
  thin(few: number) {
    return this.world.releaseTiles(few);
  }
  stopLoading() {
    if (this.leaving.signal.aborted) return;
    this.leaving.abort();
    this.far.stopLoading();
    this.plants.stopLoading();
    this.world.stopLoading();
    this.reader?.close();
  }
  /** Keep the renderer when another map goes on drawing on its canvas. */
  override remove(stays = false) {
    if (this.removedNow) return;
    this.removedNow = true;
    this.stopLoading();
    Pace.usual = this.pace.moving;
    if (!--PlaceMap.alive) delete (skyUniforms.uHaze.value as { set?: unknown }).set;
    this.shade.dispose((this as unknown as Inside).scene);
    this.far.dispose();
    this.plants.dispose();
    this.meadow.dispose();
    for (const look of this.looks) look.dispose();
    this.heaven.removeFromParent();
    if (!--this.clouds.users) this.clouds.dispose();
    super.remove(stays);
  }
}

// ---- the pace ---------------------------------------------------------------------------------------------------------------------

/** the time of the screen's present tick, ms: the same for all that is done in it */
const tick = () => Number(document.timeline.currentTime ?? performance.now());
