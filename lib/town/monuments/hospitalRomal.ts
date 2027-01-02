import type { P, RoofPlane } from '../city.ts';
import { roofFaces } from '../roofPlanes.ts';
import { UP, v3, type Detail, type Facade, type MeshKit } from './medievalKit.ts';
import { front, rail, window, type Row, type Skin } from './modernParts.ts';
import { wallFace } from '../../../src/world3d/landmarks/gothic.ts';

// The rear buildings on Largo do Romal as they stand in 2026 (plots 4480,
// 3748, 3826). Roofs from DGT 2024 LiDAR and both CMC orthophotos, openings
// from the 2025 photographs. See dossiers/today/sargento-romal-poco/pass-97.md.
// Everything here is in town coordinates and metres above the sea.
const AT: P = [-347.67, 31.22], FLOOR = 20.3, SX = Math.sin(80.9 * Math.PI / 180), SZ = -Math.cos(80.9 * Math.PI / 180);
const local = ([x, z]: P): [number, number] => [SZ * (x - AT[0]) - SX * (z - AT[1]), SX * (x - AT[0]) + SZ * (z - AT[1])];
const point = (p: P, y: number) => { const [x, z] = local(p); return v3(x, y - FLOOR, z); };

type Slope = { o: P; k: RoofPlane };
const heightAt = ({ o, k }: Slope, [x, z]: P) => k[0] * (x - o[0]) + k[1] * (z - o[1]) + k[2];
const slope = (o: P, ...k: RoofPlane): Slope => ({ o, k });

// Along the south wall and out of it, from the south-west corner of the plan.
const D: P = [.93598, -.35206];
const south = (u: number, v: number): P => [-357.4 + D[0] * u - D[1] * v, 55 + D[1] * u + D[0] * v];

const NAVE = [slope([-359, 56], -.156, -.416, 30.588), slope([-359, 56], .109, .346, 33.81)];
const MIDDLE = [slope([-351, 35.8], .08, .25, 27.975), slope([-351, 35.8], .351, -.09, 33.013)];
const COURT = slope([-350.6, 38.1], .051, .251, 28.349);
const skin: Skin = { wall: 'white', trim: 'limeSand', roof: 'tileOld' };
const trimmed: Skin = { ...skin, trim: 'stone' };

/** Walls up to the lowest of the slopes, with a point where the ridge meets them. */
function walls(kit: MeshKit, ring: P[], slopes: Slope[], foot: number, skip: readonly number[] = []) {
  const top = (p: P) => Math.min(...slopes.map(s => heightAt(s, p)));
  // the plans below do not all run the same way round
  const round = Math.sign(ring.reduce((sum, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * z; }, 0));
  kit.material = 'white';
  ring.forEach((a, i) => {
    if (skip.includes(i)) return;
    const b = ring[(i + 1) % ring.length], at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const cuts = [0, 1];
    for (let j = 0; j < slopes.length; j++) for (let k = 0; k < j; k++) {
      const p = heightAt(slopes[j], a) - heightAt(slopes[k], a), q = heightAt(slopes[j], b) - heightAt(slopes[k], b);
      if (p * q < 0) cuts.push(p / (p - q));
    }
    cuts.sort((p, q) => p - q);
    const [ax, az] = local(a), [bx, bz] = local(b), out = v3(az - bz, 0, bx - ax).normalize().multiplyScalar(-round);
    for (let j = 1; j < cuts.length; j++) {
      const l = at(cuts[j - 1]), r = at(cuts[j]);
      kit.quad(point(l, foot), point(r, foot), point(r, top(r)), point(l, top(l)), out);
    }
  });
}

function cover(kit: MeshKit, ring: P[], slopes: Slope[], finishes: readonly string[]) {
  const planes = slopes.map((s): RoofPlane => [s.k[0], s.k[1], heightAt(s, ring[0])]);
  for (const { plane, outline } of roofFaces(ring, planes)) {
    kit.material = finishes[planes.indexOf(plane)] ?? finishes[0];
    kit.fan(outline.map(p => point(p, plane[0] * (p[0] - ring[0][0]) + plane[1] * (p[1] - ring[0][1]) + plane[2])), UP);
  }
}

/** White glazing bars laid on a translucent roof. */
function bars(kit: MeshKit, [a, b, c, d]: P[], s: Slope, across: number, along: number) {
  const mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const strip = (p: P, q: P, r: P, t: P) => kit.quad(...[p, q, r, t].map(x => point(x, heightAt(s, x) + .05)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>], UP);
  kit.material = 'white';
  const e = .008;
  for (let i = 0; i <= across; i++) {
    const t = Math.min(1 - e, Math.max(e, i / across));
    strip(mix(a, b, t - e), mix(a, b, t + e), mix(d, c, t + e), mix(d, c, t - e));
  }
  for (let i = 0; i <= along; i++) {
    const t = Math.min(1 - e, Math.max(e, i / along));
    strip(mix(a, d, t - e), mix(b, c, t - e), mix(b, c, t + e), mix(a, d, t + e));
  }
}

