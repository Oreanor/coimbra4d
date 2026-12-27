import * as THREE from 'three';
import { FAR_PLANES, FAR_STEP, HOME, NEAR_ZOOM, RINGS, nearTiles, ringSide } from './coimbra.ts';
import type { BaseUniforms } from '../src/world3d/map/materials.ts';
import { COMMON } from '../src/world3d/map/shaders/common.ts';
import { atEase, atOnce } from './breath.ts';
import { dried, plainUniform } from './dryGrass.ts';

// The land beyond the near tiles of a place that is looked at from anywhere (coimbra.ts): rings of a
// coarser and coarser grid out to the horizon, each with a hole where the finer one lies. All of it is
// one file of heights and of what covers them (scripts/land.mjs), and it never changes.

/**
 * The air over open country. The near tiles take the haze of the game's shaders, the way squared; past
 * `join` that would close like a curtain, so from there on what is left of the light goes by the same share a
 * kilometre, as it does in clear air: hills stand behind hills for tens of kilometres.
 */
export const OPEN_AIR = { near: 0, far: 17_000, join: 4500, lift: 0, most: 0, land: 0, even: 1 };
/** the eye sees this far, m */
export const OPEN_SIGHT = 95_000;
const joined = (OPEN_AIR.join / OPEN_AIR.far) ** 2;
/** so many metres on, the light left falls to 1/e: the slope of the near haze where the two meet */
const FADE = (1 - joined) * OPEN_AIR.far ** 2 / (2 * OPEN_AIR.join);

/** The share of haze before a point `d` m away, as the far land has it (`airShare` below). */
export const airShare = (d: number) => d < OPEN_AIR.join ? (d / OPEN_AIR.far) ** 2 : 1 - (1 - joined) * Math.exp(-(d - OPEN_AIR.join) / FADE);

/** The earth falls away from the eye, the air bends the sight a little after it: twice this radius, m. */
const FALL = 2 * 7_400_000;
/** the cloth hung from the inner rim of a ring, m: the finer land's edge is not quite where the coarse one's is */
const HEM = 70;

export type FarGrid = { side: number; heights: Int16Array; kinds: Uint8Array };

/** The file taken apart, a grid a ring. */
export function readFarLand(data: Uint8Array): FarGrid[] {
  let at = 0;
  const grids = RINGS.map((ring) => {
    const side = ringSide(ring), n = side * side, plane = (p: number) => data.subarray(at + p * n, at + (p + 1) * n);
    if (data.length < at + FAR_PLANES * n) throw new Error('far land: the file is short');
    const low = plane(0), top = plane(1), of = [plane(2), plane(3), plane(4)], heights = new Int16Array(n), kinds = new Uint8Array(4 * n);
    for (let i = 0, h = 0; i < n; i++) {
      h = (h + (low[i] | top[i] << 8)) << 16 >> 16;
      heights[i] = h;
      for (let p = 0; p < 3; p++) kinds[4 * i + p] = of[p][i];
    }
    at += FAR_PLANES * n;
    return { side, heights, kinds };
  });
  if (at !== data.length) throw new Error('far land: the file is of another make');
  return grids;
}

/**
 * The points and faces of a ring, in metres from its own north-west corner, as chunks to leave out what is behind the
 * eye. Its outer rim lies on the coarser ring's edge, point for point: between two of those the heights go straight.
 */
