import * as THREE from 'three';
import { CLOUD_PICTURE } from '../cloudPicture.ts';
import { atEase, atOnce } from '../breath.ts';
import type { BaseUniforms } from '../../src/world3d/map/materials.ts';
import { COMMON } from '../../src/world3d/map/shaders/common.ts';
import { by, type Level } from './level.ts';
import { WATER } from '../../cities/environment.ts';
import { rgb } from '../../cities/climate.ts';

// The Mondego in a dry summer: wide, shallow and slow, over pale sand. The engine's water is a deep blue one in the comic way;
// here its material gets a shader of its own. What is seen of a river is mostly not its own colour: from the bank it is the sky,
// the clouds and the trees over the water, broken up by ripples; looked down on it is the sand under a brown-green water.
//
// Two pictures are worked out once and only read afterwards: ripples that repeat (`rippleData`), and a chart of the river
// (`chartOf`), made from the water's own faces: how deep it is, how far along and across the current. So it goes with
// whatever course and level the river is given.

// ---- ripples --------------------------------------------------------------------

/** texels a side of the ripples, and the longest and shortest waves in them, as so many to a side */
const RIPPLES = 256, WAVES = { from: 3, to: 44, count: 84 };

/** So that everybody has the same river. */
export function dice(seed: number) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9) >>> 0; const t = Math.imul(s ^ s >>> 12, 0x297a2d39); return ((t ^ t >>> 15) >>> 0) / 4294967296; };
}

/**
 * A piece of ruffled water that fits on to itself, four numbers a point: the slope each way, its square, and the height. The
 * slopes are 1 on the whole (as a mean square), the height too. The square is what is left to tell of ripples too small to be
 * seen one by one, once the smaller copies of the picture have averaged them away: how rough the water is there.
 */
export function rippleData(size = RIPPLES) {
  const out = new Float32Array(size * size * 4), wave = Float32Array.from({ length: size }, (_, i) => Math.cos(i / size * 2 * Math.PI)), any = dice(4711);
  for (let n = 0; n < WAVES.count; n++) {
    const k = WAVES.from * (WAVES.to / WAVES.from) ** (n / (WAVES.count - 1)), turn = (any() + any() + any() - 1.5) * 1.5;
    const kx = Math.round(k * Math.cos(turn)), kz = Math.round(k * Math.sin(turn)), phase = Math.floor(any() * size), length = Math.hypot(kx, kz) || 1;
    // (as steep in the large as in the small, only the finest a little less)
    const steep = (0.7 + 0.6 * any()) / (1 + (k / 30) ** 2), high = steep / length;
    for (let j = 0, m = 0; j < size; j++) for (let i = 0; i < size; i++, m += 4) {
      const at = kx * i + kz * j + phase, s = wave[(at + (size >> 2)) & (size - 1)]; // −sin
      out[m] += steep * kx / length * s; out[m + 1] += steep * kz / length * s; out[m + 3] += high * wave[at & (size - 1)];
    }
  }
  let slope = 0, height = 0;
  for (let m = 0; m < out.length; m += 4) { slope += out[m] ** 2 + out[m + 1] ** 2; height += out[m + 3] ** 2; }
  const a = Math.sqrt(out.length / 4 / slope), b = Math.sqrt(out.length / 4 / height);
  for (let m = 0; m < out.length; m += 4) { out[m] *= a; out[m + 1] *= a; out[m + 2] = out[m] ** 2 + out[m + 1] ** 2; out[m + 3] *= b; }
  return out;
}

// ---- the chart of the river --------------------------------------------------------

/** Faces of water: of each point east and south (m, in one frame for all), its level and how far the bank is, m. */
export type WaterFaces = { points: Float32Array; faces: ArrayLike<number> };
export type Chart = {
  /** the north-west corner, and a cell's side, m */
  x: number; z: number; cell: number; wide: number; high: number;
  /** of each cell: the depth out in the stream, m (the bank's own slope is not in it); metres down the current (nought near the middle of the chart); metres to the left bank; metres to the right one and one more, nought where nothing is charted */
  data: Float32Array;
};
/** the cells are no smaller than this, m, and no more than so many a side */
const CELL = 8, MOST = 1024;
/** a bank is no further than this, m, for the numbers on the card */
const FAR = 4000;
/** what the engine says of a stream's shore, everywhere: it has none (WorldTiles.ts) */
const BROOK = 3;

const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const knot = (i: number, j: number) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** 0 … 1, smooth, a knot a unit */
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
  return (knot(i, j) * (1 - u) + knot(i + 1, j) * u) * (1 - v) + (knot(i, j + 1) * (1 - u) + knot(i + 1, j + 1) * u) * v;
};

/**
 * How deep the summer river is `s` m down the current, `u` (0 … 1) of its width from the left bank and `n` m from it. Nobody has sounded the old
 * river: this is how rivers over sand lie, one channel that swings from side to side, and long bars beside it with hardly any water on them.
 */
export function depthAt(s: number, u: number, n: number) {
  const channel = 0.5 + 0.26 * Math.sin(s / 235 + 0.9) + 0.11 * Math.sin(s / 101 + 4), deep = Math.exp(-(((u - channel) / 0.2) ** 2));
  const bars = noise(s / 185 + 0.35 * noise(s / 70, n / 40), n / 34) * 0.6 + noise(s / 74 + 9.2, n / 15 + 3.1) * 0.28 + noise(s / 31, n / 7.5) * 0.12;
  const bar = smooth(0.46, 0.68, bars + 0.1 * Math.abs(u - channel)) * (1 - 0.85 * deep);
  return Math.max(0.1, 0.74 + 1.3 * deep + 0.35 * (noise(s / 120 + 40, n / 50) - 0.5) - bar * 0.58);
}

