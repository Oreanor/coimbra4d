import * as THREE from 'three';
import { mapBytes } from './maps/stream.ts';
import { atEase, breather } from './breath.ts';
import { FORUM, NEAR_ZOOM } from './coimbra.ts';
import { Picked, boxIn, rangeOf, readPlants, spanOf, squaresOf, type Planes, type Plants, type Square } from './plantData.ts';
import { PlantScreen } from './plantScreen.ts';
import { growPlant, LEVELS, type Shape } from './plantShapes.ts';
import { LEAF_SHEET, SPECIES } from './species.ts';
import type { Level } from './looks/level.ts';
import type { House } from './town/city.ts';
import type { Relief } from './town/relief.ts';
import type { BaseUniforms } from '../src/world3d/map/materials.ts';
import { COMMON } from '../src/world3d/map/shaders/common.ts';
import { worldTime } from '../src/world3d/map/simpleLit.ts';
import { NO_SHADOW_MAP, SHADOW_LAYER, SunShadow, shadowUniforms, type ShadowUniforms } from '../src/world3d/map/sunShadow.ts';
import { mercatorX01, mercatorY01 } from '../src/world3d/map/camera.ts';

// All the plants of the land, and the shade of all that stands still. Each plant stands in a table (a texture) from the start; a
// frame only lists which of them are in view, by shape and by how closely each is seen, and all of them are one draw. They are lit,
// shaded and hazed by the engine's own rules (COMMON).

const ROW = 1024; // plants a row of the table, two texels each
/** the list: texels a row, four plants each; its first row says of each draw where its part begins, and the level and kind of it */
const LIST = 1024;

const VERTEX = /* glsl */ `
  uniform highp sampler2D uPlants;
  uniform highp usampler2D uPicks;
  uniform float uExag;
  uniform float uTime;
  uniform vec4 uRange[${SPECIES.length * LEVELS}];
  uniform vec3 uLeaf[${SPECIES.length}];
  uniform vec3 uCameraPos;
  attribute vec4 aKind;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vSheet;
  varying vec4 vKind;
  varying vec3 vShow;
  varying vec3 vOwn;
  flat out float vFull;
  flat out vec3 vLeaf;
  flat out int vSpecies;
  void main() {
    #ifdef USE_BATCHING
      int draw = gl_DrawID;
    #else
      int draw = int(modelMatrix[0][3] + 0.5);
    #endif
    uvec4 part = texelFetch(uPicks, ivec2(draw, 0), 0);
    int nth = int(part.x) + gl_InstanceID, n = nth & 3;
    uvec4 four = texelFetch(uPicks, ivec2((nth >> 2) % ${LIST}, 1 + (nth >> 2) / ${LIST}), 0);
    int plant = int(n == 0 ? four.x : n == 1 ? four.y : n == 2 ? four.z : four.w);
    ivec2 at = ivec2(plant % ${ROW} * 2, plant / ${ROW});
    vec4 place = texelFetch(uPlants, at, 0), look = texelFetch(uPlants, at + ivec2(1, 0), 0);
    vec4 foot = vec4(modelMatrix[0].xyz * place.x + modelMatrix[1].xyz * place.y * uExag + modelMatrix[2].xyz * place.z + modelMatrix[3].xyz, 1.0);
    vSpecies = int(part.z);
    // a spray of leaves comes and goes at a moment of its own (vShow.z), and not at once: it thins out leaf by leaf (vFull)
    float spray = step(0.1, aKind.x);
    vShow = vec3(1.0, 0.0, spray > 0.5 ? (aKind.x - 0.2) / 0.8 : -1.0);
    #ifndef SHADOW_PASS
      vec4 range = uRange[vSpecies * ${LEVELS} + int(part.y)];
      float away = distance(foot.xyz, uCameraPos);
      vShow.xy = vec2(clamp((away - range.x) / (range.y - range.x), 0.0, 1.0), clamp((away - range.z) / (range.w - range.z), 0.0, 1.0));
    #endif
    float c = cos(look.x), s = sin(look.x);
    vec3 p = position * place.w * vec3(look.z, 1.0, 2.0 - look.z);
    p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
    vNormal = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c);
    vOwn = p;
    #ifndef SHADOW_PASS
      // the whole crown leans with the wind, and its sprays tremble by themselves (its shadow keeps still: it is not drawn every frame)
      float sway = aKind.z * aKind.z * place.w;
      vec2 gust = vec2(sin(uTime * 0.9 + place.x * 0.05 + place.z * 0.03), cos(uTime * 0.7 + place.x * 0.03 - place.z * 0.05));
      p.xz += gust * sway * 0.07;
      p += vec3(sin(uTime * 2.3 + p.y * 1.7 + place.x), sin(uTime * 2.9 + p.x * 1.9), cos(uTime * 2.1 + p.z * 1.6)) * sway * spray * 0.022;
    #endif
    vWorld = foot.xyz + mat3(modelMatrix) * vec3(p.x, p.y * uExag, p.z);
    vSheet = uv;
    vKind = vec4(spray, aKind.yzw);
    // every plant a little yellower or bluer, lighter or darker than its neighbour
    vLeaf = uLeaf[vSpecies] * (0.88 + 0.24 * look.y) * mix(vec3(1.05, 1.0, 0.9), vec3(0.94, 1.0, 1.05), look.w);
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
    vFull = spray > 0.5 ? clamp((vShow.x * 1.4 - vShow.z) / 0.4, 0.0, 1.0) * (1.0 - clamp((vShow.y * 1.4 - vShow.z) / 0.4, 0.0, 1.0)) : 1.0;
    // (nothing of it shows at this level)
    if (vShow.x <= 0.0 || vShow.y >= 1.0 || vFull <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  ${COMMON}
  uniform sampler2D uLeaves;
  uniform vec4 uBark[${SPECIES.length}]; // w: a spray's side, m
  uniform vec3 uFlower[${SPECIES.length}];
  varying vec3 vOwn;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vSheet;
  varying vec4 vKind;
  varying vec3 vShow;
  flat in float vFull;
  flat in vec3 vLeaf;
  flat in int vSpecies;
  void main() {
    // of two levels each has its share of the sprays, and of the pixels of what is solid, in an even grain
    if (vShow.z < 0.0) {
      float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      if (grain >= vShow.x || grain < vShow.y) discard;
    }
    vec4 bark = uBark[vSpecies];
    vec3 sheet = texture2D(uLeaves, vSheet).rgb;
    float cover = 1.0, tone = 1.0, bloom = 0.0;
    float foot = fwidth(vWorld.x) + fwidth(vWorld.y) + fwidth(vWorld.z);
    vec3 side = abs(cross(dFdx(vOwn), dFdy(vOwn)));
    vec2 on = (side.x > side.y && side.x > side.z ? vOwn.zy : side.y > side.z ? vOwn.xz : vOwn.xy) / bark.w;
    vec2 onX = dFdx(on), onY = dFdy(on);
    if (vKind.x > 0.5) {
      // the sheet's small copies are thinner than its leaves: made up for, or a crown would thin out as it goes
      vec2 px = vSheet * vec2(${(LEAF_SHEET.across * LEAF_SHEET.cell).toFixed(1)}, ${(LEAF_SHEET.down * LEAF_SHEET.cell).toFixed(1)});
      float copy = max(0.0, 0.5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px)))));
      float a = sheet.r * (1.0 + copy * 0.3) * mix(0.25, 1.0, vFull);
      cover = clamp((a - 0.5) / max(fwidth(a), 0.001) + 0.5, 0.0, 1.0);
      if (cover < 0.35) discard;
      tone = 0.36 + sheet.g * 1.0;
      bloom = sheet.b;
    } else if (vKind.w > 0.5) {
      // a bare mass: the leaves on it only as light and dark. Close by, the sheet's own leaves, laid on the side it faces most
      float close = 1.0 - smoothstep(0.03, 0.14, foot), grit = 0.0;
      tone = 0.92;
      if (close > 0.0) {
        const vec2 CELL = vec2(${(1 / LEAF_SHEET.across).toFixed(6)}, ${(1 / LEAF_SHEET.down).toFixed(6)});
        vec4 inner = textureGrad(uLeaves, vSheet + (0.04 + 0.92 * fract(on)) * CELL, onX * CELL, onY * CELL);
        tone = mix(0.92, mix(0.7, 0.55 + inner.g * 1.0, smoothstep(0.25, 0.6, inner.r)), close);
      }
      if (foot < 1.6) {
        vec2 q = vec2(vWorld.x + vWorld.y * 0.7, vWorld.z - vWorld.y * 0.6);
        grit = (vnoise(q * 1.1) - 0.5) * 0.42 * (1.0 - smoothstep(0.4, 1.6, foot));
        if (foot < 0.5) grit += (vnoise(q * 3.7) - 0.5) * 0.4 * (1.0 - smoothstep(0.1, 0.5, foot));
      }
      tone += (1.0 - 0.7 * close) * grit;
    } else {
      tone = 0.78 + 0.34 * vnoise(vec2(vSheet.x * 9.0, vSheet.y * 1.4)) + 0.14 * vnoise(vSheet * vec2(23.0, 5.0));
    }
    vec3 n = normalize(vNormal);
    vec3 ray = normalize(vWorld - uCameraPos);
    vec3 pigment = mix(bark.rgb, vLeaf, vKind.w) * tone;
    pigment = mix(pigment, uFlower[vSpecies] * (0.62 + 0.42 * sheet.g), bloom);
    float turned = dot(n, uSun), lit = sunLight(vWorld + n * (vKind.x < 0.5 && vKind.w > 0.5 ? 0.7 + bark.w : 0.7), n); // (a mass is not to lie in the shade of its own leaves)
    float sun = mix(max(turned, 0.0), smoothstep(-0.35, 1.0, turned), vKind.w);
    // against the sun leaves glow with what comes through them
    float through = vKind.w * pow(max(dot(ray, uSun), 0.0), 3.0) * 0.75 * vKind.y;
    vec3 warm = mix(vec3(1.0), vec3(1.03, 1.02, 0.9), sun * vKind.w * (1.0 - bloom));
    vec3 light = uAmbient * 0.9 * (0.42 + 0.72 * vKind.y) * (0.86 + 0.14 * n.y) * shadeSky(lit) + uSunColor * 0.55 * lit * (sun * 1.18 * (0.35 + 0.75 * vKind.y) + through) * warm;
    vec3 color = moonSurface(toLinear(pigment)) * light / 0.91 + toLinear(pigment) * headlight(vWorld, n);
    gl_FragColor = linearToOutputTexel(vec4(fogged(color, vWorld), 1.0));
  }
`;

