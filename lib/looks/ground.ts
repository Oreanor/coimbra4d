import { CONTACT } from '../../cities/environment.ts';
import { collegeClip, terrainLevels } from '../town/monuments/collegeLevels.ts';
import { court13Clip } from '../town/couracaLevels.ts';
import * as THREE from 'three';
import type { BaseUniforms } from '../../src/world3d/map/materials.ts';
import { CITY_ORIGIN, NEAR_ZOOM } from '../../cities/active.ts';
import { HOME, nearTiles } from '../cityGrid.ts';
import { SOWN } from '../reach.ts';
import { LINES, dried, plainUniform } from '../dryGrass.ts';
import { by, type Level } from './level.ts';
import { YARDS_GLSL, YARD_LOOK, YARD_READ, YardLook } from './yards.ts';
import { cruzGroundClip } from '../town/monuments/cruzLevels.ts';

// The land seen from close by, by any light. The engine paints each kind of land in one colour with a little noise; here
// that colour only says what the land is (grass, wood, marsh, field, sand), and what is to be seen there comes from
// - the lie of the land: a chart of all the near tiles, read off their own meshes as they come in: which way the ground falls,
//   how high it is over the nearest water, where it stays damp in July, what rock is under it; and a finer one of the river's
//   banks: how far it is to the water's edge;
// - a few patterns painted here once (turf, earth with stones, broken rock, low scrub on its swells, broad patches), most of them
//   laid at two sizes that never meet again, with their slopes, so they take the light.
// All of it hangs on ground metres from the city origin's tile, not on the scene, so nothing moves when the scene's origin does.
//
// The rock under it (Soares et al. 1985 and 2007, as told by A. Mota and M. Alves in their theses): the hill of the town and Santa Clara over
// the river are Lower Jurassic, yellowish dolomite and greyish dolomitic limestone in beds of 15-70 cm with grey marl between them;
// the Triassic sandstones, red to violet, come up on the right bank from about today's Parque Manuel Braga on. Just where between
// the hill and the stadium, and how far north of the hill, is OUR GUESS, along the fault's NNW-SSE.

/** ground metres along a near tile, as lib/FarLand.ts has it */
const TILE = 40_075_016.7 * Math.cos(Math.atan(Math.sinh(Math.PI * (1 - 2 * (HOME.y + 0.5) / 2 ** NEAR_ZOOM)))) / 2 ** NEAR_ZOOM;

// ---- the patterns ---------------------------------------------------------------
/** texels along a pattern */
export const GRAIN = 512;
/** Of the first three: tone, the slopes east and south, height; of `heath` the height of its swells, the slopes, its cushions; the last is four broad noises. All but the cushions lie round 0.5. */
export const LAYERS = ['turf', 'earth', 'rock', 'heath', 'broad'] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function dice(seed: number) {
  return () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// Only the packed bytes survive each layer. Reuse the float planes across
// the five painting tasks, keeping each concurrent painter independent.
function planesFor(n: number) {
  const planes: Float32Array[] = [];
  let used = 0;
  return {
    reset() { used = 0; },
    clear() { planes.length = 0; used = 0; },
    plane() {
      const i = used++;
      if (planes[i]) return planes[i].fill(0);
      return planes[i] = new Float32Array(n * n);
    },
  };
}
type Scratch = ReturnType<typeof planesFor>;

/** Value noise that meets itself at the edges: octaves from `cells` across, each finer one `keep` as strong; 0 … 1. */
function cloud(pool: Scratch, n: number, random: () => number, cells: number, octaves: number, keep: number) {
  const out = pool.plane();
  const largest = cells * 2 ** (octaves - 1);
  const lines = new Float32Array(largest * n), knot = new Float32Array(largest);
  let all = 0, strong = 1;
  for (let o = 0; o < octaves; o++, cells *= 2, strong *= keep) {
    // along the rows of knots first, then from row to row
    for (let r = 0; r < cells; r++) {
      for (let i = 0; i < cells; i++) knot[i] = random();
      for (let x = 0; x < n; x++) { const u = x * cells / n, i = u | 0, f = u - i, s = f * f * f * (f * (f * 6 - 15) + 10); lines[r * n + x] = knot[i] + (knot[(i + 1) % cells] - knot[i]) * s; }
    }
    for (let y = 0; y < n; y++) {
      const v = y * cells / n, j = v | 0, f = v - j, t = f * f * f * (f * (f * 6 - 15) + 10) * strong, s = strong - t, a = j * n, b = (j + 1) % cells * n, here = y * n;
      for (let x = 0; x < n; x++) out[here + x] += lines[a + x] * s + lines[b + x] * t;
    }
    all += strong;
  }
  for (let i = 0; i < out.length; i++) out[i] /= all;
  return out;
}
/** The mean of three by three, over the edges. */
function softened(pool: Scratch, from: Float32Array, n: number, times = 1) {
  for (; times > 0; times--) {
    const to = pool.plane();
    for (let y = 0; y < n; y++) {
      const up = (y + n - 1) % n * n, here = y * n, down = (y + 1) % n * n;
      for (let x = 0; x < n; x++) {
        const l = (x + n - 1) % n, r = (x + 1) % n;
        to[here + x] = (from[here + x] * 4 + (from[here + l] + from[here + r] + from[up + x] + from[down + x]) * 2 + from[up + l] + from[up + r] + from[down + l] + from[down + r]) / 16;
      }
    }
    from = to;
  }
  return from;
}
/** Moved and stretched so its mean is 0.5 and its usual swing `swing`. */
function evened(a: Float32Array, swing: number) {
  // Both normalization passes consume their input after computing statistics.
  const out = a;
  let mean = 0, square = 0;
  for (let i = 0; i < a.length; i++) mean += a[i];
  mean /= a.length;
  for (let i = 0; i < a.length; i++) square += (a[i] - mean) * (a[i] - mean);
  const k = swing / Math.sqrt(square / a.length || 1);
  for (let i = 0; i < a.length; i++) out[i] = Math.min(1, Math.max(0, 0.5 + (a[i] - mean) * k));
  return out;
}
/** Without its broad lights and darks: those would show as a weave where a pattern is laid many times over. */
function flattened(a: Float32Array, n: number, blocks = 12) {
  const mean = new Float32Array(blocks * blocks), many = new Float32Array(blocks * blocks), out = a;
  for (let y = 0; y < n; y++) { const j = Math.floor(y * blocks / n) * blocks; for (let x = 0; x < n; x++) { const m = j + Math.floor(x * blocks / n); mean[m] += a[y * n + x]; many[m]++; } }
  for (let i = 0; i < mean.length; i++) mean[i] /= many[i];
  for (let y = 0; y < n; y++) {
    const v = y * blocks / n - 0.5 + blocks, j = Math.floor(v), t = v - j, p = j % blocks * blocks, q = (j + 1) % blocks * blocks;
    for (let x = 0; x < n; x++) {
      const u = x * blocks / n - 0.5 + blocks, i = Math.floor(u), k = u - i, c = i % blocks, d = (i + 1) % blocks;
      out[y * n + x] = a[y * n + x] - (mean[p + c] * (1 - k) + mean[p + d] * k) * (1 - t) - (mean[q + c] * (1 - k) + mean[q + d] * k) * t;
    }
  }
  return out;
}
/** Tone, slopes and height as bytes; `steep` is how strongly a step of height tilts. */
function packed(n: number, tone: Float32Array, height: Float32Array, steep: number, last: Float32Array) {
  const out = new Uint8ClampedArray(n * n * 4), random = dice(77); // (rounded up or down by lot, so nothing leans on the whole)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const m = y * n + x, dx = height[y * n + (x + 1) % n] - height[y * n + (x + n - 1) % n], dy = height[(y + 1) % n * n + x] - height[(y + n - 1) % n * n + x];
    out[m * 4] = tone[m] * 255;
    out[m * 4 + 1] = 127.5 + 127.5 * Math.max(-1, Math.min(1, dx * steep)) + random() - 0.5;
    out[m * 4 + 2] = 127.5 + 127.5 * Math.max(-1, Math.min(1, dy * steep)) + random() - 0.5;
    out[m * 4 + 3] = last[m] * 255;
  }
  return new Uint8Array(out.buffer);
}

