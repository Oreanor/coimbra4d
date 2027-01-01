import * as THREE from 'three';
import type { LngLat } from '../mercator.ts';
import type { BaseUniforms } from './materials.ts';
import type { PostFx } from './postFx.ts';
import type { SunShadow } from './sunShadow.ts';
import { WarmBatch, WARM_BATCH_SIZE } from './WarmBatch.ts';
import type { WorldTiles } from './WorldTiles.ts';

/** One picture of drawPlain: where in the target it goes, how strong its white light is (1: paint as it is), and what points the camera for it. */
export type PlainView = { x: number; y: number; width: number; height: number; light: number; finish: Record<string, number | THREE.Color>; aim: () => void };

/**
 * The bytes warming a mesh sends up that are its own: its instances, and per-instance data;
 * for a plain mesh its whole geometry. Shared plant and prop shapes went up with the first.
 */
function ownBytes(mesh: THREE.Mesh) {
  if (!(mesh instanceof THREE.InstancedMesh)) {
    let bytes = mesh.geometry.index?.array.byteLength ?? 0;
    for (const attribute of Object.values(mesh.geometry.attributes)) bytes += attribute.array.byteLength;
    return bytes;
  }
  let bytes = mesh.instanceMatrix.array.byteLength + (mesh.instanceColor?.array.byteLength ?? 0);
  for (const attribute of Object.values(mesh.geometry.attributes) as THREE.BufferAttribute[]) {
    if ((attribute as THREE.InstancedBufferAttribute).isInstancedBufferAttribute) bytes += attribute.array.byteLength;
  }
  return bytes;
}

/** What the warm-up needs of the map it prepares. */
export interface WarmedMap {
  readonly renderer: THREE.WebGLRenderer;
  readonly uniforms: BaseUniforms;
  readonly world: WorldTiles;
  readonly contextLost: boolean;
  shadowTouched(object?: THREE.Object3D): void;
}

/** How much may go up now, and what of it first. */
export type WarmDemand = {
  /** nothing of the map is seen yet: larger batches */
  covered: boolean;
  /** a camera blend runs: nothing goes up */
  calm: boolean;
  /** the scene's lights are in: the façade's program may be linked ahead of the houses */
  linkFacade: boolean;
  burst: boolean;
  /** seen from above: the ground of every tile before any building */
  mapOrder: boolean;
  turning: boolean;
  busy: boolean;
  /** what is nearest here goes first … */
  focus: LngLat;
  /** … a building counting as so much further (m) than the ground */
  detailLate: number;
};

/**
 * What the graphics card is given before it is asked to draw it: programs linked in parallel, buffers and
 * textures sent in small slices. A mesh stays hidden (its layer mask is 0) until the card has it.
 */
export class GpuWarmup {
  private preparation: Generator<void, void> | null = null;
  private facadeLinked = false;
  // A slow program may hold its own variant, never the rest of the city.
  private variants = new WeakMap<THREE.Material | THREE.Material[], Map<number, {
    key: number | string; pending: { isReady: () => boolean }[];
  }>>();
  private queue: THREE.Mesh[] = [];
  /** when / at what length the warm queue was last put in order (see warmGpu) */
  private sortedAt = 0;
  private sortedLength = -1;
  private mapOrder = false;
  private layers = new WeakMap<THREE.Mesh, number>();
  private readonly warmBatch = new WarmBatch();
  private warmScene = new THREE.Scene();
  /**
   * Stand-ins for the scene's lights in the warm scene. A program's cache key holds the number of
   * lights of each kind, so a mesh warmed without them was linked a second time on its first real
   * frame: the facade shader took 7 s to link on D3D, twice.
   */
  private lights: THREE.Light[] = [];
  private lightsKey = '';
  private lightsAt = -Infinity;
  private target: THREE.WebGLRenderTarget | null = null;
  private fence: WebGLSync | null = null;
  private submitted: THREE.Mesh[] = [];
  private disposed = false;

