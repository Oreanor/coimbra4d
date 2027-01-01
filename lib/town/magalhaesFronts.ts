import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import type { Look } from './houses.ts';

/**
 * What stands out of the walls of eight houses of Avenida Fernão de Magalhães, 2026, ticket 495. The openings are in the survey of the avenue
 * (next/codex-centre/seen), this is what stands out of the wall round them. Seen on Street View of September 2026, sizes from the views, ±0.2 m.
 */
type Paint = NonNullable<Look['front']>;
type Front = (h: House, ...rest: Parameters<Paint>) => void;
const GARAGE = 521395677, CORNER = 26741489, STEPS = 1919058212, DINIS = 1789405345, LOGGIAS = 2002541385, SCREENS = 1290598708, WORKSHOPS = 1580304225, MONDEGO = 1965300166;

type Line = [number, number][];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** A flat plate between a segmental arch below and a level line above, or a segmental hood of even height. */
function arch(f: Facade, u: number, half: number, spring: number, rise: number, above: number, level: boolean, out: number, steps: number) {
  const { kit } = f, y = (x: number) => spring + rise * (1 - (x / half) ** 2);
  for (let i = 0; i < steps; i++) {
    const a = -half + 2 * half * i / steps, b = -half + 2 * half * (i + 1) / steps;
    const [ya, yb] = [y(a), y(b)], [ta, tb] = level ? [above, above] : [ya + above, yb + above];
    kit.quad(f.at(u + a, ya, out), f.at(u + b, yb, out), f.at(u + b, tb, out), f.at(u + a, ta, out), f.out);
    kit.quad(f.at(u + a, ya, 0), f.at(u + b, yb, 0), f.at(u + b, yb, out), f.at(u + a, ya, out));
    if (!level) kit.quad(f.at(u + a, ta, out), f.at(u + b, tb, out), f.at(u + b, tb, 0), f.at(u + a, ta, 0));
  }
}

/** №2361. The frame of the middle window and the raised frontispiece over the eaves. The carving is left to a sculptor. */
const garage: Front = (h, f, levels, top, detail) => {
  const { kit } = f, first = levels[1], u = 0, n = detail ? 6 : 12;
  // the window ends in a low arch, over it a moulded frame with a plain stone for the cartouche
  kit.material = 'stoneAncaOld';
  arch(f, u, 1.36, first + 2.2, .32, first + 3.0, true, .07, n);
  for (const s of [-1, 1]) f.block(u + s * 1.53 - .17, u + s * 1.53 + .17, first - .2, first + 2.6, 0, .14);
  arch(f, u, 1.72, first + 2.6, .3, .2, false, .24, n);
  f.block(u - .42, u + .42, first + 2.45, first + 3.2, 0, .3);
  // the frontispiece: two piers, a blue field between them, a low arched cap
  const cap = top + 2.3;
  kit.material = 'stoneAncaOld';
  f.block(-2.7, 2.7, top - .1, top + .16, -.3, .32);
  f.block(-2.6, 2.6, top + .16, cap, -.3, .12);
  for (const s of [-1, 1]) f.block(s * 2.15 - .45, s * 2.15 + .45, top + .16, cap, -.3, .24);
  kit.material = 'blue';
  f.block(-1.5, 1.5, top + .34, top + 1.5, 0, .15);
  kit.material = 'stoneAnca';
  arch(f, 0, 2.75, cap, .42, .2, false, .36, n);
  kit.material = 'stoneAncaOld';
  arch(f, 0, 2.75, cap, .42, cap - .02, true, .12, n);
  const back = (d: number) => { for (let i = 0; i < n; i++) {
    const a = -2.75 + 5.5 * i / n, b = -2.75 + 5.5 * (i + 1) / n, y = (x: number) => cap + .62 - .42 * (x / 2.75) ** 2;
    kit.quad(f.at(a, cap, d), f.at(b, cap, d), f.at(b, y(b), d), f.at(a, y(a), d), f.out.clone().negate());
    kit.quad(f.at(a, y(a), 0), f.at(b, y(b), 0), f.at(b, y(b), d), f.at(a, y(a), d));
  } };
  back(-.3);
  kit.quad(f.at(-2.7, top, -.3), f.at(2.7, top, -.3), f.at(2.7, cap, -.3), f.at(-2.7, cap, -.3), f.out.clone().negate());
  // the end pilasters are rounded into the side walls; the cornice under the attic goes round them and round the middle ones
  const half = 8.975, attic = levels[2] + .28, r = .87, m = detail ? 4 : 9, base = h.foot - .2;
  const round = (sign: number, grow: number): Line => Array.from({ length: m + 1 }, (_, i) => {
    const a = Math.PI / 2 * (sign > 0 ? i / m : 1 - i / m), q = f.at(sign * (half - .6 + (r + grow) * Math.sin(a)), 0, -.6 + (r + grow) * Math.cos(a));
    return [q.x, q.z];
  });
  for (const s of [-1, 1]) {
    const inner = f.at(s * (half - 1.45), 0, .27), line: Line = s > 0 ? [[inner.x, inner.z], ...round(s, 0)] : [...round(s, 0), [inner.x, inner.z]];
    kit.material = 'stoneAncaOld'; shelf(f, line, base, top + .02, -.3, 0);
    kit.material = 'stoneAnca'; shelf(f, line, attic, attic + .2, 0, .24); shelf(f, line, attic - .16, attic, 0, .12);
    shelf(f, line, top - .12, top + .08, 0, .2);
  }
  kit.material = 'stoneAnca';
  for (const [a, b, d] of [[-half + 1.45, half - 1.45, .3]]) { f.block(a, b, attic, attic + .2, 0, d + .1); f.block(a, b, attic - .16, attic, 0, d); }
  for (const u of [-2.16, 2.16]) f.block(u - .72, u + .72, attic - .16, attic + .24, 0, .52);
};

