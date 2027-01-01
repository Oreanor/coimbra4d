import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P, Street } from '../city.ts';
import { eased } from '../paving.ts';
import { clamp, pathOf, type Path } from '../walls.ts';
import { spread, TWINS, type Section } from './tram.ts';
import { trainsIn, tramsIn } from './tram1960.ts';

// The overhead wires of the tramway. In the narrow streets the cross wires are
// fixed to the house fronts (coimbra-120, alta-142), elsewhere to posts on both
// sides (portugal-301, alta-103); the single track on the roads out of town
// hangs from posts with an arm and a curved brace (portugal-724, coimbra-223).
// The distances between the posts and their places are reconstructed.

type V = ReturnType<typeof v3>;
/** The street a track lies in: its course, half the width of the roadway and of the whole, where houses close it off, what is another's roadway, what is clear of every track; the year, if not 1934. */
export type Bed = { path: Path; kerb: number; half: number; built?: string; on?: (x: number, z: number) => boolean; fronts?: boolean; clear?: (x: number, z: number) => boolean; year?: number };
/** Streets where the cross wires go from house to house. */
export const FRONTS = new Set(['rua-ferreira-borges', 'rua-visconde-da-luz', 'rua-da-sofia', 'rua-olimpio-nicolau-rui-fernandes-1889', 'rua-olimpio-nicolau-rui-fernandes', 'rua-larga-velha',
  'rua-de-sao-bento', 'rua-de-sao-joao-velha', 'rua-dos-apostolos']);

/** Over the rails, m: the wire the trolley runs along. */
export const WIRE = 5.6;
/** How high the lamps on the arms of the posts hang. */
export const HEAD = 8.3;
const POST = 8, THICK = 0.026, STEP = 30, ARM = 5.6;

/** Room for a car, from the middle of a track to a post, m. */
const ROOM = 1.45, TRAIN = 2.1, tracks = new WeakMap<object, Map<number, (x: number, z: number) => boolean>>();
/** Whether a place is clear of the tracks in all these streets. */
export function clearOf(streets: readonly Pick<Street, 'id' | 'line'>[], year = 1934) {
  const years = tracks.get(streets) ?? new Map<number, (x: number, z: number) => boolean>(), known = years.get(year); if (known) return known;
  const cells = new Map<string, P[]>(), key = (x: number, z: number) => `${Math.floor(x / 2)},${Math.floor(z / 2)}`;
  for (const way of streets) for (const section of tramsIn(way, year)) {
    const path = pathOf(eased(section.line, 10)), gap = spread(section, path.length);
    for (let s = 0; s <= path.length; s += 0.6) for (const k of gap(s) ? [-1, 1] : [0]) {
      const p = path.spot(s), u = k * gap(s), q: P = [p.x + p.nx * u, p.z + p.nz * u], id = key(...q);
      if (cells.has(id)) cells.get(id)!.push(q); else cells.set(id, [q]);
    }
  }
  const trains = streets.flatMap((way) => trainsIn(way, year).map(({ line }) => pathOf(line)));
  const clear = (x: number, z: number) => trains.every((t) => t.nearest([x, z]).away > TRAIN) && [-2, 0, 2].every((i) => [-2, 0, 2].every((j) => !cells.get(key(x + i, z + j))?.some(([a, b]) => Math.hypot(a - x, b - z) < ROOM)));
  tracks.set(streets, years.set(year, clear)); return clear;
}
const UP = v3(0, 1, 0);
const wire = (kit: MeshKit, a: V, b: V) => kit.beam(a, b, THICK, THICK, UP);
/** A post of drawn steel tubes, each thinner than the one below, with a ball at the top. */
function post(kit: MeshKit, [x, z]: P, y: number, detail: Detail, pale = false) {
  kit.material = pale ? 'white' : 'iron';
  const sides = detail ? 3 : 7, ring = (h: number, r: number) => Array.from({ length: sides }, (_, i) => { const a = i * 2 * Math.PI / sides; return v3(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r); });
  const profile = detail ? [[-0.4, 0.11], [POST, 0.06]] : [[-0.4, 0.17], [0.75, 0.17], [0.85, 0.115], [3.9, 0.11], [3.95, 0.09], [6.7, 0.085], [6.75, 0.06], [7.8, 0.055], [7.86, 0.1], [7.98, 0.1], [8.12, 0.02]];
  for (let i = 1; i < profile.length; i++) kit.loft(ring(profile[i - 1][0], profile[i - 1][1]), ring(profile[i][0], profile[i][1]), [false, i === profile.length - 1]);
  kit.material = 'iron';
}