/** Grass from above: tufts whose blades lie outward from their middle, straws lying anyhow between them. */
function turf(n: number, random: () => number, pool: Scratch) {
  const height = pool.plane(), tone = pool.plane().fill(0.16), k = n / 512;
  const blade = (x: number, y: number, way: number, long: number, bend: number, from: number, to: number, dark: number, light: number, wide: number) => {
    const steps = Math.ceil(long * 1.3), pace = long / steps;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, h = from + (to - from) * t * t, w = wide * (1 - 0.7 * t), c = Math.cos(way), s = Math.sin(way);
      for (let side = -Math.ceil(w); side <= Math.ceil(w); side++) {
        if (Math.abs(side) > w + 0.35) continue;
        const px = ((Math.round(x - s * side) % n) + n) % n, py = ((Math.round(y + c * side) % n) + n) % n, m = py * n + px, z = h - Math.abs(side) * 0.03;
        if (z > height[m]) { height[m] = z; tone[m] = dark + (light - dark) * Math.min(1, t * 1.4) + (side > 0 ? 0.05 : side < 0 ? -0.05 : 0); }
      }
      x += c * pace; y += s * pace; way += bend / steps;
    }
  };
  for (let i = 0; i < 5200; i++) blade(random() * n, random() * n, random() * 6.283, (9 + random() * 20) * k, random() - 0.5, 0.1 + random() * 0.24, 0.08 + random() * 0.2, 0.3 + random() * 0.24, 0.42 + random() * 0.4, 0.5 * k);
  // (a tuft to a square of a grid, or they would crowd and leave holes)
  for (let i = 0; i < 196; i++) {
    const x = (i % 14 + random()) * n / 14, y = (Math.floor(i / 14) + random()) * n / 14, r = (13 + random() ** 2 * 34) * k, own = random() * 0.22, lean = random() * 6.283, tall = 0.5 + random() * 0.4, many = 26 + r / k * 2.4;
    for (let b = 0; b < many; b++) {
      const way = random() * 6.283, off = random() * r * 0.45;
      blade(x + Math.cos(way) * off, y + Math.sin(way) * off, way + (random() - 0.5) * 0.9, r * (0.55 + random() * 0.7) * (1 + 0.35 * Math.cos(way - lean)), (random() - 0.5) * 1.5, tall * (0.75 + random() * 0.4), 0.2 + random() * 0.2, 0.2 + own + random() * 0.12, 0.5 + own + random() * 0.32, 0.6 * k);
    }
  }
  return packed(n, evened(flattened(tone, n), 0.18), softened(pool, height, n), 2.6, evened(flattened(softened(pool, height, n, 3), n, 7), 0.2));
}

/** Bare earth: crumbs, and stones lying in it. Its height says where the stones are: over 0.6. */
function earth(n: number, random: () => number, pool: Scratch) {
  const crumbs = cloud(pool, n, random, 32, 4, 0.95), broad = cloud(pool, n, random, 6, 3, 0.5), k = n / 512;
  const height = pool.plane(), tone = pool.plane(), stone = pool.plane();
  for (let i = 0; i < crumbs.length; i++) {
    height[i] = 0.1 + crumbs[i] * 0.22 + broad[i] * 0.14;
    tone[i] = 0.18 + crumbs[i] * 0.62;
  }
  for (let i = 0; i < 1300; i++) {
    const r = (1.5 + 12 * random() ** 7 + 2.2 * random()) * k, x = random() * n, y = random() * n, own = 0.42 + random() * 0.42, up = 0.5 + random() * 0.3, turn = random() * 6.283, flat = 0.6 + random() * 0.4;
    // a stone is what lies within five to seven edges, rounded where they meet
    const edges = Array.from({ length: 5 + Math.floor(random() * 3) }, (_, e, all = 6) => { const way = turn + (e + random() * 0.7) * 6.283 / all, off = 0.72 + random() * 0.4; return [Math.cos(way) / off, Math.sin(way) / off / flat]; });
    const reach = Math.ceil(r * 1.4);
    for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) {
      let d = 0;
      for (const [c, s] of edges) { const v = Math.max(0, (a * c + b * s) / r); d += v * v * v * v; }
      d = Math.sqrt(Math.sqrt(d));
      if (d > 1.2) continue;
      const m = ((Math.round(y + b) % n) + n) % n * n + ((Math.round(x + a) % n) + n) % n;
      if (d > 1) { if (!stone[m]) tone[m] *= 0.86; continue; } // (its shade on the earth)
      const h = 0.3 + up * 0.5 * Math.sqrt(1 - d * d * 0.92) * Math.min(1, r / 6 / k + 0.35);
      if (h > height[m]) { height[m] = h; tone[m] = own + (crumbs[m] - 0.5) * 0.18 + (1 - d) * 0.06; stone[m] = 1; }
    }
  }
  const soft = softened(pool, stone, n);
  for (let i = 0; i < soft.length; i++) soft[i] = 0.25 + soft[i] * 0.7;
  return packed(n, evened(flattened(tone, n, 8), 0.16), softened(pool, height, n), 3.6, soft);
}

/** Broken rock: slabs with joints between them, some wide, some closed, each slab a little higher or lower and leaning its own way, pitted by rain. */
function rock(n: number, random: () => number, pool: Scratch) {
  const cells = 9, warp = cloud(pool, n, random, 4, 2, 0.35), warp2 = cloud(pool, n, random, 4, 2, 0.35), pits = cloud(pool, n, random, 24, 4, 0.7), broad = cloud(pool, n, random, 4, 4, 0.55), wideness = cloud(pool, n, random, 7, 2, 0.5);
  const slab = Array.from({ length: cells * cells }, () => [random(), random(), random(), random() - 0.5, random() - 0.5, random()]);
  const height = pool.plane(), tone = pool.plane();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const m = y * n + x, u = x / n * cells + (warp[m] - 0.5) * 1.1, v = y / n * cells + (warp2[m] - 0.5) * 1.1, i = Math.floor(u), j = Math.floor(v);
    let one = 99, two = 99, own = slab[0], ox = 0, oy = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const s = slab[((j + b) % cells + cells) % cells * cells + ((i + a) % cells + cells) % cells], dx = i + a + s[0] - u, dy = j + b + s[1] - v, d = Math.abs(dx * 0.9 + dy * 0.44) * 0.8 + Math.abs(dy * 0.9 - dx * 0.44);
      if (d < one) { two = one; one = d; own = s; ox = dx; oy = dy; } else if (d < two) two = d;
    }
    const gap = Math.max(0.015, (wideness[m] - 0.34) * 0.5), joint = Math.min(1, (two - one) / gap), deep = Math.min(1, gap / 0.09), edge = 1 - deep * (1 - joint * joint * (3 - 2 * joint)), pit = Math.max(0, 0.44 - pits[m]) * 2.4;
    height[m] = (0.26 + 0.5 * own[2] + (own[3] * ox + own[4] * oy) * 0.55 + pits[m] * 0.2) * (0.4 + 0.6 * edge) - pit * 0.12;
    // grey lichen in blotches on the pale stone
    const lichen = Math.min(1, Math.max(0, (broad[m] * 0.6 + pits[m] * 0.4 - 0.5) * 9));
    tone[m] = (0.6 + own[5] * 0.2 + (pits[m] - 0.5) * 0.4 - lichen * 0.18 - pit * 0.3) * (0.4 + 0.6 * edge);
  }
  return packed(n, evened(flattened(tone, n, 5), 0.17), softened(pool, height, n), 3.6, evened(flattened(height, n, 5), 0.18));
}

/** so many metres of land are one pattern of scrub */
export const HEATH = 61;
/**
 * The small rise and fall of a slope, and low scrub on it, heath, thyme and rockrose in cushions of a foot to a yard. The last plane
 * says where they stand: cut at a height, a cushion is what lies over it, and the lower the cut, the more of them there are and the wider (heathShare).
 */
function heath(n: number, random: () => number, pool: Scratch) {
  const swell = evened(flattened(cloud(pool, n, random, 9, 5, 0.42), n, 4), 0.18), cushion = pool.plane(), across = 50, metre = n / HEATH;
  const height = pool.plane();
  for (let i = 0; i < swell.length; i++) height[i] = swell[i] * 4;
  for (let i = 0; i < across * across; i++) {
    const x = (i % across + random()) * n / across, y = (Math.floor(i / across) + random()) * n / across, r = (0.2 + 0.75 * random() ** 2.4) * metre, own = random(), turn = random() * 6.283, p = 0.17 * Math.cos(turn), q = 0.17 * Math.sin(turn), reach = Math.ceil(r * 1.17);
    for (let v = -reach; v <= reach; v++) for (let u = -reach; u <= reach; u++) {
      // (three-lobed, no two alike: the sine and cosine of three times the way)
      const l = Math.sqrt(u * u + v * v) || 1, c = u / l, s = v / l, d = l / (r * (1 + p * s * (3 - 4 * s * s) + q * c * (4 * c * c - 3)));
      if (d >= 1) continue;
      const m = ((Math.round(y + v) % n) + n) % n * n + ((Math.round(x + u) % n) + n) % n, dome = Math.sqrt(1 - d * d);
      cushion[m] = Math.max(cushion[m], own * 0.5 + dome * 0.5);
      height[m] = Math.max(height[m], swell[m] * 4 + dome * r / metre * 0.6);
    }
  }
  return packed(n, swell, softened(pool, height, n), metre / 2, cushion);
}
/** The share of the land that is under cushions where the pattern is cut at a height: for the shader, where they are too small to be seen one by one. */
export const heathShare = (cut: number) => 0.47 * smooth(0, 0.85, 1 - cut);