/** One face of the house by the number of its side in the outline, and how long it is. */
function face(f: Facade, h: House, i: number) {
  const ring = h.outline!, p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return { l, f: facade(f.kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l) };
}

/** A line moved out of a wall that goes from left to right as seen from outside, its corners mitred. */
function moved(line: Line, by: number): Line {
  const n = line.slice(1).map((q, i) => { const p = line[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  return line.map(([x, z], i) => {
    const a = n[Math.max(0, i - 1)], b = n[Math.min(n.length - 1, i)], k = by / (1 + a[0] * b[0] + a[1] * b[1]);
    return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
  });
}

/** A plate that follows a line from `d0` to `d1` out of it. */
function shelf(f: Facade, line: Line, y0: number, y1: number, d0: number, d1: number, inner = d0 > 0) {
  const { kit } = f, a = moved(line, d0), b = moved(line, d1), n = line.length - 1, v = ([x, z]: [number, number], y: number) => v3(x, y, z);
  for (let i = 0; i < n; i++) {
    kit.quad(v(b[i], y0), v(b[i + 1], y0), v(b[i + 1], y1), v(b[i], y1));
    kit.quad(v(a[i], y1), v(b[i], y1), v(b[i + 1], y1), v(a[i + 1], y1), UP);
    kit.quad(v(a[i], y0), v(a[i + 1], y0), v(b[i + 1], y0), v(b[i], y0), DOWN);
    if (inner) kit.quad(v(a[i + 1], y0), v(a[i], y0), v(a[i], y1), v(a[i + 1], y1));
  }
  kit.quad(v(a[0], y0), v(b[0], y0), v(b[0], y1), v(a[0], y1));
  kit.quad(v(b[n], y0), v(a[n], y0), v(a[n], y1), v(b[n], y1));
}

/** Iron bars along a line with posts about every `step` metres. */
function rail(f: Facade, line: Line, y: number, heights: readonly number[], step: number, thick = .04) {
  for (const r of heights) shelf(f, line, y + r - thick / 2, y + r + thick / 2, .001, thick);
  for (const [i, p] of line.slice(0, -1).entries()) {
    const q = line[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / step));
    for (let k = i ? 1 : 0; k <= n; k++) turned(f.kit, p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, [[thick * .6, y], [thick * .6, y + heights.at(-1)!]], 4);
  }
}

/** №2696. Four axes to the avenue, concrete balconies, the two faces of the corner with a round post at each edge, balconies and a canopy round them. */
const AXES = [3.2, 6.2, 9.2];
const corner: Front = (h, f, levels, top, detail) => {
  const { kit } = f, [, first, second, attic] = levels, half = 6.59, side = face(f, h, 2), ring = h.outline!, n = detail ? 6 : 12;
  const at = (u: number) => u - half, along = (u: number): [number, number] => { const p = f.at(u - half, 0, 0); return [p.x, p.z]; };
  kit.material = 'limeOld';
  // the piers stop under the attic, each with a heavy cap
  for (const [a, b] of [[.05, 1.7], [4.55, 5.35], [7.05, 7.85], [10.65, 11.2]]) f.block(at(a), at(b), attic - .3, attic + .02, 0, .5);
  kit.material = 'limeCream';
  f.block(-half, half, attic - .12, attic + .06, 0, .3);
  // the slab under the lower balconies runs from one end of the wall to the other
  f.block(at(1.6), at(10.75), first - .3, first - .02, 0, .95);
  for (const u of [AXES[0], AXES[2]]) for (const y of [first, second]) {
    kit.material = 'limeOld';
    f.block(at(u) - 1.24, at(u) + 1.24, y - .16, y + .42, 0, .92);
    for (const s of [-1, 1]) f.block(at(u) + s * 1.31 - .15, at(u) + s * 1.31 + .15, y - .16, y + 1.05, 0, .8);
    kit.material = 'iron';
    for (const r of [.58, .74, .9]) f.block(at(u) - 1.16, at(u) + 1.16, y + r, y + r + .04, .84, .88);
  }
  kit.material = 'iron';
  for (const r of [.3, .6, .9]) f.block(at(4.66), at(7.84), first + r, first + r + .04, .84, .88);
  for (let i = 0; i <= 8; i++) f.block(at(4.66 + 3.18 * i / 8) - .015, at(4.66 + 3.18 * i / 8) + .015, first, first + .92, .84, .88);
  for (const u of AXES) {
    kit.material = 'limeCream';
    f.block(at(u) - 1.12, at(u) + 1.12, top - .16, top + .24, -.25, .42);
    if (detail < 2) for (const s of [-1, 1]) f.block(at(u) + s * .96 - .12, at(u) + s * .96 + .12, attic + .5, top - .16, 0, .2);
  }
  // the corner: from the fourth axis round the door face to the side street
  const end = side.f.at(-side.l / 2 + 1.35, 0, 0), bend: Line = [along(10.85), [ring[1][0], ring[1][1]], [ring[2][0], ring[2][1]], [end.x, end.z]];
  kit.material = 'limeCream';
  shelf(f, bend, first - .42, first - .16, 0, 1.75);
  shelf(f, bend, attic - .12, attic + .06, 0, .5);
  for (const y of [first, second]) {
    kit.material = 'limeOld';
    shelf(f, bend, y - .16, y + .06, 0, 1.05);
    kit.material = 'iron';
    rail(f, moved(bend, .95), y + .06, [.24, .46, .68, .9], .75);
  }
  for (const k of [1, 2]) {
    const [x, z] = ring[k];
    kit.material = 'limeOld';
    turned(kit, x, z, [[.34, first], [.34, second - .3], [.44, second - .16]], n);
    turned(kit, x, z, [[.34, second], [.34, attic - .42], [.52, attic - .14], [.52, attic + .06]], n);
    turned(kit, x, z, [[.33, attic + .06], [.33, top + 1.05], [.2, top + 1.24]], n);
  }
  // the attic of the door face stands up between the two posts, a lower fin before them
  const door = face(f, h, 1);
  kit.material = 'limeSky';
  door.f.block(-door.l / 2 + .2, door.l / 2 - .2, top - .06, top + .62, -.3, .02);
  kit.quad(door.f.at(door.l / 2 - .2, top - .06, -.3), door.f.at(-door.l / 2 + .2, top - .06, -.3), door.f.at(-door.l / 2 + .2, top + .62, -.3), door.f.at(door.l / 2 - .2, top + .62, -.3));
  kit.material = 'limeOld';
  door.f.block(-door.l / 2 + .2, door.l / 2 - .2, top + .62, top + .8, -.34, .1);
  f.block(at(10.7), at(11.2), attic, top + .55, -.3, .2);
  kit.quad(f.at(at(11.2), top - .2, -.3), f.at(at(10.7), top - .2, -.3), f.at(at(10.7), top + .55, -.3), f.at(at(11.2), top + .55, -.3));
};

/** The storey whose floor is at this height, by the recorded shares of the storeys. */
function storeyAt(h: House, y: number) {
  const w = h.front!.storeyWeights!, k = (h.front!.profile!.eaves! - h.floor) / w.reduce((s, v) => s + v, 0);
  let at = h.floor, i = 0;
  while (i < w.length && at < y - .5) at += w[i++] * k;
  return i;
}

/** №15: the storey from which the round north end stands out over the lower ones. */
const OVER = 3;
/** №15 with its corners rounded: each bevel of the outline and the bevelled north end become short facets of a curve, blind in the survey, glazed by `steps`. */
export function roundedSteps(h: House): House {
  const tiers = h.front?.tiers;
  if (h.seed !== STEPS || h.outline?.length !== 17 || !tiers || tiers.length < 3 || tiers[0].overhang) return h;
  const o = h.outline, l = Math.hypot(o[1][0] - o[0][0], o[1][1] - o[0][1]), c = (o[1][0] - o[0][0]) / l, s = (o[1][1] - o[0][1]) / l;
  type Point = readonly [number, number, number];
  const local = ([x, z]: readonly number[]): [number, number] => [(x - o[0][0]) * c + (z - o[0][1]) * s, (x - o[0][0]) * s - (z - o[0][1]) * c];
  // from the end of one wall into the next, touching it: a parabola with its handle along the next wall
  const bend = (from: number, to: number, reach: number, n: number): Point[] => {
    const a = local(o[from]), e = local(o[to]), q = local(o[(to + 1) % 17]), d = Math.hypot(q[0] - e[0], q[1] - e[1]);
    const m = [e[0] - (q[0] - e[0]) / d * reach, e[1] - (q[1] - e[1]) / d * reach];
    return Array.from({ length: n }, (_, i) => { const t = i / n; return [...[0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * m[j] + t * t * e[j]) as [number, number], -1] as const; });
  };
  const curves = new Map([[10, bend(10, 12, 1.9, 6)], [13, bend(13, 14, 1.5, 5)], [15, bend(15, 0, 2.2, 5)]]);
  const drum = (r: number, u: number, n: number): Point[] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 * i / n; return [u - r + r * Math.sin(a), r - r * Math.cos(a), -1] as const; });
  return { ...h, front: { ...h.front, tiers: tiers.map((t) => {
    const old: readonly Point[] = t.plan ?? o.map((p, i) => [...local(p), i] as const);
    const north: Point[] = t.first < OVER ? [...drum(4.5, 25.6, 7), [25.6, 7.05, -1], [28.15, 7.05, -1]] : drum(6.62, 28.2, 9);
    const plan = old.flatMap((p, i): Point[] => {
      const id = p[2];
      return i === 0 ? [[p[0], 0, 0], ...north] : id > 0 && id < 4 || id === 11 || id === 16 ? [] : [...curves.get(id) ?? [p]];
    });
    const measured = t.measured && { ...t.measured, outline: plan.map(([u, d]): [number, number] => [o[0][0] + c * u + s * d, o[0][1] + s * u - c * d]) };
    return { ...t, plan, overhang: true as const, ...(measured && { measured }) };
  }) } };
}

