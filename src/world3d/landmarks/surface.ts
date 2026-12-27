import * as THREE from 'three';
import { ATLAS } from '../map/buildingAtlas.ts';

// What a landmark's faces are made of. The models carry only plain colours by name (stone, roof,
// glass…); drawn so, a cathedral looked like cut paper. Here each name gets its matter: courses of
// stone or brick, tiles, sheets of metal, panes that mirror the sky, patches of tone as weather
// leaves them. And each model gets a coarse map of how shut in its places are (occlusionOf): deep
// porches, courts, the foot of a wall and the underside of a ledge are darker than an open wall.
// All of it runs in one shader program (simpleLit's LANDMARK), so a new landmark compiles nothing.

export type Matter = {
  /** building texture (ATLAS), metres to a tile of it, how strongly it shows */
  m: number; tile: number; strength: number;
  /** patches and streaks of tone, 0..1 */
  weather: number;
  /** how much it mirrors the sky as glass does, and as metal does */
  glass: number; metal: number;
  /** 1: grass, white in winter where snow lies on the ground round it */
  turf?: number;
};
const of = (m: number, tile: number, strength: number, weather: number, glass = 0, metal = 0): Matter => ({ m, tile, strength, weather, glass, metal });

const ASHLAR = of(ATLAS.stone, 4.4, 0.62, 1), MARBLE = of(ATLAS.stone, 5.2, 0.3, 0.75), ROUGH = of(ATLAS.stone, 7, 0.85, 1);
const CARVED = of(ATLAS.plaster, 3, 0.7, 0.8), PLASTER = of(ATLAS.plaster, 4, 0.9, 0.7), CONCRETE = of(ATLAS.concrete, 8, 0.6, 0.8);
const BRICK = of(ATLAS.brick, 2, 0.75, 0.9), TILES = of(ATLAS.barrel, 3.4, 0.8, 0.8), SLATE = of(ATLAS.slate, 3.4, 0.75, 0.7);
const SHEET = of(ATLAS.metal, 4.5, 0.6, 0.8, 0, 0.22), PAINTED = of(ATLAS.plaster, 3, 0.4, 0.35), GOLD = of(ATLAS.metal, 5, 0.3, 0.3, 0, 1);
const GLASS = of(ATLAS.plaster, 4, 0, 0.15, 1), WATER = of(ATLAS.plaster, 6, 0, 0.3, 0.8), EARTH = of(ATLAS.bitumen, 7, 0.45, 1), TURF: Matter = { ...EARTH, turf: 1 };

const BY_NAME: [RegExp, Matter][] = [
  [/^(glass|pane|screen|tube)$/, GLASS], [/^(water|bath)$/, WATER],
  [/^(gold|gilt|brass|star|silver|enamel)$/, GOLD],
  [/brick/, BRICK], [/^tile$/, TILES], [/^slate$/, SLATE],
  [/^(lead|copper|steel|iron\w*|bronze|metal|flat|saucer|panel|seam|fin|rib|ribs|frame|rail|cable|mast\w*)$/, SHEET],
  [/^(marble|casing|granite|porphyry|fresh|pale|recess|inlay)$/, MARBLE],
  [/^grass$/, TURF], [/^(sand\w*|earth|garden|paving)$/, EARTH],
  [/^(rock|rough|sarsen\w*|bluestone|altar|cellar|foot)$/, ROUGH],
  [/^(stone\w*|ashlar|old|base|basement|pier|arch|shaft|shade|under|inside|grey|band|warm)$/, ASHLAR],
  [/^(concrete\w*|pylon|leg)$/, CONCRETE],
  [/^(trim|oldTrim|relief|frieze|crest|dome|shell)$/, CARVED],
  [/^(wall|plaster|white|pink|ochre|red|blue|green|yellow|lime|orange|rose|navy|vermilion|fresco)$/, PLASTER],
];