export const ringGeometry = (index: number, grids: FarGrid[], hole: (x: number, y: number) => boolean) => atOnce(ringWork(index, grids, hole));
/** … chunk by chunk */
function* ringWork(index: number, grids: FarGrid[], hole: (x: number, y: number) => boolean) {
  const ring = RINGS[index], { side, heights, kinds } = grids[index], coarse = RINGS[index + 1], w = 1 / ring.cells;
  const height = new Float32Array(heights.length);
  for (let i = 0; i < height.length; i++) height[i] = heights[i] * FAR_STEP;
  if (coarse) {
    const outer = grids[index + 1], ratio = ring.cells / coarse.cells, first = (coarse.half - ring.half) * coarse.cells;
    const over = (i: number, j: number) => {
      const u = first + i / ratio, v = first + j / ratio, a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b;
      const at = (x: number, y: number) => outer.heights[Math.min(outer.side - 1, y) * outer.side + Math.min(outer.side - 1, x)] * FAR_STEP;
      return (at(a, b) * (1 - s) + at(a + 1, b) * s) * (1 - t) + (at(a, b + 1) * (1 - s) + at(a + 1, b + 1) * s) * t;
    };
    for (let i = 0; i < side; i++) for (const [x, y] of [[i, 0], [i, side - 1], [0, i], [side - 1, i]]) height[y * side + x] = over(x, y);
  }
  // open: the finer land, or the near tiles, lie there
  const x0 = HOME.x - ring.half, y0 = HOME.y - ring.half, inner = RINGS[index - 1];
  const open = (i: number, j: number) => {
    const x = Math.floor(x0 + (i + 0.5) * w), y = Math.floor(y0 + (j + 0.5) * w);
    return inner ? Math.max(Math.abs(x - HOME.x), Math.abs(y - HOME.y)) <= inner.half : hole(x, y);
  };
  const metre = tileMetres(), point = (i: number, j: number) => height[Math.max(0, Math.min(side - 1, j)) * side + Math.max(0, Math.min(side - 1, i))];
  const parts = 6, chunks: { position: Float32Array; normal: Float32Array; kind: Uint8Array; index: Uint32Array }[] = [];
  for (let cy = 0; cy < parts; cy++) for (let cx = 0; cx < parts; cx++) {
    yield;
    const position: number[] = [], normal: number[] = [], kind: number[] = [], faces: number[] = [], known = new Map<number, number>();
    const add = (i: number, j: number, drop = 0) => {
      const key = (j * side + i) * 2 + (drop ? 1 : 0), old = known.get(key);
      if (old != null) return old;
      const id = position.length / 3, m = j * side + i, run = 2 * w * metre;
      position.push(i * w * metre, height[m] - drop, j * w * metre);
      const nx = (point(i - 1, j) - point(i + 1, j)) / run, nz = (point(i, j - 1) - point(i, j + 1)) / run, len = Math.hypot(nx, 1, nz);
      normal.push(nx / len, 1 / len, nz / len);
      kind.push(kinds[4 * m], kinds[4 * m + 1], kinds[4 * m + 2], 0);
      known.set(key, id);
      return id;
    };
    const from = (c: number) => Math.round(c * (side - 1) / parts);
    for (let j = from(cy); j < from(cy + 1); j++) for (let i = from(cx); i < from(cx + 1); i++) {
      if (open(i, j)) continue;
      const a = add(i, j), b = add(i + 1, j), c = add(i, j + 1), d = add(i + 1, j + 1);
      faces.push(a, c, b, b, c, d);
      for (const [di, dj, p, q] of [[0, -1, [i, j], [i + 1, j]], [0, 1, [i, j + 1], [i + 1, j + 1]], [-1, 0, [i, j], [i, j + 1]], [1, 0, [i + 1, j], [i + 1, j + 1]]] as [number, number, [number, number], [number, number]][]) {
        if (i + di < 0 || j + dj < 0 || i + di >= side - 1 || j + dj >= side - 1 || !open(i + di, j + dj)) continue;
        const e = add(...p), f = add(...q), g = add(...p, HEM), h = add(...q, HEM);
        faces.push(e, g, f, f, g, h);
      }
    }
    if (faces.length) chunks.push({ position: new Float32Array(position), normal: new Float32Array(normal), kind: new Uint8Array(kind), index: new Uint32Array(faces) });
  }
  return { x0, y0, chunks };
}

const tileMetres = () => 40_075_016.7 * Math.cos(Math.atan(Math.sinh(Math.PI * (1 - 2 * (HOME.y + 0.5) / 2 ** NEAR_ZOOM)))) / 2 ** NEAR_ZOOM;

const VERTEX = /* glsl */ `
  uniform float uExag;
  uniform vec3 uCameraPos;
  uniform vec2 uCorner;   // the ring's corner from the forum's tile, m
  attribute vec4 aKind;
  varying vec4 vKind;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vPlace;
  void main() {
    vKind = aKind;
    vNormal = normal;
    vPlace = position.xz + uCorner;
    vec4 world = modelMatrix * vec4(position.x, position.y * uExag, position.z, 1.0);
    vWorld = world.xyz;
    float past = max(0.0, distance(world.xz, uCameraPos.xz) - ${OPEN_AIR.join.toFixed(1)});
    world.y -= past * past / ${FALL.toFixed(1)};
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAGMENT = /* glsl */ `
  ${COMMON}
  ${dried()}
  varying vec4 vKind;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vPlace;
  float airShare(float d) {
    float s = d / ${OPEN_AIR.far.toFixed(1)};
    return d < ${OPEN_AIR.join.toFixed(1)} ? s * s : 1.0 - ${(1 - joined).toFixed(6)} * exp(-(d - ${OPEN_AIR.join.toFixed(1)}) / ${FADE.toFixed(1)});
  }
  void main() {
    float away = distance(vWorld, uCameraPos), foot = fwidth(vPlace.x) + fwidth(vPlace.y);
    vec3 n = normalize(vNormal);
    // fields, till a pixel holds several of them; then only their share
    vec2 plot = vPlace / 135.0 + vec2(vnoise(vPlace / 260.0), vnoise(vPlace / 260.0 + 31.7)) * 1.5;
    float seen = 1.0 - smoothstep(40.0, 150.0, foot), one = hash2(floor(plot));
    float earth = mix(vKind.y, step(one, vKind.y), seen);
    float broad = vnoise(vPlace / 420.0) - 0.5, fine = (vnoise(vPlace / 34.0) - 0.5) * (1.0 - smoothstep(10.0, 40.0, foot));
    vec3 grass = vec3(0.555, 0.655, 0.40) * (vec3(0.985, 0.955, 0.95) + vec3(0.17, 0.09, 0.03) * broad);
    grass *= 1.0 + (hash2(floor(plot) + 7.0) - 0.5) * 0.12 * seen;
    grass = dried(grass, drySlope(vWorld.y + 6.0) * clamp(0.56 + 0.5 * broad, 0.12, 0.86));
    vec3 albedo = mix(grass, vec3(0.722, 0.627, 0.494), earth);
    float trees = smoothstep(0.2, 0.75, vKind.x + (broad + fine) * 0.35 * step(0.02, vKind.x));
    albedo = mix(albedo, vec3(0.345, 0.375, 0.228) * (1.0 + 0.5 * fine + 0.18 * broad), trees);
    float sunOn = max(dot(n, uSun), 0.0) * cloudSun(vWorld);
    vec3 light = uAmbient * 0.9 + uSunColor * 0.55 * sunOn;
    vec3 color = moonSurface(toLinear(albedo)) * light / 0.91;
    float water = smoothstep(0.35, 0.65, vKind.z);
    vec3 ray = (vWorld - uCameraPos) / max(away, 0.01);
    if (water > 0.0) {
      // (from so far off it is the pale low sky that lies in it, and its sand shows through)
      vec3 back = skyLight(normalize(vec3(ray.x, abs(ray.y) * 0.6 + 0.03, ray.z)));
      color = mix(color, mix(toLinear(vec3(0.40, 0.47, 0.44)) * light, back, 0.35 + 0.5 * pow(1.0 - abs(ray.y), 4.0)), water);
    }
    gl_FragColor = linearToOutputTexel(vec4(mix(color, skyLight(ray), airShare(away)), 1.0));
  }