function broad(n: number, random: () => number, pool: Scratch) {
  const out = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) evened(cloud(pool, n, random, 4, 7, 0.56), 0.17).forEach((v, i) => { out[i * 4 + c] = v * 255 + 0.5; });
  return out;
}

const SEEDS = { turf: 1100, earth: 1101, rock: 1102, broad: 1103, heath: 1104 };
const PAINT = { turf, earth, rock, heath, broad };
/** One of the patterns, `n` texels a side: always the same. */
export const paintLayer = (name: typeof LAYERS[number], n = GRAIN) => PAINT[name](n, dice(SEEDS[name]), planesFor(n));

// ---- the chart of the land --------------------------------------------------------
/** squares of the chart along a near tile */
const FINE = 64;
/** … and of the finer one of the river's banks, which knows the way to the water's edge up to so many metres */
const EDGE = 256, BANK = 32;
/** the city origin from its tile's north-west corner, m */
const originOffset = [((CITY_ORIGIN[0] + 180) / 360 * 2 ** NEAR_ZOOM - HOME.x) * TILE, ((1 - Math.asinh(Math.tan(CITY_ORIGIN[1] * Math.PI / 180)) / Math.PI) / 2 * 2 ** NEAR_ZOOM - HOME.y) * TILE];
/** A point so far from the city origin tile's corner, m → 0 limestone … 1 sandstone. */
export function sandstoneAt(x: number, y: number) {
  if (!CONTACT.length) return 0;
  const s = y - originOffset[1];
  let i = 0;
  while (i < CONTACT.length - 2 && s > CONTACT[i + 1][0]) i++;
  const [a, b] = [CONTACT[i], CONTACT[i + 1]];
  return smooth(-90, 90, x - originOffset[0] - a[1] - (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0])));
}

/** What the ground is like all over the near tiles, a point every 29 m. */
/** how far in from the rim every point is, by the tiles: the same every year */
const rims = new Map<string, Float32Array>();

export class LandChart {
  readonly x0: number; readonly y0: number; readonly across: number; readonly down: number; readonly wide: number; readonly high: number;
  /** ground heights and the water's, m; NaN where none is known */
  readonly heights: Float32Array;
  readonly water: Float32Array;
  /** the slopes east and south, the height of the nearest water, how damp it stays 0 … 1 */
  readonly lie: Uint16Array;
  /** how far in from the rim 0 … 1, sandstone, crest (over 0.5) or hollow, metres to the water / 255 */
  readonly kind: Uint8Array;
  /** four to a metre, 128 at the water's edge, more on the land: a point every 7 m */
  readonly shore: Uint8Array; readonly shoreWide: number; readonly shoreHigh: number;
  private readonly edge: Float32Array;
  private readonly rim: Float32Array;