/** Which cells of a grid are water, and its level there. */
function pour({ points, faces }: WaterFaces, x0: number, z0: number, cell: number, wide: number, wet: Uint8Array, height: Float32Array) {
  for (let t = 0; t < faces.length; t += 3) {
    const a = 4 * faces[t], b = 4 * faces[t + 1], c = 4 * faces[t + 2];
    const ax = (points[a] - x0) / cell - 0.5, az = (points[a + 1] - z0) / cell - 0.5, bx = (points[b] - x0) / cell - 0.5, bz = (points[b + 1] - z0) / cell - 0.5, cx = (points[c] - x0) / cell - 0.5, cz = (points[c + 1] - z0) / cell - 0.5;
    const area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (Math.abs(area) < 1e-9) continue;
    const i0 = Math.ceil(Math.min(ax, bx, cx)), i1 = Math.floor(Math.max(ax, bx, cx)), j0 = Math.ceil(Math.min(az, bz, cz)), j1 = Math.floor(Math.max(az, bz, cz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = ((bx - i) * (cz - j) - (bz - j) * (cx - i)) / area, v = ((cx - i) * (az - j) - (cz - j) * (ax - i)) / area, w = 1 - u - v;
      if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
      wet[j * wide + i] = 1; height[j * wide + i] = u * points[a + 2] + v * points[b + 2] + w * points[c + 2];
    }
  }
}

/** The way through the water from some cells, in cells; and the cells in the order they are come to. `near`: the eight round each, the straight ones first, −1 is land. */
function spread(near: Int32Array, from: number[]) {
  const all = near.length / 8, d = new Float32Array(all).fill(Infinity), rings: number[][] = [from], order: number[] = [], been = new Uint8Array(all);
  for (const c of from) d[c] = 0;
  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    if (ring) for (const c of ring) {
      if (been[c]) continue; // (come to again, nearer)
      been[c] = 1; order.push(c);
      for (let k = 0; k < 8; k++) {
        const o = near[8 * c + k], next = d[c] + (k < 4 ? 1 : Math.SQRT2);
        if (o < 0 || next >= d[o] - 1e-4) continue;
        d[o] = next;
        const at = Math.floor(next * 2);
        while (rings.length <= at) rings.push([]);
        rings[at].push(o);
      }
    }
  }
  return { d, order };
}

/** Draws the lines across the current square to the banks, as what flows evenly has them; the two ends stay. */
function even(near: Int32Array, s: Float32Array, order: number[], long: number, passes: number) {
  for (let pass = 0; pass < passes; pass++) for (let q = 0; q < order.length; q++) {
    const c = order[pass % 2 ? order.length - 1 - q : q], own = s[c];
    if (own < 6 || own > long - 6) continue;
    let sum = 0, n = 0;
    for (let k = 8 * c; k < 8 * c + 4; k++) { const o = near[k]; if (o >= 0) { sum += s[o]; n++; } }
    if (n) s[c] = own + (sum / n - own) * 1.7;
  }
}

/** The cells by the left bank and by the right one, looking the way `s` grows. */
function banksOf(near: Int32Array, s: Float32Array, order: number[], place: number[], id: Int32Array, wide: number) {
  const left: number[] = [], right: number[] = [];
  for (const c of order) {
    if (near[8 * c] >= 0 && near[8 * c + 1] >= 0 && near[8 * c + 2] >= 0 && near[8 * c + 3] >= 0) continue;
    let ox = 0, oz = 0, fx = 0, fz = 0;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const o = id[place[c] + j * wide + i];
      if (o < 0) { ox += i; oz += j; } else if (s[o] < Infinity) { fx += i * (s[o] - s[c]); fz += j * (s[o] - s[c]); }
    }
    const side = (fx * oz - fz * ox) / (Math.sqrt((fx * fx + fz * fz) * (ox * ox + oz * oz)) || 1);
    if (Math.abs(side) > 0.4) (side < 0 ? left : right).push(c);
  }
  return { left, right };
}

/** The chart of all the water in hand; null if there is none worth it. */
export const chartOf = (parts: WaterFaces[]): Chart | null => atOnce(charting(parts));
/** … piece by piece */
function* charting(parts: WaterFaces[]): Generator<void, Chart | null> {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const { points } of parts) for (let i = 0; i < points.length; i += 4) { x0 = Math.min(x0, points[i]); x1 = Math.max(x1, points[i]); z0 = Math.min(z0, points[i + 1]); z1 = Math.max(z1, points[i + 1]); }
  if (!(x1 > x0 && z1 > z0)) return null;
  // (a rim of land all round, so that the looks to the sides stay in it)
  const cell = Math.max(CELL, Math.max(x1 - x0, z1 - z0) / (MOST - 12)), rim = 5;
  x0 -= rim * cell; z0 -= rim * cell;
  const wide = Math.ceil((x1 - x0) / cell) + rim, high = Math.ceil((z1 - z0) / cell) + rim, count = wide * high;
  const wet = new Uint8Array(count), height = new Float32Array(count);
  for (const part of parts) { pour(part, x0, z0, cell, wide, wet, height); yield; }
  // from here on only the water: `place` in the grid, and what is round each
  const step = [1, -1, wide, -wide, wide + 1, wide - 1, 1 - wide, -wide - 1], place: number[] = [], id = new Int32Array(count).fill(-1);
  for (let m = 0; m < count; m++) if (wet[m]) { id[m] = place.length; place.push(m); }
  const all = place.length, near = new Int32Array(all * 8), data = new Float32Array(count * 4), done = new Uint8Array(count), known = new Uint8Array(all);
  for (let c = 0; c < all; c++) for (let k = 0; k < 8; k++) near[8 * c + k] = id[place[c] + step[k]];
  yield;
  for (let seed = 0; seed < all; seed++) {
    if (known[seed]) continue;
    // On level reaches prefer the upstream direction supplied by the city.
    const { order } = spread(near, [seed]), one = order.at(-1)!, two = spread(near, [one]).order.at(-1)!;
    yield;
    for (const c of order) known[c] = 1;
    const p = place[one], q = place[two], rise = (height[p] - height[q]) * 1000 +
      WATER.upstream[1] * (Math.floor(p / wide) - Math.floor(q / wide)) + WATER.upstream[0] * (p % wide - q % wide);
    const { d: s, order: down } = spread(near, [rise > 0 ? one : two]), long = s[down.at(-1)!], pond = long < 20;
    yield;
    if (!pond) even(near, s, down, long, 50);
    yield;
    const { left, right } = banksOf(near, s, down, place, id, wide), dl = spread(near, left).d, dr = spread(near, right).d, width = down.length / Math.max(1, long) * cell;
    yield;
    // (counted from the middle of the chart: the numbers on the card are fine only near nought)
    let middle = 0, least = Infinity;
    for (const c of down) { const off = Math.hypot(place[c] % wide - wide / 2, Math.floor(place[c] / wide) - high / 2); if (off < least) { least = off; middle = s[c] * cell; } }
    for (const c of down) {
      const a = Math.min(dl[c], FAR / cell), b = Math.min(dr[c], FAR / cell), u = (a + 0.5) / (a + b + 1), along = s[c] * cell, m = place[c];
      data[4 * m] = pond ? 0.7 : depthAt(along, u, u * width);
      data[4 * m + 1] = along - middle; data[4 * m + 2] = (a + 0.5) * cell; data[4 * m + 3] = (b + 0.5) * cell + 1; done[m] = 1;
    }
  }
  // a few cells on over the banks, so that nothing is mixed with nought at the water's edge
  for (let round = 0, edge = place; round < 3; round++) {
    yield;
    const next = new Set<number>();
    for (const m of edge) for (const k of step) if (!done[m + k]) next.add(m + k);
    for (const m of next) {
      let n = 0;
      for (const k of step) if (done[m + k]) { n++; for (let i = 0; i < 4; i++) data[4 * m + i] += data[4 * (m + k) + i]; }
      for (let i = 0; i < 4; i++) data[4 * m + i] /= n;
    }
    for (const m of next) done[m] = 1;
    edge = [...next];
  }
  return { x: x0, z: z0, cell, wide, high, data };
}

