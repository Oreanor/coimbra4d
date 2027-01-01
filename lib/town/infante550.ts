import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../src/world3d/landmarks/parts.ts';
import type { House, P } from './city.ts';
import type { Hole } from './houses.ts';
import type { Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { surveyed, withFloor } from './montarroio506.ts';

// Rua Infante Dom Henrique, 2026: eleven houses on both sides of the street and two sheds in the yards behind.
// Fronts off the Street View of June and September 2026, storeys tied to the laser of 2024, roofs in scripts/town/infante550.mjs.
// The tower nº 166 keeps its earlier reviewed record. See dossiers/today/rua-infante-dom-henrique/README.md for what is seen and what is supposed.
// Metres along a wall from its left end as seen from outside. Openings are written by their height over the sea and sorted into storeys.

type Side = ReturnType<Parameters<NonNullable<Front['draw']>>[0]['side']>;
const none: Hole[] = [];
const times = <T>(n: number, row: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => row(i));
const pane = (u: number, half: number, y0: number, y1: number, across = 2, up = 1): Hole => w(u, half, y0, y1, { grid: [across, up] });
const shop = (u: number, half: number, y0: number, y1: number): Hole => w(u, half, y0, y1, { pane: 'shop' });
const leaf = (u: number, half: number, y0: number, y1: number, colour: string, glazed = false): Hole => ({ ...d(u, half, y1, glazed ? { glazed: true, colour } : { blind: true, colour }), y0 });
const blind = (u: number, half: number, y0: number, y1: number, down: number): Hole => roll(u, half, y0, y1, down);

/** Openings by absolute height, each put into the storey it stands in. */
const wall = (base: number, floors: number[], holes: Hole[]): Hole[][] => {
  const from = floors.map((_, i) => base + floors.slice(0, i).reduce((a, b) => a + b, 0)), rows = floors.map(() => [] as Hole[]);
  for (const o of holes) { let i = from.length - 1; while (i > 0 && o.y0 < from[i] - .02) i--; rows[i].push({ ...o, y0: +(o.y0 - from[i]).toFixed(2), y1: +(o.y1 - from[i]).toFixed(2) }); }
  // The houses read a row from left to right and pass over whatever stands behind the last opening.
  return rows.map(row => row.sort((a, b) => a.u - b.u));
};
/** Lights of a wall nobody has seen, on the upper storeys only. */
const back = (floors: number[], l: number, n: number): Hole[][] => floors.map((_, i) => i ? times(n, k => pane(l * (k + .5) / n, .5, .95, 2.05)) : none);
const nothing = (floors: number[]) => floors.map(() => none);

/** A coat of another colour round the openings of a stretch of wall. */
export const coat = (kit: MeshKit, f: Side, colour: string, a: number, b: number, lo: number, hi: number, holes: readonly Hole[], out = .03) => {
  kit.material = colour;
  const cuts = [a, b, ...holes.flatMap(o => [o.u - o.half, o.u + o.half])].filter(u => u >= a && u <= b).sort((x, y) => x - y);
  for (let i = 1; i < cuts.length; i++) {
    const [u0, u1] = [cuts[i - 1], cuts[i]], mid = (u0 + u1) / 2; if (u1 - u0 < .01) continue;
    let y = lo;
    for (const o of holes.filter(h => Math.abs(h.u - mid) < h.half).sort((p, q) => p.y0 - q.y0)) { if (o.y0 > y) f.block(u0, u1, y, Math.min(hi, o.y0), 0, out); y = Math.max(y, o.y1); }
    if (y < hi) f.block(u0, u1, y, hi, 0, out);
  }
};
const slab = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number, material: string) => { kit.material = material; f.block(a, b, y - .18, y, 0, out); };
/** A balcony behind upright bars, closed at both ends. */
export const railed = (kit: MeshKit, f: Side, a: number, b: number, y: number, out: number, detail: number, bars = 'iron', floor = 'limeAsh', high = .95) => {
  slab(kit, f, a, b, y, out, floor); kit.material = bars;
  f.slab(a, b, y + high - .05, y + high, out - .08, out - .02);
  for (const u of [a, b - .04]) f.block(u, u + .04, y + high - .05, y + high, 0, out - .05);
  const step = detail ? 1.1 : .15, n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i <= n; i++) { const u = a + .02 + (b - a - .04) * i / n; f.slab(u - .012, u + .012, y, y + high - .05, out - .065, out - .035); }
  if (!detail) for (let v = .15; v < out - .1; v += .15) for (const u of [a + .01, b - .03]) f.block(u, u + .02, y, y + high - .05, v, v + .02);
};
export const wider = (holes: readonly Hole[], by: number): Hole[] => holes.map(o => ({ ...o, half: o.half + by, y0: o.y0 - by, y1: o.y1 + by }));
/** A frame with its lights, set over the plain pane of an opening: the case in one colour, the sashes in another, a light over them from `head` up. */
export const lights = (kit: MeshKit, f: Side, o: Hole, n: number, frame: string, sash: string, head?: number) => {
  const [a, b] = [o.u - o.half, o.u + o.half], top = head ?? o.y1 - .05;
  kit.material = 'glass'; f.panel(a, b, o.y0, o.y1, -.07);
  const ring = (u0: number, u1: number, y0: number, y1: number, t: number, out: number) => { for (const [p, q] of [[u0, u0 + t], [u1 - t, u1]]) f.block(p, q, y0, y1, -.07, out); for (const [p, q] of [[y0, y0 + t], [y1 - t, y1]]) f.block(u0, u1, p, q, -.07, out); };
  kit.material = frame; ring(a, b, o.y0, o.y1, .05, -.02); if (head) f.block(a, b, head, head + .06, -.07, -.02);
  kit.material = sash; const step = (b - a - .1) / n;
  for (let i = 0; i < n; i++) ring(a + .05 + i * step, a + .05 + (i + 1) * step, o.y0 + .05, top, .05, -.035);
  if (head) ring(a + .05, b - .05, head + .06, o.y1 - .05, .05, -.035);
};
/** Leaves of a gate: panelled or glazed over a panel, with a row of lights from `head` up. */
export const gate = (kit: MeshKit, f: Side, o: Hole, n: number, colour: string, glazed = false, head = o.y1) => {
  const a = o.u - o.half, step = o.half * 2 / n, high = head - o.y0;
  kit.material = colour; f.block(a, a + o.half * 2, o.y0, o.y1, -.1, -.06);
  for (let i = 0; i < n; i++) {
    const u0 = a + i * step, u1 = u0 + step; kit.material = 'dark'; if (i) f.panel(u0 - .012, u0 + .012, o.y0, head, -.05);
    if (head < o.y1) { kit.material = 'glass'; f.panel(u0 + .05, u1 - .05, head + .05, o.y1 - .05, -.05); }
    if (glazed) { kit.material = 'glass'; for (const k of [.32, .64]) f.panel(u0 + .08, u1 - .08, o.y0 + high * k, o.y0 + high * (k + .29), -.05); kit.material = colour; f.block(u0 + .1, u1 - .1, o.y0 + .12, o.y0 + high * .26, -.06, -.035); }
  }
};
/** A loggia: its back wall with one door, a slab before it and bars. */
const loggia = (kit: MeshKit, f: Side, o: Hole, back: string, door: readonly [number, number, number], floor: string) => {
  const [a, b] = [o.u - o.half, o.u + o.half], [u, half, drop] = door, y0 = o.y0, y1 = o.y1, at = -1;
  kit.material = back; f.panel(a, b, y0, y1, at);
  for (const [p, q] of [[a, a + .02], [b - .02, b]]) f.block(p, q, y0, y1, at, -.01); f.block(a, b, y1 - .02, y1, at, -.01);
  kit.material = floor; f.block(a, b, y0, y0 + .02, at, 0);
  kit.material = 'limeOld'; f.block(u - half - .1, u + half + .1, y0, y0 + 2.2, at, at + .03); kit.material = 'glass'; f.panel(u - half, u + half, y0 + .05, y0 + 2.1, at + .04);
  kit.material = 'white'; for (const k of [-half + .03, 0, half - .03]) f.block(u + k - .03, u + k + .03, y0 + .05, y0 + 2.1, at + .03, at + .07);
  if (drop) f.block(u - half, u + half, y0 + 2.1 - 2.05 * drop, y0 + 2.1, at + .03, at + .09);
};
/** Parapet and its cornice in front of the roof. */
const cornice = (kit: MeshKit, f: Side, y: number, material = 'limeAsh', out = .22) => { kit.material = material; f.block(0, f.l, y - .16, y, 0, out); f.block(0, f.l, y - .3, y - .16, 0, out * .55); };

