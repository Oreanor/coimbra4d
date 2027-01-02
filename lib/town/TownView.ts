import { VisibleRanges } from '../visibleRanges.ts';
import { electricIn } from '../../cities/coimbra/night.ts';
import { legacyId } from '#city-defaults';
import * as THREE from 'three';
import type { LngLat } from '../../src/world3d/mercator.ts';
import type { Detail } from '../../src/world3d/landmarks/parts.ts';
import type { SimpleLitUniforms } from '../../src/world3d/map/simpleLit.ts';
import { SHADOW_LAYER } from '../../src/world3d/map/sunShadow.ts';
import { WARM_BATCH_SIZE } from '../../src/world3d/map/WarmBatch.ts';
import { EPOCHS, SIDE as AGE_SIDE, ageMap } from './ages.ts';
import type { HouseLayer } from './trust.ts';
import { SIGHT, type Level } from '../looks/level.ts';
import type { Ground, Town as TownData } from './city.ts';
import { townAt } from './coordinates.ts';
import type { Crew, Hand } from './crew.ts';
import type { MapReader } from '../maps/reader.ts';
import { blockOf, geometryBytes } from '../maps/format.ts';
import { fountainGeometry, fountainMaterial } from './fountainWater.ts';
import type { Flow } from './flow.ts';
import type { Lamp } from './lampFixtures.ts';
import { streetLights } from './streetLights.ts';
import { streetFloor } from './streetGrade.ts';
import { paintBox } from './paint.ts';
import type { Relief } from './relief.ts';
import type { Builder } from './squares.ts';
import { PART, SIDE, keyOf, plotsOf, type Built, type Plot } from './plots.ts';

// The town of a snapshot, in the scene. It is cut into squares, small ones near the eye with everything on them, larger ones further off
// with less and less (Detail 0, 1, 2; squares.ts). All of the farthest kind and the middling ones round the eye are there before anything is shown, the other
// middling ones come after them; the near ones are made as the eye comes to them, and the plainer square stays until all in its place are ready.
// Workers build them (crew.ts) and the page only hands them to the graphics card, a little a frame; without workers it builds them too, a few milliseconds a frame.

export { SIDE };
/** from here on a square of the next detail does, m (on the middle level) */
export const FROM = [0, 260, 900] as const;
/** … and so much sooner it is made, so that it is there when its turn comes, m */
const SOONER = 60;
/** triangles kept of the nearest detail; past it, those longest out of use go */
const KEPT = 2_600_000;
const KEPT_BYTES = 80 * 1024 ** 2, QUEUE_BYTES = 24 * 1024 ** 2, QUEUE_COUNT = 48;
/** what a frame may hand to the graphics card for each millisecond it is given, bytes */
const RATE = 500_000;
/** what lies less than this past the edge of a view is drawn with it, m: the shadows are drawn piece by piece, and their edges are a texel wide */
const SPARE = 2;

// Each decoded map column owns its buffer. After WebGL has copied a static
// attribute, release large backing stores without waiting for the next GC.
// The bounding volumes and draw ranges live in separate arrays.
function releaseColumn(array: ArrayBufferView) {
  const buffer = array.buffer;
  if (buffer instanceof ArrayBuffer && buffer.byteLength === array.byteLength && buffer.byteLength >= 65536)
    buffer.transfer?.(0);
}

/** none: not made; asked: somebody is at it; come: its triangles are here, not yet on the card; up: it can be shown */
type State = 'none' | 'asked' | 'come' | 'up';
type Node = Plot & { under: Node[]; state: State; built: Built | null; meshes: THREE.Mesh[]; triangles: number; /** when it was last wanted, and last shown (Town.clock) */ used: number; shown: number; low: number; high: number; /** the lower the sooner it is made */ rank: number; /** the worker that has cut most of its streets already */ hand: number };

/** What the page lends the town. */
export type Help = {
  reader?: MapReader;
  backup?: () => Crew;
  builder?: typeof Builder;
  failed?: (error: unknown) => void;
  /** Resolved by TownMap before construction. Packed viewers never import the facade generators. */
  lights: Lamp[];
  /** how rich the picture is: the walls' stones go by it */ level?: Level;
  crew?: Crew | null; /** the land for the crew */ relief?: Relief | null;
  /** makes the shaders of an object ready */
  prepare?: (object: THREE.Object3D) => Promise<void>;
  /** hands meshes to the graphics card before they are seen */
  upload?: (meshes: THREE.Mesh[]) => void;
  /** something has come: `step` has work */
  wake?: () => void;
};