/** №15. The curves between the steps of the front and the round north end: the ribbon of panes, the ceiling of the overhang, the ramp. The facets are in the plan of each tier. */
const steps: Front = (h, f, levels, top, detail) => {
  const { kit } = f, first = storeyAt(h, levels[0]), plan = h.front!.tiers!.find((t) => t.first === first)?.plan;
  if (!plan) return;
  const [[x0, z0], [x1, z1]] = h.outline!, l = Math.hypot(x1 - x0, z1 - z0), c = (x1 - x0) / l, s = (z1 - z0) / l;
  const world = ([u, d]: readonly number[]): [number, number] => [x0 + c * u + s * d, z0 + s * u - c * d];
  for (const [i, a] of plan.entries()) {
    const b = plan[(i + 1) % plan.length], w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (a[2] !== -1 || w > 1.6) continue;
    const line = [world(a), world(b)];
    for (const [j, y] of levels.entries()) if (first || j) {
      const high = (levels[j + 1] ?? top) - y, [lo, hi] = first === 4 ? [.27, .64] : [.39, .748];
      kit.material = 'glass'; shelf(f, line, y + lo * high, y + hi * high, 0, .03);
      kit.material = 'iron';
      for (const at of [lo, hi]) shelf(f, line, y + at * high - .035, y + at * high + .035, 0, .06);
      turned(kit, line[0][0], line[0][1], [[.05, y + lo * high], [.05, y + hi * high]], 6);
    }
  }
  if (first === OVER) {
    // the two upper storeys of the drum stand out over the lower ones
    const drum = plan.filter(([u, d]) => u > 21 && d < 9.6).map(world), [cx, cz] = world([21.6, 8.6]);
    kit.material = 'limeOld';
    for (const [i, p] of drum.entries()) if (i) kit.tri(v3(cx, levels[0] - .02, cz), v3(drum[i - 1][0], levels[0] - .02, drum[i - 1][1]), v3(p[0], levels[0] - .02, p[1]), DOWN);
  }
  if (first || detail > 1) return;
  // the two recessed entrances are reached by steps, the left one also by a ramp with a white rail
  const y = h.floor;
  longRamp(h, f, plan.slice(plan.findIndex(([, , e]) => e === 14)).map(world), detail);
  for (const [edge, u, w] of [[9, 7.82, 3.5], [12, 3.5, 2.8]]) {
    const { l: len, f: g } = face(f, h, edge);
    kit.material = 'stoneAncaOld';
    for (const j of [0, 1]) g.block(u - len / 2 - w / 2, u - len / 2 + w / 2, h.foot - .3, y + .02 - .16 * j, 0, .35 * (j + 1));
  }
  const run = plan.slice(plan.findIndex(([, , e]) => e === 9), plan.findIndex(([, , e]) => e === 12) + 1).map(world);
  const at = (p: [number, number], q: [number, number], t: number): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const last = at(world(plan[plan.findIndex(([, , e]) => e === 12)]), world(plan[plan.findIndex(([, , e]) => e === 12) + 1]), .24);
  const path: Line = [at(run[0], run[1], .8), ...run.slice(1), last];
  kit.material = 'stoneAncaOld'; shelf(f, path, h.foot - .3, y + .1, 0, 1.15);
  kit.material = 'ironWhite'; rail(f, moved(path, 1.08), y + .1, [.5, .92], 1.2, .05);
};