/** What a named colour of a landmark's palette is made of; a roof tells by its colour (red: tiles, green: copper, pale: stone). */
export function matterOf(name: string, colour: string): Matter {
  for (const [names, matter] of BY_NAME) if (names.test(name)) return matter;
  if (/^(roof|ridge|eaves)$/.test(name)) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
    if (r > b * 1.35 && r > g * 1.18) return TILES;
    if (g > r * 1.06 && g >= b) return SHEET;
    return (r + g + b) / 3 > 150 ? CARVED : SLATE;
  }
  return PAINTED;
}

/**
 * The windows among a model's flat panes of glass (attribute aPane): where a point lies in its window, along the wall and up
 * from the middle, half the width, and half the height with the rise of the arch in one number (paneShape in the shader).
 * The shader sinks each into the wall by these. Glass that turns a corner, great glass walls and roofs stay as they are.
 */
export function markPanes(geometry: THREE.BufferGeometry) {
  const p = geometry.getAttribute('position') as THREE.InterleavedBufferAttribute, a = p.data.array, S = p.data.stride, n = p.count, T = n / 3 | 0;
  const root = new Int32Array(T), turned = new Uint8Array(T), top = (i: number) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  for (let t = 0; t < T; t++) root[t] = t;
  // corners that meet, by a table of their places to 2 mm
  let size = 1024;
  while (size < n * 2) size *= 2;
  const table = new Int32Array(size).fill(-1), at = new Int32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const o = i * S, x = at[i * 3] = Math.round(a[o] * 500), y = at[i * 3 + 1] = Math.round(a[o + 1] * 500), z = at[i * 3 + 2] = Math.round(a[o + 2] * 500), t = i / 3 | 0;
    let h = Math.imul(x, 0x9e3779b1); h = Math.imul(h ^ (h >>> 15) ^ y, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13) ^ z, 0xc2b2ae35);
    let slot = (h ^ (h >>> 16)) & (size - 1);
    let met = table[slot];
    while (met >= 0 && (at[met * 3] !== x || at[met * 3 + 1] !== y || at[met * 3 + 2] !== z)) met = table[slot = (slot + 1) & (size - 1)];
    if (met < 0) { table[slot] = i; continue; }
    const m = met * S, other = met / 3 | 0;
    if (a[o + 3] * a[m + 3] + a[o + 4] * a[m + 4] + a[o + 5] * a[m + 5] < 0.999) turned[t] = turned[other] = 1; else root[top(t)] = top(other);
  }
  // each window's box along its wall and up it, and how high its sides run before the arch begins
  const corner = new Uint8Array(T), low = new Float32Array(T).fill(1e9), high = new Float32Array(T).fill(-1e9), foot = new Float32Array(T).fill(1e9), head = new Float32Array(T).fill(-1e9), spring = new Float32Array(T).fill(-1e9), along = new Float32Array(n);
  for (let t = 0; t < T; t++) if (turned[t] || Math.abs(a[t * 3 * S + 4]) > 0.2) corner[top(t)] = 1;
  for (let i = 0; i < n; i++) {
    const r = top(i / 3 | 0), b = r * 3 * S, u = along[i] = a[i * S + 2] * a[b + 3] - a[i * S] * a[b + 5], y = a[i * S + 1];
    if (u < low[r]) low[r] = u; if (u > high[r]) high[r] = u; if (y < foot[r]) foot[r] = y; if (y > head[r]) head[r] = y;
  }
  for (let i = 0; i < n; i++) { const r = top(i / 3 | 0), y = a[i * S + 1]; if (y > spring[r] && Math.min(along[i] - low[r], high[r] - along[i]) < 0.02) spring[r] = y; }
  const out = new Float32Array(n * 4);
  let found = 0;
  for (let i = 0; i < n; i++) {
    const r = top(i / 3 | 0), w = (high[r] - low[r]) / 2, h = (head[r] - foot[r]) / 2;
    if (corner[r] || w < 0.2 || h < 0.3 || w > 3.2 || h > 9) continue;
    out[i * 4] = along[i] - (low[r] + high[r]) / 2; out[i * 4 + 1] = a[i * S + 1] - (foot[r] + head[r]) / 2; out[i * 4 + 2] = w;
    out[i * 4 + 3] = Math.round(h * 100) + Math.min(0.99, Math.max(0, (head[r] - spring[r]) / (2 * h)));
    found++;
  }
  if (found) geometry.setAttribute('aPane', new THREE.BufferAttribute(out, 4));
}