const srgb = (hex: string) => { const c = new THREE.Color().setStyle(hex, THREE.NoColorSpace); return [c.r, c.g, c.b]; };

/** One shape at one level, a stretch of the shared index, and the plants that are to be drawn as it. */
type Part = { picked: Picked; start: number; count: number; level: number; species: number };

/** For each corner of a shape a number 0 … 1 that all the corners of its spray share, and no other spray. */
export function grainsOf(index: ArrayLike<number>, points: number) {
  const of = new Int32Array(points).fill(-1), grains = new Float32Array(points);
  let sprays = 0;
  for (let i = 0; i < index.length; i += 3) {
    const own = Math.max(of[index[i]], of[index[i + 1]], of[index[i + 2]]), id = own < 0 ? sprays++ : own;
    for (let k = 0; k < 3; k++) of[index[i + k]] = id;
  }
  for (let i = 0; i < points; i++) grains[i] = Math.max(0, of[i]) * 0.6180339887 % 1;
  return grains;
}

/** All the shapes in one set of buffers. */
function joined(shapes: Shape[]) {
  const points = shapes.reduce((n, s) => n + s.position.length / 3, 0), corners = shapes.reduce((n, s) => n + s.index.length, 0);
  const position = new Float32Array(points * 3), uv = new Float32Array(points * 2), normal = new Int8Array(points * 4), kind = new Uint8Array(points * 4), index = new Uint32Array(corners);
  const starts: number[] = [], geometry = new THREE.BufferGeometry();
  let point = 0, corner = 0;
  for (const s of shapes) {
    const n = s.position.length / 3;
    position.set(s.position, point * 3); uv.set(s.uv, point * 2);
    const grains = grainsOf(s.index, n);
    // (a spray has its own number where the others have none: it is over 0.2)
    for (let i = 0; i < n * 4; i++) kind[point * 4 + i] = Math.round((i % 4 || s.kind[i] < 0.5 ? s.kind[i] : 0.2 + 0.8 * grains[i >> 2]) * 255);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) normal[(point + i) * 4 + k] = Math.round(Math.max(-1, Math.min(1, s.normal[i * 3 + k])) * 127);
    for (let i = 0; i < s.index.length; i++) index[corner + i] = s.index[i] + point;
    starts.push(corner); point += n; corner += s.index.length;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute('aKind', new THREE.BufferAttribute(kind, 4, true));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  return { geometry, starts };
}