/** Two globes on a cross-arm of such a post, 3.6 m up, a drop under each and a spike on top (portugal-301). (`c`, `s`): the way of the arm. */
function globes(kit: MeshKit, [x, z]: P, y: number, c: number, s: number, detail: Detail) {
  const turn = (px: number, pz: number, rows: [number, number][], n: number) => { const ring = ([r, h]: [number, number]) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return v3(px + Math.cos(a) * r, y + h, pz + Math.sin(a) * r); }); for (let i = 1; i < rows.length; i++) kit.loft(ring(rows[i - 1]), ring(rows[i]), [i === 1, i === rows.length - 1]); };
  kit.material = 'iron'; if (!detail) kit.beam(v3(x - c * 0.58, y + 3.56, z - s * 0.58), v3(x + c * 0.58, y + 3.56, z + s * 0.58), 0.05, 0.07, UP, [true, true]);
  for (const k of [-0.55, 0.55]) {
    const [px, pz] = [x + c * k, z + s * k];
    if (!detail) { kit.material = 'iron'; turn(px, pz, [[0.015, 3.06], [0.04, 3.14], [0.03, 3.5], [0.055, 3.56], [0.05, 3.7], [0.11, 3.82]], 6); }
    kit.material = 'white'; turn(px, pz, detail ? [[0.08, 3.8], [0.2, 4.1], [0.04, 4.45]] : [[0.1, 3.82], [0.17, 3.93], [0.2, 4.1], [0.18, 4.25], [0.1, 4.38], [0.03, 4.44], [0.01, 4.58]], detail ? 4 : 9);
  }
  kit.material = 'iron';
}

/** A street lamp on a bent arm at the top of such a post (coimbra-68, coimbra-124): the arm rises in a bend, the lamp hangs at its end. */
function arm(kit: MeshKit, [x, z]: P, [a, b]: P, y: number, detail: Detail) {
  const l = Math.hypot(a - x, b - z), c = (a - x) / l, s = (b - z) / l, on = (u: number, h: number) => v3(x + c * u, y + h, z + s * u), bend = detail ? [[0, 7.5], [l, HEAD + 0.24]] : [[0, 7.5], [0.16, 8.02], [0.55, 8.38], [1.1, 8.5], [l, HEAD + 0.24]];
  kit.material = 'white'; for (let i = 1; i < bend.length; i++) kit.beam(on(bend[i - 1][0], bend[i - 1][1]), on(bend[i][0], bend[i][1]), 0.07, 0.07, UP, [false, i === bend.length - 1]);
  const n = detail ? 4 : 8, ring = (r: number, h: number) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n; return v3(a + Math.cos(t) * r, y + h, b + Math.sin(t) * r); });
  kit.material = 'iron'; kit.loft(ring(0.16, HEAD), ring(0.07, HEAD + 0.27), [false, true]); kit.material = 'white'; kit.loft(ring(0.05, HEAD - 0.12), ring(0.15, HEAD), [true, false]); kit.material = 'iron';
}