/** The map of a model's shut-in places, as the shader reads it. `uShutOn` is 0 until it is made. */
export type Shut = { uShut: { value: THREE.Data3DTexture }; uShutMin: { value: THREE.Vector3 }; uShutSize: { value: THREE.Vector3 }; uShutOn: { value: number }; uShutStep: { value: number } };

const volume = (data: Uint8Array<ArrayBuffer>, w: number, h: number, d: number, repeat = false) => {
  const texture = new THREE.Data3DTexture(data, w, h, d);
  texture.format = THREE.RedFormat;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  if (repeat) texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
};
let empty: THREE.Data3DTexture | null = null, grain: THREE.Data3DTexture | null = null;
/** Smooth noise that repeats every 32 cells, one for all: the patches of tone. */
export function grainTexture() {
  if (grain) return grain;
  const data = new Uint8Array(32 ** 3);
  let s = 20261224;
  for (let i = 0; i < data.length; i++) { s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; data[i] = (s ^ (s >>> 13)) >>> 24; }
  return grain = volume(data, 32, 32, 32, true);
}
export const noShut = (): Shut => ({
  uShut: { value: empty ??= volume(new Uint8Array(1), 1, 1, 1) }, uShutMin: { value: new THREE.Vector3() }, uShutSize: { value: new THREE.Vector3(1, 1, 1) }, uShutOn: { value: 0 }, uShutStep: { value: 1 },
});

/** Cells in the map of one model, at most: half a megabyte. */
const CELLS = 380_000;

type Volume = { data: Uint8Array<ArrayBuffer>; w: number; h: number; d: number; step: number; min: THREE.Vector3 };