// ---- the shader ---------------------------------------------------------------------

/** the clouds' own numbers (lib/CloudSky.ts): how its picture is laid out and what is written in it */
const CLOUDS = /* glsl */ `
  ${CLOUD_PICTURE}
  uniform sampler2D uCloudNow;
  uniform sampler2D uCloudBefore;
  uniform float uCloudFresh;
  uniform vec3 uCloudLit;
  uniform vec3 uCloudShade;
  uniform float uCloudOn;
  // what is over the land along a ray: the sky and the clouds before it
  vec3 heaven(vec3 ray) {
    vec3 dir = skyward(ray), back = skyAt(dir);
    if (uCloudOn < 0.5) return back;
    vec2 at = vec2(atan(dir.z, dir.x) / 6.28318531 + 0.5, clamp(sqrt(max(asin(clamp(dir.y, 0.0, 1.0)), 0.0) / 1.5707963), 0.0005, 0.9995));
    vec4 c = cloudPicture(uCloudNow, uCloudBefore, at, uCloudFresh);
    vec3 cloud = uCloudLit * (c.r * c.r * 8.0) + uCloudShade * (c.g * c.g);
    return back * (1.0 - c.a) + mix(cloud, back * c.a, 1.0 - exp(-c.b * c.b * 2.14));
  }
`;

/**
 * The banks in the water: the last frame, walked through along the ray (map/screenMirror.ts keeps it and says where it was seen from).
 * The engine's own walk is made for wet streets, in small steps from the first metre on. Over a river there is nothing to meet before the
 * bank, and that is as far off as the chart of the shore says; from there on the steps grow till they are out of the picture.
 */
const mirror = (steps: number) => /* glsl */ `
  #ifdef SCREEN_MIRROR
  uniform sampler2D uMirrorMap;
  uniform mat4 uMirrorClip;
  uniform vec3 uMirrorEye;
  uniform float uMirrorOn;
  vec4 banks(vec3 from, vec3 ray, float first, float blur) {
    if (uMirrorOn < 0.5) return vec4(0.0);
    vec4 here = uMirrorClip * vec4(from, 1.0), go = uMirrorClip * vec4(ray, 0.0);
    vec3 off = from - uMirrorEye;
    ivec2 size = textureSize(uMirrorMap, 0);
    float grow = exp2(log2(3200.0 / first) / ${steps.toFixed(1)}), before = first * 0.6;
    float t = first * mix(1.0, grow, fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))));
    vec2 uv = vec2(-1.0);
    float hider = 1e9;
    bool met = false, past = false;
    for (int i = 0; i < ${steps}; i++) {
      vec4 c = here + go * t;
      if (c.w <= 0.0) break;
      vec2 at = c.xy / c.w * 0.5 + 0.5;
      if (at.y <= 0.0 || at.y >= 1.0) break;
      // (a bank goes on past the side of the picture much as it was)
      at.x = clamp(at.x, 0.002, 0.998);
      float deep = texelFetch(uMirrorMap, ivec2(at * vec2(size)), 0).a, behind = length(off + ray * t) - deep;
      if (behind > 0.004 * t + 0.02) {
        // (a tree on the near bank hides the hill the ray meets: it is met where the ray comes out from behind the tree, or there would be sky under it)
        past = deep > hider * 1.5;
        met = past || behind < (t - before) * 1.3 + 1.5;
        hider = min(hider, deep);
      }
      uv = at;
      if (met) break;
      before = t; t *= grow;
    }
    if (!met) return vec4(0.0);
    if (!past) for (int k = 0; k < 5; k++) {
      float middle = 0.5 * (before + t);
      vec4 c = here + go * middle;
      vec2 at = c.xy / max(c.w, 1e-4) * 0.5 + 0.5;
      if (length(off + ray * middle) > texelFetch(uMirrorMap, ivec2(clamp(at, 0.0, 0.9999) * vec2(size)), 0).a) { t = middle; uv = at; } else before = middle;
    }
    return vec4(textureLod(uMirrorMap, uv, blur).rgb, smoothstep(0.0, 0.04, min(uv.y, 1.0 - uv.y)));
  }
  #endif
`;