  constructor(tiles: { x: number; y: number }[] = nearTiles().map((t) => t.tile)) {
    const xs = tiles.map((t) => t.x), ys = tiles.map((t) => t.y);
    this.x0 = Math.min(...xs); this.y0 = Math.min(...ys);
    this.across = Math.max(...xs) - this.x0 + 1; this.down = Math.max(...ys) - this.y0 + 1;
    const wide = this.wide = this.across * FINE + 1, high = this.high = this.down * FINE + 1, n = wide * high;
    this.heights = new Float32Array(n).fill(NaN); this.water = new Float32Array(n).fill(NaN);
    this.lie = new Uint16Array(n * 4); this.kind = new Uint8Array(n * 4);
    this.shoreWide = this.across * EDGE + 1; this.shoreHigh = this.down * EDGE + 1;
    this.shore = new Uint8Array(this.shoreWide * this.shoreHigh).fill(255); this.edge = new Float32Array(this.shore.length).fill(BANK);
    const have = new Set(tiles.map((t) => `${t.x}/${t.y}`)), key = [...have].join(), known = rims.get(key);
    if (known) { this.rim = known; return; }
    const rim = this.rim = new Float32Array(n);
    rims.set(key, rim);
    // (a point is inside if all the tiles that touch it are there)
    for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) {
      const u = i / FINE, v = j / FINE;
      rim[j * wide + i] = [[-0.01, -0.01], [0.01, -0.01], [-0.01, 0.01], [0.01, 0.01]].every(([a, b]) => have.has(`${this.x0 + Math.floor(u + a)}/${this.y0 + Math.floor(v + b)}`)) ? 1e6 : 0;
    }
    this.spread(rim);
  }

  /** Every point's way to the nearest nought, in metres; `carry` goes along from there. */
  private spread(far: Float32Array, carry?: Float32Array) {
    const { wide, high } = this, step = TILE / FINE, aslant = step * Math.SQRT2;
    for (const back of [false, true]) {
      const d = back ? 1 : -1, first = back ? wide - 1 : 0, last = back ? 0 : wide - 1;
      for (let row = 0; row < high; row++) {
        const j = back ? high - 1 - row : row, over = j + d >= 0 && j + d < high, up = d * wide;
        for (let i = first; ; i -= d) {
          const m = j * wide + i;
          let least = far[m], from = m;
          if (i !== first && far[m + d] + step < least) { from = m + d; least = far[from] + step; }
          if (over) {
            if (far[m + up] + step < least) { from = m + up; least = far[from] + step; }
            if (i !== first && far[m + up + d] + aslant < least) { from = m + up + d; least = far[from] + aslant; }
            if (i !== last && far[m + up - d] + aslant < least) { from = m + up - d; least = far[from] + aslant; }
          }
          if (from !== m) { far[m] = least; if (carry) carry[m] = carry[from]; }
          if (i === last) break;
        }
      }
    }
  }

  /** A mesh of a tile (its points `size` along a side) laid on the chart: its heights go into `onto`. */
  lay(tile: { x: number; y: number }, size: number, position: ArrayLike<number>, height: ArrayLike<number>, index: ArrayLike<number>, onto: Float32Array, points = false) {
    const i0 = (tile.x - this.x0) * FINE, j0 = (tile.y - this.y0) * FINE, k = FINE / size, { wide } = this;
    if (i0 < 0 || j0 < 0 || i0 >= this.across * FINE || j0 >= this.down * FINE) return;
    const fresh = (m: number, h: number) => { onto[m] = h; };
    for (let f = 0; f + 2 < index.length; f += 3) {
      const a = index[f], b = index[f + 1], c = index[f + 2];
      const ax = position[3 * a] * k, ay = position[3 * a + 2] * k, bx = position[3 * b] * k, by = position[3 * b + 2] * k, cx = position[3 * c] * k, cy = position[3 * c + 2] * k;
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-9) continue;
      for (let j = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 1e-3)); j <= Math.min(FINE, Math.max(ay, by, cy) + 1e-3); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 1e-3)); i <= Math.min(FINE, Math.max(ax, bx, cx) + 1e-3); i++) {
        const s = ((i - ax) * (cy - ay) - (cx - ax) * (j - ay)) / area, t = ((bx - ax) * (j - ay) - (i - ax) * (by - ay)) / area;
        if (s < -1e-3 || t < -1e-3 || s + t > 1.002) continue;
        fresh((j0 + j) * wide + i0 + i, height[a] + (height[b] - height[a]) * s + (height[c] - height[a]) * t);
      }
    }
    // a brook runs between the points of the chart: it counts at the nearest
    if (points) for (let v = 0; v < height.length; v++) {
      const i = Math.round(position[3 * v] * k), j = Math.round(position[3 * v + 2] * k);
      if (i >= 0 && j >= 0 && i <= FINE && j <= FINE && !(onto[(j0 + j) * wide + i0 + i] >= 0)) fresh((j0 + j) * wide + i0 + i, height[v]);
    }
  }

  /** The banks of a tile's water: the outer edges of its mesh that lie on the shore (`off` is 0 there). */
  banks(tile: { x: number; y: number }, size: number, position: ArrayLike<number>, off: ArrayLike<number>, index: ArrayLike<number>) {
    const x0 = (tile.x - this.x0) * EDGE, y0 = (tile.y - this.y0) * EDGE, k = EDGE / size, { edge, shore, shoreWide: wide, shoreHigh: high } = this, step = TILE / EDGE, reach = BANK / step;
    // (an edge that two faces have runs through the water; the corners are not always shared, so it is known by where it lies)
    const outer = new Map<string, number[]>(), at = (v: number) => `${Math.round(position[3 * v] * 16)},${Math.round(position[3 * v + 2] * 16)}`;
    for (let f = 0; f + 2 < index.length; f += 3) for (let e = 0; e < 3; e++) {
      const a = index[f + e], b = index[f + (e + 1) % 3];
      if (off[a] > 0.01 || off[b] > 0.01) continue;
      const p = at(a), q = at(b), key = p < q ? `${p} ${q}` : `${q} ${p}`;
      if (p === q) continue;
      if (outer.has(key)) outer.delete(key); else outer.set(key, [a, b, index[f + (e + 2) % 3]]);
    }
    for (const [a, b, c] of outer.values()) {
      const ax = x0 + position[3 * a] * k, ay = y0 + position[3 * a + 2] * k, bx = x0 + position[3 * b] * k, by = y0 + position[3 * b + 2] * k, long = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / long, uy = (by - ay) / long;
      const wet = Math.sign((x0 + position[3 * c] * k - ax) * uy - (y0 + position[3 * c + 2] * k - ay) * ux) || 1;
      for (let j = Math.max(0, Math.ceil(Math.min(ay, by) - reach)); j <= Math.min(high - 1, Math.max(ay, by) + reach); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx) - reach)); i <= Math.min(wide - 1, Math.max(ax, bx) + reach); i++) {
        const along = clamp((i - ax) * ux + (j - ay) * uy, 0, long), aside = ((i - ax) * uy - (j - ay) * ux) * -wet, d = Math.hypot(i - ax - along * ux, j - ay - along * uy), m = j * wide + i;
        // (at a corner two edges are equally near: the one that is looked at more squarely says on which side of the water it is)
        const way = (d - 0.001 * Math.abs(aside)) * step;
        if (way < Math.abs(edge[m])) { edge[m] = aside < 0 ? -way : way; shore[m] = clamp(128 + edge[m] * 4, 0, 255); }
      }
    }
    return outer.size;
  }

  /** How much higher the land lies round every point, `r` squares off, than at it. */
  private over(land: Float32Array, r: number) {
    const { wide, high } = this, out = new Float32Array(land.length);
    for (let j = 0; j < high; j++) {
      const u = Math.max(0, j - r) * wide, h = j * wide, d = Math.min(high - 1, j + r) * wide;
      for (let i = 0; i < wide; i++) {
        const a = Math.max(0, i - r), b = Math.min(wide - 1, i + r);
        out[h + i] = (land[u + a] + land[u + i] + land[u + b] + land[h + a] + land[h + b] + land[d + a] + land[d + i] + land[d + b]) / 8 - land[h + i];
      }
    }
    return out;
  }

  /** Works out what the shader asks for, from all that has been laid down so far. */
  draw() {
    const { wide, high, heights, water, lie, kind, rim } = this, n = wide * high, half = THREE.DataUtils.toHalfFloat, step = TILE / FINE;
    // the river's bed is not a slope of the land: the water's own height stands there
    const land = heights.map((h, m) => Number.isNaN(water[m]) ? h : Math.max(water[m], Math.min(h, water[m] + 1)));
    const gap = land.map((h) => Number.isNaN(h) ? 1e6 : 0);
    const whole = land.map((h) => Number.isNaN(h) ? 0 : h);
    this.spread(gap, whole);
    const off = water.map((h) => Number.isNaN(h) ? 1e6 : 0), level = water.map((h) => Number.isNaN(h) ? 0 : h);
    this.spread(off, level);
    const near = this.over(whole, 1), far = this.over(whole, 4);
    for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) {
      const m = j * wide + i, h = whole[m], l = i ? m - 1 : m, r = i < wide - 1 ? m + 1 : m, u = j ? m - wide : m, d = j < high - 1 ? m + wide : m;
      const gx = (whole[r] - whole[l]) / (2 * step), gy = (whole[d] - whole[u]) / (2 * step), wet = off[m] >= 1e6 ? 0 : Math.exp(-Math.max(0, h - level[m]) / 6) * (0.45 + 0.55 * Math.exp(-off[m] / 220));
      // a hollow keeps its water, a slope to the north its shade, a crest neither
      const damp = 0.32 + 0.5 * wet + 0.27 * clamp(near[m] / 1.2, -1, 1) + 0.3 * clamp(far[m] / 9, -1, 1) + 0.5 * clamp(gy, -0.3, 0.3) - 0.12 * smooth(0.12, 0.4, Math.hypot(gx, gy));
      lie[4 * m] = half(gx); lie[4 * m + 1] = half(gy); lie[4 * m + 2] = half(off[m] >= 1e6 ? h - 100 : level[m]); lie[4 * m + 3] = half(clamp(damp));
      kind[4 * m] = 255 * smooth(40, 1000, rim[m]);
      kind[4 * m + 1] = 255 * sandstoneAt((i / FINE + this.x0 - HOME.x) * TILE, (j / FINE + this.y0 - HOME.y) * TILE);
      kind[4 * m + 2] = 127.5 - 127.5 * clamp(near[m] / 1.5 + far[m] / 14, -1, 1);
      kind[4 * m + 3] = Math.min(255, off[m]);
    }
  }
}

// ---- the shader ---------------------------------------------------------------------
/** Of the engine's ground shader: what is looked for, all of it once (tests/ground.test.ts). */
export const ANCHORS = {
  /** the face's own normal is known, nothing has used it yet */
  normal: 'float cutFace = 1.0 - smoothstep(0.0, 0.2, n.y);',
  /** from here to the colour the engine lays its grain, its yards and its pavings: all of it is read for every point, wanted or not */
  grain: 'float detail = 1.0;',
  /** the colour as the engine and dryGrass.ts have it: from here on it is `before` */
  colour: LINES.ground.anchor,
  /** the normal the sun is measured against */
  bumps: 'sunNormal.xz += pattern.gb * (0.54 * lawn * (1.0 - aerial));',
  light: 'vec3 light = uAmbient * 0.9 * shadeSky(sunSeen) + uSunColor * 0.55 * sunOn;',
} as const;

/** how near the single blades and crumbs are read, by what a pixel covers of the ground, m */
const CLOSE = { low: 0.07, medium: 0.14, high: 0.2 } as const;

/**
 * The grass and the woods of the far land, as lib/FarLand.ts has them: over the last kilometre the near land goes over into them. To make
 * the far land another colour, change them here and there (tests/ground.test.ts says if they differ).
 */
export const FAR = { grass: 'vec3(0.555, 0.655, 0.40)', wood: 'vec3(0.345, 0.375, 0.228)' };
/** … and how light its gold is, which goes by the green of its grass (dried in lib/dryGrass.ts) */
const GOLD = (0.35 + 0.65 * Number(FAR.grass.split(',')[1]) / 0.761).toFixed(3);
/** the engine's own grass (groundVector.ts), which is what the land is coloured with before anything is done to it */
const GRASS = 'vec3(0.577, 0.761, 0.447)';

const HEAD = /* glsl */ `
  uniform highp sampler2DArray uGrain;
  uniform float uCourtYear;
  uniform sampler2D uLie;
  uniform sampler2D uKind;
  uniform vec3 uHome;    // the city origin tile's corner in the scene, ground metres to one of the scene's
  uniform vec4 uChart;   // ground metres to a place on the charts
  uniform sampler2D uShore;
  uniform vec4 uBank;    // … and on the one of the banks
  // the same pattern at another size is turned as well: no line of one falls on a line of the other
  const mat2 ASKEW = mat2(0.8253, 0.5646, -0.5646, 0.8253), ACROSS = mat2(0.3256, -0.9455, 0.9455, 0.3256);
  vec4 pat(vec2 p, float which) { return texture(uGrain, vec3(p, which)); }
  // the broad noises, read once at the fineness that so many metres a pixel ask for (the card's own way reads them up to four times on a slant)
  vec4 broadly(vec2 p, float repeat, float metres) { return textureLod(uGrain, vec3(p / repeat, 4.0), log2(metres * GRAIN / repeat)); }
  // for places not every pixel comes to: how fast the ground goes by there is given (which costs more than the card's own way: only there)
  vec4 fine(vec2 p, float which, vec2 dx, vec2 dy) { return textureGrad(uGrain, vec3(p, which), dx, dy); }
  // … and on beaten earth, which has no blades to keep apart, at one fineness all round (even: m a pixel, 0 where it has some)
  vec4 finely(vec2 p, float which, vec2 dx, vec2 dy, float even) { if (even > 0.0) return textureLod(uGrain, vec3(p, which), log2(even * GRAIN)); return fine(p, which, dx, dy); }
  vec2 tiltOf(vec4 s) { return s.yz * 2.0 - 1.0; }
  float hash1(float v) { return fract(sin(v * 12.9898) * 43758.547); }
  ${YARDS_GLSL}
  // how readily a bed of the rock comes out: each by itself, and in bunches of three or four with gaps between them
  float bedOf(float v) { return (hash1(v) - 0.5) * 0.9 + (hash1(floor(v * 0.29) + 17.0) - 0.5) * 0.9; }
`;