const F1144 = [3, 2.8, 4.4], F2926 = [3.75, 4.15], F3371 = [3.2, 3, 4.2], F1592 = [2.8, 2.7, 2.7, 3.2], F2655 = [3.5, 3.6, 4.3], F1944 = [2.3, 2.9, 3.3], F3003 = [2.8, 3.7, 4.6], F2715 = [2.5, 2.75, 2.75, 3], F2782 = [4, 2.85, 3.25], F2732 = [4, 2.85, 3.25];

// 2655: one front of two halves, each two bays wide, the stairs between them.
const stairs2655 = leaf(7.65, .55, 77.9, 79.95, 'blue', true), gates2655 = [10.2, 12.9].map(u => leaf(u, 1.1, 77.85, 80.55, 'blue', true));
const left2655 = [pane(2.45, 1, 78.65, 80.6, 3), pane(5, 1, 78.65, 80.6, 3), ...[81.3, 85].flatMap((y, i) => [blind(1.9, .7, y, y + 2.35, i ? .5 : .75), pane(4.5, .7, y, y + 2.35)])];
const right2655 = [...gates2655, ...[81.3, 85].flatMap((y, i) => [pane(10.3, .7, y, y + 2.45), blind(13, .7, y, y + 2.45, i ? .85 : .45)])];
const steps2655 = [[81.25, 83.95], [84.85, 87.25]].map(([a, b]) => pane(7.65, .55, a, b, 6, 12));
const lights1592: Hole[] = [pane(2.85, .85, 78.2, 79.3, 3), pane(6.2, .52, 78.25, 79.25), leaf(8.4, .9, 77.25, 79.45, 'limeCream', true), pane(10.53, .52, 78.25, 79.25), pane(13.8, .85, 78.25, 79.25, 3),
  ...[80, 82.7, 85.4].flatMap((y, i) => [i === 1 ? blind(2.85, .85, y + .06, y + 2.15, .5) : pane(2.85, .85, y + .06, y + 2.15, 3), pane(6.2, .52, y + .75, y + 1.7), pane(8.43, .9, y + .06, y + 2.15, 3), pane(10.53, .52, y + .75, y + 1.7), i === 2 ? blind(13.8, .85, y + .06, y + 2.15, .7) : pane(13.8, .85, y + .06, y + 2.15, 3)])];
