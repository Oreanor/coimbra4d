import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { archHole, pierced, reveal } from './archOpenings.ts';
import { down } from './almeida562.ts';
import { dress, type Front } from './castro479.ts';
import { w } from './flores483.ts';

// Avenida Dom Sesnando Davides, 2026: the two white houses finished after 2022, with one covered walk under both (ticket 1248).
// Off a passer-by's panorama of November 2026 and the Street View of June 2026 from Rua da Sofia; the line of the walls is that of setBack1162.ts.
// See dossiers/today/avenida-dom-sesnando-davides/1248.md. Heights are over the sea, metres along a wall from its left end.
const LEFT = 1428392621, RIGHT = 1498537208;
export const sesnando1248Seeds = [LEFT, RIGHT];
const WHITE = 'limeAsh', PIPE = 'slateDark', CEIL = 24.2, FLOOR2 = 24.35, WALK = [19.8, 20.32, 20.86] as const, PIER = .5, DEEP = 2.3, DOWN = new Vector3(0, -1, 0), UP = new Vector3(0, 1, 0);
const base: Readonly<Record<number, number>> = { [LEFT]: 20, [RIGHT]: 20.4 };

/** An opening with its sill and head over the sea, in the storey that begins at `from`. */
const light = (u: number, half: number, y0: number, y1: number, from: number, more: Partial<Hole> = {}): Hole => ({ ...w(u, half, y0 - from, y1 - from, { grid: [1, 1], frame: PIPE }), ...more });
const deep = (a: number, b: number, y0: number, y1: number, from: number): Hole => ({ u: (a + b) / 2, half: (b - a) / 2, y0: y0 - from, y1: y1 - from, pane: 'loggia', own: true, walk: 'limeTan', colour: WHITE });
/** The way into the covered walk: the front has no wall here, what stands in it is drawn apart. */
const open = (a: number, b: number, y1: number, from: number): Hole => ({ u: (a + b) / 2, half: (b - a) / 2, y0: 0, y1: y1 - from, pane: 'dark', own: true, through: true });