const VERTEX = /* glsl */ `
  uniform float uExag;
  uniform float uDetailScale;
  uniform vec2 uWorldShift;
  uniform vec4 uChartAt;
  attribute float aGround;
  attribute float aShore;
  varying float vShore;
  varying float vBrook;
  varying vec3 vWorld;
  varying vec2 vPlace; // metres from the chart's corner: near nought, for the digits
  void main() {
    // a stream's own shore is everywhere the same, its banks' (brookEdge) is written a hundred higher
    vShore = aShore > 90.0 ? aShore - 100.0 : aShore;
    vBrook = aShore > 90.0 || aShore == ${BROOK}.0 ? 1.0 : 0.0;
    vec4 world = modelMatrix * vec4(position.x, position.y + aGround * uExag, position.z, 1.0);
    vWorld = world.xyz;
    vPlace = world.xz * uDetailScale + uWorldShift - uChartAt.xy;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * The banks in the water where there is no picture of them to read: as far off as the chart says and a strand's width more, up to a height
 * that goes up and down along the shore, trees or bare grass by the same measure.
 */
const SHORELINE = /* glsl */ `
  vec4 shoreline(vec4 chart, vec2 p, vec3 ray) {
    vec2 run = vec2(texture2D(uChart, (p + vec2(14.0, 0.0)) * uChartAt.zw).y, texture2D(uChart, (p + vec2(0.0, 14.0)) * uChartAt.zw).y) - chart.y;
    float level = max(length(ray.xz), 1e-3), side;
    run /= max(length(run), 1e-3);
    side = dot(ray.xz / level, vec2(run.y, -run.x));
    float off = min((side > 0.0 ? chart.z : chart.w) / max(abs(side), 0.02), 900.0), along = chart.y + off * dot(ray.xz / level, run);
    float stand = texture2D(uRipples, vec2(along / 310.0, side > 0.0 ? 0.2 : 0.7)).a, high = 7.0 + 4.0 * smoothstep(-0.8, 1.2, stand);
    return vec4(mix(vec3(0.26, 0.24, 0.10), vec3(0.055, 0.085, 0.025), smoothstep(-0.7, 0.7, stand)), 1.0 - smoothstep(0.55, 1.25, (off + 14.0) * ray.y / level / high));
  }