// Loggias of 1944 and 2715.
const loggia1944 = [80, 82.9].map((y): Hole => ({ u: 9.2, half: 1.3, y0: y + .03, y1: y + 2.6, pane: 'loggia', own: true }));
const loggia2715 = [80.6, 83.35, 86.1].map((y): Hole => ({ u: 9.6, half: 1.8, y0: y + .05, y1: y + 2.45, pane: 'loggia', own: true }));
// 2782 and 2732 stand over shops.
const shops2782 = [shop(2.5, 1, 80.2, 81.8), leaf(4.4, .45, 79.3, 81.8, 'white', true), shop(6.9, 1.25, 80.2, 81.8), shop(9.6, 1, 80.2, 81.8), leaf(11.9, .5, 79.35, 81.7, 'doorGreen', true)];
const shops2732 = [shop(2.9, 1.3, 79.9, 81.7), leaf(5, .55, 79.25, 81.7, 'dark', true), shop(7.5, 1.3, 80, 81.8), shop(10.4, 1.3, 80.2, 81.9)];

const fronts = new Map<number, Front>([
  // 1079. A long hall below the street behind a wall, not seen: its form and the slope of its roof are known, the lights are supposed.
  [309769375, { floors: [3.2], rows: { 0: [times(5, i => pane(2.3 + i * 3.95, .8, 1.2, 2.3, 3))], 1: [none], 2: [times(5, i => pane(2.3 + i * 3.95, .8, 1.2, 2.3, 3))], 3: [[leaf(7.3, 1.3, 0, 2.5, 'limeGrey')]] }, look: { wall: 'limeCream', band: 'limeCream', wide: .05, frame: 'limeGrey' } }],
  // 1144. White, three storeys over a garden, stone round the lights; two bays of four with balconies, two more on the western gable.
  [1846985853, { floors: F1144,
    rows: { 0: wall(77.2, F1144, [3.5, 6.75, 9.9, 13.05].flatMap((u, k) => [pane(u, .7, 78.3, 79.85), k === 1 || k === 2 ? pane(u, .68, 80.26, 82.75) : pane(u, .7, 81.15, 82.75), k === 3 ? blind(u, .7, 83.85, 85.6, .6) : pane(u, .7, 83.85, 85.6)])),
      1: nothing(F1144), 2: back(F1144, 10.1, 3), 3: nothing(F1144), 4: nothing(F1144), 5: back(F1144, 15.2, 4), 6: wall(77.2, F1144, [pane(2.35, .7, 78.3, 79.85), pane(2.35, .68, 80.26, 82.75), pane(2.35, .68, 83.06, 85.6)]) },
    look: { wall: 'limeOld', band: 'stone', wide: .17, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), g = side(6);
      for (const u of [6.75, 9.95]) railed(kit, f, u - 1.2, u + 1.2, 80.2, .9, detail);
      for (const y of [80.2, 83]) railed(kit, g, .9, 3.8, y, 1, detail);
      cornice(kit, f, 87.35);
    } }],
  // 2926. Salmon, two storeys over a grated foot; a bay with a stepped gable, a low entry beside it.
  [166330121, { parts: 'front', floors: F2926,
    rows: { 0: wall(76.6, F2926, [leaf(2.15, .42, 76.65, 78.8, 'doorGreen'), pane(4.93, .75, 77.5, 78.85, 2, 2), pane(8.4, .62, 77.5, 78.85, 3), pane(11.35, .62, 77.5, 78.9, 3), pane(4.93, .75, 80.5, 82.1, 2, 2), pane(8.4, .62, 80.55, 81.9, 3), pane(11.35, .62, 80.55, 82, 3)]),
      1: nothing(F2926), 2: back(F2926, 10.9, 3), 3: nothing(F2926), 4: nothing(F2926), 5: nothing(F2926) },
    look: { wall: 'pink', band: 'stone', wide: .16, frame: 'doorGreen' },
    draw: ({ kit, side, detail }) => {
      const f = side(0), a = 3.55, b = 6.45, holes = [pane(4.93, .75, 77.5, 78.85), pane(4.93, .75, 80.5, 82.1)];
      coat(kit, f, 'pink', a, b, 75.2, 84.4, holes, .28);
      // A post of stone parts each pair of lights. The gable climbs in steps over the bay.
      kit.material = 'stone'; for (const [lo, hi] of [[77.5, 78.85], [80.5, 82.1]]) f.block(4.83, 5.03, lo, hi, -.1, .28);
      for (const u of [4.03, 5.83]) f.block(u - .13, u + .13, 76.85, 83, .28, .32);
      for (const y of [77.4, 78.95, 80.4, 82.2]) f.block(3.85, 6.01, y - .07, y + .07, .28, .38);
      for (const [lo, hi] of [[77.5, 78.85], [80.5, 82.1]]) for (const [a0, b0] of [[4.18, 4.83], [5.03, 5.68]]) lights(kit, f, { ...pane((a0 + b0) / 2, (b0 - a0) / 2, lo, hi) }, 1, 'doorGreen', 'white', hi - .4);
      for (const [u, lo, hi] of [[8.4, 77.5, 78.85], [11.35, 77.5, 78.9], [8.4, 80.55, 81.9], [11.35, 80.55, 82]]) { lights(kit, f, pane(u, .62, lo, hi), 3, 'doorGreen', 'white', hi - .42); kit.material = 'stone'; f.block(u - .95, u + .95, hi + .14, hi + .26, 0, .1); f.block(u - .95, u + .95, lo - .24, lo - .12, 0, .1); }
      coat(kit, f, 'stoneOld', 0, a, 73.6, 76.85, [leaf(2.15, .55, 76.6, 78.8, 'doorGreen')], .05); coat(kit, f, 'stoneOld', a - .04, b + .04, 73.6, 76.85, [], .33); coat(kit, f, 'stoneOld', b, f.l, 73.6, 76.85, [], .05);
      for (const [i, k] of [0, .42, .84].entries()) { kit.material = 'pink'; f.slab(a + k, b - k, 84.4 + i * .5, 84.9 + i * .5, -.02, .28); kit.material = 'stone'; f.slab(a + k - .05, b - k + .05, 84.86 + i * .5, 84.95 + i * .5, -.05, .33); }
      kit.material = 'stone'; f.block(b, f.l, 84.1, 84.3, 0, .24); kit.material = 'pink'; f.block(b, f.l, 79.55, 79.65, 0, .05);
      for (const [u, h, o] of [[4.93, .6, .28], [8.4, .6, 0], [11.35, .6, 0]]) { kit.material = 'dark'; f.block(u - h, u + h, 75.9, 76.3, o, o + .06); if (!detail) { kit.material = 'iron'; for (let v = -h + .08; v < h; v += .14) f.block(u + v - .012, u + v + .012, 75.9, 76.3, o + .06, o + .08); } }
    } }],
  // 3371, nº 13. Yellow: a garage of two grey gates, long balconies on white brackets over both of them, a terrace over the way in.
  [1830488654, { parts: true, floors: F3371,
    rows: { 0: wall(76.7, F3371, [leaf(2.5, 1.15, 76.75, 78.9, 'sheetGrey'), leaf(6.3, 1.5, 76.9, 78.9, 'sheetGrey'), leaf(10.75, .6, 77.1, 79.3, 'iron', true), pane(2.4, .6, 80.8, 82.25), pane(5.2, .65, 79.96, 82.25), pane(7.75, .6, 80.8, 82.25), blind(2.4, .6, 84, 85.4, .5), pane(5.2, .65, 82.96, 85.4), pane(7.75, .65, 82.96, 85.4)]),
      1: nothing(F3371), 2: back(F3371, 11.7, 3), 3: nothing(F3371) },
    look: { wall: 'yellow', band: 'limeOld', wide: .12, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      for (const y of [79.9, 82.9]) { railed(kit, f, 1.3, 9.1, y, .95, detail, 'ironWhite', 'white'); kit.material = 'white'; for (const u of [1.7, 4, 6.4, 8.7]) { f.block(u - .09, u + .09, y - .4, y - .18, 0, .75); f.block(u - .09, u + .09, y - .6, y - .4, 0, .4); } }
      const doors3371 = [leaf(2.5, 1.15, 76.75, 78.9, 'sheetGrey'), leaf(6.3, 1.5, 76.9, 78.9, 'sheetGrey')];
      gate(kit, f, doors3371[0], 3, 'sheetGrey'); gate(kit, f, doors3371[1], 6, 'sheetGrey', false, 78.62);
      coat(kit, f, 'limeDark', 0, 9.8, 75.9, 77.4, wider(doors3371, .12), .03);
      // The way in: a white frame, an iron grating, the stairs behind it in the dark.
      kit.material = 'white'; f.block(0, 9.95, 79.1, 79.28, 0, .1); f.block(9.95, 11.55, 79.3, 79.45, 0, .1); for (const u of [10.05, 11.45]) { f.block(u - .1, u + .1, 76.5, 79.3, 0, .06); }
      kit.material = 'dark'; f.panel(10.15, 11.35, 77.1, 79.3, -.07); kit.material = 'limeSmoke';
      for (let u = 10.2; u < 11.34; u += detail ? .37 : .14) f.block(u - .014, u + .014, 77.1, 79.3, -.06, -.03); for (const y of [77.2, 78.1, 79.2]) f.block(10.15, 11.35, y, y + .05, -.06, -.02);
      kit.material = 'limeOld'; f.block(0, 9.8, 86.75, 87, 0, .28);
      kit.material = 'timber'; f.slab(9.95, f.l, 81.65, 81.7, -.1, -.04); for (let u = 10; u < f.l; u += detail ? .9 : .15) f.slab(u - .012, u + .012, 80.8, 81.65, -.085, -.055);
    } }],
  // 1592, nº 16. Brown brick, white tiles over and under every light from the foot to the eaves, three stacks of balconies, those at the ends behind solid screens with barred ends.
  [1702772522, { floors: F1592,
    rows: { 0: wall(77.2, F1592, lights1592), 1: nothing(F1592), 2: back(F1592, 13.6, 4), 3: nothing(F1592), 4: nothing(F1592), 5: nothing(F1592) },
    look: { wall: 'brick', band: 'white', wide: .05, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      for (const [u, half] of [[2.85, .9], [6.2, .57], [8.43, .95], [10.53, .57], [13.8, .9]]) coat(kit, f, 'white', u - half, u + half, 75.6, 88.1, lights1592, .025);
      const bars = (u0: number, u1: number, y0: number, y1: number, out: number) => { kit.material = 'limeSmoke'; f.slab(u0, u1, y1 - .05, y1, out - .08, out - .02); const n = Math.max(1, Math.round((u1 - u0) / (detail ? .35 : .12))); for (let i = 0; i <= n; i++) { const u = u0 + .02 + (u1 - u0 - .04) * i / n; f.slab(u - .012, u + .012, y0, y1 - .05, out - .065, out - .035); } };
      for (const y of [80, 82.7, 85.4]) {
        // The screen is cut down to a short grating at the outer end.
        for (const [a, b, left] of [[.75, 4.25, true], [12.3, 15.95, false]] as const) {
          const cut = left ? [a, a + .7] : [b - .7, b], full = left ? [a + .7, b] : [a, b - .7], out = 1.05;
          slab(kit, f, a, b, y, out, 'white'); f.slab(full[0], full[1], y, y + .95, out - .1, out); f.slab(cut[0], cut[1], y, y + .4, out - .1, out);
          bars(cut[0], cut[1], y + .4, y + .95, out); kit.material = 'limeSmoke';
          for (const u of [a + .01, b - .05]) { f.block(u, u + .04, y + .9, y + .95, 0, out - .1); for (let v = .1; v < out - .1; v += detail ? .4 : .13) f.block(u, u + .025, y, y + .9, v, v + .025); }
        }
        railed(kit, f, 7.05, 9.85, y, 1, detail, 'limeSmoke', 'white');
      }
      lights(kit, f, leaf(8.4, .9, 77.25, 79.45, 'limeCream'), 2, 'limeCream', 'limeCream');
      kit.material = 'white'; f.block(0, f.l, 88.1, 88.45, 0, .5);
    } }],
  // 2655, nº 5-11. Two halves of one front, the left grey, the right pale blue, between them the stairs behind glass blocks.
  [1365852357, { parts: true, floors: F2655,
    rows: { 0: wall(77.7, F2655, [stairs2655, ...left2655, ...right2655, ...steps2655]), 1: nothing(F2655), 2: back(F2655, 15.5, 5), 3: nothing(F2655) },
    look: { wall: 'limeGrey', band: 'limeAsh', wide: .12, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      coat(kit, f, 'limeIce', 8.55, f.l, 77, 88.7, wider(right2655, .12));
      for (const o of gates2655) gate(kit, f, o, 4, 'blue', true, 79.95); kit.material = 'blue'; for (const o of gates2655) f.block(o.u - o.half, o.u + o.half, 77.6, 78.4, 0, .012); // the pavement climbs along the gates
      gate(kit, f, stairs2655, 2, 'blue', true);
      for (const y of [81.2, 84.8]) { railed(kit, f, .45, 6, y, .85, detail); railed(kit, f, 9.25, 15, y, .85, detail); }
      kit.material = 'limeAsh'; f.block(8.43, 8.55, 77, 88.7, 0, .06); f.block(6.75, 6.87, 77, 88.7, 0, .06);
      kit.material = 'concrete'; f.block(6.75, 8.55, 80.1, 80.25, 0, .8);
      // A tile with arms between the two lights of the stairs, kept blank.
      kit.material = 'azulejoWhite'; f.block(7.35, 7.95, 84.12, 84.7, 0, .03);
      kit.material = 'tile'; f.block(0, f.l, 88.72, 88.86, 0, .42); cornice(kit, f, 88.72);
    } }],
  // 1944, nº 12. Pink over stone: a white gate, grated lights, two loggias one over the other to the west.
  [1893395422, { floors: F1944,
    rows: { 0: wall(77.7, F1944, [pane(3.05, .85, 78.55, 79.8, 3), pane(5.95, .85, 78.55, 79.8, 3), leaf(9.4, 1.1, 77.85, 79.75, 'white'), pane(3, .95, 81, 82.55, 3), pane(5.9, .8, 81, 82.45, 3), loggia1944[0], pane(3, .95, 83.9, 85.5, 3), blind(5.9, .8, 83.9, 85.5, .5), loggia1944[1]]),
      1: nothing(F1944), 2: nothing(F1944), 3: nothing(F1944), 4: back(F1944, 12.4, 4), 5: nothing(F1944), 6: nothing(F1944) },
    look: { wall: 'rose', band: 'stone', wide: .13, frame: 'white', loggiaOpen: true },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      coat(kit, f, 'stone', 0, f.l, 76.8, 79.85, [pane(3.05, .85, 78.55, 79.8), pane(5.95, .85, 78.55, 79.8), leaf(9.4, 1.1, 77.85, 79.75, 'white')], .06);
      for (const [i, y] of [80, 82.9].entries()) {
        loggia(kit, f, loggia1944[i], 'rose', [9.6, .5, .95], 'limeSmoke'); railed(kit, f, 7.25, 10.9, y, .8, detail, 'ironWhite', 'limeOld');
        kit.material = 'ironWhite'; f.block(7.9, 8.15, y, y + 2.6, -.25, .03); f.block(10.36, 10.5, y, y + 2.6, -.25, .03);
      }
      gate(kit, f, leaf(9.4, 1.1, 77.85, 79.75, 'white'), 4, 'ironWhite');
      // The steps up to the side door, in the gap west of the house, behind a low white gate.
      const u0 = f.l + .12, u1 = f.l + 1.3; kit.material = 'limeCream';
      for (let i = 0; i < 15; i++) f.block(u0, u1, 75.5, 77.75 + .16 * i, -8.3, -.9 - .28 * i);
      kit.material = 'ironWhite'; for (let u = u0; u < u1; u += detail ? .4 : .13) f.slab(u, u + .025, 77.4, 78.5, -.35, -.32); f.slab(u0, u1, 78.45, 78.5, -.36, -.31);
      for (let i = 0; i < 15; i += detail ? 4 : 1) f.slab(u1 - .04, u1 - .01, 77.7 + .16 * i, 78.65 + .16 * i, -1.1 - .28 * i, -1.07 - .28 * i);
      if (!detail) { kit.material = 'iron'; for (const c of [3.05, 5.95]) for (let v = -.8; v <= .8; v += .16) f.block(c + v - .012, c + v + .012, 78.55, 79.8, .07, .09); }
    } }],
  // 3003. A cream corner house over a low terrace: a wall with three tiles, a ground storey under balusters, a round bay in the corner, a broken parapet.
  [665014713, { parts: true, floors: F3003,
    rows: { 0: nothing(F3003), 1: wall(80.2, F3003, [pane(2.3, .5, 83.9, 85.3, 2, 2), pane(2.3, .5, 87.7, 89.2, 2, 2)]), 2: wall(80.2, F3003, [pane(2.3, .3, 81.6, 82.3), pane(5.3, .5, 81.3, 82.45, 2, 2)]), 3: wall(80.2, F3003, [leaf(.95, .55, 80.4, 82.5, 'doorRed', true)]), 4: nothing(F3003), 5: nothing(F3003), 6: back(F3003, 9, 3), 7: nothing(F3003), 8: nothing(F3003), 9: nothing(F3003), 10: nothing(F3003), 11: nothing(F3003) },
    look: { wall: 'teotonioPale', band: 'teotonioPale', wide: .12, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      // Walls of the house that stand back behind the yard, over the plot the map gives: metres along the street and into the plot.
      const at = (u: number, v: number): P => [-232.9 + .879 * u + .4767 * v, -533.3 + .4767 * u - .879 * v], heart = at(12, 4);
      const light = (a: P, b: P, lights: readonly (readonly [number, number])[], y0: number, y1: number) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]); let m: P = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; if ((heart[0] - a[0]) * m[0] + (heart[1] - a[1]) * m[1] > 0) m = [-m[0], -m[1]];
        const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, m[0], m[1]);
        for (const [share, half] of lights) {
          const u = l * (share - .5); kit.material = 'limeCream'; f.block(u - half - .15, u + half + .15, y0 - .14, y0, 0, .16); f.block(u - half - .15, u + half + .15, y1, y1 + .12, 0, .16);
          kit.material = 'glass'; f.panel(u - half, u + half, y0, y1, .02); kit.material = 'white';
          for (const k of [-half + .03, 0, half - .03]) f.block(u + k - .03, u + k + .03, y0, y1, .02, .06); for (const y of [y0 + .03, y1 - .03]) f.block(u - half, u + half, y - .03, y + .03, .02, .06);
        }
      };
      const runs: [P, P, [number, number][]][] = [[at(6.3, .1), at(12.6, -.3), [[.3, .32], [.7, .55]]], [at(4.2, 2.6), at(6.3, .1), [[.5, .45]]]];
      for (const [a, b, n] of runs) { light(a, b, n, 83.9, 85.3); light(a, b, n, 87.7, 89.2); }
      // The bay: a glazed half round on the terrace, a wider one over it, teeth on its parapet.
      const [x, z] = at(17.9, .6), round = (colour: string, line: [number, number][]) => { kit.material = colour; turned(kit, x, z, line, detail ? 10 : 24); };
      round('teotonioPale', [[1.5, 82.9], [1.5, 83.8]]); round('glass', [[1.42, 83.8], [1.42, 85.5]]); round('teotonioPale', [[1.42, 85.5], [1.5, 85.5], [1.5, 86.1], [2, 86.6], [2, 87.7], [1.88, 87.7]]);
      round('glass', [[1.88, 87.7], [1.88, 89.5]]); round('teotonioPale', [[1.88, 89.5], [2, 89.5], [2, 90.2], [2.12, 90.3], [2.12, 90.45], [1.95, 90.5], [1.95, 91.9], [.1, 91.9]]);
      kit.material = 'teotonioPale';
      for (let i = 0; i < 10; i++) { const t = Math.PI * 2 * i / 10, post = (radius: number, y0: number, y1: number, half: number) => facade(kit, x + Math.cos(t) * radius, z + Math.sin(t) * radius, Math.cos(t), Math.sin(t)).block(-half, half, y0, y1, -.1, .08); post(1.42, 83.8, 85.5, .14); post(1.88, 87.7, 89.5, .12); if (i % 2) post(1.9, 91.9, 92.35, .35); }
      const f = side(0);
      kit.material = 'azulejoBlue'; for (const u of [2.4, 5.6, 8.8]) f.block(u - .6, u + .6, 80.9, 81.3, 0, .025);
      kit.material = 'limeCream'; f.block(0, f.l, 81.55, 81.75, 0, .2); f.slab(0, f.l, 81.8, 82.5, -.22, 0);
      for (const k of [2, 3, 4, 5]) {
        const s = side(k), y = 82.9; kit.material = 'limeCream'; s.block(0, s.l, y - .25, y, 0, .25); s.slab(0, s.l, y, y + .1, -.18, 0); s.slab(0, s.l, y + .62, y + .75, -.2, .02);
        if (detail) s.slab(0, s.l, y + .1, y + .62, -.12, -.06); else for (let u = .15; u < s.l - .08; u += .25) s.slab(u - .05, u + .05, y + .1, y + .62, -.15, -.05);
      }
    } }],
  // 2715, nº 8. Yellow over stone, three storeys of two lights and a loggia, a parapet.
  [1537828037, { floors: F2715,
    rows: { 0: wall(78.1, F2715, [pane(3, .6, 79.5, 80.3, 2), pane(5.8, .6, 79.5, 80.3, 2), ...[80.6, 83.35, 86.1].flatMap((y, i) => [i === 1 ? blind(3, .68, y + 1, y + 2.2, .6) : pane(3, .68, y + 1, y + 2.2), pane(5.85, .68, y + 1, y + 2.2), loggia2715[i]])]),
      1: nothing(F2715), 2: nothing(F2715), 3: nothing(F2715), 4: back(F2715, 5.5, 2), 5: nothing(F2715), 6: back(F2715, 8.1, 2), 7: nothing(F2715) },
    look: { wall: 'yellow', band: 'limeOld', wide: .1, frame: 'white', loggiaOpen: true },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      coat(kit, f, 'stone', 0, f.l, 77.2, 80.45, [pane(3, .6, 79.5, 80.3), pane(5.8, .6, 79.5, 80.3)], .05);
      for (const [i, y] of [80.6, 83.35, 86.1].entries()) { loggia(kit, f, loggia2715[i], 'ironWhite', [9.25, .55, i === 1 ? .45 : i ? .9 : 0], i ? 'limeOld' : 'mosaicRed'); railed(kit, f, 7.7, 11.5, y, .4, detail, 'limeCream', 'limeOld'); }
      cornice(kit, f, 89.05);
    } }],
  // 2782, nº 6. Pale grey over a red foot: shops, a column of stair lights at the east, two balconies.
  [1708279832, { floors: F2782,
    rows: { 0: wall(79, F2782, [...shops2782, ...[83, 85.85].flatMap((y, i) => [pane(2.2, .55, y + .95, y + 2.25), pane(5.05, .62, y + .06, y + 2.3), i ? blind(7.8, .72, y + .06, y + 2.3, .5) : pane(7.8, .72, y + .06, y + 2.3), w(11.9, .4, y + .3, y + 2.4, { grid: [1, 4] })])]),
      1: nothing(F2782), 2: back(F2782, 6.7, 2), 3: nothing(F2782), 4: back(F2782, 6.4, 2), 5: nothing(F2782) },
    look: { wall: 'limeAsh', band: 'limeOld', wide: .08, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      coat(kit, f, 'mosaicRed', 0, f.l, 78, 82.5, wider(shops2782, .08), .03); coat(kit, f, 'stone', 0, f.l, 78, 80.08, wider(shops2782, .08), .06);
      for (const u of [2.5, 6.9]) { kit.material = 'white'; f.block(u - .65, u + .65, 79.5, 79.86, .06, .09); kit.material = 'glass'; f.panel(u - .57, u + .57, 79.57, 79.79, .095); }
      for (const y of [83, 85.85]) railed(kit, f, 3.5, 9.6, y, .95, detail, 'iron', 'limeAsh');
      cornice(kit, f, 89.05); kit.material = 'limeAsh'; f.slab(0, f.l, 89.1, 90.3, -.2, 0); kit.material = 'limeOld'; f.slab(0, f.l, 90.2, 90.34, -.26, .06);
    } }],
  // 2732, nº 2-4. Green, two storeys over shops, a long balcony on each, a parapet.
  [1729197929, { floors: F2732,
    rows: { 0: wall(79, F2732, [...shops2732, ...[83, 85.85].flatMap((y, i) => [i ? pane(2, .65, y + 1, y + 2.3) : blind(2, .65, y + 1, y + 2.3, .7), pane(5, .62, y + .06, y + 2.3), pane(7.8, .68, y + .06, y + 2.3), i ? blind(10.5, .68, y + .06, y + 2.3, .6) : pane(10.5, .68, y + .06, y + 2.3)])]),
      1: nothing(F2732), 2: nothing(F2732), 3: nothing(F2732), 4: back(F2732, 8, 2), 5: nothing(F2732), 6: nothing(F2732), 7: nothing(F2732), 8: nothing(F2732), 9: nothing(F2732), 10: nothing(F2732), 11: back(F2732, 4.3, 1) },
    look: { wall: 'limeGreen', band: 'limeOld', wide: .1, frame: 'white' },
    draw: ({ kit, side, detail }) => {
      const f = side(0);
      for (const y of [83, 85.85]) { railed(kit, f, 3.7, 12, y, .95, detail, 'ironWhite', 'limeOld'); kit.material = 'limeGreen'; f.slab(3.68, 12.02, y - .12, y + .3, .87, .99); for (const u of [3.68, 11.94]) f.block(u, u + .08, y - .12, y + .3, 0, .87); slab(kit, f, 1.15, 2.85, y + .8, .3, 'limeOld'); kit.material = 'limeGreen'; f.block(1.15, 2.85, y + .8, y + .98, 0, .3); }
      coat(kit, f, 'stone', 0, f.l, 78, 79.78, wider(shops2732, .1), .05); kit.material = 'dark'; f.block(2, 3.8, 79.1, 79.55, .05, .06);
      kit.material = 'limeOld'; f.block(0, f.l, 82.4, 82.6, 0, .08);
      cornice(kit, f, 89.05); kit.material = 'limeGreen'; f.slab(0, f.l, 89.1, 90.3, -.2, 0); kit.material = 'limeOld'; f.slab(0, f.l, 90.2, 90.34, -.26, .06);
    } }],
  // 7893 and 6144. Two sheds in the yards, seen only from above.
  [1210204902, { floors: [2], rows: { 0: [[leaf(4.2, .5, 0, 1.75, 'door')]], 1: [none], 2: [none], 3: [none], 4: [none], 5: [none] }, look: { wall: 'limeCream', band: 'limeCream', wide: .05 } }],
  [136536590, { floors: [2.75], rows: { 0: [[leaf(2, .5, 0, 2.05, 'door'), pane(5, .5, 1, 2)]], 1: [none], 2: [none], 3: [none] }, look: { wall: 'limeCream', band: 'limeCream', wide: .05 } }],
]);