/** №15, the ramp along the avenue: from the window of the middle part it climbs past the two great windows to the landing before the northern door, a white rail of two tubes on its outer edge;
 * from the landing steps go down to the pavement. Street View of September 2026, +-0.3 m. The number of the steps is read through a crowd at the bus stop. */
const DOOR15 = 1;
function longRamp(h: House, f: Facade, line: Line, detail: number) {
  const { kit } = f, [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), on = (u: number): [number, number] => [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l];
  const low = h.foot - .02, high = h.floor + DOOR15, wide = 1.4, head = 16.8, end = 21, path: Line = [...line, [a[0], a[1]], on(head), on(end)], out = moved(path, wide), n = path.length - 2;
  const run = [0]; for (let i = 1; i <= n; i++) run.push(run[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const y = [...run.map((r) => low + (high - low) * r / run[n]), high], v = ([x, z]: [number, number], h: number) => v3(x, h, z), base = h.foot - .3;
  kit.material = 'stoneAncaOld';
  for (let i = 0; i <= n; i++) {
    kit.quad(v(path[i], y[i]), v(out[i], y[i]), v(out[i + 1], y[i + 1]), v(path[i + 1], y[i + 1]), UP);
    kit.quad(v(out[i], base), v(out[i + 1], base), v(out[i + 1], y[i + 1]), v(out[i], y[i]));
  }
  kit.quad(v(out[n + 1], base), v(path[n + 1], base), v(path[n + 1], high), v(out[n + 1], high));
  const g = face(f, h, 0).f, steps = 6;
  for (let j = 1; j < steps; j++) g.block(head + .1 - l / 2, end - l / 2, base, high - (high - h.foot) * j / steps, wide, wide + .3 * j);
  if (detail > 1) return;
  const edge = moved(path, wide - .08);
  kit.material = 'ironWhite';
  const post = ([x, z]: [number, number], s: number) => turned(kit, x, z, [[.03, s], [.03, s + .95]], 4);
  let next = 0;
  for (let i = 0; i < n; i++) {
    for (const r of [.5, .95]) kit.beam(v(edge[i], y[i] + r), v(edge[i + 1], y[i + 1] + r), .05, .05, UP);
    for (; next < run[i + 1]; next += run[n] / 14) { const t = (next - run[i]) / (run[i + 1] - run[i]); post([edge[i][0] + (edge[i + 1][0] - edge[i][0]) * t, edge[i][1] + (edge[i + 1][1] - edge[i][1]) * t], y[i] + (y[i + 1] - y[i]) * t); }
  }
  post(edge[n], high);
}
/** The windows over the ramp stand higher than a shop window, and the door opens on the landing. */
const RAMPED: Record<number, readonly (readonly [number, number, number, number])[]> = { 0: [[-4.75, 2.1, 1.3, 3.65], [.95, 2.15, 1.3, 3.65], [7.3, .9, DOOR15, 3.65]], 14: [[-1.2, 1.9, 1.2, 3.65], [2.85, .45, 1.2, 3.65]] };

/** №183, the front to the avenue: pilasters, a plinth, stepped surrounds, the beam over the entrance and the glass wedge over it. */
const dinis: Front = (h, _f, levels, top, detail) => {
  const { f, l } = face(_f, h, 2), { kit } = f, y = h.floor + 1.1, street = y - .5, belt = h.floor + 5.3, n = detail ? 6 : 12, half = l / 2;
  const arches = [[-8.8, 1.09, 2.7, .4], [-3.96, .6, 2.9, .2], [4.55, .6, 2.9, .2], [9.37, 1.21, 2.7, .5]] as const;
  const upper = [[-8.8, 1.13, 1.1, 2.9], [-3.96, .63, .8, 2.9], [4.55, .63, .8, 2.9], [9.37, 1.25, 1.1, 2.9]] as const;
  // pilasters from the pavement to the cornice, small teeth under their heads
  for (const u of [-half + .5, -6.55, -2.35, 2.35, 6.75, half - .5]) {
    kit.material = 'limeFaint'; f.block(u - .45, u + .45, street, top - .1, 0, .1);
    if (!detail) { kit.material = 'stoneAncaOld'; for (const t of [-.3, -.1, .1, .3]) f.block(u + t - .06, u + t + .06, top - .5, top - .22, .1, .17); }
  }
  kit.material = 'limeOld';
  const gaps = [-half, ...arches.slice(0, 2).flatMap(([u, w]) => [u - w - .3, u + w + .3]), -1.6, 1.4, ...arches.slice(2).flatMap(([u, w]) => [u - w - .3, u + w + .3]), half];
  for (let i = 0; i < gaps.length; i += 2) f.block(gaps[i], gaps[i + 1], street, y + .72, 0, .15);
  // surrounds: a flat band down the jambs that steps out at the spring of the arch
  kit.material = 'stoneAnca';
  for (const [u, w, spring, rise] of arches) {
    for (const s of [-1, 1]) { f.block(u + s * (w + .15) - .15, u + s * (w + .15) + .15, y, y + spring, 0, .12); f.block(u + s * (w + .22) - .22, u + s * (w + .22) + .22, y + spring - .45, y + spring + .1, 0, .2); }
    arch(f, u, w + .3, y + spring + .02, rise, .34, false, .2, n);
  }
  const base = levels183(h);
  for (const [u, w, sill, spring] of upper) {
    for (const s of [-1, 1]) f.block(u + s * (w + .12) - .1, u + s * (w + .12) + .1, base + sill, base + spring, 0, .09);
    arch(f, u, w + .24, base + spring, .3, .24, false, .13, n);
    f.block(u - w - .32, u + w + .32, base + sill - .16, base + sill, 0, .24);
    // the outer windows are pairs under one arch
    if (w > 1) f.block(u - .17, u + .17, base + sill, base + spring + .3, -.25, .02);
  }
  // the beam: two shelves with a plain panel between them; the letters are left out
  const [b0, b1] = [belt - 1.32, belt - .06];
  kit.material = 'limeSmoke'; f.block(-1.95, 1.75, b0, b1, 0, .3);
  kit.material = 'limeDark'; for (const q of [b0, b1 - .1]) f.block(-2.1, 1.9, q - .02, q + .12, 0, .62);
  // the wedge: its long face leaves the wall by the left jamb and ends in an edge over the right one
  const foot = b1 + .3, end = top + 1.28, plan: [number, number][] = [[-1.55, .02], [-.95, .1], [1.05, 1.5], [1.5, .02]];
  const slab: [number, number][] = [[-.6, .02], [1.12, 1.62], [1.4, .02]];
  kit.material = 'limeDark';
  kit.tri(f.at(slab[0][0], foot - .34, slab[0][1]), f.at(slab[2][0], foot - .34, slab[2][1]), f.at(slab[1][0], foot - .34, slab[1][1]), DOWN);
  for (const i of [0, 1]) kit.quad(f.at(slab[i][0], foot - .34, slab[i][1]), f.at(slab[i + 1][0], foot - .34, slab[i + 1][1]), f.at(slab[i + 1][0], foot, slab[i + 1][1]), f.at(slab[i][0], foot, slab[i][1]));
  const bands = Math.round((end - foot) / 1.15);
  for (const i of [0, 1, 2]) {
    const [p, q] = [plan[i], plan[i + 1]];
    kit.material = 'glass'; kit.quad(f.at(p[0], foot, p[1]), f.at(q[0], foot, q[1]), f.at(q[0], end, q[1]), f.at(p[0], end, p[1]));
    kit.material = 'iron';
    const out = f.at(q[1] - p[1], 0, 0).sub(f.at(0, 0, 0)).multiplyScalar(-1).add(f.at(0, 0, q[0] - p[0]).sub(f.at(0, 0, 0))).normalize();
    for (let j = 0; j <= bands; j++) { const v = foot + (end - foot) * j / bands; kit.beam(f.at(p[0], v, p[1]), f.at(q[0], v, q[1]), .09, .09, out); }
  }
  kit.material = 'iron';
  for (const [u, d] of plan) f.block(u - .05, u + .05, foot, end, Math.max(0, d - .05), d + .05);
  kit.material = 'lead';
  kit.tri(f.at(plan[1][0], end, plan[1][1]), f.at(plan[2][0], end, plan[2][1]), f.at(plan[3][0], end, plan[3][1]), UP);
  kit.material = 'glass';
  kit.quad(f.at(plan[3][0], top, -.3), f.at(plan[0][0], top, -.3), f.at(plan[0][0], end, -.3), f.at(plan[3][0], end, -.3));
  kit.material = 'lead'; kit.quad(f.at(plan[0][0], end, -.3), f.at(plan[0][0], end, .02), f.at(plan[3][0], end, .02), f.at(plan[3][0], end, -.3), UP);
};

/** №406. Round posts of the loggias and the panes that curve inwards behind them. */
const loggias: Front = (h, f, levels, top, detail) => {
  const { kit } = f, start = storeyAt(h, levels[0]), low = start < 3, l = low ? face(f, h, 0).l : 18.1, n = detail ? 6 : 14;
  if (start === 4) return;
  // the wall over the covered pavement ends in a deep beam along both streets
  if (!start) { kit.material = 'limeCream'; shelf(f, h.outline!.slice(0, 6).map(([x, z]) => [x, z]), top - .62, top, -.35, 0); }
  for (const [j, y] of levels.entries()) {
    if (!start && !j) continue;
    const next = levels[j + 1] ?? top, [a, b] = low ? [.125 * l, .525 * l] : [.179 * l, .75 * l], posts = low ? [.235, .43] : [.335, .61];
    kit.material = 'limeOld';
    for (const p of posts) { const q = f.at(p * l - l / 2, 0, -.02); turned(kit, q.x, q.z, [[.24, y + .04], [.24, next - .06]], n); }
    const mid = (a + b) / 2, w = (b - a) / 2 - .06, line: Line = Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1, q = f.at(mid + u * w - l / 2, 0, -.18 - .66 * (1 - u * u)); return [q.x, q.z]; });
    kit.material = 'glass'; shelf(f, line, y + .1, next - .1, 0, .02);
    kit.material = 'wine';
    for (const [i, [x, z]] of line.entries()) if (i % (detail ? 1 : 2) === 0) turned(kit, x, z, [[.05, y + .1], [.05, next - .1]], 6);
    for (const v of [y + .14, y + 1.35, next - .16]) shelf(f, line, v - .04, v + .04, 0, .06);
    kit.material = 'limeCream'; shelf(f, line, y + 2.05, y + 2.33, 0, .16);
  }
};

