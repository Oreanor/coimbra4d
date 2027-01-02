import { ShapeUtils, Vector2 } from 'three';
import type { Builder } from '../build.ts';
import { frameOf } from '../build.ts';
import { courtFaces, facade, turned, UP, DOWN, v3, type Detail, type Facade, type V3 } from './medievalKit.ts';
import { MeshKit, rail } from './modernParts.ts';
import { archAt } from '../glazing.ts';
import { side } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { figure } from '../../../src/world3d/landmarks/parts.ts';

/**
 * Colégio dos Lóios (São João Evangelista), 1631-38, burnt in November 1943, pulled down in 1944. One model in four rows of data/monuments.json
 * (look.part: feira, wing, cloister, street), all drawn in the frame of the row `loios`. Sizes and what is guess: sites/coimbra-timeline/dossiers/loios-brief.md.
 *   PLAN: L. Vilas Boas, A Rua Larga de Coimbra (2010), ground floors of 1934; the court and the low street part: drawing of 1864.
 *   FRONT to the Largo da Feira: plate of the 1860s (Rosmaninho 2006, fig. 87) and photographs before 1943; before 1860 a guess, drawn the same.
 *   1934: the works for the Civil Governor: windows to both streets, a second storey to the Rua Larga, a new door to the Largo.
 */
export const HOME = { at: [147.4, 109.7] as [number, number], turn: 165.4, floor: 104.3 };
const LOW = 97.3, STONE = 'stone', WHITE = 'white', TILE = 'tileOld', WORKS = 1900;
type P2 = readonly [number, number];
/** Corners, in the frame of HOME. The west wall runs straight from NW to SW. */
export const PLAN = { NW: [-8.75, -63.26], NE: [16.8, -52.7], SE: [12.5, -42.5], BW: [-10.2, -51.9], IN: [1.25, -47.15], WE: [-0.28, -33.5], WW: [-12.54, -33.5], SW: [-16.8, 0] } as const satisfies Record<string, P2>;
const lane = (z: number) => -16.8 - 0.12725 * z, COURT = [-6.4, -23.9, 8.6, -10.9] as const, WALK = [-9.7, -27.2, 11.2, -7.6] as const;

/** Hands on what it is given, turned from the frame of HOME (its floor at `base`) into a row's own. */
class Turned extends MeshKit {
  readonly to: MeshKit; readonly m;
  constructor(to: MeshKit, m: ReturnType<typeof frameOf>) { super(); this.to = to; this.m = m; }
  override tri(a: V3, b: V3, c: V3, out?: V3) { this.to.material = this.material; const p = (v: V3) => v.clone().applyMatrix4(this.m); this.to.tri(p(a), p(b), p(c), out?.clone().transformDirection(this.m)); }
}

type Hole = { u: number; half: number; y0: number; spring: number; rise: number; as?: 'door' | 'blind'; rail?: boolean; plain?: boolean; frame?: number };
const hole = (u: number, w: number, y0: number, y1: number, o: Partial<Hole> = {}): Hole => ({ u, half: w / 2, y0, spring: y1 - (o.rise ?? 0), rise: 0, ...o });
/** A wall with its rows of openings, low to high: cut, framed in stone, glazed; from farther off laid on it. */
function wall(f: Facade, u0: number, u1: number, y0: number, y1: number, rows: readonly (readonly Hole[])[], matter: string, detail: Detail) {
  const { kit } = f, list = rows.filter((r) => r.length), deep = 0.24;
  kit.material = matter;
  if (detail > 0) f.panel(u0, u1, y0, y1, 0);
  let y = y0;
  list.forEach((r, i) => {
    const next = i + 1 < list.length ? (Math.max(...r.map((q) => q.spring + q.rise)) + Math.min(...list[i + 1].map((q) => q.y0))) / 2 : y1, n = r.some((q) => q.rise) ? 8 : 1;
    if (detail === 0) { kit.material = matter; f.wall(u0, u1, y, next, [...r].sort((a, b) => a.u - b.u), n, { depth: deep, reveal: STONE, back: 'glass' }); }
    for (const q of r) {
      const w = q.frame ?? 0.17, back = q.as === 'door' ? 'door' : q.as === 'blind' ? matter : 'glass';
      if (detail === 2) { if (q.as !== 'blind') { kit.material = back; f.panel(q.u - q.half, q.u + q.half, q.y0, q.spring + q.rise * 0.7, 0.06); } continue; }
      if (detail === 1) { kit.material = STONE; f.panel(q.u - q.half - w, q.u + q.half + w, q.y0 - (q.as === 'door' ? 0 : w), q.spring + (q.rise ? q.rise * 0.8 : w), 0.04); kit.material = back; f.fill(q, 0.08, 4); continue; }
      kit.material = STONE; f.surround(q, w, 0.07, n); if (q.as !== 'door') f.block(q.u - q.half - w, q.u + q.half + w, q.y0 - w, q.y0, 0, 0.1);
      if (back !== 'glass') { kit.material = back; f.fill(q, 0.04 - deep, n); }
      const top = q.spring + q.rise;
      if (q.as === 'door') { kit.material = 'dark'; f.panel(q.u - 0.02, q.u + 0.02, q.y0, top - 0.05, 0.07 - deep); }
      else if (!q.as && !q.plain) {
        kit.material = WHITE; const bar = (a: number, b: number, c: number, d: number) => f.panel(q.u + a, q.u + b, c, d, 0.05 - deep), h = q.half;
        const side = archAt(q, n, q.u + h - 0.05); bar(-h, 0.05 - h, q.y0, side); bar(h - 0.05, h, q.y0, side); bar(-0.035, 0.035, q.y0, top); bar(-h, h, q.y0, q.y0 + 0.07);
        for (let k = 1, m = Math.max(2, Math.round((q.spring - q.y0) / 0.6)); k <= (q.rise ? m : m - 1); k++) { const v = q.y0 + (q.spring - q.y0) * k / m; bar(-h, h, v - 0.02, v + 0.02); }
        if (!q.rise) bar(-h, h, q.spring - 0.06, q.spring);
      }
      if (q.rail) rail(f, q.u - q.half - 0.1, q.u + q.half + 0.1, q.y0 + 0.02, 0.95, 0.2, 'iron', detail, false);
    }
    y = next;
  });
  if (detail === 0 && !list.length) { kit.material = matter; f.panel(u0, u1, y0, y1, 0); }
}
/** A course along a wall. */
const course = (f: Facade, a: number, b: number, y0: number, y1: number, d: number, detail: Detail) => { if (detail === 2) return; f.kit.material = STONE; f.block(a, b, y0, y1, 0, d); };
/** A foot under the lowest land along a wall. */
const footOf = (ground: (x: number, z: number) => number, a: P2, b: P2) => Math.min(...Array.from({ length: 9 }, (_, i) => ground(a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8)), 0) - 0.5;