/** Levels of the lowest storey, off the panoramas and the laser of the ground. */
const doors: Record<number, number> = { 309769375: 60.4, 1846985853: 77.2, 166330121: 76.6, 1830488654: 76.7, 1702772522: 77.2, 1365852357: 77.7, 1893395422: 77.7, 665014713: 80.2, 1537828037: 78.1, 1708279832: 79, 1729197929: 79, 1210204902: 72.9, 136536590: 74.2 };
export const infante550Seeds = [...fronts.keys()];
export const infante550 = surveyed(fronts);
export const infante550House = (h: House): House => h.front?.from === 2026 && h.front.profile?.fullDepth ? withFloor(h, doors[h.seed]) : h;

/** nº 166: the rooms of the lifts on the tower, off the laser of 2024. The walls below are those of its reviewed record. */
export function towerRooms550(kit: MeshKit, h: House, top: number) {
  if (h.seed !== 338786722) return;
  // Metres east and north from the south-western corner of the tower, which stands askew on its podium.
  const at = (s: number, t: number): P => [-304.9 + .99 * s - .141 * t, -571.3 - .14 * s - .99 * t];
  for (const [s0, s1, t0, t1, high] of [[8.2, 16.4, 7.6, 15.8, 123.8], [16.4, 20, 13.5, 18.6, 121.2]] as const) {
    const [x, z] = at((s0 + s1) / 2, t0), f = facade(kit, x, z, .141, .99), half = (s1 - s0) / 2;
    kit.material = 'concrete'; f.block(-half, half, top - .05, high, -(t1 - t0), 0);
  }
}