`;

export class FarLand {
  readonly group = new THREE.Group();
  private readonly meshes: { mesh: THREE.Mesh; x01: number; y01: number }[] = [];
  private readonly materials: THREE.ShaderMaterial[] = [];
  ready = false;
  private gone = false;
  private readonly plain = plainUniform();

  constructor(private readonly uniforms: BaseUniforms, url: string, private readonly onLoad: (error?: unknown) => void) {
    this.group.matrixAutoUpdate = false;
    void this.load(url);
  }

  private async load(url: string) {
    try {
      const response = await fetch(url, { signal: this.leaving.signal });
      if (!response.ok || !response.body) throw new Error(`far land: ${response.status}`);
      const packed = new Uint8Array(await response.arrayBuffer());
      // (a server may have unpacked it on the way: the name ends in .gz)
      const data = packed[0] === 0x1f && packed[1] === 0x8b
        ? new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : packed;
      if (this.gone) return;
      await this.build(readFarLand(data));
      if (this.gone) return;
      this.ready = true;
      this.onLoad();
    } catch (error) { if (!this.gone) this.onLoad(error); }
  }

  private async build(grids: FarGrid[]) {
    const near = new Set(nearTiles().map(({ tile }) => `${tile.x}/${tile.y}`)), tile = tileMetres(), n = 2 ** NEAR_ZOOM;
    for (const r of RINGS.keys()) {
      const ring = await atEase(ringWork(r, grids, (x, y) => near.has(`${x}/${y}`)), () => this.gone);
      if (!ring) return;
      const { x0, y0, chunks } = ring;
      const material = new THREE.ShaderMaterial({ name: 'FarLand', vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide,
        uniforms: { ...this.uniforms, ...this.plain, uCorner: { value: new THREE.Vector2(x0 - HOME.x, y0 - HOME.y).multiplyScalar(tile) } } });
      this.materials.push(material);
      for (const part of chunks) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(part.position, 3));
        geometry.setAttribute('normal', new THREE.BufferAttribute(part.normal, 3));
        geometry.setAttribute('aKind', new THREE.BufferAttribute(part.kind, 4, true));
        geometry.setIndex(new THREE.BufferAttribute(part.index, 1));
        const mesh = new THREE.Mesh(geometry, material);
        // with the land, under everything on it, and furthest first to be hidden (opaqueOrder.ts)
        mesh.renderOrder = -4;
        geometry.computeBoundingSphere();
        geometry.boundingSphere!.radius += 600; // (the shader lowers it with the curve of the earth)
        mesh.matrixAutoUpdate = false;
        this.group.add(mesh);
        this.meshes.push({ mesh, x01: x0 / n, y01: y0 / n });
      }
    }
    if (this.origin) this.setOrigin(...this.origin);
  }

  private origin: [number, number, number] | null = null;
  /** The scene's floating origin, as WorldTiles has it. */
  setOrigin(x01: number, y01: number, metresPer01: number) {
    this.origin = [x01, y01, metresPer01];
    const scale = metresPer01 / 2 ** NEAR_ZOOM / tileMetres();
    for (const { mesh, x01: x, y01: y } of this.meshes) {
      mesh.position.set((x - x01) * metresPer01, 0, (y - y01) * metresPer01);
      mesh.scale.set(scale, 1, scale);
      mesh.updateMatrix();
      mesh.matrixWorld.copy(mesh.matrix); // (the group and the scene stand at nought)
    }
  }

  /** what is still on its way is not wanted once it is gone */
  private readonly leaving = new AbortController();
  dispose() {
    this.leaving.abort();
    this.gone = true;
    for (const { mesh } of this.meshes) mesh.geometry.dispose();
    for (const material of this.materials) material.dispose();
  }
}