/** Everything in one call, by the card's own list of draws. (three's bookkeeping of what is in a batch is not used.) */
class Batch extends THREE.BatchedMesh {
  declare _multiDrawCounts: Int32Array;
  declare _multiDrawStarts: Int32Array;
  declare _multiDrawInstances: Int32Array | null;
  declare _multiDrawCount: number;
  /** three looks for this name on a batch, and takes the program anew every frame if it is missing */
  readonly colorTexture = null;
  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, most: number) {
    super(1, 3, 3, material);
    this.geometry.dispose();
    this.geometry = geometry;
    this.boundingSphere = geometry.boundingSphere!.clone();
    this._multiDrawCounts = new Int32Array(most);
    this._multiDrawStarts = new Int32Array(most);
    this._multiDrawInstances = new Int32Array(most);
  }
  override onBeforeShadow() {}
  override raycast() {}
}

/** The parts of one view and their list for the card: one draw, or one a part where the browser cannot do that. */
class Flock {
  readonly meshes: THREE.Mesh[] = [];
  readonly parts: Part[];
  private readonly batch: Batch | null = null;
  private readonly list: { value: THREE.DataTexture | null };
  private data = new Uint32Array(0);
  private rows = 0;

  constructor(parts: Part[], geometry: THREE.BufferGeometry, material: THREE.ShaderMaterial, atOnce: boolean) {
    this.parts = parts;
    this.list = material.uniforms.uPicks as { value: THREE.DataTexture | null };
    if (atOnce) this.meshes.push(this.batch = new Batch(geometry, material, parts.length));
    else for (const part of parts) {
      const own = new THREE.InstancedBufferGeometry();
      for (const [name, attribute] of Object.entries(geometry.attributes)) own.setAttribute(name, attribute);
      own.setIndex(geometry.index);
      own.setDrawRange(part.start, part.count);
      own.boundingSphere = geometry.boundingSphere;
      this.meshes.push(new THREE.Mesh(own, material));
    }
    for (const mesh of this.meshes) {
      mesh.frustumCulled = mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false;
      mesh.visible = false;
      mesh.onBeforeRender = (renderer) => this.send(renderer);
    }
    this.fit(20_000);
  }

  private fit(plants: number) {
    const rows = 1 + Math.ceil(plants / (LIST * 4));
    if (this.data.length >= rows * LIST * 4) return;
    this.list.value?.dispose();
    this.data = new Uint32Array((rows + 4) * LIST * 4);
    this.list.value = new THREE.DataTexture(this.data, LIST, rows + 4, THREE.RGBAIntegerFormat, THREE.UnsignedIntType);
    this.list.value.needsUpdate = true;
  }

  place(matrix: THREE.Matrix4) { for (const mesh of this.meshes) mesh.matrixWorld.copy(matrix); }

  /** What is picked in its parts is what it draws from now on; false for nothing. */
  show() {
    const { parts, batch } = this;
    let total = 0, draws = 0, at = 0;
    for (const { picked } of parts) total += picked.count;
    this.fit(total);
    parts.forEach(({ picked: { list, count }, start, count: corners, level, species }, i) => {
      if (!batch) this.meshes[i].visible = count > 0;
      if (!count) return;
      this.data.set(count === list.length ? list : list.subarray(0, count), LIST * 4 + at);
      this.data[draws * 4] = at; this.data[draws * 4 + 1] = level; this.data[draws * 4 + 2] = species;
      if (batch) { batch._multiDrawStarts[draws] = start * 4; batch._multiDrawCounts[draws] = corners; batch._multiDrawInstances![draws] = count; }
      else {
        const mesh = this.meshes[i];
        (mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = count;
        mesh.matrixWorld.elements[3] = draws; // (its last row is not used for anything)
      }
      draws++; at += count;
    });
    if (batch) { batch._multiDrawCount = draws; batch.visible = draws > 0; }
    this.rows = 1 + Math.ceil(at / (LIST * 4));
    return draws > 0;
  }

  /**
   * The list goes up here, before it is drawn from: for a part of a texture three first asks the driver for its settings,
   * and each question waits for the graphics card's process. The first time, and after the card has lost everything, it goes up whole.
   */
  private send(renderer: THREE.WebGLRenderer) {
    if (!this.rows) return;
    const texture = this.list.value!, held = (renderer.properties.get(texture) as { __webglTexture?: WebGLTexture }).__webglTexture;
    if (!held) texture.needsUpdate = true;
    else {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      renderer.state.bindTexture(gl.TEXTURE_2D, held);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, LIST, this.rows, gl.RGBA_INTEGER, gl.UNSIGNED_INT, this.data, 0);
    }
    this.rows = 0;
  }

  dispose() { this.list.value?.dispose(); for (const mesh of this.meshes) mesh.geometry.dispose(); this.batch?.dispose(); }
}

/** The widest crown reaches so far from its foot, m; and the tallest so many times the height of its kind, with the wind in it. */
const CROWN = 15, TALLEST = 1.45;
/** a square of plants that is seen is asked after so many pictures whether it still is */
const AGAIN = 12;

/** how closely a shadow is seen: with its leaves, by its masses, as a lump */
export type Closeness = 1 | 2 | 3;

/** the sheet of leaves is the same in every year: maps beside one another have it together */
const sheets = new Map<string, { texture: Promise<THREE.Texture>; users: number }>();
function leavesFrom(url: string) {
  let sheet = sheets.get(url);
  if (!sheet) sheets.set(url, sheet = { users: 0, texture: new THREE.TextureLoader().loadAsync(url).then((leaves) => {
    leaves.colorSpace = THREE.NoColorSpace; leaves.anisotropy = 4; leaves.flipY = false; leaves.generateMipmaps = true; leaves.minFilter = THREE.LinearMipmapLinearFilter; leaves.needsUpdate = true;
    return leaves;
  }) });
  sheet.users++;
  // (one that did not come is asked for again by the next)
  sheet.texture.catch(() => { if (sheets.get(url) === sheet) sheets.delete(url); });
  return sheet.texture;
}
function leavesDone(url: string) {
  const sheet = sheets.get(url);
  if (!sheet || --sheet.users) return;
  sheets.delete(url);
  void sheet.texture.then((it) => it.dispose()).catch(() => {});
}