const faceOf = (kit: MeshKit, ring: NonNullable<House['outline']>, k: number): { f: Facade; l: number } => {
  const a = ring[k], b = ring[(k + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [0, 1].map(j => ring.reduce((s, p) => s + p[j], 0) / ring.length);
  let n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; if ((c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
  return { f: facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, n[0], n[1]), l };
};
/** The walk itself from `a` to `b`: paving, ceiling and the wall behind, as far back as `DEEP`. */
function walk(f: Facade, l: number, a: number, b: number, [y0, y1]: readonly [number, number]) {
  const { kit } = f, at = (u: number, y: number, d: number) => f.at(u - l / 2, y, -d), y = (u: number) => y0 + (y1 - y0) * u / l, n = f.out;
  kit.material = 'limeTan'; kit.quad(at(a, y(a), 0), at(b, y(b), 0), at(b, y(b), DEEP), at(a, y(a), DEEP), UP);
  kit.quad(at(a, y(a) - .4, .004), at(b, y(b) - .4, .004), at(b, y(b), .004), at(a, y(a), .004), n);
  kit.material = WHITE; kit.quad(at(a, CEIL, 0), at(b, CEIL, 0), at(b, CEIL, DEEP), at(a, CEIL, DEEP), DOWN);
  kit.quad(at(a, y(a) - .3, DEEP), at(b, y(b) - .3, DEEP), at(b, CEIL, DEEP), at(a, CEIL, DEEP), n);
  return { at, y };
}
/** A side of the walk, from so far back to so far, looking along the front. */
const end = (f: Facade, l: number, u: number, d0: number, d1: number, y0: number, y1: number, way: number) => {
  const at = (y: number, d: number) => f.at(u - l / 2, y, -d), side = f.at(way, 0, 0).sub(f.at(0, 0, 0)); f.kit.quad(at(y0, d0), at(y0, d1), at(y1, d1), at(y1, d0), side); };
/** The back of the piers and of what hangs between them. */
const inside = (f: Facade, l: number, a: number, b: number, y0: number, y1: number) => { const at = (u: number, y: number) => f.at(u - l / 2, y, -PIER); f.kit.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1), f.out.clone().negate()); };
/** A square pier with its foot clad in sandy stone. */
const pier = (f: Facade, l: number, a: number, b: number, y: number, detail: number) => {
  for (const [lo, hi, by, of] of [[y - .5, CEIL, 0, WHITE], ...(detail < 2 ? [[y - .5, y + 1, .02, 'limeSand'] as const] : [])] as const) { f.kit.material = of;
    f.block(a - by - l / 2, b + by - l / 2, lo, hi, -PIER - by, by || -.004); inside(f, l, a - by, b + by, lo, hi); } };
const pipe = (f: Facade, l: number, u: number, y0: number, y1: number) => { f.kit.material = PIPE; f.block(u - .05 - l / 2, u + .05 - l / 2, y0, y1, 0, .11); };

// ---- 2666: three storeys, closed at the gable but for one window and the end of the walk ------------------------------------------------------
const TWO = 27.2, WAYS = [[1.1, 5.8], [6.9, 12.2]] as const, GATE = [7.09, 8.47, 23.2] as const;
const left: Front = {
  parts: 'front',
  floors: [FLOOR2 - base[LEFT], TWO - FLOOR2, 29.82 - TWO],
  rows: {
    0: [[open(1.1, 12.2, CEIL, base[LEFT])],
      [light(2.54, .42, 24.45, 25.75, FLOOR2), light(5.16, .63, 24.45, 25.8, FLOOR2), light(8.75, .39, 24.5, 25.8, FLOOR2)],
      [.84, 2.54, 5.9, 8.17, 10.34, 12.02].map(u => light(u, .33, 27.87, 28.94, TWO))],
    1: [[open(PIER, DEEP - .04, CEIL, base[LEFT])], [], []], 2: [[], [light(3, .4, 24.5, 25.8, FLOOR2), light(9, .4, 24.5, 25.8, FLOOR2)], [light(3, .33, 27.87, 28.94, TWO), light(9, .33, 27.87, 28.94, TWO)]],
    3: [[open(GATE[0], GATE[1], GATE[2], base[LEFT])], [], [light(3.92, .46, 27.85, 28.95, TWO)]],
  },
  look: { wall: WHITE, band: 'limeGrey', wide: .05, frame: PIPE, lowerStoreys: 0 },
  draw: ({ kit, side, detail }) => {
    const ring = [0, 1, 2, 3].map(k => side(k).point(0)), { f, l } = faceOf(kit, ring, 0), g = faceOf(kit, ring, 3);
    const { at, y } = walk(f, l, .3, l, [WALK[0], WALK[1]]);
    for (const [a, b] of [[.3, WAYS[0][0]], [WAYS[0][1], WAYS[1][0]], [WAYS[1][1], l]]) pier(f, l, a, b, y((a + b) / 2), detail);
    // the end of the walk in the gable
    const hole: Plan = archHole('flat', (GATE[1] - GATE[0]) / 2, GATE[2] - WALK[0], WALK[0], WALK[0] - .3, 1, (GATE[0] + GATE[1]) / 2 - g.l / 2);
    kit.material = WHITE; reveal(g.f, hole, 0, -.3);
    const near = g.l - GATE[1], far = g.l - GATE[0];
    end(f, l, .3, 0, near, WALK[0] - .3, CEIL, 1); end(f, l, .3, far, DEEP, WALK[0] - .3, CEIL, 1); end(f, l, .3, near, far, GATE[2], CEIL, 1);
    kit.material = 'limeTan'; kit.quad(at(0, WALK[0], near), at(.3, WALK[0], near), at(.3, WALK[0], far), at(0, WALK[0], far), UP);
    // glass behind the walk, seen over the roof of the bus
    for (const [a, b] of [[1.2, 4.4], [4.9, 8.1], [8.6, 11.8]]) { kit.material = PIPE; f.block(a - l / 2, b - l / 2, y(a) + .1, 23.3, -DEEP, -DEEP + .03); kit.material = 'glass'; f.panel(a + .07 - l / 2, (a + b) / 2 - .03 - l / 2, y(a) + .17, 23.23, -DEEP + .035); f.panel((a + b) / 2 + .03 - l / 2, b - .07 - l / 2, y(a) + .17, 23.23, -DEEP + .035); }
    if (detail < 2) pipe(f, l, .3, FLOOR2, 29.8);
  },
};

// ---- 1987: a narrow strip of single windows, then two loggias over a row of lights and four arches ---------------------------------------------
/** How long the wall between the two houses is. */
const DEPTH = Math.hypot(-345.3 + 351.5, -252.3 + 259.7);
const LEVELS = [FLOOR2, 27.3, 30.05], LOGGIA = [5.5, 14.8] as const, AXES = [6.15, 8.05, 9.95, 11.85, 13.75];
const ARCHES = [[5.95, 1.2], [9.3, .98], [11.65, .98], [14, .98]] as const, WAY = [.5, 2.5] as const;
const right: Front = {
  floors: [LEVELS[0] - base[RIGHT], LEVELS[1] - LEVELS[0], LEVELS[2] - LEVELS[1], 32.54 - LEVELS[2]],
  rows: {
    0: [[open(WAY[0], 15.1, CEIL, base[RIGHT])],
      [light(2.37, .43, 24.6, 25.9, LEVELS[0]), ...AXES.map(u => light(u, .55, 24.92, 26.4, LEVELS[0]))],
      [light(2.37, .43, 27.93, 29, LEVELS[1]), deep(...LOGGIA, 27.6, 29.6, LEVELS[1])],
      [light(2.37, .43, 30.8, 31.85, LEVELS[2]), deep(...LOGGIA, 30.95, 32.3, LEVELS[2])]],
    1: [[], [], [], []], 2: [[], ...LEVELS.map(y => [3, 7, 11].map(u => light(u, .43, y + .6, y + 1.75, y)))], 3: [[open(DEPTH - DEEP + .04, DEPTH - PIER, CEIL, base[RIGHT])], [], [], []],
  },
  look: { wall: WHITE, band: 'limeGrey', wide: .05, frame: PIPE, loggiaOpen: true, lowerStoreys: 0 },
  draw: ({ kit, side, detail }) => {
    const ring = [0, 1, 2, 3].map(k => side(k).point(0)), { f, l } = faceOf(kit, ring, 0), n = detail ? 8 : 16;
    const { y } = walk(f, l, -.12, 15.1, [WALK[1], WALK[2]]);
    kit.material = WHITE; end(f, l, 15.1, 0, DEEP, WALK[2] - .4, CEIL, -1);
    pier(f, l, 0, WAY[0], y(.2), detail);
    // the arcade: a wall half a metre thick with four round arches cut through it
    const cuts = ARCHES.map(([u], i) => i ? (ARCHES[i - 1][0] + ARCHES[i - 1][1] + u - ARCHES[i][1]) / 2 : WAY[1]), foot = y(2) - .5;
    kit.material = WHITE; for (const [i, [u, half]] of ARCHES.entries()) { const a = cuts[i], b = cuts[i + 1] ?? 15.1, hole = archHole('round', half, CEIL - .02 - foot, foot, foot, n, u - l / 2);
      pierced(f, a - l / 2, b - l / 2, CEIL, CEIL, hole, 0); reveal(f, hole, 0, -PIER);
      const back = facade(kit, f.at(0, 0, -PIER).x, f.at(0, 0, -PIER).z, -f.out.x, -f.out.z); pierced(back, l / 2 - b, l / 2 - a, CEIL, CEIL, archHole('round', half, CEIL - .02 - foot, foot, foot, n, l / 2 - u), 0); }
    end(f, l, WAY[1], 0, PIER, foot, CEIL, -1);
    if (detail < 2) { const edges = [WAY[1], ...ARCHES.flatMap(([u, half]) => [u - half, u + half]), 15.1]; kit.material = 'limeSand';
      for (let i = 0; i < edges.length; i += 2) { const [a, b] = [edges[i], edges[i + 1]], by = .02, p = a - by, q = i + 2 < edges.length ? b + by : b, top = y((a + b) / 2) + 1; f.block(p - l / 2, q - l / 2, foot, top, -PIER - by, by); inside(f, l, p, q, foot, top); } }
    // the loggias: four thin columns with a rail below, an open sill above
    for (const u of AXES.slice(1)) { kit.material = WHITE; f.block(u - .95 - .13 - l / 2, u - .95 + .13 - l / 2, 27.6, 29.6, -.3, .01); if (detail < 2) { const at = (x: number, v: number) => f.at(x - l / 2, v, -.3); kit.quad(at(u - 1.08, 27.6), at(u - .82, 27.6), at(u - .82, 29.6), at(u - 1.08, 29.6), f.out.clone().negate()); } }
    if (detail < 2) { kit.material = 'limeGrey'; f.block(LOGGIA[0] - l / 2, LOGGIA[1] - l / 2, 28.48, 28.54, -.18, -.13); if (!detail) for (let u = LOGGIA[0] + .1; u < LOGGIA[1]; u += .13) f.block(u - .012 - l / 2, u + .012 - l / 2, 27.62, 28.48, -.165, -.14);
      pipe(f, l, .12, y(0), 29.9); pipe(f, l, l - .15, y(l), 32.5); }
  },
};

const fronts: Readonly<Record<number, Front>> = { [LEFT]: left, [RIGHT]: right };
/** The ground floor begins at the walk, a little under the storey of the plan. The walk runs on through the wall between the two, and the gable stands free. */
export const sesnando1248House = (h: House): House => base[h.seed] ? { ...h, ...down(h, base[h.seed]), floors: fronts[h.seed].floors.length, joined: [false, false], open: h.seed === LEFT ? [2, 3] : h.open } : h;
export const sesnando1248 = (h: House, look: Look): Look => fronts[h.seed] ? { ...dress(h, look, fronts[h.seed]), seam: undefined, parapet: undefined } : look;