// The early snapshots share one program. All later ones keep the dynamic
// year checks so travelling between them does not compile a shader per year.
const firstCourt = Math.min(1160, ...terrainLevels.map(level => level.from));
const lieFor = (year?: number) => /* glsl */ `
    // the lie of the land here: smooth, where the mesh is in flat faces
    vec2 place = (vWorld.xz - uHome.xy) * uHome.z, onChart = place * uChart.zw + uChart.xy;
    ${year != null && year < firstCourt ? '' : [cruzGroundClip, collegeClip, court13Clip].join('\n')}
    vec4 lie = texture2D(uLie, onChart), kind = texture2D(uKind, onChart);
    // (a step no higher than a foot at the water's edge is a part of the strand, not a cut bank)
    float stepped = cutFace;
    cutFace *= smoothstep(0.15, 0.6, vWorld.y - lie.z);
    vec2 down = n.xz * (stepped - cutFace);
    n = normalize(mix(vec3(-lie.x, 1.0, -lie.y), n, cutFace));
    vec3 dx3 = dFdx(vWorld), dy3 = dFdy(vWorld);
    // (down such a step the patterns go on as they would over flat ground, or they would be drawn out into ticks)
    vec2 dx = dx3.xz * uHome.z - down * dx3.y, dy = dy3.xz * uHome.z - down * dy3.y;
    place -= down * (vWorld.y - lie.z);
    float landSky = 1.0, landSun = 1.0;
    vec2 landTilt = lie.xy;
`;