/** Every cell the faces pass through, then blurred: how much stands round a point, 0..255. In small pieces of work. */
export function* shutVolume(geometries: Iterable<THREE.BufferGeometry>): Generator<void, Volume> {
  const list = [...geometries], box = new THREE.Box3();
  for (const g of list) { if (!g.boundingBox) g.computeBoundingBox(); box.union(g.boundingBox!); }
  // the ground is at 0: what is under it is not seen
  box.min.y = Math.max(box.min.y, Math.min(-1, box.max.y - 1));
  const size = box.getSize(new THREE.Vector3());
  let step = 0.8;
  // (four cells of air all round, for the blur)
  while ((size.x / step + 8) * (size.y / step + 8) * (size.z / step + 8) > CELLS) step *= 1.06;
  box.expandByScalar(step * 4);
  box.getSize(size);
  const w = Math.ceil(size.x / step), h = Math.ceil(size.y / step), d = Math.ceil(size.z / step), layer = w * h;
  let cells = new Float32Array(layer * d);
  const { x: x0, y: y0, z: z0 } = box.min, k = 1 / step;
  let work = 0;
  for (const g of list) {
    const p = g.getAttribute('position');
    const array = p instanceof THREE.InterleavedBufferAttribute ? p.data.array : p.array, stride = p instanceof THREE.InterleavedBufferAttribute ? p.data.stride : 3;
    for (let i = 0; i + 2 < p.count; i += 3) {
      const a = i * stride, b = a + stride, c = b + stride;
      const ax = (array[a] - x0) * k, ay = (array[a + 1] - y0) * k, az = (array[a + 2] - z0) * k;
      const bx = (array[b] - x0) * k - ax, by = (array[b + 1] - y0) * k - ay, bz = (array[b + 2] - z0) * k - az;
      const cx = (array[c] - x0) * k - ax, cy = (array[c + 1] - y0) * k - ay, cz = (array[c + 2] - z0) * k - az;
      const nu = Math.max(1, Math.ceil(Math.sqrt(bx * bx + by * by + bz * bz) * 1.3)), nv = Math.max(1, Math.ceil(Math.sqrt(cx * cx + cy * cy + cz * cz) * 1.3));
      for (let u = 0; u <= nu; u++) {
        const s = u / nu, most = Math.floor((1 - s) * nv);
        for (let v = 0; v <= most; v++) {
          const t = v / nv, y = Math.floor(ay + by * s + cy * t);
          if (y < 0 || y >= h) continue;
          const x = Math.floor(ax + bx * s + cx * t), z = Math.floor(az + bz * s + cz * t);
          if (x >= 0 && z >= 0 && x < w && z < d) cells[x + y * w + z * layer] = 1;
        }
      }
      if ((work += 4 + nu * nv) > 40_000) { work = 0; yield; }
    }
  }
  // the ground itself shuts in what stands on it
  const ground = Math.floor(-y0 * k - 0.5);
  if (ground >= 0 && ground < h) for (let z = 0; z < d; z++) cells.fill(1, z * layer + ground * w, z * layer + ground * w + w);
  // a box of five cells twice along each axis: a soft bell four cells wide on either side
  let spare = new Float32Array(cells.length);
  yield;
  for (let pass = 0; pass < 2; pass++) for (const [n, stride, blocks, block] of [[w, 1, h * d, w], [h, w, d, layer], [d, layer, 1, cells.length]]) {
    for (let b = 0; b < blocks; b++) {
      const o = b * block;
      // `stride` lines side by side, each step over the memory in order
      for (let i = 0; i < n; i++) {
        const to = o + i * stride, lo = Math.max(0, i - 2), hi = Math.min(n - 1, i + 2);
        for (let e = 0; e < stride; e++) {
          let sum = 0;
          for (let q = lo; q <= hi; q++) sum += cells[o + q * stride + e];
          spare[to + e] = sum * 0.2;
        }
        if ((work += stride * 2) > 40_000) { work = 0; yield; }
      }
    }
    [cells, spare] = [spare, cells];
  }
  const data = new Uint8Array(cells.length);
  for (let i = 0; i < data.length; i++) data[i] = Math.min(255, cells[i] * 340);
  return { data, w, h, d, step, min: box.min };
}

/** Makes the map of a model from its middle level and hands it to the model's materials; then its shade comes in softly. */
export function* fillShut(shut: Shut, geometries: Iterable<THREE.BufferGeometry>): Generator<void, void> {
  const { data, w, h, d, step, min } = yield* shutVolume(geometries);
  shut.uShut.value = volume(data, w, h, d);
  shut.uShutMin.value.copy(min);
  shut.uShutSize.value.set(w * step, h * step, d * step);
  shut.uShutStep.value = step;
  shut.uShutOn.value = 1;
}
export function dropShut(shut: Shut) { if (shut.uShut.value !== empty) shut.uShut.value.dispose(); }

/** Everything under `root` in its bare colours again: for a look at the forms alone, and to compare. */
export function plainSurface(root: THREE.Object3D) {
  root.traverse((node) => {
    const { uniforms } = ((node as THREE.Mesh).material ?? {}) as THREE.ShaderMaterial;
    if (!uniforms?.uMatter) return;
    uniforms.uMatter.value.set(0, 1, 0, 0);
    uniforms.uGloss.value.set(0, 0);
    uniforms.uShutOn.value = 0;
  });
}

export const LANDMARK_VERTEX = /* glsl */ `
  varying vec3 vPlan;
  varying vec3 vPlanN;
  attribute vec4 aPane;
  varying vec2 vPaneAt;
  varying vec3 vPane;     // half the width, half the height, the rise of the arch; 0: no window
`;