`;

/** Out from the bank so far, m, the water is not laid over the land but let into it, and this far up on the sand it is damp. */
const LIP = 1.6, DAMP = 2.8;
/** half a stream's ribbon as the engine lays it, and how far its bank goes out over the grass, m */
const HALF = 1.28, BRINK = 1.2;
/** its pieces go over one another so far at each end, m, or there would be gaps where it bends */
const LAP = 0.15;

/** `edge`: the strip along the bank, blended into the land that is there: what it adds, and how much of the land's own light it leaves. */
const FRAGMENT = (level: Level, edge: boolean) => /* glsl */ `
  ${COMMON}
  ${CLOUDS}
  ${mirror(by(level, 10, 14, 20))}
  uniform sampler2D uRipples;
  uniform sampler2D uChart;
  uniform vec4 uChartAt;
  uniform sampler2D uDetail;
  varying float vShore;
  varying float vBrook;
  varying vec3 vWorld;
  varying vec2 vPlace;

  // Ripples turned by an angle (its cosine and sine), so many metres to a picture, going (m/s) with their own wind. (Taken a little coarser
  // than could be: what is as fine as a point of the picture glitters when the eye moves. It is still told, as roughness.)
  vec4 ripples(vec2 p, vec2 turn, float metres, vec2 going) {
    vec4 r = texture2D(uRipples, (vec2(dot(p, turn), dot(p, vec2(-turn.y, turn.x))) - going * uClock) / metres, 0.6);
    r.xy = r.x * turn + r.y * vec2(-turn.y, turn.x);
    return r;
  }

  ${level === 'low' ? SHORELINE : ''}
  void main() {
    if (vShore ${edge ? '>=' : '<'} ${LIP.toFixed(2)}) discard;
    vec3 toEye = uCameraPos - vWorld;
    float dist = length(toEye);
    toEye /= dist;
    vec2 p = vPlace;

    // where this is in the river
    vec4 chart = texture2D(uChart, p * uChartAt.zw);
    bool brook = vBrook > 0.99;
    vec2 flow = brook || chart.a < 0.5 ? p : chart.yz;
    float deep = chart.a < 0.5 ? 0.5 : chart.x;
    // the water ends a little before the map says, further here than there and not quite still; up from there the sand is wet
    float uneven = clamp(texture2D(uRipples, p / (brook ? 7.3 : 17.0)).a, -1.8, 1.8);
    float out_ = vShore - (brook ? 0.42 + 0.25 * uneven : 0.55 + 0.2 * uneven + 0.04 * sin(uClock * 0.9 + 5.0 * uneven));

    // Breezes: patches where the water is ruffled, drawn out along the river and slowly going down it; calm between them
    float broad = texture2D(uRipples, vec2(flow.x - uClock * ${WATER.speed.toFixed(6)}, flow.y * 3.1) / 1450.0).a;
    float patchy = texture2D(uRipples, vec2(flow.x - uClock * ${(WATER.speed * 6 / 7).toFixed(6)}, flow.y * 2.3) / 390.0 + 0.37).a;
    float breeze = smoothstep(-0.9, 1.1, broad * 0.8 + patchy * 0.55);
    // by the bank and over the shoals it is stiller
    breeze *= 0.25 + 0.75 * smoothstep(1.0, 16.0, vShore);

    // small ripples of several sizes, going their own ways over a slow swelling of the current
    vec3 steep = brook ? vec3(0.02, 0.03, 0.01) : vec3(mix(0.007, 0.038, breeze), mix(0.004, 0.038, breeze), 0.010 + 0.010 * breeze);
    vec4 a = ripples(p, vec2(0.848, 0.530), 7.9, vec2(0.34, 0.03)), b = ripples(p, vec2(0.996, -0.087), 2.7, vec2(0.21, -0.04)), c = ripples(p, vec2(0.485, -0.875), 33.0, vec2(0.42, 0.05));
    vec2 slope = a.xy * steep.x + b.xy * steep.y + c.xy * steep.z;
    // what is too small to be seen from here goes into the roughness
    float lost = steep.x * steep.x * max(a.z - dot(a.xy, a.xy), 0.0) + steep.y * steep.y * max(b.z - dot(b.xy, b.xy), 0.0) + steep.z * steep.z * max(c.z - dot(c.xy, c.xy), 0.0);
    float rough = sqrt(lost);

    // ---- under water ----
    vec2 away = -toEye.xz / max(length(toEye.xz), 1e-4);
    float down = max(toEye.y, 0.02), under = sqrt(1.0 - 0.565 * (1.0 - down * down)); // (the way down through the water, bent)
    // the bed: over the chart's shoals go tongues of sand, great and small, that rise slowly down the current and end in a steep front; all of it runs out at the bank
    float bend = textureLod(uRipples, vec2(flow.x * 0.13, flow.y) / 210.0 + 0.11, 4.0).a, curl = textureLod(uRipples, vec2(flow.y, flow.x * 0.35) / 88.0 + vec2(0.4, 0.0), 4.0).a;
    vec2 along = fract(vec2(flow.x / 128.0 + 0.42 * bend + 0.16 * curl, flow.x / 41.0 + 0.55 * curl - 0.4 * bend));
    vec2 tongue = smoothstep(vec2(0.0), vec2(0.85, 0.8), along) - smoothstep(vec2(0.9, 0.84), vec2(1.0), along);
    float h = brook ? 0.24 * (1.0 - exp(-max(out_, 0.0) * 2.6)) : max(deep + (0.52 * (0.46 - tongue.x) + 0.12 * (0.5 - tongue.y)) * smoothstep(0.0, 9.0, out_), 0.05) * (1.0 - exp(-max(out_, 0.0) * 0.16));
    float sunSeen = sunShadowStill(vWorld, vec3(0.0, 1.0, 0.0)), sunVis = cloudSun(vWorld) * sunSeen;
    vec3 light = (uAmbient * 0.9 * shadeSky(sunSeen) + uSunColor * 0.55 * max(uSun.y, 0.0) * sunVis) / 0.91;
    vec2 at = p + away * min(h, 2.0) * sqrt(1.0 - under * under) / under + slope * min(h, 1.5) * 1.6;
    float near = 1.0 - smoothstep(16.0, 90.0, dist);
    // the way down and up again: what is red goes first, then what is blue, as in water with a little of the hills' earth in it
    const vec3 MURK = ${rgb(WATER.absorption)};
    vec3 clear = exp(-MURK * h * (1.0 / under + 1.0));
    // the sun drawn together by the ripples: a net of light over the shallows
    float net = 1.0;
    ${level === 'low' ? '' : `float close = 1.0 - smoothstep(9.0, 45.0, dist);
    if (close > 0.0 && h < 1.4) {
      float n1 = texture2D(uRipples, (at + uClock * vec2(0.11, 0.05)) / 2.9).a, n2 = texture2D(uRipples, (at.yx - uClock * vec2(0.06, 0.10)) / 2.3 + 0.3).a;
      float line = (1.0 - min(abs(n1) * 0.5, 1.0)) * (1.0 - min(abs(n2) * 0.5, 1.0)); // (two nets, brightest where they cross)
      net += close * sunVis * smoothstep(0.03, 0.2, h) * exp(-h * 1.6) * (1.25 * line * line - 0.27) * min(uSunColor.g, 1.0);
    }`}
    vec3 murk = moonSurface(${rgb(WATER.colour)}) * light;
    // the sand: its grain (looked up twice, once turned, or its pattern would show), the ridges the current leaves on it, and weed where it is deeper, combed down the current
    float grain = max(texture2D(uDetail, at / 9.0).g + texture2D(uDetail, vec2(at.x * 0.8 - at.y * 0.6, at.x * 0.6 + at.y * 0.8) / 12.7).g - 1.0, -0.3) * 0.75 * near;
    float ridge = ripples(at, vec2(0.40, 0.917), 11.0, vec2(0.0)).a * near;
    vec3 sand = vec3(0.665, 0.625, 0.455) * (1.0 + 0.28 * grain + 0.035 * ridge + 0.02 * curl);
    // (by the bank it is silt)
    sand = toLinear(mix(sand, vec3(0.475, 0.425, 0.315) * (1.0 + 0.5 * grain), 0.6 * (1.0 - smoothstep(0.1, 3.2 + uneven, out_))));
    float weed = smoothstep(-0.3, 2.2, texture2D(uRipples, vec2(flow.x * 0.16, flow.y) / 71.0 + 0.7).a) * smoothstep(0.4, 1.3, h) * 0.45;
    // (wet sand is darker than dry)
    float dry = smoothstep(0.0, brook ? 0.8 : 1.9 + 0.35 * uneven, -out_), tone = mix(0.64, 1.0, max(dry, 0.75 * smoothstep(0.0, 0.8, out_)));
    // (a stream has gravel under it, a hand of mossy earth at its side, and then what grows by water: that hides where the ribbon ends)
    if (brook) sand = toLinear(mix(mix(vec3(0.42, 0.455, 0.295) * (1.0 + 0.25 * grain), vec3(0.395, 0.39, 0.265), smoothstep(-0.42, -0.1, out_ + 0.35 * grain)), vec3(0.51, 0.46, 0.345), smoothstep(-0.05, 0.45, out_)) * (1.0 + 0.5 * grain + 0.04 * ridge));
    // (from afar a stream is not its water but the line of rushes along it)
    float rushes = brook ? 0.8 * smoothstep(110.0, 420.0, dist) : 0.0;
    vec3 bed = moonSurface(mix(mix(sand * tone, vec3(0.10, 0.11, 0.045), weed) * net, toLinear(vec3(0.44, 0.46, 0.285)), rushes)) * light;

    // ---- what is mirrored ----
    vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
    float facing = max(dot(n, toEye), 0.015);
    float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0 * exp(-1.9 * rough)) / (1.0 + 13.0 * pow(rough, 1.5)) * (1.0 - rushes);
    vec3 ray = reflect(-toEye, n);
    // (seen along the water, it is the sides of the ripples turned to the eye that show, and they mirror what is higher up: so the breezes are blue under a hill)
    ray.y = abs(ray.y) + rough * mix(0.6, 1.9, exp(-9.0 * toEye.y));
    ray = normalize(ray);
    vec3 image = heaven(ray);
    ${level === 'low' ? `if (chart.a > 0.5) {
      vec4 land = shoreline(chart, p, ray);
      image = mix(image, land.rgb * light, land.a);
    }` : ''}
    #ifdef SCREEN_MIRROR
    if (fresnel > 0.03) {
      float first = max(0.4, (min(vShore, 58.0) - 1.0) * 0.9 / max(length(ray.xz), 0.2));
      vec4 seen = banks(vWorld, ray, first, clamp(log2(1.0 + rough * 60.0), 0.0, 3.5));
      // (a little darker and cooler than the banks themselves, as they are in any river: the water is told from the land by it)
      image = mix(image, seen.rgb * vec3(0.75, 0.84, 0.92), seen.a);
    }
    #endif

    // ---- the sun on the water ----
    vec3 halfway = normalize(uSun + toEye);
    vec2 miss = slope + halfway.xz / max(halfway.y, 0.05);
    float spread = lost + 0.00035;
    float share = exp(-dot(miss, miss) / spread) / (3.1416 * spread);
    float glint = (0.02 + 0.98 * pow(1.0 - max(dot(toEye, halfway), 0.0), 5.0)) * share / (4.0 * max(toEye.y, 0.12) * pow(halfway.y, 4.0));
    vec3 sun = uSunColor * 2.8 * (1.0 - exp(-0.6 * glint)) * sunVis * mix(0.35, 1.0, smoothstep(0.05, 0.35, uSunColor.r)); // (the moon's path is a fainter one)

    ${edge ? `// ---- the edge: the last of the water, wet sand, damp sand, and then the land that is there ----
    float own = brook ? 1.0 - smoothstep(0.4, 0.95, -vShore + 0.12 * uneven + 0.6 * grain) : smoothstep(0.0, 0.45, vShore), film = max(smoothstep(-0.03, 0.3, out_), 0.3 * exp(min(out_, 0.0) * 6.0)), kept = 1.0 - fresnel * film;
    vec3 add = mix(murk * (1.0 - clear.g), mix(murk, bed, clear), own) * kept + (image * fresnel + sun) * film;
    float left = (1.0 - own) * clear.g * tone * kept;
    float far = 1.0 - (1.0 - hazeShare(dist, vWorld.y)) * uTileFade;
    // (should the picture not be linear, a product stays a product)
    gl_FragColor = vec4(linearToOutputTexel(vec4(add * (1.0 - far) + skyLight(-toEye) * far * (1.0 - left), 1.0)).rgb, linearToOutputTexel(vec4(left, 0.0, 0.0, 1.0)).r);` : `vec3 color = mix(mix(murk, bed, clear), image, fresnel) + sun;
    gl_FragColor = linearToOutputTexel(vec4(fogged(color, vWorld), 1.0));`}
  }
