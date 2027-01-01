import * as THREE from 'three';
import type { Yards } from '../town/yards.ts';
import { cutUniforms, layCuts } from './groundCuts.ts';

// The town's own ground as it is seen: the chart of it (lib/town/yards.ts) for the shaders of the land (ground.ts) and of the meadow. It says how bare a
// place is trodden and what it is; what there is to be seen comes from the patterns the land has read already, so a yard costs little more than a meadow.

/** What the shaders need to ask it. */
export const YARDS_GLSL = /* glsl */ `
  uniform sampler2D uYards;
  uniform vec4 uYardsAt;   // its corner, m from the forum, and from there to a place on it
  uniform vec4 uYardsHow;  // its places to a metre; 1: today's yards, of asphalt; the colour of … (uYardsTone)
  uniform vec3 uYardsTone; // … the stones they are paved with
  // how bare it is trodden; what it is: 0 paved, a quarter gravel, a half earth, 1 a garden; how far to the next wall or way, m, less than 0 on a way
  vec3 yardAt(vec2 p, float metres) {
    vec2 at = (p - uYardsAt.xy) * uYardsAt.zw;
    if (at.x <= 0.0 || at.y <= 0.0 || at.x >= 1.0 || at.y >= 1.0) return vec3(0.0, 0.5, 8.0);
    vec3 yard = textureLod(uYards, at, log2(max(1.0, metres * uYardsHow.x))).rgb;
    return vec3(yard.rg, yard.b * 15.94 - 8.0);
  }
  // The ground and the nearby leaves must agree to within a few cm.
  vec2 gardenRun(vec2 p, vec2 along) {
    float s = dot(p, along);
    return vec2(dot(p, vec2(-along.y, along.x)) + 0.065 * sin(s * 0.72), s);
  }
  float gardenPath(vec2 run) {
    return abs(fract((run.y + 0.15 * sin(run.x * 0.6)) / 12.0) - 0.5) * 12.0;
  }
  // Local coordinates about a plant, its vigour and the crop of its row.
  vec4 gardenPlant(vec2 run) {
    float bed = run.x / 1.55, off = (fract(bed) - 0.5) * 1.55;
    float crop = fract(floor(bed * 0.5) * 0.618 + 0.17);
    float s = run.y / 0.51 + 0.5 * step(0.0, off) + crop;
    float seed = fract(floor(bed) * 0.473 + floor(s) * 0.671 + sign(off) * 0.19);
    vec3 jitter = fract((seed + 1.0) * seed * vec3(21.3, 73.1, 37.9));
    vec2 delta = vec2(abs(off) - 0.28, (fract(s) - 0.5) * 0.51) + (jitter.xy - 0.5) * 0.075;
    return vec4(delta, jitter.z, crop);
  }
`;

/** Read before anything is said of the land there: `strewn` patterns are known, no colour yet. */
export const YARD_READ = /* glsl */ `
      vec2 inTown = place - FORUM_AT;
      vec3 yard = yardAt(inTown, max(ax, ay));
      float trod = yard.x, side = 8.0, track = 0.0, firm = 0.0, dug = 0.0, flagged = 0.0, weedy = 0.0, grit = 0.0, strawy = 0.0;
      if (trod > 0.004) {
        // (its edges are worn: they wander by a foot or two)
        side = yard.z + (mid.g - 0.5) * 1.1 + (tufts.a - 0.5) * 0.45; track = 1.0 - smoothstep(-0.35, 0.3, side); firm = smoothstep(0.42, 0.85, trod);
        dug = smoothstep(0.72, 0.95, yard.y) * firm * (1.0 - smoothstep(0.26, 0.49, length(lie.xy)));
        // A metre-wide cover cell on the bank behind Rua da Ilha is not
        // a surveyed kerb. Feather inferred yard paving into the slope.
        float bank = uYardsHow.y * (1.0 - smoothstep(12.0, 25.0, distance(inTown, vec2(-121.5,138.3))));
        float fringe = bank * smoothstep(0.05, 0.32, length(lie.xy));
        float border = yard.y + (tufts.a - 0.5) * (0.08 * (1.0 - uYardsHow.y) + 0.12 * bank);
        flagged = (1.0 - smoothstep(0.1 - bank * 0.08, 0.2 + bank * 0.12, border)) * firm * (1.0 - track);
        flagged *= 1.0 - fringe * smoothstep(0.35, 2.2, yard.z);
        // weeds stand at the foot of the walls and along the ways, where nobody treads
        weedy = smoothstep(0.5, 0.64, mid.b * 0.62 + tufts.a * 0.38) * (1.0 - track) * (1.0 - smoothstep(0.3, 1.5, abs(side - 0.25)));
        // gravel by the ways and the doors, straw in some corners
        grit = clamp(1.0 - smoothstep(0.3, 0.47, yard.y) + 0.25 * (1.0 - smoothstep(0.3, 2.4, abs(side))), 0.0, 1.0); strawy = smoothstep(0.54, 0.64, mid.a * 0.65 + tufts.a * 0.35) * (1.0 - track);
      }
      // what of the small patterns there is to be seen: on beaten earth no blades, and larger stones only in gravel
      bool plain = flagged >= 1.0, bladed = !plain && (firm < 1.0 || dug > 0.0 || weedy > 0.0 || strawy > 0.0), stoned = !plain && dug < 1.0 && (trod < 0.3 || grit > 0.3);
`;