export class TownView {
  readonly group = new THREE.Group();
  /** all that is seen from afar is there */
  ready = false;
  /** Progress of the first view, including the near groups it will actually display. */
  share = 0;
  triangles = 0;
  /** what could not be drawn, once each (for the curious) */
  readonly troubles = new Set<string>();
  private readonly data: TownData;
  private readonly ground: Ground;
  private readonly help: Help;
  private reader?: MapReader;
  private readonly blocks = new Map<string, Node[]>();
  private reading = 0;
  private reserved = 0;
  private inFlight = 0;
  private waiting = 0;
  private readonly local = new Set<Node>();
  /** Count each required upload once, even if the camera turns or a request retries. */
  private readonly completed = new Set<string>();
  private missingNear = true;
  get loadSteps() { return this.completed.size; }
  readonly sources = { blocks: 0, retries: 0, failures: 0, local: 0, bytes: 0 };
  private nearBytes = 0;
  private readonly bytes = new Map<Node, number>();
  private crew: Crew | null;
  private retriedCrew = false;
  private readonly plots: Map<string, Plot>;
  readonly streetFloor: ReturnType<typeof streetFloor>;
  private readonly nodes = new Map<string, Node>();
  private readonly roots: Node[] = [];
  private readonly lamps?: ReturnType<typeof streetLights>;
  private readonly paint: ReturnType<typeof paintBox>;
  /** what the eye wants made, the most wanted first */
  private wanted: Node[] = [];
  /** Destination squares may fill idle slots, but never decide what is ready or shown. */
  private readonly ahead = new Set<Node>();
  /** what has come and is to be put up */
  private arrived: Node[] = [];
  private shown: Node[] = [];
  private readonly water: THREE.ShaderMaterial;
  private readonly fountains = new Map<THREE.Mesh, Flow[]>();
  private readonly waterView = new THREE.Frustum();
  /** middling squares still to be made */
  private farLeft = 0;
  private near = 0;
  /** where squares have come the last time what is seen has changed, in the scene; not those that took the place of finer ones, as the eye goes away: the shadows of these are only better */
  fresh: THREE.Box3[] = [];
  private builder: Builder | null = null;
  private loadingBuilder = false;
  private work: { node: Node; run: Generator<void, Built> } | null = null;
  private painted = false;
  private over = false;
  private readonly back = new THREE.Matrix4();
  /** where the meshes are: one matrix for all of them */
  private readonly at = new THREE.Matrix4();
  private readonly eye = new THREE.Vector3(NaN);
  private readonly spot = new THREE.Vector3();
  private clock = 0;
  /** FROM at this level … */
  private readonly from: readonly number[];
  /** … and how much more than KEPT there is to be kept for it: what lies round the eye grows by the square */
  private readonly room: number;

  constructor(town: TownData, uniforms: SimpleLitUniforms, ground: Ground, help: Help) {
    this.paint = paintBox(uniforms, help.level); this.data = town; this.ground = ground; this.help = help;
    const sight = SIGHT[help.level ?? 'medium']; this.from = FROM.map((d) => d * sight); this.room = Math.max(1, sight ** 2);
    const electric = town.lighting?.electric ?? ((!town.cityId || town.cityId === legacyId) && electricIn(town.year));
    if (!Array.isArray(this.paint)) this.paint.uniforms.uModern.value = electric ? 1 : 0;
    this.water = fountainMaterial(uniforms);
    const layout = help.reader?.layout;
    const { lights } = help;
    if (lights.length && !Array.isArray(this.paint)) {
      this.lamps = streetLights(lights, this.paint, uniforms);
      this.group.add(this.lamps.group);
    }
    this.group.name = 'town';
    this.group.matrixAutoUpdate = false;
    this.plots = layout ? new Map(layout.plots.map(p => [p.key, p])) : plotsOf(town);
    this.streetFloor = streetFloor(town, ground, this.plots);
    for (const plot of this.plots.values()) this.nodes.set(plot.key, { ...plot, under: [], state: 'none', built: null, meshes: [], triangles: 0, used: 0, shown: 0, low: Infinity, high: -Infinity, rank: 0, hand: 0 });
    for (const node of this.nodes.values()) if (node.detail === 2) this.roots.push(node); else this.nodes.get(`${node.detail + 1}/${node.i >> 1}/${node.j >> 1}`)!.under.push(node);
    this.farLeft = [...this.nodes.values()].filter((n) => n.detail === 1).length;
    this.reader = help.reader;
    if (this.reader) for (const node of this.nodes.values()) {
      const key = blockOf(node.key);
      if (!this.blocks.has(key)) this.blocks.set(key, []);
      this.blocks.get(key)!.push(node);
    }
    this.crew = help.crew && help.relief && help.crew.failed == null ? help.crew : null;
    if (help.crew?.failed != null && help.relief) this.crew = this.retryCrew();
    if (this.crew) this.employ(this.crew, help.relief!);
    this.prepare();
    this.look();
  }

  // ---- who makes them ----