/** A roof on four corners [the first two along its length, then back]; `off`: how far it reaches over each edge; ridge from r0 (by the edge 3-0) to r1 (by the edge 1-2), `rise` over the eaves. */
function roof(kit: MeshKit, poly: readonly P2[], off: readonly number[], y: number, r0: P2, r1: P2, rise: number, detail: Detail, gable = WHITE) {
  const mid = [0, 1].map((k) => poly.reduce((s, p) => s + p[k], 0) / 4), line = poly.map((p, i) => {
    const q = poly[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l;
    if (nx * (p[0] - mid[0]) + nz * (p[1] - mid[1]) < 0) { nx = -nx; nz = -nz; } return [nx, nz, nx * p[0] + nz * p[1] + off[i]];
  });
  const e = line.map((b, i): P2 => { const a = line[(i + 3) % 4], det = a[0] * b[1] - a[1] * b[0]; return [(a[2] * b[1] - a[1] * b[2]) / det, (a[0] * b[2] - a[2] * b[0]) / det]; });
  const thick = detail === 2 ? 0 : 0.14, at = (p: P2, h: number) => v3(p[0], h, p[1]), a = at(r0, y + rise), b = at(r1, y + rise), c = e.map((p) => at(p, y + thick)), n = (i: number, up: number) => v3(line[i][0], up, line[i][1]);
  kit.material = TILE; kit.quad(c[0], c[1], b, a, n(0, 1)); kit.quad(c[2], c[3], a, b, n(2, 1));
  for (const [i, r, k] of [[1, b, r1], [3, a, r0]] as const) { const flat = line[i][0] * k[0] + line[i][1] * k[1] > line[i][2] - 0.3; kit.material = flat ? gable : TILE; kit.tri(c[i], c[(i + 1) % 4], r, n(i, flat ? 0 : 1)); }
  if (detail === 2) return;
  kit.material = TILE; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(at(e[i], y), at(e[j], y), c[j], c[i], n(i, 0)); }
  kit.material = STONE; kit.quad(at(e[0], y), at(e[1], y), at(e[2], y), at(e[3], y), DOWN);
}