const COLOUR = /* glsl */ `
    float wood = greenish * (1.0 - smoothstep(0.66, 0.73, vColor.g));
    float marsh = greenish * smoothstep(0.475, 0.52, vColor.b);
    float gold = drySlope(vWorld.y) * clamp(0.56 + 1.5 * pattern.r + 0.25 * pattern.a, 0.12, 0.86); // (as much as dryGrass.ts has made of it)
    vec3 before = albedo * mix(vec3(1.0), mix(${FAR.grass} / ${GRASS}, vec3(${GOLD}), gold), lawn);
    // (the engine's own marsh and wood are of other greens than the far land's: a line and a teal patch along the rim)
    before = mix(mix(before, ${FAR.grass} * vec3(0.985, 0.955, 0.95), marsh), ${FAR.wood}, wood);
    albedo = before;
    if (kind.r > 0.0 && cutFace < 1.0) {
      float ax = length(dx), ay = length(dy), foot = max(min(ax, ay), max(ax, ay) * 0.25); // the ground under a pixel, m, as finely as a pattern is read there
      float afar = smoothstep(0.02, 0.3, foot), rise = length(vec2(dx3.y, dy3.y)); // 0 where single tufts are seen, 1 where they are not
      vec4 wide = broadly(place, 610.0, max(ax, ay)), mid = broadly(ACROSS * place, 71.0, mix(foot, max(ax, ay), 0.35));
      // (the small patterns wander a little to and fro, or from above they would be seen to stand in rows)
      vec2 strewn = place + (wide.ga - 0.5) * 13.0;
      vec4 tufts = mix(pat(ASKEW * strewn / 8.3, 0.0), vec4(0.5), smoothstep(0.1, 0.45, foot));
      vec2 tuftTilt = tiltOf(tufts) * ASKEW;
      // the small rise and fall of the ground, and what scrub stands on it
      vec4 heath = pat(ASKEW * strewn / HEATH, 3.0);
      float form = 1.0 - smoothstep(0.35, 1.3, foot);
      vec4 blades = vec4(0.5), crumbs = vec4(0.5, 0.5, 0.5, 0.42), stones = crumbs;
      vec2 bladeTilt = vec2(0.0), crumbTilt = vec2(0.0), stoneTilt = vec2(0.0);
      float lee = 0.0;
      ${YARD_READ}
      // what kind of land the engine's colour stands for
      float field = uMown * warm * (1.0 - sandy) * (1.0 - firm), sand = max(sandy, (1.0 - greenish) * (1.0 - field));
      // the way to the river's edge, m: the engine's own strand goes by the squares of its mesh, this one by the water,
      // here a broad bar, there the grass comes down to it
      float off = kind.a < 0.25 ? textureLod(uShore, place * uBank.zw + uBank.xy, 0.0).r * 63.75 - 32.0 : 32.0;
      // (and further up as well, as far as those squares of some 29 m reach: on a cliff over the river they came out as white saw-teeth)
      if (kind.a < 0.36 && uMown < 0.5) sand = mix(1.0 - smoothstep(-2.5, 2.5, off - mix(0.5, 13.0, smoothstep(0.36, 0.64, wide.r * 0.55 + mid.b * 0.45))), sand * smoothstep(62.0, 90.0, kind.a * 255.0), smoothstep(24.0, 31.0, off));
      // sand lies where high water can lay it: not up a cliff, however near the river is on the map
      if (kind.a < 0.36 && uMown < 0.5) sand *= 1.0 - smoothstep(1.4, 3.0, vWorld.y - lie.z + (mid.r - 0.5) * 1.2);
      // (grass comes down on to the sand in tongues and tufts, not along a line)
      sand = smoothstep(0.24, 0.76, sand + 4.0 * sand * (1.0 - sand) * ((mid.g - 0.5) * 0.7 + (tufts.a - 0.5) * 0.6));
      sand *= 1.0 - track;
      float wild = 1.0 - max(field, sand);
      float red = smoothstep(0.3, 0.7, kind.g + (wide.g - 0.5) * 0.7);
      float steep = length(lie.xy), over = max(vWorld.y - lie.z, 0.0), crest = kind.b * 2.0 - 1.0, up0 = drySlope(vWorld.y);
      // the valley's floor, at whatever height the river has laid it by that year, and the brooks' own
      float low = max(1.0 - smoothstep(0.03, 0.2, up0), 1.0 - smoothstep(1.0, 3.0, over)) * (1.0 - smoothstep(0.03, 0.09, steep));
      float damp = lie.w + (wide.r - 0.5) * 0.62 + (mid.r - 0.5) * 0.4;

      // ---- rock: where beds come out along the slope, one over the other, in lenses that thin out ----
      float zone = smoothstep(0.07, 0.17, steep) * smoothstep(0.52, 0.9, steep * 1.15 + (wide.a - 0.5) * 1.2 + (mid.a - 0.5) * 0.9 + crest * 0.25 + 0.12) * (1.0 - marsh) * wild * smoothstep(0.02, 0.12, up0) * (1.0 - max(track, dug));
      vec4 broken = vec4(0.5);
      vec2 brokenTilt = vec2(0.0);
      float outcrop = 0.0, riser = 0.0, shade = 0.0, scree = 0.0;
      if (zone > 0.0) {
        broken = fine(ASKEW * place / 6.1, 2.0, ASKEW * dx / 6.1, ASKEW * dy / 6.1);
        brokenTilt = tiltOf(broken) * ASKEW;
        float layer = vWorld.y + dot(place, vec2(0.12, -0.03)) + (mid.g - 0.5) * 3.4 + (wide.a - 0.5) * 9.0 + (heath.r - 0.5) * 1.3 + (tufts.a - 0.5) * 0.5;
        // thin beds of a metre and thick ones of four, by turns
        float bed = (layer + 0.85 * sin(layer * 0.83) + 0.9 * sin(layer * 0.31)) / 1.9, pace = (1.0 + 0.7055 * cos(layer * 0.83) + 0.279 * cos(layer * 0.31)) / 1.9;
        float course = floor(bed), up = bed - course, seen = 1.0 - smoothstep(0.1, 0.4, rise * pace);
        // how much of a bed is bare, this one and the next one up
        vec2 thick = vec2(bedOf(course), bedOf(course + 1.0)) + mid.r * 2.1 + mid.b * 0.8 - 1.32;
        thick = smoothstep(0.08, 1.15, thick) * zone;
        float bare = thick.x * 0.66;
        riser = smoothstep(0.0, 0.04, up) * (1.0 - smoothstep(bare * 0.7, bare + 0.02, up)) * step(0.02, bare);
        outcrop = mix(thick.x * 0.55, smoothstep(0.36, 0.5, riser + (broken.a - 0.5) * 0.75 - (tufts.a - 0.5) * 0.5), seen);
        shade = smoothstep(0.84, 0.99, up) * smoothstep(0.02, 0.2, thick.y) * seen;
        scree = smoothstep(0.35, 1.0, up) * smoothstep(0.02, 0.3, thick.y);
        riser *= seen;
      }

      // ---- how much of the earth is bare: crests, slopes, what has been trodden ----
      float fresh = smoothstep(0.26, 0.64, damp + (tufts.a - 0.5) * 0.36 + (mid.g - 0.5) * 0.42 - (heath.r - 0.5) * 0.3 * form);
      float worn = smoothstep(0.47, 0.94, wide.g * 0.5 + mid.b * 0.5 + crest * 0.13 + steep * 0.22 - fresh * 0.2 + wood * 0.05 - marsh * 0.25 + scree * 0.14 + (heath.r - 0.5) * 0.14 * form);
      worn = max(worn, trod * 1.3 - weedy * 0.8); fresh = min(1.0, fresh + weedy * 0.35);
      float even = trod < 0.3 ? 0.0 : mix(foot, max(ax, ay), 0.35);
      if (foot < CLOSE) {
        float close = 1.0 - smoothstep(CLOSE * 0.2, CLOSE, foot);
        if (sand < 1.0 && bladed) {
          blades = mix(blades, finely(strewn / 2.1, 0.0, dx / 2.1, dy / 2.1, even / 2.1), close);
          bladeTilt = tiltOf(blades);
        }
        if ((worn > 0.0 || wild < 1.0) && !plain) {
          crumbs = mix(crumbs, finely(ASKEW * strewn / 1.7, 1.0, ASKEW * dx / 1.7, ASKEW * dy / 1.7, even / 1.7), close);
          crumbTilt = tiltOf(crumbs) * ASKEW;
        }
        #if LAND_LOOK > 1
          // what stands between the sun and the point: tufts and stones throw a short shadow
          vec2 toSun = uSun.xz / max(uSun.y, 0.25) * 0.02;
          lee = clamp((fine((strewn + toSun) / 2.1, 0.0, dx / 2.1, dy / 2.1).a - blades.a) * 1.6, 0.0, 0.5) * close;
        #endif
      }
      if ((worn > 0.0 || sand > 0.0) && foot < 0.3 && stoned) {
        stones = mix(finely(ACROSS * strewn / 5.3, 1.0, ACROSS * dx / 5.3, ACROSS * dy / 5.3, even / 5.3), stones, smoothstep(0.1, 0.3, foot));
        stoneTilt = tiltOf(stones) * ACROSS;
      }
      float cover = blades.a * 0.5 + tufts.a * 0.5, bare = mix(smoothstep(-0.1, 0.1, worn * 1.06 - cover), worn * worn * (3.0 - 2.0 * worn), afar);

      // ---- grass: straw on the open slopes, green where the ground keeps its water, low dark scrub in drifts ----
      vec3 straw = mix(vec3(0.618, 0.556, 0.408), vec3(0.718, 0.66, 0.512), clamp(0.5 + (wide.b - 0.5) * 1.5 + (tufts.r - 0.5) * 1.1, 0.0, 1.0));
      vec3 green = mix(vec3(0.415, 0.425, 0.285), vec3(0.555, 0.55, 0.375), clamp(0.5 + (mid.b - 0.5) * 1.5 + (blades.r - 0.5) * 1.1, 0.0, 1.0));
      green = mix(green, vec3(0.425, 0.455, 0.305), smoothstep(0.55, 0.95, damp) * 0.55);
      // (at the end of July there is straw standing in the greenest meadow)
      vec3 grass = mix(straw, green, fresh * clamp(0.5 + 0.55 * mid.a + (tufts.r - 0.5) * 0.9, 0.55, 1.0));
      float shag = (blades.r - 0.5) * 1.1 + (tufts.r - 0.5) * 0.6;
      shag = min(shag, 0.12 + shag * 0.45); // (straw in the sun is bright, not white)
      vec3 turf = grass * (1.0 + shag * vec3(0.92, 1.0, 1.1));

      // ---- bare earth between the tufts; its stones are the rock's ----
      vec3 soil = mix(mix(vec3(0.585, 0.51, 0.385), vec3(0.665, 0.595, 0.47), wide.a), mix(vec3(0.555, 0.45, 0.36), vec3(0.63, 0.53, 0.43), wide.a), red);
      vec3 stone = mix(mix(vec3(0.61, 0.57, 0.475), vec3(0.735, 0.69, 0.59), mid.a), mix(vec3(0.555, 0.455, 0.39), vec3(0.65, 0.555, 0.48), mid.a), red);
      soil = mix(soil, vec3(0.585, 0.53, 0.425), low * 0.8);
      float stony = clamp((mid.a - 0.5) * 2.6 + crest * 0.3 + steep * 1.2 + 0.25 - low + scree, 0.0, 1.0);
      float pebbles = smoothstep(0.5, 0.62, crumbs.a) * (0.35 + 0.65 * stony), lies = smoothstep(0.5, 0.58, stones.a) * stony * step(0.35, stones.r + 0.3 * stony);
      vec3 ground = mix(soil * (1.0 + (crumbs.r - 0.5) * 1.2 + (mid.g - 0.5) * 0.25), stone * (0.3 + 1.05 * crumbs.r), pebbles);
      ground = mix(ground, stone * (0.3 + 0.95 * stones.r) * (0.75 + 0.5 * crumbs.r), lies);

      // ---- low scrub, cushion by cushion; from afar what they are together ----
      float scrub = smoothstep(0.42, 0.95, wide.b * 0.5 + mid.r * 0.5 + steep * 0.12 - low * 0.3 + (mid.g - 0.5) * 0.4) * (1.0 - marsh) * wild * (1.0 - smoothstep(0.08, 0.4, trod));
      float cushion = 0.0, shaded = 0.0;
      vec3 shrub = vec3(0.4);
      if (scrub > 0.0) {
        float cut = 1.1 - 0.85 * scrub, single = 1.0 - smoothstep(0.12, 0.45, foot), body = heath.a + (tufts.a - 0.5) * 0.4 + (blades.a - 0.5) * 0.25;
        cushion = smoothstep(cut - 0.06, cut + 0.12, body);
        // ragged and rounded, always darker than the grass about it, and its shadow beside it
        shrub = min(mix(vec3(0.345, 0.365, 0.235), vec3(0.47, 0.455, 0.32), mid.a), grass * 0.84) * (1.0 + shag * 0.9) * mix(0.9, 0.9 + 0.16 * smoothstep(cut, cut + 0.3, body), single);
        #if LAND_LOOK > 1
          if (single > 0.0) {
            vec2 to = uSun.xz / max(uSun.y, 0.3) * 0.2;
            shaded = smoothstep(cut - 0.06, cut + 0.12, fine(ASKEW * (strewn + to) / HEATH, 3.0, ASKEW * dx / HEATH, ASKEW * dy / HEATH).a) * (1.0 - cushion) * single * 0.6;
          }
        #endif
        cushion = mix(HEATH_SHARE * smoothstep(0.0, 0.85, 0.85 * scrub - 0.1), cushion, single) * mix(0.65, 0.95, smoothstep(0.008, 0.05, foot));
      }

      // ---- put together ----
      vec3 look = mix(mix(turf, ground, bare), shrub, cushion);
      vec2 tilt = mix(bladeTilt * 0.8 + tuftTilt * 0.6, crumbTilt * mix(1.3, 0.35, lies) + stoneTilt * 1.3 * lies, bare) + (tiltOf(heath) * ASKEW) * mix(0.4, 1.1, cushion) * form;
      float hollow = mix(mix(0.68 + 0.64 * cover, 0.95, bare), 0.9, cushion) * (1.0 - 0.35 * shaded);
      vec3 cliff = stone * (0.34 + 1.08 * broken.r + 0.25 * (crumbs.r - 0.5)) * (0.9 + 0.2 * mid.b);
      look = mix(look, cliff, outcrop);
      tilt = mix(tilt, brokenTilt * 1.1 + normalize(lie.xy + 1e-4) * 1.1 * riser, outcrop);
      hollow = mix(hollow, 0.55 + 0.65 * broken.a, outcrop) * (1.0 - 0.55 * shade);
      ${YARD_LOOK}

      // where the river has bitten into its bank: a face of brown silt under the lip of the turf
      if (off < 31.0 && steep > 0.045) {
        float foothold = over - 0.8 - mid.g * 1.5, tall = 0.3 + 1.7 * mid.r;
        float bitten = smoothstep(0.045, 0.075, steep) * smoothstep(0.0, 0.12, foothold) * (1.0 - smoothstep(tall * 0.8, tall, foothold + (tufts.a - 0.5) * 0.5)) * (1.0 - smoothstep(24.0, 31.0, off)) * (1.0 - sand);
        look = mix(look, vec3(0.56, 0.495, 0.385) * (0.55 + 0.9 * crumbs.r) * (0.9 + 0.2 * hash1(floor(vWorld.y * 3.1 + (mid.a - 0.5) * 2.0))), bitten * 0.9);
        tilt = mix(tilt, crumbTilt * 0.8 + normalize(lie.xy + 1e-4) * 0.7, bitten);
        hollow = mix(hollow, 0.95 - 0.4 * smoothstep(tall * 0.55, tall, foothold), bitten);
      }

      // litter and thin grass under the trees
      if (wood > 0.0) {
        vec3 floorOf = mix(vec3(0.445, 0.375, 0.275), vec3(0.405, 0.405, 0.275), smoothstep(0.3, 0.7, mid.g * 0.5 + tufts.a * 0.5)) * (1.0 + shag);
        look = mix(look, floorOf, wood * 0.85 * (1.0 - outcrop) * (1.0 - firm));
      }
      if (marsh > 0.0) {
        vec3 sedge = mix(vec3(0.385, 0.42, 0.265), vec3(0.525, 0.535, 0.35), clamp(mid.r * 0.8 + tufts.r * 0.6 - 0.2, 0.0, 1.0)) * (1.0 + shag * 1.1);
        look = mix(look, mix(sedge, vec3(0.40, 0.36, 0.27) * (0.7 + 0.6 * crumbs.r), smoothstep(0.38, 0.26, tufts.a * 0.35 + mid.b * 0.65) * 0.65), marsh * smoothstep(-0.2, 0.25, 0.3 + (wide.a - 0.5) + (mid.r - 0.5) * 1.2));
      }
      if (field > 0.0) {
        // Furrows follow one continuous line across the field. The
        // broad displacement bends it without flipping direction in spots.
        vec2 way = vec2(0.93, 0.37);
        float line = dot(place, way) + (wide.b - 0.5) * 9.0, furrow = line / 0.62, wave = fract(furrow) - 0.5, near = 1.0 - smoothstep(0.2, 0.6, length(vec2(dot(dx, way), dot(dy, way))) / 0.62);
        float land = wide.r, tilled = 0.5 + 0.5 * cos(6.283 * wave);
        vec3 clods = soil * mix(0.93, 1.05, land) * (1.0 + (crumbs.r - 0.5) * 1.1 + (tilled - 0.5) * 0.3 * near);
        clods = mix(clods, stone * (0.5 + 0.9 * crumbs.r), pebbles * 0.6);
        // last year's straw and weeds
        clods = mix(clods, grass * (1.0 + shag), smoothstep(0.5, 0.75, blades.a * 0.35 + mid.g * 0.4 + wide.g * 0.35 + (land - 0.5) * 0.16) * 0.75);
        look = mix(look, clods, field);
        tilt = mix(tilt, crumbTilt * 0.7 + way * sin(6.283 * wave) * 0.42 * near, field);
        hollow = mix(hollow, 0.9 + 0.12 * tilled, field);
      }
      if (sand > 0.0) {
        // the river's own: coarse pale sand in low ridges, damp between them, bars of gravel where the stream ran hard, a dark wet edge
        float ridge = heath.r + (mid.g - 0.5) * 0.5, gravel = smoothstep(0.46, 0.62, mid.b * 0.55 + wide.r * 0.25 + ridge * 0.2);
        vec3 strand = mix(vec3(0.695, 0.64, 0.535), vec3(0.785, 0.735, 0.63), mid.r) * (1.0 + (crumbs.r - 0.5) * 0.4 * (1.0 + gravel) + (stones.r - 0.5) * 0.4);
        vec3 cobbles = mix(vec3(0.555, 0.525, 0.47), vec3(0.74, 0.70, 0.63), mid.a) * (0.44 + 0.6 * crumbs.r + 0.55 * stones.r);
        strand = mix(strand, cobbles, clamp(gravel * 0.55 + smoothstep(0.5, 0.62, max(crumbs.a, stones.a)) * (0.12 + gravel), 0.0, 0.9));
        strand *= mix(vec3(0.88, 0.87, 0.855), vec3(1.0), smoothstep(0.22, 0.52, ridge));
        // here and there something has taken root in it, more of it further from the water
        strand = mix(strand, mix(green, straw, 0.4) * (0.92 + shag), smoothstep(0.93, 1.03, heath.a + clamp(off, 0.0, 16.0) * 0.012) * (1.0 - smoothstep(0.12, 0.45, foot)) * 0.85);
        strand *= mix(vec3(0.69, 0.67, 0.64), vec3(1.0), smoothstep(0.2, 1.9, off + (mid.a - 0.5) * 2.4 + (crumbs.r - 0.5) * 0.7));
        look = mix(look, strand, sand);
        tilt = mix(tilt, crumbTilt * mix(0.3, 0.7, gravel) + stoneTilt * mix(0.2, 0.7, gravel) + (tiltOf(heath) * ASKEW) * 0.45 * form, sand);
        hollow = mix(hollow, 0.97, sand);
      }

      float mine = kind.r * (1.0 - cutFace);
      albedo = mix(before, look, mine);
      landTilt = lie.xy * (1.0 + 0.35 * mine) + tilt * mine;
      landSky = mix(1.0, hollow * 0.95, mine);
      landSun = 1.0 + (0.12 - (lee * (1.0 - bare) + shaded) * (1.0 - outcrop)) * mine;

      // Past the last tree that is planted (SOWN in lib/reach.ts) a wood is what the far land makes of it, the tops of its
      // trees: the same lights and darks (lib/FarLand.ts), dark as the planted ones at first and by the rim in the far land's
      // own green, so it goes on over both edges as one wood.
      float bald = wood > 0.0 ? wood * smoothstep(-160.0, 0.0, PAST_LAST_TREE) : 0.0;
      if (bald > 0.0) {
        float broad = vnoise(place / 420.0) - 0.5, small = (vnoise(place / 34.0) - 0.5) * (1.0 - smoothstep(10.0, 40.0, dot(abs(dx) + abs(dy), vec2(1.0))));
        albedo = mix(albedo, mix(${FAR.wood}, vec3(0.34, 0.365, 0.218), kind.r) * (1.0 + 0.5 * small + 0.18 * broad), bald);
        landTilt = mix(landTilt, lie.xy, bald);
        landSky = mix(landSky, 1.0, bald); landSun = mix(landSun, 1.0, bald);
      }
    }
    if (kind.r > 0.0 && cutFace > 0.0) {
      // where the river has cut its bank: silt and gravel, laid down in courses, wet and dark at the foot, and here and there the turf hanging down over it
      float turn = n.x * n.z > 0.0 ? -1.0 : 1.0;
      vec4 cut = fine(vec2(place.x + turn * place.y, vWorld.y * 1.7) / 5.3, 1.0, vec2(dx.x + turn * dx.y, dx3.y * 1.7) / 5.3, vec2(dy.x + turn * dy.y, dy3.y * 1.7) / 5.3);
      float wetFoot = 1.0 - smoothstep(0.1, 0.8, vWorld.y - lie.z), hang = smoothstep(0.44, 0.6, broadly(ACROSS * place, 71.0, 1.0).b + (cut.a - 0.4) * 0.35) * (1.0 - wetFoot);
      vec3 silt = vec3(0.545, 0.485, 0.385) * mix(1.0, 0.72, wetFoot) * mix(0.55 + 0.9 * cut.r, 1.0, 0.7 * wetFoot) * (0.9 + 0.2 * hash1(floor(vWorld.y * 2.7 + (cut.a - 0.5) * 1.4)) * (1.0 - wetFoot));
      silt = mix(silt, vec3(0.42, 0.435, 0.285) * (0.6 + 0.8 * cut.r), hang * 0.8);
      albedo = mix(albedo, silt, cutFace * kind.r);
    }
`;