export function tramWires(kit: MeshKit, section: Section, surface: Ground, bed: Bed | null, detail: Detail) {
  if (detail === 2) return;
  kit.material = 'iron';
  const path = pathOf(eased(section.line, 10)), { length } = path, gap = spread(section, length);
  const track = (s: number, k: number): P => { const p = path.spot(s), u = k * gap(s); return [p.x + p.nx * u, p.z + p.nz * u]; };
  const over = (p: P, h: number) => v3(p[0], surface(p[0], p[1]) + h, p[1]);
  const low = (p: P) => section.low?.reduce((h, [x, z, r, to]) => Math.min(h, to + Math.max(0, Math.hypot(p[0] - x, p[1] - z) - r) * 0.12), WIRE) ?? WIRE;
  const height = (p: P) => Math.max(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => surface(p[0] + x, p[1] + z))) + low(p);
  const at = (s: number, k: number) => { const p = track(s, k); return v3(p[0], height(p), p[1]); };

  if (!detail) for (const k of path.cuts(0, length, 8).some(gap) ? [-1, 1] : [0]) {
    const cuts = path.cuts(0, length, 8);
    for (let i = 1; i < cuts.length; i++) if (k < 1 || gap(cuts[i - 1]) || gap(cuts[i])) wire(kit, at(cuts[i - 1], k), at(cuts[i], k));
  }
  // the two wires of the trolleybus, 0.6 m apart (`n` of a path points to the right)
  if (!detail && section.bus) {
    const { line, off: [from, to] } = section.bus, way = line ? pathOf(eased(line, 10)) : path, cuts = way.cuts(0, way.length, 8);
    for (const k of [-0.3, 0.3]) for (let i = 1; i < cuts.length; i++) { const [a, b] = [cuts[i - 1], cuts[i]].map((s) => { const p = way.spot(s), u = k - from - (to - from) * s / way.length, q: P = [p.x + p.nx * u, p.z + p.nz * u]; return v3(q[0], height(q), q[1]); }); wire(kit, a, b); }
  }
  // posts set out by hand, with a wire to every track that passes near
  for (const p of section.posts ?? []) {
    post(kit, p, surface(p[0], p[1]), detail, section.pale);
    if (!detail && section.stops?.some(([x, z]) => x === p[0] && z === p[1])) { const y = surface(p[0], p[1]), ring = (h: number) => Array.from({ length: 7 }, (_, i) => { const a = i * 2 * Math.PI / 7; return v3(p[0] + Math.cos(a) * 0.125, y + h, p[1] + Math.sin(a) * 0.125); }); kit.material = 'white'; kit.loft(ring(2.7), ring(3.3), [true, true]); kit.material = 'iron'; }
    const head = section.heads?.find(([x, z]) => Math.hypot(x - p[0], z - p[1]) < 4); if (head) arm(kit, p, head, surface(p[0], p[1]), detail);
    if (detail) continue;
    const { s } = path.nearest(p), a = at(s, 0);
    if (Math.hypot(a.x - p[0], a.z - p[1]) < 16) { wire(kit, over(p, 6.6), a.clone().setY(a.y + 0.1)); }
  }
  for (const { at: p, to } of section.twins ?? []) {
    const y = surface(p[0], p[1]), l = Math.hypot(to[1][0] - to[0][0], to[1][1] - to[0][1]); post(kit, p, y, detail); globes(kit, p, y, (to[1][0] - to[0][0]) / l, (to[1][1] - to[0][1]) / l, detail);
    if (!detail) for (const q of to) wire(kit, over(p, 6.7), v3(q[0], height(q) + 0.1, q[1]));
  }
  if (!bed || section.bare) return;

  const side = (s: number) => {
    const t = track(s, 0), near = bed.path.nearest(t), c = bed.path.spot(near.s), here = (near.s > 0.5 && near.s < bed.path.length - 0.5);
    const houses = +(bed.built?.[Math.round(near.s / bed.path.length * (bed.built.length - 1))] ?? 0);
    const town = section.toward && Math.sign((section.toward[0] - c.x) * c.nx + (section.toward[1] - c.z) * c.nz);
    return [-1, 1].map((k) => {
      if (town && section.beside) {
        const p: P = [t[0] + c.nx * k * section.beside, t[1] + c.nz * k * section.beside];
        return { p, wall: false, free: here && k === town && (bed.clear?.(...p) ?? true) };
      }
      const wall = bed.fronts && houses & (k < 0 ? 1 : 2), u = k * (wall ? bed.half + 2.5 : bed.kerb + 0.4), p: P = [c.x + c.nx * u, c.z + c.nz * u];
      const toe: P = [c.x + c.nx * k * (bed.kerb + 0.7), c.z + c.nz * k * (bed.kerb + 0.7)];
      return { p, wall: !!wall, free: here && !off(p) && !((bed.year ?? 1934) === 1934 && TWINS.some(({ at: [x, z] }) => Math.hypot(x - p[0], z - p[1]) < 20)) && (!town || k === town) && (!!wall || !(bed.on?.(...p) || bed.on?.(...toe)) && (bed.clear?.(...p) ?? true)) };
    });
  };
  const off = ([x, z]: P) => !!section.off?.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
  const heading = (s: number) => { const p = path.spot(s); return Math.atan2(p.nx, -p.nz); };
  const turned = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(heading(b) - heading(a)), Math.cos(heading(b) - heading(a))));
  for (let s = Math.min(9, length / 2), last = s; s < length; ) {
    // look a little to and fro for a place that no other street comes into
    const places = [0, 3, -3, 6, -6, 9, -9].map((d) => clamp(s + d, 0, length));
    // (where the wires hang from the houses, first a place with a house on both sides: no post stands at the mouth of a lane or on a corner, alta-337, gaps1-543)
    const found = (bed.fronts ? places.find((q) => side(q).every((e) => e.free && e.wall)) : undefined) ?? places.slice(0, 6).find((q) => { const e = side(q); return e[0].free || e[1].free; });
    if (found !== undefined) {
      const ends = side(found), a = at(found, -1), b = at(found, 1), two = gap(found) > 0.3, mid = at(found, 0);
      const poles = ends.filter((e) => e.free), arm = !two && !bed.fronts && !section.pair && poles.map((e) => ({ e, d: Math.hypot(e.p[0] - mid.x, e.p[1] - mid.z) })).filter(({ d }) => d < ARM).sort((m, n) => n.d < m.d - 0.6 ? 1 : n.d > m.d + 0.6 ? -1 : 0)[0];
      if (arm) {
        const { p } = arm.e, y = surface(...p); post(kit, p, y, detail, section.pale);
        if (!detail) {
          const top = Math.max(y + 6.05, mid.y + 0.45), l = arm.d || 1, dir = v3((mid.x - p[0]) / l, 0, (mid.z - p[1]) / l), on = (u: number, h: number) => v3(p[0] + dir.x * u, h, p[1] + dir.z * u);
          kit.beam(on(0, top), on(l + 0.5, top), 0.06, 0.07, UP, [false, true]);
          for (let i = 0; i < 4; i++) { const f = (j: number) => { const t = j * Math.PI / 8; return on(0.07 + 1.25 * (1 - Math.cos(t)), top - 1.25 + 1.25 * Math.sin(t)); }; kit.beam(f(i), f(i + 1), 0.045, 0.045, v3(dir.z, 0, -dir.x)); }
          kit.beam(v3(mid.x, top, mid.z), mid, 0.035, 0.035, dir);
        }
      } else {
        const anchor = ({ p, wall }: typeof ends[number]) => { if (!wall) post(kit, p, surface(...p), detail, section.pale); return v3(p[0], Math.max(surface(...p), mid.y - WIRE) + 6.7, p[1]); };
        const l = ends[0].free ? anchor(ends[0]) : null, r = ends[1].free ? anchor(ends[1]) : null;
        if (!detail) {
          const near = (e: V | null) => !e || Math.hypot(e.x - a.x, e.z - a.z) < Math.hypot(e.x - b.x, e.z - b.z), hung = (l ? near(l) : !near(r)) ? [a, b] : [b, a], over = hung.map((h) => h.clone().setY(h.y + 0.14));
          if (l) wire(kit, l, over[0]); if (two) wire(kit, over[0], over[1]); if (r) wire(kit, over[1], r);
          for (const [i, h] of hung.entries()) if (!i || two) kit.beam(over[i], h, 0.05, 0.05, v3(1, 0, 0));
        }
      }
    }
    last = s; s += STEP;
    if (turned(last, Math.min(s, length)) > 0.35) for (s = last + 9; s < last + STEP && turned(last, Math.min(s, length)) < 0.35; ) s += 3;
  }
}