/** What the ground of the town is, over all else that lies there: beaten earth, gardens, pavings. Goes into `look`, `tilt` and `hollow`; all in one branch, so the meadow does not pay for it. */
export const YARD_LOOK = /* glsl */ `
      if (firm > 0.0) {
        if (dug < 1.0 && flagged < 1.0) {
          // earth beaten hard, pale with dust on the ways, dark where slops and beasts have been; gravel by the ways and the doors
          float slops = smoothstep(0.5, 0.72, mid.r * 0.5 + wide.g * 0.5 + (tufts.a - 0.5) * 0.2) * (1.0 - 0.75 * track);
          vec3 beaten = mix(vec3(0.60, 0.53, 0.415), vec3(0.715, 0.65, 0.535), clamp(0.25 + (wide.a - 0.5) * 1.2 + 0.6 * track, 0.0, 1.0)) * mix(vec3(1.0), vec3(1.01, 0.93, 0.86), red);
          beaten *= (1.0 + (crumbs.r - 0.5) * 0.7 + (mid.g - 0.5) * 0.34 + (tufts.r - 0.5) * 0.16) * mix(vec3(1.0), vec3(0.75, 0.715, 0.68), slops);
          // (what wheels and feet keep smooth, as far in from either edge)
          beaten *= 1.0 + 0.07 * track * (1.0 - smoothstep(0.15, 0.5, abs(yard.z + 1.15 + (mid.a - 0.5) * 0.6)));
          beaten = mix(beaten, stone * (0.42 + 0.78 * crumbs.r), smoothstep(0.5, 0.62, crumbs.a) * (0.1 + 0.62 * grit));
          beaten = mix(beaten, stone * (0.4 + 0.76 * stones.r), smoothstep(0.54, 0.62, stones.a) * max(0.0, grit - 0.3) * 0.5);
          float straws = smoothstep(0.6, 0.8, blades.r) * strawy;
          beaten = mix(beaten, vec3(0.79, 0.69, 0.46), straws * 0.75);
          float laid = firm * bare * (1.0 - outcrop);
          look = mix(look, beaten, laid);
          tilt = mix(tilt, crumbTilt * 0.6 + stoneTilt * 0.6 * grit, laid);
        }
        if (dug > 0.0) {
          // beds as long as a man can reach over from either side, some to a crop, with paths between them; or vines
          vec4 cell = texelFetch(uYards, ivec2((inTown - uYardsAt.xy) * uYardsHow.x), 0);
          int kept = int(cell.a * 255.0 + 0.5), grows = kept & 3;
          float way = float(kept >> 2) * 0.0490874;
          vec2 along = vec2(sin(way), -cos(way)), run = gardenRun(inTown, along), leafTilt = vec2(0.0);
          vec3 mould = mix(vec3(0.50, 0.425, 0.32), vec3(0.575, 0.495, 0.38), mid.a) * mix(vec3(1.0), vec3(1.0, 0.92, 0.86), red) * (1.0 + (crumbs.r - 0.5) * 1.1), plot = mould;
          // Filter coverage, never the packed direction. At grazing angles a
          // path texel under a coarse sample must not start a new row.
          float leafy = 0.0, single = 1.0 - smoothstep(0.08, 0.28, max(ax, ay));
          float rows = step(0.9, cell.g) * (1.0 - smoothstep(0.32, 1.0, max(ax, ay)));
          if (grows == 0) {
            // Parallel raised beds, two staggered files of plants per bed.
            // A cross path serves the entire plot. Crops vary along strips.
            float bed = run.x / 1.55, centre = (fract(bed) - 0.5) * 1.55, off = abs(centre);
            vec4 head = gardenPlant(run);
            float crop = head.w, path = gardenPath(run);
            float ridge = (1.0 - smoothstep(0.51, 0.64, off + (tufts.a - 0.5) * 0.08)) * (1.0 - smoothstep(5.58, 5.77, path));
            float inBed = mix(0.7, ridge, rows);
            vec3 leaf = mix(vec3(0.28, 0.375, 0.20), vec3(0.46, 0.52, 0.315), crop);
            float radius = 0.16 + 0.075 * crop + 0.08 * head.z;
            float plant = 1.0 - smoothstep(radius * 0.46, radius * 1.2, length(head.xy) + (blades.a - 0.5) * 0.16);
            float line = 1.0 - smoothstep(0.12, 0.27, abs(head.x));
            leafy = mix(0.46, mix(0.78 * line, mix(0.73 * line, plant, 0.76), single), rows) * inBed;
            leaf *= 1.0 + single * (0.18 * (head.z - 0.5) - 0.16 * (1.0 - plant));
            vec3 pathSoil = vec3(0.625, 0.556, 0.44) * (1.0 + (crumbs.r - 0.5) * 0.7);
            plot = mix(mix(pathSoil, mould, inBed), leaf * (0.72 + 0.56 * blades.r) * (0.9 + 0.2 * mid.b), leafy);
            leafTilt = bladeTilt * 0.9 * leafy + vec2(-along.y, along.x) * sign(centre) * 0.32 * ridge * rows * smoothstep(0.27, 0.56, off);
          } else if (grows == 1) {
            float off = abs(fract(run.x / 2.1) - 0.5) * 2.1;
            leafy = mix(0.4, 1.0 - smoothstep(0.3, 0.5 + foot, off + (tufts.a - 0.5) * 0.55 + (mid.b - 0.5) * 0.4), rows);
            plot = mix(mix(mould, straw * 0.95, 0.35 * smoothstep(0.45, 0.6, tufts.a)), mix(vec3(0.40, 0.425, 0.285), vec3(0.495, 0.505, 0.345), mid.b) * (0.7 + 0.6 * tufts.r), leafy);
            leafTilt = tuftTilt * leafy;
          } else if (grows == 2) { plot = mix(turf, mix(green, straw, 0.45) * (1.0 + shag), 0.6); leafy = 0.7; leafTilt = bladeTilt * 0.7 + tuftTilt * 0.5; }
          else { plot = mix(vec3(0.44, 0.472, 0.315), vec3(0.51, 0.53, 0.365), mid.b) * (1.0 + shag * 0.55); leafy = 0.8; leafTilt = bladeTilt * 0.4; }
          // A distant garden tends to one muted colour instead of point
          // sampling random crops through the mipmapped coverage mask.
          plot = mix(mix(mould, turf, 0.56), plot, 1.0 - smoothstep(0.8, 2.8, max(ax, ay)));
          look = mix(look, plot, dug);
          tilt = mix(tilt, crumbTilt * 0.8 * (1.0 - leafy) + leafTilt, dug);
          hollow = mix(hollow, 0.97 - 0.12 * leafy + 0.16 * leafy * (blades.a - 0.5), dug);
        }
        if (flagged > 0.0) {
          // stones as they came, their joints full of earth; today asphalt, and small pale stones by the walls
          vec4 flags = textureLod(uGrain, vec3(ACROSS * inTown / 4.6, 2.0), log2(mix(foot, max(ax, ay), 0.35) * GRAIN / 4.6));
          float worked = uYardsHow.y, footway = worked * (1.0 - smoothstep(1.55, 1.75, yard.z));
          vec3 laid = uYardsTone * (0.62 + 0.72 * flags.r + (crumbs.r - 0.5) * 0.2) * (0.93 + 0.14 * mid.a);
          laid = mix(laid, mix(green, soil, 0.6) * (0.9 + shag), (1.0 - smoothstep(0.2, 0.42, flags.a)) * smoothstep(0.42, 0.6, mid.g) * 0.5 * (1.0 - worked));
          laid = mix(laid, mix(vec3(0.475, 0.47, 0.46) * (0.9 + 0.2 * wide.a + 0.12 * (crumbs.r - 0.5)) * (0.94 + 0.12 * mid.r), vec3(0.69, 0.665, 0.615) * (0.9 + 0.25 * (crumbs.r - 0.5) + 0.1 * mid.r), footway), worked);
          look = mix(look, laid, flagged);
          tilt = mix(tilt, tiltOf(flags) * ACROSS * mix(0.45, 0.02, worked) + crumbTilt * 0.12, flagged);
          hollow = mix(hollow, mix(0.72 + 0.4 * flags.a, 0.97, worked), flagged);
        }
      }
`;