/** The outline of a pediment, left to right: a peak, or a flat arch. */
const line = (half: number, rise: number, round: boolean, n: number): [number, number][] => round ? Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 - 1; return [t * half, rise * (1 - t * t)]; }) : [[-half, 0], [0, rise], [half, 0]];
/** A band of stone along a line on a wall, `w` high, `d` out. */
function band(f: Facade, u: number, y: number, pts: readonly (readonly [number, number])[], w: number, d: number, d0 = 0) {
  const { kit, at, out } = f;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], p = (q: readonly [number, number], h: number, k: number) => at(u + q[0], y + q[1] + h, k), up = at(u - (b[1] - a[1]), b[0] - a[0], 0).sub(at(u, 0, 0));
    kit.quad(p(a, 0, d), p(b, 0, d), p(b, w, d), p(a, w, d), out); kit.quad(p(a, w, d0), p(b, w, d0), p(b, w, d), p(a, w, d), up); kit.quad(p(a, 0, d0), p(b, 0, d0), p(b, 0, d), p(a, 0, d), up.clone().negate());
  }
}
function pediment(f: Facade, u: number, half: number, y: number, rise: number, round: boolean, detail: Detail, heart = STONE) {
  if (detail === 2) return;
  const { kit } = f, pts = line(half, rise, round, detail === 0 ? 8 : 4);
  kit.material = detail ? STONE : heart; kit.fan(pts.map(([a, b]) => f.at(u + a, y + b, 0.09)), f.out); kit.material = STONE;
  if (detail) return;
  f.block(u - half - 0.08, u + half + 0.08, y - 0.12, y, 0, 0.3); band(f, u, y, pts, 0.13, 0.32);
}
/** Pier, foot and head against a wall. */
function pier(f: Facade, u: number, w: number, y0: number, y1: number, detail: Detail) {
  if (detail === 2) return;
  f.kit.material = STONE;
  if (detail === 1) { f.block(u - w / 2, u + w / 2, y0, y1, 0, 0.12); return; }
  f.block(u - w / 2, u + w / 2, y0, y1, 0, 0.16); f.block(u - w / 2 - 0.08, u + w / 2 + 0.08, y0, y0 + 0.32, 0, 0.24); f.block(u - w / 2 - 0.05, u + w / 2 + 0.05, y1 - 0.42, y1 - 0.34, 0, 0.21); f.block(u - w / 2 - 0.09, u + w / 2 + 0.09, y1 - 0.2, y1, 0, 0.25);
}
/** A ball on its high square foot (card delcampe-422566183: 1.9 over the cornice, the foot 1 m, the ball 0.57 across). */
function ball({ kit, at, out }: Facade, u: number, d: number, y: number, detail: Detail) {
  if (detail === 2) return;
  kit.material = STONE; const p = at(u, 0, d), r = 0.285, c = y + 1.9 - r, turn = Math.PI / 4 - Math.atan2(out.x, out.z);
  turned(kit, p.x, p.z, detail ? [[0.5, y], [0.5, y + 0.95]] : [[0.5, y], [0.5, y + 0.86], [0.55, y + 0.88], [0.55, y + 0.96]], 4, turn);
  turned(kit, p.x, p.z, detail === 1 ? [[0.2, y + 0.95], [r, c], [0, y + 1.9]] : [[0.3, y + 0.96], [0.25, y + 1.03], [0.12, y + 1.16], [0.1, c - r * 0.94], [0.18, c - r * 0.76], [r * 0.92, c - r * 0.4], [r, c], [r * 0.87, c + r * 0.5], [r * 0.5, c + r * 0.87], [0, c + r]], detail === 0 ? 10 : 5);
}
type P = [number, number];
/** A flat curved strap in the plane of a front: its middle line, its width at each point, from d0 to d1. */
function strap(f: Facade, line: readonly P[], width: (i: number) => number, d0: number, d1: number) {
  const { kit, at } = f, n = line.length - 1, edge = (i: number, k: number): P => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = width(i) / 2 * k; return [line[i][0] - (b[1] - a[1]) / l * w, line[i][1] + (b[0] - a[0]) / l * w]; }, p = (q: P, d: number) => at(q[0], q[1], d);
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [edge(i, 1), edge(i + 1, 1), edge(i + 1, -1), edge(i, -1)], up = at(a[0] - e[0], a[1] - e[1], 0).sub(at(0, 0, 0));
    kit.quad(p(a, d1), p(b, d1), p(c, d1), p(e, d1), f.out); kit.quad(p(a, d0), p(b, d0), p(c, d0), p(e, d0), f.out.clone().negate());
    kit.quad(p(a, d0), p(b, d0), p(b, d1), p(a, d1), up); kit.quad(p(e, d0), p(c, d0), p(c, d1), p(e, d1), up.clone().negate());
  }
}
/** The brace by the attic, s the side of the front: a scroll that leans on it and curls up over the cornice, and the wall below it with a dark three-cornered panel (alta-53; sizes off the card delcampe-422566183). */
export const SCROLL = { at: [7.82, 20.58], r: 0.53 } as const;
function brace(f: Facade, s: number, W: number, foot: number, field: string, detail: Detail) {
  const { kit } = f, [cu, cy] = SCROLL.at, r = SCROLL.r - 0.09, d0 = -0.24, turns = [24, 8, 4][detail], from = 2.1, end: P = [cu + Math.cos(from) * r, cy + Math.sin(from) * r];
  // (the strap is straight, at 45 degrees and 0.62 wide, and runs on into the foot of the scroll; its upper edge turns over the top: both sides of the card)
  const down: P[] = [[W, 22.86], [7.52, 20.06]];
  const curl = Array.from({ length: turns + 1 }, (_, i): P => { const k = i / turns, a = from - k * (detail ? 5.5 : 10.4), q = r * (1 - k * (detail ? 0.3 : 0.72)); return [cu + Math.cos(a) * q, cy + Math.sin(a) * q]; }), m = ([u, y]: P): P => [s * u, y];
  kit.material = STONE; strap(f, down.map(m), () => 0.62, d0, 0.1); strap(f, [[6.98, 20.93], [7.28, 20.86], ...curl].map((q) => m(q as P)), (i) => i < 2 ? 0.16 + i * 0.02 : 0.18 - 0.07 * (i - 2) / turns, d0, 0.12);
  if (detail === 0) for (const o of [-0.18, 0.18]) strap(f, [[W, 22.86 + o * 1.414], [7.2 + o * 0.7, 20.38 + o * 0.714]].map((q) => m(q as P)), () => 0.07, 0, 0.15);
  const disc = Array.from({ length: detail ? 8 : 24 }, (_, i): P => { const a = i / (detail ? 8 : 24) * Math.PI * 2; return [s * cu + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  for (const [d, out] of [[0.02, f.out], [d0 + 0.05, f.out.clone().negate()]] as const) kit.fan(disc.map(([u, y]) => f.at(u, y, d)), out);
  f.block(s * cu - 0.34, s * cu + 0.34, foot, cy - r * 0.9, d0, 0.06);
  if (detail === 0) { const eye = Array.from({ length: 12 }, (_, i): P => [s * cu + Math.cos(i * Math.PI / 6) * 0.1, cy + Math.sin(i * Math.PI / 6) * 0.1]); kit.fan(eye.map(([u, y]) => f.at(u, y, 0.14)), f.out); eye.forEach((a, i) => { const b = eye[(i + 1) % 12]; kit.quad(f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], 0.14), f.at(a[0], a[1], 0.14), f.at((a[0] + b[0]) / 2 - s * cu, (a[1] + b[1]) / 2 - cy, 0).sub(f.at(0, 0, 0))); }); }
  // the wall under it
  const edge: P[] = [[W, foot], [cu - 0.3, foot], [cu - 0.3, 20.06], [7.52, 20.06], [W, 22.86]], hole: P[] = [[5.45, 21.35], [6.4, 20.48], [5.45, 20.48]], all = [...edge, ...hole];
  kit.material = field; for (const [a, b, c] of ShapeUtils.triangulateShape(edge.map((q) => new Vector2(...q)), detail === 2 ? [] : [hole.map((q) => new Vector2(...q))])) kit.tri(f.at(...m(all[a]), 0), f.at(...m(all[b]), 0), f.at(...m(all[c]), 0), f.out);
  kit.material = WHITE; for (const [a, b, c] of ShapeUtils.triangulateShape(edge.map((q) => new Vector2(...q)), [])) kit.tri(f.at(...m(edge[a]), d0 + 0.05), f.at(...m(edge[b]), d0 + 0.05), f.at(...m(edge[c]), d0 + 0.05), f.out.clone().negate());
  if (detail === 2) return;
  kit.material = 'dark'; kit.fan(hole.map((q) => f.at(...m(q), -0.16)), f.out);
  kit.material = STONE; hole.forEach((a, i) => { const b = hole[(i + 1) % 3]; kit.quad(f.at(...m(a), 0), f.at(...m(b), 0), f.at(...m(b), -0.16), f.at(...m(a), -0.16), f.at(s * (5.75 - (a[0] + b[0]) / 2), 20.75 - (a[1] + b[1]) / 2, 0).sub(f.at(0, 0, 0))); });
}

// ---- the front to the Largo da Feira (its floor 97.3: levels.json, source `feira`) --------------------------------------------------------------------------------------------------
/** Middles of its nine windows and of the six piers between them. */
export const BAYS = [-11.8, -8.6, -5.95, -2.9, 0, 2.9, 5.95, 8.6, 11.8] as const, PIERS = [-13.36, -10.2, -4.4, 4.4, 10.2, 13.36] as const;
const ROUND = [false, true, true, false, true, false, true, true, false], S1 = 7.5, S2 = 13.5, CORNICE = 19.5; // (levels: a camera fitted to the plate and to the photograph of 1934, errors 2 px and 0.1 m)
const SEGMENTS: Record<string, readonly (readonly [number, number, number, number])[]> = { // the date's four figures, by strokes in a cell of 1 × 2
  1: [[0.4, 0.6, 0, 2]], 6: [[0, 0.2, 0, 2], [0.8, 1, 0, 1.1], [0.2, 0.8, 0, 0.2], [0.2, 0.8, 0.9, 1.1], [0.2, 0.8, 1.8, 2]], 3: [[0.8, 1, 0, 2], [0, 0.8, 0, 0.2], [0.2, 0.8, 0.9, 1.1], [0, 0.8, 1.8, 2]], 8: [[0, 0.2, 0, 2], [0.8, 1, 0, 2], [0.2, 0.8, 0, 0.2], [0.2, 0.8, 0.9, 1.1], [0.2, 0.8, 1.8, 2]],
};
/** The gable's floor for the figure and his place on it, in the frame of the front. */
export const GABLE = { base: 24.4, floor: 2, d: -0.2 } as const;
export const front = (kit: MeshKit) => side(kit, [...PLAN.NE], [...PLAN.NW]).f;
/** The chimney of the works on the wall of the lane, some 10.5 m from the corner (card delcampe-422566183). */
function chimney(f: Facade, u: number, detail: Detail) {
  const { kit } = f, p = f.at(u, 0, -0.44), a = Math.PI / 4 - Math.atan2(f.out.x, f.out.z), w = 0.36 * Math.SQRT2;
  kit.material = WHITE; turned(kit, p.x, p.z, [[w, 19.3], [w, 23.5]], 4, a);
  if (detail === 2) return;
  kit.material = STONE; turned(kit, p.x, p.z, [[w, 22.68], [w + 0.06, 22.7], [w + 0.06, 22.8], [w, 22.82]], 4, a); turned(kit, p.x, p.z, [[w, 23.42], [w + 0.17, 23.54], [w + 0.17, 23.66], [0, 23.7]], 4, a);
  kit.material = WHITE; turned(kit, p.x, p.z, [[0.33, 23.66], [0.3, 23.86], [0.16, 24.1], [0.13, 24.26], [0, 24.27]], detail ? 6 : 14);
  kit.material = TILE; turned(kit, p.x, p.z, [[0.1, 24.26], [0.19, 24.36], [0.15, 24.48], [0, 24.56]], detail ? 5 : 10);
}
/**
 * The roof after the works: a slope on each side leans on the attic, low to the lane and steeper to the east, each with a raking gable behind the balls; a third falls to the back.
 * The gables are off the card delcampe-422566183 (20.95 and 23.2 at the attic, 19.5 at both eaves, 1.2 behind the front); alta-113 shows the same two. The back is a guess.
 */
function leanTo(kit: MeshKit, f: Facade, W: number, deep: number, detail: Detail) {
  const o = f.at(0, 0, 0), x = f.at(1, 0, 0).sub(o), away = (p: P2): P => { const v = v3(p[0], 0, p[1]).sub(o); return [v.dot(x), v.dot(f.out)]; }, [nw, ne, se, bw] = [PLAN.NW, PLAN.NE, PLAN.SE, PLAN.BW].map(away), D = -1.2, lap = 0.4, up = 0.14;
  // the three eaves, each a line n·p = c with n outward; the height over the cornice grows with the distance from it
  const eave = (a: P, b: P, by: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], k = n[0] * a[0] + n[1] * a[1] < 0 ? -1 : 1; return { n: [n[0] * k, n[1] * k] as P, c: (n[0] * a[0] + n[1] * a[1]) * k + by, s: 0 }; };
  const lane = eave(nw, bw, lap), east = eave(ne, se, lap), back = eave(bw, se, lap), from = (e: typeof lane, p: P) => e.c - e.n[0] * p[0] - e.n[1] * p[1], planes = [lane, east, back];
  lane.s = (20.95 - CORNICE) / from(lane, [W, D]); east.s = (23.2 - CORNICE) / from(east, [-W, D]); back.s = 0.45;
  const high = (p: P, by: typeof planes) => Math.min(...by.map((e) => e.s * from(e, p))), cut = (poly: P[], g: (p: P) => number) => poly.flatMap((a, i): P[] => { const b = poly[(i + 1) % poly.length], [u, v] = [g(a), g(b)], mid: P[] = u * v < 0 ? [[a[0] + (b[0] - a[0]) * u / (u - v), a[1] + (b[1] - a[1]) * u / (u - v)]] : []; return u >= 0 ? [a, ...mid] : mid; });
  const hold: P[] = planes.reduce((poly, e) => cut(poly, (p) => from(e, p)), [[-30, D], [30, D], [30, -30], [-30, -30]] as P[]), at = (p: P, y: number) => f.at(p[0], CORNICE + y, p[1]);
  const parts: [P[], typeof planes][] = [[cut(hold, (p) => p[0] - W), [lane, back]], [cut(hold, (p) => -W - p[0]), [east, back]], [cut(cut(cut(hold, (p) => -deep - p[1]), (p) => W - p[0]), (p) => p[0] + W), [back]]];
  kit.material = TILE;
  for (const [part, by] of parts) for (const e of by) {
    const face = by.reduce((poly, g) => g === e ? poly : cut(poly, (p) => g.s * from(g, p) - e.s * from(e, p)), part); if (face.length < 3) continue;
    kit.fan(face.map((p) => at(p, high(p, by) + up)), at([e.n[0], e.n[1]], 1 / Math.max(e.s, 0.01)).sub(at([0, 0], 0)));
  }
  hold.forEach((a, i) => { const b = hold[(i + 1) % hold.length]; if (a[1] > D - 0.01 && b[1] > D - 0.01) return; kit.quad(at(a, 0), at(b, 0), at(b, up), at(a, up), at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6], 0).sub(at([0, 0], 0))); });
  kit.material = STONE; kit.fan(hold.map((p) => at(p, 0)), DOWN);
  // the flat top of the front wall before the gables, and the gables with a thin course up the slope
  kit.quad(f.at(ne[0], CORNICE, 0), f.at(nw[0], CORNICE, 0), f.at(nw[0], CORNICE, D), f.at(ne[0], CORNICE, D), UP);
  for (const s of [-1, 1]) {
    const end = hold.filter((p) => p[1] > D - 0.01).reduce((m, p) => p[0] * s > m * s ? p[0] : m, 0), a: P = [s * W, D], b: P = [end, D], by = [s > 0 ? lane : east, back];
    kit.material = WHITE; kit.quad(at(a, 0), at(b, 0), at(b, high(b, by) + up), at(a, high(a, by) + up), f.out);
    if (detail < 2) { kit.material = TILE; strap(f, [[a[0], CORNICE + high(a, by) + 0.1], [b[0], CORNICE + high(b, by) + 0.1]], () => 0.1, D - 0.05, D + 0.12); }
  }
}
function feira(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail, year: number) {
  const { NW, NE, SE, BW } = PLAN, works = year >= WORKS, field = works ? WHITE : 'red', { f, half } = side(kit, [...NE], [...NW]);
  const land = (g: Facade, u: number) => { const p = g.at(u, 0, 0.3); return ground(p.x, p.z); }, foot = footOf(ground, NE, NW), sill = (u: number, y: number) => Math.max(y, land(f, u) + 0.35), many = BAYS.map((u, i) => ({ u, i }));
  const upper = [many.map(({ u }) => hole(u, 1.3, S1 + 0.1, 10.05, { rail: true })), many.map(({ u }) => hole(u, 1.25, 11.6, 12.45, works ? { as: 'blind' } : {})), many.map(({ u }) => hole(u, 1.3, S2 + 0.1, 16.4, { rail: true }))];
  const lower = works
    ? [many.filter(({ u }) => u > -3 && u < 14).map(({ u }) => u === 0 ? hole(0, 1.8, land(f, 0) + 0.02, 4.4, { as: 'door', frame: 0.3 }) : u < 3 ? hole(u, 1.05, 1.45, 4.4) : hole(u, 1.3, sill(u, 0.3), 2.6)), many.filter(({ u }) => Math.abs(u) > 3).map(({ u }) => hole(u, 1.3, 3.65, 6.05))]
    : [many.map(({ u }) => u === 0 ? hole(0, 1.8, land(f, 0) + 0.02, 3.05, { rise: 0.9, as: 'door', frame: 0.25 }) : hole(u, 1.3, sill(u, 0.7), 2.75)), many.map(({ u }) => hole(u, 1.3, 3.8, 5.3))];
  if (works) { // (in three pieces: the openings by the door are higher than those beside them)
    for (const [a, b] of [[-half, -4.6], [-4.6, 4.6], [4.6, half]] as const) wall(f, a, b, foot, S1 - 0.35, lower.map((r) => r.filter((q) => q.u > a && q.u < b)), field, detail);
  } else { wall(f, -half, half, foot, 3.2, [lower[0]], field, detail); wall(f, -half, half, 3.2, S1 - 0.35, [lower[1]], field, detail); course(f, -half, half, 3.18, 3.42, 0.14, detail); }
  wall(f, -half, half, S1 - 0.35, S2 - 0.35, upper.slice(0, 2), field, detail); wall(f, -half, half, S2 - 0.35, CORNICE, [upper[2]], field, detail);
  // ---- three orders of piers, strings that break forward over them
  for (const u of PIERS) { const g = works && Math.abs(u) < 12 ? Math.max(3.3, 0) : Math.max(foot, land(f, u) - 0.4); pier(f, u, 0.95, g, S1 - 0.35, detail); pier(f, u, 0.85, S1, S2 - 0.35, detail); pier(f, u, 0.78, S2, 18.1, detail); }
  for (const s of [S1, S2]) { course(f, -half - 0.2, half + 0.2, s - 0.35, s - 0.12, 0.2, detail); course(f, -half - 0.32, half + 0.32, s - 0.12, s, 0.34, detail); if (detail === 0) for (const u of PIERS) { course(f, u - 0.6, u + 0.6, s - 0.35, s - 0.12, 0.32, detail); course(f, u - 0.68, u + 0.68, s - 0.12, s + 0.02, 0.44, detail); } }
  for (const { u, i } of many) {
    if (detail < 2) { kit.material = STONE; f.block(u - 0.86, u + 0.86, 10.2, 10.55, 0, 0.09); f.block(u - 1, u + 1, 10.55, 10.7, 0, 0.3); if (detail === 0) f.block(u - 0.86, u + 0.86, S1, S1 + 0.1, 0, 0.36); }
    pediment(f, u, 1.06, 17.02, 0.56, ROUND[i], detail, field);
    if (detail < 2 && works && Math.abs(u) > 3) { kit.material = STONE; f.block(u - 1, u + 1, 6.5, 6.66, 0, 0.26); }
    if (detail === 0 && !works) { kit.material = STONE; f.block(u - 0.72, u + 0.72, 6, 6.65, 0, 0.07); }
  }
  // ---- the door's head: by 1934 a curved hood and a long tablet over it
  if (works && detail < 2) { pediment(f, 0, 1.45, 5.05, 0.88, true, detail); kit.material = STONE; for (const e of [-1, 1]) { f.block(e < 0 ? -3.9 : 1.9, e < 0 ? -1.9 : 3.9, 4.88, 5.05, 0, 0.24); f.block(e < 0 ? -3.9 : 3.72, e < 0 ? -3.72 : 3.9, 5.05, 6.72, 0, 0.1); } f.block(-3.9, 3.9, 6.72, 6.9, 0, 0.16); f.panel(-3.72, 3.72, 5.05, 6.72, 0.04); }
  // ---- main cornice, and its short return on the lane
  const lap = (g: Facade, a: number, b: number) => { if (detail === 2) return; kit.material = STONE; g.block(a, b, 18.1, 18.35, 0, 0.2); g.panel(a, b, 18.35, 18.85, 0.06); g.block(a - 0.1, b + 0.1, 18.85, 19.1, 0, 0.35); g.block(a - 0.3, b + 0.3, 19.1, 19.34, 0, 0.6); g.block(a - 0.45, b + 0.45, 19.34, CORNICE, 0, 0.75); };
  lap(f, -half, half); if (detail === 0) { kit.material = STONE; for (let i = 0; i <= 38; i++) { const u = -half + 0.3 + i * (half * 2 - 0.6) / 38; f.block(u - 0.13, u + 0.13, 18.87, 19.1, 0.34, 0.5); } }
  // ---- the attic of three arched windows
  const W = 4.72, T = 23.8, BAND = 23.1; // (a string over the windows, a frieze, then the cornice)
  const arches = [-2.75, 0, 2.75].map((u) => hole(u, 1.35, CORNICE + 0.25, 22.65, { rise: 0.675, frame: 0.2, rail: true }));
  wall(f, -W, W, CORNICE - 0.1, T, [arches], field, detail);
  for (const s of [-1, 1]) {
    pier(f, s * (W - 0.42), 0.8, CORNICE, BAND, detail);
    brace(f, s, W, CORNICE - 0.1, field, detail);
    for (const u of [10.2, 13.3]) ball(f, s * u, -0.2, CORNICE, detail);
    if (!works && detail < 2) { const p = f.at(s * SCROLL.at[0], 0, -0.2), y = SCROLL.at[1] + SCROLL.r; kit.material = STONE; turned(kit, p.x, p.z, [[0.16, y - 0.06], [0.16, y + 0.08], [0.07, y + 0.13], [0.15, y + 0.24], [0.14, y + 0.36], [0.07, y + 0.5], [0, y + 0.55]], detail ? 5 : 12); } // (a cone on each scroll, gone by the 1930s)
  }
  ball(side(kit, [...NW], [...BW]).f, -3.4, -0.3, CORNICE, detail);
  if (detail === 0) for (const [a, b] of [[-W + 0.85, -3.63], [-1.87, -0.88], [0.88, 1.87], [3.63, W - 0.85]] as const) course(f, a, b, 21.45, 21.6, 0.1, detail);
  course(f, -W, W, BAND, BAND + 0.2, 0.18, detail);
  // ---- the curved gable, broken for the arms and Saint John
  const B = GABLE.base, R = 5.92, C = 3.09, gap = 1.45, FLOOR = GABLE.floor, n = [12, 6, 3][detail], arc = Array.from({ length: n + 1 }, (_, i): [number, number] => { const a0 = Math.asin(C / R), a = a0 + (Math.acos(gap / R) - a0) * i / n; return [Math.cos(a) * R, Math.sin(a) * R - C]; }); // (a circle through the foot at 5.05 and 2.65 over it at 1.45: with its band 2.9, as both photographs measure)
  if (detail < 2) { kit.material = STONE; f.block(-W - 0.15, W + 0.15, T, 24.05, -0.6, 0.25); f.block(-W - 0.4, W + 0.4, 24.05, B, -0.6, 0.5); }
  else { kit.material = STONE; f.panel(-W, W, T, B, 0.1); }
  const shape: P[] = [...arc, [gap, FLOOR], [-gap, FLOOR], ...[...arc].reverse().map(([a, y]): P => [-a, y])], cut = ShapeUtils.triangulateShape(shape.map((q) => new Vector2(...q)), []);
  for (const [d, out] of [[0, f.out], [-0.5, f.out.clone().negate()]] as const) { kit.material = d ? WHITE : field; for (const three of cut) { const [a, b, c] = three.map((k) => f.at(shape[k][0], B + shape[k][1], d)); kit.tri(a, b, c, out); } }
  kit.material = STONE; kit.quad(f.at(-gap, B + FLOOR, 0), f.at(gap, B + FLOOR, 0), f.at(gap, B + FLOOR, -0.5), f.at(-gap, B + FLOOR, -0.5), UP);
  for (const s of [-1, 1]) {
    const p = (s > 0 ? [...arc].reverse() : arc.map(([a, y]): [number, number] => [-a, y])) as [number, number][];
    if (detail === 2) { for (let i = 0; i + 1 < p.length; i++) kit.quad(f.at(p[i][0], B + p[i][1], 0), f.at(p[i + 1][0], B + p[i + 1][1], 0), f.at(p[i + 1][0], B + p[i + 1][1], -0.5), f.at(p[i][0], B + p[i][1], -0.5), UP); continue; }
    kit.material = STONE; band(f, 0, B, p, 0.28, 0.42, -0.6);
    const [u, y] = arc[n], end = f.at(s * -1, 0, 0).sub(f.at(0, 0, 0)); kit.quad(f.at(s * u, B + FLOOR, -0.5), f.at(s * u, B + FLOOR, 0), f.at(s * u, B + y, 0), f.at(s * u, B + y, -0.5), end); kit.quad(f.at(s * u, B + y, -0.6), f.at(s * u, B + y, 0.42), f.at(s * u, B + y + 0.28, 0.42), f.at(s * u, B + y + 0.28, -0.6), end);
    // the back of the band
    for (let i = 0; i + 1 < p.length; i++) kit.quad(f.at(p[i][0], B + p[i][1], -0.6), f.at(p[i + 1][0], B + p[i + 1][1], -0.6), f.at(p[i + 1][0], B + p[i + 1][1] + 0.28, -0.6), f.at(p[i][0], B + p[i][1] + 0.28, -0.6), f.out.clone().negate());
  }
  if (detail < 2) {
    // the date; from farther off the plain mass of the arms, the eagle and Saint John, who are carved near at hand (loiosFigures.ts)
    if (detail === 0) { kit.material = 'stoneDark'; [...'1638'].forEach((c, i) => { const u0 = [-2.3, -1.92, 1.66, 2.04][i]; for (const [a, b, y0, y1] of SEGMENTS[c]) f.panel(u0 + a * 0.26, u0 + b * 0.26, B + 0.75 + y0 * 0.21, B + 0.75 + y1 * 0.21, 0.03); }); }
    else {
      const oval = (a: number, b: number, y: number, d: number) => kit.fan(Array.from({ length: 8 }, (_, i) => { const t = i / 8 * Math.PI * 2; return f.at(Math.cos(t) * a, y + Math.sin(t) * b, d); }), f.out);
      kit.material = STONE; f.block(-1.2, 1.2, B + 0.06, B + 1.75, 0, 0.08); f.block(-0.72, 0.72, B + 1.75, B + FLOOR, 0, 0.08); oval(0.68, 0.38, B + 1.25, 0.16); f.block(-1.1, -0.72, B + FLOOR, B + FLOOR + 0.84, -0.35, 0.05);
    }
    kit.material = STONE; f.block(-0.72, 0.72, B + FLOOR, B + FLOOR + 0.2, -0.75, 0.2); f.block(-0.72, 0.72, T, B + FLOOR, -0.75, -0.5);
    const back = facade(kit, f.at(0, 0, 0).x, f.at(0, 0, 0).z, -f.out.x, -f.out.z); back.panel(-0.72, 0.72, T, B + FLOOR + 0.2, 0.75); back.panel(-W - 0.4, W + 0.4, 24.05, B, 0.6);
    if (detail) { const p = f.at(0, 0, GABLE.d); figure(kit, p.x, p.z, B + FLOOR + 0.2, 3.23, detail); }
  }
  // ---- behind the attic: its walls and roof over the big roof
  const deep = 9.4, q = (u: number, d: number): P2 => { const p = f.at(u, 0, d); return [p.x, p.z]; }; // (its depth: between 7 and 12 by three cameras)
  for (const [a, b] of [[q(-W, -deep), q(-W, 0)], [q(W, 0), q(W, -deep)], [q(W, -deep), q(-W, -deep)]] as const) {
    const g = side(kit, [...a], [...b]), lane = a[0] === q(W, 0)[0];
    wall(g.f, -g.half, g.half, CORNICE - 0.1, T, lane && works ? [[2.4, 4.8, 7.2].map((t) => hole(t - g.half, 1.05, 21.25, 22.93, { rise: 0.525, frame: 0.16 }))] : [], WHITE, detail); // (three arched windows to the lane, cut by the works: none on the plate of the 1860s)
    if (detail < 2) { kit.material = STONE; g.f.block(-g.half, g.half, T - 0.32, T, 0, 0.22); course(g.f, -g.half, g.half, BAND, BAND + 0.2, 0.12, detail); }
  }
  roof(kit, [q(-W, -0.6), q(-W, -deep), q(W, -deep), q(W, -0.6)], [0.6, 0.5, 0.6, 0], T, q(0, -0.6), q(0, -deep - 0.51), 1.7, detail);
  // ---- the other three sides
  const L = side(kit, [...NW], [...BW]), E = side(kit, [...SE], [...NE]), S = side(kit, [...BW], [...SE]);
  laneWall(L.f, L.half, 0, Math.min(footOf(ground, NW, BW), foot), CORNICE, detail, year, ground);
  if (detail < 2) { // the front's dress turned round the corner for one bay
    for (const [a, b] of [[Math.max(foot, land(L.f, -L.half + 0.5) - 0.5), S1 - 0.35], [S1, S2 - 0.35], [S2, 18.1]] as const) pier(L.f, -L.half + 0.5, 0.9, a, b, detail);
    lap(L.f, -L.half + 0.1, -L.half + 4.1); kit.material = STONE; L.f.block(-L.half + 4.55, L.half, 19.2, CORNICE, 0, 0.3);
    pediment(L.f, -L.half + 2.3, 1, 17.02, 0.56, false, detail); L.f.block(-L.half + 1.35, -L.half + 3.25, 10.55, 10.7, 0, 0.3);
  }
  if (works) chimney(L.f, 10.55 - L.half, detail);
  for (const [g, a, b] of [[E, SE, NE], [S, BW, SE]] as const) { wall(g.f, -g.half, g.half, footOf(ground, a, b), CORNICE, [], WHITE, detail); if (detail < 2) { kit.material = STONE; g.f.block(-g.half, g.half, 19.2, CORNICE, 0, 0.3); } }
  if (detail < 2) for (const [a, b] of [[S1 - 0.35, S1], [S2 - 0.35, S2], [18.1, 19.2]] as const) { kit.material = STONE; E.f.block(E.half - 0.95, E.half, a, b, 0, 0.16); }
  if (works) leanTo(kit, f, W, deep, detail); else roof(kit, [NE, NW, BW, SE], [0.05, 0.4, 0.4, 0.4], CORNICE, q(-9.2, -5.6), q(9.2, -5.6), 1.2, detail); // (before them nothing of it shows over the cornice: alta-53, sky between the balls)
}