export class PlantField {
  readonly group = new THREE.Group();
  ready = false;
  private gone = false;
  private plants: Pick<Plants, 'x' | 'y' | 'h' | 'size'> | null = null;
  private squares: Square[] = [];
  /** no crown reaches higher, m over the sea */
  private highest = 0;
  /** what stands before them, once it is known */
  private screen: PlantScreen | null = null;
  private drawn: Flock | null = null;
  /** what throws the shadows: leaner sprays, for the shadow has no leaves drawn on it */
  private casting: Flock | null = null;
  /** by kind × shape: the parts it may be drawn as, and, by closeness, thrown as a shadow */
  private readonly levels: Picked[][] = Array.from({ length: SPECIES.length * 8 }, () => []);
  private readonly casts: Picked[][][] = [1, 2, 3].map(() => this.levels.map(() => []));
  private readonly frustum = new THREE.Frustum();
  private readonly planes: Planes = new Float64Array(24);
  private readonly clip = new THREE.Matrix4();
  private readonly eye = new THREE.Vector3();
  private readonly back = new THREE.Matrix4();
  private readonly seen = new THREE.Matrix4();
  private origin: [number, number, number] | null = null;
  private table: THREE.DataTexture | null = null;
  private rootLevel?: (x: number, z: number) => number | null;

  /** Relief and the plant table arrive independently. Keep the two in sync
   * without changing the saved heights of plants on terraces elsewhere. */
  placeRoots(level: (x: number, z: number) => number | null) {
    if (!this.table) { this.rootLevel = level; return; }
    const data = this.table.image.data as unknown as Float32Array;
    for (let i = 0; i < data.length; i += 8) {
      const y = level(data[i], data[i + 2]);
      if (y != null) data[i + 1] = y;
    }
    this.table.needsUpdate = true;
  }
  private leaves: THREE.Texture | null = null;
  private sheet = '';
  private readonly uniforms: BaseUniforms;
  private readonly atOnce: boolean;
  private readonly onLoad: (error?: unknown) => void;

  /** `atOnce`: the browser draws many shapes in one call (WEBGL_multi_draw) */
  constructor(uniforms: BaseUniforms, urls: { plants: string; leaves: string }, atOnce: boolean, onLoad: (error?: unknown) => void) {
    this.uniforms = uniforms;
    this.atOnce = atOnce;
    this.onLoad = onLoad;
    this.group.name = 'plants';
    this.group.matrixAutoUpdate = false;
    void this.load(urls);
  }

  private readonly leaving = new AbortController();
  private async load(urls: { plants: string; leaves: string }) {
    this.sheet = urls.leaves;
    try {
      const [data, leaves] = await Promise.all([
        fetch(urls.plants, { signal: this.leaving.signal }).then(response => mapBytes(response, 'plants')),
        leavesFrom(urls.leaves),
      ]);
      if (this.gone) return;
      this.leaves = leaves;
      await this.build(readPlants(data));
      if (this.gone) return;
      this.ready = true;
      this.onLoad();
    } catch (error) {
      this.leaving.abort();
      if (!this.gone) this.onLoad(error);
    }
  }

  private async build(plants: Plants) {
    const breath = breather();
    await breath();
    if (this.rootLevel) {
      for (let i = 0; i < plants.count; i++) plants.h[i] = this.rootLevel(plants.x[i], plants.y[i]) ?? plants.h[i];
      this.rootLevel = undefined;
    }
    this.squares = squaresOf(plants, (kind) => SPECIES[kind >> 3].height * TALLEST);
    for (const { top } of this.squares) this.highest = Math.max(this.highest, top);
    await breath();
    const rows = Math.ceil(plants.count / ROW), texels = new Float32Array(ROW * 2 * rows * 4);
    for (let i = 0; i < plants.count; i++) {
      const j = i * 8, turn = plants.turn[i], tone = plants.tone[i];
      texels[j] = plants.x[i]; texels[j + 1] = plants.h[i]; texels[j + 2] = plants.y[i]; texels[j + 3] = plants.size[i];
      texels[j + 4] = turn; texels[j + 5] = tone;
      texels[j + 6] = 0.9 + 0.2 * (turn * 7.3 % 1); texels[j + 7] = tone * 5.7 % 1;
    }
    const table = this.table = new THREE.DataTexture(texels, ROW * 2, rows, THREE.RGBAFormat, THREE.FloatType);
    if (this.rootLevel) { this.placeRoots(this.rootLevel); this.rootLevel = undefined; }
    table.needsUpdate = true;

    // ---- the shapes: at each level, and for the shadows ----
    const kinds = new Set(plants.kind), shapes: Shape[] = [], drawn: Part[] = [], casting: Part[] = [], ranges: number[] = [];
    for (const [species, s] of SPECIES.entries()) {
      for (let level = 0; level < LEVELS; level++) ranges.push(...rangeOf(s.height, level, LEVELS));
      for (let shape = 0; shape < s.shapes; shape++) {
        const id = species * 8 + shape;
        if (!kinds.has(id)) continue;
        await breath();
        if (this.gone) return;
        // Distant shadows use exactly the same shape as the visible level 3.
        let distant: number | undefined;
        const grown = (level: number, lean = 1) => {
          if (level === 3 && distant != null) return distant;
          const index = shapes.push(growPlant(s, shape, level, lean)) - 1;
          if (level === 3) distant = index;
          return index;
        };
        for (let level = 0; level < LEVELS; level++) {
          const range = rangeOf(s.height, level, LEVELS);
          if (range[0] >= range[3]) continue;
          const picked = new Picked(range, s.height);
          this.levels[id].push(picked);
          drawn.push({ picked, start: grown(level), count: 0, level, species });
        }
        for (const close of [1, 2, 3] as const) {
          // (a small one throws no shadow to see from far off)
          if (close === 3 && s.height < 3) continue;
          const picked = new Picked([-2, -1, 1e6, 2e6], s.height);
          this.casts[close - 1][id].push(picked);
          casting.push({ picked, start: grown(close, close === 3 ? 1 : 0.62), count: 0, level: close, species });
        }
      }
    }
    await breath();
    if (this.gone) return;
    const { x, y, h, size } = plants;
    this.plants = { x, y, h, size };
    const { geometry, starts } = joined(shapes);
    for (const part of [...drawn, ...casting]) { part.count = shapes[part.start].index.length; part.start = starts[part.start]; }
    // the near ones first, to hide what stands behind them
    drawn.sort((a, b) => a.level - b.level);

    const each = (of: (s: typeof SPECIES[number]) => number[]) => ({ value: new Float32Array(SPECIES.flatMap(of)) });
    const shared = { ...this.uniforms, uTileFade: { value: 1 }, uTime: worldTime, uPlants: { value: table }, uLeaves: { value: this.leaves }, uRange: { value: new Float32Array(ranges) },
      uLeaf: each((s) => srgb(s.colour)), uBark: each((s) => [...srgb(s.bark), s.spray]), uFlower: each((s) => srgb(s.flower ?? '#ffffff')) };
    const material = (name: string) => new THREE.ShaderMaterial({ name, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, uniforms: { ...shared, uPicks: { value: null } } });
    this.drawn = new Flock(drawn, geometry, material('Plants'), this.atOnce);
    this.casting = new Flock(casting, geometry, material('PlantShade'), this.atOnce);
    // (after the town, that hides many of them, and before the meadow)
    for (const mesh of this.drawn.meshes) mesh.renderOrder = 0.2;
    for (const mesh of this.casting.meshes) { mesh.layers.set(SHADOW_LAYER); mesh.castShadow = true; }
    this.group.add(...this.drawn.meshes, ...this.casting.meshes);
    if (this.origin) this.setOrigin(...this.origin);
  }