/** The stones a yard is paved with by the year, as the eye has them. */
const TONES: readonly (readonly [until: number, tone: readonly [number, number, number]])[] = [[500, [0.665, 0.625, 0.545]], [1850, [0.60, 0.56, 0.48]], [1920, [0.585, 0.555, 0.495]], [Infinity, [0.575, 0.555, 0.515]]];

/** the side of a square of `green`, m: no more than the step to spare on both sides */
const COARSE = 2;

export class YardLook {
  private readonly none = new THREE.DataTexture(new Uint8Array([0, 128, 255, 0]), 1, 1);
  private chart: THREE.DataTexture | null = null;
  /** the same objects for every material that asks */
  readonly uniforms = { ...cutUniforms(), uYards: { value: this.none as THREE.Texture }, uYardsAt: { value: new THREE.Vector4() }, uYardsHow: { value: new THREE.Vector4(1, 0, 0, 0) }, uYardsTone: { value: new THREE.Vector3(...TONES[1][1]) } };
  /** how many charts there have been: who has made something of one does it anew (meadow.ts) */
  laid = 0;
  /** by squares of so many metres: 1 where anything at all may grow by the chart */
  private green: { x0: number; z0: number; wide: number; high: number; some: Uint8Array } | null = null;
  constructor() { this.none.needsUpdate = true; }
  /** Whether nothing whatever grows in a square of the town: under its houses, and where people walk but for the weeds at the foot of the walls (the rule of meadow.ts's own chart, with a step to spare). */
  bare(x: number, z: number, side: number) {
    const { green } = this; if (!green) return false;
    const i0 = Math.floor((x - green.x0) / COARSE), i1 = Math.floor((x + side - green.x0) / COARSE), j0 = Math.floor((z - green.z0) / COARSE), j1 = Math.floor((z + side - green.z0) / COARSE);
    if (i0 < 0 || j0 < 0 || i1 >= green.wide || j1 >= green.high) return false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (green.some[j * green.wide + i]) return false;
    return true;
  }
  /** The chart of a year is there. */
  lay({ x0, z0, cell, wide, high, data }: Yards, year: number) {
    layCuts(this.uniforms, year);
    this.chart?.dispose();
    const chart = this.chart = new THREE.DataTexture(data as Uint8Array<ArrayBuffer>, wide, high);
    chart.magFilter = THREE.LinearFilter; chart.minFilter = THREE.LinearMipmapLinearFilter; chart.generateMipmaps = true;
    chart.needsUpdate = true;
    const { uYards, uYardsAt, uYardsHow, uYardsTone } = this.uniforms;
    uYardsAt.value.set(x0, z0, 1 / (wide * cell), 1 / (high * cell)); uYardsHow.value.set(1 / cell, year >= 1950 ? 1 : 0, 0, 0); uYardsTone.value.set(...TONES.find(([until]) => year < until)![1]);
    uYards.value = chart; this.laid++;
    const g = this.green = { x0, z0, wide: Math.floor(wide * cell / COARSE), high: Math.floor(high * cell / COARSE), some: new Uint8Array(0) }, near = Math.ceil(1 / cell); g.some = new Uint8Array(g.wide * g.high);
    for (let j = 0, k = 0; j < high; j++) for (let i = 0; i < wide; i++, k++) {
      const edge = data[k * 4 + 2], bed = data[k * 4 + 1] === 255 && (data[k * 4 + 3] & 3) === 0;
      if (!bed && data[k * 4] >= 214 && !(edge >= 128 && edge <= 146)) continue;
      for (const b of [j - near, j + near]) for (const a of [i - near, i + near]) { const p = Math.floor(a * cell / COARSE), q = Math.floor(b * cell / COARSE); if (p >= 0 && q >= 0 && p < g.wide && q < g.high) g.some[q * g.wide + p] = 1; }
    }
  }
  dispose() { this.chart?.dispose(); this.none.dispose(); this.uniforms.uCuts.value.dispose(); }
}