// The pavement of the square, below the floor of the landmark.
const land = () => 18.86 - FLOOR;
const row = (sill: number, head: number, w: number, more: Partial<Row> = {}) => window(sill - FLOOR, head - sill, w, { deep: true, frame: .16, ...more });

/** Dark timber casements with a transom, in place of the usual white bars. */
function casement(f: Facade, u: number, w: number, sill: number, head: number, finish: string) {
  const y0 = sill - FLOOR, y1 = head - FLOOR, d = -.215;
  f.kit.material = finish;
  for (const x of [-w + .03, 0, w - .03]) f.panel(u + x - .03, u + x + .03, y0, y1, d);
  for (const y of [y0 + .03, y0 + (y1 - y0) * .68, y1 - .03]) f.panel(u - w, u + w, y - .03, y + .03, d + .004);
}

const FROM: P = [-361.95, 45.4], CORNER = south(-.75, .1), END = south(11.62, .06);

function streetWalls(kit: MeshKit, foot: number, detail: Detail) {
  const low = foot;
  {
    // The west wall begins beside plot 4813. The part under the trees is not
    // seen on any photograph: it stays blank.
    const { f, half } = wallFace(kit, local(FROM), local(CORNER)), top = 28.42 - FLOOR;
    const a = -half + 2.35, b = a + 2.6;
    front(f, -half, a, low, top, [row(18.98, 21.55, .72, { bars: [5, 3] }), row(23.2, 25.15, .68, { bars: [1, 1] }), row(26.15, 27.7, .6, { bars: [4, 2] })], skin, detail, { n: 1, land });
    front(f, a, b, low, top, [row(26.15, 27.7, .5, { back: 'white' })], skin, detail, { n: 1, land });
    kit.material = 'white'; f.panel(b, half, low, top, 0);
    if (!detail) {
      const u = (-half + a) / 2;
      casement(f, u, .68, 23.2, 25.15, 'timberDark');
      rail(f, u - .74, u + .74, 23.22 - FLOOR, .78, .07, 'ironWhite', detail, false);
    }
  }
  const { f, half } = wallFace(kit, local(CORNER), local(END)), at = (u: number) => u + .75 - half;
  const west = 28.42 - FLOOR, east = 28.92 - FLOOR, stack = at(5.45), after = at(6.65);
  const l = at(3.3), axis = (l + stack) / 2;
  kit.material = 'white';
  f.panel(-half, l, low, west, 0); f.panel(stack, after, low, west, 0); f.panel(after, half, low, east, 0);
  front(f, l, stack, low, west, [row(19.75, 20.95, .42, { bars: [4, 1] }), row(22.75, 24.2, .5, { bars: [1, 1] }), row(25.8, 27.25, .5, { bars: [1, 1] })], trimmed, detail, { n: 1, land });
  if (!detail) for (const [a, b] of [[22.75, 24.2], [25.8, 27.25]]) casement(f, axis, .5, a, b, 'timberDark');
  kit.material = 'limeSand'; f.panel(after, half, low, 20.25 - FLOOR, .012);
}

/** Brick chimney on a rendered base, with a stone cap and a small pyramid. */
function chimney(kit: MeshKit) {
  const { f, half } = wallFace(kit, local(CORNER), local(END)), at = (u: number) => u + .75 - half;
  const a = at(5.48), b = at(6.62), y = (n: number) => n - FLOOR;
  kit.material = 'limeSand'; f.block(a - .04, b + .04, y(18.6), y(21.6), -.3, .54);
  // Above the tiles the shaft and its cap are also seen from the courtyard.
  const solid = (l: number, r: number, low: number, high: number, back: number, front: number) => {
    f.block(l, r, low, high, back, front);
    kit.quad(f.at(l, low, back), f.at(r, low, back), f.at(r, high, back), f.at(l, high, back), f.out.clone().negate());
  };
  kit.material = 'brick'; solid(a, b, y(21.6), y(31.75), -.55, .48);
  kit.material = 'white'; solid(b, b + .3, y(28.9), y(31), -.5, .2);
  kit.material = 'stoneOld'; solid(a - .13, b + .13, y(31.75), y(31.95), -.68, .61);
  solid(a - .05, b + .05, y(31.95), y(32.15), -.6, .53);
  const mid = (a + b) / 2, tip = f.at(mid, y(33.15), -.03);
  const base = [[-.2, -.23], [.2, -.23], [.2, .17], [-.2, .17]].map(([u, d]) => f.at(mid + u, y(32.15), d));
  base.forEach((p, i) => { const q = base[(i + 1) % 4]; kit.tri(p, q, tip, p.clone().add(q).multiplyScalar(.5).sub(f.at(mid, y(32.15), -.03))); });
}