/** №2260. Panes of frosted glass across the lower part of each window in place of bars, thin white surrounds. */
const screens: Front = (h, f, levels) => {
  const { kit } = f, low = levels[0] < h.floor + 1;
  const row = [[-6.52, .71], [-3.81, .63], [-.53, .57], [1.2, .58], [3, .6]];
  for (const [j, y] of levels.entries()) {
    if (low && !j) continue;
    for (const [u, w] of low && j === 1 ? [...row, [6.11, .51]] : row) {
      kit.material = 'white';
      for (const s of [-1, 1]) f.block(u + s * (w + .05) - .05, u + s * (w + .05) + .05, y + SILL2260, y + TOP2260, 0, .05);
      f.block(u - w - .1, u + w + .1, y + TOP2260, y + TOP2260 + .1, 0, .05);
      kit.material = 'glassFrost'; f.block(u - w - .06, u + w + .06, y + SILL2260 + .04, y + SILL2260 + .98, .07, .1);
    }
  }
};
const SILL2260 = .28, TOP2260 = 2.72;

/** A balcony with a closed breast and round corners `r0`, `r1`, from `a` to `b` along the wall: slab, breast, iron bars at `bars` over the floor. */
function tub(f: Facade, a: number, b: number, deep: number, r0: number, r1: number, y: number, under: number, breast: number, bars: readonly number[], detail: number, finish: string) {
  const { kit } = f, n = detail ? 3 : 7, plan: [number, number][] = [[a, 0]];
  for (let i = 0; i <= n; i++) { const t = Math.PI / 2 * i / n; plan.push([a + r0 * (1 - Math.cos(t)), deep - Math.min(r0, deep) * (1 - Math.sin(t))]); }
  for (let i = n; i >= 0; i--) { const t = Math.PI / 2 * i / n; plan.push([b - r1 * (1 - Math.cos(t)), deep - Math.min(r1, deep) * (1 - Math.sin(t))]); }
  plan.push([b, 0]);
  const kept = plan.filter((p, i) => !i || Math.hypot(p[0] - plan[i - 1][0], p[1] - plan[i - 1][1]) > .01), line = kept.map(([u, d]): [number, number] => { const q = f.at(u, 0, d); return [q.x, q.z]; });
  kit.material = finish;
  shelf(f, line, y - under, y + breast, -.1, 0, true);
  const mid = (a + b) / 2;
  for (let i = 1; i < kept.length; i++) for (const [h, normal] of [[y - under, DOWN], [y + .03, UP]] as const)
    kit.tri(f.at(mid, h, 0), f.at(kept[i - 1][0], h, kept[i - 1][1]), f.at(kept[i][0], h, kept[i][1]), normal);
  if (!bars.length || detail > 1) return;
  kit.material = 'iron';
  for (const h of bars) shelf(f, line, y + h - .018, y + h + .018, -.07, -.034, true);
  for (const [i, [u, d]] of kept.entries()) if (i && i < kept.length - 1 && (i % 3 === 1 || Math.abs(u - kept[i - 1][0]) > .6)) f.block(u - .016, u + .016, y + breast, y + bars.at(-1)!, d - .07, d - .036);
}