  /** The scene's floating origin, as WorldTiles has it. */
  setOrigin(x01: number, y01: number, metresPer01: number) {
    this.origin = [x01, y01, metresPer01];
    const tile = 40_075_016.7 * Math.cos(FORUM[1] * Math.PI / 180) / 2 ** NEAR_ZOOM, scale = metresPer01 / 2 ** NEAR_ZOOM / tile, { group } = this;
    group.matrix.makeScale(scale, 1, scale).setPosition((mercatorX01(FORUM[0]) - x01) * metresPer01, 0, (mercatorY01(FORUM[1]) - y01) * metresPer01);
    group.matrixWorld.copy(group.matrix); // (the scene stands at nought)
    this.back.copy(group.matrix).invert();
    this.drawn?.place(group.matrix);
    this.casting?.place(group.matrix);
    this.seen.elements[0] = NaN;
  }

  /** From now on what lies wholly behind the land and these houses is not sent to the card (its shadow is). */
  async hideBehind(relief: Relief, houses: readonly House[]) {
    const screen = new PlantScreen(relief.grid);
    if (await atEase(screen.lay(relief, houses), () => this.gone, 4) === null) return;
    this.screen = screen;
    // The camera may have stopped before the occlusion map was ready.
    this.seen.elements[0] = NaN;
  }

  /** Pick what the camera sees. */
  choose(clip: THREE.Matrix4, eyeInScene: THREE.Vector3) {
    if (!this.drawn || this.seen.equals(clip)) return;
    this.seen.copy(clip);
    this.eye.copy(eyeInScene).applyMatrix4(this.back);
    this.screen?.from(this.eye.x, this.eye.z, this.eye.y, this.highest);
    this.pick(this.levels, clip, 400, this.screen);
    this.drawn.show();
  }

  /** Pick what throws a shadow into what a light sees; false for nothing. */
  cast(clip: THREE.Matrix4, closeness: Closeness) {
    if (!this.casting) return false;
    for (const lists of this.casts) for (const list of lists) for (const picked of list) picked.count = 0;
    this.pick(this.casts[closeness - 1], clip, Infinity);
    return this.casting.show();
  }

  /** `one`: nearer than this, m, a square on the edge of the view is gone through plant by plant */
  private pick(lists: Picked[][], clip: THREE.Matrix4, one: number, screen: PlantScreen | null = null) {
    const plants = this.plants!, { planes } = this, { x, y, z } = this.eye;
    this.frustum.setFromProjectionMatrix(this.clip.multiplyMatrices(clip, this.group.matrix));
    this.frustum.planes.forEach(({ normal, constant }, i) => { planes[i * 4] = normal.x; planes[i * 4 + 1] = normal.y; planes[i * 4 + 2] = normal.z; planes[i * 4 + 3] = constant; });
    for (const list of lists) for (const picked of list) picked.count = 0;
    for (const square of this.squares) {
      const inside = boxIn(planes, square.x0 - 12, square.low - 1, square.y0 - 12, square.x1 + 12, square.high + 24, square.y1 + 12);
      if (!inside) continue;
      // (what is hidden is asked for again with every picture, so nothing comes late; what is seen, only now and then)
      if (screen) { if (square.seen) square.seen--; else if (screen.hides(square, CROWN)) continue; else square.seen = AGAIN + (square.runs[0].first & 7); }
      const [nearest, furthest] = spanOf(square, x, z, y), view = inside === 1 && nearest < one ? planes : null;
      for (const run of square.runs) for (const picked of lists[run.kind]) picked.add(run, plants, x, z, y, nearest, furthest, view);
    }
  }

  dispose() {
    this.gone = true;
    this.leaving.abort();
    for (const flock of [this.drawn, this.casting]) if (flock) { (flock.meshes[0].material as THREE.Material).dispose(); flock.dispose(); }
    this.table?.dispose();
    leavesDone(this.sheet);
  }
}

// ---- the shade of what stands still -----------------------------------------------------------------------------------------------

/** What is used of the engine's shadow map behind its doors (tests/smooth.test.ts: it is all still there). */
export type InsideShadow = {
  camera: THREE.OrthographicCamera;
  center: THREE.Vector3;
  sun: THREE.Vector3;
  frustum: THREE.Frustum;
  waiting: { isReady: () => boolean }[];
  aim: () => void;
  ensureTarget: () => THREE.WebGLRenderTarget;
  draw: (renderer: THREE.WebGLRenderer, root: THREE.Object3D) => void;
};

/** One picture from the sun, and where it stands. */
class ShadeMap {
  readonly shadow: SunShadow;
  readonly own = shadowUniforms();
  readonly matrix = new THREE.Matrix4();
  readonly at = new THREE.Vector3();
  readonly sun = new THREE.Vector3();
  half = 1;
  texel = 1;
  drawn = false;
  /** when it was drawn, or last mended */
  drawnAt = -Infinity;
  /** its pieces, a bit each, over which something has changed since they were drawn; and those of them that are being drawn again */
  stale = 0;
  mending = 0;
  /** when it is time to mend them, if the eye does not rest before */
  by = Infinity;
  /** the scene has another origin than when it was drawn */
  moved = false;
  constructor({ size, bits }: Kind) {
    this.shadow = new SunShadow(this.own, 'wide');
    this.shadow.setLook({ size, bits, half: 1, steps: 0, reach: REACH }, 4);
    this.shadow.setMode('soft');
  }
  get inside() { return this.shadow as unknown as InsideShadow; }
}