  /** The place touched and the landing spot. No arguments when the flight ends. */
  anticipate(...places: LngLat[]) {
    this.ahead.clear();
    if (this.over || (!this.reader && !this.crew)) return;
    for (const at of places) {
      const [x, z] = townAt(at), i = Math.floor(x / SIDE[0]), j = Math.floor(z / SIDE[0]);
      const root = this.nodes.get(keyOf(2, i >> 2, j >> 2));
      const middle = this.nodes.get(keyOf(1, i >> 1, j >> 1));
      // look() swaps a parent only once every child is ready. Index just those
      // two sibling groups, starting the finer one with the square touched.
      if (root) for (const n of root.under) this.ahead.add(n);
      if (!middle) continue;
      const near = this.nodes.get(keyOf(0, i, j));
      if (near) this.ahead.add(near);
      for (const n of middle.under) this.ahead.add(n);
    }
    if (this.ahead.size) this.ask();
  }
  private nextAhead() {
    if (!this.ready || this.waiting + this.reserved >= QUEUE_BYTES / 2 || this.inFlight + this.arrived.length >= QUEUE_COUNT / 2) return;
    let next: Node | undefined;
    for (const n of this.ahead) {
      if (!this.reader && n.state === 'asked') return; // only one worker building ahead
      if (!next && n.state === 'none' && !this.local.has(n)) next = n;
    }
    return next;
  }

  private retryCrew() {
    // One replacement, with a single worker. Repeated failures must still reach
    // the cooperative builder when workers are unavailable altogether.
    if (this.retriedCrew || this.over) return null;
    this.retriedCrew = true;
    const fresh = this.help.backup?.();
    return fresh && fresh.failed == null ? fresh : null;
  }
  private employ(crew: Crew, relief: Relief) {
    // Keep neighbouring plots together to minimise transfers between workers.
    const all = this.roots.reduce((sum, n) => sum + n.items.length + n.lines.length, 0); let sum = 0;
    for (const root of [...this.roots].sort((a, b) => a.i - b.i || a.j - b.j)) {
      const hand = Math.min(crew.hands.length - 1, Math.floor(sum / all * crew.hands.length));
      sum += root.items.length + root.lines.length;
      root.hand = hand; for (const n of root.under) { n.hand = hand; for (const m of n.under) m.hand = hand; }
    }
    crew.onAvailable = () => this.ask();
    crew.onBuilt = (key, built, troubles) => {
      for (const it of troubles) this.troubles.add(it);
      const node = this.nodes.get(key);
      if (node?.state === 'asked') this.come(node, built);
      this.ask(); this.help.wake?.();
    };
    crew.onFail = (why) => {
      this.crew = this.retryCrew();
      for (const node of this.nodes.values()) if (node.state === 'asked' && (!this.reader || this.local.has(node))) node.state = 'none';
      if (this.crew) this.employ(this.crew, relief);
      else this.troubles.add(why);
      this.look(); this.help.wake?.();
    };
    crew.land(relief, this.plots);
  }
  private ask() {
    if (this.reader) {
      // One request per block, even when several of its squares are wanted.
      // Bound the bytes waiting on the graphics card as well as requests in flight.
      while (this.reading < 6) {
        const current = this.wanted.find(n => n.state === 'none' && !this.local.has(n));
        const next = current ?? (this.reading < 2 && this.ahead.size ? this.nextAhead() : undefined);
        if (!next || next.detail !== 2 && Number.isNaN(this.eye.x)) break;
        const key = blockOf(next.key), block = this.blocks.get(key)!;
        const asked = block.filter(n => n.state === 'none');
        const bytes = this.reader.blockBytes?.(key) ?? asked.length * 512 * 1024;
        const queued = this.inFlight + this.arrived.length;
        // Leave at least four requests and half the queue free for the moving view.
        if (!current && bytes > QUEUE_BYTES / 2) {
          for (const n of asked) this.ahead.delete(n);
          continue;
        }
        if (!current && (queued + asked.length > QUEUE_COUNT / 2 || this.waiting + this.reserved + bytes > QUEUE_BYTES / 2)) break;
        // Even a single exceptionally large monument must be allowed through.
        if (queued && (queued + asked.length > QUEUE_COUNT || this.waiting + this.reserved + bytes > QUEUE_BYTES)) break;
        this.inFlight += asked.length;
        this.reserved += bytes;
        for (const node of asked) node.state = 'asked';
        this.reading++;
        const request = async () => {
          const built = await this.reader!.block(key);
          if (asked.some(n => !built[n.key])) throw new Error('Incomplete map block ' + key);
          return built;
        };
        void request().catch(error => {
          if (this.over || !current) throw error;
          this.sources.retries++;
          return request();
        }).then(built => {
          if (this.over) return;
          this.sources.blocks++;
          for (const n of asked) this.sources.bytes += geometryBytes(built[n.key]);
          for (const node of asked) if (node.state === 'asked') {
            if (!current && node.used !== this.clock && !this.ahead.has(node)) node.state = 'none';
            else this.come(node, built[node.key]);
          }
        }).catch(error => {
          if (this.over) return;
          this.sources.failures++;
          // A speculative miss must not start a local builder. If the camera
          // now needs this block, ask() will retry it at normal priority.
          if (!current) {
            for (const n of asked) {
              this.ahead.delete(n);
              if (n.state === 'asked') n.state = 'none';
            }
            return;
          }
          if (!this.local.size) {
            console.warn('[maps] drawing missing squares locally', error);
            const crew = this.help.backup?.();
            if (crew && !crew.failed && this.help.relief) this.employ(this.crew = crew, this.help.relief);
          }
          for (const node of asked) { this.local.add(node); if (node.state === 'asked') node.state = 'none'; }
        }).finally(() => {
          this.reading--;
          this.inFlight -= asked.length;
          this.reserved -= bytes;
          if (!this.over) { this.ask(); this.help.wake?.(); }
        });
      }
    }
    if (!this.crew || this.waiting >= QUEUE_BYTES || this.arrived.length >= QUEUE_COUNT) return;
    for (const hand of this.crew.hands) {
      if (hand.busy) continue;
      let next = this.next(hand);
      if (!this.reader && this.ahead.size && !hand.pending && (!next || next.rank >= 3e6)) next = this.nextAhead() ?? next;
      // (what is left may be for another of them)
      if (!next) continue;
      next.state = 'asked';
      this.crew.build(hand, next.key);
    }
    // At startup every root is required. Keep a second job on its own
    // worker while the page links shaders or prepares land. Never enqueue
    // speculative near squares that a moving camera could leave behind.
    if (!this.ready && !this.reader && this.waiting < QUEUE_BYTES / 2 && this.arrived.length < QUEUE_COUNT / 2) {
      for (const hand of this.crew.hands) {
        if (hand.pending !== 1) continue;
        const next = this.next(hand);
        if (!next || next.rank >= 2e6 || next.hand !== hand.n) continue;
        next.state = 'asked';
        this.crew.build(hand, next.key);
      }
    }
  }
  /** The most wanted square nobody is at. A worker sooner takes one on its own side, and leaves the others to who has their streets while they are few. */
  private next(hand?: Hand) {
    // Stop at the first square on this hand in the leading priority tier.
    // Avoid allocating a filtered copy of the queue on every peer reply.
    let first: Node | undefined, own: Node | undefined, free = 0;
    for (const n of this.wanted) {
      if (n.state !== 'none' || (this.reader && !this.local.has(n))) continue;
      first ??= n;
      if (!hand || first.hand === hand.n) return first;
      const tier = Math.floor(first.rank / 1e6);
      if (n.hand === hand.n) {
        if (Math.floor(n.rank / 1e6) === tier) return n;
        own ??= n;
      }
      free++;
      if (Math.floor(n.rank / 1e6) !== tier && (tier !== 2 || free > 3)) return first;
    }
    return first && Math.floor(first.rank / 1e6) === 2 && free <= 3 ? own : first;
  }
  private come(node: Node, built: Built) {
    if (!this.reader || this.local.has(node)) this.sources.local++;
    node.built = built; node.state = 'come';
    this.waiting += geometryBytes(built);
    this.arrived.push(node);
  }