/** №303. The stone portal with lozenges in its door and windows, the low windows over it, balconies with closed breasts and round corners. */
const workshops: Front = (h, f, levels, _top, detail) => {
  const { kit } = f, [y0, first, second, third] = levels, l = face(f, h, 0).l;
  // the pale tiles end a metre under the upper floor, over them the wall and three low windows
  kit.material = h.front!.wall!; f.block(-l / 2, l / 2, y0 + 3.98, first + .01, 0, .03);
  kit.material = 'limeSand'; f.block(-l / 2, l / 2, y0 + 3.8, y0 + 3.99, 0, .24);
  for (const u of [-2.07, 0, 2.07]) {
    const [a, b, lo, hi] = [u - .52, u + .52, y0 + 4.14, y0 + 4.9];
    kit.material = 'white'; f.block(a - .06, b + .06, lo - .06, hi + .06, 0, .05);
    kit.material = 'glass'; f.panel(a, b, lo, hi, .06);
    kit.material = 'white'; if (detail < 2) f.block(u - .03, u + .03, lo, hi, .055, .08);
  }
  // one frame round the door and both windows
  const head = y0 + 2.55;
  kit.material = 'limeGrey';
  f.block(-2.95, 2.95, head, head + .3, 0, .16);
  for (const u of [-2.78, -1.29, 1.29, 2.78]) f.block(u - .17, u + .17, h.foot, head, 0, .16);
  for (const s of [-1, 1]) { f.block(s * 2.03 - .6, s * 2.03 + .6, h.foot, y0 + .62, 0, .1); f.block(s * 2.03 - .66, s * 2.03 + .66, y0 + .6, y0 + .72, 0, .2); }
  if (detail < 2) {
    kit.material = 'iron';
    const lattice = (a: number, b: number, lo: number, hi: number, rows: number) => {
      for (let i = 0; i < rows; i++) for (const s of [-1, 1]) {
        const v0 = lo + (hi - lo) * i / rows, v1 = lo + (hi - lo) * (i + 1) / rows;
        kit.beam(f.at(s > 0 ? a : b, v0, .05), f.at(s > 0 ? b : a, v1, .05), .035, .04, f.out);
      }
    };
    for (const s of [-1, 1]) { lattice(s * 2.03 - .48, s * 2.03 + .48, y0 + .74, head, 2); lattice(s * .56 - .5, s * .56 + .5, y0 + .75, head - .05, 2); }
    f.block(-.05, .05, y0, head, .02, .07);
  }
  for (const s of [-1, 1]) {
    for (const u of [9.92, 18.45]) tub(f, s * u - 1.45, s * u + 1.45, .78, .55, .55, second, .16, .4, [.62, .84], detail, 'limeGrey');
    const [a, b] = s < 0 ? [-l / 2 + .5, -3.7] : [3.7, l / 2 - .5];
    tub(f, a, b, .62, s < 0 ? .01 : .6, s < 0 ? .6 : .01, third, .2, .66, [.86], detail, 'limeAsh');
  }
};