/** so far up the sun its light looks from at most, m */
const REACH = 2600;
/** all that throws a shadow or bears one stands between these heights, m over the sea: the hills round the town with their trees, and the river */
const HIGHEST = 230, LOWEST = 0;
/**
 * How far up the sun its light must stand from the middle of a map, and how far past it look, m: up to where the highest thing still shades the
 * lowest ground, and down to that ground at the map's far edge. No more than that: the depth of 16 bits is fine enough only if it is not
 * spread over five kilometres. `up`: the sun's height, 0 … 1; `ground`: the middle's, m over the sea.
 */
export function depthFor(half: number, up: number, ground: number) {
  const s = Math.max(0.02, up), across = half * Math.sqrt(1 - s * s), below = Math.max(0, ground - LOWEST) * s;
  return { reach: Math.min(REACH, across - below + (HIGHEST - LOWEST) / s), past: across + below };
}
/** each step wider than the last by this, as the eye rises */
const WIDER = 1.3;
/** the shadows are shown so far round the eye, of the map's half; and the map is made anew once the eye is so far from its middle */
const SHOWN = 0.8, STRAY = 0.17;
/**
 * … and its middle is laid so far ahead of an eye on its way, of its half, but no more than two seconds' way: the eye then has that much more to go on it.
 * Less than STRAY, or the ring of shadows would be narrower at first, and an eye that stops would have the map drawn once more.
 */
const LEAD = 0.15;
/** an eye that goes so fast, m/s, has maps as wide as one so many times as high, m (FreeEye itself goes at most at twice its height) */
const RUSH = 0.3;
/** for each of the two maps: texels a side; m from the middle to the edge on the ground, by how much more per metre of height, and at most; pieces a side it is drawn in */
type Kind = { size: number; half: number; rise: number; most: number; cut: number; /** of a texel's depth: half the memory (none: 24, which take the room of 32) */ bits?: 16 };
const KINDS: Record<Level, { near: Kind; wide: Kind; reads: 4 | 8 }> = {
  low: { near: { size: 2048, half: 70, rise: 3, most: 700, cut: 2, bits: 16 }, wide: { size: 2048, half: 520, rise: 6, most: 1300, cut: 3, bits: 16 }, reads: 4 },
  medium: { near: { size: 3072, half: 90, rise: 3.5, most: 900, cut: 3, bits: 16 }, wide: { size: 4096, half: 700, rise: 6, most: 1600, cut: 4, bits: 16 }, reads: 4 },
  high: { near: { size: 4096, half: 110, rise: 3.5, most: 1000, cut: 3 }, wide: { size: 6144, half: 850, rise: 6, most: 1800, cut: 4 }, reads: 8 },
};

/** Which pieces of a map cut in `cut` × `cut` the shadow of what stands in `box` can fall on, a bit each. `matrix`: from the scene to the map, 0 … 1; along the light all of a shadow is one spot of it. */
export function piecesUnder({ min, max }: THREE.Box3, { elements: e }: THREE.Matrix4, cut: number) {
  const x = (min.x + max.x) / 2, y = (min.y + max.y) / 2, z = (min.z + max.z) / 2, w = max.x - x, h = max.y - y, d = max.z - z;
  // (two texels or three more: one on the seam belongs to both)
  const span = (i: 0 | 1) => { const at = e[i] * x + e[i + 4] * y + e[i + 8] * z + e[i + 12], half = Math.abs(e[i]) * w + Math.abs(e[i + 4]) * h + Math.abs(e[i + 8]) * d; return [Math.max(0, Math.floor((at - half) * cut - 0.003)), Math.min(cut - 1, Math.floor((at + half) * cut + 0.003))]; };
  const [left, right] = span(0), [low, high] = span(1); let bits = 0;
  for (let j = low; j <= high; j++) for (let i = left; i <= right; i++) bits |= 1 << j * cut + i;
  return bits;
}
const count = (bits: number) => { let n = 0; for (; bits; bits &= bits - 1) n++; return n; };

/** A map of depth and nothing else: every target of three's has a picture in colour too, a byte a texel, that nothing is ever drawn into. */
function onlyDepth(renderer: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget) {
  const gl = renderer.getContext(), { __webglTexture: colour } = renderer.properties.get(target.texture) as { __webglTexture?: WebGLTexture };
  if (!colour) return;
  const bound = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
  gl.deleteTexture(colour);
  renderer.setRenderTarget(bound);
}

/** A sharp map round the eye, or a wide one: the one shown, and the one being drawn piece by piece to follow it. */
class Cascade {
  readonly kind: Kind;
  readonly maps: [ShadeMap, ShadeMap];
  /** how wide by the height of the eye: `half` × WIDER^step */
  step = 0;
  /** how far the shadows are shown, m */
  shown = 0;
  dirty = false;
  constructor(kind: Kind) { this.kind = kind; this.maps = [new ShadeMap(kind), new ShadeMap(kind)]; }
  get half() { return Math.min(this.kind.most, this.kind.half * WIDER ** this.step); }
  rise(height: number) {
    const { half, rise, most } = this.kind, want = Math.log(Math.min(most, Math.max(half, rise * height)) / half) / Math.log(WIDER);
    if (Math.abs(want - this.step) > 0.65) this.step = Math.round(want);
  }
}

/**
 * The shadows of all that stands still. The engine draws its map whole in the frame the eye has gone too far, and a wood is a
 * million triangles: a frame twice as long as the rest. Here the next map is drawn a piece a frame beside the one in use and takes
 * its place when it is done. Both have the eye in the middle, whichever way it looks, so turning draws none; the shadows end in a soft
 * ring that goes with the eye, not with the map. The engine's shaders read them as they read its own.
 */
export class StillShade {
  /** the first maps are drawn */
  ready = false;
  private readonly uniforms: ShadowUniforms;
  /** told before a piece is drawn what of the scene it holds, and by which camera it is drawn */
  private readonly cast: (clip: THREE.Matrix4, closeness: Closeness, camera: THREE.Camera) => boolean;
  private readonly near: Cascade;
  private readonly wide: Cascade;
  private readonly reads: number;
  private work: { cascade: Cascade; piece: number } | null = null;
  /** shaders that were not ready when something was to be drawn with them */
  private waiting: { isReady: () => boolean }[] = [];
  private readonly last = new THREE.Vector3(NaN);
  /** the eye's way, m/s */
  private readonly way = new THREE.Vector3();
  private readonly clip = new THREE.Matrix4();
  private readonly turn = new THREE.Matrix4();
  private clock = 0;
  private origin: [number, number, number] | null = null;
  /** there is room on the card for all the maps */
  private roomy = false;
  /** nobody looks yet: its first maps are drawn piece by piece too, and stop nothing */
  unseen = false;
  /** nothing is left to be drawn for where the eye is */
  settled = false;
  /** pieces drawn so far (for the tests and the curious) */
  pieces = 0;