/** The engine's ground shader with the land in it, or null if it is not that shader any more. */
export function dressedGround(source: string, level: Level = 'medium', year?: number) {
  for (const anchor of Object.values(ANCHORS)) if (source.split(anchor).length !== 2) return null;
  const main = source.lastIndexOf('void main()'), added = source.includes(LINES.ground.add) ? LINES.ground.add : '';
  const grain = source.indexOf(ANCHORS.grain) + ANCHORS.grain.length, colour = source.indexOf(ANCHORS.colour);
  if (!(main > 0 && grain > main && colour > grain)) return null;
  const look = `\n  #define LAND_LOOK ${by(level, 0, 1, 2)}\n  #define CLOSE ${CLOSE[level].toFixed(3)}\n  #define FORUM_AT vec2(${originOffset.map((v) => v.toFixed(1)).join(', ')})\n  #define PAST_LAST_TREE ${!SOWN.length ? '1e6' : SOWN.map(([x, z, far]) => `length(place - vec2(${(originOffset[0] + x).toFixed(1)}, ${(originOffset[1] + z).toFixed(1)})) - ${far.toFixed(1)}`).reduce((a, b) => `min(${a}, ${b})`)}\n  #define GRAIN ${GRAIN.toFixed(1)}\n  #define HEATH ${HEATH.toFixed(1)}\n  #define HEATH_SHARE ${heathShare(0).toFixed(2)}`;
  return (source.slice(0, main) + (source.includes('float drySlope(') ? '' : dried()) + look + HEAD + source.slice(main, grain) + '\n    ' + source.slice(colour))
    .replace(ANCHORS.normal, (it) => it + lieFor(year))
    .replace(ANCHORS.colour + added, (it) => it + COLOUR)
    .replace(ANCHORS.bumps, 'sunNormal = mix(normalize(vec3(-landTilt.x, 1.0, -landTilt.y)), sunNormal, cutFace);')
    .replace(ANCHORS.light, 'vec3 light = uAmbient * 0.9 * landSky * shadeSky(sunSeen) + uSunColor * 0.55 * landSun * sunOn;');
}