/** №1244. Wide balconies with closed round breasts: in the middle one four metres long, at the sides shorter. The wall goes on over the third row of windows to a deep white cornice,
 * which in the middle third climbs almost to the roof, with a smooth field under it. */
const mondego: Front = (h, f, levels, top, detail) => {
  if (levels[0] > h.floor + 12) {
    const { f: g, l } = face(f, h, 0), { kit } = f, [a, b] = RAISED, y = 32.82, high = top - .32;
    const wall = (u: number, v: number, to: number) => { kit.material = 'limeHotel'; g.block(u, v, levels[0] - .02, to, -.3, .01); kit.quad(g.at(v, levels[0], -.3), g.at(u, levels[0], -.3), g.at(u, to, -.3), g.at(v, to, -.3), g.out.clone().negate()); };
    const cornice = (u: number, v: number, at: number) => { kit.material = 'white'; g.block(u, v, at, at + .13, -.3, .2); g.block(u, v, at + .13, at + .29, -.3, .5); };
    wall(-l / 2, a, y); wall(a, b, high); wall(b, l / 2, y);
    cornice(-l / 2, a, y); cornice(a - .12, b + .12, high); cornice(b, l / 2, y);
    return;
  }
  if (levels[0] > h.floor + 1) return;
  for (const [u, half] of BOWS) for (const y of levels.slice(2, 4)) tub(f, u - half, u + half, 1, half * .72, half * .72, y, .3, .5, [.7, .9], detail, 'white');
};
const RAISED = [-5.25, 2.6] as const;
/** The top windows stand only beside the raised part, over the axes of the rows below. */
const TOPS = [-6.6, 3.9, 6.6, 9.2];
const BOWS = [[-9.19, 1.45], [-1.31, 2], [6.57, 1.7]] as const;

