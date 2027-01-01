import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { AdjoiningRoof, CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';
import { inset, light, plan, turned } from './surveyKit.ts';

// Travessa dos Martas and Travessa da Rua Feitoria dos Linhos in 2026. Street panoramas of January 2022, June and September 2026,
// orthophoto of 2021, DGT heights of 2024. What was seen from where: sites/coimbra-timeline/dossiers/today/travessa-dos-martas/README.md

/** First corner, number of corners. */
const PLOTS: Record<number, readonly [number, number, number]> = {
  827104148: [-823.9, 811.1, 8], 737877890: [-802.5, 828.4, 7], 1377608470: [-818, 844.4, 7], 29657922: [-813.4, 823.4, 8],
  326586951: [-796.1, 822, 6], 1736094337: [-788.4, 821.1, 6], 1369161727: [-777.9, 826.4, 4], 1638950025: [-768.8, 825.7, 4],
  1250675613: [-758.3, 828.9, 4], 1568020699: [-787.5, 780.3, 4],
};
const HIPPED = 827104148, SOUTH = 737877890, LOW = 1377608470, PINK = 29657922, GREY = 326586951, YELLOW = 1736094337;
const SHED = 1369161727, STORE = 1638950025, BLIND = 1250675613, GARAGES = 1568020699;
/** Dormers of the pink house, metres from its west corner. */
const DORMERS = [1.7, 4.7, 7.3, 10.1, 12.7, 15.7], CORNICE = 29.9;

type Cap = NonNullable<CompoundRoof['caps']>[number];
type Bay = readonly [at: number, kind: string, width?: number];

function surveyed(h: House) {
  const p = PLOTS[h.seed], r = h.outline;
  return p && r && r.length === p[2] && r[0][0] === p[0] && r[0][1] === p[1] ? r : null;
}
/** Openings at measured distances along a wall, blank masonry between them. */
function bays(length: number, list: readonly Bay[]) {
  let row = '', end = 0; const weights: number[] = [];
  const put = (kind: string, to: number) => { if (to - end > .02) { row += kind; weights.push(+(to - end).toFixed(3)); end = to; } };
  for (const [at, kind, width = 1.5] of list) { put('-', at - width / 2); put(kind, at + width / 2); }
  put('-', length);
  return { row, weights };
}
const long = (r: P[], i: number) => { const [x, z] = r[i], [u, v] = r[(i + 1) % r.length]; return Math.hypot(u - x, v - z); };
/** A plane from its rise to the east and south and its height at a point of the town. */
const plane = (r: P[], east: number, south: number, x: number, z: number, y: number): RoofPlane => [east, south, y + east * (r[0][0] - x) + south * (r[0][1] - z)];
const stack = (x: number, z: number, top: number, w: number, d: number): Cap => ({ ring: turned([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]), plane: [0, 0, top], chimney: true });

export function martasNorthPlot(h: House): House {
  const r = surveyed(h);
  if (!r || h.front || h.streetWalls || h.courts || h.adjoining) return h;
  const put = (front: HouseFront, eaves: number, ridge: number, roof: CompoundRoof, more: Partial<House> = {}): House => ({
    ...h, kind: 'house', lidar: undefined, ...more,
    front: { from: 2026, bare: true, ...front, profile: { eaves, ridge, fullDepth: true, ...front.profile, measured: { outline: r, roof } } },
  });
  const beside = (...list: AdjoiningRoof[]): Partial<House> => ({ adjoining: list });
  const all = (edge: number, top: number): AdjoiningRoof => ({ edge, start: 0, end: long(r, edge), top });

  switch (h.seed) {
    // Hipped, the ridge runs north to south. The tall stack stands on the western slope.
    case HIPPED: {
      const l = long(r, 3), low = bays(l, [[3.4, 'w'], [6, 'w']]), yard = bays(long(r, 0), [[1, 't', 1.2], [3, 't', 1.2], [5.6, 't', 1.2], [8.3, 'w', 1.3]]);
      return put({
        wall: 'rubbleGrey', band: 'stoneOld', frame: 'timberWorn', pane: 'casement', roof: 'hip',
        ground: '-', rows: [yard.row], upperWeights: yard.weights,
        facingPanels: [{ levels: [1, 2], span: [0, 1], height: [0, 1], finish: 'limeCream', edge: 0 }],
        sides: { 3: { ground: low.row, groundWeights: low.weights, rows: [low.row], upperWeights: low.weights, band: 'stoneOld' } },
      }, 31.1, 33.8, {
        slopes: [plane(r, .541, 0, -822.6, 815.5, 31.2), plane(r, -.566, 0, -818.4, 815, 33.13), plane(r, 0, -.652, -819, 821.5, 33.1), plane(r, 0, .591, -819, 806.6, 30.5)],
        groups: [[0, 1, 2, 3]], caps: [stack(-821.4, 816.3, 34.9, .8, 1.4)],
      }, beside({ edge: 4, start: 0, end: 10, top: 34 }));
    }
    // White, red surrounds. The lane climbs, so the western rooms are entered at the level of the upper storey.
    case SOUTH: {
      const l = long(r, 0), low = bays(l, [[.8, 'd', 1.3], [2.5, 'w'], [4.7, 'd', 1.3], [9.4, 'h', 1.1], [11.7, 'd', 1.1], [13, 'd', 1.1]]);
      const up = bays(l, [[2.5, 'w'], [7.4, 'w', 1.2], [12.2, 'j', 1.3], [16.1, 'w', 1.1], [18.8, 'w', 1.1]]);
      return put({
        wall: 'white', band: 'red', frame: 'timberWorn', pane: 'casement', plinth: 'limeSmoke', plinthHeight: .7, roof: 'eaves', pavementDoors: true, tileLip: [0],
        ground: low.row, groundWeights: low.weights, rows: [up.row], upperWeights: up.weights, entryColours: { 1: 'timberWorn', 5: 'timberWorn', 9: 'timberWorn', 11: 'timberWorn' }, lowStoreys: true,
      }, 27.4, 30.2, {
        slopes: [plane(r, .03, .346, -814, 829.2, 27.47), plane(r, 0, -.65, -814, 837.3, 30.25)], groups: [[0, 1]],
        // A raised box with a dark cover at the western end
        caps: [{ ring: turned([[-819.6, 833.4], [-817, 833.4], [-817, 837.6], [-819.6, 837.6]]), plane: [0, 0, 30.3], finish: 'slate' }],
      }, beside({ edge: 6, start: 0, end: long(r, 6), top: 31 }, all(5, 29.7), all(4, 29.7), all(3, 28.8)));
    }
    // A low roof of grey sheets behind it. Its yard side is hidden.
    case LOW: return { ...h, ...beside(all(4, 29.8), all(5, 29.8), all(6, 28.8), { edge: 3, start: 0, end: long(r, 3), top: 32 }),
      lidar: { eaves: 28.5, ridge: 29.8, compound: { finish: 'slate', slopes: [plane(r, -.024, -.182, -813.5, 838.5, 29.52)], groups: [[0]] } } };

    // Two dwellings side by side under one roof: the attic stands back behind a narrow terrace, with six dormers to the lane.
    case PINK: {
      const l = long(r, 0), low = bays(l, [[1.7, 'w', 1.4], [4.6, 'w', 1.4], [7.3, 'd', 1.5], [10, 'd', 1.5], [12.7, 'w', 1.4], [15.6, 'w', 1.4]]);
      const up = bays(l, [[1.7, 'w', 1.4], [4.6, 'w', 1.4], [7.3, 'j', 1.6], [10, 'j', 1.6], [12.7, 'w', 1.4], [15.6, 'w', 1.4]]);
      const none = r.map(() => 0), back = none.map((_, i) => i ? 0 : .95), ring = inset(r, back);
      const roof: CompoundRoof = {
        slopes: [plane(ring, -.049, -.575, -812, 819.3, 35.18), plane(ring, .03, .408, -805, 813.5, 33.45)], groups: [[0, 1]],
        caps: [stack(-806.5, 816, 36.4, 1.6, 1)],
      };
      return { ...h, kind: 'house', lidar: undefined, floors: 3, room: .25,
        ...beside({ edge: 1, start: 0, end: long(r, 1), top: 31.6 }, { edge: 7, start: 0, end: long(r, 7), top: 32 }),
        front: { from: 2026, bare: true, wall: 'limeRose', band: 'stoneOld', frame: 'white', pane: 'casement', roof: 'eaves', plinth: 'limeCream', plinthHeight: 1.2,
          raisedBase: 1.3, ground: low.row, groundWeights: low.weights, rows: [up.row, '-'], upperWeights: up.weights, entryColours: { 6: 'red', 8: 'red' },
          storeyWeights: [5.2, 3.4, 3.1], profile: { eaves: 33, ridge: 35.6, fullDepth: true },
          tiers: [{ first: 0, inset: none, rails: [[0, 0, 1]] }, { first: 2, inset: back, wall: 'limeSmoke', measured: { outline: ring, roof } }] } };
    }
    case GREY: {
      const l = long(r, 0), row = bays(l, [[1.9, 'w'], [3.9, 'd', 1.3], [5.9, 'w']]);
      return put({
        wall: 'rubbleGrey', band: 'stoneOld', frame: 'white', pane: 'casement', roof: 'eaves', raisedBase: .7, tileLip: [0],
        ground: row.row, groundWeights: row.weights, rows: [row.row.replace('d', 'j')], upperWeights: row.weights, entryColours: { 4: 'lead' },
      }, 29.7, 32.1, {
        slopes: [plane(r, -.047, -.66, -795.5, 818, 32.04), plane(r, .062, .655, -795.5, 812.5, 28.49)], groups: [[0, 1]], caps: [stack(-789.6, 814.4, 32.2, .8, 1.3)],
      }, beside(all(5, 31), { edge: 1, start: 0, end: long(r, 1), top: 31.6 }));
    }
    // Door No. 4, repainted: white strips at the corners and between the storeys.
    case YELLOW: {
      const l = long(r, 0), row = bays(l, [[1.9, 'w', 1.6], [4.35, 'd', 1.4], [6.8, 'w', 1.6]]), frame = plan(r);
      return put({
        wall: 'yellow', band: 'white', frame: 'white', pane: 'casement', roof: 'eaves', raisedBase: 1.3, plinth: 'white', plinthHeight: 1.05, tileLip: [0],
        ground: row.row, groundWeights: row.weights, rows: [row.row.replace('d', 'j').replaceAll('w', 't')], upperWeights: row.weights, entryColours: { 4: 'white' },
        sides: { 1: { ground: '-', rows: ['-'] } },
      }, 29.6, 32.1, {
        slopes: [plane(r, -.066, -.658, -784, 818, 31.37), plane(r, .054, .644, -784, 811, 28.19)], groups: [[0, 1]],
        panels: [light(-786.9, 819.2, frame, 3.6, 1), light(-782.3, 819.4, frame, .7, .7)],
      }, { room: .25, ...beside(all(5, 31.6)) });
    }
    // Sheds behind the old wall of the lane. The wall itself is their blind north side.
    case SHED: return { ...h, front: { from: 2026, bare: true, wall: 'rubbleWarm', band: 'rubbleWarm', ground: '-', rows: [], roof: 'eaves', sides: { 1: { ground: '-', rows: [] }, 2: { ground: '-', rows: [] }, 3: { ground: '-', rows: [] } },
      profile: { eaves: 24.3, ridge: 24.6, fullDepth: true, measured: { outline: r, roof: { finish: 'slate', slopes: [plane(r, -.011, -.108, -785.5, 827.2, 24.54)], groups: [[0]] } } } }, lidar: undefined, ...beside(all(3, 25)) };
    case STORE: return { ...h, front: { from: 2026, bare: true, wall: 'rubbleWarm', band: 'rubbleWarm', ground: '-', rows: [], roof: 'eaves', sides: { 1: { ground: '-', rows: [] }, 2: { ground: '-', rows: [] }, 3: { ground: '-', rows: [] } },
      profile: { eaves: 24.4, ridge: 25, fullDepth: true, measured: { outline: r, roof: { slopes: [plane(r, -.017, -.173, -777, 826.8, 24.88)], groups: [[0]] } } } }, lidar: undefined, ...beside(all(1, 25)) };
    // One tall room, its end to Rua Feitoria dos Linhos has no opening.
    case BLIND: return { ...h, floors: 1, lidar: undefined, front: { from: 2026, bare: true, wall: 'limeOld', band: 'limeOld', ground: '-', rows: [], roof: 'eaves', sides: { 1: { ground: '-', rows: [] }, 2: { ground: '-', rows: [] }, 3: { ground: '-', rows: [] } },
      profile: { eaves: 26.2, ridge: 27.8, fullDepth: true, measured: { outline: r, roof: { slopes: [plane(r, .065, .223, -772.5, 833, 26.08)], groups: [[0]] } } } } };
    // Four garages under a concrete slab.
    case GARAGES: return { ...h, front: { from: 2026, bare: true, wall: 'dressedPale', band: 'dressedPale', plinth: 'limeCream', plinthHeight: .3, ground: 'GGGG', rows: [], pavementDoors: true, roof: 'flat',
      entryColours: { 1: 'white', 2: 'white', 3: 'white', 4: 'white' }, sides: { 1: { ground: '-', rows: [] }, 2: { ground: '-', rows: [] }, 3: { ground: '-', rows: [] } } } };
  }
  return h;
}

const UP = v3(0, 1, 0);

/** Dormers of the pink house, landings with rails, the lean-to of the hipped house. */
export function martasNorthTrim(kit: MeshKit, h: House, detail: Detail) {
  const r = surveyed(h);
  if (!r || h.front?.from !== 2026) return;
  const save = kit.material;
  const wall = (i: number) => { const [x, z] = r[i], [u, v] = r[(i + 1) % r.length], l = long(r, i); return { l, f: facade(kit, x, z, (z - v) / l, (u - x) / l) }; };
  /** A landing before a raised door, its flight and an iron rail. */
  const landing = (f: ReturnType<typeof facade>, u0: number, u1: number, y: number, foot: number, deep: number, flight: 1 | -1, finish: string) => {
    kit.material = finish; f.block(u0, u1, foot - .6, y, 0, deep);
    const n = 6, rise = (y - foot) / n, edge = flight > 0 ? u1 : u0;
    for (let i = 1; i < n; i++) { const a = edge + flight * .28 * (i - 1), b = edge + flight * .28 * i; kit.material = finish; f.block(Math.min(a, b), Math.max(a, b), foot - .6, y - rise * i, 0, deep); }
    if (detail === 2) return;
    kit.material = 'iron';
    const far = flight > 0 ? u0 : u1, run = (a: number, b: number, d: number) => {
      f.block(Math.min(a, b), Math.max(a, b), y + .9, y + .94, d - .04, d);
      const m = Math.max(1, Math.round(Math.abs(b - a) / (detail ? .5 : .16)));
      for (let i = 0; i <= m; i++) { const u = a + (b - a) * i / m; f.block(u - .012, u + .012, y, y + .9, d - .03, d - .006); }
    };
    run(u0 + .02, u1 - .02, deep - .02);
    f.block(far - .02, far + .02, y + .9, y + .94, .05, deep);
    for (let i = 1; i <= (detail ? 2 : 6); i++) { const d = deep * i / (detail ? 3 : 7); f.block(far - .012, far + .012, y, y + .9, d - .012, d + .012); }
  };

  if (h.seed === PINK) {
    const { f } = wall(0), back = -.95, front = -.12;
    for (const u of DORMERS) {
      const w = .72, top = 32.35;
      kit.material = 'limeSmoke'; f.block(u - w, u + w, CORNICE, top, back - 1.4, front - .55);
      kit.material = 'stoneOld'; f.block(u - w - .12, u + w + .12, top, top + .14, back - 1.6, front - .4);
      kit.material = 'tile';
      const a = f.at(u - w - .12, top + .14, front - .4), b = f.at(u + w + .12, top + .14, front - .4), m = f.at(u, top + .55, front - .4);
      const c = f.at(u - w - .12, top + .14, back - 2.4), d = f.at(u + w + .12, top + .14, back - 2.4), k = f.at(u, top + .55, back - 2.4);
      kit.quad(a, m, k, c, UP); kit.quad(m, b, d, k, UP);
      kit.material = 'limeSmoke'; kit.tri(a, b, m, f.out);
      if (detail === 2) continue;
      kit.material = 'glass'; f.panel(u - .5, u + .5, CORNICE + .15, top - .15, front - .53);
      kit.material = 'white';
      for (const x of [-.5, 0, .5]) f.block(u + x - .035, u + x + .035, CORNICE + .15, top - .15, front - .53, front - .49);
      for (const y of detail ? [top - .15] : [CORNICE + .18, CORNICE + .95, CORNICE + 1.6, top - .18]) f.block(u - .5, u + .5, y - .03, y + .03, front - .53, front - .49);
    }
    // Two small lights in the western gable, above the roof of the neighbour
    const gable = wall(7);
    for (const at of [3.6, 6]) {
      kit.material = 'stoneOld'; gable.f.panel(at - .4, at + .4, 32.65, 33.65, .02);
      kit.material = 'glass'; gable.f.panel(at - .28, at + .28, 32.77, 33.53, .035);
      if (detail === 0) { kit.material = 'white'; gable.f.panel(at - .025, at + .025, 32.77, 33.53, .045); gable.f.panel(at - .28, at + .28, 33.1, 33.15, .045); }
    }
    // One landing serves both doors, steps at its western end
    landing(f, 6.3, 11, h.floor + 2.15, h.floor + 1, 1.25, -1, 'limeSmoke');
  } else if (h.seed === YELLOW) landing(wall(0).f, 3.5, 5.6, h.floor + 1.3, h.floor + .1, 1.15, -1, 'yellow');
  else if (h.seed === HIPPED) {
    // Lean-to over the doors on the garden side: tiles on thin posts
    const x0 = -825.7, x1 = -822.75, z0 = 808.4, z1 = 818, lo = 30.05, hi = 30.95, down = (p: ReturnType<typeof v3>[]) => p.map(q => q.clone().addScaledVector(UP, -.12));
    const top = [v3(x0, lo, z1), v3(x1, hi, z1), v3(x1, hi, z0), v3(x0, lo, z0)];
    kit.material = 'tile'; kit.loft(down(top), top, [true, true]);
    kit.material = 'timberWorn';
    if (detail < 2) for (let i = 0; i < 5; i++) kit.box(x0 + .25, z0 + .2 + (z1 - z0 - .4) * i / 4, 24.4, lo, .06, .06);
  }
  else if (h.seed === BLIND) {
    // The red gate of the garden, between this house and the old wall of the corner
    const [x, z] = r[0], [u, v]: P = [-757.75, 826.6], l = Math.hypot(x - u, z - v), f = facade(kit, x, z, (z - v) / l, (u - x) / l);
    kit.material = 'wine'; f.block(.05, l, h.foot - .3, 23.35, -.05, .02); kit.quad(f.at(l, h.foot - .3, -.05), f.at(.05, h.foot - .3, -.05), f.at(.05, 23.35, -.05), f.at(l, 23.35, -.05), f.out.clone().negate());
    if (detail < 2) { kit.material = 'iron'; for (let i = 0; i <= 8; i++) { const a = .1 + (l - .2) * i / 8; f.block(a - .015, a + .015, 23.35, 24.1, -.04, -.01); } f.block(.05, l, 24.05, 24.1, -.04, -.01); }
  }
  kit.material = save;
}