// ---- the wall on the Rua dos Lóios -----------------------------------------------------------------------------------------------------------------------
/** Its windows, by metres from the corner of the Largo: regular after the works; before them the first bay, one small window the plate of the 1860s shows, and a few more after Vilas Boas's guess for 1678. */
export const LANE = [2.3, 7.4, 13.9, 18.6, 23.3, 28, 33.6, 38.3, 43, 47.7, 52.4, 57.1, 61.2] as const;
function laneWall(f: Facade, half: number, from: number, foot: number, top: number, detail: Detail, year: number, ground: (x: number, z: number) => number, up = 0) {
  const land = (u: number) => { const p = f.at(u, 0, 0.3); return ground(p.x, p.z); }, works = year >= WORKS, tall = top + up > 15, own = LANE.map((s, i) => ({ u: s - from - half, i })).filter(({ u }) => Math.abs(u) < half - 0.4), rows: Hole[][] = [[], [], [], []];
  for (const { u, i } of own) {
    if (works || i === 0) { rows[0].push(hole(u, 1.15, 3.55 - up, 6.1 - up)); rows[1].push(hole(u, 1.2, S1 + 0.15 - up, 10.05 - up, { rail: i === 0 })); if (i === 0) rows[2].push(hole(u, 1.25, 11.6 - up, 12.45 - up, works ? { as: 'blind' } : {})); if (tall) rows[3].push(hole(u, 1.2, S2 + 0.15 - up, 16.1 - up, { rail: i === 0 })); }
    else if (i % 2) { if (tall) rows[3].push(hole(u, 0.95, 13.85 - up, 14.95 - up, { plain: true })); rows[1].push(hole(u, 0.75, 8.3 - up, 9.5 - up, { plain: true })); }
  }
  // (the lane climbs seven metres: what would lie in the ground is left out, and a sill close over it is raised)
  const clear = rows.map((r) => r.flatMap((h) => { const y0 = Math.max(h.y0, land(h.u) + 0.35); return h.spring + h.rise - y0 > 0.9 ? [{ ...h, y0 }] : []; }));
  wall(f, -half, half, foot, top, clear, WHITE, detail);
  for (const s of tall ? [S1, S2] : [S1]) course(f, -half, half, s - 0.35 - up, s - up, 0.14, detail);
}