/** Needs ATLAS_GLSL, skyLight, uSun, uSunColor, uAmbient before it. */
export const LANDMARK_FRAGMENT = /* glsl */ `
  precision highp sampler3D;
  uniform vec4 uMatter;   // texture, metres to a tile, strength, weather
  uniform vec2 uGloss;    // glass, metal
  uniform float uTurf;    // grass
  uniform float uSnow;
  uniform sampler3D uGrain;
  uniform sampler3D uShut;
  uniform vec3 uShutMin;
  uniform vec3 uShutSize;
  uniform float uShutOn;
  uniform float uShutStep;
  varying vec3 vPlan;
  varying vec3 vPlanN;
  varying vec2 vPaneAt;
  varying vec3 vPane;
  // The colour of the matter at this point: along the wall and up it (on a slope: up the slope)
  vec3 matter(vec3 color, vec3 n, float dist) {
    float flatness = smoothstep(0.93, 0.985, abs(n.y));
    vec2 along = normalize(vec2(-n.z, n.x) + vec2(1e-5, 0.0));
    float rise = max(sqrt(max(0.0, 1.0 - n.y * n.y)), 0.2);
    vec2 at = mix(vec2(dot(vPlan.xz, along), -vPlan.y / rise), vPlan.xz, step(0.5, flatness));
    if (uAtlasOn > 0.5 && uMatter.z > 0.0 && dist < 900.0) color *= mix(1.0, 2.0 * atlasShade(uMatter.x, at / uMatter.y), uMatter.z);
    // patches some 5 m wide, finer ones in them, and what the rain draws down the walls
    float wide = texture(uGrain, vPlan / 165.0).r - 0.5;
    float fine = texture(uGrain, vPlan / 31.0 + 0.37).r - 0.5;
    float rain = texture(uGrain, vec3(vPlan.x / 26.0, vPlan.y / 420.0, vPlan.z / 26.0)).r;
    float w = uMatter.w;
    color *= 1.0 + w * (wide * 0.42 + fine * 0.2);
    color *= mix(vec3(1.0), vec3(1.0) + vec3(0.16, 0.02, -0.16) * wide * 2.0, w * 0.6);
    color *= 1.0 - w * 0.24 * smoothstep(0.52, 0.86, rain) * (1.0 - flatness);
    // the same snow as on the map's own grass (map/materials.ts)
    return mix(color, vec3(0.892, 0.916, 0.941), uTurf * uSeason.w * uSnow * smoothstep(0.0, 0.2, n.y));
  }
  // How open a point is: 1 on a plain wall, down to about a half deep in a porch
  float openness(vec3 n) {
    if (uShutOn < 0.5) return 1.0;
    vec3 at = (vPlan + n * uShutStep * 1.7 - uShutMin) / uShutSize;
    float shut = texture(uShut, at).r * 0.75;
    return 1.0 - 0.58 * smoothstep(0.17, 0.52, shut);
  }
  // What it mirrors: panes the sky and the far land, each hung a little differently; metal in its own colour
  vec3 mirrored(vec3 color, vec3 tone, vec3 n, float open, float sunSeen) {
    if (uGloss.x + uGloss.y <= 0.0) return color;
    vec3 ray = normalize(vWorld - uCameraPos);
    vec2 along = normalize(vec2(-vPlanN.z, vPlanN.x) + vec2(1e-5, 0.0));
    vec2 cell = vec2(1.3, 1.9), spot = vec2(dot(vPlan.xz, along), vPlan.y), grid = spot / cell, pane = floor(grid);
    if (vPane.x > 0.0) {
      // a window's own bars: one down its middle, the others even from edge to edge
      vec2 many = vec2(2.0 * max(1.0, floor(vPane.x / 1.3 + 0.5)), vPane.y < 0.6 ? 2.0 : max(3.0, floor(vPane.y * 2.0 / 1.6 + 0.5)));
      cell = 2.0 * vPane.xy / many;
      grid = (vPaneAt + vPane.xy) / cell;
      pane = floor(grid) + floor((spot - vPaneAt) / 0.37 + 0.5) * 7.0;
    }
    // the bars between the panes: about 7 cm, lost in the distance
    vec2 bar = abs(fract(grid) - 0.5) * cell, wide = fwidth(grid) * cell;
    vec2 on = smoothstep(cell * 0.5 - 0.035 - wide, cell * 0.5 - 0.035 + wide * 0.2, bar);
    float bars = max(on.x, on.y) * (1.0 - smoothstep(0.25, 0.9, max(wide.x, wide.y))) * (1.0 - step(0.7, abs(vPlanN.y))) * step(0.9, uGloss.x);
    vec2 hang = fract(sin(vec2(dot(pane, vec2(127.1, 311.7)), dot(pane, vec2(269.5, 183.3)))) * 43758.5453) - 0.5;
    // (only windows have panes: water is one sheet)
    float glazed = step(0.9, uGloss.x);
    vec3 m = normalize(n + glazed * uGloss.x * 0.07 * vec3(hang.x, hang.y, -hang.x));
    vec3 back = reflect(ray, m);
    vec3 sky = skyLight(normalize(vec3(back.x, abs(back.y) + 0.02, back.z)));
    vec3 seen = back.y > 0.0 ? sky : mix(sky, uAmbient * vec3(0.36, 0.36, 0.33), min(1.0, -back.y * 5.0));
    float edge = pow(1.0 - max(dot(m, -ray), 0.0), 4.0);
    float glint = pow(max(dot(back, uSun), 0.0), 60.0) * sunSeen;
    // behind each pane its own dusk
    color *= mix(1.0, 0.72 + 0.5 * fract(hang.x * 7.3 + hang.y * 3.1), uGloss.x * glazed);
    color = mix(color, seen * open, uGloss.x * (0.16 + 0.62 * edge));
    color *= 1.0 - 0.5 * bars;
    color = mix(color, color * 0.55 + seen * tone * 1.15 * open, uGloss.y * (0.55 + 0.3 * edge));
    return color + uSunColor * glint * (uGloss.x * 0.9 + uGloss.y * 1.1 * tone);
  }
  // How far inside the window's opening a point of its plane is, metres
  float inOpening(vec2 p) {
    float spring = vPane.y - vPane.z, edge = min(vPane.x - abs(p.x), p.y + vPane.y);
    if (vPane.z < 0.05 || p.y < spring) return min(edge, vPane.y - p.y);
    return min(edge, (1.0 - length(vec2(p.x / vPane.x, (p.y - spring) / vPane.z))) * min(vPane.x, vPane.z));
  }
  // A window's glass lies a hand's breadth deep: past its edge the eye meets the jamb, the lintel or the sill, and the
  // edge throws its shadow on the glass
  vec3 sunk(vec3 color, vec3 n, float sunSeen, float dist) {
    float near = 1.0 - smoothstep(110.0, 220.0, dist);
    if (vPane.x <= 0.0 || near <= 0.0) return color;
    float deep = min(0.26, vPane.x * 0.45);
    vec2 t = normalize(vec2(-n.z, n.x) + vec2(1e-5, 0.0));
    vec3 ray = normalize(vWorld - uCameraPos);
    vec2 at = vPaneAt + vec2(dot(ray.xz, t), ray.y) / max(-dot(ray, n), 0.12) * deep;
    float aa = max(fwidth(vPaneAt.x), fwidth(vPaneAt.y)), edge = inOpening(at);
    float glass = smoothstep(-aa, aa, edge), facing = max(dot(n, uSun), 0.0);
    float lit = smoothstep(-aa - 0.02, aa + 0.02, inOpening(at + vec2(dot(uSun.xz, t), uSun.y) / max(facing, 0.12) * deep)) * step(0.001, facing);
    vec3 pane = color * mix(0.66, 1.0, smoothstep(0.0, 0.22, edge)) * mix(1.0, mix(0.68, 1.06, lit), sunSeen * step(0.001, facing));
    // which side of the opening it is: the sill is light, the lintel dark
    float up = step(abs(at.x) - vPane.x, abs(at.y) - vPane.y);
    float side = mix(0.72, at.y > 0.0 ? 0.46 : 1.0, up);
    vec3 jamb = vec3(0.6, 0.57, 0.51) * (uAmbient * side + uSunColor * 0.4 * facing * sunSeen * (side - 0.4));
    return mix(color, mix(jamb, pane, glass), near);
  }
`;