`;

// ---- the look -------------------------------------------------------------------------

const picture = (data: Float32Array, wide: number, high: number, repeats: boolean, sharp: number) => {
  const half = new Uint16Array(data.length);
  for (let i = 0; i < data.length; i++) if (data[i]) half[i] = THREE.DataUtils.toHalfFloat(data[i]);
  const map = new THREE.DataTexture(half, wide, high, THREE.RGBAFormat, THREE.HalfFloatType);
  map.wrapS = map.wrapT = repeats ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = repeats ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  map.generateMipmaps = repeats;
  map.anisotropy = sharp;
  map.needsUpdate = true;
  return map;
};

/** What lies in the same place, within two centimetres, has the same number: of each point of the water. */
function places({ points }: WaterFaces, metre: number) {
  const ids = new Int32Array(points.length / 4), known = new Map<number, number>();
  for (let i = 0; i < ids.length; i++) {
    const at = (Math.round(points[4 * i] * 50 / metre) + 1048576) * 4194304 + Math.round(points[4 * i + 1] * 50 / metre) + 1048576;
    let id = known.get(at);
    if (id === undefined) known.set(at, id = known.size);
    ids[i] = id;
  }
  return ids;
}

/**
 * The strip along the banks of a piece of water: its own faces that come near the shore, and a band beyond, `DAMP` metres out over
 * the land at the water's level (where the land is higher it is hidden, and there is no strand). Of each point: place, level, shore (less than nought: on land).
 */
export function edgeOf({ points, faces }: WaterFaces, metre = 1) {
  const place: number[] = [], ground: number[] = [], shore: number[] = [], index: number[] = [], put = (x: number, z: number, h: number, s: number) => { place.push(x, 0, z); ground.push(h); shore.push(s); return ground.length - 1; };
  const ids = places({ points, faces }, metre), sides = new Map<number, { a: number; b: number; x: number; z: number } | null>();
  for (let t = 0; t < faces.length; t += 3) {
    const f = [4 * faces[t], 4 * faces[t + 1], 4 * faces[t + 2]];
    if (Math.min(points[f[0] + 3], points[f[1] + 3], points[f[2] + 3]) < LIP) for (const i of f) index.push(put(points[i], points[i + 1], points[i + 2], points[i + 3]));
    for (let k = 0; k < 3; k++) {
      const a = f[k], b = f[(k + 1) % 3], c = f[(k + 2) % 3];
      if (points[a + 3] > 0.02 || points[b + 3] > 0.02) continue;
      const p = ids[a / 4], q = ids[b / 4];
      if (p === q) continue;
      const name = Math.min(p, q) * ids.length + Math.max(p, q);
      if (sides.has(name)) { sides.set(name, null); continue; } // (water on both sides)
      let x = points[b + 1] - points[a + 1], z = points[a] - points[b];
      if (x * (points[c] - points[a]) + z * (points[c + 1] - points[a + 1]) > 0) { x = -x; z = -z; }
      const long = Math.hypot(x, z) || 1;
      sides.set(name, { a, b, x: x / long, z: z / long });
    }
  }
  // out from the bank at each of its points: the mean of its two sides
  const out = new Map<number, [number, number]>();
  for (const side of sides.values()) if (side) for (const i of [side.a, side.b]) { const k = ids[i / 4], o = out.get(k) ?? [0, 0]; out.set(k, [o[0] + side.x, o[1] + side.z]); }
  for (const side of sides.values()) {
    if (!side) continue;
    const ends = [side.a, side.b].map((i) => {
      const o = out.get(ids[i / 4])!, long = Math.hypot(...o) || 1, x = o[0] / long, z = o[1] / long, wide = DAMP * metre / Math.max(0.6, x * side.x + z * side.z);
      return [put(points[i], points[i + 1], points[i + 2], 0), put(points[i] + x * wide, points[i + 1] + z * wide, points[i + 2], -DAMP)];
    });
    index.push(ends[0][0], ends[0][1], ends[1][0], ends[1][0], ends[0][1], ends[1][1]);
  }
  return { place: new Float32Array(place), ground: new Float32Array(ground), shore: new Float32Array(shore), index: new Uint32Array(index) };
}

/**
 * A stream comes as a flat ribbon with hard sides, cut up along the cells of the land. This is a strip along each of its sides, from its
 * middle to `BRINK` m out over the grass, lying as the ribbon lies there; its shore is told in metres, written a hundred higher. Where
 * two ribbons lie over one another, and across their ends, there is no bank.
 */
export function brookEdge({ points, faces }: WaterFaces, metre = 1) {
  const place: number[] = [], ground: number[] = [], shore: number[] = [], index: number[] = [], put = (x: number, z: number, h: number, s: number) => { place.push(x, 0, z); ground.push(h); shore.push(100 + s); return ground.length - 1; };
  const ids = places({ points, faces }, metre), cell = 6 * metre, cellAt = (x: number, z: number) => (Math.floor(x / cell) + 32768) * 65536 + Math.floor(z / cell) + 32768, cells = new Map<number, number[]>(), sides = new Map<number, [number, number, number] | null>();
  for (let t = 0; t < faces.length; t += 3) {
    const f = [4 * faces[t], 4 * faces[t + 1], 4 * faces[t + 2]], [a, b, c] = f;
    const x1 = Math.max(points[a], points[b], points[c]) + cell, z1 = Math.max(points[a + 1], points[b + 1], points[c + 1]) + cell;
    for (let x = Math.min(points[a], points[b], points[c]); Math.floor(x / cell) < Math.floor(x1 / cell); x += cell) for (let z = Math.min(points[a + 1], points[b + 1], points[c + 1]); Math.floor(z / cell) < Math.floor(z1 / cell); z += cell) {
      const at = cellAt(x, z), list = cells.get(at);
      if (list) list.push(t); else cells.set(at, [t]);
    }
    for (let k = 0; k < 3; k++) {
      const p = ids[f[k] / 4], q = ids[f[(k + 1) % 3] / 4], name = Math.min(p, q) * ids.length + Math.max(p, q);
      if (p !== q) sides.set(name, sides.has(name) ? null : [f[k], f[(k + 1) % 3], f[(k + 2) % 3]]);
    }
  }
  const covered = (x: number, z: number) => (cells.get(cellAt(x, z)) ?? []).some((t) => {
    const a = 4 * faces[t], b = 4 * faces[t + 1], c = 4 * faces[t + 2], side = (p: number, q: number) => (points[q] - points[p]) * (z - points[p + 1]) - (points[q + 1] - points[p + 1]) * (x - points[p]);
    const u = side(a, b), v = side(b, c), w = side(c, a);
    return u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0;
  });
  for (const it of sides.values()) {
    if (!it) continue;
    const [a, b, c] = it, long = Math.hypot(points[b] - points[a], points[b + 1] - points[a + 1]), dx = (points[b] - points[a]) / long, dz = (points[b + 1] - points[a + 1]) / long;
    let x = dz, z = -dx, in_ = x * (points[c] - points[a]) + z * (points[c + 1] - points[a + 1]);
    if (in_ > 0) { x = -x; z = -z; in_ = -in_; }
    if (in_ > -1e-3 * metre) continue; // (a sliver)
    // how the ribbon lies: its rise along the side and out from it
    const rise = (points[b + 2] - points[a + 2]) / long, off = dx * (points[c] - points[a]) + dz * (points[c + 1] - points[a + 1]), out = Math.max(-0.5, Math.min(0.5, (points[c + 2] - points[a + 2] - rise * off) / in_ * metre)) / metre;
    const pieces = Math.max(1, Math.ceil(long / (1.5 * metre)));
    for (let n = 0, from = -1; n <= pieces; n++) {
      const m = (n + 0.5) / pieces * long, mx = points[a] + dx * m, mz = points[a + 1] + dz * m, near = 0.06 * metre, over = 2.9 * metre;
      const bank = n < pieces && !covered(mx + x * near, mz + z * near) && !covered(mx - x * over, mz - z * over);
      if (bank && from < 0) from = n;
      if (bank || from < 0) continue;
      const ends = [from, n].map((e, last) => {
        const l = e / pieces * long + (last ? LAP : -LAP) * metre, at = (s: number) => put(points[a] + dx * l - x * s * metre, points[a + 1] + dz * l - z * s * metre, points[a + 2] + rise * l - out * s * metre, s);
        return [at(HALF), at(-BRINK)];
      });
      index.push(ends[0][0], ends[0][1], ends[1][0], ends[1][0], ends[0][1], ends[1][1]);
      from = -1;
    }
  }
  return { place: new Float32Array(place), ground: new Float32Array(ground), shore: new Float32Array(shore), index: new Uint32Array(index) };
}

/** Every year has a river of its own, and all of them the same ripples. */
let made: Float32Array | null = null;
/** the chart is made when no more water has come for so long, ms: it takes a tenth of a second, and the tiles come one by one */
const SETTLED = 250;

/** The river. `water` is the engine's own material of this map, before it is first compiled. `survey` charts at once what water there is; it is done of itself soon after the last of it has come. */
export function dressWater(water: THREE.ShaderMaterial, _uniforms: BaseUniforms, level: Level, unseen = false): { edgeMaterial(): THREE.ShaderMaterial; survey(scene: THREE.Object3D): void; dispose(): void } {
  const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1), at = new THREE.Vector4(0, 0, 1, 1);
  none.needsUpdate = true;
  const own = {
    uRipples: { value: picture(made ??= rippleData(), RIPPLES, RIPPLES, true, by(level, 2, 6, 12)) }, uChart: { value: none }, uChartAt: { value: at },
    uCloudSector: { value: new THREE.Vector3() },
    uCloudNow: { value: none as THREE.Texture }, uCloudBefore: { value: none as THREE.Texture }, uCloudFresh: { value: 1 }, uCloudLit: { value: new THREE.Color() }, uCloudShade: { value: new THREE.Color() }, uCloudOn: { value: 0 },
  };
  Object.assign(water.uniforms, own);
  water.vertexShader = VERTEX;
  water.fragmentShader = FRAGMENT(level, false);
  const strip = new THREE.ShaderMaterial({
    name: 'RiverEdge', uniforms: water.uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT(level, true), side: THREE.DoubleSide,
    // over the land, and still among what is not see-through (map/opaqueOrder.ts: after the ground and what lies on it, before the sky). It
    // writes how far off it is, or the shading of corners would take the river's bottom for its face, up to the strip's rim
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4,
  });

  // The river's faces and the clouds are in the scene; it is looked through when a piece of water is drawn that is not known yet. (The
  // engine first draws all that is new in a scene of its own, to get it to the card, by a stand-in that hangs straight in that scene.)
  const charted = new WeakMap<THREE.BufferGeometry, WaterFaces | null>(), edges = new Set<THREE.Mesh>();
  const shift = water.uniforms.uWorldShift.value as THREE.Vector2, scale = water.uniforms.uDetailScale as { value: number };
  let clouds: Record<string, THREE.IUniform> | null = null, due: ReturnType<typeof setTimeout> | undefined, linked: ReturnType<typeof setTimeout> | undefined;
  const found = (scene: THREE.Object3D) => {
    const pieces: THREE.Mesh<THREE.BufferGeometry>[] = [];
    scene.traverse((it) => {
      const mesh = it as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
      if (mesh.material?.name === 'CloudSky') clouds = mesh.material.uniforms;
      if (mesh.material === water && mesh.parent !== scene) pieces.push(mesh);
    });
    return pieces;
  };
  /** the strip mirrors when the river does */
  const alike = () => {
    if ('SCREEN_MIRROR' in strip.defines === 'SCREEN_MIRROR' in water.defines) return;
    if ('SCREEN_MIRROR' in water.defines) strip.defines.SCREEN_MIRROR = 1; else delete strip.defines.SCREEN_MIRROR;
    strip.needsUpdate = true;
  };
  /** The strip's program is made ready while the land comes in, or the first sight of a bank would stop for it. Not in the middle of a picture, but for the same kind of target. */
  const link = (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, target = renderer.getRenderTarget()) => setTimeout(() => {
    const was = renderer.getRenderTarget();
    alike();
    renderer.setRenderTarget(target);
    renderer.compile(new THREE.Mesh(new THREE.BufferGeometry(), strip), camera, scene);
    renderer.setRenderTarget(was);
  });
  /** the banks of what has come new */
  const meet = (scene: THREE.Object3D) => {
    for (const mesh of found(scene)) {
      if (charted.has(mesh.geometry)) continue;
      clearTimeout(due);
      due = setTimeout(() => void survey(scene, true), unseen ? 4 * SETTLED : SETTLED);
      const { position, aGround: ground, aShore: shore } = mesh.geometry.attributes, points = new Float32Array(4 * position.count);
      let river = false;
      for (let i = 0; i < position.count; i++) {
        points[4 * i] = position.getX(i); points[4 * i + 1] = position.getZ(i); points[4 * i + 2] = ground.getX(i) + position.getY(i); points[4 * i + 3] = shore.getX(i);
        river ||= points[4 * i + 3] !== BROOK;
      }
      // (what is drawn of it changes with the view: all its faces are kept beside)
      const piece = { points, faces: (mesh.geometry.userData.selection as { source?: ArrayLike<number> } | undefined)?.source ?? mesh.geometry.index!.array };
      charted.set(mesh.geometry, river ? piece : null);
      const { place, ground: high, shore: far, index } = (river ? edgeOf : brookEdge)(piece, 1 / mesh.matrixWorld.elements[0]), geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(place, 3));
      geometry.setAttribute('aGround', new THREE.BufferAttribute(high, 1));
      geometry.setAttribute('aShore', new THREE.BufferAttribute(far, 1));
      geometry.setIndex(new THREE.BufferAttribute(index, 1));
      geometry.boundingSphere = mesh.geometry.boundingSphere?.clone() ?? null;
      const edge = new THREE.Mesh(geometry, strip);
      edge.frustumCulled = mesh.frustumCulled;
      edge.layers = mesh.layers; // (the engine hides what is not on the card yet)
      edge.renderOrder = -3.6;
      edge.matrixAutoUpdate = false;
      edge.onBeforeRender = (...all) => {
        mesh.onBeforeRender(...all); // (how far its tile has come in)
        alike();
      };
      mesh.add(edge);
      edge.updateMatrixWorld(true);
      edges.add(edge);
      mesh.geometry.addEventListener('dispose', () => { edge.removeFromParent(); geometry.dispose(); edges.delete(edge); });
    }
  };
  let surveys = 0;
  const survey = async (scene: THREE.Object3D, atEaseOnly = false) => {
    const turn = ++surveys;
    meet(scene);
    clearTimeout(due);
    const parts: WaterFaces[] = [];
    for (const mesh of found(scene)) {
      const piece = charted.get(mesh.geometry), m = mesh.matrixWorld.elements;
      if (!piece) continue;
      const points = piece.points.slice();
      for (let i = 0; i < points.length; i += 4) { points[i] = (points[i] * m[0] + m[12]) * scale.value + shift.x; points[i + 1] = (points[i + 1] * m[10] + m[14]) * scale.value + shift.y; }
      parts.push({ points, faces: piece.faces });
    }
    // (at ease it lets pictures be drawn between its pieces; a later one takes its place)
    const chart = atEaseOnly ? await atEase(charting(parts), () => turn !== surveys) : chartOf(parts);
    if (!chart || turn !== surveys) return;
    if (own.uChart.value !== none) own.uChart.value.dispose();
    own.uChart.value = picture(chart.data, chart.wide, chart.high, false, 1);
    at.set(chart.x, chart.z, 1 / (chart.wide * chart.cell), 1 / (chart.high * chart.cell));
    water.uniformsNeedUpdate = true;
  };
  const before = water.onBeforeRender;
  water.onBeforeRender = (renderer, scene, camera, geometry, object) => {
    linked ??= link(renderer, scene, camera);
    if (object.parent !== scene && !charted.has(geometry)) meet(scene);
    if (!clouds) return;
    own.uCloudNow.value = clouds.uNow.value ?? none; own.uCloudBefore.value = clouds.uBefore.value ?? none; own.uCloudFresh.value = clouds.uFresh.value;
    own.uCloudSector.value.copy(clouds.uCloudSector.value);
    own.uCloudLit.value.copy(clouds.uLit.value); own.uCloudShade.value.copy(clouds.uShade.value); own.uCloudOn.value = clouds.uNow.value ? 1 : 0;
  };
  return {
    edgeMaterial() { alike(); return strip; },
    survey,
    dispose() {
      surveys++;
      clearTimeout(due);
      clearTimeout(linked);
      water.onBeforeRender = before;
      for (const edge of edges) { edge.removeFromParent(); edge.geometry.dispose(); }
      for (const it of [own.uRipples.value, own.uChart.value, none, strip]) it.dispose();
    },
  };
}