  // ---- in the scene ----

  /** The town's shader before anything is drawn with it: or the first square would stop a flight. */
  private prepare() {
    const { prepare } = this.help;
    if (!prepare) { this.painted = true; return; }
    this.painted = false;
    const all = new THREE.Group(), one = this.shape({ at: new Float32Array(9), out: new Int8Array(12), trust: new Uint8Array(3), index: new Uint16Array([0, 1, 2]), runs: [[0, 0, 3]], parts: new Float32Array(0), box: [0, 0, 0, 0, 0, 0], ball: [0, 0, 0, 0] });
    for (const material of [this.paint].flat()) all.add(new THREE.Mesh(one, material));
    void prepare(all).catch(() => {}).then(() => { one.dispose(); if (this.over) return; this.painted = true; this.help.wake?.(); });
  }
  private shape({ at, out, trust, index, runs, box: [x0, y0, z0, x1, y1, z1], ball: [x, y, z, r] }: Built) {
    const geometry = new THREE.BufferGeometry(), corners = new THREE.BufferAttribute(at, 3), faces = new THREE.InterleavedBuffer(out, 4), order = new THREE.BufferAttribute(index, 1);
    const tags = new THREE.BufferAttribute(trust, 1);
    // (once the card has them the page needs them no more: they would be held twice)
    if (this.help.upload) {
      const packed = !!this.reader;
      corners.onUpload(() => { if (packed) releaseColumn(corners.array); corners.array = new Float32Array(0); });
      faces.onUpload(() => { if (packed) releaseColumn(faces.array); faces.array = new Int8Array(0); });
      order.onUpload(() => { if (packed) releaseColumn(order.array); order.array = new Uint16Array(0); });
      tags.onUpload(() => { if (packed) releaseColumn(tags.array); tags.array = new Uint8Array(0); });
    }
    geometry.setAttribute('position', corners);
    geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(faces, 4, 0, true));
    // (a plain number, past 127 a negative one: paint.ts)
    geometry.setAttribute('aPaint', new THREE.InterleavedBufferAttribute(faces, 1, 3, false));
    geometry.setAttribute('aTrust', tags);
    geometry.setIndex(order);
    if (Array.isArray(this.paint)) for (const [paint, from, count] of runs) geometry.addGroup(from, count, paint);
    geometry.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r);
    return geometry;
  }
  private readonly uploads: THREE.Mesh[] = [];
  private flushUploads() {
    if (!this.uploads.length) return;
    try { this.help.upload!(this.uploads); }
    finally { this.uploads.length = 0; }
  }
  /** A square that has come goes into the scene, not to be seen yet. How many bytes that were. */
  private put(node: Node) {
    const built = node.built!;
    let triangles = built.index.length / 3, bytes = geometryBytes(built) - built.parts.byteLength;
    node.built = null; node.state = 'up';
    if (!triangles) return 0;
    const mesh = new THREE.Mesh(this.shape(built), this.paint);
    mesh.name = 'Town'; mesh.visible = false; mesh.matrixAutoUpdate = false;
    mesh.layers.enable(SHADOW_LAYER);
    mesh.matrixWorld = this.at;
    this.group.add(mesh); node.meshes.push(mesh);
    if (built.flows?.length) {
      const geometry = fountainGeometry(built.flows), water = new THREE.Mesh(geometry, this.water);
      water.name = 'Fountain water'; water.visible = false; water.matrixAutoUpdate = false;
      water.matrixWorld = this.at;
      this.group.add(water); node.meshes.push(water); this.fountains.set(water, built.flows);
      triangles += geometry.index!.count / 3;
      bytes += geometry.index!.array.byteLength;
      for (const attr of Object.values(geometry.attributes)) bytes += attr.array.byteLength;
    }
    node.low = built.box[1]; node.high = built.box[4];
    if (!node.detail) { this.nearBytes += bytes; this.bytes.set(node, bytes); }
    node.triangles = triangles; this.triangles += triangles; if (!node.detail) this.near += triangles;
    if (this.help.upload) this.uploads.push(...node.meshes);
    const { geometry } = mesh, { parts } = built;
    let pending = false, tail = false;
    const runs = built.index.BYTES_PER_ELEMENT === 2 ? this.shortRuns : this.intRuns;
    mesh.onBeforeRender = (renderer, _scene, camera, drawn, material) => {
      // WarmBatch borrows this callback to submit exactly one triangle.
      // Visibility and multi-draw only apply to the real scene.
      if (this.uploads.length) return;
      const main = camera !== this.lamp && drawn === geometry && material === this.paint;
      const split = main && renderer.extensions.has('WEBGL_multi_draw');
      this.narrow(geometry, parts, camera, renderer.info.render.frame, runs, split);
      pending = split;
      tail = main && !split && runs.splitLargest(geometry, 16_384 * 3);
    };
    mesh.onAfterRender = renderer => {
      geometry.setDrawRange(0, Infinity);
      if (pending) runs.finish(renderer);
      else if (tail) runs.finishTail(renderer);
      pending = tail = false;
    };
    return bytes;
  }

  // ---- only what is in view of it ----

  // Three finishes each mesh before starting the next. Only the index width
  // differs between blocks, so reuse the scratch arrays across the town.
  private readonly shortRuns = new VisibleRanges(2, 768 * 3);
  private readonly intRuns = new VisibleRanges(4, 768 * 3);

  /** the six planes of the view last drawn with, in the town's metres, and whose and when it was */
  private readonly planes = new Float64Array(24);
  private seer: THREE.Camera | null = null;
  private picture = -1;
  private readonly clip = new THREE.Matrix4();
  private readonly frustum = new THREE.Frustum();
  private lamp: THREE.Camera | null = null;
  private readonly beam = new THREE.Matrix4();

  /** The shadows' camera sees all of their map, but only the piece of it that `clip` holds is being drawn. */
  light(clip: THREE.Matrix4, camera: THREE.Camera) { this.beam.copy(clip); this.lamp = camera; this.seer = null; }

  private narrow(geometry: THREE.BufferGeometry, parts: Float32Array, camera: THREE.Camera, picture: number, runs: VisibleRanges, split: boolean) {
    const { planes } = this;
    if (camera !== this.seer || picture !== this.picture) {
      this.seer = camera; this.picture = picture;
      if (camera === this.lamp) this.clip.copy(this.beam); else this.clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      this.frustum.setFromProjectionMatrix(this.clip.multiply(this.at));
      this.frustum.planes.forEach(({ normal: { x, y, z }, constant }, i) => { const k = i * 4; planes[k] = x; planes[k + 1] = y; planes[k + 2] = z; planes[k + 3] = constant + SPARE; });
    }
    runs.clear();
    for (let p = 0; p < parts.length; p += PART) {
      if (parts[p] === parts[p + 1]) continue;
      let seen = true;
      // (the corner of its box that lies furthest in)
      for (let k = 0; k < 24 && seen; k += 4) seen = planes[k] * parts[p + (planes[k] > 0 ? 5 : 2)] + planes[k + 1] * parts[p + (planes[k + 1] > 0 ? 6 : 3)] + planes[k + 2] * parts[p + (planes[k + 2] > 0 ? 7 : 4)] + planes[k + 3] > 0;
      if (seen) runs.add(parts[p], parts[p + 1]);
    }
    runs.begin(geometry, split);
  }
  /** A square goes out of the scene, and is made anew if it is wanted again. */
  private drop(node: Node) {
    for (const mesh of node.meshes) { this.fountains.delete(mesh); mesh.removeFromParent(); mesh.geometry.dispose(); }
    this.triangles -= node.triangles; if (!node.detail) this.near -= node.triangles;
    this.nearBytes -= this.bytes.get(node) ?? 0; this.bytes.delete(node);
    if (node.detail === 1 && node.state === 'up') this.farLeft++;
    node.meshes = []; node.built = null; node.triangles = 0; node.state = 'none'; node.shown = 0;
  }

  private ages: THREE.DataTexture | null = null;
  /** One overlay at a time. Only the age filter needs a texture. */
  showHouses(layer: HouseLayer) {
    if (Array.isArray(this.paint)) return;
    const { uAgeOn, uAges, uAgeTints, uTrustOn } = this.paint.uniforms;
    uTrustOn.value = layer === 'trust';
    const shown = layer === 'trust' ? null : layer;
    uAgeOn.value = shown ? 1 : 0;
    if (this.lamps) this.lamps.group.visible = !shown;
    if (!shown) { this.ages?.dispose(); this.ages = uAges.value = null; return; }
    if (!this.ages) {
      this.ages = new THREE.DataTexture(ageMap(this.data), AGE_SIDE, AGE_SIDE, THREE.RedFormat);
      this.ages.minFilter = this.ages.magFilter = THREE.NearestFilter; this.ages.unpackAlignment = 1; this.ages.needsUpdate = true;
      uAges.value = this.ages;
    }
    const colour = new THREE.Color();
    EPOCHS.forEach((epoch, i) => { colour.set(epoch.colour); (uAgeTints.value as THREE.Vector4[])[i + 1].set(colour.r, colour.g, colour.b, shown[i] ? 1 : 0); });
  }

  /** The scene's floating origin: `matrix` takes metres from the forum to it. */
  place(matrix: THREE.Matrix4) {
    this.group.matrix.copy(matrix); this.group.matrixWorld.copy(matrix); this.at.copy(matrix);
    this.back.copy(matrix).invert();
    this.lamps?.group.updateMatrixWorld(true);
  }

  /** Some of the work that is left, for about `ms`. True if something new has come to be seen. */
  step(ms: number) {
    const until = performance.now() + ms; let room = ms * RATE, made = false;
    do {
      const first = this.painted ? this.arrived[0] : undefined;
      if (first) {
        // A block for the flight can have become current while it was in transit.
        // Give the view its uploads first, then warm at most one spare square per frame.
        const urgent = first.used !== this.clock && this.ahead.has(first)
          ? this.arrived.findIndex(n => n.used === this.clock) : -1;
        const node = urgent > 0 ? this.arrived[urgent] : first;
        const early = node.used !== this.clock && this.ahead.has(node);
        if (early && made) break;
        if (urgent > 0) this.arrived.splice(urgent, 1);
        else this.arrived.shift();
        this.waiting -= geometryBytes(node.built!);
        // The eye has gone by, or the flight was cancelled before this square
        // was ever wanted (including middle squares already in the queue).
        if (node.used !== this.clock && !early && (!node.detail || !node.used)) { this.drop(node); continue; }
        if (node.used === this.clock && node.rank < 3e6) this.completed.add(node.key);
        room -= this.put(node); made = true;
        // Share the render target and lights, but still check the clock
        // between batches and send a large square without waiting for more.
        if (this.uploads.length >= WARM_BATCH_SIZE || !this.arrived.length || room <= 0) this.flushUploads();
        if (node.detail === 1 && !--this.farLeft) { this.crew?.farDone(); this.builder?.farDone(); }
        if (early) {
          // Nothing in view changed. Avoid a second walk over the town.
          this.flushUploads();
          this.forget();
          this.ask();
          return false;
        }
      } else if (!this.crew && (!this.reader || this.local.size)) {
        if (!this.work) {
          const next = this.next();
          if (!next) break;
          next.state = 'asked';
          if (!this.builder) {
            if (!this.help.builder) {
              next.state = 'none';
              this.loadBuilder();
              break;
            }
            this.builder = new this.help.builder(this.data, this.ground, this.plots);
          }
          this.work = { node: next, run: this.builder.build(next.key, undefined, true) };
        }
        const { value, done } = this.work.run.next();
        if (done) { for (const it of this.builder!.troubles) this.troubles.add(it); this.come(this.work.node, value); this.work = null; }
      } else break;
    } while (performance.now() < until && room > 0);
    this.flushUploads();
    if (made) return this.look();
    this.ask();
    return false;
  }
  /** A missing block or a failed worker is the only reason a viewer needs the
   * drawings. Keep them out of the initial script, even for the largest town. */
  private loadBuilder() {
    if (this.loadingBuilder) return;
    this.loadingBuilder = true;
    void import('./squares.ts').then(({ Builder }) => {
      if (this.over) return;
      this.help.builder = Builder;
      this.loadingBuilder = false;
      this.help.wake?.();
    }, error => { if (!this.over) this.help.failed?.(error); });
  }
  /** Something the eye wants is still to be made … */
  get busy() { return !!this.work || this.arrived.some(n => !this.ahead.has(n)) || this.wanted.some(n => n.state !== 'up'); }
  /** Wait for complete sibling groups at the current LOD, not for the approach margin. */
  get detailed() {
    return this.ready && Number.isFinite(this.eye.x) && !this.missingNear;
  }
  /** … and `step` can go on with it now. */
  get due() { return this.arrived.length > 0 && this.painted || !this.crew && !this.loadingBuilder &&
    (!!this.work || this.wanted.some(n => n.state === 'none' && (!this.reader || this.local.has(n)))); }

  /** Active squares, including those behind the listener. Cached squares stay silent. */
  *fountainFlows() {
    for (const [mesh, flows] of this.fountains) if (mesh.visible) yield* flows;
  }

  /** Keep a stationary view alive only while a nearby fountain is in it. */
  flowing(clip: THREE.Matrix4) {
    if (!this.fountains.size) return false;
    this.waterView.setFromProjectionMatrix(this.clip.multiplyMatrices(clip, this.at));
    for (const mesh of this.fountains.keys()) {
      const sphere = mesh.geometry.boundingSphere!;
      if (mesh.visible && sphere.distanceToPoint(this.eye) < 60 && this.waterView.intersectsSphere(sphere)) return true;
    }
    return false;
  }

  /** What the eye sees of it, and what must be made next. True if what is seen has changed. */
  private readonly view = new THREE.Frustum();
  private readonly looking = new THREE.Vector3();
  private readonly direction = new THREE.Vector3();
  private readonly bounds = new THREE.Box3();
  choose(eyeInScene: THREE.Vector3, hour = 21, clip?: THREE.Matrix4) {
    if (!Array.isArray(this.paint)) this.paint.uniforms.uLate.value = hour < 12 ? hour + 24 : hour;
    const eye = this.spot.copy(eyeInScene).applyMatrix4(this.back);
    if (clip) {
      const m = this.clip.multiplyMatrices(clip, this.at);
      this.direction.set(m.elements[3], m.elements[7], m.elements[11]).normalize();
      this.view.setFromProjectionMatrix(m);
    }
    if (eye.distanceToSquared(this.eye) < 4 && this.direction.distanceToSquared(this.looking) < 0.02) return false;
    this.looking.copy(this.direction);
    this.eye.copy(eye);
    this.lamps?.choose(eye);
    return this.look();
  }
  private away(n: Node) {
    if (Number.isNaN(this.eye.x)) return 0;
    const side = SIDE[n.detail], { eye } = this, x = Math.max(0, n.i * side - eye.x, eye.x - (n.i + 1) * side), z = Math.max(0, n.j * side - eye.z, eye.z - (n.j + 1) * side);
    // (how high it is, is known only once it is made)
    return Math.hypot(x, z, n.low > n.high ? 0 : Math.max(0, n.low - eye.y, eye.y - n.high));
  }
  /** True if what is seen has changed. */
  private look() {
    const clock = ++this.clock, somewhere = !Number.isNaN(this.eye.x), seen: Node[] = [], wanted: Node[] = []; let lacking = 0, there = 0;
    let requiredNear = 0, uploadedNear = 0;
    const show = (n: Node) => { if (n.state === 'up') seen.push(n); };
    const want = (n: Node, how: number, away: number) => {
      n.used = clock;
      if (n.state === 'up') return true;
      // Prioritise the current view, with a margin for shadow casters and
      // turns. The very same squares still gate readiness and LOD changes.
      const side = SIDE[n.detail], margin = 120;
      this.bounds.min.set(n.i * side - margin, -100, n.j * side - margin);
      this.bounds.max.set((n.i + 1) * side + margin, 500, (n.j + 1) * side + margin);
      const behind = somewhere && this.looking.lengthSq() > 0 && !this.view.intersectsBox(this.bounds);
      n.rank = how * 1e6 + (behind ? 1e5 : 0) + away;
      wanted.push(n); return false;
    };
    for (const root of this.roots) {
      // (as long as nobody has said where the eye is, everything is near, and nothing so near that all of it must be seen)
      const far = this.away(root);
      if (want(root, 0, far)) there++; else lacking++;
      if ((!this.farLeft || this.help.reader) && far > this.from[2]) { show(root); continue; }
      let whole = true;
      for (const middle of root.under) if (!want(middle, far > this.from[2] ? 4 : 1, this.away(middle))) { whole = false; if (far <= this.from[2]) lacking++; } else if (far <= this.from[2]) there++;
      if (far > this.from[2] || !whole) { show(root); if (far > this.from[2]) continue; }
      for (const middle of root.under) {
        const away = somewhere ? this.away(middle) : Infinity;
        const required = away <= this.from[1];
        let all = required;
        if (away <= this.from[1] + SOONER) for (const n of middle.under) {
          const up = want(n, required ? 2 : 3, this.away(n));
          if (required) { requiredNear++; if (up) uploadedNear++; }
          if (!up) all = false;
        }
        if (whole) if (all) middle.under.forEach(show); else show(middle);
      }
    }
    this.wanted = wanted.sort((a, b) => a.rank - b.rank);
    this.missingNear = uploadedNear < requiredNear || lacking > 0;
    this.ready ||= !lacking;
    const total = there + lacking + requiredNear;
    this.share = Math.max(this.share, total ? (there + uploadedNear) / total : 1);
    this.ask();
    if (!this.ready) return false;
    const came: Node[] = [], gone: Node[] = [], within = (n: Node, o: Node) => n.detail < o.detail && n.i >> o.detail - n.detail === o.i && n.j >> o.detail - n.detail === o.j; let changed = false;
    for (const n of seen) { if (n.shown !== clock - 1 || !n.shown) { for (const mesh of n.meshes) mesh.visible = true; changed ||= n.meshes.length > 0; came.push(n); } n.shown = clock; }
    for (const n of this.shown) if (n.shown !== clock) { for (const mesh of n.meshes) mesh.visible = false; n.shown = 0; gone.push(n); }
    this.shown = seen;
    this.fresh = [...came.filter((n) => !gone.some((o) => within(o, n))), ...gone.filter((o) => came.some((n) => within(n, o)))].flatMap((n) => n.meshes.map(({ geometry }) => geometry.boundingBox!.clone().applyMatrix4(this.at)));
    this.forget();
    return changed;
  }
  private forget() {
    if (this.near <= KEPT * this.room && this.nearBytes <= KEPT_BYTES * this.room) return;
    // Keep the destination ahead of old views, but never pin it over budget.
    const lastUse = (n: Node) => this.ahead.has(n) ? this.clock : n.used;
    for (const n of [...this.nodes.values()].filter(it => !it.detail && it.state === 'up' && it.used !== this.clock).sort((a,b) => lastUse(a) - lastUse(b))) {
      if (this.near <= KEPT * this.room && this.nearBytes <= KEPT_BYTES * this.room) break;
      this.ahead.delete(n); // no speculative re-request after eviction
      this.drop(n);
    }
  }

  /** The graphics card has lost everything, and the page no longer has it: all of it is made again. */
  lost() {
    if (this.over) return;
    for (const node of this.nodes.values()) if (node.state !== 'none') this.drop(node);
    this.fountains.clear();
    this.arrived = []; this.shown = []; this.work = null; this.builder = null; this.waiting = this.near = this.triangles = 0;
    this.farLeft = [...this.nodes.values()].filter((n) => n.detail === 1).length;
    this.crew?.farDone();
    this.prepare(); this.look();
  }

  stopLoading() {
    this.over = true;
    this.ahead.clear();
    this.crew?.end(); this.crew = null;
    this.work = null; this.wanted = []; this.arrived = []; this.shown = [];
  }
  dispose() {
    this.stopLoading();
    this.lamps?.dispose();
    for (const mesh of this.group.children as THREE.Mesh[]) mesh.geometry.dispose();
    for (const material of [this.paint].flat()) { material.uniforms.uPaints?.value.dispose(); material.dispose(); }
    this.fountains.clear(); this.water.dispose();
    this.ages?.dispose();
    this.group.clear(); this.group.removeFromParent();
  }
}