  constructor(uniforms: ShadowUniforms, level: Level, cast: (clip: THREE.Matrix4, closeness: Closeness, camera: THREE.Camera) => boolean) {
    this.uniforms = uniforms;
    this.cast = cast;
    const { near, wide, reads } = KINDS[level];
    this.near = new Cascade(near); this.wide = new Cascade(wide); this.reads = reads;
  }

  private get cascades() { return [this.near, this.wide]; }

  /** Something that throws a shadow has come or changed: nobody knows where, or only within `boxes` of the scene; that may wait while the eye flies `patience` metres on, as the next map may well be drawn before. */
  touched(boxes?: readonly THREE.Box3[], patience = 0) {
    for (const cascade of this.cascades) {
      if (!boxes) cascade.dirty = true;
      // (the map in work too: some of its pieces may be drawn already)
      else for (const map of cascade.maps) {
        const bits = boxes.reduce((sum, box) => sum | piecesUnder(box, map.matrix, cascade.kind.cut), 0);
        if (bits) { map.stale |= bits; map.by = Math.min(map.by, this.clock + 1000 * patience / Math.max(1, this.way.length())); }
      }
    }
  }
  /** It is time to mend `map` … */
  private ripe(map: ShadeMap, now: number) { return !!map.mending || !!map.stale && now - map.drawnAt > 300 && (now >= map.by || this.way.length() < 1); }
  /** … but it is better drawn anew as a whole. */
  private worn({ dirty, kind: { cut }, maps: [shown] }: Cascade, now: number) { return dirty && now - shown.drawnAt > 300 || this.ripe(shown, now) && (shown.moved || count(shown.stale | shown.mending) > cut ** 2 / 2); }

  /** How much `cascade` asks to be drawn anew: from 1 on it is time, the more the sooner. */
  private due(cascade: Cascade, eye: THREE.Vector3, ground: number, sun: THREE.Vector3, now: number) {
    const [shown] = cascade.maps;
    if (!shown.drawn) return Infinity;
    // where the eye will be when the next one is done
    const soon = cascade.kind.cut ** 2 / 30, x = eye.x + this.way.x * soon - shown.at.x, z = eye.z + this.way.z * soon - shown.at.z, y = (ground - shown.at.y) * 0.7;
    let due = Math.sqrt(x * x + y * y + z * z) / (STRAY * shown.half);
    if (Math.abs(cascade.half - shown.half) > 0.01 || this.worn(cascade, now)) due = Math.max(due, 1);
    const turned = shown.sun.angleTo(sun);
    if (turned > 0.004) due = Math.max(due, 1 + turned * 100);
    return due;
  }

  /** `eye`: in the scene; `ground`: the land's height under it; `sun`: towards it; `strength`: 0 no shadows (by night). */
  update(renderer: THREE.WebGLRenderer, scene: THREE.Object3D, eye: THREE.Vector3, ground: number, sun: THREE.Vector3, strength: number, now = performance.now()) {
    // (before the eye has its place there is nothing to draw the maps round)
    if (!Number.isFinite(eye.x + eye.y + eye.z + ground)) return;
    const { uShadowParams, uNearParams } = this.uniforms, dt = Math.min(0.1, Math.max(0.001, (now - this.clock) / 1000));
    this.clock = now;
    // (taken at once: a hundred megabytes more in the middle of a flight are a jerk)
    if (!this.roomy) { this.roomy = true; for (const { maps } of this.cascades) for (const { inside } of maps) { const target = inside.ensureTarget(); renderer.initRenderTarget(target); onlyDepth(renderer, target); } }
    if (strength < 0.01) { uShadowParams.value.x = uNearParams.value.x = 0; this.last.x = NaN; this.ready = this.settled = true; return; }
    // (a leap to another place is no way)
    const gone = this.last.distanceTo(eye);
    if (gone < 100) this.way.lerp(this.last.subVectors(eye, this.last).divideScalar(dt), 0.25); else this.way.set(0, 0, 0);
    this.last.copy(eye);
    // (an eye that rushes by close to the ground makes out no more than one higher up, and would outrun a small map)
    const height = Math.max(eye.y - ground, this.way.length() * RUSH);
    for (const cascade of this.cascades) cascade.rise(height);

    if (this.waiting.length && this.waiting.every((program) => program.isReady())) { this.waiting = []; if (this.work) this.work.piece = 0; }
    this.settled = false;
    if (!this.waiting.length) {
      // a frame's share of the work, more of it when the eye outruns it, and all at once where it has leapt out of the map
      for (let done = 0; done < 64; done++) {
        const dues = this.cascades.map((cascade) => this.due(cascade, eye, ground, sun, now)), most = Math.max(...dues);
        if (!this.work) {
          if (most < 1) { if (!done) this.settled = !this.mend(renderer, scene, now); break; }
          this.work = { cascade: this.cascades[dues.indexOf(most)], piece: 0 };
        }
        const lost = !this.unseen && this.cascades.some((cascade) => !cascade.maps[0].drawn || this.room(cascade, eye) < cascade.maps[0].half * 0.2);
        if (!lost && done >= (this.unseen ? 2 : Math.min(4, Math.floor(most) || 1))) break;
        this.piece(renderer, scene, eye, ground, sun, now);
        if (this.waiting.length) break;
      }
    }
    this.show(eye, strength, dt);
  }

  /** How far round the eye the map in use reaches. */
  private room({ maps: [shown] }: Cascade, eye: THREE.Vector3) { return 0.97 * shown.half - Math.hypot(eye.x - shown.at.x, eye.z - shown.at.z); }