  constructor(private readonly map: WarmedMap, private readonly scene: THREE.Scene, private readonly camera: THREE.Camera) {}
  private get renderer() { return this.map.renderer; }

  /** Hide a new mesh and line it up. */
  add(mesh: THREE.Mesh) {
    // An unprepared visible mesh bypassed the upload queue: the main render
    // uploaded every new tile anyway, outside warm's frame budget.
    this.layers.set(mesh, mesh.layers.mask);
    mesh.layers.mask = 0;
    this.queue.push(mesh);
  }
  has(mesh: THREE.Mesh) { return this.layers.has(mesh); }
  /** Put the queue in order anew at the next turn. */
  sortAgain() { this.sortedLength = -1; }
  endStartup() { this.preparation = null; }

  /** Sync objects and program handles are invalid across a GPU reset; what waited still does. */
  loseContext() {
    this.fence = null;
    this.submitted.length = 0;
    this.preparation = null;
    this.variants = new WeakMap();
    this.facadeLinked = false;
  }
  dispose() {
    if (this.fence) (this.renderer.getContext() as WebGL2RenderingContext).deleteSync(this.fence);
    this.queue.length = 0;
    this.submitted.length = 0;
    this.target?.dispose();
    this.disposed = true;
  }

  /**
   * Compile an object's shaders and send its textures to the GPU before it is first drawn: what
   * the loading screen can do for the cars and effects that only turn up later (a chase's first
   * patrol, the first wreck on fire). The object need not be in the scene; its materials must stay
   * alive (a disposed material lets three free the program it shares with the later ones).
   */
  async prepareObject(object: THREE.Object3D, signal?: AbortSignal): Promise<void> {
    while (this.map.contextLost && !this.disposed && !signal?.aborted) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    }
    if (this.disposed || signal?.aborted) return;
    const renderer = this.renderer;
    // Three replaces its property store on restoration. Never poll an old
    // program, even if the context came back between animation frames.
    const properties = renderer.properties;
    const current = () => !this.map.contextLost && properties === renderer.properties;
    const target = renderer.getRenderTarget();
    // asked for by the first frame that may draw it: for the traffic's first cars, 30 ms in one
    object.traverse((part) => {
      const { geometry } = part as THREE.Mesh;
      if (geometry?.getAttribute('position') && !geometry.boundingSphere) geometry.computeBoundingSphere();
    });
    let materials: Set<THREE.Material>;
    try {
      // the variant the scene draws with: into a render target (linear output)
      renderer.setRenderTarget(this.compileTarget());
      materials = renderer.compile(object, this.camera, this.scene) as Set<THREE.Material>;
    } catch (error) {
      if (signal) throw error;
      console.warn('Could not prepare shaders ahead', error);
      return;
    } finally {
      renderer.setRenderTarget(target);
    }
    const programs = new Set<{ isReady: () => boolean }>();
    const textures = new Set<THREE.Texture>();
    for (const material of materials) {
      const { currentProgram } = renderer.properties.get(material) as { currentProgram?: { isReady: () => boolean } };
      if (currentProgram) programs.add(currentProgram);
      const values = material instanceof THREE.ShaderMaterial
        ? Object.values(material.uniforms).map(uniform => uniform.value)
        : Object.values(material);
      for (const value of values) if (value instanceof THREE.Texture && value.image && !value.isRenderTargetTexture) textures.add(value);
    }
    while (current() && !this.disposed && !signal?.aborted && [...programs].some(p => !p.isReady())) {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    }
    // a 2048² car skin and its mipmaps a frame (a few ms on a laptop); the far and middle
    // models' small pictures several to a frame, else a fleet of them took a frame each
    let pixels = 0;
    for (const texture of textures) {
      if (this.disposed || signal?.aborted) return;
      if (!current()) break;
      const state = renderer.properties.get(texture) as { __version?: number };
      if (state.__version === texture.version) continue;
      const image = texture.image as { width?: number; height?: number };
      const size = (image.width ?? 2048) * (image.height ?? 2048);
      if (pixels && pixels + size > 2048 * 2048) {
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        if (this.disposed || signal?.aborted) return;
        if (!current()) break;
        pixels = 0;
      }
      renderer.initTexture(texture);
      pixels += size;
    }
    if (pixels) await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    if (!current()) return this.prepareObject(object, signal);
  }

  /**
   * A render target to compile against: three makes a linear-output variant of a shader for
   * any render target and an sRGB one for the canvas, and the scene only draws off screen.
   */
  private compileTarget() {
    return this.target ??= new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  }

  /**
   * The first draw of a skinned surface with many finishes, long before it is seen: its buffers and
   * shaders one finish at a time, a triangle each. Resolves to whether it was all drawn.
   */
  async prepareSkinnedDraw(surface: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.Material[]>) {
    const { geometry } = surface, { start, count } = geometry.drawRange;
    for (const finish of surface.material) {
      const proxy = new THREE.SkinnedMesh(geometry, finish);
      proxy.frustumCulled = false;
      proxy.bindMode = surface.bindMode;
      proxy.bind(surface.skeleton, surface.bindMatrix);
      await this.prepareObject(proxy);
      if (this.disposed || this.map.contextLost) return false;
      this.syncLights();
      const previous = this.renderer.getRenderTarget();
      try {
        this.renderer.setRenderTarget(this.compileTarget());
        geometry.setDrawRange(0, 3);
        this.warmScene.add(proxy);
        this.renderer.render(this.warmScene, this.camera);
      } finally {
        this.warmScene.remove(proxy);
        geometry.setDrawRange(start, count);
        this.renderer.setRenderTarget(previous);
      }
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    }
    return true;
  }

  /** compile() links programs but leaves geometry uploads for first use.
   * Submit the shared body and wheel buffers under the loading screen. `minVertices` 0: every
   * mesh, a draw of each being the driver's first sight of its shader with those buffers. */
  prepareTrafficBuffers(model: THREE.Object3D, minVertices = 1000) {
    if (this.disposed || this.map.contextLost) return;
    const meshes: THREE.Mesh[] = [];
    model.traverseVisible(child => {
      if (child instanceof THREE.Mesh && child.geometry.attributes.position?.count >= minVertices) meshes.push(child);
    });
    this.uploadMeshes(meshes);
  }

  /** Buffers and textures of meshes whose shaders are linked go to the GPU now, hidden or not: a triangle of each is drawn out of sight. */
  uploadMeshes(meshes: THREE.Mesh[]) {
    if (!meshes.length || this.disposed || this.map.contextLost) return;
    this.syncLights();
    const previous = this.renderer.getRenderTarget();
    try {
      this.renderer.setRenderTarget(this.compileTarget());
      for (let i = 0; i < meshes.length; i += WARM_BATCH_SIZE) {
        this.warmBatch.render(this.renderer, this.warmScene, this.camera, meshes, i, Math.min(i + WARM_BATCH_SIZE, meshes.length));
      }
    } finally {
      this.renderer.setRenderTarget(previous);
    }
  }

  /**
   * What an object is painted, without the sun, shade or haze on it, drawn into `target` a view at a
   * time. It is drawn by the very shaders the scene has for it (prepareObject first), under an even
   * white light, so nothing new is linked. `finish`: values for the materials' own uniforms, by name.
   */
  drawPlain(object: THREE.Object3D, target: THREE.WebGLRenderTarget, camera: THREE.Camera, views: readonly PlainView[]) {
    if (this.disposed || this.map.contextLost) return false;
    const renderer = this.renderer;
    this.syncLights(true);
    const lights = this.lights.map(light => ({ light, intensity: light.intensity, color: light.color.clone(),
      ground: (light as THREE.HemisphereLight).groundColor?.clone() }));
    let even: THREE.Light | undefined;
    for (const { light } of lights) {
      const sky = light as THREE.HemisphereLight;
      light.intensity = 0;
      if (!sky.isHemisphereLight) continue;
      even ??= sky;
      sky.color.setScalar(1);
      sky.groundColor.setScalar(1);
    }
    const uniforms = new Set<Record<string, THREE.IUniform>>();
    object.traverse(part => {
      if (!(part instanceof THREE.Mesh)) return;
      for (const material of Array.isArray(part.material) ? part.material : [part.material]) {
        const own = (renderer.properties.get(material) as { uniforms?: Record<string, THREE.IUniform> }).uniforms;
        if (own) uniforms.add(own);
      }
    });
    const changed = new Map<THREE.IUniform, unknown>();
    const { uCameraPos, uFogNear, uFogFar } = this.map.uniforms;
    const eye = uCameraPos.value.clone(), fog = [uFogNear.value, uFogFar.value];
    const parent = object.parent, bound = renderer.getRenderTarget(), autoClear = renderer.autoClear;
    try {
      this.warmScene.add(object);
      renderer.autoClear = false;
      uFogNear.value = 1e6;
      uFogFar.value = 2e6;
      for (const view of views) {
        for (const own of uniforms) for (const [name, value] of Object.entries(view.finish)) {
          if (!own[name]) continue;
          if (!changed.has(own[name])) changed.set(own[name], own[name].value);
          own[name].value = value;
        }
        view.aim();
        if (even) even.intensity = Math.PI * view.light;
        uCameraPos.value.copy(camera.position);
        target.viewport.set(view.x, view.y, view.width, view.height);
        target.scissor.copy(target.viewport);
        target.scissorTest = true;
        renderer.setRenderTarget(target);
        renderer.render(this.warmScene, camera);
      }
    } finally {
      this.warmScene.remove(object);
      parent?.add(object);
      for (const [uniform, value] of changed) uniform.value = value;
      for (const { light, intensity, color, ground } of lights) {
        light.intensity = intensity;
        light.color.copy(color);
        if (ground) (light as THREE.HemisphereLight).groundColor.copy(ground);
      }
      uCameraPos.value.copy(eye);
      [uFogNear.value, uFogFar.value] = fog;
      renderer.autoClear = autoClear;
      renderer.setRenderTarget(bound);
    }
    return true;
  }

  /** Empty the whole of `target`: no colour, nothing covered. */
  clearPlain(target: THREE.WebGLRenderTarget) {
    if (this.disposed || this.map.contextLost) return;
    const renderer = this.renderer, bound = renderer.getRenderTarget();
    const color = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
    target.viewport.set(0, 0, target.width, target.height);
    target.scissorTest = false;
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, false);
    renderer.setClearColor(color, alpha);
    renderer.setRenderTarget(bound);
  }

  /** The pixels of a half-float `target`, as they lie in it, once the graphics card has them. */
  async readPlain(target: THREE.WebGLRenderTarget) {
    const pixels = new Uint16Array(target.width * target.height * 4);
    await this.renderer.readRenderTargetPixelsAsync(target, 0, 0, target.width, target.height, pixels);
    return pixels;
  }

  /** Submit shader links, then poll on subsequent frames instead of blocking the first draw. */
  private linkPrograms(scene: THREE.Object3D) {
    const renderer = this.renderer;
    if (!renderer.extensions.has('KHR_parallel_shader_compile')) return [];
    try {
      this.syncLights(true);
      const materials = renderer.compile(scene, this.camera, this.warmScene);
      return [...materials].flatMap(material => {
        const { currentProgram } = renderer.properties.get(material) as { currentProgram?: { isReady: () => boolean } };
        return currentProgram ? [currentProgram] : [];
      });
    } catch (error) {
      console.warn('Could not prepare map shaders before drawing', error);
      return [];
    }
  }

  /**
   * Submit the shaders an object will draw with, linked in parallel against the scene's own
   * (off-screen) variant: a layer shows the object once these are ready, and the first draw
   * does not stall on a compile. None (no parallel linking): the first draw compiles them.
   */
  prepareShaders(object: THREE.Object3D) {
    const target = this.renderer.getRenderTarget();
    try {
      this.renderer.setRenderTarget(this.compileTarget());
      return this.linkPrograms(object);
    } finally {
      this.renderer.setRenderTarget(target);
    }
  }

  /** Meshes wait to go up, or the card is still taking the last ones. */
  get pending() { return this.queue.length > 0 || this.fence != null; }
  get backlog() { return this.queue.length; }

  /** The first frame's programs, textures, shadow maps and passes: a step a call, true once all are in. */
  startupReady(shadows: readonly SunShadow[], postFx: PostFx) {
    if (this.map.contextLost) return false;
    this.preparation ??= this.prepareStartup(shadows, postFx);
    return this.preparation.next().done === true;
  }

  private *prepareStartup(shadows: readonly SunShadow[], postFx: PostFx): Generator<void, void> {
    const renderer = this.renderer;
    const textures = new Set<THREE.Texture>();
    const programs = new Set<{ isReady: () => boolean }>();
    const target = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(this.compileTarget());
      for (const material of renderer.compile(this.scene, this.camera)) {
        const { currentProgram } = renderer.properties.get(material) as { currentProgram?: { isReady: () => boolean } };
        if (currentProgram) programs.add(currentProgram);
        const values = material instanceof THREE.ShaderMaterial
          ? Object.values(material.uniforms).map(uniform => uniform.value)
          : Object.values(material);
        for (const value of values) {
          if (value instanceof THREE.Texture && value.image && !value.isRenderTargetTexture) textures.add(value);
        }
      }
    } catch (error) {
      console.warn('Could not prepare the first map frame', error);
      return;
    } finally {
      renderer.setRenderTarget(target);
    }
    // the sun's shadow map and the shaders that draw into it
    try {
      for (const shadow of shadows) for (const program of shadow.prepare(renderer, this.map.world.root)) programs.add(program);
    } catch (error) {
      console.warn('Could not prepare the shadow map', error);
    }
    yield;
    // the off-screen frame and its passes, so the first frame shown does not make them
    try {
      postFx.prepare(renderer);
    } catch (error) {
      console.warn('Could not prepare the frame passes', error);
    }
    yield;
    // Linking does not upload textures. Spread the transfers over loader frames.
    for (const texture of textures) {
      const state = renderer.properties.get(texture) as { __version?: number };
      if (state.__version === texture.version) continue;
      renderer.initTexture(texture);
      yield;
    }
    while ([...programs].some(program => !program.isReady())) yield;
  }
  /** Not on the card yet: it waits, or was only just handed over. */
  warming(mesh: THREE.Mesh) {
    return this.layers.has(mesh) || this.submitted.includes(mesh);
  }

  /**
   * Give the warm scene a light of each kind the scene has (same shadow flags and layers), so a
   * warmed mesh links the program the scene draws it with. The scene is walked at most once a
   * second, and only while there is something to warm.
   */
  private syncLights(force = false) {
    const now = performance.now();
    if (!force && now - this.lightsAt < 1000) return;
    this.lightsAt = now;
    const found: THREE.Light[] = [];
    this.scene.traverseVisible((object) => {
      if ((object as THREE.Light).isLight) found.push(object as THREE.Light);
    });
    const key = found.map(light => `${light.type}:${light.castShadow ? 1 : 0}:${light.layers.mask}`).join(',');
    if (key === this.lightsKey) return;
    this.lightsKey = key;
    for (const light of this.lights) { this.warmScene.remove(light); light.dispose(); }
    this.lights = found.map((light) => {
      const copy = light.clone(false) as THREE.Light;
      copy.castShadow = light.castShadow;
      copy.layers.mask = light.layers.mask;
      this.warmScene.add(copy);
      return copy;
    });
  }

  /** Upload hidden geometry in small slices; a first camera turn must not upload a city. */
  warm({ covered, calm, linkFacade, burst, mapOrder, turning, busy, focus, detailLate }: WarmDemand) {
    const renderer = this.renderer;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    // The browser can invalidate the context before it dispatches the event.
    if (gl.isContextLost()) return;
    if (this.fence) {
      const status = gl.clientWaitSync(this.fence, 0, 0);
      if (status === gl.TIMEOUT_EXPIRED) return;
      gl.deleteSync(this.fence);
      this.fence = null;
      this.submitted.length = 0;
    }
    // The full facade is the slowest program. Submit both regular mesh variants
    // after the vehicle layer installs the scene lights and the camera sets the
    // material side. Submitting sooner links a second, unused unlit variant.
    // No draw or upload here. The real meshes still run the normal readiness check
    // below with their actual geometry, lights and material version.
    if (linkFacade && !this.facadeLinked) {
      this.facadeLinked = true;
      const probe = new THREE.Mesh(undefined, [this.map.world.farMat, this.map.world.distantMat]);
      this.prepareShaders(probe);
      probe.geometry.dispose();
    }
    if (calm || !this.queue.length) return;
    // A mesh is hidden until it is warmed, so the order is what the player sees first: the
    // ground, water and roads (negative render order) before buildings and plants, and the
    // tiles nearest the car (or where it is being taken) before far ones. First come first
    // served put the ground of the tile ahead behind thousands of plant batches of the tiles
    // already passed — it showed up 5-20 s late, the car drove into black.
    // Re-ordered at most four times a second (on every change of length it re-sorted
    // thousands of meshes each frame while a map's worth of tiles came in: a second's
    // freeze opening the map). New meshes wait at the end until then.
    const nowWarm = performance.now();
    // On the map from above every tile's ground, water and roads go before any building or
    // plant, and nearest the middle of the screen (the player may have panned away from the
    // car). With the chase order (a building counts as 400 m further) the ground of a tile at
    // the edge waited behind the ~130 building and plant meshes of each nearer tile: the
    // middle of the map stood finished while its edges were black for half a minute.
    if (mapOrder !== this.mapOrder) { this.mapOrder = mapOrder; this.sortedLength = -1; }
    // (and at once when the queue has doubled since: in a long fast flight it only grew)
    const overgrown = this.queue.length > 2 * Math.max(1000, this.sortedLength);
    // Keep draining the previous order during the snap; sorting thousands
    // of queued props can wait until the camera has caught up.
    if (!turning && (this.sortedLength < 0 || overgrown || (nowWarm - this.sortedAt > 250 && this.queue.length !== this.sortedLength))) {
      const groupRank = new Map<THREE.Object3D, number>();
      const keyed: { mesh: THREE.Mesh; rank: number }[] = [];
      for (const mesh of this.queue) {
        let group: THREE.Object3D | null = mesh;
        while (group?.parent && group.parent !== this.map.world.root) group = group.parent;
        // a tile let go: its meshes stayed queued to the end (and its whole data with them,
        // through their onBeforeRender), re-sorted four times a second and each a slot
        if (group?.parent !== this.map.world.root) { this.layers.delete(mesh); continue; }
        let d = groupRank.get(group);
        if (d === undefined) groupRank.set(group, d = Math.min(1e5, this.map.world.groupDistance(group, focus)));
        // what is hidden now (plants and props past their reach, a tile culled) after all that shows
        keyed.push({ mesh, rank: d + (mesh.renderOrder < 0 ? 0 : detailLate) + (mesh.visible && group.visible || group.userData.aside ? 0 : 5e4) });
      }
      keyed.sort((a, b) => a.rank - b.rank);
      this.queue = keyed.map((k) => k.mesh);
      this.sortedLength = this.queue.length;
      this.sortedAt = nowWarm;
    }
    // into a 1×1 target: the same (linear-output) shader variant as the scene, which draws
    // off screen too
    this.syncLights();
    const target = renderer.getRenderTarget();
    const warmTarget = this.compileTarget();
    // driving: several small uploads a frame (one a frame left a 10 000 mesh backlog)
    // (the open map stands still: twice the uploads a frame there, as for the tile installs)
    const deadline = performance.now() + (covered ? 9 : burst ? 4 : mapOrder ? 3 : turning ? 0.5 : 1.25);
    // slots: a big upload takes one, a small batch of plants or props a quarter (most of the
    // queue is those, and the draw call round them cost more than their bytes); the deadline
    // is what bounds the frame
    const limited = busy || turning;
    let remaining = covered ? 24 : burst ? 6 : mapOrder ? 10 : limited ? 1 : 6;
    // The driver can defer the cost of buffer uploads until the scene draw.
    // During travel, don't submit several multi-MiB chunks together.
    // A visible frame must not hand the driver several multi-MiB uploads: it pays
    // them on the scene draw, which was the hitch at the end of the fly-in.
    // The loader is covered, so it may move more per frame; the map, standing
    // still, a little more than a drive.
    const byteBudget = covered ? 12 * 1048576 : mapOrder ? 4 * 1048576 : limited ? 524288 : 2 * 1048576;
    let uploaded = 0;
    let consumed = 0;
    const deferred: THREE.Mesh[] = [];
    const checked = new Set<{ isReady: () => boolean }[]>();
    // Bound the look-ahead even with thousands of identical, still linking meshes.
    const limit = Math.min(64, this.queue.length);
    try {
      renderer.setRenderTarget(warmTarget);
      while (remaining > 0 && consumed < limit && performance.now() < deadline) {
        const queue = this.queue;
        // Unloaded tiles detach their group. Never resurrect their buffers.
        if (!queue[consumed].parent?.parent) { this.layers.delete(queue[consumed++]); continue; }
        let end = consumed;
        let waiting = false;
        while (end < limit && end - consumed < WARM_BATCH_SIZE && remaining > 0) {
          const source = queue[end];
          if (!source.parent?.parent) break;
          const bytes = ownBytes(source);
          const large = bytes > 256 * 1024;
          // A single oversized mesh must still be able to advance the queue.
          if ((large && end > consumed) || (uploaded && uploaded + bytes > byteBudget)) break;
          const variant = source instanceof THREE.InstancedMesh ? (source.instanceColor ? 2 : 1) : 0;
          const mat = source.material;
          let known = this.variants.get(mat);
          if (!known) this.variants.set(mat, known = new Map());
          const key = Array.isArray(mat) ? mat.map(m => m.uuid + '/' + m.version + '/' + m.side).join(',') : 3 * mat.version + mat.side;
          let state = known.get(variant);
          if (!state || state.key !== key) {
            const pending = this.linkPrograms(source);
            if (mat === this.map.world?.farMat || mat === this.map.world?.perBuildingMat) {
              // Buildings enter the queue with the full material. Prepare the other
              // program against the same geometry before the first distant draw.
              pending.push(...this.linkPrograms(new THREE.Mesh(source.geometry, this.map.world.distantMat)));
            }
            state = { key, pending };
            known.set(variant, state);
          }
          if (state.pending.length) {
            if (checked.has(state.pending) || !state.pending.every(program => program.isReady())) {
              checked.add(state.pending);
              waiting = true;
              break;
            }
            state.pending = [];
          }
          end++;
          uploaded += bytes;
          remaining -= large ? 1 : 0.25;
          if (large) break;
        }
        if (end === consumed && !waiting) break;
        if (end > consumed) this.warmBatch.render(renderer, this.warmScene, this.camera, queue, consumed, end);
        while (consumed < end) {
          const source = queue[consumed++];
          source.layers.mask = this.layers.get(source) ?? 1;
          this.layers.delete(source);
          if (source.castShadow) this.map.shadowTouched(source);
          this.submitted.push(source);
        }
        // No layer change or upload budget charged for a pending mesh.
        if (waiting) deferred.push(queue[consumed++]);
      }
    } finally {
      // Rotate blocked entries once, retaining their masks even after finishStartup.
      this.queue.splice(0, consumed);
      for (const mesh of deferred) this.queue.push(mesh);
      this.sortedLength -= consumed - deferred.length;
      renderer.setRenderTarget(target);
    }
    if (this.submitted.length) {
      this.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (this.fence) gl.flush(); // poll completion on a later frame
      else this.submitted.length = 0;
    }
  }

}