/** A narrow row of tiles over the street wall, below the set-back attic. */
function lip(kit: MeshKit, inner: [P, P], outer: [P, P], high: number, low: number) {
  kit.material = 'tile';
  kit.quad(point(outer[0], low), point(outer[1], low), point(inner[1], high), point(inner[0], high), UP);
  const [ax, az] = local(outer[0]), [bx, bz] = local(outer[1]);
  kit.quad(point(outer[0], low - .09), point(outer[1], low - .09), point(outer[1], low), point(outer[0], low), v3(az - bz, 0, bx - ax).normalize());
  kit.material = 'white';
  kit.quad(point(outer[0], low - .09), point(outer[1], low - .09), point(inner[1], low - .09), point(inner[0], low - .09), UP.clone().negate());
}

export function romalRange(kit: MeshKit, foot: number, detail: Detail) {
  const base = foot + FLOOR;
  streetWalls(kit, foot, detail);
  // South nave. Its attic stands a little inside the lower street wall.
  const nw: P = [-360.3, 48.17], ne: P = [-348.7, 44];
  walls(kit, [south(-.15, -.15), south(11.55, -.15), ne, nw], NAVE, 28);
  cover(kit, [south(-.7, .08), south(11.72, .02), [-348.55, 43.95], [-360.75, 48.33]], NAVE, ['tile', 'tileOld']);
  lip(kit, [south(-.15, -.15), south(5.48, -.15)], [south(-1.2, .55), south(5.48, .55)], 28.78, 28.42);
  lip(kit, [south(6.62, -.15), south(11.55, -.15)], [south(6.62, .78), south(11.7, .72)], 29.15, 28.96);
  lip(kit, [nw, south(-.15, -.15)], [[-361.4, 48.6], south(-1.2, .55)], 28.85, 28.42);
  // A cornice under the main eaves.
  kit.material = 'stoneOld';
  const attic = wallFace(kit, local(south(-.15, -.15)), local(south(11.55, -.15)));
  attic.f.block(-attic.half, attic.half, 30.62 - FLOOR, 30.8 - FLOOR, 0, .14);
  if (detail < 2) chimney(kit);
  // The middle nave falls to the metal roof on the north. The last bays there
  // lie a step lower, round a small light well.
  const ring: P[] = [[-350.6, 38.5], [-360.75, 40.8], [-361.7, 41.7], FROM, [-360.95, 48.3], nw, ne];
  walls(kit, [...ring].reverse(), MIDDLE, base, [0, 1, 2]);
  cover(kit, ring, MIDDLE, ['tileOld', 'tile']);
  // The glazed yard, the lean-to beside the hall and the two roofs behind the chapel.
  const yard: P[] = [[-350.6, 38.1], [-344.6, 37.2], [-343.3, 43.1], [-348.7, 44]];
  const lean: P[] = [[-351.5, 34], [-336.9, 32.2], [-337.1, 36.1], [-339.5, 36.5], [-344.6, 37.2], [-350.6, 38.1]];
  const back: P[] = [[-344.6, 37.2], [-339.5, 36.5], [-338.5, 42.55], [-343.3, 43.1]];
  const strip: P[] = [[-339.5, 36.5], [-337.1, 36.1], [-336.2, 42.25], [-338.5, 42.55]];
  const parts: [P[], Slope, string][] = [
    [[[-351, 35.8], [-356, 37.2], [-356.5, 35.8], [-362, 37.6], [-360.75, 40.8], [-350.6, 38.5]], slope([-351, 35.8], .065, .24, 27.594), 'tileOld'],
    [yard, COURT, 'glassRoof'], [lean, slope([-351.5, 34], .048, .34, 26.878), 'tile'],
    [back, slope([-351.5, 34], .043, .238, 27.651), 'tileOld'], [strip, slope([-339.5, 36.5], 0, .2, 28.8), 'glassRoof'],
  ];
  for (const [shape, s, finish] of parts) {
    walls(kit, [...shape].reverse(), [s], base);
    cover(kit, shape, [s], [finish]);
  }
  // The tall block starts further back than the chapel wing of the landmark.
  // Carry the slope of that wing down to the surveyed line.
  const tall: P[] = [[-336.9, 32.2], [-334.4, 31.8], [-332.85, 41.75], [-336.2, 42.25]];
  const fall = slope([-333.8, 36.75], .43, -.068, 32.9);
  walls(kit, [...tall].reverse(), [fall], base);
  cover(kit, tall, [fall], ['tile']);
  if (!detail) { bars(kit, yard, COURT, 5, 4); bars(kit, strip, parts[4][1], 2, 4); }
}