  /** One piece of the map in work; the last one puts it in use. */
  private piece(renderer: THREE.WebGLRenderer, scene: THREE.Object3D, eye: THREE.Vector3, ground: number, sun: THREE.Vector3, now: number) {
    const work = this.work!, { cascade } = work, [, next] = cascade.maps, { size, cut, bits } = cascade.kind, { inside } = next;
    if (!work.piece) {
      const half = next.half = cascade.half, ahead = this.way.length() * cut ** 2 / 30 + Math.min(LEAD * half, this.way.length() * 2);
      next.at.set(eye.x, ground, eye.z);
      if (ahead > 0.5) next.at.addScaledVector(this.way, Math.min(ahead, 0.3 * half) / this.way.length()).setY(ground);
      next.sun.copy(sun).normalize();
      next.shadow.setLook({ size, bits, half, steps: 0, ...depthFor(half, next.sun.y, ground) }, 4);
      inside.center.copy(next.at); inside.sun.copy(next.sun);
      inside.aim();
      next.matrix.copy(next.own.uShadowMatrix.value);
      next.texel = next.own.uShadowParams.value.y;
      cascade.dirty = next.moved = false; next.stale = next.mending = 0; next.by = Infinity;
    }
    if (!this.draw(renderer, scene, cascade, next, work.piece)) { work.piece = 0; return; }
    if (++work.piece < cut ** 2) return;
    next.drawn = true; next.drawnAt = now;
    cascade.maps.reverse();
    this.work = null;
  }

  /** One piece of a map in use drawn again where it is, if something over it has changed; false if there is none. */
  private mend(renderer: THREE.WebGLRenderer, scene: THREE.Object3D, now: number) {
    for (const cascade of this.cascades) {
      const [shown] = cascade.maps;
      if (!this.ripe(shown, now)) continue;
      // (what comes meanwhile waits for the next time: in a flight squares come one after another)
      if (!shown.mending) { shown.mending = shown.stale; shown.stale = 0; shown.by = Infinity; }
      const lowest = shown.mending & -shown.mending;
      if (this.draw(renderer, scene, cascade, shown, 31 - Math.clz32(lowest))) shown.mending &= ~lowest;
      if (!shown.mending) shown.drawnAt = now;
      return true;
    }
    return false;
  }

  /** The `n`th piece of `map`, as its light looks now. False: a shader was not ready, and something may be missing. */
  private draw(renderer: THREE.WebGLRenderer, scene: THREE.Object3D, { kind: { size, cut } }: Cascade, map: ShadeMap, n: number) {
    // the light sees the whole square as ever; only this piece of it is wiped and drawn, with what stands over it
    const { inside } = map, target = inside.ensureTarget(), { camera } = inside, i = n % cut, j = Math.floor(n / cut), side = 2 * map.half / cut, left = i * side - map.half, low = j * side - map.half;
    this.clip.multiplyMatrices(this.turn.makeOrthographic(left, left + side, low + side, low, camera.near, camera.far), camera.matrixWorldInverse);
    inside.frustum.setFromProjectionMatrix(this.clip);
    this.cast(this.clip, map.texel < 0.1 ? 1 : map.texel < 0.36 ? 2 : 3, camera);
    target.scissorTest = true;
    target.scissor.set(Math.floor(i * size / cut), Math.floor(j * size / cut), Math.ceil(size / cut), Math.ceil(size / cut));
    inside.draw(renderer, scene);
    this.pieces++;
    if (inside.waiting.length) { this.waiting = inside.waiting.slice(); return false; }
    map.stale &= ~(1 << n);
    return true;
  }

  private show(eye: THREE.Vector3, strength: number, dt: number) {
    const { near, wide, uniforms: u } = this;
    this.ready ||= this.cascades.every(({ maps: [shown] }) => shown.drawn);
    for (const cascade of this.cascades) {
      const most = SHOWN * cascade.maps[0].half, room = cascade.maps[0].drawn ? Math.max(0, Math.min(most, this.room(cascade, eye))) : 0;
      // (drawn in at once where the map ends, let out again little by little)
      cascade.shown = Math.min(room, cascade.shown ? cascade.shown + most * dt : room);
    }
    const put = (cascade: Cascade, map: { value: THREE.DepthTexture }, matrix: { value: THREE.Matrix4 }, area: { value: THREE.Vector4 }, params: { value: THREE.Vector4 }, share: number) => {
      const [shown] = cascade.maps, on = cascade.shown > 1;
      map.value = on ? shown.own.uShadowMap.value : NO_SHADOW_MAP;
      matrix.value.copy(shown.matrix);
      area.value.set(eye.x, eye.z, cascade.shown * 0.74, Math.max(1, cascade.shown));
      params.value.set(on ? share : 0, shown.texel, shown.own.uShadowParams.value.z, this.reads === 8 ? 2 : 1);
    };
    put(wide, u.uShadowMap, u.uShadowMatrix, u.uShadowArea, u.uShadowParams, strength);
    put(near, u.uNearMap, u.uNearMatrix, u.uNearArea, u.uNearParams, 1);
  }

  /** The scene's floating origin moves: the maps in use stay on the land. */
  setOrigin(x01: number, y01: number, metresPer01: number) {
    const was = this.origin;
    this.origin = [x01, y01, metresPer01];
    if (!was) return;
    // from the new metres to the old
    const k = was[2] / metresPer01, dx = (x01 - was[0]) * was[2], dz = (y01 - was[1]) * was[2], to = new THREE.Matrix4().makeScale(k, 1, k).setPosition(dx, 0, dz), here = (p: THREE.Vector3) => p.set((p.x - dx) / k, p.y, (p.z - dz) / k);
    for (const { maps } of this.cascades) for (const map of maps) { map.matrix.multiply(to); here(map.at); map.moved = true; }
    here(this.last);
    if (this.work) this.work.piece = 0;
  }

  /** The graphics card has lost everything. */
  forget() {
    this.work = null; this.waiting = []; this.ready = this.roomy = false;
    for (const { maps } of this.cascades) for (const map of maps) { map.drawn = false; map.shadow.resetContext(); }
  }

  /** `scene`: what has thrown shadows. Each map has its own copy of the material of all that, and the renderer, which outlives them, would keep them with all they hold. */
  dispose(scene: THREE.Object3D) {
    const cast = new Set<THREE.Material>();
    scene.traverse((it) => { const mesh = it as THREE.Mesh; if (mesh.isMesh && mesh.castShadow) for (const material of [mesh.material].flat()) cast.add(material); });
    for (const { maps } of this.cascades) for (const map of maps) { for (const material of cast) map.shadow.forget(material); map.shadow.dispose(); }
    this.uniforms.uShadowMap.value = this.uniforms.uNearMap.value = NO_SHADOW_MAP;
    this.uniforms.uShadowParams.value.x = this.uniforms.uNearParams.value.x = 0;
  }
}