/** The patterns of the land are the same every year: maps beside one another have them together. They are painted for the first, and given back with the last. */
let painted: { level: Level; users: number; uniform: { value: THREE.DataArrayTexture }; done(): void } | null = null;
function patternsFor(level: Level) {
  if (painted?.level === level) { painted.users++; return painted; }
  const none = new THREE.DataArrayTexture(new Uint8Array(4 * LAYERS.length).fill(128), 1, 1, LAYERS.length), grain = new THREE.DataArrayTexture(new Uint8Array(GRAIN * GRAIN * 4 * LAYERS.length), GRAIN, GRAIN, LAYERS.length);
  none.needsUpdate = true;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.anisotropy = by(level, 2, 4, 8);
  grain.generateMipmaps = true;
  const its = painted = { level, users: 1, uniform: { value: none }, done() { if (--its.users) return; none.dispose(); grain.dispose(); if (painted === its) painted = null; } };
  const pool = planesFor(GRAIN);
  const paint = (i: number) => {
    if (!its.users) { pool.clear(); return; }
    pool.reset();
    const name = LAYERS[i];
    grain.image.data!.set(PAINT[name](GRAIN, dice(SEEDS[name]), pool), i * GRAIN * GRAIN * 4);
    if (i + 1 < LAYERS.length) { setTimeout(paint, 0, i + 1); return; }
    pool.clear();
    grain.needsUpdate = true;
    its.uniform.value = grain;
  };
  setTimeout(paint, 0, 0);
  return its;
}

/** The land seen from close by. `ground` is the engine's own material of this map, before it is first compiled; `yards`: the ground of the town on it; `unseen`: nobody looks while the tiles come in. */
export function dressGround(ground: THREE.ShaderMaterial, uniforms: BaseUniforms, level: Level, yards = new YardLook(), unseen = false, overlays: THREE.ShaderMaterial[] = [], year?: number): { dispose(): void } {
  // the patterns are painted one by one while the tiles come in, not all at a stroke; till then the land is plain
  const patterns = patternsFor(level), uGrain = patterns.uniform;
  const chart = new LandChart();
  const lie = new THREE.DataTexture(chart.lie, chart.wide, chart.high, THREE.RGBAFormat, THREE.HalfFloatType), kind = new THREE.DataTexture(chart.kind, chart.wide, chart.high);
  const shore = new THREE.DataTexture(chart.shore, chart.shoreWide, chart.shoreHigh, THREE.RedFormat);
  for (const it of [lie, kind, shore]) it.magFilter = it.minFilter = THREE.LinearFilter;
  const own = {
    ...yards.uniforms, ...plainUniform(), uGrain, uLie: { value: lie }, uKind: { value: kind }, uHome: { value: new THREE.Vector3(0, 0, 1) },
    // (a point of the chart lies in the middle of its texel)
    uChart: { value: new THREE.Vector4(((HOME.x - chart.x0) * FINE + 0.5) / chart.wide, ((HOME.y - chart.y0) * FINE + 0.5) / chart.high, FINE / TILE / chart.wide, FINE / TILE / chart.high) },
    uShore: { value: shore },
    uBank: { value: new THREE.Vector4(((HOME.x - chart.x0) * EDGE + 0.5) / chart.shoreWide, ((HOME.y - chart.y0) * EDGE + 0.5) / chart.shoreHigh, EDGE / TILE / chart.shoreWide, EDGE / TILE / chart.shoreHigh) },
  };
  const dressed = new Set<THREE.ShaderMaterial>();
  const dress = (material: THREE.ShaderMaterial) => {
    if (dressed.has(material)) return;
    dressed.add(material);
    const source = dressedGround(material.fragmentShader, level, year);
    if (!source) return;
    Object.assign(material.uniforms, own);
    material.fragmentShader = source;
    material.needsUpdate = true;
  };
  dress(ground);
  // The meadow can sample the overlays before the first terrain draw. Give
  // both passes the same finished shader before the meadow caches its copy.
  for (const overlay of overlays) dress(overlay);

  /** tiles by what of them has been read: a tile's water comes in after its land */
  const read = new Map<THREE.Object3D, number>();
  let frame = -1, stale = false, next = 0, came = 0;
  ground.onBeforeRender = (renderer, _scene, _camera, _geometry, object) => {
    const tile = object.parent, name = /^world (\d+)\/(\d+)\/(\d+)$/.exec(tile?.name ?? '');
    if (!tile?.parent || !name || Number(name[1]) !== NEAR_ZOOM || renderer.info.render.frame === frame) return;
    frame = renderer.info.render.frame;
    // where the city origin's tile is in the scene, which has an origin that moves
    const size = uniforms.uTileSpan.value * tile.scale.x;
    own.uHome.value.set(tile.position.x - (Number(name[2]) - HOME.x) * size, tile.position.z - (Number(name[3]) - HOME.y) * size, TILE / size);
    let news = false;
    for (const it of tile.parent.children) {
      const key = /^world \d+\/(\d+)\/(\d+)$/.exec(it.name);
      if (!key || read.get(it) === it.children.length) continue;
      read.set(it, it.children.length);
      for (const part of it.children) {
        const { geometry, material } = part as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>, a = geometry?.attributes;
        if (!a?.aGround || !geometry.index) continue;
        const at = { x: Number(key[1]), y: Number(key[2]) }, span = uniforms.uTileSpan.value;
        if (material === ground) chart.lay(at, span, a.position.array, a.aGround.array, geometry.index.array, chart.heights);
        else if (a.aShore) {
          chart.lay(at, span, a.position.array, a.aGround.array, geometry.index.array, chart.water, true);
          if (chart.banks(at, span, a.position.array, a.aShore.array, geometry.index.array)) shore.needsUpdate = true;
        }
        else if (material.uniforms?.uMown) { dress(material); continue; } // what lies on the land: woods, fields, sand
        else continue;
        news = true;
      }
    }
    // (while the tiles pour in the charts are drawn now and then, not for each of them)
    stale ||= news;
    const now = performance.now();
    if (news) came = now;
    if (!stale || now < next || unseen && now - came < 600) return;
    chart.draw();
    lie.needsUpdate = kind.needsUpdate = true;
    stale = false;
    next = performance.now() + (performance.now() - now) * 4;
  };
  return { dispose() { patterns.done(); for (const it of [lie, kind, shore]) it.dispose(); } };
}