function wing(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail, year: number) {
  const { BW, IN, WE, WW } = PLAN, top = 19.4, L = side(kit, [...BW], [...WW]), E = side(kit, [...WE], [...IN]), S = side(kit, [...WW], [...WE]);
  laneWall(L.f, L.half, 11.45, footOf(ground, BW, WW), top, detail, year, ground);
  for (const [g, a, b] of [[E, WE, IN], [S, WW, WE]] as const) wall(g.f, -g.half, g.half, footOf(ground, a, b), top, [], WHITE, detail);
  if (detail < 2) for (const g of [L, E, S]) { kit.material = STONE; g.f.block(-g.half, g.half, top - 0.3, top, 0, 0.26); }
  roof(kit, [BW, WW, WE, IN], [0.45, 0.45, 0.45, 0], top, [-4.6, -50], [-6.4, -39.6], 2.9, detail);
}

// ---- the cloister and the Rua Larga (floor 104.3) --------------------------------------------------------------------------------------------------------
const TOP = 9.9, UPPER = 5.2, UP2 = LOW - HOME.floor; // (UP2: the lower floor seen from this one)
function cloister(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail, year: number) {
  const works = year >= WORKS, { WW, SW } = PLAN, [x0, z0, x1, z1] = COURT, L = side(kit, [...WW], [...SW]);
  laneWall(L.f, L.half, 30.05, footOf(ground, WW, SW), TOP, detail, year, ground, -UP2);
  if (detail < 2) { kit.material = STONE; L.f.block(-L.half, L.half, TOP - 0.3, TOP, 0, 0.28); for (const [a, b] of [[footOf(ground, SW, SW), UPPER - 0.35], [UPPER, TOP - 0.3]] as const) L.f.block(L.half - 1.1, L.half + (detail ? 0 : 0.12), a, b, 0, 0.12); }
  // outer walls to the yards: no source, plain
  const outer: [P2, P2][] = [[[16.8, -7.9], [16.8, -27.6]], [[16.8, -27.6], [7, -27.6]], [[7, -27.6], [7, -33.5]], [[7, -33.5], [-0.28, -33.5]]];
  for (const [a, b] of outer) { const g = side(kit, [...a], [...b]); wall(g.f, -g.half, g.half, footOf(ground, a, b), TOP, [], WHITE, detail); if (detail < 2) { kit.material = STONE; g.f.block(-g.half, g.half, TOP - 0.25, TOP, 0, 0.24); } }
  // ---- the court: three arches a side on Doric columns, over them a floor of windows with iron balconies
  const faces = courtFaces(kit, COURT), low = (i: number) => i === 2 && !works;
  faces.forEach(({ f, half }, i) => {
    const step = half * 2 / 3, us = [-step, 0, step], w = step - 1.55, arches = us.map((u): Hole => ({ u, half: w / 2, y0: 0, spring: 3.3, rise: Math.min(w / 2, 1.42) })), top = low(i) ? 5 : TOP;
    if (detail === 0) { kit.material = WHITE; f.wall(-half, half, 0, 4.9, arches, 8, { depth: 0.8, reveal: STONE }); }
    else { kit.material = WHITE; f.panel(-half, half, 0, 4.9, 0); kit.material = 'stoneDark'; for (const q of arches) if (detail === 1) f.fill(q, 0.04, 6); else f.panel(q.u - q.half, q.u + q.half, 0, 4.2, 0.05); }
    if (low(i)) { kit.material = WHITE; f.panel(-half, half, 4.9, top, 0); }
    else { wall(f, -half, half, 4.9, top, [us.map((u) => hole(u, 1.3, UPPER + 0.25, 8.3, { rail: true }))], WHITE, detail); if (detail < 2) { kit.material = STONE; f.block(-half, half, TOP - 0.2, TOP, 0, 0.2); } }
    if (detail === 2) return;
    kit.material = STONE; for (const k of [0, 1, 2, 3]) f.panel(Math.max(-half, -half + k * step - 0.775), Math.min(half, -half + k * step + 0.775), 0, 3.3, 0.03);
    if (detail === 0) for (const q of arches) for (let k = 0; k < 8; k++) { const p = (i: number, r: number) => { const t = Math.PI * i / 8; return f.at(q.u - Math.cos(t) * (q.half + r), q.spring + Math.sin(t) * (q.rise + r), 0.03); }; kit.quad(p(k, 0), p(k + 1, 0), p(k + 1, 0.22), p(k, 0.22), f.out); }
    for (const k of [0, 1, 2, 3]) {
      const u = -half + k * step, edge = k % 3 === 0, us2 = edge ? [u + (k ? -0.42 : 0.42)] : [u - 0.36, u + 0.36];
      for (const v of us2) {
        const p = f.at(v, 0, 0.02), n = detail === 0 ? 10 : 5; kit.material = STONE;
        turned(kit, p.x, p.z, detail === 0 ? [[0.42, 0.18], [0.42, 0.3], [0.33, 0.42], [0.31, 1.3], [0.27, 2.86], [0.31, 2.92], [0.27, 2.98], [0.38, 3.16]] : [[0.32, 0.1], [0.27, 3.16]], n);
        if (detail === 0) { f.block(v - 0.44, v + 0.44, 0, 0.18, 0, 0.46); f.block(v - 0.42, v + 0.42, 3.16, 3.34, 0, 0.44); }
      }
    }
  });
  const y = 0.05, [a0, b0, a1, b1] = WALK, ring = [[a0, b0, a1, z0], [a0, z1, a1, b1], [a0, z0, x0, z1], [x1, z0, a1, z1]] as const;
  kit.material = 'paving'; const flat = (r: readonly number[], h: number, up: V3) => kit.quad(v3(r[0], h, r[1]), v3(r[2], h, r[1]), v3(r[2], h, r[3]), v3(r[0], h, r[3]), up);
  flat([x0, z0, x1, z1], y, UP);
  if (detail === 0) {
    // the walks: flags, a plain wall behind, the vaults by their crowns only
    for (const r of ring) { kit.material = 'paving'; flat(r, y, UP); kit.material = WHITE; flat(r, 4.86, DOWN); }
    courtFaces(kit, WALK).forEach(({ f, half }, i) => { kit.material = WHITE; f.panel(-half, half, 0, 4.9, 0); if (i === 2) { const u = -((works ? -4.97 : 9.87) - (a0 + a1) / 2); kit.material = STONE; f.panel(u - 1.15, u + 1.15, y, 3.2, 0.04); kit.material = 'door'; f.panel(u - 0.95, u + 0.95, y, 3, 0.08); } });
    // the inner side of the arcade
    faces.forEach(({ f, half }) => { const g = facade(kit, f.at(0, 0, -0.8).x, f.at(0, 0, -0.8).z, -f.out.x, -f.out.z), step = half * 2 / 3, w = step - 1.55; kit.material = STONE; g.wall(-half - 0.8, half + 0.8, 0, 4.86, [-step, 0, step].map((u) => ({ u, half: w / 2, y0: 0, spring: 3.3, rise: Math.min(w / 2, 1.42) })), 8); });
  }
  // the well: a round kerb under a cone of steps, an iron hoop
  if (detail < 2) { const x = 1.1, z = -17.4; kit.material = STONE; turned(kit, x, z, detail === 0 ? [[1.45, y], [1.45, 0.2], [1.2, 0.2], [1.2, 0.85], [1.34, 0.9], [1.34, 1.02], ...Array.from({ length: 8 }, (_, i): [number, number][] => [[1.22 - i * 0.145, 1.02 + i * 0.17], [1.22 - i * 0.145, 1.19 + i * 0.17]]).flat(), [0.12, 2.38], [0.16, 2.55], [0, 2.75]] : [[1.3, y], [1.3, 1], [0, 2.7]], detail === 0 ? 16 : 6); }
  // ---- the ranges' roofs
  const w = (z: number): P2 => [lane(z), z];
  if (works) roof(kit, [w(-5), w(-33.5), [x0, -33.5], [x0, -5]], [0.45, 0, 0.35, 0], TOP, [-10.9, -5], [-9.6, -33.5], 2.2, detail);
  else { roof(kit, [w(0), w(-10.9), [-9.96, -10.9], [-9.96, 0]], [0.45, 0, 0.35, 0.45], TOP, [-12.9, -3.2], [-12.7, -10.9], 1.6, detail); roof(kit, [w(-10.9), w(-33.5), [x0, -33.5], [x0, -10.9]], [0.45, 0, 0.35, 0], TOP, [-10.9, -10.9], [-9.6, -33.5], 2.2, detail); }
  roof(kit, [[-9.8, -33.5], [7, -33.5], [7, z0], [-9.8, z0]], [0, 0.1, 0.35, 0], TOP, [-9.8, -28.7], [7.1, -28.7], 2.1, detail);
  roof(kit, [[16.8, works ? -5 : -7.9], [16.8, -27.6], [x1, -27.6], [x1, works ? -5 : -7.9]], [0.4, 0.4, 0.35, works ? 0 : 0.4], TOP, [12.7, works ? -5 : -11.8], [12.7, -23.8], 2, detail);
  roof(kit, [[7, -27.6], [12.7, -27.6], [12.7, z0], [7, z0]], [0.4, 0, 0.35, 0], TOP, [7, -25.75], [12.7, -25.75], 0.9, detail);
  // before the works: the wall of the east range over the low part, and the inner side of the west range by the street
  if (!works) { const a = side(kit, [x1, -7.9], [16.8, -7.9]), b = side(kit, [-9.96, 0], [-9.96, -10.9]); for (const g of [a, b]) { wall(g.f, -g.half, g.half, 4, TOP, [], WHITE, detail); if (detail < 2) { kit.material = STONE; g.f.block(-g.half, g.half, TOP - 0.25, TOP, 0, 0.24); } } const s = side(kit, [-9.96, -10.9], [x0, -10.9]); wall(s.f, -s.half, s.half, 4, TOP, [], WHITE, detail); const e = side(kit, [x1, -10.9], [x1, -7.9]); wall(e.f, -e.half, e.half, 4, TOP, [], WHITE, detail); }
}