/** №183: heights read on the wall itself. */
const levels183 = (h: House) => h.floor + 5.65;

const fronts = new Map<number, Front>([[GARAGE, garage], [CORNER, corner], [STEPS, steps], [DINIS, dinis], [LOGGIAS, loggias], [SCREENS, screens], [WORKSHOPS, workshops], [MONDEGO, mondego]]);
/** Houses whose street balconies are drawn here, so that the openings behind them keep only their doors. */
const OWN = new Set([WORKSHOPS, MONDEGO]);

export function magalhaesFront(h: House, look: Look): Look {
  const more = fronts.get(h.seed);
  if (!more || !h.front?.profile) return look;
  const holes: Look['holes'] = !OWN.has(h.seed) ? look.holes : (s, i, l) => look.holes(s, i, l).map((o) => s.edge === 0 && o.balcony ? { ...o, balcony: undefined, rail: undefined } : o);
  const own: Look['holes'] = (s, i, l) => {
    const row = holes(s, i, l), edge = s.edge ?? -1;
    if (h.seed === MONDEGO && edge === 0 && i === 4 && row.length) { const middle = (.12 + 21.3) / 2 - 10.7; return TOPS.map((u) => ({ ...row[0], u: u - middle, y0: 1.25, y1: 2.3 })); }
    if (h.seed !== STEPS || i || !RAMPED[edge] || !row.length) return row;
    return RAMPED[edge].map(([u, half, y0, y1], k) => ({ ...row[Math.min(k, row.length - 1)], u, half, y0, y1 }));
  };
  return { ...look, holes: own, front(f, levels, top, detail) { look.front?.(f, levels, top, detail); const { material } = f.kit; more(h, f, levels, top, detail); f.kit.material = material; } };
}