/** Middles of the bays of 1934 on the Rua Larga; small arms over the third door, as Vilas Boas draws them. (The gate with a broken curved pediment is not of this house: he gives it, p. 43, to São Boaventura across the lane.) */
export const STREET = Array.from({ length: 11 }, (_, i) => -14.3 + i * 4.665), ARMS = STREET[2];
/** The openings of the low part, drawing of 1864: [middle, width, sill, head]; a sill of 0 is a door. */
export const LOW_PART = [[-4.15, 1.15, 1.4, 3.6], [0.85, 1.15, 1.4, 3.6], [4.1, 0.95, 0, 2.3], [9.87, 1.9, 0, 3.2], [17.7, 1.15, 1.4, 3.6], [23.5, 1.9, 0, 3.2], [29.35, 1.15, 1.4, 3.6]] as const;
function street(kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail, year: number) {
  const works = year >= WORKS, f = facade(kit, 0, 0, 0, 1), W = -16.8, E = 33.2, foot = footOf(ground, [W, 0.3], [E, 0.3]), top = works ? TOP : 5, start = works ? W : -9.96;
  const on = (u: number) => ground(u, 0.3) + 0.02, east = side(kit, [E, 0], [E, -7.9]), back = side(kit, [E, -7.9], [16.8, -7.9]);
  if (works) {
    const doors = STREET.slice(0, 9).map((u) => hole(u, 1.25, on(u), 4, { as: 'door' })), wide = [27.8, 31.7].map((u) => hole(u, 2.1, on(u), 4, { as: 'door' }));
    wall(f, W, E, foot, UPPER - 0.35, [[...doors, ...wide]], WHITE, detail);
    wall(f, W, E, UPPER - 0.35, TOP, [STREET.map((u) => hole(u, 1.15, UPPER + 0.15, 7.9, { rail: true }))], WHITE, detail);
    course(f, W - 0.12, E, UPPER - 0.35, UPPER, 0.14, detail); course(f, W, E, TOP - 0.3, TOP, 0.28, detail);
    if (detail < 2) for (const [a, b] of [[foot, UPPER - 0.35], [UPPER, TOP - 0.3]] as const) { kit.material = STONE; f.block(W - 0.12, W + 1.15, a, b, 0, 0.12); f.block(E - 0.6, E, a, b, 0, 0.12); }
    if (detail === 0) { kit.material = STONE; kit.fan([[0, 4.24], [0.2, 4.4], [0.24, 4.78], [-0.24, 4.78], [-0.2, 4.4]].map(([u, y]) => f.at(ARMS + u, y, 0.07)), f.out); f.block(ARMS - 0.16, ARMS + 0.16, 4.5, 4.7, 0, 0.12); }
    roof(kit, [[W, 0], [16.8, 0], [16.8, -10.9], [lane(-10.9), -10.9]], [0.45, 0, 0.35, 0.45], TOP, [-12.4, -3.95], [16.8, -3.95], 2.2, detail);
    roof(kit, [[16.8, 0], [E, 0], [E, -7.9], [16.8, -7.9]], [0.45, 0.05, 0.4, 0], TOP, [16.8, -3.95], [E + 0.05, -3.95], 2.2, detail);
  } else {
    // the west range comes to the street with two storeys (the drawing shows a taller wall there; its one window after Vilas Boas's guess for 1678)
    const g = facade(kit, (W - 9.96) / 2, 0, 0, 1), h = (-9.96 - W) / 2;
    wall(g, -h, h, foot, TOP, [[hole(-0.4, 1, UPPER + 0.4, 7.4)]], WHITE, detail); course(g, -h - 0.12, h, UPPER - 0.35, UPPER, 0.14, detail); course(g, -h, h, TOP - 0.3, TOP, 0.28, detail);
    if (detail < 2) { kit.material = STONE; for (const [a, b] of [[foot, UPPER - 0.35], [UPPER, TOP - 0.3]] as const) g.block(-h - 0.12, -h + 1.15, a, b, 0, 0.12); }
    // the low part, as drawn in 1864
    wall(f, start, E, foot, 5, [LOW_PART.map(([u, wide, sill, head]) => hole(u, wide, sill ? sill : on(u), head, sill ? {} : { as: 'door' }))], WHITE, detail);
    course(f, start, E, 4.8, 5, 0.22, detail);
    if (detail < 2) { kit.material = STONE; f.block(E - 0.85, E, foot, 4.8, 0, 0.1); let u0 = start; for (const [u, wide, sill] of LOW_PART) if (!sill) { f.block(u0, u - wide / 2 - 0.17, 0.88, 1, 0, 0.05); u0 = u + wide / 2 + 0.17; } f.block(u0, E - 0.85, 0.88, 1, 0, 0.05); }
    roof(kit, [[start, 0], [16.8, 0], [16.8, -10.9], [start, -10.9]], [0.4, 0, 0.35, 0], 5, [start, -3.95], [16.8, -3.95], 1.8, detail);
    roof(kit, [[16.8, 0], [E, 0], [E, -7.9], [16.8, -7.9]], [0.4, 0.05, 0.4, 0], 5, [16.8, -3.95], [E + 0.05, -3.95], 1.8, detail);
  }
  for (const [g, a, b] of [[east, [E, 0], [E, -7.9]], [back, [E, -7.9], [16.8, -7.9]]] as const) { wall(g.f, -g.half, g.half, footOf(ground, a, b), top, [], WHITE, detail); if (detail < 2) { kit.material = STONE; g.f.block(-g.half, g.half, top - 0.25, top, 0, g === east ? 0.04 : 0.24); } }
}

const PARTS = { feira, wing, cloister, street };
/** From the frame of HOME into that of the row with the front to the Largo. */
export const inFeira = (it: Parameters<Builder>[1]) => frameOf(it.at, it.turn, it.floor ?? LOW).invert().multiply(frameOf(HOME.at, HOME.turn, LOW));
export const loios: Builder = (kit, it, ground, detail, year) => {
  const part = String(it.look?.part ?? 'cloister') as keyof typeof PARTS, base = part === 'feira' || part === 'wing' ? LOW : HOME.floor, floor = it.floor ?? base;
  const m = frameOf(it.at, it.turn, floor).invert().multiply(frameOf(HOME.at, HOME.turn, base)), p = v3(0, 0, 0);
  PARTS[part](new Turned(kit, m), (x, z) => { p.set(x, 0, z).applyMatrix4(m); return ground(p.x, p.z) + floor - base; }, detail, year);
};
export const LOIOS_KINDS: Record<string, Builder> = { loios };
